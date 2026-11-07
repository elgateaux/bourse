#!/bin/sh
# Refait la vidéo de démonstration (Petit Palais) à partir de rien.
# Usage : sh expos-video/demo/fabriquer-demo.sh DOSSIER_DE_TRAVAIL
# Variables : HYPERFRAMES (commande hyperframes), HYPERFRAMES_PYTHON (Python avec kokoro-onnx,
# pour la voix de synthèse), GSAP (chemin local de gsap.min.js si le CDN est inaccessible).
set -eu
P=$1
K=$(cd "$(dirname "$0")/../skill/visite-expo" && pwd)
HF=${HYPERFRAMES:-hyperframes}
mkdir -p "$P/oeuvres" "$P/scripts"
cp "$K"/scripts/* "$P/scripts/"
# Œuvres CC0 des collections du Petit Palais (Paris Musées), image d'origine réduite à 2 600 px
B=https://www.parismuseescollections.paris.fr/sites/default/files/atoms/images/PPA
for paire in monet:lpdp_143990-30 courbet:meero_ppp00377_001 cezanne:lpdp_24769-8 lhermitte:lpdp_75329-26; do
  nom=${paire%%:*}; f=${paire#*:}
  [ -f "$P/oeuvres/$nom.jpg" ] && continue
  curl -sS -A "Mozilla/5.0 visite-expo-demo" -o "$P/oeuvres/$nom.orig.jpg" "$B/$f.jpg"
  ffmpeg -v error -y -i "$P/oeuvres/$nom.orig.jpg" -vf "scale='min(2600,iw)':-2" -q:v 3 "$P/oeuvres/$nom.jpg"
  rm "$P/oeuvres/$nom.orig.jpg"
done
# Voix de synthèse et texte minuté (à la place du mémo vocal et de `hyperframes transcribe`)
python3 "$(dirname "$0")/voix_demo.py" "$P" "$HF"
cp "$K/exemple/expo.json" "$P/expo.json"
if [ -n "${GSAP:-}" ]; then
  mkdir -p "$P/vendor" && cp "$GSAP" "$P/vendor/gsap.min.js"
  python3 -c "import json,sys;p=sys.argv[1];d=json.load(open(p));d['gsap']='vendor/gsap.min.js';json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)" "$P/expo.json"
fi
(cd "$P" && node scripts/construire.mjs .)
(cd "$P" && node scripts/musique.mjs "$(python3 -c "import json;print(json.load(open('plan.json'))['total'])")" musique.wav -30)
(cd "$P" && $HF lint && $HF render -o "$P/demo.mp4" --fps 30 --quiet)
