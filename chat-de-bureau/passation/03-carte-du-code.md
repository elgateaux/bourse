# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 48e1763 du 2026-12-14). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5374 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 272 | Feuille de style (CSS). |
| 273 à 411 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 412 à 5372 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 412 | Constantes, état global et utilitaires (début du script) | 60 |
| 595 | Scène et images | 16 |
| 704 | Transitions entre les images | 4 |
| 805 | Effets | 11 |
| 865 | Comportement autonome | 12 |
| 1014 | Cache-cache, masquer | 11 |
| 1135 | Réactions | 5 |
| 1177 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1548 | Objets : jouets, carton, visiteurs | 10 |
| 1598 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1773 | Carton (au naturel) | 9 |
| 1958 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2062 | Scènes du chat au naturel (1.7) | 4 |
| 2161 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2310 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2356 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 10 |
| 2538 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2578 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2615 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2870 | 2.0 : lancer la souris | 10 |
| 3085 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3202 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3446 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3477 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3632 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3672 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3710 | Ses petites phrases (1.8) | 24 |
| 4008 | Son rythme | 0 |
| 4013 | Pour qui, ses petites phrases | 3 |
| 4027 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4059 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4110 | Amitié et humeur (1.8) | 7 |
| 4153 | L'album, dans la page de réglages | 13 |
| 4302 | 2.6 : un sticker trouvé, en grand (la loupe) | 2 |
| 4340 | 2.6 : une image de tout l'album, à garder ou à envoyer | 1 |
| 4398 | 2.6 : passer l'album d'une installation de Ramsès à l'autre | 11 |
| 4484 | Pointeur | 25 |
| 4706 | Gestes sur le chat | 4 |
| 4814 | Menus | 4 |
| 4868 | Vitrine : garde-robe, réactions, transitions | 7 |
| 5023 | Mode bureau (application installée) | 20 |
| 5281 | Démarrage | 3 |

### Constantes, état global et utilitaires (début du script) (ligne 412)

| Ligne | Nom | Genre |
|---|---|---|
| 416 | `RM` | table / constante |
| 417 | `NOMS` | table / constante |
| 418 | `IDS` | table / constante |
| 419 | `NAT` | table / constante |
| 420 | `BASE` | table / constante |
| 421 | `posesDe()` | fonction fléchée |
| 423 | `EXTRA` | table / constante |
| 434 | `T4` | table / constante |
| 435 | `CYCLE` | table / constante |
| 440 | `pasDe()` | fonction fléchée |
| 443 | `BOUCHE` | table / constante |
| 444 | `EXTRA_NAT` | table / constante |
| 445 | `OUVRE` | table / constante |
| 446 | `COUCHE` | table / constante |
| 447 | `SOMMEIL` | table / constante |
| 448 | `FACE_G` | table / constante |
| 449 | `TAILLES` | table / constante |
| 450 | `OPTS` | table / constante |
| 452 | `lire()` | fonction fléchée |
| 455 | `ROLE` | table / constante |
| 456 | `APERCU` | table / constante |
| 465 | `photo()` | fonction fléchée |
| 466 | `partager()` | fonction |
| 473 | `sauver()` | fonction fléchée |
| 475 | `IM` | table / constante |
| 476 | `charge()` | fonction |
| 481 | `NEUVES` | table / constante |
| 487 | `neuve()` | fonction fléchée |
| 490 | `CROISSANT` | table / constante |
| 492 | `essai()` | fonction fléchée |
| 494 | `OPT` | table / constante |
| 495 | `aPose()` | fonction fléchée |
| 497 | `DE_FACE` | table / constante |
| 499 | `imgDe()` | fonction fléchée |
| 503 | `DX` | table / constante |
| 504 | `nez()` | fonction |
| 511 | `recaler()` | fonction |
| 521 | `caler()` | fonction |
| 538 | `voile()` | fonction |
| 543 | `revoile()` | fonction fléchée |
| 544 | `devoiler()` | fonction fléchée |
| 545 | `voiler()` | fonction fléchée |
| 548 | `PAUSE` | table / constante |
| 549 | `dPause()` | fonction fléchée |
| 562 | `tirage()` | fonction fléchée |
| 565 | `rnd()` | fonction fléchée |
| 566 | `pick()` | fonction fléchée |
| 567 | `u()` | fonction fléchée |
| 568 | `nat()` | fonction fléchée |
| 569 | `nuit()` | fonction fléchée |
| 578 | `largeurCoin()` | fonction fléchée |
| 579 | `gaucheB()` | fonction fléchée |
| 580 | `droiteB()` | fonction fléchée |
| 583 | `demiLarge()` | fonction |
| 588 | `clampX()` | fonction fléchée |
| 589 | `dansBande()` | fonction fléchée |
| 590 | `hauteur()` | fonction fléchée |
| 591 | `dire()` | fonction fléchée |
| 592 | `anim()` | fonction fléchée |
| 593 | `S()` | fonction fléchée |

### Scène et images (ligne 595)

| Ligne | Nom | Genre |
|---|---|---|
| 596 | `geo()` | fonction |
| 608 | `placer()` | fonction fléchée |
| 609 | `setImg()` | fonction |
| 621 | `majBouche()` | fonction |
| 631 | `couches()` | fonction |
| 632 | `arret()` | fonction |
| 634 | `varier()` | fonction |
| 642 | `CLIGNE` | table / constante |
| 643 | `CLIGNE2` | table / constante |
| 644 | `boucle()` | fonction |
| 677 | `cligner()` | fonction fléchée |
| 679 | `clignerLent()` | fonction async |
| 686 | `sendormir()` | fonction async |
| 696 | `respire()` | fonction |
| 697 | `versTenue()` | fonction |
| 702 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 704)

| Ligne | Nom | Genre |
|---|---|---|
| 705 | `transition()` | fonction |
| 717 | `TR` | table / constante |
| 791 | `attenteMs()` | fonction fléchée |
| 792 | `poser()` | fonction async |

### Effets (ligne 805)

| Ligne | Nom | Genre |
|---|---|---|
| 806 | `coller()` | fonction |
| 814 | `face()` | fonction fléchée |
| 815 | `zzz()` | fonction |
| 816 | `coeurs()` | fonction |
| 817 | `poussiere()` | fonction |
| 818 | `pouf()` | fonction |
| 826 | `paillettes()` | fonction |
| 835 | `pluie()` | fonction |
| 843 | `bulle()` | fonction |
| 851 | `effet()` | fonction |
| 857 | `finEffets()` | fonction |

### Comportement autonome (ligne 865)

| Ligne | Nom | Genre |
|---|---|---|
| 866 | `ACTS` | table / constante |
| 901 | `RYTHMES` | table / constante |
| 906 | `rythme()` | fonction fléchée |
| 907 | `CALMES` | table / constante |
| 909 | `MARCHE` | table / constante |
| 910 | `homeX()` | fonction fléchée |
| 911 | `cible()` | fonction |
| 919 | `choisir()` | fonction |
| 930 | `attendre()` | fonction |
| 937 | `marcher()` | fonction async |
| 958 | `agir()` | fonction async |
| 999 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 1014)

| Ligne | Nom | Genre |
|---|---|---|
| 1015 | `sousBarre()` | fonction fléchée |
| 1017 | `plongeon()` | fonction async |
| 1030 | `bondir()` | fonction async |
| 1043 | `enfoncer()` | fonction |
| 1048 | `clignePeek()` | fonction |
| 1053 | `epier()` | fonction async |
| 1075 | `replonger()` | fonction async |
| 1079 | `cacheCache()` | fonction async |
| 1111 | `masquer()` | fonction async |
| 1121 | `montrer()` | fonction |
| 1133 | `basculer()` | fonction fléchée |

### Réactions (ligne 1135)

| Ligne | Nom | Genre |
|---|---|---|
| 1136 | `sursaut()` | fonction async |
| 1143 | `caresse()` | fonction async |
| 1156 | `suivre()` | fonction async |
| 1163 | `sieste()` | fonction async |
| 1170 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1177)

| Ligne | Nom | Genre |
|---|---|---|
| 1179 | `tenir()` | fonction fléchée |
| 1181 | `pendant()` | fonction |
| 1195 | `yeux()` | fonction async |
| 1201 | `SECOUE` | table / constante |
| 1203 | `lairDeRien()` | fonction async |
| 1210 | `piquer()` | fonction async |
| 1239 | `fixer()` | fonction async |
| 1273 | `folie()` | fonction async |
| 1303 | `eternuer()` | fonction async |
| 1324 | `tortiller()` | fonction async |
| 1334 | `bouder()` | fonction async |
| 1358 | `patte()` | fonction async |
| 1381 | `bondirSur()` | fonction async |
| 1401 | `chasse()` | fonction async |
| 1415 | `laser()` | fonction async |
| 1462 | `papillon()` | fonction async |
| 1520 | `bailler()` | fonction async |
| 1530 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1548)

| Ligne | Nom | Genre |
|---|---|---|
| 1549 | `OBJ` | table / constante |
| 1550 | `VISITABLE` | table / constante |
| 1553 | `objet()` | fonction |
| 1561 | `oter()` | fonction |
| 1562 | `ranger()` | fonction |
| 1568 | `regarder()` | fonction fléchée |
| 1570 | `courir()` | fonction |
| 1587 | `rouler()` | fonction |
| 1595 | `trembler()` | fonction fléchée |
| 1596 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1598)

| Ligne | Nom | Genre |
|---|---|---|
| 1599 | `LARG` | table / constante |
| 1601 | `lacher()` | fonction |
| 1609 | `prendre()` | fonction |
| 1611 | `sauter()` | fonction async |
| 1624 | `papier()` | fonction async |
| 1668 | `sourisJouet()` | fonction async |
| 1718 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1773)

| Ligne | Nom | Genre |
|---|---|---|
| 1774 | `CARTON` | table / constante |
| 1775 | `carton()` | fonction fléchée |
| 1778 | `cartonImages()` | fonction async |
| 1797 | `dansLeCarton()` | fonction async |
| 1852 | `CARTON_COUCHE` | table / constante |
| 1853 | `YEUX_ASSIS` | table / constante |
| 1854 | `fondre()` | fonction async |
| 1866 | `contreLeCarton()` | fonction async |
| 1889 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1958)

| Ligne | Nom | Genre |
|---|---|---|
| 1959 | `oiseau()` | fonction async |
| 1995 | `galoper()` | fonction async |
| 2012 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2062)

| Ligne | Nom | Genre |
|---|---|---|
| 2065 | `jouetVu()` | fonction |
| 2071 | `reclamer()` | fonction async |
| 2094 | `stylo()` | fonction async |
| 2135 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2161)

| Ligne | Nom | Genre |
|---|---|---|
| 2164 | `eclabousser()` | fonction |
| 2166 | `sautPoisson()` | fonction |
| 2184 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2310)

| Ligne | Nom | Genre |
|---|---|---|
| 2311 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2356)

| Ligne | Nom | Genre |
|---|---|---|
| 2375 | `ARBRE` | table / constante |
| 2381 | `SAUT_PLATEAU` | table / constante |
| 2382 | `SAUT_PANIER` | table / constante |
| 2384 | `TETE` | table / constante |
| 2386 | `ARBRE_ETAPES` | table / constante |
| 2387 | `etapesArbre()` | fonction |
| 2394 | `ARBRE_IM` | table / constante |
| 2395 | `arbrePret()` | fonction fléchée |
| 2396 | `hautArbre()` | fonction fléchée |
| 2398 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2538)

| Ligne | Nom | Genre |
|---|---|---|
| 2539 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2578)

| Ligne | Nom | Genre |
|---|---|---|
| 2579 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2615)

| Ligne | Nom | Genre |
|---|---|---|
| 2628 | `milieu()` | fonction fléchée |
| 2629 | `hautPause()` | fonction fléchée |
| 2630 | `percher()` | fonction |
| 2631 | `pretPause()` | fonction |
| 2632 | `etapeSuivante()` | fonction |
| 2637 | `lancerPause()` | fonction |
| 2642 | `descendre()` | fonction async |
| 2651 | `auMilieu()` | fonction async |
| 2660 | `monterPause()` | fonction async |
| 2685 | `battement()` | fonction |
| 2693 | `toc()` | fonction |
| 2698 | `reclamerPause()` | fonction async |
| 2739 | `insisterPause()` | fonction async |
| 2758 | `exigerPause()` | fonction async |
| 2793 | `ETAPES` | table / constante |
| 2795 | `pauseGagnee()` | fonction |
| 2807 | `rentrerPause()` | fonction async |
| 2822 | `pasMaintenant()` | fonction |
| 2837 | `arreterPause()` | fonction |
| 2843 | `clicPause()` | fonction |
| 2845 | `etatPause()` | fonction |
| 2847 | `PAS_REPRISE` | table / constante |
| 2848 | `suiviPause()` | fonction |
| 2858 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2870)

| Ligne | Nom | Genre |
|---|---|---|
| 2876 | `GRAVITE` | table / constante |
| 2877 | `OCCUPE` | table / constante |
| 2878 | `jouetLancable()` | fonction |
| 2886 | `finJouet()` | fonction |
| 2894 | `hautJouet()` | fonction fléchée |
| 2895 | `saisirJouet()` | fonction |
| 2932 | `lacherJouet()` | fonction |
| 2951 | `voler()` | fonction |
| 2993 | `rapporterJouet()` | fonction async |
| 3077 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3085)

| Ligne | Nom | Genre |
|---|---|---|
| 3086 | `grilleCoeur()` | fonction |
| 3097 | `coeurDessin()` | fonction async |
| 3141 | `repondu()` | fonction fléchée |
| 3142 | `clic()` | fonction |
| 3152 | `tenue()` | fonction async |
| 3161 | `habiller()` | fonction async |
| 3183 | `tenueSuivante()` | fonction fléchée |
| 3186 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3202)

| Ligne | Nom | Genre |
|---|---|---|
| 3203 | `LILOU` | table / constante |
| 3205 | `fr()` | fonction fléchée |
| 3206 | `alexis()` | fonction fléchée |
| 3207 | `deNom()` | fonction fléchée |
| 3210 | `STK` | table / constante |
| 3347 | `DESSINS_STK` | table / constante |
| 3348 | `DESSIN_Z` | table / constante |
| 3350 | `PALETTE` | table / constante |
| 3351 | `PIXELS` | table / constante |
| 3398 | `PIPS` | table / constante |
| 3401 | `pixels()` | fonction fléchée |
| 3402 | `DECO` | table / constante |
| 3405 | `stk()` | fonction fléchée |
| 3406 | `RAR` | table / constante |
| 3407 | `COEUR_IN` | table / constante |
| 3408 | `texteSticker()` | fonction |
| 3412 | `brille()` | fonction fléchée |
| 3413 | `srcSticker()` | fonction fléchée |
| 3414 | `htmlDeco()` | fonction fléchée |
| 3417 | `htmlSticker()` | fonction |
| 3430 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3446)

| Ligne | Nom | Genre |
|---|---|---|
| 3449 | `fete()` | fonction |
| 3453 | `dispo()` | fonction fléchée |
| 3455 | `tirer()` | fonction |
| 3465 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3477)

| Ligne | Nom | Genre |
|---|---|---|
| 3483 | `fileApporter()` | fonction fléchée |
| 3484 | `parTerre()` | fonction fléchée |
| 3485 | `enAttente()` | fonction fléchée |
| 3486 | `nomSticker()` | fonction fléchée |
| 3487 | `enfiler()` | fonction |
| 3489 | `PETITS` | table / constante |
| 3490 | `srcPetit()` | fonction |
| 3499 | `coinS()` | fonction fléchée |
| 3500 | `bordCoin()` | fonction fléchée |
| 3501 | `xParTerre()` | fonction fléchée |
| 3502 | `bParTerre()` | fonction fléchée |
| 3503 | `placeLibre()` | fonction |
| 3504 | `ELS_TERRE` | table / constante |
| 3505 | `creerParTerre()` | fonction |
| 3521 | `majParTerre()` | fonction |
| 3538 | `etiquette()` | fonction |
| 3549 | `ramasser()` | fonction |
| 3565 | `apporter()` | fonction async |
| 3604 | `annonce()` | fonction |
| 3616 | `debloquer()` | fonction |
| 3624 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3632)

| Ligne | Nom | Genre |
|---|---|---|
| 3640 | `JOUR` | table / constante |
| 3641 | `dJour()` | fonction fléchée |
| 3642 | `fileJour()` | fonction fléchée |
| 3646 | `avent()` | fonction |
| 3652 | `tirageDuJour()` | fonction |
| 3663 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3672)

| Ligne | Nom | Genre |
|---|---|---|
| 3674 | `MOTS` | table / constante |
| 3702 | `DATES_PERSO` | table / constante |
| 3703 | `datePerso()` | fonction fléchée |
| 3704 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3710)

| Ligne | Nom | Genre |
|---|---|---|
| 3718 | `THEMES` | table / constante |
| 3721 | `THEMES_OFF` | table / constante |
| 3722 | `PHRASES` | table / constante |
| 3830 | `MOMENTS` | table / constante |
| 3831 | `pourAlexis()` | fonction fléchée |
| 3832 | `prenomUtil()` | fonction fléchée |
| 3833 | `pourToi()` | fonction fléchée |
| 3834 | `theme()` | fonction fléchée |
| 3836 | `phraseOk()` | fonction |
| 3842 | `texteDe()` | fonction fléchée |
| 3843 | `cle()` | fonction fléchée |
| 3845 | `choisirPhrase()` | fonction |
| 3858 | `momentTexte()` | fonction |
| 3863 | `momentDuJour()` | fonction |
| 3872 | `surprise()` | fonction |
| 3879 | `parler()` | fonction |
| 3895 | `phrase()` | fonction async |
| 3921 | `SRC` | table / constante |
| 3929 | `tirageMot()` | fonction fléchée |
| 3930 | `lettre()` | fonction async |
| 3952 | `ouvrirLettre()` | fonction |
| 3975 | `fermerLettre()` | fonction |
| 3982 | `surUI()` | fonction fléchée |
| 3996 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4013)

| Ligne | Nom | Genre |
|---|---|---|
| 4014 | `majPour()` | fonction |
| 4024 | `phrasesReglage()` | fonction |
| 4025 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4027)

| Ligne | Nom | Genre |
|---|---|---|
| 4028 | `majEssais()` | fonction |
| 4039 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4059)

| Ligne | Nom | Genre |
|---|---|---|
| 4062 | `TROUVAILLE_MIN` | table / constante |
| 4063 | `jourDe()` | fonction fléchée |
| 4064 | `stats()` | fonction fléchée |
| 4065 | `VALEUR` | table / constante |
| 4067 | `UNITE` | table / constante |
| 4068 | `duree()` | fonction fléchée |
| 4069 | `progres()` | fonction |
| 4075 | `compter()` | fonction |
| 4076 | `paliers()` | fonction |
| 4100 | `trouvaillePrete()` | fonction fléchée |
| 4102 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4110)

| Ligne | Nom | Genre |
|---|---|---|
| 4112 | `NIVEAUX` | table / constante |
| 4114 | `amitie()` | fonction |
| 4122 | `majAmitie()` | fonction |
| 4130 | `HUMEURS` | table / constante |
| 4131 | `BOOST` | table / constante |
| 4132 | `humeur()` | fonction |
| 4143 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4153)

| Ligne | Nom | Genre |
|---|---|---|
| 4154 | `norm()` | fonction fléchée |
| 4155 | `MOIS` | table / constante |
| 4156 | `quand()` | fonction |
| 4162 | `VIA` | table / constante |
| 4164 | `obtenu()` | fonction |
| 4169 | `boutonImage()` | fonction fléchée |
| 4172 | `VUE` | table / constante |
| 4175 | `charger()` | fonction fléchée |
| 4176 | `dessinSticker()` | fonction async |
| 4245 | `imageSticker()` | fonction async |
| 4262 | `voirAttr()` | fonction fléchée |
| 4263 | `carte()` | fonction |
| 4269 | `majAlbum()` | fonction |

### 2.6 : un sticker trouvé, en grand (la loupe) (ligne 4302)

| Ligne | Nom | Genre |
|---|---|---|
| 4308 | `ouvrirLoupe()` | fonction |
| 4321 | `fermerLoupe()` | fonction |

### 2.6 : une image de tout l'album, à garder ou à envoyer (ligne 4340)

| Ligne | Nom | Genre |
|---|---|---|
| 4343 | `imageAlbum()` | fonction async |

### 2.6 : passer l'album d'une installation de Ramsès à l'autre (ligne 4398)

| Ligne | Nom | Genre |
|---|---|---|
| 4403 | `CODE_TETE` | table / constante |
| 4404 | `b64()` | fonction fléchée |
| 4405 | `deB64()` | fonction fléchée |
| 4406 | `passer()` | fonction fléchée |
| 4407 | `codeAlbum()` | fonction async |
| 4412 | `lireCode()` | fonction async |
| 4421 | `positif()` | fonction fléchée |
| 4422 | `UN_JOUR` | table / constante |
| 4424 | `STATS_LOCALES` | table / constante |
| 4427 | `fusionner()` | fonction |
| 4453 | `montrerTransfert()` | fonction |

### Pointeur (ligne 4484)

| Ligne | Nom | Genre |
|---|---|---|
| 4485 | `PRENANT` | table / constante |
| 4486 | `ALPHA` | table / constante |
| 4487 | `alphaDe()` | fonction |
| 4494 | `touche()` | fonction |
| 4510 | `dans()` | fonction |
| 4511 | `setIgnore()` | fonction |
| 4521 | `DECOUPE` | table / constante |
| 4522 | `MASQUES` | table / constante |
| 4523 | `lireAlpha()` | fonction |
| 4532 | `masqueDe()` | fonction |
| 4552 | `masqueImage()` | fonction |
| 4558 | `MASQUES_CANVAS` | table / constante |
| 4559 | `masqueCanvas()` | fonction |
| 4570 | `mul2()` | fonction fléchée |
| 4571 | `ANGLE` | table / constante |
| 4572 | `lineaire()` | fonction |
| 4587 | `SANS_FOND` | table / constante |
| 4588 | `peint()` | fonction |
| 4594 | `aPseudo()` | fonction fléchée |
| 4595 | `formes()` | fonction |
| 4635 | `DEPL` | table / constante |
| 4637 | `boucleDecoupe()` | fonction |
| 4649 | `demarrerDecoupe()` | fonction |
| 4654 | `activite()` | fonction |
| 4659 | `curseur()` | fonction |

### Gestes sur le chat (ligne 4706)

| Ligne | Nom | Genre |
|---|---|---|
| 4708 | `remiseAZero()` | fonction |
| 4756 | `majPortage()` | fonction |
| 4768 | `lacherChat()` | fonction |
| 4794 | `chute()` | fonction async |

### Menus (ligne 4814)

| Ligne | Nom | Genre |
|---|---|---|
| 4815 | `modele()` | fonction |
| 4838 | `menuContextuel()` | fonction |
| 4842 | `menuHTML()` | fonction |
| 4864 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 4868)

| Ligne | Nom | Genre |
|---|---|---|
| 4869 | `majTenues()` | fonction |
| 4873 | `REACTIONS` | table / constante |
| 4926 | `RACCOURCI` | table / constante |
| 4928 | `auNaturel()` | fonction |
| 4932 | `majReactions()` | fonction |
| 4942 | `DEMOS` | table / constante |
| 4967 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 5023)

| Ligne | Nom | Genre |
|---|---|---|
| 5029 | `placerFenetre()` | fonction |
| 5042 | `presDe()` | fonction fléchée |
| 5043 | `placer1()` | fonction async |
| 5067 | `relireBornes()` | fonction async |
| 5073 | `verifierPlace()` | fonction async |
| 5090 | `echecPlace()` | fonction |
| 5098 | `etendre()` | fonction async |
| 5116 | `besoinFenetre()` | fonction |
| 5123 | `surveillerFenetre()` | fonction |
| 5129 | `taille()` | fonction async |
| 5130 | `zone()` | fonction async |
| 5140 | `quitterBureau()` | fonction async |
| 5148 | `remettre()` | fonction async |
| 5159 | `icone()` | fonction |
| 5176 | `infobulle()` | fonction |
| 5181 | `majTray()` | fonction |
| 5185 | `entrerBureau()` | fonction async |
| 5218 | `modeFenetre()` | fonction |
| 5254 | `initApp()` | fonction async |
| 5266 | `afficherInstall()` | fonction |

### Démarrage (ligne 5281)

| Ligne | Nom | Genre |
|---|---|---|
| 5282 | `demarrerChat()` | fonction |
| 5312 | `reglagesRecus()` | fonction |
| 5351 | `horloge()` | fonction fléchée |

## windows/app/main.js (423 lignes)

| Ligne | Nom | Genre |
|---|---|---|
| 38 | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |
| 47 | `demarrer()` | fonction |
| 60 | `liens()` | fonction |
| 71 | `creerChat()` | fonction |
| 103 | `recreerChat()` | fonction |
| 111 | `verifierChat()` | fonction |
| 122 | `photoEcran()` | fonction |
| 137 | `pointsVides()` | fonction |
| 155 | `juger()` | fonction |
| 168 | `controler()` | fonction |
| 184 | `noterControle()` | fonction |
| 195 | `relancer()` | fonction |
| 200 | `changerAffichage()` | fonction |
| 206 | `fondNoir()` | fonction |
| 215 | `texteDiagnostic()` | fonction |
| 236 | `copierDiagnostic()` | fonction |
| 252 | `ouvrirReglages()` | fonction |
| 269 | `retour()` | fonction |
| 283 | `ouvrirPhrases()` | fonction |
| 296 | `traduire()` | fonction |
| 306 | `menuParDefaut()` | fonction |
| 313 | `fenetre:options` | canal appelé par preload.js |
| 314 | `fenetre:setOptions` | canal appelé par preload.js |
| 320 | `fenetre:reglages` | canal appelé par preload.js |
| 321 | `fenetre:retour` | canal appelé par preload.js |
| 324 | `reglages:partager` | canal appelé par preload.js |
| 330 | `fenetre:ignorer` | canal appelé par preload.js |
| 332 | `fenetre:forme` | canal appelé par preload.js |
| 343 | `fenetre:bornes` | canal appelé par preload.js |
| 344 | `fenetre:setBornes` | canal appelé par preload.js |
| 352 | `fenetre:placer` | canal appelé par preload.js |
| 358 | `ecran:tous` | canal appelé par preload.js |
| 359 | `ecran:curseur` | canal appelé par preload.js |
| 360 | `menu:popup` | canal appelé par preload.js |
| 364 | `tray:set` | canal appelé par preload.js |
| 370 | `raccourci:ajouter` | canal appelé par preload.js |
| 375 | `raccourci:retirer` | canal appelé par preload.js |
| 376 | `app:icone` | canal appelé par preload.js |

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

