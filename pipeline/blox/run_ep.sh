# NOTE: a background command is killed after 2 h. Run ONE episode per background command (~60-75 min), never two chained.
# If a half dies, salvage the part file (ffmpeg -frames:v N -c copy) and render only the missing frames with START/END.
# crf 22 keeps an 80-90 s episode ~50-60 MB (GitHub refuses files over 100 MB).
# usage: run_ep.sh <ep.js> <tag> <shortdir> <voicedir> <timing.js> <outname>
set -e
EPJS=$1; TAG=$2; SD=$3; VD=$4; TM=$5; OUT=$6
cd ~/blox
export ITT_MUSIC=/home/claude/yt.motion/assets/music/numbers_temporex.mp3 EX='&msaa=2'
N=$(python3 - <<PY
import re,math
v=float(re.search(r'VDUR = ([\d.]+)',open('$TM').read()).group(1)); print(int(round(math.ceil((v+1.6)*10)/10*30)))
PY
)
H=$((N/2)); echo "frames $N"
START=0 END=$H python3 render.py $EPJS 720 1280 ~/ep/${TAG}_a.mp4 > ~/ep/${TAG}_a.log 2>&1 &
START=$H END=$N python3 render.py $EPJS 720 1280 ~/ep/${TAG}_b.mp4 > ~/ep/${TAG}_b.log 2>&1 &
wait
printf "file '%s'\nfile '%s'\n" ~/ep/${TAG}_a.mp4 ~/ep/${TAG}_b.mp4 > ~/ep/${TAG}_list.txt
ffmpeg -y -v error -f concat -safe 0 -i ~/ep/${TAG}_list.txt -c copy ~/ep/${TAG}_v.mp4
. ~/cb/bin/activate; python3 $SD/sound.py $VD/voice.wav $TM ~/ep/${TAG}_mix.wav; deactivate
ffmpeg -y -v error -i ~/ep/${TAG}_v.mp4 -i ~/ep/${TAG}_mix.wav -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/$OUT
echo EPISODE_DONE ~/ep/$OUT
