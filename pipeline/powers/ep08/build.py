# ep06.js = the lab opening of ep.js (a NEW capsule, Walk Through Walls, wins) with a time warp (spin 2.25 s, swap 1.26 s) + street.js + shared half of ep02/flight.js + walls.js
import re
L=open('ep.js').read().split('\n'); ix=lambda n:next(i for i,l in enumerate(L) if l.startswith("  ['"+n+"'"))
order=['TIME CONTROL','FLIGHT','INVISIBILITY','SUPER SPEED','TELEPORT','X-RAY VISION','SUPER STRENGTH','SHRINKING']; at={n:ix(n) for n in order}; end=next(i for i in range(at['SHRINKING'],len(L)) if L[i]=='];')
blk={n:L[at[n]:(at[order[k+1]] if k<7 else end)] for k,n in enumerate(order)}
blk['WALLS']=["""  ['WALK THROUGH WALLS', '#ff7a14', (g) => { // a tiny pawn slides in and out of a brick wall
    const w = new THREE.Group(); g.add(w); w.rotation.y = -0.55; const B1 = satin('#d8593a'), B2 = satin('#b9452b'), GR = satin('#f0d9c4'); mk(rbox(0.085, 0.60, 0.40, 0.006), GR, 0, 0, -0.02, w); for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) { const z = -0.155 + k * 0.135 + (r % 2 ? 0.035 : -0.03); if (z > 0.20) continue; mk(rbox(0.11, 0.07, 0.118, 0.008), (r + k) % 2 ? B1 : B2, 0, -0.255 + r * 0.085, z, w); }
    const p = pawn(satin('#ffffff', { emissive: '#58e6ff', emissiveIntensity: 0.25 }), 1.15); p.position.y = -0.27; w.add(p); const rg = [-1, 1].map(s => { const m = mk(new THREE.TorusGeometry(0.12, 0.009, 10, 48), glow('#7ff0ff', 2), s * 0.062, -0.10, 0.02, w, false); m.rotation.y = Math.PI / 2; return m; });
    return (t) => { const u = Math.sin(t * 3.4), x = 0.25 * u; p.position.x = x; p.position.z = 0.02; p.rotation.z = -0.18 * Math.cos(t * 3.4); rg.forEach((m, i) => { const s = i ? 1 : -1, d = Math.abs(x - s * 0.06); m.scale.setScalar(0.7 + 1.0 * d * 3); m.visible = d < 0.13; }); w.rotation.y = -0.55 + 0.15 * Math.sin(t * 1.3); }; }],"""]
new=['SHRINKING','SUPER STRENGTH','TELEPORT','WALLS','TIME CONTROL','X-RAY VISION','FLIGHT','INVISIBILITY']      # 0 wins, 1 near miss, 5 must stay X-RAY
lab='\n'.join(L[:at['TIME CONTROL']]+sum((blk[n] for n in new),[])+L[end:572])
def rep(a,b,s):
    assert s.count(a)>=1,a; return s.replace(a,b)
lab=rep("FREEZE = sec(5.24)","FREEZE = 1e9",lab); lab=rep("wt = Math.min(t, FREEZE / FPS)","wt = t",lab)
lab=rep("mix(vec3(y), col, 1.12)","mix(vec3(y), col, uSat)",lab); lab=rep("uPulse: { value: -1 } }","uPulse: { value: -1 }, uSat: { value: 1.12 }, uHz: { value: 0 }, uT2: { value: 0 } }",lab); lab=rep("uniform float uFlash, uCool, uPulse;","uniform float uFlash, uCool, uPulse, uSat, uHz, uT2;",lab); lab=rep("vec4 c = texture2D(tDiffuse, vUv);","float hb = exp(-pow((vUv.y - .52)/.10, 2.)); vec4 c = texture2D(tDiffuse, vUv + uHz*hb*vec2(.0022*sin(vUv.y*190. + uT2*9.) + .0014*sin(vUv.y*83. - uT2*6.), .0010*sin(vUv.x*60. + uT2*7.)));",lab)
S=open('street.js').read().split('\n'); k=next(i for i,l in enumerate(S) if l.startswith('// ====') and 'sample' in l); st='\n'.join(S[:k])
st=rep("LABK.forEach(o => { o.visible = false; });","",st); st=rep("sign: 'COFFEE'","sign: 'CURIO.CREATE CAFE'",st)
st=rep("scene.add(new THREE.HemisphereLight('#cfe6ff', '#b59a7c', 1.15));","const hemiS = new THREE.HemisphereLight('#cfe6ff', '#b59a7c', 1.15); scene.add(hemiS);",st); st=rep("scene.environmentIntensity = 0.5; scene.fog = new","const FOGS = new",st)
st=rep('{ mergeGeometries } = await','{ mergeGeometries, mergeVertices } = await',st); st=rep('gg.computeVertexNormals(); const m = new THREE.Mesh(gg, cloudM)',"gg.deleteAttribute('uv'); gg.deleteAttribute('normal'); const gs = mergeVertices(gg, 1e-3); gs.computeVertexNormals(); const m = new THREE.Mesh(gs, cloudM)",st)
st=re.sub(r"// ---- FLIGHT outfit.*?\n.*?\n.*?\n(?=// ---- FX)","",st,flags=re.S)
F=open('ep02/flight.js').read().split('\n'); k=next(i for i,l in enumerate(F) if l.startswith('const CUT = ')); lib='\n'.join(F[:k])
lib=rep("const C0 = 6.95, OPEN = NF, LOOP0 = 57.14, EPN = Math.round((C0 + 60.0) * FPS)","const C0 = 0, OPEN = -99, LOOP0 = 999, EPN = 2088",lib); lib=re.sub(r"const BLK = \[.*?\];","const BLK = [1.6, 4.5, 11.2, 18.6, 29.6, 32.4, 36.3, 48.8, 53.0, 56.4, 59.4, 60.9, 63.4, 65.9, 67.6];",lib)

WJ=open('ep06/walls.js').read().split('\n'); pick=['const sneakW','const FEET','const BOOT','const L3','const CRK','const BCN2','function crumbs','const qA','function rig','const rT','function reach']
lib6=[]
for p in pick:
    m=[l for l in WJ if l.startswith(p)]; assert len(m)==1,(p,len(m)); lib6.append(m[0])
j='\n'.join(lib6); j=j.replace(', SHC = SNK.map(q => { const m = new THREE.Mesh(q.geometry, q.material); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; FL.add(m); return m; })',''); j=re.sub(r"const CRW = .*",'',j); j=j.replace("[BRC, '#a84c35', '#e4d3c0'][i % 3]","['#d8a368', '#b47c48', '#fff6e6'][i % 3]")
open('ep08.js','w').write(lab+'\n'+st+'\n'+lib+'\n'+open('ep08/desert.js').read().replace('/*LIB6*/',j)); print('ok')
