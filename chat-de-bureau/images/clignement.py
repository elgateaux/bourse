"""Fabrique les images « yeux mi-clos » et « yeux fermés » à partir des images assis et pain.
Les yeux sont repérés par leur couleur bleue ; on les recouvre de fourrure (remplissage par
diffusion depuis le pourtour), puis on dessine la paupière."""
from PIL import Image, ImageDraw
import os, random, sys, yeux
I=yeux.I; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sortie')+'/'; os.makedirs(OUT,exist_ok=True)   # à relire, puis copier dans page/img
T=sys.argv[1:] or yeux.T   # tenues à traiter (toutes par défaut), ex. : python3 clignement.py roi
TRAIT=(52,34,30)
random.seed(7)
def remplir(im,masque):
    P=im.load(); conn={p:P[p][:3] for p in [(x,y) for x in range(im.width) for y in range(im.height)] if False}
    inc=set(masque); val={}
    W,H=im.size
    # pourtour connu
    def connu(p): return p not in inc and 0<=p[0]<W and 0<=p[1]<H and P[p][3]>200
    while inc:
        front=[]
        for (x,y) in inc:
            vs=[val.get(q) or P[q][:3] for q in ((x+dx,y+dy) for dx in (-1,0,1) for dy in (-1,0,1) if dx or dy) if (q in val) or connu(q)]
            if len(vs)>=3: front.append(((x,y),tuple(sum(c[i] for c in vs)/len(vs) for i in range(3))))
        if not front: front=[(p,(150,110,90)) for p in list(inc)[:1]]
        for p,c in front: val[p]=c; inc.discard(p)
    for p,c in val.items():
        n=random.uniform(-5,5)
        P[p]=tuple(max(0,min(255,round(c[i]+n))) for i in range(3))+(255,)
def ellipse(bb,m=2):
    x0,y0,x1,y1=bb[0]-m,bb[1]-m-1,bb[2]+m,bb[3]+m
    cx,cy=(x0+x1)/2,(y0+y1)/2; rx,ry=(x1-x0)/2+.5,(y1-y0)/2+.5
    return [(x,y) for x in range(int(x0),int(x1)+1) for y in range(int(y0),int(y1)+1) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1],(cx,cy,rx,ry)
def trait(im,pts,ep=2.2):
    S=6; ov=Image.new('RGBA',(im.width*S,im.height*S),(0,0,0,0)); d=ImageDraw.Draw(ov)
    d.line([(x*S+S/2,y*S+S/2) for x,y in pts],fill=TRAIT+(255,),width=round(ep*S),joint='curve')
    for x,y in (pts[0],pts[-1]): r=ep*S/2; d.ellipse([x*S+S/2-r,y*S+S/2-r,x*S+S/2+r,y*S+S/2+r],fill=TRAIT+(255,))
    im.alpha_composite(ov.resize(im.size,Image.LANCZOS))
def courbe(cx,cy,rx,prof,n=12):
    return [(cx-rx+2*rx*i/n, cy+prof*(1-((2*i/n)-1)**2)) for i in range(n+1)]
for t,pose in [(t,p) for t in T for p in ('assis','pain')]+([('naturel','cache')] if 'naturel' in T else []):
    if True:
        src=Image.open(I+f'{t}-{pose}.png').convert('RGBA')
        ferme=src.copy(); mi=src.copy()
        for bb in yeux.yeux(src,f'{t}-{pose}'):
            m,(cx,cy,rx,ry)=ellipse(bb)
            # on étend le masque au trait sombre qui entoure l'œil (contour, cils), puis d'un pixel
            S=src.load(); ms=set(m); lum=lambda p:.3*p[0]+.59*p[1]+.11*p[2]
            zone=lambda x,y: bb[0]-6<=x<=bb[2]+6 and bb[1]-6<=y<=bb[3]+5
            pile=list(ms)
            while pile:
                x,y=pile.pop()
                for q in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                    if q not in ms and zone(*q) and (lum(S[q])<80 or yeux.bleu(S[q])): ms.add(q); pile.append(q)
            ms|={(x+dx,y+dy) for x,y in ms for dx in (-1,0,1) for dy in (-1,0,1)}
            m=[p for p in ms if 0<=p[0]<src.width and 0<=p[1]<src.height]
            couvert=src.copy(); remplir(couvert,m)
            C=couvert.load(); F=ferme.load(); Mi=mi.load()
            for p in m:
                F[p]=C[p]
                if p[1]<cy+.5: Mi[p]=C[p]          # mi-clos : la paupière couvre la moitié haute
            # fermé : un arc en « ‿ », un peu sous le milieu de l'œil
            trait(ferme,courbe(cx,cy+ry*.15,rx*.78,ry*.35))
            # mi-clos : bord de paupière presque droit, légèrement bombé
            trait(mi,courbe(cx,cy+.3,rx*.86,-ry*.12))
        ferme.save(OUT+f'{t}-{pose}-ferme.png'); mi.save(OUT+f'{t}-{pose}-mi.png')
    print(t,'ok')
