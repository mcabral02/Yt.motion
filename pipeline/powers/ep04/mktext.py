s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('ep04/hud4.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/ep04/c_words.json'")
r("|| 'epfull'}","|| 'ep4full'}"); r("window.NF = 1821","window.NF = 1943")
a=t.index("const OPEN = [["); b=t.index("\n",a); V=2.917
t=t[:a]+"const OPEN = [[0.10, 'spin'], [0.46, 'the'], [0.70, 'wheel'], [1.02, 'of'], [1.26, 'powers!'], [2.95, 'invisibility!'], [4.29, 'nobody'], [4.75, 'will'], [5.14, 'ever'], [5.47, 'see'], [5.71, 'you'], [5.99, 'coming!']], COLD = P.get('cold'), CO = Math.round((C0 + 41.70) * FPS), CW = [[0.02, 'see'], [0.22, 'that'], [0.42, 'floating'], [0.80, 'sandwich?'], [1.80, 'that\\u2019s'], [2.14, 'a'], [2.28, 'person.']];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
k=t.index("next: ['hot', 'burst', 1.35]")
t=t[:k]+"""invisibility: ['power', 'fade', 1.1], nobody: ['base', 'pop', 1.05], coming: ['hot', 'dash', 1.1], floating: ['ice', 'float', 1.2], sandwich: ['hot', 'pop', 1.2], person: ['red', 'slam', 1.25], really: ['hot', 'burst', 1.2], invisible: ['power', 'fade', 1.15], first: ['base', 'pop', 1.05], disappear: ['ice', 'fade', 1.1], suit: ['base', 'pop', 1.1], "doesn't": ['red', 'slam', 1.15], fine: ['base', 'slam', 1.2], four: ['red', 'slam', 1.15], hours: ['red', 'slam', 1.1], digest: ['ir', 'swell', 1.25], weird: ['power', 'shake', 1.2], yet: ['base', 'pop', 1.1], 'see-through': ['ice', 'fade', 1.1], water: ['ice', 'wave', 1.2], bends: ['hot', 'fold', 1.2], glass: ['ice', 'pop', 1.15], sun: ['hot', 'burst', 1.25], head: ['base', 'pop', 1.1], magnifying: ['hot', 'swell', 1.1], fire: ['red', 'burst', 1.35], perfectly: ['power', 'pop', 1.05], catch: ['hot', 'slam', 1.2], straight: ['red', 'dash', 1.1], through: ['red', 'dash', 1.1], keep: ['base', 'pop', 1.05], amazing: ['hot', 'burst', 1.25], two: ['base', 'pop', 1.1], eyeballs: ['hot', 'pop', 1.2], snow: ['ice', 'drop', 1.3], street: ['base', 'pop', 1.05], hero: ['power', 'fade', 1.2], snowman: ['ice', 'pop', 1.25], lunch: ['hot', 'slam', 1.2], inside: ['red', 'slam', 1.1], honest: ['base', 'pop', 1.15], still: ['hot', 'slam', 1.15], pick: ['hot', 'pop', 1.1], """+t[k:]
t=t.replace("const all = OPEN.map(([a, w], i) => ({ a, b: i < OPEN.length - 1 ? Math.min(OPEN[i + 1][0], a + 0.6) : 6.7, w })).concat(WJ","const all = COLD ? CW.map(([a, w], i) => ({ a, b: i < CW.length - 1 ? Math.min(CW[i + 1][0], a + 0.6) : 2.7, w })) : OPEN.map(([a, w], i) => ({ a, b: i < OPEN.length - 1 ? Math.min(OPEN[i + 1][0], a + 0.6) : 6.7, w })).concat(WJ")
assert 'COLD ? CW' in t
t=t.replace("String(f).padStart","String(COLD ? f + CO : f).padStart").replace("hud(f); captions(f / FPS)","if (!COLD) hud(f); captions(f / FPS)")
assert 'if (!COLD) hud' in t and 'f + CO' in t
open('text04.js','w').write(t)
