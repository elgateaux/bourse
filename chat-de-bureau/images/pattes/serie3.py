"""Série 3 : de vraies marches. Chaque jambe entière bouge (squelette.py) : la jambe au sol recule sous le corps,
l'autre se lève, se plie et passe devant. Ajoute les n° 137 et suivants à candidats.json.
Le corps reste à la même hauteur (dy = 0) : seules les jambes changent de pose, sans sautiller. vitesse : px du dessin par seconde, calculée pour que les pattes
au sol ne glissent pas (foulée / durée d'appui)."""
import json, math, os, statistics, sys, time
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
for p in (ICI, os.path.join(ICI, '..', 'pattes')):
    if os.path.isdir(p): sys.path.insert(1, p)
import squelette as sq

IMG = os.path.join(ICI, '..', '..', 'page', 'img')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'validation')
TENUES = ['naturel', 'astronaute', 'dino', 'sorcier']   # 1.9 : grenouille, fantôme et ourson retirés ; le roi a sa marche dessinée
TAU = 2 * math.pi
# (nom, démarche, n images, ms par cycle, foulée ×, lever ×, durée d'appui, queue(t), texte)
SERIE3 = [
    ('Marche', 'marche', 8, 800, 1.0, 1.0, .62, lambda t: -1 + 3 * math.sin(TAU * t),
     'La vraie marche du chat : une patte après l’autre, la jambe au sol recule sous le corps pendant que l’autre se lève et passe devant.'),
    ('Marche lente', 'marche', 12, 1200, .9, .8, .66, lambda t: -1 + 4 * math.sin(TAU * t),
     'La même marche, plus posée, en 12 images : chaque pas se voit bien.'),
    ('Pas à pas, 4 dessins', 'diagonale', 4, 600, 1.0, 1.2, .5, lambda t: -1 + 3 * math.sin(TAU * t),
     'Comme la planche du requin : 4 poses seulement, pattes écartées, rassemblées, écartées dans l’autre sens, rassemblées.'),
    ('Trot', 'diagonale', 8, 560, 1.1, 1.2, .5, lambda t: -3 + 3 * math.sin(2 * TAU * t),
     'Les pattes en diagonale avancent ensemble : allure pressée, la queue frémit.'),
    ('Marche fière', 'marche', 8, 900, 1.0, 1.6, .62, lambda t: -10 + 2 * math.sin(TAU * t),
     'Il lève haut les pattes et garde la queue relevée.'),
]

# pliage de la patte pendant qu'elle passe devant (rad) : moins sur les costumes à manchette,
# sinon le haut du coussinet sort de sous la manchette avec un bord droit
PLIE = {'naturel': (1.0, .55), 'fantome': (.8, .45), 'sorcier': (.8, .45)}

def reglages(P, tenue):
    l2 = statistics.median(j['l2'] for j in P['jambes'].values())
    F = max(12, min(26, round(.95 * l2 * (.75 if tenue == 'fantome' else 1))))
    L = max(4.0, min(9.0, .3 * l2))
    return F, L

def main():
    os.makedirs(f'{OUT}/img', exist_ok=True)
    man = json.load(open(f'{OUT}/candidats.json'))
    man = [c for c in man if c.get('serie') != 3]
    noms = {c['tenue']: c['tenueNom'] for c in man}
    num = max(c['num'] for c in man)
    t0 = time.time()
    for tenue in TENUES:
        im = Image.open(f'{IMG}/{tenue}-marche.png').convert('RGBA')
        P = sq.preparer(im, tenue)
        F, L = reglages(P, tenue)
        W, H = im.size
        for (nom, dem, n, ms, kf, kl, appui, queue, txt) in SERIE3:
            num += 1
            fr, dys = sq.cycle(im, tenue, n=n, demarche=dem, foulee=F * kf, lever=L * kl, duree_appui=appui,
                               prep=P, queue=queue, rebond='fixe',
                               plie_av=PLIE.get(tenue, (.45, .25))[0], plie_ar=PLIE.get(tenue, (.45, .25))[1])
            bande = Image.new('RGBA', (W * n, H))
            for i, f in enumerate(fr): bande.paste(f, (i * W, 0))
            fic = f'c{num:03d}-{tenue}.png'
            bande.save(f'{OUT}/img/{fic}', optimize=True)
            vit = F * kf / (appui * ms / 1000)
            man.append({'num': num, 'tenue': tenue, 'tenueNom': noms[tenue], 'nom': nom, 'demarche': dem, 'n': n, 'ms': ms,
                        'txt': txt, 'img': f'img/{fic}', 'w': W, 'h': H, 'methode': 'squelette',
                        'reglages': {'foulee': round(F * kf, 1), 'lever': round(L * kl, 1), 'duree_appui': appui},
                        'serie': 3, 'place': False, 'dy': [0] * n, 'vitesse': round(vit, 1), 'corps': dys})
            print(num, tenue, nom, f'F={F * kf:.1f} L={L * kl:.1f} v={vit:.0f}px/s', dys, f'{time.time() - t0:.0f}s', flush=True)
    json.dump(man, open(f'{OUT}/candidats.json', 'w'), ensure_ascii=False, indent=1)
    print('fin', len(man), 'candidats', round(time.time() - t0), 's')

if __name__ == '__main__':
    main()
