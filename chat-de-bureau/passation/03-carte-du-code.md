# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 56e23cb du 2026-12-14). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5402 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 275 | Feuille de style (CSS). |
| 276 à 414 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 415 à 5400 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 415 | Constantes, état global et utilitaires (début du script) | 60 |
| 598 | Scène et images | 16 |
| 707 | Transitions entre les images | 4 |
| 808 | Effets | 11 |
| 868 | Comportement autonome | 12 |
| 1017 | Cache-cache, masquer | 11 |
| 1138 | Réactions | 5 |
| 1180 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1551 | Objets : jouets, carton, visiteurs | 10 |
| 1601 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1776 | Carton (au naturel) | 9 |
| 1961 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2065 | Scènes du chat au naturel (1.7) | 4 |
| 2164 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2313 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2359 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 10 |
| 2541 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2581 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2618 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2873 | 2.0 : lancer la souris | 10 |
| 3088 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3205 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3449 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3480 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3635 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3675 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3713 | Ses petites phrases (1.8) | 24 |
| 4011 | Son rythme | 0 |
| 4016 | Pour qui, ses petites phrases | 3 |
| 4030 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4062 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4113 | Amitié et humeur (1.8) | 7 |
| 4156 | L'album, dans la page de réglages | 13 |
| 4305 | 2.6 : un sticker trouvé, en grand (la loupe) | 2 |
| 4343 | 2.6 : une image de tout l'album, à garder ou à envoyer | 1 |
| 4401 | 2.6 : passer l'album d'une installation de Ramsès à l'autre | 11 |
| 4487 | Pointeur | 27 |
| 4726 | Gestes sur le chat | 4 |
| 4834 | Menus | 4 |
| 4888 | Vitrine : garde-robe, réactions, transitions | 7 |
| 5043 | Mode bureau (application installée) | 21 |
| 5309 | Démarrage | 3 |

### Constantes, état global et utilitaires (début du script) (ligne 415)

| Ligne | Nom | Genre |
|---|---|---|
| 419 | `RM` | table / constante |
| 420 | `NOMS` | table / constante |
| 421 | `IDS` | table / constante |
| 422 | `NAT` | table / constante |
| 423 | `BASE` | table / constante |
| 424 | `posesDe()` | fonction fléchée |
| 426 | `EXTRA` | table / constante |
| 437 | `T4` | table / constante |
| 438 | `CYCLE` | table / constante |
| 443 | `pasDe()` | fonction fléchée |
| 446 | `BOUCHE` | table / constante |
| 447 | `EXTRA_NAT` | table / constante |
| 448 | `OUVRE` | table / constante |
| 449 | `COUCHE` | table / constante |
| 450 | `SOMMEIL` | table / constante |
| 451 | `FACE_G` | table / constante |
| 452 | `TAILLES` | table / constante |
| 453 | `OPTS` | table / constante |
| 455 | `lire()` | fonction fléchée |
| 458 | `ROLE` | table / constante |
| 459 | `APERCU` | table / constante |
| 468 | `photo()` | fonction fléchée |
| 469 | `partager()` | fonction |
| 476 | `sauver()` | fonction fléchée |
| 478 | `IM` | table / constante |
| 479 | `charge()` | fonction |
| 484 | `NEUVES` | table / constante |
| 490 | `neuve()` | fonction fléchée |
| 493 | `CROISSANT` | table / constante |
| 495 | `essai()` | fonction fléchée |
| 497 | `OPT` | table / constante |
| 498 | `aPose()` | fonction fléchée |
| 500 | `DE_FACE` | table / constante |
| 502 | `imgDe()` | fonction fléchée |
| 506 | `DX` | table / constante |
| 507 | `nez()` | fonction |
| 514 | `recaler()` | fonction |
| 524 | `caler()` | fonction |
| 541 | `voile()` | fonction |
| 546 | `revoile()` | fonction fléchée |
| 547 | `devoiler()` | fonction fléchée |
| 548 | `voiler()` | fonction fléchée |
| 551 | `PAUSE` | table / constante |
| 552 | `dPause()` | fonction fléchée |
| 565 | `tirage()` | fonction fléchée |
| 568 | `rnd()` | fonction fléchée |
| 569 | `pick()` | fonction fléchée |
| 570 | `u()` | fonction fléchée |
| 571 | `nat()` | fonction fléchée |
| 572 | `nuit()` | fonction fléchée |
| 581 | `largeurCoin()` | fonction fléchée |
| 582 | `gaucheB()` | fonction fléchée |
| 583 | `droiteB()` | fonction fléchée |
| 586 | `demiLarge()` | fonction |
| 591 | `clampX()` | fonction fléchée |
| 592 | `dansBande()` | fonction fléchée |
| 593 | `hauteur()` | fonction fléchée |
| 594 | `dire()` | fonction fléchée |
| 595 | `anim()` | fonction fléchée |
| 596 | `S()` | fonction fléchée |

### Scène et images (ligne 598)

| Ligne | Nom | Genre |
|---|---|---|
| 599 | `geo()` | fonction |
| 611 | `placer()` | fonction fléchée |
| 612 | `setImg()` | fonction |
| 624 | `majBouche()` | fonction |
| 634 | `couches()` | fonction |
| 635 | `arret()` | fonction |
| 637 | `varier()` | fonction |
| 645 | `CLIGNE` | table / constante |
| 646 | `CLIGNE2` | table / constante |
| 647 | `boucle()` | fonction |
| 680 | `cligner()` | fonction fléchée |
| 682 | `clignerLent()` | fonction async |
| 689 | `sendormir()` | fonction async |
| 699 | `respire()` | fonction |
| 700 | `versTenue()` | fonction |
| 705 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 707)

| Ligne | Nom | Genre |
|---|---|---|
| 708 | `transition()` | fonction |
| 720 | `TR` | table / constante |
| 794 | `attenteMs()` | fonction fléchée |
| 795 | `poser()` | fonction async |

### Effets (ligne 808)

| Ligne | Nom | Genre |
|---|---|---|
| 809 | `coller()` | fonction |
| 817 | `face()` | fonction fléchée |
| 818 | `zzz()` | fonction |
| 819 | `coeurs()` | fonction |
| 820 | `poussiere()` | fonction |
| 821 | `pouf()` | fonction |
| 829 | `paillettes()` | fonction |
| 838 | `pluie()` | fonction |
| 846 | `bulle()` | fonction |
| 854 | `effet()` | fonction |
| 860 | `finEffets()` | fonction |

### Comportement autonome (ligne 868)

| Ligne | Nom | Genre |
|---|---|---|
| 869 | `ACTS` | table / constante |
| 904 | `RYTHMES` | table / constante |
| 909 | `rythme()` | fonction fléchée |
| 910 | `CALMES` | table / constante |
| 912 | `MARCHE` | table / constante |
| 913 | `homeX()` | fonction fléchée |
| 914 | `cible()` | fonction |
| 922 | `choisir()` | fonction |
| 933 | `attendre()` | fonction |
| 940 | `marcher()` | fonction async |
| 961 | `agir()` | fonction async |
| 1002 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 1017)

| Ligne | Nom | Genre |
|---|---|---|
| 1018 | `sousBarre()` | fonction fléchée |
| 1020 | `plongeon()` | fonction async |
| 1033 | `bondir()` | fonction async |
| 1046 | `enfoncer()` | fonction |
| 1051 | `clignePeek()` | fonction |
| 1056 | `epier()` | fonction async |
| 1078 | `replonger()` | fonction async |
| 1082 | `cacheCache()` | fonction async |
| 1114 | `masquer()` | fonction async |
| 1124 | `montrer()` | fonction |
| 1136 | `basculer()` | fonction fléchée |

### Réactions (ligne 1138)

| Ligne | Nom | Genre |
|---|---|---|
| 1139 | `sursaut()` | fonction async |
| 1146 | `caresse()` | fonction async |
| 1159 | `suivre()` | fonction async |
| 1166 | `sieste()` | fonction async |
| 1173 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1180)

| Ligne | Nom | Genre |
|---|---|---|
| 1182 | `tenir()` | fonction fléchée |
| 1184 | `pendant()` | fonction |
| 1198 | `yeux()` | fonction async |
| 1204 | `SECOUE` | table / constante |
| 1206 | `lairDeRien()` | fonction async |
| 1213 | `piquer()` | fonction async |
| 1242 | `fixer()` | fonction async |
| 1276 | `folie()` | fonction async |
| 1306 | `eternuer()` | fonction async |
| 1327 | `tortiller()` | fonction async |
| 1337 | `bouder()` | fonction async |
| 1361 | `patte()` | fonction async |
| 1384 | `bondirSur()` | fonction async |
| 1404 | `chasse()` | fonction async |
| 1418 | `laser()` | fonction async |
| 1465 | `papillon()` | fonction async |
| 1523 | `bailler()` | fonction async |
| 1533 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1551)

| Ligne | Nom | Genre |
|---|---|---|
| 1552 | `OBJ` | table / constante |
| 1553 | `VISITABLE` | table / constante |
| 1556 | `objet()` | fonction |
| 1564 | `oter()` | fonction |
| 1565 | `ranger()` | fonction |
| 1571 | `regarder()` | fonction fléchée |
| 1573 | `courir()` | fonction |
| 1590 | `rouler()` | fonction |
| 1598 | `trembler()` | fonction fléchée |
| 1599 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1601)

| Ligne | Nom | Genre |
|---|---|---|
| 1602 | `LARG` | table / constante |
| 1604 | `lacher()` | fonction |
| 1612 | `prendre()` | fonction |
| 1614 | `sauter()` | fonction async |
| 1627 | `papier()` | fonction async |
| 1671 | `sourisJouet()` | fonction async |
| 1721 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1776)

| Ligne | Nom | Genre |
|---|---|---|
| 1777 | `CARTON` | table / constante |
| 1778 | `carton()` | fonction fléchée |
| 1781 | `cartonImages()` | fonction async |
| 1800 | `dansLeCarton()` | fonction async |
| 1855 | `CARTON_COUCHE` | table / constante |
| 1856 | `YEUX_ASSIS` | table / constante |
| 1857 | `fondre()` | fonction async |
| 1869 | `contreLeCarton()` | fonction async |
| 1892 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1961)

| Ligne | Nom | Genre |
|---|---|---|
| 1962 | `oiseau()` | fonction async |
| 1998 | `galoper()` | fonction async |
| 2015 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2065)

| Ligne | Nom | Genre |
|---|---|---|
| 2068 | `jouetVu()` | fonction |
| 2074 | `reclamer()` | fonction async |
| 2097 | `stylo()` | fonction async |
| 2138 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2164)

| Ligne | Nom | Genre |
|---|---|---|
| 2167 | `eclabousser()` | fonction |
| 2169 | `sautPoisson()` | fonction |
| 2187 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2313)

| Ligne | Nom | Genre |
|---|---|---|
| 2314 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2359)

| Ligne | Nom | Genre |
|---|---|---|
| 2378 | `ARBRE` | table / constante |
| 2384 | `SAUT_PLATEAU` | table / constante |
| 2385 | `SAUT_PANIER` | table / constante |
| 2387 | `TETE` | table / constante |
| 2389 | `ARBRE_ETAPES` | table / constante |
| 2390 | `etapesArbre()` | fonction |
| 2397 | `ARBRE_IM` | table / constante |
| 2398 | `arbrePret()` | fonction fléchée |
| 2399 | `hautArbre()` | fonction fléchée |
| 2401 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2541)

| Ligne | Nom | Genre |
|---|---|---|
| 2542 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2581)

| Ligne | Nom | Genre |
|---|---|---|
| 2582 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2618)

| Ligne | Nom | Genre |
|---|---|---|
| 2631 | `milieu()` | fonction fléchée |
| 2632 | `hautPause()` | fonction fléchée |
| 2633 | `percher()` | fonction |
| 2634 | `pretPause()` | fonction |
| 2635 | `etapeSuivante()` | fonction |
| 2640 | `lancerPause()` | fonction |
| 2645 | `descendre()` | fonction async |
| 2654 | `auMilieu()` | fonction async |
| 2663 | `monterPause()` | fonction async |
| 2688 | `battement()` | fonction |
| 2696 | `toc()` | fonction |
| 2701 | `reclamerPause()` | fonction async |
| 2742 | `insisterPause()` | fonction async |
| 2761 | `exigerPause()` | fonction async |
| 2796 | `ETAPES` | table / constante |
| 2798 | `pauseGagnee()` | fonction |
| 2810 | `rentrerPause()` | fonction async |
| 2825 | `pasMaintenant()` | fonction |
| 2840 | `arreterPause()` | fonction |
| 2846 | `clicPause()` | fonction |
| 2848 | `etatPause()` | fonction |
| 2850 | `PAS_REPRISE` | table / constante |
| 2851 | `suiviPause()` | fonction |
| 2861 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2873)

| Ligne | Nom | Genre |
|---|---|---|
| 2879 | `GRAVITE` | table / constante |
| 2880 | `OCCUPE` | table / constante |
| 2881 | `jouetLancable()` | fonction |
| 2889 | `finJouet()` | fonction |
| 2897 | `hautJouet()` | fonction fléchée |
| 2898 | `saisirJouet()` | fonction |
| 2935 | `lacherJouet()` | fonction |
| 2954 | `voler()` | fonction |
| 2996 | `rapporterJouet()` | fonction async |
| 3080 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3088)

| Ligne | Nom | Genre |
|---|---|---|
| 3089 | `grilleCoeur()` | fonction |
| 3100 | `coeurDessin()` | fonction async |
| 3144 | `repondu()` | fonction fléchée |
| 3145 | `clic()` | fonction |
| 3155 | `tenue()` | fonction async |
| 3164 | `habiller()` | fonction async |
| 3186 | `tenueSuivante()` | fonction fléchée |
| 3189 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3205)

| Ligne | Nom | Genre |
|---|---|---|
| 3206 | `LILOU` | table / constante |
| 3208 | `fr()` | fonction fléchée |
| 3209 | `alexis()` | fonction fléchée |
| 3210 | `deNom()` | fonction fléchée |
| 3213 | `STK` | table / constante |
| 3350 | `DESSINS_STK` | table / constante |
| 3351 | `DESSIN_Z` | table / constante |
| 3353 | `PALETTE` | table / constante |
| 3354 | `PIXELS` | table / constante |
| 3401 | `PIPS` | table / constante |
| 3404 | `pixels()` | fonction fléchée |
| 3405 | `DECO` | table / constante |
| 3408 | `stk()` | fonction fléchée |
| 3409 | `RAR` | table / constante |
| 3410 | `COEUR_IN` | table / constante |
| 3411 | `texteSticker()` | fonction |
| 3415 | `brille()` | fonction fléchée |
| 3416 | `srcSticker()` | fonction fléchée |
| 3417 | `htmlDeco()` | fonction fléchée |
| 3420 | `htmlSticker()` | fonction |
| 3433 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3449)

| Ligne | Nom | Genre |
|---|---|---|
| 3452 | `fete()` | fonction |
| 3456 | `dispo()` | fonction fléchée |
| 3458 | `tirer()` | fonction |
| 3468 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3480)

| Ligne | Nom | Genre |
|---|---|---|
| 3486 | `fileApporter()` | fonction fléchée |
| 3487 | `parTerre()` | fonction fléchée |
| 3488 | `enAttente()` | fonction fléchée |
| 3489 | `nomSticker()` | fonction fléchée |
| 3490 | `enfiler()` | fonction |
| 3492 | `PETITS` | table / constante |
| 3493 | `srcPetit()` | fonction |
| 3502 | `coinS()` | fonction fléchée |
| 3503 | `bordCoin()` | fonction fléchée |
| 3504 | `xParTerre()` | fonction fléchée |
| 3505 | `bParTerre()` | fonction fléchée |
| 3506 | `placeLibre()` | fonction |
| 3507 | `ELS_TERRE` | table / constante |
| 3508 | `creerParTerre()` | fonction |
| 3524 | `majParTerre()` | fonction |
| 3541 | `etiquette()` | fonction |
| 3552 | `ramasser()` | fonction |
| 3568 | `apporter()` | fonction async |
| 3607 | `annonce()` | fonction |
| 3619 | `debloquer()` | fonction |
| 3627 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3635)

| Ligne | Nom | Genre |
|---|---|---|
| 3643 | `JOUR` | table / constante |
| 3644 | `dJour()` | fonction fléchée |
| 3645 | `fileJour()` | fonction fléchée |
| 3649 | `avent()` | fonction |
| 3655 | `tirageDuJour()` | fonction |
| 3666 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3675)

| Ligne | Nom | Genre |
|---|---|---|
| 3677 | `MOTS` | table / constante |
| 3705 | `DATES_PERSO` | table / constante |
| 3706 | `datePerso()` | fonction fléchée |
| 3707 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3713)

| Ligne | Nom | Genre |
|---|---|---|
| 3721 | `THEMES` | table / constante |
| 3724 | `THEMES_OFF` | table / constante |
| 3725 | `PHRASES` | table / constante |
| 3833 | `MOMENTS` | table / constante |
| 3834 | `pourAlexis()` | fonction fléchée |
| 3835 | `prenomUtil()` | fonction fléchée |
| 3836 | `pourToi()` | fonction fléchée |
| 3837 | `theme()` | fonction fléchée |
| 3839 | `phraseOk()` | fonction |
| 3845 | `texteDe()` | fonction fléchée |
| 3846 | `cle()` | fonction fléchée |
| 3848 | `choisirPhrase()` | fonction |
| 3861 | `momentTexte()` | fonction |
| 3866 | `momentDuJour()` | fonction |
| 3875 | `surprise()` | fonction |
| 3882 | `parler()` | fonction |
| 3898 | `phrase()` | fonction async |
| 3924 | `SRC` | table / constante |
| 3932 | `tirageMot()` | fonction fléchée |
| 3933 | `lettre()` | fonction async |
| 3955 | `ouvrirLettre()` | fonction |
| 3978 | `fermerLettre()` | fonction |
| 3985 | `surUI()` | fonction fléchée |
| 3999 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4016)

| Ligne | Nom | Genre |
|---|---|---|
| 4017 | `majPour()` | fonction |
| 4027 | `phrasesReglage()` | fonction |
| 4028 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4030)

| Ligne | Nom | Genre |
|---|---|---|
| 4031 | `majEssais()` | fonction |
| 4042 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4062)

| Ligne | Nom | Genre |
|---|---|---|
| 4065 | `TROUVAILLE_MIN` | table / constante |
| 4066 | `jourDe()` | fonction fléchée |
| 4067 | `stats()` | fonction fléchée |
| 4068 | `VALEUR` | table / constante |
| 4070 | `UNITE` | table / constante |
| 4071 | `duree()` | fonction fléchée |
| 4072 | `progres()` | fonction |
| 4078 | `compter()` | fonction |
| 4079 | `paliers()` | fonction |
| 4103 | `trouvaillePrete()` | fonction fléchée |
| 4105 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4113)

| Ligne | Nom | Genre |
|---|---|---|
| 4115 | `NIVEAUX` | table / constante |
| 4117 | `amitie()` | fonction |
| 4125 | `majAmitie()` | fonction |
| 4133 | `HUMEURS` | table / constante |
| 4134 | `BOOST` | table / constante |
| 4135 | `humeur()` | fonction |
| 4146 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4156)

| Ligne | Nom | Genre |
|---|---|---|
| 4157 | `norm()` | fonction fléchée |
| 4158 | `MOIS` | table / constante |
| 4159 | `quand()` | fonction |
| 4165 | `VIA` | table / constante |
| 4167 | `obtenu()` | fonction |
| 4172 | `boutonImage()` | fonction fléchée |
| 4175 | `VUE` | table / constante |
| 4178 | `charger()` | fonction fléchée |
| 4179 | `dessinSticker()` | fonction async |
| 4248 | `imageSticker()` | fonction async |
| 4265 | `voirAttr()` | fonction fléchée |
| 4266 | `carte()` | fonction |
| 4272 | `majAlbum()` | fonction |

### 2.6 : un sticker trouvé, en grand (la loupe) (ligne 4305)

| Ligne | Nom | Genre |
|---|---|---|
| 4311 | `ouvrirLoupe()` | fonction |
| 4324 | `fermerLoupe()` | fonction |

### 2.6 : une image de tout l'album, à garder ou à envoyer (ligne 4343)

| Ligne | Nom | Genre |
|---|---|---|
| 4346 | `imageAlbum()` | fonction async |

### 2.6 : passer l'album d'une installation de Ramsès à l'autre (ligne 4401)

| Ligne | Nom | Genre |
|---|---|---|
| 4406 | `CODE_TETE` | table / constante |
| 4407 | `b64()` | fonction fléchée |
| 4408 | `deB64()` | fonction fléchée |
| 4409 | `passer()` | fonction fléchée |
| 4410 | `codeAlbum()` | fonction async |
| 4415 | `lireCode()` | fonction async |
| 4424 | `positif()` | fonction fléchée |
| 4425 | `UN_JOUR` | table / constante |
| 4427 | `STATS_LOCALES` | table / constante |
| 4430 | `fusionner()` | fonction |
| 4456 | `montrerTransfert()` | fonction |

### Pointeur (ligne 4487)

| Ligne | Nom | Genre |
|---|---|---|
| 4488 | `PRENANT` | table / constante |
| 4489 | `ALPHA` | table / constante |
| 4492 | `imagePrete()` | fonction fléchée |
| 4493 | `alphaDe()` | fonction |
| 4501 | `touche()` | fonction |
| 4517 | `dans()` | fonction |
| 4518 | `setIgnore()` | fonction |
| 4528 | `DECOUPE` | table / constante |
| 4529 | `MASQUES` | table / constante |
| 4530 | `lireAlpha()` | fonction |
| 4540 | `masqueDe()` | fonction |
| 4562 | `masqueImage()` | fonction |
| 4571 | `MASQUES_CANVAS` | table / constante |
| 4572 | `masqueCanvas()` | fonction |
| 4583 | `mul2()` | fonction fléchée |
| 4584 | `ANGLE` | table / constante |
| 4585 | `lineaire()` | fonction |
| 4603 | `SANS_FOND` | table / constante |
| 4604 | `sansFond()` | fonction fléchée |
| 4605 | `peint()` | fonction |
| 4611 | `aPseudo()` | fonction fléchée |
| 4612 | `formes()` | fonction |
| 4652 | `DEPL` | table / constante |
| 4655 | `boucleDecoupe()` | fonction |
| 4669 | `demarrerDecoupe()` | fonction |
| 4674 | `activite()` | fonction |
| 4679 | `curseur()` | fonction |

### Gestes sur le chat (ligne 4726)

| Ligne | Nom | Genre |
|---|---|---|
| 4728 | `remiseAZero()` | fonction |
| 4776 | `majPortage()` | fonction |
| 4788 | `lacherChat()` | fonction |
| 4814 | `chute()` | fonction async |

### Menus (ligne 4834)

| Ligne | Nom | Genre |
|---|---|---|
| 4835 | `modele()` | fonction |
| 4858 | `menuContextuel()` | fonction |
| 4862 | `menuHTML()` | fonction |
| 4884 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 4888)

| Ligne | Nom | Genre |
|---|---|---|
| 4889 | `majTenues()` | fonction |
| 4893 | `REACTIONS` | table / constante |
| 4946 | `RACCOURCI` | table / constante |
| 4948 | `auNaturel()` | fonction |
| 4952 | `majReactions()` | fonction |
| 4962 | `DEMOS` | table / constante |
| 4987 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 5043)

| Ligne | Nom | Genre |
|---|---|---|
| 5049 | `placerFenetre()` | fonction |
| 5062 | `presDe()` | fonction fléchée |
| 5063 | `placer1()` | fonction async |
| 5087 | `relireBornes()` | fonction async |
| 5093 | `verifierPlace()` | fonction async |
| 5110 | `echecPlace()` | fonction |
| 5118 | `etendre()` | fonction async |
| 5136 | `besoinFenetre()` | fonction |
| 5143 | `surveillerFenetre()` | fonction |
| 5149 | `taille()` | fonction async |
| 5150 | `zone()` | fonction async |
| 5160 | `quitterBureau()` | fonction async |
| 5168 | `remettre()` | fonction async |
| 5179 | `icone()` | fonction |
| 5196 | `infobulle()` | fonction |
| 5201 | `majTray()` | fonction |
| 5206 | `transparenteOk()` | fonction fléchée |
| 5207 | `entrerBureau()` | fonction async |
| 5244 | `modeFenetre()` | fonction |
| 5282 | `initApp()` | fonction async |
| 5294 | `afficherInstall()` | fonction |

### Démarrage (ligne 5309)

| Ligne | Nom | Genre |
|---|---|---|
| 5310 | `demarrerChat()` | fonction |
| 5340 | `reglagesRecus()` | fonction |
| 5379 | `horloge()` | fonction fléchée |

## windows/app/main.js (510 lignes)

| Ligne | Nom | Genre |
|---|---|---|
| 40 | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |
| 49 | `demarrer()` | fonction |
| 62 | `liens()` | fonction |
| 74 | `creerChat()` | fonction |
| 112 | `repeindre()` | fonction |
| 120 | `recreerChat()` | fonction |
| 128 | `verifierChat()` | fonction |
| 139 | `photoEcran()` | fonction |
| 154 | `pointsVides()` | fonction |
| 172 | `juger()` | fonction |
| 185 | `controler()` | fonction |
| 207 | `premiereFois()` | fonction |
| 214 | `demander()` | fonction |
| 228 | `signalerDecoupe()` | fonction |
| 238 | `recontroler()` | fonction |
| 249 | `noterControle()` | fonction |
| 261 | `relancer()` | fonction |
| 266 | `changerAffichage()` | fonction |
| 272 | `fondNoir()` | fonction |
| 281 | `texteDiagnostic()` | fonction |
| 302 | `copierDiagnostic()` | fonction |
| 318 | `ouvrirReglages()` | fonction |
| 335 | `retour()` | fonction |
| 349 | `ouvrirPhrases()` | fonction |
| 362 | `traduire()` | fonction |
| 372 | `menuParDefaut()` | fonction |
| 379 | `fenetre:options` | canal appelé par preload.js |
| 380 | `fenetre:setOptions` | canal appelé par preload.js |
| 386 | `fenetre:reglages` | canal appelé par preload.js |
| 387 | `fenetre:retour` | canal appelé par preload.js |
| 390 | `reglages:partager` | canal appelé par preload.js |
| 396 | `fenetre:ignorer` | canal appelé par preload.js |
| 406 | `fenetre:forme` | canal appelé par preload.js |
| 421 | `fenetre:bornes` | canal appelé par preload.js |
| 422 | `fenetre:setBornes` | canal appelé par preload.js |
| 430 | `fenetre:placer` | canal appelé par preload.js |
| 436 | `ecran:tous` | canal appelé par preload.js |
| 437 | `ecran:curseur` | canal appelé par preload.js |
| 438 | `menu:popup` | canal appelé par preload.js |
| 442 | `tray:set` | canal appelé par preload.js |
| 448 | `raccourci:ajouter` | canal appelé par preload.js |
| 453 | `raccourci:retirer` | canal appelé par preload.js |
| 454 | `app:icone` | canal appelé par preload.js |

## windows/app/preload.js (77 lignes)

Il expose `window.claude.use('desktop')`, la même interface que l'application Claude. Fonctions fournies à la page :

| Ligne | Fonction de la page | Canal Electron |
|---|---|---|
| 39 | `window.getOptions` | `fenetre:options` |
| 40 | `window.setOptions` | `fenetre:setOptions` |
| 41 | `window.setIgnoreMouseEvents` | `fenetre:ignorer` |
| 42 | `window.getBounds` | `fenetre:bornes` |
| 43 | `window.setBounds` | `fenetre:setBornes` |
| 44 | `window.place` | `fenetre:placer` |
| 46 | `window.reglages` | `fenetre:reglages` |
| 47 | `window.retour` | `fenetre:retour` |
| 49 | `window.partager` | `reglages:partager` |
| 51 | `window.setShape` | `fenetre:forme` |
| 54 | `screen.getAllDisplays` | `ecran:tous` |
| 55 | `screen.getCursorScreenPoint` | `ecran:curseur` |
| 58 | `Menu.popup` | `menu:popup` |
| 61 | `tray.set` | `tray:set` |
| 64 | `globalShortcut.register` | `raccourci:ajouter` |
| 65 | `globalShortcut.unregisterAll` | `raccourci:retirer` |
| 72 | `app.dock.setIcon` | `app:icone` |

