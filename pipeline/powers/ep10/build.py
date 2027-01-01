# ep10.js = the lab opening of ep.js (a NEW capsule, Walk Through Walls, wins) with a time warp (spin 2.25 s, swap 1.26 s) + street.js + shared half of ep02/flight.js + walls.js
import re
L=open('ep.js').read().split('\n'); ix=lambda n:next(i for i,l in enumerate(L) if l.startswith("  ['"+n+"'"))
order=['TIME CONTROL','FLIGHT','INVISIBILITY','SUPER SPEED','TELEPORT','X-RAY VISION','SUPER STRENGTH','SHRINKING']; at={n:ix(n) for n in order}; end=next(i for i in range(at['SHRINKING'],len(L)) if L[i]=='];')
blk={n:L[at[n]:(at[order[k+1]] if k<7 else end)] for k,n in enumerate(order)}
new=['TELEPORT','SHRINKING','FLIGHT','SUPER SPEED','TIME CONTROL','X-RAY VISION','INVISIBILITY','SUPER STRENGTH']      # 0 wins, 1 near miss, 5 must stay X-RAY
lab='\n'.join(L[:at['TIME CONTROL']]+sum((blk[n] for n in new),[])+L[end:572])
def rep(a,b,s):
    assert s.count(a)>=1,a; return s.replace(a,b)
lab=rep("FREEZE = sec(5.24)","FREEZE = 1e9",lab); lab=rep("wt = Math.min(t, FREEZE / FPS)","wt = t",lab)
lab=rep("mix(vec3(y), col, 1.12)","mix(vec3(y), col, uSat)",lab); lab=rep("uPulse: { value: -1 } }","uPulse: { value: -1 }, uSat: { value: 1.12 }, uHz: { value: 0 }, uT2: { value: 0 } }",lab); lab=rep("uniform float uFlash, uCool, uPulse;","uniform float uFlash, uCool, uPulse, uSat, uHz, uT2;",lab); lab=rep("vec4 c = texture2D(tDiffuse, vUv);","vec4 c = texture2D(tDiffuse, vUv + uHz*vec2(.0017*sin(vUv.y*17. + uT2*1.9) + .0009*sin(vUv.y*41. - uT2*2.7), .0011*sin(vUv.x*13. + uT2*1.5)));",lab)
S=open('street.js').read().split('\n'); k=next(i for i,l in enumerate(S) if l.startswith('// ====') and 'sample' in l); st='\n'.join(S[:k])
st=rep("LABK.forEach(o => { o.visible = false; });","",st); st=rep("sign: 'COFFEE'","sign: 'CURIO.CREATE CAFE'",st)
st=rep("scene.add(new THREE.HemisphereLight('#cfe6ff', '#b59a7c', 1.15));","const hemiS = new THREE.HemisphereLight('#cfe6ff', '#b59a7c', 1.15); scene.add(hemiS);",st); st=rep("scene.environmentIntensity = 0.5; scene.fog = new","const FOGS = new",st)
st=rep('{ mergeGeometries } = await','{ mergeGeometries, mergeVertices } = await',st); st=rep('gg.computeVertexNormals(); const m = new THREE.Mesh(gg, cloudM)',"gg.deleteAttribute('uv'); gg.deleteAttribute('normal'); const gs = mergeVertices(gg, 1e-3); gs.computeVertexNormals(); const m = new THREE.Mesh(gs, cloudM)",st)
st=re.sub(r"// ---- FLIGHT outfit.*?\n.*?\n.*?\n(?=// ---- FX)","",st,flags=re.S)
F=open('ep02/flight.js').read().split('\n'); k=next(i for i,l in enumerate(F) if l.startswith('const CUT = ')); lib='\n'.join(F[:k])
lib=rep("const C0 = 6.95, OPEN = NF, LOOP0 = 57.14, EPN = Math.round((C0 + 60.0) * FPS)","const C0 = 3.35, OPEN = 113, LOOP0 = 99, EPN = 1759",lib); lib=re.sub(r"const BLK = \[.*?\];","const BLK = [0.6, 2.6, 5.7, 12.9, 15.5, 16.9, 23.3, 24.2, 26.4, 27.5, 31.7, 32.6, 35.6, 43.4, 44.6, 46.3, 47.4, 49.9, 50.6, 53.0, 54.3];",lib)

WJ=open('ep06/walls.js').read().split('\n'); pick=['const L3','const CRK','const BCN2','function crumbs','const qA','function rig','const rT','function reach']
lib6=[]
for p in pick:
    m=[l for l in WJ if l.startswith(p)]; assert len(m)==1,(p,len(m)); lib6.append(m[0])
j='\n'.join(lib6); j=j.replace(', SHC = SNK.map(q => { const m = new THREE.Mesh(q.geometry, q.material); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; FL.add(m); return m; })',''); j=re.sub(r"const CRW = .*",'',j); j=j.replace("[BRC, '#a84c35', '#e4d3c0'][i % 3]","['#d8a368', '#b47c48', '#fff6e6'][i % 3]")
open('ep10.js','w').write(lab+'\n'+st+'\n'+lib+'\n'+open('ep10/tele.js').read().replace('/*LIB6*/',j)); print('ok')
