# ksheet.sh out fracs sentences(from-to) cols
cd /root/blox; O=/root/ep/$1; rm -rf $O; TS=$(python3 - "$2" "$3" <<'P'
import re,json,sys
S=json.loads(re.search(r'SENT = (\[.*?\]);',open('house_timing.js').read(),re.S).group(1)); a,b=map(int,sys.argv[2].split('-'))
print(' '.join('%.2f'%(S[i][0]+(S[i][1]-S[i][0])*float(f)) for i in range(a,b+1) for f in sys.argv[1].split(',')))
P
); timeout 115 python3 render.py world_house.js 234 416 $O $TS 2>&1 | grep -v "Driver Message\|^[0-9.]* [0-9.]*s$\|404"; montage -label '%t' $O/*.jpg -tile ${4:-13}x -geometry +3+3 -quality 88 $O.jpg; ls $O.jpg
