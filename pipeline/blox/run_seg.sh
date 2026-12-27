#!/bin/bash
# run_seg.sh <ep.js> <segdir> <frames> [seg]: resumable CPU render in short segments, two at a time. Finished segments are skipped, so a restart costs one segment.
cd /root/blox; EP=$1; D=$2; N=$3; L=${4:-150}; mkdir -p $D; (curl -s -o /dev/null localhost:8767/page.html) || (setsid python3 -m http.server 8767 >/dev/null 2>&1 &); sleep 1
work() { for ((k=$1; k*L<N; k+=2)); do f=$D/$(printf %03d $k).mp4; [ -s $f ] && continue; e=$(( (k+1)*L )); [ $e -gt $N ] && e=$N; START=$((k*L)) END=$e EX='&msaa=2' python3 render.py $EP 720 1280 $f > $D/log_$1.txt 2>&1; done; }
work 0 & work 1 & wait; echo DONE > $D/done
