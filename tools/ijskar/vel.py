# zet losse .raw-beelden op één vel om na te kijken: vel.py uit.png kolommen a.raw b.raw ...
import sys,numpy as np
from PIL import Image
def lees(f):
    b=open(f,'rb').read();w,h,_=np.frombuffer(b[:12],'<i4');return Image.fromarray(np.frombuffer(b[12:],'u1').reshape(h,w,4).copy(),'RGBA')
if __name__=='__main__':
    k=int(sys.argv[2]);L=[lees(f) for f in sys.argv[3:]];w=max(i.width for i in L);h=max(i.height for i in L)
    v=Image.new('RGBA',(w*k,h*((len(L)+k-1)//k)),(140,190,205,255))
    for n,i in enumerate(L):v.alpha_composite(i,(n%k*w,n//k*h))
    v.convert('RGB').save(sys.argv[1])
