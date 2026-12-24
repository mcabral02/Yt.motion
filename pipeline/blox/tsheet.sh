# tsheet.sh <ep> <out> [fractions]  -> labelled stills per sentence (fits next to the voice job)
cd /root/blox; EP=$1; O=/root/ep/$2; rm -rf $O; TS=$(python3 - "$EP" "${3:-0.1,0.45,0.75,0.97}" <<'P'
import re,json,sys
S=json.loads(re.search(r'SENT = (\[.*?\]);',open(f'{sys.argv[1]}_timing.js').read(),re.S).group(1))
print(' '.join('%.2f'%(a+(b-a)*float(f)) for a,b in S for f in sys.argv[2].split(',')))
P
); python3 render.py world_$EP.js 270 480 $O $TS 2>&1 | grep -v "Driver Message\|^[0-9.]* [0-9.]*s$"
montage -label '%t' $O/*.jpg -tile ${4:-13}x -geometry +3+3 -quality 88 $O.jpg; ls $O*.jpg
