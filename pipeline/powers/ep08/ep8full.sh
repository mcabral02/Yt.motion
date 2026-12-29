#!/bin/bash
# resumable: finished frames are skipped; a worker that loses its graphics context is started again.
cd /home/claude/rick; N=2088; (curl -s -o /dev/null localhost:8124/ep08.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r2.mjs
work() { L=$(python3 -c "
o=[f for b in range(0,$N,60) for f in range(b,min(b+60,$N)) if (b//60)%2==$1]
print(','.join(map(str,o)))"); for k in $(seq 1 15); do MINKB=40 SKIP=1 PAGE=ep08.html node r2.mjs 1080 1920 ep8full $L >> g$1.log 2>&1 && break; sleep 4; done; }
work 0 & A=$!; work 1 & wait $A $!; echo DONE $(ls ep8full | wc -l) > ep8full.done
