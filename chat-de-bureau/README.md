# Chat de bureau

Un chat en pixel art qui vit dans le coin de l'écran Windows, au-dessus de la barre des tâches, et qui réagit à la souris. Ce dossier garde tout ce qu'il faut pour faire une nouvelle version.

- **Artifact (page en ligne, publique)** : https://claude.ai/artifact/C8ydJw92hPJjUjG8v6FBKM (identifiant `5a31a0f0-d877-4abf-b1ee-63f5c75d3270`).
- **Application Windows autonome** : `Installer Chat de bureau.exe`, version 1.1.0 du 6 décembre 2026 (la 1.0.0 date du même jour). Elle ne dépend ni de Claude ni d'Internet. On la reconstruit avec `windows/`.

## Nouveautés de la version 1.1

- **Vraie marche.** Les 7 tenues autres que le requin marchent en 8 images : chaque jambe entière bouge, la jambe posée recule sous le corps pendant que l'autre passe devant. La vitesse est calculée pour que les pattes posées ne glissent pas (`images/pattes/marches.json`). Pour traverser l'écran (se changer, aller chercher son jouet), il trottine : le même cycle, joué plus vite.
- **Pelote de laine** (au naturel, de temps en temps). Elle roule vers lui ; trois coups de patte, puis il jongle avec, sur le dos.
- **Carton** (au naturel, de temps en temps). Il tombe du ciel ; le chat saute dedans et ne laisse dépasser que les oreilles et les yeux. Il se fait tout petit si le pointeur approche, ronronne si on touche le carton, puis ressort d'un bond.
- **Visiteurs très rares** : au moins 40 minutes d'écart, 3 heures en moyenne, seulement quand il est tranquille.
  - Un oiseau se pose : le chat se tapit, lui lance un regard noir, claque des dents (« ek-ek-ek ») et râle quand il s'envole.
  - Une souris passe : il a très peur, se sauve, se cache en tremblant derrière la barre des tâches et ressort quand elle est partie.
- **Rappel de pause.** Après une heure d'activité continue, il part chercher son jouet (un poisson en peluche), le rapporte dans la gueule et le pose devant vous : « Stop ! Une pause ? ». Un clic sur le jouet, et il joue avec vous. Le jouet disparaît seul au bout de 3 minutes. Désactivable dans le menu. Remplace l'ancien étirement.
- **Triple-clic au naturel** : il dessine un cœur rouge, case par case, et écrit le prénom dedans. Le prénom est le réglage `prenom` (stockage local `chat-bureau`) ; « Alexis » par défaut. Attention : ce prénom apparaît aussi dans la page publique.
- **Sons discrets**, synthétisés dans la page (aucun fichier son) : claquement de dents et grognement du chat, pépiement de l'oiseau, couinement de la souris. Case « Sons » dans le menu.
- **Corrigé** : un triple-clic changeait deux fois de tenue.

## Contenu

| Dossier | Contenu |
|---|---|
| `page/` | `index.html` (toute l'application : animations, réactions, menus) et `img/`, les 150 images. |
| `originaux/` | Vos dessins d'origine remplacés par une version générée (la marche du requin). |
| `planches/` | Les planches générées avec ChatGPT : la marche du requin en 4 temps (utilisée), la planche de poses du requin et les trois planches de poses du chat naturel (pas utilisées : chats trop petits, environ 130 px, et style un peu différent). |
| `images/` | Les scripts qui fabriquent les images intermédiaires à partir de vos dessins. |
| `windows/` | L'application Windows (Electron) et sa construction depuis Linux. |
| `tests/` | Les tests dans le navigateur et dans Electron. |

## Les images

Chaque tenue a 4 dessins : `assis`, `marche`, `pain` et `dort`. Le chat naturel en a 12. Les scripts de `images/` en tirent les autres images (Python 3 et Pillow ; `numpy` pour les deux derniers) :

| Script | Produit |
|---|---|
| `yeux.py` | Repère les yeux par leur couleur bleue (utilisé par les deux suivants). |
| `clignement.py` | `-mi` et `-ferme` : yeux mi-clos et fermés, pour `assis`, `pain` et le `cache` du chat naturel. |
| `surpris.py` | `assis-surpris` : yeux écarquillés. |
| `marche4.py` | Découpe une planche de 4 temps de marche, la met à l'échelle de votre dessin, aligne la tête et les pieds, et écrit `marche` à `marche4`. |
| `recolore.py` | Ramène le bleu d'un costume généré sur celui de vos dessins, sans toucher aux yeux. |
| `pattes/exporter_marches.py` | La vraie marche validée (série 3, « Marche », 8 images) : écrit `<tenue>-pas1.png` à `pas8.png` dans `page/img/` et `pattes/marches.json` (durée du cycle, vitesse). Voir `pattes/README.md`. |
| `accessoires/accessoires.py` | Dessine la pelote, le carton (deux calques : le chat passe entre les deux), le jouet, l'oiseau et la souris, dans le style du chat (trait sombre, tracé 4× puis réduit). Écrit dans `page/img/`. |

`clignement.py` et `surpris.py` écrivent dans `images/sortie/`. On relit les images, puis on les copie dans `page/img/`.

### Ajouter une marche en 4 temps pour une autre tenue

1. Dans ChatGPT, une conversation par tenue : joindre l'image `page/img/<tenue>-marche.png` et coller le prompt ci-dessous.
2. Enregistrer la planche dans `planches/<tenue>-marche-4-temps.png`, puis, depuis ce dossier :
   ```
   cp page/img/<tenue>-marche.png originaux/
   python3 images/marche4.py planches/<tenue>-marche-4-temps.png <tenue> page/img images/sortie
   python3 images/recolore.py page/img/<tenue>-assis.png,page/img/<tenue>-pain.png,page/img/<tenue>-dort.png,originaux/<tenue>-marche.png images/sortie/<tenue>-marche*.png
   ```
   `recolore.py` ne sert que si les couleurs du costume ont dérivé ; il ne traite que le bleu (requin). Pour une autre couleur, adapter la fonction `bleu()`.
3. Comparer les images de `images/sortie/` avec les autres poses de la tenue (même chat, même costume, même taille de tête), puis les copier dans `page/img/`.
4. Dans `page/index.html`, remplacer l'entrée de la tenue dans `const CYCLE` par `{ im: ['marche', 'marche2', 'marche3', 'marche4'], ms: 600, v: 110 }`, comme pour le requin (`ms` : durée d'un cycle ; `v` : vitesse en px du dessin par seconde).

Prompt ChatGPT (remplacer le passage entre crochets ; pour le chat naturel, le supprimer) :

> Voici un personnage de jeu vidéo : un chat sacré de Birmanie en pixel art, vu de profil, qui marche vers la droite, **[déguisé en requin : combinaison bleue à capuche avec des dents]**.
>
> Crée la planche de sprites de son cycle de marche : 4 images alignées sur une seule ligne, de gauche à droite, sur fond transparent.
>
> Règles :
> – C'est exactement le même personnage que sur l'image jointe : même style pixel art, même trait de contour, mêmes couleurs, même costume, même taille, même tête, même queue touffue.
> – Dans les 4 images, le chat a la même taille et le même cadrage : la tête et le corps restent à la même hauteur, les pattes touchent la même ligne de sol.
> – Seules les pattes bougent ; la queue peut onduler très légèrement.
> – Les 4 temps du pas : 1. pattes écartées, comme sur l'image jointe ; 2. pattes rassemblées sous le corps, une patte avant à peine levée ; 3. pattes écartées mais inversées ; 4. pattes rassemblées, l'autre patte avant à peine levée.
> – Les 4 chats sont bien séparés, avec de l'espace vide entre eux.
> – Pas de décor, pas d'ombre, pas de texte, pas de numéro, pas de cadre. Format paysage très large.

Les autres tenues : astronaute (combinaison spatiale blanche et casque rond), grenouille (combinaison verte à capuche avec de gros yeux), fantôme (drap blanc troué), dino (combinaison verte à capuche avec des piques jaunes), ourson (combinaison marron à capuche avec des oreilles), sorcier (chapeau pointu et cape bleu nuit étoilés).

## L'application Windows

`windows/app/main.js` crée la fenêtre avec Electron. `windows/app/preload.js` donne à la page les mêmes fonctions de bureau que l'application Claude (`window.claude.use('desktop')`). La page ne change donc pas entre l'artifact et l'application.

Ce que l'application ajoute :
- les entrées « Lancer au démarrage de Windows » et « Quitter » dans les menus ;
- le démarrage direct sur le bureau ;
- la fenêtre de réglages, qui remet le chat sur le bureau quand on la ferme ;
- les polices embarquées, pour marcher hors ligne.

Construction, depuis Linux (Node 22, Python 3 avec Pillow, `makensis` : `apt-get install nsis`) :

```
cd windows
npm install            # télécharge aussi Electron (sinon : node node_modules/electron/install.js)
npm run construire     # page hors ligne + paquet Windows x64 + installeur dans windows/livrables/
npm run portable       # idem, plus une archive zip portable
```

Étapes :
1. `preparer.py` copie `page/` dans `windows/app/page/`. Il remplace Google Fonts par `windows/polices/`, adapte les textes et dessine les icônes.
2. `construire.mjs` fait le paquet Electron 45 pour Windows x64. Il pose l'icône et le nom sur le `.exe` (avec resedit, sans Wine), garde les langues français et anglais, puis lance `installeur.nsi`.
3. L'installeur s'installe pour l'utilisateur seul, sans droits administrateur, dans `%LOCALAPPDATA%\Programs\Chat de bureau`. Il crée les raccourcis du menu Démarrer et du Bureau, et propose le lancement au démarrage. La désinstallation passe par Paramètres → Applications.
4. Pour une nouvelle version, augmenter `version` dans `windows/app/package.json`.

Le `.exe` n'est pas signé : Windows affiche « Windows a protégé votre ordinateur » → « Informations complémentaires » → « Exécuter quand même ».

## Tests

- **Page dans le navigateur.** Lancer `python3 -m http.server 8766` dans `page/`, puis `node tests/test-page.js` (Playwright). Le test vérifie la marche en 4 temps du requin, la marche en 8 images du dino, les scènes pelote, carton, oiseau, souris et jouet, le rangement des objets quand on les interrompt, et le cœur du triple-clic. Captures dans `tests/captures/`.
- **Application Electron, sous Linux.** Lancer `xvfb-run -a node tests/test-electron.js` après `npm install` dans `windows/`. Le test vérifie :
  - la fenêtre transparente en bas à droite, toujours au premier plan ;
  - les polices ;
  - le passage aux réglages et le retour ;
  - la marche en 4 temps ;
  - le raccourci Alt+Maj+C.
- **Pas encore testé sur un vrai PC Windows** : les clics qui traversent la fenêtre et l'icône près de l'horloge.
