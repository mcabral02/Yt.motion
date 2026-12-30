#!/bin/bash
# text layer, sound, join. Run after ep9full/ has every frame.
cd /home/claude/rick; python3 ep09/mktext.py; python3 ep09/epsound09.py; (curl -s -o /dev/null localhost:8124/ep09.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r3.mjs
for i in 0 1; do PAGE=text09.html node r3.mjs 1080 1920 final9 $(seq -s, $i 2 1947) > t$i.log 2>&1 & done; wait $(jobs -p | tail -2)
ffmpeg -y -v error -framerate 30 -i final9/f_%04d.jpg -i ep09_mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/92_powers_underwater.mp4; ls -la ~/ep/92_powers_underwater.mp4; echo FINISHED
