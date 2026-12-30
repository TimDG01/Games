// Maakt games/racebaas/helmen.webp: een foto van de 3D-helm van elke rijder, voor de lijsten. Draai dit na een wijziging aan helm.js of aan RIJDERS.
//   node tools/racebaas-helmen.js        (de map van de site moet op http://localhost:8123 staan)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:390,height:780}});
  p.on('pageerror',e=>console.log('FOUT',e.stack));await p.goto((process.env.SITE||'http://localhost:8123')+'/games/racebaas/');await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(()=>new Promise(k=>DRIE.laad(k)));
  const u=await p.evaluate(()=>Helm3.blad(RIJDERS.map(x=>[x,-.62,.1]),HELMMAAT,HELMMAAT,HELMRIJ).toDataURL('image/webp',.82));
  const f=path.join(__dirname,'../games/racebaas/helmen.webp');fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));console.log('helmen.webp',Math.round(fs.statSync(f).size/1024)+' kB');await b.close();
})();
