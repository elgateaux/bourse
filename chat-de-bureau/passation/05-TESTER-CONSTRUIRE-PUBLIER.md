# Tester, construire, publier

Tout se fait sous **Linux** (c'est là que tout a été construit et testé), depuis le dossier `chat-de-bureau/`. Rien n'a jamais été vérifié sur un vrai PC Windows.

## Installer l'environnement

| Outil | Version utilisée | Pour |
|---|---|---|
| Node.js | 22 | Tests, construction. |
| Python 3 | 3.13, avec Pillow 13 et numpy 2.5 | Scripts d'images, `preparer.py`. |
| Playwright et Chromium | celui de l'environnement | Tous les tests (`require('playwright')`). Sinon : `npm install playwright` puis `npx playwright install chromium`. |
| Xvfb | `apt-get install xvfb` | Tests Electron (`xvfb-run`). |
| NSIS | `apt-get install nsis` | L'installeur (`makensis`). |

```bash
cd windows
npm install          # Electron 45.6.1, @electron/packager, resedit ; télécharge aussi Electron
cd ..
```

## Lancer les tests

Les tests dans le navigateur demandent la page servie sur le port 8766 :

```bash
(cd page && python3 -m http.server 8766) &
```

| Commande | Ce qu'il vérifie |
|---|---|
| `node tests/test-page.js` | La page : marches, scènes, réactions « Essayer », cœur du triple-clic, stickers du jour un par un (aucun au lancement), lettres, exploits (43), paliers, dessins à l'essai, 1.8, 1.9, stickers dessinés (2.5 : dessin si gagné, dos sinon), aucun son. Les stickers par terre : on attend que Ramsès se pousse avant de cliquer (2.6). ; 2.7.5 : un déplacement garde sa dernière image le temps que la nouvelle place soit posée |
| `node tests/test-v20.js` | Stickers par terre, clic qui les range, trouvaille, arbre à chat (ordre de l'aperçu, étapes au hasard), souris lancée, lâcher. |
| `node tests/test-v26.js` | L'album d'un Ramsès à l'autre (code copié, albums additionnés, codes abîmés ou trafiqués) la loupe (seulement les stickers trouvés, clavier) et l'image de tout l'album. |
| `node tests/test-fenetre.js` | Fausse API de bureau qui refuse, ignore ou retarde : jamais Ramsès dans une fenêtre mal placée, message clair. |
| `node tests/test-pause.js` | Le rappel de pause en accéléré (`window.pauseDurees`) : trois étapes, « Pas maintenant », les trois sortes de pause. |
| `node tests/test-robustesse.js` | Dates particulières, contraste élevé, thème sombre, les 18 démos et 42 réactions dans les 6 tenues. Le plus long. |
| `xvfb-run -a node tests/test-electron.js` | L'application Electron : fenêtre transparente en bas, réglages à part, stickers du jour, image enregistrée, porté, souris, arbre, carton, réglages partagés, album repris dans les réglages et reçu par le chat du bureau, image de tout l'album (2.6), dessin jamais coupé, raccourci, rappel de pause. 2.7.5 : pendant le rappel de pause, le test bouge aussi le pointeur du serveur X (libX11 par `ctypes`) : la page ne compte plus que les mouvements du vrai pointeur, et la souris de Playwright ne le bouge pas. |
| `ECHELLE=1.25 xvfb-run -a node tests/test-electron.js` | Pareil, comme un écran Windows à 125 %. |
| `ECHELLE=1.5 xvfb-run -a -s "-screen 0 1920x1080x24" node tests/test-electron.js` | À 150 % : il faut un écran virtuel de 1 920 px, sinon un pixel d'arrondi fait échouer « fenêtre et zone ». |
| `xvfb-run -a node tests/test-transparence.js` | Accélération coupée, coins transparents, moins de 35 % de pixels opaques, en thème clair, sombre et contraste élevé. |
| `node tests/test-affichage.js` | 2.7 : le contrôle de l'affichage et le mode découpé. Lance ses propres écrans virtuels (pas de `xvfb-run`) : sans compositeur (fond noir garanti), l'application doit passer seule de normal à carte puis à découpé, et la bande montrer le fond d'écran ; avec `xcompmgr`, rester en normal. Aussi : menu « Affichage », diagnostic, « Il y a un fond noir », ancien `"acceleration": true`. 2.7.2 : règles de la page (0), thème sombre et clics (5), découpé à 125 % et 150 % (6), scène vide par Alt+Maj+C et masque d'une image pas chargée (7), contrôle indécis et sa question (8), mode gardé et passé à l'application ouverte (9). 2.7.3 : découpé à 100 %, 125 % et 150 % (10) : taille en DIP, Alt+Maj+C (fenêtre cachée par `hide()`, puis forme, `showInactive()`, forme ; aucun `setOpacity`, 2.7.4), changements de hauteur (arbre à chat, porté, lâché, lâché loin de son coin, rappel de pause, « Pas maintenant » : un point avant, `setBounds()` encadré de `setResizable(true)` et `setResizable(false)` puis un point après (2.7.4), la première forme en moins de 300 ms, aucune de l'ancien repère, au plus 8 % de gris pour ce qui est dessiné ; le délai de chaque changement est noté, et en cas d'échec la légende de Ramsès, l'état de la fenêtre vu par la page avant et après le geste, et les derniers événements du pointeur), porté vite (élargissement ≤ 16 px), fenêtre agrandie dans le dos de la page (rendue à la bande en moins de 5 s), bulle au plus près ; 2.7.4 : contrôle de l'affichage lancé après la première vraie forme, `setOptions({ frame: false, transparent: false })` en découpé sans ouvrir les réglages. 2.7.4, partie 0 : `main.js` lu dans son code (plus de `setOpacity`, `hide()` et `montrer()`, fond seulement en découpé, `setResizable`, tolérance de 6 px, verrou rendu avant `app.relaunch()`, `setOptions`). 2.7.5, partie 0 : `juger()` lu dans `main.js` et rejoué sur un bureau fabriqué en sept bandes de couleur (voile `rgba(0,0,0,0.12)` → « noir », écran inchangé → « ok », fond noir, voile à peine visible, fenêtre sombre sur 40 %), règles 2.7.5 de `main.js` (DirectComposition, plus de `toolbar`, `backgroundMaterial` en découpé seulement) et de la page (`deplacer()`, `clampX()`, `poser('tete')` attendu, premier pas, sondage seul, zone morte) ; partie 10 : Alt+Maj+C, un point avant `showInactive()`, la forme juste après. Au début de la partie 10, le pointeur du serveur X est écarté dans le coin haut gauche (libX11 par `ctypes`, Python) : la souris de Playwright ne le bouge pas, et quand un dessin de la fenêtre passe sous lui, X envoie un mouvement sans bouton qui lâche Ramsès porté. `DSF=1.25,1.5` choisit les échelles de la partie 10 ; `GARDER=<dossier>` y copie les photos (et trois de plus après chaque changement de taille). `SECTIONS=5,7` ne lance que ces parties. Demande `Xvfb`, `xcompmgr` et ImageMagick (`apt-get install xcompmgr x11-xserver-utils imagemagick`). Environ 25 minutes. |
| `xvfb-run -a node tests/test-endurance.js 30` | 30 minutes au rythme vif : pas d'erreur, pas de fuite de mémoire ni d'éléments. |

Chaque test écrit une ligne `OK` ou `ÉCHEC` par contrôle, et ses captures dans `tests/captures/`. Les fichiers sondés exprès (dessins attendus : `naturel-peur`, `-course-1`, `-course-2`, `-cache-peur`, `-porte`) peuvent manquer sans erreur.

Les tests Electron lancent `windows/app/` : faire `python3 windows/preparer.py` avant, pour que `windows/app/page/` reprenne la dernière page.

Depuis la 2.7, les tests Electron autres que `test-affichage.js` passent `--affichage=normal` : sous Xvfb sans compositeur, le contrôle automatique verrait un fond noir et relancerait l'application dans un autre mode, hors de portée du test.

### Échecs connus, sans rapport avec le code

- **`test-pause.js`**, rarement : Ramsès part dans une scène (l'arbre) pendant une attente du test. Relancer.
- **`test-robustesse.js`**, sous forte charge (trois tests en même temps) : une image signalée « requestfailed » alors que le fichier existe. Relancer seul.
- **`test-electron.js`**, contrôle « zone droite en roi » : 2 échecs sur 5 passages, Ramsès dépasse de 7 px pendant 0,1 s après un changement de zone et de tenue d'un coup. Jamais reproduit en 17 essais dans Chromium. Voir `06-ETAT-ET-SUITE.md`.

- **`test-affichage.js`**, section 6 (« Ramsès immobile le temps de l'image : jamais ») : Ramsès a bougé ou cligné des yeux pendant les six essais de photo. Relancer la section seule (`SECTIONS=6`). Vu une fois en 2.7.5, à 150 %.

Un échec qui revient deux fois de suite n'est pas un échec connu : chercher la cause.

### Pièges des tests

- **La souris de Playwright ne bouge pas le pointeur du serveur X.** Depuis la 2.7.5, la page ne compte plus que les mouvements du vrai pointeur, lus par `getCursorScreenPoint()`. Un test Electron qui doit « travailler » (rappel de pause, absence) bouge donc aussi le pointeur X : `pointeurX()` (libX11 par `ctypes`, dans `test-electron.js` et `test-affichage.js`). Dans le navigateur, `test-pause.js` déplace le pointeur de sa fausse API de bureau (`window.__fen.curseur`).
- **Le pointeur X sous un dessin de la fenêtre découpée** envoie un mouvement sans bouton, qui lâche Ramsès porté : la section 10 de `test-affichage.js` l'écarte dans le coin haut gauche au départ.
- **`page.evaluate` ne voit que les déclarations `function nom()`** non `async` du script (voir `02`).
- **Heure** : les tests tournent avec `TZ=Asia/Tokyo` dans ce dépôt. Avant 6 h (heure locale du test), il n'y a pas encore de stickers du jour, et Ramsès part plus souvent les chercher après 6 h, ce qui peut gêner une photo.
- **Ne pas lancer `preparer.py` ni `npm run construire` pendant un test Electron** : ils réécrivent `windows/app/page/`, que l'application en cours lit.
- **Plusieurs tests en même temps** (navigateur et Electron) : possible, mais les tests minutés (affichage surtout) deviennent moins sûrs. Lancer `test-affichage.js` seul, en dernier (25 à 40 minutes).

## Construire l'installeur

```bash
cd windows
npm run construire     # preparer.py, puis paquet Electron Windows x64, puis installeur NSIS
npm run portable       # pareil, plus une archive zip portable
```

- Résultat : `windows/livrables/Installer Chat de bureau.exe` (environ 113 Mo).
- **Avant**, augmenter `version` dans `windows/app/package.json` : elle va dans le `.exe` et l'installeur.
- `node windows/verif.mjs "windows/dist/Chat de bureau-win32-x64/Chat de bureau.exe"` relit le nom, la version et les icônes posés sur le `.exe`.
- Si `preparer.py` s'arrête sur une `AssertionError` : un passage qu'il remplace a changé dans `index.html`. Mettre à jour le texte attendu dans `preparer.py` (voir `02-ARCHITECTURE.md`).
- Le `.exe` n'est pas signé : Windows affiche « Windows a protégé votre ordinateur » ; « Informations complémentaires », puis « Exécuter quand même ».

## Donner un lien de téléchargement (page privée « Télécharger Chat de bureau »)

Un fichier envoyé dans la conversation ne se télécharge pas toujours : Alexis n'a pas pu récupérer l'installeur 2.7.1 ainsi. Le connecteur Google Drive refuse les fichiers de cette taille. Une page claude.ai ne propose pas de `.exe`, ni de fichier de plus de 32 Mio.

`python3 windows/telechargement.py` prépare donc, dans `windows/livrables/telechargement/` :

- `partie-1.zip` à `partie-4.zip` : de vrais zips de 30 Mio au plus, qui contiennent les tranches du zip de l'installeur ;
- `index.html` : la page qui les télécharge, vérifie l'empreinte de chaque tranche, les recolle et propose « Chat de bureau <version>.zip ».

Pour publier (compte d'Alexis, artifact privé `b0d896f8-1a72-434a-9f01-336ed81b10ec`, https://claude.ai/artifact/Nqb3E9TMTbim8Yov21Mzbu, capacités `assets` et `downloads` déjà déclarées) :

1. mettre de côté l'ancien `windows/livrables/telechargement-assets.json` (sinon le script reprend les anciennes adresses), puis lancer `python3 windows/telechargement.py` ;
2. `upload_asset` des `partie-N.zip`, deux par envoi (64 Mio au plus par envoi) ; vérifier que les `sha256` rendus sont ceux des fichiers ;
3. noter leurs adresses `/_blob/…` dans `windows/livrables/telechargement-assets.json` ;
4. relancer le script (il dit « url des assets intégrées »), puis republier `index.html` avec `publish_files`, en donnant la version en ligne (`base_version`, lue par `get_artifact`).

Le zip est le même d'un lancement à l'autre pour un même installeur (même empreinte) : les parties envoyées restent bonnes.

Les anciennes parties restent en ligne. Les retirer de la page si la place vient à manquer (`list_assets`).

## Publier la page publique (l'artifact)

La page publique appartient au **compte Claude d'Alexis**. Seule une session Claude ouverte avec ce compte peut la republier, avec l'outil d'artifacts (`publish_files`, avec `shared_live: "public"` et `artifact_title: "Chat de bureau"`, puisqu'elle est publique). Une autre IA ne le peut pas : elle prépare les fichiers, et Alexis les publie depuis Claude (ou on laisse la page publique en retard sur l'installeur).

1. Fabriquer la copie publique, **sans les phrases privées** :
   ```bash
   mkdir -p /tmp/publique/img
   grep -v "prive: 1" page/index.html > /tmp/publique/index.html
   cp page/img/<images nouvelles ou changées>.png /tmp/publique/img/
   ```
   Vérifier : `grep -c "prive: 1" /tmp/publique/index.html` doit donner 0 (6 lignes retirées en 2.7.5). L'ouvrir dans Chromium (avec `img/` à côté) : aucune erreur de page.
2. Publier en mode « patch » : `index.html` et les seules images changées (les autres restent en ligne). Identifiant : `5a31a0f0-d877-4abf-b1ee-63f5c75d3270`, titre « Chat de bureau », partagée en public.
3. Prévenir : à chaque nouvelle version, l'application Claude retire l'autorisation de fenêtre flottante. Il faut l'accepter de nouveau, puis quitter (« Exit ») et rouvrir.

## Git

- Dépôt `elgateaux/bourse`, branche **`claude/new-session-2h59nf`**, dossier `chat-de-bureau/`. L'application n'est pas sur `main`.
- Messages de commit : `Chat de bureau X.Y : ce qui change, en quelques mots`.
- Ne pas versionner ce que `.gitignore` exclut (construction, captures, profils de test).

## Liste de contrôle d'une version

1. Lire la demande, la reformuler, dire ce qui sera touché.
2. Modifier `page/index.html` (et `preparer.py` si un texte remplacé change).
3. Nouvelle image : la ranger dans `images/recus/`, la comparer, l'intégrer (`04-IMAGES.md`).
4. Mettre à jour les tests touchés ; en ajouter pour ce qui est nouveau.
5. Lancer `test-page`, `test-v20`, `test-v26`, `test-fenetre`, `test-pause`, `test-robustesse`, puis `test-electron` (à 100 %, 125 % et 150 %), `test-transparence` et `test-affichage` (après `preparer.py`, seul, en dernier). Un échec : en trouver la cause (code ou test) avant d'aller plus loin, et le dire.
6. Mettre à jour le README : la 2e ligne (version et date), une section « Version X » en tête (ce qui change, choix faits, vérifié, captures), le tableau des dessins, la section des tests.
7. `version` dans `windows/app/package.json`, puis `npm run construire` (après les tests), puis `node windows/verif.mjs …` (la version sur le `.exe`).
8. `python3 passation/carte_du_code.py`, mettre à jour `passation/06-ETAT-ET-SUITE.md` et `07-HISTORIQUE-DES-DEMANDES.md` (et 01, 02, 04, 05 si une règle, le code, une image ou une procédure change), puis `python3 passation/assembler.py`.
9. Commit et push sur la branche (un premier commit du code dès qu'il est écrit, sans attendre la fin des tests).
10. Republier la page de téléchargement, puis la copie publique (sans `prive: 1`).
11. Envoyer `page/index.html`, `windows/app/main.js` et `windows/app/preload.js`, donner le lien de la page de téléchargement, et rendre compte : fait, écarts avec la demande et leur raison, vérifié, non vérifié, manquant, questions.
