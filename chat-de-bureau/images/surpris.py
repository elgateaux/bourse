"""Yeux écarquillés pour le sursaut : chaque œil (avec son contour) est agrandi de 30 % sur place."""
from PIL import Image, ImageDraw, ImageFilter
import os, sys, yeux
I=yeux.I; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sortie')+'/'; os.makedirs(OUT,exist_ok=True)   # à relire, puis copier dans page/img
T=sys.argv[1:] or yeux.T   # tenues à traiter (toutes par défaut), ex. : python3 surpris.py roi
G=1.32
for t in T:
    src=Image.open(I+f'{t}-assis.png').convert('RGBA'); out=src.copy()
    for bb in yeux.yeux(src,f'{t}-assis'):
        m=4; box=(bb[0]-m,bb[1]-m,bb[2]+m+1,bb[3]+m+1)
        cx,cy=(box[0]+box[2])/2,(box[1]+box[3])/2-.5
        p=src.crop(box); w,h=p.size; W2,H2=round(w*G),round(h*G)
        p=p.resize((W2,H2),Image.BICUBIC)
        # masque elliptique adouci pour fondre le bord dans la fourrure
        mk=Image.new('L',(W2,H2),0); ImageDraw.Draw(mk).ellipse([2,2,W2-3,H2-3],fill=255); mk=mk.filter(ImageFilter.GaussianBlur(1.6))
        a=p.getchannel('A').point(lambda v:255 if v>0 else 0); from PIL import ImageChops; mk=ImageChops.multiply(mk,a)
        out.paste(p,(round(cx-W2/2),round(cy-H2/2-1)),mk)
    out.save(OUT+f'{t}-assis-surpris.png')
print('ok')
