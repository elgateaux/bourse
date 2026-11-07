# Structure de la vidéo et du mémo vocal

## Les cinq temps (30 à 45 secondes)

| Temps | Durée | Type de plan | Ce qu'on voit | Ce qu'on entend |
|---|---|---|---|---|
| 1. Accroche | 2 à 4 s | `accroche` | le plus beau détail, plein écran, qui se dézoome ; une phrase écrite en haut | une promesse ou une surprise |
| 2. Titre | 2,5 à 4 s | `titre` | une œuvre encadrée, le nom de l'expo, le lieu, « Entrée libre » | « Bienvenue à… » |
| 3. Les œuvres | 3 à 5 × 4 s | `oeuvre` | une œuvre par plan, cartel, loupe sur un détail | une anecdote par œuvre |
| 4. Infos pratiques | 3 à 5 s | `infos` | où, métro, quand, prix | « C'est gratuit, jusqu'au… » |
| 5. Fin | 3 à 4 s | `fin` | appel à l'action, nom du compte, crédits | « Allez-y ! » |

La vidéo est réussie si on a envie d'y aller **avant** la 10e seconde, et si on sait **où et quand**
à la fin.

## Le mémo vocal : conseils à donner à l'autrice

- **Durée** : 30 à 40 secondes, soit 80 à 110 mots. Au-delà, on coupe.
- **Où** : au calme, après la visite (pas dans les salles), téléphone à 20 cm, dans une pièce avec
  des rideaux ou des coussins (moins d'écho). Format m4a ou mp3, peu importe.
- **Comment** : comme à une amie au téléphone. Sourire en parlant s'entend. Une phrase par idée.
- **La première phrase** est la plus importante : une surprise, un chiffre, un « vous saviez que… ».
  Exemples : « Un Monet, un Courbet, un Cézanne… et tout ça gratuitement. » ; « Ce tableau a fait
  scandale en 1857. » ; « Il a fallu cent séances de pose pour ce portrait. »
- **Une anecdote par œuvre**, pas une fiche Wikipédia : ce qu'on y voit, ce qui touche, ce qui
  étonne. Nommer l'artiste dans la phrase (« Chez Courbet… ») : ces mots servent d'ancres au montage.
- **Finir par l'invitation** : « C'est gratuit, jusqu'au 12 janvier. Allez-y ! »
- Recommencer sans hésiter : on garde la meilleure prise entière, on ne colle pas des morceaux.

Le prompt `prompts/02-ecrire-le-memo-vocal.md` aide à écrire ce texte à partir de notes.

## Les médias à rapporter de la visite

- **Chaque œuvre de face**, entière, droite, sans reflet (se décaler d'un pas si la vitre brille),
  sans flash (souvent interdit, et il écrase les couleurs). Puis **un détail** en gros plan.
- **Le cartel** de chaque œuvre en photo : c'est la source du titre et de l'année.
- **Deux vidéos de 5 secondes**, téléphone bien tenu, mouvement lent : l'entrée de l'expo,
  une salle, un pas vers un tableau. Elles se placent en plan `oeuvre` (une vidéo est acceptée
  comme `media`) ou en `accroche`.
- **L'affiche ou l'entrée** du lieu, pour le plan titre.
- Pas de visage de visiteurs reconnaissable sans leur accord.

## Ancres et minutage

`construire.mjs` cale chaque plan sur sa phrase : l'**ancre** est le début exact de la phrase,
recopié de `transcript.json` (« Chez Courbet », « Cézanne, lui »). Un plan sans ancre se place à
égale distance de ses voisins. Le plan d'accroche démarre à 0 ; le plan de fin dure
`dureeFin` secondes (3,2 par défaut) après la dernière parole. Le script refuse un plan de moins
de 1,2 s : choisis alors une ancre plus tôt ou retire un plan.
