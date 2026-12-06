"""Repère les 4 pattes d'une image « marche » vue de profil (chat tourné vers la droite).
En remontant depuis le sol, chaque patte est une plage de pixels opaques séparée des autres ;
on la suit rangée par rangée jusqu'à ce qu'elle rejoigne le corps ou une autre patte.
Renvoie, pour chaque patte (de gauche à droite), ses plages par rangée sous la ligne de coupe."""
import numpy as np
from PIL import Image

def plages(ligne):
    r, x, n = [], 0, len(ligne)
    while x < n:
        if ligne[x]:
            d = x
            while x < n and ligne[x]: x += 1
            r.append((d, x))
        else: x += 1
    return r

def pattes(im, seuil=60):
    a = np.array(im.convert('RGBA'))[..., 3] > seuil
    H, W = a.shape
    bas = max(y for y in range(H) if a[y].any())
    suivies, ydep = [], bas
    for y in range(bas, bas - 14, -1):
        p = [q for q in plages(a[y]) if q[1] - q[0] >= 6]
        if len(p) > len(suivies): suivies, ydep = [{'rangs': {}, 'plage': q} for q in p], y
        if len(p) >= 4: break
    # rangées sous le point de départ : on les rattache à la patte la plus proche
    for s in suivies:
        s['larg0'] = s['plage'][1] - s['plage'][0]; s['rangs'][ydep] = s['plage']
    actives = list(range(len(suivies)))
    y = ydep - 1
    while actives and y > 0:
        p = plages(a[y])
        for i in list(actives):
            d, f = suivies[i]['plage']
            touche = [q for q in p if q[0] < f + 1 and q[1] > d - 1]
            if len(touche) != 1: actives.remove(i); continue
            q = touche[0]
            autres = [j for j in actives if j != i and q[0] < suivies[j]['plage'][1] + 1 and q[1] > suivies[j]['plage'][0] - 1]
            trop = (q[1] - q[0]) > max(2.2 * suivies[i]['larg0'], suivies[i]['larg0'] + 30)
            if autres or trop: actives.remove(i); continue
            suivies[i]['plage'] = q; suivies[i]['rangs'][y] = q
        y -= 1
    for s in suivies:
        # rangées entre le départ et le sol
        for yy in range(ydep + 1, bas + 1):
            p = [q for q in plages(a[yy]) if q[0] < s['plage'][1] + 40]
            d0, f0 = s['rangs'][ydep]
            pr = [q for q in plages(a[yy]) if q[0] < f0 + 2 and q[1] > d0 - 2]
            if pr: s['rangs'][yy] = (min(q[0] for q in pr), max(q[1] for q in pr))
        s['haut'] = min(s['rangs']); s['bas'] = max(s['rangs'])
        del s['plage']
    suivies.sort(key=lambda s: s['rangs'][s['bas']][0])
    return suivies

if __name__ == '__main__':
    import sys
    for t in sys.argv[1:]:
        im = Image.open(f'../../page/img/{t}-marche.png')
        ps = pattes(im)
        print(t, im.size, [(s['haut'], s['bas'], s['rangs'][s['bas']]) for s in ps])
