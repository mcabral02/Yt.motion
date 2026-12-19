cd ~/blox && . ~/cb/bin/activate
for ep in mirror:10 draw:13; do n=${ep%%:*}; L=${ep##*:}
  for try in 1 2 3 4; do [ -f ~/ep/$n/v1/voice.wav ] && break; ITT_RAW=182 python freeclone/gen_voice.py ~/ep/$n/script.txt ~/ep/$n/v1 $L; done
  python freeclone/align2.py ~/ep/$n/v1 ~/ep/$n/script.txt ~/blox/${n}_timing.js && echo ${n}_ALIGNED
done
echo VOICES_DONE
