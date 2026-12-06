const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const err = []; pg.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); pg.on('pageerror', e => err.push(String(e)));
  await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(3500);
  const shot = n => pg.locator('#apercu').screenshot({ path: `${__dirname}/captures/${n}.png` });
  const src = () => pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); return e ? e.getAttribute('src') + ' w=' + e.style.width : '?'; });
  // 1. au naturel : il part se changer en requin, revient en marchant en 4 temps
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
  // 3. une autre tenue garde la marche à une image, sans erreur
  await pg.waitForTimeout(4000); await pg.click('#tenues button[data-id="dino"]'); await pg.waitForTimeout(9000);
  await pg.click('#transitions button[data-d="demarrer"]'); await pg.waitForTimeout(1300); console.log('dino', await src());
  await pg.waitForTimeout(3000);
  console.log('erreurs', err); await b.close();
})();
