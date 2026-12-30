#!/bin/bash
# hoja.sh t1 t2 ... -> out/hoja.png
cd "$(dirname "$0")"; rm -f out/s_*.png; ${BPY:-python3} animar.py -s "$@" 2>&1 | grep -E "Error|line " ; ffmpeg -v error -y -pattern_type glob -i 'out/s_*.png' -vf "scale=270:-1,tile=9x3:padding=4" -frames:v 1 out/hoja.png
