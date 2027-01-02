#!/bin/bash
# text layer, sound, join. Run after inv2full/ has every frame (needs scipy: inside the Python venv).
cd /home/claude/rick; python3 inv02/mktext.py; python3 inv02/epsound2.py; NF=$(cat inv02/NF); (curl -s -o /dev/null localhost:8124/inv2ep.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r3.mjs; rm -rf final2
for i in 0 1; do PAGE=textinv2.html node r3.mjs 1080 1920 final2 $(seq -s, $i 2 $((NF-1))) > t$i.log 2>&1 & P[$i]=$!; done; wait ${P[0]} ${P[1]}
ls final2 | wc -l; ffmpeg -y -v error -framerate 30 -i final2/f_%04d.jpg -i inv2_mix.wav -c:v libx264 -b:v 9000k -maxrate 14000k -bufsize 20000k -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart /root/ep/98_machine_firetank.mp4; ls -la /root/ep/98_machine_firetank.mp4; echo FINISHED
