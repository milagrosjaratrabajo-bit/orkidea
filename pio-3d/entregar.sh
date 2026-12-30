#!/bin/bash
# BPY=python con bpy instalado. Genera musica, 720 cuadros y el mp4 vertical.
set -e; cd "$(dirname "$0")"; mkdir -p entrega; node song.js; ${BPY:-python3} animar.py 0 720
ffmpeg -v error -y -framerate 24 -i cuadros/%05d.png -i out/music.wav -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart entrega/short-3d-el-huevo.mp4; echo LISTO
