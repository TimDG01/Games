// Gebruik: node tools/beestenboel-levels.js            controleert of alle levels van Beestenboel uit te spelen zijn
//          node tools/beestenboel-levels.js --kies     kiest de verdelingen opnieuw en schrijft LEVELKEUS in de game
// Per level worden 8 verdelingen bekeken. Hoe vaak een speler wint die zonder plan speelt, bepaalt hoe lastig een
// verdeling is; de keuze valt op de verdeling die het best past bij het levelnummer.
const fs=require('fs'),path=require('path'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const bestand=path.join(__dirname,'../games/beestenboel/index.html');
const html=fs.readFileSync(process.env.LOGICA||bestand,'utf8');
const L=new Function(html.split('/*LOGICA*/')[1].split('/*EINDE LOGICA*/')[0]+';return{LEVELS,rng,recept,verdeel,start,slim,tikDier,kanTikken,komVoor_,vast,vol}')();
const POGINGEN=8,SPEL=16;
function kans(v,r){
  let ok=0;
  for(let i=0;i<SPEL;i++){
    const T=L.start(v);
    while(T.over>0){
      const k=L.kanTikken(T),p=k.filter(([b,j])=>L.komVoor_(T,b.d[j])>=0);if(!p.length&&L.vol(T))break;
      let z;if(p.length)z=p[Math.floor(r()*p.length)];
      else{z=k[Math.floor(r()*k.length)];for(let q=0;q<2;q++){const x=k[Math.floor(r()*k.length)];if(x[0].d.length<z[0].d.length)z=x;}}
      L.tikDier(T,...z);
    }
    if(!T.over)ok++;
  }
  return ok/SPEL;
}
const doel=n=>L.recept(n).zwaar?.12:Math.max(.25,1-.19*Math.log10(n));
function kies(n){
  const r=L.rng(n+777),c=[];
  for(let p=0;p<POGINGEN;p++){const k=kans(L.verdeel(n,p),r);c.push([Math.abs(k-doel(n)),p,k]);}
  c.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return[c[0][1],c[0][2]];
}
function speelbaar(v){const T=L.start(v);let n=0;while(T.over>0){const z=L.slim(T);if(!z||!L.tikDier(T,...z)||++n>999)return 0;}return T.bel.length||T.rij.length?0:n;}
if(!isMainThread){
  const{start,stap,keus}=workerData,uit=[];
  for(let n=start;n<=L.LEVELS;n+=stap)uit.push(keus===null?[n,...kies(n)]:[n,speelbaar(L.verdeel(n,+keus[n-1]))]);
  parentPort.postMessage(uit);
}else{
  const kiezen=process.argv.includes('--kies'),stap=require('os').cpus().length;
  const keus=kiezen?null:(html.match(/LEVELKEUS='([^']*)'/)||[])[1];
  Promise.all([...Array(stap)].map((_,i)=>new Promise((ok,nee)=>{const w=new Worker(__filename,{workerData:{start:i+1,stap,keus}});w.on('message',ok);w.on('error',nee);}))).then(d=>{
    const a=d.flat().sort((x,y)=>x[0]-y[0]),groep=(f,t)=>{for(const[v,z]of[[1,20],[21,100],[101,500],[501,1500],[1501,5000]]){const q=a.slice(v-1,z);console.error(`level ${v}-${z}: gemiddeld ${(q.reduce((x,y)=>x+f(y),0)/q.length).toFixed(2)} ${t}`);}};
    if(kiezen){
      const s=a.map(p=>p[1]).join('');groep(x=>x[2],'kans zonder plan');
      if(process.env.LOGICA)console.log(s);
      else{fs.writeFileSync(bestand,html.replace(/LEVELKEUS='[^']*'/,`LEVELKEUS='${s}'`));console.log('LEVELKEUS geschreven:',s.length,'levels');}
    }else{
      const fout=a.filter(x=>!x[1]).map(x=>x[0]);console.log(`${a.length} levels, ${fout.length} niet uit te spelen`,fout.slice(0,20));groep(x=>x[1],'dieren');process.exitCode=fout.length?1:0;
    }
  });
}
