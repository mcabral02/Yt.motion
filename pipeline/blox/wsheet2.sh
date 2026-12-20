EP=$1; NM=$2; shift 2; cd /root/blox; rm -rf /root/ep/st_$NM; python3 render.py world_$EP.js 270 480 /root/ep/st_$NM "$@" 2>&1 | grep "OVER\|CLUT\|PAGE\|CAPT\|FLOOR\|HEAD" | head -20
ffmpeg -y -v error -pattern_type glob -i "/root/ep/st_$NM/*.jpg" -vf tile=6x2 -frames:v 1 /root/ep/${NM}_sheet.jpg && echo SHEET
