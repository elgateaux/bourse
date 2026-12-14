# Passation de « Chat de bureau » : commencer ici

Ce dossier permet à une autre IA, ou à une autre personne, de reprendre l'application sans rien perdre. Il est à jour à la **version 2.7.1 du 14 décembre 2026**.

## Le projet en cinq lignes

- **Ramsès** est un chat en pixel art qui vit en bas de l'écran Windows, au-dessus de la barre des tâches. Il réagit à la souris, fait des scènes et apporte des stickers.
- C'est un **cadeau d'Alexis pour Lilou**. Ramsès est leur vrai chat. Les dessins de Ramsès viennent de Lilou et d'Alexis.
- Toute l'application est **un seul fichier** : `page/index.html`, avec ses images dans `page/img/`.
- La même page tourne à **deux endroits** : l'application Windows autonome (Electron, installeur NSIS), et une page publique (« artifact ») qu'on installe depuis l'application Claude pour Windows.
- La documentation détaillée, version par version, est dans `README.md` (800 lignes). Ce dossier en tire l'essentiel et ajoute ce que le README ne dit pas.

## Ce qu'il faut donner à la nouvelle IA

Deux possibilités :

1. **Une IA qui travaille sur un dépôt Git** (agent de code) : le dépôt GitHub `elgateaux/bourse`, branche `claude/new-session-2h59nf`, dossier `chat-de-bureau/`. Le reste du dépôt (analyses boursières) n'a rien à voir avec l'application : n'y rien toucher.
2. **Une IA de conversation** : l'archive `chat-de-bureau-2.4-passation.zip` (environ 12 Mo). Elle contient ce dossier, le README, tout le code, les 123 images de l'application, les scripts et les tests, plus `PASSATION-COMPLETE.md`, les fichiers 00 à 07 réunis en un seul (pratique quand on ne peut joindre qu'un fichier). Les anciennes planches de dessins (`planches/`, `images/planches/`) et l'archive des marches générées (`images/pattes/`) n'y sont pas : elles sont dans `chat-de-bureau-2.4-complet.zip` (environ 47 Mo), qui contient tout le dossier versionné. Aucune des deux ne contient les fichiers produits par la construction (`node_modules`, paquet Electron, installeur) : on les refait avec `npm install` puis `npm run construire`.

Dans les deux cas, coller d'abord le **prompt de démarrage** ci-dessous.

## Ordre de lecture

| Fichier | Contenu | Quand le lire |
|---|---|---|
| `00-COMMENCER-ICI.md` | Ce fichier, et le prompt de démarrage. | D'abord. |
| `01-PROJET-ET-REGLES.md` | Les personnes, les deux façons d'utiliser l'application, **les règles qui ne se discutent pas**, la façon de répondre. | Avant toute modification. |
| `02-ARCHITECTURE.md` | Comment le code est fait : la page, le moteur de scènes, l'état enregistré, les stickers, l'application Windows. | Avant de coder. |
| `03-CARTE-DU-CODE.md` | Chaque section et chaque fonction de `index.html`, avec son numéro de ligne (généré par script). | Pour trouver où modifier. |
| `04-IMAGES.md` | Les dessins par tenue, leurs cadres, les images attendues, les scripts d'images. | Dès qu'une image arrive. |
| `05-TESTER-CONSTRUIRE-PUBLIER.md` | Installer l'environnement, lancer les tests, construire l'installeur, publier la page, la liste de contrôle d'une version. | Pour livrer. |
| `06-ETAT-ET-SUITE.md` | Ce qui est fait, ce qui attend une réponse ou un dessin, les défauts connus, les idées. | Pour savoir quoi faire ensuite. |
| `07-HISTORIQUE-DES-DEMANDES.md` | Les demandes, version par version, et les décisions prises. | Pour comprendre pourquoi le code est comme il est. |
| `../README.md` | Le détail de chaque version, les mesures, les tests. | En référence. |

## Attention : un fichier réservé à Alexis

`stickers-alexis/LISEZ-MOI.md`, le dossier `stickers-alexis/planches/` et les futures images `page/img/sticker-*.png` sont **une surprise pour Lilou**. Elle ne doit pas les voir avant de les découvrir dans l'application. Une IA ne doit ni les montrer, ni les décrire, ni en citer les idées dans une conversation que Lilou peut lire. Si c'est Lilou qui écrit, ne pas ouvrir ce fichier avec elle.

## Prompt de démarrage (à coller tel quel)

```text
Tu reprends le développement de « Chat de bureau » : Ramsès, un chat en pixel art qui vit en bas de l'écran Windows.
C'est un cadeau d'Alexis pour Lilou ; Ramsès est leur vrai chat. Version actuelle : 2.7.1 (14 décembre 2026).

Avant de modifier quoi que ce soit :
1. Lis, dans chat-de-bureau/passation/, les fichiers 00 à 07 dans l'ordre, puis le README.md du dossier chat-de-bureau/.
2. Respecte les règles de 01-PROJET-ET-REGLES.md. Les plus importantes :
   - que des prénoms (Alexis, Lilou, Ramsès) ; jamais d'adresse, de téléphone, de montant ni de mot de passe ;
   - humour bienveillant ; la bourse en clins d'œil seulement, jamais de conseil ;
   - le chat est muet : aucun son, seulement des bulles de bruits de chat ;
   - il ne gêne jamais le travail : les clics passent au travers, il se pousse ;
   - on n'utilise que les dessins existants : aucune pose de chat fabriquée par script ; s'il manque un dessin,
     dis lequel, avec son nom de fichier, son cadre et ce qu'il doit montrer ;
   - la fenêtre reste une bande sur toute la largeur du bas de l'écran ; l'accélération graphique reste coupée
     par défaut (le contrôle d'affichage de la 2.7 ne la remet que s'il voit un fond noir sans elle) ;
   - les stickers dessinés par Alexis sont une surprise : ne montre et ne décris jamais leur contenu à Lilou.
3. Toute l'application est dans chat-de-bureau/page/index.html (un seul fichier) et ses images dans page/img/.
   La même page tourne dans l'application Windows (Electron, dossier windows/) et comme page publique
   installée depuis l'application Claude.

Pour chaque demande :
- reformule-la en une ou deux phrases et dis ce que tu vas toucher ;
- garde ce qui marche (en particulier la sieste seul dans son coin) ;
- modifie le code, puis mets à jour le README (une section « Version X » en tête), la version
  (windows/app/package.json et la 2e ligne du README) et les tests ;
- lance les tests (05-TESTER-CONSTRUIRE-PUBLIER.md), reconstruis l'installeur, régénère la carte du code
  (python3 passation/carte_du_code.py) et mets à jour 06-ETAT-ET-SUITE.md ;
- rends compte en français, phrases courtes : ce qui est fait, ce qui est vérifié, ce qui ne l'est pas
  (rien n'a jamais été testé sur un vrai PC Windows), ce qui manque.

Réponds en français.
```
