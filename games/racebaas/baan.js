// Racebaas: het circuit en de omgeving, van bovenaf. Alles wat stilstaat, wordt één keer geschilderd (schilder).
// Een sfeer: gras (kleur en strepen), strook (hoe sterk de strepen zijn), grind (0 = muren, geen grindbak), rand, boom (drie tinten), soorten bomen,
// dicht (hoeveel bomen), akker (kans op een veld), ruim (hoeveel percelen leeg blijven), stad (kleuren van de daken) en neon, nacht (hoe donker) en lucht (een waas over alles).
const GROENBOOM=['#1f5a2a','#2f7a35','#58a045'],DROOGBOOM=['#3c5a28','#5c7a35','#8a9c4f'],PALM=['#2c6b35','#4f9a45','#8cc062'];
const SFEER={
  park:{akker:.12,gras:['#4f8d3b','#457f34'],strook:.5,grind:'#cdb98c',asfalt:'#50535a',rand:'#3f7430',boom:GROENBOOM,groei:['boom'],dicht:1,lucht:'rgba(255,244,210,.06)'},
  bos:{gras:['#477f36','#3e722f'],strook:.35,grind:'#c9b78e',asfalt:'#4e5158',rand:'#38692b',boom:['#17472a','#235f31','#438a3f'],groei:['boom','boom','den'],dicht:3.4,lucht:'rgba(235,245,255,.05)'},
  veld:{akker:.55,gras:['#6f9a45','#618c3c'],strook:.75,grind:'#d2bf90',asfalt:'#53565c',rand:'#557f37',boom:GROENBOOM,groei:['boom'],dicht:.45,lucht:'rgba(255,248,225,.05)'},
  droog:{akker:.28,gras:['#a3a058','#96944f'],strook:.3,grind:'#dcc596',asfalt:'#55565a',rand:'#7f8142',boom:DROOGBOOM,groei:['boom','struik'],dicht:.75,lucht:'rgba(255,232,180,.08)'},
  palmen:{ruim:.45,gras:['#6aa84f','#5f9b46'],strook:.35,grind:0,asfalt:'#54575e',rand:'#4fb0b5',boom:PALM,groei:['palm','palm','boom'],dicht:.7,stad:['#e9e4da','#f3cfc0','#bfe3e0','#d9dce4'],lucht:'rgba(255,240,215,.07)'},
  stad:{ruim:.06,gras:['#b9b2a4','#aea797'],strook:0,grind:0,asfalt:'#53565d',rand:'#8b8576',boom:GROENBOOM,groei:['palm','boom'],dicht:.4,stad:['#c8674a','#d98a62','#e3d3b8','#b9553d','#ded8cc'],lucht:'rgba(255,240,205,.06)'},
  stadzand:{ruim:.1,gras:['#c4b697','#b9aa8a'],strook:0,grind:0,asfalt:'#55565b',rand:'#978a6d',boom:DROOGBOOM,groei:['boom','struik'],dicht:.45,stad:['#d9c7a3','#c9b086','#e6dcc6','#b98d63','#cfc8bb'],lucht:'rgba(255,230,185,.08)'},
  stadnacht:{ruim:.12,gras:['#3a4056','#1f2434'],strook:0,grind:0,asfalt:'#474b59',rand:'#1a1e2c',boom:['#12331f','#1c4a2c','#2f6b3f'],groei:['palm','boom'],dicht:.45,stad:['#3a4260','#454c6b','#2f3853','#515878'],neon:.16,nacht:.34},
  neon:{ruim:.15,gras:['#40384f','#241f33'],strook:0,grind:0,asfalt:'#474759',rand:'#1c1828',boom:['#12331f','#1c4a2c','#2f6b3f'],groei:['palm'],dicht:.35,stad:['#4a3f66','#5b3f63','#33385a','#6a5a7e'],neon:.42,nacht:.34},
  kustnacht:{ruim:.25,gras:['#5b5648','#4e493d'],strook:0,grind:0,asfalt:'#4a4d58',rand:'#2b2c33',boom:['#1a4426','#2a6135','#4c8a4a'],groei:['palm'],dicht:.7,stad:['#5b5f74','#74768a','#4a4f66','#8a8794'],neon:.1,nacht:.3},
  palmnacht:{ruim:.5,gras:['#7a7a4c','#6c6d44'],strook:.2,grind:0,asfalt:'#4c4e59',rand:'#3f6f86',boom:PALM,groei:['palm','palm','struik'],dicht:.6,stad:['#8d8fa6','#a9a6b5','#6f7490'],neon:.12,nacht:.22},
  woestijnnacht:{gras:['#cfa468','#c89a5f'],strook:0,grind:'#e2c391',duin:1,asfalt:'#55524f',rand:'#a98148',boom:['#3f6b35','#5b8a45','#86a95a'],groei:['palm','rots','struik'],dicht:.4,nacht:.27},
};
const sfeer=T=>SFEER[T.c.sfeer];
const RUIS={};
function ruisTegel(n,k,dichtheid,a){   // korrel voor gras, asfalt en zand
  const s=[n,k,dichtheid,a].join();if(RUIS[s])return RUIS[s];
  const c=doek(n,n),g=c.getContext('2d'),r=zaad(n+dichtheid*99);
  for(let i=0;i<n*n*dichtheid;i++){g.fillStyle=r()<.5?'rgba(255,255,255,'+a*r()+')':'rgba(0,0,0,'+a*1.3*r()+')';const m=1+r()*k;g.fillRect(r()*n,r()*n,m,m);}
  return RUIS[s]=c;
}
function lijnPad(T,van,tot,lat,stapje,metKader){   // pad langs de baan op een vaste afstand van het midden; lat mag een functie zijn
  const p=new Path2D(),st=stapje||6,k=[1e9,1e9,-1e9,-1e9];let X=0,Y=0;
  for(let s=van,eerst=1;s<=tot+.01;s+=st){const i=T.i(s),l=typeof lat==='function'?lat(s,i):lat,x=T.x[i]+T.HY[i]*l,y=T.y[i]-T.HX[i]*l;if(eerst){p.moveTo(x,y);eerst=0;}else{if((x-X)*T.HX[i]+(y-Y)*T.HY[i]<0)continue;p.lineTo(x,y);}X=x;Y=y;if(metKader){k[0]=Math.min(k[0],x);k[1]=Math.min(k[1],y);k[2]=Math.max(k[2],x);k[3]=Math.max(k[3],y);}}   // in een krappe bocht loopt de binnenkant nooit terug
  return metKader?{p,k}:p;
}
const RAND=460,CEL=16;   // hoe ver rond de baan er iets staat, en de maat van een vakje in de afstandentabel
function afstand(T,x,y){   // hoe ver een punt van het midden van de baan ligt (uit een tabel, want dit wordt duizenden keren gevraagd)
  if(!T.af){const w=Math.ceil((T.b+RAND*2)/CEL),h=Math.ceil((T.h+RAND*2)/CEL),A=new Float32Array(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i*CEL-RAND,Y=j*CEL-RAND;let d=1e9;for(let k=0;k<T.N;k+=5){const a=T.x[k]-X,b=T.y[k]-Y,q=a*a+b*b;if(q<d)d=q;}A[j*w+i]=Math.sqrt(d);}T.af={w,h,A};}
  const q=T.af,u=(x+RAND)/CEL,v=(y+RAND)/CEL,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=q.w-1||j>=q.h-1)return 999;const f=u-i,g=v-j,o=j*q.w+i;
  return(q.A[o]*(1-f)+q.A[o+1]*f)*(1-g)+(q.A[o+q.w]*(1-f)+q.A[o+q.w+1]*f)*g;
}
// tekent langs de baan: het nulpunt ligt op plaats s, x loopt mee met de rijrichting en min y wijst naar de kant van de pits
function opBaan(g,T,s,fn){const i=T.i(s),z=T.zij;g.save();g.transform(T.HX[i],T.HY[i],-T.HY[i]*z,T.HX[i]*z,T.x[i],T.y[i]);fn();g.restore();}
const naarWereld=(T,s,x,y)=>{const i=T.i(s),z=T.zij;return[T.x[i]+T.HX[i]*x-T.HY[i]*z*y,T.y[i]+T.HY[i]*x+T.HX[i]*z*y];};
function waterPad(c){   // [pad, breedte, kader] voor elk stuk water; breedte 0 is een gevuld vlak. Een kader [x0, y0, x1, y1] zegt waar het zeker niet buiten komt
  const u=[],kader=(w,k)=>{const q=[1e9,1e9,-1e9,-1e9];for(let i=k;i<w.length-1;i+=2){q[0]=Math.min(q[0],w[i]);q[1]=Math.min(q[1],w[i+1]);q[2]=Math.max(q[2],w[i]);q[3]=Math.max(q[3],w[i+1]);}return q;};for(const w of c.water||[]){const p=new Path2D();p.moveTo(w[1],w[2]);if(w.length<=5)p.lineTo(w[3],w[4]);else{for(let i=3;i<w.length-2;i+=2)p.quadraticCurveTo(w[i],w[i+1],(w[i]+w[i+2])/2,(w[i+1]+w[i+3])/2);p.lineTo(w[w.length-2],w[w.length-1]);}u.push([p,w[0],kader(w,1)]);}
  for(const w of c.zee||[]){const p=new Path2D(),n=w.length/2;for(let i=0;i<n;i++){const a=w[i*2],b=w[i*2+1],j=(i+1)%n,d=w[j*2],e=w[j*2+1];if(!i)p.moveTo((a+d)/2,(b+e)/2);else p.quadraticCurveTo(a,b,(a+d)/2,(b+e)/2);}p.quadraticCurveTo(w[0],w[1],(w[0]+w[2])/2,(w[1]+w[3])/2);p.closePath();u.push([p,0,kader(w,0)]);}
  return u;
}
const korrel=(g,t,m)=>{const p=g.createPattern(t,'repeat');if(p.setTransform&&window.DOMMatrix)p.setTransform(new DOMMatrix([m,0,0,m,0,0]));return p;};
let natCtx=null;
function inWater(W,x,y,extra){if(!W.length)return false;const g=natCtx||(natCtx=doek(2,2).getContext('2d'));g.lineCap=g.lineJoin='round';for(const[p,d,k]of W){const m=d/2+extra+2;if(x<k[0]-m||y<k[1]-m||x>k[2]+m||y>k[3]+m)continue;g.lineWidth=d+extra*2||1;if(!d&&g.isPointInPath(p,x,y)||(d||extra)&&g.isPointInStroke(p,x,y))return true;}return false;}

/* De inrichting: waar de pits, tribunes, parkings, huizen en bomen staan. Ze ligt vast per circuit, zodat dichtbij en van ver hetzelfde tonen.
   Huizen en bomen worden per blok bedacht, en pas als dat blok in beeld komt. Zo houdt de omgeving nergens op. */
const naast=(T,s,l)=>{const j=T.i(s);return[T.x[j]+T.HY[j]*l,T.y[j]-T.HX[j]*l];};
function pitlijn(T){   // de voorkant van het pitgebouw: evenwijdig met de pitstraat (T.P in circuits.js)
  const st=6,van=boxPlek(0)-BOXGAT/2-14,n=Math.ceil((boxPlek(TEAMS.length-1)+BOXGAT/2+14-van)/st)+1,P=[];for(let k=0;k<n;k++)P.push(naast(T.P,T.LEN+van+k*st,T.zij*(BOX+11)));
  const L=P.map((p,k)=>{const a=P[Math.max(0,k-1)],b=P[Math.min(n-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let nx=(b[1]-a[1])/l*T.zij,ny=-(b[0]-a[0])/l*T.zij,d=44;
    for(let e=10;e<=44;e+=3)if(afstand(T,p[0]+nx*e,p[1]+ny*e)<T.breed/2+14){d=Math.max(12,e-3);break;}return{x:p[0],y:p[1],nx,ny,d};});
  const D=L.map((q,k)=>{let m=99;for(let j=-4;j<5;j++)if(L[k+j])m=Math.min(m,L[k+j].d);return m;});L.forEach((q,k)=>{let t=0;for(let j=-3;j<4;j++)t+=D[kl(k+j,0,n-1)];q.d=t/7;});
  L.op=(k,e)=>{const i=kl(Math.floor(k),0,n-2),f=k-i,a=L[i],b=L[i+1];return[a.x+(b.x-a.x)*f+(a.nx+(b.nx-a.nx)*f)*e,a.y+(b.y-a.y)*f+(a.ny+(b.ny-a.ny)*f)*e];};
  L.van=van;L.diep=k=>L[kl(Math.round(k),0,n-1)].d;L.k=s=>(s-van)/st;return L;
}
function inrichting(T){
  if(T.inr)return T.inr;const c=T.c,F=sfeer(T),r=zaad(c.id.length*77+c.naam.charCodeAt(0)),W=waterPad(c),I=T.inr={W,tribunes:[],parking:[],borden:[],bocht:[],huis:{},groen:{},akker:{}},pit=I.pit=pitlijn(T);
  const pp=[];for(let s=boxPlek(0)-40;s<=90;s+=30)pp.push(naast(T.P,s,T.zij*50));
  const pk=[1e9,1e9,-1e9,-1e9],ruim=(x,y,m)=>{pk[0]=Math.min(pk[0],x-m);pk[1]=Math.min(pk[1],y-m);pk[2]=Math.max(pk[2],x+m);pk[3]=Math.max(pk[3],y+m);};for(const p of pp)ruim(p[0],p[1],17);for(const q of pit)ruim(q.x+q.nx*q.d*.5,q.y+q.ny*q.d*.5,q.d*.5+1);   // ruim om alles heen: wie daarbuiten ligt, hoeft niet nagemeten te worden
  I.pitk=pk;I.bijPit=(x,y,m)=>{if(x<pk[0]-m||y<pk[1]-m||x>pk[2]+m||y>pk[3]+m)return false;for(let k=0;k<pit.length;k+=3){const q=pit[k],e=q.d*.5;if(Math.hypot(x-q.x-q.nx*e,y-q.y-q.ny*e)<e+m)return true;}for(const p of pp)if(Math.hypot(x-p[0],y-p[1])<16+m)return true;return false;};
  const iets=(c.iets||[]);I.bijIets=(x,y,m)=>iets.some(q=>Math.hypot(x-q[1],y-q[2])<q[3]*1.05+m);
  // bochten, voor grind, kerbs en bandenstapels
  const B=I.bocht;for(let i=0,b=null;i<T.N;i++){const k=T.K[i];if(Math.abs(k)>.0072){if(b&&b.k*k<0){if(b.tot-b.van>10)B.push(b);b=null;}if(!b)b={van:i,k:0};b.k+=k;b.tot=i;}else if(b){if(b.tot-b.van>10)B.push(b);b=null;}}
  for(const b of B){const zij=b.k>0?1:-1,m=(b.van+b.tot)/2*T.ds,l=(b.tot-b.van)*T.ds;b.zij=zij;b.s=m;b.l=l;b.pit=zij===T.zij&&(pitDeel(T,m)>0||pitDeel(T,m+l*.7)>0||pitDeel(T,m-l*.45)>0);const p=naast(T,m,zij*62);b.vrij=afstand(T,p[0],p[1])>50&&!inWater(W,p[0],p[1],14);}
  // een rechthoek langs de baan: x mee met de rijrichting, y van de baan weg
  const stukken=[],rechthoek=(s,zij,y,w,h,m)=>{const i=T.i(s),hx=T.HX[i],hy=T.HY[i],nx=hy*zij,ny=-hx*zij,ox=T.x[i],oy=T.y[i],P=[];
    for(let a=0;a<=1.01;a+=.125)for(let b=0;b<=1.01;b+=.25){const X=ox+hx*(a-.5)*w+nx*(y+h*b),Y=oy+hy*(a-.5)*w+ny*(y+h*b);if(afstand(T,X,Y)<T.breed/2+m||inWater(W,X,Y,6)||I.bijIets(X,Y,6)||I.bijPit(X,Y,8))return null;P.push([X,Y]);}
    if(P.some(p=>stukken.some(q=>q.some(e=>Math.abs(e[0]-p[0])+Math.abs(e[1]-p[1])<15))))return null;stukken.push(P);return{s,zij,y,w,h,x:ox+nx*(y+h/2),yy:oy+ny*(y+h/2)};};
  const opGrind=(s,zij,w)=>F.grind&&B.some(b=>b.zij===zij&&!b.pit&&b.vrij&&b.l>=26&&[0,T.LEN,-T.LEN].some(o=>s+o+w/2>b.s-b.l*.45-24&&s+o-w/2<b.s+b.l*.7+24));
  const tribune_=(s,zij,w,h)=>{const q=rechthoek(s,zij,opGrind(s,zij,w)?T.breed/2+52:T.breed/2+15,w,h,10);if(q)I.tribunes.push(q);return q;};
  for(const s of[-215,-110,-5])tribune_(T.LEN+s,-T.zij,96,38);
  for(let s=170;s<T.LEN-340;s+=130+r()*130){if([s-40,s,s+40].some(e=>Math.abs(T.K[T.i(e)])>.003))continue;const z=r()<.5?1:-1,w=62+r()*40,h=28+Math.floor(r()*2)*6;tribune_(s,z,w,h)||tribune_(s,-z,w,h);}
  for(const b of B)if(b.vrij&&!b.pit&&b.l>60&&F.grind&&r()<.7)for(const e of[-.3,.5]){const q=rechthoek(b.s+b.l*e,b.zij,70,58,28,40);if(q)I.tribunes.push(q);}
  // parkings en tenten achter de tribunes; in een stad staan daar huizen
  if(!F.stad)for(let i=0,n=0;i<60&&n<7;i++){const s=r()*T.LEN,tent=n%3===2,q=rechthoek(s,r()<.5?1:-1,F.grind?92+r()*60:70,tent?54:78+r()*44,tent?34:46,60);if(q){q.tent=tent;q.z=i;I.parking.push(q);n++;}}
  for(let s=200,i=0;s<T.LEN-360;s+=120,i++){if(Math.abs(T.K[T.i(s)])>.002||Math.abs(T.K[T.i(s+40)])>.002)continue;for(const zij of[1,-1]){if(r()<.45)continue;const l=zij*(T.breed/2+10),a=naast(T,s,l),b=naast(T,s+40,l),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(afstand(T,mx,my)<26.5||I.tribunes.some(q=>Math.hypot(q.x-mx,q.yy-my)<q.w/2+16))continue;I.borden.push([a,b,i]);}}
  I.bezet=(x,y,m)=>stukken.some(P=>{const a=P[22];if(Math.abs(a[0]-x)+Math.abs(a[1]-y)>150+m)return false;return P.some(e=>Math.hypot(e[0]-x,e[1]-y)<9+m);});
  I.vrij=(x,y,m,baan)=>afstand(T,x,y)>baan+m&&!I.bijPit(x,y,m+4)&&!I.bijIets(x,y,m+4)&&!I.bezet(x,y,m)&&!inWater(W,x,y,m+4);
  return I;
}
const hak=(a,b,c)=>zaad(a*7349+b*9151+c*131);   // eigen toeval voor elk blok
const BLOKX=236,BLOKY=214,STRAAT=26,straat=(i,m,k)=>i*m+Math.floor(hak(i,3,k)()*54)-27;
function huizen(T,i,j){   // een huizenblok tussen vier straten, verdeeld in percelen
  const I=inrichting(T),s=i+','+j;if(I.huis[s])return I.huis[s];const U=I.huis[s]={huis:[],plein:[]},F=sfeer(T),k=T.c.id.length,r=hak(i,j,k+5),ruim=F.ruim||0;
  const x0=straat(i,BLOKX,k)+STRAAT+5,y0=straat(j,BLOKY,k+9)+STRAAT+5,x1=straat(i+1,BLOKX,k)-5,y1=straat(j+1,BLOKY,k+9)-5;
  const deel=(x,y,w,h,n)=>{
    if(w>86&&(w>=h||h<=86)||w>130){const a=w*(.4+r()*.2);deel(x,y,a,h,n);deel(x+a,y,w-a,h,n);return;}
    if(h>86){const a=h*(.4+r()*.2);deel(x,y,w,a,n);deel(x,y+a,w,h-a,n);return;}
    const m=3+r()*3,X=x+m,Y=y+m,b=w-m*2,l=h-m*2;let ok=r()>=ruim;for(let a=0;a<=1&&ok;a+=.25)for(let q=0;q<=1;q+=.25)if(!I.vrij(X+b*a,Y+l*q,3,36)){ok=false;break;}
    if(ok)U.huis.push([X,Y,b,l,Math.floor(r()*1e6)]);
    else if(n<2&&r()>=ruim&&Math.min(w,h)>34){const v=w>h;deel(x,y,v?w/2:w,v?h:h/2,n+1);deel(v?x+w/2:x,v?y:y+h/2,v?w/2:w,v?h:h/2,n+1);}
    else U.plein.push([x,y,w,h]);
  };
  deel(x0,y0,x1-x0,y1-y0,0);return U;
}
const PERK=170;
function akker(T,i,j){   // een veld van een boer, ver genoeg van de baan
  const I=inrichting(T),s=i+','+j;if(I.akker[s]!==undefined)return I.akker[s];const F=sfeer(T),r=hak(i,j,41);if(r()>(F.akker||0))return I.akker[s]=null;const m=PERK*2,x=i*m+8+r()*30,y=j*m+8+r()*30,w=m-50-r()*60,h=m-50-r()*70;
  for(let a=0;a<=1;a+=.25)for(let b=0;b<=1;b+=.25)if(!I.vrij(x+w*a,y+h*b,20,100))return I.akker[s]=null;return I.akker[s]=[x,y,w,h,Math.floor(r()*4),r()<.5];
}
function bomenIn(T,i,j){   // de bomen in een perk van 170 bij 170: [x, y, maat, welke]
  const I=inrichting(T),s=i+','+j;if(I.groen[s])return I.groen[s];const U=I.groen[s]=[],F=sfeer(T),r=hak(i,j,17),n=Math.round((licht?3.2:8.6)*F.dicht);
  for(let q=0;q<n*3&&U.length<n;q++){const x=(i+r())*PERK,y=(j+r())*PERK,m=8+r()*9,w=r(),bos=Math.sin(x/90+1)+Math.sin(y/70)+Math.sin((x+y)/130);
    if(bos<-.3&&w<.75||!I.vrij(x,y,m,F.grind?52:36)||I.bijPit(x,y,m+32))continue;if(F.akker&&[0,1].some(a=>{const e=akker(T,Math.floor((x+(a?m:-m))/PERK/2),Math.floor(y/PERK/2));return e&&x>e[0]-m*.6&&x<e[0]+e[2]+m*.6&&y>e[1]-m*.6&&y<e[1]+e[3]+m*.6;}))continue;U.push([x,y,m,r()]);}
  return U;
}
function boomPlaat(F,soort,n,z){   // elke soort boom staat in vier vormen klaar, dat scheelt veel tekenwerk
  const s=soort+n+F.boom[1]+Math.round(z*20);if(RUIS[s])return RUIS[s];const m=16,c=doek(m*3.6*z,m*3.6*z),g=c.getContext('2d');g.scale(z,z);g.translate(m*1.6,m*1.6);groen(g,soort,[0,0,m,n*.27+.05],F,zaad(n*7+soort.length),!licht);return RUIS[s]=c;
}

// Voor het 3D-beeld (drie.js) schildert schilder enkel de grond. Wat rechtop staat, komt dan in LIJST3: [soort, x, y, hoek, ...].
let LIJST3=null;
function naarLijst(g,soort,x,y,rest){const m=g.getTransform(),b=LIJST3.basis,X=m.a*x+m.c*y+m.e,Y=m.b*x+m.d*y+m.f;LIJST3.push([soort,(X-b[1])/b[0],(Y-b[2])/b[0],Math.atan2(m.b,m.a)].concat(rest||[]));}

// g staat al in wereldeenheden; vak = [x, y, breedte, hoogte] dat gevuld moet worden, z = beeldpunten per eenheid
function schilder(g,T,vak,z){
  const c=T.c,F=sfeer(T),I=inrichting(T),[vx,vy,vw,vh]=vak,mooi=!licht,nacht=F.nacht||0,W=I.W,bocht=I.bocht,pit=I.pit,k0=c.id.length;
  const vol=T.pad||(T.pad=(()=>{const p=lijnPad(T,0,T.LEN-6,0,4);p.closePath();return p;})()),lijnen=T.lijnen||(T.lijnen={});
  // een lijn langs de baan die maar een stukje beslaat: één keer uitgerekend, en enkel getekend als ze in dit vak kan komen (d: hoe breed ze hoogstens is)
  const stukje=(naam,van,tot,lat,st,d)=>{const q=lijnen[naam]||(lijnen[naam]=lijnPad(T,van,tot,lat,st,1)),k=q.k,m=d/2+2;return k[0]>vx+vw+m||k[1]>vy+vh+m||k[2]<vx-m||k[3]<vy-m?null:q.p;};
  const inVak=(x,y,m)=>x>vx-m&&y>vy-m&&x<vx+vw+m&&y<vy+vh+m,cellen=(b,h,fn)=>{for(let j=Math.floor(vy/h)-1;j<=(vy+vh)/h;j++)for(let i=Math.floor(vx/b)-1;i<=(vx+vw)/b;i++)fn(i,j);};
  const rechtop=(q,fn)=>{if(!inVak(q.x,q.yy,q.w))return;const i=T.i(q.s),hx=T.HX[i],hy=T.HY[i];g.save();g.transform(hx,hy,hy*q.zij,-hx*q.zij,T.x[i],T.y[i]);g.translate(-q.w/2,q.y);fn(q.zij);g.restore();};   // y wijst van de baan weg
  g.lineJoin='round';g.lineCap='butt';
  /* grond */
  g.fillStyle=F.gras[0];g.fillRect(vx,vy,vw,vh);
  if(F.strook){g.save();g.beginPath();g.rect(vx,vy,vw,vh);g.clip();g.translate(T.b/2,T.h/2);g.rotate(-.42);g.globalAlpha=F.strook;g.fillStyle=F.gras[1];for(let i=-120;i<120;i+=2)g.fillRect(-5200,i*44,10400,44);g.restore();}
  if(mooi){
    const kl8=doek(vw/12,vh/12),q8=kl8.getContext('2d');q8.scale(1/12,1/12);q8.translate(-vx,-vy);   // lichte en donkere vlekken, klein getekend en dan uitgerekt: veel sneller
    for(const k of['255,255,220','0,0,0']){const v=vlek(k);cellen(230,230,(i,j)=>{const r=hak(i,j,k.length),x=(i+r())*230,y=(j+r())*230,m=90+r()*150;q8.drawImage(v,x-m,y-m,m*2,m*2);});}
    g.drawImage(kl8,vx,vy,vw,vh);
    if(F.akker)cellen(PERK*2,PERK*2,(i,j)=>{const a=akker(T,i,j);if(!a)return;const[x,y,w,h,s,d]=a,k=[['#b7a24e','#a8934a'],['#7f9a3e','#728c37'],['#8f7447','#81683f'],['#97a94a','#8a9c43']][s];
      g.fillStyle='rgba(40,60,25,.5)';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=k[0];g.fillRect(x,y,w,h);g.fillStyle=k[1];if(d)for(let q=4;q<w-3;q+=9)g.fillRect(x+q,y,4,h);else for(let q=4;q<h-3;q+=9)g.fillRect(x,y+q,w,4);});
    g.fillStyle=korrel(g,ruisTegel(256,1.6,.34,.13),.62);g.fillRect(vx,vy,vw,vh);
    if(F.duin){g.lineWidth=2.4;cellen(110,110,(i,j)=>{const r=hak(i,j,23),x=(i+r())*110,y=(j+r())*110,l=60+r()*120;g.strokeStyle=r()<.5?'rgba(255,238,200,.22)':'rgba(120,70,20,.14)';g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3,y-14,x+l*.6,y+12,x+l,y-6);g.stroke();});}
  }
  /* straten */
  if(F.stad){
    const vert=[],hor=[];for(let i=Math.floor(vx/BLOKX)-1;i<=(vx+vw)/BLOKX+1;i++)vert.push(straat(i,BLOKX,k0));for(let j=Math.floor(vy/BLOKY)-1;j<=(vy+vh)/BLOKY+1;j++)hor.push(straat(j,BLOKY,k0+9));
    if(mooi){g.strokeStyle='rgba(0,0,0,.09)';g.lineWidth=.8;g.beginPath();for(let x=Math.floor(vx/14)*14;x<vx+vw;x+=14){g.moveTo(x,vy);g.lineTo(x,vy+vh);}for(let y=Math.floor(vy/14)*14;y<vy+vh;y+=14){g.moveTo(vx,y);g.lineTo(vx+vw,y);}g.stroke();}
    g.fillStyle=nacht?'#4a5068':'#cfcbc2';for(const x of vert)g.fillRect(x-3,vy,STRAAT+6,vh);for(const y of hor)g.fillRect(vx,y-3,vw,STRAAT+6);
    g.fillStyle=nacht?'#262b3b':'#74777d';for(const x of vert)g.fillRect(x,vy,STRAAT,vh);for(const y of hor)g.fillRect(vx,y,vw,STRAAT);
    g.strokeStyle=nacht?'rgba(255,220,140,.45)':'rgba(255,255,255,.65)';g.lineWidth=1.3;g.setLineDash([9,9]);g.beginPath();for(const x of vert)for(const y of hor){g.moveTo(x+STRAAT/2,y+STRAAT+16);g.lineTo(x+STRAAT/2,y+BLOKY-32);g.moveTo(x+STRAAT+16,y+STRAAT/2);g.lineTo(x+BLOKX-32,y+STRAAT/2);}g.stroke();g.setLineDash([]);
    g.fillStyle=nacht?'rgba(255,255,255,.3)':'rgba(255,255,255,.75)';if(mooi)for(const x of vert)for(const y of hor)for(let i=2;i<STRAAT-2;i+=4.4){g.fillRect(x+i,y-9,2.2,6);g.fillRect(x+i,y+STRAAT+3,2.2,6);g.fillRect(x-9,y+i,6,2.2);g.fillRect(x+STRAAT+3,y+i,6,2.2);}   // zebrapaden
    for(const x of vert)for(const y of hor){const r=hak(x,y,k0);for(let i=0;i<(mooi?5:2);i++){const v=r()<.5,o=r()<.5?6.5:STRAAT-6.5,l=STRAAT+26+r()*130,X=v?x+o:x+l,Y=v?y+l:y+o;if(!inVak(X,Y,10)||afstand(T,X,Y)<40||inWater(W,X,Y,12))continue;autootje(g,X,Y,v,r,mooi,nacht);}}
  }
  waterTeken(g,T,W,vak,mooi,F);
  if(F.stad&&!LIJST3)cellen(BLOKX,BLOKY,(i,j)=>{const U=huizen(T,i,j);for(const h of U.huis)if(inVak(h[0]+h[2]/2,h[1]+h[3]/2,70))dak(g,h[0],h[1],h[2],h[3],zaad(h[4]),mooi,F);});
  if(!LIJST3)for(const q of c.iets||[])BOUWSEL[q[0]](g,q[1],q[2],q[3],zaad(9),mooi,nacht);
  /* grind in de buitenbochten */
  for(const b of bocht){if(b.pit||!F.grind||!b.vrij||b.l<26)continue;
    const p=stukje('grind'+b.van,b.s-b.l*.45,b.s+b.l*.7,b.zij*36,5,90);if(!p)continue;g.lineCap='round';g.strokeStyle=F.rand;g.lineWidth=48;g.stroke(p);g.strokeStyle=F.grind;g.lineWidth=41;g.stroke(p);
    if(mooi){g.strokeStyle=korrel(g,ruisTegel(128,1.1,.55,.3),.5);g.stroke(p);g.strokeStyle='rgba(110,80,35,.13)';g.lineWidth=1.6;for(let q=24;q<54;q+=5){const h=stukje('hark'+q+'|'+b.van,b.s-b.l*.42,b.s+b.l*.66,b.zij*q,5,4);if(h)g.stroke(h);}}g.lineCap='butt';}
  /* de baan zelf */
  if(mooi){for(const[b,a]of[[20,.1],[16,.14],[13,.18]]){g.strokeStyle='rgba(0,0,0,'+a+')';g.lineWidth=T.breed+b;g.stroke(vol);}}
  g.strokeStyle=F.rand;g.lineWidth=T.breed+11;g.stroke(vol);
  if(!F.grind&&!LIJST3){if(mooi){g.save();g.translate(3,4);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=T.breed+15;g.stroke(vol);g.restore();}g.strokeStyle=nacht?'#8f96ab':'#eceae4';g.lineWidth=T.breed+15;g.stroke(vol);g.strokeStyle=nacht?'#33384a':'#8f8d86';g.lineWidth=T.breed+11;g.stroke(vol);}   // muren langs een stratencircuit
  // kerbs: binnenkant van de bocht en buitenkant bij het uitkomen
  const kerb=nacht?['#e0218a','#1f6fc4','#d3222a'][k0%3]:c.sfeer==='palmen'?'#0fa3b1':c.sfeer==='stadzand'?'#1f6fc4':'#d3222a';
  for(const b of bocht)for(const[zij,van,tot]of[[b.zij,-.55,.6],[-b.zij,.35,1.05]]){if(-zij===T.zij&&pitDeel(T,b.s)>0)continue;const p=stukje('kerb'+van+'|'+b.van,b.s+b.l*van,b.s+b.l*tot,-zij*(T.breed/2+1),3,8);if(!p)continue;g.lineWidth=6.5;g.strokeStyle='#f3f0ea';g.stroke(p);g.setLineDash([7,7]);g.strokeStyle=kerb;g.stroke(p);g.setLineDash([]);}
  /* pitstraat met het plein voor de garages */
  const rij=(a,b,e,terug)=>{const u=[];for(let k=a;;k=Math.min(b,k+1)){u.push(pit.op(k,typeof e==='function'?e(k):e));if(k>=b)break;}return terug?u.reverse():u;},veeg=(P,k)=>{g.fillStyle=k;g.beginPath();for(const p of P)g.lineTo(p[0],p[1]);g.closePath();g.fill();},kn=pit.length-1;
  const plein=[];for(let k=0;k<=kn;k++)plein.push(naast(T.P,T.LEN+pit.van+k*6,T.zij*46));veeg(plein.concat(rij(0,kn,2,true)),mooi?'#6b6e76':'#666a73');
  const straatp=lijnPad(T.P,T.LEN-PITIN+.5,T.LEN+PITUIT-.5,LANE*T.zij,4);g.strokeStyle='#5d6068';g.lineWidth=24;g.stroke(straatp);
  if(mooi){g.strokeStyle=korrel(g,ruisTegel(256,.9,.7,.2),.5);g.stroke(straatp);}g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.2;g.stroke(lijnPad(T.P,T.LEN-PITIN+70,T.LEN+PITUIT-70,T.zij*(LANE-11),6));
  asfalt(g,T,vol,0,T.LEN,F,mooi,1);
  if(mooi){   // remsporen voor de bochten
    const r=zaad(k0);g.lineWidth=1.3;for(const b of bocht)for(let i=0;i<4;i++){const s=b.s-b.l*.5-26-r()*60,o=(r()-.5)*12;g.strokeStyle='rgba(8,8,10,'+(.12+r()*.2)+')';for(const q of[-2.6,2.6])g.stroke(lijnPad(T,s,s+26+r()*45,(e,i)=>T.L[i]+o+q,5));}}
  if(T.kruis){const s=T.kruis[1],p=lijnPad(T,s-52,s+52,0,4);if(mooi){g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=10*z;g.strokeStyle='#9aa1ae';g.lineWidth=T.breed+9;g.stroke(p);g.restore();}g.strokeStyle='#c7ccd6';g.lineWidth=T.breed+9;g.stroke(p);asfalt(g,T,p,s-52,s+52,F,mooi,0);}
  /* finish, startplaatsen, pitmuur */
  opBaan(g,T,0,()=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(j*4.5,-T.breed/2+i*T.breed/8,4.5,T.breed/8);}});
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.2;for(let i=0;i<TEAMS.length*2;i++){const e=T.LEN-11-i*STARTGAT+AUTO/2+1.5;if(inVak(T.x[T.i(e)],T.y[T.i(e)],40))opBaan(g,T,e,()=>{const y=-startLat(T,i)*T.zij;g.beginPath();g.moveTo(-5,y-6);g.lineTo(0,y-6);g.lineTo(0,y+6);g.lineTo(-5,y+6);g.stroke();});}
  if(!LIJST3){const muur=lijnPad(T,T.LEN+pit.van,T.LEN+40,T.zij*(T.breed/2+7),6);g.strokeStyle='#c9ced8';g.lineWidth=3.4;g.stroke(muur);g.strokeStyle='#d3222a';g.setLineDash([9,9]);g.stroke(muur);g.setLineDash([]);}
  /* het pitgebouw: één dak dat meebuigt, met per team een luifel in de teamkleur */
  // het wachtvak achter jouw vak: daar staat je tweede auto als ze samen binnenkomen
  opBaan(g,T.P,T.LEN+boxPlek(-1),()=>{const b=BOXGAT/2-1;g.strokeStyle='#ffe14a';g.lineWidth=.9;g.setLineDash([3,3]);g.strokeRect(-b,-BOX-7,b*2,14);g.setLineDash([]);});
  TEAMS.forEach((t,i)=>opBaan(g,T.P,T.LEN+boxPlek(i),()=>{const k=i?t:lak(),b=BOXGAT/2-1;g.fillStyle='rgba(0,0,0,.16)';g.fillRect(-b,-BOX-7,b*2,14);g.strokeStyle='#ffe14a';g.lineWidth=.9;g.strokeRect(-b,-BOX-7,b*2,14);g.fillStyle=k.a;g.fillRect(-b,-BOX+5.4,b*2,1.6);}));
  const a0=pit.k(boxPlek(0)-BOXGAT/2),b0=pit.k(boxPlek(TEAMS.length-1)+BOXGAT/2),d=pit.diep;
  if(!LIJST3){
  if(mooi)veeg(rij(a0,b0,0).concat(rij(a0,b0,d,true)).map(p=>[p[0]+5,p[1]+7]),'rgba(0,0,0,.4)');
  veeg(rij(a0,b0,0).concat(rij(a0,b0,d,true)),'#aeb6c4');if(mooi){veeg(rij(a0,b0,k=>d(k)*.62).concat(rij(a0,b0,d,true)),'#c6cdd9');veeg(rij(a0,b0,k=>d(k)-2.4).concat(rij(a0,b0,d,true)),'#eef1f6');}
  TEAMS.forEach((t,i)=>{const k=i?t:lak(),a=pit.k(boxPlek(i)-BOXGAT/2),b=pit.k(boxPlek(i)+BOXGAT/2),m=(a+b)/2;
    veeg(rij(a,b,-1).concat(rij(a,b,8,true)),k.a);veeg(rij(a,b,8).concat(rij(a,b,10,true)),k.b);
    const h=d(m);if(h>24){veeg(rij(m-1.5,m+1.5,h*.42).concat(rij(m-1.5,m+1.5,h*.8,true)),k.a);veeg(rij(m-1.5,m+1.5,h*.57).concat(rij(m-1.5,m+1.5,h*.65,true)),k.b);if(mooi)for(const q of[-2.7,2.1]){veeg(rij(m+q,m+q+.8,h*.46).concat(rij(m+q,m+q+.8,h*.6,true)),'#7d8698');veeg(rij(m+q,m+q+.8,h*.7).concat(rij(m+q,m+q+.8,h*.8,true)),'#8e97a9');}}
    if(mooi){g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;const p=pit.op(b,-1),q=pit.op(b,h);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}});
  }
  // vrachtwagens achter de garages
  if(mooi)for(let i=0,al=[],n_=TEAMS.length*2;i<n_;i++){const k=a0+(i+.5)*(b0-a0)/n_,p=pit.op(k,d(k)+22),n=pit[kl(Math.round(k),0,kn)];if(al.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<14)||pit.some((q,e)=>Math.hypot(q.x+q.nx*q.d*.7-p[0],q.y+q.ny*q.d*.7-p[1])<q.d*.3+21)||!I.vrij(p[0],p[1],8,24)&&(afstand(T,p[0],p[1])<44||inWater(W,p[0],p[1],14)||I.bezet(p[0],p[1],12)||I.bijIets(p[0],p[1],12)))continue;al.push(p);const t=TEAMS[1+(i>>1)%(TEAMS.length-1)];if(LIJST3){LIJST3.push(['truck',p[0],p[1],Math.atan2(n.ny,n.nx),t.a,t.b]);continue;}
    g.save();g.translate(p[0],p[1]);g.rotate(Math.atan2(n.ny,n.nx));g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-11,-4,28,12);g.fillStyle='#eef1f6';g.fillRect(8,-4.6,7,9.2);g.fillStyle='#20242e';g.fillRect(11,-4,2,8);g.fillStyle=t.a;g.fillRect(-14,-5,21,10);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-14,-5,21,2);g.fillStyle=t.b;g.fillRect(-6,-5,4,10);g.restore();}
  // startportaal
  if(!LIJST3)opBaan(g,T,14,()=>{if(mooi){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(6,-24,7,54);}g.fillStyle='#262b38';g.fillRect(0,-27,6.5,54);g.fillStyle='#ff3b30';for(let i=0;i<5;i++)g.fillRect(2,-18+i*8,2.8,4.6);});
  /* tribunes, parkings en tenten */
  if(!LIJST3)for(const q of I.tribunes)rechtop(q,()=>tribune(g,0,0,q.w,q.h,zaad(Math.round(q.s)),mooi));
  for(const q of I.parking)rechtop(q,()=>{const r=zaad(q.z);
    if(q.tent){for(let i=0;i<2;i++){const x=i*28;if(LIJST3){naarLijst(g,'tent',x+12.5,16.5,[TEAMS[1+Math.floor(r()*(TEAMS.length-1))].a]);continue;}if(mooi){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+4,5,24,32);}g.fillStyle='#f3f1ea';g.fillRect(x,0,25,33);g.fillStyle='#d9d6cc';g.beginPath();g.moveTo(x,0);g.lineTo(x+12.5,16.5);g.lineTo(x,33);g.fill();g.fillStyle='#e6e3da';g.beginPath();g.moveTo(x,33);g.lineTo(x+12.5,16.5);g.lineTo(x+25,33);g.fill();g.fillStyle=TEAMS[1+Math.floor(r()*(TEAMS.length-1))].a;g.fillRect(x,0,25,3);}return;}
    g.fillStyle=nacht?'#3a3d48':'#7c7f84';g.fillRect(0,0,q.w,q.h);for(let y=0;y*20+10<q.h;y++)for(let x=6;x<q.w-4;x+=9.6)if(r()<.8)autootje(g,x,10+y*20,true,r,mooi,nacht);});
  // bandenstapels en reclameborden
  for(const b of bocht){if(b.pit||!b.vrij)continue;if(LIJST3||b.l<14)continue;const n=Math.floor(b.l*1.25/3.4);for(let i=0;i<n;i++)for(const e of[0,3.2]){const l=b.zij*((F.grind?60:T.breed/2+4.6)+e),p=naast(T,b.s-b.l*.4+i*3.4,l),x=p[0],y=p[1];if(!inVak(x,y,5)||afstand(T,x,y)<Math.abs(l)-3||inWater(W,x,y,3)||I.bijPit(x,y,2))continue;
    if(mooi){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+.8,y+1,1.8,0,TAU);g.fill();}g.fillStyle=e?'#202228':i%8<4?'#d9dbe0':'#b3252b';g.beginPath();g.arc(x,y,1.7,0,TAU);g.fill();g.fillStyle='#0c0d10';g.beginPath();g.arc(x,y,.75,0,TAU);g.fill();}}
  const borden=['#1f6fc4','#ffb347','#d3222a','#1b8f4d','#f4f0e6','#6d28d9'];
  if(!LIJST3)for(const[[x,y],[e,f],i]of I.borden){if(!inVak((x+e)/2,(y+f)/2,40))continue;if(mooi){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=4;g.beginPath();g.moveTo(x+2,y+3);g.lineTo(e+2,f+3);g.stroke();}g.strokeStyle=borden[i%6];g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(e,f);g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.2;g.setLineDash([5,3,9,3]);g.stroke();g.setLineDash([]);}
  /* bomen, palmen, rotsen */
  if(LIJST3)return;
  cellen(PERK,PERK,(i,j)=>{for(const[x,y,m,q]of bomenIn(T,i,j)){if(!inVak(x,y,20))continue;if(F.stad&&!opPlein(T,x,y,m))continue;const s=F.groei[Math.floor(q*F.groei.length)],p=boomPlaat(F,s,Math.floor(q*97)%4,z),k=m*(F.stad?.8:1)/16,e=16*3.6*k;g.drawImage(p,x-25.6*k,y-25.6*k,e,e);}});
  /* nacht: alles donkerder, met schijnwerpers langs de baan */
  if(nacht&&mooi){g.fillStyle='rgba(6,8,30,'+nacht+')';g.fillRect(vx,vy,vw,vh);g.globalCompositeOperation='lighter';const paal=[],v=vlek('190,204,255',1);for(let s=0,i=0;s<T.LEN;s+=88,i++)paal.push(naast(T,s,(i%2?1:-1)*(s<150||s>T.LEN-350?-T.zij*(i%2?1:-1):1)*25));
    for(const[x,y]of paal)g.drawImage(v,x-92,y-92,184,184);
    g.globalCompositeOperation='source-over';g.fillStyle='#fff';for(const[x,y]of paal){g.beginPath();g.arc(x,y,1.9,0,TAU);g.fill();}}
  else if(F.lucht&&mooi){g.fillStyle=F.lucht;g.fillRect(vx,vy,vw,vh);}
}
function opPlein(T,x,y,m){   // in een stad staan bomen enkel waar geen huis of straat is
  const k=T.c.id.length;let i=Math.floor(x/BLOKX),j=Math.floor(y/BLOKY);if(x<straat(i,BLOKX,k))i--;else if(x>=straat(i+1,BLOKX,k))i++;if(y<straat(j,BLOKY,k+9))j--;else if(y>=straat(j+1,BLOKY,k+9))j++;m*=.7;
  return huizen(T,i,j).plein.some(p=>x>p[0]+m&&x<p[0]+p[2]-m&&y>p[1]+m&&y<p[1]+p[3]-m);
}
function vlek(k,fel){   // zachte ronde vlek, vooraf getekend
  const s='vlek'+k+(fel||'');if(RUIS[s])return RUIS[s];const c=doek(128,128),g=c.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);if(fel){v.addColorStop(0,'rgba('+k+',.36)');v.addColorStop(.25,'rgba('+k+',.17)');v.addColorStop(.6,'rgba('+k+',.05)');}else v.addColorStop(0,'rgba('+k+',.085)');v.addColorStop(1,'rgba('+k+',0)');g.fillStyle=v;g.fillRect(0,0,128,128);return RUIS[s]=c;
}
const WAGENS=['#f2f3f5','#c9ced8','#3a3f4a','#8e2430','#24508f','#d9b13a','#2f6b57','#e8e4da'];
function autootje(g,x,y,rechtop,r,mooi,nacht){   // een gewone auto op straat of op de parking
  if(LIJST3){naarLijst(g,'auto',x,y,[rechtop,WAGENS[Math.floor(r()*8)]]);return;}
  g.save();g.translate(x,y);g.scale(1.42,1.42);x=y=0;const w=rechtop?5:11,h=rechtop?11:5;if(mooi){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-w/2+1,y-h/2+1.4,w,h);}g.fillStyle=WAGENS[Math.floor(r()*8)];if(mooi){blok(g,x-w/2,y-h/2,w,h,1.6);g.fill();}else g.fillRect(x-w/2,y-h/2,w,h);
  g.fillStyle=nacht?'#0f1320':'#232936';if(rechtop){g.fillRect(x-1.9,y-2.8,3.8,2);g.fillRect(x-1.9,y+2,3.8,1.6);}else{g.fillRect(x+1,y-1.9,2,3.8);g.fillRect(x-3.6,y-1.9,1.6,3.8);}g.restore();
}
const verloopG=(g,a,b,c,d,k)=>{const v=g.createLinearGradient(a,b,c,d);k.forEach((q,i)=>v.addColorStop(i/(k.length-1),q));return v;};
function asfalt(g,T,p,van,tot,F,mooi,rand){
  if(rand){g.strokeStyle='#f3f3f3';g.lineWidth=T.breed+2.4;g.stroke(p);}g.strokeStyle=F.asfalt;g.lineWidth=T.breed;g.stroke(p);if(!mooi)return;
  g.strokeStyle=korrel(g,ruisTegel(256,.9,.7,.2),.42);g.stroke(p);
  const lijnen=T.lijnen||(T.lijnen={}),n='ideaal'+van+'|'+tot,q=lijnen[n]||(lijnen[n]=lijnPad(T,van,tot,(s,i)=>T.L[i],5));for(const[b,a]of[[19,.06],[12,.09],[6.5,.13]]){g.strokeStyle='rgba(12,12,16,'+a+')';g.lineWidth=b;g.stroke(q);}
}
function tribune(g,x,y,w,h,r,mooi){
  g.save();g.translate(x,y);if(mooi){g.fillStyle='rgba(0,0,0,.38)';g.fillRect(5,6,w,h);}
  g.fillStyle='#8d94a3';g.fillRect(0,0,w,h);const n=Math.floor(h/5.4),k=['#e8402f','#ffd21e','#ffffff','#2f8fe0','#ff7a1a','#1c2233','#7ad07a','#f29ac0'];
  for(let j=0;j<n;j++){g.fillStyle=j%2?'#7a8191':'#6b7282';g.fillRect(1,j*5.4,w-2,5.4);for(let i=2;i<w-3;i+=mooi?3:7)if(r()<.86){g.fillStyle=k[Math.floor(r()*8)];if(mooi){g.beginPath();g.arc(i+r()*1.3,j*5.4+2.6+r(),1.2,0,TAU);g.fill();}else g.fillRect(i,j*5.4+2,4,3);}}
  g.fillStyle=mooi?verloopG(g,0,h*.56,0,h,['#f4f6fa','#c3cad6']):'#dfe4ec';g.fillRect(-2,h*.64,w+4,h*.42);g.fillStyle='#d3222a';g.fillRect(-2,h*.64,w+4,2);if(mooi){g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=.8;for(let i=10;i<w;i+=13){g.beginPath();g.moveTo(i,h*.66);g.lineTo(i,h*1.05);g.stroke();}}g.restore();
}
function waterTeken(g,T,W,vak,mooi,F){
  if(!W.length)return;const r=zaad(T.c.id.length*31);const[vx,vy,vw,vh]=vak,laagje=(extra,k)=>{g.lineCap=g.lineJoin='round';for(const[p,d]of W){g.strokeStyle=g.fillStyle=k;if(d||extra){g.lineWidth=d+extra*2;g.stroke(p);}if(!d)g.fill(p);}};
  const zand=!F.stad;laagje(zand?9:7,zand?'#d8c690':F.nacht?'#8b8f9c':'#d9d4c8');laagje(zand?3:2.4,zand?'#a48f5c':'#6d6a64');laagje(0,F.nacht?'#1b5a80':'#2b88b4');
  if(mooi){for(const[p,d]of W){if(!d)continue;g.strokeStyle='rgba(10,60,110,.28)';g.lineWidth=d*.55;g.stroke(p);}
    for(const[p,d]of W){if(d)continue;g.save();g.clip(p);for(const[b,a]of[[70,.16],[44,.16],[22,.2]]){g.strokeStyle='rgba(120,220,215,'+a+')';g.lineWidth=b;g.stroke(p);}g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=3.4;g.stroke(p);g.restore();}
    g.lineWidth=1.1;const n=vw*vh/2200;for(let i=0;i<n;i++){const x=vx+r()*vw,y=vy+r()*vh,l=5+r()*14;if(!inWater(W,x,y,0)||!inWater(W,x+l,y,0))continue;g.strokeStyle='rgba(255,255,255,'+(.06+r()*.2)+')';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-2,x+l,y);g.stroke();}}
  g.lineCap='butt';for(const h of T.c.haven||[])steiger(g,h[0],h[1],h[2],h[3],mooi);
  const m=T.c.zee?150:110;for(let j=Math.floor(vy/m)-1;j<=(vy+vh)/m;j++)for(let i=Math.floor(vx/m)-1;i<=(vx+vw)/m;i++){const q=hak(i,j,61);if(q()<.35)continue;const x=(i+.25+q()*.5)*m,y=(j+.25+q()*.5)*m;let ok=afstand(T,x,y)>42&&!(T.c.haven||[]).some(h=>Math.hypot(h[0]+Math.cos(h[2])*h[3]/2-x,h[1]+Math.sin(h[2])*h[3]/2-y)<h[3]/2+45);for(let a=0;a<6&&ok;a++)ok=inWater(W,x+Math.cos(a)*24,y+Math.sin(a)*24,0);if(ok)boot(g,x,y,q()*TAU,mooi,.7+q()*.6);}
}
function steiger(g,x,y,a,l,mooi){   // een aanlegsteiger met jachten aan weerskanten
  g.save();g.translate(x,y);g.rotate(a);if(LIJST3)naarLijst(g,'steiger',0,0,[l]);if(mooi){g.fillStyle='rgba(0,25,45,.35)';g.fillRect(2,0,l,7);}g.fillStyle='#cdbb98';g.fillRect(-14,-3,l+14,6);g.fillStyle='#a8946c';for(let i=0;i<l;i+=5)g.fillRect(i,-3,1,6);
  const r=zaad(Math.round(x+y));for(let i=12;i<l;i+=13)for(const z of[-1,1]){if(r()<.12)continue;const m=.62+r()*.42;g.save();g.translate(i,z*(5+17*m));g.rotate(z*Math.PI/2);boot(g,0,0,0,mooi,m,1);g.restore();}g.restore();
}
function boot(g,x,y,a,mooi,m,vast){if(LIJST3){g.save();g.translate(x,y);g.rotate(a);naarLijst(g,'boot',0,0,[m||1,!!vast]);g.restore();return;}g.save();g.translate(x,y);g.rotate(a);g.scale(m||1,m||1);if(mooi){if(!vast){g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.5;g.beginPath();g.moveTo(-15,-4);g.lineTo(-34,-9);g.moveTo(-15,4);g.lineTo(-34,9);g.stroke();}g.fillStyle='rgba(0,20,40,.35)';g.beginPath();g.ellipse(2,4,16,6,0,0,TAU);g.fill();}
  g.fillStyle='#fdfdfd';g.beginPath();g.moveTo(17,0);g.quadraticCurveTo(8,-7,-14,-5);g.lineTo(-14,5);g.quadraticCurveTo(8,7,17,0);g.fill();g.fillStyle='#b9824a';g.fillRect(-11,-3,14,6);g.fillStyle='#1c2f4a';g.fillRect(-2,-2.6,5,5.2);g.restore();}
const BOUWSEL={   // bijzondere gebouwen: reuzenrad, stadion en een lichtgevende bol
  rad(g,x,y,m,r,mooi,nacht){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+8,y+m*.98,m*.8,m*.2,0,0,TAU);g.fill();g.strokeStyle='#8f97a8';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x-m*.45,y+m*1.02);g.moveTo(x,y);g.lineTo(x+m*.45,y+m*1.02);g.stroke();
    g.strokeStyle=nacht?'#8fd8ff':'#e8ecf4';g.lineWidth=1;for(let i=0;i<16;i++){const a=i/16*TAU;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*m,y+Math.sin(a)*m);g.stroke();}g.lineWidth=3;g.beginPath();g.arc(x,y,m,0,TAU);g.stroke();g.lineWidth=1.4;g.beginPath();g.arc(x,y,m*.86,0,TAU);g.stroke();
    const k=['#e8402f','#ffd21e','#2f8fe0','#7ad07a','#ff7a1a','#c77dff'];for(let i=0;i<16;i++){const a=i/16*TAU;g.fillStyle=k[i%6];blok(g,x+Math.cos(a)*m-4.5,y+Math.sin(a)*m-3,9,8,3);g.fill();}g.fillStyle='#d3222a';g.beginPath();g.arc(x,y,5,0,TAU);g.fill();},
  stadion(g,x,y,m,r,mooi){g.save();g.translate(x,y);const e=(a,k)=>{g.fillStyle=k;g.beginPath();g.ellipse(0,0,m*a,m*.78*a,0,0,TAU);g.fill();};if(mooi){g.save();g.translate(8,10);e(1.02,'rgba(0,0,0,.35)');g.restore();}e(1,'#dfe4ec');e(.93,'#7a8191');
    const k=['#e8402f','#ffd21e','#ffffff','#2f8fe0','#ff7a1a','#7ad07a'];for(let q=.62;q<.92;q+=.055)for(let a=0;a<TAU;a+=mooi?.045:.13){g.fillStyle=k[Math.floor(r()*6)];g.fillRect(Math.cos(a)*m*q-1.2,Math.sin(a)*m*.78*q-1.2,2.4,2.4);}
    e(.58,'#3f8a3a');g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;g.strokeRect(-m*.4,-m*.22,m*.8,m*.44);g.beginPath();g.moveTo(0,-m*.22);g.lineTo(0,m*.22);g.stroke();g.beginPath();g.arc(0,0,m*.09,0,TAU);g.stroke();g.restore();},
  bol(g,x,y,m,r,mooi){if(mooi){const v=g.createRadialGradient(x,y,m*.7,x,y,m*1.25);v.addColorStop(0,'rgba(255,150,60,.55)');v.addColorStop(1,'rgba(255,90,160,0)');g.fillStyle=v;g.fillRect(x-m*1.3,y-m*1.3,m*2.6,m*2.6);}
    const v=g.createRadialGradient(x-m*.3,y-m*.35,m*.1,x,y,m*.8);v.addColorStop(0,'#ffe9a8');v.addColorStop(.4,'#ff9a3c');v.addColorStop(.75,'#e0218a');v.addColorStop(1,'#4b1d8f');g.fillStyle=v;g.beginPath();g.arc(x,y,m*.8,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;for(let i=1;i<5;i++){g.beginPath();g.ellipse(x,y,m*.8,m*.16*i,0,0,TAU);g.stroke();g.beginPath();g.ellipse(x,y,m*.16*i,m*.8,0,0,TAU);g.stroke();}},
};
function dak(g,x,y,w,h,r,mooi,F){
  const k=F.stad[Math.floor(r()*F.stad.length)],neon=['#ff3fa4','#27e0ff','#ffd21e','#8cff5a','#b46bff'][Math.floor(r()*5)],aan=r()<(F.neon||0);
  if(mooi){g.fillStyle='rgba(0,0,0,'+(F.nacht?.5:.3)+')';g.fillRect(x+7,y+9,w,h);}g.fillStyle=F.nacht?'#1b2033':tint(k,-.35);g.fillRect(x,y,w,h);g.fillStyle=k;g.fillRect(x+2.5,y+2.5,w-5,h-5);
  if(!F.nacht&&c4(k)){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x+2.5,y+h/2,w-5,h/2-2.5);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;g.beginPath();g.moveTo(x+2.5,y+h/2);g.lineTo(x+w-2.5,y+h/2);g.stroke();return;}   // een pannendak met een nok
  if(mooi){for(let i=0;i<5;i++){g.fillStyle=F.nacht?(r()<.5?'#6d7594':'#262c42'):(r()<.5?'#f4f2ec':'#8b8880');const a=4+r()*Math.min(9,w*.14),b=4+r()*Math.min(9,h*.14),X=x+6+r()*(w-a-13),Y=y+6+r()*(h-b-13),k=g.fillStyle;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X+1.5,Y+2,a,b);g.fillStyle=k;g.fillRect(X,Y,a,b);}
    if(r()<.22){g.fillStyle='#2bb8d6';g.fillRect(x+w*.3,y+h*.35,w*.38,h*.26);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x+w*.33,y+h*.4,w*.2,1.5);}
    if(aan){g.save();g.shadowColor=neon;g.shadowBlur=14;g.strokeStyle=neon;g.lineWidth=1.6;g.strokeRect(x+2,y+2,w-4,h-4);g.restore();}}
  else if(aan){g.strokeStyle=neon;g.lineWidth=2;g.strokeRect(x+2,y+2,w-4,h-4);}
}
const c4=k=>['#c8674a','#d98a62','#b9553d'].indexOf(k)>=0;
function groen(g,soort,b,F,r,mooi){
  const[x,y,m,q]=b;
  if(mooi){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x+m*.45,y+m*.6,m*1.05,m*.9,0,0,TAU);g.fill();}
  if(soort==='palm'){
    for(let i=0;i<9;i++){const a=i/9*TAU+q*6;g.strokeStyle=F.boom[i%2+(mooi&&i%3===0?1:0)];g.lineWidth=mooi?3.2:4;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*m*.8,y+Math.sin(a)*m*.8,x+Math.cos(a+.3)*m*1.35,y+Math.sin(a+.3)*m*1.35);g.stroke();}g.lineCap='butt';g.fillStyle='#8a6334';g.beginPath();g.arc(x,y,2,0,TAU);g.fill();return;}
  if(soort==='rots'){
      g.fillStyle='#8f5f3a';g.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU,l=m*(.7+r()*.4);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.8);}g.fill();g.fillStyle='#c98f5c';g.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU,l=m*(.4+r()*.25);g.lineTo(x-m*.18+Math.cos(a)*l,y-m*.2+Math.sin(a)*l*.8);}g.fill();return;}
  if(soort==='den'&&mooi){   // spar: een ster van bovenaf
    for(const[l,k]of[[1.1,0],[.78,1],[.45,2]]){g.fillStyle=F.boom[k];g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU+q*6,d=m*l*(i%2?.62:1);g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}g.fill();}return;}
  if(soort==='struik'){
    g.fillStyle=F.boom[0];g.beginPath();g.arc(x,y,m*.55,0,TAU);g.fill();g.strokeStyle=F.boom[2];g.lineWidth=1.2;for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*m*.5,y+Math.sin(a)*m*.5);g.stroke();}return;}
  if(!mooi){g.fillStyle=F.boom[1];g.beginPath();g.arc(x,y,m,0,TAU);g.fill();return;}
  g.fillStyle=F.boom[0];g.beginPath();g.arc(x,y,m,0,TAU);g.fill();
  for(let i=0;i<9;i++){const a=r()*TAU,l=m*.72*Math.sqrt(r());g.fillStyle=F.boom[0];g.globalAlpha=1;g.beginPath();g.arc(x+Math.cos(a)*l*1.2,y+Math.sin(a)*l*1.2,m*.38,0,TAU);g.fill();}
  for(let i=0;i<10;i++){const a=r()*TAU,l=m*.7*Math.sqrt(r());g.fillStyle=F.boom[1];g.globalAlpha=.75;g.beginPath();g.arc(x-m*.12+Math.cos(a)*l,y-m*.14+Math.sin(a)*l,m*.27,0,TAU);g.fill();}
  for(let i=0;i<7;i++){const a=r()*TAU,l=m*.45*Math.sqrt(r());g.fillStyle=F.boom[2];g.globalAlpha=.7;g.beginPath();g.arc(x-m*.3+Math.cos(a)*l,y-m*.34+Math.sin(a)*l,m*.17,0,TAU);g.fill();}g.globalAlpha=1;
}
const BANEN=CIRCUITS.map(()=>null),baanVan=i=>BANEN[i]||(BANEN[i]=maakBaan(CIRCUITS[i]));
function laag(T,vak,z,draai){   // één geschilderd vlak, voor de camera van ver soms een kwartslag gedraaid
  const c=doek((draai?vak[3]:vak[2])*z,(draai?vak[2]:vak[3])*z),g=c.getContext('2d',{alpha:false});if(draai)g.setTransform(0,z,-z,0,(vak[1]+vak[3])*z,-vak[0]*z);else g.setTransform(z,0,0,z,-vak[0]*z,-vak[1]*z);
  schilder(g,T,vak,z);return c;
}
function plattegrond(c,T,kleur,dik){   // klein kaartje met alleen de lijn; geeft schaal en verschuiving terug. dik in honderdsten van het kaartje
  const g=c.getContext('2d'),w=c.width,h=c.height,d=(dik||3)*Math.min(w,h)/100,m=d*1.6+2,z=Math.min((w-m*2)/T.b,(h-m*2)/T.h),ox=(w-T.b*z)/2,oy=(h-T.h*z)/2;g.clearRect(0,0,w,h);g.save();g.translate(ox,oy);g.scale(z,z);
  const p=lijnPad(T,0,T.LEN-6,0,6);p.closePath();g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=d*1.8/z;g.stroke(p);g.strokeStyle=kleur||'#e9edf6';g.lineWidth=d/z;g.stroke(p);
  opBaan(g,T,0,()=>{g.fillStyle='#ff3b30';g.fillRect(-d*.4/z,-d*1.5/z,d*.8/z,d*3/z);});g.restore();return{z,ox,oy};
}
