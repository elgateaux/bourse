"""Vraie marche : chaque jambe entière bouge, depuis la hanche ou l'épaule cachée dans le corps.

Pour chaque tenue, on découpe les 4 jambes depuis le bas du corps (contour de la fourrure ou du costume),
pas seulement le bout des pattes. Chaque jambe a trois os :
  H → K  : haut de la jambe, caché sous le corps (hanche ou épaule → genou ou coude, à la ligne de coupe) ;
  K → A  : la partie visible (avant-bras, jambe), rigide ;
  A → sol : la patte, qui reste à plat au sol et se plie quand la jambe est levée.
Une pose se calcule en plaçant la cheville A (cinématique inverse à deux os), puis chaque pixel de la jambe
suit ses os (pondération douce aux articulations), projeté sur une grille 4× et moyenné.
Le corps n'est jamais redessiné : il monte ou descend d'un pixel entier quand les jambes s'allongent ou s'écartent."""
import math
import numpy as np
from PIL import Image, ImageDraw

# Repères tracés sur les dessins « marche » (coordonnées en pixels du dessin).
# poly : contour de la jambe (on garde les pixels opaques à l'intérieur) ; K : haut de la partie visible,
# à la ligne de coupe ; A : cheville (haut de la patte). Ordre : arrière proche, arrière lointaine,
# avant lointaine, avant proche.
REPERES = {
    'naturel': {
        'NH': dict(poly=[(26, 141), (65, 141), (68, 158), (61, 166), (60, 189), (24, 189), (26, 160)], K=(47, 146), A=(44, 174)),
        'FH': dict(poly=[(85, 146), (128, 146), (129, 166), (142, 171), (142, 189), (96, 189), (86, 166)], K=(106, 150), A=(116, 175)),
        'FF': dict(poly=[(136, 149), (175, 149), (177, 189), (140, 189), (138, 166)], K=(156, 152), A=(160, 175)),
        'NF': dict(poly=[(177, 151), (212, 149), (233, 162), (249, 166), (249, 189), (199, 189), (178, 165)], K=(196, 154), A=(222, 173)),
    },
    'astronaute': {
        'NH': dict(poly=[(45, 150), (79, 150), (84, 176), (82, 202), (43, 202), (45, 170)], K=(66, 156), A=(63, 181), moignon=12),
        'FH': dict(poly=[(98, 162), (142, 162), (142, 202), (100, 202)], K=(120, 168), A=(122, 187)),
        'FF': dict(poly=[(142, 162), (187, 162), (187, 202), (144, 202)], K=(162, 168), A=(162, 187)),
        'NF': dict(poly=[(172, 148), (205, 140), (222, 160), (231, 202), (184, 202), (176, 175)], K=(192, 160), A=(207, 184)),
    },
    'grenouille': {
        'NH': dict(poly=[(32, 150), (62, 150), (66, 180), (68, 205), (29, 205), (32, 175)], K=(52, 162), A=(50, 184), moignon=12),
        'FH': dict(poly=[(82, 170), (127, 170), (133, 205), (96, 205), (83, 190)], K=(104, 176), A=(114, 190)),
        'FF': dict(poly=[(131, 170), (173, 170), (175, 205), (132, 205)], K=(152, 176), A=(153, 190)),
        'NF': dict(poly=[(160, 152), (195, 150), (212, 170), (217, 205), (175, 205), (165, 180)], K=(180, 165), A=(195, 186)),
    },
    'fantome': {
        'NH': dict(poly=[(26, 146), (64, 146), (64, 179), (26, 179)], K=(45, 151), A=(46, 163)),
        'FH': dict(poly=[(86, 140), (128, 143), (142, 160), (142, 179), (96, 179), (86, 158)], K=(105, 146), A=(118, 164)),
        'FF': dict(poly=[(143, 152), (183, 152), (185, 179), (145, 179)], K=(162, 156), A=(164, 166)),
        'NF': dict(poly=[(188, 146), (228, 144), (245, 158), (245, 179), (198, 179), (189, 160)], K=(205, 152), A=(222, 166)),
    },
    'dino': {
        'NH': dict(poly=[(48, 155), (79, 155), (84, 182), (84, 200), (47, 200), (50, 175)], K=(68, 166), A=(65, 184), moignon=12),
        'FH': dict(poly=[(98, 170), (142, 170), (142, 200), (105, 200), (99, 185)], K=(118, 176), A=(125, 188)),
        'FF': dict(poly=[(147, 170), (188, 170), (188, 200), (150, 200)], K=(167, 176), A=(168, 188)),
        'NF': dict(poly=[(178, 150), (205, 148), (222, 165), (235, 180), (235, 200), (195, 200), (182, 178)], K=(195, 165), A=(212, 185)),
    },
    'ours': {
        'NH': dict(poly=[(34, 158), (64, 158), (70, 186), (72, 207), (32, 207), (35, 180)], K=(52, 168), A=(52, 188), moignon=12),
        'FH': dict(poly=[(93, 170), (132, 170), (132, 207), (96, 207)], K=(112, 176), A=(115, 191)),
        'FF': dict(poly=[(134, 170), (172, 170), (168, 207), (134, 207)], K=(152, 176), A=(152, 191)),
        'NF': dict(poly=[(162, 158), (190, 152), (205, 172), (215, 188), (215, 207), (170, 207), (165, 185)], K=(180, 170), A=(193, 190)),
    },
    'sorcier': {
        'NH': dict(poly=[(28, 166), (68, 166), (70, 188), (62, 192), (60, 211), (27, 211), (30, 185)], K=(48, 172), A=(45, 193)),
        'FH': dict(poly=[(78, 176), (124, 176), (128, 211), (92, 211), (80, 195)], K=(100, 182), A=(108, 196)),
        'FF': dict(poly=[(128, 176), (162, 176), (166, 211), (132, 211)], K=(147, 182), A=(150, 196)),
        'NF': dict(poly=[(165, 166), (190, 164), (205, 182), (215, 192), (215, 211), (178, 211), (168, 188)], K=(182, 176), A=(198, 194)),
    },
}
ORDRE = ['FH', 'FF', 'NH', 'NF']          # ordre de dessin : jambes lointaines d'abord
AVANT = {'FF', 'NF'}
HAUT_CACHE = 5                             # longueur de l'os caché H → K : le haut de la jambe reste sous le corps
CAPE = 6                                   # rangées du corps recopiées au-dessus de la coupe (cachées au repos)
MOIGNON = 7                                # haut de jambe fixe, derrière la jambe qui bouge
CONTOUR = np.array([43, 26, 12, 255], np.uint8)

def _smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)

def _voisins(m):
    p = np.pad(m, 1)
    return [p[1 + dy:1 + dy + m.shape[0], 1 + dx:1 + dx + m.shape[1]] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]

def masque_poly(poly, W, H):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return np.array(m) > 0

def preparer(im, tenue):
    A = np.array(im.convert('RGBA'))
    A[A[..., 3] < 12] = 0                          # poussière invisible du détourage : elle suivrait les jambes
    Hh, W = A.shape[:2]
    rep = REPERES[tenue]
    yy, xx = np.mgrid[0:Hh, 0:W]
    corps = A.copy()
    jambes = {}
    for nom, r in rep.items():
        K = np.array(r['K'], float); Ap = np.array(r['A'], float)
        axe = (Ap - K) / np.linalg.norm(Ap - K)
        le_long = (xx - K[0]) * axe[0] + (yy - K[1]) * axe[1]          # distance le long de la jambe depuis K
        travers = (xx - K[0]) * -axe[1] + (yy - K[1]) * axe[0]
        # la coupe passe par K, perpendiculaire à la jambe : au-dessus, c'est le corps
        m = masque_poly(r['poly'], W, Hh) & (A[..., 3] > 0) & (le_long >= 0)
        jambes[nom] = {'m': m, 'le_long': le_long, 'travers': travers, 'K': K, 'A': Ap, 'axe': axe}
    # au niveau des pattes, tout pixel opaque appartient à une jambe : on rattache les oubliés à la plus proche
    ybas = min(j['A'][1] for j in jambes.values()) - 3
    noms = list(jambes)
    lab = np.full((Hh, W), -1, np.int16)
    for k, nom in enumerate(noms): lab[jambes[nom]['m']] = k
    reste = (A[..., 3] > 0) & (lab < 0) & (yy >= ybas)
    for _ in range(30):
        if not reste.any(): break
        P_ = np.pad(lab, 1, constant_values=-1)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            v = P_[1 + dy:1 + dy + Hh, 1 + dx:1 + dx + W]
            pr = reste & (lab < 0) & (v >= 0)
            lab[pr] = v[pr]
        reste = reste & (lab < 0)
    for k, nom in enumerate(noms):
        jambes[nom]['m'] = jambes[nom]['m'] | ((lab == k) & (yy >= ybas))
    # là où une autre jambe ou le corps cachait la jambe, son bord n'a pas de trait : quand elle s'écarte, il
    # apparaît (haut de patte coupé net). On le dessine dans la jambe, s'il n'y a pas déjà un trait foncé, sauf
    # le long de la coupe sous le corps (le_long < 3), qui reste cachée. Tenues seulement : au naturel, la
    # fourrure n'a pas de trait à l'intérieur de la silhouette.
    fonce = (A[..., 3] > 150) & (_lum(A) < SOMBRE)
    plein = A[..., 3] > 100
    traits = {}
    for nom, j in jambes.items():
        m = j['m']
        traits[nom] = (m & _croix(plein & ~m) & (j['le_long'] >= 3) & (A[..., 3] > 200)
                       & (_lum(A) > SOMBRE + 15) & ~_gonfler(fonce, 1) & (tenue != 'naturel'))
    for nom, j in jambes.items():
        corps[j['m']] = 0
    # intérieur du corps (sans le bord) : seul lui sert de cape, pour ne pas dédoubler le contour
    op = corps[..., 3] == 255
    inter = op.copy()
    for v in _voisins(op): inter &= v
    sol = max(y for y in range(Hh) if A[y, :, 3].max() > 60)
    for nom, j in jambes.items():
        m = j['m']
        spr = np.zeros_like(A)
        spr[m] = A[m]
        spr[traits[nom], :3] = CONTOUR[:3]
        t_cut = np.abs(j['travers'][m & (j['le_long'] < 3)])
        demi = (t_cut.max() if t_cut.size else 8) + 1
        # cape : le corps juste au-dessus de la coupe ; elle suit la jambe mais ne sort jamais de la silhouette
        cape = (corps[..., 3] > 0) & (j['le_long'] < 0) & (j['le_long'] >= -CAPE) & (np.abs(j['travers']) <= demi)
        spr_cape = np.zeros_like(A); spr_cape[cape] = corps[cape]
        # moignon : le haut de la jambe reste en place derrière elle, fermé par un trait de contour
        lm = rep[nom].get('moignon', MOIGNON)
        moi = m & (j['le_long'] < lm)
        spr_moi = np.zeros_like(A); spr_moi[moi] = A[moi]
        bord = moi & (j['le_long'] >= lm - 1.6) & (A[..., 3] > 200)
        spr_moi[bord] = CONTOUR
        j['moignon'] = spr_moi
        j['cape'] = spr_cape
        K, Ap = j['K'], j['A']
        cote = 1 if nom in AVANT else -1          # coude vers l'arrière (avant), genou vers l'avant (arrière)
        Hp = K - j['axe'] * HAUT_CACHE + np.array([1.5 * cote, 0])
        bas = max(y for y in range(Hh) if m[y].any())
        j.update(spr=spr, H=Hp, l1=np.linalg.norm(K - Hp), l2=np.linalg.norm(Ap - K),
                 cote=cote, bas=bas, avant=nom in AVANT)
        del j['le_long'], j['travers']
    return {'A': A, 'corps': corps, 'jambes': jambes, 'W': W, 'H': Hh, 'sol': sol}

def ik(Hp, cible, l1, l2, cote):
    """Genou K pour une hanche Hp et une cheville visée ; renvoie (K, cheville atteinte)."""
    d = cible - Hp
    L = np.linalg.norm(d)
    L2 = min(max(L, abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3)
    u = d / max(L, 1e-6)
    a = (l1 * l1 - l2 * l2 + L2 * L2) / (2 * L2)
    h = math.sqrt(max(0.0, l1 * l1 - a * a))
    n = np.array([-u[1], u[0]])                    # normale (gauche du segment, en coordonnées écran)
    # côté du genou : avant (+x) pour cote=-1 (jambe arrière), arrière (-x) pour cote=+1 (jambe avant)
    if n[0] * (-cote) < 0: n = -n
    K = Hp + u * a + n * h
    return K, Hp + u * L2

def _rot(v, th):
    c, s = math.cos(th), math.sin(th)
    return np.stack([c * v[0] - s * v[1], s * v[0] + c * v[1]])

def _ang(v):
    return math.atan2(v[1], v[0])

def poser_jambe(j, Hn, An, patte, W, Hh, ss=4, sub=8, spr=None):
    """Jambe j avec la hanche en Hn et la cheville visée en An ; patte : rotation de la patte (rad, + = orteils vers le bas)."""
    Kn, An = ik(Hn, An, j['l1'], j['l2'], j['cote'])
    H0, K0, A0 = j['H'], j['K'], j['A']
    d1 = _ang(Kn - Hn) - _ang(K0 - H0)
    d2 = _ang(An - Kn) - _ang(A0 - K0)
    S = (j['spr'] if spr is None else spr).astype(np.float32) / 255
    S[..., :3] *= S[..., 3:4]
    rr, xx = np.nonzero(S[..., 3] > 0)
    if len(rr) == 0: return np.zeros((Hh, W, 4), np.uint8)
    o = (np.arange(sub) + .5) / sub - .5
    oy, ox = np.meshgrid(o, o, indexing='ij')
    py = (rr[:, None] + oy.ravel()[None, :]).ravel()
    px = (xx[:, None] + ox.ravel()[None, :]).ravel()
    P = np.stack([px, py])
    # poids : os caché au-dessus de K, partie visible entre K et la cheville, patte sous la cheville
    axe = (A0 - K0) / np.linalg.norm(A0 - K0)
    t = (P[0] - K0[0]) * axe[0] + (P[1] - K0[1]) * axe[1]       # distance le long de la jambe depuis K
    w1 = 1 - _smooth((t + 3) / 6)                                 # 1 au-dessus de K, 0 dessous
    w3 = _smooth((P[1] - (A0[1] - 3)) / 6)                        # patte : sous la cheville
    w2 = np.clip(1 - w1 - w3, 0, 1)
    w3 = np.clip(w3, 0, 1 - w1)
    p1 = _rot(P - H0[:, None], d1) + Hn[:, None]
    p2 = _rot(P - K0[:, None], d2) + Kn[:, None]
    p3 = _rot(P - A0[:, None], patte) + An[:, None]
    X = w1 * p1[0] + w2 * p2[0] + w3 * p3[0]
    Y = w1 * p1[1] + w2 * p2[1] + w3 * p3[1]
    val = np.repeat(S[rr, xx], sub * sub, 0)
    gx = np.floor((X + .5) * ss).astype(np.int64); gy = np.floor((Y + .5) * ss).astype(np.int64)
    ok = (gx >= 0) & (gx < W * ss) & (gy >= 0) & (gy < Hh * ss)
    idx = gy[ok] * (W * ss) + gx[ok]
    N = Hh * ss * W * ss
    # quand la patte se plie, elle passe devant la manche (et la jambe devant son haut caché) au lieu de se
    # mélanger avec : sinon le bord de la manche laisse une trace grise ou verte au milieu de la patte
    prio = np.where(w3 > .5, 2, np.where(w1 > .5, 0, 1))[ok]
    haut = np.zeros(N, np.int64); np.maximum.at(haut, idx, prio)
    garde = prio == haut[idx]
    idx, val = idx[garde], val[ok][garde]
    cnt = np.bincount(idx, minlength=N).astype(np.float32)
    acc = np.stack([np.bincount(idx, weights=val[:, c], minlength=N) for c in range(4)], 1).astype(np.float32)
    acc = acc / np.maximum(cnt, 1)[:, None]
    out = acc.reshape(Hh, ss, W, ss, 4).mean((1, 3))
    return boucher(out)

def boucher(out):
    """Bouche les petits trous laissés par l'étirement (intérieur de la jambe rendu opaque), sans toucher au bord."""
    a = out[..., 3]
    plein = a > .45
    # fermeture : dilatation puis érosion (3×3)
    dil = plein.copy()
    for v in _voisins(plein): dil |= v
    ferme = dil.copy()
    for v in _voisins(dil): ferme &= v
    interieur = ferme.copy()
    for v in _voisins(ferme): interieur &= v
    trou = interieur & (a < .98)
    if trou.any():
        pm = out.copy()                                   # couleurs prémultipliées
        somme = np.zeros_like(pm); poids = np.zeros(a.shape, np.float32)
        P = np.pad(pm, ((1, 1), (1, 1), (0, 0)))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                q = P[1 + dy:1 + dy + a.shape[0], 1 + dx:1 + dx + a.shape[1]]
                somme += q; poids += q[..., 3]
        moy = somme[..., :3] / np.maximum(poids, 1e-6)[..., None]
        coul = np.where(a[..., None] > .2, pm[..., :3] / np.maximum(a, 1e-6)[..., None], moy)
        pm[..., :3] = np.where(trou[..., None], coul, pm[..., :3] / np.maximum(a, 1e-6)[..., None])
        pm[..., 3] = np.where(trou, 1.0, a)
        rgb = np.where(trou[..., None], pm[..., :3], np.where(a[..., None] > 1e-6, out[..., :3] / np.maximum(a, 1e-6)[..., None], 0))
        out = np.concatenate([rgb, pm[..., 3:4]], -1)
    else:
        al = out[..., 3:4]
        out = np.concatenate([np.where(al > 1e-6, out[..., :3] / np.maximum(al, 1e-6), 0), al], -1)
    return (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)

def nettoyer(arr, bas=75, mini=25):
    """Retire les poussières laissées par l'étirement : franges presque transparentes isolées, et petits îlots
    de pixels détachés du chat (dans les `bas` dernières rangées, là où sont les pattes)."""
    from collections import deque
    a = arr[..., 3].astype(np.int16)
    for _ in range(2):
        P = np.pad(a, 1)
        vmax = np.max([P[1 + dy:1 + dy + a.shape[0], 1 + dx:1 + dx + a.shape[1]]
                       for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx], 0)
        a = np.where((a < 160) & (vmax < 200), 0, a)
    H, W = a.shape
    y0 = max(0, H - bas)
    vu = np.zeros((H, W), bool)
    for y in range(y0, H):
        for x in np.nonzero((a[y] > 0) & ~vu[y])[0]:
            if vu[y, x]: continue
            comp = [(y, x)]; vu[y, x] = True; q = deque(comp); haut = False
            while q:
                v, u = q.popleft()
                for dv in (-1, 0, 1):
                    for du in (-1, 0, 1):
                        vv, uu = v + dv, u + du
                        if 0 <= vv < H and 0 <= uu < W and not vu[vv, uu] and a[vv, uu] > 0:
                            if vv < y0: haut = True; continue
                            vu[vv, uu] = True; comp.append((vv, uu)); q.append((vv, uu))
                if len(comp) > mini: break
            if len(comp) <= mini and not haut and not q:
                for v, u in comp: a[v, u] = 0
    out = arr.copy(); out[..., 3] = a.astype(np.uint8); out[a == 0] = 0
    return out

SOMBRE = 80                                # luminance sous laquelle un pixel fait partie d'un trait de contour

def _lum(A):
    return A[..., 0] * .3 + A[..., 1] * .59 + A[..., 2] * .11

def _croix(m):
    """Vrai là où au moins un des 4 voisins directs est vrai."""
    P = np.pad(m, 1); r = np.zeros(m.shape, bool)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        r |= P[1 + dy:1 + dy + m.shape[0], 1 + dx:1 + dx + m.shape[1]]
    return r

def _gonfler(m, n=1):
    for _ in range(n):
        r = m.copy()
        for v in _voisins(m): r |= v
        m = r
    return m

def _bords_clairs(A):
    a = A[..., 3]
    return (a > 40) & _croix(a < 40) & (_lum(A) > SOMBRE + 15)

def _aretes(A, sombre):
    """Patte claire (crème ou blanche) collée à un tissu coloré sans trait foncé entre les deux."""
    a = A[..., 3]; L = _lum(A)
    r, g, b = (A[..., c].astype(np.int16) for c in range(3))
    patte = (a > 200) & (L > 175) & (r >= g) & (g >= b - 4)          # crème ou blanc, teinte chaude
    tissu = (a > 200) & (L < 165) & (L >= SOMBRE) & ((g > r + 6) | (b > r + 6))   # vert ou bleu : jamais une ombre de patte
    return patte & _croix(tissu) & ~_gonfler(sombre, 1)

def retoucher(out, ref, zone, aretes=False):
    """Sous le ventre, là où les jambes ont bougé (zone) : lisse le bord (retire les pointes, bouche les encoches),
    puis ferme d'un trait de contour les coupes restées claires (bord sans trait foncé juste à côté).
    ref : le dessin d'origine au même décalage, dont les bords clairs voulus (poils de la queue…) sont gardés."""
    A = out.copy()
    a = A[..., 3].astype(np.int16)
    # ouverture 5×5 : retire les pointes et les dents de scie de moins de 5 px de large laissées par la coupe
    o = a > 100
    er = o
    for _ in range(2):
        e2 = er.copy()
        for v in _voisins(er): e2 &= v
        er = e2
    ouv = _gonfler(er, 2)
    a[zone & o & ~ouv] = 0
    a[zone & (a <= 100) & ~_gonfler(a > 100, 1)] = 0       # frange restée seule
    # fermeture 3×3 : bouche les encoches de 1 ou 2 px dans le bord (et entre deux mèches de poils), de la
    # couleur des pixels voisins ; le trait de contour est posé ensuite s'il manque
    o = a > 100
    fe = _gonfler(o, 1)
    for v in _voisins(_gonfler(o, 1)): fe &= v
    enc = zone & fe & ~o
    if enc.any():
        s = np.zeros(a.shape + (3,), np.float32); nb = np.zeros(a.shape, np.float32)
        Pc = np.pad(A[..., :3].astype(np.float32), ((1, 1), (1, 1), (0, 0))); Po = np.pad(o, 1)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if not (dy or dx): continue
                ov = Po[1 + dy:1 + dy + a.shape[0], 1 + dx:1 + dx + a.shape[1]]
                s += Pc[1 + dy:1 + dy + a.shape[0], 1 + dx:1 + dx + a.shape[1]] * ov[..., None]; nb += ov
        A[enc, :3] = (s[enc] / np.maximum(nb[enc], 1)[:, None] + .5).astype(np.uint8); a[enc] = 255
    A[..., 3] = a.astype(np.uint8); A[a == 0] = 0
    L = _lum(A)
    sombre = (a > 150) & (L < SOMBRE)
    cru = _bords_clairs(A) & zone & ~_gonfler(sombre, 1) & ~_gonfler(_bords_clairs(ref), 2)
    if not aretes: cru &= a > 200                        # au naturel, les mèches à demi transparentes restent claires
    # trait de 2 px, comme le dessin : le bord en contour plein, le pixel juste à l'intérieur un peu moins foncé
    dedans = _croix(cru) & ~cru & (a > 200) & (L > SOMBRE + 15) & zone
    c = CONTOUR[:3].astype(np.float32)
    A[dedans, :3] = (A[dedans, :3] * .35 + c * .65 + .5).astype(np.uint8)
    A[cru, :3] = CONTOUR[:3]
    A[cru, 3] = np.maximum(A[cru, 3], 235)
    if aretes:                                           # costumes : la patte qui sort de la manche a son trait
        sombre = (A[..., 3] > 150) & (_lum(A) < SOMBRE)
        rs = (ref[..., 3] > 150) & (_lum(ref) < SOMBRE)
        ar = _aretes(A, sombre) & zone & ~_gonfler(_aretes(ref, rs), 2)
        A[ar, :3] = CONTOUR[:3]
    return A

def coller(fond, calque):
    fs = calque[..., 3:4].astype(np.float32) / 255
    fd = fond[..., 3:4].astype(np.float32) / 255
    a = fs + fd * (1 - fs)
    rgb = (calque[..., :3] * fs + fond[..., :3] * fd * (1 - fs)) / np.maximum(a, 1e-6)
    return np.concatenate([np.clip(rgb + .5, 0, 255), np.clip(a * 255 + .5, 0, 255)], -1).astype(np.uint8)

def decaler(arr, dy):
    if dy == 0: return arr
    out = np.zeros_like(arr)
    if dy > 0: out[dy:] = arr[:-dy]
    else: out[:dy] = arr[-dy:]
    return out

# ---------- démarches ----------
DEMARCHES = {
    'marche':    {'NH': 0, 'NF': .25, 'FH': .5, 'FF': .75},      # 4 temps : la vraie marche du chat
    'diagonale': {'NH': 0, 'FF': 0, 'NF': .5, 'FH': .5},          # trot
    'amble':     {'NH': 0, 'NF': 0, 'FH': .5, 'FF': .5},
}

def trajectoire(p, duree_appui, foulee, lever, plie):
    """Position de la cheville par rapport à sa place au repos, et rotation de la patte, à la phase p."""
    p %= 1
    if p < duree_appui:
        s = p / duree_appui
        return foulee / 2 - foulee * s, 0.0, 0.0
    s = (p - duree_appui) / (1 - duree_appui)
    e = s * s * (3 - 2 * s)
    return -foulee / 2 + foulee * e, -lever * math.sin(math.pi * s), plie * math.sin(math.pi * min(1, s * 1.15))

def queue_prete(P, tenue):
    """Poids de rotation de la queue (repris de la série 2, cycle5.py), calculés une fois sur le corps."""
    if 'queue' not in P:
        import cycle5 as c5
        base = c5.QUEUE[tenue][0]
        w, _ = c5.poids_queue(P['corps'], base)
        P['queue'] = (base, w, c5.tourner)
    return P['queue']

def cycle(im, tenue, n=8, demarche='marche', foulee=26, lever=8, duree_appui=.62, plie_av=1.0, plie_ar=.55,
          rebond=True, prep=None, queue=None, propre=True):
    """queue : fonction t -> angle en degrés (> 0 = la queue s'abaisse, jamais plus de 3°), ou None.
    rebond : True = le corps suit les jambes au sol (lissé), 'fixe' = le corps reste à la même hauteur, False = aucun décalage."""
    P = prep or preparer(im, tenue)
    W, Hh = P['W'], P['H']
    off = DEMARCHES[demarche]
    images, dys, brut, etats = [], [], [], []
    for i in range(n):
        t = i / n
        poses = {}
        for nom, j in P['jambes'].items():
            dx, dy, pl = trajectoire(t + off[nom], duree_appui, foulee, lever * (1 if j['avant'] else .8),
                                     plie_av if j['avant'] else plie_ar)
            poses[nom] = (j['A'] + np.array([dx, dy]), pl, dy == 0)
        # le corps descend quand une jambe au sol est trop écartée, monte d'un cheveu quand elles passent dessous
        besoin = []
        for nom, (Ac, pl, appui) in poses.items():
            if not appui: continue
            j = P['jambes'][nom]
            L = (j['l1'] + j['l2']) * .995
            ddx = Ac[0] - j['H'][0]
            haut = math.sqrt(max(1.0, L * L - ddx * ddx))
            besoin.append((Ac[1] - j['H'][1]) - haut)      # >0 : la hanche doit descendre
        brut.append(max(besoin) if besoin else 0.0)
        etats.append(poses)
    # rebond du corps lissé sur le cycle (il descend quand les pattes s'écartent, remonte quand elles passent dessous)
    b = np.array(brut)
    b = (np.roll(b, 1) + 2 * b + np.roll(b, -1)) / 4 if n >= 4 else b
    b = np.clip(b, -1, 3)
    for i in range(n):
        poses = etats[i]
        dyc = (int(round(float(np.median(b)))) if rebond == 'fixe' else int(round(b[i]))) if rebond else 0
        corps = P['corps']
        if queue is not None:
            base, wq, tourner = queue_prete(P, tenue)
            corps = tourner(corps, base, math.radians(min(3.0, queue(i / n))), wq)
        corps = decaler(corps, dyc)
        sil = decaler(P['A'], dyc)[..., 3] > 0
        out = np.zeros_like(P['A'])
        mobile = np.zeros((Hh, W), bool)                 # tout ce qui a bougé : moignons, capes, jambes,
        for nom in ORDRE:                                # et la place des jambes au repos (le corps y est coupé)
            mobile |= decaler(P['jambes'][nom]['m'].astype(np.uint8), dyc) > 0
        for nom in ORDRE:
            moi = decaler(P['jambes'][nom]['moignon'], dyc)
            out = coller(out, moi); mobile |= moi[..., 3] > 0
        deja = np.zeros((Hh, W), bool)                   # jambes déjà posées
        for nom in ORDRE:
            j = P['jambes'][nom]
            Ac, pl, appui = poses[nom]
            Hn = j['H'] + np.array([0, dyc])
            cape = poser_jambe(j, Hn, Ac, pl, W, Hh, spr=j['cape'])
            cape[~sil] = 0
            if propre: cape[deja] = 0                   # la cape ne déborde jamais sur la patte d'une autre jambe
            out = coller(out, cape)
            jb = poser_jambe(j, Hn, Ac, pl, W, Hh)
            out = coller(out, jb)
            deja |= jb[..., 3] > 0
            mobile |= (cape[..., 3] > 0) | deja
        out = coller(out, corps)
        if propre:
            out = nettoyer(out)
            out = retoucher(out, decaler(P['A'], dyc), _gonfler(mobile, 2), aretes=tenue != 'naturel')
        images.append(Image.fromarray(out))
        dys.append(dyc)
    return images, dys

def apercu_masques(im, tenue, chemin):
    P = preparer(im, tenue)
    A = P['A'].astype(float)
    o = A.copy(); o[..., :3] = o[..., :3] * .45 + 120
    cols = {'NH': (255, 60, 60), 'FH': (60, 200, 60), 'FF': (60, 120, 255), 'NF': (255, 200, 0)}
    for nom, j in P['jambes'].items():
        m = j['m']
        o[m, :3] = o[m, :3] * .3 + np.array(cols[nom]) * .7
    img = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
    bg = Image.new('RGBA', img.size, (255, 255, 255, 255)); bg.alpha_composite(img)
    z = 3
    bg = bg.resize((bg.width * z, bg.height * z), Image.NEAREST)
    d = ImageDraw.Draw(bg)
    for nom, j in P['jambes'].items():
        for pt, c in ((j['H'], 'black'), (j['K'], 'white'), (j['A'], 'magenta')):
            d.ellipse([pt[0] * z - 4, pt[1] * z - 4, pt[0] * z + 4, pt[1] * z + 4], fill=c, outline='black')
        d.line([tuple(j['H'] * z), tuple(j['K'] * z), tuple(j['A'] * z)], fill='black', width=2)
    bg.save(chemin)
