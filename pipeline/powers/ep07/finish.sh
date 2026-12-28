#!/bin/bash
# text layer, sound, join. Run after ep7full/ has every frame.
cd /home/claude/rick; python3 ep07/mktext.py; python3 ep07/epsound07.py; (curl -s -o /dev/null localhost:8124/ep07.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r3.mjs
for i in 0 1; do PAGE=text07.html node r3.mjs 1080 1920 final7 $(seq -s, $i 2 1960) > t$i.log 2>&1 & done; wait $(jobs -p | tail -2)
ffmpeg -y -v error -framerate 30 -i final7/f_%04d.jpg -i ep07_mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/88_powers_shrink.mp4; ls -la ~/ep/88_powers_shrink.mp4; echo FINISHED
