"""Découpe une planche de 4 images de marche (fond transparent, de gauche à droite),
met les 4 images à l'échelle de l'image « marche » d'origine, aligne la tête et les pieds,
et écrit {tenue}-marche.png, -marche2.png, -marche3.png, -marche4.png sur un même cadre.
Usage : python3 marche4.py planche.png tenue dossier_img [dossier_sortie] [correction_echelle]"""
import sys
from collections import deque
import numpy as np
from PIL import Image

planche, tenue, dimg = sys.argv[1:4]
dout = sys.argv[4] if len(sys.argv) > 4 else dimg
# Les planches générées ont une tête plus grosse que vos dessins : à hauteur égale, l'œil est 15 % plus grand
# que dans « assis ». On réduit donc de 10 % pour garder la même taille de tête d'une pose à l'autre.
CORR = float(sys.argv[5]) if len(sys.argv) > 5 else .9
SEUIL = 40          # alpha en dessous : voile laissé par le générateur, supprimé

src = Image.open(planche).convert('RGBA')
A = np.array(src)
A[A[..., 3] < SEUIL] = 0
H, W = A.shape[:2]

# 1. les 4 chats : colonnes occupées, séparées par du vide
occ = (A[..., 3] > 0).sum(0) > 0
segs, s = [], None
for xx in range(W + 1):
    o = xx < W and occ[xx]
    if o and s is None: s = xx
    if not o and s is not None:
        if xx - s > 40: segs.append((s, xx))
        s = None
assert len(segs) == 4, f'{len(segs)} images trouvées au lieu de 4 : {segs}'

def plus_grand(m):
    """Garde la plus grande tache et les petits morceaux tout proches (moustaches)."""
    h, w = m.shape
    lab = np.zeros((h, w), np.int32); n = 0; tailles = [0]
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; c = 0
        while q:
            y, x = q.popleft(); c += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    v, u = y + dy, x + dx
                    if 0 <= v < h and 0 <= u < w and m[v, u] and not lab[v, u]:
                        lab[v, u] = n; q.append((v, u))
        tailles.append(c)
    gros = int(np.argmax(tailles))
    garde = lab == gros
    ys, xs = np.nonzero(garde)
    for i in range(1, n + 1):
        if i == gros or tailles[i] < 6: continue
        yy, xx = np.nonzero(lab == i)
        # morceau à moins de 6 px du corps : on le garde
        if np.min(np.abs(ys[:, None] - yy[None, :12]) + np.abs(xs[:, None] - xx[None, :12])) < 6:
            garde |= lab == i
    return garde

ims = []
for a, b in segs:
    crop = A[:, max(0, a - 4):min(W, b + 4)].copy()
    m = plus_grand(crop[..., 3] > 0)
    crop[~m] = 0
    ys, xs = np.nonzero(m)
    crop = crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    ims.append(Image.fromarray(crop))

# 2. échelle : même hauteur que l'image « marche » d'origine (la tenue garde sa taille)
import os
orig = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'originaux', f'{tenue}-marche.png')
ref = Image.open(orig if os.path.exists(orig) else f'{dimg}/{tenue}-marche.png')   # échelle : votre dessin d'origine
rb = ref.getbbox()
ech = (rb[3] - rb[1]) / ims[0].height * CORR
def reduire(im):
    w, h = round(im.width * ech), round(im.height * ech)
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
ims = [reduire(im) for im in ims]

# 3. alignement : pieds sur la même ligne, tête au même endroit (recherche du meilleur recouvrement)
def tete(im, dx, hc, wc):
    c = np.zeros((hc, wc), bool)
    al = np.array(im)[..., 3] > 128
    y0 = hc - im.height
    c[y0:, dx:dx + im.width] = al
    return c[: int(hc * .5)]           # moitié haute : capuche et tête

hc = max(im.height for im in ims)
marge = 40
wc = max(im.width for im in ims) + 2 * marge
x0 = [marge + (ims[0].width - im.width) for im in ims]   # point de départ : bords avant alignés
t0 = tete(ims[0], x0[0], hc, wc)
for i in range(1, 4):
    best = None
    for dx in range(x0[i] - 30, x0[i] + 31):
        if dx < 0 or dx + ims[i].width > wc: continue
        t = tete(ims[i], dx, hc, wc)
        s = (t & t0).sum() / max(1, (t | t0).sum())
        if best is None or s > best[0]: best = (s, dx)
    x0[i] = best[1]
    print(f'image {i + 1} : recouvrement de la tête {best[0]:.2f}, décalage {x0[i] - x0[0]:+d} px')

# 4. un seul cadre pour les 4 images, recadré au plus juste
cadre = [Image.new('RGBA', (wc, hc)) for _ in ims]
for c, im, dx in zip(cadre, ims, x0): c.alpha_composite(im, (dx, hc - im.height))
bb = [c.getbbox() for c in cadre]
g, h_ = min(b[0] for b in bb) - 1, min(b[1] for b in bb) - 1
d, bas = max(b[2] for b in bb) + 1, hc
noms = ['marche', 'marche2', 'marche3', 'marche4']
for c, n in zip(cadre, noms):
    c.crop((g, h_, d, bas)).save(f'{dout}/{tenue}-{n}.png', optimize=True)
print('cadre', d - g, 'x', bas - h_, '— origine', ref.size, '— échelle', round(ech, 3))
