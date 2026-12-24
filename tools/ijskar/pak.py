# Zet de losse beelden (.raw) op vellen en schrijft beelden.js met waar alles ligt.
# pak.py <map met .raw> <map van het spel>/beeld
import sys,json,glob,os,re,numpy as np
from PIL import Image
van,naar=sys.argv[1:3];os.makedirs(naar,exist_ok=True)
def lees(f):
    b=open(f,'rb').read();w,h,o=np.frombuffer(b[:12],'<i4');return Image.fromarray(np.frombuffer(b[12:],'u1').reshape(h,w,4).copy(),'RGBA'),int(o)
B={os.path.basename(f)[:-4]:f for f in glob.glob(van+'/*.raw')}
wijzer={};kwal=dict(quality=84,method=6,alpha_quality=90)
def vel(naam,items,breed=2000):
    # items: (naam, beeld, nulpunt x, nulpunt y); doorzichtige randen vallen weg
    L=[]
    for n,i,ox,oy in items:
        b=i.getbbox();L.append((n,i.crop(b),ox-b[0],oy-b[1]))
    L.sort(key=lambda q:-q[1].height);x=y=2;rij=0;P=[]
    for n,i,ox,oy in L:
        if x+i.width+2>breed:x=2;y+=rij+3;rij=0
        P.append((n,i,ox,oy,x,y));x+=i.width+3;rij=max(rij,i.height)
    v=Image.new('RGBA',(breed,y+rij+2),(0,0,0,0))
    for n,i,ox,oy,x,y in P:v.paste(i,(x,y));wijzer[n]=[naam,x,y,i.width,i.height,ox,oy]
    v.save(f'{naar}/{naam}.webp',**kwal);print(naam,v.size,os.path.getsize(f'{naar}/{naam}.webp')//1024,'KB')
def haal(voor):
    return [(n,)+(lambda i,o:(i,i.width//2,o))(*lees(f)) for n,f in sorted(B.items()) if re.match(voor,n)]
vel('ijs',haal(r'(bol|soft|softsaus|softtop|hoorn|beker|saus|top)-'))
mini=[]
for n,f in sorted(B.items()):
    if n.startswith('plek-'):
        i,_=lees(f);i.convert('RGB').save(f'{naar}/{n}.webp',quality=80,method=6);mini.append((n.replace('plek','mini'),i.resize((220,220),Image.LANCZOS),110,110))
vel('kar',haal(r'(bak|pot|fles|stapel|machine|i|d|luifel|bar)(-|$)')+mini)
G=[];totaal=0
for n in sorted({n[5:-2] for n in B if n.startswith('dier-')}):
    v=Image.new('RGBA',(1080,460),(0,0,0,0))
    for k,g in enumerate('wbs'):v.paste(lees(B[f'dier-{n}-{g}'])[0],(360*k,0))
    v.save(f'{naar}/dier-{n}.webp',**kwal);totaal+=os.path.getsize(f'{naar}/dier-{n}.webp')
    G.append(('gast-'+n,v.crop((360,0,720,460)).resize((141,180),Image.LANCZOS),70,180))
print('dieren',totaal//1024,'KB');vel('gasten',G,1500)
open(naar+'/beelden.js','w').write('// Gemaakt door tools/ijskar/pak.py: naam -> [vel, x, y, breed, hoog, nulpunt x, nulpunt y]\nconst BEELD='+json.dumps(wijzer,separators=(',',':'))+';\n')
