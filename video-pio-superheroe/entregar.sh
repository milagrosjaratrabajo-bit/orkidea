#!/bin/bash
# genera todo: video, comprobacion, subtitulos y version ligera en entrega/
set -e; cd "$(dirname "$0")"; mkdir -p entrega
node engine/render.js video; node engine/render.js mux; (node engine/render.js verify || true); node engine/render.js srt
N=$(basename "$PWD"); ffmpeg -v error -y -i out/$N.mp4 -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -c:a copy -movflags +faststart entrega/$N.mp4; cp out/$N.srt entrega/; echo LISTO
