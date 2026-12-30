// Maakt games/racebaas/delen.webp en banden.webp: foto's van de 3D-modellen uit deel.js, voor de lijsten.
// Draai dit na een wijziging aan deel.js, of aan DELEN in spullen.js (ook aan de volgorde).
//   node tools/racebaas-delen.js        (de map van de site moet op http://localhost:8123 staan)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:390,height:780}});
  p.on('pageerror',e=>console.log('FOUT',e.stack));await p.goto((process.env.SITE||'http://localhost:8123')+'/games/racebaas/');await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(()=>new Promise(k=>DRIE.laad(k)));
  const u=await p.evaluate(()=>[Helm3.blad(DELEN.concat(...KOFFERBLAD.map(k=>[0,1].map(o=>[{soort:'koffer',k},undefined,undefined,o]))),DEELB,DEELH,DEELRIJ),Helm3.blad(BANDBLAD.map(b=>[{soort:'band',b},-.22,.04]),144,144,5)].map(c=>c.toDataURL('image/webp',.84)));
  ['delen','banden'].forEach((n,i)=>{const f=path.join(__dirname,'../games/racebaas/'+n+'.webp');fs.writeFileSync(f,Buffer.from(u[i].split(',')[1],'base64'));console.log(n+'.webp',Math.round(fs.statSync(f).size/1024)+' kB');});await b.close();
})();
