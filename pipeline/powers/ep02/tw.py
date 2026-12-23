from faster_whisper import WhisperModel
import json,sys,subprocess,numpy as np
m=WhisperModel('small.en',compute_type='int8')
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s,_=m.transcribe(a,word_timestamps=True); W=[[round(float(w.start),2),round(float(w.end),2),w.word.strip()] for q in s for w in q.words]
    json.dump(W,open(f.rsplit('.',1)[0]+'_words.json','w')); print(f,json.dumps(W))
