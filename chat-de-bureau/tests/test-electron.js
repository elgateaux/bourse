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
  const SONDE = /img\/naturel-(etire-croissant|attaque|bond|peur|course-\d|cache-peur|baille|petrit-\d)\.png/;
  const err = []; pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !SONDE.test(m.location().url || '')) err.push(m.type() + ': ' + m.text() + ' ' + (m.location().url || '')); }); pg.on('pageerror', e => err.push(String(e)));
  await pg.waitForTimeout(5000);
  const etat = async () => ({
    main: await app.evaluate(({ BrowserWindow, screen }) => BrowserWindow.getAllWindows().map(w => ({ b: w.getBounds(), visible: w.isVisible(), top: w.isAlwaysOnTop(), titre: w.getTitle() })).concat([{ ecran: screen.getPrimaryDisplay().workArea }])),
    page: await pg.evaluate(() => ({ cls: document.documentElement.className, mode: localStorage.getItem('chat-bureau'), src: [...document.querySelectorAll('#l1,#l2')].map(e => e.style.opacity + ' ' + (e.getAttribute('src') || '').split('/').pop()), cap: document.querySelector('#cap').textContent, polices: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight) }))
  });
  console.log('1. au lancement', JSON.stringify(await etat(), null, 1));
  await pg.screenshot({ path: path.join(__dirname, 'captures', 'electron-bureau.png') });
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
