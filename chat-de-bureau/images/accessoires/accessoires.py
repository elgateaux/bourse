"""Dessine les accessoires et les visiteurs du chat, dans le style de ses dessins : trait sombre, aplats, ombre et
reflet doux. Chaque objet est tracé 4× plus grand, puis réduit (les bords restent nets mais lissés, comme le chat).
Sorties dans page/img/ :
  pelote.png                     pelote de laine (le chat la pousse, puis jongle avec sur le dos)
  carton-fond.png, carton-devant.png   le carton, en deux calques : le chat passe entre les deux
  jouet.png                      poisson en peluche, rapporté pour la pause
  oiseau-1.png, oiseau-2.png, oiseau-pose.png   mésange bleue : ailes hautes, ailes basses, posée
  souris-1.png, souris-2.png     souris qui court (deux temps)
Tailles en pixels du dessin : le chat « marche » fait 250 × 188."""
import math, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ICI, '..', '..', 'page', 'img')
S = 4                                     # suréchantillonnage
TRAIT = (26, 18, 17, 255)                 # le trait des dessins du chat (brun presque noir)

class Toile:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))
    def p(self, pts): return [(x * S, y * S) for x, y in pts]
    def masque(self, forme, pts, **kw):
        m = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(m)
        getattr(d, forme)(self.p(pts) if forme == 'polygon' else [v * S for v in pts], fill=255, **kw)
        return m
    def peindre(self, m, couleur):
        calque = Image.new('RGBA', self.im.size, couleur)
        self.im.paste(calque, (0, 0), m)
    def forme(self, forme, pts, couleur, trait=1.4):
        """Aplat cerné : le trait est la forme épaissie, peinte dessous."""
        m = self.masque(forme, pts)
        if trait:
            t = int(round(trait * S)) | 1
            self.peindre(m.filter(ImageFilter.MaxFilter(t * 2 - 1 if t > 1 else 3)), TRAIT)
        self.peindre(m, couleur)
        return m
    def dans(self, m, forme, pts, couleur, flou=0):
        """Peint une forme (ombre, reflet, motif) seulement à l'intérieur du masque m."""
        n = self.masque(forme, pts)
        if flou: n = n.filter(ImageFilter.GaussianBlur(flou * S))
        self.peindre(ImageChops.multiply(n, m), couleur)
    def ligne(self, pts, couleur, ep=1.0, m=None):
        calque = Image.new('L', self.im.size, 0)
        ImageDraw.Draw(calque).line(self.p(pts), fill=255, width=max(1, int(ep * S)), joint='curve')
        if m is not None: calque = ImageChops.multiply(calque, m)
        self.peindre(calque, couleur)
    def arc(self, boite, a0, a1, couleur, ep=1.0, m=None):
        calque = Image.new('L', self.im.size, 0)
        ImageDraw.Draw(calque).arc([v * S for v in boite], a0, a1, fill=255, width=max(1, int(ep * S)))
        if m is not None: calque = ImageChops.multiply(calque, m)
        self.peindre(calque, couleur)
    def contour(self, ep=1.2):
        """Renforce le trait extérieur de toute la silhouette."""
        a = self.im.getchannel('A').point(lambda v: 255 if v > 30 else 0)
        t = int(round(ep * S)) * 2 + 1
        dil = a.filter(ImageFilter.MaxFilter(t))
        fond = Image.new('RGBA', self.im.size, (0, 0, 0, 0)); fond.paste(Image.new('RGBA', self.im.size, TRAIT), (0, 0), dil)
        fond.alpha_composite(self.im); self.im = fond
    def finir(self, nom):
        im = self.im.resize((self.w, self.h), Image.LANCZOS)
        im.save(os.path.join(OUT, nom), optimize=True)
        return im

def courbe(f, n=24):
    return [f(i / n) for i in range(n + 1)]

# ---------- pelote de laine ----------
def pelote():
    T = Toile(56, 56); cx, cy, r = 27, 29, 22
    ROSE, OMBRE, CLAIR, FIL_F, FIL_C = (226, 84, 104, 255), (176, 48, 72, 255), (244, 140, 152, 255), (150, 34, 60, 255), (252, 178, 186, 255)
    # bout de fil qui dépasse
    T.ligne(courbe(lambda t: (cx + 14 + 14 * t, cy + 16 + 6 * math.sin(t * 5))), TRAIT, 3.2)
    T.ligne(courbe(lambda t: (cx + 14 + 14 * t, cy + 16 + 6 * math.sin(t * 5))), ROSE, 1.6)
    m = T.forme('ellipse', [cx - r, cy - r, cx + r, cy + r], ROSE)
    T.dans(m, 'ellipse', [cx - r + 7, cy - r + 9, cx + r + 12, cy + r + 12], OMBRE, flou=2)
    # brins de laine : arcs croisés, foncés puis clairs
    for i, (dx, dy, rx, ry, a0, a1) in enumerate([(-6, -2, 26, 18, 200, 340), (4, 6, 30, 22, 180, 330), (-10, 8, 22, 26, 250, 30),
                                                   (8, -8, 18, 28, 100, 250), (0, 0, 34, 12, 190, 350), (-4, -12, 30, 16, 20, 170)]):
        b = [cx + dx - rx, cy + dy - ry, cx + dx + rx, cy + dy + ry]
        T.arc(b, a0, a1, FIL_F, 1.1, m)
        T.arc([v + (0.9 if j % 2 else -0.9) for j, v in enumerate(b)], a0, a1, FIL_C if i % 2 else CLAIR, 0.8, m)
    T.dans(m, 'ellipse', [cx - 15, cy - 17, cx - 3, cy - 8], (255, 214, 220, 210), flou=2)
    T.contour(0.6)
    return T.finir('pelote.png')

# ---------- carton ----------
def carton():
    W, H = 250, 124
    KRAFT, KRAFT_F, KRAFT_C, DEDANS, SCOTCH = (204, 146, 88, 255), (166, 110, 60, 255), (226, 176, 116, 255), (120, 78, 42, 255), (236, 222, 176, 230)
    fond = Toile(W, H)
    # rabat du fond, debout derrière, et rabats des côtés, ouverts vers l'extérieur
    m = fond.forme('polygon', [(42, 46), (52, 12), (198, 12), (208, 46)], DEDANS)
    fond.dans(m, 'polygon', [(42, 46), (52, 12), (80, 12), (72, 46)], (96, 60, 30, 255), flou=1.5)
    fond.ligne([(60, 20), (190, 20)], (140, 94, 52, 255), 0.8, m)
    m = fond.forme('polygon', [(14, 48), (2, 16), (20, 8), (40, 46)], KRAFT_F)
    fond.dans(m, 'polygon', [(2, 16), (20, 8), (24, 18), (8, 26)], KRAFT, flou=1.5)
    m = fond.forme('polygon', [(236, 48), (248, 16), (230, 8), (210, 46)], KRAFT_F)
    fond.dans(m, 'polygon', [(248, 16), (230, 8), (226, 18), (242, 26)], KRAFT, flou=1.5)
    fond.contour(0.5)
    fond.finir('carton-fond.png')
    dev = Toile(W, H)
    m = dev.forme('polygon', [(12, 46), (238, 46), (236, 121), (14, 121)], KRAFT)
    dev.dans(m, 'polygon', [(196, 40), (240, 40), (240, 124), (202, 124)], KRAFT_F, flou=4)       # côté ombré
    dev.dans(m, 'polygon', [(0, 104), (250, 104), (250, 124), (0, 124)], KRAFT_F, flou=3)         # pied ombré
    dev.dans(m, 'polygon', [(14, 50), (60, 50), (40, 118), (14, 118)], KRAFT_C, flou=4)            # lumière à gauche
    # rabat avant, rabattu vers l'extérieur
    m2 = dev.forme('polygon', [(10, 46), (240, 46), (234, 66), (16, 66)], KRAFT_C)
    dev.dans(m2, 'polygon', [(10, 58), (240, 58), (240, 70), (10, 70)], KRAFT, flou=2)
    dev.ligne([(14, 47.5), (236, 47.5)], (246, 206, 150, 255), 1.0, m2)
    # bout de scotch arraché et empreinte de patte imprimée
    dev.forme('polygon', [(116, 44), (134, 44), (133, 62), (128, 59), (123, 63), (117, 60)], SCOTCH, trait=0.6)
    for (px, py, r) in [(198, 98, 7), (188, 86, 3), (196, 82, 3), (205, 83, 3), (211, 89, 3)]:
        dev.dans(m, 'ellipse', [px - r, py - r * .85, px + r, py + r * .85], (120, 74, 36, 255))
    dev.ligne([(30, 84), (58, 84)], (150, 98, 54, 255), 1.0, m)
    dev.ligne([(44, 76), (44, 96)], (150, 98, 54, 255), 1.0, m)
    dev.ligne([(38, 82), (44, 76), (50, 82)], (150, 98, 54, 255), 1.0, m)
    dev.contour(0.5)
    dev.finir('carton-devant.png')

# ---------- poisson en peluche ----------
def jouet():
    T = Toile(62, 36)
    OR, OR_F, OR_C, BLEU = (244, 140, 64, 255), (206, 96, 40, 255), (255, 186, 120, 255), (86, 150, 222, 255)
    T.forme('polygon', [(16, 18), (2, 5), (6, 18), (2, 31)], BLEU)                    # queue
    T.forme('polygon', [(26, 9), (34, 2), (42, 9)], BLEU)                            # nageoire
    m = T.forme('ellipse', [10, 6, 58, 30], OR)
    T.dans(m, 'ellipse', [6, 16, 60, 40], OR_F, flou=2)
    T.dans(m, 'ellipse', [22, 8, 44, 16], OR_C, flou=1.5)
    for xx in (24, 32):
        T.arc([xx - 4, 6, xx + 4, 30], 270, 90, OR_F, 1.2, m)                        # rayures
    T.ligne([(14, 20), (54, 20)], (255, 230, 200, 255), 0.6, m)                      # couture
    for i in range(7):
        T.ligne([(15 + i * 5.5, 22.5), (17.5 + i * 5.5, 22.5)], (150, 70, 30, 255), 0.6, m)
    T.forme('ellipse', [45, 12, 51, 18], (30, 22, 22, 255), trait=0)                 # œil
    T.forme('ellipse', [46.5, 13, 48.5, 15], (255, 255, 255, 255), trait=0)
    T.arc([48, 18, 55, 24], 20, 150, TRAIT, 0.8)                                     # sourire
    T.forme('ellipse', [40, 19, 44, 22], (250, 150, 160, 200), trait=0)              # joue
    T.contour(0.6)
    return T.finir('jouet.png')

# ---------- mésange bleue ----------
def oiseau(ailes, nom):
    T = Toile(52, 44)
    BLEU, BLEU_F, JAUNE, JAUNE_F, VERT = (70, 132, 214, 255), (40, 86, 160, 255), (244, 212, 64, 255), (214, 170, 40, 255), (138, 164, 80, 255)
    if ailes == 'pose':                                                               # pattes
        T.ligne([(24, 34), (22, 42)], TRAIT, 1.2); T.ligne([(30, 34), (31, 42)], TRAIT, 1.2)
    T.forme('polygon', [(12, 22), (1, 18), (3, 25), (12, 28)], BLEU)                   # queue
    if ailes == 'haut':                                                               # aile lointaine
        T.forme('polygon', [(22, 18), (14, 2), (24, 6), (30, 18)], BLEU_F)
    m = T.forme('ellipse', [9, 14, 41, 36], JAUNE)                                    # corps
    T.dans(m, 'ellipse', [6, 8, 44, 23], VERT)                                        # dos vert
    T.dans(m, 'ellipse', [10, 28, 42, 44], JAUNE_F, flou=1.5)
    T.ligne([(30, 24), (28, 31)], (40, 36, 40, 255), 1.0, m)                          # trait noir du ventre
    h = T.forme('ellipse', [28, 7, 46, 25], (252, 252, 250, 255))                     # tête, joue blanche
    T.dans(h, 'ellipse', [27, 3, 47, 14.5], BLEU)                                     # calotte bleue
    T.dans(h, 'polygon', [(28, 15.5), (46, 15), (46, 17.4), (29, 18.2)], (34, 34, 46, 255))  # trait noir de l'œil
    T.arc([26, 9, 46, 29], 60, 160, BLEU_F, 1.6, h)                                   # collier bleu foncé
    T.dans(h, 'ellipse', [37, 21, 45, 28], (34, 34, 46, 255))                         # bavette
    T.forme('ellipse', [38.6, 14.2, 42.4, 18], (16, 12, 12, 255), trait=0.4)          # œil
    T.forme('ellipse', [39.5, 14.7, 40.7, 15.9], (255, 255, 255, 255), trait=0)
    T.forme('polygon', [(45, 16), (51, 18), (45, 20)], (60, 52, 50, 255), trait=0.6)  # bec
    if ailes == 'haut':
        w = T.forme('polygon', [(18, 20), (11, 1), (17, 3), (21, 1), (25, 5), (30, 20)], BLEU)
        for xx in (15, 20): T.ligne([(xx, 4), (xx + 6, 18)], BLEU_F, 0.8, w)
        T.ligne([(19, 19), (29, 19)], (230, 240, 255, 255), 0.7, w)
    elif ailes == 'bas':
        w = T.forme('polygon', [(16, 22), (11, 39), (16, 37), (19, 40), (24, 34), (30, 22)], BLEU)
        for xx in (15, 20): T.ligne([(xx + 4, 24), (xx - 1, 37)], BLEU_F, 0.8, w)
        T.ligne([(18, 23), (29, 23)], (230, 240, 255, 255), 0.7, w)
    else:
        w = T.forme('ellipse', [12, 17, 32, 29], BLEU)
        T.dans(w, 'ellipse', [12, 23, 32, 32], BLEU_F)
        T.ligne([(16, 22), (28, 22)], (230, 240, 255, 255), 0.7, w)                    # liseré blanc
    T.contour(0.5)
    return T.finir(nom)

# ---------- souris ----------
def souris(temps, nom):
    T = Toile(70, 40)
    GRIS, GRIS_F, GRIS_C, ROSE = (150, 148, 160, 255), (110, 108, 122, 255), (206, 204, 214, 255), (238, 156, 172, 255)
    T.ligne(courbe(lambda t: (16 - 15 * t, 28 - 10 * math.sin(t * 3.2))), TRAIT, 2.4)   # queue
    T.ligne(courbe(lambda t: (16 - 15 * t, 28 - 10 * math.sin(t * 3.2))), ROSE, 1.1)
    av, ar = ((40, 33, 48, 39), (18, 33, 12, 39)) if temps == 1 else ((36, 33, 30, 39), (22, 33, 28, 39))
    for (x0, y0, x1, y1) in (ar,):                                                  # patte arrière
        T.ligne([(x0, y0), (x1, y1)], TRAIT, 2.6); T.ligne([(x0, y0), (x1, y1)], ROSE, 1.2)
    m = T.forme('ellipse', [12, 14, 52, 36], GRIS)                                   # corps
    T.dans(m, 'ellipse', [16, 26, 50, 42], GRIS_C, flou=1.5)
    T.dans(m, 'ellipse', [10, 10, 40, 24], GRIS_F, flou=2)
    for (x0, y0, x1, y1) in (av,):                                                  # patte avant
        T.ligne([(x0, y0), (x1, y1)], TRAIT, 2.6); T.ligne([(x0, y0), (x1, y1)], ROSE, 1.2)
    o = T.forme('ellipse', [34, 4, 48, 18], GRIS)                                    # oreille
    T.dans(o, 'ellipse', [36.5, 6.5, 45.5, 15.5], ROSE)
    t = T.forme('polygon', [(40, 16), (50, 14), (64, 22), (62, 26), (48, 30), (40, 28)], GRIS)   # tête
    T.dans(t, 'polygon', [(44, 25), (63, 23), (62, 27), (48, 31)], GRIS_C)
    T.forme('ellipse', [61.5, 20.5, 66.5, 25.5], ROSE, trait=0.6)                    # nez
    T.forme('ellipse', [51, 17, 55.5, 21.5], (16, 12, 12, 255), trait=0)            # œil
    T.forme('ellipse', [52, 17.6, 53.4, 19], (255, 255, 255, 255), trait=0)
    for dy in (-2, 1.5):                                                             # moustaches
        T.ligne([(60, 24), (69, 24 + dy * 1.6)], (60, 56, 62, 255), 0.5)
    T.contour(0.5)
    return T.finir(nom)

if __name__ == '__main__':
    pelote(); carton(); jouet()
    oiseau('haut', 'oiseau-1.png'); oiseau('bas', 'oiseau-2.png'); oiseau('pose', 'oiseau-pose.png')
    souris(1, 'souris-1.png'); souris(2, 'souris-2.png')
    print('ok')
