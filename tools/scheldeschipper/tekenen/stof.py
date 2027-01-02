# naadloze achtergronden: hout, wand, bank, papier, krijtbord  ->  games/scheldeschipper/beeld/*.webp
import numpy as np
from PIL import Image
import os
UIT=os.environ.get('UIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../games/scheldeschipper/beeld/')
rng=np.random.default_rng(4)
def ruis(h,w,sy,sx):            # wazige ruis die vanzelf naadloos is (filter in het frequentiebeeld)
    f=np.fft.fft2(rng.standard_normal((h,w)));y=np.fft.fftfreq(h)[:,None];x=np.fft.fftfreq(w)[None]
    n=np.fft.ifft2(f*np.exp(-2*(np.pi**2)*((y*sy)**2+(x*sx)**2))).real
    return (n-n.mean())/n.std()
def hex_(c): return np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def nerf(h,w):                  # nerf loopt langs x
    warp=ruis(h,w,26,140)*5+ruis(h,w,8,60)*1.5
    yy=(np.arange(h)[:,None]+warp)
    ring=np.sin(yy*2*np.pi*round(h/21)/h)*.5+np.sin(yy*2*np.pi*round(h/9)/h+1)*.35
    fijn=ruis(h,w,.55,34)*.55+ruis(h,w,.9,90)*.5
    por=np.clip(ruis(h,w,.45,7)-1.5,0,2)
    return ring*.5+fijn*.6,por
def hout(h,w,rijen,donker,midden,licht,naad=3,str_=.5):
    uit=np.zeros((h,w,3));ph=h//rijen
    for i in range(rijen):
        n,por=nerf(ph,w);t=np.clip(.5+n*.21*str_/.5+rng.uniform(-.1,.1),0,1)[...,None]
        k=np.where(t<.5,hex_(donker)+(hex_(midden)-hex_(donker))*t*2,hex_(midden)+(hex_(licht)-hex_(midden))*(t-.5)*2)
        k*=(1-.28*por[...,None])
        if naad:
            r=np.ones(ph);r[0]=.38;r[1]=.62;r[-1]=.5;r[2]=1.14;r[-2]=.86;k*=r[:,None,None]
            kop=(rng.integers(0,w));k[2:-1,kop]*=.45;k[2:-1,(kop+1)%w]*=1.12
        uit[i*ph:(i+1)*ph]=k
    return uit
def bewaar(a,n,q=72):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(UIT+n+'.webp',quality=q,method=6)
bewaar(hout(384,768,4,'#4b2712','#7a4623','#a3683a'),'hout',62)
bewaar(np.transpose(hout(512,512,5,'#6b4326','#96653c','#bb8a58',str_=.42),(1,0,2)),'wand',60)
bewaar(hout(384,768,3,'#8a6238','#b78a55','#d9b27c',str_=.45),'bank',60)
h=w=512
v=ruis(h,w,60,60)*2.2+ruis(h,w,1.1,1.1)*2.3+ruis(h,w,.5,6)*1.2+ruis(h,w,6,.5)*1.2
pap=np.array([236,222,190.])+v[...,None]*np.array([1,1.05,1.25])
vlek=np.clip(ruis(h,w,1.4,1.4)-3.1,0,1)[...,None];pap-=vlek*np.array([50,60,60]);bewaar(pap,'papier',58)
v=ruis(h,w,70,110)*4+ruis(h,w,2,40)*2.1+ruis(h,w,.6,.6)*1.5+np.clip(ruis(h,w,18,90),0,3)*3.2
bewaar(np.array([41,52,47.])+v[...,None]*np.array([1,1.02,1]),'krijtbord',55)
# kasseien van de kade
h,w=240,480;k=np.zeros((h,w,3))
for r in range(10):
    for c in range(10):
        x=(c*48+(r%2)*24);b=np.array([201,188,160.])*rng.uniform(.93,1.05)
        for dx in range(48): k[r*24:(r+1)*24,(x+dx)%w]=b*(.8 if dx==0 else 1.05 if dx==1 else 1)
    k[r*24]*=.8;k[r*24+1]*=1.05
k+=(ruis(h,w,1,1)*3+ruis(h,w,20,30)*3)[...,None];bewaar(k,'steen',55)
bewaar(hout(128,640,1,'#94683a','#c0925a','#dcb47e',naad=0,str_=.45),'bord',62)
