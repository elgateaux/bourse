'use strict';
/* Pont entre la page et Electron : la page appelle window.claude.use('desktop') comme dans l'application
   Claude, et reçoit ici les mêmes fonctions, réalisées par main.js. */
const { contextBridge, ipcRenderer } = require('electron');

// Premier lancement : le chat s'installe directement sur le bureau, sans passer par la page de réglages.
try {
  if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', JSON.stringify({ mode: 'bureau' }));
} catch (e) {}

const appel = (canal, ...args) => ipcRenderer.invoke(canal, ...args);
const OK = { overlay: 'granted', 'menu-bar': 'granted', shortcuts: 'granted' };

// Les menus contiennent des fonctions : on les remplace par des numéros, et main.js renvoie le numéro cliqué.
const clics = { tray: new Map(), popup: new Map() };
let n = 0;
function serialiser(items, table) {
  return (items || []).map(it => {
    const o = {};
    for (const k of ['label', 'type', 'checked', 'enabled']) if (it[k] !== undefined) o[k] = it[k];
    if (typeof it.click === 'function') { o.id = ++n; table.set(o.id, it.click); }
    if (Array.isArray(it.submenu)) o.submenu = serialiser(it.submenu, table);
    return o;
  });
}
ipcRenderer.on('menu:clic', (e, id) => { const f = clics.popup.get(id) || clics.tray.get(id); if (f) f(); });

const raccourcis = new Map();
ipcRenderer.on('raccourci', (e, acc) => { const f = raccourcis.get(acc); if (f) f(); });
// Résolution ou écran changés : la page recalcule sa place au prochain passage (elle le fait aussi toutes les 30 s).
ipcRenderer.on('ecran:change', () => window.dispatchEvent(new Event('resize')));
// « Remettre Ramsès sur le bureau » (menu près de l'horloge, réglages, relance de l'application)
ipcRenderer.on('chat:retour', () => window.dispatchEvent(new Event('chat-retour')));
// 2.2 : les réglages changés dans l'autre fenêtre (chat du bureau ou réglages), envoyés champ par champ (texte JSON)
ipcRenderer.on('reglages:partage', (e, d) => { if (typeof d === 'string') window.dispatchEvent(new CustomEvent('chat-partage', { detail: d })); });

const D = {
  window: {
    getOptions: () => appel('fenetre:options'),
    setOptions: o => appel('fenetre:setOptions', o),
    setIgnoreMouseEvents: (ignorer, opts) => appel('fenetre:ignorer', ignorer, opts ? { forward: !!opts.forward } : undefined),
    getBounds: () => appel('fenetre:bornes'),
    setBounds: b => appel('fenetre:setBornes', { x: b.x, y: b.y, width: b.width, height: b.height, temp: !!b.temp }),
    place: o => appel('fenetre:placer', { width: o && o.width, height: o && o.height }),
    // 2.0 : les réglages s'ouvrent dans une fenêtre à part ; « retour » remet Ramsès dans son coin et les ferme
    reglages: () => appel('fenetre:reglages'),
    retour: () => appel('fenetre:retour'),
    // 2.2 : envoie à l'autre fenêtre les champs de réglages changés ici (texte JSON)
    partager: d => appel('reglages:partager', String(d)),
    // 2.7 : la forme de la fenêtre découpée (affichage « découpé » seulement) : [x, y, largeur, hauteur, …]
    // 2.7.3 : avec la taille de la page pour laquelle elle a été calculée ({ w, h }, en pixels de la page)
    setShape: (r, vue) => appel('fenetre:forme', Array.isArray(r) ? r.slice(0, 16000) : [],
      vue && typeof vue === 'object' ? { w: Number(vue.w) || 0, h: Number(vue.h) || 0 } : null)
  },
  screen: {
    getAllDisplays: () => appel('ecran:tous'),
    getCursorScreenPoint: () => appel('ecran:curseur')
  },
  Menu: {
    popup: items => { clics.popup.clear(); return appel('menu:popup', serialiser(items, clics.popup)); }
  },
  tray: {
    set: o => { clics.tray.clear(); return appel('tray:set', { icon: o.icon, toolTip: o.toolTip, menu: serialiser(o.menu, clics.tray) }); }
  },
  globalShortcut: {
    register: (acc, f) => { raccourcis.set(acc, f); return appel('raccourci:ajouter', acc); },
    unregisterAll: () => { raccourcis.clear(); return appel('raccourci:retirer'); }
  },
  permissions: {
    state: async () => OK,
    request: async () => OK,
    manage: async () => {}
  },
  app: { dock: { setIcon: url => appel('app:icone', url) } }
};

contextBridge.exposeInMainWorld('claude', {
  use: async nom => { if (nom === 'desktop') return D; throw new Error('indisponible'); }
});
