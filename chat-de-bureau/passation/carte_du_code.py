"""Carte du code de Chat de bureau : sections, fonctions et tables de page/index.html, avec leurs numéros de ligne,
puis les fonctions et canaux de l'application Windows (main.js, preload.js).

Écrit passation/03-carte-du-code.md. À relancer après chaque modification du code, pour que les numéros de ligne restent
justes. Bibliothèque standard seulement.

Usage, depuis chat-de-bureau/ : python3 passation/carte_du_code.py
"""
import os
import re
import subprocess

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
PAGE = os.path.join(RACINE, 'page', 'index.html')
MAIN = os.path.join(RACINE, 'windows', 'app', 'main.js')
PRELOAD = os.path.join(RACINE, 'windows', 'app', 'preload.js')
SORTIE = os.path.join(ICI, '03-carte-du-code.md')

SECTION = re.compile(r'^/\* -{3,} ?(.*?)(?: -{3,})?\s*(?:\*/)?\s*$')
FONCTION = re.compile(r'^(async )?function (\w+)\s*\(')
FLECHE = re.compile(r'^const (\w+) = (async )?(?:\([^)]*\)|\w+) =>')
TABLE = re.compile(r'^const ([A-Z][A-Z0-9_]+)\s*=')
LET_ETAT = re.compile(r'^let (.+?);')


def lignes(chemin):
    with open(chemin, encoding='utf-8') as f:
        return f.read().splitlines()


def commit():
    try:
        return subprocess.run(['git', 'log', '-1', '--format=%h du %ad', '--date=short', '--', 'page/index.html', 'windows/app'],
                              cwd=RACINE, capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return 'inconnu'


def carte_page():
    L = lignes(PAGE)
    out = []
    # grandes zones du fichier
    style = next(i for i, l in enumerate(L) if l.strip() == '<style>') + 1
    fin_style = next(i for i, l in enumerate(L) if l.strip() == '</style>') + 1
    script = max(i for i, l in enumerate(L) if l.strip() == '<script>') + 1
    fin_script = max(i for i, l in enumerate(L) if l.strip() == '</script>') + 1
    out.append('## page/index.html (%d lignes)\n' % len(L))
    out.append('| Lignes | Contenu |')
    out.append('|---|---|')
    out.append('| 1 à %d | En-tête : manifeste des permissions de l\'application Claude (`overlay`, `menu-bar`, `shortcuts`), polices Google, voile de démarrage. |' % (style - 1))
    out.append('| %d à %d | Feuille de style (CSS). |' % (style, fin_style))
    out.append('| %d à %d | Le HTML : scène d\'aperçu, réglages, album, tableau des réactions, menus. |' % (fin_style + 1, script - 1))
    out.append('| %d à %d | Le script de l\'application, dans un seul bloc `{ … }` (portée locale). |' % (script, fin_script))
    out.append('')
    out.append('Dans le bloc du script, seules les déclarations `function nom()` (pas `async`) sont joignables depuis la console '
               'ou un test (`page.evaluate`) ; les `const`, `let` et `async function` ne le sont pas.\n')

    sections = []
    courante = {'titre': 'Constantes, état global et utilitaires (début du script)', 'debut': script, 'items': []}
    for i in range(script, fin_script - 1):
        l = L[i]
        n = i + 1
        m = SECTION.match(l)
        if m and m.group(1).strip():
            sections.append(courante)
            titre = m.group(1).strip().rstrip('-').strip()
            courante = {'titre': titre, 'debut': n, 'items': []}
            continue
        m = FONCTION.match(l)
        if m:
            courante['items'].append((n, m.group(2) + '()', 'fonction async' if m.group(1) else 'fonction'))
            continue
        m = FLECHE.match(l)
        if m:
            courante['items'].append((n, m.group(1) + '()', 'fonction fléchée'))
            continue
        m = TABLE.match(l)
        if m:
            courante['items'].append((n, m.group(1), 'table / constante'))
    sections.append(courante)

    out.append('### Les sections du script\n')
    out.append('| Ligne | Section | Éléments |')
    out.append('|---|---|---|')
    for s in sections:
        out.append('| %d | %s | %d |' % (s['debut'], s['titre'].replace('|', '/'), len(s['items'])))
    out.append('')
    for s in sections:
        if not s['items']:
            continue
        out.append('### %s (ligne %d)\n' % (s['titre'], s['debut']))
        out.append('| Ligne | Nom | Genre |')
        out.append('|---|---|---|')
        for n, nom, genre in s['items']:
            out.append('| %d | `%s` | %s |' % (n, nom, genre))
        out.append('')
    return out


def carte_main():
    out = []
    L = lignes(MAIN)
    out.append('## windows/app/main.js (%d lignes)\n' % len(L))
    out.append('| Ligne | Nom | Genre |')
    out.append('|---|---|---|')
    for i, l in enumerate(L):
        n = i + 1
        m = re.match(r'^\s*(async )?function (\w+)\s*\(', l)
        if m:
            out.append('| %d | `%s()` | fonction |' % (n, m.group(2)))
        for c in re.findall(r"ipcMain\.(?:handle|on)\('([^']+)'", l):
            out.append('| %d | `%s` | canal appelé par preload.js |' % (n, c))
        if 'disableHardwareAcceleration' in l and 'if' in l:
            out.append('| %d | `app.disableHardwareAcceleration()` | accélération graphique coupée (1.9.1) |' % n)
    out.append('')
    L = lignes(PRELOAD)
    out.append('## windows/app/preload.js (%d lignes)\n' % len(L))
    out.append('Il expose `window.claude.use(\'desktop\')`, la même interface que l\'application Claude. Fonctions fournies à la page :\n')
    out.append('| Ligne | Fonction de la page | Canal Electron |')
    out.append('|---|---|---|')
    parent = ''
    for i, l in enumerate(L):
        m = re.match(r'^  (\w+): \{', l)
        if m:
            parent = m.group(1) + '.'
        if 'setIcon' in l:
            m = re.search(r"appel\('([^']+)'", l)
            out.append('| %d | `app.dock.setIcon` | `%s` |' % (i + 1, m.group(1)))
            continue
        m = re.match(r"^\s+(\w+): .*?appel\('([^']+)'", l)
        if m:
            out.append('| %d | `%s%s` | `%s` |' % (i + 1, parent, m.group(1), m.group(2)))
    out.append('')
    return out


def main():
    out = ['# Carte du code', '',
           'Générée par `python3 passation/carte_du_code.py` (code au commit %s). '
           'Les numéros de ligne changent à chaque modification : relancer le script.' % commit(), '']
    out += carte_page()
    out += carte_main()
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    print('écrit :', os.path.relpath(SORTIE, RACINE))


if __name__ == '__main__':
    main()
