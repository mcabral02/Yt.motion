# Inventions 1, whole episode: desert kit (ep08) + Crab model, split into parts + outfit and shading + mine.js (the shots). Writes inv1ep.js and inv1ep.html
import subprocess,re
subprocess.run(['python3','ep08/build.py'],check=True)
d=open('ep08.js').read(); c=open('inv01/crab.js').read(); l=open('inv01/look.js').read(); m=open('inv01/mine.js').read()
def rep(a,b,s,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
c=rep("// the flail: two arms","const N_HULL = TK.children.length;\n// the flail: two arms",c)
c=rep("for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const sh = new THREE.Shape();","const N_CUT = FLR.children.length;\nfor (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const sh = new THREE.Shape();",c)
c=rep("const dm = new THREE.Object3D();","const N_ARM = TK.children.length, FO = { y: 0, z: 0, g: () => 0 }; const dm = new THREE.Object3D();",c)
c=rep("let px = q.x, py = RY + 0.13 * Math.sin(-a0), pz = RZ + 0.13 * Math.cos(-a0);","let px = q.x, py = RY + FO.y + 0.13 * Math.sin(-a0), pz = RZ + FO.z + 0.13 * Math.cos(-a0);",c)
c=rep("if (ny < 0.045) { ny = 0.045;","const gy = FO.g(pz) + 0.045; if (ny < gy) { ny = gy;",c)
c=rep("mx.compose(V(px, Math.max(0.062, py), pz), qq, one);","mx.compose(V(px, Math.max(FO.g(pz) + 0.062, py), pz), qq, one);",c)
c=rep("G.setColorAt(i, cs[i % 4]); }","G.setColorAt(i, cs[i % 4]); } window.GRASS = G;",c)
c=rep("window.CRAB = { TK","/*MINE*/\nwindow.CRAB = { TK",c); c=rep("y > 0 ? q.s * 1.25 : 0","y > 0 ? q.s * 0.80 : 0",c)
a,b=c.split('/*MINE*/')
k=b.index("window.renderFrame = "); e=b.index("window.NF = 78;")
b=b[:k]+"window.renderFrame = MINE.render; window.NF = MINE.NF;"+b[e+len("window.NF = 78;"):]
s=d+'\n'+a+m+b+'\n'+l
s=rep("window.NF = EPN; window.READY = true;","window.NF = EPN;",s)
open('inv1ep.js','w').write(s); open('inv1ep.html','w').write(open('ep08/ep08.html').read().replace('ep08.js','inv1ep.js')); print('built',len(s))
