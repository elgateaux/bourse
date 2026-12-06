# Cycles de marche fabriqués à partir des dessins

Ces scripts fabriquent des cycles d'animation pour les tenues qui n'ont qu'un dessin `marche`. Les pattes bougent, et dans la série 2 la queue et le corps aussi. Le reste du chat garde les pixels du dessin d'origine.

| Fichier | Rôle |
|---|---|
| `jambes.py` | Repère les 4 pattes en remontant depuis le sol. |
| `coussinets.py` | Repère les 4 coussinets par leur couleur (clairs, peu saturés, chauds), pour le requin, dont les pattes se touchent. |
| `cycle.py` | Découpe une jambe sous la ligne où elle rejoint le corps (`separer`), avec une « cape » cachée sous le corps (`preparer_capes`), et fait la superposition avec transparence (`coller`). |
| `cycle4.py` | Les deux méthodes et les démarches (voir plus bas). |
| `cycle5.py` | Série 2 : ajoute la queue qui pivote autour de sa base et le corps qui s'accroupit ou s'écrase. |
| `candidats.py` | Série 1 : 49 marches (n° 1 à 49), une bande PNG par cycle, plus `candidats.json`. |
| `candidats2.py` | Complète `candidats.json` : la série 1 du requin (n° 50 à 56), puis 10 nouveaux mouvements par tenue (n° 57 à 136). |
| `page.py`, `page_modele.html` | Construisent la page de choix `validation/index.html` à partir de `candidats.json`. |
| `qa2.py` | Planches de contrôle de la série 2 (4 images par animation, fond magenta). |

Deux méthodes, selon le dessin :
- **« jambe »** (chat naturel, fantôme, sorcier). La jambe en fourrure pivote comme un pendule. Le haut reste attaché au corps et le coussinet tourne moins que la jambe. Chaque pixel est projeté sur une grille 4×, puis moyenné.
- **« patte »** (astronaute, grenouille, dino, ourson, requin). Le coussinet blanc est découpé le long de son contour et déplacé d'un nombre entier de pixels, derrière la manchette. Le trait de la manchette lui reste.

Cinq démarches : `diagonale` (trot), `amble` (les deux pattes d'un même côté), `marche` (4 temps, la vraie marche du chat), `bond` (les deux arrière, puis les deux avant) et `ensemble` (les quatre à la fois).

Série 2, pour chaque tenue : galop, course, à pas de loup, sautillement, pas de parade, démarche chaloupée, trot avec la queue qui balance, trot fier queue haute, piétinement sur place, flânerie.
- La queue ne descend jamais de plus de 3° : au-delà, un jour s'ouvre à sa base.
- Le rebond de tout le chat n'est pas dessiné dans les images. Il est donné image par image dans `candidats.json` (champ `dy`, en pixels du dessin, négatif vers le haut) ; l'appli ou la page l'applique.
- `place: true` signale une animation sur place (le chat n'avance pas).

```
python3 candidats.py      # série 1 : validation/img/*.png et validation/candidats.json
python3 candidats2.py     # requin et série 2, ajoutés à candidats.json (environ 2 minutes)
python3 page.py           # validation/index.html
python3 qa2.py naturel requin   # planches qa2-<tenue>.png
cd validation && python3 -m http.server 8791
```

Page de choix publiée le 6 décembre 2026, mise à jour le même jour avec la série 2 (136 animations) : https://claude.ai/artifact/JZR3SEh3JYYQBoCrqAdKwr (privée, en attente de validation).
