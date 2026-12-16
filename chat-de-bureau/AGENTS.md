# Consignes pour une IA qui travaille sur « Chat de bureau »

Ce dossier est l'application « Chat de bureau » : Ramsès, un chat en pixel art qui vit en bas de l'écran Windows, cadeau d'Alexis pour Lilou. Le reste du dépôt (analyses boursières) n'a rien à voir avec elle : ne pas y toucher, et ne pas appliquer ses consignes ici.

**Avant toute modification, lire `passation/00-COMMENCER-ICI.md`, puis les fichiers 01 à 07 du dossier `passation/`.**

L'essentiel :

- Toute l'application est dans `page/index.html` (un seul fichier) et ses images dans `page/img/`. La même page tourne dans l'application Windows (Electron, `windows/`) et comme page publique installée depuis l'application Claude.
- Que des prénoms (Alexis, Lilou, Ramsès) ; jamais d'adresse, de téléphone, de montant ni de mot de passe. Humour bienveillant. La bourse en clins d'œil seulement, jamais de conseil.
- Le chat est muet : aucun son, seulement des bulles de bruits de chat. Il ne gêne jamais le travail : les clics passent au travers, il se pousse.
- Aucune pose de chat fabriquée par script : on n'utilise que les dessins existants ; s'il en manque un, on dit lequel.
- La fenêtre reste une bande sur toute la largeur du bas de l'écran. L'accélération graphique reste coupée par défaut dans l'application Windows ; seul le contrôle d'affichage (2.7) la remet, sur un PC où il voit un fond noir sans elle. Garder le mode « découpé », le dernier recours contre le fond noir.
- Les phrases marquées `prive: 1` restent hors de la page publique.
- `stickers-alexis/` est une surprise pour Lilou : ne jamais lui en montrer ni décrire le contenu.
- Chaque version : tests, README, numéro de version, installeur, carte du code (`python3 passation/carte_du_code.py`), `passation/06-ETAT-ET-SUITE.md`, puis le document unique (`python3 passation/assembler.py`). Répondre en français, phrases courtes, en disant ce qui n'a pas été vérifié.
