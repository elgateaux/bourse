# Direction artistique « Cartel »

Une vidéo d'expo doit ressembler à une belle salle de musée, pas à une publicité. Le style
« Cartel » emprunte au musée ses trois signes : le **mur coloré** sur lequel on accroche l'œuvre,
le **cartel** (la petite étiquette ivoire à côté du tableau) et le **regard** qui s'approche d'un
détail. L'énergie vient du rythme, de la voix et des couleurs prélevées dans les œuvres, jamais
d'effets criards.

## Format

- 1080 × 1920, 30 images par seconde, 30 à 45 secondes.
- Zone sûre : rien d'important dans les 220 px du haut, les 380 px du bas et les 130 px de droite.
  Marge gauche de 90 px pour les textes.

## Palette

| Rôle | Valeur | Usage |
|---|---|---|
| Papier | `#F3EEE4` (ivoire) | cartels, plan « infos » |
| Encre | `#1C1A17` (noir chaud) | texte sur papier |
| Nuit | `#121013` | plan de fin |
| Mur | prélevé dans l'œuvre, **saturation ~30 %, luminosité ~20 %** | fond derrière chaque œuvre |
| Accent | prélevé dans les tons vifs de l'œuvre, **saturation ~75 %, luminosité ~65 %** | mots-clés, filet du cartel, pastille, volet de transition |

`construire.mjs` prélève ces couleurs tout seul (`plan.json` les montre). Regarde-les comme un
commissaire d'exposition, et remplace-les dans `expo.json` (`"mur"`, `"accent"` par plan) quand
elles sont ternes ou toutes pareilles. Nuancier de murs qui marchent :

| Mur | Valeur | Pour |
|---|---|---|
| Bleu nuit | `hsl(222 30% 20%)` | portraits, tons chauds, ocres |
| Bleu de Prusse | `hsl(200 32% 19%)` | impressionnistes, couchers de soleil |
| Vert salon | `hsl(150 26% 17%)` | paysages, scènes de plein air, rouges |
| Bordeaux | `hsl(352 36% 19%)` | scènes de foule, peinture d'histoire, ors |
| Terre d'ombre | `hsl(30 28% 18%)` | photographie noir et blanc, dessins |
| Gris de lin | `hsl(40 8% 24%)` | art contemporain, sculpture |

Règle : le mur **complète** l'œuvre (souvent la teinte opposée, sombre), l'accent **en sort**
(le soleil de Monet, le châle rouge de Courbet). Deux œuvres voisines n'ont jamais le même mur.

## Typographies (Google Fonts, chargées par HyperFrames)

- **Cormorant Garamond** : titres, accroche, titres d'œuvres, mots-clés. En italique pour la
  voix « parlée » (accroche, appel de fin), en romain 600 pour le titre de l'expo.
- **Instrument Sans** : sous-titres (600, 58 px), noms d'artistes en capitales espacées
  (`letter-spacing: 0.2em`), libellés.
- Jamais plus de deux familles. Pas de capitales sur une phrase entière, sauf les petits libellés.

## Les six gestes

Durées et courbes sont celles de `construire.mjs` ; elles se règlent là, pas plan par plan.

1. **Le lent travelling.** Toute image bouge, lentement : zoom de 1,14 à 1,02 sur 2,4 s
   (`power2.out`). Une image fixe à l'écran plus d'une seconde paraît morte.
2. **Le rideau.** L'œuvre apparaît par une ouverture verticale depuis son centre
   (`clip-path: inset(50% 0 50% 0)` → 0, 0,95 s, `expo.inOut`), comme une porte qui s'ouvre sur la salle.
3. **Le cartel.** L'étiquette ivoire glisse depuis la gauche 0,7 s après l'œuvre (0,8 s,
   `power3.out`) : artiste en capitales, titre en italique, année, lieu.
4. **La loupe.** Dans la seconde moitié du plan, la caméra s'approche du détail choisi
   (zoom ×2 à ×2,6) pendant que le cartel s'efface. C'est le geste « regardez ça » de la voix.
5. **Le volet de couleur.** Entre deux œuvres, un aplat de l'accent de l'œuvre suivante traverse
   l'écran de bas en haut (0,7 s). C'est la seule transition « franche » ; elle donne le tempo.
6. **Les mots qui s'allument.** Sous-titres de 2 à 4 mots ; chaque mot passe de 38 % à 100 %
   d'opacité quand il est prononcé ; les mots-clés sont en Cormorant italique, couleur accent.

## Les blocs du mode sans voix

Sans voix, le texte et les formes portent le récit. Toujours au service d'une anecdote vraie.

7. **Le texte cinétique.** Chaque ligne monte derrière un masque (`yPercent` 115 → 0, 0,8 s,
   `power4.out`, décalage 0,09 s), puis sort par le haut quand le groupe suivant arrive.
   Cormorant 74 px ; 104 px pour l'accroche (`"grand": true`).
8. **Le compteur.** Une date ou une mesure défile jusqu'à sa valeur (1,4 s, `power2.out`) :
   « 1911 → 1913 », « 0 → 7,16 m ».
9. **L'échelle.** L'œuvre est dessinée à l'échelle, ses cotes se tracent (`scaleX`/`scaleY`,
   1 s, `expo.inOut`) et une silhouette de 1,70 m ou une feuille A4 en pointillés donne la
   mesure. Pour les très grandes et les très petites œuvres.
10. **Le cadre vide.** L'œuvre quitte le mur vers le haut (0,9 s, `power3.in`) et laisse son
    contour en pointillés et ses deux clous ; elle revient en 1,1 s (`expo.out`).
11. **Le titre lettre à lettre**, entre deux filets couleur accent qui se tracent.

## Rythme

- Un plan par phrase de la voix. Un plan d'œuvre dure 3 à 6 secondes ; au-delà de 6 s, découpe
  avec une loupe ou une vidéo de détail.
- La première image est déjà en mouvement et déjà belle : jamais de logo, jamais de noir.
- Le titre de l'expo arrive avant la 5e seconde.

## Ce qui est interdit

- Glitch, distorsion, effets « TikTok » (zoom brutal en rafale, tremblement, flash blanc).
- Filtre ou étalonnage sur une œuvre. On peut traiter une **vidéo de salle** (`/media-use`,
  recette « Natural Portrait » ou « Film Memory » au plus), jamais un tableau.
- Plus de deux transitions différentes dans une vidéo.
- Texte sur l'œuvre ailleurs que dans l'accroche, sur un voile sombre.
- Emojis dans l'image.
