// 2.0 : stickers par terre (stickers du jour, trouvaille), arbre à chat, lancer de la souris, chat porté puis lâché.
// À lancer avec la page servie sur http://127.0.0.1:8766/ (python3 -m http.server 8766, dans page/).
const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte)\.png/;
  const err = []; pg.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push(m.text() + ' ' + (m.location().url || '')); }); pg.on('pageerror', e => err.push(String(e)));
  await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(3500);
  const shot = n => pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/v20-${n}.png` });
  const ligne = async q => { const i = await pg.evaluate(q => [...document.querySelectorAll('#reactions tr')].findIndex(t => t.textContent.includes(q)), q); if (i < 0) throw new Error('ligne absente : ' + q); await pg.locator('#reactions tr').nth(i).locator('button').click(); };
  const cap = () => pg.evaluate(() => document.querySelector('#cap').textContent);
  const R = () => pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau') || '{}'));
  const terre = () => pg.evaluate(() => { const sc = document.querySelector('#scene') || document.querySelector('#apercu'), sr = sc.getBoundingClientRect(); return [...document.querySelectorAll('img.objet.parterre')].map(e => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left - sr.left), r: Math.round(r.right - sr.left), bas: Math.round(sr.bottom - r.bottom), h: Math.round(r.height), op: getComputedStyle(e).opacity, neuf: e.classList.contains('neuf') }; }); });
  const larg = await pg.evaluate(() => (document.querySelector('#scene') || document.querySelector('#apercu')).getBoundingClientRect().width);
  const ok = (c, t) => console.log(c ? 'OK    ' : 'ÉCHEC ', t);

  // 1. 2.4 : les stickers du jour, un par un : Ramsès apporte chacun dans sa gueule et le pose par terre, près de son coin ;
  // l'album ne change qu'au clic (plus de paquet dont tous les stickers jaillissent d'un coup)
  const album0 = Object.keys((await R()).album || {}).length; let t = 0;
  const jour = async () => ((await R()).duJour || []).length, j0 = await jour();
  ok(j0 >= 3 && !(await terre()).length, `au lancement : ${j0} stickers du jour en attente, aucun par terre`);
  let st = [];
  for (let i = 0; i < 2; i++) {
    const n0 = (await terre()).length; await ligne('Plusieurs fois par jour');
    const t = Date.now(); let saut = false;
    while (Date.now() - t < 30000) { const n = (await terre()).length; if (n > n0 + 1) saut = true; if (n > n0 && /posé .* par terre/.test(await cap())) break; await pg.waitForTimeout(300); }
    await pg.waitForTimeout(1500); st = await terre();
    ok(!saut && st.length === n0 + 1 && await jour() === j0 - i - 1, `sticker du jour ${i + 1} : ${n0} → ${st.length} par terre, ${await jour()} en attente`);
  }
  await shot('du-jour');
  console.log('par terre :', JSON.stringify(st));
  ok(st.every(s => s.bas >= -2 && s.bas < 40 && s.l >= -2 && s.r <= larg + 2), 'stickers du jour : tous au sol, dans la scène');
  ok(Object.keys((await R()).album || {}).length === album0, 'stickers du jour : l\'album attend les clics');
  ok(!(await pg.evaluate(() => document.querySelectorAll('.colle').length)), 'stickers du jour : rien de collé au milieu de l\'écran');
  // un clic sur un sticker par terre : il rejoint l'album
  await pg.waitForTimeout(3000);
  const avant = (await R()).parTerre.length;
  // 2.4 : il vient de poser le sticker devant lui et peut encore être assis dessus : on clique sur un sticker visible
  // (pas caché sous Ramsès), en attendant au besoin qu'il s'en aille
  { const libre = () => pg.evaluate(() => [...document.querySelectorAll('img.objet.parterre')].map(e => { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height * .6; return document.elementFromPoint(x, y) === e ? { x, y } : null; }).find(Boolean) || null);
    let p = null; const t0 = Date.now(); while (!(p = await libre()) && Date.now() - t0 < 40000) await pg.waitForTimeout(500);
    if (p) await pg.mouse.click(p.x, p.y); else console.log('    aucun sticker dégagé : Ramsès est resté dessus 40 s'); await pg.waitForTimeout(900); }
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

  // 3. L'arbre à chat (2.2, images d'Alexis, enchaînement de son aperçu) : l'arbre apparaît (arbre-vide), il se ramasse
  // (saut-prepare), se fait les griffes (griffe-1 ⇄ -2), se ramasse, bondit sur le plateau (saut-monte), tape l'oiseau
  // (plateau ⇄ jouet), grimpe le long du poteau jusqu'au panier (2.2.1 : grimpe-1 ⇄ -2), vous regarde, fait sa toilette,
  // s'endort (arbre-dort) ; un clic le réveille (arbre-regarde) ; il redescend d'un bond (bond), s'assoit, et l'arbre s'en
  // va. arbreDodoMs : la sieste.
  await pg.waitForTimeout(4000);
  await pg.evaluate(() => { window.arbreDodoMs = 60000; window.arbreTout = true; });   // arbreTout : toutes les étapes, dans l'ordre de l'aperçu
  await ligne('Son arbre à chat');
  const vus = []; t = Date.now();
  const img = () => pg.evaluate(() => {
    const n = e => e.getAttribute('src').replace(/.*img\//, '').replace('.png', ''), ob = [...document.querySelectorAll('img.objet')].filter(e => /arbre-/.test(e.getAttribute('src')) && e.isConnected);
    const c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1');
    return (ob.length ? ob.map(n).join('+') : '-') + ' | ' + (c && document.querySelector('#chat').style.visibility !== 'hidden' ? n(c) : 'caché');
  });
  const boite = () => pg.evaluate(() => {
    const s = (document.querySelector('#scene') || document.querySelector('#apercu')).getBoundingClientRect(), b = e => { const r = e.getBoundingClientRect(); return { haut: Math.round(r.top - s.top), bas: Math.round(s.bottom - r.bottom), l: Math.round(r.left - s.left), r: Math.round(s.right - r.right) }; };
    const a = [...document.querySelectorAll('img.objet')].find(e => /arbre-/.test(e.getAttribute('src'))), c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1');
    return { arbre: a && b(a), chat: c && b(c) };
  });
  // 2.2.1 : la montée, mesurée en px du cadre de l'arbre (353 × 700) : bord des pattes avant (côté poteau), bas et haut du
  // dessin, échelle du dessin par rapport à l'arbre. Coin droit (aperçu) : tout est retourné, x se compte depuis le bord droit.
  const grimpe = () => pg.evaluate(() => {
    const a = [...document.querySelectorAll('img.objet')].find(e => /arbre-/.test(e.getAttribute('src')) && e.isConnected), c = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1');
    if (!a || !c || document.querySelector('#chat').style.visibility === 'hidden' || !/grimpe-\d/.test(c.getAttribute('src'))) return null;
    const ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect(), k = ra.height / 700, miroir = a.style.scale === '-1 1', r1 = v => Math.round(v * 10) / 10;
    return { n: c.getAttribute('src').replace(/.*img\//, '').replace('.png', ''), pattes: r1(miroir ? (ra.right - rc.right) / k : (rc.left - ra.left) / k), bas: r1(700 - (ra.bottom - rc.bottom) / k), haut: r1(700 - (ra.bottom - rc.top) / k), echelle: Math.round(rc.height / k / 261 * 1000) / 1000 };
  });
  const gr = [];
  let pris = new Set(), sorti = [];
  while (Date.now() - t < 60000) {
    const v = await img(); if (v !== vus[vus.length - 1]) vus.push(v);
    if (/grimpe-\d/.test(v)) { const m = await grimpe(); if (m) { gr.push(m); if (!pris.has('grimpe')) { pris.add('grimpe'); await shot('arbre-grimpe'); } if (m.bas <= 304 && m.n === 'naturel-grimpe-1' && !pris.has('grimpe-fin')) { pris.add('grimpe-fin'); await shot('arbre-grimpe-arrivee'); } } }
    if (/saut-monte/.test(v)) { const bx = await boite(); if (bx.chat && (bx.chat.haut < 0 || bx.chat.l < 0 || bx.chat.r < 0)) sorti.push('saut ' + JSON.stringify(bx.chat)); }
    for (const [cle, re] of [['prepare', /arbre-vide \| naturel-saut-prepare/], ['griffe', /arbre-griffe-2 \| caché/], ['monte', /arbre-vide \| naturel-saut-monte/], ['plateau', /arbre-jouet \| caché/], ['regarde', /arbre-regarde \| caché/], ['toilette', /arbre-toilette \| caché/]])
      if (re.test(v) && !pris.has(cle)) { pris.add(cle); if (cle === 'monte') await pg.waitForTimeout(300); await shot('arbre-' + cle); const bx = await boite(); if (bx.chat && cle !== 'regarde' && (bx.chat.haut < 0 || bx.chat.l < 0 || bx.chat.r < 0)) sorti.push(cle + ' ' + JSON.stringify(bx.chat)); }
    if (v.includes('arbre-dort ')) break; await pg.waitForTimeout(40);
  }
  console.log(vus.filter(v => !/naturel-4t|naturel-marche/.test(v)).join('\n'));
  await pg.waitForTimeout(1200); await shot('arbre-dort');
  const suite = ['arbre-vide | naturel-saut-prepare', 'arbre-griffe-1 | caché', 'arbre-griffe-2 | caché', 'arbre-vide | naturel-saut-prepare', 'arbre-vide | naturel-saut-monte', 'arbre-plateau | caché', 'arbre-jouet | caché', 'arbre-plateau | caché', 'arbre-vide | naturel-grimpe-1', 'arbre-vide | naturel-grimpe-2', 'arbre-vide | naturel-grimpe-1', 'arbre-regarde | caché', 'arbre-toilette | caché', 'arbre-regarde | caché', 'arbre-dort | caché'];
  let ou = -1; const ordre = suite.map(q => (ou = vus.findIndex((v, i) => i > ou && v.startsWith(q))));
  ok(ordre.every(o => o >= 0), 'arbre : l\'enchaînement de l\'aperçu (griffes, plateau, oiseau, panier, toilette, sieste) ' + ordre.join(','));
  ok(vus.filter(v => /arbre-(griffe|plateau|jouet|regarde|toilette|dort)/.test(v)).every(v => v.endsWith('caché')), 'arbre : un seul Ramsès à la fois (dans l\'arbre, l\'image le dessine)');
  ok(!sorti.length, 'arbre : Ramsès reste dans la scène pendant le saut ' + sorti.join(' '));
  // 2.2.1 : collé au poteau (pattes avant à x 100 : elles tiennent le poteau, x 94 à 141), à l'échelle de l'arbre, du bord
  // du plateau (bas 398 : pattes arrière à y 380) au bord du panier (bas 303 : pattes avant à y 53), sans jamais redescendre
  const gFin = gr[gr.length - 1] || {}, gBas = gr.map(m => m.bas);
  console.log('   montée :', gr.length, 'mesures', JSON.stringify(gr[0]), '→', JSON.stringify(gFin));
  ok(gr.length >= 6 && gr.every(m => Math.abs(m.pattes - 100) <= 1.5 && Math.abs(m.echelle - 1) <= .01), 'arbre : il grimpe collé au poteau, à l\'échelle de l\'arbre ' + JSON.stringify([...new Set(gr.map(m => m.pattes + '/' + m.echelle))]));
  ok(Math.abs(Math.max(...gBas) - 398) <= 2 && Math.abs(gFin.bas - 303) <= 1.5 && gFin.n === 'naturel-grimpe-1' && gBas.every((b, i) => !i || b <= gBas[i - 1] + .5), `arbre : du bord du plateau (bas ${Math.max(...gBas)}) au bord du panier (bas ${gFin.bas}, ${gFin.n}), sans redescendre`);
  const ht = (await boite()).arbre;
  ok(ht.haut >= 0 && ht.bas >= -1 && ht.bas <= 2 && ht.l >= 0 && ht.r >= 0, 'arbre : entièrement visible, posé au sol ' + JSON.stringify(ht));
  await pg.waitForTimeout(1500);
  ok((await img()).startsWith('arbre-dort'), 'arbre : il dort toujours (arbreDodoMs)');
  await pg.evaluate(() => [...document.querySelectorAll('img.objet')].find(e => /arbre-dort/.test(e.getAttribute('src'))).click());
  const vus2 = []; t = Date.now(); let tBond = 0;
  while (Date.now() - t < 30000) { const v = await img(); if (v !== vus2[vus2.length - 1]) vus2.push(v); if (/naturel-bond/.test(v) && !tBond) { tBond = 1; await pg.waitForTimeout(200); await shot('arbre-bond'); } if (v.startsWith('-') && !v.includes('caché')) break; await pg.waitForTimeout(40); }
  console.log(vus2.join('\n'));
  const iR = vus2.findIndex(v => /^arbre-regarde/.test(v)), iB = vus2.findIndex(v => /^arbre-vide \| naturel-bond/.test(v));
  ok(iR >= 0 && iB > iR && /^- \| naturel-assis/.test(vus2[vus2.length - 1]), 'arbre : réveillé (arbre-regarde), il redescend d\'un bond, s\'assoit, et l\'arbre s\'en va');
  await pg.evaluate(() => { delete window.arbreDodoMs; delete window.arbreTout; });
  await pg.waitForTimeout(1500); await shot('arbre-fin');
  // 3 bis. 2.2 : chaque étape peut être sautée au hasard. Six scènes : ce qu'on voit suit les étapes tirées (griffes, pause
  // et jeu sur le plateau, regard, toilette, sieste), le plateau reste un passage, il fait au moins une chose dans le panier,
  // il redescend toujours, et les six scènes ne sont pas toutes pareilles.
  { const combos = new Set(), fautes = [];
    await pg.evaluate(() => { window.arbreDodoMs = 1500; });
    for (let n = 0; n < 6; n++) {
      await pg.evaluate(() => reagir()); await pg.waitForTimeout(800);
      await ligne('Son arbre à chat');
      const v3 = []; let f = null; const t3 = Date.now();
      while (Date.now() - t3 < 60000) {
        const v = await img(); if (v !== v3[v3.length - 1]) v3.push(v);
        if (!f) f = await pg.evaluate(() => { const a = [...document.querySelectorAll('img.objet')].find(e => e.etapes); return a ? a.etapes : null; });
        if (v3.some(w => w.startsWith('arbre-')) && v.startsWith('-') && !v.includes('caché')) break;
        await pg.waitForTimeout(40);
      }
      if (!f) { fautes.push(n + ' : étapes non lues'); continue; }
      combos.add(JSON.stringify(f));
      const vu = re => v3.some(w => re.test(w));
      const attendu = { griffes: /^arbre-griffe/, jouet: /^arbre-jouet/, toilette: /^arbre-toilette/, dort: /^arbre-dort/ };
      for (const [e, re] of Object.entries(attendu)) if (vu(re) !== !!f[e]) fautes.push(`${n} : ${e} ${f[e] ? 'tiré mais pas vu' : 'vu sans être tiré'}`);
      if (!vu(/^arbre-plateau/)) fautes.push(n + ' : pas passé par le plateau');
      if (!vu(/^arbre-vide \| naturel-grimpe-2/)) fautes.push(n + ' : pas de montée le long du poteau');
      if (!f.regarde && !f.toilette && !f.dort) fautes.push(n + ' : rien dans le panier');
      if (!vu(/^arbre-vide \| naturel-bond/) || !/^- \| naturel-/.test(v3[v3.length - 1])) fautes.push(n + ' : pas redescendu ' + v3[v3.length - 1]);
      if (v3.filter(w => /arbre-(griffe|plateau|jouet|regarde|toilette|dort)/.test(w)).some(w => !w.endsWith('caché'))) fautes.push(n + ' : deux Ramsès');
      console.log('  scène', n + 1, Object.entries(f).filter(([, b]) => !b).map(([e]) => 'sans ' + e).join(', ') || 'complète');
    }
    await pg.evaluate(() => { delete window.arbreDodoMs; });
    ok(!fautes.length && combos.size >= 2, `arbre : étapes sautées au hasard, ${combos.size} déroulés différents sur 6 ` + fautes.join(' ; ')); }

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
