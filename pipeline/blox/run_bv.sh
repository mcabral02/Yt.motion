set -e
cd ~/blox; export EX='&msaa=2'
N=$(python3 -c "
import re,math
v=float(re.search(r'VDUR = ([\d.]+)',open('bv_timing.js').read()).group(1)); print(int(round(math.ceil((v+1.2)*10)/10*30)))")
H=$((N/2)); echo frames $N
START=0 END=$H python3 render.py beaver.js 720 1280 ~/ep/bv_a.mp4 > ~/ep/bv_a.log 2>&1 &
START=$H END=$N python3 render.py beaver.js 720 1280 ~/ep/bv_b.mp4 > ~/ep/bv_b.log 2>&1 &
wait
printf "file '%s'\nfile '%s'\n" ~/ep/bv_a.mp4 ~/ep/bv_b.mp4 > ~/ep/bv_list.txt
ffmpeg -y -v error -f concat -safe 0 -i ~/ep/bv_list.txt -c copy ~/ep/bv_v.mp4
. ~/cb/bin/activate; python3 /home/claude/yt.motion/shorts/61-zd-beaver/sound.py ~/ep/bv_v/voice.wav bv_timing.js ~/ep/bv_mix.wav; deactivate
ffmpeg -y -v error -i ~/ep/bv_v.mp4 -i ~/ep/bv_mix.wav -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/61_zd_beaver.mp4
echo EPISODE_DONE
