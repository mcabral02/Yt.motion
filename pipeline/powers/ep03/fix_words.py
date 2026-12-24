# faster-whisper heard '200', '9', '60', '120', 'lamppost': write them the way he says them, then snap starts to the real pauses
import json,re,subprocess
D='aud/ep03/'; t=subprocess.run(f"ffmpeg -i {D}c.mp3 -af silencedetect=-38dB:0.15 -f null - 2>&1",shell=True,capture_output=True,text=True).stdout
S=list(zip(map(float,re.findall(r'silence_start: ([\d.]+)',t)),map(float,re.findall(r'silence_end: ([\d.]+)',t))))
W=json.load(open(D+'c_words_raw.json')); O=[]
sub={'So,':['So'],'just...spin.':['just...','spin.'],'Fine,':['Fine.'],'200':['two','hundred'],'9.':['nine.'],'5':['five'],'well':['well-done'],'done':[],'part,':['part.'],'lamppost,':['lamp','post?'],'first,':['first.'],'60':['Sixty'],'hour!':['hour.'],'Now,':['Now'],'120':['a','hundred','and','twenty'],'feet,':['feet.'],'boom':['boom...']}
for a,b,w in W:
    L=sub.get(w,[w])
    if w=='done': O[-1][1]=b; continue
    if w=='just...spin.': O+= [[a,a+.35,'just...'],[b-.42,b,'spin.']]; continue
    for i,q in enumerate(L): O.append([round(a+(b-a)*i/len(L),2),round(a+(b-a)*(i+1)/len(L),2),q])
for w in O:
    for a,b in S:
        if a-.06<=w[0]<b-.02: w[0]=round(b-.02,2)
        if a<w[1]<b+.01 and w[0]<a: w[1]=round(a,2)
    if w[1]<=w[0]: w[1]=round(w[0]+.2,2)
json.dump(O,open(D+'c_words.json','w')); print(' '.join(w[2] for w in O)); print([(w[0],w[2]) for w in O if w[2] in('spin.','blink,','boom...','boots.','Some','next?','first.','second.')])
