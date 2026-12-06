"""Exporte dans page/img/ la « Marche » de la série 3 (validée le 6 décembre 2026) : <tenue>-pas1.png à pas8.png,
même cadrage que <tenue>-marche.png. Écrit aussi marches.json : nombre d'images, durée du cycle et vitesse (px du
dessin par seconde), pour que les pattes posées ne glissent pas. La durée du cycle est raccourcie pour les petites
foulées, afin que chaque chat avance d'au moins 45 px du dessin par seconde."""
import json, os, sys
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import squelette as sq
import serie3 as s3

IMG = os.path.join(ICI, '..', '..', 'page', 'img')
nom, dem, n, ms, kf, kl, appui, queue, txt = s3.SERIE3[0]
V_MIN = 45
out = {}
for tenue in s3.TENUES:
    im = Image.open(f'{IMG}/{tenue}-marche.png').convert('RGBA')
    P = sq.preparer(im, tenue)
    F, L = s3.reglages(P, tenue)
    pa, pr = s3.PLIE.get(tenue, (.45, .25))
    fr, dys = sq.cycle(im, tenue, n=n, demarche=dem, foulee=F * kf, lever=L * kl, duree_appui=appui,
                       prep=P, queue=queue, rebond='fixe', plie_av=pa, plie_ar=pr)
    for i, f in enumerate(fr): f.save(f'{IMG}/{tenue}-pas{i + 1}.png', optimize=True)
    duree = min(ms, round(F * kf / (appui * V_MIN) * 1000))
    out[tenue] = {'n': n, 'ms': duree, 'v': round(F * kf / (appui * duree / 1000))}
    print(tenue, out[tenue], flush=True)
json.dump(out, open(os.path.join(ICI, 'marches.json'), 'w'), indent=1)
