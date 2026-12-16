const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
// 2.7.5 : la page ne compte plus les mouvements de la souris que par le sondage du vrai pointeur (getCursorScreenPoint) ;
// la souris de Playwright ne bouge pas le pointeur du serveur X : quand le test doit « travailler », il le bouge aussi
// (libX11 par ctypes, sans outil à installer)
const { execFileSync } = require('child_process');
const PY_POINTEUR = `import ctypes as c, sys
x = c.CDLL('libX11.so.6'); P = c.c_void_p; U = c.c_ulong; I = c.c_int
x.XOpenDisplay.restype = P; x.XDefaultRootWindow.restype = U; x.XDefaultRootWindow.argtypes = [P]
x.XWarpPointer.argtypes = [P, U, U, I, I, c.c_uint, c.c_uint, I, I]; x.XSync.argtypes = [P, I]; x.XCloseDisplay.argtypes = [P]
d = x.XOpenDisplay(None); r = x.XDefaultRootWindow(d)
x.XWarpPointer(d, 0, r, 0, 0, 0, 0, int(sys.argv[1]), int(sys.argv[2])); x.XSync(d, 0); x.XCloseDisplay(d)`;
const pointeurX = (px, py) => { try { execFileSync('python3', ['-c', PY_POINTEUR, String(px), String(py)]); } catch (e) {} };
(async () => {
  fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
  const ud = path.join(__dirname, process.env.ECHELLE ? 'test-userdata-' + process.env.ECHELLE : 'test-userdata');   // un profil par échelle : les trois peuvent tourner ensemble
  fs.rmSync(ud, { recursive: true, force: true });
  const app = await electron.launch({ executablePath: path.join(__dirname, '..', 'windows', 'node_modules', 'electron', 'dist', 'electron'), args: [path.join(__dirname, '..', 'windows', 'app'), `--user-data-dir=${ud}`, '--no-sandbox', '--affichage=normal' /* 2.7 : pas de contrôle automatique de l'affichage (voir test-affichage.js) */, ...(process.env.ECHELLE ? [`--force-device-scale-factor=${process.env.ECHELLE}`] : [])], env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' } });
  const logs = []; app.process().stderr.on('data', d => logs.push(String(d)));
  const pg = await app.firstWindow();
  // 2.7.1 : le pointeur garé en haut à gauche jusqu'à la fin de « 1 bis » (voir plus bas : sinon, à 125 %, bisou de chat)
  await app.evaluate(({ screen }) => { screen.vraiCurseur = screen.getCursorScreenPoint; screen.getCursorScreenPoint = () => ({ x: 0, y: 0 }); });
  // fichiers sondés exprès (dessins et miaulements pas encore livrés) : leur absence est normale
  const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte)\.png/;
  const err = []; pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !SONDE.test(m.location().url || '')) err.push(m.type() + ': ' + m.text() + ' ' + (m.location().url || '')); }); pg.on('pageerror', e => err.push(String(e)));
  await pg.waitForTimeout(5000);
  const etat = async () => ({
    main: await app.evaluate(({ BrowserWindow, screen }) => BrowserWindow.getAllWindows().map(w => ({ b: w.getBounds(), visible: w.isVisible(), top: w.isAlwaysOnTop(), titre: w.getTitle() })).concat([{ ecran: screen.getPrimaryDisplay().workArea }])),
    page: await pg.evaluate(() => ({ cls: document.documentElement.className, mode: localStorage.getItem('chat-bureau'), src: [...document.querySelectorAll('#l1,#l2')].map(e => e.style.opacity + ' ' + (e.getAttribute('src') || '').split('/').pop()), cap: document.querySelector('#cap').textContent, polices: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight) }))
  });
  console.log('1. au lancement', JSON.stringify(await etat(), null, 1));
  await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-bureau.png') });
  // 1 bis. profil neuf : 2.4 : plus de paquet au lancement ; les stickers du jour attendent (R.duJour), puis Ramsès les
  // apporte un par un dans sa gueule et les pose par terre, dans la bande du bureau, où ils attendent un clic pour rejoindre
  // l'album. Délais raccourcis pour le test (window.jourDurees, en minutes), puis la page est rechargée
  { const lire = () => pg.evaluate(() => { const R = JSON.parse(localStorage.getItem('chat-bureau') || '{}'); return { jour: (R.duJour || []).map(o => o.id), terre: (R.parTerre || []).map(o => o.id), album: Object.keys(R.album || {}) }; });
    const r0 = await lire(), nuit = new Date().getHours() < 6;
    console.log('1 bis. lancement sans paquet', nuit ? '(avant 6 h : pas encore de stickers du jour)' : !r0.terre.length && r0.jour.length >= 3 && r0.jour[0] === 'amour' ? 'OK' : 'ÉCHEC', JSON.stringify(r0));
    await pg.addInitScript(() => { window.jourDurees = { premier: [.03, .05], debut: [.03, .05], entre: [.03, .05], vite: [.03, .05] }; });
    await pg.reload(); await pg.waitForTimeout(3000);
    /* 2.7.1 : sous Xvfb, le pointeur reste immobile au milieu de l'écran ; à 125 %, il est à moins de 420 px de Ramsès, qui
       fait alors le « bisou de chat » et apporte ce sticker secret d'abord (comportement voulu) ; le sticker du jour attend
       ensuite 75 s et un mouvement de souris, qui ne vient jamais ici. Depuis le lancement, le pointeur est donc garé en haut à
       gauche, loin de lui, comme quelqu'un qui travaille ailleurs sur l'écran ; il est rendu après ce contrôle. On ne compte que les stickers du jour ;
       un exploit arrivé quand même est signalé à part. */
    const duJour = new Set(r0.jour), tJour = r => r.terre.filter(id => duJour.has(id));
    const t = Date.now(); let n = 0, saut = false;
    while (!nuit && Date.now() - t < 60000) { n = tJour(await lire()).length; if (n > 1) saut = true; if (n >= 1 && /par terre/.test(await pg.evaluate(() => document.querySelector('#cap').textContent))) break; await pg.waitForTimeout(400); }
    await pg.waitForTimeout(1500);
    const v = await pg.evaluate(() => { const H = innerHeight, W = innerWidth, hors = [...document.querySelectorAll('img.objet.parterre, .annonce, .bulle')].map(e => [e.className, e.getBoundingClientRect()]).filter(([, r]) => r.top < -1 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1).map(([n, r]) => `${n} ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`); return { H, W, dedans: !hors.length, hors, cap: document.querySelector('#cap').textContent }; });
    const r1 = await lire();
    await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-cadeau.png') });
    const autres = r1.terre.filter(id => !duJour.has(id));
    await app.evaluate(({ screen }) => { if (screen.vraiCurseur) { screen.getCursorScreenPoint = screen.vraiCurseur; delete screen.vraiCurseur; } });
    if (!nuit) console.log('1 bis. un sticker du jour, apporté', n === 1 && !saut && v.dedans && tJour(r1)[0] === 'amour' && !r1.album.includes('amour') && r1.jour.length === r0.jour.length - 1 ? 'OK' : 'ÉCHEC', `${n} par terre, ${r1.jour.length} en attente${autres.length ? `, et un exploit gagné entre-temps : ${autres.join(' ')}` : ''}`, JSON.stringify({ ...v, terre: r1.terre })); }
  const fenetres = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map(w => ({ b: w.getBounds(), top: w.isAlwaysOnTop(), visible: w.isVisible(), url: w.webContents.getURL().replace('chat://app/', '') })));
  // 1 ter. 2.0 : porté au-dessus de la bande, la fenêtre couvre l'écran ; lâché, il retombe sur la ligne et la fenêtre redevient une bande
  { // si une scène du carton est en cours (2.1 : il se couche ensuite contre son carton, 7 à 12 s) : on attend qu'il n'y ait plus de carton à l'écran
    { const t = Date.now(); await pg.waitForTimeout(5000);
      while (Date.now() - t < 60000 && await pg.evaluate(() => [...document.querySelectorAll('img.objet:not(.parterre)')].some(e => /carton-/.test(e.getAttribute('src'))))) await pg.waitForTimeout(300);
      await pg.waitForTimeout(1500); }
    await pg.evaluate(() => reagir());
    await pg.waitForTimeout(1500);
    // 2.2 : après le sticker du jour (et le carton), Ramsès est visible jusqu'au dernier calque (un calque animé restait parfois
    // « caché » quand seul #chat changeait de visibilité : Ramsès invisible et insaisissable)
    const calques = await pg.evaluate(() => ['chat', 'mv', 'fx', 'br'].map(i => getComputedStyle(document.querySelector('#' + i)).visibility).concat([...document.querySelectorAll('#l1,#l2')].filter(e => e.style.opacity === '1').map(e => getComputedStyle(e).visibility)));
    console.log('1 ter. visible jusqu\'au dernier calque', calques.every(v => v === 'visible') ? 'OK' : 'ÉCHEC', calques.join(' '));
    const bande = (await fenetres())[0].b;
    const c = await pg.evaluate(() => { const r = document.querySelector('#chat').getBoundingClientRect(), l = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1').getBoundingClientRect(); return { x: l.left + l.width / 2, y: l.top + l.height * .55 }; });
    await pg.mouse.move(c.x, c.y); await pg.waitForTimeout(500);   // le survol d'abord (la fenêtre laisse passer les clics hors du chat)
    await pg.mouse.down();
    for (let i = 1; i <= 6; i++) { await pg.mouse.move(c.x - i * 8, c.y - i * 6); await pg.waitForTimeout(40); }
    await pg.waitForTimeout(700);
    const pleine = (await fenetres())[0].b, ecran = await app.evaluate(({ screen }) => screen.getPrimaryDisplay().workArea);
    // le pointeur, dans le repère de la fenêtre agrandie : on le monte tout en haut de l'écran
    const c2 = await pg.evaluate(() => { const l = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1').getBoundingClientRect(); return { x: l.left + l.width / 2, y: l.top + l.height * .55 }; });
    for (let i = 1; i <= 10; i++) { await pg.mouse.move(c2.x - i * 30, c2.y - i * (c2.y - 120) / 10); await pg.waitForTimeout(40); }
    await pg.waitForTimeout(400);
    const haut = await pg.evaluate(() => Math.round([...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1').getBoundingClientRect().top));
    await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-porte-haut.png') });
    await pg.mouse.up();
    { const t = Date.now(); while (Date.now() - t < 30000 && !/atterrit|regard noir/i.test(await pg.evaluate(() => document.querySelector('#cap').textContent))) await pg.waitForTimeout(100); }
    await pg.waitForTimeout(300);
    const apres = (await fenetres())[0].b, sol = await pg.evaluate(() => ({ bas: Math.round(innerHeight - document.querySelector('#l1').getBoundingClientRect().bottom), mv: document.querySelector('#mv').style.transform, fx: document.querySelector('#fx').style.transform, cap: document.querySelector('#cap').textContent }));
    console.log('1 ter. porté partout', pleine.height > bande.height * 1.5 && pleine.height >= ecran.height - 2 && haut < bande.y - pleine.y && apres.height === bande.height && apres.y === bande.y && !sol.mv ? 'OK' : 'ÉCHEC', JSON.stringify({ bande, pleine, ecran, haut, apres, sol })); }
  // 1 quater. 2.0 : la souris lancée (fenêtre plein écran le temps du lancer) ; il court la chercher et la rapporte
  { await pg.evaluate(() => [...document.querySelectorAll('#reactions tr')].find(t => t.textContent.includes("Une heure d'activité")).querySelector('button').click());
    let m = null; const t = Date.now();
    while (Date.now() - t < 30000) { m = await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet); if (!e || !/lancez-la/.test(document.querySelector('#cap').textContent)) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); if (m) break; await pg.waitForTimeout(300); }
    await pg.waitForTimeout(1500);
    m = await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await pg.mouse.move(m.x, m.y); await pg.mouse.down();
    for (let i = 1; i <= 3; i++) { await pg.mouse.move(m.x - i * 4, m.y - i * 3); await pg.waitForTimeout(40); }
    await pg.waitForTimeout(600);
    const m2 = await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    for (let i = 1; i <= 8; i++) { await pg.mouse.move(m2.x - i * 45, m2.y - i * 30); await pg.waitForTimeout(16); }
    await pg.mouse.up();
    const pendant = (await fenetres())[0].b;
    let fin = ''; const t2 = Date.now();
    while (Date.now() - t2 < 40000) { fin = await pg.evaluate(() => document.querySelector('#cap').textContent); if (/Relancez-la/.test(fin)) break; await pg.waitForTimeout(300); }
    await pg.waitForTimeout(3000);
    const apres = (await fenetres())[0].b;
    await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-souris.png') });
    console.log('1 quater. souris lancée', pendant.height > 400 && /Relancez-la/.test(fin) && apres.height < 400 ? 'OK' : 'ÉCHEC', JSON.stringify({ pendant, apres, fin })); }
  // 1 quinquies. 2.2 : la fenêtre couvre toute la largeur de l'écran et ne bouge jamais de côté ; dans chaque zone,
  // Ramsès reste entier (son dessin dans la fenêtre), même au bord, même à « Coin gauche »
  // comme si la zone et la tenue venaient d'être choisies dans la fenêtre des réglages (2.2 : les champs changés arrivent
  // par l'application, événement « chat-partage »)
  const zoneTest = (z, tenue = 'naturel') => pg.evaluate(([z, tenue]) => { window.dispatchEvent(new CustomEvent('chat-partage', { detail: JSON.stringify({ mis: { zone: z, tenue }, ote: [] }) })); }, [z, tenue]);
  const dessin = () => pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'), r = e.getBoundingClientRect(); return { g: Math.round(r.left), d: Math.round(innerWidth - r.right), vu: document.querySelector('#chat').style.visibility !== 'hidden', n: (e.getAttribute('src') || '').split('/').pop(), cap: document.querySelector('#cap').textContent }; });
  // les sorties voulues : il quitte l'écran par le bord de son coin pour aller chercher un sticker, une lettre, sa souris,
  // ou se changer, et revient par là
  const SORTIE = /part chercher|senti quelque chose|une idée|se changer|Il revient avec|Nouvelle tenue/;
  for (const [zone, tenue] of [['gauche'], ['bas'], ['droite'], ['gauche', 'requin'], ['droite', 'roi']]) {
    await zoneTest(zone, tenue); await pg.waitForTimeout(tenue ? 6000 : 2000);
    const ecran = await app.evaluate(({ screen }) => screen.getPrimaryDisplay().workArea), b = (await fenetres())[0].b, iw = await pg.evaluate(() => innerWidth);
    // une coupe : son dessin, en partie visible, dépasse du bord alors qu'il est arrêté (deux mesures de suite au même endroit) ;
    // entrer dans l'écran ou en sortir en marchant (après s'être changé, pour chercher un sticker) n'en est pas une
    let coupe = [], sorties = [], n = 0, avant = null; const t = Date.now();
    while (Date.now() - t < 12000) {
      const v = await dessin(); n++;
      const l = iw - v.g - v.d;   // largeur du dessin ; tout entier hors de l'écran (il s'y change), il n'est pas coupé : on ne le voit pas
      if (v.vu && ((v.g < -1 && v.g + l > 1) || (v.d < -1 && v.d + l > 1))) (SORTIE.test(v.cap) || !avant || Math.abs(v.g - avant.g) > 4 ? sorties : coupe).push(JSON.stringify(v));
      avant = v; await pg.waitForTimeout(120);
    }
    const ok = b.x === ecran.x && b.width === ecran.width && Math.abs(iw - b.width) <= 1 && !coupe.length;
    console.log(`1 quinquies. fenêtre et zone « ${zone} »${tenue ? ' en ' + tenue : ''}`, ok ? 'OK' : 'ÉCHEC', JSON.stringify({ ecran, b, innerWidth: iw, mesures: n, coupe: coupe.slice(0, 3), sortiesVoulues: sorties.length }));
  }
  // 1 sexies. 2.2 : l'arbre à chat (images d'Alexis) ; la fenêtre grandit en hauteur le temps de la scène, puis redevient
  // une bande. Coin gauche : comme sur l'aperçu ; coin droit : retourné. Il s'endort dans le panier, un clic le réveille.
  const objArbre = () => pg.evaluate(() => [...document.querySelectorAll('img.objet')].filter(e => /arbre-/.test(e.getAttribute('src')) && e.isConnected).map(e => { const r = e.getBoundingClientRect(); return { n: e.getAttribute('src').replace(/.*img\//, '').replace('.png', ''), haut: Math.round(r.top), bas: Math.round(innerHeight - r.bottom), g: Math.round(r.left), d: Math.round(innerWidth - r.right), miroir: e.style.scale === '-1 1' }; }));
  // 2.7.1 : il saute d'un étage à l'autre : on note ses dessins pendant la montée (saut-monte deux fois, jamais grimpe)
  const dessinChat = () => pg.evaluate(() => { const c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return document.querySelector('#chat').style.visibility !== 'hidden' && c ? c.getAttribute('src').replace(/.*img\//, '').replace('.png', '') : 'caché'; });
  for (const zone of ['droite', 'gauche']) {
    await zoneTest(zone); await pg.waitForTimeout(2500);
    await pg.evaluate(() => { window.arbreDodoMs = 60000; window.arbreTout = true; [...document.querySelectorAll('#reactions tr')].find(t => t.textContent.includes('Son arbre à chat')).querySelector('button').click(); });
    let vu = null, sorti = []; const t = Date.now(), caps = [], dessins = [];
    while (Date.now() - t < 45000) {
      const o = await objArbre(); vu = o.find(e => e.n === 'arbre-dort'); if (vu) break;
      const dc = await dessinChat(); if (dc !== dessins[dessins.length - 1]) { dessins.push(dc); if (dc === 'naturel-saut-monte' && dessins.filter(d => d === 'naturel-saut-monte').length === 2) { await pg.waitForTimeout(150); await pg.screenshot({ path: path.join(__dirname, 'captures', `electron-saut-panier-${zone}.png`) }); } }
      const v = await dessin(); if (o.length && v.vu && (v.g < -1 || v.d < -1)) sorti.push(JSON.stringify(v));
      const h = await pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return document.querySelector('#chat').style.visibility !== 'hidden' ? Math.round(e.getBoundingClientRect().top) : 0; }); if (h < -1) sorti.push('haut ' + h);
      const c = await pg.evaluate(() => document.querySelector('#cap').textContent); if (c !== caps[caps.length - 1]) caps.push(c); await pg.waitForTimeout(60);
    }
    if (!vu) console.log('   arbre : légendes vues', caps.join(' / '));
    await pg.waitForTimeout(700);
    const haute = (await fenetres())[0].b, base = (await objArbre())[0];
    await pg.screenshot({ path: path.join(__dirname, 'captures', `electron-arbre-${zone}.png`) });
    await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => /arbre-dort/.test(e.getAttribute('src'))); if (e) e.click(); });
    const t2 = Date.now(); while (Date.now() - t2 < 30000 && (await objArbre()).length) await pg.waitForTimeout(200);
    await pg.waitForTimeout(2500);
    const apres = (await fenetres())[0].b, chatVu = await pg.evaluate(() => document.querySelector('#chat').style.visibility !== 'hidden');
    const montee = dessins.filter(d => d === 'naturel-saut-monte').length === 2 && !dessins.some(d => /grimpe/.test(d));
    const ok = vu && base && base.haut >= 0 && base.g >= 0 && base.d >= 0 && base.bas >= -1 && base.miroir === (zone === 'droite') && !sorti.length && haute.height > 400 && apres.height < 300 && chatVu && !(await objArbre()).length && montee;
    console.log(`1 sexies. arbre à chat (coin ${zone})`, ok ? 'OK' : 'ÉCHEC', JSON.stringify({ haute, base, apres, chatVu, sorti: sorti.slice(0, 3), montee: dessins.filter(d => d !== 'caché').join(' > ') }));
  }
  // 1 septies. 2.1 : le carton ; après son bond, il se couche contre son carton (4e vignette de la planche), dans la bande
  // du bureau, des deux côtés ; puis il se relève et le carton s'en va
  const objCarton = () => pg.evaluate(() => [...document.querySelectorAll('img.objet:not(.parterre)')].filter(e => /carton-/.test(e.getAttribute('src'))).map(e => { const r = e.getBoundingClientRect(); return { n: e.getAttribute('src').replace(/.*img\//, '').replace('.png', ''), vis: e.style.visibility !== 'hidden', g: Math.round(r.left), d: Math.round(innerWidth - r.right), haut: Math.round(r.top), z: +e.style.zIndex, miroir: e.style.scale === '-1 1' }; }));
  for (const zone of ['gauche', 'droite']) {
    await zoneTest(zone); await pg.waitForTimeout(2500);
    await pg.evaluate(() => { window.coucheMs = 4000; [...document.querySelectorAll('#reactions tr')].find(t => t.textContent.includes('carton tombe')).querySelector('button').click(); });
    let couche = null; const t = Date.now();
    while (Date.now() - t < 45000) { const o = await objCarton(); couche = o.find(e => e.n === 'carton-couche' && e.vis); if (couche && await pg.evaluate(() => document.querySelector('#chat').style.visibility === 'hidden')) break; couche = null; await pg.waitForTimeout(150); }
    await pg.waitForTimeout(600);
    const boite = (await objCarton()).find(e => e.n === 'carton-vide');
    await pg.screenshot({ path: path.join(__dirname, 'captures', `electron-carton-${zone}.png`) });
    const t2 = Date.now(); while (Date.now() - t2 < 30000 && (await objCarton()).length) await pg.waitForTimeout(200);
    await pg.waitForTimeout(800);
    const chatVu = await pg.evaluate(() => document.querySelector('#chat').style.visibility !== 'hidden');
    const ok = couche && boite && couche.z > boite.z && couche.g >= 0 && couche.d >= 0 && couche.haut >= 0 && chatVu && !(await objCarton()).length;
    console.log(`1 septies. couché contre son carton (coin ${zone})`, ok ? 'OK' : 'ÉCHEC', JSON.stringify({ couche, boite, chatVu }));
  }
  await zoneTest('droite'); await pg.waitForTimeout(2500); await pg.evaluate(() => { delete window.arbreDodoMs; delete window.arbreTout; delete window.coucheMs; });
  // 1 octies. 2.3 : le rappel de pause (délais raccourcis). Étape 2 : la fenêtre couvre l'écran, il est allongé au milieu ;
  // étape 3 : « Pause ! » ; « Pas maintenant » : il redescend et la fenêtre redevient la bande
  { const bande = (await fenetres())[0].b, ecran = await app.evaluate(({ screen }) => screen.getPrimaryDisplay().workArea);
    await pg.evaluate(() => { window.pauseDurees = { heure: 2000, insiste: 5000, exige: 5000, immobile: 600000, report: 600000, tape: [4000, 5000] }; });
    let i = 0; const bouger = async () => { i++; pointeurX((i % 2) * 20, 0); await pg.mouse.move(40 + (i % 2) * 20, 40); };
    const lire = () => pg.evaluate(() => { const e = etatPause(), c = [...document.querySelectorAll('#l1,#l2')].find(i => i.style.opacity === '1').getBoundingClientRect(); return { ...e, cy: Math.round(c.top + c.height / 2), bulles: [...document.querySelectorAll('.bulle')].map(b => b.textContent) }; });
    let e2 = null, pleine = null, e3 = null; const t = Date.now();
    while (Date.now() - t < 120000) {
      await bouger(); const e = await lire();
      if (!e2 && e.etape === 2 && e.perche > 0 && e.pose === 'allonge') { await pg.waitForTimeout(400); e2 = await lire(); pleine = (await fenetres())[0].b; await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-pause-insiste.png') }); }
      if (e.etape === 3 && e.bulles.includes('Pause !')) { e3 = e; break; }
      await pg.waitForTimeout(400);
    }
    await pg.evaluate(() => pasMaintenant());
    let apres = null; const t2 = Date.now();
    while (Date.now() - t2 < 40000) { await bouger(); const e = await lire(); apres = (await fenetres())[0].b; if (e.perche === 0 && apres.height === bande.height) break; await pg.waitForTimeout(400); }
    const ok = e2 && pleine && pleine.height >= ecran.height - 2 && Math.abs(e2.cy - pleine.height / 2) < pleine.height * .15 && e3 && e3.perche > 0 && apres && apres.height === bande.height && apres.y === bande.y;
    console.log('1 octies. rappel de pause', ok ? 'OK' : 'ÉCHEC', JSON.stringify({ bande, pleine, ecran, cy: e2 && e2.cy, e3: !!e3, apres }));
    await pg.evaluate(() => { delete window.pauseDurees; });
    await pg.waitForTimeout(2000); }
  // 2. 2.0 : « Réglages et aperçu » ouvre une fenêtre à part ; Ramsès reste sur le bureau
  const p2 = app.waitForEvent('window');
  await pg.evaluate(() => window.claude.use('desktop').then(D => D.window.reglages()));
  const pg2 = await p2; await pg2.waitForTimeout(4000);
  pg2.on('pageerror', e => err.push(String(e)));
  const f2 = await fenetres();
  const r2 = await pg2.evaluate(() => ({ cls: document.documentElement.className, bouton: document.querySelector('#activer').textContent, cfg: !document.querySelector('#config').hidden, txt: document.querySelector('#configTxt').textContent, installer: document.querySelector('#installer').textContent, polices: [...document.fonts].filter(f => f.status === 'loaded').length, parTerre: document.querySelectorAll('img.objet.parterre').length }));
  const chatLa = f2.some(f => f.url === 'index.html' && f.visible && f.top) && f2.some(f => /role=reglages/.test(f.url) && f.visible && !f.top);
  console.log('2. réglages à part', chatLa && r2.bouton === 'Remettre Ramsès sur le bureau' && !r2.parTerre ? 'OK' : 'ÉCHEC', JSON.stringify(f2), JSON.stringify(r2));
  await pg2.screenshot({ path: path.join(__dirname, 'captures', 'electron-reglages.png'), fullPage: false });
  // démo marche en 4 temps dans la fenêtre de réglages
  await pg2.click('#transitions button[data-d="pas4"]'); await pg2.waitForTimeout(9000);
  const vus = new Set(); for (let i = 0; i < 40; i++) { vus.add(await pg2.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return e && (e.getAttribute('src') + (e.style.marginLeft ? ' recalée ' + e.style.marginLeft : '')); })); await pg2.waitForTimeout(40); }
  console.log('   images vues pendant la démo', [...vus].join(' '));
  // les deux fenêtres partagent leurs réglages : une tenue choisie dans les réglages habille le chat du bureau
  await pg.evaluate(() => { window.__ev = []; addEventListener('storage', e => { try { const n = JSON.parse(e.newValue); __ev.push([Math.round(performance.now()), n.tenue, (n.parTerre || []).length]); } catch (x) {} }); });
  await pg2.click('#tenues button[data-id="sorcier"]');
  { const t = Date.now(); let tn = ''; while (Date.now() - t < 30000) { tn = await pg.evaluate(() => /sorcier-/.test([...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1').getAttribute('src')) ? 'sorcier' : ''); if (tn === 'sorcier') break; await pg.waitForTimeout(500); }
    console.log('2. réglages partagés', tn === 'sorcier' ? 'OK' : 'ÉCHEC', 'tenue du chat du bureau :', tn);
    if (tn !== 'sorcier') console.log('   état', JSON.stringify({
      bureau: await pg.evaluate(() => ({ tenue: JSON.parse(localStorage.getItem('chat-bureau')).tenue, evenements: window.__ev, src: [...document.querySelectorAll('#l1,#l2')].map(e => e.style.opacity + ' ' + (e.getAttribute('src') || '').split('/').pop()), cap: document.querySelector('#cap').textContent, vis: document.querySelector('#chat').style.visibility, etat: window.__etat ? window.__etat() : null })),
      reglages: await pg2.evaluate(() => ({ tenue: JSON.parse(localStorage.getItem('chat-bureau')).tenue, choisie: (document.querySelector('#tenues button[aria-pressed="true"], #tenues button.on') || {}).textContent })) })); }
  // 2 bis. « Enregistrer l'image » d'un sticker de l'album : le PNG arrive dans Images › Ramsès, sans fenêtre de dialogue
  { await pg.evaluate(() => { const o = (JSON.parse(localStorage.getItem('chat-bureau')).parTerre || [])[0]; if (o) ramasser(o.n); });   // un sticker rangé dans l'album
    await pg2.waitForTimeout(1500);
    const img = path.join(ud, 'Images'), rep = path.join(img, 'Ramsès');
    await app.evaluate(({ app }, d) => { app.setPath('pictures', d); }, img);
    const id = await pg2.evaluate(() => { const b = document.querySelector('[data-sauve]'); if (b) b.click(); return b && b.dataset.sauve; });
    let f = []; const t = Date.now(); while (Date.now() - t < 10000) { try { f = fs.readdirSync(rep).filter(n => n.endsWith('.png')); } catch (e) {} if (f.length) break; await pg2.waitForTimeout(250); }
    await pg2.waitForTimeout(800);
    const taille = f.length ? fs.statSync(path.join(rep, f[0])).size : 0;
    console.log("2 bis. enregistrer l'image", f.length && taille > 2000 ? 'OK ' : 'ÉCHEC', id, f.join(' '), taille + ' octets'); }
  // 2 ter. (2.6) « Copier mon album » dans les réglages, puis « Reprendre un album » : le chat du bureau reçoit l'album
  { await pg2.click('#albumCopier'); await pg2.waitForTimeout(600);
    const copie = { code: (await pg2.inputValue('#albumCode')).slice(0, 16), txt: (await pg2.textContent('#transfertTxt')).slice(0, 12), presse: await app.evaluate(async ({ clipboard }) => String(await clipboard.readText()).slice(0, 16)) };
    const code = `RAMSES-ALBUM-1-${Buffer.from(JSON.stringify({ a: { rond: 1, requin: 2 }, v: { rond: 'trouvaille', requin: 'paquet' }, q: { rond: '2026-12-1', requin: '2026-12-2' }, s: { jours: 40 }, l: 0, m: 0 })).toString('base64url')}`;
    await pg2.click('#albumReprendre'); await pg2.fill('#albumCode', code); await pg2.click('#albumAjouter');
    let r = null; const t = Date.now();
    while (Date.now() - t < 10000) { r = await pg.evaluate(() => { const x = JSON.parse(localStorage.getItem('chat-bureau')); return { rond: x.album.rond, requin: x.album.requin, jours: (x.stats || {}).jours }; }); if (r.rond && r.requin === 2 && r.jours === 40) break; await pg.waitForTimeout(300); }
    const msg = await pg2.textContent('#transfertTxt');
    console.log('2 ter. album repris (réglages → bureau)', copie.code === 'RAMSES-ALBUM-1z-' && copie.presse === copie.code && r.rond === 1 && r.requin === 2 && r.jours === 40 && /de plus/.test(msg) ? 'OK' : 'ÉCHEC', JSON.stringify({ copie, bureau: r, msg: msg.slice(0, 50) })); }
  // 2 quater. (2.6) « Une image de tout l'album » : le PNG arrive dans Images › Ramsès, comme l'image d'un sticker
  { const rep = path.join(ud, 'Images', 'Ramsès');
    await pg2.click('#albumImage');
    let f = []; const t = Date.now(); while (Date.now() - t < 30000) { try { f = fs.readdirSync(rep).filter(n => /^album-ramses-.*\.png$/.test(n)); } catch (e) {} if (f.length) break; await pg2.waitForTimeout(250); }
    await pg2.waitForTimeout(800);
    const taille = f.length ? fs.statSync(path.join(rep, f[0])).size : 0;
    console.log("2 quater. image de tout l'album", f.length && taille > 50000 ? 'OK ' : 'ÉCHEC', f.join(' '), taille + ' octets', '|', await pg2.textContent('#albumImage')); }
  // 3. bouton « Remettre Ramsès sur le bureau » : les réglages se ferment, le chat est toujours là
  await pg2.click('#activer').catch(e => { if (!/closed/.test(String(e))) throw e; });   // le bouton ferme la fenêtre des réglages, parfois avant la fin du clic
  await pg.waitForTimeout(3000);
  const f3 = await fenetres();
  console.log('3. retour bureau', f3.length === 1 && f3[0].url === 'index.html' && f3[0].visible && f3[0].top ? 'OK' : 'ÉCHEC', JSON.stringify(f3), await pg.evaluate(() => document.documentElement.className + ' | ' + document.querySelector('#cap').textContent));
  // 3 bis. fermer les réglages par la croix : le chat reste aussi
  { const p = app.waitForEvent('window'); await pg.evaluate(() => window.claude.use('desktop').then(D => D.window.reglages())); const pr = await p; await pr.waitForTimeout(2500);
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find(w => /role=reglages/.test(w.webContents.getURL())).close());
    await pg.waitForTimeout(1500); const f = await fenetres();
    console.log('3 bis. réglages fermés', f.length === 1 && f[0].visible && f[0].top ? 'OK' : 'ÉCHEC', JSON.stringify(f)); }
  // 4. menu de l'icône : contient les entrées de la page + démarrage + Quitter
  console.log('4. raccourci enregistré', await app.evaluate(({ globalShortcut }) => globalShortcut.isRegistered('Alt+Shift+C')));
  console.log('erreurs page', err.filter(e => !/Electron Security Warning/.test(e)));
  console.log('journal', logs.join('').split('\n').filter(l => /error|Error/.test(l) && !/dbus|gpu|GPU|viz|Fontconfig|libva|vaInit|ui\/gl|gl_|egl/i.test(l)).slice(0, 10).join('\n'));
  await app.close();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
