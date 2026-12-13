# État au 13 décembre 2026, et suite

## Où en est l'application

- **Version 2.5.0** du 13 décembre 2026, branche `claude/new-session-2h59nf` (le commit est le dernier qui touche `page/` ; voir `03-carte-du-code.md`).
- **Installeur** reconstruit en 2.5 (`windows/livrables/Installer Chat de bureau.exe`) et livré.
- **Page publique** republiée en 2.5 le 13 décembre 2026.
- **Tests** en 2.5 : page (66 contrôles), 2.0, Electron, transparence et robustesse, tous OK. Au premier passage de `test-page.js`, « stickers ramassés » a échoué une fois (aucun sticker ramassé au clic), puis est repassé OK : à surveiller. Pas relancés, car la 2.5 n'y touche pas : `test-fenetre.js`, `test-pause.js`, `test-endurance.js`, Electron à 125 % et 150 %.

Ce que fait Ramsès aujourd'hui, en bref : il vit en bas de l'écran (coin droit par défaut), marche, s'assoit, fait le pain, dort, fait sa toilette, cligne des yeux ; réagit aux clics, aux caresses du curseur, au pointeur qui frétille ; se laisse porter partout et retombe sur ses pattes ; joue (boulette, souris verte et rose, plume, point rouge, papillon, carton, arbre à chat, poisson doré, dé, haltère, fusée) ; reçoit des visiteurs rares (oiseau, souris) ; apporte dans sa gueule les stickers du jour, les exploits, les trouvailles et les lettres d'Alexis ; dit de rares petites phrases ; insiste pour une pause après une heure d'activité. Six tenues. Un album de stickers avec raretés, secrets, paliers et calendrier de l'Avent.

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
| L'application qu'utilise Lilou | Passer à l'installeur autonome, recommandé pour le fond noir et le bandeau. | Lilou | Elle utilise la page depuis l'application Claude, avec son compte. |

## Défauts connus et limites

| Défaut | Cause | État |
|---|---|---|
| Fond noir et bandeau gris dans l'application Claude, sur le PC de Lilou | Le noir est peint par l'application Claude (accélération graphique, cartes Intel + NVIDIA). Le bandeau vient de l'application Claude, parce que la page est publiée depuis le compte d'Alexis. | Pas réparable depuis la page. Solution : l'installeur autonome. |
| Contrôle Electron intermittent (« zone droite en roi ») | Après un changement de zone et de tenue d'un coup, la boîte du dessin dépasse de 7 px pendant 0,1 s. Les images de marche du roi ont 10 px transparents à droite. | Non reproduit dans Chromium (17 essais). À surveiller. |
| La montée dans l'arbre est courte (environ 55 px à l'écran) | Le poteau des images (168 px) est plus court que Ramsès étiré (232 px). | Limite des dessins ; il faudrait un arbre au poteau plus haut. |
| Jamais testé sur un vrai PC Windows | Les tests tournent sous Linux. | Clics traversants, icône près de l'horloge, page dans l'application Claude : vérifiés seulement avec une fausse API. |
| `.exe` non signé | Pas de certificat. | Avertissement de Windows au premier lancement. |
| Deux albums séparés | L'installeur et la page dans l'application Claude ont chacun leur stockage. | Pas de transfert d'album prévu. « Remettre l'album à zéro » (sous l'album) efface tout. |
| Quatre phrases d'Alexis parlent encore de gamelle | La scène est retirée (2.2), pas ses phrases. | Gardées : ce sont ses mots. |

## Idées notées, jamais demandées

À ne faire que si Alexis ou Lilou le demandent : le bonnet rouge sur le chat vivant, une scène de plage, la Harley qui passe, l'étagère de livres, la sieste sur la fenêtre active (il faudrait lire la position des fenêtres de Windows), une version Mac. Les sons restent exclus, sauf demande explicite avec de vrais enregistrements de Ramsès et un bouton muet.

## La prochaine version

La prochaine version sera la **2.6** (ou 2.5.1 pour une correction seule). Suivre la liste de contrôle de `05-TESTER-CONSTRUIRE-PUBLIER.md`, puis mettre à jour ce fichier.
