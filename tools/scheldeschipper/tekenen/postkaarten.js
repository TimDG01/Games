// De postkaarten van het havenkantoor: foto's van het bekende gebouw in de 3D-haven van elke haven.
// node postkaarten.js [haven ...]  (zonder haven: allemaal). Maakt PNG's in UIT (standaard /tmp/postkaarten/); daarna zet postkaarten.py ze in beeld/ en beeld/licht/.
// Een nieuwe haven of een nieuw bouwwerk: voeg zo nodig een hoogte toe in HOOG, en draai dit opnieuw.
const {start}=require('../t.js'),fs=require('fs'),path=require('path');
const G=path.join(__dirname,'../../../games/scheldeschipper/'),UIT=process.env.UIT||'/tmp/postkaarten/';fs.mkdirSync(UIT,{recursive:true});
const HOOG={rotterdam:.95,dubai:1.5,shanghai:1.25,singapore:.95,newyork:1.15,gent:1.02,casablanca:1.05,barcelona:1,abidjan:1,hammerfest:.75,wetteren:.8,lissabon:.72,duisburg:.72,bilbao:.6,hamburg:.62,gdansk:.66,londen:.66,santos:.9};   // hoe hoog het gebouw is, in delen van het speelveld
const ZIJ={newyork:-.75},VER={bilbao:2.5};   // andere kant van het gebouw als er een kraan voor staat, en verder weg
const BOOT={wetteren:'visser',duisburg:'spits'};
let h=fs.readFileSync(G+'haven3d.js','utf8');if(h.split('r.render(sc,cam);').length!==2)throw Error('haven3d.js tekent niet meer met r.render(sc,cam);');
h=h.replace('r.render(sc,cam);','if(window.EXTRA)window.EXTRA({sc,cam,U,bt,K,r,H,los:[vakG,vakGroen,stip]});else r.render(sc,cam);');
async function kaart(haven){
  const s=await start({w:390,h:780,s:1}),p=s.p;await p.route('**/haven3d.js*',r=>r.fulfill({contentType:'text/javascript',body:h}));await p.click('#go');
  await p.evaluate(a=>{const S=KM.S,n0=a.haven==='hamburg'?'antwerpen':'hamburg';S.reizen=20;S.boten[0].id=a.boot;S.boten[0].tank=20;S.haven=n0;KM.data.STAPPEN.forEach(q=>{S.open[q.id]=2;});S.reis={naar:a.haven,van:n0,zaad:7,fase:'aanmeren'};document.querySelector('#briefvak').hidden=true;let n=0;
    window.EXTRA=({sc,cam,U,bt,K,r,H,los})=>{n++;bt.x=K.x;bt.z=K.z;bt.hoek=K.hoek;bt.v=0;los.forEach(v=>{v.visible=false;});
      const b=H.baken,c=cam.clone(),d=a.ver||Math.max(1.75,a.hoog*2.05);c.fov=34;c.aspect=1.5;c.near=U*.05;c.updateProjectionMatrix();
      c.position.set(b.x-K.nx*d*U-K.nz*a.zij*d*U,.36*d*U,b.z-K.nz*d*U+K.nx*a.zij*d*U);c.lookAt(b.x,a.hoog*.4*U,b.z);
      sc.background=new THREE.Color('#8cc4ea');sc.fog=new THREE.Fog(sc.background,U*(d+1.5),U*(d+6));
      if(n===8){r.setPixelRatio(1);r.setSize(960,640,false);r.shadowMap.needsUpdate=true;r.render(sc,c);window.FOTO=r.domElement.toDataURL('image/png');}};
    KM.schermen.toon('aanmeren');},{haven,hoog:HOOG[haven]||.55,boot:BOOT[haven]||'kust',zij:ZIJ[haven]||.32,ver:VER[haven]});
  await p.waitForFunction(()=>window.FOTO,null,{timeout:60000});fs.writeFileSync(UIT+haven+'.png',Buffer.from((await p.evaluate(()=>FOTO)).split(',')[1],'base64'));await s.dicht();console.log(haven);
}
(async()=>{let l=process.argv.slice(2);if(!l.length){global.window=global;require(G+'data.js');l=KM.data.HAVENS.map(q=>q.id);}
  const rij=l.slice();await Promise.all([1,2,3].map(async()=>{while(rij.length)await kaart(rij.shift());}));})().catch(e=>{console.error(e.message.slice(0,500));process.exit(1);});
