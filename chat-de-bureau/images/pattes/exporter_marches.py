"""Exporte les marches de la série 3 (squelette.py) pour l'application.

Par défaut, la marche en 4 temps (choisie le 6 décembre 2026 pour toutes les tenues sauf le requin, qui garde sa
planche) : variante « Pas à pas, 4 dessins », comme la planche du requin (pattes écartées, rassemblées, écartées
dans l'autre sens, rassemblées). Écrit page/img/<tenue>-4t1.png à 4t4.png, même cadrage que <tenue>-marche.png.

Avec --huit : la « Marche » en 8 images (validée le même jour, puis remplacée par les 4 temps), gardée pour une
prochaine version dans images/pattes/vraie-marche-8/<tenue>-pas1.png à pas8.png.

Écrit aussi marches.json : nombre d'images, durée du cycle (ms) et vitesse (px du dessin par seconde) pour que les
pattes posées ne glissent pas (foulée / durée d'appui). Si cette vitesse tombe sous V_MIN, le cycle est raccourci
d'autant.

Les tenues dont la marche a été dessinée à la main (images de Lilou, livrées le 7 décembre 2026 : naturel, astronaute,
dino, sorcier) ne sont pas réécrites : on les reconnaît à leur cadre, différent de celui de <tenue>-marche.png.
--force les écrase quand même."""
import json, os, sys
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import squelette as sq
import serie3 as s3

HUIT = '--huit' in sys.argv
IMG = os.path.join(ICI, '..', '..', 'page', 'img')
SORTIE = os.path.join(ICI, 'vraie-marche-8') if HUIT else IMG
NOM = (lambda i: f'pas{i}') if HUIT else (lambda i: f'4t{i}')
nom, dem, n, ms, kf, kl, appui, queue, txt = s3.SERIE3[0 if HUIT else 2]
V_MIN = 45
os.makedirs(SORTIE, exist_ok=True)
fic = os.path.join(ICI, 'marches.json')
tout = json.load(open(fic)) if os.path.exists(fic) else {}
tout = {k: v for k, v in tout.items() if k in ('quatre_temps', 'huit_images')}
out = {}
def dessinee(tenue):
    """Marche dessinée à la main : cadre différent de celui de l'image « marche », ou marche en 3 images
    (pas de 4t4 : le naturel depuis la 1.9, dont l'image « marche » est 4t1 elle-même)."""
    f = f'{IMG}/{tenue}-4t1.png'
    return os.path.exists(f) and (not os.path.exists(f'{IMG}/{tenue}-4t4.png') or Image.open(f).size != Image.open(f'{IMG}/{tenue}-marche.png').size)
for tenue in s3.TENUES:
    if not HUIT and '--force' not in sys.argv and dessinee(tenue):
        print(tenue, ': marche dessinée à la main, gardée telle quelle'); out[tenue] = tout.get('quatre_temps', {}).get('tenues', {}).get(tenue); continue
    im = Image.open(f'{IMG}/{tenue}-marche.png').convert('RGBA')
    P = sq.preparer(im, tenue)
    F, L = s3.reglages(P, tenue)
    pa, pr = s3.PLIE.get(tenue, (.45, .25))
    fr, dys = sq.cycle(im, tenue, n=n, demarche=dem, foulee=F * kf, lever=L * kl, duree_appui=appui,
                       prep=P, queue=queue, rebond='fixe', plie_av=pa, plie_ar=pr)
    for i, f in enumerate(fr): f.save(f'{SORTIE}/{tenue}-{NOM(i + 1)}.png', optimize=True)
    duree = min(ms, round(F * kf / (appui * V_MIN) * 1000))
    out[tenue] = {'n': n, 'ms': duree, 'v': round(F * kf / (appui * duree / 1000))}
    print(tenue, out[tenue], flush=True)
tout['huit_images' if HUIT else 'quatre_temps'] = {'variante': nom, 'images': [NOM(i + 1) for i in range(n)], 'tenues': out}
json.dump(tout, open(fic, 'w'), ensure_ascii=False, indent=1)
