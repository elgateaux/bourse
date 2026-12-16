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
