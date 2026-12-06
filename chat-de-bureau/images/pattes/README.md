# Cycles de marche fabriqués à partir des dessins

Ces scripts fabriquent des cycles de marche pour les tenues qui n'ont qu'un dessin `marche`. Seules les pattes bougent ; le reste du chat garde les pixels du dessin d'origine.

| Fichier | Rôle |
|---|---|
| `jambes.py` | Repère les 4 pattes en remontant depuis le sol. |
| `cycle.py` | Découpe une jambe sous la ligne où elle rejoint le corps (`separer`), avec une « cape » cachée sous le corps (`preparer_capes`), et fait la superposition avec transparence (`coller`). |
| `cycle4.py` | Les deux méthodes et les démarches (voir plus bas). |
| `candidats.py` | Fabrique les 49 candidats : une bande PNG par cycle, plus `candidats.json`. Les fichiers vont dans `validation/` (ignoré par git). |
| `page.py`, `page_modele.html` | Construisent la page de choix `validation/index.html` à partir de `candidats.json`. |

Deux méthodes, selon le dessin :
- **« jambe »** (chat naturel, fantôme, sorcier). La jambe en fourrure pivote comme un pendule. Le haut reste attaché au corps et le coussinet tourne moins que la jambe. Chaque pixel est projeté sur une grille 4×, puis moyenné.
- **« patte »** (astronaute, grenouille, dino, ourson). Le coussinet blanc est découpé le long de son contour et déplacé d'un nombre entier de pixels, derrière la manchette. Le trait de la manchette lui reste.

Trois démarches : `diagonale` (trot), `amble` (les deux pattes d'un même côté) et `marche` (4 temps, la vraie marche du chat).

```
python3 candidats.py      # validation/img/*.png et validation/candidats.json
python3 page.py           # validation/index.html
cd validation && python3 -m http.server 8791
```

Page de choix publiée le 6 décembre 2026 : https://claude.ai/artifact/JZR3SEh3JYYQBoCrqAdKwr (privée, en attente de validation).
