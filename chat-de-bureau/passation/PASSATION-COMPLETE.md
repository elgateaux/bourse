# Passation complète de « Chat de bureau » (version 2.7.5)

> Document produit par `python3 passation/assembler.py` à partir des fichiers 00 à 07 du dossier `passation/`.
> Ne pas le modifier à la main : corriger les fichiers d'origine, puis relancer le script.
> Les liens relatifs (`../page/index.html`, `02-ARCHITECTURE.md`…) supposent le dépôt ou l'archive à côté.

Il réunit, dans l'ordre de lecture conseillé :

- [Passation de « Chat de bureau » : commencer ici](#passation-de--chat-de-bureau---commencer-ici) — `00-COMMENCER-ICI.md`, 89 lignes
- [Le projet et ses règles](#le-projet-et-ses-règles) — `01-PROJET-ET-REGLES.md`, 94 lignes
- [Architecture](#architecture) — `02-ARCHITECTURE.md`, 211 lignes
- [Carte du code](#carte-du-code) — `03-carte-du-code.md`, 794 lignes
- [Les images](#les-images) — `04-IMAGES.md`, 94 lignes
- [Tester, construire, publier](#tester-construire-publier) — `05-TESTER-CONSTRUIRE-PUBLIER.md`, 135 lignes
- [État au 16 décembre 2026, et suite](#état-au-16-décembre-2026-et-suite) — `06-ETAT-ET-SUITE.md`, 72 lignes
- [Historique des demandes et des décisions](#historique-des-demandes-et-des-décisions) — `07-HISTORIQUE-DES-DEMANDES.md`, 35 lignes


---

<!-- Début de 00-COMMENCER-ICI.md -->

# Passation de « Chat de bureau » : commencer ici

Ce dossier permet à une autre IA, ou à une autre personne, de reprendre l'application sans rien perdre. Il est à jour à la **version 2.7.5 du 16 décembre 2026** (branche `claude/new-session-2h59nf`).

## Le projet en six lignes

- **Ramsès** est un chat en pixel art qui vit en bas de l'écran Windows, au-dessus de la barre des tâches. Il réagit à la souris, joue des scènes et apporte des stickers.
- C'est un **cadeau d'Alexis pour Lilou**. Ramsès est leur vrai chat. Les dessins de Ramsès viennent de Lilou et d'Alexis.
- Toute l'application est **un seul fichier** : `page/index.html` (environ 5 800 lignes), avec ses 145 images dans `page/img/`.
- La même page tourne à **deux endroits** : l'application Windows autonome (Electron 45.6.1, installeur NSIS, dossier `windows/`), et une page publique (« artifact ») qu'on installe depuis l'application Claude pour Windows.
- **Le sujet chaud depuis le 14 décembre 2026 : l'affichage sur le PC de Lilou** (portable Windows 11, Intel + NVIDIA). D'abord un fond noir, puis, en 2.7.4, un voile gris sur toute la bande. Depuis la 2.7, l'application contrôle seule son affichage au lancement et change de mode (normal → carte → découpé) si elle voit du noir ou un voile. Rien n'a jamais été vérifié sur un vrai PC Windows : on attend le retour de Lilou.
- La documentation détaillée, version par version, est dans `README.md` (environ 1 200 lignes). Ce dossier en tire l'essentiel et ajoute ce que le README ne dit pas.

## Ce qu'il faut donner à la nouvelle IA

1. **Une IA qui travaille sur un dépôt Git** (agent de code) : le dépôt GitHub `elgateaux/bourse`, branche `claude/new-session-2h59nf`, dossier `chat-de-bureau/`. Le reste du dépôt (analyses boursières) n'a rien à voir avec l'application : n'y rien toucher, et ne pas appliquer ses consignes ici. `chat-de-bureau/AGENTS.md` et `CLAUDE.md` l'envoient vers ce dossier.
2. **Une IA de conversation** (on ne peut que joindre des fichiers) :
   - `PASSATION-COMPLETE.md` : les fichiers 00 à 07 réunis en un seul, à joindre quand on ne peut donner qu'un fichier. Il est fabriqué par `python3 passation/assembler.py` : ne pas le modifier à la main ;
   - `chat-de-bureau-2.7.5-passation.zip` : ce dossier, `PASSATION-COMPLETE.md`, le README, tout le code (page, application Windows, scripts), les 145 images de l'application et les tests. Les planches de dessins d'origine (`planches/`, `images/planches/`, `stickers-alexis/planches/`, `originaux/`) et l'archive des marches générées (`images/pattes/`) n'y sont pas ;
   - `chat-de-bureau-2.7.5-complet.zip` : tout le dossier versionné, planches comprises.

   Aucune archive ne contient ce que la construction produit (`node_modules`, paquet Electron, installeur) : on le refait avec `npm install` puis `npm run construire` dans `windows/`.

Dans les deux cas, coller d'abord le **prompt de démarrage** ci-dessous.

## Ce que la nouvelle IA ne pourra pas faire seule

- **Tester sur Windows.** Tout tourne sous Linux (Chromium, Electron sous Xvfb). Seuls Alexis et Lilou voient le vrai résultat.
- **Publier la page publique et la page de téléchargement.** Elles appartiennent au compte Claude d'Alexis. Une session Claude ouverte avec ce compte les republie avec l'outil d'artifacts ; une autre IA prépare les fichiers et les donne à Alexis.
- **Toucher au PC de Lilou ou d'Alexis.** L'installeur se lance à la main, depuis la page de téléchargement (`05`).

## Ordre de lecture

| Fichier | Contenu | Quand le lire |
|---|---|---|
| `00-COMMENCER-ICI.md` | Ce fichier, et le prompt de démarrage. | D'abord. |
| `01-PROJET-ET-REGLES.md` | Les personnes, les deux façons d'utiliser l'application, **les règles qui ne se discutent pas**, la façon de répondre. | Avant toute modification. |
| `02-ARCHITECTURE.md` | Comment le code est fait : la page, le moteur de scènes, l'état enregistré, les stickers, l'application Windows et ses modes d'affichage. | Avant de coder. |
| `03-carte-du-code.md` | Chaque section et chaque fonction de `index.html`, avec son numéro de ligne (fabriqué par `carte_du_code.py`). | Pour trouver où modifier. |
| `04-IMAGES.md` | Les dessins par tenue, leurs cadres, les images attendues, les scripts d'images. | Dès qu'une image arrive. |
| `05-TESTER-CONSTRUIRE-PUBLIER.md` | Installer l'environnement, lancer les tests, les pièges, construire l'installeur, publier, la liste de contrôle d'une version. | Pour livrer. |
| `06-ETAT-ET-SUITE.md` | Ce qui est fait, ce qui attend une réponse ou un dessin, les défauts connus, les idées. | Pour savoir quoi faire ensuite. |
| `07-HISTORIQUE-DES-DEMANDES.md` | Les demandes, version par version, et les décisions prises. | Pour comprendre pourquoi le code est comme il est. |
| `../README.md` | Le détail de chaque version, les mesures, les tests. | En référence. |

## Attention : des fichiers réservés à Alexis

`stickers-alexis/LISEZ-MOI.md`, le dossier `stickers-alexis/planches/` et les images `page/img/sticker-*.png` (22 depuis la 2.5) sont **une surprise pour Lilou**. Elle ne doit pas les voir avant de les découvrir dans l'application. Une IA ne doit ni les montrer, ni les décrire, ni en citer les idées dans une conversation que Lilou peut lire. Si c'est Lilou qui écrit, ne pas ouvrir ces fichiers avec elle. Les messages peuvent venir de l'un ou de l'autre : ne rien supposer, et ne pas employer de pronom genré pour Lilou.

## Prompt de démarrage (à coller tel quel)

```text
Tu reprends le développement de « Chat de bureau » : Ramsès, un chat en pixel art qui vit en bas de l'écran Windows.
C'est un cadeau d'Alexis pour Lilou ; Ramsès est leur vrai chat. Version actuelle : 2.7.5 (16 décembre 2026).

Avant de modifier quoi que ce soit :
1. Lis, dans chat-de-bureau/passation/, les fichiers 00 à 07 dans l'ordre (ou PASSATION-COMPLETE.md, qui les réunit),
   puis le README.md du dossier chat-de-bureau/ en référence.
2. Respecte les règles de 01-PROJET-ET-REGLES.md. Les plus importantes :
   - que des prénoms (Alexis, Lilou, Ramsès) ; jamais d'adresse, de téléphone, de montant ni de mot de passe ;
   - humour bienveillant ; la bourse en clins d'œil seulement, jamais de conseil ;
   - le chat est muet : aucun son, seulement des bulles de bruits de chat ;
   - il ne gêne jamais le travail : les clics passent au travers, il se pousse ;
   - on n'utilise que les dessins existants : aucune pose de chat fabriquée par script ; s'il manque un dessin,
     dis lequel, avec son nom de fichier, son cadre et ce qu'il doit montrer ;
   - la fenêtre reste une bande sur toute la largeur du bas de l'écran ; l'accélération graphique reste coupée
     par défaut (seul le contrôle d'affichage la remet, en mode « carte ») ; garde le mode « découpé »,
     le dernier recours contre le fond noir et le voile gris ;
   - les phrases marquées prive: 1 restent hors de la page publique ;
   - les stickers dessinés par Alexis sont une surprise : ne montre et ne décris jamais leur contenu à Lilou.
3. Toute l'application est dans chat-de-bureau/page/index.html (un seul fichier) et ses images dans page/img/.
   La même page tourne dans l'application Windows (Electron, dossier windows/) et comme page publique
   installée depuis l'application Claude.

Pour chaque demande :
- reformule-la en une ou deux phrases et dis ce que tu vas toucher ;
- garde ce qui marche (en particulier la sieste seul dans son coin) ; pas de nouveau mécanisme complexe
  quand un correctif simple suffit ;
- si une consigne précise casserait quelque chose, dis-le avec la preuve et fais la variante sûre ;
- modifie le code, puis mets à jour le README (une section « Version X » en tête), la version
  (windows/app/package.json et la ligne « Application Windows autonome » du README) et les tests ;
- lance les tests (05-TESTER-CONSTRUIRE-PUBLIER.md), reconstruis l'installeur, régénère la carte du code
  (python3 passation/carte_du_code.py), mets à jour 06 et 07, puis python3 passation/assembler.py ;
- rends compte en français, phrases courtes : ce qui est fait, ce qui est vérifié, ce qui ne l'est pas
  (rien n'a jamais été testé sur un vrai PC Windows), ce qui manque ; envoie page/index.html,
  windows/app/main.js et windows/app/preload.js à la fin.

Réponds en français.
```


---

<!-- Début de 01-PROJET-ET-REGLES.md -->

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


---

<!-- Début de 02-ARCHITECTURE.md -->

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


---

<!-- Début de 03-carte-du-code.md -->

# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 8061e0b du 2026-12-16). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5746 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 284 | Feuille de style (CSS). |
| 285 à 423 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 424 à 5744 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 424 | Constantes, état global et utilitaires (début du script) | 61 |
| 615 | Scène et images | 16 |
| 728 | Transitions entre les images | 4 |
| 832 | Effets | 11 |
| 892 | Comportement autonome | 12 |
| 1044 | Cache-cache, masquer | 11 |
| 1165 | Réactions | 5 |
| 1207 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1578 | Objets : jouets, carton, visiteurs | 10 |
| 1628 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1804 | Carton (au naturel) | 9 |
| 1986 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2091 | Scènes du chat au naturel (1.7) | 4 |
| 2190 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2339 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2385 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 10 |
| 2566 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2606 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2644 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2899 | 2.0 : lancer la souris | 10 |
| 3112 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3229 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3473 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3504 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3659 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3699 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3737 | Ses petites phrases (1.8) | 24 |
| 4035 | Son rythme | 0 |
| 4040 | Pour qui, ses petites phrases | 3 |
| 4054 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4086 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4137 | Amitié et humeur (1.8) | 7 |
| 4180 | L'album, dans la page de réglages | 13 |
| 4329 | 2.6 : un sticker trouvé, en grand (la loupe) | 2 |
| 4367 | 2.6 : une image de tout l'album, à garder ou à envoyer | 1 |
| 4425 | 2.6 : passer l'album d'une installation de Ramsès à l'autre | 11 |
| 4511 | Pointeur | 51 |
| 5040 | Gestes sur le chat | 4 |
| 5152 | Menus | 4 |
| 5206 | Vitrine : garde-robe, réactions, transitions | 7 |
| 5361 | Mode bureau (application installée) | 23 |
| 5653 | Démarrage | 3 |

### Constantes, état global et utilitaires (début du script) (ligne 424)

| Ligne | Nom | Genre |
|---|---|---|
| 428 | `RM` | table / constante |
| 429 | `NOMS` | table / constante |
| 430 | `IDS` | table / constante |
| 431 | `NAT` | table / constante |
| 432 | `BASE` | table / constante |
| 433 | `posesDe()` | fonction fléchée |
| 435 | `EXTRA` | table / constante |
| 446 | `T4` | table / constante |
| 447 | `CYCLE` | table / constante |
| 452 | `pasDe()` | fonction fléchée |
| 455 | `BOUCHE` | table / constante |
| 456 | `EXTRA_NAT` | table / constante |
| 457 | `OUVRE` | table / constante |
| 458 | `COUCHE` | table / constante |
| 459 | `SOMMEIL` | table / constante |
| 460 | `FACE_G` | table / constante |
| 461 | `TAILLES` | table / constante |
| 462 | `OPTS` | table / constante |
| 464 | `lire()` | fonction fléchée |
| 467 | `ROLE` | table / constante |
| 468 | `APERCU` | table / constante |
| 477 | `photo()` | fonction fléchée |
| 478 | `partager()` | fonction |
| 485 | `sauver()` | fonction fléchée |
| 487 | `IM` | table / constante |
| 488 | `charge()` | fonction |
| 493 | `NEUVES` | table / constante |
| 499 | `neuve()` | fonction fléchée |
| 502 | `CROISSANT` | table / constante |
| 504 | `essai()` | fonction fléchée |
| 506 | `OPT` | table / constante |
| 507 | `aPose()` | fonction fléchée |
| 509 | `DE_FACE` | table / constante |
| 511 | `imgDe()` | fonction fléchée |
| 515 | `DX` | table / constante |
| 516 | `nez()` | fonction |
| 523 | `recaler()` | fonction |
| 533 | `caler()` | fonction |
| 550 | `voile()` | fonction |
| 555 | `revoile()` | fonction fléchée |
| 556 | `devoiler()` | fonction fléchée |
| 557 | `voiler()` | fonction fléchée |
| 560 | `PAUSE` | table / constante |
| 561 | `dPause()` | fonction fléchée |
| 574 | `tirage()` | fonction fléchée |
| 577 | `rnd()` | fonction fléchée |
| 578 | `pick()` | fonction fléchée |
| 579 | `u()` | fonction fléchée |
| 580 | `nat()` | fonction fléchée |
| 581 | `nuit()` | fonction fléchée |
| 590 | `largeurCoin()` | fonction fléchée |
| 591 | `gaucheB()` | fonction fléchée |
| 592 | `droiteB()` | fonction fléchée |
| 595 | `demiLarge()` | fonction |
| 600 | `clampX()` | fonction fléchée |
| 601 | `dansBande()` | fonction fléchée |
| 602 | `hauteur()` | fonction fléchée |
| 603 | `dire()` | fonction fléchée |
| 604 | `anim()` | fonction fléchée |
| 605 | `S()` | fonction fléchée |
| 609 | `deplacer()` | fonction |

### Scène et images (ligne 615)

| Ligne | Nom | Genre |
|---|---|---|
| 616 | `geo()` | fonction |
| 632 | `placer()` | fonction fléchée |
| 633 | `setImg()` | fonction |
| 645 | `majBouche()` | fonction |
| 655 | `couches()` | fonction |
| 656 | `arret()` | fonction |
| 658 | `varier()` | fonction |
| 666 | `CLIGNE` | table / constante |
| 667 | `CLIGNE2` | table / constante |
| 668 | `boucle()` | fonction |
| 701 | `cligner()` | fonction fléchée |
| 703 | `clignerLent()` | fonction async |
| 710 | `sendormir()` | fonction async |
| 720 | `respire()` | fonction |
| 721 | `versTenue()` | fonction |
| 726 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 728)

| Ligne | Nom | Genre |
|---|---|---|
| 729 | `transition()` | fonction |
| 741 | `TR` | table / constante |
| 818 | `attenteMs()` | fonction fléchée |
| 819 | `poser()` | fonction async |

### Effets (ligne 832)

| Ligne | Nom | Genre |
|---|---|---|
| 833 | `coller()` | fonction |
| 841 | `face()` | fonction fléchée |
| 842 | `zzz()` | fonction |
| 843 | `coeurs()` | fonction |
| 844 | `poussiere()` | fonction |
| 845 | `pouf()` | fonction |
| 853 | `paillettes()` | fonction |
| 862 | `pluie()` | fonction |
| 870 | `bulle()` | fonction |
| 878 | `effet()` | fonction |
| 884 | `finEffets()` | fonction |

### Comportement autonome (ligne 892)

| Ligne | Nom | Genre |
|---|---|---|
| 893 | `ACTS` | table / constante |
| 928 | `RYTHMES` | table / constante |
| 933 | `rythme()` | fonction fléchée |
| 934 | `CALMES` | table / constante |
| 936 | `MARCHE` | table / constante |
| 937 | `homeX()` | fonction fléchée |
| 938 | `cible()` | fonction |
| 946 | `choisir()` | fonction |
| 957 | `attendre()` | fonction |
| 964 | `marcher()` | fonction async |
| 988 | `agir()` | fonction async |
| 1029 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 1044)

| Ligne | Nom | Genre |
|---|---|---|
| 1045 | `sousBarre()` | fonction fléchée |
| 1047 | `plongeon()` | fonction async |
| 1060 | `bondir()` | fonction async |
| 1073 | `enfoncer()` | fonction |
| 1078 | `clignePeek()` | fonction |
| 1083 | `epier()` | fonction async |
| 1105 | `replonger()` | fonction async |
| 1109 | `cacheCache()` | fonction async |
| 1141 | `masquer()` | fonction async |
| 1151 | `montrer()` | fonction |
| 1163 | `basculer()` | fonction fléchée |

### Réactions (ligne 1165)

| Ligne | Nom | Genre |
|---|---|---|
| 1166 | `sursaut()` | fonction async |
| 1173 | `caresse()` | fonction async |
| 1186 | `suivre()` | fonction async |
| 1193 | `sieste()` | fonction async |
| 1200 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1207)

| Ligne | Nom | Genre |
|---|---|---|
| 1209 | `tenir()` | fonction fléchée |
| 1211 | `pendant()` | fonction |
| 1225 | `yeux()` | fonction async |
| 1231 | `SECOUE` | table / constante |
| 1233 | `lairDeRien()` | fonction async |
| 1240 | `piquer()` | fonction async |
| 1269 | `fixer()` | fonction async |
| 1303 | `folie()` | fonction async |
| 1333 | `eternuer()` | fonction async |
| 1354 | `tortiller()` | fonction async |
| 1364 | `bouder()` | fonction async |
| 1388 | `patte()` | fonction async |
| 1411 | `bondirSur()` | fonction async |
| 1431 | `chasse()` | fonction async |
| 1445 | `laser()` | fonction async |
| 1492 | `papillon()` | fonction async |
| 1550 | `bailler()` | fonction async |
| 1560 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1578)

| Ligne | Nom | Genre |
|---|---|---|
| 1579 | `OBJ` | table / constante |
| 1580 | `VISITABLE` | table / constante |
| 1583 | `objet()` | fonction |
| 1591 | `oter()` | fonction |
| 1592 | `ranger()` | fonction |
| 1598 | `regarder()` | fonction fléchée |
| 1600 | `courir()` | fonction |
| 1617 | `rouler()` | fonction |
| 1625 | `trembler()` | fonction fléchée |
| 1626 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1628)

| Ligne | Nom | Genre |
|---|---|---|
| 1629 | `LARG` | table / constante |
| 1631 | `lacher()` | fonction |
| 1639 | `prendre()` | fonction |
| 1642 | `sauter()` | fonction async |
| 1655 | `papier()` | fonction async |
| 1699 | `sourisJouet()` | fonction async |
| 1749 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1804)

| Ligne | Nom | Genre |
|---|---|---|
| 1805 | `CARTON` | table / constante |
| 1806 | `carton()` | fonction fléchée |
| 1809 | `cartonImages()` | fonction async |
| 1828 | `dansLeCarton()` | fonction async |
| 1881 | `CARTON_COUCHE` | table / constante |
| 1882 | `YEUX_ASSIS` | table / constante |
| 1883 | `fondre()` | fonction async |
| 1895 | `contreLeCarton()` | fonction async |
| 1918 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1986)

| Ligne | Nom | Genre |
|---|---|---|
| 1987 | `oiseau()` | fonction async |
| 2024 | `galoper()` | fonction async |
| 2041 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2091)

| Ligne | Nom | Genre |
|---|---|---|
| 2094 | `jouetVu()` | fonction |
| 2100 | `reclamer()` | fonction async |
| 2123 | `stylo()` | fonction async |
| 2164 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2190)

| Ligne | Nom | Genre |
|---|---|---|
| 2193 | `eclabousser()` | fonction |
| 2195 | `sautPoisson()` | fonction |
| 2213 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2339)

| Ligne | Nom | Genre |
|---|---|---|
| 2340 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2385)

| Ligne | Nom | Genre |
|---|---|---|
| 2404 | `ARBRE` | table / constante |
| 2410 | `SAUT_PLATEAU` | table / constante |
| 2411 | `SAUT_PANIER` | table / constante |
| 2413 | `TETE` | table / constante |
| 2415 | `ARBRE_ETAPES` | table / constante |
| 2416 | `etapesArbre()` | fonction |
| 2423 | `ARBRE_IM` | table / constante |
| 2424 | `arbrePret()` | fonction fléchée |
| 2425 | `hautArbre()` | fonction fléchée |
| 2427 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2566)

| Ligne | Nom | Genre |
|---|---|---|
| 2567 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2606)

| Ligne | Nom | Genre |
|---|---|---|
| 2607 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2644)

| Ligne | Nom | Genre |
|---|---|---|
| 2657 | `milieu()` | fonction fléchée |
| 2658 | `hautPause()` | fonction fléchée |
| 2659 | `percher()` | fonction |
| 2660 | `pretPause()` | fonction |
| 2661 | `etapeSuivante()` | fonction |
| 2666 | `lancerPause()` | fonction |
| 2671 | `descendre()` | fonction async |
| 2680 | `auMilieu()` | fonction async |
| 2689 | `monterPause()` | fonction async |
| 2714 | `battement()` | fonction |
| 2722 | `toc()` | fonction |
| 2727 | `reclamerPause()` | fonction async |
| 2768 | `insisterPause()` | fonction async |
| 2787 | `exigerPause()` | fonction async |
| 2822 | `ETAPES` | table / constante |
| 2824 | `pauseGagnee()` | fonction |
| 2836 | `rentrerPause()` | fonction async |
| 2851 | `pasMaintenant()` | fonction |
| 2866 | `arreterPause()` | fonction |
| 2872 | `clicPause()` | fonction |
| 2874 | `etatPause()` | fonction |
| 2876 | `PAS_REPRISE` | table / constante |
| 2877 | `suiviPause()` | fonction |
| 2887 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2899)

| Ligne | Nom | Genre |
|---|---|---|
| 2905 | `GRAVITE` | table / constante |
| 2906 | `OCCUPE` | table / constante |
| 2907 | `jouetLancable()` | fonction |
| 2915 | `finJouet()` | fonction |
| 2923 | `hautJouet()` | fonction fléchée |
| 2924 | `saisirJouet()` | fonction |
| 2961 | `lacherJouet()` | fonction |
| 2980 | `voler()` | fonction |
| 3022 | `rapporterJouet()` | fonction async |
| 3104 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3112)

| Ligne | Nom | Genre |
|---|---|---|
| 3113 | `grilleCoeur()` | fonction |
| 3124 | `coeurDessin()` | fonction async |
| 3168 | `repondu()` | fonction fléchée |
| 3169 | `clic()` | fonction |
| 3179 | `tenue()` | fonction async |
| 3188 | `habiller()` | fonction async |
| 3210 | `tenueSuivante()` | fonction fléchée |
| 3213 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3229)

| Ligne | Nom | Genre |
|---|---|---|
| 3230 | `LILOU` | table / constante |
| 3232 | `fr()` | fonction fléchée |
| 3233 | `alexis()` | fonction fléchée |
| 3234 | `deNom()` | fonction fléchée |
| 3237 | `STK` | table / constante |
| 3374 | `DESSINS_STK` | table / constante |
| 3375 | `DESSIN_Z` | table / constante |
| 3377 | `PALETTE` | table / constante |
| 3378 | `PIXELS` | table / constante |
| 3425 | `PIPS` | table / constante |
| 3428 | `pixels()` | fonction fléchée |
| 3429 | `DECO` | table / constante |
| 3432 | `stk()` | fonction fléchée |
| 3433 | `RAR` | table / constante |
| 3434 | `COEUR_IN` | table / constante |
| 3435 | `texteSticker()` | fonction |
| 3439 | `brille()` | fonction fléchée |
| 3440 | `srcSticker()` | fonction fléchée |
| 3441 | `htmlDeco()` | fonction fléchée |
| 3444 | `htmlSticker()` | fonction |
| 3457 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3473)

| Ligne | Nom | Genre |
|---|---|---|
| 3476 | `fete()` | fonction |
| 3480 | `dispo()` | fonction fléchée |
| 3482 | `tirer()` | fonction |
| 3492 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3504)

| Ligne | Nom | Genre |
|---|---|---|
| 3510 | `fileApporter()` | fonction fléchée |
| 3511 | `parTerre()` | fonction fléchée |
| 3512 | `enAttente()` | fonction fléchée |
| 3513 | `nomSticker()` | fonction fléchée |
| 3514 | `enfiler()` | fonction |
| 3516 | `PETITS` | table / constante |
| 3517 | `srcPetit()` | fonction |
| 3526 | `coinS()` | fonction fléchée |
| 3527 | `bordCoin()` | fonction fléchée |
| 3528 | `xParTerre()` | fonction fléchée |
| 3529 | `bParTerre()` | fonction fléchée |
| 3530 | `placeLibre()` | fonction |
| 3531 | `ELS_TERRE` | table / constante |
| 3532 | `creerParTerre()` | fonction |
| 3548 | `majParTerre()` | fonction |
| 3565 | `etiquette()` | fonction |
| 3576 | `ramasser()` | fonction |
| 3592 | `apporter()` | fonction async |
| 3631 | `annonce()` | fonction |
| 3643 | `debloquer()` | fonction |
| 3651 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3659)

| Ligne | Nom | Genre |
|---|---|---|
| 3667 | `JOUR` | table / constante |
| 3668 | `dJour()` | fonction fléchée |
| 3669 | `fileJour()` | fonction fléchée |
| 3673 | `avent()` | fonction |
| 3679 | `tirageDuJour()` | fonction |
| 3690 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3699)

| Ligne | Nom | Genre |
|---|---|---|
| 3701 | `MOTS` | table / constante |
| 3729 | `DATES_PERSO` | table / constante |
| 3730 | `datePerso()` | fonction fléchée |
| 3731 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3737)

| Ligne | Nom | Genre |
|---|---|---|
| 3745 | `THEMES` | table / constante |
| 3748 | `THEMES_OFF` | table / constante |
| 3749 | `PHRASES` | table / constante |
| 3857 | `MOMENTS` | table / constante |
| 3858 | `pourAlexis()` | fonction fléchée |
| 3859 | `prenomUtil()` | fonction fléchée |
| 3860 | `pourToi()` | fonction fléchée |
| 3861 | `theme()` | fonction fléchée |
| 3863 | `phraseOk()` | fonction |
| 3869 | `texteDe()` | fonction fléchée |
| 3870 | `cle()` | fonction fléchée |
| 3872 | `choisirPhrase()` | fonction |
| 3885 | `momentTexte()` | fonction |
| 3890 | `momentDuJour()` | fonction |
| 3899 | `surprise()` | fonction |
| 3906 | `parler()` | fonction |
| 3922 | `phrase()` | fonction async |
| 3948 | `SRC` | table / constante |
| 3956 | `tirageMot()` | fonction fléchée |
| 3957 | `lettre()` | fonction async |
| 3979 | `ouvrirLettre()` | fonction |
| 4002 | `fermerLettre()` | fonction |
| 4009 | `surUI()` | fonction fléchée |
| 4023 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4040)

| Ligne | Nom | Genre |
|---|---|---|
| 4041 | `majPour()` | fonction |
| 4051 | `phrasesReglage()` | fonction |
| 4052 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4054)

| Ligne | Nom | Genre |
|---|---|---|
| 4055 | `majEssais()` | fonction |
| 4066 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4086)

| Ligne | Nom | Genre |
|---|---|---|
| 4089 | `TROUVAILLE_MIN` | table / constante |
| 4090 | `jourDe()` | fonction fléchée |
| 4091 | `stats()` | fonction fléchée |
| 4092 | `VALEUR` | table / constante |
| 4094 | `UNITE` | table / constante |
| 4095 | `duree()` | fonction fléchée |
| 4096 | `progres()` | fonction |
| 4102 | `compter()` | fonction |
| 4103 | `paliers()` | fonction |
| 4127 | `trouvaillePrete()` | fonction fléchée |
| 4129 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4137)

| Ligne | Nom | Genre |
|---|---|---|
| 4139 | `NIVEAUX` | table / constante |
| 4141 | `amitie()` | fonction |
| 4149 | `majAmitie()` | fonction |
| 4157 | `HUMEURS` | table / constante |
| 4158 | `BOOST` | table / constante |
| 4159 | `humeur()` | fonction |
| 4170 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4180)

| Ligne | Nom | Genre |
|---|---|---|
| 4181 | `norm()` | fonction fléchée |
| 4182 | `MOIS` | table / constante |
| 4183 | `quand()` | fonction |
| 4189 | `VIA` | table / constante |
| 4191 | `obtenu()` | fonction |
| 4196 | `boutonImage()` | fonction fléchée |
| 4199 | `VUE` | table / constante |
| 4202 | `charger()` | fonction fléchée |
| 4203 | `dessinSticker()` | fonction async |
| 4272 | `imageSticker()` | fonction async |
| 4289 | `voirAttr()` | fonction fléchée |
| 4290 | `carte()` | fonction |
| 4296 | `majAlbum()` | fonction |

### 2.6 : un sticker trouvé, en grand (la loupe) (ligne 4329)

| Ligne | Nom | Genre |
|---|---|---|
| 4335 | `ouvrirLoupe()` | fonction |
| 4348 | `fermerLoupe()` | fonction |

### 2.6 : une image de tout l'album, à garder ou à envoyer (ligne 4367)

| Ligne | Nom | Genre |
|---|---|---|
| 4370 | `imageAlbum()` | fonction async |

### 2.6 : passer l'album d'une installation de Ramsès à l'autre (ligne 4425)

| Ligne | Nom | Genre |
|---|---|---|
| 4430 | `CODE_TETE` | table / constante |
| 4431 | `b64()` | fonction fléchée |
| 4432 | `deB64()` | fonction fléchée |
| 4433 | `passer()` | fonction fléchée |
| 4434 | `codeAlbum()` | fonction async |
| 4439 | `lireCode()` | fonction async |
| 4448 | `positif()` | fonction fléchée |
| 4449 | `UN_JOUR` | table / constante |
| 4451 | `STATS_LOCALES` | table / constante |
| 4454 | `fusionner()` | fonction |
| 4480 | `montrerTransfert()` | fonction |

### Pointeur (ligne 4511)

| Ligne | Nom | Genre |
|---|---|---|
| 4512 | `PRENANT` | table / constante |
| 4513 | `ALPHA` | table / constante |
| 4516 | `imagePrete()` | fonction fléchée |
| 4517 | `alphaDe()` | fonction |
| 4525 | `touche()` | fonction |
| 4541 | `dans()` | fonction |
| 4542 | `setIgnore()` | fonction |
| 4552 | `DECOUPE` | table / constante |
| 4556 | `GRILLE` | table / constante |
| 4557 | `MASQUES` | table / constante |
| 4558 | `lireAlpha()` | fonction |
| 4568 | `masqueDe()` | fonction |
| 4593 | `masqueImage()` | fonction |
| 4602 | `MASQUES_CANVAS` | table / constante |
| 4603 | `masqueCanvas()` | fonction |
| 4614 | `mul2()` | fonction fléchée |
| 4615 | `ANGLE` | table / constante |
| 4616 | `lineaire()` | fonction |
| 4634 | `SANS_FOND` | table / constante |
| 4635 | `sansFond()` | fonction fléchée |
| 4639 | `DEPASSE_NUL` | table / constante |
| 4640 | `nombresPx()` | fonction fléchée |
| 4641 | `depasse()` | fonction |
| 4653 | `plus()` | fonction fléchée |
| 4654 | `fois()` | fonction fléchée |
| 4656 | `dedans()` | fonction |
| 4664 | `rayons()` | fonction |
| 4672 | `retrait()` | fonction fléchée |
| 4675 | `polygone()` | fonction |
| 4691 | `pseudoCoins()` | fonction |
| 4716 | `clipPolygone()` | fonction |
| 4725 | `MASQUES_TEXTE` | table / constante |
| 4726 | `masqueTexte()` | fonction |
| 4759 | `MASQUES_TOURNES` | table / constante |
| 4760 | `masqueTourne()` | fonction |
| 4775 | `texteDirect()` | fonction fléchée |
| 4778 | `OPACITE_MIN` | table / constante |
| 4781 | `MV_MAX` | table / constante |
| 4785 | `TOL_DESSIN` | table / constante |
| 4786 | `ETAT_DECOUPE` | table / constante |
| 4788 | `formes()` | fonction |
| 4929 | `filtreSeul()` | fonction |
| 4930 | `DEPL` | table / constante |
| 4942 | `FORME_MAX` | table / constante |
| 4943 | `memesNombres()` | fonction fléchée |
| 4945 | `boucleDecoupe()` | fonction |
| 4974 | `etatDecoupe()` | fonction |
| 4975 | `demarrerDecoupe()` | fonction |
| 4981 | `activite()` | fonction |
| 4987 | `survol()` | fonction |
| 4992 | `curseur()` | fonction |

### Gestes sur le chat (ligne 5040)

| Ligne | Nom | Genre |
|---|---|---|
| 5042 | `remiseAZero()` | fonction |
| 5090 | `majPortage()` | fonction |
| 5102 | `lacherChat()` | fonction |
| 5132 | `chute()` | fonction async |

### Menus (ligne 5152)

| Ligne | Nom | Genre |
|---|---|---|
| 5153 | `modele()` | fonction |
| 5176 | `menuContextuel()` | fonction |
| 5180 | `menuHTML()` | fonction |
| 5202 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 5206)

| Ligne | Nom | Genre |
|---|---|---|
| 5207 | `majTenues()` | fonction |
| 5211 | `REACTIONS` | table / constante |
| 5264 | `RACCOURCI` | table / constante |
| 5266 | `auNaturel()` | fonction |
| 5270 | `majReactions()` | fonction |
| 5280 | `DEMOS` | table / constante |
| 5305 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 5361)

| Ligne | Nom | Genre |
|---|---|---|
| 5367 | `placerFenetre()` | fonction |
| 5383 | `sousDelai()` | fonction fléchée |
| 5384 | `presDe()` | fonction fléchée |
| 5385 | `placer1()` | fonction async |
| 5410 | `relireBornes()` | fonction async |
| 5416 | `verifierPlace()` | fonction async |
| 5433 | `echecPlace()` | fonction |
| 5441 | `etendre()` | fonction async |
| 5459 | `besoinFenetre()` | fonction |
| 5467 | `etatFenetre()` | fonction |
| 5477 | `surveillerFenetre()` | fonction |
| 5489 | `taille()` | fonction async |
| 5490 | `zone()` | fonction async |
| 5500 | `quitterBureau()` | fonction async |
| 5508 | `remettre()` | fonction async |
| 5519 | `icone()` | fonction |
| 5536 | `infobulle()` | fonction |
| 5541 | `majTray()` | fonction |
| 5546 | `transparenteOk()` | fonction fléchée |
| 5547 | `entrerBureau()` | fonction async |
| 5588 | `modeFenetre()` | fonction |
| 5626 | `initApp()` | fonction async |
| 5638 | `afficherInstall()` | fonction |

### Démarrage (ligne 5653)

| Ligne | Nom | Genre |
|---|---|---|
| 5654 | `demarrerChat()` | fonction |
| 5684 | `reglagesRecus()` | fonction |
| 5723 | `horloge()` | fonction fléchée |

## windows/app/main.js (654 lignes)

| Ligne | Nom | Genre |
|---|---|---|
| 49 | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |
| 58 | `demarrer()` | fonction |
| 71 | `liens()` | fonction |
| 90 | `creerChat()` | fonction |
| 136 | `montrer()` | fonction |
| 146 | `quandFormeRecue()` | fonction |
| 152 | `repeindre()` | fonction |
| 161 | `recreerChat()` | fonction |
| 169 | `verifierChat()` | fonction |
| 182 | `photoEcran()` | fonction |
| 197 | `pointsVides()` | fonction |
| 219 | `juger()` | fonction |
| 243 | `controler()` | fonction |
| 269 | `premiereFois()` | fonction |
| 276 | `demander()` | fonction |
| 290 | `signalerDecoupe()` | fonction |
| 300 | `recontroler()` | fonction |
| 311 | `noterControle()` | fonction |
| 323 | `relancer()` | fonction |
| 332 | `changerAffichage()` | fonction |
| 338 | `fondNoir()` | fonction |
| 347 | `texteDiagnostic()` | fonction |
| 368 | `copierDiagnostic()` | fonction |
| 386 | `ouvrirReglages()` | fonction |
| 403 | `retour()` | fonction |
| 421 | `ouvrirPhrases()` | fonction |
| 434 | `traduire()` | fonction |
| 444 | `menuParDefaut()` | fonction |
| 451 | `fenetre:options` | canal appelé par preload.js |
| 452 | `fenetre:setOptions` | canal appelé par preload.js |
| 460 | `fenetre:reglages` | canal appelé par preload.js |
| 461 | `fenetre:retour` | canal appelé par preload.js |
| 464 | `reglages:partager` | canal appelé par preload.js |
| 470 | `fenetre:ignorer` | canal appelé par preload.js |
| 484 | `fenetre:forme` | canal appelé par preload.js |
| 521 | `fenetre:bornes` | canal appelé par preload.js |
| 532 | `pointAvantTaille()` | fonction |
| 539 | `pointApresTaille()` | fonction |
| 558 | `poserBornes()` | fonction |
| 562 | `fenetre:setBornes` | canal appelé par preload.js |
| 574 | `fenetre:placer` | canal appelé par preload.js |
| 580 | `ecran:tous` | canal appelé par preload.js |
| 581 | `ecran:curseur` | canal appelé par preload.js |
| 582 | `menu:popup` | canal appelé par preload.js |
| 586 | `tray:set` | canal appelé par preload.js |
| 592 | `raccourci:ajouter` | canal appelé par preload.js |
| 597 | `raccourci:retirer` | canal appelé par preload.js |
| 598 | `app:icone` | canal appelé par preload.js |

## windows/app/preload.js (79 lignes)

Il expose `window.claude.use('desktop')`, la même interface que l'application Claude. Fonctions fournies à la page :

| Ligne | Fonction de la page | Canal Electron |
|---|---|---|
| 39 | `window.getOptions` | `fenetre:options` |
| 40 | `window.setOptions` | `fenetre:setOptions` |
| 41 | `window.setIgnoreMouseEvents` | `fenetre:ignorer` |
| 42 | `window.getBounds` | `fenetre:bornes` |
| 43 | `window.setBounds` | `fenetre:setBornes` |
| 44 | `window.place` | `fenetre:placer` |
| 46 | `window.reglages` | `fenetre:reglages` |
| 47 | `window.retour` | `fenetre:retour` |
| 49 | `window.partager` | `reglages:partager` |
| 52 | `window.setShape` | `fenetre:forme` |
| 56 | `screen.getAllDisplays` | `ecran:tous` |
| 57 | `screen.getCursorScreenPoint` | `ecran:curseur` |
| 60 | `Menu.popup` | `menu:popup` |
| 63 | `tray.set` | `tray:set` |
| 66 | `globalShortcut.register` | `raccourci:ajouter` |
| 67 | `globalShortcut.unregisterAll` | `raccourci:retirer` |
| 74 | `app.dock.setIcon` | `app:icone` |


---

<!-- Début de 04-IMAGES.md -->

# Les images

**La règle :** on n'utilise que les dessins existants. Aucune pose du chat n'est fabriquée par script. S'il manque un dessin, on le dit à Alexis : nom de fichier, cadre, sens, ce qu'il doit montrer. Voir `01-PROJET-ET-REGLES.md`, règles 17 à 20.

## Le style

- **Ramsès dans l'application** : pixel art, trait de contour sombre, ragdoll seal point (crème, masque, oreilles et queue brun foncé, yeux bleus, pattes blanches). Hauteur assis : environ 216 px dans le dessin.
- **Les stickers d'Alexis** (22 rangés en 2.5, d'autres à venir) : style différent, voulu par Lilou (kawaii, pas de pixel art, épais contour blanc). Ils ne servent qu'à l'album et aux livraisons, jamais aux poses du chat vivant.
- **Les objets** (accessoires des stickers, oiseau, souris, carton en calques de secours) : pixel art dessiné par script (`PIXELS` dans `index.html`, `images/accessoires/accessoires.py`). C'est admis : ce ne sont pas des poses du chat.

## Les dessins par tenue (`page/img/` : 145 images, dont 123 pour Ramsès et ses objets, et 22 stickers d'Alexis)

Nom de fichier : `<tenue>-<pose>.png`. Toutes les tenues ont `assis`, `marche`, `pain` et `dort`, leurs variantes d'yeux (`assis-mi`, `assis-ferme`, `assis-surpris`, `pain-mi`, `pain-ferme`) et leur marche dessinée.

| Tenue | Marche | Autres poses |
|---|---|---|
| `naturel` | `4t1`, `4t2`, `4t3` (300 × 201), jouées 4t3 → 4t2 → 4t1 ; `marche` = copie de `4t1` | `allonge`, `attaque`, `baille`, `bond`, `boule`, `cache` (+ `-mi`, `-ferme`), `coucou`, `dort-rond`, `dos`, `etire`, `etire-croissant`, `grimpe-1`, `grimpe-2`, `pain`, `petrit-1`, `petrit-2`, `saut-monte`, `saut-prepare`, `tete`, `toilette`, `ventre`, `ventre-ancien` |
| `roi` | `4t1` à `4t3` (300 × 202), même ordre que le naturel | — |
| `astronaute` | `4t1` à `4t4` | — |
| `dino` | `4t1` à `4t4` | — |
| `sorcier` | `4t1` à `4t4` | — |
| `requin` | `marche`, `marche2`, `marche3`, `marche4` (sa planche) | — |

Les costumes n'ont pas les poses de scène du naturel : `versTenue()` les remplace par `assis` ou `dort`.

Autres images : l'arbre à chat (`arbre-vide`, `arbre-griffe-1`, `-2`, `arbre-plateau`, `arbre-jouet`, `arbre-regarde`, `arbre-toilette`, `arbre-dort`, 353 × 700, même cadre ; `arbre-sticker`), le carton (`carton-vide`, `-saut`, `-oreilles`, `-tete`, même cadre ; `carton-couche` ; `carton-fond` et `carton-devant`, calques de secours), les jouets (`jouet-souris-verte`, `jouet-souris-rose`, `jouet-papier`, `jouet-plume` ; `jouet`, poisson de secours), l'oiseau (`oiseau-1`, `-2`, `-pose`) et la souris (`souris-1`, `-2`).

## Cadres de référence

| Image | Cadre (px) | Remarque |
|---|---|---|
| `naturel-assis` | 192 × 216 | Référence de taille de tête. Mêmes cadres pour ses variantes d'yeux. |
| `naturel-pain` | 221 × 161 | `petrit-1` et `petrit-2` ont exactement ce cadre et ce dessin ; seules les pattes avant changent. |
| `naturel-marche`, `naturel-4t1` à `4t3` | 300 × 201 | La marche est recalée au chargement sur le nez de `marche`. |
| `naturel-coucou` | 184 × 232 | |
| `naturel-cache` | 207 × 118 | Caché derrière la barre des tâches. |
| `naturel-baille` | 192 × 211 | De face, comme `assis`. |
| `naturel-attaque`, `naturel-bond` | 291 × 160, 300 × 194 | Vers la droite. |
| `naturel-saut-prepare`, `naturel-saut-monte` | 301 × 159, 300 × 226 | Arbre à chat. |
| `naturel-grimpe-1`, `-2` | 159 × 261 | Même échelle que l'arbre (échelle 1). Inutilisées depuis la 2.7.1 (il saute d'un étage à l'autre) ; gardées dans `img/`. |
| `arbre-*` | 353 × 700 | Le bas du cadre est le sol ; Ramsès arrive par la droite. |
| `carton-*` | 279 × 301 | Chat et carton dessinés ensemble. |

## Le sens des dessins

| Sens | Poses | Effet dans le code |
|---|---|---|
| Vers la droite | marche, `attaque`, `bond`, `saut-*` (liste `OPT` ; `grimpe-*` en est sortie en 2.7.1) | Retournées quand il va à gauche. |
| Tête à gauche | `boule`, `allonge`, `ventre`, `etire`, `dort`, `toilette`, `tete` (liste `FACE_G`) | Retournées quand il va à droite. |
| De face | `assis`, `coucou`, `pain`, `baille`, `petrit-1`, `petrit-2` (liste `DE_FACE` pour les trois dernières) | Jamais retournées (sauf `coucou` et `pain` si `forceFlip`). |

## Les dessins attendus (le code est prêt)

Il suffit de les déposer dans `page/img/` avec ce nom : la page les prend s'ils sont là, et garde l'image de secours sinon.

| Fichier | Ce qu'il doit montrer | Sens | En attendant |
|---|---|---|---|
| `naturel-porte.png` | Porté par la peau du cou : de face, yeux ronds, pattes qui pendent. Le haut de l'image est la prise. | De face | `naturel-assis-surpris`, puis l'air blasé (`assis-mi`). |
| `naturel-peur.png` | Sursaut devant la souris, poils hérissés. | Vers la droite | `assis-surpris`. |
| `naturel-course-1.png`, `naturel-course-2.png` | Galop, les deux en alternance (il faut les deux). Fuite devant la souris, course vers la souris lancée. | Vers la droite | Il marche vite. |
| `naturel-cache-peur.png` | Caché derrière la barre des tâches en tremblant. Même cadrage que `naturel-cache.png` (207 × 118). | De face | `naturel-cache`. |
| `naturel-assis-mi`, `-ferme`, `-surpris`, `naturel-pain-mi`, `-ferme` | Les yeux redessinés à la main (« lot 5 »), mêmes cadres que `assis` (192 × 216) et `pain` (221 × 161). | De face | Les versions dérivées par `clignement.py` et `surpris.py`. |
| `sticker-<id>.png` | Les stickers dessinés par Alexis (surprise). Passent par `images/stickers.py`. | — | Les stickers actuels (dessin et accessoires, ou texte). |

## Les scripts d'images (`images/`)

Python 3 et Pillow ; numpy pour certains. Lancer depuis `chat-de-bureau/`. Lire les fichiers reçus avec `python3 -I`.

| Script | Ce qu'il fait |
|---|---|
| `yeux.py` | Repère les yeux par leur bleu (sert aux deux suivants). Boîtes à la main dans `MAIN` quand il se trompe (`roi-pain`). |
| `clignement.py [tenues]` | Yeux mi-clos et fermés (`-mi`, `-ferme`) pour `assis`, `pain` et `cache`. Écrit dans `images/sortie/` : relire, puis copier dans `page/img/`. |
| `surpris.py [tenues]` | Yeux écarquillés (`assis-surpris`). Même fonctionnement. |
| `petrissage.py` | 2.4. Recadre les deux images de pétrissage reçues (221 × 162) au cadre de `pain` (221 × 161), alignées en haut. |
| `stickers.py` | 2.4. Découpe une planche de stickers sur fond blanc : retire le fond et l'ombre, garde les blancs intérieurs, rattache les paillettes, pose un contour blanc, écrit `page/img/sticker-<id>.png` (400 px de haut) et met à jour `DESSINS_STK`. `--liste` : les 118 identifiants et comment chacun se gagne. `planche.png` seul : un aperçu numéroté dans `images/sortie/`. `planche.png id1 - id3` : la découpe (`-` saute un dessin). `--retirer id`. 2.5 : reconnaît seul une planche sur fond coloré (crème), avec bandeau, cadre et décorations : repérage en pleine résolution, contour blanc de la planche gardé (liseré gris retiré), décorations laissées. Écrit des PNG en palette de 256 couleurs (environ 45 Ko). Utilisé sur les deux planches d'Alexis du 13 décembre 2026. |
| `sorcier.py` | 2.2. Efface un trait brun de 2 px dans `sorcier-assis`. Relançable. |
| `arbre_apercu.py` | 2.2. Relève l'aperçu GIF de l'arbre à chat (positions image par image). |
| `arbre_grimpe.py` | 2.2.1. Vérifie la montée le long du poteau sur une planche. Sans objet depuis la 2.7.1 (plus de montée). |
| `arbre_sticker.py` | 2.2. Recadre le panier d'`arbre-dort` pour le sticker « Sieste perchée ». |
| `carton.py` | 2.1. Tire `carton-couche.png` de la planche du carton. |
| `marche4.py`, `recolore.py` | Découper une planche de marche en 4 temps et la caler ; ramener le bleu d'un costume. Pour une nouvelle tenue seulement (méthode et prompt dans le README, « Ajouter une marche en 4 temps »). |
| `planches.py` | Découpe les planches du 8 décembre en dessins numérotés (en attente d'une décision de style). |
| `accessoires/accessoires.py` | Les objets en pixel art (calques du carton, poisson, oiseau, souris). |
| `pattes/` | Archive de la génération des marches (1.1). Plus utilisée : toutes les tenues ont leur marche dessinée. |

## Intégrer un dessin reçu : la méthode

1. Le ranger tel quel, daté, dans `images/recus/` (ou `images/planches/` pour une planche).
2. Mesurer son cadre et le comparer à la pose voisine : même taille de tête (écart entre les yeux, hauteur des oreilles), mêmes couleurs, même costume. Le comparer à l'écran, à côté des autres poses.
3. S'il diffère d'un détail mesurable (une ligne de trop, un trait parasite), le corriger par un script versionné dans `images/`, sans redessiner, et le dire.
4. S'il ne peut pas être joué (taille différente, style différent), ne pas l'intégrer : expliquer pourquoi et ce qu'il faudrait.
5. Le déposer dans `page/img/` sous le nom attendu, l'ajouter à `NEUVES` s'il est nouveau, et le brancher dans la scène.
6. Vérifier dans l'aperçu et dans Electron, à 100 %, 125 % et 150 %, dans les deux coins (le dessin est retourné dans l'un d'eux).
7. Mettre à jour le tableau « Les dessins de Lilou » du README et ce fichier.


---

<!-- Début de 05-TESTER-CONSTRUIRE-PUBLIER.md -->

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


---

<!-- Début de 06-ETAT-ET-SUITE.md -->

# État au 16 décembre 2026, et suite

## Où en est l'application

- **Version 2.7.5** du 15 décembre 2026 (finie le 16), branche `claude/new-session-2h59nf` (le commit est le dernier qui touche `page/` ; voir `03-carte-du-code.md`). La 2.7 (14 décembre) : contrôle de l'affichage et mode découpé contre le fond noir. La 2.7.1 : dans l'arbre à chat, il saute d'un étage à l'autre. La 2.7.2 : le fond noir repris de A à Z, cause par cause (tableau dans le README) ; question posée quand le contrôle ne tranche pas ; raccourci « Chat de bureau (si fond noir) ». La 2.7.3 : plus de résidu gris ou noir en découpé (changement de taille, ombres, marges, élargissement, bulle qui disparaît, liseré des dessins), fenêtre invisible quand la scène est vide, menu Affichage renommé (tableau dans le README) ; lâché loin de son coin, la bande redescend dès qu'il touche le sol au lieu de rester plein écran toute sa marche ; filet de sécurité : fenêtre plus haute que la bande sans raison, place redemandée sans condition (2 s au lieu de 54 s mesurées). La 2.7.4 ne touche que `main.js` (six défauts signalés, tableau dans le README) : plus aucun `setOpacity` (scène vide : fenêtre cachée par `hide()`, puis forme, `showInactive()`, forme), un point avant et un point après chaque `setBounds()`, encadré de `setResizable()`, fond seulement en découpé, tolérance de 6 px, verrou rendu avant de relancer, contrôle après la première vraie forme, `setOptions` en découpé ; « Remettre Ramsès sur le bureau » remontre la fenêtre cachée. La 2.7.5 (voile gris sur un portable Windows 11 Intel + NVIDIA, et déplacements bizarres ; tableau dans le README) : `juger()` voit un voile uniforme sur toute la bande et le juge « noir » (donc carte, puis découpé) ; DirectComposition coupée sans la carte graphique ; plus de `type: 'toolbar'` ; `backgroundMaterial: 'none'` seulement en découpé ; forme posée après `showInactive()`. Page : `deplacer()` (plus d'image à l'ancienne place après un saut, un dérapage, une roulade), dérapage et roulade bornés par `clampX()`, `poser('tete')` attendu, une marche qui commence part du premier pas, mouvements de la souris lus par le seul sondage (`mousemove` ne sert plus qu'aux clics), zone morte de 16 px.
- **Installeur** reconstruit en 2.7.5 le 16 décembre 2026 (`windows/livrables/Installer Chat de bureau.exe`, 118 973 500 octets, version 2.7.5 relue sur le `.exe`, `main.js` et page du paquet identiques aux sources) et livré. Les installeurs 2.7.0 à 2.7.2 avaient été livrés le 14 décembre, la 2.7.3 et la 2.7.4 le 15.
- **Lien de téléchargement** : page privée du compte d'Alexis, « Télécharger Chat de bureau » (https://claude.ai/artifact/Nqb3E9TMTbim8Yov21Mzbu, `windows/telechargement.py`, voir `05`), republiée en 2.7.5 le 16 décembre 2026 (version `1797382073-1160`, zip de 118 973 654 octets en quatre parties). Testée en local, pas sur claude.ai. Les parties des versions précédentes (2.7.1 à 2.7.4) restent dans ses assets.
- **Page publique** republiée en 2.7.5 le 16 décembre 2026 (version `1797382109-0a49`, `index.html` seul, sans les lignes `prive: 1`). Les correctifs de déplacement de la 2.7.5 y servent aussi ; le code du mode découpé y est présent mais ne sert jamais en ligne ; le correctif du thème sombre sert aussi quand la page est installée depuis l'application Claude.
- **Tests** du 16 décembre 2026 en 2.7.5 : page (67), 2.0 (24), 2.6 (30), fenêtre (13), pause (22), robustesse (tout OK), Electron à 100 %, 125 % et 150 % (22 chacun), transparence (3), sans échec ; affichage, toutes sections : 138 OK et 1 échec (section 6 à 150 % : Ramsès a bougé ou cligné pendant les six essais de photo ; relancée seule, elle passe). Deux échecs des premiers passages venaient du test : `deplacer()` invisible de Playwright (fonction `async` dans un bloc, devenue ordinaire) ; rappel de pause jamais parti dans Electron, parce que la souris de Playwright ne bouge pas le pointeur X, seul compté depuis la 2.7.5 (le test le bouge maintenant). Les tests tournent avec `TZ=Asia/Tokyo` : avant 6 h, heure de Paris, il n'y a pas encore de stickers du jour. Pas relancé : `test-endurance.js`.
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
| Le fond noir et le voile gris sur le PC de Lilou, avec la 2.7.5 | Son retour : le noir et le voile gris ont-ils disparu ? Dans quel mode l'application s'est-elle arrêtée (dernière ligne du menu « Affichage ») ? Ramsès bouge-t-il encore par à-coups ? La bande apparaît-elle dans Alt+Tab (plus de `type: 'toolbar'`) ? La question « Voyez-vous un fond noir autour de Ramsès ? » s'est-elle affichée, et quelle réponse ? Sinon, le texte de « Copier le diagnostic d'affichage » (menu de l'icône près de l'horloge, « Affichage »). | Lilou ou Alexis | Installeur autonome (réponse du 14 décembre 2026). La 2.7.2 cherche seule le bon mode, demande quand elle ne peut pas juger, et le raccourci « Chat de bureau (si fond noir) » force le découpé. |

## Défauts connus et limites

| Défaut | Cause | État |
|---|---|---|
| Fond noir sur toute la fenêtre de l'installeur, sur le PC de Lilou (signalé le 14 décembre 2026) | Windows ne mélange pas la fenêtre transparente au bureau, même sans accélération graphique. Cause exacte inconnue (pilote, carte graphique, réglage de Windows) : pas de diagnostic de son PC. | 2.7 : contrôle de l'écran au lancement, passage seul à « carte » puis à « découpé » (fenêtre opaque taillée à la forme de Ramsès, qui ne dépend plus de la transparence). Vérifié seulement sous Linux, sans compositeur. Attend le retour de Lilou. |
| Voile gris translucide sur toute la bande, au bord haut net (signalé le 15 décembre 2026, portable Windows 11, Intel + NVIDIA RTX, avec une vidéo) | Inconnue : pas reproductible sous Linux. Pistes fermées en 2.7.5 : DirectComposition (coupée sans la carte graphique), style « fenêtre d'outil » (`type: 'toolbar'`, retiré). | 2.7.5 : `juger()` le voit (60 % des points vides voilés dans le même sens) et le juge « noir » : l'application passe seule en carte, puis en découpé, où rien n'est dessiné hors de Ramsès. Pas vérifié sous Windows. Une bande qui s'éclaircit ou s'assombrit d'un coup entre les deux photos (diaporama de fond d'écran, veilleuse de nuit) serait jugée « noir » à tort : l'application finirait en découpé, qui marche aussi. |
| Liseré gris en mode découpé | La forme suit le dessin en pixels entiers de la page, que Windows agrandit (125 %, 150 %) ; ce qui dépasse est peint en gris foncé (`#2a2522`). | 2.7.3 : moins d'un pixel d'écran en moyenne à l'arrêt (bandes de 1 px, bord arrondi au plus près), au plus 16 px devant Ramsès quand il court. Seulement en mode découpé. |
| Fenêtre cachée en découpé quand la scène est vide (2.7.4) | Depuis la 2.7.4, `main.js` cache la fenêtre (`hide()`) au lieu de `setOpacity(0)` (retiré : il rendait la fenêtre « superposée » sous Windows). Elle revient avec la première vraie forme : la page doit donc continuer de tourner fenêtre cachée. Sous Linux, oui (`backgroundThrottling: false` : 60 images/s, page « visible »). | Pas vérifié sur Windows. Si Ramsès ne revient pas après Alt+Maj+C : menu de l'icône › « Remettre Ramsès sur le bureau » remontre la fenêtre (réduite à son point) et la page repart. Si c'est le cas, ne plus cacher la fenêtre : le point unique suffit à la vider. |
| `setResizable(true)` le temps de `setBounds()` (2.7.4) | Demandé contre un bogue d'Electron sous Windows à 125 % et 150 % (fenêtre non redimensionnable qui dérive ou garde sa taille). Sous Windows, une fenêtre redimensionnable sans cadre peut recevoir un instant le style `WS_THICKFRAME`. | Pas vérifié sur Windows. Si un cadre ou une ombre clignote autour de la bande quand elle change de taille (arbre à chat, Ramsès porté), retirer les deux `setResizable` de `poserBornes()`. |
| Fond noir et bandeau gris dans l'application Claude, sur le PC de Lilou | Le noir est peint par l'application Claude (accélération graphique, cartes Intel + NVIDIA). Le bandeau vient de l'application Claude, parce que la page est publiée depuis le compte d'Alexis. | Pas réparable depuis la page. Solution : l'installeur autonome. |
| Contrôle Electron intermittent (« zone droite en roi ») | Après un changement de zone et de tenue d'un coup, la boîte du dessin dépasse de 7 px pendant 0,1 s. Les images de marche du roi ont 10 px transparents à droite. | Non reproduit dans Chromium (17 essais). À surveiller. |
| La montée dans l'arbre est courte (environ 55 px à l'écran) | Le poteau des images (168 px) est plus court que Ramsès étiré (232 px). | Limite des dessins ; il faudrait un arbre au poteau plus haut. |
| Jamais testé sur un vrai PC Windows | Les tests tournent sous Linux. | Clics traversants, icône près de l'horloge, page dans l'application Claude : vérifiés seulement avec une fausse API. Le contrôle de l'écran (capture du bureau) et la fenêtre découpée (2.7) : vérifiés seulement sous Linux (X11). |
| `.exe` non signé | Pas de certificat. | Avertissement de Windows au premier lancement. |
| Deux albums séparés | L'installeur et la page dans l'application Claude ont chacun leur stockage. | Depuis la 2.6, un code les fait passer de l'un à l'autre (« Copier mon album », « Reprendre un album ») : les deux s'additionnent. Ce n'est pas une synchronisation : un sticker gagné ensuite d'un côté n'arrive pas tout seul de l'autre. |
| Mouvements de la souris lus toutes les 90 ms (2.7.5) | Depuis la 2.7.5, seul le sondage du pointeur fait réagir Ramsès (deux lectures mélangées le faisaient réagir de travers). | Une caresse très rapide peut passer inaperçue. Les clics, eux, restent suivis à chaque mouvement (`survol()`). |
| La bande peut apparaître dans Alt+Tab (2.7.5) | `type: 'toolbar'` retiré (style « fenêtre d'outil » de Windows), piste du voile gris. | Pas vérifié sous Windows. Si c'est gênant et que le voile n'en venait pas, le remettre. |
| Quatre phrases d'Alexis parlent encore de gamelle | La scène est retirée (2.2), pas ses phrases. | Gardées : ce sont ses mots. |

## Si le noir ou le voile reste sur le PC de Lilou

À faire dans cet ordre, sans rien coder d'abord :

1. **Demander le diagnostic** : menu de l'icône près de l'horloge, « Affichage », « Copier le diagnostic d'affichage », puis coller le texte. Il donne la version, le mode choisi, le dernier contrôle (part de points d'une couleur, part de points voilés), les cartes graphiques et les écrans, sans nom ni dossier.
2. **Demander quel mode est coché** dans le menu « Affichage ». En découpé, rien n'est dessiné hors de Ramsès : un voile qui reste sur toute la bande ne viendrait alors pas de cette fenêtre.
3. **Vérifier qu'une autre fenêtre ne se superpose pas.** Piste non vérifiée : la vidéo du 15 décembre montre l'application Claude ouverte. Si la page est aussi installée depuis l'application Claude (fenêtre flottante), sa propre bande en bas de l'écran peut s'afficher en même temps, sur fond noir ou gris (voir « Fond noir et bandeau gris dans l'application Claude »). Demander de la fermer et de ne garder que l'application autonome.
4. Seulement ensuite, toucher au code, en suivant la règle 25 (pas de nouveau mécanisme complexe).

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

La prochaine version sera la **2.8** (ou 2.7.6 pour une correction seule). Suivre la liste de contrôle de `05-TESTER-CONSTRUIRE-PUBLIER.md`, puis mettre à jour ce fichier.


---

<!-- Début de 07-HISTORIQUE-DES-DEMANDES.md -->

# Historique des demandes et des décisions

Le détail de chaque version (mesures, tests, captures) est dans `README.md`. Ici : qui a demandé quoi, et ce qui a été décidé. Les dates sont celles de 2026.

| Version | Date | Commit | Demande | Décisions et conséquences |
|---|---|---|---|---|
| 1.0 | 6 déc. | `bca4d6d` | Un chat en pixel art qui vit dans le coin de l'écran Windows (page installée depuis l'application Claude), puis une application Windows autonome. | Huit tenues au départ (naturel, astronaute, requin, dino, sorcier, grenouille, fantôme, ourson). Application Electron construite depuis Linux, installeur NSIS sans droits administrateur. Les sources sont gardées dans `chat-de-bureau/`, sur cette branche. |
| 1.1 | 6 déc. | `6bdaf8c`, `6971d25` | Une vraie marche en 4 temps sur tous les costumes, comme la planche du requin : « ça, c'était parfait, il faut le garder ». Pelote, carton, visiteurs rares, rappel de pause, cœur du triple-clic. | Une 2e image de marche fabriquée par script est **rejetée** : chaque image doit correspondre au chat (même costume, mêmes couleurs). |
| 1.2, 1.2.1 | 7 déc. | `ac7295a`, `ed98d34` | Des bulles en bruits de chat. Puis : « aucun son, juste des bulles de dialogue si tu veux ». Ses vrais jouets à la place de la pelote. | **Chat muet** pour de bon. Premiers dessins de Lilou (marches, sommeil en boule, jouets, carton). |
| 1.3 | 7 déc. | `2ac74d8` | « Plein d'autres animations et idées. » | Tout passe par les yeux, les poses et le mouvement, avec les seuls dessins existants. Les poses manquantes sont demandées à Lilou ; le code les prend dès qu'elles arrivent. |
| 1.4 | 7 déc. | `0d30853` | Des easter eggs sur le couple, une boîte cadeau pleine de stickers (« elle adore ça »). | Paquet du jour, album de Lilou, secrets, lettres d'Alexis. Textes écrits sans connaître leurs blagues ; dates personnelles demandées, jamais reçues. |
| 1.5 | 7 déc. | `3e44afd` | Des stickers gagnés à l'usage. | Trouvailles et paliers. |
| 1.6 | 7 déc. | `752cffa` | Les dessins des lots 6 et 7 de Lilou. | Attaque, bond, bâillement, pétrissage, croissant, ventre plus fin. Lilou hésite : « Les dessins à l'essai », réglables. Alexis installe la 1.6 : « tout fonctionne bien ». |
| 1.7 | 7 déc. | `c30c15e` | Un chat plus calme (« il agit constamment »). Se concentrer sur le naturel. Des stickers à débloquer par des actions, avec un texte qui dit comment. Supprimer tous les textes sauf le cœur et les bulles ; mettre ses phrases dans les lettres, rares. Une pose « porté par la peau du cou ». Des clins d'œil à ce que Lilou aime. | Rythme calme par défaut, 38 exploits, lettres d'Alexis environ toutes les demi-heures. Porté : `assis-surpris` en attendant `naturel-porte`. |
| 1.8 | 7 déc. | `2974436`, `3054180` | Le cahier des charges complet d'Alexis (« Ramsès, le chat de bureau ») : phrases par thème, mini-jeux, album avec raretés, Avent, amitié, humeurs. Que des prénoms, aucune donnée sensible, humour bienveillant, bourse en clins d'œil, ne jamais gêner le travail. | Intégré à l'existant (pas refait). Réglage « Pour qui ». Chat toujours muet. Phrases rares, partagées avec les lettres. Un montant retiré d'une phrase, « ta femme » remplacé par « Lilou ». Phrases `prive: 1` hors de la page publique. |
| 1.9 | 8 déc. | `f908105`, `82719c2` | Nouvelle marche du naturel en 3 dessins de Lilou ; une tenue « roi » ; retirer grenouille, fantôme et ourson. Réponses : « l'empalée » au féminin, les trois lettres privées aussi en ligne. | Marche jouée 4t3 → 4t2 → 4t1 (dans l'ordre 1-2-3, les pattes glissent ; pour revenir : `T3`). Sirène abandonnée. |
| 1.9.1 | 8 déc. | `aa329d7` | Fond noir sur le PC de Lilou. | Défaut de carte graphique (Electron n° 40515) : **accélération graphique coupée** dans `main.js`. Test `test-transparence.js`. |
| — | 8 déc. | `8ad929c`, `ae4fe87` | Cinq planches de poses (ChatGPT) pour de nouvelles émotions. | Leur chat est d'un autre style. Question posée sur le style ; **rien d'intégré** sans réponse. Prompt pour redessiner dans le style actuel. |
| 1.9.2 | 9 déc. | `b34909c` | Trois nouveaux mots d'Alexis dans les lettres. | Ajoutés à `MOTS`. |
| 2.0 | 9 déc. | `8c03bfc` | Le porter partout ; plus de chat penché après le lâcher ; ne plus disparaître en ouvrant les réglages ; stickers apportés dans la gueule ; arbre à chat ; souris à lancer ; sorcier assis ; Noël décoché. Règles : « Il faut utiliser les images existantes. S'il en manque une, dis-moi laquelle » ; la sieste dans son coin, « c'est parfait ». | Réglages dans une fenêtre à part. Plein écran pendant la prise et le lancer. |
| 2.1 | 9 déc. | `90fb8de`, `f694989` | Planches de l'arbre à chat et du carton, envoyées sans un mot. | Intégrées ; vignettes injouables signalées (Ramsès dessiné plus petit). |
| 2.2 | 9 déc. | `234b2e3`, `f43f076` | Ramsès coupé sur les côtés et invisible en coin gauche sur le PC de Lilou ; retour accepté à une fenêtre sur tout le bas de l'écran. « Je n'aime pas quand il mange sa gamelle. » Huit images de l'arbre et un GIF de référence. | **Fenêtre sur toute la largeur, qui ne bouge plus de côté.** Gamelle retirée. Ramsès jamais invisible (`voile`). Réglages partagés par l'application. Étapes de l'arbre au hasard. |
| 2.2.1 | 9 déc. | `b970f3c` | Montée le long du poteau (deux images d'Alexis). Un carré noir de 750 × 750 px au lancement sur le PC de Lilou. | La page vérifie la place réelle de la fenêtre et n'affiche jamais Ramsès dans une fenêtre mal placée. Test `test-fenetre.js`. Question : quelle application Lilou lance-t-elle ? |
| 2.3 | 10 déc. | `f21a2f1` | Un rappel de pause « plus insistant, comme un vrai chat qui m'embête ». | Trois étapes espacées de 5 min (il réclame, il s'allonge au milieu de l'écran, il tape l'écran). Seule exception voulue à « ne jamais gêner ». Sticker « Pause méritée » (43 exploits). |
| 2.4 | 10 déc. | `6029080` | Nouveaux dessins du pétrissage (couché en pain). Les stickers du jour un par un, dans sa gueule, plus de paquet au lancement. De vrais stickers kawaii dessinés par Alexis, en surprise ; remplacer toutes les pastilles de texte par des dessins. Fond noir et bandeau gris dans l'application Claude, sur le PC de Lilou, avec son compte. | Pétrissage recadré à 161 px (images reçues en 162). Stickers du jour étalés dans la journée. `images/stickers.py` et `DESSINS_STK` prêts, dos de carte « Surprise ». Fond noir : peint par l'application Claude, pas réparable par la page ; installeur recommandé. |
| 2.5 | 13 déc. | `8755242` | Deux planches de stickers d'Alexis à ajouter (« voilà des stickers à ajouter », puis une seconde planche). | 22 stickers rangés : 20 à la place de stickers de l'album au thème proche, 2 nouveaux dans la collection. `stickers.py` découpe les planches sur fond crème décoré. Trois écarts avec les goûts notés de Lilou, signalés à Alexis (détail dans `stickers-alexis/`). Dos aussi pour les paliers dessinés pas encore gagnés. |
| 2.6 | 14 déc. | `3bff2c1` | « Cherche de nouvelles idées d'améliorations pour l'app et mets-toi dessus. » | Trois idées faites sans attendre de dessin. « Copier mon album » et « Reprendre un album » : un code qui fait passer l'album d'un Ramsès à l'autre, les deux albums s'additionnent. La loupe : un sticker trouvé en grand, qui penche vers le pointeur, jamais un sticker pas gagné. « Une image de tout l'album » : un PNG des stickers trouvés. Processeur mesuré (environ 2 %, rien à alléger). Test « stickers ramassés » fiabilisé. Test `test-v26.js`. |
| 2.7 | 14 déc. | `48e1763` | « Retravailler sur les problèmes d'affichage de l'app sur le PC de Lilou et trouver une solution durable. » Lilou utilise l'installeur autonome ; le fond noir couvre toute la fenêtre, pas seulement le tour du chat. | La transparence ne dépend pas que de l'accélération graphique : elle demande que Windows mélange la fenêtre au bureau. Trois modes d'affichage (normal, carte, **découpé** : fenêtre opaque taillée à la forme de Ramsès). Au lancement, l'application regarde l'écran et passe seule au mode suivant si elle voit du noir ; le résultat est gardé jusqu'à la prochaine version d'Electron. Menu « Affichage » (choix, « Il y a un fond noir », diagnostic à copier). Correcteur d'orthographe coupé : il téléchargeait un dictionnaire. Test `test-affichage.js` (écrans virtuels avec et sans compositeur). Pas vérifié sur un vrai PC Windows. |
| 2.7.1 | 14 déc. | `56e23cb` | « Pour l'arbre à chat, il faut que le chat saute d'un étage à l'autre sans grimper au poteau. » | La montée de la 2.2.1 est retirée : du plateau, il saute dans le panier (`saut-monte`), comme sur l'aperçu GIF. La descente reste un seul bond jusqu'au sol. Les images `naturel-grimpe-1` et `-2` restent dans `img/`, inutilisées. |
| 2.7.2 | 14 déc. | `3abcc10` | « Sur le PC Windows de Lilou, l'application (2.7.1) affiche un grand fond noir opaque sur toute la zone de la fenêtre […] Analyse et corrige tout de A à Z », avec quatre causes déjà repérées dans la page et un audit de `main.js` et `preload.js` demandé. | Chaque cause vérifiée (tableau dans le README) : `setShape([])` n'était jamais appelé (pas la cause) ; masque vide gardé pour toujours et fonds transparents modernes : confirmés et corrigés ; thème sombre : pas reproduit, corrigé par précaution. Côté Electron : un contrôle « indécis » laissait le fond noir (question posée désormais), clics arrêtés avant que la page soit prête, `--affichage=` oublié, découpé noir sans message, rien après une veille. Raccourci « Chat de bureau (si fond noir) ». Six nouvelles parties dans `test-affichage.js`. Rien d'essayé sur Windows. |
| 2.7.3 | 15 déc. | `ab20f60`, `3807712` | « Suite aux correctifs de la 2.7.2, corrige ces derniers points dans `page/index.html` et `windows/app/main.js` pour éviter tout résidu de fond noir sur le PC de Lilou » : flash noir à l'agrandissement, ombres et traînées en découpé, marge `p` et élargissement `mv`, DPI 125/150 %, fenêtre invisible quand la scène est vide, menu de repli près de l'horloge ; puis tests à 125 % et 150 % et installeur. | Tous les points confirmés, sauf le DPI (pas de double mise à l'échelle, contrôlé par le nouveau test). Forme d'avant oubliée à chaque changement de taille, et gardée seulement pour les morceaux encore là ; `main.js` met un point pendant le changement de taille et écarte une forme de l'ancienne taille. Plus d'ombres en découpé, plus de marge fixe (découpe au plus près, y compris la pointe des bulles), élargissement ≤ 16 px, bandes d'environ 1 px, bord des dessins arrondi au plus près. `setOpacity` à vide : rend la fenêtre « superposée » sous Windows, à surveiller. Trouvé par un échec du test à 150 % : lâché loin de son coin, la fenêtre restait plein écran toute sa marche du retour ; la bande redescend maintenant dès qu'il touche le sol. Un autre échec à 150 % (bande « bloquée ») venait du test : le pointeur immobile de Xvfb lâchait Ramsès avant le geste ; il est écarté. Au passage, filet de sécurité : fenêtre plus haute que la bande sans raison, place redemandée sans condition (2 s au lieu de 54 s mesurées), et file des placements jamais bloquée (3 s au plus par appel à Electron). Section 10 de `test-affichage.js`. Rien d'essayé sur Windows. |
| 2.7.4 | 15 déc. | `4b8b062` à `37726ac` | « Voici les bugs précis trouvés dans `windows/app/main.js` (2.7.3) qui peuvent provoquer le fond noir ou faire échouer le changement de mode sous Windows. Corrige-les tous proprement » : six points (`setOpacity` en découpé, `setShape` après `showInactive()` et `setBounds()`, `backgroundColor` en transparent, `setBounds()` à 125/150 % et tolérance, verrou de `relancer()`, contrôle avant la première forme et `setOptions`), puis tests et installeur. | Les six faits comme demandés. Choix laissé ouvert par la demande : pendant un changement de taille, un point dans les anciennes bornes plutôt que `hide()` (pas de clignotement à chaque geste). Une seule fonction montre la fenêtre du chat (`montrer()`). Vérifié avant : la page tourne encore fenêtre cachée (sous Linux). Ajouté : le contrôle dit « indécis » si la scène est vide, et « Remettre Ramsès sur le bureau » remontre la fenêtre cachée (secours si la page s'arrêtait fenêtre cachée sous Windows). Deux défauts du test trouvés en route (Ramsès reparti dans l'arbre avant le rappel de pause ; « rentré à pied » jugé trop tôt), corrigés. `setResizable` à surveiller sous Windows. Rien d'essayé sur Windows. |
| 2.7.5 | 15 déc. | `e928f4c` à `c6ce0ec` | Sur un PC portable Windows 11 (Intel et NVIDIA RTX) : « un voile gris semi-transparent avec une ligne horizontale nette » sur toute la bande, que le contrôle juge « ok » ; « Ramsès se déplace bizarrement et bugue ». Une vidéo de 3,8 s. Trois messages ; le dernier, recollé, fait foi : correctifs précis dans `main.js` et la page, « sans ajouter de nouveau mécanisme complexe », un test du voile `rgba(0,0,0,0.12)`, tous les tests, l'installeur. | Cause du voile non trouvée (pas reproductible sous Linux). `juger()` voit un voile (« noir », puis carte, puis découpé). DirectComposition coupée sans la carte graphique ; plus de `type: 'toolbar'`. Page : `deplacer()`, `clampX()`, `poser('tete')` attendu, premier pas, sondage seul, zone morte de 16 px. Écarts voulus et expliqués : `backgroundMaterial` seulement en découpé (en transparent, il remet les marges DWM à 0 : fond noir), `mousemove` gardé pour les clics, pas remis à zéro seulement quand une marche commence, règle du voile assouplie (un canal à 0 ne peut pas baisser). La partie découpé de la page était déjà faite en 2.7.3. |
| — | 11 déc. | — | Les documents de passation pour faire travailler une autre IA. | Ce dossier `passation/`, `AGENTS.md` et l'archive zip. |
| — | 16 déc. | (ce commit) | « Fais-moi un document de passation complet pour une autre IA. » | Dossier `passation/` remis à jour pour la 2.7.5 (règles 25 à 30, pièges des tests, que faire si le voile reste). `assembler.py` réunit 00 à 07 dans `PASSATION-COMPLETE.md`. Deux archives zip : allégée (sans les planches d'origine) et complète. |
