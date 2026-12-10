"""2.4 : le nouveau pétrissage. Il pétrit couché en pain, comme le vrai Ramsès : les deux images reçues le 10 décembre 2026
(`images/recus/2026-12-10_naturel-petrit-1.png` et `-2.png`) reprennent le cadre de `naturel-pain.png`, seules les pattes
avant changent (et les yeux, mi-clos). Elles mesurent 221 × 162 px, une ligne de plus que `naturel-pain.png` (221 × 161).
Le dessin se cale sur celui de `pain` par le haut (décalage mesuré : 0 px en x comme en y), et la ligne en trop est en bas
(le dessous des pattes) : on la retire, pour que le passage de `pain` au pétrissage se fasse sans le moindre saut.
Écrit page/img/naturel-petrit-1.png et -2.png. Relancer le script redonne les mêmes images."""
from PIL import Image
import os
ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'page', 'img')
pain = Image.open(os.path.join(IMG, 'naturel-pain.png'))
for i in (1, 2):
    im = Image.open(os.path.join(ICI, 'recus', f'2026-12-10_naturel-petrit-{i}.png')).convert('RGBA')
    assert im.width == pain.width and im.height in (pain.height, pain.height + 1), im.size
    im = im.crop((0, 0, pain.width, pain.height))
    im.save(os.path.join(IMG, f'naturel-petrit-{i}.png'), optimize=True)
    print(f'naturel-petrit-{i}.png : {im.width} × {im.height}')
