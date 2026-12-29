s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('ep08/hud8.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/ep08/c_words.json'"); r("C0 = 6.95","C0 = 0")
r("|| 'epfull'}","|| 'ep8full'}"); r("window.NF = 1821","window.NF = 2088")
a=t.index("const OPEN = [["); b=t.index("\n",a); t=t[:a]+"const OPEN = [];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
# the opening question and the last one stand big at the top, so the caption line skips them
r("function captions(t) {","function captions(t) { if (t < 2.7 || t > 66.72) return;")
k=t.index("next: ['hot', 'burst', 1.35]")
fx={'sand':('base','pop',1.05),'177':('red','swell',1.35),'degrees':('red','pop',1.05),'cooking':('red','shake',1.25),'grow':('ice','launch',1.1),'long':('ice','launch',1.15),'legs':('ice','launch',1.2),'high':('ice','float',1.15),'heat':('red','swell',1.15),'skinny':('base','pop',1.05),'sink':('red','drop',1.4),'feet':('ice','pop',1.15),'wide':('ice','stretch',1.2),'snowshoes':('ice','slam',1.15),'walk':('base','step',1.1),'day':('hot','pop',1.1),'wall':('red','slam',1.25),"can't":('red','shake',1.15),'see':('dark','pop',1.2),'breathe':('red','beat',1.2),'second':('ice','pop',1.1),'row':('ice','pop',1.1),'eyelashes':('ice','burst',1.15),'nostrils':('ice','pop',1.15),'close':('ice','slam',1.15),'doors':('ice','slam',1.2),'storm':('base','pop',1.1),'gone':('hot','fade',1.2),'lunch':('red','drop',1.3),'nothing':('red','fade',1.2),'eat':('base','pop',1.1),'pack':('ice','pop',1.1),'own':('ice','pop',1.1),'80':('hot','slam',1.25),'pounds':('hot','pop',1.1),'fat':('hot','swell',1.25),'winter':('red','pop',1.1),'coat':('red','pop',1.15),'boiling':('red','shake',1.3),'push':('ice','dash',1.1),'one':('ice','pop',1.05),'big':('ice','swell',1.1),'lump':('ice','slam',1.25),'back':('ice','slam',1.2),'water':('ice','swell',1.25),'stop':('ice','pop',1.1),'sweating':('ice','drop',1.15),'body':('base','pop',1.05),'up':('red','launch',1.15),'seven':('red','slam',1.25),'find':('base','pop',1.05),'drink':('ice','pop',1.15),'30':('ice','slam',1.3),'gallons':('ice','pop',1.15),'13':('hot','slam',1.25),'minutes':('hot','pop',1.1),'did':('hot','pop',1.1),'beat':('hot','burst',1.1),'desert':('hot','pop',1.15),'shadow':('dark','fade',1.3),"didn't":('red','shake',1.1),'turned':('base','pop',1.05),'camel':('hot','slam',1.6),'honest':('base','pop',1.15),'hits':('red','slam',1.15)}
import json
t=t[:k]+', '.join(json.dumps(a)+': '+json.dumps(list(b)) for a,b in fx.items())+', '+t[k:]
open('text08.js','w').write(t)
