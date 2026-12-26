set -e
cd ~/ep/comp3
V=/home/claude/curio.upload/videos
: > list.txt; i=0
for f in 72_world_age 59_itt_breath 74_world_sleep 73_world_shirt 76_world_photo 75_world_santa 79_world_thoughts 77_world_fine 52_itt_no 40_itt_powers 57_itt_search 46_itt_glow 41_itt_forget; do
  i=$((i+1)); o=$(printf "seg%02d.mp4" $i)
  if [ ! -f $o ]; then
  nice -n 15 ffmpeg -y -v error -i $V/$f.mp4 -i whoosh.wav -filter_complex "[0:v]fps=30,split[a][b];[a]scale=480:270:force_original_aspect_ratio=increase,crop=480:270,boxblur=8:2,eq=brightness=-0.12,scale=1920:1080:flags=bicubic[bg];[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p[v];[0:a]aresample=48000,aformat=channel_layouts=stereo[ea];[1:a]adelay=0|0[wa];[ea][wa]amix=inputs=2:duration=first:normalize=0[aout]" -map "[v]" -map "[aout]" -c:v libx264 -preset veryfast -crf 22 -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart $o.part.mp4 && mv $o.part.mp4 $o
  fi
  echo "file '$o'" >> list.txt
done
ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy -movflags +faststart compilation3.mp4
echo COMP_DONE
