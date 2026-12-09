// 2.2.1 : la fenêtre du bureau quand Windows (ou l'application Claude) ne la place pas comme demandé.
// Signalé sur le PC de Lilou : au lancement, un carré noir d'environ 750 × 750 px au milieu de l'écran, Ramsès dedans.
// La page croyait la fenêtre posée en bas : un refus de setBounds passait inaperçu. Ce test remplace l'API de bureau
// par une fausse, qui refuse ou retarde ce qu'on lui demande, et vérifie ce que la page fait :
//   A. tout refusé (le cas de Lilou) : un message clair avec les tailles, jamais Ramsès dans un carré noir ;
//   B. la pleine largeur refusée sans erreur : la bande de son coin, comme en 2.1 ;
//   C. tout accepté : la bande sur toute la largeur, comme en 2.2 ;
//   D. la place n'arrive qu'après 400 ms : la page attend, sans se rabattre sur le coin ;
//   E. options « appliquées » mais la fenêtre n'est pas transparente : un message, pas de chat sur fond noir.
// Usage : python3 -m http.server 8766 dans page/, puis node tests/test-fenetre.js
const { chromium } = require('playwright');

// La fausse API de bureau, injectée avant la page. cas : 'refus', 'etroit', 'ok', 'tard', 'opaque'.
function fausseApi(cas) {
  const ECRAN = { x: 0, y: 0, width: 1280, height: 800 }, ZONE = { x: 0, y: 0, width: 1280, height: 760 };
  let bornes = { x: 265, y: 25, width: 750, height: 750 };   // comme chez Lilou : au milieu de l'écran
  let options = cas === 'opaque' ? {} : { frame: false, transparent: true, alwaysOnTop: true };
  const journal = window.__fen = { cas, demandes: [], places: [], bornes: () => bornes };
  const garde = (d, l) => ({ x: Math.max(ZONE.x, Math.min(d.x ?? bornes.x, ZONE.x + ZONE.width - l.width)), y: Math.max(ZONE.y, Math.min(d.y ?? bornes.y, ZONE.y + ZONE.height - l.height)), ...l });
  const D = {
    window: {
      getOptions: async () => ({ options, applied: options }),
      setOptions: async o => { if (cas !== 'opaque') options = o; return { applied: 'now', reloading: false, options: o }; },
      getBounds: async () => ({ ...bornes }),
      setBounds: async b => {
        journal.demandes.push({ ...b });
        if (cas === 'refus') throw new Error('EINVAL: bounds refused');
        const l = { width: b.width ?? bornes.width, height: b.height ?? bornes.height };
        if (cas === 'etroit' && l.width > 1000) return;   // la pleine largeur ignorée, sans erreur
        if (cas === 'tard') { setTimeout(() => { bornes = garde(b, l); }, 400); return; }
        bornes = garde(b, l);
      },
      place: async p => {
        journal.places.push({ ...p });
        if (cas === 'refus') throw new Error('ENOSYS: place refused');
        const l = { width: Math.min(p.width || bornes.width, ZONE.width), height: Math.min(p.height || bornes.height, ZONE.height) };
        if (cas === 'etroit' && l.width > 1000) return l;
        const x = /right/.test(p.anchor) ? ZONE.x + ZONE.width - l.width : ZONE.x, y = /bottom/.test(p.anchor) ? ZONE.y + ZONE.height - l.height : ZONE.y;
        bornes = { x, y, ...l }; return l;
      },
      setIgnoreMouseEvents: async () => {}, setVisibleOnAllWorkspaces: async () => {}, show: async () => {}, hide: async () => {}
    },
    screen: { getAllDisplays: async () => [{ id: 1, label: '', bounds: ECRAN, workArea: ZONE, size: ECRAN, workAreaSize: ZONE, scaleFactor: 1, rotation: 0, internal: true }], getCursorScreenPoint: async () => ({ x: 10, y: 10 }) },
    permissions: { state: async () => ({ overlay: 'granted', 'menu-bar': 'granted', shortcuts: 'granted', notifications: 'prompt', 'full-access': 'unavailable' }), request: async () => ({ overlay: 'granted', 'menu-bar': 'granted', shortcuts: 'granted' }), manage: async () => {} },
    app: { dock: { setIcon: async () => ({ written: false }) } },
    tray: { set: async () => true, remove: async () => {} },
    globalShortcut: { register: async () => true, unregister: async () => {}, unregisterAll: async () => {} },
    Menu: { popup: async () => {}, setApplicationMenu: async () => {} },
    install: { state: async () => 'installed' }
  };
  window.claude = { use: async n => (n === 'desktop' ? D : null) };
  if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', JSON.stringify({ mode: 'bureau', lues: 4 }));
}

(async () => {
  const b = await chromium.launch();
  let echecs = 0;
  const ok = (c, t) => { console.log(c ? 'OK    ' : 'ÉCHEC ', t); if (!c) echecs++; };
  const etat = pg => pg.evaluate(() => ({
    bureau: document.documentElement.classList.contains('bureau'), attente: document.documentElement.classList.contains('attente'),
    config: !document.querySelector('#config').hidden, txt: document.querySelector('#configTxt').textContent,
    bornes: window.__fen.bornes(), demandes: window.__fen.demandes.length, places: window.__fen.places.length,
    chat: (() => { const c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return !!(c && c.getBoundingClientRect().width > 4); })()
  }));
  for (const cas of ['refus', 'etroit', 'ok', 'tard', 'opaque']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(), err = [];
    pg.on('pageerror', e => err.push(String(e)));
    await pg.addInitScript(fausseApi, cas);
    await pg.goto('http://127.0.0.1:8766/index.html');
    // pendant la vérification, la page reste cachée : jamais Ramsès dans un carré noir
    const vus = []; const t = Date.now();
    while (Date.now() - t < 9000) { const e = await etat(pg); vus.push(e); if (Date.now() - t > 7000) break; await pg.waitForTimeout(100); }
    const fin = vus[vus.length - 1];
    await pg.screenshot({ path: `${__dirname}/captures/fenetre-${cas}.png` });
    if (cas === 'refus') {
      ok(!fin.bureau && !fin.attente && fin.config && /restée à 750 × 750 px/.test(fin.txt) && /au lieu de \d+ × 275 px/.test(fin.txt) && fin.chat,
        `A. tout refusé : message clair, page lisible, Ramsès dans la page (${fin.demandes} demandes, ${fin.places} « place ») — « ${fin.txt.slice(0, 170)}… »`);
      ok(!vus.some(e => e.bureau && !e.attente), 'A. Ramsès n\'est jamais montré dans la fenêtre mal placée');
    } else if (cas === 'etroit') {
      ok(fin.bureau && !fin.attente && !fin.config && fin.bornes.width === 522 && fin.bornes.y + fin.bornes.height === 760 && fin.chat, `B. pleine largeur refusée : la bande de son coin ${JSON.stringify(fin.bornes)}`);
    } else if (cas === 'ok') {
      ok(fin.bureau && !fin.attente && !fin.config && fin.bornes.width === 1280 && fin.bornes.y + fin.bornes.height === 760 && fin.chat, `C. tout accepté : la bande sur toute la largeur ${JSON.stringify(fin.bornes)}`);
    } else if (cas === 'tard') {
      ok(fin.bureau && !fin.attente && fin.bornes.width === 1280 && fin.bornes.y + fin.bornes.height === 760, `D. placée après 400 ms : la page attend, toute la largeur ${JSON.stringify(fin.bornes)}`);
    } else {
      ok(!fin.bureau && fin.config && /transparente n'a pas pu/.test(fin.txt), `E. fenêtre pas transparente : message « ${fin.txt.slice(0, 90)}… »`);
      ok(!vus.some(e => e.bureau && !e.attente), 'E. Ramsès n\'est jamais montré sur fond noir');
    }
    ok(!err.length, `${cas} : aucune erreur ${err.slice(0, 2).join(' ')}`);
    await ctx.close();
  }
  await b.close();
  console.log(echecs ? `${echecs} ÉCHEC(S)` : 'fenêtre : tout est OK');
  if (echecs) process.exit(1);
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
