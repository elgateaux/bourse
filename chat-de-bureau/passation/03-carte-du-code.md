# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 6029080 du 2026-12-10). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5042 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 251 | Feuille de style (CSS). |
| 252 à 376 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 377 à 5040 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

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
| 3434 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3465 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3620 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3660 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3698 | Ses petites phrases (1.8) | 24 |
| 3996 | Son rythme | 0 |
| 4001 | Pour qui, ses petites phrases | 3 |
| 4015 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4047 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4098 | Amitié et humeur (1.8) | 7 |
| 4141 | L'album, dans la page de réglages | 12 |
| 4291 | Pointeur | 8 |
| 4375 | Gestes sur le chat | 4 |
| 4483 | Menus | 4 |
| 4537 | Vitrine : garde-robe, réactions, transitions | 7 |
| 4692 | Mode bureau (application installée) | 20 |
| 4949 | Démarrage | 3 |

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
| 3335 | `DESSINS_STK` | table / constante |
| 3336 | `DESSIN_Z` | table / constante |
| 3338 | `PALETTE` | table / constante |
| 3339 | `PIXELS` | table / constante |
| 3386 | `PIPS` | table / constante |
| 3389 | `pixels()` | fonction fléchée |
| 3390 | `DECO` | table / constante |
| 3393 | `stk()` | fonction fléchée |
| 3394 | `RAR` | table / constante |
| 3395 | `COEUR_IN` | table / constante |
| 3396 | `texteSticker()` | fonction |
| 3400 | `brille()` | fonction fléchée |
| 3401 | `srcSticker()` | fonction fléchée |
| 3402 | `htmlDeco()` | fonction fléchée |
| 3405 | `htmlSticker()` | fonction |
| 3418 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3434)

| Ligne | Nom | Genre |
|---|---|---|
| 3437 | `fete()` | fonction |
| 3441 | `dispo()` | fonction fléchée |
| 3443 | `tirer()` | fonction |
| 3453 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3465)

| Ligne | Nom | Genre |
|---|---|---|
| 3471 | `fileApporter()` | fonction fléchée |
| 3472 | `parTerre()` | fonction fléchée |
| 3473 | `enAttente()` | fonction fléchée |
| 3474 | `nomSticker()` | fonction fléchée |
| 3475 | `enfiler()` | fonction |
| 3477 | `PETITS` | table / constante |
| 3478 | `srcPetit()` | fonction |
| 3487 | `coinS()` | fonction fléchée |
| 3488 | `bordCoin()` | fonction fléchée |
| 3489 | `xParTerre()` | fonction fléchée |
| 3490 | `bParTerre()` | fonction fléchée |
| 3491 | `placeLibre()` | fonction |
| 3492 | `ELS_TERRE` | table / constante |
| 3493 | `creerParTerre()` | fonction |
| 3509 | `majParTerre()` | fonction |
| 3526 | `etiquette()` | fonction |
| 3537 | `ramasser()` | fonction |
| 3553 | `apporter()` | fonction async |
| 3592 | `annonce()` | fonction |
| 3604 | `debloquer()` | fonction |
| 3612 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3620)

| Ligne | Nom | Genre |
|---|---|---|
| 3628 | `JOUR` | table / constante |
| 3629 | `dJour()` | fonction fléchée |
| 3630 | `fileJour()` | fonction fléchée |
| 3634 | `avent()` | fonction |
| 3640 | `tirageDuJour()` | fonction |
| 3651 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3660)

| Ligne | Nom | Genre |
|---|---|---|
| 3662 | `MOTS` | table / constante |
| 3690 | `DATES_PERSO` | table / constante |
| 3691 | `datePerso()` | fonction fléchée |
| 3692 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3698)

| Ligne | Nom | Genre |
|---|---|---|
| 3706 | `THEMES` | table / constante |
| 3709 | `THEMES_OFF` | table / constante |
| 3710 | `PHRASES` | table / constante |
| 3818 | `MOMENTS` | table / constante |
| 3819 | `pourAlexis()` | fonction fléchée |
| 3820 | `prenomUtil()` | fonction fléchée |
| 3821 | `pourToi()` | fonction fléchée |
| 3822 | `theme()` | fonction fléchée |
| 3824 | `phraseOk()` | fonction |
| 3830 | `texteDe()` | fonction fléchée |
| 3831 | `cle()` | fonction fléchée |
| 3833 | `choisirPhrase()` | fonction |
| 3846 | `momentTexte()` | fonction |
| 3851 | `momentDuJour()` | fonction |
| 3860 | `surprise()` | fonction |
| 3867 | `parler()` | fonction |
| 3883 | `phrase()` | fonction async |
| 3909 | `SRC` | table / constante |
| 3917 | `tirageMot()` | fonction fléchée |
| 3918 | `lettre()` | fonction async |
| 3940 | `ouvrirLettre()` | fonction |
| 3963 | `fermerLettre()` | fonction |
| 3970 | `surUI()` | fonction fléchée |
| 3984 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4001)

| Ligne | Nom | Genre |
|---|---|---|
| 4002 | `majPour()` | fonction |
| 4012 | `phrasesReglage()` | fonction |
| 4013 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4015)

| Ligne | Nom | Genre |
|---|---|---|
| 4016 | `majEssais()` | fonction |
| 4027 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4047)

| Ligne | Nom | Genre |
|---|---|---|
| 4050 | `TROUVAILLE_MIN` | table / constante |
| 4051 | `jourDe()` | fonction fléchée |
| 4052 | `stats()` | fonction fléchée |
| 4053 | `VALEUR` | table / constante |
| 4055 | `UNITE` | table / constante |
| 4056 | `duree()` | fonction fléchée |
| 4057 | `progres()` | fonction |
| 4063 | `compter()` | fonction |
| 4064 | `paliers()` | fonction |
| 4088 | `trouvaillePrete()` | fonction fléchée |
| 4090 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4098)

| Ligne | Nom | Genre |
|---|---|---|
| 4100 | `NIVEAUX` | table / constante |
| 4102 | `amitie()` | fonction |
| 4110 | `majAmitie()` | fonction |
| 4118 | `HUMEURS` | table / constante |
| 4119 | `BOOST` | table / constante |
| 4120 | `humeur()` | fonction |
| 4131 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4141)

| Ligne | Nom | Genre |
|---|---|---|
| 4142 | `norm()` | fonction fléchée |
| 4143 | `MOIS` | table / constante |
| 4144 | `quand()` | fonction |
| 4150 | `VIA` | table / constante |
| 4152 | `obtenu()` | fonction |
| 4157 | `boutonImage()` | fonction fléchée |
| 4160 | `VUE` | table / constante |
| 4163 | `charger()` | fonction fléchée |
| 4164 | `dessinSticker()` | fonction async |
| 4233 | `imageSticker()` | fonction async |
| 4249 | `carte()` | fonction |
| 4255 | `majAlbum()` | fonction |

### Pointeur (ligne 4291)

| Ligne | Nom | Genre |
|---|---|---|
| 4292 | `PRENANT` | table / constante |
| 4293 | `ALPHA` | table / constante |
| 4294 | `alphaDe()` | fonction |
| 4301 | `touche()` | fonction |
| 4317 | `dans()` | fonction |
| 4318 | `setIgnore()` | fonction |
| 4323 | `activite()` | fonction |
| 4328 | `curseur()` | fonction |

### Gestes sur le chat (ligne 4375)

| Ligne | Nom | Genre |
|---|---|---|
| 4377 | `remiseAZero()` | fonction |
| 4425 | `majPortage()` | fonction |
| 4437 | `lacherChat()` | fonction |
| 4463 | `chute()` | fonction async |

### Menus (ligne 4483)

| Ligne | Nom | Genre |
|---|---|---|
| 4484 | `modele()` | fonction |
| 4507 | `menuContextuel()` | fonction |
| 4511 | `menuHTML()` | fonction |
| 4533 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 4537)

| Ligne | Nom | Genre |
|---|---|---|
| 4538 | `majTenues()` | fonction |
| 4542 | `REACTIONS` | table / constante |
| 4595 | `RACCOURCI` | table / constante |
| 4597 | `auNaturel()` | fonction |
| 4601 | `majReactions()` | fonction |
| 4611 | `DEMOS` | table / constante |
| 4636 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 4692)

| Ligne | Nom | Genre |
|---|---|---|
| 4698 | `placerFenetre()` | fonction |
| 4711 | `presDe()` | fonction fléchée |
| 4712 | `placer1()` | fonction async |
| 4736 | `relireBornes()` | fonction async |
| 4742 | `verifierPlace()` | fonction async |
| 4759 | `echecPlace()` | fonction |
| 4767 | `etendre()` | fonction async |
| 4785 | `besoinFenetre()` | fonction |
| 4792 | `surveillerFenetre()` | fonction |
| 4798 | `taille()` | fonction async |
| 4799 | `zone()` | fonction async |
| 4809 | `quitterBureau()` | fonction async |
| 4817 | `remettre()` | fonction async |
| 4828 | `icone()` | fonction |
| 4845 | `infobulle()` | fonction |
| 4850 | `majTray()` | fonction |
| 4854 | `entrerBureau()` | fonction async |
| 4886 | `modeFenetre()` | fonction |
| 4922 | `initApp()` | fonction async |
| 4934 | `afficherInstall()` | fonction |

### Démarrage (ligne 4949)

| Ligne | Nom | Genre |
|---|---|---|
| 4950 | `demarrerChat()` | fonction |
| 4980 | `reglagesRecus()` | fonction |
| 5019 | `horloge()` | fonction fléchée |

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

