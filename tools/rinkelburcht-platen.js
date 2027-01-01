// Maakt games/rinkelburcht/prijzen.webp: een foto van elk model uit prijzen.js, in de volgorde van REEKS (schuif.js), 6 naast elkaar.
//   node tools/rinkelburcht-platen.js
// Draai dit na een wijziging aan prijzen.js of aan de volgorde van de reeksen. Heeft Playwright nodig.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
(async()=>{
  const server=http.createServer((q,r)=>fs.readFile(path.join(ROOT,q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'Content-Type':/js$/.test(q.url)?'text/javascript':'text/html'});r.end(d||'<body>');})).listen(0,'127.0.0.1');
  await new Promise(k=>server.once('listening',k));
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('FOUT',e.message));
  const basis='http://127.0.0.1:'+server.address().port+'/games/';await p.goto(basis);
  for(const f of['racebaas/lib/three-0.149.min.js','rinkelburcht/schuif.js','rinkelburcht/tekenen.js','rinkelburcht/thema.js','rinkelburcht/prijzen.js','rinkelburcht/mooi.js'])await p.addScriptTag({url:basis+f});
  const data=await p.evaluate(()=>{
    const N=200,X=3,c=document.createElement('canvas'),r=BEELD3D.maakTekenaar(c,{alpha:true,preserveDrawingBuffer:true}),env=BEELD3D.omgeving(r),uit=document.createElement('canvas'),g=uit.getContext('2d');
    r.setSize(N*X,N*X,false);r.setClearColor(0,0);uit.width=6*N;uit.height=8*N;g.imageSmoothingQuality='high';
    const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,.1,20);cam.position.set(0,1.55,3.05);cam.lookAt(0,.02,0);
    s.add(new THREE.HemisphereLight(0xffffff,0x907080,.75));const z=new THREE.DirectionalLight(0xfff4e0,2);z.position.set(-2,4,3);s.add(z);const stof=PRIJZEN.stof(env);
    SCHUIF.REEKS.forEach((R,i)=>R.dingen.forEach((d,j)=>{const m=new THREE.Mesh(PRIJZEN.vorm(d[0]),stof);m.rotation.y=.42;s.add(m);r.render(s,cam);g.drawImage(c,j*N,i*N,N,N);s.remove(m);}));
    return uit.toDataURL('image/webp',.9);
  });
  fs.writeFileSync(path.join(ROOT,'games/rinkelburcht/prijzen.webp'),Buffer.from(data.split(',')[1],'base64'));
  fs.writeFileSync('/tmp/prijzen.png',await (async()=>{await p.setViewportSize({width:1200,height:1600});await p.setContent('<body style="margin:0;background:#1c2450"><img src="'+data+'">');return p.screenshot();})());
  await b.close();server.close();
})().catch(e=>{console.error(e);process.exit(1);});
