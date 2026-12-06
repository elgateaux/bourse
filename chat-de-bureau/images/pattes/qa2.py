"""Planches de contrôle de la série 2 : 4 images par animation, sur fond magenta. python3 qa2.py naturel requin ..."""
import json, os, sys
from PIL import Image, ImageDraw
V = os.environ.get('VALIDATION', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'validation'))
man = json.load(open(f'{V}/candidats.json'))
for tenue in sys.argv[1:]:
    cs = [c for c in man if c['tenue'] == tenue and c.get('serie') == 2]
    W, H = cs[0]['w'], cs[0]['h']; z = .8; tw, th = int(W * z), int(H * z)
    sheet = Image.new('RGB', (tw * 4 + 40, (th + 16) * len(cs)), 'white'); d = ImageDraw.Draw(sheet)
    for r, c in enumerate(cs):
        b = Image.open(f"{V}/{c['img']}"); n = c['n']
        d.text((4, r * (th + 16) + th // 2), str(c['num']), fill='black')
        for k, i in enumerate([0, n // 4, n // 2, 3 * n // 4]):
            f = b.crop((i * W, 0, (i + 1) * W, H))
            bg = Image.new('RGBA', (W, H + 14), (255, 0, 255, 255))
            bg.alpha_composite(f, (0, 10 + c['dy'][i]))
            sheet.paste(bg.resize((tw, int((H + 14) * z)), Image.LANCZOS).convert('RGB'), (40 + k * tw, r * (th + 16)))
    sheet.save(f'qa2-{tenue}.png')
