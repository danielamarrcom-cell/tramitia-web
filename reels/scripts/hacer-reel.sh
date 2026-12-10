#!/bin/zsh
# Uso: reels/scripts/hacer-reel.sh N  → renderiza, codifica y mezcla con la voz. Salida: reels/salida/reel-NN.mp4
set -e
N=$(printf "%02d" $1); R=$(cd "$(dirname "$0")/.." && pwd); S=/private/tmp/claude-501/s/501018608054/scratchpad
export CHROMIUM_PATH=$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell
export REEL_URL="http://127.0.0.1:8791/reels/video/index.html?n=$1&render"
mkdir -p $R/salida $S/fr$N
rm -f $S/fr$N/*.jpg
node $R/scripts/render.mjs $S/fr$N 30 4 | tail -1
$S/frames-a-mp4 $S/fr$N $S/mudo$N.mp4 30
afconvert -f m4af -d aac $R/voces/$N.wav $S/voz$N.m4a
$S/mezclar-audio $S/mudo$N.mp4 $S/voz$N.m4a $R/salida/reel-$N.mp4
rm -rf $S/fr$N $S/mudo$N.mp4
echo HECHO $N
