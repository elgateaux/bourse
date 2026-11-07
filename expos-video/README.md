# Vidéos d'expos · style « Cartel »

Un skill HyperFrames et des prompts pour transformer une visite d'exposition (photos, courtes
vidéos, mémo vocal) en vidéo verticale de 30 à 45 secondes, pour Instagram, TikTok et YouTube
Shorts. Le style est sobre et élégant, pensé pour les musées : murs colorés prélevés dans les
œuvres, cartels ivoire, regard qui s'approche des détails, sous-titres qui s'allument au rythme
de la voix.

Démonstration : [demo/demo_petit-palais.mp4](demo/demo_petit-palais.mp4), 30 secondes sur les
collections gratuites du Petit Palais (œuvres CC0 de Paris Musées, voix de synthèse à la place
du mémo vocal).

## Contenu

| Chemin | Rôle |
|---|---|
| `skill/visite-expo/SKILL.md` | le skill : étapes, règles, commandes HyperFrames |
| `skill/visite-expo/references/` | direction artistique, structure et mémo vocal, droits et crédits, inspirations |
| `skill/visite-expo/scripts/construire.mjs` | fabrique la composition (`index.html`) à partir de `expo.json`, de la voix transcrite et des médias |
| `skill/visite-expo/scripts/cartel.css` | la feuille de style du gabarit |
| `skill/visite-expo/scripts/musique.mjs` | musique de secours calculée (piano et cordes) |
| `skill/visite-expo/exemple/expo.json` | la fiche de la démo, à copier pour chaque nouvelle expo |
| `prompts/` | cinq prompts à copier-coller : nouvelle vidéo, texte du mémo vocal, retouches, légende de publication, aide-mémoire de visite |
| `demo/` | le script qui refait la démo de bout en bout, et la vidéo |

## Installer le skill

- **HyperFrames (application ou CLI) et Claude Code** : copier le dossier `skill/visite-expo` dans
  le dossier des skills de l'agent (`~/.claude/skills/visite-expo` pour Claude Code, ou le dossier
  de skills indiqué par l'application HyperFrames), puis redémarrer la session. Le skill s'appelle
  avec `/visite-expo` ou se déclenche sur « fais une vidéo de l'expo… ».
- **claude.ai** : zipper le dossier `visite-expo` et l'importer dans Réglages, Capacités, Skills.

Prérequis : HyperFrames (`npx hyperframes doctor` doit être vert pour Chrome et FFmpeg), Node 22,
et whisper pour la transcription (`hyperframes transcribe` l'installe au premier usage).

## Le parcours, côté autrice

1. Pendant la visite : suivre `prompts/05-checklist-visite.md` (photos, cartels, deux vidéos).
2. Après : écrire le texte avec `prompts/02-ecrire-le-memo-vocal.md`, puis l'enregistrer
   (30 à 40 secondes).
3. Déposer photos, vidéos et mémo dans un dossier, coller `prompts/01-nouvelle-video.md`.
4. Relire la planche de contrôle, demander les retouches (`prompts/03-retouches.md`).
5. Publier avec la légende de `prompts/04-legende-publication.md`.

## Ce qui a été vérifié

La démo a été fabriquée de bout en bout avec ces scripts et HyperFrames 0.8.153 : `lint` sans
erreur, planche de contrôle relue plan par plan, rendu MP4 1080 × 1920. Le parcours avec une vraie
voix (`hyperframes transcribe`) n'a pas pu être testé ici, car le modèle whisper se télécharge depuis
Hugging Face, bloqué dans l'environnement de travail. La démo utilise donc une voix de synthèse et
un minutage des mots calculé (`demo/voix_demo.py`), au même format que `transcript.json`.
