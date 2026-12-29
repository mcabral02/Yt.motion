#!/bin/bash
# text layer, sound, join. Run after ep8full/ has every frame.
cd /home/claude/rick; python3 ep08/mktext.py; ~/cb/bin/python ep08/epsound08.py; (curl -s -o /dev/null localhost:8124/ep08.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r3.mjs
for i in 0 1; do PAGE=text08.html node r3.mjs 1080 1920 final8 $(seq -s, $i 2 2087) > t$i.log 2>&1 & done; wait $(jobs -p | tail -2)
ffmpeg -y -v error -framerate 30 -i final8/f_%04d.jpg -i ep08_mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/90_survival_desert.mp4; ls -la ~/ep/90_survival_desert.mp4; echo FINISHED
