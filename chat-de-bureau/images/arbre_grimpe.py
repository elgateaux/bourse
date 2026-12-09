"""2.2.1 : vérifier où Ramsès grimpe le long du poteau (images « naturel-grimpe-1 » et « -2 » d'Alexis).

Les deux images (159 × 261 px) sont à l'échelle de l'arbre (353 × 700 px, même échelle que « saut-monte »). La page les
place avec ARBRE.grimpe (page/index.html) : x, milieu du dessin ; de, a, bas du dessin au départ et à l'arrivée ; pas,
nombre de pas. Ce script refait la scène dans le coin gauche (le dessin retourné, tourné vers l'arbre, comme dans la
page) : le dessin collé sur « arbre-vide » à chaque pas, entre « arbre-plateau » (avant) et « arbre-regarde » (après).
Des repères rouges marquent le bord du panier (y 64), le bas du panier (196), le bord du plateau (364 à 380) ; des
repères bleus, le poteau (x 94 à 141). Il affiche aussi, à chaque pas, où sont les pattes et la poitrine (px du cadre).

Ce qu'on doit voir : la poitrine contre le poteau, les pattes avant dessus ; au départ, les pattes arrière sur le bord
du plateau ; à l'arrivée, les pattes avant sur le bord du panier.

Usage, depuis chat-de-bureau/ :  python3 -I images/arbre_grimpe.py [planche.png]   (images/sortie/arbre-grimpe.png)
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

RACINE = Path(__file__).resolve().parent.parent
IMG = RACINE / 'page' / 'img'
GRIMPE = {'x': 179.5, 'de': 398, 'a': 303, 'pas': 6}   # = ARBRE.grimpe dans page/index.html


def reperes(im, seuil=128):
    """Sur l'image telle qu'elle est livrée (tournée vers la droite) : haut des pattes avant, bas des pattes arrière, bord
    de la poitrine. Le dessin touche les quatre bords de l'image (l'oreille en haut, la queue en bas à gauche) : chaque
    repère se lit dans ses propres colonnes. Pattes avant et arrière : colonnes 100 à la fin (la queue est à gauche, avant
    x = 60) ; poitrine : bord droit du corps entre y = 90 et y = 150, sous les pattes avant."""
    px, (w, h) = im.load(), im.size
    op = lambda x, y: px[x, y][3] > seuil
    avant = min(y for x in range(124, w) for y in range(h) if op(x, y))
    arriere = max(y for x in range(100, w) for y in range(150, h) if op(x, y))
    poitrine = max(x for y in range(90, 150) for x in range(w) if op(x, y))
    return avant, arriere, poitrine


def main():
    sortie = Path(sys.argv[1]) if len(sys.argv) > 1 else RACINE / 'images' / 'sortie' / 'arbre-grimpe.png'
    sortie.parent.mkdir(parents=True, exist_ok=True)
    brut = [Image.open(IMG / f'naturel-grimpe-{i}.png').convert('RGBA') for i in (1, 2)]
    R = [reperes(im) for im in brut]
    G = [ImageOps.mirror(im) for im in brut]   # coin gauche : retourné, tourné vers l'arbre
    w, h = G[0].size
    vide = Image.open(IMG / 'arbre-vide.png').convert('RGBA')
    gauche = round(GRIMPE['x'] - w / 2)   # bord gauche du dessin retourné (px du cadre)
    cases = [('arbre-plateau', Image.open(IMG / 'arbre-plateau.png').convert('RGBA'))]
    for i in range(GRIMPE['pas'] + 1):
        bas = GRIMPE['de'] + (GRIMPE['a'] - GRIMPE['de']) * i / GRIMPE['pas']
        n = i % 2   # la page : grimpe-1 au départ, puis grimpe-2, grimpe-1… et grimpe-1 à l'arrivée
        haut = round(bas) - h
        c = vide.copy()
        c.alpha_composite(G[n], (gauche, haut))
        avant, arriere, poitrine = R[n]
        print(f'pas {i} (grimpe-{n + 1}) : bas du dessin {round(bas)} ; pattes avant de x {gauche} à {gauche + w - 124}, '
              f'leur haut à y {haut + avant} ; bas des pattes arrière à y {haut + arriere} ; '
              f'poitrine à x {gauche + w - 1 - poitrine}')
        cases.append((f'pas {i} : bas {round(bas)}', c))
    cases.append(('arbre-regarde', Image.open(IMG / 'arbre-regarde.png').convert('RGBA')))
    Wc, Hc = 300, 460   # le haut du cadre : x 0 à 300, y 0 à 460
    pl = Image.new('RGBA', (len(cases) * (Wc + 8), Hc + 24), (255, 255, 255, 255))
    d = ImageDraw.Draw(pl)
    for j, (titre, c) in enumerate(cases):
        ox = j * (Wc + 8)
        pl.alpha_composite(c.crop((0, 0, Wc, Hc)), (ox, 22))
        d.text((ox + 2, 4), titre, fill=(0, 0, 0, 255))
        for y in (64, 196, 364, 380):
            d.line([(ox, 22 + y), (ox + 6, 22 + y)], fill=(255, 0, 0, 255))
        for x in (94, 141):
            d.line([(ox + x, 22 + Hc - 6), (ox + x, 22 + Hc)], fill=(0, 0, 255, 255))
    pl.save(sortie)
    print('planche :', sortie)


if __name__ == '__main__':
    main()
