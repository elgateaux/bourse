import json, os, sys
V=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'validation')
man=json.load(open(f'{V}/candidats.json'))
noms={c['tenue']:c['tenueNom'] for c in man}
data=[{k:c.get(k) for k in ('num','tenue','nom','demarche','n','ms','txt','img','w','h','methode','serie','place','dy')} for c in man]
n1=sum(1 for c in man if c['num']<=49)
nr=sum(1 for c in man if c['num']>49 and c.get('serie')==1)
n2=sum(1 for c in man if c.get('serie')==2)
intro=(f"<b>{len(man)} animations</b> fabriquées à partir de vos dessins, pour les 8 tenues. Les {n1} premières sont celles déjà publiées, "
       f"avec les mêmes numéros. <b>{len(man)-n1} sont nouvelles</b> : les {nr} marches du requin, et {n2} nouveaux mouvements pour chaque tenue "
       "(galop, course, pas de loup, sautillement, parade, démarche chaloupée, queue qui balance, trot fier, piétinement sur place, flânerie), "
       "où la queue et le corps bougent aussi. Le reste du chat est votre dessin au pixel près. "
       "Cochez « Je garde » sous celles qui vous plaisent, puis copiez votre sélection dans la conversation : ce qui n'est pas coché ne sera pas ajouté.")
h=open('page_modele.html').read().replace('__DATA__',json.dumps(data,ensure_ascii=False)).replace('__NOMS__',json.dumps(noms,ensure_ascii=False)).replace('__INTRO__',intro)
open(f'{V}/index.html','w').write(h)
print(len(h))
