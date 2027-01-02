#!/bin/bash
# still.sh out w h "te te te" (seconds; prefix f = frame) [columns]
cd /home/claude/rick; (curl -s -o /dev/null localhost:8124/inv2ep.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &) ; sleep 1
F=$(python3 -c "
import sys
print(','.join(str(int(x[1:])) if x[0]=='f' else str(round(float(x)*30)) for x in sys.argv[1].split()))" "$4")
sed 's/8123/8124/;s#?w=#?fast=1\&w=#' render.mjs > r1b.mjs; rm -rf $1; PAGE="inv2ep.html" node r1b.mjs $2 $3 $1 $F 2>&1 | grep --line-buffered -i "error\|black block"
cd $1; montage -label '%f' f_*.jpg -tile ${5:-7}x -geometry +4+4 ../$1.png 2>/dev/null; ls ../$1.png
