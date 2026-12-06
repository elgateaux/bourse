import json, sys
from PIL import Image, ImageDraw
V = sys.argv[1]; nums = [int(x) for x in sys.argv[2].split(',')]; out = sys.argv[3]; z = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5
man = {c['num']: c for c in json.load(open(f'{V}/candidats.json'))}
rows = []
for n in nums:
    c = man[n]; b = Image.open(f"{V}/{c['img']}"); W, H = c['w'], c['h']
    fr = [b.crop((i * W, 0, (i + 1) * W, H)) for i in range(c['n'])][:8]
    rows.append((c, fr))
W = max(c['w'] for c, _ in rows); H = max(c['h'] for c, _ in rows)
S = Image.new('RGBA', (int(W * z * 8), int((H * z + 18) * len(rows))), (255, 0, 255, 255))
d = ImageDraw.Draw(S)
for r, (c, fr) in enumerate(rows):
    y = int(r * (H * z + 18))
    d.text((4, y + 2), f"{c['num']} {c['tenue']} {c['nom']}", fill='black')
    for i, f in enumerate(fr):
        S.alpha_composite(f.resize((int(c['w'] * z), int(c['h'] * z)), Image.NEAREST), (int(i * W * z), y + 18))
S.save(out)
