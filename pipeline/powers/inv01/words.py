import json,re
W=json.load(open('aud/inv1/c_words.json')); L=[l.strip() for l in open('/home/claude/yt.motion/shorts/94-invention-minefield/script.txt')]; S=[w for l in L for w in l.split()]; n=lambda s:re.sub(r'[^a-z0-9]','',s.lower()); assert len(W)==len(S),(len(W),len(S),' '.join(w[2] for w in W))
out=[];k=0;lines=[]
for l in L:
    lines.append(k)
    for w in l.split():
        if n(W[k][2])!=n(w): print('differs',W[k],w)
        out.append([W[k][0],W[k][1],w.replace('forty-three','43')]); k+=1
json.dump(out,open('aud/inv1/c_words.json','w')); json.dump(lines,open('aud/inv1/lines.json','w')); print('end',out[-1])
