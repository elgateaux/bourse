const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const err = []; pg.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); pg.on('pageerror', e => err.push(String(e)));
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
  await pg.waitForTimeout(3000);
  // 4. nouvelles scènes : chacune démarre, montre ses objets et range tout si on l'interrompt
  await pg.click('#tenues button[data-id="naturel"]'); const t3 = Date.now();
  while (Date.now() - t3 < 30000 && !(await src()).includes('naturel-')) await pg.waitForTimeout(200);
  console.log('retour au naturel en', Date.now() - t3, 'ms'); await pg.waitForTimeout(2500);
  const ligne = async q => { const i = await pg.evaluate(q => [...document.querySelectorAll('#reactions tr')].findIndex(t => t.textContent.includes(q)), q); await pg.locator('#reactions tr').nth(i).locator('button').click(); };
  const cap = () => pg.evaluate(() => document.querySelector('#cap').textContent);
  for (const [q, attendu, ms] of [['pelote de laine roule', 'pelote', 13000], ['carton tombe', 'carton', 13000], ['oiseau se pose', 'oiseau', 6000], ['souris passe', 'souris', 4000], ['jouet et vous', 'jouet', 16000]]) {
    await ligne(q); await pg.waitForTimeout(ms);
    const objets = await pg.evaluate(() => [...document.querySelectorAll('img.objet')].map(e => e.getAttribute('src').replace('img/', '')));
    await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-${attendu}.png` });
    console.log(attendu.padEnd(7), objets.some(o => o.includes(attendu)) || (attendu === 'jouet' && !await pg.evaluate(() => document.querySelector('#bouche').hidden)) ? 'OK ' : 'ÉCHEC', objets.join(' '), '|', await cap());
  }
  await ligne('Raccourci'); await pg.waitForTimeout(2500);
  console.log('après interruption : objets temporaires', await pg.evaluate(() => [...document.querySelectorAll('img.objet')].filter(e => !e.src.includes('jouet')).length), ', chat visible :', await pg.evaluate(() => document.querySelector('#chat').style.visibility !== 'hidden'));
  await ligne('Raccourci'); await pg.waitForTimeout(3500);
  // 5. triple clic au naturel : le cœur avec le prénom
  await ligne('Triple-clic'); await pg.waitForTimeout(6500);
  const toile = await pg.evaluate(() => { const c = document.querySelector('canvas.dessin'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let rouge = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i + 1] < 80 && d[i + 3] > 200) rouge++; return { w: c.width, h: c.height, rouge }; });
  console.log('cœur', toile && toile.rouge > 200 ? 'OK' : 'ÉCHEC', JSON.stringify(toile), '|', await cap());
  await pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/scene-coeur.png` });
  console.log('erreurs', err); await b.close();
})();
