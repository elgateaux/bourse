from PIL import Image, ImageDraw
import os
I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','page','img')+'/'
T=['naturel','astronaute','requin','dino','sorcier','roi']   # grenouille, fantôme et ourson retirés en 1.9
# Yeux donnés à la main quand la détection se trompe (roi-pain : la pierre bleue de la couronne passe pour un œil)
MAIN={'roi-pain':[(40,72,56,88),(83,77,101,92)]}
def bleu(p): r,g,b,a=p; return a>200 and b>90 and b-r>40 and b-g>12
def yeux(im,nom=None):
    if nom in MAIN: return MAIN[nom]
    W,H=im.size; P=im.load(); vu=set(); comps=[]
    M={(x,y) for y in range(H) for x in range(W) if bleu(P[x,y])}
    D={(x+dx,y+dy) for (x,y) in M for dx in range(-2,3) for dy in range(-2,3)}   # dilatation : recolle les morceaux d'un même œil
    for y in range(H):
        for x in range(W):
            if (x,y) in vu or (x,y) not in M: continue
            pile=[(x,y)]; c=[]; vu.add((x,y))
            while pile:
                u,v=pile.pop()
                if (u,v) in M: c.append((u,v))
                for a,b in ((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                    if (a,b) in D and (a,b) not in vu: vu.add((a,b)); pile.append((a,b))
            xs=[p[0] for p in c]; ys=[p[1] for p in c]
            bb=(min(xs),min(ys),max(xs),max(ys)); w=bb[2]-bb[0]+1; h=bb[3]-bb[1]+1
            if 25<=len(c)<=500 and .5<w/h<2.2 and w<=26 and h<=24: comps.append((bb,len(c)))
    # garder la paire la plus plausible : deux taches de taille voisine, à la même hauteur
    best=None
    for i in range(len(comps)):
        for j in range(i+1,len(comps)):
            (a,na),(b,nb)=comps[i],comps[j]
            cy=lambda q:(q[1]+q[3])/2
            dy=abs(cy(a)-cy(b)); dx=abs((a[0]+a[2])/2-(b[0]+b[2])/2)
            s=dy*3+abs(na-nb)/max(na,nb)*20
            if dy<8 and 18<dx<90 and (best is None or s<best[0]): best=(s,sorted([a,b]))
    return best[1] if best else comps
if __name__=='__main__':
    k=2; tiles=[]
    for t in T:
        for pose in ('assis','pain'):
            n=('boule' if False else pose)
            im=Image.open(I+f'{t}-{pose}.png').convert('RGBA'); e=yeux(im,f'{t}-{pose}')
            z=im.resize((im.width*k,im.height*k),Image.NEAREST); d=ImageDraw.Draw(z)
            for bb in e: d.rectangle([bb[0]*k-2,bb[1]*k-2,bb[2]*k+k+2,bb[3]*k+k+2],outline=(255,0,0,255),width=2)
            print(t,pose,e); tiles.append(z)
    bg=Image.new('RGBA',(8*240*k//2,2*240*k//2*2),(214,232,244,255))
    for i,z in enumerate(tiles): bg.alpha_composite(z,((i//2)*240,(i%2)*480))
    bg.convert('RGB').save('detect-yeux.png')
