#!/bin/bash
# text layer (episode + cold open), sound, join. Run after ep5full/ has every frame.
cd /home/claude/rick; python3 ep05/mktext.py; python3 ep05/epsound05.py; sed 's/8123/8124/' render_skip.mjs > r3.mjs; sed 's#?w=#?cold=1\&w=#' r3.mjs > r4.mjs
PAGE=text05.html node r4.mjs 1080 1920 cold5 $(seq -s, 0 103) > t2.log 2>&1
for i in 0 1; do PAGE=text05.html node r3.mjs 1080 1920 final5 $(seq -s, $i 2 1999) > t$i.log 2>&1 & done; wait
rm -rf all5; mkdir all5; i=0; for f in cold5/*.jpg final5/*.jpg; do ln -s ../$f all5/$(printf %05d $i).jpg; i=$((i+1)); done; echo frames $i
ffmpeg -y -v error -framerate 30 -i all5/%05d.jpg -i ep05_full.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/84_powers_strength.mp4; ls -la ~/ep/84_powers_strength.mp4
