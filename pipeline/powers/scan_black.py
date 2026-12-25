import sys,glob
from PIL import Image, ImageFile
import numpy as np
from concurrent.futures import ProcessPoolExecutor
def chk(f):
    try: a=np.asarray(Image.open(f).convert('L').reduce(8)).astype(int)
    except Exception as e: return f,'broken '+str(e)[:40]
    b=(a<3).mean(); return (f,round(float(b),3)) if b>.02 else None
for d in sys.argv[1:]:
    with ProcessPoolExecutor(2) as p: r=[x for x in p.map(chk,sorted(glob.glob(d+'/*.jpg')),chunksize=40) if x]
    print(d,len(r),r[:60])
