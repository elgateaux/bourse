#!/usr/bin/env node
// Construit la composition HyperFrames d'une vidéo d'expo, style « Cartel ».
//
// Usage : node construire.mjs <dossier-projet>
// Lit dans le dossier : expo.json (la fiche), transcript.json (sortie de `hyperframes transcribe`),
// la voix et les médias qu'expo.json cite. Écrit index.html (composition 1080 x 1920) et
// plan.json (minutage retenu, couleurs prélevées), à relire avant le rendu.
// Aucune dépendance npm ; ffprobe et ffmpeg (requis par HyperFrames) servent à lire les médias.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIR = process.argv[2];
if (!DIR) { console.error("usage : node construire.mjs <dossier-projet>"); process.exit(1); }
const ICI = new URL(".", import.meta.url).pathname;
const expo = JSON.parse(readFileSync(join(DIR, "expo.json"), "utf8"));
const mots = existsSync(join(DIR, "transcript.json"))
  ? JSON.parse(readFileSync(join(DIR, "transcript.json"), "utf8")) : [];
const W = 1080, H = 1920;

// ------------------------------------------------------------------ médias
function sonde(fichier) {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "stream=width,height,codec_type:format=duration", "-of", "json", join(DIR, fichier)], { encoding: "utf8" });
  const j = JSON.parse(out);
  const v = (j.streams || []).find((s) => s.codec_type === "video");
  return { w: v?.width, h: v?.height, duree: parseFloat(j.format?.duration || "0") };
}
const estVideo = (f) => /\.(mp4|mov|m4v|webm)$/i.test(f);

// Couleur dominante : 24 x 24 pixels, on garde la teinte la plus présente parmi les pixels assez
// saturés, pondérée par la saturation. Sert à peindre le « mur » derrière l'œuvre.
function couleurs(fichier) {
  const args = ["-v", "error"];
  if (estVideo(fichier)) args.push("-ss", "1");
  args.push("-i", join(DIR, fichier), "-frames:v", "1", "-vf", "scale=24:24", "-f", "rawvideo", "-pix_fmt", "rgb24", "-");
  const buf = execFileSync("ffmpeg", args);
  const px = [];
  for (let i = 0; i < buf.length; i += 3) px.push(hsl(buf[i], buf[i + 1], buf[i + 2]));
  // mur : teinte la plus présente, pondérée par la saturation (la « couleur d'ensemble »)
  const bacs = new Array(36).fill(0);
  for (const [h, s, l] of px) if (s >= 0.18 && l > 0.12 && l < 0.9) bacs[Math.floor(h / 10) % 36] += s;
  const max = (t) => t.reduce((b, v, i) => (v > t[b] ? i : b), 0);
  const teinte = bacs[max(bacs)] > 0 ? max(bacs) * 10 + 5 : 30; // œuvre en noir et blanc : mur brun chaud
  // accent : teinte des 15 % de pixels les plus vifs (le soleil de Monet, le châle rouge…)
  const vifs = px.filter(([, , l]) => l > 0.2 && l < 0.85).sort((a, b) => b[1] - a[1]).slice(0, Math.ceil(px.length * 0.15));
  const bacsVifs = new Array(12).fill(0);
  for (const [h] of vifs) bacsVifs[Math.floor(h / 30) % 12]++;
  const teinteVive = vifs.length && vifs[0][1] > 0.25 ? max(bacsVifs) * 30 + 15 : teinte;
  return {
    teinte,
    mur: `hsl(${teinte} 30% 20%)`,          // mur de musée profond, jamais criard
    murClair: `hsl(${teinte} 28% 29%)`,
    accent: `hsl(${teinteVive} 70% 66%)`,   // mots-clés, filets, pastille « entrée libre »
  };
}
function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

// ------------------------------------------------------------------ minutage
const norme = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").trim();
function ancre(texte) {
  // comparaison sans espaces ni ponctuation : « Allez-y » retrouve le mot « Allez-y », « Cézanne, lui » deux mots
  const cible = norme(texte).replace(/ /g, "");
  for (let i = 0; i < mots.length; i++) {
    let acc = "";
    for (let k = i; k < mots.length && acc.length < cible.length; k++) acc += norme(mots[k].text).replace(/ /g, "");
    if (acc.startsWith(cible) && norme(mots[i].text).replace(/ /g, "") && cible.startsWith(norme(mots[i].text).replace(/ /g, ""))) return mots[i].start;
  }
  throw new Error(`ancre introuvable dans transcript.json : « ${texte} »`);
}
const finVoix = mots.length ? mots[mots.length - 1].end : 0;
const DECALAGE = expo.decalageVoix ?? 0.4;   // la voix démarre un peu après la première image
const plans = expo.plans.map((p) => ({ ...p }));
// Sans voix (pas de transcript.json) : chaque plan dure `mesures` mesures de la musique
// (4 temps à `tempo` battements par minute), ou `duree` secondes. Les coupes tombent sur les temps forts.
const SANS_VOIX = mots.length === 0;
const MESURE = (4 * 60) / (expo.tempo || 72);
if (SANS_VOIX) {
  let t = 0;
  for (const p of plans) { p.debut = +t.toFixed(3); t += p.duree ?? (p.mesures ?? 2) * MESURE; }
}
if (!SANS_VOIX) plans.forEach((p, i) => {
  if (i === 0) p.debut = 0;
  else if (p.debut == null && p.ancre) p.debut = +(ancre(p.ancre) + DECALAGE - 0.15).toFixed(3);
});
// les plans sans début s'intercalent à égale distance entre leurs voisins
for (let i = 1; i < plans.length && !SANS_VOIX; i++) {
  if (plans[i].debut != null) continue;
  let j = i; while (j < plans.length && plans[j].debut == null) j++;
  const a = plans[i - 1].debut, b = j < plans.length ? plans[j].debut : finVoix + DECALAGE - 0.2;
  for (let k = i; k < j; k++) plans[k].debut = +(a + ((b - a) * (k - i + 1)) / (j - i + 1)).toFixed(3);
}
const FIN = expo.dureeFin ?? 3.2;
const TOTAL = SANS_VOIX
  ? +(plans.at(-1).debut + (plans.at(-1).duree ?? (plans.at(-1).mesures ?? 2) * MESURE)).toFixed(3)
  : +(Math.max(finVoix + DECALAGE + 0.6, plans.at(-1).debut) + FIN).toFixed(3);
plans.forEach((p, i) => { p.fin = i + 1 < plans.length ? plans[i + 1].debut : TOTAL; p.duree = +(p.fin - p.debut).toFixed(3); });
for (const p of plans) if (p.duree < 1.2) throw new Error(`plan « ${p.type} » trop court (${p.duree} s) : revoir les ancres`);
if (TOTAL > 60) console.warn(`attention : ${TOTAL.toFixed(1)} s, au-delà du format visé (30-45 s)`);

// ------------------------------------------------------------------ couleurs et médias par plan
const cache = new Map();
for (const p of plans) {
  if (!p.media) continue;
  if (!cache.has(p.media)) cache.set(p.media, { ...sonde(p.media), ...couleurs(p.media) });
  p.m = { ...cache.get(p.media) };
  // le regard de l'humain prime : `mur` et `accent` dans expo.json remplacent les couleurs prélevées
  if (p.mur) Object.assign(p.m, { mur: p.mur, murClair: p.mur });
  if (p.accent) p.m.accent = p.accent;
}
const premier = plans.find((p) => p.m)?.m;
const ACCENT = expo.accent || premier?.accent || "hsl(30 70% 64%)";

// ------------------------------------------------------------------ HTML
const e = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
let n = 0;
const id = (pre) => `${pre}${++n}`;
const js = [];
const T = (t) => +t.toFixed(3);

function media(p, cls, ajust = "cover") {
  const src = e(p.media);
  if (estVideo(p.media)) {
    const debutClip = p.extrait ?? 0;
    return `<video class="${cls}" src="${src}" muted playsinline data-start="${T(p.debut)}" data-duration="${T(p.duree)}" data-media-start="${debutClip}" style="object-fit:${ajust}"></video>`;
  }
  return `<img class="${cls}" src="${src}" alt="" style="object-fit:${ajust}" />`;
}

// ------------------------------------------------------------------ texte cinétique
// Une ligne de texte : *mot* en italique couleur accent ; [[de|à|décimales|suffixe]] compte de « de » à « à ».
let nc = 0;
function ligne(s, t0) {
  let h = e(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  h = h.replace(/\[\[([^|\]]+)\|([^|\]]+)\|(\d)\|?([^\]]*)\]\]/g, (_, a, b, dec, suf) => {
    const cid = `c${++nc}`;
    js.push(`compte("${cid}", ${parseFloat(a)}, ${parseFloat(b)}, ${dec}, ${T(t0 + 0.25)});`);
    return `<span class="compteur" id="${cid}">${fr(parseFloat(a), +dec)}</span>${suf}`;
  });
  return h;
}
function fr(v, d) { const s = v.toFixed(d).replace(".", ","); return s.replace("-", "−"); }
// Groupes de lignes qui montent derrière un masque, puis cèdent la place au groupe suivant.
function cinetique(sid, p, place) {
  if (!p.textes?.length) return "";
  const out = p.textes.map((g, k) => {
    const t0 = p.debut + g.t;
    const fin = k + 1 < p.textes.length ? p.debut + p.textes[k + 1].t - 0.45 : null;
    const sel = `#${sid} .g${k} .in`;
    js.push(`tl.from("${sel}", {yPercent: 115, duration: 0.8, ease: "power4.out", stagger: 0.09}, ${T(t0)});`);
    if (fin) js.push(`tl.to("${sel}", {yPercent: -115, duration: 0.45, ease: "power3.in", stagger: 0.04}, ${T(fin)});`);
    const lignes = g.lignes.map((l) => `<span class="ligne"><span class="in">${ligne(l, t0)}</span></span>`).join("");
    return `<div class="groupe g${k}${g.grand ? " grand" : ""}">${lignes}</div>`;
  }).join("");
  return `<div class="cinetique ${place}">${out}</div>`;
}

// cadre de l'œuvre accrochée : on garde ses proportions dans une zone de 820 x 1000 max
function accroche(p, maxW = 880, maxH = 1000) {
  const r = p.m.w / p.m.h;
  let w = maxW, h = w / r;
  if (h > maxH) { h = maxH; w = h * r; }
  return { w: Math.round(w), h: Math.round(h) };
}

const scenes = [];
let voletVu = false;
for (const [i, p] of plans.entries()) {
  const sid = `p${i}`;
  const d0 = p.debut, d = p.duree;
  const mur = p.m?.mur || "var(--encre)";
  let html = "";
  if (p.type === "accroche") {
    html = `<div class="plein">${media(p, "fond")}</div><div class="voile-haut"></div>
${p.textes ? cinetique(sid, p, "haut") : `<p class="accroche-texte">${expo.accroche ? e(expo.accroche) : ""}</p>`}`;
    const L = p.loupe || { x: 0.5, y: 0.5, zoom: 1.6 };
    js.push(`tl.fromTo("#${sid} .fond", {scale: ${L.zoom}, xPercent: ${((0.5 - L.x) * 100 * (L.zoom - 1) / L.zoom).toFixed(2)}, yPercent: ${((0.5 - L.y) * 100 * (L.zoom - 1) / L.zoom).toFixed(2)}}, {scale: 1.02, xPercent: 0, yPercent: 0, duration: ${T(d)}, ease: "power1.inOut"}, ${T(d0)});`);
    js.push(`tl.from("#${sid} .accroche-texte", {opacity: 0, y: 30, duration: 0.9, ease: "power3.out"}, ${T(d0 + 0.25)});`);
  } else if (p.type === "titre") {
    const c = p.m ? accroche(p, 800, 560) : null;
    html = `<div class="mur" style="background:${mur}"></div>
${c ? `<div class="cadre" style="width:${c.w}px;height:${c.h}px;left:${Math.round((W - c.w) / 2)}px;top:${300 + (560 - c.h) / 2}px">${media(p, "oeuvre", "contain")}</div>` : ""}
<div class="bloc-titre${c ? "" : " seul"}">${c ? "" : '<div class="filet-or haut"></div>'}
  <p class="surtitre">${e(expo.surtitre || "Exposition")}</p>
  <h1>${expo.titreLettres ? expo.titre.split(" ").map((m) => `<span class="mot-titre">${[...m].map((l) => `<span class="lettre">${e(l)}</span>`).join("")}</span>`).join(" ") : e(expo.titre)}</h1>
  <p class="lieu">${e(expo.lieu)}${expo.dates ? ` · ${e(expo.dates)}` : ""}</p>
  ${expo.prix && !expo.sansPastille ? `<span class="pastille">${e(expo.prix)}</span>` : ""}
  ${c ? "" : '<div class="filet-or bas"></div>'}
</div>`;
    if (expo.titreLettres) js.push(`tl.from("#${sid} .lettre", {yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.045}, ${T(d0 + 0.35)});`);
    js.push(`tl.from("#${sid} .filet-or", {scaleX: 0, duration: 1.1, ease: "expo.inOut", stagger: 0.15}, ${T(d0 + 0.1)});`);
    if (c) js.push(`tl.from("#${sid} .cadre", {clipPath: "inset(0 0 100% 0)", duration: 1.0, ease: "expo.inOut"}, ${T(d0 + 0.1)});`);
    if (c) js.push(`tl.fromTo("#${sid} .cadre .oeuvre", {scale: 1.12}, {scale: 1.0, duration: ${T(d)}, ease: "power1.out"}, ${T(d0)});`);
    js.push(`tl.from("#${sid} .surtitre, #${sid} .lieu${expo.titreLettres ? "" : `, #${sid} h1`}", {opacity: 0, y: 28, duration: 0.8, ease: "power3.out", stagger: 0.12}, ${T(d0 + 0.5)});`);
    js.push(`tl.from("#${sid} .pastille", {opacity: 0, scale: 0.85, duration: 0.6, ease: "back.out(1.4)"}, ${T(d0 + 1.0)});`);
  } else if (p.type === "oeuvre" && p.plein) {
    // plein cadre (sculpture, photo de salle) : lente remontée de bas en haut
    html = `<div class="plein">${media(p, "fond")}</div><div class="voile-bas"></div>
<div class="cartel haut">
  <p class="artiste">${e(p.artiste || "")}</p>
  <p class="titre-oeuvre">${e(p.titre || "")}${p.annee ? `, <span>${e(p.annee)}</span>` : ""}</p>
  ${p.mention ? `<p class="mention">${e(p.mention)}</p>` : ""}
</div>${cinetique(sid, p, "bas")}`;
    js.push(`tl.fromTo("#${sid} .fond", {yPercent: 10, scale: 1.22}, {yPercent: 0, scale: 1.04, duration: ${T(d)}, ease: "power2.out"}, ${T(d0)});`);
    js.push(`tl.from("#${sid} .plein", {clipPath: "inset(100% 0 0 0)", duration: 1.0, ease: "expo.inOut"}, ${T(d0)});`);
    js.push(`tl.from("#${sid} .cartel", {opacity: 0, x: -40, duration: 0.8, ease: "power3.out"}, ${T(d0 + 0.8)});`);
  } else if (p.type === "oeuvre") {
    const E = p.echelle;
    let c, pxm = 0;
    if (E) {
      // l'œuvre à l'échelle : 1 m = pxm pixels, choisi pour que l'œuvre (ou la feuille A4) tienne dans la zone
      const refH = E.ref === "a4" ? Math.max(E.hauteur, 0.297) : E.hauteur;
      const refW = E.ref === "a4" ? Math.max(E.largeur, 0.21) : E.largeur;
      pxm = Math.min(820 / refW, (SANS_VOIX ? 820 : 1000) / refH);
      c = { w: Math.round(E.largeur * pxm), h: Math.round(E.hauteur * pxm) };
    } else c = accroche(p, 880, SANS_VOIX ? 840 : 1000);
    const zoneH = SANS_VOIX ? 840 : 1000, zoneTop = SANS_VOIX ? 250 : 210;
    const top = Math.round(zoneTop + (zoneH - c.h) / 2 + (E ? 30 : 0));
    const gauche = Math.round((W - c.w) / 2);
    const L = p.loupe;
    let deco = "";
    if (p.vide) deco += `<div class="trace" style="width:${c.w}px;height:${c.h}px;left:${gauche}px;top:${top}px"><i></i><i></i></div>`;
    if (E) {
      const unite = E.unite || "m", k = unite === "cm" ? 100 : 1, dec = unite === "cm" ? 0 : 2;
      const dessus = E.ref === "a4" ? Math.max(0, Math.round(0.297 * pxm) - c.h) : 0;
      deco += `<div class="cote h" style="left:${gauche}px;width:${c.w}px;top:${top - dessus - 70}px"><span>${ligne(`[[0|${E.largeur * k}|${dec}| ${unite}]]`, p.debut + (E.t ?? 1.2))}</span></div>`;
      deco += `<div class="cote v" style="left:${gauche - 46}px;height:${c.h}px;top:${top}px"><span>${ligne(`[[0|${E.hauteur * k}|${dec}| ${unite}]]`, p.debut + (E.t ?? 1.2) + 0.2)}</span></div>`;
      if (E.ref === "personne") {
        const ph = Math.round(1.7 * pxm), pw = Math.round(ph * 0.34);
        deco += `<svg class="personne" viewBox="0 0 34 100" style="height:${ph}px;width:${pw}px;left:${gauche + 40}px;top:${top + c.h - ph}px"><circle cx="17" cy="7" r="6.5"/><path d="M9 16 Q17 13 25 16 L28 50 L24 51 L22 30 L22 98 L18 98 L17 58 L16 98 L12 98 L12 30 L10 51 L6 50 Z"/></svg><span class="legende-ref" style="left:${gauche + 40 + pw + 10}px;top:${top + c.h - 40}px">1,70 m</span>`;
      } else if (E.ref === "a4") {
        const aw = Math.round(0.21 * pxm), ah = Math.round(0.297 * pxm);
        deco += `<div class="a4" style="width:${aw}px;height:${ah}px;left:${Math.round((W - aw) / 2)}px;top:${top + c.h - ah}px"><span>feuille A4</span></div>`;
      }
    }
    html = `<div class="mur" style="background:radial-gradient(120% 80% at 50% 38%, ${p.m.murClair}, ${mur})"></div>
${deco}<div class="scene-oeuvre"><div class="cadre ombre" style="width:${c.w}px;height:${c.h}px;left:${gauche}px;top:${top}px">${media(p, "oeuvre", "cover")}</div></div>
<div class="cartel"${SANS_VOIX ? ` style="top:${Math.min(top + c.h + 34, 1130)}px;bottom:auto"` : ""}>
  <p class="artiste">${e(p.artiste || "")}</p>
  <p class="titre-oeuvre">${e(p.titre || "")}${p.annee ? `, <span>${e(p.annee)}</span>` : ""}</p>
  ${p.mention ? `<p class="mention">${e(p.mention)}</p>` : ""}
</div>${cinetique(sid, p, "bas")}`;
    js.push(`tl.from("#${sid} .cadre", {clipPath: "inset(50% 0 50% 0)", duration: 0.95, ease: "expo.inOut"}, ${T(d0)});`);
    js.push(`tl.fromTo("#${sid} .cadre .oeuvre", {scale: 1.14}, {scale: 1.02, duration: ${T(Math.min(d, 2.4))}, ease: "power2.out"}, ${T(d0)});`);
    js.push(`tl.from("#${sid} .cartel", {opacity: 0, x: -40, duration: 0.8, ease: "power3.out"}, ${T(d0 + 0.7)});`);
    if (E) {
      const t = d0 + (E.t ?? 1.2);
      js.push(`tl.from("#${sid} .cote.h", {scaleX: 0, duration: 1.0, ease: "expo.inOut"}, ${T(t)});`);
      js.push(`tl.from("#${sid} .cote.v", {scaleY: 0, duration: 1.0, ease: "expo.inOut"}, ${T(t + 0.2)});`);
      js.push(`tl.from("#${sid} .cote span", {opacity: 0, duration: 0.4}, ${T(t + 0.2)});`);
      if (E.ref === "personne") js.push(`tl.from("#${sid} .personne, #${sid} .legende-ref", {opacity: 0, y: 40, duration: 0.8, ease: "power3.out", stagger: 0.15}, ${T(t + 0.5)});`);
      if (E.ref === "a4") js.push(`tl.from("#${sid} .a4", {opacity: 0, scale: 1.25, duration: 0.9, ease: "power3.out"}, ${T(t + 0.3)});`);
    }
    if (p.vide) {
      // l'œuvre quitte le mur (vol, prêt, restauration…) puis revient
      const t1 = d0 + p.vide.sortie, t2 = d0 + p.vide.retour;
      js.push(`tl.to("#${sid} .cadre", {y: -1500, duration: 0.9, ease: "power3.in"}, ${T(t1)});`);
      js.push(`tl.to("#${sid} .cartel", {opacity: 0.25, duration: 0.5}, ${T(t1)});`);
      js.push(`tl.from("#${sid} .trace", {opacity: 0, scale: 0.96, duration: 0.7, ease: "power2.out"}, ${T(t1 + 0.6)});`);
      js.push(`tl.fromTo("#${sid} .cadre", {y: -1500}, {y: 0, duration: 1.1, ease: "expo.out", immediateRender: false}, ${T(t2)});`);
      js.push(`tl.to("#${sid} .cartel", {opacity: 1, duration: 0.5}, ${T(t2 + 0.6)});`);
    }
    if (L && d > 3.2 && !p.vide) {
      // « loupe » : la caméra s'approche d'un détail pendant la seconde moitié du plan
      const tx = (0.5 - L.x) * c.w * L.zoom, ty = (0.5 - L.y) * c.h * L.zoom;
      const t1 = d0 + (L.t ?? Math.max(1.8, d * 0.45));
      js.push(`tl.to("#${sid} .scene-oeuvre", {scale: ${L.zoom}, x: ${tx.toFixed(1)}, y: ${ty.toFixed(1)}, transformOrigin: "50% ${((top + c.h / 2) / H * 100).toFixed(2)}%", duration: ${T(Math.max(1.2, d0 + d - t1 - 0.2))}, ease: "power2.inOut"}, ${T(t1)});`);
      js.push(`tl.to("#${sid} .cartel, #${sid} .cote, #${sid} .personne, #${sid} .legende-ref, #${sid} .a4", {opacity: 0, duration: 0.5, ease: "power2.in"}, ${T(t1)});`);
    }
  } else if (p.type === "infos") {
    const lignes = [["Où", expo.ou || expo.lieu + (expo.adresse ? `, ${expo.adresse}` : "")], ["Métro", expo.metro], ["Quand", expo.horaires || expo.dates], ["Prix", expo.prix]].filter((l) => l[1]);
    html = `<div class="mur papier"></div>
<p class="surtitre sombre">Infos pratiques</p>
<div class="infos">${lignes.map(([k, v], j) => `<div class="info i${j}"><span class="k">${e(k)}</span><span class="v">${e(v)}</span></div>`).join("")}</div>`;
    js.push(`tl.from("#${sid} .surtitre", {opacity: 0, y: 24, duration: 0.7, ease: "power3.out"}, ${T(d0 + 0.15)});`);
    lignes.forEach((_, j) => {
      js.push(`tl.from("#${sid} .i${j}", {opacity: 0, y: 26, duration: 0.7, ease: "power3.out"}, ${T(d0 + 0.35 + 0.22 * j)});`);
      js.push(`tl.from("#${sid} .i${j}", {"--filet": 0, duration: 0.9, ease: "power2.inOut"}, ${T(d0 + 0.35 + 0.22 * j)});`);
    });
  } else if (p.type === "fin") {
    html = `<div class="mur" style="background:var(--nuit)"></div>
<p class="fin-appel">${e(expo.fin || "Enregistre-la pour ta prochaine sortie")}</p>
<p class="signature">${e(expo.signature || "")}</p>
${expo.credits ? `<p class="credits">${e(expo.credits)}</p>` : ""}`;
    js.push(`tl.from("#${sid} .fin-appel", {opacity: 0, y: 30, duration: 0.9, ease: "power3.out"}, ${T(d0 + 0.2)});`);
    js.push(`tl.from("#${sid} .signature", {opacity: 0, duration: 0.8}, ${T(d0 + 0.8)});`);
    js.push(`tl.from("#${sid} .credits", {opacity: 0, duration: 0.8}, ${T(d0 + 1.0)});`);
  } else {
    throw new Error(`type de plan inconnu : ${p.type}`);
  }
  // fondu d'entrée de chaque plan, et volet de couleur aux changements d'œuvre
  if (i > 0) js.push(`tl.from("#${sid}", {opacity: 0, duration: 0.35, ease: "power1.out"}, ${T(d0)});`);
  if (i > 0 && p.type === "oeuvre") {
    js.push(`tl.fromTo("#volet", {yPercent: 100}, {yPercent: -100, duration: 0.7, ease: "expo.inOut", immediateRender: ${voletVu ? "false" : "true"}}, ${T(d0 - 0.35)});`);
    voletVu = true;
    js.push(`tl.set("#volet", {backgroundColor: "${p.m.accent}"}, ${T(d0 - 0.36)});`);
  }
  scenes.push(`<section id="${sid}" class="clip plan plan-${p.type}"${p.m ? ` style="--accent:${p.m.accent}"` : ""} data-start="${T(d0)}" data-duration="${T(d)}" data-track-index="1">${html}</section>`);
}

// ------------------------------------------------------------------ sous-titres de la voix
const motsCles = new Set((expo.motsCles || []).map(norme));
const groupes = [];
let g = [];
for (const [k, w] of mots.entries()) {
  g.push({ ...w, k });
  const long = g.map((x) => x.text).join(" ").length;
  const coupe = /[.,!?;:…]$/.test(w.text) || long > 18 || g.length >= 4;
  const pause = mots[k + 1] && mots[k + 1].start - w.end > 0.35;
  if (coupe || pause || k === mots.length - 1) { groupes.push(g); g = []; }
}
const planA = (t) => plans.find((p) => t >= p.debut && t < p.fin) || plans.at(-1);
const sousTitres = groupes.map((gr, j) => {
  const a = gr[0].start + DECALAGE, b = (groupes[j + 1] ? groupes[j + 1][0].start : gr.at(-1).end + 0.4) + DECALAGE;
  const type = planA(a).type;
  const place = type === "infos" ? " bas papier" : type === "fin" ? " bas" : "";
  const html = gr.map((w) => {
    const cle = motsCles.has(norme(w.text));
    return `<span class="mot${cle ? " cle" : ""}" id="m${w.k}">${e(w.text)}</span>`;
  }).join(" ");
  gr.forEach((w) => js.push(`tl.to("#m${w.k}", {opacity: 1, duration: 0.12, ease: "none"}, ${T(w.start + DECALAGE)});`));
  js.push(`tl.from("#st${j}", {y: 14, duration: 0.3, ease: "power2.out"}, ${T(a)});`);
  return `<div id="st${j}" class="clip sous-titre${place}" data-start="${T(a)}" data-duration="${T(Math.max(0.3, b - a))}" data-track-index="2"><p>${html}</p></div>`;
});

const css = readFileSync(join(ICI, "cartel.css"), "utf8").replace("/*ACCENT*/", ACCENT);
const gsap = expo.gsap || "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js";
const audio = [];
if (expo.voix) audio.push(`<audio id="voix" src="${e(expo.voix)}" data-start="${DECALAGE}" data-duration="${T(sonde(expo.voix).duree)}" data-track-index="3" data-volume="1"></audio>`);
if (expo.musique) audio.push(`<audio id="musique" src="${e(expo.musique)}" data-start="0" data-duration="${TOTAL}" data-track-index="4" data-volume="${expo.volumeMusique ?? 0.22}"></audio>`);

const page = `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<title>${e(expo.titre)} · vidéo</title>
<script src="${e(gsap)}"></script>
<style>
${css}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${scenes.join("\n")}
${sousTitres.join("\n")}
<div id="habillage" class="clip" data-start="0" data-duration="${TOTAL}" data-track-index="5"><div id="volet"></div><div class="grain"></div><div id="fil"></div></div>
${audio.join("\n")}
</div>
<script>
const tl = gsap.timeline({ paused: true });
function compte(id, a, b, dec, t) {
  const el = document.getElementById(id), o = { v: a };
  tl.to(o, { v: b, duration: 1.4, ease: "power2.out", onUpdate: () => { el.textContent = o.v.toFixed(dec).replace(".", ",").replace("-", "−"); } }, t);
}
${js.join("\n")}
${voletVu ? "" : 'tl.set("#volet", {yPercent: 100}, 0);'}
tl.fromTo("#fil", {scaleX: 0}, {scaleX: 1, duration: ${TOTAL}, ease: "none"}, 0);
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
`;
writeFileSync(join(DIR, "index.html"), page);
writeFileSync(join(DIR, "plan.json"), JSON.stringify({ total: TOTAL, accent: ACCENT,
  plans: plans.map(({ m, ...p }) => ({ ...p, mur: m?.mur, accent: m?.accent })) }, null, 1));
console.log(`${plans.length} plans, ${groupes.length} sous-titres, ${TOTAL.toFixed(1)} s → ${join(DIR, "index.html")}`);
