# Inventions 2 (the fire tank): desert kit (ep08) + Crab model (the tank) + shared half of mine.js + parts.js + big.js + look.js with a fire helmet. Writes inv2ep.js and inv2ep.html
import subprocess,re
subprocess.run(['python3','ep08/build.py'],check=True)
d=open('ep08.js').read(); c=open('inv01/crab.js').read(); l=open('inv01/look.js').read(); m=open('inv01/mine.js').read()
def rep(a,b,s,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
c=rep("// the flail: two arms","const N_HULL = TK.children.length;\n// the flail: two arms",c)
c=rep("for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const sh = new THREE.Shape();","const N_CUT = FLR.children.length;\nfor (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const sh = new THREE.Shape();",c)
c=rep("const dm = new THREE.Object3D();","const N_ARM = TK.children.length, FO = { y: 0, z: 0, g: () => 0 }; const dm = new THREE.Object3D();",c)
c=rep("G.setColorAt(i, cs[i % 4]); }","G.setColorAt(i, cs[i % 4]); } window.GRASS = G;",c)
c=re.sub(r"const mudT = canvasTex.*?sandM\.needsUpdate = true;","",c,flags=re.S)      # keep the desert's own sand
c=rep("window.CRAB = { TK","/*MINE*/\nwindow.CRAB = { TK",c); a,b=c.split('/*MINE*/')
k=b.index("window.renderFrame = "); e=b.index("window.NF = 78;"); b=b[:k]+"window.renderFrame = MINE.render; window.NF = MINE.NF;"+b[e+len("window.NF = 78;"):]
# shared half of mine.js: helpers, army, smoke, reset
L=m.split('\n'); i=next(k for k,x in enumerate(L) if x.startswith('// ---- cuts')); sh='\n'.join(L[1:i]).replace('/aud/inv1/','/aud/inv2/')
sh=rep("LE(11) + 0.45","LE(12) + 0.75",sh)
sh=rep("const ALLG = [","const ALLG = [...MORE, ",sh); sh=rep("function reset() {","function reset() { FD.visible = false; if (CAB) CAB.visible = false; TU.visible = false; FANB.children.forEach(o => { o.visible = true; }); TRU.scale.setScalar(1); CRD.position.set(0, 0, 0); PIP.scale.setScalar(1); TRO.rotation.set(0, 0, 0); FAN.position.set(0, 0, 0); FANH.rotation.set(0, 0, 0); BOARD.rotation.set(0, 0, 0); canL.intensity = 0; cheeks(0); ",sh)
i2=sh.index("// ---- helpers for the shots")
ep=sh[:i2]+open('inv02/parts.js').read()+sh[i2:]+'\n'+open('inv02/big.js').read()
# look: navy hoodie, red fire helmet with a comb and a brass badge, yellow scarf
l=l.replace("'#5d6239'","'#2b4470'").replace("'#474b2b'","'#1f3256'")
l=rep("new THREE.MeshStandardMaterial({ color: '#4f5534', roughness: 0.62, metalness: 0.25, envMapIntensity: 0.6 })","new THREE.MeshPhysicalMaterial({ color: '#c02a1c', roughness: 0.34, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.2, envMapIntensity: 0.8 })",l)
l=rep("const z = p.getZ(i), f = 0; p.setXYZ(i, p.getX(i) * rx, p.getY(i) - f, z * rz);","const z = p.getZ(i), R = Math.hypot(p.getX(i), z), bk = Math.max(0, -z) * clamp((R - 0.98) / 0.3), f = 0.10 * bk; p.setXYZ(i, p.getX(i) * rx * (1 - 0.06 * clamp((R - 1) / 0.3)), p.getY(i) - f, z * rz * (1 + 0.24 * clamp(bk)));",l)
l=rep("  // goggles on the helmet","  { const s = new THREE.Shape(); s.moveTo(-0.80, 0.56); s.quadraticCurveTo(-0.5, 1.02, 0, 1.07); s.quadraticCurveTo(0.55, 1.03, 0.90, 0.50); s.quadraticCurveTo(0.5, 0.86, 0, 0.90); s.quadraticCurveTo(-0.45, 0.86, -0.80, 0.56); const cg = new THREE.ExtrudeGeometry(s, { depth: 0.030, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 24 }); cg.translate(0, 0, -0.015); cg.scale(rz, h * 1.05, 1); cg.rotateY(-Math.PI / 2); mk(cg, metal, 0, 0, 0, HAT); for (const q of [-1, 1]) { const r = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI; r.push([q * rx * 0.50 * Math.sin(a) + q * 0.0, h * (0.10 + 0.82 * Math.sin(a)), -rz * 0.90 * Math.cos(a)]); } void r; } const bs = new THREE.Shape(); bs.moveTo(0, -0.10); bs.quadraticCurveTo(0.10, -0.04, 0.095, 0.07); bs.lineTo(0.05, 0.075); bs.lineTo(0, 0.11); bs.lineTo(-0.05, 0.075); bs.lineTo(-0.095, 0.07); bs.quadraticCurveTo(-0.10, -0.04, 0, -0.10); const bg = mk(new THREE.ExtrudeGeometry(bs, { depth: 0.016, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), brass, 0, h * 0.72, rz * 0.80, HAT); bg.rotation.x = -0.62; }\n  // goggles on the helmet",l)
l=l.replace("cloth('#b8402e'","cloth('#e2ab2c'")
l=rep("window.OUTFIT = (on) => {","window.HATV = (v) => { HAT.visible = v; hairs.forEach(o => { const k = v ? 0.86 : 1; o.scale.set(v ? 0.97 : 1, k, v ? 0.90 : 1); o.position.set(0, v ? 0.06 : 0, v ? -0.02 : 0); }); };\nwindow.OUTFIT = (on) => {",l)
l=rep("SHADE(z); OUTFIT(true);","OUTFIT(true); SHADE(z);",l); l=rep("const rim = new THREE.DirectionalLight('#a9d0ff', 1);","const rim = window.RIM = new THREE.DirectionalLight('#a9d0ff', 1);",l)
s=d+'\n'+a+ep+b+'\n'+l
s=rep("window.NF = EPN; window.READY = true;","window.NF = EPN;",s)
open('inv2ep.js','w').write(s); open('inv2ep.html','w').write(open('ep08/ep08.html').read().replace('ep08.js','inv2ep.js')); print('built',len(s))
