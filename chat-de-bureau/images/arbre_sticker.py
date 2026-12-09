"""2.2 : l'image du sticker « Sieste perchée » : le panier du haut d'« arbre-dort » (image d'Alexis), où Ramsès dort.

L'image entière (353 × 700 px) montre tout l'arbre : réduite à la taille d'un sticker, Ramsès y serait minuscule. Le
script garde seulement le panier et Ramsès (les lignes 0 à 215, recadrées au plus près de ce qui est opaque), sans rien
redessiner, et écrit page/img/arbre-sticker.png.

Usage, depuis chat-de-bureau/ :  python3 -I images/arbre_sticker.py
"""
from pathlib import Path

from PIL import Image

IMG = Path(__file__).resolve().parent.parent / 'page' / 'img'
BAS = 215   # sous le panier : le haut du poteau

im = Image.open(IMG / 'arbre-dort.png').convert('RGBA')
haut = im.crop((0, 0, im.width, BAS))
boite = haut.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
sortie = haut.crop(boite)
sortie.save(IMG / 'arbre-sticker.png', optimize=True)
print('arbre-sticker.png', sortie.size, 'cadre', boite)
