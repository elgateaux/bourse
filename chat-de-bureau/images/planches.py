"""Découpe les planches de poses (images/planches/*.png, PNG transparents) en dessins séparés.
Les planches sans vraie transparence (damier gris et blanc dessiné dans l'image) sont signalées et laissées de côté.
Chaque dessin est un groupe de pixels opaques (les petits éléments proches, cœurs ou « ! », restent avec lui).
Les étiquettes de rubrique (« Marche & Course »…) sont reconnues et écartées. Les dessins sont numérotés
par rangée, de gauche à droite, et rangés dans sortie/planches/<planche>/ avec une planche contact numérotée.
Usage : python3 planches.py [planche.png …]"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np, os, sys, json
ICI = os.path.dirname(os.path.abspath(__file__))
SOURCES = sys.argv[1:] or sorted(os.path.join(ICI, 'planches', f) for f in os.listdir(os.path.join(ICI, 'planches')) if f.endswith('.png'))
SEUIL, ECART, AIRE_MIN = 64, 3, 250   # alpha minimal ; écart (px) en dessous duquel deux morceaux font un dessin ; aire minimale


def composantes(m):
    """Étiquette les groupes de pixels vrais (voisinage 8) ; renvoie la carte et le nombre de groupes."""
    H, W = m.shape
    lab = np.zeros((H, W), np.int32)
    n = 0
    ys, xs = np.nonzero(m)
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]:
            continue
        n += 1
        pile = [(y0, x0)]
        lab[y0, x0] = n
        while pile:
            y, x = pile.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n
                        pile.append((yy, xx))
    return lab, n


def separer(m):
    """Deux chats qui se touchent sur la planche : on coupe à la colonne la plus creuse du milieu,
    si chaque côté garde au moins 30 % du dessin (une baguette ou un jouet fin ne déclenche pas la coupe)."""
    mq = m['masque']
    col = mq.sum(axis=0)
    L = len(col)
    if L < 150:
        return [m]
    a, b = int(L * .25), int(L * .75)
    c = a + int(np.argmin(col[a:b]))
    gauche, droite = int(mq[:, :c].sum()), int(mq[:, c:].sum())
    if col[c] > .22 * col.max() or min(gauche, droite) < .3 * m['aire']:
        return [m]
    x0, y0, x1, y1 = m['bb']
    res = []
    for sl, dx in ((np.s_[:, :c], 0), (np.s_[:, c:], c)):
        part = np.zeros_like(mq); part[sl] = mq[sl]
        ys, xs = np.nonzero(part)
        bx0, by0, bx1, by1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        res.append({'bb': (x0 + bx0, y0 + by0, x0 + bx1, y0 + by1), 'aire': int(part.sum()), 'etiquette': False, 'masque': part[by0:by1, bx0:bx1]})
    return res


def decouper(src):
    nom = os.path.splitext(os.path.basename(src))[0]
    im = Image.open(src)
    if im.mode != 'RGBA' or np.array(im.getchannel('A')).min() == 255:
        print(nom, ': pas de vraie transparence (damier dessiné dans l\'image) ; à détourer d\'abord, rien de découpé')
        return
    A = np.array(im)
    alpha = A[:, :, 3]
    plein = alpha >= SEUIL
    gros = np.array(Image.fromarray(plein.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(ECART))) > 0
    lab, n = composantes(gros)
    morceaux = []
    for k in range(1, n + 1):
        zone = (lab == k) & plein
        aire = int(zone.sum())
        if aire < AIRE_MIN:
            continue
        ys, xs = np.nonzero(zone)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        rgb = A[ys, xs, :3].astype(float)
        clair = float((rgb.mean(axis=1) > 200).mean())
        # étiquette : bandeau bas et large (29 px de haut), surtout crème clair
        etiquette = (y1 - y0) <= 40 and (x1 - x0) >= 3 * (y1 - y0) and clair > .5
        morceaux.append({'bb': (x0, y0, x1, y1), 'aire': aire, 'etiquette': etiquette, 'masque': zone[y0:y1, x0:x1]})
    dessins = []
    for m in morceaux:
        if not m['etiquette']:
            dessins += separer(m)
    # rangées : on trie par bas de dessin, et un dessin rejoint la rangée dont il chevauche la hauteur
    dessins.sort(key=lambda m: (m['bb'][1] + m['bb'][3]) / 2)
    rangees = []
    for m in dessins:
        cy = (m['bb'][1] + m['bb'][3]) / 2
        for r in rangees:
            if r['y0'] - 10 <= cy <= r['y1'] + 10:
                r['m'].append(m); r['y0'] = min(r['y0'], m['bb'][1]); r['y1'] = max(r['y1'], m['bb'][3]); break
        else:
            rangees.append({'y0': m['bb'][1], 'y1': m['bb'][3], 'm': [m]})
    rangees.sort(key=lambda r: r['y0'])
    sortie = os.path.join(ICI, 'sortie', 'planches', nom)
    os.makedirs(sortie, exist_ok=True)
    for f in os.listdir(sortie):
        os.remove(os.path.join(sortie, f))
    liste, i = [], 0
    for ri, r in enumerate(rangees):
        for m in sorted(r['m'], key=lambda m: m['bb'][0]):
            i += 1
            x0, y0, x1, y1 = m['bb']
            morceau = A[y0:y1, x0:x1].copy()
            morceau[:, :, 3] = np.where(m['masque'], morceau[:, :, 3], 0)
            f = f'{i:03d}.png'
            Image.fromarray(morceau).save(os.path.join(sortie, f))
            liste.append({'n': i, 'rangee': ri + 1, 'fichier': f, 'x': x0, 'y': y0, 'l': x1 - x0, 'h': y1 - y0})
    with open(os.path.join(sortie, 'dessins.json'), 'w') as fh:
        json.dump(liste, fh, indent=1)
    contact(liste, sortie, nom)
    print(nom, ':', len(liste), 'dessins en', len(rangees), 'rangées ;', sum(m['etiquette'] for m in morceaux), 'étiquettes écartées')


def contact(liste, sortie, nom, haut=150, larg=1500):
    """Planche contact : chaque dessin à sa taille d'origine, numéroté, sur un damier clair."""
    try:
        police = ImageFont.truetype('DejaVuSans-Bold.ttf', 15)
    except OSError:
        police = ImageFont.load_default()
    cases, x, y, ligne = [], 8, 8, 0
    for d in liste:
        im = Image.open(os.path.join(sortie, d['fichier']))
        w = max(im.width, 40) + 12
        if x + w > larg:
            x, y = 8, y + ligne + 30
            ligne = 0
        cases.append((d, im, x, y))
        x += w
        ligne = max(ligne, im.height)
    H = y + ligne + 30
    c = Image.new('RGBA', (larg, H), (255, 255, 255, 255))
    dr = ImageDraw.Draw(c)
    for yy in range(0, H, 16):
        for xx in range(0, larg, 16):
            if (xx // 16 + yy // 16) % 2:
                dr.rectangle((xx, yy, xx + 15, yy + 15), fill=(236, 236, 236, 255))
    for d, im, x, y in cases:
        c.alpha_composite(im, (x, y))
        dr.text((x, y + im.height + 2), str(d['n']), fill=(200, 30, 40, 255), font=police)
    c.convert('RGB').save(os.path.join(sortie, f'contact-{nom}.png'))


for s in SOURCES:
    decouper(s)
