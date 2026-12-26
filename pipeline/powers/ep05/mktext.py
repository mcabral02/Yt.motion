s=open('text.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('function hud')][0]; j=[k for k,l in enumerate(s) if l.startswith('const img')][0]
t='\n'.join(s[:i])+'\n'+open('ep05/hud5.js').read()+'\n'+'\n'.join(s[j:])
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r(", PROJ = await (await fetch('/proj.json')).json()",""); r("'/aud/c_words.json'","'/aud/ep05/c_words.json'")
r("|| 'epfull'}","|| 'ep5full'}"); r("window.NF = 1821","window.NF = 2000")
a=t.index("const OPEN = [["); b=t.index("\n",a); V=2.917
t=t[:a]+"const OPEN = [[0.10, 'spin'], [0.46, 'the'], [0.70, 'wheel'], [1.02, 'of'], [1.26, 'powers!'], [2.95, 'super'], [3.40, 'strength!'], [4.32, 'you'], [4.48, 'can'], [4.64, 'lift'], [4.80, 'a'], [4.96, 'whole'], [5.20, 'car!']], COLD = P.get('cold'), CO = Math.round((C0 + 13.02) * FPS), CW = [[0.02, 'this'], [0.24, 'guy'], [0.48, 'has'], [0.68, 'super'], [1.08, 'strength.'], [1.84, 'and'], [1.94, 'he\u2019s'], [2.16, 'losing'], [2.40, 'to'], [2.66, 'a'], [2.80, 'car.']];"+t[b:]
r("w: w === 'stop' ? 'stopped' : w === '10' ? 'ten' : w","w")
k=t.index("next: ['hot', 'burst', 1.35]")
t=t[:k]+"""super: ['power', 'pop', 1.1], strength: ['power', 'burst', 1.2], whole: ['base', 'pop', 1.05], guy: ['base', 'pop', 1.05], losing: ['red', 'shake', 1.25], really: ['hot', 'burst', 1.2], grab: ['base', 'pop', 1.05], bumper: ['base', 'pop', 1.1], off: ['red', 'slam', 1.25], ton: ['red', 'slam', 1.15], plastic: ['hot', 'pop', 1.1], clips: ['hot', 'pop', 1.15], giant: ['ice', 'swell', 1.15], steel: ['ice', 'slam', 1.1], hands: ['ice', 'pop', 1.15], works: ['hot', 'burst', 1.2], one: ['base', 'pop', 1.05], over: ['red', 'slam', 1.15], twenty: ['red', 'slam', 1.15], heavier: ['red', 'swell', 1.1], three: ['hot', 'slam', 1.1], tons: ['hot', 'slam', 1.15], balance: ['ice', 'pop', 1.15], elephant: ['hot', 'swell', 1.25], sneakers: ['red', 'pop', 1.2], ground: ['base', 'pop', 1.05], nail: ['red', 'drop', 1.3], shoes: ['ice', 'pop', 1.15], manhole: ['hot', 'pop', 1.1], covers: ['hot', 'pop', 1.1], standing: ['ice', 'pop', 1.1], crack: ['red', 'shake', 1.3], spine: ['red', 'shake', 1.3], breaks: ['red', 'slam', 1.1], four: ['red', 'slam', 1.2], frame: ['ice', 'pop', 1.15], nothing: ['base', 'pop', 1.05], walking: ['red', 'pop', 1.25], foot: ['base', 'pop', 1.05], five: ['red', 'slam', 1.1], fall: ['red', 'slam', 1.1], forget: ['base', 'pop', 1.05], legs: ['base', 'pop', 1.1], wheels: ['ice', 'burst', 1.25], did: ['hot', 'burst', 1.1], holding: ['base', 'pop', 1.05], yourself: ['hot', 'pop', 1.15], weight: ['hot', 'pop', 1.1], metal: ['ice', 'pop', 1.1], superhero: ['power', 'fade', 1.2], forklift: ['hot', 'slam', 1.35], honest: ['base', 'pop', 1.15], still: ['hot', 'slam', 1.15], pick: ['hot', 'pop', 1.1], """+t[k:]
t=t.replace("const all = OPEN.map(([a, w], i) => ({ a, b: i < OPEN.length - 1 ? Math.min(OPEN[i + 1][0], a + 0.6) : 6.7, w })).concat(WJ","const all = COLD ? CW.map(([a, w], i) => ({ a, b: i < CW.length - 1 ? Math.min(CW[i + 1][0], a + 0.6) : 3.4, w })) : OPEN.map(([a, w], i) => ({ a, b: i < OPEN.length - 1 ? Math.min(OPEN[i + 1][0], a + 0.6) : 6.7, w })).concat(WJ")
assert 'COLD ? CW' in t
t=t.replace("String(f).padStart","String(COLD ? f + CO : f).padStart").replace("hud(f); captions(f / FPS)","if (!COLD) hud(f); captions(f / FPS)")
assert 'if (!COLD) hud' in t and 'f + CO' in t
open('text05.js','w').write(t)
