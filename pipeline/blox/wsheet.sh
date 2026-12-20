# usage: wsheet.sh <ep>  -> world_<ep>.js stills at 15/50/85% of each sentence, 9x4 sheet in /root/ep/<ep>_sheet.jpg
EP=$1; cd /root/blox
TS=$(python3 -c "
import re,json
js=open('${EP}_timing.js').read(); S=json.loads(re.search(r'SENT = (\[.*?\]);',js,re.S).group(1))
print(' '.join('%.2f'%(a+(b-a)*f) for a,b in S for f in (0.12,0.5,0.88)))")
rm -rf /root/ep/st_$EP; python3 render.py world_$EP.js 270 480 /root/ep/st_$EP $TS 2>&1 | grep -v "^[0-9.]* [0-9.]*s$" | head -30
ffmpeg -y -v error -pattern_type glob -i "/root/ep/st_$EP/*.jpg" -vf tile=9x4 -frames:v 1 /root/ep/${EP}_sheet.jpg && echo SHEET
