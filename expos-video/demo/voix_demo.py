#!/usr/bin/env python3
"""Voix provisoire de la démo : remplace le mémo vocal de l'autrice.

Usage : voix_demo.py DOSSIER HYPERFRAMES
Lit chaque phrase avec Kokoro (voix française ff_siwis, via `hyperframes tts`), les met bout à
bout dans DOSSIER/voix.wav, et écrit DOSSIER/transcript.json au format de `hyperframes transcribe`
(liste de mots, début et fin en secondes). Le minutage des mots est réparti au prorata des lettres,
comme le fait HyperFrames dans un segment whisper. Avec une vraie voix, on lance simplement
`hyperframes transcribe voix.m4a`.
"""
import json, os, subprocess, sys, wave

DOSSIER, HF = sys.argv[1], sys.argv[2]
# (texte écrit pour les sous-titres, texte dit par la voix de synthèse quand il diffère)
PHRASES = [
    ("Un Monet, un Courbet, un Cézanne… et tout ça, gratuitement.", None),
    ("Bienvenue au Petit Palais.", None),
    ("Regardez ce coucher de soleil de Monet : l'hiver, la Seine, et ce petit soleil orange dans la brume.", None),
    ("Chez Courbet, deux jeunes femmes font la sieste au bord de l'eau. En 1857, ça a fait scandale.",
     "Chez Courbet, deux jeunes femmes font la sieste au bord de l'eau. En mille-huit-cent-cinquante-sept, ça a fait scandale."),
    ("Cézanne, lui, a fait poser son marchand plus de cent fois.", None),
    ("Et Lhermitte vous emmène dans le ventre de Paris, aux Halles.", "Et Lermitte vous emmène dans le ventre de Paris, aux Halles."),
    ("Les collections sont gratuites, toute l'année.", None),
    ("Allez-y !", None),
]
PAUSE = 0.28
os.makedirs(os.path.join(DOSSIER, "tts"), exist_ok=True)
mots, t, morceaux = [], 0.0, []
for i, (ecrit, dit) in enumerate(PHRASES):
    txt = os.path.join(DOSSIER, "tts", f"{i:02d}.txt"); wav = txt[:-4] + ".wav"
    open(txt, "w", encoding="utf-8").write((dit or ecrit) + "\n")
    if not os.path.exists(wav):
        subprocess.run([HF, "tts", txt, "-v", "ff_siwis", "-s", "1.05", "-o", wav], check=True, stdout=subprocess.DEVNULL)
    with wave.open(wav) as w:
        fr, n, params = w.getframerate(), w.getnframes(), w.getparams()
        morceaux.append(w.readframes(n))
    d = n / fr
    # Kokoro laisse environ 0,15 s de silence de part et d'autre de la phrase
    a, b = t + 0.12, t + d - 0.15
    toks = ecrit.split()
    total = sum(len(x) for x in toks)
    at = a
    for x in toks:
        fin = at + (b - a) * len(x) / total
        mots.append({"id": f"w{len(mots)}", "text": x, "start": round(at, 3), "end": round(fin, 3)})
        at = fin
    t += d + PAUSE
    morceaux.append(b"\x00" * (int(PAUSE * fr) * params.sampwidth * params.nchannels))
with wave.open(os.path.join(DOSSIER, "voix.wav"), "wb") as out:
    out.setparams(params)
    for m in morceaux:
        out.writeframes(m)
json.dump(mots, open(os.path.join(DOSSIER, "transcript.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(mots)} mots, {t:.1f} s de voix")
