// 2.3 : le rappel de pause insistant, sur un faux bureau (fausse API de bureau, délais raccourcis par window.pauseDurees).
//   1. il réclame : au milieu du bas de l'écran, « Mrrp ? », puis il rapporte sa souris ;
//   2. il insiste : la fenêtre couvre l'écran, il monte au milieu et s'allonge, la queue qui bat ; les clics à côté passent ;
//      un clic sur lui : une bulle, sans bond ni changement de tenue ;
//   3. il exige : coucou, il tape l'écran (petits ronds), « Pause ! » ;
//   « Pas maintenant » (menu) : il boude, redescend, rentre dans son coin ; le rappel recommence après le report ;
//   la pause gagnée par des caresses, en lançant sa souris (même quand il est monté), ou souris immobile (il fait la sieste) ;
//   Alt+Maj+C (masqué) le fait taire ; la case décochée aussi.
// Usage : python3 -m http.server 8766 dans page/, puis node tests/test-pause.js
const { chromium } = require('playwright');

function fausseApi() {
  const ECRAN = { x: 0, y: 0, width: 1280, height: 800 }, ZONE = { x: 0, y: 0, width: 1280, height: 760 };
  let bornes = { x: 0, y: 485, width: 1280, height: 275 };
  const options = { frame: false, transparent: true, alwaysOnTop: true };
  const journal = window.__fen = { ignore: [], menus: [], tray: null, bornes: () => bornes, curseur: { x: 60, y: 60 } };
  const D = {
    window: {
      getOptions: async () => ({ options, applied: options }),
      setOptions: async o => ({ applied: 'now', reloading: false, options: o }),
      getBounds: async () => ({ ...bornes }),
      setBounds: async b => { bornes = { x: b.x, y: b.y, width: b.width, height: b.height }; },
      place: async p => ({ width: p.width, height: p.height }),
      setIgnoreMouseEvents: async (i, o) => { journal.ignore.push(i ? (o && o.forward ? 'forward' : 'tout') : 'non'); },
      setVisibleOnAllWorkspaces: async () => {}, show: async () => {}, hide: async () => {}
    },
    screen: { getAllDisplays: async () => [{ id: 1, label: '', bounds: ECRAN, workArea: ZONE, size: ECRAN, workAreaSize: ZONE, scaleFactor: 1, rotation: 0, internal: true }], getCursorScreenPoint: async () => ({ ...journal.curseur }) },
    permissions: { state: async () => ({ overlay: 'granted', 'menu-bar': 'granted', shortcuts: 'granted', notifications: 'prompt', 'full-access': 'unavailable' }), request: async () => ({ overlay: 'granted', 'menu-bar': 'granted', shortcuts: 'granted' }), manage: async () => {} },
    app: { dock: { setIcon: async () => ({ written: false }) } },
    tray: { set: async t => { journal.tray = t; return true; }, remove: async () => {} },
    globalShortcut: { register: async (k, f) => { journal.raccourci = f; return true; }, unregister: async () => {}, unregisterAll: async () => {} },
    Menu: { popup: async m => { journal.menus.push(m); }, setApplicationMenu: async () => {} },
    install: { state: async () => 'installed' }
  };
  window.claude = { use: async n => (n === 'desktop' ? D : null) };
  const d = new Date();
  localStorage.setItem('chat-bureau', JSON.stringify({ mode: 'bureau', lues: 4, cadeauJour: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, phrases: 'jamais', zone: 'droite' }));
  window.pauseDurees = { heure: 3000, insiste: 14000, exige: 12000, immobile: 9000, report: 40000, tape: [5000, 6000] };
}

(async () => {
  const b = await chromium.launch();
  let echecs = 0;
  const ok = (c, t) => { console.log(c ? 'OK    ' : 'ÉCHEC ', t); if (!c) echecs++; };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 760 } }), pg = await ctx.newPage(), err = [];
  pg.on('pageerror', e => err.push(String(e)));
  await pg.addInitScript(fausseApi);
  await pg.goto('http://127.0.0.1:8766/index.html');
  const etat = () => pg.evaluate(() => {
    const e = etatPause(), c = [...document.querySelectorAll('#l1,#l2')].find(i => i.style.opacity === '1'), r = c.getBoundingClientRect();
    return { ...e, img: c.getAttribute('src').replace(/.*img\//, '').replace('.png', ''), haut: Math.round(r.top), bas: Math.round(r.bottom), cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2),
      bornes: window.__fen.bornes(), cap: document.querySelector('#cap').textContent, bulles: [...document.querySelectorAll('.bulle')].map(b => b.textContent),
      fouets: document.querySelectorAll('.fouet').length, tocs: document.querySelectorAll('.rond.toc').length, ignore: window.__fen.ignore[window.__fen.ignore.length - 1],
      jouet: (() => { const j = [...document.querySelectorAll('img.objet')].find(j => j.jouet && j.isConnected); if (!j) return null; const q = j.getBoundingClientRect(); return { x: Math.round(q.left + q.width / 2), y: Math.round(q.top + q.height / 2), vis: getComputedStyle(j).visibility }; })(),
      menuTray: (window.__fen.tray && window.__fen.tray.menu || []).map(m => m.label).filter(Boolean),
      aApporter: (JSON.parse(localStorage.getItem('chat-bureau') || '{}').aApporter || []).map(a => a.id || a) };
  });
  // la souris bouge (en haut à gauche de l'écran, loin de lui) : l'activité continue
  let bouge = true, pas = 0;
  const curseur = (x, y) => pg.evaluate(([x, y]) => { window.__fen.curseur = { x, y }; }, [x, y]);
  (async () => { while (true) { if (bouge) await curseur(60 + (pas++ % 2) * 30, 60).catch(() => {}); await new Promise(r => setTimeout(r, 700)); } })();
  const attendre = async (f, ms, txt) => { const t = Date.now(); let e; while (Date.now() - t < ms) { e = await etat(); if (await f(e)) return e; await pg.waitForTimeout(150); } console.log('   (attente dépassée : ' + txt + ')', JSON.stringify(e).slice(0, 400)); return null; };
  const vus = { bulles: new Set(), imgs: new Set() };
  const noter = e => { e.bulles.forEach(b => vus.bulles.add(b)); vus.imgs.add(e.img); };

  // 1. il réclame
  let e = await attendre(e => e.etape === 1 && e.action === 'pause', 20000, 'étape 1');
  ok(!!e, 'étape 1 : le rappel démarre après « une heure » (3 s ici) d\'activité');
  e = await attendre(e => { noter(e); return e.etape === 1 && e.jouet && /lancez-la/.test(e.cap); }, 45000, 'souris rapportée');
  ok(e && Math.abs(e.x - e.W / 2) < 110 && Math.abs(e.jouet.x - e.W / 2) < 200 && e.bornes.height === 275 && vus.bulles.has('Mrrp ?'),
    `étape 1 : au milieu du bas de l'écran (x ${e && e.x} / ${e && e.W}), « Mrrp ? », sa souris posée devant lui, la fenêtre reste une bande`);
  await pg.screenshot({ path: `${__dirname}/captures/pause-1-reclame.png` });

  // 2. il insiste
  e = await attendre(e => e.etape === 2 && e.perche > 0 && /allonge/.test(e.img) && !e.ext === false, 40000, 'étape 2');
  ok(e && e.bornes.height === 760 && e.bornes.y === 0 && Math.abs(e.cy - 380) < 90 && Math.abs(e.cx - 640) < 120,
    `étape 2 : fenêtre plein écran (${e && JSON.stringify(e.bornes)}), allongé au milieu de l'écran (centre ${e && e.cx},${e && e.cy})`);
  let fouets = 0, vu = false;
  for (let i = 0; i < 40; i++) {
    const f = await etat(); fouets = Math.max(fouets, f.fouets);
    if (f.fouets >= 2 && !vu) { vu = true; await pg.screenshot({ path: `${__dirname}/captures/pause-2-queue.png`, clip: { x: e.cx - 160, y: e.cy - 90, width: 320, height: 160 } }); }
    await pg.waitForTimeout(vu ? 150 : 40);
  }
  ok(fouets > 0, `étape 2 : la queue qui bat (${fouets} traits de mouvement à la fois)`);
  await pg.screenshot({ path: `${__dirname}/captures/pause-2-insiste.png` });
  // les clics à côté de lui passent ; sur lui, la fenêtre les prend
  bouge = false; await curseur(200, 150); await pg.waitForTimeout(500);
  const loin = (await etat()).ignore;
  await curseur(e.cx, e.cy); await pg.waitForTimeout(500);
  const dessus = (await etat()).ignore;
  bouge = true;
  ok(loin === 'forward' && dessus === 'non', `étape 2 : clics à côté de lui transmis (${loin}), sur lui pris (${dessus})`);
  // un clic sur lui : une bulle, il reste allongé là-haut
  const g0 = (await etat()).gen;
  await pg.mouse.click(e.cx, e.cy); await pg.waitForTimeout(700);
  const ap = await etat();
  ok(ap.gen === g0 && ap.etape === 2 && ap.perche === e.perche && ap.bulles.length > 0, `étape 2 : un clic sur lui, une bulle (${ap.bulles.join(', ')}), il reste en place`);

  // 3. il exige
  vus.bulles.clear(); vus.imgs.clear(); let tocs = 0;
  let vuToc = false;
  e = await attendre(async e => { noter(e); tocs = Math.max(tocs, e.tocs); if (e.tocs && !vuToc) { vuToc = true; await pg.screenshot({ path: `${__dirname}/captures/pause-3-toc.png`, clip: { x: e.cx - 160, y: e.cy - 140, width: 320, height: 240 } }); } return e.etape === 3 && vus.bulles.has('Pause !') && tocs > 0; }, 40000, 'étape 3');
  ok(e && e.perche > 0 && vus.imgs.has('naturel-coucou') && e.bornes.height === 760, `étape 3 : coucou, il tape l'écran (${tocs} ronds), « Pause ! », toujours au milieu de l'écran`);
  await pg.screenshot({ path: `${__dirname}/captures/pause-3-exige.png` });
  ok(e && e.menuTray.includes('Pas maintenant'), `menus : « Pas maintenant » dans le menu de l'icône (${e && e.menuTray.slice(0, 3).join(' | ')})`);
  const menuClic = await pg.evaluate(() => modele().map(m => m.label).filter(Boolean));
  ok(menuClic[0] === 'Pas maintenant', 'menus : « Pas maintenant » en tête du clic droit');

  // « Pas maintenant »
  await pg.evaluate(() => modele().find(m => m.label === 'Pas maintenant').click());
  e = await attendre(e => e.action === 'boude', 5000, 'boude');
  ok(!!e && e.etape === 0, 'pas maintenant : il boude');
  e = await attendre(e => e.perche === 0 && e.etape === 0 && e.action === 'assis' && Math.abs(e.x - e.coin) < 30 && e.bornes.height === 275, 30000, 'retour au coin');
  ok(!!e && !e.menuTray.includes('Pas maintenant'), `pas maintenant : redescendu, dans son coin (x ${e && e.x}), fenêtre redevenue une bande, menu sans « Pas maintenant »`);
  const tPas = Date.now();
  e = await attendre(e => e.etape === 1, 60000, 'reprise');
  const report = (Date.now() - tPas) / 1000;
  ok(!!e && report > 15, `pas maintenant : le rappel recommence ${report.toFixed(1)} s plus tard (report de 40 s ici, 15 min en vrai)`);

  // une caresse pendant qu'il réclame : la pause
  e = await attendre(e => e.etape === 1 && e.action === 'pause' && /attend sa pause/.test(e.cap), 45000, 'attente étape 1');
  const heure = d => pg.evaluate(d => { window.pauseDurees.heure = d; }, d);
  await heure(60000);   // le temps de le voir rentrer, avant le rappel suivant
  bouge = false;
  const B = e.bornes;
  for (let i = 0; i < 14; i++) { await curseur(B.x + e.cx + (i % 2 ? 22 : -22), B.y + e.cy); await pg.waitForTimeout(120); }
  bouge = true;
  e = await attendre(e => e.etape === 0, 4000, 'caresse');
  ok(!!e && e.aApporter.includes('pauseMeritee'), `caresses : la pause est gagnée, sticker « Pause méritée » en route (${e && e.aApporter.join(',')})`);
  e = await attendre(e => /Pause méritée/.test(e.cap) && Math.abs(e.x - e.coin) < 30, 30000, 'retour après caresse');
  ok(!!e, 'caresses : il ronronne et retourne dans son coin');
  await heure(3000);

  // lancer sa souris quand il est monté au milieu de l'écran
  e = await attendre(e => e.etape === 2 && e.perche > 0 && e.jouet, 90000, 'étape 2 bis');
  ok(!!e, 'lancer : le rappel suivant arrive (étape 2, souris par terre)');
  if (e) {
    const j = e.jouet;
    await pg.mouse.move(j.x, j.y); await pg.mouse.down();
    for (let i = 1; i <= 8; i++) { await pg.mouse.move(j.x - i * 40, j.y - i * 30); await pg.waitForTimeout(16); }
    await pg.mouse.up();
    await heure(60000);
    e = await attendre(e => e.etape === 0, 3000, 'lancer');
    ok(!!e, 'lancer : la pause est gagnée');
    e = await attendre(e => e.perche === 0, 3000, 'descente');
    ok(!!e, 'lancer : il redescend aussitôt chercher sa souris');
    e = await attendre(e => /Pause méritée/.test(e.cap), 45000, 'fin du lancer');
    ok(!!e && Math.abs(e.x - e.coin) < 30, 'lancer : il la rapporte, puis retourne dans son coin');
    await heure(3000);
  }

  // la souris immobile : la pause ; il rentre et fait la sieste
  e = await attendre(e => e.etape === 1 && e.action === 'pause', 30000, 'étape 1 ter');
  bouge = false;
  e = await attendre(e => e.etape === 0 && e.action === 'dort', 30000, 'immobile');
  ok(!!e, 'souris immobile (9 s ici, 5 min en vrai) : pause, il retourne dans son coin faire la sieste');
  bouge = true;
  e = await attendre(e => e.action !== 'dort', 10000, 'retour');

  // masqué (Alt+Maj+C) : il se tait
  e = await attendre(e => e.etape === 1, 30000, 'étape 1 quater');
  await pg.evaluate(() => window.__fen.raccourci());   // Alt+Maj+C
  await pg.waitForTimeout(8000);
  e = await etat();
  ok(e.etape === 0 && e.action !== 'pause', `masqué : plus de rappel (étape ${e.etape}, ${e.action})`);
  await pg.evaluate(() => window.__fen.raccourci());
  await pg.waitForTimeout(3000);
  // la case décochée : plus de rappel
  e = await attendre(e => e.etape === 1, 30000, 'étape 1 quinquies');
  await pg.evaluate(() => modele().find(m => /Rappel de pause/.test(m.label || '')).click());
  e = await attendre(e => e.etape === 0 && e.action !== 'pause', 4000, 'décoché');
  await pg.waitForTimeout(8000);
  const fin = await etat();
  ok(!!e && fin.etape === 0, `case décochée : il arrête et ne revient pas (étape ${fin.etape})`);
  ok(!err.length, 'aucune erreur ' + err.slice(0, 3).join(' / '));
  await b.close();
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
