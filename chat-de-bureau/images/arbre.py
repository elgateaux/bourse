"""L'arbre à chat de la 2.1, à partir des cinq planches du 9 décembre 2026 (images/planches/2026-12-09_arbre-*.jpg).

Chaque planche (JPEG 2048 × 512, fond blanc) montre quatre vignettes : Ramsès ET l'arbre. D'une planche à l'autre,
l'arbre n'a pas tout à fait la même forme (rapport hauteur / largeur de 1,91 à 2,30). Échanger les vignettes telles
quelles ferait bouger l'arbre à l'écran. Le script fait donc :

1. découpe les vignettes (6 px de marge pour ôter les traits de séparation) et retire le fond blanc, du bord vers
   l'intérieur, puis le blanc enfermé (entre les poteaux, entre la queue et le poteau, près du jouet) ;
2. reconstruit l'arbre vide de chaque planche : pour chaque pixel, la couleur sur laquelle deux vignettes
   s'accordent (Ramsès n'est jamais au même endroit sur les quatre), transparent si l'une des vignettes l'est ;
3. prend l'arbre vide de la planche « descente » comme arbre de référence (« arbre-vide ») ;
4. cale chaque planche sur la référence : une échelle en x, une en y et un décalage, ajustés sur des repères
   (planche du bas, plateau, poteau, panier) ; écart restant de 2 px au plus, sauf « sieste » et « jouet », calées
   sur le plateau, là où est Ramsès ;
5. isole Ramsès dans chaque vignette : ce qui diffère de l'arbre vide de sa planche, étendu à travers les couleurs
   du chat (l'arbre est plus saturé : sisal, osier), trous bouchés, contour sombre gardé, éclats fins retirés ;
6. écrit, pour chaque vignette, un calque : Ramsès et ses abords immédiats (14 px), tirés du dessin ; le reste de
   l'arbre vient de la référence, qui reste immobile ; le liseré blanchâtre du JPEG est retiré des bords ;
7. écrit aussi « arbre-sans-oiseau » (la référence sans le jouet suspendu, pour la planche « jouet », où le jouet
   devient une souris), « arbre-souris » (la référence où pend la souris de la 2e vignette de « jouet », à la place de
   l'oiseau : le même jouet du début à la fin de la scène), « arbre-dort » (l'image du sticker : « arbre-souris » et
   Ramsès endormi sur le plateau) et arbre.json : taille du cadre, échelle, position de Ramsès dans chaque vignette.

Les calques font tous la taille du cadre de l'arbre : la page les pose exactement sur « arbre-vide ».
Usage : python3 arbre.py   (écrit dans page/img/ et images/sortie/arbre/)"""
from PIL import Image, ImageFilter
import numpy as np, os, json
from collections import deque

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'page', 'img')
SORTIE = os.path.join(ICI, 'sortie', 'arbre')
PLANCHES = ['1-jouet', '2-grimpe', '3-sieste', '4-griffe', '5-descente']
NOM = {p: p.split('-', 1)[1] for p in PLANCHES}
M = 6                                  # marge retirée autour de chaque vignette
DECALE = {('2-grimpe', 1): -24}        # sur la 1re vignette de « grimpe », l'arbre est 24 px plus à droite
LOCAL = {'1-jouet', '3-sieste'}        # calées sur le plateau et le poteau, là où est Ramsès
MX, MY = 90, 24                        # marges du cadre de sortie autour de la vignette de 500 px
ECHELLE = 1.06                         # vignette → pixels des dessins de Ramsès (assis : 205 px ici, 216 px dans naturel-assis)
ABORDS = 14                            # px du dessin gardés autour de Ramsès
# « descente-4 » (il repart à pied) : Ramsès y est dessiné à 0,7 de sa taille, en partie derrière le poteau ; la page ne
# le joue pas (passer de là à son dessin habituel le ferait grossir d'un coup). Gardé dans la planche contact seulement.
PAS_JOUE = {('5-descente', 4)}


# ---------- outils ----------
def dilate(m, r):
    return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 127


def erode(m, r):
    return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * r + 1))) > 127


def atteint(passage, depart):
    """Ce que l'on atteint depuis « depart » en restant dans « passage » (voisinage 4)."""
    r = depart & passage
    while True:
        n = r.copy()
        n[1:] |= r[:-1]; n[:-1] |= r[1:]; n[:, 1:] |= r[:, :-1]; n[:, :-1] |= r[:, 1:]
        n &= passage
        if (n == r).all():
            return r
        r = n


def bord(shape):
    b = np.zeros(shape, bool); b[0] = b[-1] = True; b[:, 0] = b[:, -1] = True
    return b


def boucher(m):
    return ~atteint(~m, bord(m.shape))


def composantes(m):
    """Liste des groupes de pixels vrais (voisinage 4), chacun en tableau d'indices (ys, xs)."""
    H, W = m.shape
    vu = np.zeros((H, W), bool)
    res = []
    for y0, x0 in zip(*np.nonzero(m)):
        if vu[y0, x0]:
            continue
        pile = deque([(y0, x0)]); vu[y0, x0] = True; ys = []; xs = []
        while pile:
            y, x = pile.popleft(); ys.append(y); xs.append(x)
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not vu[yy, xx]:
                    vu[yy, xx] = True; pile.append((yy, xx))
        res.append((np.array(ys), np.array(xs)))
    return res


def garder(m, aire_min=0, epaisseur_min=0, part_min=0.0):
    cs = composantes(m)
    if not cs:
        return m
    grand = max(len(c[0]) for c in cs)
    out = np.zeros_like(m)
    for ys, xs in cs:
        if len(ys) < aire_min or len(ys) < part_min * grand:
            continue
        if min(xs.max() - xs.min(), ys.max() - ys.min()) + 1 <= epaisseur_min:
            continue
        out[ys, xs] = True
    return out


def couleur_arbre(a):
    """Sisal, osier, bois : plus saturés que le pelage de Ramsès (crème, marron, blanc)."""
    rgb = a[..., :3].astype(float) / 255
    mx = rgb.max(-1); mn = rgb.min(-1); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    return ((s >= .47) & (mx >= .3)) | ((s >= .36) & (mx >= .82) & (h >= .06) & (h <= .13))


def presque_blanc(a, mini=226, ecart=14):
    mn = a[..., :3].min(-1).astype(int); mx = a[..., :3].max(-1).astype(int)
    return (a[..., 3] > 0) & (mn >= mini) & (mx - mn <= ecart)


# ---------- 1. découpe et fond ----------
def vignettes(p):
    im = Image.open(os.path.join(ICI, 'planches', f'2026-12-09_arbre-{p}.jpg')).convert('RGB')
    res = []
    for i in range(4):
        v = np.array(im.crop((512 * i + M, M, 512 * (i + 1) - M, 512 - M)).convert('RGBA'))
        dx = DECALE.get((p, i + 1), 0)
        if dx:
            v = np.roll(v, dx, axis=1)
            if dx < 0: v[:, dx:] = 255
            else: v[:, :dx] = 255
        fond = presque_blanc(v, 232, 16)
        v[atteint(fond, bord(fond.shape))] = 0
        # le blanc du fond enfermé (entre la queue et le poteau, près du jouet…) : presque pur, 40 px au moins ;
        # les pattes blanches de Ramsès, ombrées, ne forment jamais une telle tache
        for ys, xs in composantes(presque_blanc(v)):
            if len(ys) >= 40:
                v[ys, xs] = 0
        res.append(v)
    return res


# ---------- 2. arbre vide d'une planche ----------
def arbre_vide(vs):
    F = np.stack(vs).astype(int)                                  # 4 × H × W × 4
    paires = [(a, b) for a in range(4) for b in range(a + 1, 4)]
    d = np.stack([np.abs(F[a, ..., :3] - F[b, ..., :3]).sum(-1) for a, b in paires])
    k = d.argmin(0)
    out = np.zeros(F.shape[1:], int)
    for n, (a, b) in enumerate(paires):
        sel = k == n
        out[sel] = (F[a][sel] + F[b][sel]) // 2
    out[(F[..., 3] == 0).any(0)] = 0
    return out.astype(np.uint8)


def ote_rectangle(vs, vide):
    """Le blanc enfermé entre les deux poteaux du bas : grande zone presque blanche dans la moitié basse."""
    H = vide.shape[0]
    zone = np.zeros(vide.shape[:2], bool)
    for ys, xs in composantes(presque_blanc(vide)):
        if len(ys) > 1500 and ys.mean() > H * .5:
            zone[ys, xs] = True
    for v in vs + [vide]:
        v[zone & presque_blanc(v)] = 0


# ---------- 4. repères et calage ----------
def reperes(a):
    B = (a[..., 3] > 200) & couleur_arbre(a)
    rows = B.sum(1)
    ys = np.nonzero(rows > 3)[0]; top, bot = int(ys[0]), int(ys[-1]); h = bot - top

    def ext(y0, y1):
        xs = np.sort(np.nonzero(B[y0:y1])[1]); n = len(xs)
        return int(xs[int(n * .01)]), int(xs[int(n * .99) - 1])
    mid = top + int(h * .45) + int(rows[top + int(h * .45): top + int(h * .72)].argmax())
    yp = (top + int(h * .2) + mid) // 2
    return dict(top=top, bot=bot, mid=mid, pl=ext(bot - int(h * .03), bot + 1), ba=ext(top + int(h * .04), top + int(h * .12)),
                pt=ext(mid - 2, mid + 3), po=ext(yp - 6, yp + 6))


def ajuste(r, c, local=False):
    cles = ['pt', 'po'] if local else ['pl', 'ba', 'pt', 'po']
    X = [(r[k][j], c[k][j]) for k in cles for j in (0, 1)]
    Y = [(r[k], c[k]) for k in ('top', 'mid', 'bot')]

    def fit(P):
        p = np.array(P, float); s = np.polyfit(p[:, 0], p[:, 1], 1)
        return float(s[0]), float(s[1]), float(np.abs(np.polyval(s, p[:, 0]) - p[:, 1]).max())
    return fit(X), fit(Y)


def cale(a, sx, tx, sy, ty, W, H, plus_proche=False):
    im = Image.fromarray(a, 'RGBA') if a.ndim == 3 else Image.fromarray((a * 255).astype(np.uint8))
    if a.ndim == 3:
        im = im.convert('RGBa')                                   # alpha prémultiplié : pas de liseré noir
    out = im.transform((W, H), Image.AFFINE, (1 / sx, 0, -(MX + tx) / sx, 0, 1 / sy, -(MY + ty) / sy),
                       resample=Image.NEAREST if plus_proche else Image.BICUBIC)
    return np.array(out.convert('RGBA')) if a.ndim == 3 else np.array(out) > 127


# ---------- 5. Ramsès dans une vignette ----------
def chat(v, vide, T=54, R=6):
    op = v[..., 3] > 0
    arb = op & couleur_arbre(v)
    cand = op & ~arb
    fonce = op & (v[..., :3].max(-1) < 120)
    dif = op & ((vide[..., 3] == 0) | (np.abs(v[..., :3].astype(int) - vide[..., :3].astype(int)).sum(-1) > T))
    graine = garder(dif & cand, 80)
    m = garder((dilate(graine, R) & cand) | graine, 150)
    murs = m | arb | (dilate(m, 2) & fonce)
    murs = erode(dilate(murs, 2), 2)
    trous = ((boucher(murs) & ~murs) | (murs & ~arb)) & cand
    proche = dilate(m, 2)
    for ys, xs in composantes(trous):
        if proche[ys, xs].any():
            m[ys, xs] = True
    m |= dilate(m, 2) & fonce
    return garder(m, 150, 6, .03)


def oiseau(vide, rp):
    """Le jouet suspendu sous le bout droit du plateau (à droite du poteau de droite)."""
    H, W = vide.shape[:2]
    y0 = rp['mid'] + 8; y1 = min(H, rp['mid'] + 150)
    x0 = rp['pt'][1] - 42; x1 = min(W, rp['pt'][1] + 40)
    z = np.zeros((H, W), bool); z[y0:y1, x0:x1] = True
    # le poteau de droite reste : colonnes d'arbre sous le plateau
    pot = (vide[..., 3] > 0) & couleur_arbre(vide); pot[:y0] = False
    cols = pot[y0 + 40:y0 + 80, x0:x1].sum(0) > 20
    if cols.any():
        xr = x0 + int(np.nonzero(cols)[0].max())
        z[:, :xr + 2] = False
    z &= vide[..., 3] > 0
    # le dessous du plateau (sisal, osier) reste : seul le jouet et sa ficelle partent
    plateau = couleur_arbre(vide); plateau[rp['mid'] + 18:] = False
    return z & ~plateau


def sans_liseré(a, passes=2):
    a = a.copy()
    for _ in range(passes):
        op = a[..., 3] > 0
        voisin_vide = ~op
        v = np.zeros_like(op); v[1:] |= voisin_vide[:-1]; v[:-1] |= voisin_vide[1:]; v[:, 1:] |= voisin_vide[:, :-1]; v[:, :-1] |= voisin_vide[:, 1:]
        a[op & v & presque_blanc(a, 205, 24)] = 0
    return a


def main():
    os.makedirs(SORTIE, exist_ok=True)
    V = {p: vignettes(p) for p in PLANCHES}
    VIDE = {}
    for p in PLANCHES:
        VIDE[p] = arbre_vide(V[p]); ote_rectangle(V[p], VIDE[p])
    ref = VIDE['5-descente']; rc = reperes(ref)
    W, H = 500 + 2 * MX, 500 + MY
    arbre = sans_liseré(cale(ref, 1, 0, 1, 0, W, H))
    rp = reperes(arbre)
    sans = arbre.copy(); ois = oiseau(arbre, rp); sans[ois] = 0
    ois_zone = dilate(ois, 6)
    calques = {}; infos = {}
    for p in PLANCHES:
        r = reperes(VIDE[p]); (sx, tx, ex), (sy, ty, ey) = ajuste(r, rc, p in LOCAL)
        infos[p] = dict(sx=round(sx, 4), sy=round(sy, 4), ecart_x=round(ex, 1), ecart_y=round(ey, 1))
        print(f'{p:11} sx={sx:.3f} sy={sy:.3f} écart max x={ex:.1f} y={ey:.1f}')
        for i, v in enumerate(V[p], 1):
            m = chat(v, VIDE[p])
            vc = cale(v, sx, tx, sy, ty, W, H); mc = cale(m, sx, tx, sy, ty, W, H, True)
            zone = dilate(erode(dilate(boucher(dilate(mc, 4)), 5), 5), ABORDS)
            # tout ce qui dépasse de l'arbre de référence (pattes, queue au-dessus du sol) vient du dessin
            dehors = (vc[..., 3] > 0) & (arbre[..., 3] == 0)
            dehors = dilate(erode(dehors, 2), 2)
            zone |= dehors & dilate(mc, 40)
            if p != '1-jouet':
                zone &= ~ois_zone                                # le jouet suspendu est celui de l'arbre
            elif i == 1:
                zone &= ~ois_zone                                # 1re vignette : encore l'oiseau de l'arbre
            c = vc.copy(); c[~zone] = 0
            calques[(p, i)] = sans_liseré(c)
            # position de Ramsès dans la vignette : boîte de son masque (pixels du cadre)
            ys, xs = np.nonzero(mc)
            infos[f'{NOM[p]}-{i}'] = dict(g=int(xs.min()), d=int(xs.max()), h=int(ys.min()), b=int(ys.max()))
    # recadrage commun : tout ce qui est visible, plus 2 px
    tout = arbre[..., 3] > 0
    for c in calques.values():
        tout |= c[..., 3] > 0
    ys, xs = np.nonzero(tout)
    x0, x1, y0, y1 = int(max(0, xs.min() - 2)), int(min(W, xs.max() + 3)), int(max(0, ys.min() - 2)), int(min(H, ys.max() + 3))
    def ecrit(a, nom):
        Image.fromarray(a[y0:y1, x0:x1], 'RGBA').save(os.path.join(IMG, nom + '.png'), optimize=True)
    ecrit(arbre, 'arbre-vide'); ecrit(sans, 'arbre-sans-oiseau')
    # la souris suspendue de la 2e vignette de « jouet » (ficelle comprise), à droite du poteau, sous le plateau
    ys, xs = np.nonzero(ois)
    c2 = calques[('1-jouet', 2)]
    jouet = (c2[..., 3] > 0) & dilate(ois, 24)
    jouet[:, :xs.min() + 4] = False; jouet[:ys.min() - 12] = False
    souris = sans.copy(); souris[jouet] = c2[jouet]
    ecrit(souris, 'arbre-souris')
    # le sticker : Ramsès endormi sur le plateau, recadré au plus près
    d = Image.fromarray(souris, 'RGBA'); d.alpha_composite(Image.fromarray(calques[('3-sieste', 4)], 'RGBA'))
    d = d.crop(d.getbbox()); d.save(os.path.join(IMG, 'arbre-dort.png'), optimize=True)
    for (p, i), c in calques.items():
        if (p, i) not in PAS_JOUE:
            ecrit(c, f'arbre-{NOM[p]}-{i}')
    rp2 = {k: int(v) - y0 if k in ('top', 'bot', 'mid') else (int(v[0]) - x0, int(v[1]) - x0) for k, v in rp.items()}
    for k, v in list(infos.items()):
        if 'g' in v:
            infos[k] = dict(g=v['g'] - x0, d=v['d'] - x0, h=v['h'] - y0, b=v['b'] - y0)
    meta = dict(cadre=[int(x1 - x0), int(y1 - y0)], echelle=ECHELLE, reperes=rp2, vignettes=infos)
    json.dump(meta, open(os.path.join(SORTIE, 'arbre.json'), 'w'), indent=1, ensure_ascii=False)
    # planche contact : la référence, puis chaque calque posé dessus, sur fond bleu
    tw, th = x1 - x0, y1 - y0
    pc = Image.new('RGBA', (5 * tw, 4 * th), (110, 150, 200, 255))
    base = Image.fromarray(arbre[y0:y1, x0:x1], 'RGBA'); base2 = Image.fromarray(sans[y0:y1, x0:x1], 'RGBA')
    for r_, p in enumerate(PLANCHES):
        for i in range(1, 5):
            t = Image.new('RGBA', (tw, th)); t.alpha_composite(base2 if (p == '1-jouet' and i > 1) else base)
            t.alpha_composite(Image.fromarray(calques[(p, i)][y0:y1, x0:x1], 'RGBA'))
            pc.alpha_composite(t, (r_ * tw, (i - 1) * th))
    pc.save(os.path.join(SORTIE, 'planche-contact.png'))
    print('cadre', meta['cadre'], 'repères', rp2)


if __name__ == '__main__':
    main()
