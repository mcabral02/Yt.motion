set -e
cd /root/blox
export ITT_MUSIC=/home/claude/yt.motion/assets/music/numbers_temporex.mp3 EX='&msaa=2'
TM=/root/blox/rewind_timing.js; TAG=rewind
N=$(python3 - <<PY
import re,math
v=float(re.search(r'VDUR = ([\d.]+)',open('$TM').read()).group(1)); print(int(round(math.ceil((v+1.6)*10)/10*30)))
PY
)
H=$((N/2)); echo "frames $N"
( while [ ! -f /root/ep/glow_a.mp4 ]; do sleep 20; done; START=0 END=$H python3 render.py itt_rewind.js 720 1280 /root/ep/${TAG}_a.mp4 > /root/ep/${TAG}_a.log 2>&1 ) &
( while [ ! -f /root/ep/glow_b.mp4 ]; do sleep 20; done; START=$H END=$N python3 render.py itt_rewind.js 720 1280 /root/ep/${TAG}_b.mp4 > /root/ep/${TAG}_b.log 2>&1 ) &
wait
printf "file '%s'\nfile '%s'\n" /root/ep/${TAG}_a.mp4 /root/ep/${TAG}_b.mp4 > /root/ep/${TAG}_list.txt
ffmpeg -y -v error -f concat -safe 0 -i /root/ep/${TAG}_list.txt -c copy /root/ep/${TAG}_v.mp4
. /root/cb/bin/activate; python3 /home/claude/yt.motion/shorts/47-itt-rewind/sound.py /root/ep/rewind/v1/voice.wav $TM /root/ep/${TAG}_mix.wav; deactivate
ffmpeg -y -v error -i /root/ep/${TAG}_v.mp4 -i /root/ep/${TAG}_mix.wav -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart /root/ep/47_itt_rewind.mp4
echo EPISODE_DONE
