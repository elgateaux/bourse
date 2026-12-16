# Architecture

## Les fichiers

| Chemin | Rôle |
|---|---|
| `page/index.html` | **Toute l'application** : CSS, HTML, script (environ 5 750 lignes, dans un bloc `{ … }`). Le même fichier sert à l'application Windows et à la page publique. |
| `page/img/` | Les 145 images (PNG transparents) : poses de Ramsès par tenue, arbre à chat, carton, jouets, oiseau, souris, et les 22 stickers dessinés par Alexis (`sticker-*.png`, surprise : ne pas les décrire). |
| `windows/app/main.js` | Processus principal Electron (environ 650 lignes) : les deux fenêtres, les modes d'affichage et leur contrôle, l'icône près de l'horloge, le raccourci, les menus, le protocole `chat://`. |
| `windows/app/preload.js` | Le pont : il donne à la page `window.claude.use('desktop')`, la même interface que l'application Claude. |
| `windows/preparer.py` | Copie `page/` dans `windows/app/page/` et l'adapte : polices locales, textes sans « Claude », icônes. |
| `windows/construire.mjs` | Paquet Electron 45 pour Windows x64 (icône posée avec resedit, sans Wine), puis l'installeur. |
| `windows/telechargement.py` | Découpe le zip de l'installeur en quatre parties et fabrique la page « Télécharger Chat de bureau » (voir `05`). |
| `windows/verif.mjs` | Relit le nom, la version et les icônes posés sur le `.exe`. |
| `windows/installeur.nsi` | L'installeur NSIS : pour l'utilisateur seul, sans droits administrateur, raccourcis, lancement au démarrage. |
| `windows/polices/` | Nunito et Pixelify Sans, pour marcher hors ligne. |
| `images/*.py` | Les scripts d'images (voir `04-IMAGES.md`). |
| `images/recus/`, `images/planches/` | Les fichiers reçus, datés, gardés tels quels. |
| `tests/*.js` | Les tests Playwright (navigateur et Electron). |
| `stickers-alexis/` | **Réservé à Alexis** (surprise) : mode d'emploi des stickers dessinés et planches. |
| `planches/`, `originaux/` | Anciennes planches ChatGPT et dessins d'origine remplacés (archives). |
| `passation/` | Ce dossier. `carte_du_code.py` fabrique `03-carte-du-code.md` ; `assembler.py` réunit 00 à 07 dans `PASSATION-COMPLETE.md`. |

Produits par la construction ou les tests, non versionnés : `windows/node_modules/`, `windows/dist/`, `windows/livrables/` (l'installeur), `windows/app/page/`, `tests/captures/`, `tests/test-userdata*/`, `images/sortie/`.

## Deux hôtes, une seule page

La page appelle `window.claude.use('desktop')` :

- **dans l'application Claude pour Windows**, c'est l'API de bureau de l'application Claude ;
- **dans l'application Windows autonome**, c'est `preload.js`, qui imite cette API avec Electron ;
- **dans un navigateur ordinaire**, la fonction n'existe pas : la page reste une page, avec Ramsès dans une scène d'aperçu, les réglages et l'album.

L'en-tête de la page déclare les permissions demandées à l'application Claude : `{"permissions": ["overlay", "menu-bar", "shortcuts"]}`.

Fonctions de bureau utilisées par la page (toutes fournies par `preload.js`) :

| Fonction | Usage |
|---|---|
| `window.getOptions()`, `window.setOptions(OPTS)` | Fenêtre sans cadre, transparente, toujours au premier plan. `OPTS = { frame: false, transparent: true, alwaysOnTop: true, resizable: false, hasShadow: false, dragHeight: 0 }`. |
| `window.getBounds()`, `window.setBounds()`, `window.place()` | Poser la fenêtre en bas de l'écran, la relire. |
| `window.setIgnoreMouseEvents(true, { forward: true })` | Les clics traversent la fenêtre, sauf sur Ramsès et ses objets. |
| `screen.getAllDisplays()`, `screen.getCursorScreenPoint()` | L'écran, la zone de travail (sans la barre des tâches), le pointeur (relu toutes les 90 ms). |
| `Menu.popup()`, `tray.set()` | Le clic droit, l'icône près de l'horloge et son menu. |
| `globalShortcut.register('Alt+Shift+C')` | Masquer ou remontrer le chat. Aucun autre raccourci. |
| `permissions.state()`, `.request()`, `.manage()` | Les autorisations (toujours accordées dans l'application autonome). |
| `window.reglages()`, `window.retour()`, `window.partager()` | Propres à l'application autonome : fenêtre des réglages à part, « Remettre Ramsès sur le bureau », partage des réglages entre les deux fenêtres. |

### Entrée sur le bureau (`entrerBureau`)

1. Lire `getOptions().applied`. Si la fenêtre n'est pas déjà sans cadre, transparente et au premier plan : `setOptions(OPTS)`, puis relire. Si ce n'est toujours pas appliqué, passer en **mode fenêtre** (`modeFenetre`) avec un message.
2. Cacher la page (classe `attente`) et vérifier la place de la fenêtre (`verifierPlace`) : six essais en 4,5 s ; au 2e, `place()` ; à partir du 3e, une bande limitée à son coin (`etroit`). Si rien ne marche, un message avec les tailles demandée et obtenue (`echecPlace`). Jamais Ramsès dans une fenêtre mal placée.
3. Clics traversants, suivi du pointeur, replacement toutes les 30 s, icône, raccourci, puis `demarrerChat()`. 2.7.5 : les mouvements de Ramsès (`curseur()`) ne suivent que le sondage de `getCursorScreenPoint()` toutes les 90 ms ; `mousemove` ne sert plus qu'à `survol()`, qui laisse passer ou non les clics sous le pointeur. Il ne se tourne vers le pointeur qu'à plus de `u(16)` de lui.

Une limite : si l'hôte annonce une fenêtre transparente qu'il peint en noir (défaut de carte graphique), la page ne peut pas le voir.

### La fenêtre

- **La bande** couvre toute la largeur de la zone de travail, au ras de la barre des tâches. Hauteur : `250 × k + 130` px, où `k` est l'échelle (`TAILLES` : petit 0,42, moyen 0,58, grand 0,78). À la taille moyenne : 275 px.
- **Elle ne bouge jamais de côté.** Le coin (droite, gauche, ou tout le bas) n'est qu'une zone de la page : `largeurCoin()` (900 × k px, au moins 380 px), `gaucheB()`, `droiteB()`, `homeX()`. La marge au bord dépend du plus large dessin de la tenue (`demiLarge()`, `clampX()`).
- **Elle grandit vers le haut** le temps d'une scène (`ext`) : `'plein'` (tout l'écran : porté, souris lancée, étapes 2 et 3 du rappel de pause) ou `'haut'` (l'arbre à chat : 484 px à la taille moyenne). `surveillerFenetre()`, appelée chaque seconde, la rend à la bande dès que possible. Ramsès lâché (`lacherChat()`) : la bande redescend dès qu'il touche le sol, puis il rentre à pied dans son coin (2.7.3 ; avant, elle restait plein écran toute la marche). Seule la bande de secours réduite au coin (`etroit`) attend qu'il y soit rentré. Filet de sécurité (2.7.3) : quand plus rien n'a besoin de la fenêtre agrandie (`ext` vide) mais que la page (`innerHeight`) reste plus haute que la bande deux secondes de suite, `surveillerFenetre()` redemande la place sans condition (`forcer`), à 2, 4 et 8 s. Sans lui, une taille relue fausse laissait la fenêtre plein écran jusqu'à 60 s (54 s mesurées à 150 %). Chaque appel à Electron de la file des placements (`placer1`, `relireBornes`) est abandonné au bout de 3 s (`sousDelai`) : une réponse qui ne vient jamais ne bloque plus les placements suivants. `etatFenetre()` dit ce que la page croit de sa fenêtre (tests).
- **Après chaque changement de taille**, Chromium envoie un faux « bouton relâché » : il est ignoré pendant 500 ms (`redimT`).

## Le moteur de scènes

### L'état global (variables du script)

| Variable | Sens |
|---|---|
| `porte` | La tenue portée à l'écran. `R.tenue` est la tenue choisie : il ne se change que hors de l'écran (`habiller`). |
| `pose` | La pose affichée (`assis`, `pain`, `marche`, `boule`…). |
| `x`, `dir` | Position horizontale du milieu de Ramsès dans la page (px), sens (−1 gauche, 1 droite). |
| `k` | Échelle d'affichage des dessins. `u(v)` convertit une longueur donnée à la taille moyenne. |
| `gen` | Numéro de la scène en cours. Toute nouvelle scène l'incrémente : les anciennes s'arrêtent. |
| `action` | Ce qu'il fait (`'assis'`, `'dort'`, `'arbre'`, `'demo'`…). Sert aux conditions du programme principal. |
| `trans` | Une transition entre deux images est en cours. |
| `bureau`, `APERCU` | Mode bureau (fenêtre transparente) ; fenêtre des réglages de l'application autonome (`?role=reglages`), où le chat n'est qu'un aperçu. |
| `dernierMvt`, `actifDepuis` | Dernier mouvement de la souris ; début de l'activité continue (rappel de pause). |
| `pz` | État du rappel de pause (étape 0 à 3). |
| `L[0]`, `L[1]`, `vis` | Les deux calques d'image (pour les fondus) et celui qui est visible. `#mv`, `#fx`, `#br` : calques de mouvement, d'effet et de respiration. |

### Une scène = une fonction asynchrone qui reçoit `g`

Toutes les scènes suivent le même modèle :

```js
async function maScene(g) {
  action = 'maScene';
  await poser('assis'); if (g !== gen) return;        // une autre scène a pris la main : on s'arrête
  dire('Il fait quelque chose.');                      // la légende sous l'aperçu (pas une bulle)
  if (!await attendre(1500, g)) return;                // attendre() rend false si la scène a été interrompue
  bulle('Mrrp ?', 1400);                               // une bulle : seulement des bruits de chat
}
reagir(maScene);   // lance la scène : gen++, range les objets, puis reprend la vie autonome
```

- **`reagir(fn)`** : `gen++`, remet à zéro les yeux et `forceFlip`, range les objets (`ranger()`), redescend s'il est perché, joue `fn`, puis boucle sur `agir(choisir())`.
- **`attendre(ms, g, stop)`** : promesse qui rend `false` dès que `g !== gen`.
- **`poser(p, how)`** : change de pose avec une transition choisie par `transition(de, p)` (`fondu`, `installer`, `lever`, `demarrer`, `arreter`, `endormir`, `reveil`, `roulade`, `pop`…) ou imposée (`how`). `poser(p, 'net')` : sans transition.
- **`swap(p)`** : change l'image tout de suite, sans transition ni changement de `pose` (alternances : pétrissage, griffes).
- **`versTenue(p)`** : remplace une pose que la tenue n'a pas (les costumes n'ont que `assis`, `marche`, `pain`, `dort`).
- **`setImg(el, p)`** : choisit l'image et son sens. Retournées : la marche et les poses de `OPT` selon `dir` ; les poses de `FACE_G` (dessinées tête à gauche) ; jamais les poses de `DE_FACE` (`baille`, `petrit-1`, `petrit-2`) ; `coucou` et `pain` seulement si `forceFlip` le demande.
- **`marcher(tx, g, vit)`** : marche jusqu'à `tx` à la vitesse du cycle de la tenue (`CYCLE[porte].v`), multipliée par `vit`. 2.7.5 : une marche qui commence part du premier pas (`phase = 0`) ; une marche qui continue garde son pas ; `tPas = 0` à chaque appel. `geo()` garde l'image de pas en cours pendant la marche.
- **`deplacer(kf, ms, easing, apres)`** (2.7.5) : tout geste qui change la place de Ramsès (dérapage, roulade, `sauter()`, sauts du carton, descente de l'arbre, saut du rappel de pause). L'animation de `#mv` garde sa dernière image (`fill: 'forwards'`), `apres()` pose la nouvelle place (`x`, `placer()`), puis l'animation est annulée, dans le même tick : pas une image à l'ancienne place. Les petits bonds sur place, qui reviennent à 0, passent par `anim()`. Dérapage et roulade sont bornés par `clampX()`.
- **`poser('tete')`** : toujours attendu (directement, ou dans un `Promise.all` avec le geste qui va avec), 2.7.5.

### Les images facultatives

`NEUVES` liste les dessins arrivés après coup (ou attendus). `neuve(n)` rend l'image si le fichier est chargé, sinon `null`. `aPose(p)` dit si le chat au naturel a cette pose (et si le dessin à l'essai est activé). **Une image absente ne casse rien** : la scène prend l'ancienne image ou est sautée. C'est ce qui permet de déposer un dessin dans `page/img/` sans toucher au code, quand le code l'attend déjà.

### La boucle d'animation (`boucle`, à chaque image)

- La marche : une image du cycle après l'autre (`CYCLE` : images, durée du cycle `ms`, vitesse `v`, hauteur du corps `bob`), recalée sur le nez de l'image `marche` (`DX`, `recaler`, `caler`).
- Les clignements : `assis` et `pain` passent par `-mi` et `-ferme` toutes les 2,5 à 6,5 s.

### Le programme principal (toutes les secondes)

Dans l'ordre, la première condition remplie gagne :

1. Rien si le chat n'a pas démarré, est masqué, porté, en démo ou en train de se changer.
2. Le rappel de pause en cours (`suiviPause`).
3. Absence : souris immobile plus de 3 min sur le bureau (40 s dans le navigateur) : la sieste dans son coin (sauf dans l'arbre).
4. Une heure d'activité sans pause : le rappel de pause (`lancerPause`).
5. Dans la fenêtre des réglages : seulement les visiteurs.
6. Le premier moment de la journée après 6 h : le tirage des stickers du jour (`tirageDuJour`), sans rien montrer.
7. La souris lancée pendant qu'il était occupé : il va la chercher.
8. Un sticker gagné qui attend (`R.aApporter`) : il l'apporte (75 s au moins entre deux livraisons).
9. Un sticker du jour qui attend (`R.duJour`), si la souris a bougé dans la minute et que le délai est passé (`prochainJour`).
10. Une trouvaille (toutes les 45 min passées avec lui, 3 par jour au plus).
11. Bonjour, bon appétit, bonne nuit (une fois par jour chacun).
12. Le créneau des surprises (environ toutes les demi-heures) : une lettre d'Alexis ou une petite phrase.
13. Un visiteur (oiseau ou souris), très rare : au moins 40 min d'écart, 3 h en moyenne.

Sinon, la vie autonome continue : `choisir()` tire une action dans `ACTS` (poids `w`, `nat: 1` pour le naturel seul, lieu `ou`), modulée par l'humeur (`BOOST`), la nuit (`nuit()`) et le rythme (`RYTHMES` : calme, moyen, vif). Au rythme calme, une scène toutes les 4 à 9 minutes ; entre deux, des actions calmes (`CALMES`).

## L'état enregistré (`R`)

Tout est dans le stockage local du navigateur, clé `chat-bureau`, objet `R`. `sauver()` l'écrit. Champs principaux :

| Champ | Contenu |
|---|---|
| `tenue`, `taille`, `zone`, `mode`, `rythme` | Les réglages de base. `mode` : `'fenetre'` ou `'bureau'`. |
| `rappel` | Rappel de pause activé. |
| `prenom`, `pour` | Le prénom écrit dans le cœur (Alexis par défaut) ; « pour Lilou » ou « pour Alexis ». |
| `phrases`, `cats`, `dites`, `moments` | Fréquence des petites phrases, thèmes cochés, phrases déjà dites, bonjour/midi/soir du jour. |
| `croissant`, `petrir`, `ventreFin` | Les dessins à l'essai. |
| `album`, `neufs`, `via`, `quand` | Les stickers obtenus (avec le nombre), les nouveaux, comment et quand ils ont été obtenus. |
| `aApporter`, `duJour`, `parTerre` | Les stickers gagnés à apporter, les stickers du jour à venir, ceux posés par terre en attendant le clic. |
| `cadeauJour` | Le jour du dernier tirage des stickers du jour. |
| `stats` | Les compteurs : minutes, jours, caresses, lettres lues, siestes, compteurs d'exploits. |
| `amitie`, `humeur` | La jauge d'amitié, l'humeur du moment. |
| `mot`, `lues`, `motSpecial`, `motPerso` | Les lettres d'Alexis : la prochaine, celles lues. |
| `jouet` | La souris rapportée au rappel de pause (verte, puis rose). |

Dans l'application autonome, les deux fenêtres (chat et réglages) partagent `R` : chaque `sauver()` envoie aussi les seuls champs changés par `main.js` (canal `reglages:partager`), et l'autre fenêtre les reprend (`reglagesRecus`). Le stockage seul ne suffisait pas (1 tenue sur 8 perdue, 2.2).

## Les stickers

- **`STK`** : la liste des stickers. Champs : `id`, `nom`, `im` (un dessin de `img/`, ou `@coeur`), `t` (sticker en texte : `amour`, `bulle`, `palier`…), `mot` (son texte), `rar` (`c` commun, `r` rare, `b` brillant, `o` or), `holo`, `z` (taille par rapport à un chat), `deco` (accessoires en pixel art : `[nom, gauche %, haut %, largeur %, rotation]`), `secret` et `indice`, `avent` et `saison`, `pal: [compteur, seuil]` (paliers), `comment` (comment on l'obtient), `theme`, `retire`.
- **Les catégories** : collection (stickers du jour et trouvailles), exploits (gagnés en faisant des choses avec lui : 43, dont les secrets, qui ne montrent qu'un indice avant d'être trouvés), calendrier de l'Avent (24), paliers (18).
- **Gagner un sticker** : `debloquer(id)` met l'exploit dans la file `R.aApporter` ; `exploit(cle, seuil, id)` compte, puis débloque au seuil ; `paliers()` vérifie les compteurs. Les boutons « Essayer » ne rapportent jamais d'exploit (`essaiGen`).
- **Le livrer** : `apporter(g)` : Ramsès sort par le bord de son coin, revient avec une petite version du sticker dans la gueule, la pose par terre (`R.parTerre`). Un clic de Lilou le range dans l'album (`majAlbum`).
- **Les stickers du jour (2.4)** : `tirageDuJour()` tire 3 ou 4 stickers (4 le premier jour, « amour » en premier ; fêtes et Avent en plus ; 5 au plus) dans `R.duJour`. `stickerDuJour(g)` en passe un dans `R.aApporter`, puis `apporter`. Délais (`JOUR`, en minutes) : premier 2 à 4 (tout premier jour), 10 à 25 (jours suivants), puis 40 à 75 ; 15 à 30 s'il en reste plus de 4.
- **L'affichage** : `htmlSticker()` (assemblage du dessin, des accessoires et de la pastille), `dessinSticker()` (image PNG pour « Enregistrer l'image »), `carte()` (la carte de l'album).
- **Les stickers dessinés (2.4)** : un fichier `img/sticker-<id>.png` et son id dans `DESSINS_STK` remplacent tout l'assemblage. Tant qu'il n'est pas gagné, l'album n'en montre que le dos. `images/stickers.py` remplit les deux. 2.5 : 22 stickers dessinés ; deux n'existent qu'en dessin (`croquettes`, `gouter` : pas d'`im` ni de `t` ; sans dessin, ils deviendraient une pastille de texte à leur nom). La section des paliers de `majAlbum()` montre aussi le dos d'un palier dessiné pas encore gagné.
- **La loupe (2.6)** : `voirAttr()` marque la vignette d'un sticker trouvé (`data-voir`) ; `ouvrirLoupe(id)` l'ouvre en grand dans `#loupe` (dans `#albumSec`, donc jamais sur le bureau) et refuse un sticker pas gagné. La pente suit le pointeur par les variables CSS `--rx`, `--ry`, `--px`.
- **L'image de tout l'album (2.6)** : `imageAlbum()` assemble sur un canevas tous les stickers trouvés (`dessinSticker()` pour chacun, 8 par rangée), le titre de l'album, le compte et la date, puis l'enregistre comme `imageSticker()` (permission « downloads » dans la page en ligne, lien de téléchargement dans l'application Windows, rangé par `main.js` dans Images › Ramsès).
- **Passer l'album d'un Ramsès à l'autre (2.6)** : `codeAlbum()` fait le code (`RAMSES-ALBUM-1z-` + JSON `{a, v, q, s, l, m}` compressé en deflate brut, en base64 pour URL ; `RAMSES-ALBUM-1-` sans compression si le navigateur ne sait pas compresser). `lireCode()` le relit ; `fusionner()` additionne : nombre maximal, date la plus ancienne, compteurs maximaux, sauf ceux du jour (`STATS_LOCALES`, et toute paire `x`/`xJ`). Puis `gagner([])` (enregistre, redessine, voit si l'album est complet) et `paliers()`. Dans l'application Windows, le partage entre fenêtres envoie le nouvel album au chat du bureau.

## Les textes

| Table | Contenu | Remarques |
|---|---|---|
| `MOTS` | Les lettres d'Alexis, dans l'ordre, puis en boucle. Signées « Alexis ♥ ». | Ce sont ses mots : ne pas les changer sans lui. |
| `PHRASES` | Les petites phrases (97), par thème `c`. Options : `pour`, `m` (mois), `d` (jours), `h` (heures), `j: 'weekend'`, `mo` (matin, midi, soir), `prive: 1` (hors de la page publique). | Humour bienveillant, bourse en clins d'œil. |
| `DATES_PERSO` | Les dates personnelles (`{ jour: 'MM-JJ', mot: '…' }`). | Vide : jamais reçues. |
| `phrases.json` | Dans l'application autonome, les phrases ajoutées par l'utilisateur (`%APPDATA%\Chat de bureau`, menu « Mes phrases »). | Lu au lancement par `chat://app/perso/phrases.json`. |

`fr(t)` pose les espaces fines insécables de la typographie française. Les bulles du chat ne contiennent que des bruits de chat ; les phrases s'affichent dans une bulle à part, rarement.

## Les crochets pour les tests

| Variable | Effet |
|---|---|
| `window.pauseDurees` | Raccourcit les délais du rappel de pause (`PAUSE` : heure, insiste, exige, immobile, report, tape). |
| `window.jourDurees` | Raccourcit les délais des stickers du jour (`JOUR`, en minutes). |
| `window.arbreTout = true` | Joue toutes les étapes de l'arbre à chat (sinon tirées au hasard, `ARBRE_ETAPES`). |

Seules les déclarations `function nom()` (non `async`) du script sont joignables depuis `page.evaluate` ; le reste est dans la portée du bloc. C'est pourquoi `deplacer()` rend une promesse sans être déclarée `async` (2.7.5). Les tests passent donc souvent par l'interface : le tableau « Ce qui le fait réagir » et ses boutons « Essayer ».

## L'application Windows (`windows/app/`)

- **`main.js`**
  - **L'affichage (2.7)**, choisi avant tout : `MODES` = `normal` (sans la carte graphique, `app.disableHardwareAcceleration()` : le défaut), `carte` (avec), `decoupe` (fenêtre opaque, fond `#2a2522`, découpée par `win.setShape()` à la forme que la page envoie). `CHOIX` vient de `--affichage=…` au lancement (`modeDonne()`, `FORCE`), sinon de `fenetre.json` (`affichage.choix`), sinon `auto` ; l'ancien `"acceleration": true` vaut `carte`. En `auto`, `MODE` reprend `affichage.mode` tant qu'Electron n'a pas changé. 2.7.2 : un `--affichage=…` est écrit dans `fenetre.json` (il reste choisi), et donné à une application déjà ouverte (`second-instance`), il la fait passer à ce mode (`changerAffichage()`). Le raccourci « Chat de bureau (si fond noir) » du menu Démarrer (`installeur.nsi`) lance `--affichage=decoupe`.
  - 2.7.5 : sans la carte graphique (normal et découpé), aussi `disable-direct-composition` : Chromium ne passe plus par DirectComposition, un chemin qui pourrait teinter de gris une fenêtre transparente sur certains PC (hypothèse, pas vérifiée).
  - **Le contrôle de l'affichage (2.7)**, une fois par lancement : `photoEcran()` (une image de l'écran par `desktopCapturer`, à moitié de sa taille, gardée en mémoire) juste avant `showInactive()`, une autre 1,5 s après ; `pointsVides()` prend les points d'une grille 48 × 6 où la page ne dessine rien (alpha de `capturePage()`, ou hors de la forme en découpé) ; `juger()` dit `noir` si 60 % des points où le bureau se voyait avant sont devenus d'une même couleur. 2.7.5 : `noir` aussi, raison « voile sur toute la bande », si 60 % de ces points sont voilés dans le même sens (trois canaux qui bougent ensemble, sans aucun dans l'autre sens, de 6 niveaux au moins en moyenne) ; le diagnostic dit la part voilée et le décalage moyen. Un `noir` est revérifié (fenêtre cachée 0,4 s), puis `noterControle()` l'écrit dans `fenetre.json` et, en `auto`, relance (`app.relaunch()`) dans le mode suivant : normal → carte → découpé. Menu « Affichage » (`menuAffichage()`, dans `fin()`) : choix à la main, « Il y a un fond noir autour de Ramsès » (`fondNoir()`, mode suivant, choisi à la main), « Copier le diagnostic d'affichage » (`texteDiagnostic()` : versions, mode, contrôle, cartes graphiques, écrans ; ni nom, ni dossier). `app.chatDeBureau` les expose aux tests (2.7.2 : aussi `recontroler()` et `repeindre()`). 2.7.2 : un contrôle `indécis` (pas d'image de l'écran, bureau trop sombre) en `auto`, hors découpé, pose une question une seule fois par mode et par version d'Electron (`demander()`, `premiereFois()`, `affichage.questions`) : « Oui » note `noir (vu à l'écran)` et relance dans le mode suivant. Un `noir` en découpé affiche un message avec « Copier le diagnostic » (`signalerDecoupe()`). `repeindre()` remet le fond et la forme et redessine la bande après `resume`, `unlock-screen` (`powerMonitor`) et `display-metrics-changed`.
  - En découpé, `fenetre:ignorer` ne fait rien (sous Windows, ignorer la souris rendrait la fenêtre « superposée ») : hors de la forme, les clics passent d'eux-mêmes. Hors découpé (2.7.2), la fenêtre laisse passer les clics dès sa création (`setIgnoreMouseEvents(true, { forward: true })`) ; la page reprend la main ensuite.
  - 2.7.2 : la fenêtre est créée avec `frame: false`, `transparent: true`, `backgroundColor: '#00000000'`, `hasShadow: false`, `thickFrame: false` (en découpé : `transparent: false`, fond `#2a2522`). `getOptions().applied` (`OPTS_BUREAU`) dit la vérité : `transparent: false, decoupe: true` en découpé. `fenetre:forme` ramène chaque rectangle dans la fenêtre et ne passe jamais une liste vide à `setShape()` : un seul point (`UN_POINT`) à la place. Les rectangles sont en pixels de la page, donc en DIP : Chromium les met à l'échelle de l'écran (125 %, 150 %).
  - 2.7.3, en découpé : `fenetre:forme` reçoit aussi la taille de la page (`vue`, passée par `preload.js`) ; dans la seconde qui suit un changement de taille (`tailleChangee`), une forme calculée pour l'ancienne taille est laissée de côté (`suivi.perimees`). Scène vide : `setOpacity(0)` puis un point (2.7.3, remplacé en 2.7.4, voir plus bas) ; une forme laissée de côté si la page et la fenêtre diffèrent de plus de 2 px (6 px depuis la 2.7.4). Quand la taille change, un seul point avant `setBounds()` ; si la page n'a rien envoyé en 400 ms, l'ancienne forme revient, descendue de ce que la fenêtre a grandi (`attenteForme`). Menu « Affichage » : `MENU_MODES` (« Affichage transparent, avec accélération GPU », « Affichage découpé autour de Ramsès (sans transparence) », « Sans accélération GPU (transparent, le réglage de départ) ») ; `NOMS_MODES` pour la dernière ligne et le diagnostic. `app.chatDeBureau` expose aussi `invisible()` et `suivi()`.
  - 2.7.4, sans changer la page : **plus aucun `setOpacity()`** sur la fenêtre du chat (sous Windows, il la rend « superposée », `WS_EX_LAYERED`, pour toujours, ce qui se marie mal avec la découpe). Scène vide : `w.hide()` puis un point (`invisible`). Première vraie forme ensuite : `montrer()`, c'est-à-dire forme, `showInactive()`, forme encore. `montrer()` est le seul endroit qui montre la fenêtre du chat (création, contrôle, `recontroler()`, `verifierChat()`), et il ne fait rien tant que la scène est vide. La page continue de tourner fenêtre cachée (`backgroundThrottling: false` ; vérifié sous Linux : 60 images/s, `visibilityState` reste `visible`). Taille qui change en découpé : `pointAvantTaille()` (un point dans les anciennes bornes), `poserBornes()`, puis `pointApresTaille()` (un point dans les nouvelles, puis l'ancienne forme au bout de 400 ms si la page tarde). La fenêtre n'est pas cachée pendant ce temps : un `hide()` à chaque geste ferait clignoter la bande. `poserBornes()` encadre `setBounds()` de `setResizable(true)` et `setResizable(false)`, pour la seule fenêtre du chat (bogue d'Electron sous Windows à 125 % et 150 % : une fenêtre non redimensionnable dérive ou garde sa taille). Couleur de fond : seulement en découpé (`FOND_DECOUPE`, à la création et dans `repeindre()`) ; plus de `'#00000000'`. `relancer()` rend le verrou (`app.releaseSingleInstanceLock()`) avant `app.relaunch()`. Le contrôle de l'affichage attend, en découpé, la première vraie forme (2,5 s au plus, `quandFormeRecue()`), et dit « indécis » si la scène est vide. `fenetre:setOptions` : en découpé, `frame: false` suffit pour la bande, même avec `transparent: false`. `suivi()` donne aussi l'heure de la première vraie forme et celle du contrôle.
  - 2.7.5 : `montrer()` pose la forme **après** `showInactive()` seulement (cachée, la fenêtre garde son point d'un pixel). `backgroundMaterial: 'none'` seulement en découpé : dans Electron 45.6.1, ce réglage remet les marges DWM à 0 et déclare la fenêtre opaque (`NativeWindowViews::SetBackgroundMaterial`), alors que Chromium pose des marges de −1 sur une fenêtre transparente pour qu'elle se mélange au bureau. En transparent, il donnerait la bande noire. Plus de `type: 'toolbar'`.
  - Correcteur d'orthographe coupé (2.7) : sinon Chromium télécharge un dictionnaire au lancement.
  - Une seule instance. Protocole privé `chat://app/` pour servir la page.
  - **La fenêtre du chat** : toute la largeur du bas de l'écran, transparente, sans cadre, au premier plan, hors de la barre des tâches (`skipTaskbar` ; plus de `type: 'toolbar'` depuis la 2.7.5, la bande peut donc apparaître dans Alt+Tab, pas vérifié), montrée sans prendre le focus. Recréée si elle plante. Seul « Quitter » la ferme.
  - **La fenêtre des réglages** (`?role=reglages`) : ordinaire, 1 040 × 780 px au plus. La fermer laisse Ramsès sur le bureau.
  - L'icône près de l'horloge, les menus (la page envoie un modèle, les clics reviennent par numéro), le raccourci global, « Mes phrases », « Lancer au démarrage de Windows ».
- **La découpe, côté page (2.7)** : avec `?decoupe=1` (mode découpé), `demarrerDecoupe()` lance `boucleDecoupe()` : 20 fois par seconde au plus, `formes()` parcourt les enfants de `#scene` ; une image ou un canevas donne ses rectangles (`masqueImage()`/`masqueCanvas()` : bandes de 2 à 3 pixels où l'alpha dépasse 128, mises en cache par image ; 2.7.2 : seulement pour une image chargée, `imagePrete()`, et jamais un masque vide), placés par `lineaire()` (rotation, échelle, miroir de toute la chaîne) ; un autre élément qui se peint (fond, bord, ombre, texte, pseudo-élément) donne son rectangle (2.7.2 : un fond entièrement transparent, même écrit `rgb(0 0 0 / 0)`, ne compte pas : `SANS_FOND`, `sansFond()`). Chaque morceau s'élargit du côté où il vient d'avancer ; la forme envoyée réunit l'ancienne et la nouvelle, seulement si elle a changé (`D.window.setShape`, `fenetre:forme`). La guirlande de décembre est cachée en découpé. 2.7.2 : `formeTxt` part de `null`, `demarrerDecoupe()` est appelé après `demarrerChat()`, et `html.bureau{color-scheme:normal!important}` empêche le thème sombre de Windows de peindre un fond de page sous la bande.
  - 2.7.3 : rectangles calés sur 1 px (`GRILLE`) ; dessins lus par bandes d'environ 1 px affiché (`masqueImage(im, bandes)`, de 16 à `BANDES_MAX` = 480, arrondi à 16) ; un pixel du bord d'un dessin n'entre que s'il est couvert à plus de 30 % (`TOL_DESSIN`, paramètre `tol` de `boite()`). Plus de marge fixe : `boiteElement()` (coins arrondis ligne par ligne, anneaux creux, `rayons()`, `dedans()`), `depasse()` (ombres et `drop-shadow` au pixel près), `pseudoCoins()` (le vrai contour d'un `::before`/`::after`, la pointe des bulles), `clipPolygone()`, `masqueTexte()` (texte sans fond), `masqueTourne()` (dessin tourné relu tel qu'il est affiché). Sous 40 % d'opacité cumulée (`OPACITE_MIN`), un morceau sort de la forme. Élargissement plafonné à `MV_MAX` = 16 px. `formes(sansMv, parts)` range les rectangles par enfant de `#scene` ; `boucleDecoupe()` ne réunit la forme d'avant (`formeAvant`, une `Map`) que pour les enfants encore là ; un `MutationObserver` sur `#scene` (`sceneChangee`) fait partir la forme sans attendre ; à une nouvelle taille (`derniereTaille`), forme d'avant oubliée, pas d'élargissement, envoi immédiat. La forme d'avant d'un morceau immobile n'est pas ajoutée (`memesNombres()`) ; au plus `FORME_MAX` = 4 000 rectangles (la limite de `main.js` et `preload.js`). `etatDecoupe()` pour les tests. En découpé, plus d'ombre externe (bulles, lettres, annonces, menu, laser, flocons, stickers par terre).
- **`preload.js`** : expose `window.claude.use('desktop')`. Au premier lancement, il écrit `{ mode: 'bureau' }` : le chat s'installe directement sur le bureau.
- **`preparer.py`** : remplace des passages **exacts** de `index.html` (fonction `rep`, qui vérifie qu'ils apparaissent le bon nombre de fois). **Si l'on modifie un de ces passages dans `index.html`, la construction s'arrête** sur une assertion : mettre à jour `preparer.py` en même temps. Il vérifie aussi qu'il ne reste ni « Claude » (hors `window.claude`) ni Google Fonts.
- **Les données de l'utilisateur** sont dans `%APPDATA%\Chat de bureau` : le stockage local de la page, `fenetre.json` (hauteur de la bande ; affichage : choix, mode, essais, dernier contrôle), `phrases.json`. Les images enregistrées vont dans Images › Ramsès.
