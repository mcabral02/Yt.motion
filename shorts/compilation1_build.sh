set -e
cd /home/claude/ep/comp
V=/home/claude/curio.upload/videos
i=0; : > list.txt
for f in 47_itt_rewind 32_itt_hiccup 51_itt_nine 50_itt_theme 38_itt_rain 34_itt_sneeze 39_itt_hair 43_itt_pickles 44_itt_soul 53_itt_principal 37_itt_wish 45_itt_poof; do
  i=$((i+1)); o=$(printf "seg%02d.mp4" $i)
  if [ ! -f $o ]; then
  nice -n 15 ffmpeg -y -v error -i $V/$f.mp4 -i whoosh.wav -filter_complex "[0:v]fps=30,split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:2,eq=brightness=-0.12[bg];[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p[v];[0:a]aresample=48000,aformat=channel_layouts=stereo[ea];[1:a]adelay=0|0[wa];[ea][wa]amix=inputs=2:duration=first:normalize=0[aout]" -map "[v]" -map "[aout]" -c:v libx264 -preset veryfast -crf 22 -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart $o.part.mp4 && mv $o.part.mp4 $o
  fi
  echo "file '$o'" >> list.txt
done
ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy -movflags +faststart compilation1.mp4
echo COMP_DONE
