// Bakt de echte Formule 1-circuits voor Racebaas: leest de GeoJSON van https://github.com/bacinger/f1-circuits (MIT-licentie)
// en schrijft games/racebaas/circuitlijnen.js. Enkel nodig als er een circuit bijkomt of een lijn verandert.
//   git clone --depth 1 https://github.com/bacinger/f1-circuits <map>
//   node tools/racebaas-circuits.js <map> [plaatje.svg]
// De vorm blijft die van het echte circuit, met het noorden boven en in de echte rijrichting. Stukken die in het echt bijna tegen elkaar liggen,
// worden net genoeg uit elkaar geduwd, want de baan is in het spel (veel) breder dan op schaal.
const fs=require('fs'),path=require('path');
const [bron,svg]=process.argv.slice(2);if(!bron){console.log('gebruik: node tools/racebaas-circuits.js <map van f1-circuits> [plaatje.svg]');process.exit(1);}
// start: waar de streep echt ligt, als de lijn in de bron ergens anders begint; om: de bron loopt tegen de rijrichting in
// volgorde van de kalender van 2027: eigen naam, bestand
const LIJST=[['sakhir','bh-2002'],['jeddah','sa-2021'],['melbourne','au-1953'],['suzuka','jp-1962'],['shanghai','cn-2004'],['miami','us-2022'],['montreal','ca-1978'],['monaco','mc-1929',{start:[7.4206,43.7347]}],['portimao','pt-2008'],['silverstone','gb-1948',{start:[-1.0222,52.0692]}],['spielberg','at-1969'],['spa','be-1925'],['budapest','hu-1986'],['monza','it-1922'],['madrid','es-2026'],['bakoe','az-2016'],['istanbul','tr-2005'],['singapore','sg-2008',{om:1}],['austin','us-2012'],['mexico','mx-1962'],['interlagos','br-1940'],['vegas','us-2023'],['lusail','qa-2004'],['yas','ae-2009']];
const VRIJ=54,STAP=5,PITVAN=-250,PITTOT=25,PITDIEP=60,PITVRIJ=74;
const afst=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function gelijk(p,n){const c=[0];for(let i=0;i<p.length;i++)c.push(c[i]+afst(p[i],p[(i+1)%p.length]));const L=c[p.length],u=[];for(let k=0,j=0;k<n;k++){const s=k*L/n;while(c[j+1]<s)j++;const f=(s-c[j])/((c[j+1]-c[j])||1),a=p[j],b=p[(j+1)%p.length];u.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}u.L=L;return u;}
function kromme(p){   // vloeiende lijn door de punten (centripetale Catmull-Rom)
  const n=p.length,u=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n],t1=Math.sqrt(afst(a,b))||1e-3,t2=t1+(Math.sqrt(afst(b,c))||1e-3),t3=t2+(Math.sqrt(afst(c,d))||1e-3);
    for(let k=0;k<12;k++){const t=t1+(t2-t1)*k/12,m=(A,B,ta,tb)=>[0,1].map(q=>(A[q]*(tb-t)+B[q]*(t-ta))/(tb-ta)),A1=m(a,b,0,t1),A2=m(b,c,t1,t2),A3=m(c,d,t2,t3),B1=m(A1,A2,0,t2),B2=m(A2,A3,t1,t3);u.push(m(B1,B2,t1,t2));}}return u;}
function glad(d,w){const n=d.length,u=d.map(()=>[0,0]);for(const q of[0,1]){let s=0;for(let i=-w;i<=w;i++)s+=d[(i+n)%n][q];for(let i=0;i<n;i++){u[i][q]=s/(2*w+1);s+=d[(i+w+1)%n][q]-d[(i-w+n)%n][q];}}return u;}
function kruising(p){const n=p.length,u=[];for(let i=0;i<n;i++)for(let j=i+3;j<n;j++){if((i+n-j)%n<3)continue;const a=p[i],b=p[(i+1)%n],c=p[j],d=p[(j+1)%n],k=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(k(a,b,c)*k(a,b,d)<0&&k(c,d,a)*k(c,d,b)<0)u.push([i,j]);}return u;}
const uit=[],teken=[];
LIJST.forEach(([id,f,extra],nr)=>{
  const X=extra||{},F=JSON.parse(fs.readFileSync(path.join(bron,'circuits',f+'.geojson'),'utf8')).features[0],C=F.geometry.coordinates.slice(0,-1),m=F.properties.length,cb=Math.cos(C[0][1]*Math.PI/180);
  const m2=q=>[(q[0]-C[0][0])*cb*111320,-(q[1]-C[0][1])*110570];let p=C.map(m2);if(X.om)p.reverse();
  const LEN=Math.round(4400+(m-4300)*.35);p=kromme(p);let g=gelijk(p,400);const z=LEN/g.L;p=p.map(q=>[q[0]*z,q[1]*z]);
  if(X.start){const s=m2(X.start).map(v=>v*z);p=gelijk(p,3000);let w=0;p.forEach((q,i)=>{if(afst(q,s)<afst(p[w],s))w=i;});console.log(id,'streep verlegd, op',Math.round(afst(p[w],s)),'van het opgegeven punt');p=p.slice(w).concat(p.slice(0,w));}
  const n=Math.round(LEN/STAP);let P=gelijk(p,n);const P0=P.map(q=>q.slice());
  const opp=P.reduce((a,q,i)=>{const r=P[(i+1)%n];return a+q[0]*r[1]-r[0]*q[1];},0),zij=opp>0?-1:1;   // pits aan de binnenkant: rechts (-1) als je met de klok mee rijdt
  const kr=kruising(P),bijKruis=(i,j)=>kr.some(k=>{const d=(a,b)=>Math.min(Math.abs(a-b),n-Math.abs(a-b));return d(i,k[0])<34&&d(j,k[1])<34||d(j,k[0])<34&&d(i,k[1])<34;});
  let D=P.map(()=>[0,0]);
  for(let r=0;r<420;r++){
    const duw=P.map(()=>[0,0]),tel=new Float32Array(n);let erg=0;
    const weg=(i,j,x,y,eis,half)=>{const d=Math.hypot(x,y)||.1,o=eis-d;if(o<=0)return;erg=Math.max(erg,o);const k=o*.5/d;if(!half){duw[i][0]+=x*k;duw[i][1]+=y*k;tel[i]++;}duw[j][0]-=x*k;duw[j][1]-=y*k;tel[j]++;};
    for(let i=0;i<n;i++)for(let j=i+4;j<n;j++){const b=Math.min(j-i,n-j+i)*STAP;if(b<20)continue;const eis=Math.min(VRIJ,b*.58),x=P[i][0]-P[j][0],y=P[i][1]-P[j][1];if(x>eis||x<-eis||y>eis||y<-eis||bijKruis(i,j))continue;weg(i,j,x,y,eis);}
    for(let s=PITVAN;s<=PITTOT;s+=STAP){const i=(s/STAP+n)%n,a=P[(i+n-3)%n],b=P[(i+3)%n],l=afst(a,b),hx=(b[0]-a[0])/l,hy=(b[1]-a[1])/l,vx=P[i][0]+hy*zij*PITDIEP,vy=P[i][1]-hx*zij*PITDIEP;
      for(let j=0;j<n;j++){const s2=(j<n/2?j:j-n)*STAP;if(s2>PITVAN-90&&s2<PITTOT+70)continue;const x=vx-P[j][0],y=vy-P[j][1];if(Math.abs(x)<PITVRIJ&&Math.abs(y)<PITVRIJ)weg(i,j,x,y,PITVRIJ);}}
    for(let i=0;i<n;i++){const t=Math.max(1,tel[i]);D[i][0]+=duw[i][0]/t*1.1;D[i][1]+=duw[i][1]/t*1.1;}
    D=glad(D,r<300?5:3);for(let i=0;i<n;i++)P[i]=[P0[i][0]+D[i][0],P0[i][1]+D[i][1]];
    if(erg<1.5||r===419){console.log(id.padEnd(12),'lengte',LEN,'rondes',r,'rest',erg.toFixed(1),'meest verschoven',Math.round(Math.max(...D.map(d=>Math.hypot(d[0],d[1])))),'kruising',kr.length,'pits',zij>0?'links':'rechts');break;}
  }
  P=glad(P,1);
  // enkel de punten bewaren die nodig zijn
  const houd=new Set([0]);const rdp=(a,b)=>{let m=0,w=-1;const A=P[a],B=P[b%n],l=afst(A,B)||1e-6;for(let i=a+1;i<b;i++){const d=l<1?afst(P[i],A):Math.abs((B[0]-A[0])*(P[i][1]-A[1])-(B[1]-A[1])*(P[i][0]-A[0]))/l;if(d>m){m=d;w=i;}}if(m>.6){houd.add(w);rdp(a,w);rdp(w,b);}};const h=Math.round(n/2);houd.add(h);rdp(0,h);rdp(h,n);
  const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,hh=Math.max(...ys)-y0;
  const lijst=[...houd].sort((a,b)=>a-b).map(i=>[Math.round(P[i][0]-x0),Math.round(P[i][1]-y0)]);
  uit.push("  "+id+":{km:"+(m/1000)+",b:"+Math.round(w)+",h:"+Math.round(hh)+",zij:"+zij+",p:["+lijst.map(q=>q.join()).join(', ')+"]},");
  const ox=(nr%6)*2700+100,oy=Math.floor(nr/6)*2900+200,pad=A=>A.map((q,i)=>(i?'L':'M')+(q[0]-x0+ox).toFixed(0)+' '+(q[1]-y0+oy).toFixed(0)).join('')+'Z',pt=s=>P[(s/STAP+n)%n];
  teken.push('<path d="'+pad(P)+'" fill="none" stroke="#444" stroke-width="36"/><path d="'+pad(P0)+'" fill="none" stroke="#e33" stroke-width="5"/><path d="M'+[0,60,120].map(s=>(pt(s)[0]-x0+ox)+' '+(pt(s)[1]-y0+oy)).join('L')+'" fill="none" stroke="#0a5" stroke-width="40"/><text x="'+ox+'" y="'+(oy-60)+'" font-size="120">'+id+' '+Math.round(w)+'x'+Math.round(hh)+'</text>');
});
fs.writeFileSync(path.join(__dirname,'../games/racebaas/circuitlijnen.js'),`// Racebaas: de lijnen van de echte Formule 1-circuits, gemaakt met tools/racebaas-circuits.js. Niet met de hand aanpassen.
// Bron: https://github.com/bacinger/f1-circuits, Copyright (c) 2019-2025 Tomislav Bacinger, MIT-licentie (zie circuitlijnen.LICENSE.txt).
// km: echte lengte, b en h: breedte en hoogte in het spel, zij: pits links (1) of rechts (-1) van de rijrichting, p: punten x,y vanaf de streep, met het noorden boven.
const LIJNEN={
${uit.join('\n')}
};
`);
if(svg)fs.writeFileSync(svg,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16300 11700" width="1630" height="1170"><rect width="16300" height="11700" fill="#fff"/>'+teken.join('')+'</svg>');
