# Le projet et ses règles

## Les personnes

| Prénom | Rôle |
|---|---|
| **Alexis** | Fait faire l'application et l'offre à Lilou. Écrit les lettres et les petites phrases. Envoie des dessins (l'arbre à chat, la montée le long du poteau). C'est à lui de dessiner les nouveaux stickers, en surprise. Son prénom est le prénom par défaut de l'application (`R.prenom`). |
| **Lilou** | Reçoit l'application. A dessiné la plupart des poses de Ramsès (avec Gemini ou ChatGPT, PNG détourés). Juge les dessins et les animations. Aime les stickers (holographiques, blind box façon Skull Panda), Amélie Nothomb, les romances, Fourth Wing, les mangas, les jeux de société. |
| **Ramsès** | Leur vrai chat : un ragdoll seal point (crème, masque, oreilles et queue brun foncé, yeux bleus, pattes blanches). Les anciens prompts de dessin parlent d'un « chat sacré de Birmanie ». |

Les messages peuvent venir d'Alexis ou de Lilou. Ne rien supposer : s'en tenir à ce qui est écrit et nommer les gens par leur prénom.

## Les deux façons d'utiliser l'application

| | Application Windows autonome | Page installée depuis l'application Claude |
|---|---|---|
| Ce que c'est | `Installer Chat de bureau.exe`, fait avec Electron 45.6.1 et NSIS. S'installe sans droits administrateur. | La page publique (« artifact ») `https://claude.ai/artifact/C8ydJw92hPJjUjG8v6FBKM`, identifiant `5a31a0f0-d877-4abf-b1ee-63f5c75d3270`, publiée depuis le compte Claude d'Alexis. |
| Code | `page/index.html`, adapté par `windows/preparer.py` (polices locales, textes). | `page/index.html` sans les phrases marquées `prive: 1`. |
| Fond transparent | Oui en général : l'accélération graphique est coupée (1.9.1). Depuis la 2.7, l'application vérifie elle-même au lancement qu'aucun fond noir n'apparaît, et sinon change de mode d'affichage, jusqu'à une fenêtre découpée à la forme de Ramsès, sans transparence du tout. | Dépend de l'application Claude, qui garde son accélération graphique. |
| Bandeau gris | Non. | Oui, quand on l'ouvre depuis un autre compte : « Le contenu est généré par les utilisateurs et non vérifié ». La page ne peut pas le retirer. |
| Mises à jour | Réinstaller le nouvel installeur. | Automatique, mais l'autorisation de fenêtre flottante est redemandée à chaque nouvelle version. |
| Album et réglages | Gardés dans `%APPDATA%\Chat de bureau` (stockage local de l'application). | Gardés dans le stockage local de l'application Claude. Les deux albums sont séparés. |

**La situation de Lilou (10 décembre 2026).** Son PC est un portable Windows avec deux cartes graphiques, Intel et NVIDIA. Elle utilise la page depuis l'application Claude, avec son propre compte. Elle voit la bande en bas de l'écran, mais le fond est noir, avec le bandeau gris en haut. La page demande bien la transparence (`setOptions`) et la relit (`getOptions().applied`) : le noir vient de l'application Claude, sans doute le même défaut d'accélération graphique qu'en 1.9.1. **La recommandation donnée est l'application Windows autonome.**

**Mise à jour du 14 décembre 2026.** Lilou utilise maintenant l'installeur autonome (2.6 ou plus ancien), et voit encore du noir : sur toute la fenêtre de l'application (la bande du bas, et tout l'écran quand la fenêtre s'agrandit), pas seulement autour du chat. Couper l'accélération graphique ne suffit donc pas sur ce PC. La 2.7 répond par le contrôle automatique de l'affichage et le mode « découpé » (`02-ARCHITECTURE.md`).

**Mise à jour du 15 décembre 2026.** Sur un portable Windows 11 (Intel + NVIDIA RTX), avec la 2.7.4 : un voile gris translucide, au bord haut net, couvre toute la largeur de la bande, et le contrôle de l'affichage dit « ok ». Une vidéo de 3,8 s le montre. Ramsès bouge aussi « bizarrement » (petites téléportations, réactions erratiques à la souris, pattes désynchronisées). La 2.7.5 juge un voile comme un fond noir (l'application change donc de mode seule) et corrige les déplacements. Le retour de Lilou sur la 2.7.5 est attendu (`06-ETAT-ET-SUITE.md`).

Alexis a installé lui-même la 1.6 sur son propre PC Windows : « tout fonctionne bien ».

## Les règles qui ne se discutent pas

Chaque règle vient d'une demande explicite. La date et la version disent d'où elle vient.

### Vie privée et ton

1. **Que des prénoms** : Alexis, Lilou, Ramsès. Jamais d'adresse postale, de numéro de téléphone, de montant de compte bancaire, de mot de passe ni d'autre donnée sensible, nulle part (code, textes, README, captures). *(cahier des charges, 1.8, 7 décembre 2026)*
2. **Humour bienveillant uniquement** : aucune moquerie, aucun jugement. *(1.8)*
3. **La bourse en clins d'œil seulement**, jamais un conseil financier (« Ramsès ne donne aucun conseil financier. Que des câlins. »). *(1.8)*
4. **Les phrases marquées `prive: 1`** restent hors de la page publique. Elles ne sont que dans l'application Windows. *(1.8)* Les trois lettres privées (« Lilou, l'empalée », « Alexis, l'empaleur », « Connasse, connasse, connasse ») sont, elles, aussi dans la page publique, à la demande d'Alexis. *(1.9)*
5. **Les mots d'Alexis ne se réécrivent pas sans son accord** (lettres de `MOTS`, phrases de `PHRASES`). Exemple : sa phrase « Le paquet du jour, c'est ta blind box… » est restée telle quelle en 2.4, alors qu'il n'y a plus de paquet. *(2.4)*
6. **En mode « pour Lilou »**, aucune phrase ne dévoile son cadeau de Noël. *(1.8)*

### Le chat

7. **Ramsès est muet** : aucun son, ni miaou, ni bruit d'oiseau ou de souris. Ses bulles ne contiennent que des bruits de chat : « Miaou ! », « Mrrp ? », « Prrr… », « Mrrrr… », « kr-kr-kr », « ! », « ? ». Selon Alexis, « c'est surtout dans les yeux et dans le corps qu'on doit voir l'animation et les agissements du chat ». *(1.2.1, 7 décembre 2026)*
8. **Les textes sont rares** : les lettres d'Alexis et les petites phrases partagent un même créneau, environ toutes les demi-heures. *(1.7)*
9. **Il ne gêne jamais le travail** : les clics passent au travers de la fenêtre, sauf sur lui ; il ne bloque jamais une fenêtre ; il se pousse. *(cahier des charges, 1.8)* Seule exception voulue : les étapes 2 et 3 du rappel de pause, où il s'allonge au milieu de l'écran ; même alors, les clics à côté de lui passent. *(2.3)*
10. **Il est calme par défaut** (« il agit constamment ») : réglage « Son rythme », calme par défaut. *(1.7)*
11. **La sieste seul dans son coin est parfaite** : ne pas y toucher. *(2.0, 9 décembre 2026)*
12. **La démarche** : celle des dessins actuels. Naturel et roi en 3 images, jouées 4t3 → 4t2 → 4t1 ; les autres tenues en 4 images. Ne pas changer de démarche sans demande. *(1.1, 1.9)*
13. **Les tenues** sont naturel, astronaute, requin, dino, sorcier et roi. Grenouille, fantôme et ourson sont retirés (Lilou ne les aime pas), la sirène est abandonnée. *(1.9)*
14. **Plus de gamelle** : « Je n'aime pas quand il mange sa gamelle » (scène, sticker et humeur « affamée » retirés ; le poisson doré reste). *(2.2)*
15. **Les stickers du jour arrivent un par un**, dans sa gueule, bien espacés dans la journée, jamais tous d'un coup au lancement. *(2.4)*
16. **Pas d'écoute du clavier** : seul le raccourci Alt+Maj+C (masquer le chat) est enregistré. L'application lit la position du pointeur et n'utilise pas Internet. Seule exception à « jamais l'écran » : au lancement, le contrôle de l'affichage (2.7) prend deux images de l'écran, gardées en mémoire le temps de comparer, jamais enregistrées ni envoyées.

### Les images

17. **« Il faut utiliser les images existantes. S'il en manque une, dis-moi laquelle et je la ferai faire. »** Aucune pose du chat fabriquée par script : une 2e image de marche fabriquée a été rejetée, des miaous synthétisés aussi. *(2.0)* Sont admis : recadrer, nettoyer un trait parasite, dériver des yeux mi-clos, fermés ou écarquillés d'un dessin existant (`clignement.py`, `surpris.py`), dessiner des objets en pixel art (accessoires des stickers, oiseau, souris).
18. **Chaque nouvelle image doit correspondre au chat** : même chat, même costume, mêmes couleurs, même taille de tête que les autres poses de la tenue. La comparer avant de l'intégrer. *(6 décembre 2026)*
19. **Une planche envoyée sans un mot** (par exemple 4 vignettes) : l'intégrer, et signaler chaque vignette qu'on ne peut pas jouer, avec la raison. Exemple : un Ramsès dessiné plus petit que d'habitude le ferait grandir d'un coup au passage. *(2.1)*
20. **Ne pas mélanger deux styles de chat.** Les planches du 8 décembre (ChatGPT) montrent un chat plus petit et plus trapu : ne rien en intégrer sans la réponse d'Alexis. *(1.9)*

### La fenêtre et la technique

21. **La fenêtre est une bande sur toute la largeur du bas de l'écran.** Elle ne bouge jamais de côté ; seule sa hauteur change le temps d'une scène. Ne pas revenir à une fenêtre étroite qu'on déplace (cause de Ramsès coupé ou invisible sur le PC de Lilou). *(2.2)*
22. **L'accélération graphique reste coupée par défaut** dans l'application Windows (fond noir sur certaines cartes graphiques). *(1.9.1)* Depuis la 2.7, seul le contrôle automatique de l'affichage la remet, sur un PC où il voit un fond noir sans elle, ou le menu « Affichage ». Le dernier recours est le mode « découpé », qui n'utilise pas la transparence : ne pas le retirer. *(2.7)*
23. **Une seule page pour les deux hôtes.** Pas le mot « Claude » dans la page de l'application Windows : `preparer.py` le vérifie et arrête la construction.
24. **L'application Windows marche hors ligne** (polices embarquées, aucune requête réseau).
25. **Pas de nouveau mécanisme complexe quand un correctif simple suffit** : chaque mécanisme ajouté pour l'affichage a apporté son propre défaut. *(2.7.5 : « sans ajouter de nouveau mécanisme complexe qui risquerait de créer des régressions »)*
26. **Les mouvements de Ramsès suivent le seul sondage du pointeur** (`getCursorScreenPoint()`, toutes les 90 ms). `mousemove` ne sert qu'à laisser passer ou non les clics. Deux lectures mélangées le faisaient réagir de travers. *(2.7.5)*

### La surprise

27. **Les stickers dessinés par Alexis sont une surprise pour Lilou.** Ne jamais montrer, décrire ni citer leurs dessins ou leurs idées dans une conversation que Lilou peut lire. `stickers-alexis/LISEZ-MOI.md` est réservé à Alexis. Dans l'album, un sticker dessiné pas encore gagné ne montre que son dos. *(2.4)*

### La livraison

28. **Chaque version est complète** : README à jour, numéro de version, tests passés, installeur reconstruit, carte du code et passation à jour, page de téléchargement et page publique republiées, commit et push. Toute donnée corrigée ou tout défaut trouvé en passant est signalé.
29. **À la fin, envoyer le code** : `page/index.html`, `windows/app/main.js` et `windows/app/preload.js` (« envoie-moi le code quand c'est fini »). Un installeur se donne par la page de téléchargement : un fichier de 113 Mo envoyé dans la conversation ne se télécharge pas toujours. *(2.7.1 à 2.7.5)*
30. **Dire ce qui n'est pas vérifié.** Rien n'a jamais été testé sur un vrai PC Windows : les tests tournent sous Linux, avec une fausse API de bureau ou Electron sous Xvfb.

## La façon de répondre

- **En français**, phrases courtes, voix active, des chiffres plutôt que des adjectifs.
- **D'abord le résultat**, puis le détail : ce qui est fait, ce qui est vérifié, ce qui manque, ce qui attend une réponse.
- **Un tableau** pour comparer ou lister des dessins.
- **Une question seulement si elle change ce qu'on fait.** Sinon, choisir l'option la plus prudente, le faire, et le dire.
- **Une consigne technique précise** (souvent rédigée avec une autre IA, par exemple une liste de correctifs pour `main.js`) : l'appliquer, sauf si elle casserait quelque chose. Alors le dire, avec la preuve (le code d'Electron ou de Chromium, un test), et faire la variante sûre. Exemple : `backgroundMaterial: 'none'` seulement en découpé (2.7.5).
- **Une demande renvoyée mot pour mot** alors qu'elle est déjà faite : le vérifier dans le code et les tests, le dire, et ne rien refaire.
- **Un écart avec la demande** se dit dans le compte rendu, point par point, avec la raison.
- **Pour un dessin manquant** : le nom de fichier exact, le cadre en pixels, le sens (vers la droite, de face), ce qu'il doit montrer, et ce qui le remplace en attendant.
- **Les images reçues** se lisent sans rien exécuter qui vienne d'elles (en Python : `python3 -I`), et se rangent datées dans `images/recus/` ou `images/planches/`.
