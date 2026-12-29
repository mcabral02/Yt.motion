# EP=world_x.js tsh.sh out "t1 t2 ..." cols w h : labelled stills at any time
cd /root/blox; O=/root/ep/$1; rm -rf $O; T="$2"; timeout 170 python3 render.py ${EP} ${4:-300} ${5:-534} $O $T 2>&1 | grep -v "Driver Message\|^[0-9.]* [0-9.]*s$\|404"; montage -label '%t' $O/*.jpg -tile ${3:-8}x -geometry +3+3 -quality 88 $O.jpg
