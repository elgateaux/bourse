const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  // fichiers sondés exprès (dessins pas encore livrés) : leur absence est normale
  const SONDE = /img\/naturel-(etire-croissant|attaque|bond|peur|course-\d|cache-peur)\.png/;
  const err = []; pg.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push(m.text() + ' ' + (m.location().url || '')); }); pg.on('pageerror', e => err.push(String(e)));
  // le chat est muet : on compte tout ce qui pourrait faire du son
  await pg.addInitScript(() => {
    window.__sons = 0;
    const compte = C => C && function (...a) { window.__sons++; return new C(...a); };
    window.AudioContext = compte(window.AudioContext); window.webkitAudioContext = compte(window.webkitAudioContext); window.Audio = compte(window.Audio);
    const jouer = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__sons++; return jouer.call(this); };
  });
  await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(3500);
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
  await ligne('Raccourci'); await pg.waitForTimeout(2500);
  console.log('après interruption : objets temporaires', await pg.evaluate(() => [...document.querySelectorAll('img.objet')].filter(e => !e.src.includes('jouet')).length), ', chat visible :', await pg.evaluate(() => document.querySelector('#chat').style.visibility !== 'hidden'));
  await ligne('Raccourci'); await pg.waitForTimeout(3500);
  // 5. triple clic au naturel : le cœur avec le prénom
  await ligne('Triple-clic'); await pg.waitForTimeout(6500);
  const toile = await pg.evaluate(() => { const c = document.querySelector('canvas.dessin'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let rouge = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i + 1] < 80 && d[i + 3] > 200) rouge++; return { w: c.width, h: c.height, rouge }; });
  console.log('cœur', toile && toile.rouge > 200 ? 'OK' : 'ÉCHEC', JSON.stringify(toile), '|', await cap());
  await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-coeur.png` });
  const sons = await pg.evaluate(() => window.__sons + document.querySelectorAll('audio, video').length);
  console.log('aucun son', sons === 0 ? 'OK' : 'ÉCHEC (' + sons + ')');
  console.log('erreurs', err); await b.close();
})();
