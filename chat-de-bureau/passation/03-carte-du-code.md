# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 8c49325 du 2026-12-15). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5720 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 284 | Feuille de style (CSS). |
| 285 à 423 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 424 à 5718 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 424 | Constantes, état global et utilitaires (début du script) | 60 |
| 607 | Scène et images | 16 |
| 716 | Transitions entre les images | 4 |
| 817 | Effets | 11 |
| 877 | Comportement autonome | 12 |
| 1026 | Cache-cache, masquer | 11 |
| 1147 | Réactions | 5 |
| 1189 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1560 | Objets : jouets, carton, visiteurs | 10 |
| 1610 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1785 | Carton (au naturel) | 9 |
| 1970 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2074 | Scènes du chat au naturel (1.7) | 4 |
| 2173 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2322 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2368 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 10 |
| 2550 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2590 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2627 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2882 | 2.0 : lancer la souris | 10 |
| 3097 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3214 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3458 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3489 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3644 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3684 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3722 | Ses petites phrases (1.8) | 24 |
| 4020 | Son rythme | 0 |
| 4025 | Pour qui, ses petites phrases | 3 |
| 4039 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4071 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4122 | Amitié et humeur (1.8) | 7 |
| 4165 | L'album, dans la page de réglages | 13 |
| 4314 | 2.6 : un sticker trouvé, en grand (la loupe) | 2 |
| 4352 | 2.6 : une image de tout l'album, à garder ou à envoyer | 1 |
| 4410 | 2.6 : passer l'album d'une installation de Ramsès à l'autre | 11 |
| 4496 | Pointeur | 50 |
| 5018 | Gestes sur le chat | 4 |
| 5130 | Menus | 4 |
| 5184 | Vitrine : garde-robe, réactions, transitions | 7 |
| 5339 | Mode bureau (application installée) | 23 |
| 5627 | Démarrage | 3 |

### Constantes, état global et utilitaires (début du script) (ligne 424)

| Ligne | Nom | Genre |
|---|---|---|
| 428 | `RM` | table / constante |
| 429 | `NOMS` | table / constante |
| 430 | `IDS` | table / constante |
| 431 | `NAT` | table / constante |
| 432 | `BASE` | table / constante |
| 433 | `posesDe()` | fonction fléchée |
| 435 | `EXTRA` | table / constante |
| 446 | `T4` | table / constante |
| 447 | `CYCLE` | table / constante |
| 452 | `pasDe()` | fonction fléchée |
| 455 | `BOUCHE` | table / constante |
| 456 | `EXTRA_NAT` | table / constante |
| 457 | `OUVRE` | table / constante |
| 458 | `COUCHE` | table / constante |
| 459 | `SOMMEIL` | table / constante |
| 460 | `FACE_G` | table / constante |
| 461 | `TAILLES` | table / constante |
| 462 | `OPTS` | table / constante |
| 464 | `lire()` | fonction fléchée |
| 467 | `ROLE` | table / constante |
| 468 | `APERCU` | table / constante |
| 477 | `photo()` | fonction fléchée |
| 478 | `partager()` | fonction |
| 485 | `sauver()` | fonction fléchée |
| 487 | `IM` | table / constante |
| 488 | `charge()` | fonction |
| 493 | `NEUVES` | table / constante |
| 499 | `neuve()` | fonction fléchée |
| 502 | `CROISSANT` | table / constante |
| 504 | `essai()` | fonction fléchée |
| 506 | `OPT` | table / constante |
| 507 | `aPose()` | fonction fléchée |
| 509 | `DE_FACE` | table / constante |
| 511 | `imgDe()` | fonction fléchée |
| 515 | `DX` | table / constante |
| 516 | `nez()` | fonction |
| 523 | `recaler()` | fonction |
| 533 | `caler()` | fonction |
| 550 | `voile()` | fonction |
| 555 | `revoile()` | fonction fléchée |
| 556 | `devoiler()` | fonction fléchée |
| 557 | `voiler()` | fonction fléchée |
| 560 | `PAUSE` | table / constante |
| 561 | `dPause()` | fonction fléchée |
| 574 | `tirage()` | fonction fléchée |
| 577 | `rnd()` | fonction fléchée |
| 578 | `pick()` | fonction fléchée |
| 579 | `u()` | fonction fléchée |
| 580 | `nat()` | fonction fléchée |
| 581 | `nuit()` | fonction fléchée |
| 590 | `largeurCoin()` | fonction fléchée |
| 591 | `gaucheB()` | fonction fléchée |
| 592 | `droiteB()` | fonction fléchée |
| 595 | `demiLarge()` | fonction |
| 600 | `clampX()` | fonction fléchée |
| 601 | `dansBande()` | fonction fléchée |
| 602 | `hauteur()` | fonction fléchée |
| 603 | `dire()` | fonction fléchée |
| 604 | `anim()` | fonction fléchée |
| 605 | `S()` | fonction fléchée |

### Scène et images (ligne 607)

| Ligne | Nom | Genre |
|---|---|---|
| 608 | `geo()` | fonction |
| 620 | `placer()` | fonction fléchée |
| 621 | `setImg()` | fonction |
| 633 | `majBouche()` | fonction |
| 643 | `couches()` | fonction |
| 644 | `arret()` | fonction |
| 646 | `varier()` | fonction |
| 654 | `CLIGNE` | table / constante |
| 655 | `CLIGNE2` | table / constante |
| 656 | `boucle()` | fonction |
| 689 | `cligner()` | fonction fléchée |
| 691 | `clignerLent()` | fonction async |
| 698 | `sendormir()` | fonction async |
| 708 | `respire()` | fonction |
| 709 | `versTenue()` | fonction |
| 714 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 716)

| Ligne | Nom | Genre |
|---|---|---|
| 717 | `transition()` | fonction |
| 729 | `TR` | table / constante |
| 803 | `attenteMs()` | fonction fléchée |
| 804 | `poser()` | fonction async |

### Effets (ligne 817)

| Ligne | Nom | Genre |
|---|---|---|
| 818 | `coller()` | fonction |
| 826 | `face()` | fonction fléchée |
| 827 | `zzz()` | fonction |
| 828 | `coeurs()` | fonction |
| 829 | `poussiere()` | fonction |
| 830 | `pouf()` | fonction |
| 838 | `paillettes()` | fonction |
| 847 | `pluie()` | fonction |
| 855 | `bulle()` | fonction |
| 863 | `effet()` | fonction |
| 869 | `finEffets()` | fonction |

### Comportement autonome (ligne 877)

| Ligne | Nom | Genre |
|---|---|---|
| 878 | `ACTS` | table / constante |
| 913 | `RYTHMES` | table / constante |
| 918 | `rythme()` | fonction fléchée |
| 919 | `CALMES` | table / constante |
| 921 | `MARCHE` | table / constante |
| 922 | `homeX()` | fonction fléchée |
| 923 | `cible()` | fonction |
| 931 | `choisir()` | fonction |
| 942 | `attendre()` | fonction |
| 949 | `marcher()` | fonction async |
| 970 | `agir()` | fonction async |
| 1011 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 1026)

| Ligne | Nom | Genre |
|---|---|---|
| 1027 | `sousBarre()` | fonction fléchée |
| 1029 | `plongeon()` | fonction async |
| 1042 | `bondir()` | fonction async |
| 1055 | `enfoncer()` | fonction |
| 1060 | `clignePeek()` | fonction |
| 1065 | `epier()` | fonction async |
| 1087 | `replonger()` | fonction async |
| 1091 | `cacheCache()` | fonction async |
| 1123 | `masquer()` | fonction async |
| 1133 | `montrer()` | fonction |
| 1145 | `basculer()` | fonction fléchée |

### Réactions (ligne 1147)

| Ligne | Nom | Genre |
|---|---|---|
| 1148 | `sursaut()` | fonction async |
| 1155 | `caresse()` | fonction async |
| 1168 | `suivre()` | fonction async |
| 1175 | `sieste()` | fonction async |
| 1182 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1189)

| Ligne | Nom | Genre |
|---|---|---|
| 1191 | `tenir()` | fonction fléchée |
| 1193 | `pendant()` | fonction |
| 1207 | `yeux()` | fonction async |
| 1213 | `SECOUE` | table / constante |
| 1215 | `lairDeRien()` | fonction async |
| 1222 | `piquer()` | fonction async |
| 1251 | `fixer()` | fonction async |
| 1285 | `folie()` | fonction async |
| 1315 | `eternuer()` | fonction async |
| 1336 | `tortiller()` | fonction async |
| 1346 | `bouder()` | fonction async |
| 1370 | `patte()` | fonction async |
| 1393 | `bondirSur()` | fonction async |
| 1413 | `chasse()` | fonction async |
| 1427 | `laser()` | fonction async |
| 1474 | `papillon()` | fonction async |
| 1532 | `bailler()` | fonction async |
| 1542 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1560)

| Ligne | Nom | Genre |
|---|---|---|
| 1561 | `OBJ` | table / constante |
| 1562 | `VISITABLE` | table / constante |
| 1565 | `objet()` | fonction |
| 1573 | `oter()` | fonction |
| 1574 | `ranger()` | fonction |
| 1580 | `regarder()` | fonction fléchée |
| 1582 | `courir()` | fonction |
| 1599 | `rouler()` | fonction |
| 1607 | `trembler()` | fonction fléchée |
| 1608 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1610)

| Ligne | Nom | Genre |
|---|---|---|
| 1611 | `LARG` | table / constante |
| 1613 | `lacher()` | fonction |
| 1621 | `prendre()` | fonction |
| 1623 | `sauter()` | fonction async |
| 1636 | `papier()` | fonction async |
| 1680 | `sourisJouet()` | fonction async |
| 1730 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1785)

| Ligne | Nom | Genre |
|---|---|---|
| 1786 | `CARTON` | table / constante |
| 1787 | `carton()` | fonction fléchée |
| 1790 | `cartonImages()` | fonction async |
| 1809 | `dansLeCarton()` | fonction async |
| 1864 | `CARTON_COUCHE` | table / constante |
| 1865 | `YEUX_ASSIS` | table / constante |
| 1866 | `fondre()` | fonction async |
| 1878 | `contreLeCarton()` | fonction async |
| 1901 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1970)

| Ligne | Nom | Genre |
|---|---|---|
| 1971 | `oiseau()` | fonction async |
| 2007 | `galoper()` | fonction async |
| 2024 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2074)

| Ligne | Nom | Genre |
|---|---|---|
| 2077 | `jouetVu()` | fonction |
| 2083 | `reclamer()` | fonction async |
| 2106 | `stylo()` | fonction async |
| 2147 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2173)

| Ligne | Nom | Genre |
|---|---|---|
| 2176 | `eclabousser()` | fonction |
| 2178 | `sautPoisson()` | fonction |
| 2196 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2322)

| Ligne | Nom | Genre |
|---|---|---|
| 2323 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2368)

| Ligne | Nom | Genre |
|---|---|---|
| 2387 | `ARBRE` | table / constante |
| 2393 | `SAUT_PLATEAU` | table / constante |
| 2394 | `SAUT_PANIER` | table / constante |
| 2396 | `TETE` | table / constante |
| 2398 | `ARBRE_ETAPES` | table / constante |
| 2399 | `etapesArbre()` | fonction |
| 2406 | `ARBRE_IM` | table / constante |
| 2407 | `arbrePret()` | fonction fléchée |
| 2408 | `hautArbre()` | fonction fléchée |
| 2410 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2550)

| Ligne | Nom | Genre |
|---|---|---|
| 2551 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2590)

| Ligne | Nom | Genre |
|---|---|---|
| 2591 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2627)

| Ligne | Nom | Genre |
|---|---|---|
| 2640 | `milieu()` | fonction fléchée |
| 2641 | `hautPause()` | fonction fléchée |
| 2642 | `percher()` | fonction |
| 2643 | `pretPause()` | fonction |
| 2644 | `etapeSuivante()` | fonction |
| 2649 | `lancerPause()` | fonction |
| 2654 | `descendre()` | fonction async |
| 2663 | `auMilieu()` | fonction async |
| 2672 | `monterPause()` | fonction async |
| 2697 | `battement()` | fonction |
| 2705 | `toc()` | fonction |
| 2710 | `reclamerPause()` | fonction async |
| 2751 | `insisterPause()` | fonction async |
| 2770 | `exigerPause()` | fonction async |
| 2805 | `ETAPES` | table / constante |
| 2807 | `pauseGagnee()` | fonction |
| 2819 | `rentrerPause()` | fonction async |
| 2834 | `pasMaintenant()` | fonction |
| 2849 | `arreterPause()` | fonction |
| 2855 | `clicPause()` | fonction |
| 2857 | `etatPause()` | fonction |
| 2859 | `PAS_REPRISE` | table / constante |
| 2860 | `suiviPause()` | fonction |
| 2870 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2882)

| Ligne | Nom | Genre |
|---|---|---|
| 2888 | `GRAVITE` | table / constante |
| 2889 | `OCCUPE` | table / constante |
| 2890 | `jouetLancable()` | fonction |
| 2898 | `finJouet()` | fonction |
| 2906 | `hautJouet()` | fonction fléchée |
| 2907 | `saisirJouet()` | fonction |
| 2944 | `lacherJouet()` | fonction |
| 2963 | `voler()` | fonction |
| 3005 | `rapporterJouet()` | fonction async |
| 3089 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3097)

| Ligne | Nom | Genre |
|---|---|---|
| 3098 | `grilleCoeur()` | fonction |
| 3109 | `coeurDessin()` | fonction async |
| 3153 | `repondu()` | fonction fléchée |
| 3154 | `clic()` | fonction |
| 3164 | `tenue()` | fonction async |
| 3173 | `habiller()` | fonction async |
| 3195 | `tenueSuivante()` | fonction fléchée |
| 3198 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3214)

| Ligne | Nom | Genre |
|---|---|---|
| 3215 | `LILOU` | table / constante |
| 3217 | `fr()` | fonction fléchée |
| 3218 | `alexis()` | fonction fléchée |
| 3219 | `deNom()` | fonction fléchée |
| 3222 | `STK` | table / constante |
| 3359 | `DESSINS_STK` | table / constante |
| 3360 | `DESSIN_Z` | table / constante |
| 3362 | `PALETTE` | table / constante |
| 3363 | `PIXELS` | table / constante |
| 3410 | `PIPS` | table / constante |
| 3413 | `pixels()` | fonction fléchée |
| 3414 | `DECO` | table / constante |
| 3417 | `stk()` | fonction fléchée |
| 3418 | `RAR` | table / constante |
| 3419 | `COEUR_IN` | table / constante |
| 3420 | `texteSticker()` | fonction |
| 3424 | `brille()` | fonction fléchée |
| 3425 | `srcSticker()` | fonction fléchée |
| 3426 | `htmlDeco()` | fonction fléchée |
| 3429 | `htmlSticker()` | fonction |
| 3442 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3458)

| Ligne | Nom | Genre |
|---|---|---|
| 3461 | `fete()` | fonction |
| 3465 | `dispo()` | fonction fléchée |
| 3467 | `tirer()` | fonction |
| 3477 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3489)

| Ligne | Nom | Genre |
|---|---|---|
| 3495 | `fileApporter()` | fonction fléchée |
| 3496 | `parTerre()` | fonction fléchée |
| 3497 | `enAttente()` | fonction fléchée |
| 3498 | `nomSticker()` | fonction fléchée |
| 3499 | `enfiler()` | fonction |
| 3501 | `PETITS` | table / constante |
| 3502 | `srcPetit()` | fonction |
| 3511 | `coinS()` | fonction fléchée |
| 3512 | `bordCoin()` | fonction fléchée |
| 3513 | `xParTerre()` | fonction fléchée |
| 3514 | `bParTerre()` | fonction fléchée |
| 3515 | `placeLibre()` | fonction |
| 3516 | `ELS_TERRE` | table / constante |
| 3517 | `creerParTerre()` | fonction |
| 3533 | `majParTerre()` | fonction |
| 3550 | `etiquette()` | fonction |
| 3561 | `ramasser()` | fonction |
| 3577 | `apporter()` | fonction async |
| 3616 | `annonce()` | fonction |
| 3628 | `debloquer()` | fonction |
| 3636 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3644)

| Ligne | Nom | Genre |
|---|---|---|
| 3652 | `JOUR` | table / constante |
| 3653 | `dJour()` | fonction fléchée |
| 3654 | `fileJour()` | fonction fléchée |
| 3658 | `avent()` | fonction |
| 3664 | `tirageDuJour()` | fonction |
| 3675 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3684)

| Ligne | Nom | Genre |
|---|---|---|
| 3686 | `MOTS` | table / constante |
| 3714 | `DATES_PERSO` | table / constante |
| 3715 | `datePerso()` | fonction fléchée |
| 3716 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3722)

| Ligne | Nom | Genre |
|---|---|---|
| 3730 | `THEMES` | table / constante |
| 3733 | `THEMES_OFF` | table / constante |
| 3734 | `PHRASES` | table / constante |
| 3842 | `MOMENTS` | table / constante |
| 3843 | `pourAlexis()` | fonction fléchée |
| 3844 | `prenomUtil()` | fonction fléchée |
| 3845 | `pourToi()` | fonction fléchée |
| 3846 | `theme()` | fonction fléchée |
| 3848 | `phraseOk()` | fonction |
| 3854 | `texteDe()` | fonction fléchée |
| 3855 | `cle()` | fonction fléchée |
| 3857 | `choisirPhrase()` | fonction |
| 3870 | `momentTexte()` | fonction |
| 3875 | `momentDuJour()` | fonction |
| 3884 | `surprise()` | fonction |
| 3891 | `parler()` | fonction |
| 3907 | `phrase()` | fonction async |
| 3933 | `SRC` | table / constante |
| 3941 | `tirageMot()` | fonction fléchée |
| 3942 | `lettre()` | fonction async |
| 3964 | `ouvrirLettre()` | fonction |
| 3987 | `fermerLettre()` | fonction |
| 3994 | `surUI()` | fonction fléchée |
| 4008 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4025)

| Ligne | Nom | Genre |
|---|---|---|
| 4026 | `majPour()` | fonction |
| 4036 | `phrasesReglage()` | fonction |
| 4037 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4039)

| Ligne | Nom | Genre |
|---|---|---|
| 4040 | `majEssais()` | fonction |
| 4051 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4071)

| Ligne | Nom | Genre |
|---|---|---|
| 4074 | `TROUVAILLE_MIN` | table / constante |
| 4075 | `jourDe()` | fonction fléchée |
| 4076 | `stats()` | fonction fléchée |
| 4077 | `VALEUR` | table / constante |
| 4079 | `UNITE` | table / constante |
| 4080 | `duree()` | fonction fléchée |
| 4081 | `progres()` | fonction |
| 4087 | `compter()` | fonction |
| 4088 | `paliers()` | fonction |
| 4112 | `trouvaillePrete()` | fonction fléchée |
| 4114 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4122)

| Ligne | Nom | Genre |
|---|---|---|
| 4124 | `NIVEAUX` | table / constante |
| 4126 | `amitie()` | fonction |
| 4134 | `majAmitie()` | fonction |
| 4142 | `HUMEURS` | table / constante |
| 4143 | `BOOST` | table / constante |
| 4144 | `humeur()` | fonction |
| 4155 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4165)

| Ligne | Nom | Genre |
|---|---|---|
| 4166 | `norm()` | fonction fléchée |
| 4167 | `MOIS` | table / constante |
| 4168 | `quand()` | fonction |
| 4174 | `VIA` | table / constante |
| 4176 | `obtenu()` | fonction |
| 4181 | `boutonImage()` | fonction fléchée |
| 4184 | `VUE` | table / constante |
| 4187 | `charger()` | fonction fléchée |
| 4188 | `dessinSticker()` | fonction async |
| 4257 | `imageSticker()` | fonction async |
| 4274 | `voirAttr()` | fonction fléchée |
| 4275 | `carte()` | fonction |
| 4281 | `majAlbum()` | fonction |

### 2.6 : un sticker trouvé, en grand (la loupe) (ligne 4314)

| Ligne | Nom | Genre |
|---|---|---|
| 4320 | `ouvrirLoupe()` | fonction |
| 4333 | `fermerLoupe()` | fonction |

### 2.6 : une image de tout l'album, à garder ou à envoyer (ligne 4352)

| Ligne | Nom | Genre |
|---|---|---|
| 4355 | `imageAlbum()` | fonction async |

### 2.6 : passer l'album d'une installation de Ramsès à l'autre (ligne 4410)

| Ligne | Nom | Genre |
|---|---|---|
| 4415 | `CODE_TETE` | table / constante |
| 4416 | `b64()` | fonction fléchée |
| 4417 | `deB64()` | fonction fléchée |
| 4418 | `passer()` | fonction fléchée |
| 4419 | `codeAlbum()` | fonction async |
| 4424 | `lireCode()` | fonction async |
| 4433 | `positif()` | fonction fléchée |
| 4434 | `UN_JOUR` | table / constante |
| 4436 | `STATS_LOCALES` | table / constante |
| 4439 | `fusionner()` | fonction |
| 4465 | `montrerTransfert()` | fonction |

### Pointeur (ligne 4496)

| Ligne | Nom | Genre |
|---|---|---|
| 4497 | `PRENANT` | table / constante |
| 4498 | `ALPHA` | table / constante |
| 4501 | `imagePrete()` | fonction fléchée |
| 4502 | `alphaDe()` | fonction |
| 4510 | `touche()` | fonction |
| 4526 | `dans()` | fonction |
| 4527 | `setIgnore()` | fonction |
| 4537 | `DECOUPE` | table / constante |
| 4541 | `GRILLE` | table / constante |
| 4542 | `MASQUES` | table / constante |
| 4543 | `lireAlpha()` | fonction |
| 4553 | `masqueDe()` | fonction |
| 4578 | `masqueImage()` | fonction |
| 4587 | `MASQUES_CANVAS` | table / constante |
| 4588 | `masqueCanvas()` | fonction |
| 4599 | `mul2()` | fonction fléchée |
| 4600 | `ANGLE` | table / constante |
| 4601 | `lineaire()` | fonction |
| 4619 | `SANS_FOND` | table / constante |
| 4620 | `sansFond()` | fonction fléchée |
| 4624 | `DEPASSE_NUL` | table / constante |
| 4625 | `nombresPx()` | fonction fléchée |
| 4626 | `depasse()` | fonction |
| 4638 | `plus()` | fonction fléchée |
| 4639 | `fois()` | fonction fléchée |
| 4641 | `dedans()` | fonction |
| 4649 | `rayons()` | fonction |
| 4657 | `retrait()` | fonction fléchée |
| 4660 | `polygone()` | fonction |
| 4676 | `pseudoCoins()` | fonction |
| 4701 | `clipPolygone()` | fonction |
| 4710 | `MASQUES_TEXTE` | table / constante |
| 4711 | `masqueTexte()` | fonction |
| 4744 | `MASQUES_TOURNES` | table / constante |
| 4745 | `masqueTourne()` | fonction |
| 4760 | `texteDirect()` | fonction fléchée |
| 4763 | `OPACITE_MIN` | table / constante |
| 4766 | `MV_MAX` | table / constante |
| 4770 | `TOL_DESSIN` | table / constante |
| 4771 | `ETAT_DECOUPE` | table / constante |
| 4773 | `formes()` | fonction |
| 4914 | `filtreSeul()` | fonction |
| 4915 | `DEPL` | table / constante |
| 4927 | `FORME_MAX` | table / constante |
| 4928 | `memesNombres()` | fonction fléchée |
| 4930 | `boucleDecoupe()` | fonction |
| 4959 | `etatDecoupe()` | fonction |
| 4960 | `demarrerDecoupe()` | fonction |
| 4966 | `activite()` | fonction |
| 4971 | `curseur()` | fonction |

### Gestes sur le chat (ligne 5018)

| Ligne | Nom | Genre |
|---|---|---|
| 5020 | `remiseAZero()` | fonction |
| 5068 | `majPortage()` | fonction |
| 5080 | `lacherChat()` | fonction |
| 5110 | `chute()` | fonction async |

### Menus (ligne 5130)

| Ligne | Nom | Genre |
|---|---|---|
| 5131 | `modele()` | fonction |
| 5154 | `menuContextuel()` | fonction |
| 5158 | `menuHTML()` | fonction |
| 5180 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 5184)

| Ligne | Nom | Genre |
|---|---|---|
| 5185 | `majTenues()` | fonction |
| 5189 | `REACTIONS` | table / constante |
| 5242 | `RACCOURCI` | table / constante |
| 5244 | `auNaturel()` | fonction |
| 5248 | `majReactions()` | fonction |
| 5258 | `DEMOS` | table / constante |
| 5283 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 5339)

| Ligne | Nom | Genre |
|---|---|---|
| 5345 | `placerFenetre()` | fonction |
| 5361 | `sousDelai()` | fonction fléchée |
| 5362 | `presDe()` | fonction fléchée |
| 5363 | `placer1()` | fonction async |
| 5388 | `relireBornes()` | fonction async |
| 5394 | `verifierPlace()` | fonction async |
| 5411 | `echecPlace()` | fonction |
| 5419 | `etendre()` | fonction async |
| 5437 | `besoinFenetre()` | fonction |
| 5445 | `etatFenetre()` | fonction |
| 5455 | `surveillerFenetre()` | fonction |
| 5467 | `taille()` | fonction async |
| 5468 | `zone()` | fonction async |
| 5478 | `quitterBureau()` | fonction async |
| 5486 | `remettre()` | fonction async |
| 5497 | `icone()` | fonction |
| 5514 | `infobulle()` | fonction |
| 5519 | `majTray()` | fonction |
| 5524 | `transparenteOk()` | fonction fléchée |
| 5525 | `entrerBureau()` | fonction async |
| 5562 | `modeFenetre()` | fonction |
| 5600 | `initApp()` | fonction async |
| 5612 | `afficherInstall()` | fonction |

### Démarrage (ligne 5627)

| Ligne | Nom | Genre |
|---|---|---|
| 5628 | `demarrerChat()` | fonction |
| 5658 | `reglagesRecus()` | fonction |
| 5697 | `horloge()` | fonction fléchée |

## windows/app/main.js (633 lignes)

| Ligne | Nom | Genre |
|---|---|---|
| 47 | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |
| 56 | `demarrer()` | fonction |
| 69 | `liens()` | fonction |
| 88 | `creerChat()` | fonction |
| 131 | `montrer()` | fonction |
| 140 | `quandFormeRecue()` | fonction |
| 146 | `repeindre()` | fonction |
| 155 | `recreerChat()` | fonction |
| 163 | `verifierChat()` | fonction |
| 176 | `photoEcran()` | fonction |
| 191 | `pointsVides()` | fonction |
| 209 | `juger()` | fonction |
| 222 | `controler()` | fonction |
| 248 | `premiereFois()` | fonction |
| 255 | `demander()` | fonction |
| 269 | `signalerDecoupe()` | fonction |
| 279 | `recontroler()` | fonction |
| 290 | `noterControle()` | fonction |
| 302 | `relancer()` | fonction |
| 311 | `changerAffichage()` | fonction |
| 317 | `fondNoir()` | fonction |
| 326 | `texteDiagnostic()` | fonction |
| 347 | `copierDiagnostic()` | fonction |
| 365 | `ouvrirReglages()` | fonction |
| 382 | `retour()` | fonction |
| 400 | `ouvrirPhrases()` | fonction |
| 413 | `traduire()` | fonction |
| 423 | `menuParDefaut()` | fonction |
| 430 | `fenetre:options` | canal appelé par preload.js |
| 431 | `fenetre:setOptions` | canal appelé par preload.js |
| 439 | `fenetre:reglages` | canal appelé par preload.js |
| 440 | `fenetre:retour` | canal appelé par preload.js |
| 443 | `reglages:partager` | canal appelé par preload.js |
| 449 | `fenetre:ignorer` | canal appelé par preload.js |
| 463 | `fenetre:forme` | canal appelé par preload.js |
| 500 | `fenetre:bornes` | canal appelé par preload.js |
| 511 | `pointAvantTaille()` | fonction |
| 518 | `pointApresTaille()` | fonction |
| 537 | `poserBornes()` | fonction |
| 541 | `fenetre:setBornes` | canal appelé par preload.js |
| 553 | `fenetre:placer` | canal appelé par preload.js |
| 559 | `ecran:tous` | canal appelé par preload.js |
| 560 | `ecran:curseur` | canal appelé par preload.js |
| 561 | `menu:popup` | canal appelé par preload.js |
| 565 | `tray:set` | canal appelé par preload.js |
| 571 | `raccourci:ajouter` | canal appelé par preload.js |
| 576 | `raccourci:retirer` | canal appelé par preload.js |
| 577 | `app:icone` | canal appelé par preload.js |

## windows/app/preload.js (79 lignes)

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
| 52 | `window.setShape` | `fenetre:forme` |
| 56 | `screen.getAllDisplays` | `ecran:tous` |
| 57 | `screen.getCursorScreenPoint` | `ecran:curseur` |
| 60 | `Menu.popup` | `menu:popup` |
| 63 | `tray.set` | `tray:set` |
| 66 | `globalShortcut.register` | `raccourci:ajouter` |
| 67 | `globalShortcut.unregisterAll` | `raccourci:retirer` |
| 74 | `app.dock.setIcon` | `app:icone` |

