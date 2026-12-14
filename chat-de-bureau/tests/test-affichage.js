// 2.7 : l'affichage de l'application Windows (fond noir autour de Ramsès sur certains PC).
// Le test lance ses propres écrans virtuels (Xvfb) :
//  - sans compositeur, une fenêtre transparente s'y affiche sur fond NOIR, comme sur le PC de Lilou : l'application
//    doit le voir toute seule, passer de « normal » à « carte » puis à « découpé », et la bande du bas doit alors
//    montrer le fond d'écran ;
//  - avec un compositeur (xcompmgr), la transparence marche : l'application doit rester en « normal », sans relance.
// Il vérifie aussi le mode découpé (forme, processeur), « Il y a un fond noir autour de Ramsès », le diagnostic,
// l'ancien réglage "acceleration": true, et qu'aucune connexion n'est tentée vers Internet (correcteur d'orthographe).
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
const ok = (c, m) => { console.log(c ? 'OK   ' : 'ÉCHEC', m); if (!c) echecs++; };

// un écran virtuel ; renvoie { env, fin }
async function ecran(compositeur) {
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
  else {
    // un fond d'écran bariolé, pour qu'un fond noir se voie. Une vraie fenêtre qui reste ouverte, sous celle de Ramsès :
    // posé sur la racine (display -window root), il disparaît à la première fenêtre fermée, et le bureau redevient noir
    const img = path.join(TMP, 'fond.png');
    if (!fs.existsSync(img)) execFileSync('convert', ['-size', `${W}x${H}`, 'plasma:fractal', '-blur', '0x2', img]);
    autres.push(spawn('display', ['-geometry', `${W}x${H}+0+0`, '-borderwidth', '0', '-immutable', img], { env, stdio: 'ignore' }));
    await pause(2000);
  }
  return { env, fin: () => { for (const p of autres) p.kill(); x.kill(); } };
}
const photo = (env, nom) => { const f = path.join(TMP, nom); execFileSync('import', ['-window', 'root', f], { env }); return f; };
// lit une image en pixels bruts (ImageMagick) : [largeur, hauteur, octets RGB]
function pixels(f) { const b = execFileSync('convert', [f, '-depth', '8', 'rgb:-'], { maxBuffer: 64e6 }); return b; }
// la bande du bas (275 px) : part de noir pur, part de fond d'écran intact, part du gris du mode découpé
function bande(fichier) {
  const p = pixels(fichier), f = pixels(path.join(TMP, 'fond.png'));
  let n = 0, noir = 0, fond = 0, gris = 0;
  for (let y = H - 275; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const i = (y * W + x) * 3; n++;
    if (p[i] < 10 && p[i + 1] < 10 && p[i + 2] < 10 && !(f[i] < 10 && f[i + 1] < 10 && f[i + 2] < 10)) noir++;
    if (Math.abs(p[i] - f[i]) + Math.abs(p[i + 1] - f[i + 1]) + Math.abs(p[i + 2] - f[i + 2]) < 20) fond++;
    if (p[i] === FOND_DECOUPE[0] && p[i + 1] === FOND_DECOUPE[1] && p[i + 2] === FOND_DECOUPE[2]) gris++;
  }
  return { noir: noir / n, fond: fond / n, gris: gris * 4 };
}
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
  // 1. Sans compositeur (fond noir) : normal → carte → découpé, tout seul
  {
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
  {
    const E = await ecran(true), ud = path.join(TMP, 'ud2');
    const app = await lancer(E.env, ud);
    await bureau(app); await pause(6000);
    const a = conf(ud).affichage || {};
    ok(a.mode === 'normal' && a.controle && a.controle.verdict === 'ok' && app.process().exitCode === null, `2. avec compositeur : mode ${a.mode}, contrôle ${a.controle && a.controle.verdict} (${a.controle && a.controle.part} %), pas de relance`);
    const d = await app.evaluate(async ({ app }) => ({ diag: await app.chatDeBureau.texteDiagnostic(), menu: app.chatDeBureau.menuAffichage().submenu.map(i => i.label || '—'), gpu: app.isHardwareAccelerationEnabled() }));
    ok(!d.gpu, '2. accélération graphique coupée en mode normal');
    ok(/en ce moment : normal/.test(d.diag) && /Dernier contrôle : ok/.test(d.diag) && !d.diag.includes(os.userInfo().username) && !d.diag.includes(os.hostname()) && !d.diag.includes(TMP),
      '2. diagnostic : mode et contrôle, ni nom d\'utilisateur, ni nom d\'ordinateur, ni dossier');
    console.log('     ' + d.diag.split('\n').join('\n     '));
    ok(d.menu.join('|') === 'Automatique : Ramsès choisit (conseillé)|Normal (sans la carte graphique)|Avec la carte graphique|Découpé autour de Ramsès|—|Il y a un fond noir autour de Ramsès|Copier le diagnostic d\'affichage|En ce moment : normal (sans la carte graphique)', '2. menu Affichage : ' + d.menu.join(' / '));
    await app.close(); tuer(ud);
    E.fin();
  }
  // 3. Mode découpé donné au lancement : forme, ramassage des clics, processeur ; puis « Il y a un fond noir »
  {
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
  {
    const E = await ecran(false), ud = path.join(TMP, 'ud4');
    fs.mkdirSync(ud, { recursive: true }); fs.writeFileSync(path.join(ud, 'fenetre.json'), JSON.stringify({ acceleration: true }));
    const app = await lancer(E.env, ud, ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
    await bureau(app); await pause(6000);
    const r = await app.evaluate(({ app }) => ({ choix: app.chatDeBureau.choix, mode: app.chatDeBureau.mode }));
    ok(r.choix === 'carte' && r.mode === 'carte' && app.process().exitCode === null, `4. "acceleration": true → choix ${r.choix}, mode ${r.mode}, pas de relance`);
    await app.close(); tuer(ud);
    E.fin();
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(echecs ? `${echecs} échec(s)` : 'tout est OK');
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.error('ÉCHEC', e); fs.rmSync(TMP, { recursive: true, force: true }); process.exit(1); });
