# Les stickers d'Alexis : mode d'emploi

**Pour Alexis seulement.** Lilou veut découvrir les nouveaux stickers dans l'application, pas avant. Ne lui montre ni ce
fichier, ni le dossier `planches/`, ni les images `page/img/sticker-*.png`. Dans l'album, un sticker dessiné qu'elle n'a
pas encore gagné ne montre que son dos (rayé rose, avec une empreinte de patte). Elle voit le dessin le jour où Ramsès le
lui apporte dans sa gueule. Un sticker qu'elle a déjà gagné change de dessin à la mise à jour suivante : la surprise est
dans l'album.

## Ce que Lilou aime, et ce qu'elle n'aime pas

- **Le style.** Kawaii, doux et rond, de vraies couleurs douces. Surtout pas de pixel art. Ce sont de vrais stickers
  découpés, avec un **épais contour blanc**.
- **Ramsès tel qu'il est.** Un ragdoll seal point : poils longs crème, masque, oreilles et queue brun foncé, yeux bleus,
  pattes blanches. Joins toujours une photo de lui au générateur (et, au besoin, `images/reference/ramses-modele.png`).
- **Des idées neuves.** Des poses et des situations qu'on ne le voit pas déjà faire dans l'application. Les idées plus
  bas sont des pistes : change-les librement.
- **Des rares vraiment spéciaux.** Holographiques, dorés, à paillettes, avec un décor ou un effet que les communs n'ont
  pas. L'application ajoute déjà un reflet et des paillettes qui scintillent sur les brillants et le doré, mais le
  dessin lui-même doit se distinguer : fond holographique arc-en-ciel, feuille d'or, ciel étoilé, galaxie, couronne...
- **Ce qu'elle n'aime pas : les mots.** Aucune phrase, aucun mot, aucune lettre, aucun chiffre sur un sticker. Les
  paliers (« 3 jours », « 100 caresses »...) se disent par le dessin : des objets qui s'accumulent, une plante qui
  pousse, une médaille bronze, argent, or puis holographique.

## La méthode, en cinq étapes

1. **Générer une planche** avec ChatGPT ou Gemini : 4 à 6 stickers par planche, sur fond blanc uni, avec une photo de
   Ramsès jointe. Le modèle de demande est plus bas. Refais la planche si Ramsès n'est pas reconnaissable.
2. **La ranger** dans `stickers-alexis/planches/`, en PNG, à la plus grande taille proposée, avec un nom daté :
   `2026-12-12_textes-1.png`.
3. **Voir comment l'outil la découpe**, depuis `chat-de-bureau/` :

   ```
   python3 -I images/stickers.py stickers-alexis/planches/2026-12-12_textes-1.png
   ```

   Il écrit `images/sortie/2026-12-12_textes-1-numeros.png`, où chaque sticker trouvé porte un numéro (ordre de lecture :
   de gauche à droite, ligne par ligne).
4. **Ranger les stickers** en donnant un id par numéro, dans l'ordre (« - » saute un sticker raté) :

   ```
   python3 -I images/stickers.py stickers-alexis/planches/2026-12-12_textes-1.png amour patapouf - mrrp prrr pause
   ```

   Chaque sticker devient `page/img/sticker-<id>.png` (400 px de haut, contour blanc régulier), et la liste
   `DESSINS_STK` de `page/index.html` est mise à jour. `python3 -I images/stickers.py --liste` montre tous les id, leur
   rareté et ceux qui sont déjà dessinés. `--retirer <id>` rend à un sticker son ancien dessin.
5. **Publier.** Le plus simple : demande à Claude « range la planche X : 1 = amour, 2 = patapouf... puis publie et
   reconstruis l'installeur ». Il vérifie le résultat, met à jour l'artefact et l'application Windows, et ne montre
   rien à Lilou.

### Ce qui aide la découpe

- Un fond **blanc uni**, sans texture ni dégradé, et rien sur les bords de la planche.
- Des stickers **bien espacés** (au moins un quart de sticker entre deux) et **de tailles proches**.
- Autour de chaque dessin, un **fin trait brun foncé**, puis le contour blanc. Sans ce trait, une patte blanche ou le
  crème très pâle du poitrail peut se confondre avec le fond.
- Une petite étoile ou un cœur détaché du dessin reste avec son sticker s'il est tout près ; l'outil le relie par du
  blanc, comme un vrai sticker découpé.
- Une ombre grise pâle autour des stickers n'est pas gênante : elle part avec le fond.

### Le modèle de demande

Les générateurs suivent mieux les consignes en anglais. Remplace la liste à la fin.

> A sheet of 6 kawaii die-cut stickers on a plain, pure white background. Every sticker shows the same cat, Ramsès,
> drawn from the attached photo: a ragdoll seal point cat with long cream fur, a dark brown mask, dark brown ears and
> tail, bright blue eyes and white paws. Soft, round, cute style with gentle colors and soft shading, not pixel art.
> Each sticker has a thin dark brown outline around the drawing, then a thick, even white border, like a real
> die-cut sticker. The stickers are well spaced, about the same size, and do not overlap. No text, no letters, no
> numbers anywhere. The six stickers: 1) ... 2) ... 3) ... 4) ... 5) ... 6) ...

Pour un sticker rare, ajoute à sa ligne : *holographic rainbow foil background inside the white border, sparkles*, ou
*shiny gold foil, golden glow, glitter*.

## L'ordre conseillé

`python3 -I images/stickers.py --liste` donne la liste complète (116 stickers). L'ordre conseillé commence par ceux qui
portent aujourd'hui du texte.

### 1. Les 30 stickers en texte (à remplacer en premier)

| id | Aujourd'hui | Piste de dessin |
|---|---|---|
| amour (brillant) | Alexis & Lilou | Ramsès blotti entre deux cœurs qui s'enlacent, fond holographique |
| patapouf | Gros patapouf | Ramsès tout rond, assis comme une brioche, le ventre en avant |
| mrrp | Mrrp ? | La tête penchée, une oreille en arrière, de petites ondes de son |
| prrr | Prrr... | Les yeux fermés, de petites vibrations ondulées tout autour |
| pause | Pause câlin | Couché en travers d'un clavier, une tasse de thé fumante à côté |
| atchoum | À tes souhaits | Un éternuement devant un pissenlit dont les graines s'envolent |
| kr | kr-kr-kr | Derrière une vitre, la mâchoire qui claque devant un oiseau dehors |
| artiste | L'artiste | Un béret, un pinceau dans la gueule, des empreintes de pattes en couleurs |
| noel (secret) | Joyeux Noël | Endormi dans une grande chaussette de Noël, au pied du sapin |
| nouvelan (secret) | Bonne année | Un chapeau de fête, des confettis et un feu d'artifice dans les yeux |
| valentin (secret) | Ma Valentine | Une rose dans la gueule, assis sur un gros cœur |
| complet (brillant) | Album complet | Assis sur une pile d'albums, une couronne de lauriers dorés, arc-en-ciel |

Les paliers vont par familles. Dans une famille, le même décor grandit d'un palier à l'autre ; le dernier est brillant.

| Famille | id, du premier au dernier | Piste de dessin |
|---|---|---|
| Jours ensemble | j3, j7, j30 (brillant), j100 (brillant) | Une pousse, une fleur, un arbre en fleurs, le même arbre sous un arc-en-ciel |
| Heures ensemble | h1, h10, h50 (brillant) | Un coussin, une pile de coussins, un trône de coussins en velours |
| Caresses | c10, c100, c500 (brillant) | Un petit cœur, une pluie de cœurs, Ramsès flottant sur un nuage de cœurs |
| Lettres d'Alexis | l5, l20 (brillant) | Couché sur une enveloppe à cachet en cœur ; sur une pile de lettres nouée d'un ruban doré |
| Amitié | a1, a3, a4 (brillant) | Une patte dans une main ; Ramsès porté dans les bras ; patte et main qui font un cœur |
| Premiers pas | s1, p7 | Fier, un sticker tout neuf dans la gueule ; sept petits stickers en éventail autour de lui |
| Sommeil | z8 | Endormi sous un croissant de lune, un bonnet de nuit, des étoiles |

### 2. La collection (31 stickers)

Ce sont les stickers du jour. Leurs noms peuvent rester, ou changer selon les dessins. Les rares (souris, astronaute,
dino, sorcier, tenue-roi, mystère, nothomb), les brillants (amour, rond, carton, requin) et le doré (roi) méritent le
plus de soin.

- **Communs** : assis (portrait dans un cadre de fleurs), coucou (la tête qui sort d'un sac en papier), tete (il renifle
  une fleur, le nez en l'air), toilette (dans une baignoire de mousse avec un canard), ventre (sur le dos dans un rayon
  de soleil), pain (en pain dans une corbeille de boulanger), dos (de dos, devant une fenêtre où il pleut), etire (une
  posture de yoga sur un tapis), allonge (de tout son long sur une étagère de livres), verte et rose (les deux souris
  jouets, en petits personnages dans une tasse), plume (il louche sur une plume), papier (une boulette de papier entre
  ses pattes, les yeux immenses), oiseau (l'oiseau perché sur sa tête, Ramsès outré), patapouf, mrrp, prrr et pause
  (voir plus haut), lecture (des lunettes rondes, un livre, une lampe de chevet).
- **Brillants** : rond (roulé en boule dans un bol, des étoiles autour), carton (son carton devenu fusée), requin (en
  costume de requin, sur une planche de surf dans une vague holographique).
- **Rares** : souris (Ramsès et la souris partagent un fromage), astronaute (il flotte dans l'espace près d'une planète
  en pelote de laine), dino (en costume de dino, dans une jungle), sorcier (un chaudron d'où montent des bulles
  étoilées), tenue-roi (sur un trône de coussins), mystere (une boîte d'où ne sortent que ses yeux bleus et des
  étoiles), nothomb (un grand chapeau noir, un livre et une tasse de thé).
- **Ultra-rare doré** : roi (couronné sur un coussin de velours, fond de feuille d'or à paillettes, rayons de lumière).

### 3. Les autres exploits (36 stickers)

Ils se gagnent par une action (la liste dit laquelle). Le dessin peut raconter cette action d'une façon nouvelle :
`chasseur` le montre fier avec un pointeur de souris entre les pattes, `metaphysique` fixe un petit fantôme de
poussière, `nuit` regarde la lune sur un rebord de fenêtre, etc. Les secrets (`coeur`, `bisou`) gardent leur mystère :
rien dans le dessin ne doit dire comment les gagner.

### 4. L'Avent (24 stickers)

Ils ne servent qu'en décembre : on peut les garder pour l'an prochain. Un objet de Noël par jour (le nom de chaque
sticker le donne), avec Ramsès dedans, dessous ou à côté.
