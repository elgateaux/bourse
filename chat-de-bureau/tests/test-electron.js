const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
  const ud = path.join(__dirname, 'test-userdata');
  fs.rmSync(ud, { recursive: true, force: true });
  const app = await electron.launch({ executablePath: path.join(__dirname, '..', 'windows', 'node_modules', 'electron', 'dist', 'electron'), args: [path.join(__dirname, '..', 'windows', 'app'), `--user-data-dir=${ud}`, '--no-sandbox'], env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' } });
  const logs = []; app.process().stderr.on('data', d => logs.push(String(d)));
  const pg = await app.firstWindow();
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
  // 1 bis. profil neuf : le paquet de stickers du jour arrive tout seul (dès que le chat est libre : pas pendant une sieste),
  // et tout tient dans la bande du bureau
  { const t = Date.now(); let n = 0;
    while (Date.now() - t < 120000) { n = await pg.evaluate(() => document.querySelectorAll('.colle').length); if (n >= 3) break; await pg.waitForTimeout(500); }
    await pg.waitForTimeout(1500);
    const v = await pg.evaluate(() => { const H = innerHeight, W = innerWidth, hors = [...document.querySelectorAll('.colle .in, .annonce')].map(e => [e.title || e.className, e.getBoundingClientRect()]).filter(([, r]) => r.top < 0 || r.bottom > H || r.left < 0 || r.right > W).map(([n, r]) => `${n} ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`); return { H, W, dedans: !hors.length, hors, album: Object.keys(JSON.parse(localStorage.getItem('chat-bureau')).album || {}), cap: document.querySelector('#cap').textContent }; });
    await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-cadeau.png') });
    console.log('1 bis. paquet du jour', n >= 3 && v.dedans && v.album.includes('amour') ? 'OK' : 'ÉCHEC', `${n} stickers collés`, JSON.stringify(v)); }
  // 2. le menu « Réglages et aperçu » : passe en fenêtre de réglages
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.executeJavaScript("1"));
  const p2 = app.waitForEvent('window');
  await pg.evaluate(() => { const r = JSON.parse(localStorage.getItem('chat-bureau')); r.mode = 'fenetre'; localStorage.setItem('chat-bureau', JSON.stringify(r)); return window.claude.use('desktop').then(D => D.window.setOptions({})); });
  const pg2 = await p2; await pg2.waitForTimeout(4000);
  pg2.on('pageerror', e => err.push(String(e)));
  console.log('2. réglages', JSON.stringify(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map(w => ({ b: w.getBounds(), top: w.isAlwaysOnTop() })))), await pg2.evaluate(() => ({ cls: document.documentElement.className, mode: localStorage.getItem('chat-bureau'), bouton: document.querySelector('#activer').textContent, cfg: !document.querySelector('#config').hidden, installer: document.querySelector('#installer').textContent, polices: [...document.fonts].filter(f => f.status === 'loaded').length })));
  await pg2.screenshot({ path: path.join(__dirname, 'captures', 'electron-reglages.png'), fullPage: false });
  // démo marche en 4 temps dans la fenêtre de réglages
  await pg2.click('#transitions button[data-d="pas4"]'); await pg2.waitForTimeout(9000);
  const vus = new Set(); for (let i = 0; i < 40; i++) { vus.add(await pg2.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return e && (e.getAttribute('src') + (e.style.marginLeft ? ' recalée ' + e.style.marginLeft : '')); })); await pg2.waitForTimeout(40); }
  console.log('   images vues pendant la démo', [...vus].join(' '));
  // 2 bis. « Enregistrer l'image » d'un sticker de l'album : le PNG arrive dans Images › Ramsès, sans fenêtre de dialogue
  { const img = path.join(ud, 'Images'), rep = path.join(img, 'Ramsès');
    await app.evaluate(({ app }, d) => { app.setPath('pictures', d); }, img);
    const id = await pg2.evaluate(() => { const b = document.querySelector('[data-sauve]'); if (b) b.click(); return b && b.dataset.sauve; });
    let f = []; const t = Date.now(); while (Date.now() - t < 10000) { try { f = fs.readdirSync(rep).filter(n => n.endsWith('.png')); } catch (e) {} if (f.length) break; await pg2.waitForTimeout(250); }
    await pg2.waitForTimeout(800);
    const taille = f.length ? fs.statSync(path.join(rep, f[0])).size : 0;
    console.log("2 bis. enregistrer l'image", f.length && taille > 2000 ? 'OK ' : 'ÉCHEC', id, f.join(' '), taille + ' octets'); }
  // 3. bouton « Remettre le chat sur le bureau »
  const p3 = app.waitForEvent('window');
  await pg2.click('#activer');
  const pg3 = await p3; await pg3.waitForTimeout(4500);
  pg3.on('pageerror', e => err.push(String(e)));
  console.log('3. retour bureau', JSON.stringify(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map(w => ({ b: w.getBounds(), top: w.isAlwaysOnTop(), visible: w.isVisible() })))), await pg3.evaluate(() => document.documentElement.className));
  // 4. menu de l'icône : contient les entrées de la page + démarrage + Quitter
  console.log('4. raccourci enregistré', await app.evaluate(({ globalShortcut }) => globalShortcut.isRegistered('Alt+Shift+C')));
  console.log('erreurs page', err.filter(e => !/Electron Security Warning/.test(e)));
  console.log('journal', logs.join('').split('\n').filter(l => /error|Error/.test(l) && !/dbus|gpu|GPU|viz|Fontconfig|libva|vaInit|ui\/gl|gl_|egl/i.test(l)).slice(0, 10).join('\n'));
  await app.close();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
