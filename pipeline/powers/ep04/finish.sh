#!/bin/bash
# text layer (episode + cold open), sound, join. Run after ep4full/ has every frame.
cd /home/claude/rick; python3 ep04/mktext.py; python3 ep04/epsound04.py; sed 's/8123/8124/' render_skip.mjs > r3.mjs; sed 's#?w=#?cold=1\&w=#' r3.mjs > r4.mjs
PAGE=text04.html node r4.mjs 1080 1920 cold4 $(seq -s, 0 81) > t2.log 2>&1
for i in 0 1; do PAGE=text04.html node r3.mjs 1080 1920 final4 $(seq -s, $i 2 1942) > t$i.log 2>&1 & done; wait
rm -rf all4; mkdir all4; i=0; for f in cold4/*.jpg final4/*.jpg; do ln -s ../$f all4/$(printf %05d $i).jpg; i=$((i+1)); done; echo frames $i
ffmpeg -y -v error -framerate 30 -i all4/%05d.jpg -i ep04_full.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/82_powers_invisible.mp4; ls -la ~/ep/82_powers_invisible.mp4
