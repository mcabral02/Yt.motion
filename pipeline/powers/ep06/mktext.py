s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('ep06/hud6.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/ep06/c_words.json'"); r("C0 = 6.95","C0 = 3.35")
r("|| 'epfull'}","|| 'ep6full'}"); r("window.NF = 1821","window.NF = 1863"); r(": 6.7, w }",": 3.33, w }"); r("Math.min(OPEN[i + 1][0], a + 0.6)","Math.min(OPEN[i + 1][0], a + 0.55)")
a=t.index("const OPEN = [["); b=t.index("\n",a)
t=t[:a]+"const OPEN = [[0.10, 'spin'], [0.46, 'the'], [0.70, 'wheel'], [1.02, 'of'], [1.26, 'powers!'], [2.17, 'walking'], [2.61, 'through'], [2.91, 'walls!']];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
k=t.index("next: ['hot', 'burst', 1.35]")
t=t[:k]+"""walking: ['power', 'step', 1.1], through: ['base', 'dash', 1.05], walls: ['power', 'slam', 1.2], really: ['hot', 'burst', 1.2], brick: ['base', 'pop', 1.05], wall: ['hot', 'slam', 1.1], works: ['ice', 'burst', 1.2], one: ['base', 'pop', 1.05], step: ['hot', 'drop', 1.15], floor: ['hot', 'pop', 1.15], lying: ['base', 'pop', 1.05], down: ['red', 'drop', 1.2], fall: ['red', 'drop', 1.2], nothing: ['base', 'pop', 1.1], stops: ['base', 'pop', 1.05], twenty: ['hot', 'slam', 1.15], minutes: ['hot', 'pop', 1.1], center: ['red', 'pop', 1.15], earth: ['red', 'swell', 1.25], switch: ['ice', 'pop', 1.15], third: ['hot', 'pop', 1.1], second: ['hot', 'pop', 1.1], drop: ['red', 'drop', 1.15], two: ['red', 'slam', 1.1], feet: ['red', 'slam', 1.15], sidewalk: ['base', 'pop', 1.05], solid: ['red', 'slam', 1.2], knees: ['red', 'slam', 1.25], run: ['ice', 'dash', 1.35], sink: ['hot', 'drop', 1.1], inch: ['hot', 'pop', 1.15], enough: ['base', 'pop', 1.05], lose: ['red', 'pop', 1.1], shoes: ['red', 'launch', 1.3], forget: ['base', 'pop', 1.05], jump: ['ice', 'launch', 1.35], light: ['hot', 'burst', 1.15], eyes: ['hot', 'pop', 1.15], 'mid-air': ['ice', 'float', 1.1], "can't": ['red', 'shake', 1.15], see: ['base', 'fade', 1.1], thing: ['base', 'fade', 1.05], guess: ['hot', 'pop', 1.2], out: ['ice', 'pop', 1.1], wrong: ['red', 'slam', 1.35], head: ['ice', 'pop', 1.1], legs: ['base', 'pop', 1.1], "didn't": ['red', 'shake', 1.15], middle: ['base', 'pop', 1.1], superhero: ['power', 'fade', 1.2], coat: ['hot', 'slam', 1.3], hook: ['hot', 'slam', 1.3], worst: ['red', 'pop', 1.15], door: ['hot', 'burst', 1.35], honest: ['base', 'pop', 1.15], still: ['hot', 'slam', 1.15], pick: ['hot', 'pop', 1.1], """+t[k:]
open('text06.js','w').write(t)
