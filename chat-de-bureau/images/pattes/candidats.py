"""Fabrique tous les cycles candidats : une bande PNG par candidat (images côte à côte) et un manifeste JSON."""
import json, os, sys, time
from PIL import Image
import cycle4 as c4

ICI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ICI, '..', '..', 'page', 'img')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'validation')
NOMS = {'naturel': 'Chat naturel', 'astronaute': 'Astronaute', 'grenouille': 'Grenouille', 'fantome': 'Fantôme',
        'dino': 'Dino', 'ours': 'Ourson', 'sorcier': 'Sorcier'}
JAMBE = [  # chat naturel, fantôme, sorcier : la jambe pivote
    ('Trot léger', 'diagonale', 6, 600, dict(angle=16, lever=.2), 'Pattes en diagonale, petit balancement.'),
    ('Trot', 'diagonale', 8, 640, dict(angle=22, lever=.3), 'Pattes en diagonale, balancement moyen.'),
    ('Grand trot', 'diagonale', 8, 700, dict(angle=30, lever=.38), 'Pattes en diagonale, grandes enjambées.'),
    ('Marche de chat', 'marche', 8, 900, dict(angle=22, lever=.3), 'La vraie marche du chat : les 4 pattes l’une après l’autre.'),
    ('Marche de chat fluide', 'marche', 12, 1000, dict(angle=26, lever=.32), 'Même marche en 12 images, plus souple.'),
    ('Amble', 'amble', 8, 700, dict(angle=22, lever=.3), 'Les deux pattes d’un même côté ensemble (démarche chaloupée).'),
    ('Trottinement', 'diagonale', 8, 420, dict(angle=14, lever=.4), 'Petits pas rapides, pattes bien levées.'),
]
PATTE = [  # astronaute, grenouille, dino, ourson : le coussinet sort de la manchette
    ('Petits pas', 'diagonale', 6, 600, dict(ampl=3, haut_px=2), 'Pattes en diagonale, petits pas.'),
    ('Pas', 'diagonale', 8, 640, dict(ampl=5, haut_px=3), 'Pattes en diagonale, pas moyens.'),
    ('Grands pas', 'diagonale', 8, 700, dict(ampl=7, haut_px=4), 'Pattes en diagonale, grands pas.'),
    ('Marche de chat', 'marche', 8, 900, dict(ampl=5, haut_px=3), 'La vraie marche du chat : les 4 pattes l’une après l’autre.'),
    ('Marche de chat fluide', 'marche', 12, 1000, dict(ampl=6, haut_px=3), 'Même marche en 12 images, plus souple.'),
    ('Amble', 'amble', 8, 700, dict(ampl=5, haut_px=3), 'Les deux pattes d’un même côté ensemble (démarche chaloupée).'),
    ('Trottinement', 'diagonale', 8, 420, dict(ampl=4, haut_px=4), 'Petits pas rapides, pattes bien levées.'),
]
if __name__ == '__main__':
    os.makedirs(f'{OUT}/img', exist_ok=True)
    man = []; num = 0; t0 = time.time()
    for tenue in ['naturel', 'astronaute', 'grenouille', 'fantome', 'dino', 'ours', 'sorcier']:
        im = Image.open(f'{IMG}/{tenue}-marche.png').convert('RGBA')
        W, H = im.size
        im.save(f'{OUT}/img/{tenue}-marche.png')
        liste = JAMBE if c4.METHODE[tenue] == 'jambe' else PATTE
        for k, (nom, dem, n, ms, kw, txt) in enumerate(liste):
            num += 1
            fr, _, _ = c4.cycle(im, tenue, n=n, demarche=dem, **kw)
            bande = Image.new('RGBA', (W * n, H))
            for i, f in enumerate(fr): bande.paste(f, (i * W, 0))
            fic = f'c{num:02d}-{tenue}.png'
            bande.save(f'{OUT}/img/{fic}', optimize=True)
            man.append({'num': num, 'tenue': tenue, 'tenueNom': NOMS[tenue], 'nom': nom, 'demarche': dem, 'n': n,
                        'ms': ms, 'txt': txt, 'img': f'img/{fic}', 'w': W, 'h': H,
                        'methode': c4.METHODE[tenue], 'reglages': kw})
            print(num, tenue, nom, n, f'{os.path.getsize(f"{OUT}/img/{fic}") // 1024} Ko', flush=True)
    json.dump(man, open(f'{OUT}/candidats.json', 'w'), ensure_ascii=False, indent=1)
    print('fin', round(time.time() - t0), 's')
