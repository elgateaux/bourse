// Construit l'application Windows (x64) depuis Linux : paquet Electron, icône et informations du .exe,
// puis installeur NSIS (et archive portable avec --portable). Usage : node construire.mjs [--portable]   (après python3 preparer.py)
import { packager } from '@electron/packager';
import * as ResEdit from 'resedit';
import * as PE from 'pe-library';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const VERSION = JSON.parse(fs.readFileSync(path.join(ICI, 'app', 'package.json'))).version;
const ELECTRON = JSON.parse(fs.readFileSync(path.join(ICI, 'node_modules', 'electron', 'package.json'))).version;
const NOM = 'Chat de bureau';

// 1. paquet Electron pour Windows x64 (sans Wine : l'icône est posée ensuite par resedit)
const [dossier] = await packager({
  dir: path.join(ICI, 'app'), out: path.join(ICI, 'dist'), platform: 'win32', arch: 'x64',
  electronVersion: ELECTRON, name: NOM, executableName: NOM, appVersion: VERSION,
  overwrite: true, asar: false, prune: false, quiet: true
});
console.log('paquet :', dossier, '— Electron', ELECTRON);
// langues de l'interface Chromium : on garde le français et l'anglais (secours), soit 47 Mo de moins
for (const f of fs.readdirSync(path.join(dossier, 'locales'))) if (!['fr.pak', 'en-US.pak'].includes(f)) fs.rmSync(path.join(dossier, 'locales', f));

// 2. icône et informations du fichier Chat de bureau.exe
const exe = path.join(dossier, `${NOM}.exe`);
const bin = PE.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true });
const res = PE.NtExecutableResource.from(bin);
const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(ICI, 'icone.ico')));
const groupes = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const g = groupes[0];
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, ico.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
const [a, b, c] = VERSION.split('.').map(Number);
vi.setFileVersion(a, b, c, 0); vi.setProductVersion(a, b, c, 0);
for (const l of vi.getAllLanguagesForStringValues()) {
  vi.setStringValues(l, {
    ProductName: NOM, FileDescription: NOM, InternalName: NOM, OriginalFilename: `${NOM}.exe`,
    CompanyName: NOM, LegalCopyright: '', FileVersion: VERSION, ProductVersion: VERSION
  });
}
vi.outputToResourceEntries(res.entries);
res.outputResource(bin);
fs.writeFileSync(exe, Buffer.from(bin.generate()));
console.log('icône et informations posées sur', path.basename(exe));

// 3. installeur (NSIS) et archive portable
const livr = path.join(ICI, 'livrables');
fs.mkdirSync(livr, { recursive: true });
execFileSync('makensis', ['-V2', `-DVERSION=${VERSION}`, `-DSOURCE=${dossier}`, `-DSORTIE=${path.join(livr, `Installer ${NOM}.exe`)}`, path.join(ICI, 'installeur.nsi')], { stdio: 'inherit' });
const zip = path.join(livr, 'Chat-de-bureau-portable.zip');
fs.rmSync(zip, { force: true });
if (process.argv.includes('--portable')) {
const portable = path.join(ICI, 'dist', NOM);
fs.rmSync(portable, { recursive: true, force: true });
fs.cpSync(dossier, portable, { recursive: true });
execFileSync('zip', ['-qr9', zip, NOM], { cwd: path.join(ICI, 'dist') });
fs.rmSync(portable, { recursive: true, force: true });
}
for (const f of fs.readdirSync(livr)) console.log(f, (fs.statSync(path.join(livr, f)).size / 1048576).toFixed(1), 'Mo');
