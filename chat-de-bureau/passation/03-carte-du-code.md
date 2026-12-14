# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 8755242 du 2026-12-13). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5260 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 270 | Feuille de style (CSS). |
| 271 à 409 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 410 à 5258 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 410 | Constantes, état global et utilitaires (début du script) | 60 |
| 593 | Scène et images | 16 |
| 702 | Transitions entre les images | 4 |
| 803 | Effets | 11 |
| 863 | Comportement autonome | 12 |
| 1012 | Cache-cache, masquer | 11 |
| 1133 | Réactions | 5 |
| 1175 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1546 | Objets : jouets, carton, visiteurs | 10 |
| 1596 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1771 | Carton (au naturel) | 9 |
| 1956 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2060 | Scènes du chat au naturel (1.7) | 4 |
| 2159 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2308 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2354 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 11 |
| 2563 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2603 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2640 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2895 | 2.0 : lancer la souris | 10 |
| 3110 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3227 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3471 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3502 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3657 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3697 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3735 | Ses petites phrases (1.8) | 24 |
| 4033 | Son rythme | 0 |
| 4038 | Pour qui, ses petites phrases | 3 |
| 4052 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4084 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4135 | Amitié et humeur (1.8) | 7 |
| 4178 | L'album, dans la page de réglages | 13 |
| 4327 | 2.6 : un sticker trouvé, en grand (la loupe) | 2 |
| 4365 | 2.6 : une image de tout l'album, à garder ou à envoyer | 1 |
| 4423 | 2.6 : passer l'album d'une installation de Ramsès à l'autre | 11 |
| 4509 | Pointeur | 8 |
| 4593 | Gestes sur le chat | 4 |
| 4701 | Menus | 4 |
| 4755 | Vitrine : garde-robe, réactions, transitions | 7 |
| 4910 | Mode bureau (application installée) | 20 |
| 5167 | Démarrage | 3 |

### Constantes, état global et utilitaires (début du script) (ligne 410)

| Ligne | Nom | Genre |
|---|---|---|
| 414 | `RM` | table / constante |
| 415 | `NOMS` | table / constante |
| 416 | `IDS` | table / constante |
| 417 | `NAT` | table / constante |
| 418 | `BASE` | table / constante |
| 419 | `posesDe()` | fonction fléchée |
| 421 | `EXTRA` | table / constante |
| 432 | `T4` | table / constante |
| 433 | `CYCLE` | table / constante |
| 438 | `pasDe()` | fonction fléchée |
| 441 | `BOUCHE` | table / constante |
| 442 | `EXTRA_NAT` | table / constante |
| 443 | `OUVRE` | table / constante |
| 444 | `COUCHE` | table / constante |
| 445 | `SOMMEIL` | table / constante |
| 446 | `FACE_G` | table / constante |
| 447 | `TAILLES` | table / constante |
| 448 | `OPTS` | table / constante |
| 450 | `lire()` | fonction fléchée |
| 453 | `ROLE` | table / constante |
| 454 | `APERCU` | table / constante |
| 463 | `photo()` | fonction fléchée |
| 464 | `partager()` | fonction |
| 471 | `sauver()` | fonction fléchée |
| 473 | `IM` | table / constante |
| 474 | `charge()` | fonction |
| 479 | `NEUVES` | table / constante |
| 485 | `neuve()` | fonction fléchée |
| 488 | `CROISSANT` | table / constante |
| 490 | `essai()` | fonction fléchée |
| 492 | `OPT` | table / constante |
| 493 | `aPose()` | fonction fléchée |
| 495 | `DE_FACE` | table / constante |
| 497 | `imgDe()` | fonction fléchée |
| 501 | `DX` | table / constante |
| 502 | `nez()` | fonction |
| 509 | `recaler()` | fonction |
| 519 | `caler()` | fonction |
| 536 | `voile()` | fonction |
| 541 | `revoile()` | fonction fléchée |
| 542 | `devoiler()` | fonction fléchée |
| 543 | `voiler()` | fonction fléchée |
| 546 | `PAUSE` | table / constante |
| 547 | `dPause()` | fonction fléchée |
| 560 | `tirage()` | fonction fléchée |
| 563 | `rnd()` | fonction fléchée |
| 564 | `pick()` | fonction fléchée |
| 565 | `u()` | fonction fléchée |
| 566 | `nat()` | fonction fléchée |
| 567 | `nuit()` | fonction fléchée |
| 576 | `largeurCoin()` | fonction fléchée |
| 577 | `gaucheB()` | fonction fléchée |
| 578 | `droiteB()` | fonction fléchée |
| 581 | `demiLarge()` | fonction |
| 586 | `clampX()` | fonction fléchée |
| 587 | `dansBande()` | fonction fléchée |
| 588 | `hauteur()` | fonction fléchée |
| 589 | `dire()` | fonction fléchée |
| 590 | `anim()` | fonction fléchée |
| 591 | `S()` | fonction fléchée |

### Scène et images (ligne 593)

| Ligne | Nom | Genre |
|---|---|---|
| 594 | `geo()` | fonction |
| 606 | `placer()` | fonction fléchée |
| 607 | `setImg()` | fonction |
| 619 | `majBouche()` | fonction |
| 629 | `couches()` | fonction |
| 630 | `arret()` | fonction |
| 632 | `varier()` | fonction |
| 640 | `CLIGNE` | table / constante |
| 641 | `CLIGNE2` | table / constante |
| 642 | `boucle()` | fonction |
| 675 | `cligner()` | fonction fléchée |
| 677 | `clignerLent()` | fonction async |
| 684 | `sendormir()` | fonction async |
| 694 | `respire()` | fonction |
| 695 | `versTenue()` | fonction |
| 700 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 702)

| Ligne | Nom | Genre |
|---|---|---|
| 703 | `transition()` | fonction |
| 715 | `TR` | table / constante |
| 789 | `attenteMs()` | fonction fléchée |
| 790 | `poser()` | fonction async |

### Effets (ligne 803)

| Ligne | Nom | Genre |
|---|---|---|
| 804 | `coller()` | fonction |
| 812 | `face()` | fonction fléchée |
| 813 | `zzz()` | fonction |
| 814 | `coeurs()` | fonction |
| 815 | `poussiere()` | fonction |
| 816 | `pouf()` | fonction |
| 824 | `paillettes()` | fonction |
| 833 | `pluie()` | fonction |
| 841 | `bulle()` | fonction |
| 849 | `effet()` | fonction |
| 855 | `finEffets()` | fonction |

### Comportement autonome (ligne 863)

| Ligne | Nom | Genre |
|---|---|---|
| 864 | `ACTS` | table / constante |
| 899 | `RYTHMES` | table / constante |
| 904 | `rythme()` | fonction fléchée |
| 905 | `CALMES` | table / constante |
| 907 | `MARCHE` | table / constante |
| 908 | `homeX()` | fonction fléchée |
| 909 | `cible()` | fonction |
| 917 | `choisir()` | fonction |
| 928 | `attendre()` | fonction |
| 935 | `marcher()` | fonction async |
| 956 | `agir()` | fonction async |
| 997 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 1012)

| Ligne | Nom | Genre |
|---|---|---|
| 1013 | `sousBarre()` | fonction fléchée |
| 1015 | `plongeon()` | fonction async |
| 1028 | `bondir()` | fonction async |
| 1041 | `enfoncer()` | fonction |
| 1046 | `clignePeek()` | fonction |
| 1051 | `epier()` | fonction async |
| 1073 | `replonger()` | fonction async |
| 1077 | `cacheCache()` | fonction async |
| 1109 | `masquer()` | fonction async |
| 1119 | `montrer()` | fonction |
| 1131 | `basculer()` | fonction fléchée |

### Réactions (ligne 1133)

| Ligne | Nom | Genre |
|---|---|---|
| 1134 | `sursaut()` | fonction async |
| 1141 | `caresse()` | fonction async |
| 1154 | `suivre()` | fonction async |
| 1161 | `sieste()` | fonction async |
| 1168 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1175)

| Ligne | Nom | Genre |
|---|---|---|
| 1177 | `tenir()` | fonction fléchée |
| 1179 | `pendant()` | fonction |
| 1193 | `yeux()` | fonction async |
| 1199 | `SECOUE` | table / constante |
| 1201 | `lairDeRien()` | fonction async |
| 1208 | `piquer()` | fonction async |
| 1237 | `fixer()` | fonction async |
| 1271 | `folie()` | fonction async |
| 1301 | `eternuer()` | fonction async |
| 1322 | `tortiller()` | fonction async |
| 1332 | `bouder()` | fonction async |
| 1356 | `patte()` | fonction async |
| 1379 | `bondirSur()` | fonction async |
| 1399 | `chasse()` | fonction async |
| 1413 | `laser()` | fonction async |
| 1460 | `papillon()` | fonction async |
| 1518 | `bailler()` | fonction async |
| 1528 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1546)

| Ligne | Nom | Genre |
|---|---|---|
| 1547 | `OBJ` | table / constante |
| 1548 | `VISITABLE` | table / constante |
| 1551 | `objet()` | fonction |
| 1559 | `oter()` | fonction |
| 1560 | `ranger()` | fonction |
| 1566 | `regarder()` | fonction fléchée |
| 1568 | `courir()` | fonction |
| 1585 | `rouler()` | fonction |
| 1593 | `trembler()` | fonction fléchée |
| 1594 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1596)

| Ligne | Nom | Genre |
|---|---|---|
| 1597 | `LARG` | table / constante |
| 1599 | `lacher()` | fonction |
| 1607 | `prendre()` | fonction |
| 1609 | `sauter()` | fonction async |
| 1622 | `papier()` | fonction async |
| 1666 | `sourisJouet()` | fonction async |
| 1716 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1771)

| Ligne | Nom | Genre |
|---|---|---|
| 1772 | `CARTON` | table / constante |
| 1773 | `carton()` | fonction fléchée |
| 1776 | `cartonImages()` | fonction async |
| 1795 | `dansLeCarton()` | fonction async |
| 1850 | `CARTON_COUCHE` | table / constante |
| 1851 | `YEUX_ASSIS` | table / constante |
| 1852 | `fondre()` | fonction async |
| 1864 | `contreLeCarton()` | fonction async |
| 1887 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1956)

| Ligne | Nom | Genre |
|---|---|---|
| 1957 | `oiseau()` | fonction async |
| 1993 | `galoper()` | fonction async |
| 2010 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2060)

| Ligne | Nom | Genre |
|---|---|---|
| 2063 | `jouetVu()` | fonction |
| 2069 | `reclamer()` | fonction async |
| 2092 | `stylo()` | fonction async |
| 2133 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2159)

| Ligne | Nom | Genre |
|---|---|---|
| 2162 | `eclabousser()` | fonction |
| 2164 | `sautPoisson()` | fonction |
| 2182 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2308)

| Ligne | Nom | Genre |
|---|---|---|
| 2309 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2354)

| Ligne | Nom | Genre |
|---|---|---|
| 2373 | `ARBRE` | table / constante |
| 2387 | `SAUT_PLATEAU` | table / constante |
| 2388 | `SAUT_PANIER` | table / constante |
| 2390 | `TETE` | table / constante |
| 2392 | `ARBRE_ETAPES` | table / constante |
| 2393 | `etapesArbre()` | fonction |
| 2400 | `ARBRE_IM` | table / constante |
| 2401 | `arbrePret()` | fonction fléchée |
| 2402 | `grimpePret()` | fonction fléchée |
| 2403 | `hautArbre()` | fonction fléchée |
| 2405 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2563)

| Ligne | Nom | Genre |
|---|---|---|
| 2564 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2603)

| Ligne | Nom | Genre |
|---|---|---|
| 2604 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2640)

| Ligne | Nom | Genre |
|---|---|---|
| 2653 | `milieu()` | fonction fléchée |
| 2654 | `hautPause()` | fonction fléchée |
| 2655 | `percher()` | fonction |
| 2656 | `pretPause()` | fonction |
| 2657 | `etapeSuivante()` | fonction |
| 2662 | `lancerPause()` | fonction |
| 2667 | `descendre()` | fonction async |
| 2676 | `auMilieu()` | fonction async |
| 2685 | `monterPause()` | fonction async |
| 2710 | `battement()` | fonction |
| 2718 | `toc()` | fonction |
| 2723 | `reclamerPause()` | fonction async |
| 2764 | `insisterPause()` | fonction async |
| 2783 | `exigerPause()` | fonction async |
| 2818 | `ETAPES` | table / constante |
| 2820 | `pauseGagnee()` | fonction |
| 2832 | `rentrerPause()` | fonction async |
| 2847 | `pasMaintenant()` | fonction |
| 2862 | `arreterPause()` | fonction |
| 2868 | `clicPause()` | fonction |
| 2870 | `etatPause()` | fonction |
| 2872 | `PAS_REPRISE` | table / constante |
| 2873 | `suiviPause()` | fonction |
| 2883 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2895)

| Ligne | Nom | Genre |
|---|---|---|
| 2901 | `GRAVITE` | table / constante |
| 2902 | `OCCUPE` | table / constante |
| 2903 | `jouetLancable()` | fonction |
| 2911 | `finJouet()` | fonction |
| 2919 | `hautJouet()` | fonction fléchée |
| 2920 | `saisirJouet()` | fonction |
| 2957 | `lacherJouet()` | fonction |
| 2976 | `voler()` | fonction |
| 3018 | `rapporterJouet()` | fonction async |
| 3102 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3110)

| Ligne | Nom | Genre |
|---|---|---|
| 3111 | `grilleCoeur()` | fonction |
| 3122 | `coeurDessin()` | fonction async |
| 3166 | `repondu()` | fonction fléchée |
| 3167 | `clic()` | fonction |
| 3177 | `tenue()` | fonction async |
| 3186 | `habiller()` | fonction async |
| 3208 | `tenueSuivante()` | fonction fléchée |
| 3211 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3227)

| Ligne | Nom | Genre |
|---|---|---|
| 3228 | `LILOU` | table / constante |
| 3230 | `fr()` | fonction fléchée |
| 3231 | `alexis()` | fonction fléchée |
| 3232 | `deNom()` | fonction fléchée |
| 3235 | `STK` | table / constante |
| 3372 | `DESSINS_STK` | table / constante |
| 3373 | `DESSIN_Z` | table / constante |
| 3375 | `PALETTE` | table / constante |
| 3376 | `PIXELS` | table / constante |
| 3423 | `PIPS` | table / constante |
| 3426 | `pixels()` | fonction fléchée |
| 3427 | `DECO` | table / constante |
| 3430 | `stk()` | fonction fléchée |
| 3431 | `RAR` | table / constante |
| 3432 | `COEUR_IN` | table / constante |
| 3433 | `texteSticker()` | fonction |
| 3437 | `brille()` | fonction fléchée |
| 3438 | `srcSticker()` | fonction fléchée |
| 3439 | `htmlDeco()` | fonction fléchée |
| 3442 | `htmlSticker()` | fonction |
| 3455 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3471)

| Ligne | Nom | Genre |
|---|---|---|
| 3474 | `fete()` | fonction |
| 3478 | `dispo()` | fonction fléchée |
| 3480 | `tirer()` | fonction |
| 3490 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3502)

| Ligne | Nom | Genre |
|---|---|---|
| 3508 | `fileApporter()` | fonction fléchée |
| 3509 | `parTerre()` | fonction fléchée |
| 3510 | `enAttente()` | fonction fléchée |
| 3511 | `nomSticker()` | fonction fléchée |
| 3512 | `enfiler()` | fonction |
| 3514 | `PETITS` | table / constante |
| 3515 | `srcPetit()` | fonction |
| 3524 | `coinS()` | fonction fléchée |
| 3525 | `bordCoin()` | fonction fléchée |
| 3526 | `xParTerre()` | fonction fléchée |
| 3527 | `bParTerre()` | fonction fléchée |
| 3528 | `placeLibre()` | fonction |
| 3529 | `ELS_TERRE` | table / constante |
| 3530 | `creerParTerre()` | fonction |
| 3546 | `majParTerre()` | fonction |
| 3563 | `etiquette()` | fonction |
| 3574 | `ramasser()` | fonction |
| 3590 | `apporter()` | fonction async |
| 3629 | `annonce()` | fonction |
| 3641 | `debloquer()` | fonction |
| 3649 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3657)

| Ligne | Nom | Genre |
|---|---|---|
| 3665 | `JOUR` | table / constante |
| 3666 | `dJour()` | fonction fléchée |
| 3667 | `fileJour()` | fonction fléchée |
| 3671 | `avent()` | fonction |
| 3677 | `tirageDuJour()` | fonction |
| 3688 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3697)

| Ligne | Nom | Genre |
|---|---|---|
| 3699 | `MOTS` | table / constante |
| 3727 | `DATES_PERSO` | table / constante |
| 3728 | `datePerso()` | fonction fléchée |
| 3729 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3735)

| Ligne | Nom | Genre |
|---|---|---|
| 3743 | `THEMES` | table / constante |
| 3746 | `THEMES_OFF` | table / constante |
| 3747 | `PHRASES` | table / constante |
| 3855 | `MOMENTS` | table / constante |
| 3856 | `pourAlexis()` | fonction fléchée |
| 3857 | `prenomUtil()` | fonction fléchée |
| 3858 | `pourToi()` | fonction fléchée |
| 3859 | `theme()` | fonction fléchée |
| 3861 | `phraseOk()` | fonction |
| 3867 | `texteDe()` | fonction fléchée |
| 3868 | `cle()` | fonction fléchée |
| 3870 | `choisirPhrase()` | fonction |
| 3883 | `momentTexte()` | fonction |
| 3888 | `momentDuJour()` | fonction |
| 3897 | `surprise()` | fonction |
| 3904 | `parler()` | fonction |
| 3920 | `phrase()` | fonction async |
| 3946 | `SRC` | table / constante |
| 3954 | `tirageMot()` | fonction fléchée |
| 3955 | `lettre()` | fonction async |
| 3977 | `ouvrirLettre()` | fonction |
| 4000 | `fermerLettre()` | fonction |
| 4007 | `surUI()` | fonction fléchée |
| 4021 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4038)

| Ligne | Nom | Genre |
|---|---|---|
| 4039 | `majPour()` | fonction |
| 4049 | `phrasesReglage()` | fonction |
| 4050 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4052)

| Ligne | Nom | Genre |
|---|---|---|
| 4053 | `majEssais()` | fonction |
| 4064 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4084)

| Ligne | Nom | Genre |
|---|---|---|
| 4087 | `TROUVAILLE_MIN` | table / constante |
| 4088 | `jourDe()` | fonction fléchée |
| 4089 | `stats()` | fonction fléchée |
| 4090 | `VALEUR` | table / constante |
| 4092 | `UNITE` | table / constante |
| 4093 | `duree()` | fonction fléchée |
| 4094 | `progres()` | fonction |
| 4100 | `compter()` | fonction |
| 4101 | `paliers()` | fonction |
| 4125 | `trouvaillePrete()` | fonction fléchée |
| 4127 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4135)

| Ligne | Nom | Genre |
|---|---|---|
| 4137 | `NIVEAUX` | table / constante |
| 4139 | `amitie()` | fonction |
| 4147 | `majAmitie()` | fonction |
| 4155 | `HUMEURS` | table / constante |
| 4156 | `BOOST` | table / constante |
| 4157 | `humeur()` | fonction |
| 4168 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4178)

| Ligne | Nom | Genre |
|---|---|---|
| 4179 | `norm()` | fonction fléchée |
| 4180 | `MOIS` | table / constante |
| 4181 | `quand()` | fonction |
| 4187 | `VIA` | table / constante |
| 4189 | `obtenu()` | fonction |
| 4194 | `boutonImage()` | fonction fléchée |
| 4197 | `VUE` | table / constante |
| 4200 | `charger()` | fonction fléchée |
| 4201 | `dessinSticker()` | fonction async |
| 4270 | `imageSticker()` | fonction async |
| 4287 | `voirAttr()` | fonction fléchée |
| 4288 | `carte()` | fonction |
| 4294 | `majAlbum()` | fonction |

### 2.6 : un sticker trouvé, en grand (la loupe) (ligne 4327)

| Ligne | Nom | Genre |
|---|---|---|
| 4333 | `ouvrirLoupe()` | fonction |
| 4346 | `fermerLoupe()` | fonction |

### 2.6 : une image de tout l'album, à garder ou à envoyer (ligne 4365)

| Ligne | Nom | Genre |
|---|---|---|
| 4368 | `imageAlbum()` | fonction async |

### 2.6 : passer l'album d'une installation de Ramsès à l'autre (ligne 4423)

| Ligne | Nom | Genre |
|---|---|---|
| 4428 | `CODE_TETE` | table / constante |
| 4429 | `b64()` | fonction fléchée |
| 4430 | `deB64()` | fonction fléchée |
| 4431 | `passer()` | fonction fléchée |
| 4432 | `codeAlbum()` | fonction async |
| 4437 | `lireCode()` | fonction async |
| 4446 | `positif()` | fonction fléchée |
| 4447 | `UN_JOUR` | table / constante |
| 4449 | `STATS_LOCALES` | table / constante |
| 4452 | `fusionner()` | fonction |
| 4478 | `montrerTransfert()` | fonction |

### Pointeur (ligne 4509)

| Ligne | Nom | Genre |
|---|---|---|
| 4510 | `PRENANT` | table / constante |
| 4511 | `ALPHA` | table / constante |
| 4512 | `alphaDe()` | fonction |
| 4519 | `touche()` | fonction |
| 4535 | `dans()` | fonction |
| 4536 | `setIgnore()` | fonction |
| 4541 | `activite()` | fonction |
| 4546 | `curseur()` | fonction |

### Gestes sur le chat (ligne 4593)

| Ligne | Nom | Genre |
|---|---|---|
| 4595 | `remiseAZero()` | fonction |
| 4643 | `majPortage()` | fonction |
| 4655 | `lacherChat()` | fonction |
| 4681 | `chute()` | fonction async |

### Menus (ligne 4701)

| Ligne | Nom | Genre |
|---|---|---|
| 4702 | `modele()` | fonction |
| 4725 | `menuContextuel()` | fonction |
| 4729 | `menuHTML()` | fonction |
| 4751 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 4755)

| Ligne | Nom | Genre |
|---|---|---|
| 4756 | `majTenues()` | fonction |
| 4760 | `REACTIONS` | table / constante |
| 4813 | `RACCOURCI` | table / constante |
| 4815 | `auNaturel()` | fonction |
| 4819 | `majReactions()` | fonction |
| 4829 | `DEMOS` | table / constante |
| 4854 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 4910)

| Ligne | Nom | Genre |
|---|---|---|
| 4916 | `placerFenetre()` | fonction |
| 4929 | `presDe()` | fonction fléchée |
| 4930 | `placer1()` | fonction async |
| 4954 | `relireBornes()` | fonction async |
| 4960 | `verifierPlace()` | fonction async |
| 4977 | `echecPlace()` | fonction |
| 4985 | `etendre()` | fonction async |
| 5003 | `besoinFenetre()` | fonction |
| 5010 | `surveillerFenetre()` | fonction |
| 5016 | `taille()` | fonction async |
| 5017 | `zone()` | fonction async |
| 5027 | `quitterBureau()` | fonction async |
| 5035 | `remettre()` | fonction async |
| 5046 | `icone()` | fonction |
| 5063 | `infobulle()` | fonction |
| 5068 | `majTray()` | fonction |
| 5072 | `entrerBureau()` | fonction async |
| 5104 | `modeFenetre()` | fonction |
| 5140 | `initApp()` | fonction async |
| 5152 | `afficherInstall()` | fonction |

### Démarrage (ligne 5167)

| Ligne | Nom | Genre |
|---|---|---|
| 5168 | `demarrerChat()` | fonction |
| 5198 | `reglagesRecus()` | fonction |
| 5237 | `horloge()` | fonction fléchée |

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

