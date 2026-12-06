"""Animations de la série 2 : en plus des pattes (cycle4), la queue se balance (rotation douce autour de sa base,
attachée au corps) et le corps peut se baisser ou rebondir. Le saut et le rebond de tout le chat ne sont pas
dans les images : ils sont donnés image par image (dy, en pixels du dessin) et appliqués par l'appli."""
import math
import numpy as np
from PIL import Image
import cycle4 as c4
from cycle import separer, preparer_capes, coller
from jambes import pattes
from coussinets import coussinets

c4.METHODE['requin'] = 'patte'
# base de la queue (x, y) et direction de la queue depuis sa base (vers le haut-gauche), en pixels du dessin
QUEUE = {
    'naturel':    ((50, 98), (-.5, -.87)),
    'astronaute': ((70, 125), (-.85, -.5)),
    'grenouille': ((62, 128), (-.85, -.5)),
    'fantome':    ((68, 95), (-.7, -.7)),
    'dino':       ((55, 130), (-.85, -.5)),
    'ours':       ((58, 128), (-.85, -.5)),
    'sorcier':    ((55, 135), (-.85, -.5)),
    'requin':     ((52, 112), (-.6, -.8)),
}

def poids_queue(A, P, a=4, b=26, marge=16):
    """Queue = fourrure brune reliée au point le plus à gauche, au-dessus de la base P. Poids : 0 près de la base,
    1 plus loin, et seulement dans le secteur d'angles qu'occupe la queue (le dos et les pattes restent fixes).
    Renvoie (poids, masque des pixels qui bougent)."""
    from cycle4 import _flood
    H, W = A.shape[:2]
    f = A.astype(np.float32)
    lum = .299 * f[..., 0] + .587 * f[..., 1] + .114 * f[..., 2]
    mx = f[..., :3].max(-1); mn = f[..., :3].min(-1); sat = (mx - mn) / np.maximum(mx, 1)
    fourrure = (f[..., 3] > 120) & (f[..., 0] >= f[..., 1] - 6) & (f[..., 1] >= f[..., 2] - 12) & (lum < 205) & (lum > 55) & (sat > .12)
    y1 = min(H, int(P[1]) + 30); x1 = min(W, int(P[0]) + 30)
    zone = np.zeros((H, W), bool); zone[:y1, :x1] = True
    fz = fourrure & zone
    vu = np.zeros((H, W), bool); comp = set()
    for y, x in zip(*np.nonzero(fz)):
        if vu[y, x]: continue
        c = _flood(fz, [(y, x)], 0, y1, 0, x1)
        for p in c: vu[p] = True
        if len(c) > len(comp): comp = c
    m = np.zeros((H, W), bool)
    for p in comp: m[p] = True
    # trait et anticrénelage autour de la fourrure (3 px), hors fourrure d'autre chose
    g = m.copy()
    for _ in range(3):
        d = g.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): d |= np.roll(np.roll(g, dy, 0), dx, 1)
        g = d & (A[..., 3] > 0) & (~fourrure | m)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - P[0], yy - P[1]
    r = np.hypot(dx, dy); ang = np.degrees(np.arctan2(dx, -dy))       # 0 = vers le haut, -90 = vers la gauche
    ym, xm = np.nonzero(m & (r > 12) & (ang > -150) & (ang < 60))
    alo, ahi = np.percentile(ang[ym, xm], 1), np.percentile(ang[ym, xm], 99)
    sect = c4._smooth((ang - (alo - marge)) / marge) * c4._smooth(((ahi + marge) - ang) / marge)
    w = c4._smooth((r - a) / b) * sect
    return w * g, g

def tourner(arr, P, theta, w, ss=4, sub=16):
    """Rotation de theta (radians, > 0 = la queue s'abaisse) pondérée par w, autour de P. Le corps reste devant."""
    if abs(theta) < 1e-4: return arr
    H, W = arr.shape[:2]
    S = arr.astype(np.float32) / 255; S[..., :3] *= S[..., 3:4]
    bouge = (w > 1e-3) & (S[..., 3] > 0)
    fixe = arr.copy(); fixe[bouge] = 0
    rr, xx = np.nonzero(bouge)
    o = (np.arange(sub) + .5) / sub - .5
    oy, ox = np.meshgrid(o, o, indexing='ij')
    sy = (rr[:, None] + oy.ravel()[None, :]).ravel(); sx = (xx[:, None] + ox.ravel()[None, :]).ravel()
    phi = theta * np.repeat(w[rr, xx], sub * sub)
    dx, dy = sx - P[0], sy - P[1]
    X = P[0] + np.cos(phi) * dx + np.sin(phi) * dy
    Y = P[1] - np.sin(phi) * dx + np.cos(phi) * dy
    val = np.repeat(S[rr, xx], sub * sub, 0)
    gx = np.floor((X + .5) * ss).astype(np.int64); gy = np.floor((Y + .5) * ss).astype(np.int64)
    ok = (gx >= 0) & (gx < W * ss) & (gy >= 0) & (gy < H * ss)
    idx = gy[ok] * (W * ss) + gx[ok]; N = H * ss * W * ss
    cnt = np.bincount(idx, minlength=N).astype(np.float32)
    acc = np.stack([np.bincount(idx, weights=val[ok, ch], minlength=N) for ch in range(4)], 1).astype(np.float32)
    acc = (acc / np.maximum(cnt, 1)[:, None]).reshape(H, ss, W, ss, 4).mean((1, 3))
    a = acc[..., 3:4]; acc[..., :3] = np.where(a > 1e-6, acc[..., :3] / np.maximum(a, 1e-6), 0)
    q = (np.clip(acc, 0, 1) * 255 + .5).astype(np.uint8)
    return coller(q, fixe)

_CACHE = {}
def preparer(im, tenue):
    if tenue in _CACHE: return _CACHE[tenue]
    meth = c4.METHODE[tenue]
    ps = coussinets(im) if tenue == 'requin' else pattes(im)
    if len(ps) != 4: raise ValueError(f'{tenue} : {len(ps)} pattes')
    if meth == 'jambe':
        reste, ms = separer(im, ps); preparer_capes(reste, ms)
    else:
        reste, ms = c4.separer_pattes(im, ps)
    W, H = im.size
    P = QUEUE[tenue][0]
    wq, _ = poids_queue(np.array(im.convert('RGBA')), P)
    _CACHE[tenue] = (meth, reste, ms, wq, P)
    return _CACHE[tenue]

def cycle(im, tenue, n=8, demarche='diagonale', angle=20, lever=.3, ampl=5, haut_px=3,
          corps=None, queue=None, patte=11, kp=.6):
    """corps(t) : décalage vertical du corps dans l'image (px, > 0 = vers le bas, les pattes restent au sol).
    queue(t) : angle de la queue en degrés (> 0 = abaissée, < 0 = relevée)."""
    meth, reste, ms, wq, P = preparer(im, tenue)
    W, H = im.size
    noms = dict(zip(('NH', 'FH', 'FF', 'NF'), ms))
    dec = c4.DEMARCHES[demarche]
    th = math.radians(angle)
    images = []
    for i in range(n):
        t = i / n
        out = np.zeros_like(reste)
        for nom in ('FH', 'FF', 'NH', 'NF'):
            m = noms[nom]
            p = t + dec[nom]
            u = (-math.cos(2 * math.pi * p) - c4.DESSIN[nom]) / 2
            l = max(0.0, math.sin(2 * math.pi * p))
            if meth == 'jambe':
                j = max(1, m['n'] - min(patte, m['n'] // 2))
                cq = c4.placer_jambe(m, th * u, l * lever * j, W, H, patte, kp=kp)
            else:
                cq = c4._decaler(m['spr'], int(round(ampl * u)), -int(round(l * haut_px)))
            out = coller(out, cq)
        corpsimg = reste
        qa = queue(t) if queue else 0
        if qa: corpsimg = tourner(corpsimg, P, math.radians(qa), wq)
        cd = int(round(corps(t))) if corps else 0
        if cd: corpsimg = c4._decaler(corpsimg, 0, cd)
        out = coller(out, corpsimg)
        images.append(Image.fromarray(out))
    return images
