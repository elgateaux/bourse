"""2.4 : les stickers d'Alexis. Découpe une planche de stickers (fond blanc uni) et range chaque sticker dans
page/img/sticker-<id>.png, puis tient à jour DESSINS_STK dans page/index.html.

Le mode d'emploi pour Alexis est dans stickers-alexis/LISEZ-MOI.md (il ne faut pas le montrer à Lilou : surprise).

Usage, depuis chat-de-bureau/ :
  python3 -I images/stickers.py --liste
      les id de l'album, leur rareté, ce qui les fait gagner, et ceux qui sont déjà dessinés.
  python3 -I images/stickers.py planche.png
      aperçu : trouve les stickers de la planche et écrit images/sortie/<planche>-numeros.png, où chacun porte son
      numéro (ordre de lecture : de gauche à droite, ligne par ligne). Rien n'est rangé.
  python3 -I images/stickers.py planche.png amour patapouf - r3 …
      range les stickers dans l'ordre de l'aperçu : le 1er devient sticker-amour.png, le 2e sticker-patapouf.png,
      « - » saute un sticker raté, etc. Il faut un id (ou « - ») par sticker trouvé.
  python3 -I images/stickers.py --retirer amour
      retire le dessin d'un sticker (l'album reprend l'ancien sticker).

Comment il découpe :
  1. le fond : depuis les bords de la planche, tout ce qui est blanc (ou presque), puis le gris pâle qui le touche
     (l'ombre portée que les générateurs ajoutent souvent). Les blancs à l'intérieur d'un sticker (yeux, reflets,
     pattes blanches entourées d'un trait) restent : ils ne touchent pas le fond ;
  2. les stickers : les morceaux qui restent, regroupés quand ils sont proches (une paillette détachée reste avec son
     sticker) ; les poussières sont ignorées ;
  3. chacun est recadré, mis à la même hauteur (HAUT px), et reçoit un épais contour blanc uniforme, arrondi, à la
     place de celui de la planche (qui n'a pas toujours la même épaisseur partout).
2.5 : une planche sur fond coloré (crème…), avec un bandeau de titre, un cadre et des décorations semées entre les
stickers (empreintes, étoiles, feuilles). Le fond se reconnaît à sa couleur (celle des bords), même enfermé dans un
cadre ; les stickers sont les grands morceaux qui portent leur contour blanc. Le bandeau (il touche le bord), le cadre,
le titre et les décorations (sans blanc, ou petits) sont laissés. Le contour blanc de la planche est gardé (moins son
liseré gris) et seulement lissé par un contour plus fin (CONTOUR_DECOR).
Seule la bibliothèque PIL (Pillow) et numpy sont nécessaires.
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(ICI, '..', 'page', 'index.html')
IMG = os.path.join(ICI, '..', 'page', 'img')
SORTIE = os.path.join(ICI, 'sortie')

HAUT = 400          # hauteur d'un sticker rangé, contour compris (px) ; l'application l'affiche plus petit
LARGE_MAX = 640     # un sticker très large est réduit pour ne pas dépasser cette largeur
CONTOUR = .04       # épaisseur du contour blanc, en part de la hauteur
COULEURS = 256      # 2.5 : le PNG rangé est en palette de 256 couleurs, tramée : cinq fois plus léger, sans différence visible
TOL_FOND = 16       # écart maximal (sur chaque canal) avec la couleur du fond pour être du fond
GRIS_PALE = 172     # le gris pâle relié au fond (ombre portée) : canal le plus sombre ≥ GRIS_PALE …
GRIS_NEUTRE = 12    # … et peu coloré (écart entre canaux ≤ GRIS_NEUTRE) ; le crème de Ramsès est plus coloré
GRAND = .1          # un morceau d'au moins cette part du plus grand est un sticker ; les plus petits sont des satellites
SATELLITE = .3      # un satellite rejoint le sticker le plus proche s'il en est à moins de cette part de sa taille
# 2.5 : planche sur fond coloré, décorée
FOND_BLANC = 236    # un fond dont le canal le plus sombre est au-dessous est coloré (crème…) : planche décorée
FOND_ENFERME = .15  # une plage de la couleur du fond d'au moins cette part de la planche est du fond (enfermée par un cadre)
BLANC_MIN = .03     # un sticker de planche décorée a au moins cette part de blanc pur (son contour découpé)
LISERE = .003       # le liseré gris autour du contour blanc, retiré (en part de la hauteur de la planche)
CONTOUR_DECOR = .02 # le contour ajouté autour du blanc gardé (plus fin : la planche en a déjà un)


def pleines(cand, atteint):
    """Propage `atteint` dans `cand` le long des lignes : un segment de `cand` touché est entièrement atteint."""
    h, w = cand.shape
    c = np.zeros((h, w + 1), bool); c[:, :w] = cand
    a = np.zeros((h, w + 1), bool); a[:, :w] = atteint & cand
    c, a = c.ravel(), a.ravel()
    debut = c & ~np.concatenate(([False], c[:-1]))
    seg = np.cumsum(debut)
    touche = np.bincount(seg[a], minlength=seg[-1] + 1) > 0
    return (c & touche[seg]).reshape(h, w + 1)[:, :w]


def remplir(cand, graine):
    """Les pixels de `cand` reliés (4-voisinage) à `graine` : par balayages alternés lignes / colonnes."""
    atteint = graine & cand
    n = -1
    while atteint.sum() != n:
        n = atteint.sum()
        atteint = pleines(cand, atteint)
        atteint = pleines(cand.T, atteint.T).T
    return atteint


def minima(masque, lab, vide):
    """Le long des lignes : chaque segment de `masque` prend le plus petit numéro qu'il porte."""
    h, w = masque.shape
    c = np.zeros((h, w + 1), bool); c[:, :w] = masque
    ll = np.full((h, w + 1), vide); ll[:, :w] = lab
    c, ll = c.ravel(), ll.ravel()
    seg = np.cumsum(c & ~np.concatenate(([False], c[:-1])))
    mini = np.full(seg[-1] + 1, vide)
    np.minimum.at(mini, seg[c], ll[c])
    return np.where(c, mini[seg], vide).reshape(h, w + 1)[:, :w]


def etiquettes(masque):
    """Composantes connexes (4-voisinage) : chaque pixel prend le plus petit numéro de sa composante."""
    h, w = masque.shape
    vide = h * w
    lab = np.where(masque, np.arange(vide).reshape(h, w), vide)
    while True:
        avant = lab
        lab = minima(masque, lab, vide)
        lab = minima(masque.T, lab.T, vide).T
        if (lab == avant).all():
            return lab


def dilater(m, r):
    """Dilatation binaire d'environ r px, en octogone (carré et croix en alternance) : un contour arrondi."""
    m = m.copy()
    for i in range(r):
        p = np.pad(m, 1)
        n = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        if i % 2 == 0:
            n |= p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
        m = n
    return m


def fond_decore(rgb, fond, cand):
    """Planche décorée : le fond est la couleur des bords, reliée aux bords ou en grande plage (dans un cadre)."""
    h, w = cand.shape
    k = max(1, round(max(h, w) / 500))
    hp, wp = -(-h // k), -(-w // k)
    petit = np.zeros((hp * k, wp * k), bool); petit[:h, :w] = cand
    petit = petit.reshape(hp, k, wp, k).all(axis=(1, 3))
    lab = etiquettes(petit)
    vide = hp * wp
    num, taille = np.unique(lab[petit], return_counts=True)
    bords = set(np.concatenate((lab[0], lab[-1], lab[:, 0], lab[:, -1])).tolist())
    garde = [n for n, t in zip(num, taille) if n in bords or t >= FOND_ENFERME * vide]
    graine = np.repeat(np.repeat(np.isin(lab, garde), k, axis=0), k, axis=1)[:h, :w]
    graine[0, :] = graine[-1, :] = graine[:, 0] = graine[:, -1] = True
    return remplir(cand, graine)


def morceaux_blancs(sticker):
    """Planche sur fond blanc : [(boîte, masque)] des stickers, petits morceaux proches rattachés."""
    h, w = sticker.shape
    # les morceaux (une version réduite du masque, pour aller vite ; un pont de 1 case recolle l'anticrénelage)
    k = max(1, round(max(h, w) / 500))
    hp, wp = -(-h // k), -(-w // k)
    petit = np.zeros((hp * k, wp * k), bool); petit[:h, :w] = sticker
    petit = petit.reshape(hp, k, wp, k).any(axis=(1, 3))
    lab = etiquettes(dilater(petit, 1))
    num, taille = np.unique(lab[petit], return_counts=True)
    morceaux = []
    for n, t in zip(num, taille):
        ys, xs = np.nonzero((lab == n) & petit)
        morceaux.append({'n': [n], 't': t, 'b': [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]})
    # les grands morceaux sont les stickers ; un petit (paillette, cœur, étoile détachés) rejoint le plus proche s'il
    # est assez près (SATELLITE de sa taille), sinon c'est une poussière
    plus = max((m['t'] for m in morceaux), default=0)
    grands = [m for m in morceaux if m['t'] >= GRAND * plus]
    ignores = 0
    for m in morceaux:
        if m in grands:
            continue
        def ecart(g):
            gx = max(0, g['b'][0] - m['b'][2], m['b'][0] - g['b'][2]); gy = max(0, g['b'][1] - m['b'][3], m['b'][1] - g['b'][3])
            return (gx * gx + gy * gy) ** .5
        g = min(grands, key=ecart)
        if ecart(g) <= SATELLITE * max(g['b'][2] - g['b'][0], g['b'][3] - g['b'][1]) and m['t'] * k * k >= 12:
            g['n'] += m['n']
        else:
            ignores += 1
    if ignores:
        print(f'{ignores} poussière(s) ignorée(s)')
    trouves = []
    for g in grands:
        groupe = np.repeat(np.repeat(np.isin(lab, g['n']), k, axis=0), k, axis=1)[:h, :w] & sticker
        ys, xs = np.nonzero(groupe)
        boite = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        trouves.append((boite, groupe[boite[1]:boite[3], boite[0]:boite[2]]))
    return trouves


def morceaux_decores(rgb, sticker):
    """Planche décorée : [(boîte, masque)] des stickers, en pleine résolution (deux stickers voisins restent séparés).
    Ni le bandeau (il touche le bord), ni le cadre (il remplit mal sa boîte), ni le titre (pas de blanc), ni les
    décorations (petites) : ce ne sont pas des satellites. Le liseré gris du bord du contour blanc part ; le blanc reste."""
    h, w = sticker.shape
    lab = etiquettes(sticker)
    num, taille = np.unique(lab[sticker], return_counts=True)
    blanc = (rgb.min(axis=2) >= 240) & ((rgb.max(axis=2) - rgb.min(axis=2)) <= 12)
    morceaux = []
    for n, t in zip(num, taille):
        if t < .002 * h * w:
            continue
        zone = lab == n
        ys, xs = np.nonzero(zone)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        if x0 == 0 or y0 == 0 or x1 >= w or y1 >= h or t < .25 * (x1 - x0) * (y1 - y0) or blanc[zone].mean() < BLANC_MIN:
            continue
        morceaux.append((t, zone, (x0, y0, x1, y1)))
    plus = max((t for t, _, _ in morceaux), default=0)
    trouves = []
    for t, zone, (x0, y0, x1, y1) in morceaux:
        if t < GRAND * plus:
            continue
        m = zone[y0:y1, x0:x1]
        m = m & ~dilater(~np.pad(m, 1), max(1, round(LISERE * max(h, w))))[1:-1, 1:-1]
        trouves.append(((x0, y0, x1, y1), m))
    return trouves


def trouver(chemin):
    """Les stickers d'une planche, en ordre de lecture : [(boîte, masque du sticker dans la boîte)], l'image RGB, et
    si la planche est décorée (fond coloré)."""
    im = Image.open(chemin).convert('RGBA')
    if np.asarray(im)[..., 3].min() < 250:
        # une planche déjà détourée (fond transparent) : on la pose sur du blanc
        fondu = Image.new('RGBA', im.size, (255, 255, 255, 255)); fondu.alpha_composite(im)
        im = fondu
    rgb = np.asarray(im.convert('RGB')).astype(np.int16)
    h, w, _ = rgb.shape
    bord = np.concatenate((rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]))
    fond = np.median(bord, axis=0)
    cand = (np.abs(rgb - fond).max(axis=2) <= TOL_FOND)
    decor = fond.min() < FOND_BLANC
    if decor:
        estfond = fond_decore(rgb, fond, cand)
    else:
        pale = (rgb.min(axis=2) >= GRIS_PALE) & ((rgb.max(axis=2) - rgb.min(axis=2)) <= GRIS_NEUTRE)
        graine = np.zeros((h, w), bool); graine[0, :] = graine[-1, :] = graine[:, 0] = graine[:, -1] = True
        estfond = remplir(cand | pale, graine)
    sticker = ~estfond
    if decor:
        trouves = morceaux_decores(rgb, sticker)
    else:
        trouves = morceaux_blancs(sticker)
    # ordre de lecture : par rangées (centres verticaux proches), puis de gauche à droite
    trouves.sort(key=lambda b: (b[0][1] + b[0][3]) / 2)
    rangs, rang = [], []
    for b in trouves:
        if rang and (b[0][1] + b[0][3]) / 2 > max(r[0][3] for r in rang):
            rangs.append(rang); rang = []
        rang.append(b)
    if rang:
        rangs.append(rang)
    ordre = [b for r in rangs for b in sorted(r, key=lambda b: b[0][0])]
    return ordre, np.asarray(im.convert('RGB')), decor


def detourer(rgb, boite, masque, contour_part=CONTOUR):
    """Un sticker rangé : recadré, à la hauteur HAUT, avec son contour blanc uniforme (RGBA)."""
    x0, y0, x1, y1 = boite
    h0, w0 = y1 - y0, x1 - x0
    # échelle : le contour compris, HAUT px de haut (et pas plus de LARGE_MAX de large)
    e = HAUT * (1 - 2 * contour_part) / h0
    e = min(e, (LARGE_MAX - 2 * contour_part * HAUT) / w0)
    r = max(1, round(contour_part * HAUT / e))          # le contour, en px de la planche
    pad = 5 * r + 3
    H, W = h0 + 2 * pad, w0 + 2 * pad
    m = np.zeros((H, W), bool); m[pad:pad + h0, pad:pad + w0] = masque
    # les trous fermés du sticker restent pleins (un blanc à l'intérieur est du dessin)
    m = ~remplir(~m, np.pad(np.zeros((H - 2, W - 2), bool), 1, constant_values=True))
    contour = dilater(m, r)
    # un sticker en plusieurs morceaux (une paillette détachée) : le blanc les relie, comme un vrai sticker découpé.
    # On épaissit jusqu'à ce que tout tienne ensemble, puis on ramène le bord à r (une fermeture)
    R = r
    while R < 5 * r and (lambda e: len(np.unique(e[e < e.size])))(etiquettes(contour)) > 1:
        R += max(1, r // 2)
        contour = ~dilater(~dilater(m, R), R - r)
    ys, xs = np.nonzero(contour)
    cy0, cy1, cx0, cx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    # les pixels de la planche (fond compris : il est blanc, comme le contour)
    src = np.full((H, W, 3), 255, np.uint8)
    hy0, hx0 = y0 - pad, x0 - pad
    sy0, sx0 = max(0, hy0), max(0, hx0)
    sy1, sx1 = min(rgb.shape[0], hy0 + H), min(rgb.shape[1], hx0 + W)
    src[sy0 - hy0:sy1 - hy0, sx0 - hx0:sx1 - hx0] = rgb[sy0:sy1, sx0:sx1]
    src[~m] = 255                                       # l'ancienne ombre grise, l'ancien contour : du blanc
    alpha = Image.fromarray((contour * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(.8, r / 12)))
    a = np.asarray(alpha).astype(np.float32)
    a = np.clip((a - 60) * 255 / 130, 0, 255)           # un bord net mais lissé
    a[m] = 255
    out = np.dstack((src, a.astype(np.uint8)))[cy0:cy1, cx0:cx1]
    im = Image.fromarray(out, 'RGBA')
    l, hauteur = max(1, round(im.width * HAUT / im.height)), HAUT
    if l > LARGE_MAX:
        l, hauteur = LARGE_MAX, max(1, round(im.height * LARGE_MAX / im.width))
    return im.resize((l, hauteur), Image.LANCZOS)


RARETE = {'c': 'commun', 'r': 'rare', 'b': 'brillant', 'o': 'ultra-rare doré'}


def album():
    """Les stickers de l'album, lus dans index.html : [(id, genre, comment l'obtenir)]. Les stickers retirés n'y sont pas."""
    texte = open(PAGE, encoding='utf-8').read()
    bloc = texte[texte.index('const STK = ['):texte.index('/* Un sticker dessiné à part')]
    res = []
    for l in bloc.splitlines():
        mid = re.search(r"\{ id: '([^']+)'", l)
        if not mid or re.search(r'\bretire: 1', l):
            continue
        val = lambda cle: (re.search(cle + r": '((?:[^'\\]|\\.)*)'", l) or [None, ''])[1].replace("\\'", "'")
        rar, t, av = val('rar'), val(r'\bt'), re.search(r'avent: (\d+)', l)
        if rar:
            genre = 'collection, ' + RARETE.get(rar, rar)
        elif av:
            genre = f'Avent, jour {av.group(1)}'
        elif t == 'palier':
            genre = 'palier'
        elif t:
            genre = 'fête ou texte'
        else:
            genre = 'exploit'
        if re.search(r'\bholo: 1', l) and rar not in ('b', 'o'):
            genre += ', brillant'
        if re.search(r'\bsecret: 1', l):
            genre += ', secret'
        res.append((mid.group(1), genre, val('nom') + (' : ' + val('comment') if val('comment') else '')))
    return res


def dessines():
    texte = open(PAGE, encoding='utf-8').read()
    m = re.search(r'const DESSINS_STK = new Set\((\[.*?\])\);', texte)
    return json.loads(m.group(1).replace("'", '"'))


def ecrire_dessines(ids):
    texte = open(PAGE, encoding='utf-8').read()
    liste = ', '.join(f"'{i}'" for i in sorted(ids))
    neuf, n = re.subn(r'const DESSINS_STK = new Set\(\[.*?\]\);', f'const DESSINS_STK = new Set([{liste}]);', texte)
    assert n == 1
    open(PAGE, 'w', encoding='utf-8').write(neuf)


def apercu(chemin, ordre, rgb):
    im = Image.fromarray(rgb).convert('RGB')
    d = ImageDraw.Draw(im)
    try:
        police = ImageFont.truetype('DejaVuSans-Bold.ttf', max(18, im.height // 30))
    except OSError:
        police = ImageFont.load_default()
    for i, (b, _) in enumerate(ordre, 1):
        d.rectangle(b, outline=(230, 40, 120), width=max(2, im.height // 400))
        d.text((b[0] + 6, b[1] + 4), str(i), fill=(230, 40, 120), font=police, stroke_width=3, stroke_fill=(255, 255, 255))
    os.makedirs(SORTIE, exist_ok=True)
    sortie = os.path.join(SORTIE, os.path.splitext(os.path.basename(chemin))[0] + '-numeros.png')
    im.save(sortie)
    return sortie


def main(args):
    if not args or args[0] in ('-h', '--aide'):
        print(__doc__); return 0
    connus = {i for i, _, _ in album()}
    if args[0] == '--liste':
        d = set(dessines())
        for i, rar, com in album():
            print(f"{'✓' if i in d else ' '} {i:<13} {rar:<30} {com}")
        print(f'{len(d)} dessinés sur {len(connus)}')
        return 0
    if args[0] == '--retirer':
        d = set(dessines()) - set(args[1:])
        for i in args[1:]:
            f = os.path.join(IMG, f'sticker-{i}.png')
            if os.path.exists(f):
                os.remove(f)
        ecrire_dessines(d)
        print('retirés :', ' '.join(args[1:]))
        return 0
    chemin, ids = args[0], args[1:]
    ordre, rgb, decor = trouver(chemin)
    print(f'{len(ordre)} stickers trouvés dans {os.path.basename(chemin)}')
    if not ids:
        print('aperçu :', apercu(chemin, ordre, rgb))
        return 0
    if len(ids) != len(ordre):
        print(f'il faut {len(ordre)} id (ou « - »), il y en a {len(ids)} : regarde l\'aperçu', file=sys.stderr)
        print('aperçu :', apercu(chemin, ordre, rgb), file=sys.stderr)
        return 1
    inconnus = [i for i in ids if i != '-' and i not in connus]
    if inconnus:
        print('id inconnus de l\'album :', ' '.join(inconnus), '(voir --liste)', file=sys.stderr)
        return 1
    d = set(dessines())
    for (boite, masque), i in zip(ordre, ids):
        if i == '-':
            continue
        st = detourer(rgb, boite, masque, CONTOUR_DECOR if decor else CONTOUR)
        st = st.quantize(COULEURS, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
        st.save(os.path.join(IMG, f'sticker-{i}.png'), optimize=True)
        d.add(i)
        print(f'sticker-{i}.png : {st.width} × {st.height}')
    ecrire_dessines(d)
    print(f'DESSINS_STK : {len(d)} stickers dessinés')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
