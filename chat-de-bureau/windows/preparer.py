"""Prépare la page de l'application Windows à partir de celle de l'artifact (bureau/index.html) :
polices locales, textes adaptés à une application autonome, images et icônes.
Usage : python3 preparer.py"""
import os, re, shutil
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, '..', 'page')
APP = os.path.join(ICI, 'app')
PAGE = os.path.join(APP, 'page')

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()

def rep(a, b, n=1):
    global html
    assert html.count(a) == n, (html.count(a), a[:70])
    html = html.replace(a, b)

# 1. polices embarquées (plus de Google Fonts : l'application marche hors ligne)
rep('''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800&family=Pixelify+Sans:wght@500;700&display=swap" rel="stylesheet">''',
    '<link href="polices/polices.css" rel="stylesheet">')
rep('<script type="application/json" id="claude-artifacts-manifest">{"permissions": ["overlay", "menu-bar", "shortcuts"]}</script>\n', '')
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; img-src \'self\' data:; style-src \'self\' \'unsafe-inline\'; script-src \'self\' \'unsafe-inline\'; font-src \'self\'">', 1)

# 2. textes : plus d'autorisations à accepter ni d'application Claude
rep('''<p id="configTxt">Le chat va s'installer dans le coin de votre écran. Windows vous demandera d'autoriser la fenêtre flottante, l'icône près de l'horloge et le raccourci <kbd>Alt</kbd>+<kbd>Maj</kbd>+<kbd>C</kbd>.</p>
  <button id="activer" class="btn" type="button">Installer le chat sur le bureau</button>''',
    '''<p id="configTxt">Ramsès reste sur votre bureau pendant que vous réglez tout ici. Le bouton le remet dans son coin, s'il s'est perdu, et ferme cette fenêtre.</p>
  <button id="activer" class="btn" type="button">Remettre Ramsès sur le bureau</button>''')
rep("""bt.textContent = R.mode === 'bureau' || msg ? 'Remettre Ramsès sur le bureau' : 'Installer le chat sur le bureau';""",
    """bt.textContent = 'Remettre Ramsès sur le bureau';""")
rep("""$('#installer').innerHTML = '<p>Vous êtes dans l\\'application installée.</p>';""",
    """$('#installer').innerHTML = '<p>Application Windows autonome : ni compte, ni connexion Internet.</p>';""")
rep("""zone.innerHTML = '<p>Pour l\\'installer, ouvrez cette page dans l\\'application Claude pour Windows.</p>';""",
    """zone.innerHTML = '<p>Application Windows autonome.</p>';""")
rep('''<p class="note" id="phrasesNote">Pour ajouter une phrase&#8239;: le tableau <code>PHRASES</code> de <code>page/index.html</code>, une ligne par phrase (voir le README).</p>''',
    '''<p class="note" id="phrasesNote">Pour ajouter vos phrases&#8239;: icône près de l'horloge, «&#8239;Mes phrases (fichier à modifier)&#8239;». Le fichier s'ouvre dans le Bloc-notes&#8239;; une ligne par phrase, puis relancez l'application.</p>''')
debut = html.index('<section class="bloc vitrine" aria-labelledby="t-inst">')
fin = html.index('</section>', debut) + len('</section>')
html = html[:debut] + '''<section class="bloc vitrine" aria-labelledby="t-inst">
  <h2 id="t-inst">Sur votre PC</h2>
  <ol class="etapes">
    <li>Le chat vit dans le coin droit de l'écran, juste au-dessus de la barre des tâches. Les clics passent au travers, sauf sur lui.</li>
    <li>Clic droit sur le chat, ou sur son icône près de l'horloge : tenue, taille, place, sieste, cache-cache, partie de poisson doré, petites phrases, rappel de pause. <kbd>Alt</kbd>+<kbd>Maj</kbd>+<kbd>C</kbd> le masque ou le fait revenir.</li>
    <li>Dans le même menu : « Remettre Ramsès sur le bureau » si vous ne le voyez plus, « Mes phrases » pour ajouter vos clins d'œil, « Lancer au démarrage de Windows » pour qu'il revienne à chaque allumage, et « Quitter » pour le fermer.</li>
    <li>Les réglages s'ouvrent dans leur propre fenêtre : Ramsès reste sur le bureau. Vous pouvez le porter partout sur l'écran ; lâché, il retombe toujours sur ses pattes, au-dessus de la barre des tâches.</li>
  </ol>
  <p class="note">L'application ne lit que la position du pointeur : jamais le clavier, jamais le contenu de l'écran, et elle n'utilise pas Internet. Vos réglages restent sur ce PC.</p>
</section>''' + html[fin:]
assert 'Claude' not in html.replace('window.claude', ''), 'il reste une mention de Claude dans la page'
assert 'googleapis' not in html

if os.path.exists(PAGE): shutil.rmtree(PAGE)
os.makedirs(PAGE)
open(os.path.join(PAGE, 'index.html'), 'w', encoding='utf-8').write(html)
shutil.copytree(os.path.join(SRC, 'img'), os.path.join(PAGE, 'img'))
shutil.copytree(os.path.join(ICI, 'polices'), os.path.join(PAGE, 'polices'))

# 3. icônes : même dessin que l'icône générée par la page (le chat qui dépasse, sur fond safran)
cache = Image.open(os.path.join(SRC, 'img', 'naturel-cache.png')).convert('RGBA')
def icone(cote):
    if cote >= 48:
        s = 4; C = cote * s
        im = Image.new('RGBA', (C, C), (0, 0, 0, 0))
        masque = Image.new('L', (C, C), 0); ImageDraw.Draw(masque).rounded_rectangle((0, 0, C - 1, C - 1), radius=int(C * .22), fill=255)
        fond = Image.new('RGBA', (C, C), (240, 180, 60, 255)); ImageDraw.Draw(fond).rectangle((0, int(C * .8), C, C), fill=(74, 44, 24, 255))
        im.paste(fond, (0, 0), masque)
        w = int(C * .84); h = int(w * cache.height / cache.width)
        chat = cache.resize((w, h), Image.LANCZOS)
        im.alpha_composite(chat, ((C - w) // 2, int(C * .84) - h))
        return im.resize((cote, cote), Image.LANCZOS)
    # petites tailles : la tête seule, plus lisible
    sx, sw = int(cache.width * .18), int(cache.width * .64)
    tete = cache.crop((sx, 0, sx + sw, cache.height))
    w = round(cote * sw / cache.height)
    im = Image.new('RGBA', (cote, cote), (0, 0, 0, 0))
    t = tete.resize((min(cote, w), cote), Image.LANCZOS)
    im.alpha_composite(t, ((cote - t.width) // 2, 0))
    return im
TAILLES = [16, 20, 24, 32, 40, 48, 64, 128, 256]
images = {c: icone(c) for c in TAILLES}
images[256].save(os.path.join(APP, 'icone.png'))
images[32].save(os.path.join(APP, 'icone-tray.png'))
images[256].save(os.path.join(ICI, 'icone.ico'), sizes=[(c, c) for c in TAILLES], append_images=[images[c] for c in TAILLES if c != 256])
print('page prête :', len(os.listdir(os.path.join(PAGE, 'img'))), 'images ; icônes écrites')
