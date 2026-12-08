'use strict';
/* Chat de bureau — application Windows autonome.
   La page (page/index.html) est la même que celle de l'artifact. preload.js lui fournit les mêmes fonctions
   de bureau que l'application Claude (fenêtre transparente, clics traversants, icône près de l'horloge,
   raccourci, menus) ; ce fichier les réalise avec Electron. Aucun accès réseau. */
const { app, BrowserWindow, Tray, Menu, nativeImage, globalShortcut, screen, ipcMain, protocol, net, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const NOM = 'Chat de bureau';
const PAGE = path.join(__dirname, 'page');
const ICONE = path.join(__dirname, 'icone.png');
const ICONE_TRAY = path.join(__dirname, 'icone-tray.png');

app.setName(NOM);
app.setAppUserModelId('fr.chatdebureau.app');
// 1.9.1 : pas d'accélération graphique. Sur certains PC Windows (environ 1 sur 20, souvent avec une carte NVIDIA),
// une fenêtre transparente dessinée par la carte graphique s'affiche sur fond noir (Electron, problème n° 40515).
// Dessinée par le processeur, elle reste transparente partout ; pour une fenêtre aussi petite, le coût est minime.
// Pour réessayer la carte graphique : "acceleration": true dans fenetre.json, à côté des réglages.
let acceleration = false;
try { acceleration = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'fenetre.json'), 'utf8')).acceleration === true; } catch (e) {}
if (!acceleration) app.disableHardwareAcceleration();
protocol.registerSchemesAsPrivileged([{ scheme: 'chat', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  demarrer();
}

function demarrer() {
  const CONF = () => path.join(app.getPath('userData'), 'fenetre.json');
  const lireConf = () => { try { return JSON.parse(fs.readFileSync(CONF(), 'utf8')); } catch (e) { return {}; } };
  const ecrireConf = c => { try { fs.writeFileSync(CONF(), JSON.stringify(c)); } catch (e) {} };

  let win = null, tray = null, quitter = false, mode = 'bureau';
  const vivante = () => win && !win.isDestroyed();

  /* ---------- Fenêtre ---------- */
  const OPTS_BUREAU = { frame: false, transparent: true, alwaysOnTop: true, resizable: false, hasShadow: false };
  function creer() {
    const bureau = mode === 'bureau';
    const wa = screen.getPrimaryDisplay().workArea;
    const c = lireConf().bornes;
    const b = c && c.width ? c : { width: 520, height: 275, x: wa.x + wa.width - 520, y: wa.y + wa.height - 275 };
    const prefs = { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false, spellcheck: false };
    const w = new BrowserWindow(bureau ? {
      ...b, ...OPTS_BUREAU, backgroundColor: '#00000000', skipTaskbar: true, show: false,
      ...(process.platform === 'win32' ? { type: 'toolbar' } : {}),   // ni dans la barre des tâches, ni dans Alt+Tab
      minimizable: false, maximizable: false, fullscreenable: false, title: NOM, icon: ICONE, webPreferences: prefs
    } : {
      width: 1040, height: 780, center: true, show: false, autoHideMenuBar: true, title: NOM, icon: ICONE,
      backgroundColor: '#fffaf0', webPreferences: prefs
    });
    w.removeMenu();
    w.loadURL('chat://app/index.html');
    w.once('ready-to-show', () => { if (bureau) w.showInactive(); else w.show(); });
    w.on('close', e => {
      // Fermer la fenêtre de réglages remet le chat sur le bureau ; seul « Quitter » ferme l'application.
      if (!quitter && !bureau && w === win) { e.preventDefault(); retourBureau(); }
    });
    w.on('closed', () => { if (w === win) win = null; });
    w.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('chat://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
    w.webContents.on('render-process-gone', () => { if (!quitter) setTimeout(recreer, 1500); });
    return w;
  }
  function recreer() {
    const ancien = win;
    globalShortcut.unregisterAll();
    win = creer();
    if (ancien && !ancien.isDestroyed()) ancien.destroy();
    menuParDefaut();
  }
  async function retourBureau() {
    if (vivante()) {
      await win.webContents.executeJavaScript(
        "try{const r=JSON.parse(localStorage.getItem('chat-bureau')||'{}');r.mode='bureau';localStorage.setItem('chat-bureau',JSON.stringify(r))}catch(e){}"
      ).catch(() => {});
    }
    mode = 'bureau'; ecrireConf({ ...lireConf(), mode });
    recreer();
  }
  function reglages() {
    if (vivante()) win.webContents.executeJavaScript(
      "try{const r=JSON.parse(localStorage.getItem('chat-bureau')||'{}');r.mode='fenetre';localStorage.setItem('chat-bureau',JSON.stringify(r))}catch(e){}"
    ).catch(() => {}).then(() => { mode = 'fenetre'; ecrireConf({ ...lireConf(), mode }); recreer(); });
  }

  /* ---------- Menus : la page envoie un modèle, les clics lui reviennent par numéro ---------- */
  /* Vos phrases à vous : un fichier simple, gardé avec vos réglages (jamais d'adresse, de téléphone ni de mot de passe) */
  const PHRASES = () => path.join(app.getPath('userData'), 'phrases.json');
  const MODELE = {
    aide: "Vos petites phrases pour Ramsès. Ajoutez des lignes dans « phrases », sur le modèle de « exemple ». Thèmes : matin, midi, soir, lilou, jeux, mangas, bourse, sport, quotidien, vacances, noel. « pour » (facultatif) : lilou ou alexis. Que des prénoms : jamais d'adresse, de téléphone ni de mot de passe. Enregistrez, puis relancez l'application (icône près de l'horloge, Quitter).",
    exemple: { theme: 'jeux', texte: 'Une partie de Kronologic ce soir ? Ramsès garde les cartes.', pour: 'lilou' },
    phrases: []
  };
  function ouvrirPhrases() {
    const f = PHRASES();
    try { if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(MODELE, null, 2), 'utf-8'); } catch (e) { return; }
    shell.openPath(f);
  }
  const fin = () => [
    { type: 'separator' },
    { label: 'Mes phrases (fichier à modifier)', click: ouvrirPhrases },
    { label: 'Lancer au démarrage de Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: mi => app.setLoginItemSettings({ openAtLogin: mi.checked }) },
    { label: 'Quitter', click: () => { quitter = true; app.quit(); } }
  ];
  function traduire(items, wc) {
    return (items || []).map(it => {
      const o = {};
      for (const k of ['label', 'type', 'checked', 'enabled']) if (it[k] !== undefined) o[k] = it[k];
      if (it.id) o.click = () => { if (!wc.isDestroyed()) wc.send('menu:clic', it.id); };
      if (it.submenu) o.submenu = traduire(it.submenu, wc);
      return o;
    });
  }
  function menuParDefaut() {
    if (!tray) return;
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: mode === 'bureau' ? 'Réglages et aperçu' : 'Remettre le chat sur le bureau', click: () => (mode === 'bureau' ? reglages() : retourBureau()) },
      ...fin()
    ]));
  }

  /* ---------- Fonctions de bureau appelées par la page ---------- */
  const fen = e => BrowserWindow.fromWebContents(e.sender);
  ipcMain.handle('fenetre:options', () => ({ applied: mode === 'bureau' ? OPTS_BUREAU : { frame: true, transparent: false, alwaysOnTop: false, resizable: true, hasShadow: true } }));
  ipcMain.handle('fenetre:setOptions', (e, o) => {
    const veut = o && o.frame === false && o.transparent ? 'bureau' : 'fenetre';
    if (veut === mode) return { applied: true };
    mode = veut; ecrireConf({ ...lireConf(), mode });
    setTimeout(recreer, 30);
    return { reloading: true };
  });
  ipcMain.handle('fenetre:ignorer', (e, ignorer, opts) => { const w = fen(e); if (w) w.setIgnoreMouseEvents(!!ignorer, opts && opts.forward ? { forward: true } : undefined); });
  ipcMain.handle('fenetre:bornes', e => { const w = fen(e); return w ? w.getBounds() : null; });
  ipcMain.handle('fenetre:setBornes', (e, b) => {
    const w = fen(e); if (!w) return;
    const r = { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) };
    w.setBounds(r);
    if (mode === 'bureau') ecrireConf({ ...lireConf(), bornes: w.getBounds() });
  });
  ipcMain.handle('fenetre:placer', (e, o) => {
    const w = fen(e); if (!w || mode === 'bureau') return;
    const wa = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
    const width = Math.min(o.width || 1040, wa.width), height = Math.min(o.height || 780, wa.height);
    w.setBounds({ width, height, x: Math.round(wa.x + (wa.width - width) / 2), y: Math.round(wa.y + (wa.height - height) / 2) });
  });
  ipcMain.handle('ecran:tous', () => screen.getAllDisplays().map(d => ({ id: d.id, bounds: d.bounds, workArea: d.workArea, scaleFactor: d.scaleFactor })));
  ipcMain.handle('ecran:curseur', () => screen.getCursorScreenPoint());
  ipcMain.handle('menu:popup', (e, items) => {
    const w = fen(e); if (!w) return;
    Menu.buildFromTemplate([...traduire(items, e.sender), ...fin()]).popup({ window: w });
  });
  ipcMain.handle('tray:set', (e, o) => {
    if (!tray) return;
    if (o.icon) { const im = nativeImage.createFromDataURL(o.icon); if (!im.isEmpty()) tray.setImage(im); }
    if (o.toolTip) tray.setToolTip(`${NOM} — ${o.toolTip}`);
    tray.setContextMenu(Menu.buildFromTemplate([...traduire(o.menu, e.sender), ...fin()]));
  });
  ipcMain.handle('raccourci:ajouter', (e, acc) => {
    const wc = e.sender;
    try { return globalShortcut.register(acc, () => { if (!wc.isDestroyed()) wc.send('raccourci', acc); }); } catch (err) { return false; }
  });
  ipcMain.handle('raccourci:retirer', () => globalShortcut.unregisterAll());
  ipcMain.handle('app:icone', (e, url) => {
    const w = fen(e); if (!w || mode === 'bureau') return;
    const im = nativeImage.createFromDataURL(url); if (!im.isEmpty()) w.setIcon(im);
  });

  /* ---------- Démarrage ---------- */
  app.on('second-instance', () => { if (vivante()) { if (mode === 'fenetre') { win.show(); win.focus(); } else win.showInactive(); } });
  app.on('window-all-closed', () => { if (quitter) app.quit(); });
  app.on('before-quit', () => { quitter = true; });
  app.on('will-quit', () => globalShortcut.unregisterAll());

  app.whenReady().then(() => {
    // « Enregistrer l'image » d'un sticker : le fichier va dans Images › Ramsès, sans fenêtre de dialogue
    // (elle pourrait se cacher derrière le chat, toujours au premier plan), puis le dossier s'ouvre.
    session.defaultSession.on('will-download', (e, item) => {
      const dossier = path.join(app.getPath('pictures'), 'Ramsès');
      try { fs.mkdirSync(dossier, { recursive: true }); } catch (err) {}
      const nom = path.basename(item.getFilename() || 'ramses.png').replace(/[^\w.() -]/g, '_');
      let cible = path.join(dossier, nom);
      for (let n = 2; fs.existsSync(cible); n++) cible = path.join(dossier, nom.replace(/(\.\w+)?$/, ` (${n})$1`));
      item.setSavePath(cible);
      item.once('done', (ev, etat) => { if (etat === 'completed') shell.showItemInFolder(cible); });
    });
    protocol.handle('chat', req => {
      // vos phrases : le fichier phrases.json, à côté de vos réglages
      if (new URL(req.url).pathname === '/perso/phrases.json') return fs.existsSync(PHRASES()) ? net.fetch(pathToFileURL(PHRASES()).toString()) : new Response('[]', { headers: { 'content-type': 'application/json' } });
      const p = path.normalize(path.join(PAGE, decodeURIComponent(new URL(req.url).pathname)));
      if (!p.startsWith(PAGE)) return new Response('Interdit', { status: 403 });
      // la page sonde des fichiers qui peuvent manquer (dessins attendus, miaulements) : simple 404, sans erreur
      if (!fs.existsSync(p)) return new Response('Absent', { status: 404 });
      return net.fetch(pathToFileURL(p).toString());
    });
    mode = lireConf().mode === 'fenetre' ? 'fenetre' : 'bureau';
    tray = new Tray(nativeImage.createFromPath(ICONE_TRAY));
    tray.setToolTip(NOM);
    tray.on('click', () => tray.popUpContextMenu());
    win = creer();
    menuParDefaut();
    screen.on('display-metrics-changed', () => { if (vivante() && mode === 'bureau') win.webContents.send('ecran:change'); });
  });
}
