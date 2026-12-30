# ep06.js = the lab opening of ep.js (a NEW capsule, Walk Through Walls, wins) with a time warp (spin 2.25 s, swap 1.26 s) + street.js + shared half of ep02/flight.js + walls.js
import re
L=open('ep.js').read().split('\n'); ix=lambda n:next(i for i,l in enumerate(L) if l.startswith("  ['"+n+"'"))
order=['TIME CONTROL','FLIGHT','INVISIBILITY','SUPER SPEED','TELEPORT','X-RAY VISION','SUPER STRENGTH','SHRINKING']; at={n:ix(n) for n in order}; end=next(i for i in range(at['SHRINKING'],len(L)) if L[i]=='];')
blk={n:L[at[n]:(at[order[k+1]] if k<7 else end)] for k,n in enumerate(order)}
blk['WATER']=["""  ['BREATHE UNDERWATER', '#12b8ff', (g) => { // a tiny pawn in a fishbowl of water, a goldfish circling his head, bubbles
    const w = new THREE.Group(); g.add(w); const p = pawn(satin('#ffffff'), 1.45); p.position.y = -0.30; w.add(p); const wm = new THREE.MeshPhysicalMaterial({ color: '#1f9cff', transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1, emissive: '#0a6cff', emissiveIntensity: 0.55, depthWrite: false }), bw = mk(new THREE.SphereGeometry(0.265, 40, 28), wm, 0, 0.03, 0, w, false); const tp = mk(new THREE.TorusGeometry(0.265, 0.012, 10, 60), glow('#bff2ff', 1.7), 0, 0.03, 0, w, false); tp.rotation.x = Math.PI / 2;
    const fs = new THREE.Group(); w.add(fs); const fM = satin('#ff8a1f', { emissive: '#ff6a00', emissiveIntensity: 0.55 }), fb = mk(new THREE.SphereGeometry(1, 24, 16), fM, 0, 0, 0, fs); fb.scale.set(0.062, 0.042, 0.026); const ft = mk(new THREE.ConeGeometry(0.044, 0.06, 4), fM, -0.076, 0, 0, fs); ft.rotation.z = -Math.PI / 2; ft.scale.z = 0.3; mk(new THREE.SphereGeometry(0.009, 10, 8), satin('#10131f'), 0.036, 0.012, 0.022, fs);
    const bs = Array.from({ length: 12 }, (_, i) => [mk(new THREE.SphereGeometry(0.012 + 0.012 * rnd(), 14, 10), glow('#d8f8ff', 1.5), 0, 0, 0, w, false), rnd(), rnd() * 6.28, 0.7 + rnd()]); return (t) => { const a = t * 3.6; fs.position.set(Math.cos(a) * 0.17, 0.10 + 0.05 * Math.sin(t * 5), Math.sin(a) * 0.17); fs.rotation.y = -a - Math.PI / 2; ft.rotation.y = 0.5 * Math.sin(t * 22); bs.forEach(([m, o, q, v]) => { const u = (o + t * v) % 1; m.position.set(0.05 + 0.10 * Math.cos(q) * (0.4 + u), 0.02 + 0.40 * u, 0.12 * Math.sin(q)); m.scale.setScalar(Math.sin(Math.PI * u)); }); p.rotation.y = 0.5 * Math.sin(t * 2); w.position.y = 0.015 * Math.sin(t * 4); bw.scale.setScalar(1 + 0.02 * Math.sin(t * 7)); }; }],"""]
new=['WATER','TELEPORT','FLIGHT','SUPER SPEED','TIME CONTROL','X-RAY VISION','INVISIBILITY','SUPER STRENGTH']      # 0 wins, 1 near miss, 5 must stay X-RAY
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
lib=rep("const C0 = 6.95, OPEN = NF, LOOP0 = 57.14, EPN = Math.round((C0 + 60.0) * FPS)","const C0 = 3.35, OPEN = 113, LOOP0 = 99, EPN = 1948",lib); lib=re.sub(r"const BLK = \[.*?\];","const BLK = [0.9, 2.4, 6.3, 7.4, 10.4, 12.7, 14.9, 17.3, 19.2, 21.4, 23.4, 27.2, 29.2, 31.8, 35.4, 38.9, 43.2, 45.9, 48.4, 50.5, 54.5, 56.6, 59.4, 60.6];",lib)

WJ=open('ep06/walls.js').read().split('\n'); pick=['const sneakW','const FEET','const BOOT','const L3','const CRK','const BCN2','function crumbs','const qA','function rig','const rT','function reach']
lib6=[]
for p in pick:
    m=[l for l in WJ if l.startswith(p)]; assert len(m)==1,(p,len(m)); lib6.append(m[0])
j='\n'.join(lib6); j=j.replace(', SHC = SNK.map(q => { const m = new THREE.Mesh(q.geometry, q.material); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; FL.add(m); return m; })',''); j=re.sub(r"const CRW = .*",'',j); j=j.replace("[BRC, '#a84c35', '#e4d3c0'][i % 3]","['#d8a368', '#b47c48', '#fff6e6'][i % 3]")
open('ep09.js','w').write(lab+'\n'+st+'\n'+lib+'\n'+open('ep09/pool.js').read().replace('/*LIB6*/',j)); print('ok')
