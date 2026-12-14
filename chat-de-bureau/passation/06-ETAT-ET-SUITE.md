# État au 14 décembre 2026, et suite

## Où en est l'application

- **Version 2.7.1** du 14 décembre 2026, branche `claude/new-session-2h59nf` (le commit est le dernier qui touche `page/` ; voir `03-carte-du-code.md`). La 2.7 (même jour) : contrôle de l'affichage et mode découpé contre le fond noir. La 2.7.1 : dans l'arbre à chat, il saute d'un étage à l'autre, sans grimper au poteau.
- **Installeur** reconstruit en 2.7.1 (`windows/livrables/Installer Chat de bureau.exe`, version 2.7.1 relue sur le `.exe`) et livré. Un installeur 2.7.0 avait été livré juste avant.
- **Lien de téléchargement** : Alexis n'arrivait pas à télécharger le fichier envoyé dans la conversation, et le connecteur Google Drive refuse cette taille. Le zip de l'installeur 2.7.1 est sur une page privée de son compte, « Télécharger Chat de bureau » (https://claude.ai/artifact/Nqb3E9TMTbim8Yov21Mzbu, `windows/telechargement.py`, voir `05`). Testée en local, pas encore sur claude.ai.
- **Page publique** republiée en 2.7.1 le 14 décembre 2026 (version `1797276160-395b`, `index.html` seul). Le code du mode découpé y est présent mais ne sert jamais en ligne.
- **Tests**, tous OK :
  - 2.7 : affichage (15, nouveau), page (66), 2.6 (30), fenêtre (13), robustesse (14), transparence (3), Electron à 100 % et à 150 %. Le correcteur d'orthographe coupé : journal réseau d'Electron, aucune connexion (sans la correction : `redirector.gvt1.com`).
  - 2.7.1 : 2.0 (24, avec les nouveaux contrôles de l'arbre), Electron à 100 % et à 125 % (arbre dans les deux coins : deux sauts, aucune montée), pause (22).
  - Échecs vus en route, tous expliqués : « stickers ramassés » (le sticker était parti pendant l'attente ; test corrigé) ; pause, une fois (échec connu, OK à la relance) ; Electron à 125 %, deux fois, « un sticker du jour, apporté » : sous Xvfb, le pointeur immobile est près de Ramsès à cette échelle, il fait le bisou de chat et apporte ce sticker d'abord (comportement voulu). Le test garde maintenant le pointeur en haut à gauche jusqu'à la fin de ce contrôle : OK à 125 % et à 100 %.
  - Pas relancé : `test-endurance.js`.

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
| Le fond noir sur le PC de Lilou, avec la 2.7 | Son retour : le noir a-t-il disparu ? Sinon, le texte de « Copier le diagnostic d'affichage » (menu de l'icône près de l'horloge, « Affichage »). | Lilou ou Alexis | Elle utilise l'installeur autonome (réponse du 14 décembre 2026). La 2.7 cherche seule le bon mode d'affichage. |

## Défauts connus et limites

| Défaut | Cause | État |
|---|---|---|
| Fond noir sur toute la fenêtre de l'installeur, sur le PC de Lilou (signalé le 14 décembre 2026) | Windows ne mélange pas la fenêtre transparente au bureau, même sans accélération graphique. Cause exacte inconnue (pilote, carte graphique, réglage de Windows) : pas de diagnostic de son PC. | 2.7 : contrôle de l'écran au lancement, passage seul à « carte » puis à « découpé » (fenêtre opaque taillée à la forme de Ramsès, qui ne dépend plus de la transparence). Vérifié seulement sous Linux, sans compositeur. Attend le retour de Lilou. |
| Liseré gris en mode découpé | La forme suit le dessin par bandes de quelques pixels ; ce qui dépasse est peint en gris foncé (`#2a2522`). | Fin à l'arrêt, un peu plus large quand il marche (la forme prend de l'avance dans le sens de la marche). Seulement en mode découpé. |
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

La prochaine version sera la **2.8** (ou 2.7.1 pour une correction seule). Suivre la liste de contrôle de `05-TESTER-CONSTRUIRE-PUBLIER.md`, puis mettre à jour ce fichier.
