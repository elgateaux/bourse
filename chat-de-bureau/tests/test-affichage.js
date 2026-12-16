// 2.7 : l'affichage de l'application Windows (fond noir autour de Ramsès sur certains PC).
// Le test lance ses propres écrans virtuels (Xvfb) :
//  - sans compositeur, une fenêtre transparente s'y affiche sur fond NOIR, comme sur le PC de Lilou : l'application
//    doit le voir toute seule, passer de « normal » à « carte » puis à « découpé », et la bande du bas doit alors
//    montrer le fond d'écran ;
//  - avec un compositeur (xcompmgr), la transparence marche : l'application doit rester en « normal », sans relance.
// Il vérifie aussi le mode découpé (forme, processeur), « Il y a un fond noir autour de Ramsès », le diagnostic,
// l'ancien réglage "acceleration": true, et qu'aucune connexion n'est tentée vers Internet (correcteur d'orthographe).
// 2.7.2 : Windows en thème sombre, le découpé à 125 % et 150 %, la scène vide (Ramsès caché par Alt+Maj+C, donc hors
// de l'écran), les clics qui passent au travers, le contrôle qui ne peut pas trancher (une question est posée), le
// mode donné au lancement (gardé, et passé à une application déjà ouverte), et deux règles de la page (fonds
// transparents écrits à la mode d'aujourd'hui, masque d'une image pas encore chargée).
// 2.7.3 : section 10, en découpé à 100 %, 125 % et 150 % : la forme suit la bande quand elle grandit vers le haut et
// redescend (arbre à chat, Ramsès porté, rappel de pause), ne garde aucune forme d'avant dans l'ancien repère, plafonne
// l'élargissement des déplacements rapides, rend la fenêtre invisible quand la scène est vide (Alt+Maj+C) ; bulles
// sans marge grise (coins arrondis, pointe en bas seulement) ; pixels de la page = pixels de la fenêtre (DIP).
// 2.7.4 : main.js lu dans son code (section 0) : plus de setOpacity, fond seulement en découpé, setBounds encadré de
// setResizable, tolérance de 6 px, verrou rendu avant de relancer, setOptions en découpé. Section 10 : scène vide →
// fenêtre cachée (hide), puis forme, showInactive, forme ; un point avant et un point après setBounds ; le contrôle
// de l'affichage attend la première vraie forme.
// 2.7.5 : juger() essayé tel quel, lu dans main.js (section 0) : un voile gris translucide (rgba(0,0,0,.12)) sur un bureau
// clair et bleu est jugé « noir », un bureau inchangé « ok ». Plus de type 'toolbar' ; backgroundMaterial seulement en
// découpé ; DirectComposition coupée avec la carte graphique ; forme posée après showInactive(), jamais avant.
// Usage : node tests/test-affichage.js (pas besoin de xvfb-run ; il faut Xvfb, xcompmgr et ImageMagick)
const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const EXE = path.join(__dirname, '..', 'windows', 'node_modules', 'electron', 'dist', 'electron');
const APP = path.join(__dirname, '..', 'windows', 'app');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'affichage-'));
const W = 1600, H = 900, FOND_DECOUPE = [42, 37, 34];
const pause = ms => new Promise(r => setTimeout(r, ms));
let echecs = 0;
// SECTIONS=5,7 node tests/test-affichage.js : seulement ces parties
const veut = n => !process.env.SECTIONS || process.env.SECTIONS.split(',').includes(String(n));
const ok = (c, m) => { console.log(c ? 'OK   ' : 'ÉCHEC', m); if (!c) echecs++; };

// un écran virtuel ; renvoie { env, fin }. fond : 'bariole' (par défaut sans compositeur), 'noir', ou rien
async function ecran(compositeur, fond = compositeur ? '' : 'bariole') {
  // un numéro d'écran libre (pas de verrou), puis on attend que l'écran réponde
  let x = null, num = 0;
  for (num = 140; num < 200 && !x; num++) {
    if (fs.existsSync(`/tmp/.X${num}-lock`)) continue;
    const p = spawn('Xvfb', [':' + num, '-screen', '0', `${W}x${H}x24`, '-nolisten', 'tcp'], { stdio: 'ignore' });
    for (let i = 0; i < 50; i++) {
      await pause(100);
      try { execFileSync('xset', ['q'], { env: { ...process.env, DISPLAY: ':' + num }, stdio: 'ignore' }); x = p; break; } catch (e) {}
    }
    if (!x) p.kill();
  }
  num--;
  if (!x) throw new Error('pas d\'écran virtuel');
  const env = { ...process.env, DISPLAY: ':' + num };
  const autres = [];
  if (compositeur) { autres.push(spawn('xcompmgr', [], { env, stdio: 'ignore' })); await pause(800); }
  if (fond) {
    // un fond d'écran bariolé, pour qu'un fond noir se voie. Une vraie fenêtre qui reste ouverte, sous celle de Ramsès :
    // posé sur la racine (display -window root), il disparaît à la première fenêtre fermée, et le bureau redevient noir
    const img = path.join(TMP, fond === 'noir' ? 'noir.png' : 'fond.png');
    if (!fs.existsSync(img)) execFileSync('convert', ['-size', `${W}x${H}`, ...(fond === 'noir' ? ['xc:black'] : ['plasma:fractal', '-blur', '0x2']), img]);
    autres.push(spawn('display', ['-geometry', `${W}x${H}+0+0`, '-borderwidth', '0', '-immutable', img], { env, stdio: 'ignore' }));
    await pause(2000);
  }
  return { env, fin: () => { for (const p of autres) p.kill(); x.kill(); } };
}
const photo = (env, nom) => { const f = path.join(TMP, nom); execFileSync('import', ['-window', 'root', f], { env }); if (process.env.GARDER) fs.copyFileSync(f, path.join(process.env.GARDER, nom)); return f; };
// lit une image en pixels bruts (ImageMagick) : [largeur, hauteur, octets RGB]
function pixels(f) { const b = execFileSync('convert', [f, '-depth', '8', 'rgb:-'], { maxBuffer: 64e6 }); return b; }
// la bande du bas (275 px) : part de noir pur, part de fond d'écran intact, part du gris du mode découpé
function bande(fichier) {
  const p = pixels(fichier), f = pixels(path.join(TMP, 'fond.png'));
  let n = 0, noir = 0, fond = 0, gris = 0, sombre = 0;
  for (let y = H - 275; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const i = (y * W + x) * 3; n++;
    if (p[i] < 10 && p[i + 1] < 10 && p[i + 2] < 10 && !(f[i] < 10 && f[i + 1] < 10 && f[i + 2] < 10)) noir++;
    // 2.7.2 : « sombre » : le fond #121212 que Chromium peint sous une page en thème sombre n'est pas du noir pur
    if (Math.max(p[i], p[i + 1], p[i + 2]) < 40 && Math.max(f[i], f[i + 1], f[i + 2]) >= 40) sombre++;
    if (Math.abs(p[i] - f[i]) + Math.abs(p[i + 1] - f[i + 1]) + Math.abs(p[i + 2] - f[i + 2]) < 20) fond++;
    if (p[i] === FOND_DECOUPE[0] && p[i + 1] === FOND_DECOUPE[1] && p[i + 2] === FOND_DECOUPE[2]) gris++;
  }
  return { noir: noir / n, fond: fond / n, gris: gris * 4, sombre: sombre / n };
}
const pc = v => (v * 100).toFixed(1) + ' %';
// 2.7.2 : la part de la bande couverte par une forme (réunion des rectangles, sur une grille de 4 px)
function couverture(forme, b) {
  const g = 4, cw = Math.ceil(b.width / g), ch = Math.ceil(b.height / g), vu = new Uint8Array(cw * ch);
  for (const r of forme) for (let y = Math.floor(r.y / g); y < Math.min(ch, Math.ceil((r.y + r.height) / g)); y++)
    for (let x = Math.floor(r.x / g); x < Math.min(cw, Math.ceil((r.x + r.width) / g)); x++) vu[y * cw + x] = 1;
  return { union: vu.reduce((t, v) => t + v, 0) / vu.length, plusGrand: Math.max(0, ...forme.map(r => r.width * r.height)) / (b.width * b.height) };
}
// 2.7.2 : la couche de Ramsès qui se voit, sa place (px CSS) et sa surface dessinée (pixels assez opaques, en px CSS²)
const mesureChat = pg => pg.evaluate(() => {
  const e = [...document.querySelectorAll('#l1,#l2')].filter(i => i.naturalWidth).sort((a, b) => +getComputedStyle(b).opacity - +getComputedStyle(a).opacity)[0];
  if (!e) return null;
  const r = e.getBoundingClientRect(), c = document.createElement('canvas'); c.width = e.naturalWidth; c.height = e.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(e, 0, 0); const a = g.getImageData(0, 0, c.width, c.height).data;
  let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 128) n++;
  return { src: e.src.split('/').pop(), r: [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10), surface: n * r.width * r.height / (c.width * c.height) };
});
// 2.7.2 : relève les appels à setIgnoreMouseEvents de la fenêtre du chat ([ignorer, forward])
const espionClics = app => app.evaluate(({ BrowserWindow }) => {
  const w = BrowserWindow.getAllWindows()[0], o = w.setIgnoreMouseEvents.bind(w);
  global.__clics = []; w.setIgnoreMouseEvents = (a, b) => { global.__clics.push([!!a, !!(b && b.forward)]); return o(a, b); };
});
const clics = app => app.evaluate(() => global.__clics.splice(0));
const raccourci = app => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('raccourci', 'Alt+Shift+C'));
// 2.7.3 : le pointeur du serveur X (Xvfb) reste au milieu de l'écran : la souris de Playwright passe par Chromium, pas par
// X. Quand un dessin de la fenêtre découpée passe sous lui, X envoie à Chromium un mouvement sans bouton, et Ramsès porté
// est lâché (vu à 150 % : en (533, 300), le centre de l'écran, 4 s avant le lâcher du test). Sur un vrai PC, ce pointeur
// est la souris qui le tient. On l'écarte dans le coin haut gauche (libX11 par ctypes, sans outil à installer) ;
// la fonction renvoie sa place relue après coup.
const PY_POINTEUR = `import ctypes as c, sys
x = c.CDLL('libX11.so.6'); P = c.c_void_p; U = c.c_ulong; I = c.c_int
x.XOpenDisplay.restype = P; x.XDefaultRootWindow.restype = U; x.XDefaultRootWindow.argtypes = [P]
x.XWarpPointer.argtypes = [P, U, U, I, I, c.c_uint, c.c_uint, I, I]
x.XQueryPointer.argtypes = [P, U, c.POINTER(U), c.POINTER(U), c.POINTER(I), c.POINTER(I), c.POINTER(I), c.POINTER(I), c.POINTER(c.c_uint)]
x.XSync.argtypes = [P, I]; x.XCloseDisplay.argtypes = [P]
d = x.XOpenDisplay(None); r = x.XDefaultRootWindow(d)
x.XWarpPointer(d, 0, r, 0, 0, 0, 0, int(sys.argv[1]), int(sys.argv[2])); x.XSync(d, 0)
a, b = U(), U(); rx, ry, wx, wy = I(), I(), I(), I(); m = c.c_uint()
x.XQueryPointer(d, r, c.byref(a), c.byref(b), c.byref(rx), c.byref(ry), c.byref(wx), c.byref(wy), c.byref(m))
print(rx.value, ry.value); x.XCloseDisplay(d)`;
const pointeurX = (env, px = 0, py = 0) => { try { return execFileSync('python3', ['-c', PY_POINTEUR, String(px), String(py)], { env }).toString().trim(); } catch (e) { return null; } };
const conf = ud => { try { return JSON.parse(fs.readFileSync(path.join(ud, 'fenetre.json'), 'utf8')); } catch (e) { return {}; } };
// les instances relancées par l'application elle-même (app.relaunch) ne sont pas suivies par Playwright
const tuer = ud => { try { execFileSync('pkill', ['-f', '--', `user-data-dir=${ud}`]); } catch (e) {} };
async function attendre(f, ms, pas = 500) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = f(); if (v) return v; await pause(pas); } return null; }
const lancer = (env, ud, plus = []) => electron.launch({ executablePath: EXE, args: [APP, `--user-data-dir=${ud}`, '--no-sandbox', ...plus], env });
async function bureau(app) {
  const pg = await app.firstWindow();
  await pg.waitForFunction(() => document.documentElement.classList.contains('bureau'), null, { timeout: 30000 });
  return pg;
}

(async () => {
  // 0. 2.7.2 : règles de la page, lues dans son code. Un fond « sans couleur » écrit à la mode d'aujourd'hui
  // (rgb(0 0 0 / 0)) ne doit pas compter comme un rectangle à montrer en découpé
  if (veut(0)) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'page', 'index.html'), 'utf8');
    const m = src.match(/const SANS_FOND = (\/.+\/);\n/), re = m && eval(m[1]);
    const sans = ['transparent', 'rgba(0, 0, 0, 0)', 'rgba(255, 255, 255, 0.00)', 'rgb(0 0 0 / 0)', 'rgb(12 34 56 / 0%)', 'color(srgb 1 1 1 / 0)', 'oklch(0.5 0.1 30 / 0)'];
    const avec = ['rgb(0, 0, 0)', 'rgba(0, 0, 0, 0.5)', 'rgba(0, 0, 0, 0.05)', 'rgb(0 0 0 / 0.4)', 'rgb(0 0 0 / 40%)', '#000', 'oklch(0.5 0.1 30)'];
    ok(re && sans.every(c => re.test(c)) && avec.every(c => !re.test(c)), `0. fonds sans couleur reconnus (${sans.filter(c => re && re.test(c)).length}/${sans.length}), fonds colorés gardés (${avec.filter(c => re && !re.test(c)).length}/${avec.length})`);
    ok(/html\.bureau\{color-scheme:normal!important\}/.test(src), '0. la bande ignore le thème sombre de Windows (color-scheme: normal)');
    ok(!/setShape\(\[\]\)/.test(src) && /formeTxt = null/.test(src), '0. la page n\'envoie jamais une forme vide d\'office (formeTxt = null au départ)');
    // 2.7.3 : élargissement plafonné à 16 px, ombres externes retirées en découpé, plus de marge fixe de 8 ou 12 px
    ok(/const MV_MAX = 16;/.test(src) && /html\.decoupe \.bulle,html\.decoupe \.lettre,html\.decoupe \.annonce,html\.decoupe #menu,html\.decoupe \.laser,html\.decoupe \.flocon\{box-shadow:none\}/.test(src) && !/pseudo \? 12 : cs\.boxShadow !== 'none' \? 8 : 2/.test(src),
      '0. découpé : élargissement plafonné à 16 px, ombres externes retirées, marges au plus près');
    ok(/derniereTaille/.test(src) && /if \(neuve\) \{ derniereTaille = taille; formeAvant = new Map\(\); formeTxt = null;/.test(src), '0. découpé : à un changement de taille, la forme d\'avant est oubliée et la nouvelle envoyée tout de suite');
    ok(/if \(n && !memesNombres\(n, r\)\)/.test(src) && /observe\(scene, \{ childList: true \}\)/.test(src) && /BANDES_MAX = 480/.test(src) && /FORME_MAX = 4000/.test(src) && /f\.length < 4000/.test(fs.readFileSync(path.join(APP, 'main.js'), 'utf8')), '0. découpé : forme d\'avant gardée seulement pour les morceaux encore là et sans doublon, envoi immédiat quand la scène change, dessins lus par bandes d\'environ 1 px, 4 000 rectangles au plus');
    ok(/if \(bureau && !etroit\) \{ await etendre\(''\); if \(g !== gen\) return; \}\n    if \(bureau && !dansBande\(x\)\)/.test(src), '0. lâché : la bande redescend dès qu\'il touche le sol, avant qu\'il rentre à pied dans son coin');
    // 2.7.3 : filet de sécurité de la bande (hauteur réelle de la page plus grande que la bande : place redemandée sans
    // condition), et aucune réponse d'Electron attendue plus de 3 s dans la file des placements
    ok(/innerHeight <= hBande \+ 6\) \{ tropHaute = 0; return; \}/.test(src) && /forcer \|\| loin\(nb, B\)/.test(src) && (src.match(/sousDelai\(D\.(screen\.getAllDisplays|window\.setBounds|window\.getBounds)\(/g) || []).length === 3,
      '0. fenêtre plus haute que la bande sans raison : place redemandée sans condition ; file des placements jamais bloquée (3 s au plus par appel)');
    // 2.7.4 : main.js, lu dans son code (les commentaires retirés)
    const mjBrut = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
    const mj = mjBrut.replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '').replace(/\n(\s*\n)+/g, '\n');
    ok(!/setOpacity\(/.test(mj), '0. main.js : plus aucun setOpacity() (la fenêtre découpée n\'est jamais rendue « superposée »)');
    ok(/if \(!invisible\) \{ w\.hide\(\); invisible = true; \}/.test(mj) && /if \(!w \|\| w\.isDestroyed\(\) \|\| \(DECOUPE && invisible\)\) return;\n    w\.showInactive\(\);\n    if \(DECOUPE && forme\.length\) w\.setShape\(forme\);\n  \}/.test(mj)
      && (mj.match(/showInactive\(/g) || []).length === 1 && /if \(!win\.isVisible\(\)\) montrer\(win\);/.test(mj),
      '0. main.js : scène vide → hide() ; montrée seulement par montrer() (showInactive(), puis la forme, jamais avant), jamais tant que la scène est vide');
    ok(!/'#00000000'/.test(mj) && /\.\.\.\(DECOUPE \? \{ transparent: false, backgroundColor: FOND_DECOUPE, backgroundMaterial: 'none' \} : \{\}\)/.test(mj) && (mj.match(/backgroundMaterial/g) || []).length === 1 && /if \(DECOUPE\) \{ win\.setBackgroundColor\(FOND_DECOUPE\);/.test(mj) && (mj.match(/setBackgroundColor\(/g) || []).length === 1,
      '0. main.js : couleur de fond et backgroundMaterial seulement en découpé (création et repeindre()), jamais #00000000');
    ok(!/toolbar/.test(mj) && /if \(MODE !== 'carte'\) \{ app\.disableHardwareAcceleration\(\); app\.commandLine\.appendSwitch\('disable-direct-composition'\); \}/.test(mj),
      "0. main.js : plus de type 'toolbar' ; DirectComposition coupée avec la carte graphique (modes normal et découpé)");
    // 2.7.5 : juger(), essayé tel quel : ses lignes sont lues dans main.js et rejouées sur des images d'écran fabriquées
    {
      const bloc = debut => { const i = mjBrut.indexOf(debut); let j = mjBrut.indexOf('{', i), n = 0; if (i < 0) return ''; for (; j < mjBrut.length; j++) { if (mjBrut[j] === '{') n++; else if (mjBrut[j] === '}' && --n === 0) break; } return mjBrut.slice(i, j + 1); };
      const ligne = debut => { const i = mjBrut.indexOf(debut); return i < 0 ? '' : mjBrut.slice(i, mjBrut.indexOf(';\n', i) + 1); };
      let juger = null;
      try { juger = new Function(bloc('const couleur = (ph, x, y) =>') + ';\n' + ligne('const ecart = (a, b) =>') + '\n' + bloc('function juger(pts, avant, apres)') + '\nreturn juger;')(); } catch (e) { console.log('     ', e.message); }
      // un bureau clair, en bandes de couleur : blanc, gris clair, jaune pâle, rose, bleu de Windows, carte bleu foncé, bleu ciel
      const BANDES = [[250, 250, 250], [235, 238, 242], [255, 244, 200], [250, 215, 225], [0, 120, 212], [40, 80, 200], [200, 225, 250]];
      const LW = 480, LH = 120;
      const ecran = f => { const px = Buffer.alloc(LW * LH * 4); for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const c = f(BANDES[Math.floor(x * BANDES.length / LW)], x, y), i = (y * LW + x) * 4; px[i] = c[2]; px[i + 1] = c[1]; px[i + 2] = c[0]; px[i + 3] = 255; } return { d: { x: 0, y: 0, width: LW, height: LH }, w: LW, h: LH, k: 1, px }; };
      const sur = (c, fond, a) => c.map((v, i) => Math.round(v * (1 - a) + fond[i] * a));   // une couleur fond, d'opacité a, posée sur c
      const pts = []; for (let i = 0; i < 48; i++) for (let j = 0; j < 6; j++) pts.push({ x: Math.round((i + .5) * LW / 48), y: Math.round((j + .5) * LH / 6) });
      const avant = ecran(c => c);
      const cas = juger ? [
        ['voile gris rgba(0,0,0,.12)', ecran(c => sur(c, [0, 0, 0], .12)), 'noir'],
        ['écran inchangé', ecran(c => c), 'ok'],
        ['fond noir plein', ecran(() => [0, 0, 0]), 'noir'],
        ['voile à peine visible rgba(0,0,0,.02)', ecran(c => sur(c, [0, 0, 0], .02)), 'ok'],
        ['fenêtre sombre ouverte sur 40 % de la bande', ecran((c, x) => x < LW * .4 ? [30, 30, 34] : c), 'ok']
      ].map(([n, apres, attendu]) => { const r = juger(pts, avant, apres); return { n, r, bon: r.verdict === attendu, attendu }; }) : [];
      ok(cas.length && cas.every(c => c.bon) && cas[0].r.raison === 'voile sur toute la bande',
        `0. juger() : ${cas.length ? cas.map(c => `${c.n} → ${c.r.verdict}${c.r.raison ? ` (${c.r.raison}, ${c.r.voile} %, ${c.r.delta} niveaux)` : c.r.voile != null ? ` (voile ${c.r.voile} %)` : ''}${c.bon ? '' : ` au lieu de ${c.attendu}`}`).join(' ; ') : 'introuvable dans main.js'}`);
    }
    ok(/w\.setResizable\(true\);\n    try \{ w\.setBounds\(r\); \} finally \{ w\.setResizable\(false\); \}/.test(mj) && /if \(!deChat\(e\)\) \{ w\.setBounds\(r\); return w\.getBounds\(\); \}/.test(mj) && /pointAvantTaille\(w, avant\) : null;\n    poserBornes\(w, r\);\n    if \(change\) pointApresTaille\(w, avant, ancienne\);/.test(mj),
      '0. main.js : bornes du chat posées redimensionnable le temps de setBounds() ; un point avant, un point après');
    ok(/Math\.abs\(vue\.w \* z - b\.width\) > 6 \|\| Math\.abs\(vue\.h \* z - b\.height\) > 6/.test(mj), '0. main.js : forme d\'une autre taille écartée au-delà de 6 px seulement');
    ok(/app\.releaseSingleInstanceLock\(\);\n    app\.relaunch\(/.test(mj), '0. main.js : verrou rendu juste avant app.relaunch()');
    ok(/const veut = o && o\.frame === false && \(o\.transparent \|\| DECOUPE\) \? 'bureau' : 'fenetre';/.test(mj) && /quandFormeRecue\(\(\) => controler\(w, avant\)/.test(mj),
      '0. main.js : setOptions ne rouvre pas les réglages en découpé ; le contrôle attend la première vraie forme');
    // 2.7.5 : la page, lue dans son code. Déplacements gardés jusqu'à la nouvelle place (fill forwards, annulés dans le
    // même tick), demi-tours seulement au-delà de 16 px, une seule lecture de la souris pour ses mouvements
    const n275 = re => (src.match(re) || []).length;
    ok(/const a = mv\.animate\(kf, \{ duration: ms, easing, fill: 'forwards' \}\);\n  return a\.finished\.catch\(\(\) => \{\}\)\.then\(\(\) => \{ if \(apres\) apres\(\); a\.cancel\(\); \}\);/.test(src)
      && n275(/deplacer\(\[/g) >= 7 && /deplacer\(pts, 750, 'linear'/.test(src),
      `0. page : déplacements qui changent sa place par deplacer() (fill forwards, nouvelle place posée puis animation annulée dans le même tick) : ${n275(/deplacer\(/g) - 1} appels (les petits bonds sur place gardent anim())`);
    ok(/clampX\(x \+ dir \* u\(34\)\)/.test(src) && /if \(clampX\(x \+ d\) !== x \+ d\) d = -d;/.test(src) && /\(clampX\(x \+ d\) - x\) \* sd/.test(src),
      '0. page : dérapage et roulade bornés par clampX() (plus par 0 et la largeur)');
    ok(!/[;{]\s*poser\('tete'\);/.test(src) && n275(/await poser\('tete'\)/g) >= 8,
      `0. page : plus aucun poser('tete') lancé sans attendre (${n275(/await poser\('tete'\)/g)} attendus directement, les autres en même temps qu'un geste)`);
    ok(/if \(pose !== 'marche'\) phase = 0;\n  tPas = 0;/.test(src) && /if \(pas\) caler\(L\[vis\], pas\);/.test(src),
      '0. page : une marche qui commence part du premier pas ; geo() garde l\'image de pas en cours');
    ok(/if \(proche && Math\.abs\(cx - x\) > u\(16\)\) dir = cx > x \? 1 : -1;/.test(src) && /document\.addEventListener\('mousemove', e => survol\(e\.clientX, e\.clientY\)\);/.test(src) && !/addEventListener\('mousemove', e => curseur/.test(src),
      '0. page : souris lue par le seul sondage pour les mouvements (mousemove ne sert plus qu\'aux clics qui passent au travers) ; zone morte de 16 px');
  }
  // 1. Sans compositeur (fond noir) : normal → carte → découpé, tout seul
  if (veut(1)) {
    const E = await ecran(false), ud = path.join(TMP, 'ud1');
    // lancée comme par un double-clic, sans Playwright : une instance relancée par Playwright attendrait qu'il s'y
    // reconnecte, et l'enchaînement s'arrêterait là
    const pr = spawn(EXE, [APP, `--user-data-dir=${ud}`, '--no-sandbox'], { env: E.env, stdio: 'ignore' });
    const fini = await Promise.race([new Promise(r => pr.once('exit', () => r(true))), pause(40000).then(() => false)]);
    const c1 = conf(ud).affichage || {};
    ok(fini && c1.essais && c1.essais.normal === 'noir' && c1.mode === 'carte', `1. fond noir vu en mode normal, relance en mode carte (essais ${JSON.stringify(c1.essais)}, part ${c1.controle && c1.controle.part} %)`);
    const c = await attendre(() => { const a = conf(ud).affichage || {}; return a.controle && a.controle.mode === 'decoupe' ? a : null; }, 60000);
    ok(c && c.essais.carte === 'noir' && c.mode === 'decoupe' && c.controle.verdict === 'ok', `1. puis carte : noir, et découpé : ${c ? c.controle.verdict : 'pas atteint'} (essais ${c && JSON.stringify(c.essais)})`);
    await pause(3000);
    const b = bande(photo(E.env, 'echelle.png'));
    ok(b.noir < .02 && b.fond > .85, `1. bande du bas en découpé : ${(b.noir * 100).toFixed(1)} % de noir, ${(b.fond * 100).toFixed(1)} % de fond d'écran, liseré ${b.gris} px`);
    // relancée encore : le mode trouvé est gardé, sans nouvel essai
    tuer(ud); await pause(1500);
    const app2 = await lancer(E.env, ud); await bureau(app2); await pause(5000);
    const m2 = await app2.evaluate(({ app }) => app.chatDeBureau.mode);
    ok(m2 === 'decoupe' && !app2.process().exitCode, `1. au lancement suivant, le mode découpé est repris directement (${m2})`);
    await app2.close(); tuer(ud);
    E.fin();
  }
  // 2. Avec compositeur (transparence qui marche) : on reste en normal
  if (veut(2)) {
    const E = await ecran(true), ud = path.join(TMP, 'ud2');
    const app = await lancer(E.env, ud);
    await bureau(app); await pause(6000);
    const a = conf(ud).affichage || {};
    ok(a.mode === 'normal' && a.controle && a.controle.verdict === 'ok' && app.process().exitCode === null, `2. avec compositeur : mode ${a.mode}, contrôle ${a.controle && a.controle.verdict} (${a.controle && a.controle.part} %), pas de relance`);
    const d = await app.evaluate(async ({ app }) => ({ diag: await app.chatDeBureau.texteDiagnostic(), menu: app.chatDeBureau.menuAffichage().submenu.map(i => i.label || '—'), gpu: app.isHardwareAccelerationEnabled() }));
    ok(!d.gpu, '2. accélération graphique coupée en mode normal');
    ok(/en ce moment : sans accélération GPU/.test(d.diag) && /Dernier contrôle : ok/.test(d.diag) && !d.diag.includes(os.userInfo().username) && !d.diag.includes(os.hostname()) && !d.diag.includes(TMP),
      '2. diagnostic : mode et contrôle, ni nom d\'utilisateur, ni nom d\'ordinateur, ni dossier');
    console.log('     ' + d.diag.split('\n').join('\n     '));
    // 2.7.3 : le repli près de l'horloge : transparent, découpé, sans accélération GPU
    ok(d.menu.join('|') === 'Automatique : Ramsès choisit (conseillé)|Affichage transparent, avec accélération GPU|Affichage découpé autour de Ramsès (sans transparence)|Sans accélération GPU (transparent, le réglage de départ)|—|Il y a un fond noir autour de Ramsès|Copier le diagnostic d\'affichage|En ce moment : sans accélération GPU (transparent)', '2. menu Affichage : ' + d.menu.join(' / '));
    // 2.7.3 : un choix du menu est gardé, et l'application se relance d'elle-même
    const pr2 = app.process(), fini2 = new Promise(res => pr2.once('exit', () => res(true)));
    await app.evaluate(({ app }) => { const it = app.chatDeBureau.menuAffichage().submenu.find(i => /^Affichage découpé/.test(i.label || '')); setTimeout(it.click, 50); });
    const sorti2 = await Promise.race([fini2, pause(15000).then(() => false)]);
    const a2 = conf(ud).affichage || {};
    ok(sorti2 && a2.choix === 'decoupe' && a2.mode === 'decoupe', `2. menu « Affichage découpé » : choix ${a2.choix}, mode ${a2.mode}, relance ${sorti2 ? 'faite' : 'pas faite'}`);
    await pause(3000);
    await app.close().catch(() => {}); tuer(ud);
    E.fin();
  }
  // 3. Mode découpé donné au lancement : forme, ramassage des clics, processeur ; puis « Il y a un fond noir »
  if (veut(3)) {
    const E = await ecran(false), ud = path.join(TMP, 'ud3');
    const app = await lancer(E.env, ud, ['--affichage=decoupe']);
    const err = []; const pg = await bureau(app); pg.on('pageerror', e => err.push(e.message));
    await pause(4000);
    const r = await app.evaluate(async ({ app, BrowserWindow }) => {
      const w = BrowserWindow.getAllWindows()[0];
      app.getAppMetrics(); await new Promise(f => setTimeout(f, 6000));
      return { n: app.chatDeBureau.forme().length, fond: w.getBackgroundColor(), cpu: app.getAppMetrics().reduce((t, m) => t + m.cpu.percentCPUUsage, 0) };
    });
    const cls = await pg.evaluate(() => document.documentElement.className);
    ok(/decoupe/.test(cls) && r.n > 10 && r.fond.toLowerCase() === '#2a2522', `3. découpé : page « ${cls} », forme en ${r.n} rectangles, fond ${r.fond}`);
    ok(r.cpu < 8, `3. processeur en mode découpé : ${r.cpu.toFixed(1)} %`);
    const b = bande(photo(E.env, 'decoupe.png'));
    ok(b.noir < .02 && b.fond > .85 && b.gris < 6000, `3. bande : ${(b.noir * 100).toFixed(1)} % de noir, ${(b.fond * 100).toFixed(1)} % de fond d'écran, liseré ${b.gris} px`);
    // une bulle : elle doit entrer dans la forme (rectangle)
    const bulle = await pg.evaluate(async () => { bulle('Mrrp ?'); await new Promise(r => setTimeout(r, 400)); const e = [...document.querySelectorAll('.bulle')].pop(); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
    const dans = await app.evaluate(({ app }, p) => app.chatDeBureau.forme().some(r => p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height), bulle);
    ok(dans, '3. la bulle est dans la forme de la fenêtre');
    ok(err.length === 0, '3. aucune erreur de page ' + JSON.stringify(err));
    // « Il y a un fond noir autour de Ramsès » : le découpé est noté, on repasse au normal (choisi à la main)
    const pr = app.process();
    const fini = new Promise(res => pr.once('exit', () => res(true)));
    await app.evaluate(({ app }) => { const it = app.chatDeBureau.menuAffichage().submenu.find(i => i.label === 'Il y a un fond noir autour de Ramsès'); setTimeout(it.click, 50); });
    await Promise.race([fini, pause(15000)]);
    const a = conf(ud).affichage || {};
    ok(a.choix === 'normal' && a.essais && a.essais.decoupe === 'noir (signalé)', `3. fond noir signalé : choix ${a.choix}, essais ${JSON.stringify(a.essais)}`);
    await pause(4000); tuer(ud);
    E.fin();
  }
  // 4. Ancien réglage "acceleration": true : il vaut le choix « carte », sans contrôle qui relance
  if (veut(4)) {
    const E = await ecran(false), ud = path.join(TMP, 'ud4');
    fs.mkdirSync(ud, { recursive: true }); fs.writeFileSync(path.join(ud, 'fenetre.json'), JSON.stringify({ acceleration: true }));
    const app = await lancer(E.env, ud, ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
    await bureau(app); await pause(6000);
    const r = await app.evaluate(({ app }) => ({ choix: app.chatDeBureau.choix, mode: app.chatDeBureau.mode }));
    ok(r.choix === 'carte' && r.mode === 'carte' && app.process().exitCode === null, `4. "acceleration": true → choix ${r.choix}, mode ${r.mode}, pas de relance`);
    await app.close(); tuer(ud);
    E.fin();
  }
  // 5. 2.7.2 : Windows en thème sombre, mode normal (la transparence marche) : la bande reste transparente ; les clics
  // passent au travers partout, sauf sur Ramsès ; caché par Alt+Maj+C, plus rien ne les arrête
  if (veut(5)) {
    const E = await ecran(true, 'bariole'), ud = path.join(TMP, 'ud5');
    const app = await lancer(E.env, ud, ['--affichage=normal']);
    const pg = await bureau(app); await pause(4000);
    await pg.emulateMedia({ colorScheme: 'dark' });
    await pg.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    await pause(1500);
    const cs = await pg.evaluate(() => ({ sombre: matchMedia('(prefers-color-scheme: dark)').matches, cs: getComputedStyle(document.documentElement).colorScheme }));
    ok(cs.sombre && cs.cs === 'normal', `5. thème sombre demandé (${cs.sombre}), la bande reste en color-scheme « ${cs.cs} »`);
    const b = bande(photo(E.env, 'sombre.png'));
    ok(b.fond > .85 && b.sombre < .02 && b.noir < .02, `5. thème sombre : ${pc(b.fond)} de fond d'écran, ${pc(b.sombre)} de sombre, ${pc(b.noir)} de noir`);
    // témoin : la même page forcée en sombre (ce que faisait la 2.7.1 dans un Windows en thème sombre)
    await pg.evaluate(() => document.documentElement.style.setProperty('color-scheme', 'dark', 'important'));
    await pause(1500);
    const t = bande(photo(E.env, 'temoin.png'));
    console.log(`     témoin, page forcée en sombre : ${pc(t.fond)} de fond d'écran, ${pc(t.sombre)} de sombre ${t.fond < .5 ? '(un fond sombre cache le bureau : cause reproduite ici)' : '(pas de fond sombre ici : cause non reproduite sous Linux)'}`);
    await pg.evaluate(() => document.documentElement.style.removeProperty('color-scheme'));
    // les clics : une fenêtre transparente les laisse passer (forward : la page suit encore le pointeur)
    await espionClics(app);
    const c = await mesureChat(pg);
    await pg.mouse.move(c.r[0] + c.r[2] / 2, c.r[1] + c.r[3] * .6); await pause(300);
    await pg.mouse.move(c.r[0] > 400 ? 100 : 1200, 120); await pause(300);
    const sur = await clics(app);
    ok(JSON.stringify(sur) === '[[false,false],[true,true]]', `5. clics : arrêtés sur Ramsès, passés au travers à côté (${JSON.stringify(sur)})`);
    await raccourci(app); await pause(3500);
    await pg.mouse.move(c.r[0] + c.r[2] / 2, c.r[1] + c.r[3] * .6); await pause(300);
    const cache = await clics(app);
    ok(cache.length >= 1 && cache.every(([a, f]) => a && !f), `5. Ramsès caché (Alt+Maj+C) : tous les clics passent (${JSON.stringify(cache)})`);
    await raccourci(app); await pause(3500);
    const revu = await clics(app);
    ok(revu.length && revu[revu.length - 1].join() === 'true,true', `5. Ramsès revenu : clics au travers, pointeur suivi (${JSON.stringify(revu)})`);
    await app.close(); tuer(ud);
    E.fin();
  }
  // 6. 2.7.2 : découpé à 125 % et 150 % (mise à l'échelle de Windows) : Ramsès est montré en entier, rien d'autre
  for (const dsf of [1.25, 1.5]) {
    if (!veut(6)) break;
    const E = await ecran(false), ud = path.join(TMP, 'ud6-' + dsf);
    const app = await lancer(E.env, ud, ['--affichage=decoupe', `--force-device-scale-factor=${dsf}`]);
    const err = []; const pg = await bureau(app); pg.on('pageerror', e => err.push(e.message));
    await pause(5000);
    // une image prise pendant que Ramsès ne bouge pas (même dessin, même place avant et après)
    let m = null, f = null, forme = null;
    for (let essai = 0; essai < 6 && !m; essai++) {
      const a1 = await mesureChat(pg), f1 = await app.evaluate(({ app }) => app.chatDeBureau.forme());
      await pause(400); f = photo(E.env, `dpi-${dsf}.png`); await pause(100);
      const a2 = await mesureChat(pg), f2 = await app.evaluate(({ app }) => app.chatDeBureau.forme());
      // (il respire : sa place bouge d'un pixel ou deux ; la forme montrée pendant l'image est l'une des deux)
      if (a1 && a2 && a1.src === a2.src && a1.r.every((v, i) => Math.abs(v - a2.r[i]) <= 2)) { m = a1; forme = f1.concat(f2); }
      else { if (process.env.DEBUG) console.log('     ', JSON.stringify(a1), JSON.stringify(a2), f1.length, f2.length); await pause(1500); }
    }
    const info = await app.evaluate(({ BrowserWindow, screen }) => ({ b: BrowserWindow.getAllWindows()[0].getBounds(), s: screen.getPrimaryDisplay().scaleFactor }));
    ok(m && Math.abs(info.s - dsf) < .01, `6. ${dsf * 100} % : échelle de l'écran ${info.s}, Ramsès immobile le temps de l'image (${m ? m.src : 'jamais'})`);
    if (m) {
      const p = pixels(f), fd = pixels(path.join(TMP, 'fond.png'));
      const ecartFond = i => Math.abs(p[i] - fd[i]) + Math.abs(p[i + 1] - fd[i + 1]) + Math.abs(p[i + 2] - fd[i + 2]);
      // dans la place de Ramsès (px de l'écran) : ce qui n'est plus le fond d'écran, rapporté à sa surface dessinée
      const X = v => Math.round((info.b.x + v) * dsf), Y = v => Math.round((info.b.y + v) * dsf);
      let vu = 0;
      for (let y = Y(m.r[1]); y < Y(m.r[1] + m.r[3]) && y < H; y++) for (let x = X(m.r[0]); x < X(m.r[0] + m.r[2]) && x < W; x++) if (x >= 0 && ecartFond((y * W + x) * 3) > 40) vu++;
      const part = vu / (m.surface * dsf * dsf);
      ok(part > .8 && part < 1.6, `6. ${dsf * 100} % : Ramsès montré en entier (${Math.round(vu)} px vus pour ${Math.round(m.surface * dsf * dsf)} px dessinés, ${pc(part)})`);
      // hors de la forme (agrandie de 2 px) : le fond d'écran, sans noir ni gris du découpé
      const dedans = (x, y) => forme.some(r => x >= X(r.x) - 2 && x < X(r.x + r.width) + 2 && y >= Y(r.y) - 2 && y < Y(r.y + r.height) + 2);
      let n = 0, fond = 0, gris = 0;
      for (let y = Y(0); y < Math.min(H, Y(info.b.height)); y += 2) for (let x = X(0); x < Math.min(W, X(info.b.width)); x += 2) {
        if (dedans(x, y)) continue;
        const i = (y * W + x) * 3; n++;
        if (ecartFond(i) < 20) { fond++; continue; }   // (le fond d'écran bariolé a lui-même quelques points de ce gris)
        if (Math.abs(p[i] - FOND_DECOUPE[0]) + Math.abs(p[i + 1] - FOND_DECOUPE[1]) + Math.abs(p[i + 2] - FOND_DECOUPE[2]) < 6) gris++;
      }
      ok(fond / n > .99 && gris < 20, `6. ${dsf * 100} % : hors de Ramsès, ${pc(fond / n)} de fond d'écran, ${gris} points du gris du découpé`);
    }
    ok(err.length === 0, `6. ${dsf * 100} % : aucune erreur de page ${JSON.stringify(err)}`);
    await app.close(); tuer(ud);
    E.fin();
  }
  // 7. 2.7.2 : découpé, scène vide : Ramsès plonge derrière la barre des tâches (Alt+Maj+C), donc hors de l'écran.
  // La forme ne devient jamais un grand rectangle, puis se réduit à un point : la bande montre le bureau, sans noir
  if (veut(7)) {
    const E = await ecran(false), ud = path.join(TMP, 'ud7');
    const app = await lancer(E.env, ud, ['--affichage=decoupe']);
    const err = []; const pg = await bureau(app); pg.on('pageerror', e => err.push(e.message));
    await pause(4000);
    // le masque d'une image pas encore chargée n'est pas retenu vide : une fois chargée, elle a le sien
    const mq = await pg.evaluate(async () => {
      const im = new Image(); im.src = document.querySelector('#l1').src.replace(/(\?.*)?$/, '?essai=' + Date.now());
      const avant = masqueImage(im);
      await im.decode().catch(() => {});
      const apres = masqueImage(im);
      return { avant: String(avant), apres: !!apres };
    });
    ok(mq.avant === 'undefined' && mq.apres, `7. masque d'une image pas encore chargée : ${mq.avant}, puis ${mq.apres ? 'calculé' : 'toujours vide'} une fois chargée`);
    const b0 = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds());
    await raccourci(app);
    let pire = { union: 0, plusGrand: 0 };
    for (const t0 = Date.now(); Date.now() - t0 < 6000;) {
      const c = couverture(await app.evaluate(({ app }) => app.chatDeBureau.forme()), b0);
      pire = { union: Math.max(pire.union, c.union), plusGrand: Math.max(pire.plusGrand, c.plusGrand) };
      await pause(60);
    }
    ok(pire.plusGrand < .1 && pire.union < .3, `7. pendant le plongeon : plus grand morceau ${pc(pire.plusGrand)} de la bande, forme ${pc(pire.union)} au plus`);
    const f = await app.evaluate(({ app }) => app.chatDeBureau.forme());
    ok(f.length === 1 && f[0].width === 1 && f[0].height === 1, `7. Ramsès caché : la forme est un seul point (${JSON.stringify(f)})`);
    await pause(500);
    const b = bande(photo(E.env, 'vide.png'));
    ok(b.noir < .002 && b.fond > .99 && b.gris < 50, `7. scène vide : ${pc(b.fond)} de fond d'écran, ${pc(b.noir)} de noir, ${b.gris} px de gris`);
    // 2.7.4 : « Remettre Ramsès sur le bureau » (menu de l'icône), fenêtre cachée : elle est remontrée tout de suite,
    // réduite à son point (si la page s'était arrêtée fenêtre cachée, elle repart), puis Ramsès revient dans son coin
    const vis0 = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isVisible());
    const vis1 = await app.evaluate(({ app, BrowserWindow }) => { app.chatDeBureau.retour(); return { vis: BrowserWindow.getAllWindows()[0].isVisible(), inv: app.chatDeBureau.invisible(), f: app.chatDeBureau.forme() }; });
    ok(!vis0 && vis1.vis && !vis1.inv && vis1.f.length === 1 && vis1.f[0].width === 1, `7. « Remettre Ramsès », fenêtre ${vis0 ? 'visible' : 'cachée'} : ${vis1.vis ? 'montrée' : 'toujours cachée'} tout de suite, réduite à ${vis1.f.length === 1 && vis1.f[0].width === 1 ? 'son point' : vis1.f.length + ' rectangles'}`);
    await pause(4000);
    const f2 = await app.evaluate(({ app }) => app.chatDeBureau.forme());
    const b2 = bande(photo(E.env, 'revenu.png'));
    ok(f2.length > 10 && b2.fond < .995 && b2.noir < .02, `7. Ramsès revenu : forme en ${f2.length} rectangles, ${pc(1 - b2.fond)} de la bande dessinée`);
    ok(err.length === 0, '7. aucune erreur de page ' + JSON.stringify(err));
    await app.close(); tuer(ud);
    E.fin();
  }
  // 8. 2.7.2 : le contrôle ne peut pas trancher (bureau tout noir derrière la bande, comme une image de l'écran ratée
  // sur un PC à deux cartes graphiques) : une question, une seule fois ; « Oui » passe au mode suivant
  for (const rep of [1, 0]) {
    if (!veut(8)) break;
    const E = await ecran(true, 'noir'), ud = path.join(TMP, 'ud8-' + rep);
    const app = await lancer(E.env, ud, rep === 0 ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []);
    const pr = app.process(), fini = new Promise(r => pr.once('exit', () => r(true)));
    await app.evaluate(({ dialog }, rep) => { global.__q = []; dialog.showMessageBox = async o => { global.__q.push(o.message); return { response: rep }; }; }, rep);
    if (rep === 1) {
      await bureau(app); await pause(6000);
      const q = await app.evaluate(() => global.__q), a = conf(ud).affichage || {};
      ok(q.length === 1 && /fond noir autour de Ramsès/.test(q[0]) && a.essais && a.essais.normal === "ok (vu à l'écran)" && a.mode === 'normal',
        `8. contrôle indécis : question posée (${q.length}), « Non » → mode ${a.mode}, essais ${JSON.stringify(a.essais)}, raison « ${a.controle && a.controle.raison} »`);
      await app.evaluate(({ app }) => app.chatDeBureau.recontroler());
      const q2 = await app.evaluate(() => global.__q);
      ok(q2.length === 1, `8. contrôle refait : pas de deuxième question (${q2.length})`);
      await app.close();
    } else {
      const sorti = await Promise.race([fini, pause(30000).then(() => false)]);
      const a = conf(ud).affichage || {};
      ok(sorti && a.choix === 'auto' && a.mode === 'carte' && a.essais && a.essais.normal === "noir (vu à l'écran)", `8. « Oui, il y a du noir » → relance en mode ${a.mode} (choix ${a.choix}, essais ${JSON.stringify(a.essais)})`);
    }
    await pause(1500); tuer(ud);
    E.fin();
  }
  // 9. 2.7.2 : un mode donné au lancement (raccourci « si fond noir ») est gardé ; donné à une application déjà
  // ouverte, elle y passe
  if (veut(9)) {
    const E = await ecran(true, 'bariole'), ud = path.join(TMP, 'ud9');
    let app = await lancer(E.env, ud, ['--affichage=decoupe']);
    await bureau(app); await pause(2000);
    const a1 = conf(ud).affichage || {};
    ok(a1.choix === 'decoupe' && a1.mode === 'decoupe', `9. --affichage=decoupe retenu : choix ${a1.choix}, mode ${a1.mode}`);
    await app.close(); tuer(ud); await pause(1000);
    app = await lancer(E.env, ud);
    await bureau(app); await pause(2000);
    const r = await app.evaluate(({ app }) => ({ mode: app.chatDeBureau.mode, choix: app.chatDeBureau.choix }));
    ok(r.mode === 'decoupe' && r.choix === 'decoupe', `9. relancée sans rien : toujours en découpé (${r.mode})`);
    const pr = app.process(), fini = new Promise(res => pr.once('exit', () => res(true)));
    spawn(EXE, [APP, `--user-data-dir=${ud}`, '--no-sandbox', '--affichage=auto'], { env: E.env, stdio: 'ignore' });
    const sorti = await Promise.race([fini, pause(20000).then(() => false)]);
    const a2 = conf(ud).affichage || {};
    ok(sorti && a2.choix === 'auto', `9. --affichage=auto donné à l'application ouverte : elle se relance, choix ${a2.choix}`);
    const a3 = await attendre(() => { const a = conf(ud).affichage || {}; return a.controle ? a : null; }, 30000);
    ok(a3 && a3.mode === 'normal' && a3.controle.verdict === 'ok', `9. puis Automatique : mode ${a3 && a3.mode}, contrôle ${a3 && a3.controle.verdict}`);
    await pause(1000); tuer(ud);
    E.fin();
  }
  // 10. 2.7.3 : découpé à 100 %, 125 % et 150 %
  for (const dsf of (process.env.DSF ? process.env.DSF.split(',').map(Number) : [1, 1.25, 1.5])) {
    if (!veut(10)) break;
    const E = await ecran(false), ud = path.join(TMP, 'ud10-' + dsf), nom = `${dsf * 100} %`;
    const px = pointeurX(E.env);
    if (px !== '0 0') console.log(`     (10. ${nom} : pointeur X pas écarté (${px}) : un lâcher peut venir de lui)`);
    const app = await lancer(E.env, ud, ['--affichage=decoupe', ...(dsf !== 1 ? [`--force-device-scale-factor=${dsf}`] : [])]);
    const err = []; const pg = await bureau(app); pg.on('pageerror', e => err.push(e.message));
    await pause(4000);
    // a. les pixels de la page sont ceux de la fenêtre (DIP) : rien n'est mis deux fois à l'échelle
    const vue = await pg.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio }));
    const inf = await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; return { b: w.getBounds(), z: w.webContents.getZoomFactor() }; });
    ok(Math.abs(vue.w * inf.z - inf.b.width) <= 1 && Math.abs(vue.h * inf.z - inf.b.height) <= 1 && Math.abs(vue.dpr - dsf) < .01,
      `10. ${nom} : page ${vue.w}×${vue.h} px (zoom ${inf.z}, échelle ${vue.dpr}) = fenêtre ${inf.b.width}×${inf.b.height} en DIP : pas de double mise à l'échelle`);
    // 2.7.4 : le contrôle de l'affichage a attendu la première vraie forme de la page (une demi-seconde au moins après)
    const sc = await app.evaluate(({ app }) => app.chatDeBureau.suivi());
    ok(sc.premiere > 0 && sc.controle >= sc.premiere + 400, `10. ${nom} : contrôle de l'affichage ${sc.controle && sc.premiere ? sc.controle - sc.premiere + ' ms après la première vraie forme' : `(forme ${sc.premiere}, contrôle ${sc.controle})`}`);
    // 2.7.4 : en découpé, la bande demandée avec transparent: false n'ouvre pas les réglages
    if (dsf === 1) {
      const rep = await pg.evaluate(() => window.claude.use('desktop').then(d => d.window.setOptions({ frame: false, transparent: false, alwaysOnTop: true })).then(r => JSON.stringify(r), e => 'erreur ' + e.message));
      await pause(1500);
      const nf = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().filter(w => !w.isDestroyed()).length);
      ok(nf === 1, `10. ${nom} : setOptions({ frame: false, transparent: false }) en découpé : ${rep}, ${nf} fenêtre(s) (pas de réglages ouverts)`);
    }
    // l'espion : formes, opacité, bornes, redimensionnable, cachée, montrée, dans l'ordre
    await app.evaluate(({ BrowserWindow }) => {
      const w = BrowserWindow.getAllWindows()[0], log = global.__log = [];
      const bas = f => Math.max(0, ...f.map(r => r.y + r.height)), haut = f => Math.min(...f.map(r => r.y));
      for (const [k, f] of [['setShape', a => ({ n: a.length, bas: bas(a), haut: haut(a), point: a.length === 1 && a[0].width === 1 })], ['setOpacity', a => ({ v: a })], ['setBounds', a => ({ h: a.height, y: a.y })],
        ['setResizable', a => ({ v: a })], ['hide', () => ({})], ['showInactive', () => ({})]]) {
        const o = w[k].bind(w); w[k] = a => { log.push({ k, t: Date.now(), ...f(a) }); return o(a); };
      }
    });
    const journal = () => app.evaluate(() => global.__log.splice(0));
    const bornes = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds());
    // le gris du découpé qui se voit dans la fenêtre (px de l'écran), hors des points du fond d'écran de cette couleur ;
    // grisVu.peint : ce qui est dessiné dans la fenêtre (Ramsès, l'arbre, les bulles), pour rapporter le gris à sa taille
    const grisVu = (fichier, b) => {
      const p = pixels(fichier), fd = pixels(path.join(TMP, 'fond.png'));
      let g = 0, d = 0;
      for (let y = Math.round(b.y * dsf); y < Math.min(H, Math.round((b.y + b.height) * dsf)); y++) for (let x = Math.round(b.x * dsf); x < Math.min(W, Math.round((b.x + b.width) * dsf)); x++) {
        const i = (y * W + x) * 3;
        if (Math.abs(p[i] - fd[i]) + Math.abs(p[i + 1] - fd[i + 1]) + Math.abs(p[i + 2] - fd[i + 2]) < 20) continue;
        if (Math.abs(p[i] - FOND_DECOUPE[0]) + Math.abs(p[i + 1] - FOND_DECOUPE[1]) + Math.abs(p[i + 2] - FOND_DECOUPE[2]) < 6) g++; else d++;
      }
      grisVu.peint = d;
      return g;
    };
    // 2.7.3 : au plus 8 % de gris pour ce qui est dessiné : un liseré d'environ 1 px en moyenne autour des dessins (la
    // forme est faite de pixels entiers de la page, que Windows agrandit de 25 ou 50 %)
    const peu = g => g <= .08 * grisVu.peint;
    const pc = g => `${g} px de gris du découpé visibles (${(100 * g / Math.max(1, grisVu.peint)).toFixed(1).replace('.', ',')} % des ${grisVu.peint} px dessinés)`;
    // b. Alt+Maj+C (tout de suite : plus tard, un jouet rapporté pendant la pause reste par terre et la scène n'est plus
    // vide) : scène vide → fenêtre cachée (hide), un seul point ; Ramsès revenu → forme, fenêtre montrée, forme.
    // 2.7.4 : plus jamais setOpacity()
    const vu = () => app.evaluate(({ app, BrowserWindow }) => ({ inv: app.chatDeBureau.invisible(), f: app.chatDeBureau.forme(), vis: BrowserWindow.getAllWindows()[0].isVisible() }));
    const hs = l => l.filter(x => x.k === 'hide' || x.k === 'showInactive').map(x => x.k === 'hide' ? 'cachée' : 'montrée');
    await journal();
    await raccourci(app); await pause(6000);
    const l1 = await journal(), cache = await vu(), hs1 = hs(l1);
    // (cachée, puis montrée le temps du nuage de poussière du plongeon, puis cachée : ce qui compte, c'est la fin)
    ok(hs1.length && hs1[hs1.length - 1] === 'cachée' && !cache.vis && cache.inv && cache.f.length === 1 && cache.f[0].width === 1 && !l1.some(x => x.k === 'setOpacity'),
      `10. ${nom}, Ramsès caché : fenêtre ${JSON.stringify(hs1)}, ${cache.vis ? 'visible' : 'cachée'}, forme ${cache.f.length === 1 ? 'un seul point' : cache.f.length + ' rectangles'}, ${l1.filter(x => x.k === 'setOpacity').length} setOpacity`);
    await raccourci(app); await pause(4000);
    // 2.7.5 : montrée avec la région qu'elle avait cachée (un seul point), la forme posée juste après, jamais avant
    const l2 = await journal(), revu = await vu(), hs2 = hs(l2), j = l2.findIndex(l => l.k === 'showInactive');
    const ap = l2[j + 1], avs = l2.slice(0, Math.max(0, j)).filter(x => x.k === 'setShape'), av = avs[avs.length - 1];
    ok(hs2[hs2.length - 1] === 'montrée' && j >= 0 && (!av || av.point) && ap && ap.k === 'setShape' && !ap.point && revu.vis && !revu.inv && revu.f.length > 10 && !l2.some(x => x.k === 'setOpacity'),
      `10. ${nom}, Ramsès revenu : dernière forme avant (${av ? (av.point ? 'un point' : av.n + ' rectangles') : 'aucune'}), fenêtre montrée, puis la forme (${ap && ap.k === 'setShape' ? ap.n : '?'} rectangles) ; ${revu.vis ? 'visible' : 'cachée'}, ${l2.filter(x => x.k === 'setOpacity').length} setOpacity`);
    const attendreA = async (f, ms, pas = 150) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await f(); if (v) return v; await pause(pas); } return null; };
    // c. la bande change de taille : lue dans le journal. Juste avant, un seul point (main.js) ; ensuite, la première
    // forme de la page arrive vite et parle de la nouvelle taille (une forme de l'ancien repère finirait à l'ancienne
    // hauteur, loin du bas de la fenêtre où se tiennent Ramsès et ses objets) ; puis le gris visible est mesuré
    // marche (hauteur de Ramsès en px de la page) : il repart à pied tout de suite ; la bande d'élargissement devant lui
    // (MV_MAX = 16 px, sur toute sa hauteur) est alors comptée en plus des 8 %
    const transition = async (nomT, declencher, ms = 60000, pendant = null, marche = 0) => {
      await journal();
      const b0 = await bornes(), e0 = await pg.evaluate(() => etatDecoupe()), s0 = await app.evaluate(({ app }) => app.chatDeBureau.suivi());
      const av = await pg.evaluate(() => ({ ...etatFenetre(), t: Math.round(performance.now()) }));
      const tD = Date.now();
      await declencher();
      const b1 = await attendreA(async () => { if (pendant) await pendant(); const b = await bornes(); return b.height !== b0.height ? b : null; }, ms);
      if (!b1) {
        // pour comprendre : ce que fait Ramsès (sa légende), ce dont la fenêtre a besoin, et quand la bande finit par changer ;
        // l'état de la fenêtre vu par la page juste avant le geste (av) et après (ap) : tenu ou non, ext, B, hauteur réelle
        const ap = await pg.evaluate(() => etatFenetre());
        const t1 = Date.now(), b2 = await attendreA(async () => { const b = await bornes(); return b.height !== b0.height ? b : null; }, 30000);
        const court = e => `porté ${e.porte}, ext « ${e.ext} », besoin « ${e.besoin} », B ${e.B.height}, page ${e.ih}, bande ${e.hBande}, action « ${e.action} »`;
        const ev = await pg.evaluate(() => (window.__ev || []).slice(-10));
        return ok(false, `10. ${nom}, ${nomT} : la bande (${b0.height} px) n'a pas changé de taille en ${Math.round(ms / 1000)} s (légende « ${ap.cap} » ; avant le geste : ${court(av)} ; après : ${court(ap)} ; ${b2 ? `changée ${Date.now() - t1} ms plus tard` : 'toujours pas 30 s plus tard'} ; derniers événements du pointeur ${JSON.stringify(ev)}, geste à ${av.t} ms)`);
      }
      await pause(300);
      const log = await journal(), e1 = await pg.evaluate(() => etatDecoupe()), s1 = await app.evaluate(({ app }) => app.chatDeBureau.suivi());
      const i = log.findIndex(l => l.k === 'setBounds' && l.h !== b0.height);
      const avant = log.slice(0, i).filter(l => l.k === 'setShape'), apres = log.slice(i + 1).filter(l => l.k === 'setShape' && !l.point);
      const premiere = apres[0], delai = premiere ? premiere.t - log[i].t : null;
      // 2.7.4 : redimensionnable le temps de setBounds(), puis tout de suite un point dans les nouvelles bornes (au
      // coin bas gauche : il finit à la nouvelle hauteur)
      const enRes = i > 0 && log[i - 1].k === 'setResizable' && log[i - 1].v === true && log[i + 1] && log[i + 1].k === 'setResizable' && log[i + 1].v === false;
      const pt = log[i + 2], ptApres = !!(pt && pt.k === 'setShape' && pt.point && Math.abs(pt.bas - log[i].h) <= 1);
      // posées après le changement de taille : toutes calculées pour la nouvelle (taille de la page notée par main.js)
      const proches = s1.vues.filter(v => v.t >= log[i].t), perimees = proches.filter(v => v.h != null && Math.abs(v.h - v.bh) > 2);
      ok(i >= 0 && avant.length && avant[avant.length - 1].point && enRes && ptApres && premiere && delai < 300 && !perimees.length && e1.tailles > e0.tailles,
        `10. ${nom}, ${nomT} : ${b0.height} → ${b1.height} px en ${log[i] ? log[i].t - tD : '?'} ms ; un point avant (${!!(avant.length && avant[avant.length - 1].point)}), redimensionnable le temps de setBounds (${enRes}), un point après (${ptApres}), première forme ${delai} ms après, aucune dans l'ancien repère (${perimees.length} sur ${proches.length}), ${s1.perimees - s0.perimees} laissée(s) de côté par main.js`);
      const g = grisVu(photo(E.env, `taille-${dsf}-${nomT.replace(/\W+/g, '-')}.png`), b1);
      if (marche) ok(g <= .08 * grisVu.peint + 16 * dsf * marche * dsf, `10. ${nom}, ${nomT} : juste après, ${pc(g)} ; il marche : au plus 8 %, plus la bande de 16 px devant lui (${Math.round(16 * dsf * marche * dsf)} px)`);
      else ok(peu(g), `10. ${nom}, ${nomT} : juste après, ${pc(g)}`);
      if (process.env.GARDER) for (const d of [600, 1300, 2800]) {
        await pause(d === 600 ? 300 : d === 1300 ? 700 : 1500);
        const bl = await pg.evaluate(() => [...document.querySelectorAll('.bulle')].map(e => { const r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.left), Math.round(r.top), getComputedStyle(e).opacity]; }));
        console.log(`     (${nomT}, +${d} ms : ${pc(grisVu(photo(E.env, `taille-${dsf}-${nomT.replace(/\W+/g, '-')}-${d}.png`), b1))} ; bulles ${JSON.stringify(bl)})`);
      }
      return b1;
    };
    // l'arbre à chat (la bande grandit vers le haut), puis réveillé dans son panier (elle redescend)
    await transition('arbre à chat', () => pg.evaluate(() => { window.arbreDodoMs = 60000; window.arbreTout = true; [...document.querySelectorAll('#reactions tr')].find(t => t.textContent.includes('Son arbre à chat')).querySelector('button').click(); }));
    const dort = await attendreA(() => pg.evaluate(() => [...document.querySelectorAll('img.objet')].some(e => /arbre-dort/.test(e.getAttribute('src')) && e.isConnected)), 45000, 300);
    if (dort) await transition('fin de l\'arbre', () => pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => /arbre-dort/.test(e.getAttribute('src'))); if (e) e.click(); }));
    else ok(false, `10. ${nom} : il ne s'est pas endormi dans l'arbre`);
    await pg.evaluate(() => { delete window.arbreDodoMs; delete window.arbreTout; });
    await pause(2500);
    // d. Ramsès porté (plein écran), promené vite d'un bout à l'autre, puis lâché (la bande revient)
    const c = await mesureChat(pg);
    // (pour comprendre un lâcher venu d'ailleurs que du test : les événements du pointeur qui peuvent le poser)
    await pg.evaluate(() => {
      if (window.__ev) return; window.__ev = [];
      const note = (k, e) => { __ev.push([Math.round(performance.now()), k, e.buttons, Math.round(e.clientX), Math.round(e.clientY), e.pointerType]); if (__ev.length > 60) __ev.shift(); };
      for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(k, e => note(k, e), true);
      window.addEventListener('pointermove', e => { if (!(e.buttons & 1)) note('move-sans-bouton', e); }, true);
    });
    if (c) {
      const x0 = c.r[0] + c.r[2] / 2, y0 = c.r[1] + c.r[3] * .55;
      await pg.mouse.move(x0, y0); await pause(200);
      await transition('porté', async () => { await pg.mouse.down(); await pause(150); await pg.mouse.move(x0 + 10, y0 - 10, { steps: 4 }); }, 5000);
      await pg.evaluate(() => etatDecoupe(true));
      // (les coordonnées de la souris suivent la page, devenue plein écran : Ramsès est maintenant en bas d'elle)
      const v = await pg.evaluate(() => ({ h: innerHeight }));
      const yb = v.h - (c.r[3] * .45);
      for (let k = 0; k < 3; k++) { await pg.mouse.move(x0 - 500 + k * 40, yb - 60, { steps: 6 }); await pg.mouse.move(x0 + k * 40, yb, { steps: 6 }); }
      const ed = await pg.evaluate(() => etatDecoupe());
      ok(ed.mvMax <= 16 && ed.brutMax > 16, `10. ${nom}, porté vite : déplacement brut jusqu'à ${Math.round(ed.brutMax)} px d'une forme à l'autre, élargissement ${Math.round(ed.mvMax)} px (plafond 16)`);
      await pause(600);
      const bp = await bornes(), gp = grisVu(photo(E.env, `porte-${dsf}.png`), bp);
      ok(peu(gp), `10. ${nom}, tenu immobile après la course : ${pc(gp)}`);
      await transition('lâché', async () => { await pg.mouse.up(); }, 15000);
      await pause(2500);
      // 2.7.3 : lâché loin de son coin (tout à gauche) : la bande redescend dès qu'il touche le sol, puis il rentre à pied
      // (avant, elle restait plein écran toute sa marche : 7 s à 150 %, plus sur un grand écran)
      const c2 = await mesureChat(pg);
      if (c2) {
        const xa = c2.r[0] + c2.r[2] / 2, ya = c2.r[1] + c2.r[3] * .55;
        await pg.mouse.move(xa, ya); await pause(200);
        await pg.mouse.down(); await pause(150); await pg.mouse.move(xa + 10, ya - 10, { steps: 4 }); await pause(800);
        const hp = await pg.evaluate(() => innerHeight);
        await pg.mouse.move(60, hp - c2.r[3] * .45, { steps: 10 }); await pause(500);
        // la légende est relevée à chaque coup d'œil sur la taille de la fenêtre : quand la bande revient, il ne doit pas
        // être déjà rentré (« Il rentre dans son coin » vue, puis remplacée). Une fois arrivé, il peut bouder (« regard
        // noir », 40 % des grandes chutes) : ce n'est pas une erreur, d'où ce suivi plutôt qu'une légende attendue
        let vuRentre = false, rentre = false, capB = '';
        const suivre = async () => {
          capB = await pg.evaluate(() => document.querySelector('#cap').textContent);
          if (/rentre dans son coin/.test(capB)) vuRentre = true; else if (vuRentre) rentre = true;
        };
        if (await transition('lâché loin de son coin', async () => { await pg.mouse.up(); }, 3000, suivre, c2.r[3])) {
          ok(!rentre, `10. ${nom}, lâché loin de son coin : bande revenue avant qu'il soit rentré à pied (légende à ce moment : « ${capB} »)`);
        }
        // 2.7.4 : arrivé = « Il rentre dans son coin » vue, puis remplacée. Avant, une légende encore à « Il atterrit… »
        // passait pour l'arrivée, et la photo le prenait en pleine marche (18 % de gris, vu une fois à 100 %)
        let vuR = vuRentre;
        const arrive = await attendreA(async () => { const t = await pg.evaluate(() => document.querySelector('#cap').textContent); if (/rentre dans son coin/.test(t)) vuR = true; return vuR && !/rentre dans son coin/.test(t); }, 30000, 300);
        await pause(500);   // (il atterrit : « ! », 1,5 s de repos, puis une autre scène peut le faire repartir)
        // arrivé dans son coin, immobile : plus de bande devant lui. S'il est déjà reparti (une autre scène), la bande de
        // 16 px devant lui est comptée en plus, comme juste après le lâcher
        await pg.evaluate(() => etatDecoupe(true)); await pause(300);
        const repart = (await pg.evaluate(() => etatDecoupe())).mvMax > .5;
        const ga = grisVu(photo(E.env, `loin-arrive-${dsf}.png`), await bornes());
        // (l'arrivée n'est pas exigée : la marche du retour peut dépasser 30 s sur un écran large ; ce qui compte, c'est le
        // gris, jugé selon qu'il bouge ou non au moment de la photo)
        const capA = arrive ? '' : await pg.evaluate(() => document.querySelector('#cap').textContent);
        ok(repart ? ga <= .08 * grisVu.peint + 16 * dsf * c2.r[3] * dsf : peu(ga), `10. ${nom}, lâché loin de son coin, ${arrive ? 'rentré à pied' : `« Il rentre dans son coin » pas vu finir en 30 s (légende : « ${capA} »)`} : ${pc(ga)}${repart ? ' ; il marche : au plus 8 %, plus la bande de 16 px devant lui' : ''}`);
        await pause(1500);
      } else ok(false, `10. ${nom} : Ramsès introuvable pour le lâcher loin`);
    } else ok(false, `10. ${nom} : Ramsès introuvable pour le porter`);
    // 2.7.4 : il a pu repartir de lui-même dans l'arbre à chat (vu une fois à 150 %, endormi dans le panier) : le rappel
    // de pause attend alors qu'il en redescende, jusqu'à 7 minutes. On le réveille d'un clic, comme pour « fin de l'arbre »
    const libre = await attendreA(() => pg.evaluate(() => {
      const e = [...document.querySelectorAll('img.objet')].find(e => /arbre-dort/.test(e.getAttribute('src')) && e.isConnected);
      if (e) e.click();
      const s = etatFenetre(); return s.ext === '' && s.action !== 'arbre';
    }), 60000, 500);
    if (!libre) console.log(`     (10. ${nom} : toujours dans l'arbre à chat avant le rappel de pause : « ${await pg.evaluate(() => etatFenetre().cap)} »)`);
    // le rappel de pause (délais raccourcis) : il monte au milieu de l'écran (plein écran), puis « Pas maintenant »
    await pg.evaluate(() => { window.pauseDurees = { heure: 2000, insiste: 5000, exige: 5000, immobile: 600000, report: 600000, tape: [4000, 5000] }; });
    // 2.7.5 : la page ne compte plus que les mouvements du vrai pointeur (sondage de getCursorScreenPoint) : le pointeur X
    // bouge aussi, dans le coin haut gauche (loin de Ramsès)
    let i = 0; const bouger = async () => { i++; pointeurX(E.env, (i % 2) * 20, 0); await pg.mouse.move(40 + (i % 2) * 20, 40); };
    if (await transition('rappel de pause', bouger, 90000, bouger)) {
      await pause(1500);
      await transition('pause refusée', () => pg.evaluate(() => pasMaintenant()), 40000, bouger);
    }
    await pg.evaluate(() => { delete window.pauseDurees; });
    await pause(2000);
    // 2.7.3 : la fenêtre agrandie dans le dos de la page (plein écran, sans que la page l'ait demandé ni relu sa taille) :
    // la page croit la place prise. Le filet de surveillerFenetre (hauteur réelle de la page plus grande que la bande)
    // la rend à la bande en quelques secondes ; avant, il fallait attendre deux placements des 30 s (30 à 60 s)
    if (await attendreA(() => pg.evaluate(() => etatFenetre().besoin === '' && etatFenetre().ext === ''), 20000, 300)) {
      const bb = await bornes();
      await app.evaluate(({ BrowserWindow, screen }) => BrowserWindow.getAllWindows()[0].setBounds(screen.getPrimaryDisplay().workArea));
      const t0 = Date.now(), haut = await bornes();
      const rev = await attendreA(async () => { const b = await bornes(); return Math.abs(b.height - bb.height) <= 2 ? b : null; }, 15000, 200);
      ok(haut.height > bb.height + 100 && rev && Date.now() - t0 < 5000, `10. ${nom}, fenêtre agrandie dans le dos de la page (${bb.height} → ${haut.height} px) : rendue à la bande en ${rev ? Date.now() - t0 + ' ms' : 'plus de 15 s'} (au plus 5 s)`);
      await pause(1500);
    } else ok(false, `10. ${nom} : la fenêtre n'est pas revenue à la bande après la pause refusée (${JSON.stringify(await pg.evaluate(() => etatFenetre()))})`);
    // e. une bulle : dans la forme, pointe comprise, sans marge autour ni coins gris
    const q = await pg.evaluate(async () => {
      bulle('Mrrp ?', 60000); await new Promise(r => setTimeout(r, 700));
      const e = [...document.querySelectorAll('.bulle')].pop(), r = e.getBoundingClientRect();
      // ce qui est peint ailleurs dans la scène (une autre bulle, un objet, la poussière) : leurs rectangles
      const autres = [...document.querySelector('#scene').children].filter(c => c !== e && c.id !== 'chat' && !c.contains(document.querySelector('#chat')) && c.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
        .map(c => { const q = c.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom, c.className || c.id]; }).filter(q => q[2] - q[0] >= 1 && q[3] - q[1] >= 1);
      return { l: r.left, t: r.top, r: r.right, b: r.bottom, cx: (r.left + r.right) / 2, autres };
    });
    await pause(300);
    const f = await app.evaluate(({ app }) => app.chatDeBureau.forme()), cc = await mesureChat(pg);
    const dans = (x, y) => f.some(r => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height);
    const surChat = (x, y) => cc && x >= cc.r[0] && x < cc.r[0] + cc.r[2] && y >= cc.r[1] && y < cc.r[1] + cc.r[3];
    const surAutre = (x, y) => q.autres.some(a => x >= a[0] - 2 && x < a[2] + 2 && y >= a[1] - 2 && y < a[3] + 2);
    const hors = [[q.l + 1, q.t + 1, 'coin haut gauche'], [q.r - 2, q.t + 1, 'coin haut droit'], [q.l - 4, (q.t + q.b) / 2, '4 px à gauche'], [q.r + 4, (q.t + q.b) / 2, '4 px à droite'], [q.cx, q.t - 4, '4 px au-dessus'], [q.l + 6, q.b + 4, 'sous la bulle, loin de la pointe']].filter(([x, y]) => !surChat(x, y) && !surAutre(x, y));
    const enTrop = hors.filter(([x, y]) => dans(x, y)).map(p => p[2]);
    if (enTrop.length) console.log('     bulle', JSON.stringify([q.l, q.t, q.r, q.b].map(Math.round)), 'autres', JSON.stringify(q.autres.map(a => a.map(v => typeof v === 'number' ? Math.round(v) : v))), 'forme autour', JSON.stringify(f.filter(r => r.x < q.r + 6 && r.x + r.width > q.l - 6 && r.y < q.b + 8 && r.y + r.height > q.t - 6).slice(0, 30)));
    ok(dans(q.cx, (q.t + q.b) / 2) && dans(q.cx, q.b + 5) && !enTrop.length, `10. ${nom}, bulle : dedans, pointe comprise ; hors de la forme : ${hors.map(p => p[2]).join(', ')}${enTrop.length ? ' (sauf ' + enTrop.join(', ') + ')' : ''}`);
    ok(err.length === 0, `10. ${nom} : aucune erreur de page ${JSON.stringify(err)}`);
    await app.close(); tuer(ud);
    E.fin();
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(echecs ? `${echecs} échec(s)` : 'tout est OK');
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.error('ÉCHEC', e); fs.rmSync(TMP, { recursive: true, force: true }); process.exit(1); });
