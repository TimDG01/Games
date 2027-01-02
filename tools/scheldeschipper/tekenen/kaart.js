// Zeeroutes en kustlijnen van Scheldeschipper, uit zeenet.js en Natural Earth (publiek domein).
//   node kaart.js            kijkt na of lijnen over land lopen en toont afstanden voor havens die nog niet in data.js staan
//   node kaart.js schrijf    zet die afstanden en routes ook in data.js
//   node kaart.js kust       maakt kaart.js (Europa) en wereld.js (verre havens) van het spel opnieuw
// Nodig: npm install world-atlas@2 (buiten de repo mag ook, zet dan NODE_PATH naar die node_modules).
// Rivieren (RIVIER_ROUTE, RIVIER_AFSTAND) zijn met de hand gezet in data.js: lengte van de lijn x 1,15.
const fs=require('fs'),path=require('path'),SPEL=path.join(__dirname,'../../../games/scheldeschipper/'),{HAVENS,PUNTEN,LIJNEN}=require('./zeenet.js'),doe=process.argv[2];
const RIVIERHAVENS=['duisburg','wetteren']; // geen zeehaven: nooit in AFSTAND
// ---- kustlijn uitpakken
const ringen=naam=>{const t=require('world-atlas/'+naam),{scale:[sx,sy],translate:[tx,ty]}=t.transform,bogen=t.arcs.map(a=>{let x=0,y=0;return a.map(p=>{x+=p[0];y+=p[1];return[x*sx+tx,y*sy+ty];});});
 // een ring over de datumgrens (Europa en Azie) eerst aaneen rekenen, anders ontbreekt het hele vasteland
 const ring=r=>{let u=[],o=0;r.forEach(i=>{const a=i<0?bogen[~i].slice().reverse():bogen[i];u=u.concat(u.length?a.slice(1):a);});
  u=u.map((q,i)=>{if(i){const d=q[0]-u[i-1][0];if(d>180)o-=360;else if(d<-180)o+=360;}return[q[0]+o,q[1]];});
  const gem=u.reduce((s,q)=>s+q[0],0)/u.length,sch=gem>180?-360:gem<-180?360:0;return u.slice(0,-1).map(q=>[q[0]+sch,q[1]]);};
 const R=[];t.objects.land.geometries.forEach(g=>(g.type==='Polygon'?[g.arcs]:g.arcs).forEach(p=>p.forEach(r=>R.push(ring(r)))));return R;};
// ---- afstanden
const RD=Math.PI/180,nm=(a,b)=>{const s=Math.sin((b[1]-a[1])*RD/2)**2+Math.cos(a[1]*RD)*Math.cos(b[1]*RD)*Math.sin((b[0]-a[0])*RD/2)**2;return 2*3440.065*Math.asin(Math.sqrt(s));};
const lengte=p=>p.slice(1).reduce((s,q,i)=>s+nm(p[i],q),0),X=Object.assign({},HAVENS,PUNTEN),G={};
for(const l of LIJNEN){const[a,b]=l.split('-');if(!X[a]||!X[b])throw 'onbekend punt in '+l;const d=nm(X[a],X[b]);(G[a]=G[a]||{})[b]=d;(G[b]=G[b]||{})[a]=d;}
const weg=(a,b)=>{const d={[a]:0},van={},open=new Set([a]),klaar=new Set();
 while(open.size){const k=[...open].sort((x,y)=>d[x]-d[y])[0];open.delete(k);klaar.add(k);if(k===b)break;if(k!==a&&HAVENS[k])continue;
  for(const n in G[k])if(!klaar.has(n)&&d[k]+G[k][n]<(n in d?d[n]:1e9)){d[n]=d[k]+G[k][n];van[n]=k;open.add(n);}}
 if(!(b in d))throw 'geen weg van '+a+' naar '+b;const r=[b];while(r[0]!==a)r.unshift(van[r[0]]);return r.map(k=>X[k]);};
// lange stukken volgen de bol: om de 500 zeemijl een punt
const bol=(a,b)=>{const v=p=>[Math.cos(p[1]*RD)*Math.cos(p[0]*RD),Math.cos(p[1]*RD)*Math.sin(p[0]*RD),Math.sin(p[1]*RD)],A=v(a),B=v(b),w=Math.acos(Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2])),n=Math.max(1,Math.round(nm(a,b)/500)),u=[];
 for(let i=1;i<n;i++){const f=i/n,s=Math.sin((1-f)*w)/Math.sin(w),t=Math.sin(f*w)/Math.sin(w),c=[0,1,2].map(k=>s*A[k]+t*B[k]);u.push([+(Math.atan2(c[1],c[0])/RD).toFixed(1),+(Math.asin(c[2])/RD).toFixed(1)]);}return u.concat([b]);};
const dicht=p=>p.slice(1).reduce((u,b,i)=>u.concat(bol(p[i],b)),[p[0]]);
// ---- kust van het spel
const knip=(r,as,g,m)=>{const u=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],A=(a[as]-g)*m>=0,B=(b[as]-g)*m>=0;
 if(A)u.push(a);if(A!==B){const t=(g-a[as])/(b[as]-a[as]);u.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return u;};
const dun=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p[p.length-1],c=Math.cos(a[1]*RD),dx=(b[0]-a[0])*c,dy=b[1]-a[1],l=Math.hypot(dx,dy);let m=-1,k=0; // Douglas-Peucker
 for(let i=1;i<p.length-1;i++){const x=(p[i][0]-a[0])*c,y=p[i][1]-a[1],d=l?Math.abs(x*dy-y*dx)/l:Math.hypot(x,y);if(d>m){m=d;k=i;}}
 return m<e?[a,b]:dun(p.slice(0,k+1),e).slice(0,-1).concat(dun(p.slice(k),e));};
const opp=r=>Math.abs(r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1];},0)/2);
// west, oost, zuid, noord; fijnheid in graden; kleinste eiland; cijfers na de komma
const kust=(L,[W,O,Z,N],E,min,d)=>{const uit=[];for(let r of L){r=knip(knip(knip(knip(r,0,W,1),0,O,-1),1,Z,1),1,N,-1);if(r.length<4||opp(r)<min)continue;const h=r.length>>1;
 let s=dun(r.slice(0,h+1),E).slice(0,-1).concat(dun(r.slice(h).concat([r[0]]),E).slice(0,-1)).map(p=>p.map(v=>+v.toFixed(d)));s=s.filter((p,i)=>!i||p[0]!==s[i-1][0]||p[1]!==s[i-1][1]);if(s.length>3)uit.push(s);}return uit;};
if(doe==='kust'){
 const schrijf=(f,t)=>{const oud=fs.readFileSync(SPEL+f,'utf8');fs.writeFileSync(SPEL+f,t);console.log(f,oud===t?'ongewijzigd':'nieuw: '+oud.length+' wordt '+t.length+' tekens');};
 schrijf('kaart.js',"/* Vereenvoudigde kustlijn: Natural Earth 1:10m (publiek domein, https://www.naturalearthdata.com). Gemaakt door tools/scheldeschipper/tekenen/kaart.js.\n   GEBIED = [west, oost, zuid, noord] in graden; LAND = ringen van [lengte, breedte]. */\n(function(){ 'use strict'; const KM=window.KM=window.KM||{};\nKM.kaart={GEBIED:[-15,33,30,76],LAND:"+JSON.stringify(kust(ringen('land-10m.json'),[-15,33,30,76],.03,.02,2))+"};\n})();\n");
 schrijf('wereld.js',"/* De wereldkaart voor de verre havens. Vereenvoudigde kustlijn: Natural Earth 1:50m (publiek domein, https://www.naturalearthdata.com), via world-atlas 2.0.2.\n   GEBIED = [west, zuid, oost, noord] dat je ziet; het land loopt er wat overheen. LAND = ringen van [lengte, breedte]. */\n(function(){ 'use strict'; const KM=window.KM=window.KM||{};\nKM.wereld={GEBIED:[-82,-43,130,71],LAND:"+JSON.stringify(kust(ringen('land-50m.json'),[-86,136,-44,74],.09,.12,1))+"};\n})();\n");
}else{
 global.window=global;require(SPEL+'data.js');const D=KM.data,A={},R={},ids=Object.keys(HAVENS).filter(h=>!RIVIERHAVENS.includes(h)).sort();let anders=0;
 D.HAVENS.forEach(h=>{if(!HAVENS[h.id])console.log('LET OP:',h.id,'staat in data.js maar niet in zeenet.js');});
 ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>{const k=a+'-'+b,w=weg(a,b),d=Math.round(lengte(w));if(D.AFSTAND[k]===undefined){A[k]=d;R[k]=dicht(w);}else if(Math.abs(D.AFSTAND[k]-d)>1){anders++;if(process.env.ALLES)console.log('anders',k,D.AFSTAND[k],d);}}));
 console.log('nieuwe paren',Object.keys(A).length,A,'bestaande paren met een andere afstand:',anders,'(blijven zoals ze zijn; ALLES=1 toont ze)');
 // over land? elke 2 zeemijl, op de lijnen van nieuwe havens, of met ALLES=1 op alle lijnen
 const nieuw=Object.keys(HAVENS).filter(h=>!D.HAVENS.some(x=>x.id===h)||Object.keys(A).some(k=>k.split('-').includes(h)&&!Object.keys(D.AFSTAND).some(q=>q.split('-').includes(h))));
 const vak=ringen('land-10m.json').map(r=>({r,a:Math.min(...r.map(p=>p[0])),b:Math.max(...r.map(p=>p[0])),c:Math.min(...r.map(p=>p[1])),d:Math.max(...r.map(p=>p[1]))}));
 const land=(x,y)=>vak.reduce((n,q)=>{if(x<=q.a||x>=q.b||y<=q.c||y>=q.d)return n;let c=false;const r=q.r;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c?!n:n;},false);
 LIJNEN.filter(l=>process.env.ALLES||l.split('-').some(p=>nieuw.includes(p)||nieuw.some(h=>G[h]&&G[h][p]))).forEach(l=>{const[a,b]=l.split('-'),p=dicht([X[a],X[b]]),f=[];p.slice(1).forEach((e,i)=>{const d=p[i],n=Math.ceil(nm(d,e)/2);for(let k=0;k<=n;k++){const x=d[0]+(e[0]-d[0])*k/n,y=d[1]+(e[1]-d[1])*k/n;if(land(x,y))f.push(x.toFixed(2)+','+y.toFixed(2));}});if(f.length)console.log('OVER LAND',l,f.length+' punten',f[0],f[f.length-1]);});
 if(doe==='schrijf'&&Object.keys(A).length){let d=fs.readFileSync(SPEL+'data.js','utf8');const erbij=(naam,o)=>{const k=d.indexOf('\n};',d.indexOf('D.'+naam+'={'));d=d.slice(0,k).replace(/,?$/,',\n')+Object.keys(o).map(x=>" '"+x+"':"+JSON.stringify(o[x])).join(',\n')+d.slice(k);};erbij('AFSTAND',A);erbij('ROUTE',R);fs.writeFileSync(SPEL+'data.js',d);console.log('geschreven in data.js');}
}
