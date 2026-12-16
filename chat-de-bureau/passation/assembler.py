"""Assemble les fichiers 00 à 07 de la passation en un seul document, passation/PASSATION-COMPLETE.md.

Utile pour une IA de conversation qui ne lit qu'un fichier, ou pour tout relire d'un coup. Le document produit ne se
modifie pas à la main : on corrige les fichiers 00 à 07, puis on relance ce script (et, avant, carte_du_code.py si le
code a changé). Bibliothèque standard seulement.

Usage, depuis chat-de-bureau/ : python3 passation/assembler.py
"""
import glob
import json
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
SORTIE = os.path.join(ICI, 'PASSATION-COMPLETE.md')


def ancre(titre):
    """L'ancre que GitHub donne à un titre : minuscules, ponctuation retirée, espaces changés en tirets."""
    t = titre.strip().lower()
    t = re.sub(r'[^\w\- ]', '', t)
    return t.replace(' ', '-')


def main():
    fichiers = sorted(f for f in glob.glob(os.path.join(ICI, '0[0-9]-*.md')))
    with open(os.path.join(RACINE, 'windows', 'app', 'package.json'), encoding='utf-8') as f:
        version = json.load(f)['version']
    parties = []
    for chemin in fichiers:
        with open(chemin, encoding='utf-8') as f:
            texte = f.read().strip('\n')
        premiere = texte.split('\n', 1)[0]
        if not premiere.startswith('# '):
            raise SystemExit(f'{os.path.basename(chemin)} : la première ligne doit être un titre « # ».')
        parties.append((os.path.basename(chemin), premiere[2:].strip(), texte))

    lignes = [
        f'# Passation complète de « Chat de bureau » (version {version})',
        '',
        '> Document produit par `python3 passation/assembler.py` à partir des fichiers 00 à 07 du dossier `passation/`.',
        '> Ne pas le modifier à la main : corriger les fichiers d\'origine, puis relancer le script.',
        '> Les liens relatifs (`../page/index.html`, `02-ARCHITECTURE.md`…) supposent le dépôt ou l\'archive à côté.',
        '',
        'Il réunit, dans l\'ordre de lecture conseillé :',
        '',
    ]
    for nom, titre, texte in parties:
        n = texte.count('\n') + 1
        lignes.append(f'- [{titre}](#{ancre(titre)}) — `{nom}`, {n} lignes')
    lignes.append('')
    for nom, titre, texte in parties:
        lignes += ['', '---', '', f'<!-- Début de {nom} -->', '', texte, '']
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lignes).rstrip('\n') + '\n')
    total = sum(t.count('\n') + 1 for _, _, t in parties)
    print(f'{os.path.relpath(SORTIE, RACINE)} : {len(parties)} fichiers, {total} lignes, version {version}.')


if __name__ == '__main__':
    main()
