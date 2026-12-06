"""Ramène le bleu d'un costume généré sur celui de vos dessins.
On ne touche qu'aux grandes zones bleues (le costume) : les yeux, petites taches isolées, restent tels quels.
La teinte et la saturation prennent la moyenne de la référence ; la luminosité suit sa répartition (quantiles).
Usage : python3 recolore.py ref1.png[,ref2.png...] image1.png [image2.png ...]   (réécrit les images)"""
import sys
from collections import deque
import numpy as np
from PIL import Image

def hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rr = m & (mx == r); gg = m & (mx == g) & ~rr; bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / d[rr]) % 6
    h[gg] = (b - r)[gg] / d[gg] + 2
    h[bb] = (r - g)[bb] / d[bb] + 4
    return np.stack([h / 6, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx], -1)

def rgb(hsvv):
    h, s, v = hsvv[..., 0] * 6, hsvv[..., 1], hsvv[..., 2]
    i = np.floor(h).astype(int) % 6; f = h - np.floor(h)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    out = np.zeros(h.shape + (3,))
    for k, (a, b, c) in enumerate([(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]):
        m = i == k; out[m, 0], out[m, 1], out[m, 2] = a[m], b[m], c[m]
    return out

def bleu(a):
    c = a[..., :3]; H = hsv(c)
    return (a[..., 3] > .5) & (H[..., 0] > .53) & (H[..., 0] < .7) & (H[..., 1] > .12) & (c[..., 2] > c[..., 0] + .05), H

def grandes(m, mini):
    h, w = m.shape; lab = np.zeros((h, w), np.int32); n = 0; garde = np.zeros_like(m)
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; pts = []
        while q:
            y, x = q.popleft(); pts.append((y, x))
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < h and 0 <= u < w and m[v, u] and not lab[v, u]: lab[v, u] = n; q.append((v, u))
        if len(pts) >= mini:
            ys, xs = zip(*pts); garde[list(ys), list(xs)] = True
    return garde

refs = [np.array(Image.open(p).convert('RGBA')).astype(float) / 255 for p in sys.argv[1].split(',')]
R = np.concatenate([(lambda m, H: H[grandes(m, 300)])(*bleu(a)) for a in refs])
qs = np.linspace(0, 1, 101)
vref = np.quantile(R[:, 2], qs)

for p in sys.argv[2:]:
    a = np.array(Image.open(p).convert('RGBA')).astype(float) / 255
    m, H = bleu(a)
    m = grandes(m, 300)
    S = H[m]
    vsrc = np.quantile(S[:, 2], qs)
    S2 = S.copy()
    S2[:, 0] = S[:, 0] - S[:, 0].mean() + R[:, 0].mean()
    S2[:, 1] = np.clip(S[:, 1] - S[:, 1].mean() + R[:, 1].mean(), 0, 1)
    S2[:, 2] = np.interp(S[:, 2], vsrc, vref)
    out = a.copy(); out[m, :3] = rgb(S2)
    # bords du costume (pixels semi-transparents ou anticrénelés) : même correction, atténuée
    mb, Hb = bleu(np.concatenate([a[..., :3], np.ones_like(a[..., 3:])], -1))
    bord = mb & ~m
    if bord.any():
        B = Hb[bord].copy()
        B[:, 0] += R[:, 0].mean() - S[:, 0].mean()
        B[:, 2] = np.interp(B[:, 2], vsrc, vref)
        out[bord, :3] = rgb(B)
    Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(p, optimize=True)
    print(p.split('/')[-1], f'{m.sum()} px recolorés ; teinte {S[:, 0].mean():.3f} → {R[:, 0].mean():.3f}, '
          f'luminosité médiane {np.median(S[:, 2]):.2f} → {np.median(S2[:, 2]):.2f}')
