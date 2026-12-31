// Racebaas: de circuits. De lijnen zelf staan in circuitlijnen.js; hier staat hoe elk circuit rijdt en eruitziet.
const rondom=(y,L)=>{if(y>=L&&y<2*L)y-=L;if(y>=0){if(y>=L)y%=L;y+=L;return y>=2*L?0:y-L;}if(y<-L)y%=L;y+=L;return y>=L?0:y;};   // precies hetzelfde getal als (y%L+L)%L, maar vlugger: delen met rest is traag op een oude gsm
const TAU=Math.PI*2,kl=(v,a,b)=>v<a?a:v>b?b:v,rnd=Math.random;
// toeval met een vast begin: een circuit en het weer van een race liggen vast
const zaad=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

/* ---------- circuits ---------- */
// De 24 echte circuits van de kalender van 2027, in die volgorde. van: vanaf welke klasse het in een seizoen zit. sprint: dit weekend is er in het echt een sprint.
// regen: kans op regen, slijt: hoe hard de banden slijten, banden: welke drie van de zes soorten droge banden er zijn (hard, medium, zacht).
// deel en rijder: de eigenschap van de auto en van de rijder die hier extra telt. sfeer: zie baan.js.
// water: [breedte, x,y, x,y, ...] is een rivier of vijver, zee: x,y, x,y, ... een vlak water; in dezelfde maat als de lijn (het noorden boven).
// iets: bijzonder gebouw [soort, x, y, maat]. haven: aanlegsteigers met jachten [x, y, richting, lengte].
const CIRCUITS=[
  {id:'sakhir',naam:'Sakhir',land:'Bahrein',van:3,sprint:1,regen:0,slijt:1.2,banden:[0,1,2],deel:'kracht',rijder:'banden',sfeer:'woestijnnacht'},
  {id:'jeddah',naam:'Djedda',land:'Saoedi-Arabië',van:8,regen:0,slijt:.85,banden:[2,3,4],deel:'snel',rijder:'verdedigen',sfeer:'kustnacht',zee:[[-3000,-900,20,-900,22,120,40,330,-45,470,-62,600,-40,760,-8,960,40,1120,82,1300,84,1500,78,1750,84,1930,130,2110,200,2300,230,3600,-3000,3600]]},
  {id:'melbourne',naam:'Melbourne',land:'Australië',van:4,sprint:1,regen:.25,slijt:.9,banden:[2,3,4],deel:'bocht',rijder:'start',sfeer:'park',water:[[150,430,520,500,760,640,980,820,1190,1010,1330]]},
  {id:'suzuka',naam:'Suzuka',land:'Japan',van:5,sprint:1,regen:.35,slijt:1.15,banden:[0,1,2],deel:'bocht',rijder:'tempo',sfeer:'bos',iets:[['rad',1560,330,60]],water:[[60,1010,560,1090,600]]},
  {id:'shanghai',naam:'Shanghai',land:'China',van:4,regen:.3,slijt:1.05,banden:[1,2,3],deel:'kracht',rijder:'banden',sfeer:'park',water:[[60,760,250,860,430],[48,200,240,262,320]]},
  {id:'miami',naam:'Miami',land:'Verenigde Staten',van:7,regen:.25,slijt:.95,banden:[2,3,4],deel:'snel',rijder:'inhalen',sfeer:'palmen',iets:[['stadion',1010,330,95]]},
  {id:'montreal',naam:'Montréal',land:'Canada',van:2,sprint:1,regen:.4,slijt:.85,banden:[3,4,5],deel:'kracht',rijder:'inhalen',sfeer:'park',zee:[[330,-900,340,300,520,900,600,1500,720,1800,760,2900,3000,2900,3000,-900],[-3000,-900,60,-900,60,300,-90,700,-90,1350,60,1700,330,2060,420,2900,-3000,2900]]},
  {id:'monaco',naam:'Monaco',land:'Monaco',van:6,sprint:1,regen:.2,slijt:.7,banden:[3,4,5],deel:'pit',rijder:'verdedigen',sfeer:'stad',zee:[[225,765,480,690,720,560,900,380,1010,120,1040,-900,3000,-900,3000,3000,360,3000,330,1230,285,1090,240,930]],haven:[[238,838,.04,170],[250,924,.04,190],[276,1010,.04,165],[560,672,.85,120],[700,600,.75,95]]},
  {id:'portimao',naam:'Portimão',land:'Portugal',van:7,regen:.2,slijt:1.05,banden:[1,2,3],deel:'bocht',rijder:'tempo',sfeer:'droog'},
  {id:'silverstone',naam:'Silverstone',land:'Groot-Brittannië',van:1,sprint:1,regen:.4,slijt:1.15,banden:[0,1,2],deel:'bocht',rijder:'tempo',sfeer:'veld'},
  {id:'spielberg',naam:'Spielberg',land:'Oostenrijk',van:1,regen:.3,slijt:.9,banden:[2,3,4],deel:'kracht',rijder:'inhalen',sfeer:'bos'},
  {id:'spa',naam:'Spa-Francorchamps',land:'België',van:1,regen:.5,slijt:1.1,banden:[1,2,3],deel:'snel',rijder:'regen',sfeer:'bos',water:[[16,-200,420,200,470,420,300,700,250,1200,90]]},
  {id:'budapest',naam:'Boedapest',land:'Hongarije',van:2,regen:.2,slijt:1,banden:[2,3,4],deel:'bocht',rijder:'verdedigen',sfeer:'droog'},
  {id:'monza',naam:'Monza',land:'Italië',van:1,sprint:1,regen:.2,slijt:.85,banden:[2,3,4],deel:'snel',rijder:'start',sfeer:'bos'},
  {id:'madrid',naam:'Madrid',land:'Spanje',van:9,regen:.1,slijt:1.05,banden:[1,2,3],deel:'kracht',rijder:'verdedigen',sfeer:'stadzand'},
  {id:'bakoe',naam:'Bakoe',land:'Azerbeidzjan',van:9,regen:.1,slijt:.8,banden:[3,4,5],deel:'snel',rijder:'inhalen',sfeer:'stadzand',zee:[[380,1700,560,1130,900,890,1300,690,1780,470,2100,330,3500,330,3500,3000,380,3000]]},
  {id:'istanbul',naam:'Istanbul',land:'Turkije',van:8,regen:.3,slijt:1.15,banden:[0,1,2],deel:'bocht',rijder:'banden',sfeer:'droog'},
  {id:'singapore',naam:'Singapore',land:'Singapore',van:10,regen:.4,slijt:.95,banden:[2,3,4],deel:'pit',rijder:'verdedigen',sfeer:'stadnacht',iets:[['rad',1270,250,62]],zee:[[330,900,460,600,560,640,800,660,830,740,1400,760,1500,3000,330,3000]]},
  {id:'austin',naam:'Austin',land:'Verenigde Staten',van:5,regen:.25,slijt:1.1,banden:[1,2,3],deel:'bocht',rijder:'inhalen',sfeer:'droog',water:[[60,1130,560,1230,520]]},
  {id:'mexico',naam:'Mexico-Stad',land:'Mexico',van:6,regen:.2,slijt:.9,banden:[2,3,4],deel:'snel',rijder:'start',sfeer:'veld',iets:[['stadion',330,560,110]]},
  {id:'interlagos',naam:'São Paulo',land:'Brazilië',van:3,sprint:1,regen:.45,slijt:1,banden:[1,2,3],deel:'kracht',rijder:'regen',sfeer:'park',water:[[90,300,860,380,800]]},
  {id:'vegas',naam:'Las Vegas',land:'Verenigde Staten',van:10,regen:0,slijt:.8,banden:[2,3,4],deel:'snel',rijder:'inhalen',sfeer:'neon',iets:[['bol',810,700,75],['rad',300,700,60]]},
  {id:'lusail',naam:'Lusail',land:'Qatar',van:11,sprint:1,regen:0,slijt:1.2,banden:[0,1,2],deel:'bocht',rijder:'banden',sfeer:'woestijnnacht'},
  {id:'yas',naam:'Yas Marina',land:'Abu Dhabi',van:11,sprint:1,regen:0,slijt:.95,banden:[2,3,4],deel:'kracht',rijder:'tempo',sfeer:'palmnacht',zee:[[-1500,500,-90,650,-80,1050,90,1300,300,1530,560,1680,560,3000,-1500,3000]]},
];
const baanLengte=c=>Math.round(4400+(LIJNEN[c.id].km*1000-4300)*.35);   // lange circuits zijn ook in het spel langer
for(const c of CIRCUITS)c.ronden=Math.round(36000/baanLengte(c));   // overal ongeveer even lang racen
// maten van de baan, in de eenheden van het spel: een auto is AUTO lang en ongeveer 10 breed, dus er passen er drie naast elkaar op de baan. Hoe breed een baan is, staat in BREEDTE (T.breed). De pitstraat loopt van PITIN voor de streep tot PITUIT erna.
const AUTO=26,PITIN=385,PITUIT=130,STARTGAT=19,LANE=43,BOX=57,BOXGAT=30,PITRAND=10;
const boxPlek=team=>-292+team*BOXGAT;   // hoever de box van een team van de streep ligt
// Breedte per circuit, naar het voorbeeld van de echte banen: Monaco is het smalst en daar haal je moeilijk in, moderne circuits zijn breed. Het zijn verhoudingen, geen opgemeten meters.
// Breder dan 44 kan niet: dan raakt de baan in een haarspeld zichzelf. Een circuit dat er niet bij staat, is 42 breed.
const BREEDTE={monaco:38,singapore:40,bakoe:40,budapest:40,montreal:40,suzuka:40,interlagos:42,sakhir:44,austin:44,silverstone:44,shanghai:44,istanbul:44,miami:44,vegas:44,yas:44,mexico:44,lusail:44};
function maakBaan(c){
  const ruw=LIJNEN[c.id].p,q=[];for(let i=0;i<ruw.length;i+=2)q.push([ruw[i],ruw[i+1]]);
  // gelijke stapjes van 2
  let len=0;const cum=[0];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];len+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(len);}
  const N=Math.round(len/2),X=new Float32Array(N),Y=new Float32Array(N);
  for(let i=0,j=0;i<N;i++){const s=i*len/N;while(cum[j+1]<s)j++;const f=(s-cum[j])/((cum[j+1]-cum[j])||1),a=q[j],b=q[(j+1)%q.length];X[i]=a[0]+(b[0]-a[0])*f;Y[i]=a[1]+(b[1]-a[1])*f;}
  const glad=(A,w,keer)=>{for(let k=0;k<keer;k++){const B=new Float32Array(N);let som=0;for(let i=-w;i<=w;i++)som+=A[(i+N)%N];for(let i=0;i<N;i++){B[i]=som/(2*w+1);som+=A[(i+w+1)%N]-A[(i-w+N)%N];}A=B;}return A;};
  const x=glad(X,6,2),y=glad(Y,6,2),HX=new Float32Array(N),HY=new Float32Array(N),K=new Float32Array(N);
  len=0;for(let i=0;i<N;i++)len+=Math.hypot(x[(i+1)%N]-x[i],y[(i+1)%N]-y[i]);const ds=len/N;
  for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N,dx=x[b]-x[a],dy=y[b]-y[a],l=Math.hypot(dx,dy);HX[i]=dx/l;HY[i]=dy/l;}
  for(let i=0;i<N;i++){const a=(i+N-3)%N,b=(i+3)%N;K[i]=(HX[a]*HY[b]-HY[a]*HX[b])/(6*ds);}
  const G=glad(K,8,2),V=new Float32Array(N),VMAX=420;
  for(let i=0;i<N;i++)V[i]=kl(Math.sqrt(720/Math.max(Math.abs(G[i]),1e-5)),140,VMAX);
  for(let r=0;r<2;r++){for(let i=N-1;i>=0;i--){const b=V[(i+1)%N];V[i]=Math.min(V[i],Math.sqrt(b*b+2*780*ds));}for(let i=0;i<N;i++){const a=V[(i+N-1)%N];V[i]=Math.min(V[i],Math.sqrt(a*a+2*330*ds));}}
  const R=new Float32Array(N);let T=0;for(let i=0;i<N;i++){R[i]=kl((V[i]-235)/90,0,1);T+=ds/V[i];}
  // ideale lijn: in de bocht aan de binnenkant, ervoor en erna aan de buitenkant. Links van de rijrichting is positief.
  // Enkel echte bochten tellen mee: kleine oneffenheden op een recht stuk mogen de auto's niet laten zwenken.
  let L=new Float32Array(N);for(let i=0;i<N;i++){const k=Math.abs(G[i]);L[i]=k<.0045?0:-Math.sign(G[i])*kl((k-.0045)*420,0,1);}
  const breed=glad(L,95,2),smal=glad(L,22,2);for(let i=0;i<N;i++)L[i]=kl(smal[i]*19-breed[i]*17,-11.5,11.5);
  L=glad(L,40,2);
  // waar de baan zichzelf kruist (Suzuka): [plaats eronder, plaats erboven]
  let kruis=null;for(let i=0;i<N&&!kruis;i+=4)for(let j=i+60;j<N-60+Math.min(i,0);j+=4)if(Math.abs(x[i]-x[j])<6&&Math.abs(y[i]-y[j])<6&&Math.abs(HX[i]*HY[j]-HY[i]*HX[j])>.4){let m=1e9;for(let a=i-8;a<i+9;a++)for(let b=j-8;b<j+9;b++){const A=(a+N)%N,B=b%N,d=Math.hypot(x[A]-x[B],y[A]-y[B]);if(d<m){m=d;kruis=[A*ds,B*ds];}}break;}
  const KM=new Float32Array(N);for(let i=0;i<N;i++){let m=0;for(let j=-8;j<=32;j+=2)m=Math.max(m,Math.abs(G[(i+j+N)%N]));KM[i]=m;}   // de krapste bocht van net achter tot een eindje voor deze plaats
  const k=LIJNEN[c.id];
  const T_={c,N,ds,LEN:len,x,y,HX,HY,K:G,KM,V,R,L,T,zij:k.zij,b:k.b,h:k.h,kruis,
    breed:BREEDTE[c.id]||42,max:(BREEDTE[c.id]||42)/2-7,zijmax:(BREEDTE[c.id]||42)/2-5.4,   // hoe ver het midden van een auto opzij mag, en zijmax: als er iemand naast hem rijdt
    i(s){let q=Math.floor(s/ds);if(q>=N||q<=-N)q%=N;return q<0?q+N:q+0;},
    plek(s,lat){const f=rondom(s/ds,N),i=Math.floor(f),j=(i+1)%N,t=f-i;const px=x[i]+(x[j]-x[i])*t,py=y[i]+(y[j]-y[i])*t,hx=HX[i]+(HX[j]-HX[i])*t,hy=HY[i]+(HY[j]-HY[i])*t;
      return{x:px+hy*lat,y:py-hx*lat,a:Math.atan2(hy,hx)};}};
  T_.P=maakPit(T_);return T_;
}
// startplek i: 8 opzij van het midden, om de beurt links en rechts. Staat de rij in een bocht (Austin, Spa), dan schuift de binnenkant naar het midden, anders staan de auto's daar in elkaar
const startLat=(T,i)=>{const l=i%2?-8:8,k=T.K[T.i(-11-i*STARTGAT)]*Math.sign(l);return l+Math.sign(l)*kl(-k*130,0,4.5)*-1;};
/* De pitstraat is een eigen weg met twee stroken: de rijstrook op LANE en de vakken op BOX. Een vaste afstand tot de baan volstaat niet: aan de binnenkant van
   een krappe bocht zou een auto dan achteruit rijden. Daarom een vloeiende lijn die minstens LANE van de baan blijft, en even lange stappen.
   T.P gedraagt zich als een baan (plek, x, HX, i ...), met dezelfde s als T en dezelfde afstanden opzij: LANE is overal de rijstrook, ook op de in- en uitrit.
   In- en uitrit sluiten aan op de baan op PITRAND van het midden. */
function maakPit(T){
  const st=6,lang=PITIN+PITUIT,n=Math.round(lang/st)+1,P=[],min=[],z=T.zij;
  for(let k=0;k<n;k++){const s=-PITIN+lang*k/(n-1),l=PITRAND+(LANE-PITRAND)*pitDeel(T,s),p=T.plek(s,z*l);P.push([p.x,p.y]);min.push(pitDeel(T,s)>.9?l:l*.8);}
  const vast=k=>!k||k===n-1,rek=k=>{const q=Math.min(k,n-1-k);return q>7?1:q*q/64*.06+.0004*q;};   // aan de uiteinden weinig gladstrijken: daar moet ze evenwijdig met de baan blijven
  for(let r=0;r<260;r++){
    for(let k=1;k<n-1;k++)if(!vast(k))for(let q=0;q<2;q++)P[k][q]+=((P[k-1][q]+P[k+1][q])/2-P[k][q])*rek(k)*.5;
    if(r%4===3)for(let k=0;k<n;k++){if(vast(k))continue;const p=P[k];let d=1e9,j=0;for(let s=-PITIN-60;s<=PITUIT+60;s+=4){const i=T.i(s),a=T.x[i]-p[0],b=T.y[i]-p[1],e=a*a+b*b;if(e<d){d=e;j=i;}}
      d=(p[0]-T.x[j])*T.HY[j]*z-(p[1]-T.y[j])*T.HX[j]*z;if(d<min[k]){p[0]+=T.HY[j]*z*(min[k]-d);p[1]-=T.HX[j]*z*(min[k]-d);}}}
  // gelijke stapjes, en dan de richting
  const cum=[0];for(let k=1;k<n;k++)cum.push(cum[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));
  const N=Math.round(lang/2)+1,ds=lang/(N-1),L=cum[n-1];let X=new Float32Array(N),Y=new Float32Array(N);
  // is de weg kort (binnenkant van een bocht), dan krijgen de vakken meer plaats en de in- en uitrit minder, anders past er geen auto in een vak
  const A0=-325,B0=50,b=Math.max(L/lang,.93),e=(L-b*(B0-A0))/(lang-B0+A0),waar=L/lang>.93?s=>(s+PITIN)/lang:s=>(s<A0?(s+PITIN)*e:s<B0?(A0+PITIN)*e+(s-A0)*b:L-(PITUIT-s)*e)/L;
  for(let i=0,k=0;i<N;i++){const s=L*waar(-PITIN+i*ds);while(k<n-2&&cum[k+1]<s)k++;const f=(s-cum[k])/((cum[k+1]-cum[k])||1);X[i]=P[k][0]+(P[k+1][0]-P[k][0])*f;Y[i]=P[k][1]+(P[k+1][1]-P[k][1])*f;}
  for(let r=0;r<12;r++)for(const A of[X,Y]){let v=A[0];for(let i=1;i<N-1;i++){const w=A[i];A[i]=(v+w*2+A[i+1])/4;v=w;}}
  const HX=new Float32Array(N),HY=new Float32Array(N),x=new Float32Array(N),y=new Float32Array(N);
  for(let i=0;i<N;i++){const a=Math.max(0,i-2),b=Math.min(N-1,i+2),dx=X[b]-X[a],dy=Y[b]-Y[a],l=Math.hypot(dx,dy)||1;HX[i]=dx/l;HY[i]=dy/l;x[i]=X[i]-HY[i]*z*LANE;y[i]=Y[i]+HX[i]*z*LANE;}
  const f=s=>{let q=rondom(s+PITIN,T.LEN);if(q>lang)q=q-lang<T.LEN-q?lang:0;return q/ds;};   // buiten de pits: het dichtste uiteinde
  return Object.assign(Object.create(T),{N,ds,x,y,HX,HY,K:new Float32Array(N),lang:L,i:s=>Math.min(N-1,Math.floor(f(s))),
    plek(s,lat){const u=f(s),i=Math.min(N-2,Math.floor(u)),t=u-i,j=i+1,hx=HX[i]+(HX[j]-HX[i])*t,hy=HY[i]+(HY[j]-HY[i])*t;return{x:x[i]+(x[j]-x[i])*t+hy*lat,y:y[i]+(y[j]-y[i])*t-hx*lat,a:Math.atan2(hy,hx)};}});
}
// waar een auto staat, op de baan of in de pits; opzij: zoveel verder van zijn lijn
const plekVan=(T,a,opzij)=>{const p=(a.inpit?T.P:T).plek(a.s,a.lat+(opzij||0));if(a.rest){p.x+=a.rest[0];p.y+=a.rest[1];}return p;};
// hoe ver de pitstraat al van de baan weg is op plaats s: 0 op de baan, 1 langs de vakken
const pitDeel=(T,s)=>{const m=((s%T.LEN)+T.LEN)%T.LEN,q=m>T.LEN/2?m-T.LEN:m,a=kl((q+PITIN)/65,0,1),b=kl((PITUIT-q)/65,0,1),f=Math.min(a,b);return f*f*(3-2*f);};
