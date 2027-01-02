/* Scheldeschipper: varen en aanmeren, zonder beeld. Werkt ook in node (global.window=global).
   KM.varen.maak({haven,boot,schade,zaad,uitdaging}) -> H      uitdaging: er ligt een schip voor anker op de vaarlijn (H.anker), als er ruimte is
   H.stap(dt)      laat de tijd lopen; zet vooraf H.stuur (-1 links .. 1 rechts) en H.gas (-1 .. 1)
   H.boot          {x,z,hoek,v,L,B,draai,gier}   v = vaart vooruit in m/s, hoek 0 = boeg naar +x, positief is linksom
   H.kade          {x,z,L,B,hoek,nr,nx,nz}       het ligvak; (nx,nz) wijst van het water naar de kademuur
   H.obst          [{soort:'kade'|'steiger'|'schip'|'golfbreker'|'boei'|'bootje', x,z, en L,B,hoek of r, ...}]
   H.klaar         false of 'aangemeerd';  H.klappen=[{kracht 0..1,x,z,soort,t}];  H.schade = erbij in deze haven
   H.knopen        voor de snelheidsmeter;  H.hulplijn=[{x,z}..] van de boot naar het vak
   H.tros          0..1: hoe hard de trossen trekken;  H.meer = 0..1 hoe ver het vastleggen is
   H.sleepboot()   de sleepboot brengt je naar de kade (daarna vanzelf klaar)
   H.toestand()    wat er nu scheelt: 'varen' | 'tevlug' | 'scheef' | 'vast' (voor een korte tip)
   H.U             maat van het speelveld: alles schaalt mee met de boot;  H.veld={x0,x1,z0,z1} */
(function(){ 'use strict';
const KM=window.KM=window.KM||{};
const cos=Math.cos,sin=Math.sin,PI=Math.PI,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot;
const klem=(v,a,b)=>v<a?a:v>b?b:v;
const rond=a=>{a=(a+PI)%(2*PI);return (a<0?a+2*PI:a)-PI;};
function toeval(z){let s=(Math.floor(abs(z||1))%2147483646)+1;s=(s*48271)%2147483647;return(a,b)=>{s=(s*48271)%2147483647;const v=s/2147483647;return b===undefined?v*(a===undefined?1:a):a+v*(b-a);};}

// ---- vormen: punten in meter, met de klok mee gezien van boven ----
const ROMP=[[-.5,-.4],[-.44,-.5],[.18,-.5],[.38,-.32],[.5,-.03],[.5,.03],[.38,.32],[.18,.5],[-.44,.5],[-.5,.4]];
const VAK=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
function hoekpunten(o,uit){
  const V=o.romp?ROMP:VAK,c=cos(o.hoek),s=sin(o.hoek);uit=uit||[];
  for(let i=0;i<V.length;i++){const a=V[i][0]*o.L,b=V[i][1]*o.B,p=uit[i]||(uit[i]=[0,0]);p[0]=o.x+a*c+b*s;p[1]=o.z-a*s+b*c;}
  return uit;
}
// Overlappen twee bolle vormen? Geeft de kortste weg eruit (voor A) en het raakpunt.
function botsing(A,B){
  let best=1e9,nx=0,nz=0;
  for(let k=0;k<2;k++){const P=k?B:A;
    for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];let ax=q[1]-p[1],az=p[0]-q[0];const l=hyp(ax,az);if(l<1e-9)continue;ax/=l;az/=l;
      let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
      for(let j=0;j<A.length;j++){const d=A[j][0]*ax+A[j][1]*az;if(d<a0)a0=d;if(d>a1)a1=d;}
      for(let j=0;j<B.length;j++){const d=B[j][0]*ax+B[j][1]*az;if(d<b0)b0=d;if(d>b1)b1=d;}
      const u=b1-a0,v=a1-b0;if(u<=0||v<=0)return null;
      if(u<best){best=u;nx=ax;nz=az;}if(v<best){best=v;nx=-ax;nz=-az;}
    }}
  // raakpunt: de hoeken van de ene vorm die in de andere steken
  let x=0,z=0,n=0;
  for(let j=0;j<A.length;j++)if(binnen(A[j],B)){x+=A[j][0];z+=A[j][1];n++;}
  for(let j=0;j<B.length;j++)if(binnen(B[j],A)){x+=B[j][0];z+=B[j][1];n++;}
  if(!n){let m=1e9;for(let j=0;j<A.length;j++){const d=A[j][0]*nx+A[j][1]*nz;if(d<m){m=d;x=A[j][0];z=A[j][1];}}n=1;}
  return{d:best,nx:nx,nz:nz,x:x/n,z:z/n};
}
function binnen(p,V){let c=false;for(let i=0,j=V.length-1;i<V.length;j=i++){const a=V[i],b=V[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function botsBol(A,o){   // vorm tegen een bol (boei, toren)
  let bx=0,bz=0,bd=1e9;const in_=binnen([o.x,o.z],A);
  for(let i=0;i<A.length;i++){const p=A[i],q=A[(i+1)%A.length],ex=q[0]-p[0],ez=q[1]-p[1],t=klem(((o.x-p[0])*ex+(o.z-p[1])*ez)/(ex*ex+ez*ez||1),0,1),x=p[0]+ex*t,z=p[1]+ez*t,d=hyp(o.x-x,o.z-z);if(d<bd){bd=d;bx=x;bz=z;}}
  if(!in_&&bd>=o.r)return null;
  let nx=bx-o.x,nz=bz-o.z;const l=hyp(nx,nz)||1;nx/=l;nz/=l;if(in_){nx=-nx;nz=-nz;}
  return{d:in_?o.r+bd:o.r-bd,nx:nx,nz:nz,x:bx,z:bz};
}

/* ---- elf haveninrichtingen, een per haven (data.js: indeling) ----
   baken: het herkenbare bouwwerk van de haven, op het land (haven3d.js en haven2d.js tekenen het).
   oever:1 = een groene oever in plaats van een kade.
   Maten in U (ongeveer een bootlengte); l en b zijn lengte en breedte van de eigen boot in U.
   De boot komt van onder (z groot) het beeld in. via: punten waar de hulplijn langs loopt. */
const muur=(x0,x1,z0,z1,o)=>Object.assign({soort:'kade',x:(x0+x1)/2,z:(z0+z1)/2,L:x1-x0,B:z1-z0,hoek:0},o);
const sb=b=>klem(b,.15,.27);   // breedte van de schepen die er al liggen
const KIER=.035;   // ruimte tussen romp en kade
const INDELING=[
function langeKade(l,b,R){   // 0: lange kade links, een schip verderop
  const kx=-1,z=0,top=z-1.85*l-.22,x=kx+KIER+b*.5;
  return{naam:'lange kade',baken:{x:kx-.5,z:z+l*.5+.3},vak:{x:x,z:z,hoek:PI/2,nx:-1,nz:0},start:{x:.45+R(-.1,.1),z:z+2.15+l*.2,hoek:PI/2+.1},
    via:[[.25,1.3],[-.5,.62]],
    obst:[muur(-3.4,kx,top-2,4.6,{hoofd:1}),muur(kx,3.4,top-2,top,{}),
      {soort:'schip',x:kx+KIER+sb(b)*.5,z:z-1.22*l-.05,L:l*.98,B:sb(b),hoek:PI/2},
      {soort:'steiger',x:1.05,z:top+.42,L:.16,B:.86,hoek:0,bootjes:-1},
      {soort:'golfbreker',x:1.62,z:.05,L:1.05,B:.26,hoek:.12,toren:-.44},
      {soort:'boei',x:-.42,z:1.72,r:.045,kleur:'groen'},{soort:'boei',x:1,z:1.1,r:.045,kleur:'rood'}]};},
function dwarsKade(l,b,R){   // 1: aanmeren aan de overkant, dwars op het vaarwater
  const kz=-1.05,lx=-1.35,z=kz+KIER+b*.5,x=.12;
  return{naam:'dwarse kade',baken:{x:x-.98,z:kz-.44},vak:{x:x,z:z,hoek:0,nx:0,nz:-1},start:{x:-.1+R(-.12,.12),z:1.95+l*.2,hoek:PI/2},
    via:[[-.5,1.0],[-.66,.1],[-.36,-.6+b*.2]],
    obst:[muur(-4,3.6,kz-2.4,kz,{hoofd:1}),muur(-4,lx,kz,4.4,{}),
      {soort:'schip',x:lx+KIER+sb(b)*.5,z:.62,L:.95,B:sb(b),hoek:-PI/2},
      {soort:'schip',x:x+l*.62+.52,z:kz+KIER+sb(b)*.47,L:.8,B:sb(b)*.94,hoek:PI},
      {soort:'golfbreker',x:1.75,z:.35,L:1.3,B:.26,hoek:-.2,toren:-.45},
      {soort:'boei',x:.62,z:1.0,r:.045,kleur:'rood'},{soort:'boei',x:-.85,z:1.75,r:.045,kleur:'groen'}]};},
function insteek(l,b,R){   // 2: een smalle insteekhaven in
  const kx=-.62,br=b*2.9+.3,pz=.35,z=pz-l*.5-.42,top=z-l*.5-.3,x=kx+KIER+b*.5;
  return{naam:'insteekhaven',baken:{x:kx-.58,z:z-.05},vak:{x:x,z:z,hoek:PI/2,nx:-1,nz:0},start:{x:.75+R(-.1,.1),z:2.2+l*.2,hoek:PI/2+.25},
    via:[[.35,1.45],[kx+br*.5+.03,pz+.3],[kx+br*.42,z+l*.35]],
    obst:[muur(-3.6,kx,top-2,pz+.05,{hoofd:1}),muur(kx,3.6,top-2,top,{}),
      {soort:'kade',x:kx+br+.2,z:(top+pz)/2,L:.4,B:pz-top,hoek:0,pier:1},
      {soort:'schip',x:kx+br+.4+KIER+sb(b)*.5,z:(top+pz)/2+.02,L:min(1,pz-top-.15),B:sb(b),hoek:PI/2},
      muur(-3.6,-1.5,pz+.05,4.4,{}),
      {soort:'steiger',x:-1.28,z:1.35,L:.44,B:.14,hoek:0,bootjes:1},
      {soort:'golfbreker',x:1.95,z:1.25,L:1.1,B:.26,hoek:.15,toren:-.42},
      {soort:'boei',x:kx-.12,z:pz+.72,r:.045,kleur:'groen'},{soort:'boei',x:kx+br+.42,z:pz+.45,r:.045,kleur:'rood'}]};},
function golfbreker(l,b,R){   // 3: eerst door de opening in de golfbreker
  const kx=1.12,z=-.55,x=kx-KIER-b*.5,top=z-1.75*l-.2,g=-.3,w=.54+b*.45,gz=1.25;
  return{naam:'achter de golfbreker',baken:{x:kx+.5,z:z+l*.5+.3},vak:{x:x,z:z,hoek:PI/2,nx:1,nz:0},start:{x:.1+R(-.1,.1),z:2.45+l*.2,hoek:PI/2+.08},
    via:[[g,gz+.15],[g+.16,.55],[.62,.02]],
    obst:[muur(kx,3.6,top-2,4.6,{hoofd:1}),muur(-3.6,kx,top-2,top,{}),
      {soort:'schip',x:kx-KIER-sb(b)*.5,z:z-1.2*l-.05,L:l*.95,B:sb(b),hoek:-PI/2},
      {soort:'golfbreker',x:(g-w-2.2)/2,z:gz,L:g-w+2.2,B:.24,hoek:0,toren:.46},
      {soort:'golfbreker',x:(g+w+kx)/2,z:gz,L:kx-g-w,B:.24,hoek:0,licht:-.42},
      {soort:'steiger',x:-1.2,z:top+.45,L:.16,B:.9,hoek:0,bootjes:1},
      {soort:'boei',x:g-w+.02,z:gz+.62,r:.045,kleur:'groen'},{soort:'boei',x:g+w-.02,z:gz+.62,r:.045,kleur:'rood'}]};},
function tussenTwee(l,b,R){   // 4: in een gat tussen twee schepen
  const kx=-1.02,z=-.15,x=kx+KIER+b*.5,top=z-1.9*l-.3,g=l*.5+.2;
  return{naam:'tussen twee schepen',baken:{x:kx-.5,z:z+l*.5+.34},vak:{x:x,z:z,hoek:PI/2,nx:-1,nz:0},start:{x:.5+R(-.1,.1),z:2.2+l*.2,hoek:PI/2},
    via:[[.2,1.2],[x+b*1.1+.2,.45]],
    obst:[muur(-3.5,kx,top-2,4.6,{hoofd:1}),muur(kx,3.5,top-2,top,{}),
      {soort:'schip',x:kx+KIER+sb(b)*.47,z:z-g-l*.5,L:l,B:sb(b)*.94,hoek:PI/2},{soort:'schip',x:kx+KIER+sb(b)*.45,z:z+g+.42,L:.84,B:sb(b)*.9,hoek:PI/2},
      {soort:'kade',x:1.28,z:-.75,L:.42,B:1.5,hoek:0,pier:1},{soort:'schip',x:1.07-KIER-sb(b)*.47,z:-.72,L:1,B:sb(b)*.94,hoek:-PI/2},
      {soort:'steiger',x:1.28,z:.5,L:.14,B:.8,hoek:0,bootjes:1},
      {soort:'boei',x:.98,z:1.35,r:.045,kleur:'rood'},{soort:'boei',x:-.48,z:1.75,r:.045,kleur:'groen'}]};},
function rivier(l,b,R){   // 5: een rivier met de stad aan de ene kant, een groene oever aan de andere en een brug
  const kx=-.9,z=-.05,x=kx+KIER+b*.5,bz=z-l*.5-.62,ox=.98;
  return{naam:'aan de rivier',baken:{x:kx-.43,z:z+l*.5+.32},vak:{x:x,z:z,hoek:PI/2,nx:-1,nz:0},start:{x:.3+R(-.1,.1),z:2.1+l*.2,hoek:PI/2+.05},
    via:[[.2,1.25],[x+b*.9+.16,.55]],
    obst:[muur(-3.5,kx,-3.5,4.6,{hoofd:1}),muur(ox,3.5,-3.5,4.6,{oever:1}),
      {soort:'brug',x:(kx+ox)/2,z:bz,L:ox-kx,B:.17,hoek:0},
      {soort:'schip',x:ox-.05-sb(b)*.5,z:-.1,L:.9,B:sb(b),hoek:-PI/2},
      {soort:'steiger',x:kx+.1,z:1.72,L:.14,B:.8,hoek:0,bootjes:1},
      {soort:'boei',x:.8,z:1.3,r:.04,kleur:'rood'}]};},
function tongen(l,b,R){   // 6: een riviermond met landtongen, aanmeren diep in een havenbekken
  const kz=-1,x=-.42,z=kz+KIER+b*.5,lx=-1.4,tz=.66;
  return{naam:'tussen de landtongen',baken:{x:x-.8,z:kz-.46},vak:{x:x,z:z,hoek:PI,nx:0,nz:-1},start:{x:.95+R(-.1,.1),z:2.2+l*.2,hoek:PI/2},
    via:[[.92,1.15],[.82,.2],[.42,-.45+b*.2]],
    obst:[muur(-4,.5,kz-2.5,kz,{hoofd:1}),muur(-4,lx,kz,4.4,{}),{soort:'kade',x:(lx+.26)/2,z:tz+.21,L:.26-lx,B:.42,hoek:0,pier:1},
      muur(1.72,4,-3.5,4.6,{oever:1}),
      {soort:'schip',x:-.5,z:tz-KIER-sb(b)*.5,L:.95,B:sb(b),hoek:0},{soort:'schip',x:-.55,z:tz+.42+KIER+sb(b)*.5,L:1,B:sb(b),hoek:PI},
      {soort:'boei',x:.5,z:1.5,r:.045,kleur:'groen'},{soort:'boei',x:1.45,z:.9,r:.045,kleur:'rood'}]};},
function vingers(l,b,R){   // 7: brede pieren als vingers in de stroom
  const kx=.62,br=1.42+b,top=-1.35-l*.25,pz=.42,x=kx-KIER-b*.5,z=pz-l*.5-.2,lx=kx-br;
  return{naam:'tussen de pieren',baken:{x:kx+.36,z:pz-.27},vak:{x:x,z:z,hoek:PI/2,nx:1,nz:0},start:{x:-.35+R(-.1,.1),z:2.15+l*.2,hoek:PI/2-.1},
    via:[[-.2,1.25],[.02,pz+.22]],
    obst:[muur(-4,4,top-2,top,{}),{soort:'kade',x:kx+.36,z:(top+pz)/2,L:.72,B:pz-top,hoek:0,pier:1,hoofd:1},{soort:'kade',x:lx-.2,z:(top+pz-.2)/2,L:.4,B:pz-.2-top,hoek:0,pier:1},
      {soort:'schip',x:lx+KIER+sb(b)*.5,z:z-.05,L:min(1.05,l),B:sb(b),hoek:-PI/2},{soort:'schip',x:lx-.4-KIER-sb(b)*.5,z:z,L:.9,B:sb(b),hoek:PI/2},
      {soort:'steiger',x:kx+1.02,z:top+.5,L:.16,B:1,hoek:0,bootjes:1},
      {soort:'boei',x:lx+.1,z:pz+.5,r:.045,kleur:'groen'},{soort:'boei',x:kx+.1,z:pz+.55,r:.045,kleur:'rood'}]};},
function fjord(l,b,R){   // 8: een baai die smaller wordt, met een rotseilandje ervoor
  const kx=-.98,z=-.3,x=kx+KIER+b*.5,top=z-l*.5-.72;
  return{naam:'in de fjord',baken:{x:kx-.52,z:z-.02},vak:{x:x,z:z,hoek:PI/2,nx:-1,nz:0},start:{x:-.15+R(-.1,.1),z:2.35+l*.2,hoek:PI/2},
    via:[[-.35,1.6],[-.42,.85],[x+b*.8+.14,.35]],
    obst:[muur(-4,kx,top-2,.95,{hoofd:1}),muur(-4,-1.55,.95,4.6,{oever:1}),muur(kx,4,top-2,top,{}),muur(.92,4,top,.35,{oever:1}),muur(1.5,4,.35,4.6,{oever:1}),
      {soort:'golfbreker',x:.62,z:1.18,L:.62,B:.42,hoek:.5},{soort:'golfbreker',x:1,z:.66,L:.3,B:.24,hoek:-.4},
      {soort:'steiger',x:.25,z:top+.3,L:.16,B:.6,hoek:0,bootjes:1},{soort:'steiger',x:-.2,z:top+.3,L:.16,B:.6,hoek:0,bootjes:-1},
      {soort:'boei',x:.12,z:1.5,r:.045,kleur:'rood'},{soort:'boei',x:-1.15,z:1.45,r:.045,kleur:'groen'}]};},
function bocht(l,b,R){   // 9: de bocht van de rivier om, onder de hoge brug aanmeren
  const kz=.72,hx=-.3,x=hx-l*.5-.6,z=kz-KIER-b*.5,top=-1.25;
  return{naam:'om de bocht',baken:{x:x-l*.5-.1,z:(kz+top)/2,tot:kz-top},vak:{x:x,z:z,hoek:PI,nx:0,nz:1},start:{x:.72+R(-.1,.1),z:2.25+l*.2,hoek:PI/2},
    via:[[.8,1.2],[.72,.55],[.35,.1],[-.15,z-b*.5-.05]],
    obst:[muur(-4,hx,kz,4.6,{hoofd:1}),muur(-4,4,top-2.3,top,{}),muur(1.5,4,top,4.6,{oever:1}),
      {soort:'schip',x:-.5,z:top+KIER+sb(b)*.5,L:1,B:sb(b),hoek:0},{soort:'schip',x:1.5-.05-sb(b)*.5,z:-.3,L:.85,B:sb(b),hoek:PI/2},
      {soort:'boei',x:.14,z:1.75,r:.045,kleur:'groen'},{soort:'boei',x:1.3,z:1.35,r:.045,kleur:'rood'}]};},
function haak(l,b,R){   // 10: om de kop van een lange golfbreker heen, dan de haven in
  const kx=-1.2,top=-1.5-l*.4,gz=1.4,x=kx+KIER+b*.5,z=-.62;
  return{naam:'om de havendam',baken:{x:kx-.43,z:z+l*.5+.32},vak:{x:x,z:z,hoek:PI/2,nx:-1,nz:0},start:{x:.72+R(-.1,.1),z:2.6+l*.2,hoek:PI/2},
    via:[[.74,1.65],[.55,1],[-.1,.5],[x+b*.9+.22,.12]],
    obst:[muur(-4,kx,top-2,4.6,{hoofd:1}),muur(kx,4,top-2,top,{}),
      {soort:'golfbreker',x:(kx+.28)/2,z:gz,L:.28-kx,B:.25,hoek:0,toren:.45},{soort:'golfbreker',x:1.75,z:.95,L:1.1,B:.25,hoek:PI/2+.15},
      {soort:'schip',x:.2,z:top+KIER+sb(b)*.5,L:1,B:sb(b),hoek:0},{soort:'steiger',x:1.15,z:top+.42,L:.16,B:.84,hoek:0,bootjes:-1},
      {soort:'boei',x:.4,z:gz+.45,r:.045,kleur:'groen'},{soort:'boei',x:1.25,z:gz+.35,r:.045,kleur:'rood'}]};}
];

// vloeiende lijn door punten, met gelijke tussenstappen
function vloeiend(P,stap){
  const fijn=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];
    for(let k=0;k<10;k++){const t=k/10,t2=t*t,t3=t2*t;fijn.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)));}}
  fijn.push(P[P.length-1]);
  const uit=[];let rest=0;
  for(let i=1;i<fijn.length;i++){const a=fijn[i-1],b=fijn[i],d=hyp(b[0]-a[0],b[1]-a[1]);let s=rest;while(s<d){uit.push({x:a[0]+(b[0]-a[0])*s/d,z:a[1]+(b[1]-a[1])*s/d});s+=stap;}rest=s-d;}
  uit.push({x:P[P.length-1][0],z:P[P.length-1][1]});return uit;
}

/* Een schip voor anker, midden op de vaarlijn. Zoekt plekken waar de boot er met ruime marge langs kan, met een hulplijn eromheen.
   Een proefstuurman vaart de beste plekken eerst zelf: enkel een plek waar die vlot en zonder schade langs geraakt, telt (proef).
   Geeft {schip,via}, of null als het in deze haven met deze boot te krap is. */
function voorAnker(st,via,H,U,L,B,zaad,proef){
  const k=H.kade,R=toeval(zaad*31+7),W=vloeiend([st].concat(via,[[k.x,k.z]]),.05*U),n=W.length-1,romp=[],kant0=R()<.5?-1:1,alle=[];
  const open=(P,ob)=>{   // vaart een boot met extra ruimte opzij vrij over deze lijn? De laatste meters bij de kade tellen niet mee
    const V=vloeiend(P,.07*U);return ruim=>{for(let i=1;i<V.length-1;i++){const p=V[i];if(hyp(p.x-k.x,p.z-k.z)<.6*U)return true;if(abs(p.x)>2*U)return false;
      const q={x:p.x,z:p.z,L:L*1.08,B:B+2*ruim*U,hoek:Math.atan2(-(V[i+1].z-V[i-1].z),V[i+1].x-V[i-1].x)};hoekpunten(q,romp);for(const e of ob)if(e.r?botsBol(romp,e):botsing(romp,e.p))return false;}return true;};};
  for(let i=0;i<=n;i++){
    const p=W[i],rest=(n-i)*.05,af=i*.05;if(af<.95||rest<1||hyp(p.x-k.x,p.z-k.z)<.9*U)continue;
    const e=W[i+1],d=W[i-1],r=Math.atan2(-(e.z-d.z),e.x-d.x);
    for(const draai of[.3,-.3]){const s={soort:'schip',anker:1,x:p.x,z:p.z,L:.38*U,B:.11*U,hoek:rond(r+draai+(kant0>0?0:PI)),romp:true,id:H.obst.length};s.p=hoekpunten(s);
      // zelf moet het schip ook vrij liggen
      const wijd=hoekpunten({x:s.x,z:s.z,L:s.L+.1*U,B:s.B+.1*U,hoek:s.hoek});if(H.obst.some(q=>q.r?botsBol(wijd,q):botsing(wijd,q.p)))continue;
      for(const kant of[1,-1])for(const uit of[.2,.27]){const m=s.B*.5+B*.5+uit*U,w=[p.x+Math.sin(r)*m*kant,p.z+cos(r)*m*kant];
        const nieuw=via.filter(v=>hyp(v[0]-p.x,v[1]-p.z)>.5*U),j=nieuw.filter(v=>{let b=0,bd=1e9;for(let q=0;q<=n;q++){const a=hyp(W[q].x-v[0],W[q].z-v[1]);if(a<bd){bd=a;b=q;}}return b<i;}).length;nieuw.splice(j,0,w);
        const vrij=open([st].concat(nieuw,[[k.x,k.z]]),H.obst.concat([s]));let ruim=0;for(const g of[.07,.1,.13])if(vrij(g))ruim=g;else break;
        if(!ruim)continue;const score=ruim+min(rest,1.6)*.06+R(.03);alle.push({score:score,schip:s,via:nieuw});}}}
  alle.sort((a,b)=>b.score-a.score);
  // probeer plekken die echt van elkaar verschillen
  const gehad=[];for(const q of alle){if(gehad.length>=8)break;const c=q.via,zelfde=gehad.some(g=>hyp(g.schip.x-q.schip.x,g.schip.z-q.schip.z)<.12*U&&g.kant===(c.length+'/'+Math.round(c.reduce((t,v)=>t+v[0]/U,0)*2)));if(zelfde)continue;
    q.kant=c.length+'/'+Math.round(c.reduce((t,v)=>t+v[0]/U,0)*2);gehad.push(q);if(proef(q))return q;}
  return null;
}
// de proefstuurman: volgt de hulplijn, niet slimmer dan een speler
function proefvaart(H){
  const b=H.boot,k=H.kade;let n=0;
  while(!H.klaar&&H.tijd<75){const W=H.hulplijn,d=hyp(k.x-b.x,k.z-b.z)/H.U,doel=W[min(W.length-1,4)]||k;let w=Math.atan2(-(doel.z-b.z),doel.x-b.x);const a=rond(k.hoek-b.hoek);if(d<.35)w=abs(a)>1.57?k.hoek+PI:k.hoek;
    const v=rond(w-b.hoek);H.stuur=abs(v)<.05?0:klem(-v*2.5,-1,1);H.gas=d>.9?.6:d>.33?.3:H.knopen>1.2?-.4:0;if(d<.33&&H.knopen<.25&&!H.tros)H.gas=abs(a)>.6&&abs(a)<2.5?-.4:.3;
    H.stap(.1);if(H.schade>1||H.anker.geraakt!==undefined||++n>800)return false;}
  return !!H.klaar;
}

function maak(o){
  const hv=o.haven||{},bt=o.boot||{},L=bt.L||40,B=bt.B||9,R=toeval(o.zaad===undefined?7:o.zaad);
  const gasK=bt.gas===undefined?5:bt.gas,draaiK=bt.draai===undefined?5:bt.draai,oud=klem((o.schade||0)/100,0,1);
  const U=max(Math.sqrt(5*L*B),L*.85),l=L/U,b=B/U;
  const nr=klem(hv.indeling||0,0,INDELING.length-1)|0,I=INDELING[nr](l,b,R),sp=(hv.spiegel||1)<0?-1:1;R();   // sp: spiegelen, voor elke haven altijd hetzelfde
  const draaiOm=h=>sp<0?rond(PI-h):h;
  const H={U:U,indeling:nr,inrichting:I.naam,spiegel:sp,haven:hv,stuur:0,gas:0,klaar:false,klappen:[],schade:0,tijd:0,tros:0,meer:0,knopen:0,roer:0,sleept:false,hulplijn:[]};
  H.kade={x:I.vak.x*U*sp,z:I.vak.z*U,L:L*1.2+.06*U,B:B*1.18+.03*U,hoek:draaiOm(I.vak.hoek),nr:hv.kade||1+Math.floor(R(9)),nx:I.vak.nx*sp,nz:I.vak.nz};
  H.zaadje=Math.floor(R(1000));if(I.baken)H.baken={soort:hv.baken,x:I.baken.x*U*sp,z:I.baken.z*U,tot:(I.baken.tot||0)*U};
  // plezierbootjes langs een steiger zijn echte hindernissen
  const ob=[];for(const q of I.obst){ob.push(q);if(q.bootjes){const lang=q.B>q.L,len=max(q.L,q.B),n=Math.floor(len/.22),kort=min(q.L,q.B);for(let i=0;i<n;i++){const a=(i+.5)/n*len-len/2,c=q.bootjes*(kort/2+.125);ob.push({soort:'bootje',x:q.x+(lang?c:a),z:q.z+(lang?a:c),L:.19,B:.075,hoek:lang?(q.bootjes>0?0:PI):(q.bootjes>0?-PI/2:PI/2),nr:i});}}}
  H.obst=ob.map((q,i)=>{const e=Object.assign({},q);e.id=i;e.x*=U*sp;e.z*=U;
    if(e.r!==undefined)e.r*=U;else{e.L*=U;e.B*=U;e.hoek=e.soort==='schip'||e.soort==='bootje'?draaiOm(e.hoek):e.hoek*sp;}
    if(sp<0){if(e.toren)e.toren=-e.toren;if(e.licht)e.licht=-e.licht;if(e.bootjes&&e.B>e.L)e.bootjes=-e.bootjes;}
    e.romp=e.soort==='schip'||e.soort==='bootje';if(e.r===undefined)e.p=hoekpunten(e);return e;});
  const via=I.via.map(p=>[p[0]*U*sp,p[1]*U]);
  let s0=I.start;
  if(o.uitdaging){const ver=Object.assign({},s0,{z:s0.z+.45}),q=o.uitdaging.schip?o.uitdaging:voorAnker([ver.x*U*sp,ver.z*U],via,H,U,L,B,o.zaad||1,p=>proefvaart(maak(Object.assign({},o,{uitdaging:p}))));
    if(q){s0=ver;via.length=0;for(const v of q.via)via.push(v);H.anker=Object.assign({},q.schip);H.obst.push(H.anker);}}   // wat verder beginnen: meer tijd om te kijken
  const boot=H.boot={x:s0.x*U*sp,z:s0.z*U,hoek:draaiOm(s0.hoek),v:0,dwars:0,gier:0,L:L,B:B,romp:true,id:bt.id};
  H.start={x:boot.x,z:boot.z,hoek:boot.hoek};
  H.veld={x0:-2.3*U,x1:2.3*U,z0:-3.6*U,z1:(s0.z+.75)*U};

  // ---- hoe deze boot vaart ----
  const top=H.top=U*(.17+.0095*gasK),tau=4.3-.3*gasK,straal=L*(1.02-.052*draaiK),roerTijd=(.75-.045*draaiK)*(1+oud*1.1),
    gierTijd=(1.25-.085*draaiK)*(1+oud*.5),glij=1.9-.12*draaiK,punt=L*.2,traag=L*L/9;
  let vx=cos(boot.hoek)*top*.45,vz=-sin(boot.hoek)*top*.45,w=0,viaNr=0,lijnT=0,klapT=-9,hp=[],sl=null;
  const meter=min(9,4+(bt.knopen||10)*.22);   // knopen op de meter bij vol vooruit in de haven

  function inVak(){   // stand tegenover het ligvak: langs, dwars en scheef
    const k=H.kade,dx=k.x-boot.x,dz=k.z-boot.z,c=cos(k.hoek),s=sin(k.hoek);
    let a=rond(k.hoek-boot.hoek);if(abs(a)>PI/2)a=rond(a+PI);
    return{langs:dx*c-dz*s,dwars:dx*s+dz*c,scheef:a};
  }
  H.inVak=inVak;
  function lijn(){
    const k=H.kade;
    // voorbij een tussenpunt? dan telt het niet meer mee
    while(viaNr<via.length){const p=via[viaNr],q=via[viaNr+1]||[k.x,k.z],dx=q[0]-p[0],dz=q[1]-p[1],d=hyp(dx,dz)||1,voorbij=((boot.x-p[0])*dx+(boot.z-p[1])*dz)/d;
      if(hyp(boot.x-p[0],boot.z-p[1])<.3*U||(voorbij>0&&hyp(boot.x-p[0],boot.z-p[1])<.9*U))viaNr++;else break;}
    const P=[[boot.x+cos(boot.hoek)*L*.5,boot.z-sin(boot.hoek)*L*.5]];
    for(let i=viaNr;i<via.length;i++)if(hyp(via[i][0]-P[0][0],via[i][1]-P[0][1])>.22*U)P.push(via[i]);
    P.push([k.x,k.z]);H.viaNr=viaNr;
    H.hulplijn=vloeiend(P,.13*U);
  }
  function klap(kracht,q,o2){
    H.klappen.push({kracht:kracht,x:q.x,z:q.z,soort:o2.soort,t:H.tijd});if(H.klappen.length>20)H.klappen.shift();
    const f=o2.soort==='boei'?.3:o2.soort==='golfbreker'?1.25:1;
    H.schade=min(40,H.schade+22*Math.pow(kracht,1.35)*f);o2.geraakt=H.tijd;
  }
  function raak(q,o2){   // uit elkaar duwen en terugkaatsen
    boot.x+=q.nx*q.d;boot.z+=q.nz*q.d;
    const dx=q.x-boot.x,dz=q.z-boot.z,arm=dz*q.nx-dx*q.nz,vn=vx*q.nx+vz*q.nz+w*arm;
    if(vn<0){
      const J=-(1+.22)*vn/(1+arm*arm/traag),kracht=min(1,-vn/top);
      vx+=J*q.nx;vz+=J*q.nz;w+=J*arm/traag;
      // zachtjes tegen de stootkussens is geen schade
      if(kracht>(o2.soort==='kade'||o2.soort==='steiger'?.17:.1)&&H.tijd-klapT>.45){klapT=H.tijd;klap(kracht,q,o2);}
      const tx=-q.nz,tz=q.nx,vt=vx*tx+vz*tz;vx-=tx*vt*.03;vz-=tz*vt*.03;   // wat wrijving
    }
    vx+=q.nx*top*.01;vz+=q.nz*top*.01;   // nooit blijven plakken
  }
  function stapje(dt){
    H.tijd+=dt;
    if(sl){sleepStap(dt);return;}
    const gas=klem(H.gas||0,-1,1),st=klem(H.stuur||0,-1,1);
    H.roer+=klem(st-H.roer,-dt/roerTijd,dt/roerTijd);
    const c=cos(boot.hoek),s=sin(boot.hoek);let u=vx*c-vz*s,d=vx*s+vz*c;
    // vooruit: de schroef werkt naar de gekozen vaart toe, zonder gas loopt de boot traag uit
    const doel=gas*top;
    if(abs(gas)>.02){const rem=u*gas<0?.75:1;u+=(doel-u)*(1-Math.exp(-dt/(tau*rem)));}else u*=Math.exp(-dt/(tau*1.5));
    d*=Math.exp(-dt/glij);   // zijwaarts glijden sterft langzaam uit
    vx=u*c+d*s;vz=-u*s+d*c;
    // roer: werkt met vaart; gas vooruit duwt ook wat water langs het roer
    const vf=klem(u/top,-1,1),kr=vf*(1.55-.55*abs(vf))+(gas>0&&vf<.35?gas*.22:0);
    w+=(-H.roer*kr*top/straal-w)*(1-Math.exp(-dt/gierTijd));
    boot.hoek=rond(boot.hoek+w*dt);
    // draaien om een punt voor het midden: de achtersteven zwaait uit
    const p=punt*klem(u/top*2,-1,1);
    boot.x+=(vx+s*p*w)*dt;boot.z+=(vz+c*p*w)*dt;
    trossen(dt,gas,u);
    for(let n=0;n<3;n++){let vrij=true;
      for(let i=0;i<H.obst.length;i++){const q=H.obst[i],m=(L+(q.r?q.r*2:q.L+q.B))*.5;
        if(abs(q.x-boot.x)>m+1||abs(q.z-boot.z)>m+1)continue;
        hoekpunten(boot,hp);const r=q.r?botsBol(hp,q):botsing(hp,q.p);if(r&&r.d>1e-5){raak(r,q);vrij=false;}}
      if(vrij)break;}
    // rand van het veld: een zachte stroming terug
    const v=H.veld;if(boot.x<v.x0)vx+=(v.x0-boot.x)*dt;if(boot.x>v.x1)vx+=(v.x1-boot.x)*dt;
    if(boot.z>v.z1)vz+=(v.z1-boot.z)*1.5*dt;
    boot.x=klem(boot.x,v.x0-U*.3,v.x1+U*.3);boot.z=klem(boot.z,v.z0,v.z1+U*.3);
    meten();
  }
  function meten(){
    const c=cos(boot.hoek),s=sin(boot.hoek);boot.v=vx*c-vz*s;boot.dwars=vx*s+vz*c;boot.gier=w;H.knopen=abs(boot.v)/top*meter;
  }
  /* De laatste meters: ligt de boot naast het vak en gaat ze traag, dan trekken de trossen ze naar de kade. */
  function trossen(dt,gas,u){
    const k=H.kade,q=inVak(),a=abs(q.scheef),snel=hyp(vx,vz)/top;
    const dicht=abs(q.langs)<L*.3+.05*U&&abs(q.dwars)<B*1.5+.13*U&&a<.5;
    const wil=dicht&&snel<.5&&abs(gas)<.45?1:0;
    H.tros+=klem(wil-H.tros,-dt*2,dt*1.6);
    if(H.tros>0&&wil){
      const c=cos(k.hoek),s=sin(k.hoek),t=H.tros,rem=Math.exp(-dt*1.5*t);vx*=rem;vz*=rem;w*=Math.exp(-dt*2*t);
      const fl=klem(q.langs/(L*.3),-1,1)*top*.14*t,fd=klem(q.dwars/(B*.7),-1,1)*top*.17*t;
      boot.x+=(fl*c+fd*s)*dt;boot.z+=(-fl*s+fd*c)*dt;
      boot.hoek=rond(boot.hoek+klem(q.scheef*1.4,-.25,.25)*t*dt);
    }
    const goed=abs(q.langs)<L*.14+.03*U&&abs(q.dwars)<B*.24+.02*U&&a<.1&&snel<.12&&abs(gas)<.45;
    H.meer=goed?min(1,H.meer+dt):max(0,H.meer-dt*2);
    if(H.meer>=1){H.klaar='aangemeerd';vx=vz=w=0;H.tros=1;}
  }
  // ---- sleepboot: volgt de hulplijn, zonder schade ----
  H.sleepboot=()=>{
    if(H.klaar||sl)return;viaNr=max(0,viaNr);lijn();
    const k=H.kade,c=cos(boot.hoek),s=sin(boot.hoek),P=[[boot.x,boot.z]];for(let i=viaNr;i<via.length;i++)P.push(via[i]);
    let kh=k.hoek;const q=P[P.length-1];void q;if(abs(rond(kh-boot.hoek))>PI*.75&&!via.length)kh=rond(kh+PI);
    P.push([k.x-k.nx*B*.9-cos(kh)*L*.12,k.z-k.nz*B*.9+sin(kh)*L*.12]);P.push([k.x,k.z]);void c;void s;
    const W=vloeiend(P,.04*U);sl={W:W,s:0,kh:kh,v:max(0,boot.v)};H.sleept=true;vx=vz=w=0;
  };
  function sleepStap(dt){
    const W=sl.W,n=W.length-1,rest=(n-sl.s)*.04*U;
    sl.v+=(min(top*1.15,rest*.9+top*.05)-sl.v)*(1-Math.exp(-dt*1.6));
    sl.s=min(n,sl.s+sl.v*dt/(.04*U));
    const i=min(n-1,Math.floor(sl.s)),f=sl.s-i,a=W[i],b2=W[i+1],e=W[min(n,i+5)];
    const nx=a.x+(b2.x-a.x)*f,nz=a.z+(b2.z-a.z)*f;
    const dichtbij=klem(1-rest/(.75*U),0,1),langsLijn=Math.atan2(-(e.z-nz),e.x-nx),wil=rest<.02*U?sl.kh:rond(langsLijn+rond(sl.kh-langsLijn)*dichtbij);
    const dh=rond(wil-boot.hoek);boot.gier=klem(dh*2.4,-.9,.9);boot.hoek=rond(boot.hoek+boot.gier*dt);
    boot.x=nx;boot.z=nz;boot.v=sl.v;boot.dwars=0;H.knopen=sl.v/top*meter;
    if(rest<.01*U&&abs(dh)<.01){boot.v=0;boot.gier=0;H.knopen=0;H.sleept=false;H.klaar='aangemeerd';H.metSleepboot=true;H.meer=1;sl=null;}
  }
  H.toestand=()=>{const q=inVak();if(H.klaar||H.meer>0)return'vast';
    if(abs(q.langs)<L*.4&&abs(q.dwars)<B*1.5+.13*U){if(hyp(vx,vz)/top>.5)return'tevlug';if(abs(q.scheef)>.5)return'scheef';}return'varen';};
  H.stap=dt=>{
    if(H.klaar){const k=H.kade,q=inVak(),f=1-Math.exp(-(dt||0)*1.6);boot.x+=(k.x-boot.x)*f;boot.z+=(k.z-boot.z)*f;boot.hoek=rond(boot.hoek+q.scheef*f);return;}   // vast: de trossen leggen hem netjes in het midden
    dt=min(.25,dt||0);let n=max(1,Math.ceil(dt/.0125));const h=dt/n;
    for(let i=0;i<n&&!H.klaar;i++)stapje(h);
    lijnT-=dt;if(lijnT<=0){lijnT=.1;if(!H.sleept)lijn();}
  };
  meten();lijn();
  return H;
}
KM.varen={maak:maak,hoekpunten:hoekpunten,botsing:botsing,botsBol:botsBol,toeval:toeval,INDELINGEN:INDELING.map(f=>f.name)};
})();
