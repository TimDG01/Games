// Gebruik: node tools/beestenboel-levels.js            controleert of alle levels van Beestenboel uit te spelen zijn
//          node tools/beestenboel-levels.js --kies     kiest de verdelingen opnieuw en schrijft LEVELKEUS in de game
// Per level worden POGINGEN verdelingen uitgespeeld door een nagebootste gewone speler zonder hulpjes. De keuze valt op de
// verdeling waarbij die speler het vaakst wint zoals doel(n) vraagt: eerst bijna altijd, later stilaan minder, elk 10e level het minst.
const fs=require('fs'),path=require('path'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const bestand=path.join(__dirname,'../games/beestenboel/index.html');
const html=fs.readFileSync(process.env.LOGICA||bestand,'utf8');
const L=new Function(html.split('/*LOGICA*/')[1].split('/*EINDE LOGICA*/')[0]+';return{LEVELS,rng,recept,verdeel,start,slim,tikDier,ruimOp,nodig,isDier,dicht,husselRij,stapelOp,POGINGEN}')();
const FOUT=.2;   // zo vaak tikt de nagebootste speler zomaar iets aan
/* Een gewone speler (met zoveel boosts op zak): pakt wat een kom vraagt, en kiest anders een soort die al in de rij ligt of een bel die bijna leeg is.
   Die kan bij de T.toon bellen waar het level op berekend is, en in de helft van de potjes bij nog eentje meer: zo klopt het
   met naspelen in het echte spel op een telefoon. */
function speelt(v,r,boosts=0){
  const T=L.start(v),zicht=T.toon+(r()<.5?1:0);delete T.sim;T.extra=3;L.ruimOp(T,[]);
  while(T.over>0){
    if(T.dood)return 0;
    if(T.bel[0]&&T.bel[0].glans)T.bel[0].glans=0;   // de oudste bel ligt op de bodem
    const k=[];for(const b of T.bel.slice(0,zicht))if(!L.dicht(b))for(let j=0;j<b.d.length;j++)if(L.isDier(b.d[j])&&!(b.kooi&&b.kooi.j===j)){const q=L.nodig(T,b,j);if(q<=T.plek-T.rij.length)k.push([b,j,q]);}
    if(!k.length){if(!boosts--)return 0;L.stapelOp(T);continue;}   // een boost: Vegen
    const p=k.filter(z=>!z[2]),u=p.length?p:k;let z;
    if(r()<FOUT)z=u[Math.floor(r()*u.length)];
    else{let w=1e9;for(const c of u){const[b,j,q]=c,dieren=b.d.filter(L.isDier);
      const x=(p.length?0:dieren.filter(s=>!T.kom.some(m=>m&&m.s===s)).length)+q*100+dieren.length*.3-(b.sleutel?.8:0)-(q&&T.rij.includes(b.d[j])?.35:0)+r()*.3;if(x<w){w=x;z=c;}}}
    L.tikDier(T,z[0],z[1]);
  }
  return 1;
}
/* hoe vaak de gewone speler hoort te winnen */
const LIJN={gewoon:[[30,1],[50,.95],[100,.9],[300,.87],[1000,.85],[5000,.8]],zwaar:[[20,.95],[50,.8],[100,.65],[1000,.6],[5000,.5]]};
function doel(n){
  const zwaar=L.recept(n).zwaar,u=LIJN[zwaar?'zwaar':'gewoon'],i=u.findIndex(p=>n<=p[0]);if(i<=0)return u[0][1];
  const[a,x]=u[i-1],[b,y]=u[i],d=x+(y-x)*(Math.log(n/a)/Math.log(b/a));
  return zwaar?d:Math.min(1,d+(n%10===1?.06:0));   // na een pittig level eerst even ademhalen
}
/* probeer de verdelingen in willekeurige volgorde: wie na 10 potjes in de buurt zit, speelt er 40; de eerste die goed genoeg past wint */
function kies(n){
  if(L.recept(n).boost){ // zonder hulpje bijna nooit, met één hulpje zo vaak mogelijk
    const r=L.rng(n+777),c=[];for(let p=0;p<L.POGINGEN;p++){const v=L.verdeel(n,p);let a=0,b=0;for(let i=0;i<20;i++)a+=speelt(v,r);if(a<=2)for(let i=0;i<20;i++)b+=speelt(v,r,1);c.push([b-a*2,p,a/20]);}
    c.sort((a,b)=>b[0]-a[0]);return[c[0][1].toString(36),c[0][2]];
  }
  const r=L.rng(n+777),w=doel(n),speel=(v,k)=>{let u=0;for(let i=0;i<k;i++)u+=speelt(v,r);return u;};let best=null;
  for(const p of L.husselRij([...Array(L.POGINGEN).keys()],r)){
    const v=L.verdeel(n,p);let k=speel(v,10),x=k/10;if(Math.abs(x-w)<=.16)x=(k+speel(v,30))/40;else x+=x<w?-.1:.1;   // kort gespeeld telt minder zwaar
    if(!best||Math.abs(x-w)<Math.abs(best[1]-w))best=[p.toString(36),x];
    if(Math.abs(best[1]-w)<=.04)break;
  }
  return best;
}
function speelbaar(v){const T=L.start(v);let n=0,hulp=v.boost?1:0;while(T.over>0){const z=L.slim(T);if(!z&&hulp--){L.stapelOp(T);continue;}if(!z||!L.tikDier(T,...z)||++n>999)return 0;}return T.bel.length||T.rij.length?0:n;}
if(!isMainThread){
  const{start,stap,keus}=workerData,uit=[];
  for(let n=start;n<=L.LEVELS;n+=stap)uit.push(keus===null?[n,...kies(n)]:[n,speelbaar(L.verdeel(n,parseInt(keus[n-1],36)))]);
  parentPort.postMessage(uit);
}else{
  const kiezen=process.argv.includes('--kies'),stap=require('os').cpus().length;
  const keus=kiezen?null:(html.match(/LEVELKEUS='([^']*)'/)||[])[1];
  Promise.all([...Array(stap)].map((_,i)=>new Promise((ok,nee)=>{const w=new Worker(__filename,{workerData:{start:i+1,stap,keus}});w.on('message',ok);w.on('error',nee);}))).then(d=>{
    const a=d.flat().sort((x,y)=>x[0]-y[0]),groep=(f,t)=>{for(const[v,z]of[[1,20],[21,100],[101,500],[501,1500],[1501,5000]]){const q=a.slice(v-1,z);console.error(`level ${v}-${z}: gemiddeld ${(q.reduce((x,y)=>x+f(y),0)/q.length).toFixed(2)} ${t}`);}};
    if(kiezen){
      const s=a.map(p=>p[1]).join('');groep(x=>x[2],'wint de gewone speler');console.error('elk 10e level vanaf 100:',(a.filter(x=>x[0]>=100&&x[0]%10===0).reduce((q,x)=>q+x[2],0)/491).toFixed(2));
      if(process.env.LOGICA)console.log(s);
      else{fs.writeFileSync(bestand,html.replace(/LEVELKEUS='[^']*'/,`LEVELKEUS='${s}'`));console.log('LEVELKEUS geschreven:',s.length,'levels');}
    }else{
      const fout=a.filter(x=>!x[1]).map(x=>x[0]);console.log(`${a.length} levels, ${fout.length} niet uit te spelen`,fout.slice(0,20));groep(x=>x[1],'dieren');process.exitCode=fout.length?1:0;
    }
  });
}
