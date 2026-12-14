# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 3bff2c1 du 2026-12-14). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5401 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 272 | Feuille de style (CSS). |
| 273 à 411 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 412 à 5399 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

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
| 2356 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 11 |
| 2565 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2605 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2642 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2897 | 2.0 : lancer la souris | 10 |
| 3112 | Triple clic au naturel : il dessine un cœur, avec le prénom dedans | 8 |
| 3229 | Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis | 21 |
| 3473 | L'album : ce qu'elle a trouvé, gardé sur cet ordinateur | 4 |
| 3504 | 2.0 : les stickers arrivent par terre, près de son coin | 21 |
| 3659 | 2.4 : les stickers du jour, un par un, dans sa gueule | 6 |
| 3699 | Les lettres d'Alexis : Ramsès les apporte dans sa gueule | 4 |
| 3737 | Ses petites phrases (1.8) | 24 |
| 4035 | Son rythme | 0 |
| 4040 | Pour qui, ses petites phrases | 3 |
| 4054 | Les dessins à l'essai : interrupteurs et « Voir » | 2 |
| 4086 | Au fil du temps passé avec lui : des trouvailles et des paliers | 11 |
| 4137 | Amitié et humeur (1.8) | 7 |
| 4180 | L'album, dans la page de réglages | 13 |
| 4329 | 2.6 : un sticker trouvé, en grand (la loupe) | 2 |
| 4367 | 2.6 : une image de tout l'album, à garder ou à envoyer | 1 |
| 4425 | 2.6 : passer l'album d'une installation de Ramsès à l'autre | 11 |
| 4511 | Pointeur | 25 |
| 4733 | Gestes sur le chat | 4 |
| 4841 | Menus | 4 |
| 4895 | Vitrine : garde-robe, réactions, transitions | 7 |
| 5050 | Mode bureau (application installée) | 20 |
| 5308 | Démarrage | 3 |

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
| 2389 | `SAUT_PLATEAU` | table / constante |
| 2390 | `SAUT_PANIER` | table / constante |
| 2392 | `TETE` | table / constante |
| 2394 | `ARBRE_ETAPES` | table / constante |
| 2395 | `etapesArbre()` | fonction |
| 2402 | `ARBRE_IM` | table / constante |
| 2403 | `arbrePret()` | fonction fléchée |
| 2404 | `grimpePret()` | fonction fléchée |
| 2405 | `hautArbre()` | fonction fléchée |
| 2407 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2565)

| Ligne | Nom | Genre |
|---|---|---|
| 2566 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2605)

| Ligne | Nom | Genre |
|---|---|---|
| 2606 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2642)

| Ligne | Nom | Genre |
|---|---|---|
| 2655 | `milieu()` | fonction fléchée |
| 2656 | `hautPause()` | fonction fléchée |
| 2657 | `percher()` | fonction |
| 2658 | `pretPause()` | fonction |
| 2659 | `etapeSuivante()` | fonction |
| 2664 | `lancerPause()` | fonction |
| 2669 | `descendre()` | fonction async |
| 2678 | `auMilieu()` | fonction async |
| 2687 | `monterPause()` | fonction async |
| 2712 | `battement()` | fonction |
| 2720 | `toc()` | fonction |
| 2725 | `reclamerPause()` | fonction async |
| 2766 | `insisterPause()` | fonction async |
| 2785 | `exigerPause()` | fonction async |
| 2820 | `ETAPES` | table / constante |
| 2822 | `pauseGagnee()` | fonction |
| 2834 | `rentrerPause()` | fonction async |
| 2849 | `pasMaintenant()` | fonction |
| 2864 | `arreterPause()` | fonction |
| 2870 | `clicPause()` | fonction |
| 2872 | `etatPause()` | fonction |
| 2874 | `PAS_REPRISE` | table / constante |
| 2875 | `suiviPause()` | fonction |
| 2885 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2897)

| Ligne | Nom | Genre |
|---|---|---|
| 2903 | `GRAVITE` | table / constante |
| 2904 | `OCCUPE` | table / constante |
| 2905 | `jouetLancable()` | fonction |
| 2913 | `finJouet()` | fonction |
| 2921 | `hautJouet()` | fonction fléchée |
| 2922 | `saisirJouet()` | fonction |
| 2959 | `lacherJouet()` | fonction |
| 2978 | `voler()` | fonction |
| 3020 | `rapporterJouet()` | fonction async |
| 3104 | `deposer()` | fonction |

### Triple clic au naturel : il dessine un cœur, avec le prénom dedans (ligne 3112)

| Ligne | Nom | Genre |
|---|---|---|
| 3113 | `grilleCoeur()` | fonction |
| 3124 | `coeurDessin()` | fonction async |
| 3168 | `repondu()` | fonction fléchée |
| 3169 | `clic()` | fonction |
| 3179 | `tenue()` | fonction async |
| 3188 | `habiller()` | fonction async |
| 3210 | `tenueSuivante()` | fonction fléchée |
| 3213 | `bisou()` | fonction async |

### Pour Lilou : des stickers chaque jour (2.4 : un par un, dans sa gueule), son album, les lettres d'Alexis (ligne 3229)

| Ligne | Nom | Genre |
|---|---|---|
| 3230 | `LILOU` | table / constante |
| 3232 | `fr()` | fonction fléchée |
| 3233 | `alexis()` | fonction fléchée |
| 3234 | `deNom()` | fonction fléchée |
| 3237 | `STK` | table / constante |
| 3374 | `DESSINS_STK` | table / constante |
| 3375 | `DESSIN_Z` | table / constante |
| 3377 | `PALETTE` | table / constante |
| 3378 | `PIXELS` | table / constante |
| 3425 | `PIPS` | table / constante |
| 3428 | `pixels()` | fonction fléchée |
| 3429 | `DECO` | table / constante |
| 3432 | `stk()` | fonction fléchée |
| 3433 | `RAR` | table / constante |
| 3434 | `COEUR_IN` | table / constante |
| 3435 | `texteSticker()` | fonction |
| 3439 | `brille()` | fonction fléchée |
| 3440 | `srcSticker()` | fonction fléchée |
| 3441 | `htmlDeco()` | fonction fléchée |
| 3444 | `htmlSticker()` | fonction |
| 3457 | `srcCoeur()` | fonction |

### L'album : ce qu'elle a trouvé, gardé sur cet ordinateur (ligne 3473)

| Ligne | Nom | Genre |
|---|---|---|
| 3476 | `fete()` | fonction |
| 3480 | `dispo()` | fonction fléchée |
| 3482 | `tirer()` | fonction |
| 3492 | `gagner()` | fonction |

### 2.0 : les stickers arrivent par terre, près de son coin (ligne 3504)

| Ligne | Nom | Genre |
|---|---|---|
| 3510 | `fileApporter()` | fonction fléchée |
| 3511 | `parTerre()` | fonction fléchée |
| 3512 | `enAttente()` | fonction fléchée |
| 3513 | `nomSticker()` | fonction fléchée |
| 3514 | `enfiler()` | fonction |
| 3516 | `PETITS` | table / constante |
| 3517 | `srcPetit()` | fonction |
| 3526 | `coinS()` | fonction fléchée |
| 3527 | `bordCoin()` | fonction fléchée |
| 3528 | `xParTerre()` | fonction fléchée |
| 3529 | `bParTerre()` | fonction fléchée |
| 3530 | `placeLibre()` | fonction |
| 3531 | `ELS_TERRE` | table / constante |
| 3532 | `creerParTerre()` | fonction |
| 3548 | `majParTerre()` | fonction |
| 3565 | `etiquette()` | fonction |
| 3576 | `ramasser()` | fonction |
| 3592 | `apporter()` | fonction async |
| 3631 | `annonce()` | fonction |
| 3643 | `debloquer()` | fonction |
| 3651 | `exploit()` | fonction |

### 2.4 : les stickers du jour, un par un, dans sa gueule (ligne 3659)

| Ligne | Nom | Genre |
|---|---|---|
| 3667 | `JOUR` | table / constante |
| 3668 | `dJour()` | fonction fléchée |
| 3669 | `fileJour()` | fonction fléchée |
| 3673 | `avent()` | fonction |
| 3679 | `tirageDuJour()` | fonction |
| 3690 | `stickerDuJour()` | fonction async |

### Les lettres d'Alexis : Ramsès les apporte dans sa gueule (ligne 3699)

| Ligne | Nom | Genre |
|---|---|---|
| 3701 | `MOTS` | table / constante |
| 3729 | `DATES_PERSO` | table / constante |
| 3730 | `datePerso()` | fonction fléchée |
| 3731 | `texteMot()` | fonction |

### Ses petites phrases (1.8) (ligne 3737)

| Ligne | Nom | Genre |
|---|---|---|
| 3745 | `THEMES` | table / constante |
| 3748 | `THEMES_OFF` | table / constante |
| 3749 | `PHRASES` | table / constante |
| 3857 | `MOMENTS` | table / constante |
| 3858 | `pourAlexis()` | fonction fléchée |
| 3859 | `prenomUtil()` | fonction fléchée |
| 3860 | `pourToi()` | fonction fléchée |
| 3861 | `theme()` | fonction fléchée |
| 3863 | `phraseOk()` | fonction |
| 3869 | `texteDe()` | fonction fléchée |
| 3870 | `cle()` | fonction fléchée |
| 3872 | `choisirPhrase()` | fonction |
| 3885 | `momentTexte()` | fonction |
| 3890 | `momentDuJour()` | fonction |
| 3899 | `surprise()` | fonction |
| 3906 | `parler()` | fonction |
| 3922 | `phrase()` | fonction async |
| 3948 | `SRC` | table / constante |
| 3956 | `tirageMot()` | fonction fléchée |
| 3957 | `lettre()` | fonction async |
| 3979 | `ouvrirLettre()` | fonction |
| 4002 | `fermerLettre()` | fonction |
| 4009 | `surUI()` | fonction fléchée |
| 4023 | `majDecembre()` | fonction |

### Pour qui, ses petites phrases (ligne 4040)

| Ligne | Nom | Genre |
|---|---|---|
| 4041 | `majPour()` | fonction |
| 4051 | `phrasesReglage()` | fonction |
| 4052 | `themeReglage()` | fonction |

### Les dessins à l'essai : interrupteurs et « Voir » (ligne 4054)

| Ligne | Nom | Genre |
|---|---|---|
| 4055 | `majEssais()` | fonction |
| 4066 | `voirEssai()` | fonction |

### Au fil du temps passé avec lui : des trouvailles et des paliers (ligne 4086)

| Ligne | Nom | Genre |
|---|---|---|
| 4089 | `TROUVAILLE_MIN` | table / constante |
| 4090 | `jourDe()` | fonction fléchée |
| 4091 | `stats()` | fonction fléchée |
| 4092 | `VALEUR` | table / constante |
| 4094 | `UNITE` | table / constante |
| 4095 | `duree()` | fonction fléchée |
| 4096 | `progres()` | fonction |
| 4102 | `compter()` | fonction |
| 4103 | `paliers()` | fonction |
| 4127 | `trouvaillePrete()` | fonction fléchée |
| 4129 | `trouvaille()` | fonction async |

### Amitié et humeur (1.8) (ligne 4137)

| Ligne | Nom | Genre |
|---|---|---|
| 4139 | `NIVEAUX` | table / constante |
| 4141 | `amitie()` | fonction |
| 4149 | `majAmitie()` | fonction |
| 4157 | `HUMEURS` | table / constante |
| 4158 | `BOOST` | table / constante |
| 4159 | `humeur()` | fonction |
| 4170 | `majHumeur()` | fonction |

### L'album, dans la page de réglages (ligne 4180)

| Ligne | Nom | Genre |
|---|---|---|
| 4181 | `norm()` | fonction fléchée |
| 4182 | `MOIS` | table / constante |
| 4183 | `quand()` | fonction |
| 4189 | `VIA` | table / constante |
| 4191 | `obtenu()` | fonction |
| 4196 | `boutonImage()` | fonction fléchée |
| 4199 | `VUE` | table / constante |
| 4202 | `charger()` | fonction fléchée |
| 4203 | `dessinSticker()` | fonction async |
| 4272 | `imageSticker()` | fonction async |
| 4289 | `voirAttr()` | fonction fléchée |
| 4290 | `carte()` | fonction |
| 4296 | `majAlbum()` | fonction |

### 2.6 : un sticker trouvé, en grand (la loupe) (ligne 4329)

| Ligne | Nom | Genre |
|---|---|---|
| 4335 | `ouvrirLoupe()` | fonction |
| 4348 | `fermerLoupe()` | fonction |

### 2.6 : une image de tout l'album, à garder ou à envoyer (ligne 4367)

| Ligne | Nom | Genre |
|---|---|---|
| 4370 | `imageAlbum()` | fonction async |

### 2.6 : passer l'album d'une installation de Ramsès à l'autre (ligne 4425)

| Ligne | Nom | Genre |
|---|---|---|
| 4430 | `CODE_TETE` | table / constante |
| 4431 | `b64()` | fonction fléchée |
| 4432 | `deB64()` | fonction fléchée |
| 4433 | `passer()` | fonction fléchée |
| 4434 | `codeAlbum()` | fonction async |
| 4439 | `lireCode()` | fonction async |
| 4448 | `positif()` | fonction fléchée |
| 4449 | `UN_JOUR` | table / constante |
| 4451 | `STATS_LOCALES` | table / constante |
| 4454 | `fusionner()` | fonction |
| 4480 | `montrerTransfert()` | fonction |

### Pointeur (ligne 4511)

| Ligne | Nom | Genre |
|---|---|---|
| 4512 | `PRENANT` | table / constante |
| 4513 | `ALPHA` | table / constante |
| 4514 | `alphaDe()` | fonction |
| 4521 | `touche()` | fonction |
| 4537 | `dans()` | fonction |
| 4538 | `setIgnore()` | fonction |
| 4548 | `DECOUPE` | table / constante |
| 4549 | `MASQUES` | table / constante |
| 4550 | `lireAlpha()` | fonction |
| 4559 | `masqueDe()` | fonction |
| 4579 | `masqueImage()` | fonction |
| 4585 | `MASQUES_CANVAS` | table / constante |
| 4586 | `masqueCanvas()` | fonction |
| 4597 | `mul2()` | fonction fléchée |
| 4598 | `ANGLE` | table / constante |
| 4599 | `lineaire()` | fonction |
| 4614 | `SANS_FOND` | table / constante |
| 4615 | `peint()` | fonction |
| 4621 | `aPseudo()` | fonction fléchée |
| 4622 | `formes()` | fonction |
| 4662 | `DEPL` | table / constante |
| 4664 | `boucleDecoupe()` | fonction |
| 4676 | `demarrerDecoupe()` | fonction |
| 4681 | `activite()` | fonction |
| 4686 | `curseur()` | fonction |

### Gestes sur le chat (ligne 4733)

| Ligne | Nom | Genre |
|---|---|---|
| 4735 | `remiseAZero()` | fonction |
| 4783 | `majPortage()` | fonction |
| 4795 | `lacherChat()` | fonction |
| 4821 | `chute()` | fonction async |

### Menus (ligne 4841)

| Ligne | Nom | Genre |
|---|---|---|
| 4842 | `modele()` | fonction |
| 4865 | `menuContextuel()` | fonction |
| 4869 | `menuHTML()` | fonction |
| 4891 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 4895)

| Ligne | Nom | Genre |
|---|---|---|
| 4896 | `majTenues()` | fonction |
| 4900 | `REACTIONS` | table / constante |
| 4953 | `RACCOURCI` | table / constante |
| 4955 | `auNaturel()` | fonction |
| 4959 | `majReactions()` | fonction |
| 4969 | `DEMOS` | table / constante |
| 4994 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 5050)

| Ligne | Nom | Genre |
|---|---|---|
| 5056 | `placerFenetre()` | fonction |
| 5069 | `presDe()` | fonction fléchée |
| 5070 | `placer1()` | fonction async |
| 5094 | `relireBornes()` | fonction async |
| 5100 | `verifierPlace()` | fonction async |
| 5117 | `echecPlace()` | fonction |
| 5125 | `etendre()` | fonction async |
| 5143 | `besoinFenetre()` | fonction |
| 5150 | `surveillerFenetre()` | fonction |
| 5156 | `taille()` | fonction async |
| 5157 | `zone()` | fonction async |
| 5167 | `quitterBureau()` | fonction async |
| 5175 | `remettre()` | fonction async |
| 5186 | `icone()` | fonction |
| 5203 | `infobulle()` | fonction |
| 5208 | `majTray()` | fonction |
| 5212 | `entrerBureau()` | fonction async |
| 5245 | `modeFenetre()` | fonction |
| 5281 | `initApp()` | fonction async |
| 5293 | `afficherInstall()` | fonction |

### Démarrage (ligne 5308)

| Ligne | Nom | Genre |
|---|---|---|
| 5309 | `demarrerChat()` | fonction |
| 5339 | `reglagesRecus()` | fonction |
| 5378 | `horloge()` | fonction fléchée |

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

