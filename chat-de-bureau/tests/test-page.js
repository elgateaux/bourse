const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  // fichiers sondés exprès (dessins pas encore livrés) : leur absence est normale
  const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte)\.png/;
  const err = []; pg.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push(m.text() + ' ' + (m.location().url || '')); }); pg.on('pageerror', e => err.push(String(e)));
  // le chat est muet : on compte tout ce qui pourrait faire du son
  await pg.addInitScript(() => {
    window.__sons = 0;
    const compte = C => C && function (...a) { window.__sons++; return new C(...a); };
    window.AudioContext = compte(window.AudioContext); window.webkitAudioContext = compte(window.webkitAudioContext); window.Audio = compte(window.Audio);
    const jouer = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__sons++; return jouer.call(this); };
  });
  // 4 lettres déjà lues : la prochaine débloque le palier « 5 lettres »
  await pg.addInitScript(() => { if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', JSON.stringify({ lues: 4 })); });
  await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(3500);
  // 2.4 : au lancement, plus de paquet : rien ne tombe d'un coup ; les stickers du jour attendent que Ramsès les apporte
  let lancement = [];   // les stickers du jour en attente au lancement, dans l'ordre
  { const r = await pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau'))); lancement = (r.duJour || []).map(o => o.id);
    if (new Date().getHours() < 6) console.log('lancement sans paquet  (avant 6 h : pas encore de stickers du jour)');
    else console.log('lancement sans paquet ', (r.parTerre || []).length === 0 && (r.duJour || []).length >= 3 ? 'OK ' : 'ÉCHEC', `${(r.duJour || []).length} stickers du jour en attente, ${(r.parTerre || []).length} par terre`); }
  const shot = n => pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/${n}.png` });
  const src = () => pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return e ? e.getAttribute('src') + ' w=' + e.style.width : '?'; });
  // 1. il part se changer en requin, revient, puis marche en 4 temps avec sa planche
  await pg.click('#tenues button[data-id="requin"]'); await pg.waitForTimeout(500);
  await pg.click('#transitions button[data-d="pas4"]');
  const vus = new Map(); const t0 = Date.now();
  while (Date.now() - t0 < 16000) { const s = await src(); vus.set(s, (vus.get(s) || 0) + 1); await pg.waitForTimeout(40); }
  console.log([...vus.entries()].filter(([s]) => s.includes('requin')).map(([s, n]) => `${s} ×${n}`).join('\n'));
  // 2. instantanés en pleine marche
  await pg.click('#transitions button[data-d="pas4"]'); await pg.waitForTimeout(900);
  for (let i = 0; i < 4; i++) { await shot(`g-pas${i}`); await pg.waitForTimeout(150); }
  // séquence d'images pendant 1,2 s pour vérifier l'ordre 1-2-3-4
  const seqv = []; const t1 = Date.now();
  while (Date.now() - t1 < 1200) { const s = (await src()).match(/marche\d?/); seqv.push(s ? s[0] : '-'); await pg.waitForTimeout(30); }
  console.log(seqv.filter((v, i) => v !== seqv[i - 1]).join(' → '));
  // 3. les autres tenues marchent aussi en 4 temps, avec leurs propres images
  await pg.waitForTimeout(4000); await pg.click('#tenues button[data-id="dino"]'); await pg.waitForTimeout(9000);
  await pg.click('#transitions button[data-d="demarrer"]'); await pg.waitForTimeout(900);
  const pasDino = new Set(); const t2 = Date.now();
  while (Date.now() - t2 < 1500) { const s = (await src()).match(/dino-(4t\d|marche\d?)/); if (s) pasDino.add(s[1]); await pg.waitForTimeout(25); }
  console.log('dino, images de marche vues :', [...pasDino].sort().join(' '), ['4t1', '4t2', '4t3', '4t4'].every(p => pasDino.has(p)) ? 'OK' : 'ÉCHEC');
  // les images de Lilou ont un cadre plus large : pas d'image écrasée, et la tête recalée sur celle de « marche »
  const cadre = await pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return { src: e.getAttribute('src'), rapport: +((e.offsetWidth / e.offsetHeight) / (e.naturalWidth / e.naturalHeight)).toFixed(3), marge: e.style.marginLeft }; });
  console.log('dino, cadre de la marche :', JSON.stringify(cadre), Math.abs(cadre.rapport - 1) < .02 && /4t/.test(cadre.src) && cadre.marge ? 'OK' : 'ÉCHEC');
  await pg.waitForTimeout(3000);
  // 4. nouvelles scènes : chacune démarre, montre ses objets et range tout si on l'interrompt
  await pg.click('#tenues button[data-id="naturel"]'); const t3 = Date.now();
  while (Date.now() - t3 < 30000 && !(await src()).includes('naturel-')) await pg.waitForTimeout(200);
  console.log('retour au naturel en', Date.now() - t3, 'ms'); await pg.waitForTimeout(2500);
  await pg.click('#transitions button[data-d="endormir"]'); await pg.waitForTimeout(1600);
  console.log('sommeil en boule :', await src(), (await src()).includes('naturel-dort-rond') ? 'OK' : 'ÉCHEC'); await shot('dort-rond');
  await pg.click('#transitions button[data-d="reveil"]'); await pg.waitForTimeout(3500);
  const ligne = async q => { const i = await pg.evaluate(q => [...document.querySelectorAll('#reactions tr')].findIndex(t => t.textContent.includes(q)), q); await pg.locator('#reactions tr').nth(i).locator('button').click(); };
  const cap = () => pg.evaluate(() => document.querySelector('#cap').textContent);
  const gueule = () => pg.evaluate(() => { const b = document.querySelector('#bouche'); return b.hidden ? '' : b.getAttribute('src').replace(/.*img\//, ''); });
  for (const [q, attendu, ms] of [['boulette de papier', 'jouet-papier', 9000], ['Une de ses souris', 'jouet-souris', 10500], ['longue plume', 'jouet-plume', 5500], ['carton tombe', 'carton-tete', 9000], ['oiseau se pose', 'oiseau', 6000], ['souris passe', 'souris', 4000], ['Une heure d\'activité', 'jouet-souris', 16000]]) {
    await ligne(q); await pg.waitForTimeout(ms);
    const objets = await pg.evaluate(() => [...document.querySelectorAll('img.objet')].map(e => e.getAttribute('src').replace(/.*img\//, '')));
    await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-${attendu}.png` });
    const g = await gueule();
    console.log(attendu.padEnd(13), objets.some(o => o.includes(attendu)) || g.includes(attendu) ? 'OK ' : 'ÉCHEC', objets.join(' '), g ? '| gueule : ' + g : '', '|', await cap());
  }
  // 5. scènes de la 1.3 : les yeux et le corps (sans accessoire)
  for (const [q, re, ms] of [['pique du nez', /lutte contre le sommeil/, 3000], ['fixe quelque chose', /fixe quelque chose/, 3000], ['cinq minutes de folie', /cinq minutes de folie/, 3000],
    ['Tchi', /chatouille/, 3000], ['point rouge', /point rouge/, 3000], ['Un papillon', /papillon/, 9000], ['Parfois, il boude', /regard noir/, 3000], ['bisou de chat', /bisou de chat/, 4000],
    ['deux coups de patte', /vise votre pointeur|Coup de patte/, 6000], ['ou raté', /repéré votre pointeur/, 3000], ['se tortille', /se tortille/, 6000]]) {
    await ligne(q); const t = Date.now(); let vu = '';
    while (Date.now() - t < ms) { const c = await cap(); if (re.test(c)) { vu = c; break; } await pg.waitForTimeout(100); }
    if (q === 'point rouge') { await pg.waitForTimeout(800); vu += (await pg.evaluate(() => !!document.querySelector('.laser'))) ? ' [point rouge affiché]' : ' [ÉCHEC : pas de point rouge]'; }
    console.log(q.padEnd(22), vu && !vu.includes('ÉCHEC') ? 'OK ' : 'ÉCHEC', vu);
    await pg.waitForTimeout(1200);
  }
  // le vrai pointeur qui frétille au ras de la barre des tâches : il le chasse
  await ligne('Raccourci'); await pg.waitForTimeout(2500); await ligne('Raccourci'); await pg.waitForTimeout(4000);
  // (un chat endormi ou occupé ne chasse pas : on réessaie après l'avoir laissé finir, en notant ce qu'il faisait)
  { let vu = '', avant = [];
    for (let essai = 0; essai < 6 && !vu; essai++) {   // 1.8 : sticker du jour, phrase du soir ou scène peuvent l'occuper
      const sc = await pg.locator('#scene').boundingBox(), cx = await pg.evaluate(() => parseFloat(document.querySelector('#chat').style.left));
      const bx = sc.x + cx + (cx > sc.width / 2 ? -200 : 200), by = sc.y + sc.height - 30;
      avant.push(await cap() + ' / ' + await pg.evaluate(() => [...document.querySelectorAll('#l1,#l2')].filter(e => getComputedStyle(e).opacity > .5).map(e => e.getAttribute('src').split('/').pop()).join()));
      await pg.mouse.move(bx, by, { steps: 5 });
      for (let i = 0; i < 8; i++) { await pg.mouse.move(bx + (i % 2 ? 30 : -30), by, { steps: 3 }); await pg.waitForTimeout(60); }
      const t = Date.now(); while (Date.now() - t < 3000) { const c = await cap(); if (/repéré votre pointeur/.test(c)) { vu = c; break; } await pg.waitForTimeout(100); }
      if (!vu) { await pg.mouse.move(5, 5);   // il dort ou il est occupé : on clique sur son image visible, puis on le laisse finir
        const c = await pg.evaluate(() => { const l = [...document.querySelectorAll('#l1,#l2')].find(e => getComputedStyle(e).opacity > .5); const r = l && l.getBoundingClientRect(); return r && r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; });
        if (c) await pg.mouse.click(c.x, c.y); await pg.waitForTimeout(7000); }
    }
    console.log('chasse au pointeur    ', vu ? 'OK ' : 'ÉCHEC', vu, avant.length > 1 ? '(avant : ' + avant.join(' | ') + ')' : ''); await pg.mouse.move(5, 5); await pg.waitForTimeout(6000); }
  await ligne('Raccourci'); await pg.waitForTimeout(2500);
  console.log('après interruption : objets temporaires', await pg.evaluate(() => [...document.querySelectorAll('img.objet')].filter(e => !e.src.includes('jouet')).length), ', chat visible :', await pg.evaluate(() => document.querySelector('#chat').style.visibility !== 'hidden'));
  await ligne('Raccourci'); await pg.waitForTimeout(3500);
  // 6. triple clic au naturel : le cœur avec le prénom
  await ligne('Triple-clic'); await pg.waitForTimeout(6500);
  const toile = await pg.evaluate(() => { const c = document.querySelector('canvas.dessin'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let rouge = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i + 1] < 80 && d[i + 3] > 200) rouge++; return { w: c.width, h: c.height, rouge }; });
  console.log('cœur', toile && toile.rouge > 200 ? 'OK' : 'ÉCHEC', JSON.stringify(toile), '|', await cap());
  await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-coeur.png` });
  // 2.0 : un sticker gagné attend d'être rapporté ou ramassé par terre ; il compte comme obtenu
  const album = () => pg.evaluate(() => { const R = JSON.parse(localStorage.getItem('chat-bureau') || '{}'), a = { ...(R.album || {}) }; [...(R.aApporter || []), ...(R.parTerre || [])].forEach(o => { a[o.id] = (a[o.id] || 0) + 1; }); return a; });
  console.log('pas d\'exploit par « Essayer »', (await album()).coeur ? 'ÉCHEC' : 'OK');
  await pg.waitForTimeout(3000);
  // un vrai triple clic sur lui : le sticker du cœur, et le bandeau qui dit comment elle l'a obtenu
  const centre = () => pg.evaluate(() => { const l = [...document.querySelectorAll('#l1,#l2')].find(e => getComputedStyle(e).opacity > .5); const r = l.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * .45 }; });
  { const c = await centre(); await pg.mouse.click(c.x, c.y, { clickCount: 3 }); const t = Date.now(); let a = '';
    while (Date.now() - t < 14000) { if ((await album()).coeur) break; await pg.waitForTimeout(200); }
    await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/exploit-coeur.png` });
    console.log('exploit du cœur     ', (await album()).coeur ? 'OK ' : 'ÉCHEC', 'à rapporter :', await pg.evaluate(() => (JSON.parse(localStorage.getItem('chat-bureau')).aApporter || []).map(o => o.id).join(' '))); await pg.mouse.move(5, 5); await pg.waitForTimeout(4000); }
  // 7. pour Lilou : les stickers du jour, apportés un par un dans sa gueule (2.4 : plus de paquet), la lettre d'Alexis, le coffre à secrets
  { const jour = () => pg.evaluate(() => (JSON.parse(localStorage.getItem('chat-bureau')).duJour || []).map(o => o.id));
    const parterre = () => pg.evaluate(() => document.querySelectorAll('img.objet.parterre').length);
    const j0 = await jour(); let sauts = 0, n = await parterre();
    for (let i = 0; i < 2 && (await jour()).length; i++) {
      const avant = await parterre(), ja = (await jour()).length; await ligne('Plusieurs fois par jour'); const t = Date.now();
      while (Date.now() - t < 30000) { n = await parterre(); if (n > avant + 1) sauts++; if (n > avant && /posé .* par terre/.test(await cap())) break; await pg.waitForTimeout(200); }
      console.log(`sticker du jour ${i + 1}     `, n === avant + 1 && (await jour()).length === ja - 1 ? 'OK ' : 'ÉCHEC', `${avant} → ${n} par terre, ${(await jour()).length} en attente |`, await cap());
      if (!i) await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-cadeau.png` });
      await pg.waitForTimeout(2500); }
    const a = await album(); console.log('un par un, amour d\'abord', !sauts && lancement[0] === 'amour' && a.amour ? 'OK ' : 'ÉCHEC', `au lancement : ${lancement.join(' ')} | avant la section : ${j0.join(' ')} | obtenus : ${Object.keys(a).join(' ')}`);
    // 1.8 : en décembre, le sticker de l'Avent du jour est parmi les stickers du jour (et deux jours manqués au plus)
    const d = new Date(); if (d.getMonth() === 11 && d.getDate() <= 24) { const tous = [...Object.keys(a), ...(await jour())], av = tous.filter(k => /^avent\d+$/.test(k));
      const np = await pg.evaluate(() => (JSON.parse(localStorage.getItem('chat-bureau')).stats || {}).paquets || 1);   // le jour même, et deux jours manqués au plus par jour de stickers
      console.log('calendrier de l\'Avent', tous.includes('avent' + d.getDate()) && av.length <= 1 + 2 * np ? 'OK ' : 'ÉCHEC', av.join(' '), `(${np} jour${np > 1 ? 's' : ''} de stickers)`, '|', await pg.evaluate(() => document.querySelector('#aventBloc').hidden ? 'planche cachée' : document.querySelector('#aventTxt').textContent.slice(0, 40))); } }
  await pg.waitForTimeout(6000);
  // 2.0 : un clic sur chaque sticker par terre le range dans l'album
  { const avant = Object.keys(await pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau')).album || {})).length;
    /* 2.6 : les stickers attendent près de son coin, là où Ramsès se repose : s'il est assis dessus, le clic tombe sur lui
       (en 2.5, une fois sur deux passages, aucun sticker ramassé). On attend qu'il se pousse (15 s au plus), comme une
       personne le ferait, puis seulement on clique ; sinon, clic direct sur le sticker, signalé. */
    const libre = () => pg.evaluate(() => { const e = document.querySelector('img.objet.parterre'); if (!e) return true; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === e; });
    let directs = 0;
    for (let i = 0; i < 8 && await pg.evaluate(() => document.querySelectorAll('img.objet.parterre').length); i++) {
      const t = Date.now(); while (Date.now() - t < 15000 && !(await libre())) await pg.waitForTimeout(250);
      // 2.7 : pendant l'attente, le sticker a pu quitter le sol (Ramsès en apporte un autre) : on recompte avant de cliquer
      if (!(await pg.evaluate(() => document.querySelectorAll('img.objet.parterre').length))) { await pg.waitForTimeout(1000); continue; }
      if (await libre()) await pg.locator('img.objet.parterre').first().click({ force: true, timeout: 5000 }).catch(() => {}); else { directs++; await pg.locator('img.objet.parterre').first().dispatchEvent('click', {}, { timeout: 5000 }).catch(() => {}); }
      await pg.waitForTimeout(400);
    }
    const apres = Object.keys(await pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau')).album || {})).length;
    console.log('stickers ramassés   ', apres > avant ? 'OK ' : 'ÉCHEC', `album : ${avant} → ${apres}${directs ? `, ${directs} clic(s) direct(s) : Ramsès restait dessus` : ''}`); }
  await ligne('une enveloppe'); { const t = Date.now(); let env = null;
    while (Date.now() - t < 20000 && !(env = await pg.$('img.objet.clic[src^="data:image/svg"]'))) await pg.waitForTimeout(250);
    await pg.waitForTimeout(1500); if (env) await env.click({ force: true }); await pg.waitForTimeout(900);
    const l = await pg.evaluate(() => { const e = document.querySelector('.lettre'); return e ? e.innerText.replace(/\s+/g, ' ') : ''; });
    await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-lettre.png` });
    console.log('lettre d\'Alexis    ', /Pour Lilou/.test(l) && /Alexis/.test(l) ? 'OK ' : 'ÉCHEC', l);
    console.log('scène sans défilement', await pg.evaluate(() => document.querySelector('#scene').scrollTop) === 0 ? 'OK' : 'ÉCHEC');
    console.log('palier « 5 lettres »  ', (await album()).l5 ? 'OK' : 'ÉCHEC'); }
  await pg.waitForTimeout(4000);
  // une trouvaille : il la rapporte dans sa gueule et la pose par terre
  { const total = async () => Object.values(await album()).reduce((a, b) => a + b, 0), avant = await total();
    await ligne('Toutes les 45 min'); const t = Date.now(); let c = '';
    while (Date.now() - t < 25000) { c = await cap(); if (/posé .* par terre/.test(c) && await total() > avant) break; await pg.waitForTimeout(200); }
    console.log('trouvaille          ', await total() > avant ? 'OK ' : 'ÉCHEC', c); await pg.waitForTimeout(4000); }
  await pg.locator('#albumSec').screenshot({ path: `${__dirname}/captures/album.png` });
  // les dessins à l'essai : activés par défaut, « Voir » les montre même désactivés, l'ancien ventre reste disponible
  { const vu = async (motif, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(m => [...document.querySelectorAll('#l1,#l2')].some(e => getComputedStyle(e).opacity > .5 && e.getAttribute('src').includes(m)), motif)) return true; await pg.waitForTimeout(100); } return false; };
    const defaut = await pg.evaluate(() => [document.querySelector('#e-croissant').checked, document.querySelector('#e-petrir').checked, document.querySelector('[name=e-ventre]:checked').value].join(' '));
    console.log('essais par défaut   ', defaut === 'true true fin' ? 'OK ' : 'ÉCHEC', defaut);
    await pg.locator('#e-croissant').uncheck(); await pg.locator('#e-petrir').uncheck(); await pg.locator('[name=e-ventre][value=ancien]').check();
    const R = await pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau')));
    console.log('essais enregistrés  ', !R.croissant && !R.petrir && !R.ventreFin ? 'OK' : 'ÉCHEC');
    await pg.locator('[data-voir="croissant"]').click(); console.log('voir le croissant   ', await vu('naturel-etire-croissant.png', 6000) ? 'OK' : 'ÉCHEC'); await pg.waitForTimeout(3500);
    console.log('sticker de l\'artiste', (await album()).artiste && !(await album()).croissant ? 'OK' : 'ÉCHEC');
    await pg.locator('[data-voir="petrir"]').click(); console.log('voir le pétrissage  ', await vu('naturel-petrit-', 8000) ? 'OK' : 'ÉCHEC'); await pg.waitForTimeout(6500);
    await pg.locator('[data-voir="ventre"]').click(); console.log('voir l\'ancien ventre', await vu('naturel-ventre-ancien.png', 8000) ? 'OK' : 'ÉCHEC'); await pg.waitForTimeout(1500);
    await pg.locator('[name=e-ventre][value=fin]').check(); console.log('nouveau ventre      ', await vu('naturel-ventre.png', 1500) ? 'OK' : 'ÉCHEC');
    await pg.locator('#e-croissant').check(); await pg.locator('#e-petrir').check(); await pg.waitForTimeout(3000); }
  // 1.7 : son rythme, les nouvelles scènes, l'album des exploits, le portage
  console.log('rythme par défaut   ', await pg.evaluate(() => document.querySelector('[name=rythme]:checked').value) === 'calme' ? 'OK' : 'ÉCHEC');
  for (const [q, re, ms] of [['et réclame de l\'attention', /réclame de l'attention/, 9000], ['Votre stylo rouge', /stylo rouge traîne/, 6000], ['Un rayon de soleil', /rayon de soleil/, 6000]]) {
    await ligne(q); const t = Date.now(); let vu = '';
    while (Date.now() - t < ms) { const c = await cap(); if (re.test(c)) { vu = c; break; } await pg.waitForTimeout(100); }
    await pg.waitForTimeout(2500); await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-1.7-${q.split(' ').pop()}.png` });
    console.log(q.padEnd(22), vu ? 'OK ' : 'ÉCHEC', vu, '| objets :', (await pg.evaluate(() => document.querySelectorAll('img.objet').length)));
  }
  // 2.2 : plus de gamelle (ni scène, ni humeur « affamée »)
  console.log('plus de gamelle     ', await pg.evaluate(() => ![...document.querySelectorAll('#reactions tr')].some(t => /gamelle/i.test(t.textContent)) && !/affam/i.test(document.body.innerText)) ? 'OK' : 'ÉCHEC');   // le texte affiché (pas celui des scripts)
  { const ex = await pg.evaluate(() => [...document.querySelectorAll('#exploits figure')].map(f => f.textContent));
    console.log('album des exploits  ', ex.length === 43 && ex.some(t => /Le cœur.*(Obtenu le .*cliquant trois fois|Gagné.{1,3}Ramsès te l.apporte)/.test(t)) && ex.some(t => /À gagner en le laissant faire une longue sieste/.test(t)) ? 'OK ' : 'ÉCHEC', ex.length, 'cartes', ex.filter(t => /Le cœur|longue sieste|Chut/.test(t)).join(' || ')); }
  // porté par la peau du cou : les yeux ronds, puis l'air blasé
  { await pg.locator('#apercu').scrollIntoViewIfNeeded(); await pg.waitForTimeout(500); const c = await centre(); await pg.mouse.move(c.x, c.y); await pg.mouse.down();
    for (let i = 1; i <= 10; i++) { await pg.mouse.move(c.x, c.y - i * 16); await pg.waitForTimeout(30); }
    await pg.waitForTimeout(300); const s1 = await src(); await pg.waitForTimeout(2800); const s2 = await src();
    await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/porte.png` });
    await pg.mouse.up(); await pg.waitForTimeout(1500);
    console.log('porté par le cou    ', /assis-surpris/.test(s1) && /assis-mi/.test(s2) ? 'OK ' : 'ÉCHEC', s1.split('/').pop(), '→', s2.split('/').pop()); }
  // le temps passé avec lui est compté (une minute compte si la souris a bougé)
  { const st = await pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau')).stats || {});
    console.log('temps compté        ', st.jours === 1 && st.actif >= 1 ? 'OK ' : 'ÉCHEC', JSON.stringify(st), '|', await pg.evaluate(() => document.querySelector('#trouvTxt').textContent)); }
  // 1.8 : les clins d'œil (dé, arbre à chat en 2.0, haltère, fusée), les petites phrases, la partie de poisson doré
  for (const [q, re, ms] of [['Un dé tombe', /dé tombe/, 8000], ['Son arbre à chat', /arbre à chat apparaît/, 9000], ['Un mini-haltère', /mini-haltère/, 8000], ['Une fusée décolle', /fusée décolle/, 8000], ['Une surprise sur deux', /^Ramsès : « /, 8000]]) {
    await ligne(q); const t = Date.now(); let vu = '';
    while (Date.now() - t < ms) { const c = await cap(); if (re.test(c)) { vu = c; break; } await pg.waitForTimeout(100); }
    await pg.waitForTimeout(1800); await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-1.8-${q.split(' ').pop()}.png` });
    const bulle = await pg.evaluate(() => document.querySelector('.bulle.mot') ? document.querySelector('.bulle.mot').textContent : '');
    console.log(q.padEnd(22), vu && (!/surprise/.test(q) || bulle) ? 'OK ' : 'ÉCHEC', vu.slice(0, 90), '| objets :', await pg.evaluate(() => document.querySelectorAll('#scene img.objet').length));
  }
  await ligne('Une partie de 30 secondes'); { const t = Date.now(); let touches = 0, essais = 0;
    while (Date.now() - t < 29000) {
      const bb = await pg.evaluate(() => { const f = [...document.querySelectorAll('#scene img.objet.clic')].find(e => e.getBoundingClientRect().width > 0 && parseFloat(e.style.bottom) > 30 && e.style.opacity !== '0'); if (!f) return null; const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      if (bb) { essais++; await pg.mouse.click(bb.x, bb.y); if (await pg.evaluate(() => !!document.querySelector('.pts'))) { touches++; await pg.waitForTimeout(1600); } }   // « +5 » reste 1,5 s
      await pg.waitForTimeout(bb ? 60 : 120);
    }
    await pg.waitForTimeout(4000); await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-1.8-partie.png` });
    const fin = await pg.evaluate(() => (document.querySelector('.annonce') || {}).textContent || ''), st = await pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau')).stats || {});
    console.log('partie poisson doré ', touches && /Fin de la partie\s*:\s*\d+ points/.test(fin) && st.record >= 5 ? 'OK ' : 'ÉCHEC', `${touches} touché(s) en ${essais} essais |`, fin, '| record', st.record); }
  { const a = await pg.evaluate(() => [...document.querySelectorAll('[data-sauve]')].length), p = await pg.evaluate(() => [...document.querySelectorAll('#paliers .case h3')].map(e => e.textContent).filter(t => /Premier sticker|8 heures|Copains|Meilleurs amis|Inséparables/.test(t)).length);
    console.log('album 1.8           ', a > 0 && p === 5 ? 'OK ' : 'ÉCHEC', `${a} boutons « Enregistrer l'image », ${p} paliers nouveaux`, '|', await pg.evaluate(() => document.querySelector('#humeurTxt').textContent.slice(0, 60)), '|', await pg.evaluate(() => document.querySelector('#amitieTxt').textContent.slice(0, 70))); }
  // 1.9 : six tenues (grenouille, fantôme et ourson retirés), marche du naturel et du roi en 3 images, le roi cligne des yeux
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p9 = await ctx.newPage();
    p9.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push('1.9 : ' + m.text() + ' ' + (m.location().url || '')); }); p9.on('pageerror', e => err.push('1.9 : ' + e));
    // une tenue retirée enregistrée, et des stickers de tenues retirées dans l'album
    await p9.addInitScript(() => { if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', JSON.stringify({ tenue: 'grenouille', album: { ours: 1, grenouille: 2, fantome: 1, astronaute: 1 }, cadeauJour: (d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date()), moments: { matin: 'x', midi: 'x', soir: 'x' } })); });
    await p9.goto('http://127.0.0.1:8766/index.html'); await p9.waitForTimeout(3500);
    const e9 = await p9.evaluate(async () => ({ tenue: JSON.parse(localStorage.getItem('chat-bureau')).tenue, garde: [...document.querySelectorAll('#tenues button')].map(b => b.dataset.id).join(), noms: [...document.querySelectorAll('#album h3')].map(h => h.textContent),
      roiDessine: (await fetch('img/sticker-roi.png', { method: 'HEAD' })).ok }));
    console.log('1.9 tenue retirée     ', e9.tenue === 'naturel' ? 'OK ' : 'ÉCHEC', '« grenouille » enregistrée →', e9.tenue);
    console.log('1.9 garde-robe        ', e9.garde === 'naturel,astronaute,requin,dino,sorcier,roi' ? 'OK ' : 'ÉCHEC', e9.garde);
    const retires = e9.noms.filter(n => /grenouille|fantôme|ourson/i.test(n)), rois = e9.noms.filter(n => /roi/i.test(n));
    // 2.5 : « roi » a un dessin d'Alexis : pas encore gagné, sa case dit « Surprise » (son dos), pas son nom
    console.log('1.9 album             ', !retires.length && rois.includes('Ramsès roi') && (e9.roiDessine ? !rois.includes('Ramsès roi d\'or') && e9.noms.includes('Surprise') : rois.includes('Ramsès roi d\'or')) ? 'OK ' : 'ÉCHEC', 'retirés :', retires.join(' / ') || 'aucun', '| roi :', rois.join(' / '), e9.roiDessine ? '| roi d\'or dessiné : « Surprise »' : '');
    const s9 = () => p9.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return e ? e.getAttribute('src') : '?'; });
    // la marche se lit 4t3 → 4t2 → 4t1 : chaque image suit la précédente dans ce sens
    const suite = async t => { await p9.click('#transitions button[data-d="pas4"]'); await p9.waitForTimeout(1300);
      const q = []; const t0 = Date.now();
      while (Date.now() - t0 < 2500) { const m = (await s9()).match(new RegExp(t + '-(4t\\d)')); if (m && q[q.length - 1] !== m[1]) q.push(m[1]); await p9.waitForTimeout(15); }
      const ok = q.length >= 4 && q.every((v, i) => !i || ({ '4t3': '4t2', '4t2': '4t1', '4t1': '4t3' })[q[i - 1]] === v) && !q.includes('4t4');
      console.log(`1.9 marche ${t.padEnd(11)}`, ok ? 'OK ' : 'ÉCHEC', q.join(' ')); await p9.waitForTimeout(5000); };
    await suite('naturel');
    await p9.click('#tenues button[data-id="roi"]'); { const t0 = Date.now(); while (Date.now() - t0 < 30000 && !(await s9()).includes('roi-')) await p9.waitForTimeout(200); }
    await p9.waitForTimeout(2500);
    const im9 = await p9.evaluate(() => Promise.all(['assis', 'assis-mi', 'assis-ferme', 'assis-surpris', 'pain', 'pain-mi', 'pain-ferme', 'dort', 'marche', '4t1', '4t2', '4t3'].map(p => new Promise(r => { const i = new Image(); i.onload = () => r(''); i.onerror = () => r(p); i.src = `img/roi-${p}.png`; }))));
    console.log('1.9 images du roi     ', im9.every(x => !x) ? 'OK ' : 'ÉCHEC', im9.filter(Boolean).join(' ') || '12 images');
    await suite('roi');
    await p9.click('#transitions button[data-d="cligne"]'); { const vus = new Set(); const t0 = Date.now();
      while (Date.now() - t0 < 3500) { vus.add((await s9()).replace(/.*img\//, '')); await p9.waitForTimeout(20); }
      console.log('1.9 le roi cligne     ', [...vus].some(v => /roi-(assis|pain)-(mi|ferme)/.test(v)) ? 'OK ' : 'ÉCHEC', [...vus].join(' ')); }
    await p9.locator('#apercu').screenshot({ path: `${__dirname}/captures/roi.png` });
    await ctx.close(); }
  // 2.5 : les stickers d'Alexis : gagnés, leur dessin ; pas encore gagnés (collection, exploit ou palier), leur dos seulement
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p5 = await ctx.newPage();
    p5.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push('2.5 : ' + m.text() + ' ' + (m.location().url || '')); }); p5.on('pageerror', e => err.push('2.5 : ' + e));
    await p5.addInitScript(() => { if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', JSON.stringify({ album: { assis: 1, laser: 1, h1: 1 }, cadeauJour: (d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date()), moments: { matin: 'x', midi: 'x', soir: 'x' } })); });
    await p5.goto('http://127.0.0.1:8766/index.html'); await p5.waitForTimeout(3500);
    const e5 = await p5.evaluate(async () => {
      const vus = sel => [...document.querySelectorAll(sel + ' img')].map(i => i.getAttribute('src')).filter(s => /sticker-/.test(s));
      const charge = async src => { const i = new Image(); i.src = src; try { await i.decode(); return i.naturalHeight; } catch (e) { return 0; } };
      const montres = [...vus('#album'), ...vus('#exploits'), ...vus('#paliers'), ...vus('#avent')];
      return { montres, hauts: await Promise.all(montres.map(charge)), dos: ['#album', '#exploits', '#paliers'].map(s => document.querySelectorAll(s + ' .stk.dos').length),
        surprise: [...document.querySelectorAll('#album h3')].filter(h => h.textContent === 'Surprise').length };
    });
    const attendus = ['img/sticker-assis.png', 'img/sticker-laser.png', 'img/sticker-h1.png'];
    console.log('2.5 stickers d\'Alexis', e5.montres.length === 3 && attendus.every(a => e5.montres.includes(a)) && e5.hauts.every(h => h === 400) && e5.dos.every(n => n > 0) && e5.surprise > 0 ? 'OK ' : 'ÉCHEC',
      'dessins montrés :', e5.montres.join(' ') || 'aucun', '| dos (collection, exploits, paliers) :', e5.dos.join(' / '), '| « Surprise » :', e5.surprise);
    await p5.locator('#album').screenshot({ path: `${__dirname}/captures/album-2.5.png` });
    await ctx.close(); }
  // 2.7.5 : un déplacement garde sa dernière image jusqu'à ce que la nouvelle place soit posée (dans le même tick), puis
  // l'animation est retirée : pas une image où Ramsès revient à son ancienne place
  { const dp = await pg.evaluate(async () => {
      const mv = document.querySelector('#mv'), a37 = () => mv.getAnimations().filter(a => JSON.stringify(a.effect.getKeyframes()).includes('37px')).length;
      let pendant = null, vivante = null;
      await deplacer([{ transform: 'translateX(0px)' }, { transform: 'translateX(37px)' }], 150, 'linear', () => { pendant = getComputedStyle(mv).transform; vivante = a37(); });
      return { pendant, vivante, apres: a37() };
    });
    console.log('2.7.5 déplacement tenu ', dp.pendant === 'matrix(1, 0, 0, 1, 37, 0)' && dp.vivante === 1 && dp.apres === 0 ? 'OK ' : 'ÉCHEC',
      `pendant la mise à jour : ${dp.pendant} (animation encore là : ${dp.vivante}) ; ensuite : ${dp.apres} animation`); }
  const sons = await pg.evaluate(() => window.__sons + document.querySelectorAll('audio, video').length);
  console.log('aucun son', sons === 0 ? 'OK' : 'ÉCHEC (' + sons + ')');
  console.log('erreurs', err); await b.close();
})();
