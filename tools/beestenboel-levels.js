// Gebruik: node tools/beestenboel-levels.js            controleert of alle levels van Beestenboel op te lossen zijn
//          node tools/beestenboel-levels.js --kies     kiest de verdelingen opnieuw en schrijft LEVELKEUS in de game
// Per level worden 12 verdelingen bekeken. Hoe vaak een speler die maar wat doet vastloopt, bepaalt hoe lastig een
// verdeling is; de keuze valt op de verdeling die het best past bij het levelnummer.
const fs=require('fs'),path=require('path'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const bestand=path.join(__dirname,'../games/beestenboel/index.html');
const html=fs.readFileSync(process.env.LOGICA||bestand,'utf8');
const L=new Function(html.split('/*LOGICA*/')[1].split('/*EINDE LOGICA*/')[0]+';return{LEVELS,rng,recept,verdeel,zetten,losOp,gewonnen}')();
const POGINGEN=12,SPEL=40;
function kans(v,r){   // deel van de willekeurige spelletjes dat lukt
  let ok=0;
  for(let i=0;i<SPEL;i++){
    let B=v.bakken.map(b=>b.slice());
    for(let t=0;t<120;t++){
      if(L.gewonnen(B,v.cap)){ok++;break;}
      let z=L.zetten(B,v.sloten,v.cap);if(!z.length)break;
      const goed=z.filter(q=>B[q[1]].length);if(goed.length&&r()<.8)z=goed;
      const[a,b,m]=z[Math.floor(r()*z.length)];B[b].push(...B[a].splice(-m));
    }
  }
  return ok/SPEL;
}
const doel=n=>L.recept(n).zwaar?0:Math.max(0,.75-.085*Math.log2(n));
function kies(n){
  const r=L.rng(n+777),c=[];
  for(let p=0;p<POGINGEN;p++)c.push([Math.abs(kans(L.verdeel(n,p),r)-doel(n)),p]);
  c.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  for(const[,p]of c){const v=L.verdeel(n,p);if(L.losOp(v.bakken,v.sloten,v.cap))return p;}
  for(let p=POGINGEN;p<36;p++){const v=L.verdeel(n,p);if(L.losOp(v.bakken,v.sloten,v.cap))return p;}   // één teken per level, dus hooguit 36
  throw Error('geen oplosbare verdeling voor level '+n);
}
if(!isMainThread){
  const{start,stap,keus}=workerData,uit=[];
  for(let n=start;n<=L.LEVELS;n+=stap){
    if(keus===null)uit.push([n,kies(n)]);
    else{const v=L.verdeel(n,parseInt(keus[n-1],36)),z=L.losOp(v.bakken,v.sloten,v.cap);
      let goed=!!z;if(z){const B=v.bakken.map(b=>b.slice());for(const[a,b,m]of z)B[b].push(...B[a].splice(-m));goed=L.gewonnen(B,v.cap);}
      uit.push([n,goed?z.length:-1]);}
  }
  parentPort.postMessage(uit);
}else{
  const kiezen=process.argv.includes('--kies'),stap=require('os').cpus().length;
  const keus=kiezen?null:(html.match(/LEVELKEUS='([^']*)'/)||[])[1];
  Promise.all([...Array(stap)].map((_,i)=>new Promise((ok,nee)=>{const w=new Worker(__filename,{workerData:{start:i+1,stap,keus}});w.on('message',ok);w.on('error',nee);}))).then(d=>{
    const a=d.flat().sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
    if(kiezen){
      const s=a.map(p=>p.toString(36)).join('');
      if(process.env.LOGICA)console.log(s);
      else{fs.writeFileSync(bestand,html.replace(/LEVELKEUS='[^']*'/,`LEVELKEUS='${s}'`));console.log('LEVELKEUS geschreven:',s.length,'levels');}
    }else{
      const fout=a.map((z,i)=>z<0?i+1:0).filter(Boolean);
      console.log(`${a.length} levels, ${fout.length} niet op te lossen`,fout.slice(0,20));
      for(const[v,t]of[[1,20],[21,100],[101,500],[501,1500],[1501,5000]]){const q=a.slice(v-1,t);console.log(`level ${v}-${t}: gemiddeld ${(q.reduce((x,y)=>x+y,0)/q.length).toFixed(1)} zetten`);}
      process.exitCode=fout.length?1:0;
    }
  });
}
