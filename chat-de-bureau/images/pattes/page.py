import json, os, sys
V=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'validation')
man=json.load(open(f'{V}/candidats.json'))
noms={c['tenue']:c['tenueNom'] for c in man}
data=[{k:c.get(k) for k in ('num','tenue','nom','demarche','n','ms','txt','img','w','h','methode','serie','place','dy','vitesse')} for c in man]
n3=sum(1 for c in man if c.get('serie')==3)
ref={'requin':{'img':'img/requin-planche.png','n':4,'ms':600,'w':240,'h':175,
     'txt':"Les 4 dessins que vous m'avez donnés : pattes écartées, rassemblées, écartées dans l'autre sens, rassemblées. C'est ce que les vraies marches imitent."}}
intro=(f"<b>{n3} vraies marches</b>, affichées en premier : chaque jambe entière bouge, depuis la hanche ou l'épaule, comme sur votre planche du requin. "
       "La jambe posée recule sous le corps pendant que l'autre se lève, se plie et passe devant ; le corps ne sautille plus. "
       "Chaque chat avance à la vitesse de ses pas, pour que ses pattes ne glissent pas sur la barre des tâches. "
       f"Les {len(man)-n3} anciennes animations, où seul le bas des pattes bougeait, restent sous « Anciennes ». "
       "Cochez « Je garde » sous celles qui vous plaisent, puis copiez votre sélection dans la conversation : ce qui n'est pas coché ne sera pas ajouté.")
h=open('page_modele.html').read().replace('__DATA__',json.dumps(data,ensure_ascii=False)).replace('__NOMS__',json.dumps(noms,ensure_ascii=False)).replace('__INTRO__',intro).replace('__REF__',json.dumps(ref,ensure_ascii=False))
open(f'{V}/index.html','w').write(h)
print(len(h))
