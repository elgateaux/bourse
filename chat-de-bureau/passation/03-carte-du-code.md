# Carte du code

Générée par `python3 passation/carte_du_code.py` (code au commit 8061e0b du 2026-12-16). Les numéros de ligne changent à chaque modification : relancer le script.

## page/index.html (5746 lignes)

| Lignes | Contenu |
|---|---|
| 1 à 11 | En-tête : manifeste des permissions de l'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |
| 12 à 284 | Feuille de style (CSS). |
| 285 à 423 | Le HTML : scène d'aperçu, réglages, album, tableau des réactions, menus. |
| 424 à 5744 | Le script de l'application, dans un seul bloc `{ … }` (portée locale). |

Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.

### Les sections du script

| Ligne | Section | Éléments |
|---|---|---|
| 424 | Constantes, état global et utilitaires (début du script) | 61 |
| 615 | Scène et images | 16 |
| 728 | Transitions entre les images | 4 |
| 832 | Effets | 11 |
| 892 | Comportement autonome | 12 |
| 1044 | Cache-cache, masquer | 11 |
| 1165 | Réactions | 5 |
| 1207 | Les yeux et le corps : scènes sans accessoire, sans aucun son | 18 |
| 1578 | Objets : jouets, carton, visiteurs | 10 |
| 1628 | Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume | 7 |
| 1804 | Carton (au naturel) | 9 |
| 1986 | Visiteurs très rares : un oiseau, une souris | 3 |
| 2091 | Scènes du chat au naturel (1.7) | 4 |
| 2190 | Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 | 3 |
| 2339 | Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat | 1 |
| 2385 | 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) | 10 |
| 2566 | Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté | 1 |
| 2606 | La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux | 1 |
| 2644 | 2.3 : le rappel de pause, de plus en plus insistant | 24 |
| 2899 | 2.0 : lancer la souris | 10 |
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
| 4511 | Pointeur | 51 |
| 5040 | Gestes sur le chat | 4 |
| 5152 | Menus | 4 |
| 5206 | Vitrine : garde-robe, réactions, transitions | 7 |
| 5361 | Mode bureau (application installée) | 23 |
| 5653 | Démarrage | 3 |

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
| 609 | `deplacer()` | fonction |

### Scène et images (ligne 615)

| Ligne | Nom | Genre |
|---|---|---|
| 616 | `geo()` | fonction |
| 632 | `placer()` | fonction fléchée |
| 633 | `setImg()` | fonction |
| 645 | `majBouche()` | fonction |
| 655 | `couches()` | fonction |
| 656 | `arret()` | fonction |
| 658 | `varier()` | fonction |
| 666 | `CLIGNE` | table / constante |
| 667 | `CLIGNE2` | table / constante |
| 668 | `boucle()` | fonction |
| 701 | `cligner()` | fonction fléchée |
| 703 | `clignerLent()` | fonction async |
| 710 | `sendormir()` | fonction async |
| 720 | `respire()` | fonction |
| 721 | `versTenue()` | fonction |
| 726 | `swap()` | fonction fléchée |

### Transitions entre les images (ligne 728)

| Ligne | Nom | Genre |
|---|---|---|
| 729 | `transition()` | fonction |
| 741 | `TR` | table / constante |
| 818 | `attenteMs()` | fonction fléchée |
| 819 | `poser()` | fonction async |

### Effets (ligne 832)

| Ligne | Nom | Genre |
|---|---|---|
| 833 | `coller()` | fonction |
| 841 | `face()` | fonction fléchée |
| 842 | `zzz()` | fonction |
| 843 | `coeurs()` | fonction |
| 844 | `poussiere()` | fonction |
| 845 | `pouf()` | fonction |
| 853 | `paillettes()` | fonction |
| 862 | `pluie()` | fonction |
| 870 | `bulle()` | fonction |
| 878 | `effet()` | fonction |
| 884 | `finEffets()` | fonction |

### Comportement autonome (ligne 892)

| Ligne | Nom | Genre |
|---|---|---|
| 893 | `ACTS` | table / constante |
| 928 | `RYTHMES` | table / constante |
| 933 | `rythme()` | fonction fléchée |
| 934 | `CALMES` | table / constante |
| 936 | `MARCHE` | table / constante |
| 937 | `homeX()` | fonction fléchée |
| 938 | `cible()` | fonction |
| 946 | `choisir()` | fonction |
| 957 | `attendre()` | fonction |
| 964 | `marcher()` | fonction async |
| 988 | `agir()` | fonction async |
| 1029 | `reagir()` | fonction |

### Cache-cache, masquer (ligne 1044)

| Ligne | Nom | Genre |
|---|---|---|
| 1045 | `sousBarre()` | fonction fléchée |
| 1047 | `plongeon()` | fonction async |
| 1060 | `bondir()` | fonction async |
| 1073 | `enfoncer()` | fonction |
| 1078 | `clignePeek()` | fonction |
| 1083 | `epier()` | fonction async |
| 1105 | `replonger()` | fonction async |
| 1109 | `cacheCache()` | fonction async |
| 1141 | `masquer()` | fonction async |
| 1151 | `montrer()` | fonction |
| 1163 | `basculer()` | fonction fléchée |

### Réactions (ligne 1165)

| Ligne | Nom | Genre |
|---|---|---|
| 1166 | `sursaut()` | fonction async |
| 1173 | `caresse()` | fonction async |
| 1186 | `suivre()` | fonction async |
| 1193 | `sieste()` | fonction async |
| 1200 | `retour()` | fonction async |

### Les yeux et le corps : scènes sans accessoire, sans aucun son (ligne 1207)

| Ligne | Nom | Genre |
|---|---|---|
| 1209 | `tenir()` | fonction fléchée |
| 1211 | `pendant()` | fonction |
| 1225 | `yeux()` | fonction async |
| 1231 | `SECOUE` | table / constante |
| 1233 | `lairDeRien()` | fonction async |
| 1240 | `piquer()` | fonction async |
| 1269 | `fixer()` | fonction async |
| 1303 | `folie()` | fonction async |
| 1333 | `eternuer()` | fonction async |
| 1354 | `tortiller()` | fonction async |
| 1364 | `bouder()` | fonction async |
| 1388 | `patte()` | fonction async |
| 1411 | `bondirSur()` | fonction async |
| 1431 | `chasse()` | fonction async |
| 1445 | `laser()` | fonction async |
| 1492 | `papillon()` | fonction async |
| 1550 | `bailler()` | fonction async |
| 1560 | `petrir()` | fonction async |

### Objets : jouets, carton, visiteurs (ligne 1578)

| Ligne | Nom | Genre |
|---|---|---|
| 1579 | `OBJ` | table / constante |
| 1580 | `VISITABLE` | table / constante |
| 1583 | `objet()` | fonction |
| 1591 | `oter()` | fonction |
| 1592 | `ranger()` | fonction |
| 1598 | `regarder()` | fonction fléchée |
| 1600 | `courir()` | fonction |
| 1617 | `rouler()` | fonction |
| 1625 | `trembler()` | fonction fléchée |
| 1626 | `posee()` | fonction fléchée |

### Ses vrais jouets (au naturel) : la boulette de papier, ses deux souris, la longue plume (ligne 1628)

| Ligne | Nom | Genre |
|---|---|---|
| 1629 | `LARG` | table / constante |
| 1631 | `lacher()` | fonction |
| 1639 | `prendre()` | fonction |
| 1642 | `sauter()` | fonction async |
| 1655 | `papier()` | fonction async |
| 1699 | `sourisJouet()` | fonction async |
| 1749 | `plume()` | fonction async |

### Carton (au naturel) (ligne 1804)

| Ligne | Nom | Genre |
|---|---|---|
| 1805 | `CARTON` | table / constante |
| 1806 | `carton()` | fonction fléchée |
| 1809 | `cartonImages()` | fonction async |
| 1828 | `dansLeCarton()` | fonction async |
| 1881 | `CARTON_COUCHE` | table / constante |
| 1882 | `YEUX_ASSIS` | table / constante |
| 1883 | `fondre()` | fonction async |
| 1895 | `contreLeCarton()` | fonction async |
| 1918 | `cartonCalques()` | fonction async |

### Visiteurs très rares : un oiseau, une souris (ligne 1986)

| Ligne | Nom | Genre |
|---|---|---|
| 1987 | `oiseau()` | fonction async |
| 2024 | `galoper()` | fonction async |
| 2041 | `souris()` | fonction async |

### Scènes du chat au naturel (1.7) (ligne 2091)

| Ligne | Nom | Genre |
|---|---|---|
| 2094 | `jouetVu()` | fonction |
| 2100 | `reclamer()` | fonction async |
| 2123 | `stylo()` | fonction async |
| 2164 | `soleil()` | fonction async |

### Le poisson doré (1.8) : son trésor, un clin d'œil à Flappy Ramsès, où il vaut +5 (ligne 2190)

| Ligne | Nom | Genre |
|---|---|---|
| 2193 | `eclabousser()` | fonction |
| 2195 | `sautPoisson()` | fonction |
| 2213 | `poisson()` | fonction async |

### Le dé (thème jeux) : un dé tombe ; il le pousse d'un coup de patte et regarde le résultat (ligne 2339)

| Ligne | Nom | Genre |
|---|---|---|
| 2340 | `de()` | fonction async |

### 2.2 : l'arbre à chat, avec vos images (huit images de 353 × 700 px, même cadre) (ligne 2385)

| Ligne | Nom | Genre |
|---|---|---|
| 2404 | `ARBRE` | table / constante |
| 2410 | `SAUT_PLATEAU` | table / constante |
| 2411 | `SAUT_PANIER` | table / constante |
| 2413 | `TETE` | table / constante |
| 2415 | `ARBRE_ETAPES` | table / constante |
| 2416 | `etapesArbre()` | fonction |
| 2423 | `ARBRE_IM` | table / constante |
| 2424 | `arbrePret()` | fonction fléchée |
| 2425 | `hautArbre()` | fonction fléchée |
| 2427 | `arbre()` | fonction async |

### Le mini-haltère (thème sport) : il essaie de le soulever, renonce, et fait la sieste à côté (ligne 2566)

| Ligne | Nom | Genre |
|---|---|---|
| 2567 | `haltere()` | fonction async |

### La fusée (thème bourse) : elle file vers le ciel en traçant une courbe qui monte ; il la suit des yeux (ligne 2606)

| Ligne | Nom | Genre |
|---|---|---|
| 2607 | `fusee()` | fonction async |

### 2.3 : le rappel de pause, de plus en plus insistant (ligne 2644)

| Ligne | Nom | Genre |
|---|---|---|
| 2657 | `milieu()` | fonction fléchée |
| 2658 | `hautPause()` | fonction fléchée |
| 2659 | `percher()` | fonction |
| 2660 | `pretPause()` | fonction |
| 2661 | `etapeSuivante()` | fonction |
| 2666 | `lancerPause()` | fonction |
| 2671 | `descendre()` | fonction async |
| 2680 | `auMilieu()` | fonction async |
| 2689 | `monterPause()` | fonction async |
| 2714 | `battement()` | fonction |
| 2722 | `toc()` | fonction |
| 2727 | `reclamerPause()` | fonction async |
| 2768 | `insisterPause()` | fonction async |
| 2787 | `exigerPause()` | fonction async |
| 2822 | `ETAPES` | table / constante |
| 2824 | `pauseGagnee()` | fonction |
| 2836 | `rentrerPause()` | fonction async |
| 2851 | `pasMaintenant()` | fonction |
| 2866 | `arreterPause()` | fonction |
| 2872 | `clicPause()` | fonction |
| 2874 | `etatPause()` | fonction |
| 2876 | `PAS_REPRISE` | table / constante |
| 2877 | `suiviPause()` | fonction |
| 2887 | `jouer()` | fonction async |

### 2.0 : lancer la souris (ligne 2899)

| Ligne | Nom | Genre |
|---|---|---|
| 2905 | `GRAVITE` | table / constante |
| 2906 | `OCCUPE` | table / constante |
| 2907 | `jouetLancable()` | fonction |
| 2915 | `finJouet()` | fonction |
| 2923 | `hautJouet()` | fonction fléchée |
| 2924 | `saisirJouet()` | fonction |
| 2961 | `lacherJouet()` | fonction |
| 2980 | `voler()` | fonction |
| 3022 | `rapporterJouet()` | fonction async |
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
| 4516 | `imagePrete()` | fonction fléchée |
| 4517 | `alphaDe()` | fonction |
| 4525 | `touche()` | fonction |
| 4541 | `dans()` | fonction |
| 4542 | `setIgnore()` | fonction |
| 4552 | `DECOUPE` | table / constante |
| 4556 | `GRILLE` | table / constante |
| 4557 | `MASQUES` | table / constante |
| 4558 | `lireAlpha()` | fonction |
| 4568 | `masqueDe()` | fonction |
| 4593 | `masqueImage()` | fonction |
| 4602 | `MASQUES_CANVAS` | table / constante |
| 4603 | `masqueCanvas()` | fonction |
| 4614 | `mul2()` | fonction fléchée |
| 4615 | `ANGLE` | table / constante |
| 4616 | `lineaire()` | fonction |
| 4634 | `SANS_FOND` | table / constante |
| 4635 | `sansFond()` | fonction fléchée |
| 4639 | `DEPASSE_NUL` | table / constante |
| 4640 | `nombresPx()` | fonction fléchée |
| 4641 | `depasse()` | fonction |
| 4653 | `plus()` | fonction fléchée |
| 4654 | `fois()` | fonction fléchée |
| 4656 | `dedans()` | fonction |
| 4664 | `rayons()` | fonction |
| 4672 | `retrait()` | fonction fléchée |
| 4675 | `polygone()` | fonction |
| 4691 | `pseudoCoins()` | fonction |
| 4716 | `clipPolygone()` | fonction |
| 4725 | `MASQUES_TEXTE` | table / constante |
| 4726 | `masqueTexte()` | fonction |
| 4759 | `MASQUES_TOURNES` | table / constante |
| 4760 | `masqueTourne()` | fonction |
| 4775 | `texteDirect()` | fonction fléchée |
| 4778 | `OPACITE_MIN` | table / constante |
| 4781 | `MV_MAX` | table / constante |
| 4785 | `TOL_DESSIN` | table / constante |
| 4786 | `ETAT_DECOUPE` | table / constante |
| 4788 | `formes()` | fonction |
| 4929 | `filtreSeul()` | fonction |
| 4930 | `DEPL` | table / constante |
| 4942 | `FORME_MAX` | table / constante |
| 4943 | `memesNombres()` | fonction fléchée |
| 4945 | `boucleDecoupe()` | fonction |
| 4974 | `etatDecoupe()` | fonction |
| 4975 | `demarrerDecoupe()` | fonction |
| 4981 | `activite()` | fonction |
| 4987 | `survol()` | fonction |
| 4992 | `curseur()` | fonction |

### Gestes sur le chat (ligne 5040)

| Ligne | Nom | Genre |
|---|---|---|
| 5042 | `remiseAZero()` | fonction |
| 5090 | `majPortage()` | fonction |
| 5102 | `lacherChat()` | fonction |
| 5132 | `chute()` | fonction async |

### Menus (ligne 5152)

| Ligne | Nom | Genre |
|---|---|---|
| 5153 | `modele()` | fonction |
| 5176 | `menuContextuel()` | fonction |
| 5180 | `menuHTML()` | fonction |
| 5202 | `fermerMenu()` | fonction |

### Vitrine : garde-robe, réactions, transitions (ligne 5206)

| Ligne | Nom | Genre |
|---|---|---|
| 5207 | `majTenues()` | fonction |
| 5211 | `REACTIONS` | table / constante |
| 5264 | `RACCOURCI` | table / constante |
| 5266 | `auNaturel()` | fonction |
| 5270 | `majReactions()` | fonction |
| 5280 | `DEMOS` | table / constante |
| 5305 | `demo()` | fonction async |

### Mode bureau (application installée) (ligne 5361)

| Ligne | Nom | Genre |
|---|---|---|
| 5367 | `placerFenetre()` | fonction |
| 5383 | `sousDelai()` | fonction fléchée |
| 5384 | `presDe()` | fonction fléchée |
| 5385 | `placer1()` | fonction async |
| 5410 | `relireBornes()` | fonction async |
| 5416 | `verifierPlace()` | fonction async |
| 5433 | `echecPlace()` | fonction |
| 5441 | `etendre()` | fonction async |
| 5459 | `besoinFenetre()` | fonction |
| 5467 | `etatFenetre()` | fonction |
| 5477 | `surveillerFenetre()` | fonction |
| 5489 | `taille()` | fonction async |
| 5490 | `zone()` | fonction async |
| 5500 | `quitterBureau()` | fonction async |
| 5508 | `remettre()` | fonction async |
| 5519 | `icone()` | fonction |
| 5536 | `infobulle()` | fonction |
| 5541 | `majTray()` | fonction |
| 5546 | `transparenteOk()` | fonction fléchée |
| 5547 | `entrerBureau()` | fonction async |
| 5588 | `modeFenetre()` | fonction |
| 5626 | `initApp()` | fonction async |
| 5638 | `afficherInstall()` | fonction |

### Démarrage (ligne 5653)

| Ligne | Nom | Genre |
|---|---|---|
| 5654 | `demarrerChat()` | fonction |
| 5684 | `reglagesRecus()` | fonction |
| 5723 | `horloge()` | fonction fléchée |

## windows/app/main.js (654 lignes)

| Ligne | Nom | Genre |
|---|---|---|
| 49 | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |
| 58 | `demarrer()` | fonction |
| 71 | `liens()` | fonction |
| 90 | `creerChat()` | fonction |
| 136 | `montrer()` | fonction |
| 146 | `quandFormeRecue()` | fonction |
| 152 | `repeindre()` | fonction |
| 161 | `recreerChat()` | fonction |
| 169 | `verifierChat()` | fonction |
| 182 | `photoEcran()` | fonction |
| 197 | `pointsVides()` | fonction |
| 219 | `juger()` | fonction |
| 243 | `controler()` | fonction |
| 269 | `premiereFois()` | fonction |
| 276 | `demander()` | fonction |
| 290 | `signalerDecoupe()` | fonction |
| 300 | `recontroler()` | fonction |
| 311 | `noterControle()` | fonction |
| 323 | `relancer()` | fonction |
| 332 | `changerAffichage()` | fonction |
| 338 | `fondNoir()` | fonction |
| 347 | `texteDiagnostic()` | fonction |
| 368 | `copierDiagnostic()` | fonction |
| 386 | `ouvrirReglages()` | fonction |
| 403 | `retour()` | fonction |
| 421 | `ouvrirPhrases()` | fonction |
| 434 | `traduire()` | fonction |
| 444 | `menuParDefaut()` | fonction |
| 451 | `fenetre:options` | canal appelé par preload.js |
| 452 | `fenetre:setOptions` | canal appelé par preload.js |
| 460 | `fenetre:reglages` | canal appelé par preload.js |
| 461 | `fenetre:retour` | canal appelé par preload.js |
| 464 | `reglages:partager` | canal appelé par preload.js |
| 470 | `fenetre:ignorer` | canal appelé par preload.js |
| 484 | `fenetre:forme` | canal appelé par preload.js |
| 521 | `fenetre:bornes` | canal appelé par preload.js |
| 532 | `pointAvantTaille()` | fonction |
| 539 | `pointApresTaille()` | fonction |
| 558 | `poserBornes()` | fonction |
| 562 | `fenetre:setBornes` | canal appelé par preload.js |
| 574 | `fenetre:placer` | canal appelé par preload.js |
| 580 | `ecran:tous` | canal appelé par preload.js |
| 581 | `ecran:curseur` | canal appelé par preload.js |
| 582 | `menu:popup` | canal appelé par preload.js |
| 586 | `tray:set` | canal appelé par preload.js |
| 592 | `raccourci:ajouter` | canal appelé par preload.js |
| 597 | `raccourci:retirer` | canal appelé par preload.js |
| 598 | `app:icone` | canal appelé par preload.js |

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

