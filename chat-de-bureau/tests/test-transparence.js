// Le chat doit être sur un fond transparent, quel que soit le thème de Windows (clair ou sombre).
// Lance l'application trois fois (thème clair, thème sombre, contraste élevé), photographie la fenêtre du bureau
// avec sa couche alpha et compte les pixels opaques hors du chat. Usage : xvfb-run -a node tests/test-transparence.js
const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
const EXE = path.join(__dirname, '..', 'windows', 'node_modules', 'electron', 'dist', 'electron');
const APP = path.join(__dirname, '..', 'windows', 'app');

async function essai(theme) {
  const ud = path.join(__dirname, 'test-userdata-' + theme);
  fs.rmSync(ud, { recursive: true, force: true });
  // carte graphique logicielle (SwiftShader) : sans elle, Electron coupe l'accélération de lui-même dans ce conteneur,
  // et on ne verrait pas si c'est bien main.js qui la coupe
  // 2.7 : --affichage=normal : sous Xvfb sans compositeur, le contrôle automatique verrait un fond noir et relancerait
  // l'application dans un autre mode (c'est tests/test-affichage.js qui vérifie ce contrôle)
  const args = [APP, `--user-data-dir=${ud}`, '--no-sandbox', '--affichage=normal', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  if (theme === 'sombre') args.push('--force-dark-mode');
  const app = await electron.launch({ executablePath: EXE, args });
  const pg = await app.firstWindow();
  // sous Linux, le thème sombre d'Electron n'atteint pas toujours la page : on le force aussi dans la page
  if (theme === 'sombre') { await app.evaluate(async ({ app, nativeTheme }) => { await app.whenReady(); nativeTheme.themeSource = 'dark'; }); await pg.emulateMedia({ colorScheme: 'dark' }); }
  // thème à contraste élevé de Windows (couleurs forcées)
  if (theme === 'contraste') await pg.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
  await pg.waitForFunction(() => document.documentElement.classList.contains('bureau'), null, { timeout: 30000 });
  await pg.waitForTimeout(4000);
  const sombre = await pg.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const r = await app.evaluate(async ({ app, BrowserWindow }) => {
    const w = BrowserWindow.getAllWindows()[0];
    // charge du processeur sur 5 s (la première mesure d'Electron sert de point de départ)
    app.getAppMetrics(); await new Promise(f => setTimeout(f, 5000));
    const gpu = app.isHardwareAccelerationEnabled(), cpu = app.getAppMetrics().reduce((t, m) => t + m.cpu.percentCPUUsage, 0);
    const im = await w.webContents.capturePage();
    const { width, height } = im.getSize(), px = im.toBitmap();   // BGRA
    let opaques = 0, coins = [];
    for (let i = 3; i < px.length; i += 4) if (px[i] > 8) opaques++;
    for (const [x, y] of [[2, 2], [width - 3, 2], [2, height - 3], [width - 3, height - 3], [Math.round(width / 2), 2]]) coins.push(px[(y * width + x) * 4 + 3]);
    return { gpu, cpu, width, height, opaques, part: opaques / (width * height), coins, png: im.toPNG().toString('base64'), fond: w.getBackgroundColor ? w.getBackgroundColor() : '' };
  });
  fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'captures', `transparence-${theme}.png`), Buffer.from(r.png, 'base64'));
  // le chat et ses bulles occupent une petite part de la fenêtre ; un fond plein en occuperait 100 %
  // et la fenêtre est dessinée sans la carte graphique (1.9.1 : fond noir sur certains PC Windows sinon)
  const ok = r.coins.every(a => a === 0) && r.part < 0.35 && r.gpu === false;
  console.log(`thème ${theme} (prefers-color-scheme: dark = ${sombre})`, ok ? 'OK' : 'ÉCHEC', `${r.width}×${r.height}, ${(r.part * 100).toFixed(1)} % de pixels opaques, alpha des coins ${r.coins.join(' ')}, accélération graphique ${r.gpu ? 'active' : 'coupée'}, processeur ${r.cpu.toFixed(1)} %`);
  await app.close();
  fs.rmSync(ud, { recursive: true, force: true });
  return ok;
}

(async () => {
  const r = [await essai('clair'), await essai('sombre'), await essai('contraste')];
  if (r.includes(false)) process.exit(1);
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
