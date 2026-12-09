"""Ramsès couché contre son carton (2.1), à partir de la planche du 9 décembre 2026 (images/planches/2026-12-09_carton.jpg).

La planche (JPEG 2048 × 512, fond blanc) montre quatre vignettes. Les trois premières (oreilles, tête, saut) sont les
images du carton déjà dans l'appli (carton-oreilles, carton-tete, carton-saut : même carton, même cadre). La
quatrième montre Ramsès couché devant un carton dessiné autrement (de trois quarts, plus grand que lui). Le
script n'en garde que Ramsès, pour le coucher contre le carton habituel :

1. découpe la 4e vignette (x de 1538 à 2048) ;
2. sépare trois régions, à partir de graines sûres : le fond (le blanc relié au bord), le carton (les grands
   aplats beige-orangé) et Ramsès (les grands aplats crème, plus trois disques dans la queue et deux dans l'oreille
   gauche, qui ont la couleur du carton) ; chaque pixel rejoint la région voisine dont la couleur est la plus proche
   (croissance de régions par ordre d'écart de couleur, comme une ligne de partage des eaux) ;
3. retire les éclats fins (ouverture de 2 px) et garde le plus grand morceau ;
4. coupe aux ciseaux ce qui reste du carton au-dessus de l'oreille gauche et le liseré clair du bord du carton, à
   gauche de la tête (deux polygones, en pixels de la vignette) ;
5. écrit page/img/carton-couche.png (Ramsès seul, recadré) et images/sortie/carton/couche.json : taille, échelle
   (pixels des dessins de Ramsès par pixel de la vignette, pour que l'écart entre ses yeux soit celui de
   « naturel-assis » et « naturel-pain ») et position du milieu des yeux.

Usage : python3 -I carton.py   (environ 2 s)"""
from PIL import Image, ImageDraw
import numpy as np, os, json, heapq
from collections import deque

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', 'page', 'img')
SORTIE = os.path.join(ICI, 'sortie', 'carton')
PLANCHE = os.path.join(ICI, 'planches', '2026-12-09_carton.jpg')
X0, X1 = 1538, 2048                    # la 4e vignette
YEUX_RAMSES = 44.0                     # écart des yeux, en px des dessins (naturel-assis 42,7 ; naturel-pain 44,2 ; carton-tete 45,0)
GRAINES_CHAT = [(400, 60, 22), (440, 110, 14), (360, 40, 10),   # la queue (y, x, rayon)
                (246, 346, 6), (240, 342, 4)]                    # l'oreille gauche
CISEAUX = [
    # le carton au-dessus de l'oreille gauche : le bord haut du polygone longe le contour de l'oreille, 1 px au-dessus
    [(290, 196), (420, 196), (420, 246.5), (382, 246.5), (372, 239.5), (363, 232.5), (356, 227.5), (348, 220.5),
     (342, 218), (333, 217.5), (328, 220), (327.5, 262), (290, 262)],
    # le liseré clair du bord haut du carton, à gauche de la tête
    [(240, 240), (327.5, 240), (327.5, 285), (240, 285)]]
VOISINS = ((1, 0), (-1, 0), (0, 1), (0, -1))


def composantes(m):
    """Étiquette les composantes 4-connexes de m ; renvoie les étiquettes et la taille de chacune."""
    H, W = m.shape; lab = np.zeros(m.shape, int); tailles = [0]
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        n = len(tailles); q = deque([(y0, x0)]); lab[y0, x0] = n; c = 0
        while q:
            y, x = q.popleft(); c += 1
            for dy, dx in VOISINS:
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
        tailles.append(c)
    return lab, np.array(tailles)


def grandes(m, seuil):
    lab, t = composantes(m); g = t[lab] > seuil; g[lab == 0] = False
    return g


def dilate(m, n=1):
    for _ in range(n):
        m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m


def polygone(pts, W, H):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon(pts, fill=1)
    return np.asarray(im).astype(bool)


def yeux(a, m):
    """Milieu des deux yeux bleus et écart entre eux."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    ys, xs = np.nonzero((b > r + 50) & (b > g + 10) & m)
    mid = (xs.min() + xs.max()) / 2; G = xs < mid
    g1, d1 = (xs[G].mean(), ys[G].mean()), (xs[~G].mean(), ys[~G].mean())
    return ((g1[0] + d1[0]) / 2, (g1[1] + d1[1]) / 2), d1[0] - g1[0]


def main():
    os.makedirs(SORTIE, exist_ok=True)
    a = np.asarray(Image.open(PLANCHE).convert('RGB'))[:, X0:X1].astype(float)
    H, W, _ = a.shape
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(2), a.min(2); v = mx / 255; s = (mx - mn) / np.maximum(mx, 1); d = np.maximum(mx - mn, 1e-6)
    teinte = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    carton = (teinte > 20) & (teinte < 40) & (s > .36) & (s < .62) & (v > .66) & (v < .95)
    blanc = (v > .93) & (s < .06)
    creme = (s < .3) & (v > .78) & ~blanc

    # 2. graines, puis croissance par ordre d'écart de couleur
    lab, _ = composantes(blanc)
    bord = (set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])) - {0}
    R = np.full((H, W), -1)
    R[np.isin(lab, list(bord))] = 0
    g_carton = grandes(carton, 1500); R[g_carton] = 1
    g_chat = grandes(creme, 1500)
    yy, xx = np.mgrid[:H, :W]
    for cy, cx, rr in GRAINES_CHAT:
        g_chat |= (yy - cy) ** 2 + (xx - cx) ** 2 < rr * rr
    R[g_chat & ~g_carton] = 2
    pq = []
    def pousse(y, x):
        for dy, dx in VOISINS:
            y2, x2 = y + dy, x + dx
            if 0 <= y2 < H and 0 <= x2 < W and R[y2, x2] < 0:
                heapq.heappush(pq, (float(np.abs(a[y2, x2] - a[y, x]).sum()), y2, x2, R[y, x]))
    for y, x in zip(*np.nonzero(R >= 0)):
        pousse(y, x)
    while pq:
        _, y, x, l = heapq.heappop(pq)
        if R[y, x] < 0:
            R[y, x] = l; pousse(y, x)

    # 3. éclats fins retirés, plus grand morceau gardé
    chat = R == 2
    ouvert = dilate(~dilate(~chat, 2), 2)
    lab, t = composantes(ouvert)
    chat &= dilate(lab == np.argmax(t[1:]) + 1, 1)
    # 4. ciseaux
    for p in CISEAUX:
        chat &= ~polygone(p, W, H)

    # 5. sortie
    rgba = np.dstack([a, chat * 255.]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA'); bb = im.getbbox(); im = im.crop(bb)
    im.save(os.path.join(IMG, 'carton-couche.png'), optimize=True)
    (ex, ey), ecart = yeux(a, chat)
    info = {'source': os.path.basename(PLANCHE), 'vignette_x': [X0, X1], 'cadre': bb, 'w': im.width, 'h': im.height,
            'echelle': round(YEUX_RAMSES / ecart, 4), 'ecart_yeux': round(ecart, 1),
            'yeux': [round(ex - bb[0], 1), round(ey - bb[1], 1)]}
    json.dump(info, open(os.path.join(SORTIE, 'couche.json'), 'w'), indent=1)
    apercu = Image.new('RGBA', im.size, (40, 44, 52, 255)); apercu.alpha_composite(im)
    apercu.save(os.path.join(SORTIE, 'apercu-couche.png'))
    print(json.dumps(info))


if __name__ == '__main__':
    main()
