import json
s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('inv01/hud1.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
NF=int(open('inv01/NF').read())
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/inv1/c_words.json'"); r("C0 = 6.95","C0 = 0")
r("|| 'epfull'}","|| 'inv1full'}"); r("window.NF = 1821",f"window.NF = {NF}")
a=t.index("const OPEN = [["); b=t.index("\n",a); t=t[:a]+"const OPEN = [];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
r("function captions(t) {","function captions(t) { if (t < 2.55) return;")   # the opening question stands big at the top
k=t.index("next: ['hot', 'burst', 1.35]")
fx={'walk':('base','step',1.1),'alive':('hot','pop',1.25),'war':('red','slam',1.35),'army':('ice','pop',1.15),'stuck':('red','slam',1.2),'behind':('base','pop',1.05),'order':('base','pop',1.05),'simple':('hot','pop',1.15),'clear':('hot','dash',1.15),'way':('hot','dash',1.15),'throw':('base','launch',1.1),'rock':('hot','launch',1.2),'boom':('red','burst',1.45),'thousand':('red','swell',1.2),'left':('red','pop',1.1),'out':('base','pop',1.05),'rocks':('red','drop',1.2),'steel':('ice','slam',1.1),'roller':('ice','roll',1.2),'works':('hot','burst',1.25),'once':('red','drop',1.3),'scrap':('red','shake',1.3),'chains':('ice','pop',1.25),'blast':('red','burst',1.15),'aside':('ice','dash',1.15),'swinging':('base','wave',1.1),'hand':('base','pop',1.1),'forever':('red','slow',1.3),'43':('hot','slam',1.35),'drum':('ice','roll',1.2),'spin':('hot','roll',1.2),'engine':('hot','shake',1.2),'everything':('hot','burst',1.2),'hits':('red','slam',1.2),'back':('red','slam',1.15),'hide':('base','drop',1.1),'tank':('ice','slam',1.4),'own':('base','pop',1.05),'unstoppable':('hot','burst',1.25),'barbed':('red','pop',1.1),'wire':('red','pop',1.15),'jams':('red','shake',1.3),'cutters':('ice','slam',1.25),'chew':('ice','shake',1.15),'through':('ice','dash',1.1),'ground':('base','pop',1.05),'dips':('red','drop',1.3),'miss':('red','fade',1.3),'one':('base','pop',1.1),'missed':('red','pop',1.15),'mine':('red','pop',1.2),'enough':('red','slam',1.25),'arm':('ice','pop',1.1),'counterweight':('ice','drop',1.05),'follows':('base','wave',1.1),'bump':('hot','wave',1.2),'field':('base','pop',1.05),'dust':('rock','fade',1.25),'nobody':('red','pop',1.1),'see':('dark','fade',1.2),'where':('red','pop',1.15),'two':('ice','pop',1.15),'lines':('ice','dash',1.15),'white':('rock','pop',1.1),'chalk':('rock','pop',1.25),'between':('ice','pop',1.1),'real':('hot','slam',1.25),'1944':('hot','slam',1.3),'cleared':('base','pop',1.05),'paths':('base','pop',1.05),'minefields':('red','pop',1.1),'crab':('hot','slam',1.6),'blow':('red','swell',1.15),'this':('red','pop',1.15),'subscribe':('hot','slam',1.25),'breathe':('ice','swell',1.2),'in':('base','pop',1.05)}
t=t[:k]+', '.join(json.dumps(a)+': '+json.dumps(list(b)) for a,b in fx.items())+", next: ['hot', 'pop', 1.15], "+t[k+len("next: ['hot', 'burst', 1.35], "):]
open('textinv1.js','w').write(t)
