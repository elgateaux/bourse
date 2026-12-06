import json, os, sys
ICI=os.path.dirname(os.path.abspath(__file__))
V=sys.argv[1] if len(sys.argv)>1 else os.path.join(ICI,'validation')
man=json.load(open(f'{V}/candidats.json'))
noms={c['tenue']:c['tenueNom'] for c in man}
data=[{k:c[k] for k in ('num','tenue','nom','demarche','n','ms','txt','img','w','h','methode')} for c in man]
intro=(f"<b>{len(man)} cycles de marche</b>, 7 par tenue, fabriqués à partir de vos dessins : seules les pattes bougent, "
       "le reste du chat est votre image au pixel près. Cochez « Je garde » sous ceux qui vous plaisent, puis copiez "
       "votre sélection dans la conversation. Ce qui n'est pas coché ne sera pas ajouté. Le requin garde sa marche en 4 temps déjà validée.")
h=open(os.path.join(ICI,'page_modele.html')).read().replace('__DATA__',json.dumps(data,ensure_ascii=False)).replace('__NOMS__',json.dumps(noms,ensure_ascii=False)).replace('__INTRO__',intro)
open(f'{V}/index.html','w').write(h)
print(len(h))
