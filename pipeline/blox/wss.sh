# wbs.sh out cols w h "times or sentence:frac,frac ..."
cd /root/blox; O=/root/ep/$1; rm -rf $O; mkdir -p $O; TS=$(python3 - "$5" <<'P'
import re,json,sys
S=json.loads(re.search(r'SENT = (\[.*?\]);',open('string_timing.js').read(),re.S).group(1)); o=[]
for q in sys.argv[1].split():
    if q.startswith('every'): d=float(q[5:]); o+=['%.2f'%(k*d) for k in range(int(S[-1][1]/d)+1)]
    elif ':' in q: i,f=q.split(':'); i=int(i); o+=['%.2f'%(S[i][0]+(S[i][1]-S[i][0])*float(x)) for x in f.split(',')]
    else: o.append(q)
print(' '.join(o))
P
); /usr/local/bin/python3 render.py world_string.js $3 $4 $O $TS 2>&1 | grep -v "Driver Message\|^[0-9.]* [0-9.]*s$\|404"; montage -label '%t' $O/*.jpg -tile $2x -geometry +3+3 -quality 88 $O.jpg; ls $O.jpg
