// Robustesse de la page : dates particulières, thème à contraste élevé, et toutes les scènes de toutes les tenues,
// lancées l'une après l'autre (chacune interrompt la précédente). Aucune erreur, aucune image manquante.
// Usage : python3 -m http.server 8766 dans page/, puis node tests/test-robustesse.js
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8766/index.html';
// fichiers sondés exprès (dessins attendus) : leur absence est normale
const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte|grimpe-\d)\.png|\/perso\/phrases\.json/;
let echecs = 0;
const bilan = (nom, err) => { console.log(nom, err.length ? 'ÉCHEC' : 'OK', err.length ? JSON.stringify(err.slice(0, 8)) : ''); if (err.length) echecs++; };

async function page(b, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: opts.sombre ? 'dark' : 'light', forcedColors: opts.contraste ? 'active' : 'none' });
  const pg = await ctx.newPage();
  const err = [];
  pg.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push(m.text() + ' ' + (m.location().url || '')); });
  pg.on('pageerror', e => err.push(String(e)));
  pg.on('response', r => { if (r.status() >= 400 && !SONDE.test(r.url())) err.push(r.status() + ' ' + r.url()); });
  pg.on('requestfailed', r => { if (!SONDE.test(r.url())) err.push('échec ' + r.url()); });
  if (opts.date) await pg.clock.setFixedTime(opts.date);
  if (opts.etat) await pg.addInitScript(e => { if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', e); }, JSON.stringify(opts.etat));
  await pg.goto(URL); await pg.waitForTimeout(4000);
  return { ctx, pg, err };
}
const essayer = async (pg, sel, ms) => { const n = await pg.locator(sel).count(); for (let i = 0; i < n; i++) { await pg.locator(sel).nth(i).click().catch(() => {}); await pg.waitForTimeout(ms); } return n; };

(async () => {
  const b = await chromium.launch();

  // 1. dates particulières : veille et jour de Noël, Saint-Sylvestre puis minuit passé, Saint-Valentin, été, pleine nuit
  for (const [nom, d, apres] of [
    ['24 décembre, 21 h 30', '2026-12-24T21:30:00', null],
    ['25 décembre, 10 h', '2026-12-25T10:00:00', null],
    ['31 décembre, 23 h 59, puis minuit passé', '2026-12-31T23:59:30', '2027-01-01T00:00:40'],
    ['14 février, midi', '2027-02-14T12:00:00', null],
    ['15 juillet, 15 h', '2027-07-15T15:00:00', null],
    ['10 mars, 3 h 30 du matin', '2027-03-10T03:30:00', null],
  ]) {
    const { ctx, pg, err } = await page(b, { date: d, etat: { lues: 4, cadeauJour: '', album: { amour: 1, avent1: 1 } } });
    await essayer(pg, '#reactions button[data-r]', 700);
    if (apres) { await pg.clock.setFixedTime(apres); await pg.waitForTimeout(3000); await essayer(pg, '#reactions button[data-r]', 400); }
    await pg.waitForTimeout(3000);
    const album = await pg.evaluate(() => document.querySelectorAll('#album .case').length);
    if (!album) err.push('album vide');
    bilan(`date ${nom} (${album} cases d'album)`, err);
    await ctx.close();
  }

  // 2. thème à contraste élevé de Windows, et thème sombre
  for (const [nom, o] of [['contraste élevé', { contraste: true }], ['thème sombre', { sombre: true }]]) {
    const { ctx, pg, err } = await page(b, o);
    await essayer(pg, '#transitions button[data-d]', 900);
    const chat = await pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return e && e.naturalWidth > 0 && e.getBoundingClientRect().width > 40; });
    if (!chat) err.push('chat invisible');
    await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/robustesse-${o.contraste ? 'contraste' : 'sombre'}.png` });
    bilan(nom, err);
    await ctx.close();
  }

  // 3. toutes les tenues : chaque démo et chaque réaction « Essayer », l'une après l'autre
  for (const tenue of ['naturel', 'astronaute', 'requin', 'dino', 'sorcier', 'roi']) {
    const { ctx, pg, err } = await page(b, { etat: { lues: 4, tenue } });
    const nd = await essayer(pg, '#transitions button[data-d]', tenue === 'naturel' ? 2500 : 1500);
    const nr = await essayer(pg, '#reactions button[data-r]', tenue === 'naturel' ? 2500 : 1200);
    await pg.waitForTimeout(8000);   // il finit ce qu'il fait
    const etat = await pg.evaluate(() => ({ tenue: JSON.parse(localStorage.getItem('chat-bureau')).tenue, noeuds: document.getElementsByTagName('*').length, visible: !![...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1' && e.naturalWidth > 0) }));
    if (!etat.visible) err.push('plus de chat visible');
    bilan(`tenue ${tenue} : ${nd} démos et ${nr} réactions (${etat.noeuds} éléments, porte ${etat.tenue})`, err);
    await ctx.close();
  }
  await b.close();
  console.log(echecs ? `${echecs} ÉCHEC(S)` : 'robustesse : tout est OK');
  if (echecs) process.exit(1);
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
