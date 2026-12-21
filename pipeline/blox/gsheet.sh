# usage: gsheet.sh <ep> [<ep> ...]  -> 4 stills per sentence rendered on the Kaggle GPU, sheets in /root/ep/<ep>_sheetA.jpg, _sheetB.jpg
cd /root/blox; export KAGGLE_API_TOKEN=$(cat ~/.kaggle/access_token); J=()
for EP in "$@"; do J+=("$(python3 -c "
import re,json
S=json.loads(re.search(r'SENT = (\[.*?\]);',open('${EP}_timing.js').read(),re.S).group(1))
print(json.dumps(dict(ep='world_${EP}.js',w=360,h=640,name='${EP}',times=[round(a+(b-a)*f,2) if (i or f>.1) else 0 for i,(a,b) in enumerate(S) for f in (0.08,0.36,0.64,0.92)])))")"); done
python3 /home/claude/yt.motion/tools/kaggle/render/gpu_render.py /root/ep/gst "${J[@]}"
for EP in "$@"; do ffmpeg -y -v error -framerate 1 -i /root/ep/gst/${EP}_%03d.jpg -vf "scale=270:-1,tile=8x4" /root/ep/${EP}_sheet%d.jpg; done; ls /root/ep/*_sheet*.jpg
