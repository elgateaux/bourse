"""Série 2 : 10 nouvelles animations par tenue (queue et corps animés en plus des pattes), et la série 1 pour le requin.
Complète candidats.json (série 1, n° 1 à 49) : requin série 1 = n° 50 à 56, série 2 = n° 57 et suivants.
dy : rebond de tout le chat, image par image, en pixels du dessin (négatif = vers le haut), appliqué par l'appli."""
import json, math, os, sys, time
from PIL import Image
import cycle5 as c5
from candidats import PATTE, JAMBE, NOMS

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', '..', 'page', 'img')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'validation')
NOMS = dict(NOMS, requin='Requin')
S, A = math.sin, math.fabs
TAU = 2 * math.pi
q = lambda f: (lambda t: min(3.0, f(t)))      # la queue ne descend jamais de plus de 3° (sinon un jour apparaît)
# (nom, démarche, n, ms, réglages jambe, réglages patte, dy(t), corps(t), queue(t), sur place, texte)
SERIE2 = [
    ('Galop', 'bond', 8, 460, dict(angle=30, lever=.45), dict(ampl=6, haut_px=5),
     lambda t: -5 * A(S(TAU * t)), None, q(lambda t: -4 + 7 * S(TAU * t)), False,
     'Les deux pattes arrière, puis les deux avant : il bondit, la queue flotte.'),
    ('Course', 'diagonale', 8, 330, dict(angle=30, lever=.42), dict(ampl=7, haut_px=4),
     lambda t: -3 * A(S(TAU * t)), None, q(lambda t: -8 + 3 * S(2 * TAU * t)), False,
     'Trot très rapide, grandes foulées, queue tendue.'),
    ('À pas de loup', 'marche', 12, 1500, dict(angle=14, lever=.18), dict(ampl=3, haut_px=2),
     None, lambda t: 5, q(lambda t: 1 + 2 * S(TAU * t)), False,
     'Ventre bas, pas lents et feutrés, queue basse : il chasse.'),
    ('Sautillement', 'ensemble', 8, 560, dict(angle=0, lever=.5), dict(ampl=0, haut_px=5),
     lambda t: -10 * max(0, S(TAU * t)), lambda t: 2 * max(0, -S(TAU * t)), q(lambda t: -4 + 6 * S(TAU * (t - .15))), False,
     'Petits bonds, les quatre pattes ensemble, il s’écrase un peu en retombant.'),
    ('Pas de parade', 'diagonale', 8, 720, dict(angle=14, lever=.62), dict(ampl=3, haut_px=6),
     lambda t: -3 * A(S(TAU * t)), None, q(lambda t: -12 + 3 * S(TAU * t)), False,
     'Il lève très haut les pattes, queue dressée.'),
    ('Démarche chaloupée', 'amble', 8, 800, dict(angle=22, lever=.3), dict(ampl=5, haut_px=3),
     lambda t: -2 * A(S(TAU * t)), None, q(lambda t: -4 + 7 * S(TAU * t)), False,
     'Les pattes d’un même côté ensemble, la queue balance large.'),
    ('Trot, queue qui balance', 'diagonale', 8, 640, dict(angle=22, lever=.3), dict(ampl=5, haut_px=3),
     lambda t: -2 * A(S(TAU * t)), None, q(lambda t: -4 + 7 * S(TAU * t)), False,
     'Le trot de la série 1, avec la queue qui suit le pas.'),
    ('Trot fier, queue haute', 'diagonale', 8, 640, dict(angle=20, lever=.36), dict(ampl=4, haut_px=4),
     lambda t: -2 * A(S(TAU * t)), None, q(lambda t: -13 + 2.5 * S(2 * TAU * t)), False,
     'Trot léger, queue relevée qui frémit.'),
    ('Piétinement sur place', 'diagonale', 8, 500, dict(angle=0, lever=.45), dict(ampl=0, haut_px=5),
     lambda t: -1 * A(S(TAU * t)), None, q(lambda t: -4 + 4 * S(TAU * t)), True,
     'Il trépigne sans avancer : pour quand il attend ou qu’il s’impatiente.'),
    ('Flânerie', 'marche', 12, 1300, dict(angle=16, lever=.22), dict(ampl=4, haut_px=2),
     lambda t: -1 * A(S(2 * TAU * t)), lambda t: 1, q(lambda t: -1 + 3 * S(TAU * t)), False,
     'Marche nonchalante, corps détendu, queue qui traîne.'),
]
def dy_serie1(dem, n):
    return [-round(A(S(2 * TAU * i / n))) if dem == 'marche' else -round(2 * A(S(TAU * i / n))) for i in range(n)]

man = json.load(open(f'{OUT}/candidats.json'))
man = [c for c in man if c['num'] <= 49]
for c in man:
    c.setdefault('serie', 1); c.setdefault('place', False); c['dy'] = dy_serie1(c['demarche'], c['n'])
num = 49; t0 = time.time()
def ajoute(tenue, im, nom, dem, n, ms, kw, dy, corps, queue, place, txt, serie):
    global num
    num += 1
    W, H = im.size
    fr = c5.cycle(im, tenue, n=n, demarche=dem, corps=corps, queue=queue, **kw)
    bande = Image.new('RGBA', (W * n, H))
    for i, f in enumerate(fr): bande.paste(f, (i * W, 0))
    fic = f'c{num:03d}-{tenue}.png'
    bande.save(f'{OUT}/img/{fic}', optimize=True)
    man.append({'num': num, 'tenue': tenue, 'tenueNom': NOMS[tenue], 'nom': nom, 'demarche': dem, 'n': n, 'ms': ms,
                'txt': txt, 'img': f'img/{fic}', 'w': W, 'h': H, 'methode': c5.c4.METHODE[tenue], 'reglages': kw,
                'serie': serie, 'place': place,
                'dy': [round(dy(i / n)) if dy else 0 for i in range(n)]})
    print(num, tenue, nom, f'{time.time() - t0:.0f}s', flush=True)

im = Image.open(f'{IMG}/requin-marche.png').convert('RGBA'); im.save(f'{OUT}/img/requin-marche.png')
for (nom, dem, n, ms, kw, txt) in PATTE:
    ajoute('requin', im, nom, dem, n, ms, kw, (lambda t, d=dem: -round(A(S(2 * TAU * t))) if d == 'marche' else -round(2 * A(S(TAU * t)))), None, None, False, txt, 1)
for tenue in ['naturel', 'astronaute', 'grenouille', 'fantome', 'dino', 'ours', 'sorcier', 'requin']:
    im = Image.open(f'{IMG}/{tenue}-marche.png').convert('RGBA')
    for (nom, dem, n, ms, kj, kp_, dy, corps, queue, place, txt) in SERIE2:
        kw = kj if c5.c4.METHODE[tenue] == 'jambe' else kp_
        ajoute(tenue, im, nom, dem, n, ms, kw, dy, corps, queue, place, txt, 2)
json.dump(man, open(f'{OUT}/candidats.json', 'w'), ensure_ascii=False, indent=1)
print('fin', len(man), 'candidats', round(time.time() - t0), 's')
