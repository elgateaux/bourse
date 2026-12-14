// Endurance : l'application tourne longtemps au rythme le plus vif, sans erreur, sans fuite de mémoire
// ni accumulation d'éléments dans la page. Usage : xvfb-run -a node tests/test-endurance.js [minutes, 10 par défaut]
const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
const MIN = +process.argv[2] || 10;
(async () => {
  const ud = path.join(__dirname, 'test-userdata-endurance');
  fs.rmSync(ud, { recursive: true, force: true });
  const app = await electron.launch({ executablePath: path.join(__dirname, '..', 'windows', 'node_modules', 'electron', 'dist', 'electron'), args: [path.join(__dirname, '..', 'windows', 'app'), `--user-data-dir=${ud}`, '--no-sandbox', '--affichage=normal', '--js-flags=--expose-gc'] });
  let pg = await app.firstWindow();
  // fichiers sondés exprès (dessins attendus) : leur absence est normale
  const SONDE = /img\/naturel-(peur|course-\d|cache-peur|porte)\.png/;
  const err = [];
  const suivre = p => { p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !SONDE.test(m.location().url || '') && !/Electron Security Warning/.test(m.text())) err.push(m.type() + ': ' + m.text() + ' ' + (m.location().url || '')); }); p.on('pageerror', e => err.push(String(e))); };
  suivre(pg);
  await pg.waitForFunction(() => document.documentElement.classList.contains('bureau'), null, { timeout: 30000 });
  // rythme le plus vif, pour vivre beaucoup de scènes en peu de temps
  await pg.evaluate(() => { const r = JSON.parse(localStorage.getItem('chat-bureau')); r.rythme = 'vif'; r.phrases = 'souvent'; localStorage.setItem('chat-bureau', JSON.stringify(r)); location.reload(); });
  await pg.waitForTimeout(1500);
  pg = (await app.windows())[0]; suivre(pg);
  await pg.waitForFunction(() => document.documentElement.classList.contains('bureau'), null, { timeout: 30000 });
  const mesure = async () => {
    const page = await pg.evaluate(() => { if (window.gc) gc(); return { noeuds: document.getElementsByTagName('*').length, tas: Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10, src: ([...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1') || { getAttribute: () => '' }).getAttribute('src').split('/').pop() }; });
    const m = await app.evaluate(({ app }) => app.getAppMetrics().reduce((t, p) => ({ cpu: t.cpu + p.cpu.percentCPUUsage, mem: t.mem + p.memory.workingSetSize / 1024 }), { cpu: 0, mem: 0 }));
    return { ...page, cpu: Math.round(m.cpu * 10) / 10, mem: Math.round(m.mem) };
  };
  // une souris qui bouge, comme quelqu'un qui travaille : sans elle, il s'endort au bout de 3 minutes
  const bouger = async s => {
    const r = await pg.evaluate(() => { const e = [...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1'); const b = e ? e.getBoundingClientRect() : { x: 300, y: 200, width: 100, height: 80 }; return { x: b.x + b.width / 2, y: b.y + b.height / 2, W: innerWidth, H: innerHeight }; }).catch(() => null);
    if (!r) return;
    const k = s % 12;
    if (k === 0) for (let j = 0; j < 8; j++) await pg.mouse.move(r.x + (j % 2 ? 25 : -25), r.y, { steps: 4 });        // caresse
    else if (k === 4) await pg.mouse.move(Math.random() * r.W, r.H - 8, { steps: 12 });                               // le long de la barre des tâches
    else await pg.mouse.move(Math.random() * r.W, Math.random() * r.H * .6, { steps: 6 });                            // ailleurs
  };
  await mesure();   // la première mesure du processeur sert de point de départ
  const pts = [];
  const vues = new Set();
  for (let i = 0; i <= MIN; i++) {
    if (i) for (let s = 0; s < 60; s++) { if (s % 4 === 0) await bouger(s); vues.add(await pg.evaluate(() => ([...document.querySelectorAll('#l1,#l2')].find(e => e.style.opacity === '1') || { getAttribute: () => '' }).getAttribute('src').split('/').pop()).catch(() => '')); await pg.waitForTimeout(1000); }
    const p = await mesure(); pts.push(p);
    console.log(`${i} min : ${p.noeuds} éléments, tas JS ${p.tas} Mo, mémoire totale ${p.mem} Mo, processeur ${p.cpu} %, image ${p.src}`);
  }
  const a = pts[1] || pts[0], z = pts[pts.length - 1];
  const ok = !err.length && z.noeuds < a.noeuds * 1.5 + 50 && z.tas < a.tas * 2 + 5;
  const cpu = pts.slice(1).reduce((t, p) => t + p.cpu, 0) / Math.max(1, pts.length - 1);
  console.log(`endurance ${MIN} min`, ok ? 'OK' : 'ÉCHEC', `éléments ${a.noeuds} → ${z.noeuds}, tas ${a.tas} → ${z.tas} Mo ; processeur ${cpu.toFixed(1)} % en moyenne ; ${vues.size} images différentes vues : ${[...vues].filter(Boolean).sort().join(' ')}`);
  console.log('erreurs', err.slice(0, 20));
  await app.close();
  fs.rmSync(ud, { recursive: true, force: true });
  if (!ok) process.exit(1);
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
