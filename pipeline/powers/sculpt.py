# Sculpts the wooden kid's head + hair as solid distance fields -> smooth meshes with baked crevice shading.
# Unit head: y 0 (chin) .. 1 (crown), z forward.
import numpy as np, json, base64
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
H=0.0095
xs=np.arange(-.52,.52,H); ys=np.arange(-.12,1.2,H); zs=np.arange(-.6,.62,H)
X,Y,Z=np.meshgrid(xs,ys,zs,indexing='ij'); X=X.astype(np.float32);Y=Y.astype(np.float32);Z=Z.astype(np.float32)
AX=np.abs(X)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(x,y,z,c,r):
    p=((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2]); k0=np.sqrt(sum(q*q for q in p)); k1=np.sqrt(sum((q/s)**2 for q,s in zip(p,r)))
    return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(x,y,z,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=np.array(a);b=np.array(b);d=b-a
    t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d@d),0,1)
    return np.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+(z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
cran=ell(X,Y,Z,(0,.63,-.05),(.335,.36,.385))
EC=(.138,.53,.2)
def headf(mouth):
    drop=.05*mouth                                   # jaw drops when the mouth opens
    Yj=Y+drop*(1-ss(.18,.36,Y))
    w=.185+.13*ss(-.02,.40,Yj)                      # jaw -> cheek width
    zf=.262+.05*ss(0,.12,Yj)-.03*ss(.5,.8,Yj)          # front plane
    f=smax(AX-w, Z-zf, .05)
    f=smax(f,(AX*.78+Z*.625)-(.295+.055*ss(0,.4,Yj)),.045)  # cheek plane cut at an angle
    f=smax(f,-(Yj*.93+(Z-.25)*.36)-0.0,.05)            # jawline rises to the ear
    f=smax(f,Y-.86,.08); f=smax(f,-Z-.2,.08)
    d=smin(f,cran,.07)
    d=smin(d,ell(AX,Yj,Z,(.0,.055,.262),(.085,.06,.05)),.05)          # chin
    d=smin(d,ell(AX,Y,Z,(.205,.425,.2),(.075,.055,.07)),.06)         # cheekbones
    d=smax(d,-ell(AX,Y,Z,(.135,.535,.37),(.092,.066,.095)),.045)     # eye sockets
    d=smin(d,cap(AX,Y,Z,(.05,.625,.292),(.215,.635,.215),.03,.022),.045) # brow ridge
    # living eyes: eyelid mound with an almond opening; a real eyeball sits behind it (EC, r .078)
    er=np.sqrt((AX-EC[0])**2+(Y-EC[1])**2+(Z-EC[2])**2); d=smin(d,er-.1015,.035)
    # nose: one carved wedge growing out of the brow
    t=np.clip((.635-Y)/.25,0,1)
    n=smax(AX-(.026+.036*t),(Z-(.285+.14*t**1.05)),.04); n=smax(n,-(Y-.382)+.28*(Z-.33),.045); n=smax(n,Y-.66,.03); n=smax(n,.15-Z,.01)
    d=smin(d,n,.03); d=smin(d,ell(AX,Y,Z,(.052,.405,.335),(.03,.032,.045)),.022)
    d=smax(d,-ell(AX,Y,Z,(.028,.376,.385),(.014,.014,.022)),.012)    # nostrils
    d=smax(d,-cap(AX,Y,Z,(0,.36,.33),(0,.30,.335),.011),.02)           # philtrum
    if mouth<.02:
        cy=lambda x:.235+2.6*x*x                                       # soft smile curve
        d=smin(d,np.sqrt((Y-cy(X)-.02)**2+(Z-.306+.9*X*X)**2+np.maximum(AX-.07,0)**2)-.017,.03)
        d=smin(d,np.sqrt((Y-cy(X)+.024)**2+(Z-.303+.9*X*X)**2+np.maximum(AX-.055,0)**2)-.02,.03)
        d=smax(d,-(np.sqrt((Y-cy(X))**2+(Z-.33+.9*X*X)**2+np.maximum(AX-.105,0)**2)-.016),.012)
    else:
        q=np.sqrt((X/(.045+.017*mouth))**2+((Y-.215)/(.02+.055*mouth))**2)-1; q=q*.045
        ring=np.sqrt(q**2+(Z-.302)**2)-.017; d=smin(d,ring,.028)
        d=smax(d,-np.maximum(q,.2-Z),.012)
    # carved ears
    e=ell(AX,Y,Z,(.335,.5,-.035),(.04,.105,.068)); e=smax(e,-ell(AX,Y,Z,(.385,.512,-.02),(.034,.066,.04)),.016)
    d=smin(d,e,.022)
    oh=.054+.016*mouth                                                  # opening gets taller when he is amazed
    op=ell(AX,Y+.10*(AX-EC[0])*-1,Z,(EC[0],EC[1]-.004,EC[2]+.095),(.077,oh,.085)); d=smax(d,-op,.010)
    return smax(d,-(er-.0895),.004)
def maskf(d):
    m=smax(d-.017,-(d+.02),.004); w=np.clip(AX/.33,0,1)
    top=.668+.045*np.sin(w*np.pi*.9)-.02*(1-w); bot=.438+.075*(1-w)**2*1.0+.05*w**3
    m=smax(m,Y-top,.012); m=smax(m,bot-Y,.012); m=smax(m,-(Z-.02),.012)
    return smax(m,-ell(AX,Y,Z,(EC[0],EC[1],EC[2]+.085),(.094,.077,.16)),.01)
def hairf():
    h=ell(X,Y,Z,(0,.67,-.07),(.398,.43,.445))
    sw=ell(X,Y,Z,(.03,.96,.17),(.325,.15,.225)); h=smin(h,ell(AX,Y,Z,(.225,.79,.13),(.135,.15,.15)),.06); h=smin(h,sw,.09)           # volume swept over the forehead
    h=smin(h,ell(X,Y,Z,(-.16,.875,.25),(.16,.115,.12)),.07)
    line=.742+.08*X-.045*np.cos(X*9)                                      # front hairline
    cut=np.where(Z>-.0, line-Y, -9.)
    side=(.50+.62*ss(-.12,.14,Z)*.45)-Y; back=.27-Y
    lower=np.where(Z<-.12, back+(side-back)*ss(-.3,-.12,Z), side)
    front=line-Y; k=ss(.10,.2,Z); low=lower*(1-k)+front*k
    h=smax(h,low*.9,.03)
    # strand grooves radiating from the crown with a sideways sweep
    cx,cz=-.05,-.16; a=np.arctan2(X-cx,Z-cz); r=np.sqrt((X-cx)**2+(Z-cz)**2)+.8*np.maximum(.95-Y,0)
    s=a+1.0*r+.07*np.sin(a*5+1)+.05*np.sin(r*17+a*3)
    g=np.abs(np.sin(s*15)); g2=np.abs(np.sin(s*34+2*np.sin(r*9)))
    amp=ss(.03,.2,np.sqrt((X-cx)**2+(Z-cz)**2+np.maximum(.95-Y,0)**2))
    return h+(.021*(1-g)**1.6+.007*(1-g2))*amp-.004
def mesh(d,occl):
    v,f,_,_=marching_cubes(d,0,spacing=(H,H,H)); idx=v/H
    gr=np.gradient(d,H); n=np.stack([map_coordinates(g,idx.T,order=1) for g in gr],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    ao=np.ones(len(v))
    for st,w in((.02,1.0),(.045,.8),(.09,.55)):                               # distance-field ambient occlusion
        s=map_coordinates(occl,((v+n*st)/H).T,order=1,mode='nearest'); ao-=w*np.clip(st-s,0,st)/st*.42
    v=v+np.array([xs[0],ys[0],zs[0]])
    b=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    return dict(p=b(v,'<f4'),n=b(n,'<f4'),a=b(np.clip(ao,.25,1),'<f4'),i=b(f[:,::-1] if False else f,'<u4')),v,f,n
out={}
hair=hairf()
for nm,m in(('smile',0.),('half',.45),('open',1.)):
    d=headf(m); D,v,f,n=mesh(d,np.minimum(d,hair+.004))
    if nm=='smile':
        fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); flip=(np.einsum('ij,ij->i',fn,n[f[:,0]])<0).mean()>.5
        base=d
    out[nm]=D; print(nm,len(v),len(f),'flip',flip)
D,v,f,n=mesh(maskf(headf(1.)),np.minimum(maskf(headf(1.)),hair)); out['mask']=D
D,v,f,n=mesh(hair,np.minimum(hair,base+.02)); out['hair']=D; print('hair',len(v),len(f))
out['flip']=bool(flip)
# surface depth lookups so painted eyes / brows hug the carved face
def depth(x,y):
    i=round((x-xs[0])/H); j=round((y-ys[0])/H); col=base[i,j]; k=np.where(col<0)[0].max(); return float(zs[k]+H*col[k]/(col[k]-col[k+1]))
out['eye']=list(EC); out['eyeZ']=EC[2]
out['brow']=[[x,.668+.026*np.sin((x-.05)/.18*np.pi*.75)-.03*(x-.05)/.18,max(depth(x,.655),depth(x,.64))] for x in np.linspace(.05,.225,9)]
json.dump(out,open('kidhead.json','w')); print(out['eyeZ'],out['brow'][0],out['brow'][-1])
