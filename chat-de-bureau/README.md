# Chat de bureau

Un chat en pixel art qui vit dans le coin de l'écran Windows, au-dessus de la barre des tâches, et qui réagit à la souris. Ce dossier garde tout ce qu'il faut pour faire une nouvelle version.

- **Artifact (page en ligne, publique)** : https://claude.ai/artifact/C8ydJw92hPJjUjG8v6FBKM (identifiant `5a31a0f0-d877-4abf-b1ee-63f5c75d3270`).
- **Application Windows autonome** : `Installer Chat de bureau.exe`, version 2.7.5 du 15 décembre 2026 (2.7.3 et 2.7.4 : 15 décembre 2026 ; 2.7.2, 2.7.1, 2.7.0 et 2.6.0 : 14 décembre 2026 ; 2.5.0 : 13 décembre 2026 ; 2.3.0 et 2.4.0 : 10 décembre 2026 ; 1.0.0, 1.1.0 et 1.1.1 : 6 décembre 2026 ; 1.2.0 à 1.8.0 : 7 décembre 2026 ; 1.9.0 à 1.9.2 : 8 décembre 2026 ; 2.0.0, 2.1.0, 2.2.0 et 2.2.1 : 9 décembre 2026). Elle ne dépend ni de Claude ni d'Internet. On la reconstruit avec `windows/`.
- **Passation** (pour reprendre le projet, IA ou personne) : `passation/00-COMMENCER-ICI.md`, et `AGENTS.md` pour les agents de code.

## Version 2.7.5 : un voile gris jugé comme un fond noir, des déplacements sans sursaut

Le 15 décembre 2026. Demande : deux défauts encore vus sur Windows 11 (PC portable Intel et NVIDIA RTX), à corriger dans `windows/app/main.js` et `page/index.html` sans nouveau mécanisme complexe :

1. un voile gris translucide, au bord haut net, sur toute la largeur de la bande ; le contrôle de l'affichage conclut « ok » ;
2. Ramsès qui se déplace bizarrement : petites téléportations, réactions erratiques à la souris, pattes désynchronisées.

Une vidéo de 3,8 s montre la bande plus sombre que le bureau, à bord net. Elle ne dit pas d'où vient le voile.

**Rien n'a été essayé sur un vrai PC Windows.** Le voile ne se reproduit pas sous Linux : sa cause reste inconnue. La 2.7.5 ferme deux chemins possibles (DirectComposition, style « fenêtre d'outil »). Surtout, le contrôle sait maintenant le voir : un voile vaut « noir », et l'application passe seule en carte, puis en découpé, où rien n'est dessiné hors de Ramsès.

### Partie 1 : `main.js`

| Point demandé | Ce que fait la 2.7.5 |
|---|---|
| 1. Plus de voile en transparent | Sans carte graphique (modes normal et découpé), Chromium ne passe plus par DirectComposition (`disable-direct-composition`). Plus de `type: 'toolbar'` : `skipTaskbar` suffit à cacher la bande de la barre des tâches. `'#00000000'` et `setBackgroundColor()` hors découpé étaient déjà retirés en 2.7.4. **Écart voulu** : `backgroundMaterial: 'none'` seulement en découpé. Dans le code d'Electron 45.6.1, ce réglage remet à zéro les marges DWM de la fenêtre (`DwmExtendFrameIntoClientArea`, marges 0) et la déclare opaque. Or Chromium pose des marges de −1 sur une fenêtre transparente, « pour qu'elle se mélange au bureau au lieu d'être noire » (commentaire de son code). En transparent, il donnerait donc la bande noire. |
| 2. Voir le voile | `juger()` compare chaque point vide avant et après l'apparition de la bande. Un point est « voilé » si ses trois canaux bougent dans le même sens (aucun dans l'autre), de 6 niveaux au moins en moyenne. Si 60 % des points vides au moins sont voilés dans le même sens : verdict « noir », raison « voile sur toute la bande ». La règle demandée (« chaque canal d'au moins 6 ») est un peu assouplie : un canal déjà à 0, comme le rouge du bleu de Windows (0, 120, 212), ne peut pas descendre, et le point compterait pour rien. Le diagnostic copié dit la part de points voilés et le décalage moyen. |
| 3. Découpé et redémarrage | La forme est posée **après** `showInactive()`, plus avant : cachée, la fenêtre garde son point d'un pixel, elle n'est donc jamais montrée en rectangle plein. Le reste était fait en 2.7.4 : plus de `setOpacity()`, `hide()` quand la scène est vide, `verifierChat()` qui ne remontre pas une fenêtre cachée en découpé, forme après `setBounds()`, `setResizable()` autour de `setBounds()`, verrou rendu avant `app.relaunch()`, ligne `veut` de `setOptions`. |

Effet de bord possible : sans le style « fenêtre d'outil », la bande peut apparaître dans Alt+Tab. Pas vérifié sous Windows.

### Partie 2 : `page/index.html`

| Point demandé | Ce que fait la 2.7.5 |
|---|---|
| 1. Souris lue deux fois | Les mouvements de Ramsès ne suivent plus que le sondage du pointeur (`getCursorScreenPoint()`, toutes les 90 ms). **Écart voulu** : `mousemove` reste, mais ne sert plus qu'à laisser passer ou non les clics sous le pointeur (`survol()`) ; sans lui, un clic sur Ramsès arriverait jusqu'à 90 ms trop tard. Il ne fait demi-tour vers le pointeur qu'à plus de 16 px de lui (`u(16)`). |
| 2. Téléportations d'une image | Une seule fonction déplace Ramsès : `deplacer()`. L'animation garde sa dernière image (`fill: 'forwards'`), la nouvelle place est posée, puis l'animation est annulée, dans le même tick. Elle sert au dérapage, à la roulade, à `sauter()`, aux sauts du carton (entrée et sortie, et la sortie de `cartonImages()`), à la descente de l'arbre, et au saut du rappel de pause (même défaut, pas dans la liste). Dérapage et roulade sont bornés par `clampX()` (plus par 0 et la largeur). Les petits bonds sur place, qui reviennent à 0, gardent `anim()`. |
| 3. Marche et poses | Une marche qui commence part du premier pas (`phase = 0`) ; `tPas = 0` à chaque appel. **Écart voulu** : une marche qui continue (nouvelle cible en chemin) garde son pas, sinon les pattes sauteraient d'une image. `geo()` ne remet plus le dessin de la pose pendant la marche : il garde l'image de pas en cours. Les `poser('tete')` lancés sans attendre sont attendus : papier, souris jouet, plume, cartons, oiseau, fusée (en même temps que le geste quand les deux vont ensemble). |
| 4. Découpé | Déjà fait en 2.7.3 : forme d'avant oubliée à un changement de taille (sans élargissement sur cette image), ombres externes retirées, élargissement plafonné à 16 px (moins que les 20 demandés). |

### Tests

- `test-affichage.js`, section 0 : `juger()` est lu dans `main.js` et rejoué sur un bureau fabriqué de 480 × 120 px en sept bandes de couleur (blanc, gris clair, jaune pâle, rose, bleu de Windows, bleu foncé, bleu ciel). Voile `rgba(0,0,0,0.12)` : « noir » ; écran inchangé : « ok » ; fond noir plein : « noir » ; voile `rgba(0,0,0,0.02)` : « ok » ; fenêtre sombre ouverte sur 40 % de la bande : « ok ». Aussi : les règles de `main.js` (DirectComposition, plus de `toolbar`, `backgroundMaterial` en découpé seulement, forme après `showInactive()`) et de la page (`deplacer()`, `clampX()`, `poser('tete')` attendu, premier pas, sondage seul, zone morte).
- `test-affichage.js`, section 10 : Alt+Maj+C en découpé : dernier `setShape` avant `showInactive()` réduit à un point, première vraie forme juste après.
- `test-page.js` : un déplacement garde sa dernière image pendant la mise à jour de la place, puis l'animation disparaît.

Résultats du 16 décembre 2026 (Linux, Xvfb, `TZ=Asia/Tokyo`) :

- page (67), 2.0 (24), 2.6 (30), fenêtre (13), pause (22), robustesse (tout OK), Electron à 100 %, 125 % et 150 % (22 chacun), transparence (3) : aucun échec ;
- affichage, toutes sections : 138 OK, 1 échec. Section 6 à 150 % : Ramsès a bougé ou cligné des yeux pendant les six essais de photo. Relancée seule, la section 6 passe en entier. Avec compositeur, le mode normal reste « ok » (0 % de points d'une seule couleur) : la règle du voile ne s'y déclenche pas.

Deux échecs des premiers passages venaient du test, pas du code :

- `test-page.js` s'arrêtait sur « `deplacer` introuvable » : une fonction `async` déclarée dans le bloc du script n'est pas visible de Playwright. `deplacer()` est devenue une fonction ordinaire qui rend une promesse (même comportement) ;
- Electron, rappel de pause, aux trois échelles : il ne partait plus. La page ne compte plus que les mouvements du vrai pointeur (sondage), et la souris de Playwright ne bouge pas le pointeur du serveur X : pour la page, personne ne travaillait. Le test bouge maintenant aussi le pointeur X (libX11 par `ctypes`, comme `test-affichage.js`). Sur un vrai PC, le sondage voit la vraie souris.

Pas relancé : `test-endurance.js`.

Installeur 2.7.5 : 118 973 500 octets, version relue sur le `.exe`, `main.js` et page du paquet identiques aux sources. Page de téléchargement et page publique republiées le 16 décembre 2026.

## Version 2.7.4 : `main.js` sans `setOpacity`, découpe reposée après chaque geste

Le 15 décembre 2026. Demande : six défauts précis de `windows/app/main.js` (2.7.3) qui peuvent donner le fond noir, ou faire échouer le changement de mode sous Windows. Les corriger, lancer la suite de tests, reconstruire l'installeur. La page (`page/index.html`) ne change pas, à un commentaire près.

**Rien n'a été essayé sur un vrai PC Windows.** Les tests tournent sous Linux (Xvfb), avec la mise à l'échelle forcée à 125 % et 150 %.

| Point demandé | Ce que fait la 2.7.4 |
|---|---|
| 1. Plus de `setOpacity()` | Plus aucun appel, nulle part. Sous Windows, `setOpacity()` rendait la fenêtre « superposée » (`WS_EX_LAYERED`) pour toujours, ce qui se marie mal avec la découpe (`SetWindowRgn`). Scène vide : la fenêtre est cachée (`hide()`), avec un seul point. Première vraie forme : forme, `showInactive()`, forme encore. `verifierChat()` ne remontre pas une fenêtre cachée pour scène vide. |
| 2. Forme reposée après `showInactive()` et après `setBounds()` | Une seule fonction montre la fenêtre du chat : `montrer()`, qui pose la forme juste avant et juste après `showInactive()`. Elle sert à la création (`ready-to-show`), au contrôle, à `recontroler()` et à `verifierChat()`. Quand la bande change de taille : un point dans les anciennes bornes, `setBounds()`, puis un point dans les nouvelles. Si la page n'a rien envoyé en 400 ms, l'ancienne forme revient, descendue de ce que la fenêtre a grandi. La fenêtre n'est pas cachée pendant ce temps (la demande laissait le choix) : un `hide()` à chaque geste ferait clignoter la bande. |
| 3. Pas de `backgroundColor` en transparent | La couleur de fond n'est donnée qu'en découpé, à la création et dans `repeindre()`. Plus de `'#00000000'` : une fenêtre transparente garde le fond qu'Electron lui donne. |
| 4. `setBounds()` à 125 % et 150 % | Pour la seule fenêtre du chat : `setResizable(true)`, `setBounds()`, `setResizable(false)`. Une forme dont la taille diffère de celle de la fenêtre est écartée au-delà de 6 px (2 avant), dans la seconde qui suit un changement de taille. |
| 5. Verrou de l'application | `relancer()` rend le verrou (`app.releaseSingleInstanceLock()`) avant `app.relaunch()`. La nouvelle application ne peut plus le trouver pris et quitter aussitôt, après un changement de mode (automatique ou par le menu Affichage). |
| 6. Contrôle et `setOptions` | En découpé, le contrôle de l'affichage attend la première vraie forme (2,5 s au plus), puis une demi-seconde au moins. Si la scène est vide à ce moment, il dit « indécis » au lieu de « ok ». `fenetre:setOptions` : en découpé, `frame: false` suffit à demander la bande, même avec `transparent: false` (les réglages ne s'ouvrent plus). |

### Vérifié avant de cacher la fenêtre

La fenêtre cachée ne revient qu'avec une forme envoyée par la page. Il faut donc que la page tourne encore, fenêtre cachée. Sous Linux, oui : 120 images en 2 s, cachée comme visible, et la page se dit toujours « visible » (`backgroundThrottling: false`). Sous Windows, pas vérifié. Par précaution, « Remettre Ramsès sur le bureau » (menu de l'icône près de l'horloge) remontre la fenêtre même cachée : réduite à son point, elle ne montre rien, et la page repart si elle s'était arrêtée.

### Tests

`test-affichage.js` suit les changements :

- section 0 : `main.js` lu dans son code (plus de `setOpacity`, `hide()` et `montrer()`, fond seulement en découpé, `setResizable` autour de `setBounds()`, tolérance de 6 px, verrou rendu avant `app.relaunch()`, `setOptions`) ;
- section 7 : « Remettre Ramsès sur le bureau », fenêtre cachée : montrée tout de suite, réduite à son point, puis Ramsès revient ;
- section 10, à 100 %, 125 % et 150 % : contrôle lancé après la première vraie forme ; `setOptions({ frame: false, transparent: false })` sans réglages ouverts ; Alt+Maj+C : fenêtre cachée, puis forme, fenêtre montrée, forme encore, aucun `setOpacity` ; à chaque changement de taille, `setResizable(true)` juste avant `setBounds()`, `setResizable(false)` juste après, puis un point dans les nouvelles bornes.

Résultats du 15 décembre 2026 (Linux, Xvfb, `TZ=Asia/Tokyo`) :

- suite complète : page (66), 2.0 (24), 2.6 (30), fenêtre (13), pause (22), robustesse (tout OK), Electron à 100 %, 125 % et 150 % (22 chacun), transparence (3), sans échec ; affichage, toutes sections : 128 OK, 2 échecs ;
- sur le code final : sections 0, 7 et 10 : 97 OK, 1 échec ; sections 0 et 10 aux trois échelles : 90 OK, 1 échec ; sections 0 et 10 à 100 % : 41 OK, aucun échec.

Les quatre échecs venaient du test, pas du code :

- à 150 %, Ramsès était reparti de lui-même dormir dans l'arbre à chat avant le rappel de pause, qui attend qu'il en redescende (deux échecs : le rappel, puis la fenêtre agrandie dans le dos de la page). Le test le réveille désormais d'un clic ;
- à 100 %, « lâché loin, rentré à pied » : la légende disait encore « Il atterrit… », et le test l'a cru arrivé, puis photographié en pleine marche (18 % de gris : la bande de 16 px devant lui). Puis, au passage suivant, le test n'a pas vu la fin de « Il rentre dans son coin » en 20 s (gris : 0,9 %). Le gris est maintenant jugé selon qu'il bouge ou non au moment de la photo.

Mesures sur le code final (sections 0 et 10 aux trois échelles). Gris du découpé visible juste après chaque changement de taille, en part de ce qui est dessiné (plafond du test : 8 %) :

| Changement de taille | 100 % | 125 % | 150 % |
|---|---|---|---|
| Arbre à chat (la bande grandit) | 4,8 % | 1,0 % | 0,8 % |
| Fin de l'arbre (elle redescend) | 1,1 % | 0,9 % | 0,8 % |
| Ramsès porté (plein écran) | 1,5 % | 2,1 % | 1,5 % |
| Tenu immobile après la course | 1,5 % | 2,2 % | 2,0 % |
| Lâché | 1,3 % | 1,6 % | 1,3 % |
| Lâché loin, juste après (il marche : 8 % plus la bande de 16 px devant lui) | 1,6 % | 16,3 % | 16,1 % |
| Lâché loin, rentré à pied (à 100 % : 20 s plus tard, arrivée pas vue) | 0,9 % | 1,2 % | 0,9 % |
| Rappel de pause | 2,7 % | 2,3 % | 2,1 % |
| « Pas maintenant » | 1,3 % | 1,2 % | 1,1 % |

- Première forme à la nouvelle taille : 2 à 17 ms après `setBounds()`. Aucune forme posée dans l'ancien repère ; aucune laissée de côté par `main.js` dans ce passage.
- Contrôle de l'affichage : 1,41 à 1,45 s après la première vraie forme.
- Fenêtre agrandie dans le dos de la page : rendue à la bande en 1,8 s (100 % et 125 %) et 1,6 s (150 %).
- Le gris juste après le saut dans l'arbre varie d'un passage à l'autre : de 0,8 % à 4,8 % selon les passages et l'échelle, selon le moment du saut où tombe la photo.
- Dans un autre passage (sections 0, 7 et 10), à 150 %, `main.js` a laissé de côté une forme à la fin de l'arbre : la page l'avait calculée pour l'ancienne taille, juste après le changement. C'est son rôle (tolérance de 6 px) ; le test le compte sans échouer.

### Ce qui n'a pas été vérifié

- Tout, sur un vrai PC Windows.
- **`setResizable(true)` le temps de `setBounds()`.** Demandé contre un bogue d'Electron sous Windows (fenêtre non redimensionnable qui dérive ou garde sa taille à 125 % et 150 %). Pas reproduit ici : sous Linux, `setBounds()` marchait déjà. Sous Windows, une fenêtre sans cadre rendue redimensionnable peut prendre un instant le style `WS_THICKFRAME`. Si un cadre ou une ombre clignote autour de la bande quand elle change de taille, retirer les deux `setResizable` de `poserBornes()`.
- **La page qui tourne fenêtre cachée**, sous Windows (voir plus haut).
- **Le verrou rendu avant de relancer.** Sous Linux, les relances (normal → carte → découpé, menu Affichage, `--affichage=` donné à l'application ouverte) marchent, comme avant. La course décrite (nouvelle application qui trouve le verrou pris) n'a pas été reproduite.

## Version 2.7.3 : plus de résidu gris ou noir en mode découpé

Le 15 décembre 2026. Demande : après la 2.7.2, corriger les derniers points de `page/index.html` et de `windows/app/main.js`, pour éviter tout résidu de fond noir sur le PC de Lilou. Puis tester les changements de hauteur, les déplacements rapides et le masquage (Alt+Maj+C) en mode découpé, à 125 % et 150 %, et reconstruire l'installeur.

**Rien n'a été essayé sur un vrai PC Windows.** Les tests tournent sous Linux (Xvfb), avec la mise à l'échelle forcée à 125 % et 150 %.

### Les points demandés

| Point | Ce qu'on a trouvé dans la 2.7.2 | Ce que fait la 2.7.3 |
|---|---|---|
| Flash à l'agrandissement (arbre à chat, Ramsès porté, rappel de pause) | **Confirmé.** La forme d'avant partait avec la nouvelle, dans l'ancien repère. Quand la bande grandit vers le haut, tout descend : l'ancienne forme montrait du gris foncé là où Ramsès n'était plus. | La page note sa taille (`derniereTaille`). Au premier cycle à une nouvelle taille : forme d'avant oubliée, pas d'élargissement, envoi tout de suite. `main.js` réduit la forme à un point juste avant de changer la taille, et laisse de côté une forme calculée pour l'ancienne taille (la page envoie sa taille avec la forme). Si rien n'arrive en 400 ms, l'ancienne forme revient, descendue d'autant. |
| Bordures sombres autour des bulles et des lettres | **Confirmé.** Leurs ombres (`box-shadow`) étaient peintes sur le gris opaque de la fenêtre. | En découpé, plus d'ombre externe sur les bulles, lettres, annonces, menu, laser et flocons. Les stickers par terre gardent leur liseré blanc, sans ombre. La bordure nette reste. |
| Marge `p` de 2 à 12 px | **Confirmé.** Toute la boîte était élargie de 2, 8 ou 12 px, pointe des bulles comprise. | Plus de marge fixe. Chaque élément est découpé au plus près : coins arrondis ligne par ligne, anneaux creux, ombres et filtres au pixel près, pointe des bulles (`::after`) par son vrai contour, texte sans fond par la forme de ses lettres. |
| Élargissement `mv` jusqu'à 60 px | **Confirmé.** | Plafonné à 16 px (`MV_MAX`). Au-delà, le bout du nez est rogné un instant plutôt qu'une traînée grise ne le précède. |
| Mise à l'échelle 125 % et 150 % | **Pas de double mise à l'échelle.** La page n'utilise jamais `devicePixelRatio` pour la forme. Chromium multiplie les rectangles une seule fois. | Contrôlé à chaque version par le test (section 10) : `innerWidth` et `innerHeight` (× zoom) valent la taille de la fenêtre en pixels logiques. |
| Scène vide | Un seul point, d'un pixel. | En plus, la fenêtre devient invisible (`setOpacity(0)`). Dès qu'une vraie forme arrive, elle est posée, puis la fenêtre redevient visible (`setOpacity(1)`). Remplacé en 2.7.4 par `hide()` et `showInactive()`. |
| Menu de repli près de l'horloge | Les modes s'appelaient « Normal », « Avec la carte graphique », « Découpé autour de Ramsès ». | Menu de l'icône › Affichage : « Affichage transparent, avec accélération GPU », « Affichage découpé autour de Ramsès (sans transparence) », « Sans accélération GPU (transparent, le réglage de départ) ». Le choix est gardé dans `fenetre.json`, puis l'application se relance proprement. |

### Trouvé en testant

- **Une bulle restait grise un instant après sa disparition.** La forme d'avant gardait son rectangle un cycle de plus. Désormais, la forme d'avant n'est gardée que pour les morceaux encore là. Quand un morceau entre dans la scène ou en sort, la forme part sans attendre.
- **Un liseré gris entourait l'arbre à chat.** Deux causes : des bandes de 4 px de haut (1/80 de l'image), et un arrondi toujours vers l'extérieur, au pixel entier. Désormais, les dessins sont lus par bandes d'environ 1 px affiché. Un pixel du bord n'entre dans la forme que si le dessin le couvre à plus de 30 %.
- **Ramsès porté (penché)** : ses rectangles, tournés, devenaient des rectangles plus grands, aux coins gris. Le dessin tourné est maintenant relu tel qu'il est affiché.
- **Ce qui s'efface** (poussière, « z ») sort de la forme sous 40 % d'opacité : à moitié transparent, il ferait une tache sombre sur le gris.
- **Lâché loin de son coin, la fenêtre restait plein écran toute sa marche du retour** (6,7 s à 150 % pour 700 px, plus sur un grand écran). Cet ordre date de la 2.0, quand la fenêtre ne couvrait que le coin. Depuis la 2.2, la bande couvre toute la largeur. Elle redescend maintenant dès qu'il touche le sol (1,5 s après le lâcher), puis il rentre à pied dans la bande. Sur un PC qui peint le transparent en noir, ce sont quelques secondes d'écran noir en moins. Seule la bande de secours, réduite au coin, garde l'ancien ordre. Trouvé par un échec du test à 150 %.
- **Filet de sécurité pour la bande.** Si la fenêtre reste plus haute que la bande alors que plus rien n'en a besoin (un placement perdu, une taille relue fausse), la page redemande sa place sans condition au bout de 2 s, puis à 4 et 8 s. Avant, elle croyait la place déjà prise et attendait deux placements des 30 s : 54 s d'écran plein mesurées à 150 %, 1,8 à 2,0 s désormais (125 % : 1,8 s). Et un appel à Electron qui ne répond pas est abandonné au bout de 3 s, au lieu de bloquer tous les placements suivants. Jamais vu hors du test, qui agrandit la fenêtre dans le dos de la page.
- **Trop de rectangles.** Avec des bandes de 1 px, l'arbre à chat et Ramsès donnaient jusqu'à 916 rectangles à 150 % (786 désormais). `main.js` n'en prenait que 1 500, et la forme d'avant les doublait. La forme d'avant n'est plus ajoutée pour un morceau immobile, et la limite passe à 4 000 (`main.js`, `preload.js`).

### Mesures (Linux, Xvfb)

Section 10 avec le code final, le 15 décembre 2026 (80 contrôles, aucun échec, avec la section 0). Gris du découpé visible juste après chaque changement de taille, en part de ce qui est dessiné dans la fenêtre (plafond du test : 8 %) :

| Changement de taille | 100 % | 125 % | 150 % |
|---|---|---|---|
| Arbre à chat (la bande grandit) | 1,1 % | 2,8 % | 4,6 % |
| Fin de l'arbre (elle redescend) | 1,1 % | 0,8 % | 0,8 % |
| Ramsès porté (plein écran) | 1,7 % | 2,2 % | 1,4 % |
| Tenu immobile après la course | 1,3 % | 1,7 % | 0,6 % |
| Lâché | 1,4 % | 1,5 % | 1,3 % |
| Lâché loin, une fois rentré à pied | 1,3 % | 1,1 % | 0,9 % |
| Rappel de pause | 2,1 % | 2,4 % | 2,0 % |
| « Pas maintenant » | 0,9 % | 1,2 % | 0,7 % |

- La première forme à la nouvelle taille arrive 3 à 17 ms après le changement. Aucune forme de l'ancien repère n'a été posée.
- Lâché, près ou loin de son coin : la bande revient en 1,47 à 1,48 s, avant qu'il rentre à pied. Pendant la marche, l'élargissement de 16 px devant lui se voit (14 à 16 % à 100 % et 125 %, 2,8 % à 150 %) ; le test le compte à part.
- Fenêtre agrandie dans le dos de la page : rendue à la bande en 1,8 s (100 % et 125 %) et 2,0 s (150 %). Sans le filet : 54 s.
- Ramsès porté vite : jusqu'à 255 px d'une forme à l'autre (340 dans une suite précédente), élargissement plafonné à 16 px.
- L'arbre à chat seul, dans Chromium (fond vert, 150 %) : 2 811 px de gris avant (6,6 %), 1 272 après (3,6 %). À 125 % : 5,2 %. À 100 % : 1,6 %.
- Rectangles de la forme : 786 au plus à 150 % (arbre à chat et Ramsès), 773 à 100 %.
- **Deux échecs en route.**
  - Dans une première suite complète, à 150 %, la bande n'avait pas repris sa taille 15 s après le lâcher. La cause : selon l'endroit où Ramsès se trouvait, le test le lâchait hors de son coin, et la bande attendait qu'il y soit rentré à pied. Corrigé dans la page (voir « Trouvé en testant ») : 1,5 s au lieu de 6,7 s pour 700 px.
  - Ensuite, toujours à 150 %, la bande a semblé « bloquée » plus de 45 s après un lâcher. Le relevé ajouté au test a montré l'inverse : Ramsès avait été lâché 4 s plus tôt, et la bande s'était bien réduite. Le lâcher venait du point (533, 300), le centre de l'écran virtuel, où reste le pointeur du serveur X : la souris de Playwright ne le bouge pas. Un dessin passé sous lui, et X envoie un mouvement sans bouton. C'était un défaut du test, corrigé en écartant ce pointeur. En cherchant, le filet de sécurité de la bande a été ajouté.

### Ce qui n'a pas été vérifié

- Tout, sur un vrai PC Windows.
- **`setOpacity` sous Windows** (retiré en 2.7.4). Electron rend alors la fenêtre « superposée » (`WS_EX_LAYERED`), pour toujours. C'est le style de fenêtre que la 2.7.2 évitait pour les clics. Différence, d'après le code d'Electron qui a ajouté `setOpacity` (2017, demande n° 10667 ; pas relu pour Electron 45) : `setOpacity` règle aussi l'opacité de la fenêtre (`SetLayeredWindowAttributes`), ce que `setIgnoreMouseEvents` ne fait pas. Si le découpé montre du noir seulement après que Ramsès a été caché une fois (Alt+Maj+C), c'est la piste à suivre.
- Le liseré restant : la forme est faite de pixels entiers de la page, que Windows agrandit de 25 ou 50 %. Il reste moins d'un pixel d'écran de gris en moyenne au bord des dessins, et jusqu'à 16 px devant Ramsès quand il court.

### Tests

`test-affichage.js` gagne la section 10, lancée à 100 %, 125 % et 150 % (`DSF=1.25,1.5` pour en choisir) :

- a : la page et la fenêtre ont la même taille en pixels logiques ;
- b : Alt+Maj+C : opacité 0, un seul point ; au retour, la forme d'abord, puis l'opacité 1 ;
- c : arbre à chat, fin de l'arbre, Ramsès porté puis lâché, lâché loin de son coin (bande revenue en moins de 3 s, avant qu'il rentre à pied), rappel de pause, « Pas maintenant » : un point avant le changement de taille, la première forme en moins de 300 ms, aucune forme de l'ancien repère, et au plus 8 % de gris pour ce qui est dessiné ;
- d : Ramsès porté vite d'un bout à l'autre de l'écran : élargissement plafonné à 16 px ; fenêtre agrandie dans le dos de la page : rendue à la bande en moins de 5 s ;
- e : une bulle : dans la forme, pointe comprise, ni coins ni marge autour.

`GARDER=<dossier>` y copie les photos de l'écran, avec trois photos de plus après chaque changement de taille. Au début de la section 10, le pointeur du serveur X est écarté dans le coin de l'écran : la souris de Playwright ne le bouge pas, et quand un dessin passait sous lui, X envoyait un mouvement sans bouton qui lâchait Ramsès porté (sur un vrai PC, ce pointeur est la souris qui le tient). La section 2 vérifie aussi les nouveaux libellés du menu, et que « Affichage découpé… » est gardé et relance l'application.

## Version 2.7.2 : le fond noir repris de A à Z

Le 14 décembre 2026. Demande : sur le PC de Lilou, la 2.7.1 affiche « un grand fond noir opaque sur toute la zone de la fenêtre, ce qui cache Ramsès ». Il fallait analyser et corriger `page/index.html`, `windows/app/main.js` et `preload.js`, en traitant les causes déjà repérées et toute autre cause côté Electron.

**Rien n'a été essayé sur un vrai PC Windows.** Les tests tournent sous Linux (Xvfb, avec et sans compositeur). La cause exacte sur le PC de Lilou n'est donc pas prouvée.

### Les causes signalées, une par une

| Cause signalée | Ce qu'on a trouvé dans la 2.7.1 | Ce que fait la 2.7.2 |
|---|---|---|
| Découpé : la page envoie une forme vide, `setShape([])` rend toute la fenêtre noire | **Pas la cause.** `main.js` changeait déjà une liste vide en un seul point, et posait ce point dès la création de la fenêtre. `setShape([])` n'était jamais appelé. | La page part de `formeTxt = null` et lance la découpe après le chat. `main.js` garde le point unique (une région vide n'est pas appliquée par Windows à une fenêtre qui n'a pas encore de région). Test 7. |
| Thème sombre de Windows : `color-scheme` | **Possible, pas reproduit.** La page déclare `color-scheme: light dark`. Dans un Windows en thème sombre, Chromium peut peindre un fond sombre sous la page. Sous Linux, même forcée en sombre, la bande reste transparente (témoin du test 5). | Par précaution, `html.bureau{color-scheme:normal!important}`. Effet visible : dans un Windows en thème sombre, les bulles de la bande restent claires. Les réglages suivent toujours le thème. |
| `masqueImage` garde `null` pour toujours | **Confirmé.** Le masque d'une image pas encore décodée restait vide pour toujours. En découpé, Ramsès était alors montré dans tout son rectangle, sur le gris foncé du découpé, tant que ce dessin servait. Pareil pour `alphaDe` (clics sur Ramsès). | Une image n'est mesurée qu'une fois chargée (`complete` et `naturalWidth > 0`). Un masque vide n'est jamais gardé. Test 7. |
| Fonds « sans couleur » mal reconnus (`rgb(0 0 0 / 0)`) | **Confirmé, risque faible.** Un fond transparent écrit à la mode d'aujourd'hui comptait comme un fond coloré : tout le rectangle de l'élément aurait été montré, en gris foncé. Aucun élément de la page actuelle n'en a. | La règle reconnaît aussi `… / 0)` et `… / 0%)`. Test 0. |
| `entrerBureau` exige une fenêtre transparente même en découpé ; `attente` peut rester | **À moitié.** `main.js` répondait « transparente » même en découpé : pas d'échec, mais une réponse fausse. En revanche, une erreur pendant la vérification de la place laissait la page cachée (`attente`). | `main.js` répond la vérité (`transparent: false`, `decoupe: true`) et la page l'accepte en découpé. `attente` est retirée quoi qu'il arrive (`finally`). |

### Les autres causes trouvées côté Electron

- **Le contrôle ne tranchait pas.** Sur un portable à deux cartes graphiques, l'image de l'écran peut sortir vide ou noire. Le contrôle disait alors « indécis », et Ramsès restait en mode normal, avec le fond noir. C'est la piste la plus probable pour le PC de Lilou (pas prouvée). Désormais, une question s'affiche, une seule fois : « Voyez-vous un fond noir autour de Ramsès ? ». « Oui » passe au mode suivant et relance. Test 8.
- **Découpé encore noir : aucun message.** Désormais, un message propose « Copier le diagnostic », à envoyer à Alexis.
- **Les clics étaient arrêtés au lancement.** La bande arrêtait les clics jusqu'à ce que la page soit prête, et pour toujours si elle ne l'était jamais. Désormais, ils passent au travers dès la création de la fenêtre. Test 5.
- **Le mode donné au lancement était oublié.** `--affichage=decoupe` ne valait que pour une fois, et ne faisait rien si l'application tournait déjà. Il est maintenant gardé, et passé à l'application ouverte. Test 9.
- **Nouveau raccourci dans le menu Démarrer : « Chat de bureau (si fond noir) ».** Il lance directement le mode découpé, et ce choix est gardé. Pour revenir : menu de l'icône › Affichage › Automatique.
- **Après une veille, un verrouillage ou un changement d'écran**, la bande est redessinée (fond remis, découpe reposée). Une fenêtre transparente peut rester noire tant qu'elle ne l'est pas.
- **Options de la fenêtre** : `thickFrame: false` (ni cadre de redimensionnement, ni ombre, ni animation de Windows), `hasShadow: false`, `frame: false` et `backgroundColor: '#00000000'` écrits noir sur blanc.
- **Mise à l'échelle 125 % et 150 %.** La forme est envoyée en pixels de la page, qui sont les « pixels logiques » de Windows. Chromium les met lui-même à l'échelle de l'écran. Vérifié dans le code de Chromium, et par le test 6 (sous Linux, pas sous Windows).
- **Clics en découpé.** `setIgnoreMouseEvents` n'y est pas utilisé, exprès. Sous Windows, il rend la fenêtre « superposée » (`WS_EX_LAYERED`), une cause connue de fenêtre noire quand elle est opaque. En découpé, les clics passent d'eux-mêmes hors de la forme de Ramsès.

### Si le fond noir revient sur le PC de Lilou

1. Répondre « Oui, il y a du noir » à la question, si elle s'affiche.
2. Sinon, menu de l'icône près de l'horloge › Affichage › « Affichage découpé autour de Ramsès (sans transparence) » (« Découpé autour de Ramsès » jusqu'à la 2.7.2). Ou lancer « Chat de bureau (si fond noir) » depuis le menu Démarrer.
3. Si le découpé montre encore du noir : « Copier le diagnostic » (menu Affichage) et l'envoyer à Alexis.

### Tests

`test-affichage.js` passe de 4 à 10 parties :

- 0 : les règles de la page ;
- 5 : thème sombre, clics ;
- 6 : découpé à 125 % et 150 % ;
- 7 : scène vide (Ramsès caché par Alt+Maj+C, donc hors de l'écran), forme pendant le plongeon, masque d'une image pas encore chargée ;
- 8 : contrôle indécis, question ;
- 9 : mode gardé, passé à l'application ouverte.

`SECTIONS=5,7 node tests/test-affichage.js` ne lance que ces parties.

## Version 2.7.1 : dans l'arbre à chat, il saute d'un étage à l'autre

Le 14 décembre 2026, demande : « pour l'arbre à chat il faut que le chat saute d'un étage à l'autre sans grimper au poteau ».

- Ramsès ne grimpe plus le long du poteau. Il saute du sol au plateau, puis du plateau au panier (`naturel-saut-monte`, 8 × 50 ms, les points relevés sur l'aperçu d'Alexis, `SAUT_PANIER`), comme sur l'aperçu GIF de la 2.2. Il redescend toujours d'un seul bond jusqu'au sol (`naturel-bond`), comme avant.
- La montée de la 2.2.1 est retirée du code (`ARBRE.grimpe`, `grimpePret`). Les deux images `naturel-grimpe-1.png` et `naturel-grimpe-2.png` restent dans `page/img/`, mais ne sont plus chargées : pour revenir en arrière, voir le commit de la 2.2.1 (`b970f3c`).
- La description de la scène dans les réglages (« Essayer ») est mise à jour.
- Tests : `test-v20.js` vérifie l'ordre des images (le second `saut-monte` après le plateau, puis le panier), que Ramsès ne montre jamais `grimpe-1` ni `grimpe-2`, et, sur six scènes tirées au hasard, qu'il saute toujours du plateau au panier. `test-electron.js` vérifie, dans les deux coins, deux sauts et aucune montée (capture `electron-saut-panier-gauche.png` et `-droite.png`).

## Version 2.7 : plus de fond noir, quel que soit le PC

Le 14 décembre 2026. Sur le PC de Lilou (portable Intel + NVIDIA), l'installeur autonome affichait en noir toute la fenêtre de l'application : la bande du bas, et tout l'écran quand la fenêtre s'agrandit (Ramsès porté, rappel de pause). Ce n'était pas seulement autour du chat. La 1.9.1 coupait déjà l'accélération graphique : ça ne suffit pas sur ce PC.

### Pourquoi

- La fenêtre de Ramsès est transparente partout, sauf sur lui. Cette transparence dépend de la carte graphique, de son pilote et de Windows. Quand elle échoue, ce qui devrait être transparent s'affiche en noir.
- Aucun réglage ne marche à coup sûr partout : avec la carte graphique, certains PC montrent du noir ; sans elle, celui de Lilou aussi. Et on ne peut pas essayer sur son PC : les tests tournent sous Linux.

### Ce que fait la 2.7

**Trois façons d'afficher Ramsès.**
- **Normal** (le défaut) : fenêtre transparente, dessinée sans la carte graphique, comme depuis la 1.9.1.
- **Avec la carte graphique** : la même fenêtre, dessinée par la carte graphique.
- **Découpé autour de Ramsès** : une fenêtre opaque, que Windows découpe à la forme de ce qui se voit. Ramsès et ses objets sont découpés au pixel près ; les bulles et le reste suivent leur rectangle (2.7.3 : leur contour, coins arrondis et pointe compris). Elle n'utilise pas du tout la transparence : **aucun fond noir n'est possible**. Il reste un liseré gris foncé d'un ou deux pixels autour de Ramsès, un peu plus large quand il court (2.7.3 : moins d'un pixel en moyenne, au plus 16 px devant lui quand il court). La guirlande de décembre n'y est pas.

**Ramsès vérifie lui-même, au lancement.**
- Il prend une image de l'écran juste avant d'apparaître, et une autre juste après. Il compare les deux aux endroits où sa page ne dessine rien : là, on doit voir le bureau.
- Si 60 % de ces endroits sont devenus d'une seule et même couleur, c'est un fond noir. Il le vérifie une seconde fois (il disparaît une demi-seconde), puis il se relance dans le mode suivant : normal, puis carte graphique, puis découpé.
- Sur un PC comme celui de Lilou, le premier lancement de la 2.7 peut donc montrer le fond noir deux fois quelques secondes. Ensuite, le mode trouvé est gardé (`fenetre.json`, dans `%APPDATA%\Chat de bureau`) et revérifié à chaque lancement.
- Les images de l'écran restent en mémoire le temps du calcul : rien n'est enregistré ni envoyé. Seul le résultat est gardé (« ok » ou « noir », et un pourcentage).
- Si le bureau est déjà très sombre derrière la bande (fond d'écran noir), il ne décide rien et réessaiera au lancement suivant.

**Le menu « Affichage », près de l'horloge.**
- **Automatique** (conseillé) : Ramsès choisit, comme ci-dessus. Le choisir de nouveau efface ses essais : il les refait.
- **Normal**, **Avec la carte graphique**, **Découpé autour de Ramsès** : un mode fixé à la main. Depuis la 2.7.3 : « Sans accélération GPU (transparent, le réglage de départ) », « Affichage transparent, avec accélération GPU » et « Affichage découpé autour de Ramsès (sans transparence) ».
- **« Il y a un fond noir autour de Ramsès »** : si le contrôle automatique s'est trompé, ce bouton passe au mode suivant et relance l'application.
- **« Copier le diagnostic d'affichage »** : un texte à coller dans un message, pour comprendre ce qui se passe sur un PC. Il donne les versions, le mode, le résultat du dernier contrôle, les cartes graphiques et les écrans. Il ne contient ni nom d'utilisateur, ni nom d'ordinateur, ni dossier.
- La dernière ligne dit le mode en cours.
- Pour imposer un mode dès le lancement : `--affichage=decoupe` (ou `normal`, `carte`) dans un raccourci. L'ancien réglage `"acceleration": true` vaut « Avec la carte graphique ».

### Corrigé au passage

- **Plus aucune connexion à Internet.** Au lancement, Chromium tentait de télécharger un dictionnaire d'orthographe (`redirector.gvt1.com`). Le correcteur d'orthographe est coupé : l'application ne se connecte plus à rien.

### Ce qui n'a pas été vérifié

- **Rien n'a été essayé sur un vrai PC Windows**, et en particulier pas sur celui de Lilou. Sous Linux, un écran virtuel sans compositeur montre exactement ce défaut (toute la fenêtre en noir) : c'est sur lui que le contrôle et le mode découpé ont été vérifiés.
- Sous Windows, la découpe passe par les régions de fenêtre (`SetWindowRgn`), un mécanisme ancien et éprouvé ; et l'image de l'écran par la capture d'écran d'Electron. Les deux n'ont été vus marcher que sous Linux.

### Les tests

- `tests/test-affichage.js` (nouveau) lance ses propres écrans virtuels :
  - sans compositeur (fond noir garanti) : l'application voit le noir, passe d'elle-même de normal à carte puis à découpé, et la bande du bas montre alors le fond d'écran ; au lancement suivant, elle reprend le mode découpé directement ;
  - avec un compositeur (la transparence marche) : elle reste en normal, sans relance ; le diagnostic et le menu « Affichage » ;
  - le mode découpé : la forme, le processeur, une bulle bien dans la forme, « Il y a un fond noir autour de Ramsès » ;
  - l'ancien réglage `"acceleration": true`.
- `test-electron.js`, `test-transparence.js` et `test-endurance.js` lancent l'application en `--affichage=normal` : sous Xvfb sans compositeur, le contrôle automatique la relancerait sinon dans un autre mode.

## Version 2.6 : l'album passe d'un Ramsès à l'autre, les stickers en grand, une image de tout l'album

Trois idées pour l'album, faites sans attendre de dessin, le 14 décembre 2026.

### Passer l'album d'un Ramsès à l'autre

L'application Windows et la page en ligne ont chacune leur album. Lilou utilise la page ; le jour où elle passe à l'installeur, elle repartait de zéro.

- Sous l'album, **« Copier mon album »** donne un code (environ 300 caractères). Il est copié tout seul quand c'est permis ; sinon il reste sélectionné et Ctrl+C suffit.
- Dans l'autre Ramsès, **« Reprendre un album »** : on colle le code, puis « Ajouter à cet album ».
- **Les deux albums s'additionnent**, rien n'est effacé :
  - pour chaque sticker, le plus grand nombre d'exemplaires, la date la plus ancienne et la façon dont il a été obtenu ce jour-là ;
  - pour les compteurs (jours ensemble, heures, caresses, lettres lues…), le plus grand des deux ;
  - les compteurs du jour (trouvailles du jour, série de jours) restent ceux de l'appareil.
- Les stickers qui arrivent ainsi sont marqués « nouveau ». Reprendre deux fois le même code ne change rien.
- Si le total dépasse un palier ou complète l'album, Ramsès apporte le sticker comme d'habitude.
- **Ce que contient le code** : des noms de stickers, des dates et des compteurs. Ni prénom, ni réglage, ni rien de l'ordinateur.
- Un code abîmé ou inconnu est refusé. Un code trafiqué est filtré : sticker inconnu ignoré, compteurs bornés.

### Un sticker trouvé, en grand

- Un clic sur un sticker trouvé, ou Entrée au clavier, l'ouvre en grand dans la fenêtre de l'album, avec :
  - son nom ;
  - comment et quand il a été obtenu ;
  - sa rareté et le nombre d'exemplaires ;
  - « Enregistrer l'image ».
- Il penche vers le pointeur. S'il brille, son reflet suit la souris.
- Échap, un clic à côté ou « Fermer » referment. Si l'ordinateur demande moins d'animations, il ne penche pas.
- **Jamais** pour un sticker pas encore gagné, ni pour le dos d'un dessin d'Alexis : la surprise reste entière.

### Une image de tout l'album

- Sous l'album, **« Une image de tout l'album »** fait un PNG de tous les stickers trouvés, à garder ou à envoyer :
  - dans l'ordre de l'album (collection, Avent, exploits, paliers) ;
  - chacun avec son contour blanc, son nom et le nombre d'exemplaires ;
  - sur le fond rayé de l'album ;
  - avec le titre, le compte et la date.
- Il est enregistré comme l'image d'un sticker : dans Images › Ramsès avec l'application Windows, par la permission « téléchargements » dans la page en ligne.
- Seulement les stickers trouvés : rien des autres, ni des dessins d'Alexis pas encore gagnés. Album vide : pas d'image, le bouton le dit.

### Vérifié au passage

- **Processeur** : l'application Windows prend environ 2 % au total, éveillée comme endormie. Mesure faite sous Linux, avec l'accélération graphique coupée. Il n'y avait rien à alléger.
- **Test « stickers ramassés »** : il échouait parfois en 2.5. Les stickers attendent près du coin de Ramsès, là où il se repose ; quand il était assis dessus, le clic tombait sur lui. Le test attend maintenant qu'il se pousse, 15 s au plus, comme une personne le ferait.

### Les tests

- `tests/test-v26.js` (nouveau, 29 contrôles) : deux installations simulées, chacune avec son stockage. Il vérifie :
  - le code, et ce qu'il contient ;
  - l'addition des deux albums ;
  - les compteurs du jour, qui ne changent pas ;
  - une deuxième reprise, qui ne change rien ;
  - les codes abîmés et trafiqués ;
  - la loupe : souris, clavier, pente ;
  - qu'aucun sticker pas gagné ne s'ouvre ;
  - l'image de tout l'album : nom du fichier, taille attendue, et pas d'image pour un album vide.
- `tests/test-electron.js` : deux nouveaux contrôles.
  - « 2 ter » : dans l'application Windows, le code est copié dans le presse-papiers depuis la fenêtre des réglages, et un album repris dans cette fenêtre arrive au chat du bureau.
  - « 2 quater » : l'image de tout l'album arrive dans Images › Ramsès.

## Version 2.5 : les premiers stickers d'Alexis

Alexis a envoyé deux planches de stickers, le 13 décembre 2026. Ce qu'elles montrent reste une surprise pour Lilou : la liste, dessin par dessin, est dans `stickers-alexis/LISEZ-MOI.md` (**réservé à Alexis**).

- **22 stickers dessinés** sont rangés dans `page/img/sticker-<id>.png`, et leurs id dans `DESSINS_STK`. 20 prennent la place d'un sticker de l'album (collection, exploits et paliers) ; leur nom et la façon de les gagner ne changent pas. 2 sont nouveaux, dans la collection (communs) : l'album passe de 31 à 33 stickers de collection, 118 en tout.
- Un sticker dessiné que Lilou a déjà gagné change de dessin dès la mise à jour. Les autres ne montrent que leur dos jusqu'au jour où Ramsès les apporte.
- `images/stickers.py` sait maintenant découper une **planche sur fond coloré** (crème), avec un bandeau de titre, un cadre autour de la page et des décorations entre les stickers. Il le reconnaît à la couleur des bords. Les stickers sont repérés en pleine résolution, pour que deux stickers voisins restent séparés. Il garde leur contour blanc, retire le liseré gris autour, et laisse le bandeau, le cadre, le titre et les décorations. Les planches sur fond blanc se découpent comme avant.
- Les stickers rangés sont des PNG en palette de 256 couleurs, tramée : environ 45 Ko chacun au lieu de 240 Ko, sans différence visible. Les 22 pèsent 1 Mo.

### Corrigé au passage

- Dans l'album, la section des paliers montrait le dessin d'un palier encore à gagner (le défaut existait depuis la 2.4, sans effet tant qu'aucun dessin n'était rangé). Comme les autres stickers dessinés, il n'en montre plus que le dos.

### Les tests

- `tests/test-page.js` : nouveau contrôle « 2.5 stickers d'Alexis ». Un album avec trois stickers dessinés gagnés (collection, exploit, palier) montre ces trois dessins, chargés à 400 px de haut, et le dos de tous les autres dessinés, dans la collection, les exploits et les paliers.
- Le contrôle « 1.9 album » attendait le nom « Ramsès roi d'or » dans la collection. Ce sticker est maintenant dessiné : tant qu'il n'est pas gagné, sa case dit « Surprise ».

## Version 2.4 : les stickers un par un, le nouveau pétrissage, la place des stickers d'Alexis

### Les stickers du jour, apportés un par un

Plus de paquet au lancement : il en sortait plein de stickers d'un coup. Ramsès apporte maintenant chaque sticker du jour dans sa gueule, un par un, et le pose par terre près de son coin, comme les exploits. Un clic le range dans l'album.

- **Combien.** Comme avant : 3 ou 4 par jour (4 le tout premier jour, « Alexis & Lilou » en premier). Les fêtes et l'Avent s'y ajoutent, 5 au plus. Ils sont tirés le matin, après 6 h, et attendent leur tour (`R.duJour`). Ceux qui ne sont pas arrivés le soir arrivent le lendemain.
- **Quand.** Bien espacés dans la journée :

| Moment | Délai |
|---|---|
| Premier sticker du tout premier jour | 2 à 4 min après le lancement |
| Premier sticker d'un jour suivant, ou après une relance | 10 à 25 min |
| Entre deux stickers | 40 à 75 min |
| Plus de 4 en retard (jours rattrapés) | 15 à 30 min |

- **Seulement quand c'est le moment.** Lilou est là (la souris a bougé dans la minute), Ramsès est libre, et au moins 75 secondes après une autre livraison. Les exploits gagnés passent d'abord.
- **Les mots.** L'album, le calendrier de l'Avent et les fêtes parlent des « stickers du jour ». Le palier « 7 paquets ouverts » devient « 7 jours de stickers » (même compteur). Dans le tableau des réactions, la ligne s'appelle « Plusieurs fois par jour » : « Essayer » fait apporter le prochain sticker en attente.
- La phrase d'Alexis « Le paquet du jour, c'est ta blind box… » est gardée telle quelle : ce sont ses mots.

### Le nouveau pétrissage

Les dessins reçus le 10 décembre 2026 (`images/recus/2026-12-10_naturel-petrit-1.png` et `-2.png`) remplacent les anciens. Il pétrit couché en pain, comme le vrai Ramsès : de `pain`, il passe à l'alternance `petrit-1` / `petrit-2` (toutes les 300 ms), sans transition, puis revient en `pain`. Ils restent dans `DE_FACE`.

- **Une ligne de trop.** Les deux images reçues mesurent 221 × 162 px, et non 221 × 161 comme `naturel-pain.png`. Le dessin se cale sur celui de `pain` par le haut (décalage mesuré : 0 px). La ligne en trop, en bas, est retirée par `images/petrissage.py`, pour que le passage de `pain` au pétrissage se fasse sans saut.
- Le zip annoncé (« Images Ramses petrissage ») n'est pas arrivé : ce sont les deux images jointes au message qui ont servi.

### Les stickers d'Alexis : tout est prêt pour les recevoir

Lilou veut de jolis stickers kawaii, sans aucun mot, qu'elle découvre dans l'application. C'est Alexis qui les fait. Le mode d'emploi est dans `stickers-alexis/LISEZ-MOI.md` : **réservé à Alexis**, pour garder la surprise.

- `images/stickers.py` découpe une planche de stickers sur fond blanc : il retire le fond et l'ombre grise, garde les blancs à l'intérieur des dessins, rattache une paillette détachée à son sticker, et pose un épais contour blanc uniforme. Chaque sticker devient `page/img/sticker-<id>.png` (400 px de haut), et la liste `DESSINS_STK` de `index.html` est mise à jour. Testé sur une planche factice, hors du dépôt.
- Un sticker dessiné remplace tout l'ancien assemblage : image, accessoires, pastille de texte, numéro de l'Avent. Les brillants et le doré gardent leur reflet et reçoivent des paillettes qui scintillent, sur l'écran comme dans l'image enregistrée.
- Tant qu'il n'est pas gagné, l'album n'en montre que le dos (rayé rose, avec une empreinte de patte), sous le titre « Surprise » pour la collection.
- Aucun dessin n'est encore rangé : l'album est inchangé, et les stickers en texte restent jusqu'à leur remplacement.

### Corrigé au passage

- Les stickers neufs posés par terre avaient une grande pastille rouge derrière eux : le style de l'étiquette « nouveau » de l'album s'appliquait aussi à eux (depuis la 2.0). Il ne reste que leur halo doré.
- Dans `tests/test-page.js`, la vérification « il boude » lançait le rappel de pause depuis la 2.3 : la ligne du rappel contient aussi « il boude ». Elle vise maintenant « Parfois, il boude ».

### Dans l'application Claude, sur le PC de Lilou

Installé depuis l'application Claude, l'artefact demande bien une fenêtre transparente (`window.setOptions`), et la page vérifie que c'est accordé (`getOptions().applied`) : sinon, elle passe en mode fenêtre. Le fond noir vient donc de l'application qui l'héberge. C'est sans doute le même défaut d'accélération graphique qu'en 1.9.1, qu'une page ne peut pas couper. Le bandeau gris « Le contenu est généré par les utilisateurs et non vérifié » vient aussi de l'application Claude : l'artefact est publié depuis le compte d'Alexis. Sur ce PC, l'application Windows autonome reste la bonne solution : pas de bandeau, accélération coupée, transparence testée.

## Version 2.3 : le rappel de pause insistant

Comme un vrai chat qui embête quand on travaille trop longtemps. Il remplace l'ancien rappel (la souris rapportée au bout d'une heure, puis plus rien).

**Le déclenchement.** Une heure d'activité continue : la souris bouge, sans vraie pause. Le compteur ne tourne que sur le bureau, rappel coché, chat visible.

**Trois étapes, de plus en plus insistantes.**

| Étape | Quand | Ce qu'il fait | Images |
|---|---|---|---|
| 1. Il réclame | au bout d'une heure | Il vient s'asseoir au milieu du bas de l'écran, face à vous : « Mrrp ? ». Il part chercher une de ses souris (la verte, puis la rose), la pose près de lui et vous fait coucou : « Miaou ! ». La souris se lance comme avant. Il attend là, et réclame de temps en temps. | `assis`, `marche`, `coucou`, `pain`, les deux souris |
| 2. Il insiste | 5 minutes plus tard | La fenêtre prend tout l'écran. Il se ramasse, bondit au milieu de l'écran et s'allonge de tout son long, en travers, la queue qui bat. Les clics ailleurs que sur lui passent toujours à travers. | `saut-prepare`, `saut-monte`, `allonge` |
| 3. Il exige | 5 minutes plus tard encore | Toujours au milieu de l'écran, il se met face à vous (assis, puis coucou) et tape l'écran de la patte, trois petits coups, chacun marqué d'un rond sur la vitre : « Pause ! ». Il recommence toutes les 40 à 70 secondes. | `assis`, `coucou` |

**Ce qui compte comme une pause.**
- La souris immobile pendant 5 minutes. Il ronronne (« Prrr… »), retourne dans son coin et fait la sieste en vous attendant.
- Jouer avec lui pendant le rappel : quatre caresses du curseur, ou sa souris lancée ou touchée. Il ronronne, puis retourne dans son coin.

Dans les deux cas, le sticker « Pause méritée » arrive (un exploit de plus : 43), et l'heure repart de zéro.

**Pour avoir la paix.**
- « Pas maintenant », en tête du menu du clic droit et dans celui de l'icône près de l'horloge, pendant le rappel seulement. Il boude, retourne dans son coin, et recommence 15 minutes plus tard, à l'étape 1.
- « Masquer le chat » (Alt+Maj+C) le fait taire complètement. Remontré, il repart d'une heure pleine.
- La case du menu, renommée « Rappel de pause : il insiste après 1 h sans pause ». Décochée en plein rappel, il arrête et rentre dans son coin.

**« Ce qui le fait réagir ».** La ligne devient « Une heure d'activité sans pause (désactivable) », avec les trois étapes, les pauses, le sticker et les deux façons d'avoir la paix. Son bouton « Essayer » joue les trois étapes à la suite, quelques secondes chacune, puis il rentre dans son coin. Il ne rapporte aucun sticker. La ligne « Clic droit » mentionne « Pas maintenant ».

**Choix faits.**
- **Aucune nouvelle image.** La queue qui bat est dessinée par de petits traits de mouvement au bout de la queue, comme dans une bande dessinée ; aucune pose n'est fabriquée. Les coups sur la vitre sont un petit rond cerné de brun, visible sur fond clair comme sur fond sombre. Le bond vers le milieu de l'écran reprend l'accroupi et le saut de l'arbre à chat.
- **Dans les autres tenues**, qui n'ont ni `allonge` ni `coucou` : il s'endort à moitié (`dort`) à l'étape 2 et reste assis à l'étape 3.
- **Pendant le rappel**, la sieste après 3 minutes sans souris est suspendue : c'est la pause de 5 minutes qui compte. Jouer avec lui ne remet l'heure à zéro que pendant le rappel. Sa souris reste par terre tant qu'il réclame.
- **Interrompu** (porté, changé de tenue, une réaction « Essayer »), il revient à la charge dès qu'il est libre, à l'étape où il en était. Porté depuis le milieu de l'écran, il retombe sur la ligne habituelle.
- **Un clic sur lui** pendant le rappel : il répond (« Mrrp ? », « Pause ! » à l'étape 3), sans changer de tenue.
- La fenêtre ne prend tout l'écran qu'aux étapes 2 et 3, tant qu'il est perché ; elle reprend la bande du bas dès qu'il redescend.

Captures : `tests/captures/pause-1-reclame.png`, `pause-2-insiste.png`, `pause-2-queue.png`, `pause-3-exige.png` et `pause-3-toc.png`.

## Version 2.2.1 : plus de carré noir au lancement

**Le défaut.** Signalé sur le PC de Lilou (portable Windows, cartes Intel et NVIDIA), depuis la 2.2. Au lancement, la fenêtre du chat reste un carré noir d'environ 750 × 750 px au milieu de l'écran, avec Ramsès dedans. Elle n'est ni transparente ni posée en bas de l'écran. Rien n'y fait : quitter et rouvrir, refaire le réglage de la carte graphique, redémarrer le PC.

**Ce que faisait la page.**
- `entrerBureau()` jugeait la fenêtre prête dès que `getOptions().applied` annonçait `frame: false`, `transparent: true` et `alwaysOnTop: true`. Elle ne vérifiait pas que la fenêtre l'était vraiment.
- `placer1()` demandait la bande du bas de l'écran avec `setBounds()`, dans un `try/catch` vide : un refus passait inaperçu.
- Puis la page retenait la taille demandée, pas la taille obtenue. Elle dessinait donc Ramsès comme si la fenêtre était en bas, sur toute la largeur.

**La cause probable, non reproduite ici.**
- L'application autonome (l'installeur) crée la fenêtre du chat directement à sa place : toute la largeur du bas de l'écran, 150 à 500 px de haut. Elle ne peut pas donner un carré de 750 × 750 px au milieu de l'écran. Ses réglages s'ouvrent dans une fenêtre claire de 1 040 × 780 px au plus, pas noire.
- Le carré correspond plutôt à la page installée depuis l'application Claude pour Windows. Celle-ci ouvre d'abord une fenêtre ordinaire, que la page doit ensuite rendre transparente et poser en bas.
- La documentation de l'application Claude le précise : une autorisation de fenêtre flottante vaut jusqu'à la publication d'une nouvelle version de la page. Le style de fenêtre flottante est alors retiré. La 2.2 a été publiée plusieurs fois le 9 décembre.
- Hypothèse : chez Lilou, la fenêtre a perdu son style ou refusé d'être déplacée, sans que la page le voie.
- Le « réglage de la carte graphique » de Windows vaut pour un programme précis. Une mise à jour de l'application Claude peut l'avoir rendu caduc. C'est aussi une hypothèse : rien ne permet de le vérifier d'ici.

**La correction (`page/index.html`).**
- Après `setOptions()`, la page relit `getOptions()`. Si la fenêtre n'est ni sans cadre ni transparente, elle le dit : « La fenêtre transparente n'a pas pu être mise en place. Fermez l'application (icône près de l'horloge, « Exit ») puis rouvrez-la. »
- La taille retenue est toujours celle que la fenêtre a vraiment, relue avec `getBounds()` après chaque demande. Un refus de `setBounds()` est gardé pour le message.
- À l'entrée sur le bureau, `verifierPlace()` vérifie que la fenêtre est bien en bas, à 8 px près. Sinon, elle fait six essais en 4,5 s au plus :
  - elle redemande la place ;
  - au 2e essai, elle passe par `place()`, qui garde la fenêtre dans l'écran ;
  - à partir du 3e, elle se contente d'une bande dans son coin (522 px de large à la taille moyenne), comme en 2.1.
- Pendant ces essais, la page reste cachée : jamais Ramsès dans un carré noir.
- Si rien ne marche, un message clair remplace le carré noir. Il donne la taille obtenue, la dernière taille demandée et l'erreur renvoyée. Dans le test qui imite le cas de Lilou : « Ramsès n'a pas pu se poser en bas de l'écran : sa fenêtre est restée à 750 × 750 px, en (265, 25), au lieu de 522 × 275 px, en (758, 485) (EINVAL: bounds refused). Le bouton « Remettre Ramsès sur le bureau » réessaie. Si cela revient, ces chiffres aideront Alexis. »
- Une limite : si l'application annonce une fenêtre transparente qui ne l'est pas (le fond noir de la carte graphique), la page ne peut pas le voir. Elle ne voit pas les pixels de l'écran.

**Ce que Lilou peut faire.**
- Le plus sûr : l'application autonome, `Installer Chat de bureau.exe`. Elle ne dépend pas de l'application Claude, elle coupe elle-même l'accélération graphique (correction de la 1.9.1) et pose sa fenêtre directement en bas de l'écran.
- Avec la page installée depuis l'application Claude : après chaque nouvelle version, accepter de nouveau la fenêtre flottante, puis quitter (« Exit ») et rouvrir. Si le fond reste noir, refaire le réglage graphique de Windows sur le programme de l'application Claude tel qu'il est après sa mise à jour.

**Vérifié.** Le nouveau test `tests/test-fenetre.js` remplace l'API de bureau par une fausse, qui part d'une fenêtre de 750 × 750 px au milieu de l'écran :
- tout refusé (le cas de Lilou) : la page passe en fenêtre ordinaire, sur son fond clair, avec le message et les tailles ; Ramsès n'est jamais montré dans la fenêtre mal placée ;
- pleine largeur refusée sans erreur : la bande de son coin ;
- tout accepté : la bande sur toute la largeur, comme en 2.2 ;
- place obtenue au bout de 400 ms : la page attend, sans se rabattre sur le coin ;
- options annoncées mais non appliquées : le message, pas de chat.

Captures : `tests/captures/fenetre-refus.png`, `fenetre-etroit.png`, `fenetre-ok.png`, `fenetre-tard.png` et `fenetre-opaque.png`.

**Un contrôle intermittent, pas encore expliqué.** Dans `tests/test-electron.js`, le contrôle « zone droite en roi » a échoué 2 fois sur 5 passages : à 100 %, avec trois tests en même temps, puis à 150 %. Ramsès venait de changer de zone et de tenue d'un coup (coin gauche en requin, puis coin droit en roi). En rentrant dans son coin, à la marche, la boîte de son dessin dépassait de 7 px du bord droit pendant deux mesures, soit environ 0,1 s. Le bord droit des images de marche du roi a 10 px transparents : selon le sens de la marche, rien ou quelques pixels du dessin sont coupés. Rejoué 17 fois dans Chromium, avec la fausse API de bureau et le même enchaînement, le défaut n'apparaît jamais. Lors du retour mesuré, Ramsès reste à 92 px du bord. Les changements de la 2.2.1 ne touchent ni la marche ni la marge du coin. À surveiller : en usage normal, on change la zone et la tenue l'une après l'autre.

## Version 2.2.1 : il grimpe le long du poteau

Les deux images d'Alexis (`naturel-grimpe-1.png` et `naturel-grimpe-2.png`, 159 × 261 px) sont dans `page/img/`. Dans l'arbre à chat, du plateau, Ramsès grimpe désormais le long du poteau jusqu'au panier, au lieu du second saut. Le reste de la scène ne change pas.

- **La bonne taille.** Les deux images sont à la même échelle que `naturel-saut-monte`, que l'aperçu d'Alexis pose à l'échelle 1 contre l'arbre : yeux de 11 à 12 px, oreilles de 19 à 20 px dans les deux. Elles sont donc affichées à la même échelle que l'arbre. Mesuré pendant la montée : le dessin fait 261 px du cadre de l'arbre (échelle 1,000).
- **Collé au poteau.** Le poteau du haut va de x = 94 à x = 141 (px du cadre de l'arbre, 353 × 700). Ramsès l'enlace : ses pattes avant sont dessus (x = 100 à 135), son corps passe devant sa moitié droite (bord à x = 122). Il ne bouge que verticalement, le long du poteau.
- **Pile dans le panier.** Au départ, ses pattes arrière sont sur le bord du plateau (y = 380 ; le bord va de 364 à 380 ; bas du dessin à 398). À l'arrivée, il finit étiré (`grimpe-1`), les pattes avant sur le bord du panier (haut des pattes à y = 53, coussinets blancs à y = 69 ; le bord va de 64 à 74 ; bas du dessin à 303). Puis il s'y installe : l'image suivante est celle de l'arbre où il est dans le panier, comme après l'ancien saut.
- **Le mouvement.** 6 pas de 260 ms, en alternant les deux images : il s'étire (`grimpe-1`), ramène ses pattes arrière en se hissant (`grimpe-2`), et ainsi de suite. Il ne redescend jamais en cours de route.
- **Sans pose en retard.** Sur le plateau, Ramsès est dessiné par l'image de l'arbre, et son propre dessin est caché. Au début de la montée, la page le montrait en même temps qu'elle lui donnait `grimpe-1`. Sur un PC très chargé (trois tests à la fois), l'image arrivait un peu tard : sa pose précédente, assis, restait un instant à côté de l'arbre. Le test Electron l'a vu une fois, à l'échelle 0,685 au lieu de 1. Désormais, l'image est chargée avant d'être montrée, 500 ms au plus. Même chose pour le second élan (`saut-prepare`, après les griffes) et pour le bond de la descente.
- **Une limite des dessins, à savoir.** Le poteau (168 px du cadre, du plateau au panier) est plus court que Ramsès étiré (232 px des pattes arrière au bout des pattes avant, dans `grimpe-1`). Les pieds sur le plateau, ses pattes avant touchent déjà presque le dessous du panier. La montée est donc courte : 95 px du cadre, soit environ 55 px à l'écran à la taille moyenne. Pour une montée plus longue, il faudrait un arbre au poteau plus haut ; avec ces images, c'est la seule position où il touche à la fois le poteau, le plateau au départ et le panier à l'arrivée.
- Les constantes sont dans `ARBRE.grimpe` (`page/index.html`). `python3 -I images/arbre_grimpe.py` refait la montée sur une planche (le dessin collé sur `arbre-vide`, à chaque pas, avec des repères) et affiche où sont les pattes et le corps à chaque pas.
- **Vérifié.**
  - `tests/test-v20.js` mesure la montée dans l'aperçu (coin droit, retourné) : 44 mesures, pattes avant à x = 100, échelle 1,000, bas de 398 à 303, jamais vers le bas, fin sur `grimpe-1`. Il vérifie aussi que chacune des six scènes tirées au hasard passe par la montée.
  - `tests/test-electron.js` fait la même mesure dans l'application, coin droit et coin gauche (où le dessin est retourné), à 100 %, 125 % et 150 %.
  - Captures produites par ces tests : `tests/captures/v20-arbre-grimpe.png`, `v20-arbre-grimpe-arrivee.png`, `electron-grimpe-gauche.png` et `electron-grimpe-droite.png`.
- Les tests ne tolèrent plus l'absence de ces deux images : elles sont livrées.

## Nouveautés de la version 2.2 : la fenêtre sur toute la largeur, l'arbre à chat d'Alexis, plus de gamelle

Ce qui marchait reste tel quel, en particulier la sieste seul dans son coin.

**1. Ramsès n'est plus coupé sur les côtés.**
- Le défaut, signalé sur le PC de Lilou (portable, cartes Intel et NVIDIA) : depuis la 2.0, Ramsès est coupé net sur les côtés. Il n'est entier que vers le milieu, même avec « Tout le bas de l'écran », au naturel comme en costume. Avec « Coin gauche », il disparaît. La 1.9 était juste.
- Ce qui avait changé en 2.0 : la fenêtre n'était plus la bande du bas de l'écran. C'était une fenêtre de la largeur de son coin, que la page déplaçait et élargissait. Pour dessiner Ramsès, la page partait de la fenêtre qu'elle avait demandée (`BANDE`) et d'un décalage recalculé après chaque agrandissement (`ox`, `decaler`).
- Hypothèse : si Windows donne une fenêtre un peu différente de celle demandée (mise à l'échelle, arrondis, deux cartes graphiques), ce décalage est faux. Ramsès est alors dessiné en partie hors de la fenêtre, donc coupé net, ou tout entier hors d'elle en coin gauche.
- Le défaut ne se reproduit pas ici (Linux, 100 %, 125 % et 150 %). La cause exacte sur ce PC reste donc une hypothèse.
- La correction ne dépend pas de cette hypothèse. Comme en 1.9, la fenêtre couvre toute la largeur du bas de l'écran, et elle ne bouge plus jamais de côté. Seule sa hauteur change, le temps de l'arbre à chat, quand on le porte ou quand on lance sa souris. La page ne convertit plus aucune position horizontale entre l'écran et la fenêtre : `BANDE`, `ox`, `decaler` et `DECALES` sont supprimés.
- Le coin gauche ou droit n'est plus une fenêtre, mais une partie de la page : 522 px de large à la taille moyenne (900 px × l'échelle, au moins 380 px).
- La marge au bord dépend du dessin : la moitié du plus large dessin de la tenue portée, plus 6 px, et au moins 70 px à la taille moyenne. Ramsès et ce qu'il tient restent entiers, au naturel comme en costume.
- Vérifié dans l'application (Electron, sous Linux) à 100 %, 125 % et 150 % : la fenêtre a la largeur de l'écran. Dans les zones gauche, bas et droite, au naturel, en requin et en roi, aucun dessin n'est coupé. Seule exception, voulue : quand il sort par le bord de son coin pour aller chercher un sticker, une lettre ou sa souris, ou pour se changer.

- Changer de coin pendant qu'il se change ne l'interrompt plus. Avant, il réapparaissait d'un coup dans son nouveau coin, encore dans l'ancienne tenue, ou rentrait dans l'écran sans finir de se changer. Désormais, il finit de se changer, puis gagne son nouveau coin. S'il marchait déjà quand on choisit une tenue, la légende dit aussi « Il part se changer. ».

**1 bis. Ramsès ne devient plus invisible.** Un second défaut, trouvé en testant à 125 %.
- Ce qui se passait : Ramsès devenait parfois invisible, et donc impossible à attraper, jusqu'au redémarrage. La bulle et le texte continuaient, le chat non.
- La cause : pour le cacher le temps d'une scène (carton, arbre), la page ne cachait que son conteneur (`#chat`). Ses calques (`#mv`, `#fx`, `#br` et les deux images) suivaient par héritage. Quand le conteneur réapparaissait pendant qu'un calque était animé (par exemple le petit sursaut au départ de la marche), Chromium laissait parfois ce calque « caché ».
- Mesuré dans l'application à 125 % : environ un lancement sur trois quand la scène du carton suit le premier paquet de stickers, et 1 scène du carton sur 27 jouée en boucle.
- La correction : chaque calque reçoit lui-même la consigne (fonction `voile`). Pour le montrer, la page alterne « inherit » et « », ce qui oblige le navigateur à recalculer chaque calque à chaque fois. Même traitement à la fin du voile du démarrage.
- Après correction : 0 défaut sur 25 scènes du carton, et 56 prises réussies sur 56, sur 7 lancements. Le test Electron le vérifie désormais (« visible jusqu'au dernier calque »).
- Ce défaut peut expliquer une partie des disparitions signalées. Ce n'est pas certain : il touche toutes les places, pas seulement « Coin gauche ».

**1 ter. Une tenue choisie dans les réglages arrive toujours au chat du bureau.** Un troisième défaut, trouvé par les tests Electron.
- Ce qui se passait : une tenue choisie dans la fenêtre des réglages n'arrivait parfois pas au chat du bureau, et un sticker rangé depuis le bureau n'apparaissait pas dans l'album des réglages. Pire, le chat du bureau pouvait ensuite réécrire l'ancienne tenue.
- La cause : les deux fenêtres partageaient leurs réglages par le seul stockage du navigateur. Quand elles enregistrent presque en même temps (le chat du bureau enregistre souvent : statistiques, amitié, stickers), Chromium garde la version de chacune et ne prévient pas l'autre.
- Mesuré : 1 tenue sur 8 perdue dans un essai dédié ; 3 échecs sur 8 passages du test Electron (à 100 % et 150 %). Le défaut date de la 2.0, quand les réglages ont eu leur propre fenêtre.
- La correction : chaque enregistrement envoie aussi, par l'application (`main.js`, canal `reglages:partager`), les seuls champs changés ; l'autre fenêtre les reprend un par un, puis les enregistre. Dans le navigateur (artefact), rien ne change : le stockage seul sert.
- Après correction : 0 perte sur 16 essais, dont 8 où la fenêtre du chat réécrit le stockage toutes les 3 ms pendant le choix.

**2. Plus de gamelle.**
- La scène de la gamelle, son sticker « Gamelle pleine » et l'humeur « affamée » sont retirés. Le poisson doré reste comme il est.
- Qui a déjà « Gamelle pleine » le garde dans son album. Il ne compte plus pour l'album complet et n'apparaît plus pour qui ne l'a pas.
- Les humeurs sont désormais joueuse, câline ou fatiguée.
- Quatre petites phrases d'Alexis parlent encore de gamelle (« Bon appétit ! Ramsès a déjà fini sa gamelle. », le PEG « Plaid, Envie, Gamelle », et deux sur les 10 000 pas). Elles restent : ce sont des phrases, pas la scène.

**3. Le sorcier assis.**
- Le fichier reçu (zip « Image sorcier assis corrigee ») est identique, octet pour octet, à l'ancien : le trait y était encore.
- `images/sorcier.py` l'efface. Le trait fait 2 px de large (x = 75–76, y = 161–209). Chacun de ses pixels est remplacé par le mélange de ses deux voisins (colonnes 74 et 77), seulement là où il est plus sombre qu'eux deux de plus de 25. Le script peut être relancé sans rien abîmer.
- Les yeux mi-clos, fermés et surpris sont refaits à partir de l'image corrigée (`clignement.py sorcier`, `surpris.py sorcier`) : le trait ne revient plus quand il cligne des yeux.

**4. L'arbre à chat d'Alexis.** Ses images remplacent celles de la 2.1 (planches, calques, souris suspendue).
- Huit images de l'arbre, de même cadre (353 × 700 px) : `arbre-vide`, `arbre-griffe-1`, `arbre-griffe-2`, `arbre-plateau`, `arbre-jouet`, `arbre-regarde`, `arbre-toilette`, `arbre-dort`. Plus `naturel-saut-prepare` (il se ramasse en regardant en haut) et `naturel-saut-monte` (il bondit vers le haut).
- L'enchaînement reprend l'aperçu d'Alexis (`images/planches/2026-12-09_apercu-arbre-complet.gif`), image par image :
  1. l'arbre apparaît dans son coin, entièrement visible ; Ramsès s'approche et se ramasse en le regardant (0,9 s) ;
  2. il se fait les griffes (griffe-1 et griffe-2 en alternance, 8 × 230 ms), puis se ramasse de nouveau (0,6 s) ;
  3. il bondit sur le plateau du milieu (8 × 50 ms) ; couché là, il joue avec le jouet suspendu (plateau et jouet en alternance, 5 × 300 ms), puis le regarde encore (1,1 s) ;
  4. il bondit dans le panier du haut (8 × 50 ms) ; il vous regarde (1,6 s), fait sa toilette (2 s), vous regarde (0,6 s) et s'endort.
  Depuis la 2.2.1, à l'étape 4, il grimpe le long du poteau (`naturel-grimpe-1` et `-2`, 6 × 260 ms) au lieu de bondir : voir la 2.2.1.
- La scène change à chaque fois : chaque étape peut être sautée au hasard (constante `ARBRE_ETAPES`, tirée au début de chaque scène).

  | Étape | Jouée | Sinon |
  |---|---|---|
  | Griffes sur le bord du plateau | 70 % | il va droit au pied de l'arbre et se ramasse |
  | Arrêt sur le plateau | 85 % | il y prend appui 0,45 s et repart aussitôt vers le panier |
  | Jeu avec le jouet suspendu | 60 % des arrêts sur le plateau | il reste couché sur le plateau |
  | Il vous regarde, dans le panier | 80 % | — |
  | Toilette | 70 % | — |
  | Sieste | 80 % | il vous regarde 1,2 à 2 s, puis redescend |

  Deux règles tiennent la scène : le plateau reste toujours un passage (aucune image ne le fait sauter du sol au panier d'un coup), et il fait toujours au moins une chose dans le panier (si le tirage n'en garde aucune, l'une des trois est reprise au hasard ; cela arrive une fois sur 83, et relève à peine les trois pourcentages du panier). Pour les tests, `window.arbreTout = true` joue toutes les étapes.
- Ce que l'aperçu ne montre pas, d'après la demande d'Alexis : il dort longtemps (150 à 420 s au rythme calme, moins aux autres rythmes). Un clic le réveille : il vous regarde. Puis il redescend d'un bond (`naturel-bond`), et l'arbre s'en va.
- Un clic pendant qu'il est sur le plateau ou dans le panier : « Mrrp ? » et deux cœurs.
- `images/arbre_apercu.py` relève l'aperçu : où le GIF pose le cadre de l'arbre, quelle image de l'arbre chaque image montre, et où est le dessin de Ramsès pendant les deux sauts (8 positions chacun, toutes les 50 ms). Le GIF pose l'arbre et les dessins de Ramsès à l'échelle 1 : l'arbre est donc affiché à la même échelle que Ramsès.
- L'aperçu dessine l'arbre à gauche et Ramsès qui arrive par la droite : c'est le coin gauche. Dans le coin droit (et avec « Tout le bas de l'écran »), l'arbre et Ramsès sont retournés.
- Les passages entre le dessin habituel de Ramsès et les images de l'arbre sont des coupes nettes, comme dans l'aperçu (par exemple de « accroupi » aux griffes).
- Pendant la scène, la fenêtre monte à 484 px (taille moyenne) : l'arbre, plus le haut du second saut, qui dépasse le cadre de 96 px. Si elle ne peut pas grandir, il n'y a pas d'arbre (jamais d'arbre coupé).
- Corrigé : l'arbre renonçait parfois. Ramsès s'écartait de son coin, puis rentrait sans arbre (2 scènes sur 13 dans les tests Electron, à 100 % et 125 % ; après correction, 0 sur 10). Deux causes :
  - la surveillance de la fenêtre, qui passe chaque seconde, ne voyait pas encore d'arbre pendant que la fenêtre grandissait : elle la rendait aussitôt à la bande. La scène garde désormais la fenêtre agrandie jusqu'à ce que l'arbre soit là ;
  - la page n'attendait que 60 ms avant de mesurer la fenêtre. Elle attend maintenant qu'elle ait vraiment grandi (jusqu'à 2 s), pour un PC lent ou chargé.
- Le sticker « Sieste perchée » montre le panier de la nouvelle image `arbre-dort`, où Ramsès dort : `images/arbre_sticker.py` le recadre (`arbre-sticker.png`), sans rien redessiner. L'arbre entier, réduit à la taille d'un sticker, rendait Ramsès minuscule. Il se gagne toujours en le laissant dormir plus d'une minute dans son arbre.
- `naturel-grimpe-1.png` et `naturel-grimpe-2.png` : du plateau, il monte au panier le long du poteau en alternant les deux images, au lieu du second saut. Reçues et calées en 2.2.1 (voir plus haut).
- Supprimés : les 19 calques de la 2.1, `arbre-souris`, `arbre-sans-oiseau` et `images/arbre.py`. Les cinq planches de la 2.1 restent dans `images/planches/`, sans servir.

**Images qui manquent toujours.**
- `naturel-course-1.png` et `naturel-course-2.png` : la course vers la souris. En attendant, il marche vite.
- `naturel-porte.png` (porté par la peau du cou) et `naturel-peur.png`. Les yeux ronds de `naturel-assis-surpris` les remplacent.

## Nouveautés de la version 2.1 : l'arbre à chat en cinq planches, couché contre son carton

Ce qui marchait reste tel quel, en particulier la sieste seul dans son coin. Les six planches du 9 décembre 2026 sont dans `images/planches/`.

**1. L'arbre à chat, dessiné planche par planche.** Les cinq planches (griffe, grimpe, sieste, jouet, descente) remplacent les sauts de la 2.0.
- Il marche jusqu'au pied de l'arbre, s'y fait les griffes (8 à 14 coups de patte), puis s'assoit au pied.
- Ensuite, au hasard :
  - il s'en va (15 % des fois) ;
  - il grimpe le long du poteau jusqu'au panier, surveille le bureau 5 à 9 secondes, puis redescend sur le plateau (45 %) ;
  - il bondit directement sur le plateau (40 %).
- Sur le plateau, une fois sur deux, il attrape la souris qui pend et la serre contre lui. Sinon, ou ensuite, il s'y endort : 90 à 240 secondes au rythme calme, moins aux autres rythmes. Un clic le réveille.
- Il redescend à reculons, s'assoit au pied, et l'arbre s'en va.
- Un clic pendant qu'il surveille : « Mrrp ? » et deux cœurs.
- Le sticker de l'arbre s'appelle désormais « Sieste perchée » (au lieu de « Tout là-haut ») : il dort sur le plateau, plus dans le panier. Il se gagne toujours en le laissant dormir plus d'une minute dans son arbre. Son image est refaite avec la nouvelle planche.
- La fenêtre monte à 323 px pendant la scène (taille moyenne), au lieu de 492 px.

**Comment l'arbre reste immobile.** D'une planche à l'autre, l'arbre n'a pas tout à fait la même forme. Échanger les vignettes telles quelles le ferait bouger. `images/arbre.py` :
- reconstruit l'arbre vide de chaque planche ;
- les cale toutes sur celle de la descente, à 2 px près (« sieste » et « jouet » sont calées sur le plateau, là où est Ramsès) ;
- ne garde de chaque vignette que Ramsès et ses abords : 19 calques transparents, tous du même cadre (543 × 499 px).

L'arbre (`arbre-souris`) ne bouge pas ; seuls les calques changent. Le dessin habituel ne prend le relais qu'au pied de l'arbre, au début des griffes et assis au pied : c'est là que les planches le dessinent à sa taille.

**Ce qui change par rapport aux planches.**
- Le jouet est une souris du début à la fin. Sur les planches, un oiseau pend sous le plateau, et il devient une souris quand Ramsès l'attrape. `arbre-souris` est l'arbre où pend cette souris.
- La 4e vignette de la descente (assis au pied) n'est pas jouée. Ramsès y est dessiné aux 7 dixièmes de sa taille, derrière le poteau : passer de ce dessin au dessin habituel le ferait grandir d'un coup. Il quitte donc le plateau à reculons (vignettes 2 et 1 de « sieste », jouées à l'envers), puis s'assoit au pied (4e vignette de « griffe »). Une 4e vignette redessinée à la taille de « griffe-4 », devant le poteau, permettrait de la jouer.
- Sur l'arbre, les planches « grimpe », « jouet » et « descente » dessinent Ramsès un peu plus petit qu'au sol (7 à 8 dixièmes). Ces dessins ne s'enchaînent qu'entre eux, sur l'arbre ; le passage au dessin habituel se fait toujours au sol.
- `arbre-regarde.png` et `naturel-saut-monte.png` (2.0) sont supprimées. `naturel-saut-prepare.png` reste dans `page/img/`, sans servir.

**2. Couché contre son carton.** C'est la planche du carton.
- Les trois premières vignettes (oreilles, tête, saut) sont déjà les images du carton : même carton, même cadre. Rien ne change.
- La 4e vignette est nouvelle : après son bond hors du carton, il se couche contre lui 7 à 12 secondes, la queue posée devant. Un clic : « Prrr… » et trois cœurs. Puis il se relève, et le carton s'en va. Cela vaut aussi pour le carton du paquet du jour.
- Sur cette vignette, le carton est dessiné de trois quarts et plus grand que les trois autres. `images/carton.py` n'en garde que Ramsès (`carton-couche.png`), qu'il couche contre le carton habituel.
- `carton-couche.png` est mis à la taille du dessin assis : même écart entre les yeux, 44 px. Le fondu de 320 ms entre les deux garde ses yeux au même endroit.

**Images qui manquent toujours.**
- `naturel-course-1.png` et `naturel-course-2.png` : la course vers la souris. En attendant, il marche vite.
- `naturel-porte.png` (porté par la peau du cou) et `naturel-peur.png`. Les yeux ronds de `naturel-assis-surpris` les remplacent.
- `sorcier-assis.png` corrigé : le trait brun de 2 px (x = 75–76, y = 162–210) est toujours dans l'image.
- `naturel-grimpe-1.png` et `naturel-grimpe-2.png` ne sont plus nécessaires : la planche « grimpe » montre la montée.

## Nouveautés de la version 2.0 : le porter partout, les stickers dans sa gueule, l'arbre à chat, la souris à lancer

Ce qui marchait reste tel quel, en particulier la sieste seul dans son coin.

**1. Le porter partout.** Pendant qu'on le tient, la fenêtre prend tout l'écran : on le promène où l'on veut. Lâché, il retombe toujours sur la ligne habituelle, atterrit sur ses pattes, puis rentre chez lui. On ne le pose jamais en hauteur. Lâché loin de son coin, il rentre plus vite (au lieu d'une vingtaine de secondes).

**2. Plus de chat penché ni de pattes figées après le lâcher.** Au lâcher, la rotation, le balancement et la marche sont remis à zéro. Cause trouvée en test : quand la fenêtre change de taille, Chromium perd la capture du pointeur et envoie un faux mouvement « bouton relâché ». Le chat était alors posé en pleine prise. Ces signaux sont ignorés 500 ms après chaque changement de taille, et la capture est reprise.

**3. Il ne disparaît plus.** Les réglages et l'album s'ouvrent dans une fenêtre à part, avec un cadre. Ramsès reste sur le bureau pendant ce temps. Le bouton « Remettre Ramsès sur le bureau » est en tête des réglages et du menu de l'icône près de l'horloge. Fermer les réglages laisse le chat en place. Si la fenêtre du chat se ferme ou plante, elle est recréée.

**4. Les stickers arrivent par terre.**
- Plus rien au milieu de l'écran.
- Trouvailles, exploits et paliers : Ramsès sort par le bord de son coin, revient avec une petite version du sticker dans la gueule et la pose par terre, près de son coin.
- Le paquet du jour s'ouvre près de son coin : les stickers en sortent un à un et restent par terre.
- Un sticker reste par terre jusqu'au clic de Lilou. Il rejoint alors l'album, avec ses paillettes s'il est nouveau.
- Un peu moins souvent : paquet de 3 ou 4 stickers (au lieu de 3 à 5), trouvaille toutes les 45 min passées avec lui (au lieu de 30), 3 par jour au plus (au lieu de 4).
- Dans l'album, un sticker gagné mais encore par terre affiche « Gagné ! Ramsès te l'apporte ».

**5. L'arbre à chat remplace la pile de mangas.** L'arbre apparaît dans son coin. Ramsès s'accroupit (`naturel-saut-prepare`), saute en arc (`naturel-saut-monte`), regarde depuis le panier (`arbre-regarde`), puis s'y endort (`arbre-dort`), parfois longtemps. Réveillé, il redescend d'un bond (`naturel-bond`), et l'arbre disparaît. Pendant la scène, la fenêtre monte (492 px de haut à la taille moyenne) pour que l'arbre tienne en entier. `naturel-grimpe-1.png` et `naturel-grimpe-2.png` seront joués entre l'accroupi et le panier dès qu'ils seront dans `page/img/`.

**6. Le sorcier assis.** Le trait vertical vient de l'image elle-même : `sorcier-assis.png` (186 × 233 px) porte une ligne brun foncé de 2 px vers x = 75–76, y = 162–210, de la broche jusqu'entre les pattes. Elle partira avec le dessin corrigé.

**7. Noël.** « Le sapin et sa guirlande » est décoché au départ.

**8. Lancer la souris.** Après le rappel de pause, la souris reste par terre. On l'attrape avec le curseur et on la lance : direction et vitesse du geste, gravité, petits rebonds, puis elle glisse jusqu'à l'arrêt sur la ligne du sol. La fenêtre prend tout l'écran pendant le lancer. Ramsès la suit des yeux, court vers elle, s'arrête juste avant et s'accroupit (`naturel-attaque`), bondit (`naturel-bond`), la prend dans sa gueule et fait quelques pas, la lâche et lui saute dessus une ou deux fois. Elle reste par terre et se relance ; sinon elle disparaît au bout de 3 minutes.

**Images qui manquent.**
- `naturel-course-1.png` et `naturel-course-2.png` : la course vers la souris. En attendant, il marche vite.
- `naturel-grimpe-1.png` et `naturel-grimpe-2.png` : la montée dans l'arbre. En attendant, il saute directement dans le panier.
- `naturel-porte.png` (porté par la peau du cou) et `naturel-peur.png` manquent toujours. Les yeux ronds de `naturel-assis-surpris` les remplacent.

## Version 1.9.1 : plus de fond noir sur certains PC

Sur le PC de Lilou, la 1.9 affichait le chat sur un fond noir. Chez Alexis, la 1.6 s'affichait bien sur fond transparent.

**Ce n'était pas la nouvelle version.**
- `main.js` et Electron 45.6.1 n'ont pas changé, pour la fenêtre, depuis la 1.6.
- Le nouveau test `tests/test-transparence.js` photographie la fenêtre avec sa couche alpha. La page y est transparente en thème clair comme en thème sombre : coins à alpha 0, et moins de 11 % de pixels opaques (le chat seul).

**La cause est la carte graphique du PC.** Sur certains PC Windows, une fenêtre transparente dessinée par la carte graphique s'affiche sur fond noir. Cela touche environ 1 PC sur 20 selon le rapport, souvent avec une carte NVIDIA sous Windows 11 ([problème Electron n° 40515](https://github.com/electron/electron/issues/40515), encore ouvert). Le moyen connu de l'éviter est de couper l'accélération graphique.

**La correction.**
- `main.js` appelle `app.disableHardwareAcceleration()` avant de créer la fenêtre. La fenêtre est alors dessinée par le processeur, et Windows la garde transparente.
- Pour une fenêtre de 520 × 275 px, le coût est faible : environ 2 % de processeur dans le test.
- Pour réessayer la carte graphique, mettre `"acceleration": true` dans `fenetre.json`, dans `%APPDATA%\Chat de bureau`, puis relancer l'application.

## En attente : les cinq planches de poses du 8 décembre 2026

Alexis a envoyé cinq planches de poses (1 536 × 1 024 px), rangées dans `images/planches/`. Elles servent à ajouter des animations et des émotions, pour que Ramsès réagisse aux actions de Lilou.

**Les planches.**
- `2026-12-08_animations.png` et `2026-12-08_emotions.png` sont de vrais PNG transparents. `images/planches.py` les découpe : 98 et 70 dessins numérotés, avec une planche contact, dans `images/sortie/planches/`.
- `2026-12-08_planche3.png` à `planche5.png` n'ont pas de couche alpha : le damier gris et blanc est dessiné dans l'image. Il faut les détourer avant de les découper.

**Avant d'intégrer, une question à trancher.** Le chat des planches n'est pas dessiné comme Ramsès :
- plus petit (126 px de haut assis, contre 216 px) ;
- plus trapu, avec une queue plus grosse et plus foncée ;
- un masque plus foncé et un contour plus épais.

Mélanger les deux styles ferait changer Ramsès d'allure à chaque réaction.

**Le prompt.** `images/reference/prompt-chatgpt.md` demande à ChatGPT de redessiner les poses dans le style actuel, en 6 lots, avec l'image modèle `images/reference/ramses-modele.png` :
- 6 poses par image, de 512 × 512 px chacune ;
- un vrai fond transparent ;
- la même taille partout (380 px assis) ;
- les symboles à part.

## Nouveautés de la version 1.9 : la nouvelle marche, le roi, trois tenues en moins

Demande d'Alexis du 8 décembre 2026, avec les dessins de Lilou (faits avec Gemini, PNG détourés). Ils sont arrivés en images jointes, sans les deux archives annoncées ; les noms de fichiers étaient ceux qu'attend le code.

Les tenues sont maintenant : **naturel, astronaute, requin, dino, sorcier et roi.** La sirène est abandonnée.

- **Nouvelle marche du naturel, en 3 images.** `naturel-4t1` (pattes écartées), `-4t2` (patte avant levée) et `-4t3` (patte arrière levée), même cadre de 300 × 201 px. Elles remplacent les 4 anciennes, où les images 1 et 3 étaient presque identiques : il avait l'air de patiner. `naturel-4t4.png` est supprimée.
  - **Ordre joué : 4t3 → 4t2 → 4t1.** Mesure des pattes au sol : dans l'ordre 4t1 → 4t2 → 4t3, les pattes posées avancent de 15 à 32 px par image dans le cadre, et le chat a l'air de glisser en arrière. Dans l'ordre inverse, la patte arrière visible reste au même endroit du sol : 74, 58 puis 42 px dans le cadre, soit 16 px de recul par image, compensés par l'avance du chat. Pour revenir à l'ordre 1-2-3, une ligne : `T3 = ['4t1', '4t2', '4t3']` dans `page/index.html`.
  - **Rythme** : 160 ms par image, soit un cycle de 480 ms (`ms: 480`). **Vitesse** : 16 px du dessin par image, soit `v: 100` px du dessin par seconde (87 avant). **Corps** : les dessins gardent le dos à la même hauteur ; le code le monte de 2 px sur 4t3, de 1 px sur 4t2 (`bob: [2, 1, 0]`).
  - **Image fixe** : `naturel-marche.png` est remplacée par une copie de `naturel-4t1.png`. L'ancienne (faite avec ChatGPT) était environ 15 % plus petite, et la tête sautait au passage. `BOUCHE.naturel` est remesurée sur la nouvelle image : `[283, 82]` (5 px derrière le bout du nez, 14 px plus bas, comme avant). Le jouet tombe bien dans la gueule (vérifié sur captures).
- **Nouvelle tenue : le roi** (`roi`). Couronne dorée, cape rouge bordée de fourrure blanche, à la même échelle que le naturel.
  - Dessins : `roi-assis`, `roi-pain`, `roi-dort`, `roi-marche` (identique à `roi-4t1`), `roi-4t1` à `4t3` (cadre de 300 × 202 px).
  - Marche : la même que le naturel (même ordre, `ms: 480`, `v: 100`, même `bob`). `BOUCHE.roi` : `[282, 81]`.
  - Yeux : aucune variante n'était fournie. `clignement.py` et `surpris.py` les ont fabriquées, comme pour les autres costumes, puis relues : `roi-assis-mi`, `-ferme`, `-surpris`, `roi-pain-mi`, `-ferme`. Il cligne donc des yeux comme les autres. Sur `roi-pain`, `yeux.py` prenait la pierre rouge de la couronne pour un œil : les deux yeux y sont donnés à la main (`MAIN` dans `yeux.py`).
  - Album : le sticker **« Ramsès roi »** (identifiant `tenue-roi`, rare), comme les autres tenues. L'identifiant `roi` était déjà pris par l'ultra-rare de Noël : il s'appelle maintenant **« Ramsès roi d'or »** et montre le vrai dessin du roi, passé à l'or (avant : le naturel avec une couronne dessinée par-dessus).
- **Trois tenues retirées : grenouille, fantôme et ourson** (Lilou ne les aime pas).
  - Retirées de `NOMS`, `CYCLE`, `BOUCHE`, de la garde-robe et de l'album (« Ramsès grenouille », « Ramsès fantôme », « Ramsès ourson »). Leurs 39 images sont supprimées de `page/img/`.
  - Si l'une d'elles était la tenue enregistrée, il revient au naturel.
  - Un sticker déjà gagné pour l'une d'elles reste dans le stockage local, mais il ne s'affiche plus et ne compte plus : les compteurs et « album complet » ne parcourent que la liste des stickers existants.
- **Réponses d'Alexis aux questions de la 1.8** : la lettre devient « Lilou, l'empalée », et les trois lettres privées passent aussi dans la page en ligne. Les phrases marquées `prive: 1` (le cadeau de Noël, le virement, Pornic, la Harley, l'étagère) restent hors ligne.
- **Les scripts d'images** suivent : `yeux.py`, `clignement.py` et `surpris.py` connaissent les 6 tenues ; `clignement.py` et `surpris.py` acceptent une liste de tenues (`python3 images/clignement.py roi`). `images/pattes/` est désormais une archive : toutes les tenues ont leur marche dessinée, et `exporter_marches.py` ne réécrit pas une marche dessinée (il la reconnaît à son cadre, ou à l'absence de `4t4`).

## Nouveautés de la version 1.8 : « Ramsès, le chat de bureau »

Cahier des charges d'Alexis du 7 décembre 2026 (« Prompt à envoyer à une IA »). La 1.8 l'intègre à l'application existante, sans la refaire, et garde les règles déjà posées : chat muet, textes rares, aucune pose fabriquée, que des prénoms.

### Installer en 5 étapes (Windows)

1. Télécharger `Installer Chat de bureau.exe`.
2. Double-cliquer. Si Windows affiche « Windows a protégé votre ordinateur » : « Informations complémentaires », puis « Exécuter quand même » (le fichier n'est pas signé).
3. Suivre l'installeur : pas de droits administrateur, cocher « Lancer au démarrage » si on veut.
4. Ramsès arrive dans le coin droit de l'écran, au-dessus de la barre des tâches. Les clics passent au travers, sauf sur lui.
5. Clic droit sur lui, ou sur son icône près de l'horloge : réglages, poisson doré, petites phrases, « Mes phrases », Quitter.

### Pour qui

Nouveau réglage, dans « Ses petites phrases » : « L'application est pour Lilou » (par défaut) ou « pour Alexis ». Pour Lilou : les lettres d'Alexis et les phrases qui lui parlent. Pour Alexis : pas de lettres (ce sont les siennes), l'album s'appelle « Les stickers pour Lilou », et le bouton d'image devient « Envoyer à Lilou ». En mode Lilou, aucune phrase ne dévoile son cadeau de Noël.

### Les petites phrases

- **Bonjour, bon appétit, bonne nuit** : une fois par jour chacun, le matin (6 h – 11 h), à midi (12 h – 14 h) et le soir (21 h – minuit). Il vous fait coucou, avec une bulle. Le 25 décembre, le 1er janvier et le 14 février, la phrase du jour passe d'abord.
- **Une surprise sur deux** : le créneau des lettres (environ toutes les demi-heures) donne, à tour de rôle, une lettre d'Alexis ou une petite phrase. Réglage « Rares » (une sur deux, par défaut), « Très rares » (une sur trois) ou « Jamais ». Jamais deux fois la même avant d'avoir fait le tour.
- **Neuf thèmes**, chacun avec sa case à cocher : bonjour, bon appétit, bonne nuit ; stickers, livres et sorties ; jeux de société ; mangas ; bourse (que des blagues) ; sport ; petits riens du quotidien ; vacances et famille ; Noël (en décembre). Au total, 97 phrases.
- **Humour bienveillant uniquement.** Aucune moquerie, aucun jugement. La bourse n'apparaît qu'en clins d'œil (« Ramsès ne donne aucun conseil financier. Que des câlins. »), jamais en conseil.

### Les scènes clins d'œil

Toutes ont un bouton « Essayer » dans le tableau des réactions. Les objets sont en pixel art ; le chat garde les dessins de Lilou.

- **Le poisson doré**, son trésor (il vaut +5, comme dans Flappy Ramsès). Il saute hors de la barre des tâches, comme d'une rivière, trois fois. Touchez-le pendant un saut : « +5 », des paillettes dorées, et Ramsès le mange. Sinon, Ramsès se tapit et bondit dessus : attrapé (et il se lèche les babines) ou « Plouf ».
- **La partie de poisson doré** (clic droit, « Jouer au poisson doré (30 s) ») : 30 secondes, 5 points par poisson touché ; Ramsès bondit aussi, de temps en temps. Le record est gardé.
- **Le dé** (thème jeux) : un dé tombe ; il le pousse d'un coup de patte, deux fois au plus. Sur un six, il est très fier.
- **La pile de mangas** (thème mangas) : il saute dessus, s'y endort, puis redescend d'un bond.
- **Le mini-haltère** (thème sport) : trois essais pour le soulever, il renonce et fait la sieste à côté.
- **La fusée** (thème bourse) : elle décolle de la barre des tâches en traçant une courbe qui monte, toujours de gauche à droite. Il la suit des yeux, puis fait la sieste : stratégie long terme.

Couper un thème coupe aussi sa scène.

### Amitié et humeurs

- **La jauge d'amitié** monte avec les caresses (+2), les câlins accordés (+3), les jeux (+2), le cache-cache trouvé (+2), le cœur du triple-clic (+2), une lettre lue, un paquet ouvert ou un bisou de chat (+1), et chaque clic (+0,2). Six niveaux : Nouveaux amis, Copains (25), Amis (75), Meilleurs amis (200), Inséparables (500), Pour la vie (1 000). Elle s'affiche dans « Son rythme ».
- **Son humeur** change toutes les heures environ : joueuse (le matin surtout), câline, fatiguée (la nuit et après le déjeuner) *(2.2 : plus d'humeur « affamée », ni de gamelle.)* Elle double les chances des scènes qui vont avec. L'humeur s'affiche dans « Son rythme » et dans l'infobulle de l'icône.

### Décembre

- **Le calendrier de l'Avent** : 24 stickers numérotés (« Le premier flocon », « Le bonnet rouge », « Le chocolat au caramel »… « Le réveillon »), une nouvelle planche de l'album. Du 1er au 24, le paquet du jour contient le sticker du jour ; un jour manqué arrive dans un prochain paquet, deux au plus par paquet. Ils ne comptent pas pour l'album complet.
- **Ramsès roi**, en or, avec sa couronne : ultra-rare dans les paquets et les trouvailles (moins d'une chance sur 200 par sticker tiré), et à coup sûr le 25 décembre. Paillettes dorées quand il se colle.
- **Un petit sapin et sa guirlande** clignotante s'installent près de son coin, sur la barre des tâches, tout le mois (thème « Noël »). Ils ne prennent pas les clics.
- **Le compte à rebours** : « Noël dans 18 jours » dans l'infobulle de l'icône, dans l'album et dans deux phrases.
- Comme avant : la neige et le paquet de fête du 24 au 26 décembre.

### Succès, paillettes et image

- **Nouveaux paliers** : « Premier sticker », « Ramsès a dormi 8 heures » (ses siestes, cumulées), « Copains », « Meilleurs amis » et « Inséparables » (la jauge d'amitié). « 100 caresses » existait déjà. Nouvel exploit : « Chasseur de poisson doré » (cinq poissons touchés), et quatre clins d'œil : « Le six », « Le meilleur marque-page », « Jour de repos », « Vers la Lune ».
- **Paillettes** : chaque nouveau sticker qui se colle sur l'écran jaillit avec des paillettes (dorées pour Ramsès roi). Le cœur du triple-clic finit en pluie de cœurs.
- **Enregistrer l'image** : sous chaque sticker obtenu de l'album, un bouton enregistre une image PNG du sticker, avec son contour blanc, ses accessoires et son reflet (`ramses-<id>.png`). Pour Alexis, le bouton s'appelle « Envoyer à Lilou ». Dans la page en ligne, une fenêtre demande d'abord de confirmer l'enregistrement du fichier ; dans l'appli Windows, l'image va directement dans Images › Ramsès, et ce dossier s'ouvre.

### Les clins d'œil, par catégorie

| Catégorie | Phrases | Exemples |
|---|---|---|
| Bonjour, bon appétit, bonne nuit | 18 | « Bonjour ! Café d'abord, le reste après. » ; « Bonne nuit. Ramsès garde le bureau. » |
| Stickers, livres et sorties | 21 | stickers holographiques, romances, Amélie Nothomb, Fourth Wing, expos, ventes aux enchères, fleurs, chocolat au caramel, premier appartement |
| Jeux de société | 7 | Micro Macro, Kronologic, Sherlock Holmes, Guilty, Board Game Arena, le quatrième joueur |
| Mangas | 11 | One Piece, Kingdom, Kagurabachi, Vinland Saga, Berserk, Dorohedoro, ORV, Solo Max-Level Newbie |
| Bourse (que des blagues) | 9 | « Ramsès a calculé son PEG à la main : Plaid, Envie, Gamelle. » ; il ne vend jamais ses gagnants |
| Sport | 7 | la salle, 10 000 pas, le toproll, le jour de repos |
| Petits riens du quotidien | 11 | RER A, café concentré, kéfir, chocolat à 70 %, Deliveroo |
| Vacances et famille | 5 | un coquillage ; Pornic et la plage des Sablons, la Harley, « Sous les toits de Paris » (phrases privées) |
| Noël | 8 | compte à rebours, marché de Noël (pas celui des Tuileries), le bonnet, le papier cadeau |

S'y ajoutent les scènes (poisson doré, dé, mangas, haltère, fusée), les stickers de l'Avent et les exploits.

### Ajouter un clin d'œil en 2 minutes

- **Dans l'application Windows** : icône près de l'horloge, « Mes phrases (fichier à modifier) ». Le fichier `phrases.json` s'ouvre dans le Bloc-notes. Ajouter une ligne dans `phrases`, sur le modèle de `exemple` :
  ```json
  { "theme": "jeux", "texte": "Une partie de Kronologic ce soir ? Ramsès garde les cartes.", "pour": "lilou" }
  ```
  Thèmes : `matin`, `midi`, `soir`, `lilou`, `jeux`, `mangas`, `bourse`, `sport`, `quotidien`, `vacances`, `noel`. `pour` est facultatif (`lilou` ou `alexis`). `{prenom}` est remplacé par le prénom de la personne. Enregistrer, puis relancer l'application (icône, Quitter, puis la rouvrir). Le fichier reste sur le PC, à côté des réglages.
- **Dans le code** (pour tout le monde) : une ligne dans le tableau `PHRASES` de `page/index.html` :
  ```js
  { c: 'jeux', t: 'Une partie de Kronologic ce soir ? Ramsès garde les cartes.' },
  ```
  Options : `pour: 'lilou'` ou `'alexis'` ; `m: [12]` (mois) ; `d: [1, 24]` (jours du mois) ; `h: [18, 21]` (heures) ; `j: 'weekend'` ; `mo: 'matin'` (bonjour, bon appétit, bonne nuit) ; `prive: 1` (retirée de la page publique). Puis `cd windows && npm run construire`.

### Vie privée et page publique

Que des prénoms (Alexis, Lilou, Ramsès). Ni adresse, ni téléphone, ni montant, ni mot de passe, nulle part. La page publique (l'artifact) est publiée sans les phrases marquées `prive: 1` ; l'application Windows les garde. Depuis la 1.9, à la demande d'Alexis, les trois lettres privées (« Lilou, l'empalée », « Alexis, l'empaleur », « Connasse, connasse, connasse ») sont aussi dans la page publique.

### Ce qui n'est pas dans la 1.8, et pourquoi

- **Miaous et ronrons sonores, volume, bouton muet** : le chat reste muet, comme demandé le 6 décembre. De vrais enregistrements de Ramsès pourraient s'ajouter, avec un bouton muet.
- **Dormir sur les fenêtres** : il dort sur la barre des tâches. Se poser sur la fenêtre active demande de lire la position des fenêtres de Windows ; c'est une piste pour plus tard.
- **Le bonnet rouge sur le chat vivant** : il faudrait le caler sur chaque pose. Il est sur les stickers de l'Avent.
- **Mac** : l'application est pour Windows.
- **Bonus possibles** : le bonnet sur le chat vivant, une scène de plage (Pornic), la Harley qui passe, l'étagère de livres, la sieste sur la fenêtre active, les sons si de vrais enregistrements arrivent, une version Mac.

## Nouveautés de la version 1.7 : un chat plus calme, des exploits et les lettres d'Alexis

Demandes d'Alexis du 7 décembre 2026. Seul le chat au naturel change ; les costumes restent comme en 1.6.

- **Un chat plus calme.** Nouveau réglage « Son rythme », dans la page de réglages :
  - **Calme** (par défaut) : une scène (jouet, papillon, cache-cache, carton…) toutes les 4 à 9 minutes. Entre deux, il reste assis, fait le pain, fait sa toilette ou dort, trois fois plus longtemps qu'avant ; ses siestes durent huit fois plus. Deux fois sur trois, il reste sur place au lieu de se promener. Il réagit toujours aux clics et aux caresses, mais attend plus longtemps avant de rechasser ou de suivre le pointeur ;
  - **Joueur** : une scène toutes les 1 à 4 minutes ;
  - **Infatigable** : le rythme de la 1.6, sans pause.
- **Quatre nouvelles scènes** (bouton « Essayer » dans le tableau des réactions) :
  - **il réclame de l'attention**, seulement si la souris a bougé dans les 20 dernières secondes : il vient vers vous, « Mrrp ? », coucou, il se roule sur le dos. Une caresse ou un clic, et c'est un câlin ; sinon, il boude ;
  - **sa gamelle est vide**, même condition : il la fixe, vous regarde, « Miaou ! ». Touchez la gamelle pour la remplir : il mange, ronronne et fait sa toilette *(retirée en 2.2)* ;
  - **votre stylo rouge** traîne près de lui : il le regarde, vous regarde… et le pousse dans le vide, d'un coup de patte ;
  - **la sieste au soleil** : un rayon se pose sur le bureau ; il va s'y coucher de tout son long, se retourne sur le dos, puis s'étire quand le soleil tourne.
- **Porté par la peau du cou.** Soulevé au naturel, il ne garde plus sa pose : il fait des yeux ronds (le dessin `naturel-assis-surpris` de Lilou), pend un peu et se balance. Tenu plus de 2 secondes sans bouger, il prend l'air blasé (`naturel-assis-mi`, « … ») ; secoué, il refait des yeux ronds. Lâché, il tombe pattes écartées comme avant. Un dessin dédié, `naturel-porte.png`, le remplacera dès qu'il sera déposé dans `page/img/` (voir « Les dessins de Lilou »).
- **38 exploits** : des stickers gagnés en faisant des choses avec lui, dans une nouvelle planche de l'album, « Les exploits ». Chaque carte dit comment le gagner ; une fois gagné : « Obtenu le 7 décembre, en le laissant faire une longue sieste sans le réveiller. » Le sticker jaillit de lui, se colle sur l'écran, et le bandeau le dit aussi. Les stickers des paquets disent de même « Obtenu le …, dans le paquet du jour » ou « dans une trouvaille ». Les boutons « Essayer » ne rapportent aucun exploit.
  - sommeil et réveil : le laisser dormir 1 min 30 au moins ; le réveiller trois fois le même jour ;
  - attention : l'ignorer quand il réclame ; le caresser ou cliquer à ce moment-là ; cinq caresses en deux minutes ; dix clics en une minute ;
  - scènes : remplir sa gamelle *(retirée en 2.2)* ; le stylo rouge ; la sieste au soleil jusqu'au bout ; le papillon ; les cinq minutes de folie ; un éternuement ; le point rouge (3 fois) ; ses quatre jouets (boulette, plume, souris verte et rose) ; le regarder fixer le vide ; l'oiseau (2 fois) ; la souris qui le fait fuir ; cache-cache ;
  - corps : dix bâillements ; cinq pétrissages ; un étirement en croissant ;
  - pointeur : se faire attraper 5 fois ; lui échapper 5 fois ;
  - portage : le porter tout en haut ; le glisser 10 fois ; changer son coin d'écran ;
  - calendrier : après minuit ; avant 7 h ; une heure un dimanche ; sept jours de suite ; revenir après deux jours sans lui ;
  - et les anciens secrets : le cœur du triple-clic, le bisou de chat, l'artiste (un bouton « Voir » des dessins à l'essai), Noël, le Nouvel An, la Saint-Valentin, l'album complet. Les secrets ne montrent qu'un indice avant d'être trouvés.
- **Les stickers** sont les dessins de Lilou, avec des accessoires en pixel art posés par-dessus (lune, « z », soleil, gamelle, cœurs, couronne, pointeur, dragon, chapeau…). Ces accessoires sont des grilles de lettres (`PIXELS` dans `index.html`), une lettre par pixel. Aucune pose du chat n'est fabriquée. Un sticker dessiné à part (par exemple par Lilou, avec ChatGPT, à partir des poses des stickers d'une autre conversation) remplace l'assemblage : déposer `img/sticker-<id>.png` et ajouter l'id dans `DESSINS_STK`.
- **Des clins d'œil pour Lilou** (Skull Panda, Amélie Nothomb, la romance, Fourth Wing), de temps en temps :
  - nouveaux stickers des paquets : « Lecture du soir » (un livre de romance), « Boîte mystère » (Ramsès dans son carton, façon boîte surprise à collectionner), « Ramsès Nothomb » (chapeau noir et flûte de champagne) ;
  - stickers renommés : « Hygiène de l'assassin » (la toilette), « Stupeur et tremblements » (caché devant la souris), « Métaphysique des tubes » (il fixe le vide), « Cavalier de dragon » (porté tout en haut, avec un dragon) ;
  - des lettres (ci-dessous). Aucun personnage ni visuel de ces œuvres n'est reproduit.
- **Les textes.** Supprimés : les textes de mes stickers, les « lettres » de nuit, de fête et de palier, le coffre à secrets et ses deux stickers (« LILOU ▲ +∞ % », « La pelote »). Restent le cœur du triple-clic, les bulles du chat et les phrases d'Alexis.
- **Les lettres d'Alexis** arrivent environ toutes les demi-heures (25 à 35 minutes, la première 20 à 30 minutes après le lancement), toujours seulement si la souris a bougé dans la minute. Elles tournent dans l'ordre de `MOTS` : les cinq phrases d'Alexis (« Tu es la meilleure Lilou », « Tes élèves ne te méritent pas », « Lilou, l'empalée », « Alexis, l'empaleur », « Connasse, connasse, connasse »), « Je t'aime. », « Envoie-moi une photo de ton sourire. », des mots doux et des clins d'œil (« Si j'étais un dragon, je te choisirais. Sans hésiter. », « Stupeur et tremblements : moi, quand tu souris. », « Basgiath, c'est rien à côté d'un conseil de classe. »…). Toutes sont signées « Alexis ♥ ». Pour en ajouter ou en retirer : le tableau `MOTS`, dans `page/index.html`.

## Nouveautés de la version 1.6 : les lots 6 et 7 de Lilou

Sept nouveaux dessins de Lilou, déposés tels quels dans `page/img/`.

- **Il attaque** (`naturel-attaque`) : devant l'oiseau, avant de bondir sur ses souris en jouet et quand il chasse le pointeur.
- **Il bondit** (`naturel-bond`) : sur ses souris, sur le pointeur, dans le carton et pour en sortir.
- **Il bâille** (`naturel-baille`, gardé tel quel) : en piquant du nez, au réveil, après l'étirement, et de temps en temps. Nouvelle ligne « Essayer » dans le tableau des réactions.
- **Il pétrit** (`naturel-petrit-1` et `-2`, en alternance toutes les 300 ms) : avant de s'endormir, une fois sur deux sous les caresses, et parfois juste comme ça.
- **L'étirement en croissant** (`naturel-etire-croissant`) : 1 étirement sur 4. Les 3 autres gardent l'étirement d'avant.
- **Sur le dos, plus fin** (`naturel-ventre`) : il remplace l'ancien dessin, gardé à côté sous le nom `naturel-ventre-ancien.png`.

**Les dessins à l'essai.** Lilou hésite pour le croissant, le pétrissage et le ventre. Une section « Les dessins à l'essai » des réglages, juste avant l'album, permet de trancher sans toucher au code :

| Dessin | Réglage | Par défaut | Désactivé |
|---|---|---|---|
| Croissant | Case « Activé » | 1 étirement sur 4 | Toujours l'ancien étirement |
| Pétrissage | Case « Activé » | Activé | Il ne pétrit plus : il s'endort directement |
| Sur le dos | « Nouveau, plus fin » ou « Ancien » | Nouveau | L'ancien dessin, partout (sticker de l'album compris) |

Chaque choix s'applique tout de suite et reste enregistré sur l'ordinateur (`R.croissant`, `R.petrir`, `R.ventreFin`). Le bouton « Voir » joue la scène dans l'aperçu, même si le dessin est désactivé. La part du croissant se règle avec `CROISSANT = .25` dans `page/index.html`.

Pour revenir en arrière pour de bon dans le code :
- le croissant ou le pétrissage : décocher la case suffit ; on peut aussi retirer le fichier de `page/img/`, la scène est alors sautée ;
- le ventre : remettre `naturel-ventre-ancien.png` à la place de `naturel-ventre.png` (ou reprendre l'ancien fichier dans l'historique git).

**Pas encore reçus** (annoncés, mais absents de l'archive des lots 6 et 7) : le lot 4, la peur de la souris (`naturel-peur`, `naturel-course-1` et `-2`, `naturel-cache-peur`), et le lot 5, les yeux redessinés (`naturel-assis-mi`, `-ferme`, `-surpris`, `naturel-pain-mi`, `-ferme`). Le code les attend : il suffira de les déposer dans `page/img/`. Ceux du lot 5 écraseront les versions générées. Le regard mi-clos d'`assis` sert déjà à la bouderie.

**Tests.** La chasse au pointeur réessaie si le chat dort ou est occupé : avec le pétrissage et le bâillement, il a plus souvent quelque chose à faire au moment du test.

## Nouveautés de la version 1.5 : des stickers à l'usage

Plus Lilou passe de temps avec Ramsès, plus elle gagne de stickers.

- **Ramsès compte le temps passé ensemble.** Une minute compte si la souris a bougé dans la minute (et, en mode fenêtre, si la page est visible). Il compte aussi les jours où elle était là, les caresses, les paquets ouverts et les lettres lues. Le tout est gardé dans `R.stats`, sur cet ordinateur.
- **Les trouvailles.** Toutes les 30 minutes passées avec lui, 4 fois par jour au plus, il trouve un sticker. Soit il était assis dessus : il lève la patte et le sticker s'envole. Soit il s'ébroue et le sticker sort de sa fourrure. Le sticker se colle sur l'écran puis rejoint l'album. L'album affiche le temps restant avant la prochaine trouvaille.
- **Les paliers**, 13 stickers à part dans l'album :
  - 3 jours, 1 semaine, 1 mois et 100 jours avec lui ;
  - 1, 10 et 50 heures ;
  - 10, 100 et 500 caresses ;
  - 5 et 20 lettres lues ;
  - 7 paquets ouverts.

  Les paliers non atteints montrent leur texte en gris, avec une jauge (« 37 sur 100 caresses »). Une fois atteint, le sticker jaillit de Ramsès et se colle sur l'écran. Les paliers d'un mois et de cent jours apportent aussi une lettre spéciale. Les plus longs sont brillants. Les paliers ne comptent pas pour « Album complet ».
- **Réglages**, en haut du bloc « Au fil du temps passé avec lui » de `page/index.html` :
  - `TROUVAILLE_MIN = 30` : minutes entre deux trouvailles ;
  - `TROUVAILLE_MAX = 4` : trouvailles par jour au plus ;
  - les paliers sont dans `STK`, avec `pal: [compteur, seuil]`.
- **« Remettre l'album à zéro »** efface aussi les compteurs et les paliers.
- **Correction** : un sticker large, avec sa pastille « nouveau » et sa rotation, pouvait dépasser de la bande du bureau. Chaque sticker est maintenant mesuré et gardé dans la scène.

## Nouveautés de la version 1.4 : pour Lilou

Des surprises pour Lilou, de la part d'Alexis. Le chat reste muet : seuls le bandeau, la lettre et l'album portent du texte.

- **Le paquet du jour.** Une fois par jour (après 6 h), un paquet rose à pois tombe près de lui, avec l'étiquette « Pour Lilou ». Il s'étonne, s'approche, renifle, donne un coup de patte. Le nœud et le couvercle s'envolent et il sursaute. Puis 3 à 5 stickers s'envolent un à un et se collent sur l'écran ; il les suit des yeux. Le premier paquet contient toujours « Alexis ♥ Lilou ». Au final, il saute dans le carton vide, avec les dessins du carton de Lilou. Un clic décolle un sticker ; sinon, il se décolle seul après une minute environ.
- **L'album de Lilou**, dans la page de réglages (clic droit → « L'album de stickers de Lilou » en mode bureau) :
  - 40 stickers : les dessins de Lilou (Ramsès, ses poses, ses six costumes, ses jouets, l'oiseau, la souris) et des stickers texte (« Gros patapouf », « Mrrp ? », « LILOU ▲ +∞ % »…) ;
  - trois raretés : commun, rare et brillant (reflet holographique) ;
  - les cases vides montrent la silhouette ; un compteur ×2, ×3 donne les doublons ; une pastille marque les nouveaux.
- **Dix stickers secrets** :
  - le cœur du triple-clic ;
  - le bisou de chat ;
  - le chat trouvé à cache-cache ;
  - trois questions du **coffre à secrets**, sous l'album (qui a dessiné Ramsès, le jouet qu'il ne touche jamais, contre qui il râle) ;
  - Noël (24 au 26 décembre), le Nouvel An (1er janvier) et la Saint-Valentin (14 février), dans le paquet du jour ;
  - « Album complet », quand tout le reste est trouvé, suivi d'une lettre spéciale.
- **Les lettres d'Alexis.** De temps en temps (au moins 50 min d'écart, 2 h en moyenne, et seulement si la souris a bougé dans la minute), il part et revient avec une enveloppe dans la gueule. Il la pose et attend. Un clic ouvre la lettre ; un autre la referme. Lettres de fête les jours de fête ; un mot du soir la nuit.
- **Les jours de fête** : neige du 24 au 26 décembre, et quatre cœurs à chaque clic le 14 février.
- **Pour modifier les textes**, dans `page/index.html` :
  - `MOTS` : les lettres, dans l'ordre (elles tournent ensuite en boucle) ;
  - (`MOTS_NUIT`, `MOTS_FETE` et `COFFRE` : supprimés en 1.7) ;
  - `DATES_PERSO` : vos dates à vous (anniversaire, rencontre), par exemple `{ jour: '06-21', mot: 'Joyeux anniversaire, mon cœur.' }`. Ce jour-là, la première lettre arrive au bout de 2 minutes ;
  - `STK` : les stickers. Le prénom d'Alexis est la valeur par défaut de `R.prenom`, en haut du script.
- **« Remettre l'album à zéro »**, sous l'album : à utiliser après vos essais, avant d'offrir l'application.
- **Corrections** :
  - la ligne « Clic » du tableau des réactions parlait encore d'un miaulement « qui s'entend » ; supprimé en 1.2.1, le texte est corrigé ;
  - la scène ne peut plus défiler (`overflow: clip`) : un clic sur un objet au ras du bas la décalait de 26 px et faisait apparaître le texte de l'image de cache-cache.

## Nouveautés de la version 1.3

Tout passe par les yeux et le corps, toujours sans aucun son, et avec les dessins déjà là. Chaque scène s'essaie depuis la page de réglages (bouton « Essayer »).

- **Avec le pointeur :**
  - **bisou de chat** : pointeur immobile près de lui (2,5 à 12 s) pendant qu'il est assis ou en pain ; il vous regarde et cligne lentement des yeux. Une fois toutes les 45 s au plus ;
  - **deux coups de patte** : pointeur qui passe devant son nez pendant qu'il est assis ; yeux écarquillés, arrière-train qui frétille, puis deux coups de patte ;
  - **chasse** : pointeur qui frétille au ras de la barre des tâches (trois allers-retours en 1,5 s) ; il se tapit et bondit. « Attrapé ! » si le pointeur est encore là, sinon il fait comme si de rien n'était ;
  - **il boude** : parfois quand un clic le réveille, ou quand on le lâche de haut. Regard noir, « … », dos tourné (au naturel), soupir, puis pardon d'un clignement lent.
- **De temps en temps :**
  - **il pique du nez** : paupières qui tombent, tête qui s'affaisse, réveils en sursaut, puis sommeil ;
  - **il fixe quelque chose** que vous ne voyez pas : yeux écarquillés, sans cligner, la tête d'un côté puis de l'autre, il tremble, détale, dérape et prend l'air de rien ;
  - **les cinq minutes de folie** : il traverse l'écran à toute allure, saute par-dessus rien, freine en dérapant ;
  - **il éternue** : « Tchi ! », parfois deux fois, puis il secoue la tête ;
  - **le point rouge** : il le guette, bondit deux fois, le rate, le cherche, regarde sous ses pattes ;
  - **le papillon** (au naturel) : il le suit de la tête, tente un coup de patte, saute, le rate ;
  - **il se tortille** sur le dos (au naturel) et réclame des caresses.
- **Nouveau mouvement** : le dérapage (freinage des quatre pattes après une course), dans la liste des mouvements.
- **La nuit**, il pique deux fois plus souvent du nez et fait moitié moins de folies.
- **Dessins attendus** (code prêt, ancienne image tant qu'ils manquent) : `naturel-baille.png` (il bâille en piquant du nez, au réveil et après l'étirement) et `naturel-petrit-1.png` / `naturel-petrit-2.png` (il pétrit avant de s'endormir et une fois sur deux sous les caresses). Voir le tableau plus bas.

## Nouveautés de la version 1.2

- **Le chat ne parle plus.** Ses bulles ne contiennent que des bruits de chat : « Miaou ! », « Mrrp ? », « Prrr… », « Mrrrr… », « ! », « ? ». Les textes de la page de réglages restent en phrases.
- **Aucun son** (1.2.1). Le chat est muet : ni miaou, ni bruit d'oiseau ou de souris. Ses bruits de chat s'écrivent seulement dans les bulles ; le reste passe par les yeux et le corps. Le miaou de la 1.2.0, les sons de la 1.1 et la case « Sons » du menu sont supprimés. Ne pas en remettre sans demande.
- **Devant l'oiseau**, il claque des mâchoires : « kr-kr-kr » dans une bulle, au lieu de « ek-ek-ek ».
- **Ses vrais jouets remplacent la pelote**, que Ramsès ne touche jamais (au naturel, de temps en temps, ou par le menu « Jouer avec… ») :
  - la **boulette de papier** : il la pousse à coups de patte ; elle roule et rebondit sur le bord de l'écran ;
  - **ses deux souris**, la verte en feutre et la rose en tricot à queue de plumes : il en guette une en position d'attaque (l'arrière-train qui frétille), bondit dessus, puis la promène dans sa gueule ;
  - la **longue plume bleu foncé** : couché sur le dos, il la tape quand elle descend au-dessus de lui, puis l'attrape.
- **Rappel de pause** : il rapporte une de ses souris, la verte une fois, la rose la fois suivante (réglage `jouet` du stockage local).
- **Dessins de Lilou** (reçus le 7 décembre 2026, détourés sur fond transparent) :
  - la marche en 4 temps dessinée à la main pour le naturel, l'astronaute, le dino et le sorcier. Elle remplace la marche fabriquée à partir d'un seul dessin, qui donnait des pattes coupées. Le grenouille, le fantôme et l'ourson gardent la leur jusqu'à leurs dessins ; le requin garde sa planche. *En 1.9 : le naturel passe à 3 images, et ces trois tenues sont retirées* ;
  - `naturel-dort-rond` : roulé en boule, une patte sur les yeux. C'est sa pose de sommeil au naturel, à la place de `boule` ;
  - les 4 jouets ;
  - le carton en 4 images complètes, où le chat et le carton sont dessinés ensemble : vide, saut, oreilles, tête. Elles remplacent les deux calques et le chat superposé.
- **Dessins attendus.** Le code est prêt ; tant qu'un fichier manque, l'ancienne image sert (voir « Les dessins de Lilou » plus bas).
- **Corrigé** : petits défauts sous le ventre dans la marche fabriquée (grenouille, fantôme, ourson).

## Nouveautés de la version 1.1

- **Marche en 4 temps pour toutes les tenues**, comme la planche du requin : pattes écartées, rassemblées, écartées dans l'autre sens, rassemblées. Le corps monte un peu quand les pattes passent sous lui. Le requin garde ses 4 dessins ; les 7 autres tenues ont les leurs, tirés de leur dessin `marche`, où chaque jambe entière bouge. Cycle de 600 ms ; la vitesse est calculée pour que les pattes posées ne glissent pas (`images/pattes/marches.json`). Pour traverser l'écran (se changer, aller chercher son jouet), il presse le pas. La marche en 8 images, essayée avant, est gardée dans `images/pattes/vraie-marche-8/`.
- **Pelote de laine** (au naturel, de temps en temps). Elle roule vers lui ; trois coups de patte, puis il jongle avec, sur le dos. *Remplacée en 1.2 par ses vrais jouets.*
- **Carton** (au naturel, de temps en temps). Il tombe du ciel ; le chat saute dedans et ne laisse dépasser que les oreilles et les yeux. Il se fait tout petit si le pointeur approche, ronronne si on touche le carton, puis ressort d'un bond.
- **Visiteurs très rares** : au moins 40 minutes d'écart, 3 heures en moyenne, seulement quand il est tranquille.
  - Un oiseau se pose : le chat se tapit, lui lance un regard noir, claque des dents (« ek-ek-ek », « kr-kr-kr » depuis la 1.2) et râle quand il s'envole.
  - Une souris passe : il a très peur, se sauve, se cache en tremblant derrière la barre des tâches et ressort quand elle est partie.
- **Rappel de pause.** Après une heure d'activité continue, il part chercher son jouet (un poisson en peluche ; une de ses souris depuis la 1.2), le rapporte dans la gueule et le pose devant vous : « Stop ! Une pause ? » (« Miaou ! » depuis la 1.2). Un clic sur le jouet, et il joue avec vous. Le jouet disparaît seul au bout de 3 minutes. Désactivable dans le menu. Remplace l'ancien étirement.
- **Triple-clic au naturel** : il dessine un cœur rouge, case par case, et écrit le prénom dedans. Le prénom est le réglage `prenom` (stockage local `chat-bureau`) ; « Alexis » par défaut. Attention : ce prénom apparaît aussi dans la page publique.
- **Sons discrets**, synthétisés dans la page (aucun fichier son en 1.1) : claquement de dents et grognement du chat, pépiement de l'oiseau, couinement de la souris. Case « Sons » dans le menu. Supprimés en 1.2.1 : le chat est muet.
- **Corrigé** : un triple-clic changeait deux fois de tenue.

## Contenu

| Dossier | Contenu |
|---|---|
| `page/` | `index.html` (toute l'application : animations, réactions, menus) et `img/`, les 123 images (2.4). |
| `originaux/` | Vos dessins d'origine remplacés par une version générée (la marche du requin). |
| `planches/` | Les planches générées avec ChatGPT : la marche du requin en 4 temps (utilisée), la planche de poses du requin et les trois planches de poses du chat naturel (pas utilisées : chats trop petits, environ 130 px, et style un peu différent). |
| `images/` | Les scripts qui fabriquent les images intermédiaires à partir de vos dessins. |
| `windows/` | L'application Windows (Electron) et sa construction depuis Linux. |
| `tests/` | Les tests dans le navigateur et dans Electron. |
| `stickers-alexis/` | Réservé à Alexis : le mode d'emploi des stickers dessinés et ses planches (`planches/`). À ne pas montrer à Lilou. |
| `passation/` | Le dossier de passation : règles, architecture, carte du code (`carte_du_code.py` la régénère), images, tests et construction, état et suite, historique des demandes. |

## Les images

Chaque tenue a 4 dessins : `assis`, `marche`, `pain` et `dort`, plus sa marche dessinée (`4t1` à `4t4`, ou `4t1` à `4t3` pour le naturel et le roi ; la planche `marche` à `marche4` pour le requin). Le chat naturel a en plus ses poses de scène. Les scripts de `images/` en tirent les autres images (Python 3 et Pillow ; `numpy` pour les deux derniers) :

| Script | Produit |
|---|---|
| `yeux.py` | Repère les yeux par leur couleur bleue (utilisé par les deux suivants). Pour une image où il se trompe, les boîtes des yeux se donnent à la main dans `MAIN` (1.9 : `roi-pain`, à cause de la pierre de la couronne). |
| `clignement.py` | `-mi` et `-ferme` : yeux mi-clos et fermés, pour `assis`, `pain` et le `cache` du chat naturel. Sans argument, toutes les tenues ; sinon, celles qu'on nomme (`python3 images/clignement.py roi`). |
| `surpris.py` | `assis-surpris` : yeux écarquillés. Même choix de tenues que `clignement.py`. |
| `marche4.py` | Découpe une planche de 4 temps de marche, la met à l'échelle de votre dessin, aligne la tête et les pieds, et écrit `marche` à `marche4`. |
| `recolore.py` | Ramène le bleu d'un costume généré sur celui de vos dessins, sans toucher aux yeux. |
| `pattes/exporter_marches.py` | *Archive depuis la 1.9 : toutes les tenues ont leur marche dessinée.* La marche en 4 temps des 7 tenues hors requin (série 3, « Pas à pas, 4 dessins ») : écrit `<tenue>-4t1.png` à `4t4.png` dans `page/img/` et `pattes/marches.json` (durée du cycle, vitesse). Avec `--huit`, la marche en 8 images dans `pattes/vraie-marche-8/`. Voir `pattes/README.md`. |
| `arbre_apercu.py` | *2.2.* Relève l'aperçu de la scène de l'arbre (`planches/2026-12-09_apercu-arbre-complet.gif`) : cadre de l'arbre dans le GIF, image de l'arbre montrée à chaque instant, positions de Ramsès accroupi et pendant les deux sauts. Écrit les lignes que la page reprend (`SAUT_PLATEAU`, `SAUT_PANIER`). Environ 30 s : `python3 -I images/arbre_apercu.py images/planches/2026-12-09_apercu-arbre-complet.gif`. |
| `arbre_sticker.py` | *2.2.* L'image du sticker « Sieste perchée » : le panier du haut d'`arbre-dort` (lignes 0 à 215), recadré au plus près, sans retouche (`arbre-sticker.png`). |
| `sorcier.py` | *2.2.* Efface le trait brun de 2 px du sorcier assis (x = 75–76, y = 161–209) par le mélange des colonnes voisines. Relançable sans dommage. Ensuite : `clignement.py sorcier` et `surpris.py sorcier`. |
| `arbre.py` | *2.1, supprimé en 2.2.* L'arbre à chat à partir des cinq planches du 9 décembre (`planches/2026-12-09_arbre-*.jpg`) : arbre vide de chaque planche, calage sur la planche « descente », un calque de Ramsès par vignette (`arbre-<planche>-<n>.png`, 543 × 499 px, transparent autour de lui), l'arbre fixe (`arbre-souris`, `arbre-sans-oiseau`) et l'image du sticker (`arbre-dort`). Environ 65 s. Détails dans l'en-tête du script. |
| `carton.py` | *2.1.* Ramsès couché, tiré de la 4e vignette de la planche du carton (`planches/2026-12-09_carton.jpg`) sans le carton de la vignette : `carton-couche.png`. Écrit aussi `sortie/carton/couche.json` (échelle, milieu des yeux), dont la page reprend les valeurs (`CARTON_COUCHE`). |
| `accessoires/accessoires.py` | Dessine la pelote (plus utilisée depuis la 1.2), le carton en deux calques (le chat passe entre les deux ; secours si une image complète du carton manque), le jouet poisson (secours du rappel), l'oiseau et la souris, dans le style du chat (trait sombre, tracé 4× puis réduit). Écrit dans `page/img/`. |

`clignement.py` et `surpris.py` écrivent dans `images/sortie/`. On relit les images, puis on les copie dans `page/img/`.

### Les dessins de Lilou

On les dépose tels quels dans `page/img/`, détourés sur fond transparent, avec ces noms. Il n'y a rien d'autre à faire : la page les prend s'ils sont là et garde l'ancienne image sinon. Mêmes règles que pour les autres dessins : même chat, même style pixel art, même taille de tête que les autres poses.

| Fichier | Rôle | Sens | Reçu |
|---|---|---|---|
| `<tenue>-4t1.png` à `4t4.png` | Marche : pattes écartées, rassemblées, écartées dans l'autre sens, rassemblées. | Vers la droite | astronaute, dino, sorcier |
| `naturel-4t1.png` à `4t3.png`, `roi-4t1.png` à `4t3.png` | Marche en 3 images : pattes écartées, patte avant levée, patte arrière levée. Jouées 4t3 → 4t2 → 4t1 (voir la 1.9). `<tenue>-marche.png` en est une copie de `4t1`. | Vers la droite | oui (1.9) |
| `roi-assis.png`, `roi-pain.png`, `roi-dort.png`, `roi-marche.png` | Les poses du roi : couronne dorée, cape rouge bordée de fourrure blanche. | Comme les autres tenues | oui (1.9) |
| `naturel-dort-rond.png` | Sommeil : roulé en boule, une patte sur les yeux (remplace `boule`). | Tête à gauche | oui |
| `jouet-souris-verte.png`, `jouet-souris-rose.png`, `jouet-papier.png`, `jouet-plume.png` | Ses jouets (largeur à l'écran : `LARG` dans `index.html`). | Nez des souris à droite, plume à plat | oui |
| `carton-vide.png`, `carton-saut.png`, `carton-oreilles.png`, `carton-tete.png` | Le carton, chat et carton dessinés ensemble, tous les 4 sur le même cadre. Il faut les 4 ; sinon, l'ancienne version en calques. | Saut dessiné pour un chat qui arrive par la droite (retourné sinon) | oui |
| `naturel-etire-croissant.png` | Couché sur le côté, le corps courbé en C et vrillé : 1 étirement sur 4 (à l'essai, se désactive dans les réglages). | Tête à gauche | oui (1.6) |
| `naturel-attaque.png` | Accroupi, yeux grands ouverts : devant l'oiseau (à la place de `pain` aux yeux mi-clos) et avant de bondir sur une souris, et quand il chasse le pointeur. | Vers la droite | oui (1.6) |
| `naturel-bond.png` | Saut : sur une souris, dans le carton et pour en sortir (à la place de `marche`) ; en 2.2, pour redescendre de l'arbre à chat. | Vers la droite | oui (1.6) |
| `arbre-vide.png`, `arbre-griffe-1.png`, `arbre-griffe-2.png`, `arbre-plateau.png`, `arbre-jouet.png`, `arbre-regarde.png`, `arbre-toilette.png`, `arbre-dort.png` | L'arbre à chat (2.2), 353 × 700 px, même cadre ; le bas du cadre est le sol. Ramsès y est dessiné, sauf dans `arbre-vide`. | Ramsès arrive par la droite | oui (2.2) |
| `naturel-saut-prepare.png`, `naturel-saut-monte.png` | Il se ramasse en regardant en haut ; il bondit vers le haut (l'arbre à chat). | Vers la droite | oui (2.2) |
| `naturel-grimpe-1.png`, `naturel-grimpe-2.png` | Il grimpait le long du poteau de l'arbre, du plateau au panier (2.2.1). Plus utilisées depuis la 2.7.1 : il saute d'un étage à l'autre (`saut-monte`). | Vers la droite | oui (2.2.1), inutilisées |
| `naturel-porte.png` | Porté par la peau du cou : de face, les yeux ronds, les pattes qui pendent (à la place de `assis-surpris` quand on le soulève, 1.7). Le haut de l'image est la prise. | De face | non |
| `naturel-peur.png` | Sursaut devant la souris, poils hérissés. | Vers la droite | non |
| `naturel-course-1.png`, `naturel-course-2.png` | Fuite au galop, les deux images en alternance (il faut les deux). | Vers la droite | non |
| `naturel-cache-peur.png` | Caché derrière la barre des tâches, en tremblant (à la place de `naturel-cache`). Même cadrage que `naturel-cache.png`. | De face | non |
| `naturel-baille.png` | Assis, comme `assis`, les yeux fermés et la gueule grande ouverte : il bâille en piquant du nez, au réveil et après l'étirement (1.3). Sans lui, ces bâillements sont sautés. | De face | oui (1.6) |
| `naturel-petrit-1.png`, `naturel-petrit-2.png` | Il pétrit couché en pain, comme le vrai Ramsès : même cadre et même dessin que `naturel-pain.png` (221 × 161), les yeux mi-clos, seules les pattes avant changent (il faut les deux). Avant de s'endormir et sous les caresses (1.3). Sans eux, il ne pétrit pas. À l'essai : se désactive dans les réglages. | De face | oui (1.6), remplacés en 2.4 |
| `naturel-ventre.png` | Sur le dos, plus fin : il réclame des caresses, il attrape la plume. Remplace l'ancien, gardé sous le nom `naturel-ventre-ancien.png` (au choix dans les réglages). | Tête à gauche | oui (1.6) |
| `naturel-assis-mi.png`, `-ferme`, `-surpris`, `naturel-pain-mi.png`, `-ferme` | Les yeux redessinés à la main (lot 5) : mêmes cadres que `assis` (192 × 216) et `pain` (221 × 161). Ils écrasent les versions générées par `clignement.py` et `surpris.py`. | De face | non |

La marche dessinée à part a un cadre plus large que l'image `marche`. Au chargement, la page recale chaque image : le bout du nez, sans les moustaches, est aligné sur celui de `marche`, et la tête ne saute pas quand il se met à marcher. `images/pattes/exporter_marches.py` ne réécrit pas ces marches dessinées ; il les reconnaît à leur cadre (`--force` les écraserait). Les originaux reçus sont aussi dans l'historique git.

### Ajouter une marche en 4 temps pour une autre tenue

1. Dans ChatGPT, une conversation par tenue : joindre l'image `page/img/<tenue>-marche.png` et coller le prompt ci-dessous.
2. Enregistrer la planche dans `planches/<tenue>-marche-4-temps.png`, puis, depuis ce dossier :
   ```
   cp page/img/<tenue>-marche.png originaux/
   python3 images/marche4.py planches/<tenue>-marche-4-temps.png <tenue> page/img images/sortie
   python3 images/recolore.py page/img/<tenue>-assis.png,page/img/<tenue>-pain.png,page/img/<tenue>-dort.png,originaux/<tenue>-marche.png images/sortie/<tenue>-marche*.png
   ```
   `recolore.py` ne sert que si les couleurs du costume ont dérivé ; il ne traite que le bleu (requin). Pour une autre couleur, adapter la fonction `bleu()`.
3. Comparer les images de `images/sortie/` avec les autres poses de la tenue (même chat, même costume, même taille de tête), puis les copier dans `page/img/`.
4. Dans `page/index.html`, remplacer l'entrée de la tenue dans `const CYCLE` par `{ im: ['marche', 'marche2', 'marche3', 'marche4'], ms: 600, v: 110, bob: 2 }`, comme pour le requin (`ms` : durée d'un cycle ; `v` : vitesse en px du dessin par seconde ; `bob` : de combien le corps monte sur les images 2 et 4).

Depuis la 1.9, toutes les tenues ont leur marche dessinée (4 images, ou 3 pour le naturel et le roi). Cette méthode ne sert que pour une nouvelle tenue sans marche dessinée.

Prompt ChatGPT (remplacer le passage entre crochets ; pour le chat naturel, le supprimer) :

> Voici un personnage de jeu vidéo : un chat sacré de Birmanie en pixel art, vu de profil, qui marche vers la droite, **[déguisé en requin : combinaison bleue à capuche avec des dents]**.
>
> Crée la planche de sprites de son cycle de marche : 4 images alignées sur une seule ligne, de gauche à droite, sur fond transparent.
>
> Règles :
> – C'est exactement le même personnage que sur l'image jointe : même style pixel art, même trait de contour, mêmes couleurs, même costume, même taille, même tête, même queue touffue.
> – Dans les 4 images, le chat a la même taille et le même cadrage : la tête et le corps restent à la même hauteur, les pattes touchent la même ligne de sol.
> – Seules les pattes bougent ; la queue peut onduler très légèrement.
> – Les 4 temps du pas : 1. pattes écartées, comme sur l'image jointe ; 2. pattes rassemblées sous le corps, une patte avant à peine levée ; 3. pattes écartées mais inversées ; 4. pattes rassemblées, l'autre patte avant à peine levée.
> – Les 4 chats sont bien séparés, avec de l'espace vide entre eux.
> – Pas de décor, pas d'ombre, pas de texte, pas de numéro, pas de cadre. Format paysage très large.

Les autres tenues : astronaute (combinaison spatiale blanche et casque rond), dino (combinaison verte à capuche avec des piques jaunes), sorcier (chapeau pointu et cape bleu nuit étoilés), roi (couronne dorée et cape rouge bordée de fourrure blanche).

## L'application Windows

`windows/app/main.js` crée la fenêtre avec Electron. `windows/app/preload.js` donne à la page les mêmes fonctions de bureau que l'application Claude (`window.claude.use('desktop')`). La page ne change donc pas entre l'artifact et l'application.

Ce que l'application ajoute :
- les entrées « Mes phrases (fichier à modifier) », « Lancer au démarrage de Windows » et « Quitter » dans les menus. « Mes phrases » crée au besoin `phrases.json` dans le dossier des réglages (`%APPDATA%\Chat de bureau`), l'ouvre, et la page le lit au lancement (`chat://app/perso/phrases.json`) ;
- le démarrage direct sur le bureau ;
- depuis la 1.9.1, une fenêtre dessinée sans accélération graphique, pour éviter le fond noir de certaines cartes graphiques (voir plus haut) ;
- la fenêtre de réglages, qui remet le chat sur le bureau quand on la ferme ;
- les polices embarquées, pour marcher hors ligne.

Construction, depuis Linux (Node 22, Python 3 avec Pillow, `makensis` : `apt-get install nsis`) :

```
cd windows
npm install            # télécharge aussi Electron (sinon : node node_modules/electron/install.js)
npm run construire     # page hors ligne + paquet Windows x64 + installeur dans windows/livrables/
npm run portable       # idem, plus une archive zip portable
```

Étapes :
1. `preparer.py` copie `page/` dans `windows/app/page/`. Il remplace Google Fonts par `windows/polices/`, adapte les textes et dessine les icônes.
2. `construire.mjs` fait le paquet Electron 45 pour Windows x64. Il pose l'icône et le nom sur le `.exe` (avec resedit, sans Wine), garde les langues français et anglais, puis lance `installeur.nsi`.
3. L'installeur s'installe pour l'utilisateur seul, sans droits administrateur, dans `%LOCALAPPDATA%\Programs\Chat de bureau`. Il crée les raccourcis du menu Démarrer et du Bureau, et propose le lancement au démarrage. La désinstallation passe par Paramètres → Applications.
4. Pour une nouvelle version, augmenter `version` dans `windows/app/package.json`.

Le `.exe` n'est pas signé : Windows affiche « Windows a protégé votre ordinateur » → « Informations complémentaires » → « Exécuter quand même ».

## Tests

- **Page dans le navigateur.** Lancer `python3 -m http.server 8766` dans `page/`, puis `node tests/test-page.js` (Playwright). Le test vérifie :
  - la marche en 4 temps du requin (sa planche) ;
  - celle du dino (les dessins de Lilou) : images non écrasées et recalées ;
  - le sommeil en boule (`naturel-dort-rond`) ;
  - les scènes papier, souris en jouet, plume, carton, oiseau, souris et rappel de pause (en 2.3, les trois étapes en accéléré) ;
  - le rangement des objets quand on les interrompt ;
  - le cœur du triple-clic ;
  - les scènes de la 1.3 (pique du nez, fixe, folie, éternuement, point rouge, papillon, bouderie, bisou, coups de patte, chasse, tortillement), et la chasse déclenchée par le vrai pointeur qui frétille au ras de la barre des tâches ;
  - pour Lilou : pas d'exploit par « Essayer », puis le sticker du cœur gagné par un vrai triple-clic, avec le bandeau « Obtenu en cliquant trois fois… » ; en 2.4, aucun sticker au lancement, puis deux stickers du jour apportés un par un dans sa gueule (jamais deux d'un coup), « Alexis ♥ Lilou » en premier, la lettre (apportée, ouverte, signée), la scène qui ne défile pas, et le sticker de l'artiste gagné par « Voir » ;
  - les stickers à l'usage : le palier « 5 lettres » (4 lettres déjà lues au départ), une trouvaille, et le temps compté (au moins une minute active, un jour) ;
  - les dessins à l'essai : réglages par défaut, enregistrement, boutons « Voir » (croissant, pétrissage, ancien ventre) et retour au nouveau ventre ;
  - la 1.7 : le rythme calme par défaut, les scènes « réclame », stylo rouge et soleil, plus aucune gamelle ni humeur « affamée » (2.2), les cartes des exploits (43 en 2.3 : les 43 de la 1.8, moins « Gamelle pleine », plus « Pause méritée » ; avec « Obtenu le … » et « À gagner … »), et le portage (yeux ronds, puis l'air blasé) ;
  - la 1.8 : le sticker de l'Avent du jour parmi les stickers du jour (en décembre), les scènes dé, mangas, haltère et fusée, une petite phrase dans sa bulle, une partie de poisson doré jouée à la souris (au moins un poisson touché, record enregistré), les boutons « Enregistrer l'image » et les cinq nouveaux paliers ;
  - la 1.9, sur un profil où la grenouille était la tenue enregistrée : retour au naturel, garde-robe des 6 tenues, album sans les stickers des tenues retirées (« Ramsès roi » et « Ramsès roi d'or » présents), marche du naturel et du roi dans l'ordre 4t3 → 4t2 → 4t1, les 12 images du roi, et le roi qui cligne des yeux ;
  - en 2.7.5 : un déplacement (`deplacer()`) garde sa dernière image pendant que la nouvelle place est posée, puis l'animation disparaît ;
  - aucun son : la page ne crée ni son ni lecteur audio.
- **La 2.0, dans le navigateur.** Avec le même serveur, `node tests/test-v20.js` vérifie :
  - les stickers du jour (2.4) : aucun par terre au lancement, puis un par un, posés par terre, tous au sol et dans la scène, rien au milieu de l'écran ;
  - le clic sur un sticker par terre : il rejoint l'album ;
  - la trouvaille : le sticker dans sa gueule, puis posé par terre ;
  - l'arbre à chat (2.2) : l'enchaînement de l'aperçu d'Alexis, dans l'ordre (accroupi, griffes, accroupi, saut, plateau et jouet, saut, panier, toilette, sieste), toutes étapes jouées ; un seul Ramsès à la fois (image de l'arbre ou dessin habituel) ; Ramsès dans la scène pendant les sauts ; l'arbre entièrement visible et posé au sol ; réveillé d'un clic, il vous regarde, redescend d'un bond, s'assoit, et l'arbre s'en va ;
  - les étapes sautées au hasard (2.2) : six scènes tirées au sort ; dans chacune, les griffes, le jouet, la toilette et la sieste apparaissent si et seulement si le tirage les a gardés, le plateau est toujours un passage, il fait au moins une chose dans le panier, il redescend d'un bond et il n'y a jamais deux Ramsès ; au moins deux déroulés différents (dernier essai : 5 sur 6) ;
  - la souris lancée : elle monte, retombe et s'arrête au sol ; Ramsès s'accroupit, bondit, la prend dans sa gueule ; elle reste relançable ;
  - le lâcher : plus de chat penché, aucune animation restée en cours.

  Les fichiers sondés exprès (dessins attendus) peuvent manquer sans erreur. Captures dans `tests/captures/`.
- **La 2.6, dans le navigateur.** Avec le même serveur, `node tests/test-v26.js` simule deux installations, chacune avec son stockage, et vérifie :
  - « Copier mon album » : le code, et qu'il ne contient que l'album ;
  - « Reprendre un album » : l'addition des deux albums, les compteurs du jour qui ne changent pas, une deuxième reprise qui ne change rien, les codes abîmés et trafiqués ;
  - la loupe : seulement les stickers trouvés, la pente vers le pointeur, Tab, Échap, Entrée et le clic à côté ;
  - l'image de tout l'album (et rien pour un album vide).

  Captures : `tests/captures/loupe-2.6.png`, `tests/captures/album-image-2.6.png`.
- **Application Electron, sous Linux.** Lancer `xvfb-run -a node tests/test-electron.js` après `npm install` dans `windows/`. Le test vérifie :
  - la fenêtre transparente en bas à droite, toujours au premier plan ;
  - les polices ;
  - le passage aux réglages et le retour ;
  - la marche en 4 temps ;
  - les stickers du jour avec un profil neuf (2.4, délais raccourcis par `window.jourDurees` puis page rechargée) : rien au lancement, puis un seul sticker apporté, « Alexis ♥ Lilou », qui tient dans la bande de 275 px avec le bandeau ;
  - « Enregistrer l'image » : le PNG du sticker arrive dans Images › Ramsès, sans fenêtre de dialogue ;
  - en 2.0 : les stickers par terre ; le chat porté partout (fenêtre plein écran pendant la prise, retour à la bande de 275 px, atterrissage sur la ligne) ; la souris lancée (plein écran pendant le vol) ; l'arbre à chat (en 2.2 : fenêtre de 484 px, puis retour à 275 px ; dans les deux coins, il s'endort dans le panier et un clic le réveille ; arbre entièrement visible, retourné dans le coin droit ; Ramsès jamais hors de la fenêtre pendant les sauts) ; le chat couché contre son carton (2.1), des deux côtés, devant le carton et dans la bande, puis relevé, et le carton parti ; les réglages dans une fenêtre à part, le chat restant visible et au premier plan ; le bouton « Remettre Ramsès sur le bureau » ; le chat toujours là après la fermeture des réglages ;
  - en 2.2 : les réglages partagés par l'application : la tenue choisie dans les réglages habille le chat du bureau, et le sticker rangé depuis le bureau apparaît dans l'album des réglages (en cas d'échec, le test affiche ce que chaque fenêtre a enregistré) ; le test change de zone et de tenue comme le ferait la fenêtre des réglages (événement `chat-partage`) ; Ramsès visible jusqu'au dernier calque après le paquet et le carton ; la fenêtre a toute la largeur de l'écran, quelle que soit la zone ; dans les zones gauche, bas et droite, au naturel, en requin et en roi, le dessin de Ramsès n'est jamais coupé quand il s'arrête (deux mesures de suite au même endroit). Entrer dans l'écran ou en sortir en marchant, par le bord de son coin, n'est pas une coupe, ni un dessin tout entier hors de l'écran (il s'y change de tenue) ;
  - le raccourci Alt+Maj+C ;
  - en 2.3, le rappel de pause en accéléré (section « 1 octies ») : la bande du bas, puis la fenêtre plein écran et Ramsès allongé au milieu de l'écran (étape 2), « Pause ! » (étape 3), puis « Pas maintenant » et le retour à la bande.

  Avec `ECHELLE=1.25` ou `ECHELLE=1.5` devant la commande, l'application est lancée comme sur un écran Windows à 125 % ou 150 % (`--force-device-scale-factor`). Chaque échelle a son propre profil (`tests/test-userdata-1.25`…) : les trois peuvent tourner en même temps. À 150 %, lancer `xvfb-run -a -s "-screen 0 1920x1080x24"` : l'écran virtuel par défaut (1 280 px de large) donne 853,33 px à 150 %, la fenêtre en fait 854, et le test « fenêtre et zone » échoue sur ce pixel d'arrondi alors que rien n'est coupé.
- **Transparence, sous Linux.** Lancer `xvfb-run -a node tests/test-transparence.js`. L'application est lancée trois fois, en thème clair, en thème sombre puis en contraste élevé, avec une carte graphique logicielle (SwiftShader). Le test vérifie :
  - que l'accélération graphique est bien coupée par `main.js` ;
  - que les coins de la fenêtre sont transparents (alpha 0) ;
  - qu'il y a moins de 35 % de pixels opaques.

  Captures : `tests/captures/transparence-clair.png`, `transparence-sombre.png` et `transparence-contraste.png`.
- **Affichage (2.7), sous Linux.** Lancer `node tests/test-affichage.js` (sans `xvfb-run` : le test démarre ses propres écrans virtuels). Il faut `Xvfb`, `xcompmgr` et ImageMagick (`apt-get install xcompmgr x11-xserver-utils imagemagick`). Environ 4 minutes. Le test vérifie :
  - sur un écran sans compositeur (le fond noir y est garanti), que l'application passe seule de « normal » à « carte » puis à « découpé », que la bande du bas montre alors le fond d'écran (moins de 2 % de noir), et que le mode découpé est repris au lancement suivant ;
  - avec `xcompmgr`, qu'elle reste en « normal », sans relance, accélération coupée ;
  - le diagnostic (sans nom d'utilisateur, d'ordinateur ni de dossier) et le menu « Affichage » ;
  - en découpé forcé : la forme, le fond gris, le processeur, la bulle dans la forme, aucune erreur de page, et « Il y a un fond noir » qui passe au mode suivant ;
  - (2.7.3, section 10) en découpé à 100 %, 125 % et 150 % : la taille en pixels logiques, Alt+Maj+C (fenêtre cachée puis montrée ; aucun `setOpacity` depuis la 2.7.4), les changements de hauteur (arbre à chat, Ramsès porté et lâché, rappel de pause), Ramsès porté vite, la bulle au plus près. Compter environ 15 minutes de plus ;
  - (2.7.4, section 0) les règles de `main.js`, lues dans son code ; (section 10) le contrôle lancé après la première vraie forme, `setBounds()` encadré de `setResizable()` avec un point avant et un point après, `setOptions` en découpé ;
  - (2.7.5, section 0) `juger()` rejoué sur un bureau fabriqué (voile `rgba(0,0,0,0.12)` → « noir », écran inchangé → « ok », fond noir, voile à peine visible, fenêtre sombre sur 40 %) ; les règles 2.7.5 de `main.js` et de la page ; (section 10) Alt+Maj+C : un point avant `showInactive()`, la forme juste après ;
  - l'ancien réglage `"acceleration": true`, repris en « carte ».
- **Robustesse de la page.** Lancer `python3 -m http.server 8766` dans `page/`, puis `node tests/test-robustesse.js`. Aucune erreur, aucune image manquante :
  - aux dates particulières : 24 et 25 décembre, Saint-Sylvestre puis minuit passé, 14 février, été, 3 h 30 du matin ;
  - en contraste élevé et en thème sombre (captures `robustesse-contraste.png` et `robustesse-sombre.png`) ;
  - dans les 6 tenues, en lançant à la suite les 18 démos et les 42 réactions « Essayer » (43 avant la 2.2 et le retrait de la gamelle) : chacune interrompt la précédente, et il reste visible.
- **Endurance, sous Linux.** Lancer `xvfb-run -a node tests/test-endurance.js 30` (en minutes ; 10 par défaut). L'application tourne au rythme « vif », avec des phrases « souvent », et une souris qui bouge (caresses, barre des tâches, ailleurs). Chaque minute, le test relève les éléments de la page, le tas JavaScript, la mémoire et le processeur. Il échoue en cas d'erreur, ou si les éléments ou la mémoire gonflent. Le 8 décembre 2026, sur 30 minutes : 1 739 → 1 724 éléments, tas de 8,1 à 11,7 Mo (stable autour de 11,5 Mo après 12 minutes), processeur à 3,9 % en moyenne dans le conteneur de test, 25 images différentes vues.
- **Rappel de pause (2.3).** Avec le même serveur, `node tests/test-pause.js`. Les délais sont raccourcis par `window.pauseDurees` (une heure devient 3 s, les étapes 12 à 14 s, le report 40 s, la souris immobile 9 s). Une fausse API de bureau fait bouger le curseur, note la fenêtre et les clics transmis. Le test vérifie, dans l'ordre :
  - l'étape 1 : Ramsès au milieu du bas de l'écran, sa souris près de lui, « Mrrp ? », la fenêtre toujours en bande ;
  - l'étape 2 : la fenêtre plein écran, Ramsès au milieu de l'écran, les traits de la queue, les clics à côté de lui transmis et ceux sur lui pris ; un clic sur lui donne une bulle, sans le déplacer ;
  - l'étape 3 : coucou, les ronds sur la vitre, « Pause ! », toujours au milieu de l'écran ;
  - « Pas maintenant » dans le menu de l'icône et en tête du clic droit ; il boude, redescend, rentre dans son coin, la fenêtre redevient une bande, et le rappel revient après le report ;
  - la pause par les caresses (sticker « Pause méritée » en route, ronron, retour au coin), par le lancer de souris (il la rapporte, puis rentre), puis par la souris immobile (sieste dans son coin) ;
  - Alt+Maj+C qui le fait taire, la case décochée qui l'arrête pour de bon ;
  - aucune erreur.

  Captures `pause-*.png`.
- **Place de la fenêtre (2.2.1).** Avec le même serveur, `node tests/test-fenetre.js`. Une fausse API de bureau part d'une fenêtre de 750 × 750 px au milieu de l'écran, puis refuse, ignore ou retarde ce qu'on lui demande (cinq cas : tout refusé, pleine largeur ignorée, tout accepté, place obtenue au bout de 400 ms, options non appliquées). Le test vérifie que la page ne montre jamais Ramsès dans une fenêtre mal placée, et qu'elle affiche un message clair quand la place ou la transparence échouent. Captures `fenetre-*.png`.
- **Pas encore testé sur un vrai PC Windows** : les clics qui traversent la fenêtre, l'icône près de l'horloge, et la page installée depuis l'application Claude pour Windows (le test de la place de la fenêtre passe par une fausse API).
