# st.sh out "sent:frac ..." cols w h  -> labelled stills
cd /root/blox; O=/root/ep/$1; rm -rf $O; mkdir -p $O; TS=$(python3 - "$2" <<'P'
import re,json,sys
S=json.loads(re.search(r'SENT = (\[.*?\]);',open('bandage_timing.js').read(),re.S).group(1))
o=[]
for q in sys.argv[1].split():
    if ':' in q: i,f=q.split(':'); i=int(i); o+=['%.2f'%(S[i][0]+(S[i][1]-S[i][0])*float(x)) for x in f.split(',')]
    else: o.append(q)
print(' '.join(o))
P
); timeout 580 python3 render.py world_bandage.js ${4:-234} ${5:-416} $O $TS 2>&1 | grep -v "Driver Message\|^[0-9.]* [0-9.]*s$\|404"; montage -label '%t' $O/*.jpg -tile ${3:-10}x -geometry +3+3 -quality 88 $O.jpg; ls $O.jpg
