# usage: stills.sh <ep> -> sentence-midpoint stills tiled into /root/ep/<ep>_sheet.jpg
EP=$1; cd /root/blox
TS=$(python3 -c "
import re,json
js=open('${EP}_timing.js').read(); S=json.loads(re.search(r'SENT = (\[.*?\]);',js,re.S).group(1))
print(' '.join('%.2f'%((a+b)/2) for a,b in S))")
rm -rf /root/ep/st_$EP; python3 render.py itt_$EP.js 270 480 /root/ep/st_$EP $TS 2>&1 | grep -v "^[0-9.]* [0-9.]*s$" | head -40
ffmpeg -y -v error -pattern_type glob -i "/root/ep/st_$EP/*.jpg" -vf tile=8x3 /root/ep/${EP}_sheet.jpg && echo SHEET
