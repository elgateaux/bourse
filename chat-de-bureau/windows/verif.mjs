import * as ResEdit from 'resedit'; import * as PE from 'pe-library'; import fs from 'node:fs';
const exe = process.argv[2];
const bin = PE.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true });
const res = PE.NtExecutableResource.from(bin);
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
for (const l of vi.getAllLanguagesForStringValues()) console.log(l, vi.getStringValues(l).ProductName, vi.getStringValues(l).FileDescription, vi.getStringValues(l).FileVersion);
const g = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
console.log('groupes d\'icônes', g.map(x => x.id + ':' + x.icons.map(i => i.width || 256).join(',')));
