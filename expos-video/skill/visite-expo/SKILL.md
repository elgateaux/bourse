---
name: visite-expo
description: "Transforme les photos, vidéos et le mémo vocal d'une visite d'exposition ou de musée (Paris, expos gratuites) en vidéo verticale 9:16 de 30 à 45 secondes, style « Cartel » : élégant, éditorial, couleurs prélevées dans les œuvres, sous-titres animés de la voix de l'autrice. Pour Reels, TikTok, Shorts. Déclencheurs : « vidéo d'expo », « présenter une exposition », « vidéo de musée », « /visite-expo »."
---

# Vidéo d'expo, style « Cartel »

Tu fabriques, dans HyperFrames, une vidéo verticale qui donne envie d'aller voir une exposition.
L'autrice visite des expos (souvent gratuites, à Paris), prend des photos et de courtes vidéos, et
enregistre un mémo vocal. Ta vidéo doit être **classe, digne d'un musée, et vibrante** : jamais
criarde, toujours rythmée.

Lis avant de commencer :
- `references/direction-artistique.md` : palette, typographies, grille, mouvements, ce qui est interdit ;
- `references/structure.md` : la structure en cinq temps et l'art du mémo vocal ;
- `references/droits-et-credits.md` : ce qu'on peut publier, et comment créditer.
`references/inspirations.md` explique d'où vient ce style ; lis-le si l'autrice demande « pourquoi ».

Pour la mécanique HyperFrames (attributs `data-*`, timeline GSAP, rendu), appuie-toi sur
`/hyperframes-core` et `/hyperframes-cli`. Ce skill fixe le style et l'enchaînement ; il ne
remplace pas ces règles.

## Ce que l'autrice fournit

1. **Les médias** : 4 à 8 photos d'œuvres (de face, sans reflet, l'œuvre entière) et, si possible,
   1 ou 2 vidéos de 3 à 6 secondes (une salle, un détail, son pas dans l'expo).
2. **Le mémo vocal** : 30 à 40 secondes, enregistré au calme après la visite (voir `structure.md`).
3. **Les infos** : nom de l'expo, lieu, adresse, métro, dates, horaires, prix, et le nom du compte.

S'il manque quelque chose, demande-le en une seule fois, avec la liste ci-dessus. Ne devine
jamais une date, un horaire ou un prix : demande, ou laisse le champ vide.

## Étapes

### 1. Projet
```bash
npx hyperframes init "videos/<expo-en-kebab-case>" --non-interactive --example=blank --resolution=portrait
```
Range les médias dans `oeuvres/` (photos, vidéos) et la voix à la racine du projet.
Copie `scripts/cartel.css`, `scripts/construire.mjs` et `scripts/musique.mjs` du skill dans
`scripts/` du projet.

### 2. Voix → texte minuté
```bash
npx hyperframes transcribe voix.m4a --language fr --model small
```
Relis `transcript.json` : corrige l'orthographe des noms propres (artistes, lieux) directement
dans le fichier, sans toucher aux temps. Convertis la voix en WAV si besoin
(`ffmpeg -i voix.m4a -ar 48000 voix.wav`).

### 3. Regarder les médias
Fais une planche contact (`ffmpeg ... tile`) ou lis chaque photo. Pour chaque œuvre, note :
l'artiste, le titre et l'année (cartel photographié, site du musée, ou demande à l'autrice) ;
le **détail** le plus fort (visage, main, soleil, texture) et ses coordonnées relatives
`x`, `y` entre 0 et 1 dans l'image. Ce détail nourrit la « loupe » et l'accroche.
Écarte les photos floues, de travers ou avec reflet : mieux vaut 4 belles images que 8 moyennes.

### 4. Écrire `expo.json`
Pars de `exemple/expo.json`. Les plans suivent la voix : chaque plan démarre sur une **ancre**,
les premiers mots de la phrase qui l'introduit, recopiés de `transcript.json`.
Types de plans : `accroche`, `titre`, `oeuvre`, `infos`, `fin` (voir `structure.md`).
`motsCles` liste 4 à 8 mots que les sous-titres mettent en valeur (noms d'artistes, « gratuit »,
le mot qui surprend). `accroche` est la phrase écrite en haut du premier plan : 6 mots au plus.

### 5. Musique
Préfère une vraie piste libre de droits : catalogue HyperFrames via `/media-use`, ou une piste
choisie par l'autrice. Ton : piano, cordes, jazz feutré, électro douce ; jamais de chanson à
paroles sous la voix. Faute de mieux : `node scripts/musique.mjs <durée> musique.wav -30`.
`volumeMusique` dans `expo.json` : 0,15 à 0,25 pour une vraie piste, ~0,5 pour la musique de secours.

### 6. Construire et contrôler
```bash
node scripts/construire.mjs .
npx hyperframes lint
npx hyperframes snapshot --frames 9 --no-end
```
`construire.mjs` écrit `index.html` et `plan.json` (minutage, couleurs de mur prélevées).
Lis la planche de `snapshot` et vérifie : aucun texte coupé ni hors zone sûre, chaque cartel
lisible, la loupe tombe bien sur le détail (sinon corrige `x`, `y`), les sous-titres ne cachent
pas l'œuvre, la durée est entre 30 et 45 secondes.

### 7. Rendu
```bash
npx hyperframes render -o renders/<expo>.mp4 --fps 30
```
Regarde le début (les 3 premières secondes décident de tout) et la fin. Livre le MP4 avec une
proposition de légende de publication (prompt `04-legende-publication.md`).

## Variante sans voix (motion design pur)

Quand l'autrice ne veut pas parler, la vidéo raconte avec du texte animé, calé sur la musique.
Pars de `exemple/expo-sans-voix.json` (le Louvre, 43 s) et ne crée pas de `transcript.json`.

- **Minutage en mesures** : `"tempo": 72` et, par plan, `"mesures": 1` à `2.5` (une mesure =
  3,33 s à 72 battements par minute). Les coupes tombent sur les temps forts de la musique ;
  génère la musique au même tempo (`musique.mjs` est à 72).
- **Une anecdote par œuvre**, en `textes` : 1 ou 2 groupes de 2 ou 3 lignes courtes, chacun avec
  son instant `t` (secondes depuis le début du plan). `*mot*` met un mot en italique couleur
  accent ; `[[1911|1913|0|]]` fait défiler un nombre (de, à, décimales, suffixe).
- **Les blocs de mouvement** (voir `direction-artistique.md`) : `echelle` (cotes + silhouette
  humaine ou feuille A4, pour les tailles étonnantes), `vide` (l'œuvre quitte le mur puis revient :
  vol, prêt, restauration), `plein` (sculpture ou photo de salle en plein cadre, lente remontée),
  `titreLettres` (titre qui monte lettre à lettre entre deux filets).
- **Chaque anecdote se vérifie** sur la notice du musée (pour le Louvre, le JSON de
  `collections.louvre.fr/ark:/53355/<id>.json` donne dimensions, dates, historique). Aucune
  anecdote de mémoire.

## Règles qui ne se discutent pas

- **L'œuvre d'abord.** Jamais de filtre, de glitch, de déformation ou de recadrage qui trahit une
  œuvre. On peut zoomer sur un détail, mais chaque œuvre apparaît au moins une fois en entier.
- **Le cartel est exact.** Artiste, titre, année vérifiés. Un doute : on demande ou on retire l'année.
- **Les infos pratiques sont exactes et datées.** Le prix « gratuit » se vérifie sur le site du lieu.
- **La voix de l'autrice est la vedette.** On ne la remplace pas par une voix de synthèse sans
  qu'elle le demande ; la musique reste nettement en dessous.
- **Zone sûre** : rien d'important dans les 220 px du haut, les 380 px du bas ni les 130 px de droite
  (boutons d'Instagram et de TikTok).
- **Crédits** dans le plan de fin quand une image ne vient pas de l'autrice.
