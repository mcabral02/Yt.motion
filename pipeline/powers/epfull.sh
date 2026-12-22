#!/bin/bash
# resumable: rerun after any interruption, finished frames are skipped
cd /home/claude/rick; mkdir -p epfull; N=1821
python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 & SP=$!; sleep 1
sed 's/8123/8124/' render_skip.mjs > render_ep.mjs
SKIP=1 PAGE=ep.html node render_ep.mjs 1080 1920 epfull $(seq -s, 0 2 $((N-1))) > e1.log 2>&1 & A=$!
SKIP=1 PAGE=ep.html node render_ep.mjs 1080 1920 epfull $(seq -s, 1 2 $((N-1))) > e2.log 2>&1 & B=$!
wait $A $B; kill $SP; echo DONE $(ls epfull | wc -l)
