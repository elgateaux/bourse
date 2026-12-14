#!/usr/bin/env python3
"""Page de téléchargement de l'installeur, à publier comme artifact privé sur claude.ai.

Pourquoi : un fichier envoyé dans la conversation ne se télécharge pas toujours, le connecteur
Google Drive refuse les fichiers de plus de 100 Mo environ, et une page claude.ai ne propose pas
de .exe (seulement .zip, entre autres) ni de fichier de plus de 32 Mio.
Donc : l'installeur va dans un zip (sans recompression, il est déjà en LZMA). Ce zip est coupé en
tranches de 30 Mio, et chaque tranche est rangée dans un vrai petit zip (partie-N.zip) : une page ne
sert pas de fichier .bin, mais elle accepte des zips comme « assets ». La page télécharge les
parties, sort chaque tranche de son zip, vérifie son empreinte, recolle le tout et propose
« Chat de bureau <version>.zip » (capacité « downloads » de l'artifact).

Usage : python3 windows/telechargement.py   (après npm run construire)
Sortie : windows/livrables/telechargement/ (index.html + partie-N.zip).
Publication (artifact privé « Télécharger Chat de bureau ») :
  1. publish_files index.html ; declare_capabilities {"assets": {}, "downloads": true} ;
  2. upload_asset des partie-N.zip (64 Mio au plus par envoi : deux envois) ;
  3. noter les url dans windows/livrables/telechargement-assets.json ({"partie-1.zip": "/_blob/...", ...}),
     relancer ce script, republier index.html.
Sans ce fichier, la page cherche partie-N.zip à côté d'elle (test en local).
"""
import base64, hashlib, json, pathlib, time, zipfile

ICI = pathlib.Path(__file__).resolve().parent
NOM = 'Installer Chat de bureau.exe'
EXE = ICI / 'livrables' / NOM
SORTIE = ICI / 'livrables' / 'telechargement'
MORCEAU = 30 * 1024 * 1024
VERSION = json.loads((ICI / 'app' / 'package.json').read_text())['version']
ZIP = f'Chat de bureau {VERSION}.zip'
CHAT = ICI.parent / 'page' / 'img' / 'naturel-assis.png'

assert EXE.exists(), f'installeur absent : {EXE} (npm run construire)'
SORTIE.mkdir(parents=True, exist_ok=True)
for f in SORTIE.iterdir():
    f.unlink()

# 1. le zip, sans recompression
z = SORTIE / 'tout.zip'
info = zipfile.ZipInfo(NOM, date_time=time.localtime(EXE.stat().st_mtime)[:6])
info.compress_type = zipfile.ZIP_STORED
info.external_attr = 0o644 << 16
with zipfile.ZipFile(z, 'w') as zf, open(EXE, 'rb') as src, zf.open(info, 'w', force_zip64=False) as dst:
    while bloc := src.read(1 << 20):
        dst.write(bloc)
donnees = z.read_bytes()
with zipfile.ZipFile(z) as zf:
    assert zf.testzip() is None and zf.getinfo(NOM).file_size == EXE.stat().st_size
z.unlink()

# 2. les parties : chaque tranche dans un vrai zip, sans recompression, à date fixe (même fichier à chaque fois)
URLS = ICI / 'livrables' / 'telechargement-assets.json'
urls = json.loads(URLS.read_text()) if URLS.exists() else {}
morceaux = []
for i in range(0, len(donnees), MORCEAU):
    bout = donnees[i:i + MORCEAU]
    n = len(morceaux) + 1
    nom = f'partie-{n}.zip'
    zi = zipfile.ZipInfo(f'{ZIP}.partie-{n}', date_time=info.date_time)
    zi.compress_type = zipfile.ZIP_STORED
    with zipfile.ZipFile(SORTIE / nom, 'w') as zf:
        zf.writestr(zi, bout)
    morceaux.append({'f': urls.get(nom, nom), 't': len(bout), 'h': hashlib.sha256(bout).hexdigest()})
total = len(donnees)
empreinte = hashlib.sha256(donnees).hexdigest()

# 3. la page
def mo(n):
    return f'{n / 1e6:.1f}'.replace('.', ',') + ' Mo'

chat = base64.b64encode(CHAT.read_bytes()).decode()
page = r'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Télécharger Chat de bureau</title>
<meta name="claude:search" content="Page de téléchargement de l'application Windows Chat de bureau, un chat en pixel art qui vit en bas de l'écran. Un bouton reconstitue le fichier zip de l'installeur dans le navigateur et l'enregistre, avec une barre de progression. Suivent les étapes pour l'installer ou le déposer sur un Drive.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#1f5fa8,#0e2340);--ink:#fff;--doux:light-dark(#d9e8fb,#a9c1e0);--acc:#ffd23f;--carte:light-dark(#fff,#16304f);--ink2:light-dark(#10223a,#eef4fb)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
main{max-width:1000px;margin:0 auto;padding:32px 20px 48px}
.haut{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:32px;align-items:center}
@media(max-width:640px){.haut{grid-template-columns:minmax(0,1fr)}.chat{max-width:220px;margin:0 auto}}
.chat{width:100%;image-rendering:pixelated;filter:drop-shadow(0 10px 0 rgba(0,0,0,.18))}
h1{font:600 clamp(32px,6vw,52px)/1.05 "Pixelify Sans",Inter,sans-serif;margin:0 0 10px}
p{margin:0 0 12px;max-width:62ch}
.petit{color:var(--doux);font-size:14px}
button{font:600 18px/1 Inter,sans-serif;background:var(--acc);color:#10223a;border:0;border-radius:12px;padding:16px 22px;min-height:52px;cursor:pointer;box-shadow:0 5px 0 #c99a00}
button:active{transform:translateY(3px);box-shadow:0 2px 0 #c99a00}
button:focus-visible{outline:3px solid #fff;outline-offset:3px}
button:disabled{opacity:.6;cursor:default}
.barre{height:14px;background:rgba(255,255,255,.2);border-radius:8px;overflow:hidden;margin:18px 0 8px}
.barre i{display:block;height:100%;width:0;background:var(--acc);transition:width .2s}
#etat{min-height:1.6em;font-weight:600}
.suite{background:var(--carte);color:var(--ink2);border-radius:16px;padding:22px 24px;margin-top:36px}
.suite h2{font:600 22px/1.2 Inter,sans-serif;margin:0 0 12px}
ol{margin:0 0 6px;padding-left:1.3em}li{margin:0 0 8px}
code{overflow-wrap:anywhere;font-size:14px}
@media(prefers-reduced-motion:reduce){.barre i{transition:none}}
</style>
</head>
<body>
<main>
<section class="haut">
<img class="chat" alt="Ramsès, le chat de bureau, assis" src="data:image/png;base64,__CHAT__">
<div>
<h1>Chat de bureau __VERSION__</h1>
<p>L'installeur Windows de Ramsès, dans un fichier zip de __TAILLE__.</p>
<button id="go" type="button">Télécharger le zip</button>
<div class="barre" aria-hidden="true"><i id="pr"></i></div>
<p id="etat" role="status" aria-live="polite"></p>
<p class="petit">Le fichier est assemblé dans ton navigateur à partir de __N__ parties, puis enregistré sous le nom « __ZIP__ ».</p>
</div>
</section>
<section class="suite">
<h2>Ensuite</h2>
<ol>
<li><b>Pour le mettre sur Google Drive :</b> sur drive.google.com, « Nouveau », puis « Importer un fichier », et choisis « __ZIP__ » dans tes Téléchargements. Pour le partager : clic droit sur le fichier, « Partager », « Tous les utilisateurs disposant du lien ».</li>
<li><b>Pour installer sur un PC Windows :</b> ouvre le zip (double-clic), puis lance « Installer Chat de bureau.exe ».</li>
<li>Si Windows affiche « Windows a protégé votre ordinateur » : « Informations complémentaires », puis « Exécuter quand même ». Le fichier n'est pas signé.</li>
</ol>
<p class="petit">Empreinte SHA-256 du zip : <code>__EMPREINTE__</code></p>
</section>
</main>
<script>
{
const M = __MORCEAUX__, TOTAL = __TOTAL__, NOMZIP = "__ZIP__";
const go = document.getElementById('go'), pr = document.getElementById('pr'), etat = document.getElementById('etat');
let zip = null, dl = null;
const nsP = window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
nsP.then(ns => { dl = ns; });
const fmt = n => (n / 1e6).toFixed(1).replace('.', ',') + ' Mo';
const dire = t => { etat.textContent = t; };
async function hex(buf) {
  try { const h = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  catch (e) { return null; }
}
async function charger() {
  const parts = []; let recu = 0;
  for (const [i, m] of M.entries()) {
    const r = await fetch(m.f);
    if (!r.ok) throw new Error('partie ' + (i + 1) + ' introuvable (' + r.status + ')');
    const lec = r.body.getReader(), bouts = [];
    for (;;) {
      const { done, value } = await lec.read();
      if (done) break;
      bouts.push(value); recu += value.length;
      pr.style.width = Math.min(100, recu / TOTAL * 100).toFixed(1) + '%';
      dire('Téléchargement : ' + fmt(recu) + ' sur ' + fmt(TOTAL));
    }
    // un zip « stocké » : en-tête local de 30 octets + nom + extra, puis la tranche telle quelle
    const tout = new Uint8Array(await new Blob(bouts).arrayBuffer()), v = new DataView(tout.buffer);
    if (v.getUint32(0, true) !== 0x04034b50 || v.getUint16(8, true) !== 0) throw new Error('partie ' + (i + 1) + ' illisible');
    const debut = 30 + v.getUint16(26, true) + v.getUint16(28, true), t = v.getUint32(18, true);
    if (t !== m.t || debut + t > tout.length) throw new Error('partie ' + (i + 1) + ' incomplète');
    const tranche = tout.slice(debut, debut + t), h = await hex(tranche);
    if (h && h !== m.h) throw new Error('partie ' + (i + 1) + ' abîmée');
    parts.push(new Blob([tranche]));
  }
  return new Blob(parts);
}
async function namespace() {
  if (dl) return dl;
  return Promise.race([nsP, new Promise(r => setTimeout(() => r(null), 15000))]);
}
go.addEventListener('click', async () => {
  go.disabled = true;
  try {
    if (!zip) { zip = await charger(); }
    dire('Fichier prêt (' + fmt(zip.size) + '). Confirme l\'enregistrement.');
    const ns = await namespace();
    if (!ns) { dire('Le téléchargement n\'est pas disponible ici. Ouvre cette page sur claude.ai, connecté, dans un navigateur d\'ordinateur.'); return; }
    await ns.save({ filename: NOMZIP, data: zip });
    dire('C\'est enregistré : « ' + NOMZIP + ' » est dans tes Téléchargements.');
  } catch (e) {
    const c = e && e.code;
    if (c === 'declined') dire('Enregistrement annulé. Tu peux recommencer.');
    else if (c === 'rate_limited') dire('Une demande est déjà ouverte. Réessaie dans un instant.');
    else if (c === 'host_unavailable' || c === 'too_large') dire('Cette application ne peut pas enregistrer le fichier. Ouvre la page dans un navigateur, sur un ordinateur.');
    else if (c) dire('Le téléchargement n\'est pas disponible ici (' + c + '). Ouvre la page sur claude.ai dans un navigateur d\'ordinateur.');
    else dire('Échec : ' + (e && e.message || e) + '. Recharge la page et réessaie.');
  } finally { go.disabled = false; }
});
}
</script>
</body>
</html>
'''
page = (page.replace('__CHAT__', chat).replace('__VERSION__', VERSION).replace('__TAILLE__', mo(total))
        .replace('__N__', str(len(morceaux))).replace('__ZIP__', ZIP).replace('__EMPREINTE__', empreinte)
        .replace('__MORCEAUX__', json.dumps(morceaux)).replace('__TOTAL__', str(total)))
(SORTIE / 'index.html').write_text(page)
print(f'{ZIP} : {total} octets, {len(morceaux)} parties, sha256 {empreinte}', '(url des assets intégrées)' if urls else '(url locales)')
for m in morceaux:
    print(f"  {m['f']} {m['t']}")
