# ep03.js = the lab opening of ep.js (Super Speed wins) + street.js (set) + the shared library half of ep02/flight.js + speed.js (this episode)
import re
L=open('ep.js').read().split('\n'); ix=lambda n:next(i for i,l in enumerate(L) if l.startswith("  ['"+n+"'"))
order=['TIME CONTROL','FLIGHT','INVISIBILITY','SUPER SPEED','TELEPORT','X-RAY VISION','SUPER STRENGTH','SHRINKING']; at={n:ix(n) for n in order}; end=next(i for i in range(at['SHRINKING'],len(L)) if L[i]=='];')
blk={n:L[at[n]:(at[order[k+1]] if k<7 else end)] for k,n in enumerate(order)}
new=['SUPER SPEED','TELEPORT','INVISIBILITY','FLIGHT','TIME CONTROL','X-RAY VISION','SUPER STRENGTH','SHRINKING']              # 0 wins, 1 near miss, 5 must stay X-RAY
lab='\n'.join(L[:at['TIME CONTROL']]+sum((blk[n] for n in new),[])+L[end:572])
def rep(a,b,s):
    assert s.count(a)>=1,a; return s.replace(a,b)
lab=rep("FREEZE = sec(5.24)","FREEZE = 1e9",lab); lab=rep("wt = Math.min(t, FREEZE / FPS)","wt = t",lab)
lab=rep("mix(vec3(y), col, 1.12)","mix(vec3(y), col, uSat)",lab); lab=rep("uPulse: { value: -1 } }","uPulse: { value: -1 }, uSat: { value: 1.12 } }",lab); lab=rep("uniform float uFlash, uCool, uPulse;","uniform float uFlash, uCool, uPulse, uSat;",lab)
S=open('street.js').read().split('\n'); k=next(i for i,l in enumerate(S) if l.startswith('// ====') and 'sample' in l); st='\n'.join(S[:k])
st=rep("LABK.forEach(o => { o.visible = false; });","",st); st=rep("sign: 'COFFEE'","sign: 'CURIO.CREATE CAFE'",st)
st=rep("scene.add(new THREE.HemisphereLight('#cfe6ff', '#b59a7c', 1.15));","const hemiS = new THREE.HemisphereLight('#cfe6ff', '#b59a7c', 1.15); scene.add(hemiS);",st); st=rep("scene.environmentIntensity = 0.5; scene.fog = new","const FOGS = new",st)
st=rep('{ mergeGeometries } = await','{ mergeGeometries, mergeVertices } = await',st); st=rep('gg.computeVertexNormals(); const m = new THREE.Mesh(gg, cloudM)',"gg.deleteAttribute('uv'); gg.deleteAttribute('normal'); const gs = mergeVertices(gg, 1e-3); gs.computeVertexNormals(); const m = new THREE.Mesh(gs, cloudM)",st)
st=re.sub(r"// ---- FLIGHT outfit.*?\n.*?\n.*?\n(?=// ---- FX)","",st,flags=re.S)                                  # this episode brings its own outfit
F=open('ep02/flight.js').read().split('\n'); k=next(i for i,l in enumerate(F) if l.startswith('const CUT = ')); lib='\n'.join(F[:k])
lib=rep("LOOP0 = 57.14, EPN = Math.round((C0 + 60.0) * FPS)","LOOP0 = 58.95, EPN = Math.round((C0 + 61.85) * FPS)",lib); lib=re.sub(r"const BLK = \[.*?\];","const BLK = [0.6, 2.2, 5.0, 7.4, 10.6, 12.2, 14.1, 21.6, 23.9, 31.2, 32.6, 44.6, 46.1, 52.4, 58.2];",lib)
open('ep03.js','w').write(lab+'\n'+st+'\n'+lib+'\n'+open('ep03/speed.js').read()); print('ok')
