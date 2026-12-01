cd ~/blox && . ~/cb/bin/activate
for ep in sneeze:17,18 dragon:18,19; do n=${ep%%:*}; L=${ep##*:}
  for try in 1 2 3; do [ -f ~/ep/$n/v1/voice.wav ] && break; ITT_RAW=182 python freeclone/gen_voice.py ~/ep/$n/script.txt ~/ep/$n/v1 $L; done
  python freeclone/align2.py ~/ep/$n/v1 ~/ep/$n/script.txt ~/blox/${n}_timing.js && echo ${n}_ALIGNED
done
echo VOICES2_DONE
