// 2.0 : stickers par terre (paquet, trouvaille), arbre à chat, lancer de la souris, chat porté puis lâché.
// À lancer avec la page servie sur http://127.0.0.1:8766/ (python3 -m http.server 8766, dans page/).
const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte|grimpe-\d)\.png/;
  const err = []; pg.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push(m.text() + ' ' + (m.location().url || '')); }); pg.on('pageerror', e => err.push(String(e)));
  await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(3500);
  const shot = n => pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/v20-${n}.png` });
  const ligne = async q => { const i = await pg.evaluate(q => [...document.querySelectorAll('#reactions tr')].findIndex(t => t.textContent.includes(q)), q); if (i < 0) throw new Error('ligne absente : ' + q); await pg.locator('#reactions tr').nth(i).locator('button').click(); };
  const cap = () => pg.evaluate(() => document.querySelector('#cap').textContent);
  const R = () => pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau') || '{}'));
  const terre = () => pg.evaluate(() => { const sc = document.querySelector('#scene') || document.querySelector('#apercu'), sr = sc.getBoundingClientRect(); return [...document.querySelectorAll('img.objet.parterre')].map(e => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left - sr.left), r: Math.round(r.right - sr.left), bas: Math.round(sr.bottom - r.bottom), h: Math.round(r.height), op: getComputedStyle(e).opacity, neuf: e.classList.contains('neuf') }; }); });
  const larg = await pg.evaluate(() => (document.querySelector('#scene') || document.querySelector('#apercu')).getBoundingClientRect().width);
  const ok = (c, t) => console.log(c ? 'OK    ' : 'ÉCHEC ', t);

  // 1. Le paquet du jour : les stickers atterrissent par terre, près de son coin ; l'album ne change qu'au clic
  const album0 = Object.keys((await R()).album || {}).length;
  await ligne('Une fois par jour');
  let t = Date.now(), n = 0;
  while (Date.now() - t < 30000) { n = (await terre()).length; if (n >= 3 && /carton|attendent/.test(await cap())) break; await pg.waitForTimeout(300); }
  await pg.waitForTimeout(1500);
  let st = await terre(); await shot('paquet');
  console.log('par terre :', JSON.stringify(st));
  ok(st.length >= 3 && st.length <= 5, `paquet : ${st.length} stickers par terre`);
  ok(st.every(s => s.bas >= -2 && s.bas < 40 && s.l >= -2 && s.r <= larg + 2), 'paquet : tous au sol, dans la scène');
  ok(Object.keys((await R()).album || {}).length === album0, 'paquet : l\'album attend les clics');
  ok(!(await pg.evaluate(() => document.querySelectorAll('.colle').length)), 'paquet : plus rien collé au milieu de l\'écran');
  // un clic sur un sticker par terre : il rejoint l'album
  await pg.waitForTimeout(9000);
  const avant = (await R()).parTerre.length;
  await pg.locator('img.objet.parterre').first().click({ force: true }); await pg.waitForTimeout(900);
  const r1 = await R();
  ok(r1.parTerre.length === avant - 1 && Object.keys(r1.album).length > album0, `clic : ${avant} → ${r1.parTerre.length} par terre, album ${album0} → ${Object.keys(r1.album).length}`);
  console.log('   ', await cap());

  // 2. Une trouvaille : il sort par le bord de son coin, revient le sticker dans la gueule, le pose par terre
  await pg.waitForTimeout(4000);
  const n0 = (await terre()).length;
  await ligne('Toutes les 45 min');
  let gueule = false; t = Date.now();
  while (Date.now() - t < 30000) {
    const g = await pg.evaluate(() => { const b = document.querySelector('#bouche'); return !b.hidden && b.getAttribute('src').startsWith('data:image/png'); });
    if (g && !gueule) { gueule = true; await shot('trouvaille-gueule'); }
    if ((await terre()).length > n0) break;
    await pg.waitForTimeout(150);
  }
  await pg.waitForTimeout(1200); await shot('trouvaille-pose');
  ok(gueule, 'trouvaille : le sticker dans sa gueule');
  ok((await terre()).length === n0 + 1, `trouvaille : posé par terre (${n0} → ${(await terre()).length})`);
  console.log('   ', await cap());

  // 3. L'arbre à chat (2.1, planches griffe, grimpe, sieste, jouet, descente) : il se fait les griffes, grimpe au panier,
  // redescend sur le plateau, joue avec la souris suspendue, s'endort ; un clic le réveille ; il redescend à reculons,
  // s'assoit au pied, et l'arbre s'en va. arbreChoix fixe le chemin (sinon tiré au sort).
  await pg.waitForTimeout(4000);
  await pg.evaluate(() => { window.arbreChoix = { r: .3, jeu: true, dodo: true }; });
  await ligne('Son arbre à chat');
  const vus = []; t = Date.now();
  const img = () => pg.evaluate(() => {
    const n = e => e.getAttribute('src').replace(/.*img\//, '').replace('.png', ''), ob = [...document.querySelectorAll('img.objet')].filter(e => /arbre-/.test(e.getAttribute('src')));
    const c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1');
    return (ob.length ? ob.map(e => n(e) + (e.style.visibility === 'hidden' ? '(caché)' : '')).join('+') : '-') + ' | ' + (c && document.querySelector('#chat').style.visibility !== 'hidden' ? n(c) : 'caché');
  });
  while (Date.now() - t < 60000) { const v = await img(); if (v !== vus[vus.length - 1]) vus.push(v); if (v.includes('arbre-sieste-4 ')) break; await pg.waitForTimeout(50); }
  console.log(vus.filter(v => !/naturel-4t/.test(v)).join('\n'));
  await pg.waitForTimeout(1200); await shot('arbre-dort');
  const a = n => vus.some(v => v.includes('arbre-' + n + ' '));
  ok(['griffe-1', 'griffe-2', 'griffe-3', 'griffe-4', 'grimpe-1', 'grimpe-4', 'descente-1', 'descente-3', 'jouet-1', 'jouet-3', 'jouet-4', 'sieste-3', 'sieste-4'].every(a), 'arbre : griffes, escalade, panier, plateau, souris, sieste');
  ok(vus.filter(v => /arbre-jouet-[234] /.test(v)).every(v => v.startsWith('arbre-sans-oiseau')) && vus.filter(v => /arbre-(griffe|sieste|jouet-1)/.test(v)).every(v => v.startsWith('arbre-souris')), 'arbre : la souris pend sous le plateau, sauf quand il la tient');
  ok(vus.filter(v => /\| caché/.test(v)).every(v => /arbre-[a-z]+-\d /.test(v)) && vus.filter(v => /arbre-[a-z]+-\d /.test(v)).every(v => v.endsWith('caché')), 'arbre : un seul Ramsès à la fois (dessin de la planche ou dessin habituel)');
  const ht = await pg.evaluate(() => { const a = [...document.querySelectorAll('img.objet')].find(e => /arbre-souris/.test(e.getAttribute('src'))), s = (document.querySelector('#scene') || document.querySelector('#apercu')).getBoundingClientRect(), r = a.getBoundingClientRect(); return { haut: Math.round(r.top - s.top), bas: Math.round(s.bottom - r.bottom), l: Math.round(r.left - s.left), r: Math.round(s.right - r.right) }; });
  ok(ht.haut >= 0 && ht.l >= 0 && ht.r >= 0, 'arbre : entièrement visible ' + JSON.stringify(ht));
  await pg.evaluate(() => [...document.querySelectorAll('img.objet')].find(e => /arbre-sieste-4/.test(e.getAttribute('src'))).click());
  const vus2 = []; t = Date.now();
  while (Date.now() - t < 30000) { const v = await img(); if (v !== vus2[vus2.length - 1]) vus2.push(v); if (v.startsWith('-') && !v.includes('caché')) break; await pg.waitForTimeout(50); }
  console.log(vus2.join('\n'));
  ok(vus2.some(v => v.includes('arbre-sieste-1 ')) && vus2.some(v => v.includes('arbre-griffe-4 ')) && /^- \| naturel-assis/.test(vus2[vus2.length - 1]), 'arbre : réveillé, il redescend à reculons, s\'assoit au pied, et l\'arbre s\'en va');
  await pg.evaluate(() => { delete window.arbreChoix; });
  await pg.waitForTimeout(1500); await shot('arbre-fin');

  // 4. Lancer la souris : il la rapporte (rappel), on la lance, il court la chercher, bondit, la promène, lui saute dessus
  await pg.waitForTimeout(3000);
  await ligne("Une heure d'activité");
  t = Date.now(); let m = null;
  while (Date.now() - t < 25000) { m = await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet && e.isConnected && getComputedStyle(e).visibility !== 'hidden'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); if (m && /lancez-la/.test(await cap())) break; await pg.waitForTimeout(300); }
  ok(!!m, 'souris : rapportée et lançable');
  await pg.waitForTimeout(2500);
  m = await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const sc = await pg.evaluate(() => { const r = (document.querySelector('#scene') || document.querySelector('#apercu')).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
  const cx = (sc.l + sc.r) / 2, dirL = m.x > cx ? -1 : 1;
  await pg.mouse.move(m.x, m.y); await pg.mouse.down();
  for (let i = 1; i <= 8; i++) { await pg.mouse.move(m.x + dirL * i * 22, m.y - i * 16); await pg.waitForTimeout(16); }
  await pg.mouse.up();
  const traj = []; t = Date.now();
  while (Date.now() - t < 2500) { traj.push(await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet); return e ? [Math.round(parseFloat(e.style.left)), Math.round(parseFloat(e.style.bottom) || 0)] : null; })); await pg.waitForTimeout(50); }
  console.log('trajectoire :', traj.filter((p, i) => i % 3 === 0).map(p => p && p.join(',')).join(' '));
  const hautMax = Math.max(...traj.filter(Boolean).map(p => p[1])), fin = traj[traj.length - 1];
  ok(hautMax > 40 && fin && fin[1] === 0, `souris : elle monte (${hautMax} px), retombe et s'arrête au sol`);
  const etapes = []; t = Date.now();
  while (Date.now() - t < 26000) {
    const v = await pg.evaluate(() => { const c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'), b = document.querySelector('#bouche'); return (c ? c.getAttribute('src').replace(/.*img\//, '').replace('.png', '') : '?') + (b.hidden ? '' : ' +gueule'); });
    if (v !== etapes[etapes.length - 1]) etapes.push(v);
    if (etapes.length > 3 && /Relancez-la/.test(await cap())) break;
    await pg.waitForTimeout(50);
  }
  console.log(etapes.join(' → '));
  ok(etapes.some(v => /attaque|pain/.test(v)) && etapes.some(v => /bond/.test(v)) && etapes.some(v => /gueule/.test(v)), 'souris : accroupi, bond, dans la gueule');
  ok(/Relancez-la/.test(await cap()), 'souris : la scène finit ; ' + await cap());
  const reste = await pg.evaluate(() => { const e = [...document.querySelectorAll('img.objet')].find(e => e.jouet); return e && getComputedStyle(e).visibility !== 'hidden' && parseFloat(e.style.bottom || 0) === 0; });
  ok(reste, 'souris : elle reste par terre, relançable');
  await shot('souris-fin');

  // 5. Porté puis lâché : jamais penché, jamais figé
  await pg.waitForTimeout(2500);
  const c = await pg.evaluate(() => { const r = document.querySelector('#chat').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .6 }; });
  await pg.mouse.move(c.x, c.y); await pg.mouse.down();
  for (let i = 1; i <= 12; i++) { await pg.mouse.move(c.x + Math.sin(i) * 60, c.y - i * 12); await pg.waitForTimeout(30); }
  await pg.mouse.up(); await pg.waitForTimeout(3500);
  const apres = await pg.evaluate(() => { const fx = document.querySelector('#fx'), mv = document.querySelector('#mv'); return { fx: fx ? fx.style.transform + '|' + fx.style.rotate : '', mv: mv ? mv.style.transform : '', anims: fx ? fx.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSAnimation)).length : 0 }; });
  ok(!/rotate\((?!0deg)/.test(apres.fx) && !apres.mv, 'lâché : plus penché ' + JSON.stringify(apres));

  ok(!err.length, 'aucune erreur ' + err.slice(0, 5).join(' / '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
