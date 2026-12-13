# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 6029080 du 2026-12-10). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5047 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 251 | Feuille de style (CSS). |
| 252 à 376 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 377 à 5045 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 377 | Constantes, état global et utilitaires (début du script) | 60 |
| 560 | Scène et images | 16 |
| 669 | Transitions entre les images | 4 |
| 770 | Effets | 11 |
| 830 | Comportement autonome | 12 |
| 979 | Cache-cache, masquer | 11 |
| 1100 | Réactions | 5 |
| 1142 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1513 | Objets : jouets, carton, visiteurs | 10 |
| 1563 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1738 | Carton (au naturel) | 9 |
| 1923 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2027 | Scènes du chat au naturel (1.7) | 4 |
| 2126 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2275 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2321 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 11 |
| 2530 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2570 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2607 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2862 | 2.0 : lancer la souris | 10 |
| 3077 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3194 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3438 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3469 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3624 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3664 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3702 | Ses petites phrases (1.8) | 24 |
| 4000 | Son rythme | 0 |
| 4005 | Pour qui, ses petites phrases | 3 |
| 4019 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4051 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4102 | Amitié et humeur (1.8) | 7 |
| 4145 | L'album, dans la page de réglages | 12 |
| 4296 | Pointeur | 8 |
| 4380 | Gestes sur le chat | 4 |
| 4488 | Menus | 4 |
| 4542 | Vitrine : garde-robe, réactions, transitions | 7 |
| 4697 | Mode bureau (application installée) | 20 |
| 4954 | Démarrage | 3 |

### Constantes, état global et utilitaires (début du script) (ligne 377)

| Ligne | Nom | Genre |
|---|---|---|
| 381 | `RM` | table / constante |
| 382 | `NOMS` | table / constante |
| 383 | `IDS` | table / constante |
| 384 | `NAT` | table / constante |
| 385 | `BASE` | table / constante |
| 386 | `posesDe()` | fonction fléchée |
| 388 | `EXTRA` | table / constante |
| 399 | `T4` | table / constante |
| 400 | `CYCLE` | table / constante |
| 405 | `pasDe()` | fonction fléchée |
| 408 | `BOUCHE` | table / constante |
| 409 | `EXTRA_NAT` | table / constante |
| 410 | `OUVRE` | table / constante |
| 411 | `COUCHE` | table / constante |
| 412 | `SOMMEIL` | table / constante |
| 413 | `FACE_G` | table / constante |
| 414 | `TAILLES` | table / constante |
| 415 | `OPTS` | table / constante |
| 417 | `lire()` | fonction fléchée |
| 420 | `ROLE` | table / constante |
| 421 | `APERCU` | table / constante |
| 430 | `photo()` | fonction fléchée |
| 431 | `partager()` | fonction |
| 438 | `sauver()` | fonction fléchée |
| 440 | `IM` | table / constante |
| 441 | `charge()` | fonction |
| 446 | `NEUVES` | table / constante |
| 452 | `neuve()` | fonction fléchée |
| 455 | `CROISSANT` | table / constante |
| 457 | `essai()` | fonction fléchée |
| 459 | `OPT` | table / constante |
| 460 | `aPose()` | fonction fléchée |
| 462 | `DE_FACE` | table / constante |
| 464 | `imgDe()` | fonction fléchée |
| 468 | `DX` | table / constante |
| 469 | `nez()` | fonction |
| 476 | `recaler()` | fonction |
| 486 | `caler()` | fonction |
| 503 | `voile()` | fonction |
| 508 | `revoile()` | fonction fléchée |
| 509 | `devoiler()` | fonction fléchée |
| 510 | `voiler()` | fonction fléchée |
| 513 | `PAUSE` | table / constante |
| 514 | `dPause()` | fonction fléchée |
| 527 | `tirage()` | fonction fléchée |
| 530 | `rnd()` | fonction fléchée |
| 531 | `pick()` | fonction fléchée |
| 532 | `u()` | fonction fléchée |
| 533 | `nat()` | fonction fléchée |
| 534 | `nuit()` | fonction fléchée |
| 543 | `largeurCoin()` | fonction fléchée |
| 544 | `gaucheB()` | fonction fléchée |
| 545 | `droiteB()` | fonction fléchée |
| 548 | `demiLarge()` | fonction |
| 553 | `clampX()` | fonction fléchée |
| 554 | `dansBande()` | fonction fléchée |
| 555 | `hauteur()` | fonction fléchée |
| 556 | `dire()` | fonction fléchée |
| 557 | `anim()` | fonction fléchée |
| 558 | `S()` | fonction fléchée |

### Scène et images (ligne 560)

| Ligne | Nom | Genre |
|---|---|---|
| 561 | `geo()` | fonction |
| 573 | `placer()` | fonction fléchée |
| 574 | `setImg()` | fonction |
| 586 | `majBouche()` | fonction |
| 596 | `couches()` | fonction |
| 597 | `arret()` | fonction |
| 599 | `varier()` | fonction |
| 607 | `CLIGNE` | table / constante |
| 608 | `CLIGNE2` | table / constante |
| 609 | `boucle()` | fonction |
| 642 | `cligner()` | fonction fléchée |
| 644 | `clignerLent()` | fonction async |
| 651 | `sendormir()` | fonction async |
| 661 | `respire()` | fonction |
| 662 | `versTenue()` | fonction |
| 667 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 669)

| Ligne | Nom | Genre |
|---|---|---|
| 670 | `transition()` | fonction |
| 682 | `TR` | table / constante |
| 756 | `attenteMs()` | fonction fléchée |
| 757 | `poser()` | fonction async |

### Effets (ligne 770)

| Ligne | Nom | Genre |
|---|---|---|
| 771 | `coller()` | fonction |
| 779 | `face()` | fonction fléchée |
| 780 | `zzz()` | fonction |
| 781 | `coeurs()` | fonction |
| 782 | `poussiere()` | fonction |
| 783 | `pouf()` | fonction |
| 791 | `paillettes()` | fonction |
| 800 | `pluie()` | fonction |
| 808 | `bulle()` | fonction |
| 816 | `effet()` | fonction |
| 822 | `finEffets()` | fonction |

### Comportement autonome (ligne 830)

| Ligne | Nom | Genre |
|---|---|---|
| 831 | `ACTS` | table / constante |
| 866 | `RYTHMES` | table / constante |
| 871 | `rythme()` | fonction fléchée |
| 872 | `CALMES` | table / constante |
| 874 | `MARCHE` | table / constante |
| 875 | `homeX()` | fonction fléchée |
| 876 | `cible()` | fonction |
| 884 | `choisir()` | fonction |
| 895 | `attendre()` | fonction |
| 902 | `marcher()` | fonction async |
| 923 | `agir()` | fonction async |
| 964 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 979)

| Ligne | Nom | Genre |
|---|---|---|
| 980 | `sousBarre()` | fonction fléchée |
| 982 | `plongeon()` | fonction async |
| 995 | `bondir()` | fonction async |
| 1008 | `enfoncer()` | fonction |
| 1013 | `clignePeek()` | fonction |
| 1018 | `epier()` | fonction async |
| 1040 | `replonger()` | fonction async |
| 1044 | `cacheCache()` | fonction async |
| 1076 | `masquer()` | fonction async |
| 1086 | `montrer()` | fonction |
| 1098 | `basculer()` | fonction fléchée |

### Réactions (ligne 1100)

| Ligne | Nom | Genre |
|---|---|---|
| 1101 | `sursaut()` | fonction async |
| 1108 | `caresse()` | fonction async |
| 1121 | `suivre()` | fonction async |
| 1128 | `sieste()` | fonction async |
| 1135 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1142)

| Ligne | Nom | Genre |
|---|---|---|
| 1144 | `tenir()` | fonction fléchée |
| 1146 | `pendant()` | fonction |
| 1160 | `yeux()` | fonction async |
| 1166 | `SECOUE` | table / constante |
| 1168 | `lairDeRien()` | fonction async |
| 1175 | `piquer()` | fonction async |
| 1204 | `fixer()` | fonction async |
| 1238 | `folie()` | fonction async |
| 1268 | `eternuer()` | fonction async |
| 1289 | `tortiller()` | fonction async |
| 1299 | `bouder()` | fonction async |
| 1323 | `patte()` | fonction async |
| 1346 | `bondirSur()` | fonction async |
| 1366 | `chasse()` | fonction async |
| 1380 | `laser()` | fonction async |
| 1427 | `papillon()` | fonction async |
| 1485 | `bailler()` | fonction async |
| 1495 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1513)

| Ligne | Nom | Genre |
|---|---|---|
| 1514 | `OBJ` | table / constante |
| 1515 | `VISITABLE` | table / constante |
| 1518 | `objet()` | fonction |
| 1526 | `oter()` | fonction |
| 1527 | `ranger()` | fonction |
| 1533 | `regarder()` | fonction fléchée |
| 1535 | `courir()` | fonction |
| 1552 | `rouler()` | fonction |
| 1560 | `trembler()` | fonction fléchée |
| 1561 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1563)

| Ligne | Nom | Genre |
|---|---|---|
| 1564 | `LARG` | table / constante |
| 1566 | `lacher()` | fonction |
| 1574 | `prendre()` | fonction |
| 1576 | `sauter()` | fonction async |
| 1589 | `papier()` | fonction async |
| 1633 | `sourisJouet()` | fonction async |
| 1683 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1738)

| Ligne | Nom | Genre |
|---|---|---|
| 1739 | `CARTON` | table / constante |
| 1740 | `carton()` | fonction fléchée |
| 1743 | `cartonImages()` | fonction async |
| 1762 | `dansLeCarton()` | fonction async |
| 1817 | `CARTON_COUCHE` | table / constante |
| 1818 | `YEUX_ASSIS` | table / constante |
| 1819 | `fondre()` | fonction async |
| 1831 | `contreLeCarton()` | fonction async |
| 1854 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1923)

| Ligne | Nom | Genre |
|---|---|---|
| 1924 | `oiseau()` | fonction async |
| 1960 | `galoper()` | fonction async |
| 1977 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2027)

| Ligne | Nom | Genre |
|---|---|---|
| 2030 | `jouetVu()` | fonction |
| 2036 | `reclamer()` | fonction async |
| 2059 | `stylo()` | fonction async |
| 2100 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2126)

| Ligne | Nom | Genre |
|---|---|---|
| 2129 | `eclabousser()` | fonction |
| 2131 | `sautPoisson()` | fonction |
| 2149 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2275)

| Ligne | Nom | Genre |
|---|---|---|
| 2276 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2321)

| Ligne | Nom | Genre |
|---|---|---|
| 2340 | `ARBRE` | table / constante |
| 2354 | `SAUT_PLATEAU` | table / constante |
| 2355 | `SAUT_PANIER` | table / constante |
| 2357 | `TETE` | table / constante |
| 2359 | `ARBRE_ETAPES` | table / constante |
| 2360 | `etapesArbre()` | fonction |
| 2367 | `ARBRE_IM` | table / constante |
| 2368 | `arbrePret()` | fonction fléchée |
| 2369 | `grimpePret()` | fonction fléchée |
| 2370 | `hautArbre()` | fonction fléchée |
| 2372 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2530)

| Ligne | Nom | Genre |
|---|---|---|
| 2531 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2570)

| Ligne | Nom | Genre |
|---|---|---|
| 2571 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2607)

| Ligne | Nom | Genre |
|---|---|---|
| 2620 | `milieu()` | fonction fléchée |
| 2621 | `hautPause()` | fonction fléchée |
| 2622 | `percher()` | fonction |
| 2623 | `pretPause()` | fonction |
| 2624 | `etapeSuivante()` | fonction |
| 2629 | `lancerPause()` | fonction |
| 2634 | `descendre()` | fonction async |
| 2643 | `auMilieu()` | fonction async |
| 2652 | `monterPause()` | fonction async |
| 2677 | `battement()` | fonction |
| 2685 | `toc()` | fonction |
| 2690 | `reclamerPause()` | fonction async |
| 2731 | `insisterPause()` | fonction async |
| 2750 | `exigerPause()` | fonction async |
| 2785 | `ETAPES` | table / constante |
| 2787 | `pauseGagnee()` | fonction |
| 2799 | `rentrerPause()` | fonction async |
| 2814 | `pasMaintenant()` | fonction |
| 2829 | `arreterPause()` | fonction |
| 2835 | `clicPause()` | fonction |
| 2837 | `etatPause()` | fonction |
| 2839 | `PAS_REPRISE` | table / constante |
| 2840 | `suiviPause()` | fonction |
| 2850 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2862)

| Ligne | Nom | Genre |
|---|---|---|
| 2868 | `GRAVITE` | table / constante |
| 2869 | `OCCUPE` | table / constante |
| 2870 | `jouetLancable()` | fonction |
| 2878 | `finJouet()` | fonction |
| 2886 | `hautJouet()` | fonction fléchée |
| 2887 | `saisirJouet()` | fonction |
| 2924 | `lacherJouet()` | fonction |
| 2943 | `voler()` | fonction |
| 2985 | `rapporterJouet()` | fonction async |
| 3069 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3077)

| Ligne | Nom | Genre |
|---|---|---|
| 3078 | `grilleCoeur()` | fonction |
| 3089 | `coeurDessin()` | fonction async |
| 3133 | `repondu()` | fonction fléchée |
| 3134 | `clic()` | fonction |
| 3144 | `tenue()` | fonction async |
| 3153 | `habiller()` | fonction async |
| 3175 | `tenueSuivante()` | fonction fléchée |
| 3178 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3194)

| Ligne | Nom | Genre |
|---|---|---|
| 3195 | `LILOU` | table / constante |
| 3197 | `fr()` | fonction fléchée |
| 3198 | `alexis()` | fonction fléchée |
| 3199 | `deNom()` | fonction fléchée |
| 3202 | `STK` | table / constante |
| 3339 | `DESSINS_STK` | table / constante |
| 3340 | `DESSIN_Z` | table / constante |
| 3342 | `PALETTE` | table / constante |
| 3343 | `PIXELS` | table / constante |
| 3390 | `PIPS` | table / constante |
| 3393 | `pixels()` | fonction fléchée |
| 3394 | `DECO` | table / constante |
| 3397 | `stk()` | fonction fléchée |
| 3398 | `RAR` | table / constante |
| 3399 | `COEUR_IN` | table / constante |
| 3400 | `texteSticker()` | fonction |
| 3404 | `brille()` | fonction fléchée |
| 3405 | `srcSticker()` | fonction fléchée |
| 3406 | `htmlDeco()` | fonction fléchée |
| 3409 | `htmlSticker()` | fonction |
| 3422 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3438)

| Ligne | Nom | Genre |
|---|---|---|
| 3441 | `fete()` | fonction |
| 3445 | `dispo()` | fonction fléchée |
| 3447 | `tirer()` | fonction |
| 3457 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3469)

| Ligne | Nom | Genre |
|---|---|---|
| 3475 | `fileApporter()` | fonction fléchée |
| 3476 | `parTerre()` | fonction fléchée |
| 3477 | `enAttente()` | fonction fléchée |
| 3478 | `nomSticker()` | fonction fléchée |
| 3479 | `enfiler()` | fonction |
| 3481 | `PETITS` | table / constante |
| 3482 | `srcPetit()` | fonction |
| 3491 | `coinS()` | fonction fléchée |
| 3492 | `bordCoin()` | fonction fléchée |
| 3493 | `xParTerre()` | fonction fléchée |
| 3494 | `bParTerre()` | fonction fléchée |
| 3495 | `placeLibre()` | fonction |
| 3496 | `ELS_TERRE` | table / constante |
| 3497 | `creerParTerre()` | fonction |
| 3513 | `majParTerre()` | fonction |
| 3530 | `etiquette()` | fonction |
| 3541 | `ramasser()` | fonction |
| 3557 | `apporter()` | fonction async |
| 3596 | `annonce()` | fonction |
| 3608 | `debloquer()` | fonction |
| 3616 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3624)

| Ligne | Nom | Genre |
|---|---|---|
| 3632 | `JOUR` | table / constante |
| 3633 | `dJour()` | fonction fléchée |
| 3634 | `fileJour()` | fonction fléchée |
| 3638 | `avent()` | fonction |
| 3644 | `tirageDuJour()` | fonction |
| 3655 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3664)

| Ligne | Nom | Genre |
|---|---|---|
| 3666 | `MOTS` | table / constante |
| 3694 | `DATES_PERSO` | table / constante |
| 3695 | `datePerso()` | fonction fléchée |
| 3696 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3702)

| Ligne | Nom | Genre |
|---|---|---|
| 3710 | `THEMES` | table / constante |
| 3713 | `THEMES_OFF` | table / constante |
| 3714 | `PHRASES` | table / constante |
| 3822 | `MOMENTS` | table / constante |
| 3823 | `pourAlexis()` | fonction fléchée |
| 3824 | `prenomUtil()` | fonction fléchée |
| 3825 | `pourToi()` | fonction fléchée |
| 3826 | `theme()` | fonction fléchée |
| 3828 | `phraseOk()` | fonction |
| 3834 | `texteDe()` | fonction fléchée |
| 3835 | `cle()` | fonction fléchée |
| 3837 | `choisirPhrase()` | fonction |
| 3850 | `momentTexte()` | fonction |
| 3855 | `momentDuJour()` | fonction |
| 3864 | `surprise()` | fonction |
| 3871 | `parler()` | fonction |
| 3887 | `phrase()` | fonction async |
| 3913 | `SRC` | table / constante |
| 3921 | `tirageMot()` | fonction fléchée |
| 3922 | `lettre()` | fonction async |
| 3944 | `ouvrirLettre()` | fonction |
| 3967 | `fermerLettre()` | fonction |
| 3974 | `surUI()` | fonction fléchée |
| 3988 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4005)

| Ligne | Nom | Genre |
|---|---|---|
| 4006 | `majPour()` | fonction |
| 4016 | `phrasesReglage()` | fonction |
| 4017 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4019)

| Ligne | Nom | Genre |
|---|---|---|
| 4020 | `majEssais()` | fonction |
| 4031 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4051)

| Ligne | Nom | Genre |
|---|---|---|
| 4054 | `TROUVAILLE_MIN` | table / constante |
| 4055 | `jourDe()` | fonction fléchée |
| 4056 | `stats()` | fonction fléchée |
| 4057 | `VALEUR` | table / constante |
| 4059 | `UNITE` | table / constante |
| 4060 | `duree()` | fonction fléchée |
| 4061 | `progres()` | fonction |
| 4067 | `compter()` | fonction |
| 4068 | `paliers()` | fonction |
| 4092 | `trouvaillePrete()` | fonction fléchée |
| 4094 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4102)

| Ligne | Nom | Genre |
|---|---|---|
| 4104 | `NIVEAUX` | table / constante |
| 4106 | `amitie()` | fonction |
| 4114 | `majAmitie()` | fonction |
| 4122 | `HUMEURS` | table / constante |
| 4123 | `BOOST` | table / constante |
| 4124 | `humeur()` | fonction |
| 4135 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4145)

| Ligne | Nom | Genre |
|---|---|---|
| 4146 | `norm()` | fonction fléchée |
| 4147 | `MOIS` | table / constante |
| 4148 | `quand()` | fonction |
| 4154 | `VIA` | table / constante |
| 4156 | `obtenu()` | fonction |
| 4161 | `boutonImage()` | fonction fléchée |
| 4164 | `VUE` | table / constante |
| 4167 | `charger()` | fonction fléchée |
| 4168 | `dessinSticker()` | fonction async |
| 4237 | `imageSticker()` | fonction async |
| 4253 | `carte()` | fonction |
| 4259 | `majAlbum()` | fonction |

### Pointeur (ligne 4296)

| Ligne | Nom | Genre |
|---|---|---|
| 4297 | `PRENANT` | table / constante |
| 4298 | `ALPHA` | table / constante |
| 4299 | `alphaDe()` | fonction |
| 4306 | `touche()` | fonction |
| 4322 | `dans()` | fonction |
| 4323 | `setIgnore()` | fonction |
| 4328 | `activite()` | fonction |
| 4333 | `curseur()` | fonction |

### Gestes sur le chat (ligne 4380)

| Ligne | Nom | Genre |
|---|---|---|
| 4382 | `remiseAZero()` | fonction |
| 4430 | `majPortage()` | fonction |
| 4442 | `lacherChat()` | fonction |
| 4468 | `chute()` | fonction async |

### Menus (ligne 4488)

| Ligne | Nom | Genre |
|---|---|---|
| 4489 | `modele()` | fonction |
| 4512 | `menuContextuel()` | fonction |
| 4516 | `menuHTML()` | fonction |
| 4538 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 4542)

| Ligne | Nom | Genre |
|---|---|---|
| 4543 | `majTenues()` | fonction |
| 4547 | `REACTIONS` | table / constante |
| 4600 | `RACCOURCI` | table / constante |
| 4602 | `auNaturel()` | fonction |
| 4606 | `majReactions()` | fonction |
| 4616 | `DEMOS` | table / constante |
| 4641 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 4697)

| Ligne | Nom | Genre |
|---|---|---|
| 4703 | `placerFenetre()` | fonction |
| 4716 | `presDe()` | fonction fléchée |
| 4717 | `placer1()` | fonction async |
| 4741 | `relireBornes()` | fonction async |
| 4747 | `verifierPlace()` | fonction async |
| 4764 | `echecPlace()` | fonction |
| 4772 | `etendre()` | fonction async |
| 4790 | `besoinFenetre()` | fonction |
| 4797 | `surveillerFenetre()` | fonction |
| 4803 | `taille()` | fonction async |
| 4804 | `zone()` | fonction async |
| 4814 | `quitterBureau()` | fonction async |
| 4822 | `remettre()` | fonction async |
| 4833 | `icone()` | fonction |
| 4850 | `infobulle()` | fonction |
| 4855 | `majTray()` | fonction |
| 4859 | `entrerBureau()` | fonction async |
| 4891 | `modeFenetre()` | fonction |
| 4927 | `initApp()` | fonction async |
| 4939 | `afficherInstall()` | fonction |

### Démarrage (ligne 4954)

| Ligne | Nom | Genre |
|---|---|---|
| 4955 | `demarrerChat()` | fonction |
| 4985 | `reglagesRecus()` | fonction |
| 5024 | `horloge()` | fonction fléchée |

## windows/app/main.js (245 lignes)

| Ligne | Nom | Genre |
|---|---|---|
| 24 | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |
| 33 | `demarrer()` | fonction |
| 46 | `liens()` | fonction |
| 54 | `creerChat()` | fonction |
| 76 | `recreerChat()` | fonction |
| 84 | `verifierChat()` | fonction |
| 92 | `ouvrirReglages()` | fonction |
| 109 | `retour()` | fonction |
| 123 | `ouvrirPhrases()` | fonction |
| 135 | `traduire()` | fonction |
| 145 | `menuParDefaut()` | fonction |
| 152 | `fenetre:options` | canal appelé par preload.js |
| 153 | `fenetre:setOptions` | canal appelé par preload.js |
| 159 | `fenetre:reglages` | canal appelé par preload.js |
| 160 | `fenetre:retour` | canal appelé par preload.js |
| 163 | `reglages:partager` | canal appelé par preload.js |
| 167 | `fenetre:ignorer` | canal appelé par preload.js |
| 168 | `fenetre:bornes` | canal appelé par preload.js |
| 169 | `fenetre:setBornes` | canal appelé par preload.js |
| 177 | `fenetre:placer` | canal appelé par preload.js |
| 183 | `ecran:tous` | canal appelé par preload.js |
| 184 | `ecran:curseur` | canal appelé par preload.js |
| 185 | `menu:popup` | canal appelé par preload.js |
| 189 | `tray:set` | canal appelé par preload.js |
| 195 | `raccourci:ajouter` | canal appelé par preload.js |
| 200 | `raccourci:retirer` | canal appelé par preload.js |
| 201 | `app:icone` | canal appelé par preload.js |

## windows/app/preload.js (75 lignes)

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
| 52 | `screen.getAllDisplays` | `ecran:tous` |
| 53 | `screen.getCursorScreenPoint` | `ecran:curseur` |
| 56 | `Menu.popup` | `menu:popup` |
| 59 | `tray.set` | `tray:set` |
| 62 | `globalShortcut.register` | `raccourci:ajouter` |
| 63 | `globalShortcut.unregisterAll` | `raccourci:retirer` |
| 70 | `app.dock.setIcon` | `app:icone` |

