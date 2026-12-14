// 2.6 : la loupe (un sticker trouvé en grand) et le passage de l'album d'une installation à l'autre (code à copier).
// Lancer depuis chat-de-bureau, la page servie sur le port 8766 : node tests/test-v26.js
const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(`${__dirname}/captures`, { recursive: true });
  const b = await chromium.launch();
  const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte)\.png/;
  let echecs = 0;
  const ok = (nom, c, info = '') => { if (!c) echecs++; console.log(nom.padEnd(40), c ? 'OK ' : 'ÉCHEC', info); };
  const auj = (() => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; })();
  // deux installations : deux contextes, donc deux stockages séparés
  async function page(etat, perms = []) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    if (perms.length) await ctx.grantPermissions(perms, { origin: 'http://127.0.0.1:8766' });
    const pg = await ctx.newPage(), err = [];
    pg.on('console', m => { if (m.type() === 'error' && !SONDE.test(m.location().url || '')) err.push(m.text()); });
    pg.on('pageerror', e => err.push(String(e)));
    await pg.addInitScript(e => { if (!localStorage.getItem('chat-bureau')) localStorage.setItem('chat-bureau', JSON.stringify(e)); }, etat);
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.waitForTimeout(2500);
    return { pg, err };
  }
  const R = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('chat-bureau')));

  // A : l'album de la page dans l'application Claude
  const A = await page({ cadeauJour: auj, lues: 7, mot: 7, prenom: 'Alexis',
    album: { requin: 2, rond: 1, assis: 1, ronron: 1 }, via: { requin: 'paquet', rond: 'trouvaille', assis: 'paquet', ronron: 'action' },
    quand: { requin: '2026-12-2', rond: '2026-12-5', assis: '2026-12-9', ronron: '2026-12-3' },
    stats: { jours: 12, actif: 300, caresses: 40, trouv: 9, trouvN: 2, trouvJour: auj, dim: 5, dimJ: auj, suite: 4, jour: auj, lancers: 3 } }, ['clipboard-read', 'clipboard-write']);
  // B : l'album de l'application Windows, plus récent, avec d'autres stickers
  const B = await page({ cadeauJour: auj, lues: 2,
    album: { requin: 1, assis: 3, carton: 1 }, via: { requin: 'trouvaille', assis: 'paquet', carton: 'paquet' },
    quand: { requin: '2026-12-11', assis: '2026-12-1', carton: '2026-12-12' },
    stats: { jours: 3, actif: 900, caresses: 10, trouvN: 0, trouvJour: auj, jour: auj, suite: 1 } });

  // 1. Copier mon album (A)
  await A.pg.click('#albumCopier'); await A.pg.waitForTimeout(400);
  const code = await A.pg.inputValue('#albumCode'), txtA = await A.pg.textContent('#transfertTxt');
  ok('code d\'album', /^RAMSES-ALBUM-1z?-[A-Za-z0-9_-]+$/.test(code), `${code.length} caractères`);
  ok('code copié (presse-papiers permis)', /^Code copié/.test(txtA) && (await A.pg.evaluate(() => navigator.clipboard.readText())) === code, txtA.slice(0, 40));
  // le code se lit hors de la page : base64 (URL), compressé en deflate brut si « z »
  const lire = c => { const [, z, b64] = c.match(/^RAMSES-ALBUM-1(z?)-(.+)$/), u = Buffer.from(b64, 'base64url'); return JSON.parse((z ? require('zlib').inflateRawSync(u) : u).toString('utf8')); };
  const contenu = (d => ({ cles: Object.keys(d).sort().join(','), texte: JSON.stringify(d) }))(lire(code));
  ok('le code ne dit que l\'album', contenu.cles === 'a,l,m,q,s,v' && !/Alexis|Lilou|prenom|tenue|zone/.test(contenu.texte), contenu.cles);

  // 2. Reprendre un album (B) : les deux s'additionnent
  await B.pg.click('#albumReprendre'); await B.pg.fill('#albumCode', `  voici le code :\n${code.slice(0, 30)}\n${code.slice(30)}  `);
  await B.pg.click('#albumAjouter'); await B.pg.waitForTimeout(400);
  let r = await R(B.pg), txtB = await B.pg.textContent('#transfertTxt');
  ok('message après reprise', /2 stickers de plus/.test(txtB), txtB.slice(0, 60));
  ok('album additionné', JSON.stringify(r.album) === JSON.stringify({ requin: 2, assis: 3, carton: 1, rond: 1, ronron: 1 }), JSON.stringify(r.album));
  ok('date la plus ancienne et sa voie', r.quand.requin === '2026-12-2' && r.via.requin === 'paquet' && r.quand.assis === '2026-12-1' && r.quand.rond === '2026-12-5' && r.via.rond === 'trouvaille', `${r.quand.requin} ${r.via.requin} ${r.quand.assis}`);
  ok('compteurs : le plus grand', r.stats.jours === 12 && r.stats.actif === 900 && r.stats.caresses === 40 && r.stats.lancers === 3 && r.lues === 7, JSON.stringify(r.stats));
  ok('compteurs du jour : ceux d\'ici', r.stats.trouvN === 0 && r.stats.suite === 1 && !('dim' in r.stats) && !('trouv' in r.stats), `trouvN ${r.stats.trouvN}, suite ${r.stats.suite}`);
  ok('nouveaux marqués « nouveau »', ['rond', 'ronron'].every(id => r.neufs.includes(id)) && !r.neufs.includes('requin'), r.neufs.join(','));
  ok('réglages de B intacts', r.prenom === undefined || r.prenom === 'Alexis', String(r.prenom));
  // la même chose une deuxième fois : rien ne change
  await B.pg.click('#albumReprendre'); await B.pg.fill('#albumCode', code); await B.pg.click('#albumAjouter'); await B.pg.waitForTimeout(300);
  const r2 = await R(B.pg);
  ok('reprendre deux fois : rien ne change', JSON.stringify(r2.album) === JSON.stringify(r.album) && /Aucun sticker de plus/.test(await B.pg.textContent('#transfertTxt')));
  // un code abîmé, puis un code trafiqué : refusés ou filtrés
  await B.pg.click('#albumReprendre'); await B.pg.fill('#albumCode', code.slice(0, 40)); await B.pg.click('#albumAjouter'); await B.pg.waitForTimeout(300);
  ok('code incomplet refusé', /pas reconnu/.test(await B.pg.textContent('#transfertTxt')));
  await B.pg.click('#albumReprendre'); await B.pg.fill('#albumCode', 'bonjour'); await B.pg.click('#albumAjouter'); await B.pg.waitForTimeout(300);
  ok('texte quelconque refusé', /pas reconnu/.test(await B.pg.textContent('#transfertTxt')));
  const truque = `RAMSES-ALBUM-1-${Buffer.from(JSON.stringify({ a: { inconnu: 5, oups: -3, plume: 'x', bisou: 1e9, __proto__x: 1 }, v: { bisou: '<b>' }, q: { bisou: 'demain' }, s: { jours: 'beaucoup', actif: 1e400, caresses: 1e12, 'x y': 4 }, l: -1, m: 'a' })).toString('base64url')}`;
  await B.pg.click('#albumReprendre'); await B.pg.fill('#albumCode', truque); await B.pg.click('#albumAjouter'); await B.pg.waitForTimeout(300);
  const r3 = await R(B.pg);
  ok('code trafiqué filtré', !('inconnu' in r3.album) && !('oups' in r3.album) && !('plume' in r3.album) && r3.album.bisou === 999 && r3.via.bisou !== '<b>' && r3.quand.bisou !== 'demain'
    && r3.stats.jours === 12 && r3.stats.actif === 900 && r3.stats.caresses === 1e7 && !('x y' in r3.stats) && r3.lues === 7, `bisou ${r3.album.bisou}, caresses ${r3.stats.caresses}`);
  // l'album affiché suit
  const vus = await B.pg.evaluate(() => [...document.querySelectorAll('#albumSec [data-voir]')].map(e => e.dataset.voir));
  ok('album redessiné', ['rond', 'ronron', 'carton', 'bisou'].every(id => vus.includes(id)), `${vus.length} vignettes à ouvrir`);
  await B.pg.click('#transfertFin');
  ok('Fermer cache le bloc', await B.pg.isHidden('#transfert'));

  // 3. Copier sans presse-papiers (B n'a pas la permission) : le code reste sélectionné, Ctrl+C suffit
  await B.pg.click('#albumCopier'); await B.pg.waitForTimeout(400);
  const txtB2 = await B.pg.textContent('#transfertTxt'), sel = await B.pg.evaluate(() => { const t = document.querySelector('#albumCode'); return t.selectionEnd - t.selectionStart === t.value.length && t.value.length > 20; });
  ok('sans permission : code sélectionné', sel && /(Code copié|Ctrl\+C)/.test(txtB2), txtB2.slice(0, 50));

  // 4. La loupe : seulement les stickers trouvés
  const vides = await A.pg.evaluate(() => document.querySelectorAll('.case.vide [data-voir], [data-voir] .stk.dos').length);
  ok('aucune loupe sur un sticker pas gagné', vides === 0);
  await A.pg.locator('#albumSec [data-voir="requin"]').scrollIntoViewIfNeeded();
  await A.pg.click('#albumSec [data-voir="requin"]'); await A.pg.waitForTimeout(400);
  const lp = await A.pg.evaluate(() => ({ vu: !document.querySelector('#loupe').hidden, nom: document.querySelector('#loupeNom').textContent, h: Math.round(document.querySelector('#loupeVis .stk').getBoundingClientRect().height), reflet: !!document.querySelector('#loupeVis .reflet'), focus: document.activeElement.id, bas: document.querySelector('#loupeBas').textContent }));
  ok('loupe ouverte en grand', lp.vu && lp.nom === 'Ramsès requin' && lp.h >= 200 && lp.reflet && lp.focus === 'loupeFin' && /Trouvé 2 fois/.test(lp.bas), JSON.stringify(lp));
  const box = await A.pg.locator('#loupeVis').boundingBox();
  await A.pg.mouse.move(box.x + box.width * .9, box.y + box.height * .2); await A.pg.waitForTimeout(150);
  const pente = await A.pg.evaluate(() => getComputedStyle(document.querySelector('#loupeVis')).getPropertyValue('--ry'));
  ok('il penche vers le pointeur', parseFloat(pente) > 5, pente);
  await A.pg.screenshot({ path: `${__dirname}/captures/loupe-2.6.png` });
  await A.pg.keyboard.press('Tab');
  ok('Tab reste dans la loupe', await A.pg.evaluate(() => document.querySelector('#loupe').contains(document.activeElement)));
  await A.pg.keyboard.press('Escape'); await A.pg.waitForTimeout(200);
  ok('Échap referme, le focus revient', await A.pg.evaluate(() => document.querySelector('#loupe').hidden && document.activeElement.dataset.voir === 'requin'));
  await A.pg.keyboard.press('Enter'); await A.pg.waitForTimeout(200);
  ok('Entrée rouvre', await A.pg.isVisible('#loupe'));
  await A.pg.mouse.click(8, 8); await A.pg.waitForTimeout(200);
  ok('un clic à côté referme', await A.pg.isHidden('#loupe'));
  // un dessin d'Alexis trouvé : la loupe le montre ; pas gagné : rien à ouvrir
  const dessin = await A.pg.evaluate(() => { const v = document.querySelector('#albumSec [data-voir="assis"]'); if (!v) return 'absent'; v.click(); const s = document.querySelector('#loupeVis .stk'); const r = s ? (s.classList.contains('dessin') ? 'dessin' : 'autre') : 'rien'; document.querySelector('#loupeFin').click(); return r; });
  ok('un dessin trouvé s\'ouvre', dessin === 'dessin' || dessin === 'autre', dessin);
  await A.pg.evaluate(() => ouvrirLoupe('laser')); await A.pg.waitForTimeout(100);
  ok('jamais un sticker pas gagné', await A.pg.isHidden('#loupe'));
  // 5. Une image de tout l'album : un PNG avec les stickers trouvés (A en a 4 : une rangée de 4)
  { const att = A.pg.waitForEvent('download', { timeout: 30000 }).catch(() => null);
    await A.pg.click('#albumImage'); const dl = await att;
    const f = `${__dirname}/captures/album-image-2.6.png`; if (dl) await dl.saveAs(f);
    const png = dl ? require('fs').readFileSync(f) : Buffer.alloc(24), l = png.readUInt32BE(16), h = png.readUInt32BE(20);
    await A.pg.waitForTimeout(300);
    ok('image de tout l\'album', dl && /^album-ramses-\d{4}-\d{1,2}-\d{1,2}\.png$/.test(dl.suggestedFilename()) && l === 96 + 4 * 210 && h === 150 + 236 + 60 && png.length > 50000 && await A.pg.textContent('#albumImage') === 'Une image de tout l\'album',
      dl ? `${dl.suggestedFilename()} ${l}×${h}, ${Math.round(png.length / 1024)} Ko` : 'aucun téléchargement'); }
  // un album vide : pas d'image, un mot
  { const V = await page({ cadeauJour: auj, album: {} });
    let dl = false; V.pg.on('download', () => { dl = true; });
    await V.pg.click('#albumImage'); await V.pg.waitForTimeout(800);
    ok('album vide : pas d\'image', !dl && /encore vide/.test(await V.pg.textContent('#albumImage')), await V.pg.textContent('#albumImage')); }
  ok('pas d\'erreur', !A.err.length && !B.err.length, [...A.err, ...B.err].join(' | ').slice(0, 200));
  console.log(echecs ? `${echecs} échec(s)` : 'test 2.6 : tout est OK');
  await b.close();
  process.exit(echecs ? 1 : 0);
})();
