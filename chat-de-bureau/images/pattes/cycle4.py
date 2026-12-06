"""Cycles de marche, deux méthodes selon le dessin.
- « jambe » (chat naturel, fantôme, sorcier) : la jambe sort du corps en fourrure ; elle pivote comme un
  pendule sous la ligne où elle rejoint le corps, le haut reste attaché, le coussinet tourne moins que la jambe.
- « patte » (astronaute, grenouille, dino, ourson) : le coussinet blanc sort d'une manchette ; on le découpe
  le long de son contour et on le déplace d'un bloc, derrière la manchette (déplacement entier : net).
Image 1 = le dessin d'origine, au pixel près. Toutes les pattes passent derrière le corps."""
import math
from collections import deque
import numpy as np
from PIL import Image
from jambes import pattes
from cycle import separer, preparer_capes, coller

def _smooth(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)

# ---------- méthode « jambe » : pendule ----------
def placer_jambe(m, theta, lever, W, H, patte=11, rampe=.6, kp=.6, ss=4, sub=12):
    spr = np.concatenate([m['cap'], m['spr']], 0)
    c = m['cap'].shape[0]
    n = m['n']
    P = min(patte, n // 2)
    ya = max(2, n - P)
    R = spr.shape[0]
    S = spr.astype(np.float32) / 255
    S[..., :3] *= S[..., 3:4]
    al = S[..., 3]
    def centre(y):
        r = min(R - 1, max(0, int(round(y + c))))
        xs = np.nonzero(al[r] > .5)[0]
        return xs.mean() if len(xs) else W / 2
    cx = centre(1); ax = centre(ya)
    ca, sa = math.cos(theta), math.sin(theta)
    axr = cx + ca * (ax - cx) + sa * ya
    ayr = -sa * (ax - cx) + ca * ya
    pa = theta * (1 - kp)                        # le coussinet ne garde qu'une part de l'inclinaison
    def F(x, y):
        phi = theta * _smooth(y / max(1, rampe * ya))
        dx, dy = x - cx, y
        xr = cx + np.cos(phi) * dx + np.sin(phi) * dy
        yr = -np.sin(phi) * dx + np.cos(phi) * dy
        # coussinet : rotation réduite autour de la cheville, cheville emmenée par la jambe
        ex, ey = x - ax, y - ya
        xt = axr + math.cos(pa) * ex + math.sin(pa) * ey
        yt = ayr - math.sin(pa) * ex + math.cos(pa) * ey
        b = _smooth((y - (ya - 5)) / 9)
        X = (1 - b) * xr + b * xt; Y = (1 - b) * yr + b * yt
        X = np.where(y <= 0, x, X); Y = np.where(y <= 0, y, Y)
        return X, Y
    rr, xx = np.nonzero(al > 0)
    o = (np.arange(sub) + .5) / sub - .5
    oy, ox = np.meshgrid(o, o, indexing='ij')
    sy = (rr[:, None] - c + oy.ravel()[None, :]).ravel()
    sx = (xx[:, None] + ox.ravel()[None, :]).ravel()
    X, Y = F(sx, sy)
    # le point le plus bas du coussinet reste au sol (sauf patte levée) : compensation en rampe
    bas0 = (rr - c).max() + .5
    Yb = Y[sy > bas0 - 1.5]
    chute = bas0 - (Yb.max() if len(Yb) else bas0)
    Y = Y + (chute - lever) * _smooth(sy / ya) * (sy > 0)
    val = np.repeat(S[rr, xx], sub * sub, 0)
    gx = np.floor((X + .5) * ss).astype(np.int64); gy = np.floor((Y + c + .5) * ss).astype(np.int64)
    ok = (gx >= 0) & (gx < W * ss) & (gy >= 0) & (gy < R * ss)
    idx = gy[ok] * (W * ss) + gx[ok]
    N = R * ss * W * ss
    cnt = np.bincount(idx, minlength=N).astype(np.float32)
    acc = np.stack([np.bincount(idx, weights=val[ok, ch], minlength=N) for ch in range(4)], 1).astype(np.float32)
    acc = acc / np.maximum(cnt, 1)[:, None]
    out = acc.reshape(R, ss, W, ss, 4).mean((1, 3))
    a = out[..., 3:4]
    out[..., :3] = np.where(a > 1e-6, out[..., :3] / np.maximum(a, 1e-6), 0)
    plein = np.zeros((H, W, 4), np.uint8)
    y0 = m['haut'] - c
    plein[y0:y0 + R] = (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)[:H - y0]
    return plein

# ---------- méthode « patte » : coussinet découpé le long du contour ----------
def _flood(mask, seeds, y0, y1, x0, x1, conn=4):
    vu = set(); q = deque()
    for p in seeds:
        if mask[p] and p not in vu: vu.add(p); q.append(p)
    nb = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (1, -1), (-1, 1), (-1, -1)] if conn == 8 else [])
    while q:
        y, x = q.popleft()
        for dy, dx in nb:
            v, u = y + dy, x + dx
            if y0 <= v < y1 and x0 <= u < x1 and (v, u) not in vu and mask[v, u]:
                vu.add((v, u)); q.append((v, u))
    return vu

def separer_pattes(im, ps, hauteur=30, marge=4, prolonge=7):
    A = np.array(im.convert('RGBA'))
    H, W = A.shape[:2]
    f = A.astype(np.float32)
    lum = .299 * f[..., 0] + .587 * f[..., 1] + .114 * f[..., 2]
    mx = f[..., :3].max(-1); mn = f[..., :3].min(-1)
    sat = (mx - mn) / np.maximum(mx, 1)
    alpha = A[..., 3]
    clair = (alpha > 200) & (lum > 130) & (sat < .38) & (f[..., 0] >= f[..., 2] - 4)   # coussinet : clair, peu saturé, chaud
    sombre = (alpha > 0) & (lum < 110)
    pattes_px = np.zeros((H, W), bool)
    regions = []
    for k, s in enumerate(ps):
        bas = s['bas']
        xs = [x for y in s['rangs'] for x in s['rangs'][y]]
        x0, x1 = max(0, min(xs) - 15), min(W, max(xs) + 15)
        y0 = max(0, s['haut'] - hauteur)
        seeds = [(y, x) for y in range(max(s['haut'], bas - 6), bas + 1) for x in range(*s['rangs'][y]) if clair[y, x] and not pattes_px[y, x]]
        reg = _flood(clair & ~pattes_px, seeds, y0, H, x0, x1)
        fuite = any(y == y0 for y, _ in reg) or not reg
        m = np.zeros((H, W), bool)
        for p in reg: m[p] = True
        # trous (lignes des doigts) : ce que l'extérieur de la boîte n'atteint pas
        ys, xs2 = np.nonzero(m)
        by0, by1, bx0, bx1 = ys.min() - 1, min(H, ys.max() + 2), max(0, xs2.min() - 1), min(W, xs2.max() + 2)
        bord = [(y, x) for y in range(max(0, by0), by1) for x in (bx0, bx1 - 1)] + [(y, x) for x in range(bx0, bx1) for y in (max(0, by0), by1 - 1)]
        dehors = _flood(~m, bord, max(0, by0), by1, bx0, bx1)
        for y in range(max(0, by0), by1):
            for x in range(bx0, bx1):
                if not m[y, x] and (y, x) not in dehors and alpha[y, x] > 0: m[y, x] = True
        regions.append({'m': m, 'fuite': fuite})
        pattes_px |= m
    corps = (alpha > 200) & ~sombre & ~pattes_px
    # petites taches (lignes des doigts qui touchent le contour) collées à un coussinet : on les y rattache
    vu = np.zeros((H, W), bool)
    for y in range(H):
        for x in range(W):
            if corps[y, x] and not vu[y, x]:
                comp = _flood(corps, [(y, x)], 0, H, 0, W)
                for p in comp: vu[p] = True
                if len(comp) < 40:
                    for p in comp: corps[p] = False          # trop petit pour être du corps : neutre
                    for k, r in enumerate(regions):
                        if any(r['m'][max(0, v - 1):v + 2, max(0, u - 1):u + 2].any() for v, u in comp):
                            for p in comp: r['m'][p] = True; pattes_px[p] = True
                            break
    # contour et anticrénelage : chaque pixel sombre ou transparent va à l'intérieur le plus proche
    # (coussinet ou corps ; à égalité, le corps garde son trait), jusqu'à `marge` px
    lab = np.full((H, W), -1, np.int16); dist = np.full((H, W), 99, np.int16)
    q = deque()
    ys, xs2 = np.nonzero(corps)
    for y, x in zip(ys, xs2): lab[y, x] = -2; dist[y, x] = 0; q.append((y, x))
    for k, r in enumerate(regions):
        ys, xs2 = np.nonzero(r['m'])
        for y, x in zip(ys, xs2): lab[y, x] = k; dist[y, x] = 0; q.append((y, x))
    while q:
        y, x = q.popleft()
        if dist[y, x] >= marge: continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                v, u = y + dy, x + dx
                if 0 <= v < H and 0 <= u < W and lab[v, u] == -1 and alpha[v, u] > 0:
                    lab[v, u] = lab[y, x]; dist[v, u] = dist[y, x] + 1; q.append((v, u))
    # petits bouts isolés qui resteraient en l'air quand la patte part : ils suivent la patte voisine
    pris = lab >= 0
    libre = (alpha > 0) & ~pris
    ymin = min(np.nonzero(r['m'])[0].min() for r in regions) - 6
    vu = np.zeros((H, W), bool)
    for y in range(max(0, ymin), H):
        for x in range(W):
            if libre[y, x] and not vu[y, x]:
                comp = _flood(libre, [(y, x)], max(0, ymin - 40), H, 0, W, conn=8)
                for p in comp: vu[p] = True
                if len(comp) < 15:
                    voisins = [lab[v, u] for (yy, xx) in comp for v in range(yy - 1, yy + 2) for u in range(xx - 1, xx + 2)
                               if 0 <= v < H and 0 <= u < W and lab[v, u] >= 0]
                    if voisins:
                        k = max(set(voisins), key=voisins.count)
                        for p in comp: lab[p] = k
    reste = A.copy()
    morceaux = []
    for k, r in enumerate(regions):
        m = lab == k
        spr = np.zeros((H, W, 4), np.uint8)
        spr[m] = A[m]
        reste[m] = 0
        # prolongement caché sous la manchette : on étire le haut du coussinet vers le haut
        mi = r['m'] & clair
        for x in np.nonzero(mi.any(0))[0]:
            yt = np.nonzero(mi[:, x])[0].min()
            for y in range(yt - 1, max(-1, yt - 1 - prolonge), -1):
                # seulement sous un corps opaque, avec de la marge sur les côtés : jamais visible à côté de la manchette
                if spr[y, x, 3] == 0 and (reste[y, max(0, x - 4):x + 5, 3] == 255).all(): spr[y, x] = A[yt, x]
                elif spr[y, x, 3] == 0: break
        morceaux.append({'spr': spr, 'fuite': r['fuite'], 'm': m})
    return reste, morceaux

def _decaler(spr, dx, dy):
    o = np.zeros_like(spr)
    H, W = spr.shape[:2]
    ys0, ys1 = max(0, -dy), min(H, H - dy); xs0, xs1 = max(0, -dx), min(W, W - dx)
    o[ys0 + dy:ys1 + dy, xs0 + dx:xs1 + dx] = spr[ys0:ys1, xs0:xs1]
    return o

# ---------- cycle ----------
METHODE = {'naturel': 'jambe', 'fantome': 'jambe', 'sorcier': 'jambe',
           'astronaute': 'patte', 'grenouille': 'patte', 'dino': 'patte', 'ours': 'patte', 'requin': 'patte'}

# phase de chaque patte dans sa foulée (0 = tout en arrière, 0,5 = tout en avant ; levée entre 0 et 0,5)
DEMARCHES = {
    'diagonale': {'NH': 0, 'FF': 0, 'NF': .5, 'FH': .5},      # trot : pattes en diagonale ensemble
    'amble':     {'NH': 0, 'NF': 0, 'FH': .5, 'FF': .5},      # les deux pattes d'un même côté ensemble
    'marche':    {'NH': 0, 'NF': .75, 'FH': .5, 'FF': .25},   # vraie marche du chat : 4 temps, arrière puis avant du même côté
    'bond':      {'NH': 0, 'FH': 0, 'NF': .5, 'FF': .5},      # galop en bonds : les deux arrière, puis les deux avant
    'ensemble':  {'NH': 0, 'FH': 0, 'NF': 0, 'FF': 0},        # les quatre ensemble (sauts, piétinement)
}
DESSIN = {'NH': -1, 'FF': -1, 'NF': +1, 'FH': +1}             # position des pattes sur votre dessin

def cycle(im, tenue, n=8, angle=20, lever=.3, demarche='diagonale', ampl=5, haut_px=3, patte=11, kp=.6):
    """« jambe » : angle (degrés) et lever (part de la jambe). « patte » : ampl et haut_px (pixels)."""
    ps = pattes(im)
    if len(ps) != 4: raise ValueError(f'{len(ps)} pattes trouvées')
    W, H = im.size
    meth = METHODE[tenue]
    if meth == 'jambe':
        reste, ms = separer(im, ps)
        preparer_capes(reste, ms)
    else:
        reste, ms = separer_pattes(im, ps)
    noms = dict(zip(('NH', 'FH', 'FF', 'NF'), ms))
    dec = DEMARCHES[demarche]
    th = math.radians(angle)
    images = []
    for i in range(n):
        t = i / n
        out = np.zeros_like(reste)
        bouge = False
        for nom in ('FH', 'FF', 'NH', 'NF'):
            m = noms[nom]
            p = t + dec[nom]
            u = (-math.cos(2 * math.pi * p) - DESSIN[nom]) / 2      # -1..1 : décalage par rapport au dessin
            l = max(0.0, math.sin(2 * math.pi * p))
            if meth == 'jambe':
                j = max(1, m['n'] - min(patte, m['n'] // 2))
                if abs(u) < 1e-6 and l < 1e-6: cq = None
                else: cq = placer_jambe(m, th * u, l * lever * j, W, H, patte, kp=kp)
            else:
                dx, dy = int(round(ampl * u)), -int(round(l * haut_px))
                cq = None if dx == 0 and dy == 0 else _decaler(m['spr'], dx, dy)
            if cq is None:
                cq = np.zeros_like(reste)
                if meth == 'jambe':
                    c = m['cap'].shape[0]; y0 = m['haut'] - c
                    spr = np.concatenate([m['cap'], m['spr']], 0)
                    cq[y0:y0 + spr.shape[0]] = spr[:H - y0]
                else: cq = m['spr']
            else: bouge = True
            out = coller(out, cq)
        out = coller(out, reste)
        images.append(Image.fromarray(out) if bouge else im.copy())
    return images, ps, ms
