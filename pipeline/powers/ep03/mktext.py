s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('ep03/hud3.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/ep03/c_words.json'")
r("|| 'epfull'}","|| 'ep3full'}"); r("window.NF = 1821","window.NF = 2064")
a=t.index("const OPEN = [["); b=t.index("\n",a); V=2.917
t=t[:a]+"const OPEN = [[0.10, 'spin'], [0.46, 'the'], [0.70, 'wheel'], [1.02, 'of'], [1.26, 'powers!'], [2.917, 'super'], [3.42, 'speed!'], [4.26, 'you'], [4.42, 'can'], [4.58, 'outrun'], [5.04, 'anything'], [5.44, 'in'], [5.76, 'the'], [5.88, 'world!']];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
k=t.index("next: ['hot', 'burst', 1.35]")
t=t[:k]+"""super: ['red', 'dash', 1.2], speed: ['hot', 'dash', 1.25], outrun: ['hot', 'dash', 1.15], really: ['hot', 'burst', 1.2], human: ['base', 'pop', 1.05], run: ['hot', 'dash', 1.2], anywhere: ['red', 'slam', 1.1], push: ['base', 'pop', 1.05], hard: ['hot', 'swell', 1.1], slip: ['red', 'dash', 1.25], spin: ['hot', 'roll', 1.3], fine: ['base', 'slam', 1.2], magic: ['ice', 'burst', 1.15], shoes: ['base', 'pop', 1.1], blink: ['dark', 'dim', 1.25], body: ['base', 'pop', 1.05], hundred: ['red', 'swell', 1.15], heavier: ['rock', 'drop', 1.2], pilots: ['base', 'pop', 1.05], pass: ['dark', 'slow', 1.15], nine: ['ice', 'slam', 1.25], survive: ['base', 'pop', 1.1], way: ['base', 'pop', 1.05], piles: ['ice', 'swell', 1.15], face: ['base', 'pop', 1.1], pushes: ['red', 'slam', 1.1], five: ['red', 'slam', 1.2], tons: ['red', 'drop', 1.2], hot: ['ir', 'swell', 1.25], steak: ['ir', 'slam', 1.25], weird: ['power', 'shake', 1.2], brain: ['power', 'pop', 1.2], quarter: ['hot', 'slam', 1.15], notice: ['base', 'pop', 1.05], football: ['hot', 'dash', 1.15], field: ['hot', 'dash', 1.1], lamp: ['base', 'pop', 1.1], post: ['base', 'pop', 1.1], first: ['red', 'slam', 1.25], second: ['ice', 'slow', 1.2], little: ['base', 'pop', 1.05], fast: ['hot', 'dash', 1.2], sixty: ['hot', 'slam', 1.2], amazing: ['hot', 'burst', 1.25], stop: ['red', 'slam', 1.3], slide: ['ice', 'dash', 1.25], twenty: ['red', 'slam', 1.1], feet: ['base', 'pop', 1.05], street: ['base', 'pop', 1.05], nobody: ['base', 'pop', 1.1], hero: ['power', 'fade', 1.2], boom: ['red', 'slam', 1.35], boots: ['hot', 'drop', 1.3], """+t[k:]
open('text03.js','w').write(t)
