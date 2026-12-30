#!/bin/bash
set -e; cd "$(dirname "$0")"; mkdir -p entrega; node engine/render.js video; node engine/render.js mux; (node engine/render.js verify || true)
read A B C < <(node -e "const M=require('./score').M;console.log(M.e1,M.e2,M.e3)")
corta(){ ffmpeg -v error -y -ss $1 -i out/shorts-pio.mp4 -t $(python3 -c "print($2-$1)") -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart entrega/$3.mp4; }
corta 0 $A short-1-quien-se-esconde; corta $A $B short-2-el-sombrero; corta $B $C short-3-elefante-en-el-lodo; echo LISTO
