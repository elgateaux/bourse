#!/usr/bin/env node
// Musique de secours, calculée (aucun échantillon, aucun réseau) : piano feutré et nappe de cordes,
// accords de septième majeure à 72 battements par minute, fondus d'entrée et de sortie.
// Usage : node musique.mjs <durée_s> <sortie.wav> [rms_dbfs=-30]
// À n'utiliser que faute de mieux : une vraie musique libre de droits (catalogue HyperFrames
// via /media-use, ou une piste choisie par l'autrice) sonne toujours mieux.
import { writeFileSync } from "node:fs";

const DUREE = parseFloat(process.argv[2]);
const SORTIE = process.argv[3];
const RMS = parseFloat(process.argv[4] ?? "-30");
if (!DUREE || !SORTIE) { console.error("usage : node musique.mjs <durée_s> <sortie.wav> [rms_dbfs]"); process.exit(1); }

const SR = 32000, BPM = 72, TEMPS = 60 / BPM, MESURE = 4 * TEMPS;
// ré maj7, sol maj7, si min7, la 6 : sobre et lumineux
const ACCORDS = [[50, 57, 61, 64, 66], [43, 55, 59, 62, 66], [47, 54, 57, 62, 66], [45, 52, 57, 61, 66]];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const N = Math.floor(DUREE * SR);
const G = new Float32Array(N), D = new Float32Array(N);

// note de piano : partiels qui s'éteignent, attaque douce
function piano(t0, m, vel, pan) {
  const f = hz(m), i0 = Math.floor(t0 * SR), long = Math.floor(3.2 * SR);
  for (let i = 0; i < long && i0 + i < N; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 1.6);
    const v = (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 2.5)
      + 0.12 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 4)) * env * vel;
    G[i0 + i] += v * (1 - pan); D[i0 + i] += v * pan;
  }
}
for (let i = 0; i < N; i++) {
  // nappe : accord courant, fondu enchaîné sur 1,2 s
  const t = i / SR, k = Math.floor(t / MESURE), dans = t - k * MESURE;
  let l = 0, r = 0;
  for (const [kk, g0] of [[k, Math.min(1, dans / 1.2)], [k - 1, Math.max(0, 1 - dans / 1.2)]]) {
    if (kk < 0 || g0 <= 0) continue;
    const g = 0.5 - 0.5 * Math.cos(Math.PI * g0);
    for (const m of ACCORDS[kk % 4].slice(0, 4)) {
      const f = hz(m + 12);
      l += g * Math.sin(2 * Math.PI * f * t) * 0.05;
      r += g * Math.sin(2 * Math.PI * f * 1.004 * t) * 0.05;
    }
  }
  G[i] += l; D[i] += r;
}
// piano : basse au premier temps, arpège montant en croches pointées
for (let k = 0; k * MESURE < DUREE; k++) {
  const a = ACCORDS[k % 4], t = k * MESURE;
  piano(t, a[0] - 12, 0.5, 0.45);
  if (t > 2) [1, 2, 3, 4, 3].forEach((n, j) => piano(t + j * TEMPS * 0.75, a[n] + 12, 0.22 - j * 0.02, j % 2 ? 0.62 : 0.38));
}
// fondus et niveau
let s2 = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, f = Math.min(1, t / 2.5, (DUREE - t) / 3.5);
  G[i] *= f; D[i] *= f; s2 += G[i] * G[i];
}
const gain = 10 ** (RMS / 20) / Math.sqrt(s2 / N);
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(G[i] * gain * 32767))), i * 4);
  data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(D[i] * gain * 32767))), i * 4 + 2);
}
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24);
h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
writeFileSync(SORTIE, Buffer.concat([h, data]));
console.log(`musique : ${DUREE.toFixed(1)} s, RMS ${RMS} dBFS → ${SORTIE}`);
