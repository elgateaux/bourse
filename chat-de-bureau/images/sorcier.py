"""2.2 : efface le trait vertical de 2 px au milieu du corps de `sorcier-assis.png` (x = 75-76, y = 161-209), de la
broche jusqu'entre les pattes. L'image « corrigée » reçue le 9 décembre était identique à l'ancienne, trait compris.
Chaque pixel du trait reprend la couleur des deux colonnes voisines (x = 74 et x = 77), mélangées selon la distance :
seuls les pixels nettement plus sombres que leurs deux voisins changent. Relancer le script ne change plus rien.
Ensuite : python3 images/clignement.py sorcier et python3 images/surpris.py sorcier, puis copier les images
sorcier-assis-mi, -ferme et -surpris de images/sortie/ dans page/img/ (les variantes des yeux, sans le trait)."""
from PIL import Image
import os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'page', 'img', 'sorcier-assis.png')
X0, X1, Y0, Y1 = 75, 76, 161, 209   # le trait : colonnes X0 à X1, lignes Y0 à Y1
im = Image.open(F).convert('RGBA'); P = im.load()
lum = lambda p: sum(p[:3]) / 3
n = 0
for y in range(Y0, Y1 + 1):
    g, d = P[X0 - 1, y], P[X1 + 1, y]
    for x in range(X0, X1 + 1):
        if P[x, y][3] < 200 or lum(P[x, y]) > min(lum(g), lum(d)) - 25: continue
        t = (x - X0 + 1) / (X1 - X0 + 2)
        P[x, y] = tuple(round(g[i] * (1 - t) + d[i] * t) for i in range(3)) + (255,)
        n += 1
im.save(F)
print(f'{n} pixels du trait effacés')
