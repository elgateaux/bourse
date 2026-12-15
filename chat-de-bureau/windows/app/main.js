'use strict';
/* Chat de bureau — application Windows autonome.
   La page (page/index.html) est la même que celle de l'artifact. preload.js lui fournit les mêmes fonctions
   de bureau que l'application Claude (fenêtre transparente, clics traversants, icône près de l'horloge,
   raccourci, menus) ; ce fichier les réalise avec Electron. Aucun accès réseau. */
const { app, BrowserWindow, Tray, Menu, nativeImage, globalShortcut, screen, ipcMain, protocol, net, shell, session, desktopCapturer, clipboard, nativeTheme, dialog, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');

const NOM = 'Chat de bureau';
const PAGE = path.join(__dirname, 'page');
const ICONE = path.join(__dirname, 'icone.png');
const ICONE_TRAY = path.join(__dirname, 'icone-tray.png');

app.setName(NOM);
app.setAppUserModelId('fr.chatdebureau.app');
/* 2.7 : trois façons d'afficher Ramsès, parce que la transparence dépend de la carte graphique et de son pilote.
   - normal : fenêtre transparente dessinée par le processeur, sans la carte graphique (le défaut depuis la 1.9.1 :
     avec elle, certains PC Windows, souvent avec une carte NVIDIA, montrent un fond noir ; Electron, problème n° 40515) ;
   - carte : la même fenêtre, dessinée par la carte graphique ;
   - decoupe : une fenêtre opaque, découpée à la forme de ce qui se voit (Ramsès au pixel près, bulles, objets).
     Elle n'utilise pas du tout la transparence : aucun fond noir n'est possible, il reste au plus un liseré sombre.
   En automatique (le défaut), Ramsès vérifie au lancement que le bureau se voit bien autour de lui, et passe au mode
   suivant s'il trouve un fond noir. Le choix est gardé dans fenetre.json (« affichage »), à côté des réglages.
   Le menu près de l'horloge (Affichage) permet aussi de choisir à la main. */
const MODES = ['normal', 'carte', 'decoupe'];
// 2.7.3 : les noms des modes reprennent les mots du menu (transparent, découpé, sans accélération GPU)
const NOMS_MODES = { normal: 'sans accélération GPU (transparent)', carte: 'transparent avec accélération GPU', decoupe: 'découpé autour de Ramsès (sans transparence)' };
// le menu « Affichage » près de l'horloge, dans cet ordre (après « Automatique »)
const MENU_MODES = [
  ['carte', 'Affichage transparent, avec accélération GPU'],
  ['decoupe', 'Affichage découpé autour de Ramsès (sans transparence)'],
  ['normal', 'Sans accélération GPU (transparent, le réglage de départ)']
];
const CONF0 = (() => { try { return JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'fenetre.json'), 'utf8')) || {}; } catch (e) { return {}; } })();
const AFF = CONF0.affichage && typeof CONF0.affichage === 'object' ? CONF0.affichage : {};
// un mode donné au lancement (--affichage=decoupe, par exemple le raccourci « Chat de bureau (si fond noir) ») passe
// avant tout le reste ; 2.7.2 : il est gardé, comme un choix fait dans le menu Affichage
const modeDonne = argv => { const m = ((argv || []).find(a => String(a).startsWith('--affichage=')) || '').slice(12); return MODES.includes(m) || m === 'auto' ? m : ''; };
const FORCE = modeDonne(process.argv);
// avant la 2.7, "acceleration": true dans fenetre.json remettait la carte graphique : il vaut le choix « carte »
const CHOIX = FORCE ? FORCE : MODES.includes(AFF.choix) ? AFF.choix : AFF.choix !== 'auto' && CONF0.acceleration === true ? 'carte' : 'auto';
// en automatique, on reprend le mode trouvé la dernière fois, tant qu'Electron (et donc Chromium) n'a pas changé
const MODE = CHOIX !== 'auto' ? CHOIX : FORCE === 'auto' ? 'normal' : AFF.electron === process.versions.electron && MODES.includes(AFF.mode) ? AFF.mode : 'normal';
// 2.7.5 : sans carte graphique, Chromium ne passe pas non plus par DirectComposition (le chemin qui, sur certains PC,
// teinte de gris une fenêtre transparente)
if (MODE !== 'carte') { app.disableHardwareAcceleration(); app.commandLine.appendSwitch('disable-direct-composition'); }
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

  /* 2.0 : deux fenêtres. win : Ramsès, toujours sur le bureau (transparente, au premier plan, clics traversants).
     reg : les réglages et l'album, une fenêtre ordinaire à part, ouverte à la demande. Ouvrir les réglages ne fait
     plus disparaître le chat ; les deux pages partagent leurs réglages (localStorage, même origine chat://app). */
  let win = null, reg = null, tray = null, quitter = false;
  const vivante = () => win && !win.isDestroyed();
  const regVivante = () => reg && !reg.isDestroyed();
  const deChat = e => vivante() && e.sender === win.webContents;
  const prefs = () => ({ preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false, spellcheck: false });
  function liens(w) {
    w.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('chat://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  }

  /* ---------- La fenêtre du chat ---------- */
  const DECOUPE = MODE === 'decoupe', FOND_DECOUPE = '#2a2522';
  const UN_POINT = h => ({ x: 0, y: Math.max(0, h - 1), width: 1, height: 1 });
  let forme = [], controleFait = false;
  // 2.7.3 : la fenêtre découpée est-elle cachée (scène vide) ? Une forme attendue après un changement de taille ?
  let invisible = false, attenteForme = null, tailleChangee = 0;
  // 2.7.4 : une vraie forme (pas un seul point) est-elle arrivée depuis la création de la fenêtre ? Le contrôle l'attend
  let formeRecue = false, apresForme = null;
  // pour les tests : formes laissées de côté (calculées pour l'ancienne taille) ; taille de page des dernières posées ;
  // 2.7.4 : heure de la première vraie forme et heure du contrôle
  const suivi = { perimees: 0, vues: [], premiere: 0, controle: 0 };
  // 2.7.2 : ce que la page relit (getOptions().applied) est vrai : en découpé, la fenêtre n'est pas transparente
  const OPTS_BUREAU = { frame: false, transparent: !DECOUPE, decoupe: DECOUPE, alwaysOnTop: true, resizable: false, hasShadow: false };
  const OPTS_FENETRE = { frame: true, transparent: false, alwaysOnTop: false, resizable: true, hasShadow: true };
  function creerChat() {
    // 2.2 : toujours toute la largeur du bas de l'écran (la page place Ramsès dans son coin) ; seule la hauteur de la bande
    // est reprise des réglages. La fenêtre ne bouge plus jamais de côté : sa place ne dépend plus de ce que Windows
    // accepte de faire quand on la déplace ou l'élargit (mise à l'échelle, PC à deux cartes graphiques).
    const wa = screen.getPrimaryDisplay().workArea;
    const c = lireConf().bornes, h = c && c.height >= 150 && c.height <= Math.min(500, wa.height) ? c.height : 275;
    const b = { x: wa.x, y: wa.y + wa.height - h, width: wa.width, height: h };
    const w = new BrowserWindow({
      ...b, frame: false, transparent: true, alwaysOnTop: true, resizable: false, hasShadow: false,
      thickFrame: false,   // 2.7.2 : ni cadre de redimensionnement, ni ombre, ni animation de Windows autour de la bande
      skipTaskbar: true, show: false,
      // 2.7 : en mode découpé, la fenêtre est opaque (fond gris foncé, comme le trait de Ramsès) et découpée par la page.
      // 2.7.4 : une couleur de fond n'est donnée qu'en découpé. Une fenêtre transparente n'en reçoit aucune (plus de
      // '#00000000') : elle garde celle qu'Electron donne lui-même aux fenêtres transparentes.
      // 2.7.5 : backgroundMaterial 'none' (aucune surface dessinée par Windows 11 derrière la fenêtre), en découpé
      // seulement. Sur une fenêtre transparente, Electron 45 remet alors à zéro les marges DWM que Chromium pose pour
      // la transparence (« sinon, noir ») et la déclare opaque à Windows : ce serait le fond noir.
      ...(DECOUPE ? { transparent: false, backgroundColor: FOND_DECOUPE, backgroundMaterial: 'none' } : {}),
      // 2.7.5 : plus de type 'toolbar' (style « fenêtre d'outil » de Windows) : skipTaskbar suffit pour la barre des tâches
      minimizable: false, maximizable: false, fullscreenable: false, title: NOM, icon: ICONE, webPreferences: prefs()
    });
    w.removeMenu();
    // jamais une forme vide : vide, la fenêtre redeviendrait un rectangle plein ; un seul point, en attendant la page
    if (DECOUPE) { forme = [UN_POINT(h)]; w.setShape(forme); invisible = false; formeRecue = false; clearTimeout(attenteForme); attenteForme = null; }
    // 2.7.2 : dès sa création, la bande laisse passer les clics (sauf en découpé, où ils passent d'eux-mêmes hors de la
    // forme) : avant, elle les arrêtait tant que la page n'était pas prête, et pour toujours si elle ne l'était jamais.
    // La page reprend la main ensuite (setIgnoreMouseEvents, au passage du pointeur sur Ramsès).
    else w.setIgnoreMouseEvents(true, { forward: true });
    w.loadURL('chat://app/index.html' + (DECOUPE ? '?decoupe=1' : ''));
    w.once('ready-to-show', async () => {
      // le premier lancement contrôle l'affichage : une image de l'écran juste avant de montrer Ramsès, une juste après
      const avant = controleFait ? null : await photoEcran(w).catch(() => null);
      if (w.isDestroyed()) return;
      montrer(w);
      if (!controleFait) { controleFait = true; quandFormeRecue(() => controler(w, avant).catch(() => {})); }
    });
    // seul « Quitter » ferme le chat
    w.on('close', e => { if (!quitter) e.preventDefault(); });
    w.on('closed', () => { if (w === win) win = null; });
    liens(w);
    w.webContents.on('render-process-gone', () => { if (!quitter) setTimeout(recreerChat, 1500); });
    return w;
  }
  // 2.7.4 : montrer la fenêtre du chat sans lui donner le premier plan. En découpé : jamais tant que la scène est vide
  // (invisible) ; la forme est redonnée juste avant et juste après showInactive(), pour qu'elle ne soit jamais montrée
  // sans sa découpe (une fenêtre opaque remontrée sans région serait un rectangle plein).
  function montrer(w) {
    if (!w || w.isDestroyed() || (DECOUPE && invisible)) return;
    // 2.7.5 : la forme est reposée après showInactive(), jamais avant : cachée, la fenêtre garde sa dernière région
    // (un seul point tant que la scène était vide), elle n'est donc jamais montrée en rectangle plein
    w.showInactive();
    if (DECOUPE && forme.length) w.setShape(forme);
  }
  // 2.7.4 : en découpé, le contrôle de l'affichage attend la première vraie forme de la page (2,5 s au plus) : avant,
  // la fenêtre n'est qu'un point, et le contrôle ne jugeait pas la découpe de Ramsès. Puis, comme avant, 1,5 s après
  // l'apparition de la fenêtre (une demi-seconde au moins après la forme, le temps qu'elle soit dessinée).
  function quandFormeRecue(f) {
    const t0 = Date.now(), lancer = () => { apresForme = null; setTimeout(f, Math.max(DECOUPE ? 500 : 0, 1500 - (Date.now() - t0))); };
    if (!DECOUPE || formeRecue) return lancer();
    const t = setTimeout(() => { apresForme = null; f(); }, 2500);
    apresForme = () => { clearTimeout(t); lancer(); };
  }
  function repeindre() {
    setTimeout(() => {
      if (!vivante()) return;
      // 2.7.4 : le fond n'est remis qu'à la fenêtre découpée. Une fenêtre transparente ne reçoit jamais de
      // setBackgroundColor : elle est seulement redessinée.
      if (DECOUPE) { win.setBackgroundColor(FOND_DECOUPE); if (forme.length) win.setShape(forme); }
      win.webContents.invalidate();
    }, 800);
  }
  function recreerChat() {
    const ancien = win;
    globalShortcut.unregisterAll();
    win = creerChat();
    if (ancien && !ancien.isDestroyed()) ancien.destroy();
    menuParDefaut();
  }
  // le chat est-il toujours là ? sinon on le recrée ; sinon on le remontre, au premier plan
  function verifierChat() {
    if (quitter) return;
    if (!vivante() || win.webContents.isCrashed()) return recreerChat();
    // 2.7.4 : en découpé, une fenêtre cachée parce que la scène est vide le reste (montrer() n'y touche pas) : elle
    // revient avec la première vraie forme
    if (!win.isVisible()) montrer(win);
    win.setAlwaysOnTop(true);
  }

  /* ---------- 2.7 : le contrôle de l'affichage ---------- */
  // Une image de l'écran où se trouve le chat, à moitié de sa taille. Elle reste en mémoire le temps du calcul :
  // rien n'est enregistré ni envoyé, seul le résultat (« ok » ou « noir », et un pourcentage) est gardé.
  const attente = ms => new Promise(r => setTimeout(r, ms));
  async function photoEcran(w) {
    const d = screen.getDisplayMatching(w.getBounds());
    const s = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(d.bounds.width / 2), height: Math.round(d.bounds.height / 2) } });
    const src = s.find(x => x.display_id === String(d.id)) || (s.length === 1 ? s[0] : null);
    if (!src || src.thumbnail.isEmpty()) return null;
    const { width, height } = src.thumbnail.getSize();
    return { d: d.bounds, w: width, h: height, k: width / d.bounds.width, px: src.thumbnail.toBitmap() };   // BGRA
  }
  const couleur = (ph, x, y) => {
    const px = Math.min(ph.w - 1, Math.max(0, Math.round((x - ph.d.x) * ph.k))), py = Math.min(ph.h - 1, Math.max(0, Math.round((y - ph.d.y) * ph.k)));
    const i = (py * ph.w + px) * 4;
    return [ph.px[i + 2], ph.px[i + 1], ph.px[i]];
  };
  const ecart = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  // Les points de la fenêtre où la page ne dessine rien (288 points sur une grille) : là, on doit voir le bureau.
  async function pointsVides(w) {
    const b = w.getBounds(), grille = [];
    for (let i = 0; i < 48; i++) for (let j = 0; j < 6; j++) grille.push([Math.round((i + .5) * b.width / 48), Math.round((j + .5) * b.height / 6)]);
    let garde = grille;
    if (DECOUPE) garde = grille.filter(([x, y]) => !forme.some(r => x >= r.x - 6 && x < r.x + r.width + 6 && y >= r.y - 6 && y < r.y + r.height + 6));
    else {
      const c = await w.webContents.capturePage();
      if (!c.isEmpty()) {
        const z = c.getSize(), k = z.width / b.width, px = c.toBitmap();
        const vides = grille.filter(([x, y]) => px[(Math.min(z.height - 1, Math.round(y * k)) * z.width + Math.min(z.width - 1, Math.round(x * k))) * 4 + 3] <= 8);
        // si la capture n'a pas de couche transparente du tout, on garde toute la grille (Ramsès en occupe une infime partie)
        if (vides.length) garde = vides;
      }
    }
    return garde.map(([x, y]) => ({ x: b.x + x, y: b.y + y }));
  }
  // Le verdict : parmi les points où le bureau était visible avant (pas déjà presque noir), quelle part est devenue
  // d'une seule et même couleur une fois Ramsès affiché ? 60 % ou plus : c'est un fond plein (noir, le plus souvent).
  // 2.7.5 : ou bien voilée ? Un voile gris translucide laisse voir le bureau derrière : chaque point change, mais vers
  // une couleur différente (le blanc devient gris clair, le bleu bleu foncé), et le premier critère ne le voyait pas.
  // Un point est voilé quand ses trois canaux ont bougé dans le même sens (aucun dans l'autre) et de 6 niveaux en
  // moyenne au moins. 60 % des points voilés dans le même sens : un voile sur toute la bande, jugé comme un fond noir.
  function juger(pts, avant, apres) {
    if (!avant || !apres) return { verdict: 'indécis', raison: "pas d'image de l'écran" };
    const utiles = pts.filter(p => Math.max(...couleur(avant, p.x, p.y)) > 40);
    if (utiles.length < 40) return { verdict: 'indécis', raison: 'bureau trop sombre derrière Ramsès', points: utiles.length };
    const apr = utiles.map(p => couleur(apres, p.x, p.y)), chg = utiles.map((p, i) => ecart(couleur(avant, p.x, p.y), apr[i]) > 45);
    const freq = new Map();
    apr.forEach((c, i) => { if (chg[i]) { const k = c.map(v => v >> 4).join(); freq.set(k, (freq.get(k) || 0) + 1); } });
    let top = '', n = 0;
    for (const [k, v] of freq) if (v > n) { n = v; top = k; }
    const ref = top ? top.split(',').map(v => v * 16 + 8) : null;
    const part = ref ? apr.filter((c, i) => chg[i] && ecart(c, ref) <= 36).length / utiles.length : 0;
    const coul = ref ? '#' + ref.map(v => v.toString(16).padStart(2, '0')).join('') : '';
    if (part >= .6) return { verdict: 'noir', part: Math.round(part * 100), couleur: coul, points: utiles.length };
    const sens = [[], []];   // décalages moyens des points assombris, puis des points éclaircis
    utiles.forEach((p, i) => {
      const a = couleur(avant, p.x, p.y), c = apr[i], d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = (d[0] + d[1] + d[2]) / 3;
      if (Math.max(...d) <= 0 && m <= -6) sens[0].push(m);
      else if (Math.min(...d) >= 0 && m >= 6) sens[1].push(m);
    });
    const vo = sens[0].length >= sens[1].length ? sens[0] : sens[1], voile = vo.length / utiles.length;
    const delta = vo.length ? Math.round(vo.reduce((s, v) => s + v, 0) / vo.length) : 0;
    if (voile >= .6) return { verdict: 'noir', raison: 'voile sur toute la bande', voile: Math.round(voile * 100), delta, points: utiles.length };
    return { verdict: 'ok', part: Math.round(part * 100), couleur: coul, voile: Math.round(voile * 100), points: utiles.length };
  }
  async function controler(w, avant) {
    if (w.isDestroyed() || quitter) return;
    suivi.controle = Date.now();
    // 2.7.4 : en découpé, scène vide (fenêtre cachée) : rien à juger. Avant, le contrôle comparait deux images du
    // bureau seul et concluait « ok »
    let r = DECOUPE && invisible ? { verdict: 'indécis', raison: 'Ramsès caché pendant le contrôle' } : juger(await pointsVides(w), avant, await photoEcran(w));
    // fond plein trouvé : on le vérifie une seconde fois, Ramsès caché un court instant (une fenêtre sombre ouverte
    // au même moment ne doit pas suffire à changer l'affichage)
    if (r.verdict === 'noir' && !w.isDestroyed() && !quitter) {
      w.hide(); await attente(400);
      const avant2 = await photoEcran(w).catch(() => null);
      if (w.isDestroyed() || quitter) return;
      // 2.7.4 : remontrée par montrer() : la forme est redonnée juste après showInactive()
      montrer(w); await attente(900);
      const r2 = juger(await pointsVides(w), avant2, await photoEcran(w).catch(() => null));
      if (r2.verdict !== 'noir') r = { ...r2, verdict: r2.verdict === 'ok' ? 'ok' : 'indécis', premier: r.part != null ? r.part : r.voile };
    }
    if (noterControle(r)) return;
    // 2.7.2 : le contrôle n'a pas pu trancher (pas d'image de l'écran, ou bureau trop sombre derrière la bande) : sur
    // certains PC portables à deux cartes graphiques, l'image de l'écran sort toute noire ou vide. On demande alors, une
    // seule fois pour ce mode et cette version d'Electron, à la personne qui voit l'écran.
    if (r.verdict === 'indécis' && CHOIX === 'auto' && MODE !== 'decoupe') await demander(r);
    // en découpé, aucune transparence n'est utilisée : un fond plein y voudrait dire que Windows a refusé la découpe
    else if (r.verdict === 'noir' && MODE === 'decoupe') await signalerDecoupe();
  }
  // une question ou un message, une seule fois pour ce mode et cette version d'Electron
  function premiereFois(cle) {
    const c = lireConf(), a = lireAff(c), q = a.questions && typeof a.questions === 'object' ? a.questions : {};
    const k = `${cle} ${MODE} ${process.versions.electron}`;
    if (q[k]) return false;
    ecrireConf({ ...c, affichage: { ...a, questions: { ...q, [k]: new Date().toISOString() } } });
    return true;
  }
  async function demander(r) {
    if (!premiereFois('fond noir ?')) return;
    const { response } = await dialog.showMessageBox({
      type: 'question', title: NOM, buttons: ['Oui, il y a du noir', 'Non, tout va bien'], defaultId: 1, cancelId: 1, noLink: true,
      message: 'Voyez-vous un fond noir autour de Ramsès ?',
      detail: "Ramsès vient de s'installer en bas de l'écran, mais il n'a pas pu vérifier lui-même l'affichage" + (r.raison ? ` (${r.raison})` : '') + ".\n\nSi une bande ou un rectangle noir l'entoure, répondez « Oui » : il changera de façon de s'afficher, puis reviendra tout seul. Cette question n'est posée qu'une fois."
    });
    if (quitter) return;
    const c = lireConf(), a = lireAff(c), oui = response === 0, suivant = MODES[MODES.indexOf(MODE) + 1];
    const essais = { ...(a.electron === process.versions.electron ? a.essais || {} : {}), [MODE]: oui ? 'noir (vu à l\'écran)' : 'ok (vu à l\'écran)' };
    dernierControle = { ...(dernierControle || {}), verdict: oui ? 'noir' : 'ok', raison: `${r.raison || 'indécis'}, réponse à la question` };
    ecrireConf({ ...c, affichage: { ...a, choix: 'auto', mode: oui ? suivant : MODE, electron: process.versions.electron, essais, controle: dernierControle } });
    if (oui) relancer();
  }
  async function signalerDecoupe() {
    if (!premiereFois('découpé noir')) return;
    const { response } = await dialog.showMessageBox({
      type: 'warning', title: NOM, buttons: ['Copier le diagnostic', 'Fermer'], defaultId: 0, cancelId: 1, noLink: true,
      message: 'Ramsès voit encore un fond sombre autour de lui.',
      detail: "Les trois façons de l'afficher ont été essayées sur ce PC. « Copier le diagnostic » met dans le presse-papiers un court texte technique (versions, cartes graphiques, écran, sans rien de personnel) : collez-le dans un message à Alexis."
    });
    if (response === 0) copierDiagnostic().catch(() => {});
  }
  // pour les tests : refaire le contrôle maintenant (Ramsès caché un instant pour l'image « avant »)
  async function recontroler() {
    if (!vivante()) return null;
    const w = win;
    w.hide(); await attente(400);
    const avant = await photoEcran(w).catch(() => null);
    if (w.isDestroyed()) return null;
    montrer(w); await attente(1500);
    await controler(w, avant);
    return dernierControle;
  }
  const lireAff = c => c.affichage && typeof c.affichage === 'object' ? c.affichage : {};
  function noterControle(r) {
    const c = lireConf(), a = lireAff(c);
    const essais = a.electron === process.versions.electron ? { ...(a.essais || {}) } : {};
    if (r.verdict !== 'indécis') essais[MODE] = r.verdict;
    const suivant = MODES[MODES.indexOf(MODE) + 1];
    const changer = CHOIX === 'auto' && r.verdict === 'noir' && suivant;
    dernierControle = { ...r, mode: MODE, date: new Date().toISOString() };
    ecrireConf({ ...c, affichage: { ...a, choix: CHOIX, mode: changer ? suivant : MODE, electron: process.versions.electron, essais, controle: dernierControle } });
    if (changer) relancer();
    return !!changer;
  }
  let dernierControle = lireAff(CONF0).controle || null;
  function relancer() {
    // 2.7.4 : le verrou « une seule fois » est rendu avant de relancer. Sinon, la nouvelle application, lancée pendant
    // que celle-ci se ferme, pouvait le trouver encore pris et quitter aussitôt : plus de Ramsès après un changement
    // d'affichage (automatique, ou choisi dans le menu Affichage)
    app.releaseSingleInstanceLock();
    app.relaunch({ args: process.argv.slice(1).filter(a => !a.startsWith('--affichage=')) });
    quitter = true; app.quit();
  }
  // choisi à la main dans le menu Affichage ; « Automatique » efface les essais : Ramsès les refait
  function changerAffichage(m) {
    const c = lireConf(), a = lireAff(c);
    ecrireConf({ ...c, acceleration: undefined, affichage: m === 'auto' ? { choix: 'auto' } : { ...a, choix: m, mode: m } });
    relancer();
  }
  // « Il y a un fond noir autour de Ramsès » : ce mode ne va pas sur ce PC, on passe au suivant (du découpé, on revient au normal)
  function fondNoir() {
    const c = lireConf(), a = lireAff(c), m = MODES[(MODES.indexOf(MODE) + 1) % MODES.length];
    ecrireConf({ ...c, acceleration: undefined, affichage: { ...a, choix: m, mode: m, electron: process.versions.electron, essais: { ...(a.essais || {}), [MODE]: 'noir (signalé)' } } });
    relancer();
  }
  // Le diagnostic à copier : versions, mode, résultat du contrôle, cartes graphiques, écrans. Rien de personnel :
  // ni nom d'utilisateur, ni nom de l'ordinateur, ni chemin de dossier.
  const VENDEURS = { 0x10de: 'NVIDIA', 0x8086: 'Intel', 0x1002: 'AMD', 0x1414: 'Microsoft (logiciel)' };
  const hex = v => Number(v || 0).toString(16).padStart(4, '0');
  async function texteDiagnostic() {
    const a = lireAff(lireConf()), d = screen.getPrimaryDisplay(), tous = screen.getAllDisplays();
    let cartes = [];
    try { cartes = ((await app.getGPUInfo('basic')).gpuDevice || []).map(g => `${VENDEURS[g.vendorId] || 'autre'} (${hex(g.vendorId)}:${hex(g.deviceId)})${g.active ? ', utilisée' : ''}`); } catch (e) {}
    const st = app.getGPUFeatureStatus() || {}, ct = dernierControle;
    const date = x => new Date(x).toLocaleString('fr-FR');
    const sys = process.platform === 'win32' ? `Windows ${os.release()}${Number(os.release().split('.')[2]) >= 22000 ? ' (Windows 11)' : ''}` : `${process.platform} ${os.release()}`;
    const b = vivante() ? win.getBounds() : null;
    return [
      `${NOM} ${app.getVersion()} : diagnostic d'affichage du ${date(Date.now())}`,
      `Système : ${sys} (${process.arch}) ; Electron ${process.versions.electron}, Chromium ${process.versions.chrome}`,
      `Affichage choisi : ${CHOIX === 'auto' ? 'automatique' : NOMS_MODES[CHOIX]}${FORCE ? ' (donné au lancement)' : ''} ; en ce moment : ${NOMS_MODES[MODE]}`,
      `Essais : ${Object.entries(a.essais || {}).map(([m, v]) => `${m} = ${v}`).join(', ') || 'aucun'}`,
      ct ? `Dernier contrôle : ${ct.verdict}${ct.part != null ? `, ${ct.part} % des points vides d'une seule couleur${ct.couleur ? ' ' + ct.couleur : ''}` : ''}${ct.voile != null ? `, ${ct.voile} % des points vides voilés${ct.delta ? ` (${ct.delta < 0 ? '−' : '+'}${Math.abs(ct.delta)} niveaux en moyenne)` : ''}` : ''}${ct.points ? ` (${ct.points} points)` : ''}${ct.raison ? ` (${ct.raison})` : ''}, mode ${ct.mode}, le ${date(ct.date)}` : 'Dernier contrôle : aucun',
      `Carte graphique pour dessiner : ${app.isHardwareAccelerationEnabled() ? 'oui' : 'non'} ; composition : ${st.gpu_compositing || '?'}`,
      `Cartes graphiques : ${cartes.join(' ; ') || 'inconnues'}`,
      `Écrans : ${tous.length} ; principal ${d.size.width}×${d.size.height} à ${Math.round(d.scaleFactor * 100)} %, zone utile ${d.workArea.width}×${d.workArea.height}`,
      b ? `Fenêtre du chat : ${b.width}×${b.height} en (${b.x}, ${b.y})${DECOUPE ? `, découpée en ${forme.length} morceaux` : ''}` : 'Fenêtre du chat : absente',
      `Thème : ${nativeTheme.shouldUseDarkColors ? 'sombre' : 'clair'}${nativeTheme.shouldUseHighContrastColors ? ', contraste élevé' : ''}`
    ].join('\n');
  }
  async function copierDiagnostic() {
    clipboard.writeText(await texteDiagnostic());
    if (tray && process.platform === 'win32') tray.displayBalloon({ title: NOM, content: "Diagnostic d'affichage copié : collez-le dans un message (Ctrl+V)." });
  }
  // 2.7.3 : le repli près de l'horloge : transparent, découpé ou sans accélération GPU. Le choix est écrit dans
  // fenetre.json puis l'application se relance proprement (changerAffichage() : app.relaunch(), puis app.quit())
  const menuAffichage = () => ({ label: 'Affichage', submenu: [
    ...[['auto', 'Automatique : Ramsès choisit (conseillé)'], ...MENU_MODES].map(([m, label]) => ({ label,
      type: 'radio', checked: CHOIX === m, click: () => { if (m !== CHOIX) changerAffichage(m); } })),
    { type: 'separator' },
    { label: 'Il y a un fond noir autour de Ramsès', click: fondNoir },
    { label: "Copier le diagnostic d'affichage", click: () => { copierDiagnostic().catch(() => {}); } },
    { label: `En ce moment : ${NOMS_MODES[MODE]}`, enabled: false }
  ] });
  // pour les tests (tests/test-affichage.js)
  app.chatDeBureau = { texteDiagnostic, mode: MODE, choix: CHOIX, forme: () => forme, invisible: () => invisible, suivi: () => ({ perimees: suivi.perimees, vues: suivi.vues.slice(), premiere: suivi.premiere, controle: suivi.controle }), menuAffichage, recontroler, repeindre, retour: () => retour() };

  /* ---------- La fenêtre des réglages ---------- */
  function ouvrirReglages() {
    if (regVivante()) { if (reg.isMinimized()) reg.restore(); reg.show(); reg.focus(); return; }
    const wa = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
    const width = Math.min(1040, wa.width), height = Math.min(780, wa.height);
    const w = reg = new BrowserWindow({
      width, height, x: Math.round(wa.x + (wa.width - width) / 2), y: Math.round(wa.y + (wa.height - height) / 2),
      show: false, autoHideMenuBar: true, title: `${NOM} — réglages`, icon: ICONE, backgroundColor: '#fffaf0', webPreferences: prefs()
    });
    w.removeMenu();
    w.loadURL('chat://app/index.html?role=reglages');
    w.once('ready-to-show', () => { w.show(); w.focus(); });
    // fermer les réglages laisse Ramsès sur le bureau (et le remet s'il avait disparu)
    w.on('closed', () => { if (reg === w) reg = null; verifierChat(); });
    liens(w);
    w.webContents.on('render-process-gone', () => { if (!w.isDestroyed()) w.destroy(); });
  }
  // « Remettre Ramsès sur le bureau » : le chat revient dans son coin, et les réglages se ferment
  function retour() {
    verifierChat();
    // 2.7.4 : en découpé, la fenêtre cachée parce que la scène est vide est remontrée quand même : réduite à son point,
    // elle ne montre rien, et si la page s'était arrêtée fenêtre cachée (pas vu sous Linux, pas vérifié sous Windows),
    // elle repart et envoie la forme de Ramsès revenu
    if (DECOUPE && invisible && vivante()) { invisible = false; montrer(win); }
    if (vivante()) win.webContents.send('chat:retour');
    if (regVivante()) reg.close();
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
    menuAffichage(),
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
  const remettre = () => ({ label: 'Remettre Ramsès sur le bureau', click: retour });
  function menuParDefaut() {
    if (!tray) return;
    tray.setContextMenu(Menu.buildFromTemplate([remettre(), { label: 'Réglages et aperçu', click: ouvrirReglages }, ...fin()]));
  }

  /* ---------- Fonctions de bureau appelées par la page ---------- */
  const fen = e => BrowserWindow.fromWebContents(e.sender);
  ipcMain.handle('fenetre:options', e => ({ applied: deChat(e) ? OPTS_BUREAU : OPTS_FENETRE }));
  ipcMain.handle('fenetre:setOptions', (e, o) => {
    // 2.7.4 : en découpé, la page peut demander la bande avec transparent: false (c'est ce que dit getOptions()) : ce
    // n'est pas une demande de fenêtre ordinaire, les réglages ne s'ouvrent pas pour autant
    const veut = o && o.frame === false && (o.transparent || DECOUPE) ? 'bureau' : 'fenetre';
    if (deChat(e)) { if (veut === 'fenetre') ouvrirReglages(); return { applied: true }; }
    if (veut === 'bureau') { setTimeout(retour, 30); return { reloading: true }; }
    return { applied: true };
  });
  ipcMain.handle('fenetre:reglages', () => { ouvrirReglages(); });
  ipcMain.handle('fenetre:retour', () => { retour(); });
  // 2.2 : les réglages partagés entre la fenêtre du chat et celle des réglages : les champs changés dans l'une sont
  // envoyés aux autres, dans l'ordre d'arrivée (le stockage du navigateur seul en perdait quand les deux enregistraient ensemble)
  ipcMain.handle('reglages:partager', (e, d) => {
    if (typeof d !== 'string' || d.length > 2e6) return;
    for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && w.webContents !== e.sender) w.webContents.send('reglages:partage', d);
  });
  // 2.7 : en mode découpé, les clics passent d'eux-mêmes partout hors de la forme ; on ne touche pas aux styles de la fenêtre
  // (sous Windows, ignorer la souris rend une fenêtre « superposée » : à éviter pour une fenêtre opaque)
  ipcMain.handle('fenetre:ignorer', (e, ignorer, opts) => { const w = fen(e); if (w && !(DECOUPE && deChat(e))) w.setIgnoreMouseEvents(!!ignorer, opts && opts.forward ? { forward: true } : undefined); });
  // 2.7 : la forme de la fenêtre découpée, envoyée par la page : [x, y, largeur, hauteur, x, y, …] en pixels de la page.
  // 2.7.2 :
  // - les pixels de la page sont des pixels « logiques » (DIP), ceux qu'attend setShape : à 125 % ou 150 %, Windows les
  //   convertit lui-même en pixels de l'écran. Seul un zoom de la page (qui reste à 100 % ici) changerait l'échelle :
  //   on en tient compte quand même ;
  // - jamais de liste vide : Electron rendrait alors toute la fenêtre (un rectangle plein, opaque en découpé). Une
  //   région vide (rectangle de 0 × 0) n'est pas plus sûre : sous Windows, Chromium ne l'applique pas à une fenêtre
  //   qui n'a encore aucune région. On garde donc un seul point, dans le coin bas gauche de la bande ;
  // - chaque morceau est ramené dans la fenêtre.
  // 2.7.3 : revérifié pour 125 % et 150 % : la page n'utilise jamais devicePixelRatio pour la forme ; innerWidth et
  // innerHeight (× zoom) valent la largeur et la hauteur de la fenêtre en DIP (getBounds), et Chromium ne multiplie les
  // rectangles par l'échelle de l'écran qu'une fois (dans SetShape). Pas de double mise à l'échelle : la section 10 de
  // tests/test-affichage.js le contrôle à chaque version.
  ipcMain.handle('fenetre:forme', (e, r, vue) => {
    if (!DECOUPE || !deChat(e) || !Array.isArray(r)) return false;
    const w = fen(e); if (!w || w.isDestroyed()) return false;
    const b = w.getBounds(), z = w.webContents.getZoomFactor() || 1, f = [];
    // 2.7.3 : une forme partie de la page juste avant qu'elle ne voie sa nouvelle taille parle de l'ancienne : dans la
    // seconde qui suit un changement de taille, elle est laissée de côté (la page envoie la bonne au cycle suivant).
    // Au-delà, toute forme est prise, même d'une taille qui ne correspond pas : jamais de Ramsès invisible pour de bon.
    // 2.7.4 : tolérance portée de 2 à 6 px : à 125 % ou 150 %, la taille vue par la page et celle de la fenêtre peuvent
    // différer de 2 à 4 px d'arrondi, et une forme juste était laissée de côté
    if (vue && vue.w > 0 && vue.h > 0 && Date.now() - tailleChangee < 1000 && (Math.abs(vue.w * z - b.width) > 6 || Math.abs(vue.h * z - b.height) > 6)) { suivi.perimees++; return false; }
    // 2.7.3 : 4 000 rectangles au plus (1 500 avant) : les dessins sont lus par bandes d'environ 1 px
    for (let i = 0; i + 3 < r.length && f.length < 4000; i += 4) {
      const v = r.slice(i, i + 4).map(Number);
      if (!v.every(Number.isFinite)) continue;
      const x0 = Math.max(0, Math.floor(v[0] * z)), y0 = Math.max(0, Math.floor(v[1] * z));
      const x1 = Math.min(b.width, Math.ceil((v[0] + v[2]) * z)), y1 = Math.min(b.height, Math.ceil((v[1] + v[3]) * z));
      if (x1 > x0 && y1 > y0) f.push({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 });
    }
    // Scène vide (Ramsès caché par Alt+Maj+C, hors de l'écran, entre deux tenues) : la fenêtre est cachée (hide()), en
    // plus du point unique ; elle revient dès qu'une vraie forme arrive : forme posée, fenêtre montrée sans prendre le
    // premier plan, forme posée encore (montrer()).
    // 2.7.4 : plus jamais setOpacity() sur la fenêtre du chat (2.7.3 : opacité 0 puis 1). Sous Windows, setOpacity()
    // rend la fenêtre « superposée » (WS_EX_LAYERED) pour toujours, ce qui se marie mal avec la découpe (SetWindowRgn) :
    // découpe perdue ou fond plein possibles. hide() et showInactive() ne changent pas le style de la fenêtre.
    // La page continue de tourner fenêtre cachée (backgroundThrottling: false) : elle envoie la forme de Ramsès revenu.
    const vide = !f.length;
    forme = vide ? [UN_POINT(b.height)] : f;
    if (vide) {
      if (!invisible) { w.hide(); invisible = true; }
      w.setShape(forme);
    } else if (invisible) { invisible = false; montrer(w); }
    else w.setShape(forme);
    suivi.vues.push({ t: Date.now(), h: vue ? Math.round(vue.h * z) : null, bh: b.height }); if (suivi.vues.length > 40) suivi.vues.shift();
    if (!vide && !formeRecue) { formeRecue = true; suivi.premiere = Date.now(); if (apresForme) apresForme(); }
    if (attenteForme) { clearTimeout(attenteForme); attenteForme = null; }
    return true;
  });
  ipcMain.handle('fenetre:bornes', e => { const w = fen(e); return w ? w.getBounds() : null; });
  // 2.7.3 : en découpé, quand la bande change de taille (elle grandit vers le haut pour l'arbre à chat, Ramsès porté,
  // le rappel de pause, puis redescend), la forme en place parle de l'ancienne taille : Windows la garde collée au coin
  // haut gauche de la fenêtre, alors que tout le dessin de la page descend de ce que la fenêtre a grandi, et l'image de
  // la page met une ou deux images à suivre. Le temps que la page envoie la forme à la nouvelle taille (elle le fait au
  // premier cycle qui la voit), il ne reste qu'un point : ni gris ni noir, Ramsès disparaît au pire un instant. Si la
  // page n'a rien envoyé au bout de 400 ms, l'ancienne forme revient, descendue de ce que la fenêtre a grandi.
  // 2.7.4 : le point est posé deux fois : dans les anciennes bornes avant setBounds() (pointAvantTaille), puis dans
  // les nouvelles juste après (pointApresTaille), comme demandé : Windows ne se retrouve jamais avec une forme de
  // l'ancienne taille sur la nouvelle. La fenêtre n'est pas cachée pour autant : un hide()/showInactive() à chaque
  // geste (arbre à chat, Ramsès porté, rappel de pause) ferait clignoter la bande et la ferait repasser au premier plan.
  function pointAvantTaille(w, avant) {
    const ancienne = forme.length === 1 && forme[0].width === 1 ? null : forme;
    tailleChangee = Date.now();
    forme = [UN_POINT(avant.height)];
    w.setShape(forme);
    return ancienne;
  }
  function pointApresTaille(w, avant, ancienne) {
    forme = [UN_POINT(w.getBounds().height)];
    w.setShape(forme);
    clearTimeout(attenteForme);
    attenteForme = setTimeout(() => {
      attenteForme = null;
      if (w.isDestroyed() || !ancienne || invisible) return;
      const b = w.getBounds(), dy = b.height - avant.height, f = [];
      for (const q of ancienne) {
        const y0 = Math.max(0, q.y + dy), y1 = Math.min(b.height, q.y + q.height + dy), x1 = Math.min(b.width, q.x + q.width);
        if (y1 > y0 && x1 > q.x) f.push({ x: q.x, y: y0, width: x1 - q.x, height: y1 - y0 });
      }
      if (!f.length) return;
      forme = f; w.setShape(forme);
    }, 400);
  }
  // 2.7.4 : sous Windows à 125 % ou 150 %, setBounds() sur une fenêtre non redimensionnable (resizable: false) peut
  // dériver de quelques pixels ou garder l'ancienne taille (bogue connu d'Electron) : la fenêtre du chat est rendue
  // redimensionnable le temps de poser ses bornes, et seulement elle
  function poserBornes(w, r) {
    w.setResizable(true);
    try { w.setBounds(r); } finally { w.setResizable(false); }
  }
  ipcMain.handle('fenetre:setBornes', (e, b) => {
    const w = fen(e); if (!w) return null;
    const r = { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) };
    if (!deChat(e)) { w.setBounds(r); return w.getBounds(); }
    const avant = w.getBounds(), change = DECOUPE && (avant.width !== r.width || avant.height !== r.height);
    const ancienne = change ? pointAvantTaille(w, avant) : null;
    poserBornes(w, r);
    if (change) pointApresTaille(w, avant, ancienne);
    // la bande au-dessus de la barre des tâches est gardée ; pas la fenêtre agrandie le temps d'un geste (temp)
    if (!b.temp) ecrireConf({ ...lireConf(), bornes: w.getBounds() });
    return w.getBounds();
  });
  ipcMain.handle('fenetre:placer', (e, o) => {
    const w = fen(e); if (!w || deChat(e)) return;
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
    if (!tray || !deChat(e)) return;   // le menu près de l'horloge est celui du chat
    if (o.icon) { const im = nativeImage.createFromDataURL(o.icon); if (!im.isEmpty()) tray.setImage(im); }
    if (o.toolTip) tray.setToolTip(`${NOM} — ${o.toolTip}`);
    tray.setContextMenu(Menu.buildFromTemplate([remettre(), { type: 'separator' }, ...traduire(o.menu, e.sender), ...fin()]));
  });
  ipcMain.handle('raccourci:ajouter', (e, acc) => {
    if (!deChat(e)) return false;
    const wc = e.sender;
    try { return globalShortcut.register(acc, () => { if (!wc.isDestroyed()) wc.send('raccourci', acc); }); } catch (err) { return false; }
  });
  ipcMain.handle('raccourci:retirer', e => { if (deChat(e)) globalShortcut.unregisterAll(); });
  ipcMain.handle('app:icone', (e, url) => {
    const w = fen(e); if (!w || deChat(e)) return;
    const im = nativeImage.createFromDataURL(url); if (!im.isEmpty()) w.setIcon(im);
  });

  /* ---------- Démarrage ---------- */
  // relancer l'application : Ramsès revient dans son coin (et les réglages ouverts passent devant)
  app.on('second-instance', (ev, argv) => {
    // 2.7.2 : relancée avec un mode (raccourci « si fond noir ») alors qu'elle tournait déjà : on passe à ce mode
    const m = modeDonne(argv);
    if (m && m !== CHOIX) return changerAffichage(m);
    verifierChat();
    if (vivante()) win.webContents.send('chat:retour');
    if (regVivante()) { if (reg.isMinimized()) reg.restore(); reg.show(); reg.focus(); }
  });
  app.on('window-all-closed', () => { if (quitter) app.quit(); });
  app.on('before-quit', () => { quitter = true; });
  app.on('will-quit', () => globalShortcut.unregisterAll());

  app.whenReady().then(() => {
    // 2.7.2 : un mode donné au lancement est gardé (comme un choix du menu Affichage) : le raccourci « si fond noir »
    // n'a besoin de servir qu'une fois
    if (FORCE) { const c = lireConf(), a = lireAff(c); ecrireConf({ ...c, acceleration: undefined, affichage: FORCE === 'auto' ? { choix: 'auto' } : { ...a, choix: FORCE, mode: FORCE } }); }
    // 2.7 : pas de correcteur d'orthographe : sinon Chromium télécharge un dictionnaire sur Internet au lancement
    // (redirector.gvt1.com), et l'application ne doit jamais se connecter
    try { session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.setSpellCheckerLanguages([]); } catch (e) {}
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
    tray = new Tray(nativeImage.createFromPath(ICONE_TRAY));
    tray.setToolTip(NOM);
    tray.on('click', () => tray.popUpContextMenu());
    win = creerChat();   // 2.0 : au lancement, Ramsès est toujours sur le bureau
    menuParDefaut();
    screen.on('display-metrics-changed', () => { if (vivante()) win.webContents.send('ecran:change'); repeindre(); });
    // 2.7.2 : après une veille, un verrouillage ou un changement d'écran, Windows peut rendre une fenêtre transparente
    // toute noire tant qu'elle n'est pas redessinée. On remet le fond (et la découpe) et on redessine la bande.
    for (const ev of ['resume', 'unlock-screen']) powerMonitor.on(ev, repeindre);
  });
}
