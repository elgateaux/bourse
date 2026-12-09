"""2.2 : relève, image par image, l'aperçu « Apercu scene arbre complete » (GIF d'Alexis, 9 décembre 2026).

Le GIF (693 × 780, 37 images) montre la scène de l'arbre à chat telle qu'Alexis la veut : l'arbre à gauche, Ramsès qui
arrive par la droite. Les huit images de l'arbre (page/img/arbre-*.png, 353 × 700, même cadre) et les dessins de Ramsès
(naturel-saut-prepare, naturel-saut-monte) y sont posés tels quels, à l'échelle 1 ; Ramsès y est retourné (tourné vers
la gauche, vers l'arbre).

Le script :
1. retrouve où le GIF pose le cadre de l'arbre (calage sur « arbre-vide ») ;
2. pour chaque image du GIF, dit laquelle des huit images de l'arbre elle montre (Ramsès dessiné dans l'arbre), ou bien
   quel dessin de Ramsès est posé devant l'arbre vide, et où : son milieu (x) et le bas du dessin (y), en px du cadre
   de l'arbre (0 = bord gauche du cadre, 700 = le sol) ;
3. écrit les lignes de JavaScript que la page reprend : les deux sauts (SAUT_PLATEAU, SAUT_PANIER) et, en commentaire,
   les deux places où il est accroupi (ARBRE.loin, ARBRE.elan). Environ 30 s.

Usage, depuis chat-de-bureau/ :  python3 -I images/arbre_apercu.py images/planches/2026-12-09_apercu-arbre-complet.gif
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / 'page' / 'img'
ARBRES = ['arbre-vide', 'arbre-griffe-1', 'arbre-griffe-2', 'arbre-plateau', 'arbre-jouet', 'arbre-regarde', 'arbre-toilette', 'arbre-dort']
DESSINS = ['naturel-saut-prepare', 'naturel-saut-monte']


def rgba(nom):
    return np.asarray(Image.open(IMG / f'{nom}.png').convert('RGBA'), float)


def poser(fond, im, x, y):
    """Pose l'image RGBA im sur fond (RGB) en (x, y), coupée aux bords."""
    c = fond.copy()
    H, W = c.shape[:2]
    h, w = im.shape[:2]
    y0, y1, x0, x1 = max(0, y), min(H, y + h), max(0, x), min(W, x + w)
    if y0 >= y1 or x0 >= x1:
        return c
    s = im[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[..., 3:4] / 255
    c[y0:y1, x0:x1] = s[..., :3] * a + c[y0:y1, x0:x1] * (1 - a)
    return c


def ecart(a, b):
    return np.abs(a - b).sum()


def main(chemin):
    g = Image.open(chemin)
    images, durees = [], []
    for i in range(g.n_frames):
        g.seek(i)
        images.append(np.asarray(g.convert('RGB'), float))
        durees.append(g.info.get('duration', 0))
    H, W = images[0].shape[:2]
    fond = np.ones((H, W, 3)) * images[0][3, 3]

    # 1. le cadre de l'arbre : la 1re image du GIF montre l'arbre vide ; on cale son coin haut gauche
    vide = rgba('arbre-vide')
    ys, xs = np.nonzero(vide[..., 3] > 40)
    nonfond = np.abs(images[0] - fond).max(2) > 30
    gy, gx = np.nonzero(nonfond[:, :W // 2])
    ox0, oy0 = gx.min() - xs.min(), gy.min() - ys.min()
    zone = (slice(None), slice(0, W // 2))
    ox, oy = min(((ecart(poser(fond, vide, ox0 + dx, oy0 + dy)[zone], images[0][zone]), ox0 + dx, oy0 + dy)
                  for dx in range(-2, 3) for dy in range(-2, 3)))[1:]
    print(f'cadre de l\'arbre dans le GIF : ({ox}, {oy})')

    arbres = {n: poser(fond, rgba(n), ox, oy) for n in ARBRES}
    dessins = {n: rgba(n)[:, ::-1] for n in DESSINS}   # retournés : tournés vers l'arbre
    lignes = []
    for i, im in enumerate(images):
        # une des huit images de l'arbre, telle quelle ?
        # (le GIF a une palette de 256 couleurs : quelques centaines de pixels diffèrent toujours un peu ; un dessin de
        # Ramsès devant l'arbre en change des dizaines de milliers)
        n, e = min(((n, (np.abs(im - a).max(2) > 40).sum()) for n, a in arbres.items()), key=lambda t: t[1])
        if e < 2000 and n != 'arbre-vide':
            lignes.append((i, durees[i], n, None, None))
            continue
        # sinon : l'arbre vide et un dessin de Ramsès devant ; d'abord la boîte de ce qui diffère de l'arbre vide
        m = np.abs(im - arbres['arbre-vide']).max(2) > 40
        yy, xx = np.nonzero(m)
        best = None   # (les deux dessins sont comparés sur la même zone : 240 px au-dessus de la boîte, 310 à côté)
        for nd, d in dessins.items():
            h, w = d.shape[:2]
            x0 = xx.max() + 1 - w   # le bord du dessin le plus loin de l'arbre
            # la hauteur : le haut de la boîte peut être coupé par le cadre du GIF, et son bas peut venir du jouet
            # suspendu (qui bouge un peu d'une image à l'autre) : on cherche d'abord grossièrement, puis finement
            def essai(x, y):
                # toujours la même zone autour de la boîte, pour que deux positions se comparent sur les mêmes pixels
                ya, yb, xa, xb = max(0, yy.min() - 240), min(H, yy.max() + 14), max(0, xx.max() - 310), min(W, xx.max() + 9)
                return ecart(poser(arbres['arbre-vide'][ya:yb, xa:xb], d, x - xa, y - ya), im[ya:yb, xa:xb])
            gros = min((essai(x0, y), y) for y in range(yy.min() - h - 10, yy.max() + 10, 4))[1]
            for dx in range(-3, 4):
                for dy in range(-4, 5):
                    s = essai(x0 + dx, gros + dy)
                    if best is None or s < best[0]:
                        best = (s, nd, x0 + dx, gros + dy, w, h)
        _, nd, x, y, w, h = best
        lignes.append((i, durees[i], nd, x + w / 2 - ox, y + h - oy))
    for i, du, n, cx, by in lignes:
        print(f'{i:2d} {du:5d} ms  {n:22s}' + (f'  milieu x = {cx:6.1f}  bas y = {by:6.1f}' if cx is not None else ''))

    # 3. les deux sauts (images de saut-monte qui se suivent), précédés de la place de départ
    def suites(nom):
        s, cur = [], []
        for t in lignes:
            if t[2] == nom:
                cur.append(t)
            elif cur:
                s.append(cur)
                cur = []
        if cur:
            s.append(cur)
        return s
    accroupi = [t for t in lignes if t[2] == 'naturel-saut-prepare']
    sauts = suites('naturel-saut-monte')
    pts = lambda s: '[' + ', '.join(f'[{round(t[3])}, {round(t[4])}]' for t in s) + ']'
    print()
    print(f'// accroupi (milieu x, bas y) : {sorted({(round(t[3]), round(t[4])) for t in accroupi})}')
    print(f'// images de saut : {[len(s) for s in sauts]}, de {sorted({t[1] for s in sauts for t in s})} ms')
    print(f'const SAUT_PLATEAU = {pts(sauts[0])};')
    print(f'const SAUT_PANIER = {pts(sauts[1])};')


if __name__ == '__main__':
    main(sys.argv[1])
