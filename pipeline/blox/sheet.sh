# usage: sheet.sh <ep> <name> t1 t2 ...  -> tiled stills at chosen times
EP=$1; NM=$2; shift 2; rm -rf /root/ep/st_$NM; python3 render.py itt_$EP.js 270 480 /root/ep/st_$NM "$@" 2>&1 | grep "OVER\|CLUT\|PAGE\|CAPT\|FLOOR\|HEAD" | head -40
ffmpeg -y -v error -pattern_type glob -i "/root/ep/st_$NM/*.jpg" -vf tile=9x3 -frames:v 1 /root/ep/${NM}_sheet.jpg
