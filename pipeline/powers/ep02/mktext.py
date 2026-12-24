s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('hud2.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/ep02/c_words.json'")
r("|| 'epfull'}","|| 'ep2full'}"); r("window.NF = 1821","window.NF = 2009")
a=t.index("const OPEN = [["); b=t.index("\n",a)
t=t[:a]+"const OPEN = [[0.10, 'spin'], [0.46, 'the'], [0.70, 'wheel'], [1.02, 'of'], [1.26, 'powers!'], [2.917, 'flight!'], [4.70, 'you'], [4.82, 'can'], [5.10, 'fly'], [5.36, 'anywhere'], [5.80, 'in'], [5.92, 'the'], [6.08, 'world!']];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
k=t.index("next: ['hot', 'burst', 1.35]")
t=t[:k]+"""flight: ['ice', 'float', 1.35], fly: ['ice', 'float', 1.2], really: ['hot', 'burst', 1.2], human: ['base', 'pop', 1.05], takeoff: ['hot', 'launch', 1.15], incredible: ['hot', 'burst', 1.05], three: ['red', 'slam', 1.2], seconds: ['base', 'pop', 1.05], highway: ['hot', 'dash', 1.1], speed: ['hot', 'dash', 1.2], no: ['red', 'slam', 1.2], windshield: ['ice', 'shake', 1.0], flood: ['ice', 'wave', 1.2], tears: ['ice', 'drip', 1.25], see: ['base', 'pop', 1.05], pigeon: ['power', 'shake', 1.3], hits: ['red', 'slam', 1.25], ninety: ['hot', 'dash', 1.1], fastball: ['red', 'slam', 1.25], fine: ['base', 'slam', 1.25], above: ['ice', 'launch', 1.15], birds: ['base', 'pop', 1.1], planes: ['base', 'dash', 1.1], minus: ['ice', 'frost', 1.1], fifty: ['ice', 'frost', 1.3], degrees: ['ice', 'frost', 1.05], quarter: ['red', 'slam', 1.2], oxygen: ['red', 'beat', 1.15], minute: ['red', 'beat', 1.15], pass: ['dark', 'slow', 1.2], out: ['dark', 'dim', 1.25], not: ['red', 'slam', 1.15], flying: ['ice', 'drop', 1.15], anymore: ['ice', 'drop', 1.05], good: ['hot', 'burst', 1.15], news: ['base', 'pop', 1.05], bad: ['red', 'slam', 1.25], lower: ['base', 'drop', 1.1], down: ['base', 'drop', 1.1], more: ['hot', 'swell', 1.1], wake: ['hot', 'burst', 1.15], up: ['hot', 'launch', 1.15], falling: ['red', 'drop', 1.25], landing: ['hot', 'drop', 1.15], hitting: ['red', 'slam', 1.1], sidewalk: ['rock', 'slam', 1.1], twelve: ['red', 'slam', 1.25], stories: ['red', 'drop', 1.15], low: ['power', 'slow', 1.2], weight: ['rock', 'drop', 1.2], hangs: ['rock', 'wave', 1.1], middle: ['hot', 'swell', 1.1], fold: ['power', 'fold', 1.25], half: ['power', 'fold', 1.25], wet: ['ice', 'drip', 1.2], towel: ['ice', 'drip', 1.25], guy: ['base', 'pop', 1.05], drifting: ['ice', 'float', 1.1], butt: ['hot', 'slam', 1.35], first: ['hot', 'slam', 1.2], """+t[k:]
# every word effect (launch, dash, drip, fold included) is in ../text.js
open('text02.js','w').write(t)
