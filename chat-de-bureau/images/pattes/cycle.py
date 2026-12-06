"""Fabrique un cycle de marche à partir d'une seule image « marche ».
Chaque patte (sous la ligne où elle rejoint le corps) est déplacée sans être redessinée :
- elle s'incline vers l'avant ou l'arrière par décalage entier des rangées (le pixel art reste net),
  la patte elle-même (le coussinet) se déplace d'un bloc, sans se déformer ;
- elle se lève en retirant quelques rangées au milieu de la jambe (la patte remonte, le haut reste attaché).
Pas pair (marche « en diagonale », comme la planche du requin) : patte arrière proche et patte avant lointaine
avancent ensemble, puis les deux autres. L'image 1 est exactement votre dessin."""
import math
import numpy as np
from PIL import Image
from jambes import pattes

def separer(im, ps, frange=0, marge=3):
    """Cœur de chaque patte = ses plages sous la coupe ; on y ajoute, à 3 px au plus, les pixels du contour
    et de l'anticrénelage (même à peine opaques), chacun attribué à la patte la plus proche."""
    from collections import deque
    A = np.array(im.convert('RGBA'))
    H, W = A.shape[:2]
    lab = np.full((H, W), -1, np.int16)
    dist = np.full((H, W), 99, np.int16)
    q = deque()
    for k, s in enumerate(ps):
        bas = s['bas']
        for y in range(bas + 1, H): s['rangs'][y] = s['rangs'][bas]
        for y in range(s['haut'], H):
            d, f = s['rangs'][y]
            for x in range(max(0, d - frange), min(W, f + frange)):
                if A[y, x, 3] > 0 and lab[y, x] < 0:
                    lab[y, x] = k; dist[y, x] = 0; q.append((y, x))
    while q:
        y, x = q.popleft()
        k = lab[y, x]
        if dist[y, x] >= marge: continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                v, u = y + dy, x + dx
                if 0 <= v < H and 0 <= u < W and lab[v, u] < 0 and A[v, u, 3] > 0 and v >= ps[k]['haut']:
                    lab[v, u] = k; dist[v, u] = dist[y, x] + 1; q.append((v, u))
    reste = A.copy()
    morceaux = []
    for k, s in enumerate(ps):
        haut = s['haut']
        n = H - haut
        spr = np.zeros((n, W, 4), np.uint8)
        m = lab == k
        spr[m[haut:]] = A[haut:][m[haut:]]
        reste[m] = 0
        morceaux.append({'spr': spr, 'haut': haut, 'n': n})
    return reste, morceaux

CAPE = 6   # rangées du corps recopiées au-dessus de chaque patte : cachées derrière le corps, elles bouchent les jours

def preparer_capes(A, ms):
    # A : le corps sans les pattes (on ne recopie jamais une autre patte dans la cape)
    for m in ms:
        haut = m['haut']; h0 = max(0, haut - CAPE)
        cols = np.nonzero(m['spr'][:3, :, 3].max(0))[0]
        cap = np.zeros((haut - h0, A.shape[1], 4), np.uint8)
        if len(cols):
            d, f = cols.min(), cols.max() + 1
            cap[:, d:f] = A[h0:haut, d:f]
            cap[cap[..., 3] < 255] = 0      # seulement l'intérieur opaque : invisible sous le corps au repos
        m['cap'] = cap

def placer(m, decal, lever, W, H, patte=11, ss=4):
    """Patte inclinée (cisaillement lissé, le coussinet reste à plat) de `decal` px au niveau du coussinet,
    puis levée de `lever` px (elle remonte derrière le corps)."""
    spr = np.concatenate([m['cap'], m['spr']], 0)
    c = m['cap'].shape[0]
    haut0 = m['haut'] - c
    n = m['n']
    P = min(patte, n // 2)
    jambe = max(1, n - P)
    R = spr.shape[0]
    f = spr.astype(np.float32) / 255
    f[..., :3] *= f[..., 3:4]                       # alpha prémultiplié
    g = np.repeat(np.repeat(f, ss, 0), ss, 1)
    out = np.zeros((R * ss, W * ss, 4), np.float32)
    for r4 in range(R * ss):
        y = r4 / ss - c                              # rangée dans la patte (0 = ligne de coupe)
        k = min(1.0, max(0.0, y / jambe))
        dx = int(round(decal * k * ss))
        row = g[r4]
        if dx > 0: out[r4, dx:] = row[:-dx]
        elif dx < 0: out[r4, :dx] = row[-dx:]
        else: out[r4] = row
    dy = int(round(lever * ss))
    if dy > 0: out = np.concatenate([out[dy:], np.zeros((dy, W * ss, 4), np.float32)], 0)
    out = out.reshape(R, ss, W, ss, 4).mean((1, 3))
    a = out[..., 3:4]
    out[..., :3] = np.where(a > 1e-6, out[..., :3] / np.maximum(a, 1e-6), 0)
    plein = np.zeros((H, W, 4), np.uint8)
    y0 = haut0
    plein[y0:y0 + R] = (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)[:H - y0]
    return plein

def coller(fond, calque):
    """Superposition « par-dessus » avec transparence (Porter-Duff), sans assombrir les bords."""
    fs = calque[..., 3:4].astype(np.float32) / 255
    fd = fond[..., 3:4].astype(np.float32) / 255
    a = fs + fd * (1 - fs)
    rgb = (calque[..., :3] * fs + fond[..., :3] * fd * (1 - fs)) / np.maximum(a, 1e-6)
    return np.concatenate([np.clip(rgb + .5, 0, 255), np.clip(a * 255 + .5, 0, 255)], -1).astype(np.uint8)

def cycle(im, n=4, ampl=.42, lever=.22, demarche='diagonale', patte=11):
    """ampl : inclinaison max (décalage du coussinet / longueur de jambe) ; lever : fraction de la jambe."""
    ps = pattes(im)
    if len(ps) != 4: raise ValueError(f'{len(ps)} pattes trouvées')
    W, H = im.size
    reste, ms = separer(im, ps)
    preparer_capes(reste, ms)
    NH, FH, FF, NF = ms   # de gauche à droite : arrière proche, arrière lointaine, avant lointaine, avant proche
    images = []
    for i in range(n):
        t = i / n
        w = (1 - math.cos(2 * math.pi * t)) / 2           # 0 = votre dessin, 1 = pose inverse
        s = math.sin(2 * math.pi * t)
        l1, l2 = max(0, s), max(0, -s)
        def j(m): return max(1, m['n'] - min(patte, m['n'] // 2))
        if demarche == 'diagonale':
            dep = {id(NH): +1, id(FH): -1, id(NF): -1, id(FF): +1}
            lev = {id(NH): l1, id(FF): l1, id(NF): l2, id(FH): l2}
        else:  # amble : les deux pattes d'un même côté ensemble
            dep = {id(NH): +1, id(NF): +1, id(FH): -1, id(FF): -1}
            lev = {id(NH): l1, id(NF): l1, id(FH): l2, id(FF): l2}
        calques = {}
        for m in ms:
            calques[id(m)] = placer(m, dep[id(m)] * ampl * j(m) * w, lev[id(m)] * lever * j(m), W, H, patte)
        # toutes les pattes passent derrière le corps : le haut de la patte (et sa cape) y disparaît
        out = np.zeros_like(reste)
        for m in (FH, FF, NH, NF): out = coller(out, calques[id(m)])
        out = coller(out, reste)
        images.append(Image.fromarray(out))
    return images, ps
