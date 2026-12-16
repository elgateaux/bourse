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
