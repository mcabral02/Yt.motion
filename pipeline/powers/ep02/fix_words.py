import json,re,subprocess
t=subprocess.run("ffmpeg -i aud/c.mp3 -af silencedetect=-38dB:0.15 -f null - 2>&1",shell=True,capture_output=True,text=True).stdout
S=list(zip(map(float,re.findall(r'silence_start: ([\d.]+)',t)),map(float,re.findall(r'silence_end: ([\d.]+)',t))))
W=json.load(open('aud/c_words.json'))
for i,w in enumerate(W):
    for a,b in S:
        if a-.06<=w[0]<b-.02: w[0]=round(b-.02,2)
        if a<w[1]<b+.01 and w[0]<a: w[1]=round(a,2)
    if w[1]<=w[0]: w[1]=round(w[0]+.2,2)
R={'But':'butt','first,':'first.','some':'Some','fly?':'fly?','incredible!':'incredible!','50':'fifty','90':'ninety','12':'twelve','Fine,':'Fine!','news!':'news:','news.':'news:','out.':'out...','falling.':'falling!'}
for w in W: w[2]=R.get(w[2],w[2])
json.dump(W,open('aud/c_words.json','w')); print([(w[0],w[2]) for w in W])
