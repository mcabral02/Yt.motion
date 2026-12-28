#!/bin/bash
# resumable: finished frames are skipped. Rerun after any interruption.
cd /home/claude/rick; N=1961; (curl -s -o /dev/null localhost:8124/ep07.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r2.mjs
for i in 0 1; do SKIP=1 PAGE=ep07.html node r2.mjs 1080 1920 ep7full $(python3 -c "
o=[f for b in range(0,$N,60) for f in range(b,min(b+60,$N)) if (b//60)%2==$i]
print(','.join(map(str,o)))") > g$i.log 2>&1 & done; wait $(jobs -p | tail -2); echo DONE $(ls ep7full | wc -l) > ep7full.done
