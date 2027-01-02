#!/bin/bash
# resumable: finished frames are skipped. One worker with a lost graphics context stops and starts again. usage: full2.sh w h
cd /home/claude/rick; N=$(cat inv02/NF); W=${1:-1080}; H=${2:-1920}; (curl -s -o /dev/null localhost:8124/inv2ep.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r2.mjs
work() { L=$(python3 -c "
o=[f for b in range(0,$N,60) for f in range(b,min(b+60,$N)) if (b//60)%2==$1]
print(','.join(map(str,o)))"); for k in $(seq 1 14); do MINKB=40 SKIP=1 PAGE=inv2ep.html node r2.mjs $W $H inv2full $L >> i$1.log 2>&1 && break; sleep 4; done; }
work 0 & A=$!; work 1 & wait $A $!; echo DONE $(ls inv2full | wc -l) > inv2full.done
