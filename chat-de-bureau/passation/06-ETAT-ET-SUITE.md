# État au 15 décembre 2026, et suite

## Où en est l'application

- **Version 2.7.4** du 15 décembre 2026, branche `claude/new-session-2h59nf` (le commit est le dernier qui touche `page/` ; voir `03-carte-du-code.md`). La 2.7 (14 décembre) : contrôle de l'affichage et mode découpé contre le fond noir. La 2.7.1 : dans l'arbre à chat, il saute d'un étage à l'autre. La 2.7.2 : le fond noir repris de A à Z, cause par cause (tableau dans le README) ; question posée quand le contrôle ne tranche pas ; raccourci « Chat de bureau (si fond noir) ». La 2.7.3 : plus de résidu gris ou noir en découpé (changement de taille, ombres, marges, élargissement, bulle qui disparaît, liseré des dessins), fenêtre invisible quand la scène est vide, menu Affichage renommé (tableau dans le README) ; lâché loin de son coin, la bande redescend dès qu'il touche le sol au lieu de rester plein écran toute sa marche ; filet de sécurité : fenêtre plus haute que la bande sans raison, place redemandée sans condition (2 s au lieu de 54 s mesurées). La 2.7.4 ne touche que `main.js` (six défauts signalés, tableau dans le README) : plus aucun `setOpacity` (scène vide : fenêtre cachée par `hide()`, puis forme, `showInactive()`, forme), un point avant et un point après chaque `setBounds()`, encadré de `setResizable()`, fond seulement en découpé, tolérance de 6 px, verrou rendu avant de relancer, contrôle après la première vraie forme, `setOptions` en découpé ; « Remettre Ramsès sur le bureau » remontre la fenêtre cachée.
- **Installeur** reconstruit en 2.7.4 le 15 décembre 2026 (`windows/livrables/Installer Chat de bureau.exe`, 118 972 893 octets, version 2.7.4 relue sur le `.exe`, `main.js` du paquet identique à `windows/app/main.js`) et livré. Les installeurs 2.7.0 à 2.7.2 avaient été livrés le 14 décembre, la 2.7.3 le 15.
- **Lien de téléchargement** : page privée du compte d'Alexis, « Télécharger Chat de bureau » (https://claude.ai/artifact/Nqb3E9TMTbim8Yov21Mzbu, `windows/telechargement.py`, voir `05`), republiée en 2.7.4 le 15 décembre 2026 (version `1797341140-d277`, zip de 118 973 047 octets en quatre parties). Testée en local, pas sur claude.ai. Les parties des versions précédentes (2.7.1 à 2.7.3) restent dans ses assets.
- **Page publique** republiée en 2.7.4 le 15 décembre 2026 (version `1797341155-aa3f`, `index.html` seul, sans les lignes `prive: 1` ; seul un commentaire a changé depuis la 2.7.3). Le code du mode découpé y est présent mais ne sert jamais en ligne ; le correctif du thème sombre sert aussi quand la page est installée depuis l'application Claude.
- **Tests** du 15 décembre 2026 en 2.7.4. Suite complète : page (66), 2.0 (24), 2.6 (30), fenêtre (13), pause (22), robustesse (tout OK), Electron à 100 %, 125 % et 150 % (22 chacun), transparence (3), sans échec ; affichage, toutes sections : 128 OK et 2 échecs. Sur le code final : sections 0, 7 et 10 (97 OK, 1 échec), 0 et 10 aux trois échelles (90 OK, 1 échec), 0 et 10 à 100 % (41 OK, aucun). Les quatre échecs venaient du test (Ramsès reparti dormir dans l'arbre avant le rappel de pause ; arrivée « rentré à pied » jugée trop tôt, puis pas vue en 20 s) : corrigés dans le test, détail dans le README. Les tests tournent avec `TZ=Asia/Tokyo` : avant 6 h, heure de Paris, il n'y a pas encore de stickers du jour. Pas relancé : `test-endurance.js`.
- **Le thème sombre de Windows** : la cause n'est pas reproduite sous Linux (même forcée en sombre, la page reste transparente sous Xvfb). Le correctif est une précaution. Sur Windows, à vérifier avec Lilou.

Ce que fait Ramsès aujourd'hui, en bref : il vit en bas de l'écran (coin droit par défaut), marche, s'assoit, fait le pain, dort, fait sa toilette, cligne des yeux ; réagit aux clics, aux caresses du curseur, au pointeur qui frétille ; se laisse porter partout et retombe sur ses pattes ; joue (boulette, souris verte et rose, plume, point rouge, papillon, carton, arbre à chat, poisson doré, dé, haltère, fusée) ; reçoit des visiteurs rares (oiseau, souris) ; apporte dans sa gueule les stickers du jour, les exploits, les trouvailles et les lettres d'Alexis ; dit de rares petites phrases ; insiste pour une pause après une heure d'activité. Six tenues. Un album de stickers avec raretés, secrets, paliers et calendrier de l'Avent ; un sticker trouvé s'ouvre en grand (2.6) ; l'album passe d'un Ramsès à l'autre par un code et se garde en une image (2.6).

## Ce qui attend une réponse ou un fichier

| Sujet | Ce qui manque | De qui | Ce qui se passe en attendant |
|---|---|---|---|
| Les stickers dessinés par Alexis (surprise) | 22 rangés en 2.5. Restent à dessiner : les autres stickers en texte (paliers surtout), le reste de la collection et des exploits, l'Avent. Ces 22 premiers ont trois écarts avec les goûts notés de Lilou, signalés à Alexis. Détail, écarts et commandes dans `stickers-alexis/LISEZ-MOI.md` (réservé à Alexis). | Alexis | Les stickers pas encore dessinés gardent leur ancien aspect. |
| Le zip « Images Ramses petrissage » | Jamais reçu. Le pétrissage 2.4 a été fait avec les deux images jointes au message. | Alexis ou Lilou | Rien à faire, sauf si le zip contenait d'autres versions. |
| La phrase « Le paquet du jour, c'est ta blind box… » | Il n'y a plus de paquet depuis la 2.4 : la garder ou la changer ? | Alexis | Gardée telle quelle (ce sont ses mots). |
| Dessins attendus | `naturel-porte`, `naturel-peur`, `naturel-course-1` et `-2`, `naturel-cache-peur`, les yeux redessinés (lot 5). Détail dans `04-IMAGES.md`. | Lilou ou Alexis | Images de secours. |
| Les cinq planches du 8 décembre (ChatGPT) | Décision de style : leur chat est plus petit, plus trapu, au masque plus foncé. Mélanger, tout passer au nouveau style, ou faire redessiner les poses dans le style actuel (prompt prêt : `images/reference/prompt-chatgpt.md`) ? | Alexis | Rien n'est intégré. Ne rien intégrer sans réponse. |
| Les dates personnelles (`DATES_PERSO`) | Anniversaires, date de rencontre, demandés en 1.4. | Alexis | Liste vide. |
| Les phrases `prive: 1` en ligne | Alexis ne s'est pas prononcé sur leur publication. | Alexis | Elles restent hors de la page publique. |
| Les dessins à l'essai | Lilou devait trancher : croissant, ventre plus fin, pétrissage. | Lilou | Cases dans les réglages, « Les dessins à l'essai ». Tous activés par défaut. |
| Le fond noir sur le PC de Lilou, avec la 2.7.4 | Son retour : le noir a-t-il disparu ? La question « Voyez-vous un fond noir autour de Ramsès ? » s'est-elle affichée, et quelle réponse ? Sinon, le texte de « Copier le diagnostic d'affichage » (menu de l'icône près de l'horloge, « Affichage »). | Lilou ou Alexis | Installeur autonome (réponse du 14 décembre 2026). La 2.7.2 cherche seule le bon mode, demande quand elle ne peut pas juger, et le raccourci « Chat de bureau (si fond noir) » force le découpé. |

## Défauts connus et limites

| Défaut | Cause | État |
|---|---|---|
| Fond noir sur toute la fenêtre de l'installeur, sur le PC de Lilou (signalé le 14 décembre 2026) | Windows ne mélange pas la fenêtre transparente au bureau, même sans accélération graphique. Cause exacte inconnue (pilote, carte graphique, réglage de Windows) : pas de diagnostic de son PC. | 2.7 : contrôle de l'écran au lancement, passage seul à « carte » puis à « découpé » (fenêtre opaque taillée à la forme de Ramsès, qui ne dépend plus de la transparence). Vérifié seulement sous Linux, sans compositeur. Attend le retour de Lilou. |
| Liseré gris en mode découpé | La forme suit le dessin en pixels entiers de la page, que Windows agrandit (125 %, 150 %) ; ce qui dépasse est peint en gris foncé (`#2a2522`). | 2.7.3 : moins d'un pixel d'écran en moyenne à l'arrêt (bandes de 1 px, bord arrondi au plus près), au plus 16 px devant Ramsès quand il court. Seulement en mode découpé. |
| Fenêtre cachée en découpé quand la scène est vide (2.7.4) | Depuis la 2.7.4, `main.js` cache la fenêtre (`hide()`) au lieu de `setOpacity(0)` (retiré : il rendait la fenêtre « superposée » sous Windows). Elle revient avec la première vraie forme : la page doit donc continuer de tourner fenêtre cachée. Sous Linux, oui (`backgroundThrottling: false` : 60 images/s, page « visible »). | Pas vérifié sur Windows. Si Ramsès ne revient pas après Alt+Maj+C : menu de l'icône › « Remettre Ramsès sur le bureau » remontre la fenêtre (réduite à son point) et la page repart. Si c'est le cas, ne plus cacher la fenêtre : le point unique suffit à la vider. |
| `setResizable(true)` le temps de `setBounds()` (2.7.4) | Demandé contre un bogue d'Electron sous Windows à 125 % et 150 % (fenêtre non redimensionnable qui dérive ou garde sa taille). Sous Windows, une fenêtre redimensionnable sans cadre peut recevoir un instant le style `WS_THICKFRAME`. | Pas vérifié sur Windows. Si un cadre ou une ombre clignote autour de la bande quand elle change de taille (arbre à chat, Ramsès porté), retirer les deux `setResizable` de `poserBornes()`. |
| Fond noir et bandeau gris dans l'application Claude, sur le PC de Lilou | Le noir est peint par l'application Claude (accélération graphique, cartes Intel + NVIDIA). Le bandeau vient de l'application Claude, parce que la page est publiée depuis le compte d'Alexis. | Pas réparable depuis la page. Solution : l'installeur autonome. |
| Contrôle Electron intermittent (« zone droite en roi ») | Après un changement de zone et de tenue d'un coup, la boîte du dessin dépasse de 7 px pendant 0,1 s. Les images de marche du roi ont 10 px transparents à droite. | Non reproduit dans Chromium (17 essais). À surveiller. |
| La montée dans l'arbre est courte (environ 55 px à l'écran) | Le poteau des images (168 px) est plus court que Ramsès étiré (232 px). | Limite des dessins ; il faudrait un arbre au poteau plus haut. |
| Jamais testé sur un vrai PC Windows | Les tests tournent sous Linux. | Clics traversants, icône près de l'horloge, page dans l'application Claude : vérifiés seulement avec une fausse API. Le contrôle de l'écran (capture du bureau) et la fenêtre découpée (2.7) : vérifiés seulement sous Linux (X11). |
| `.exe` non signé | Pas de certificat. | Avertissement de Windows au premier lancement. |
| Deux albums séparés | L'installeur et la page dans l'application Claude ont chacun leur stockage. | Depuis la 2.6, un code les fait passer de l'un à l'autre (« Copier mon album », « Reprendre un album ») : les deux s'additionnent. Ce n'est pas une synchronisation : un sticker gagné ensuite d'un côté n'arrive pas tout seul de l'autre. |
| Quatre phrases d'Alexis parlent encore de gamelle | La scène est retirée (2.2), pas ses phrases. | Gardées : ce sont ses mots. |

## Idées notées, jamais demandées

À ne faire que si Alexis ou Lilou le demandent : le bonnet rouge sur le chat vivant, une scène de plage, la Harley qui passe, l'étagère de livres, la sieste sur la fenêtre active (il faudrait lire la position des fenêtres de Windows), une version Mac. Les sons restent exclus, sauf demande explicite avec de vrais enregistrements de Ramsès et un bouton muet.

## Idées trouvées en 2.6, à décider

Cherchées le 14 décembre 2026, à la demande « cherche de nouvelles idées ». Pas faites : chacune attend un dessin ou une réponse.

| Idée | Ce qu'il faudrait | De qui |
|---|---|---|
| Les anniversaires et le jour de leur rencontre : une lettre ou un sticker ce jour-là | Les dates (`DATES_PERSO`, demandées depuis la 1.4) | Alexis |
| Une scène où Ramsès pousse un petit objet du bord de la barre des tâches, en vous regardant | Des dessins dans le style actuel (aucune pose fabriquée par script) | Lilou ou Alexis |
| Une vraie synchronisation des deux albums, sans code | Un service en ligne : contraire à « l'application n'utilise pas Internet » | — (déconseillé) |

## La prochaine version

La prochaine version sera la **2.8** (ou 2.7.5 pour une correction seule). Suivre la liste de contrôle de `05-TESTER-CONSTRUIRE-PUBLIER.md`, puis mettre à jour ce fichier.
