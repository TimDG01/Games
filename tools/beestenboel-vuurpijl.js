// Tekent de vuurpijl van Beestenboel vooraf in 3D: 24 beeldjes, 6 naast elkaar, naar games/beestenboel/vuurpijl.webp.
// De pijl wijst naar boven, draait rond zijn as en kantelt van opzij naar weg van de kijker.
// Gebruik: node tools/beestenboel-vuurpijl.js
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const map=path.join(__dirname,'..','games');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();
  p.on('pageerror',e=>console.log('FOUT',e.message));
  await p.addScriptTag({path:path.join(map,'racebaas/lib/three-0.149.min.js')});
  const u=await p.evaluate(()=>{
    THREE.ColorManagement.enabled=true;const B=180,H=330,N=24,R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(B*2,H*2);R.outputEncoding=THREE.sRGBEncoding;
    const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(24,B/H,.1,50);C.position.set(0,0,11.4);C.lookAt(0,0,0);
    // omgeving om in te spiegelen: een nachtlucht met een paar lichtvlakken
    const o=document.createElement('canvas');o.width=512;o.height=256;let g=o.getContext('2d'),q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#5a78c8');q.addColorStop(.5,'#26305e');q.addColorStop(1,'#a05a28');g.fillStyle=q;g.fillRect(0,0,512,256);g.fillStyle='#fff';g.fillRect(60,30,70,90);g.fillRect(300,20,40,120);g.fillStyle='#ffd9a0';g.fillRect(420,110,60,60);
    const e=new THREE.CanvasTexture(o);e.mapping=THREE.EquirectangularReflectionMapping;e.encoding=THREE.sRGBEncoding;S.environment=new THREE.PMREMGenerator(R).fromEquirectangular(e).texture;
    const L=new THREE.DirectionalLight('#fff4dc',1.25);L.position.set(-4,5,6);S.add(L);const W=new THREE.PointLight('#ff9a30',2,7);W.position.set(0,-3.2,1.2);S.add(W);
    // het papier: blauw met witte banen die rondlopen, en sterretjes
    const t=document.createElement('canvas');t.width=768;t.height=512;g=t.getContext('2d');g.fillStyle='#1f5be0';g.fillRect(0,0,768,512);g.fillStyle='#fdfdff';for(let i=-3;i<6;i++){g.beginPath();g.moveTo(i*192,512);g.lineTo(i*192+88,512);g.lineTo(i*192+88+384,0);g.lineTo(i*192+384,0);g.fill();}
    g.strokeStyle='#ffc928';g.lineWidth=7;for(let i=-3;i<6;i++)for(const d of[0,88]){g.beginPath();g.moveTo(i*192+d,512);g.lineTo(i*192+d+384,0);g.stroke();}
    const T=new THREE.CanvasTexture(t);T.encoding=THREE.sRGBEncoding;T.wrapS=THREE.RepeatWrapping;T.anisotropy=8;
    const m=(c,r=.3,l=0,x={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:l,clearcoat:l?0:.8,clearcoatRoughness:.15,envMapIntensity:l?1.1:.55,...x}),G=new THREE.Group(),zet=(geo,mat,y=0,x=0,z=0)=>{const k=new THREE.Mesh(geo,mat);k.position.set(x,y,z);G.add(k);return k;};
    const goud=m('#ffc02a',.22,1),rood=m('#c4041a',.28);
    zet(new THREE.CylinderGeometry(.5,.5,1.9,64,1),m('#fff',.35,0,{map:T}),.15);
    const punt=[];for(let i=0;i<=24;i++){const u=i/24;punt.push(new THREE.Vector2(.64*Math.pow(1-u,.82)+.001,u*1.15));}zet(new THREE.LatheGeometry(punt,64),rood,1.1);
    zet(new THREE.CylinderGeometry(.64,.5,.08,64),goud,1.08);zet(new THREE.SphereGeometry(.075,24,16),goud,2.26);
    for(const y of[-.76,.98]){const k=zet(new THREE.TorusGeometry(.51,.045,16,64),goud,y);k.rotation.x=Math.PI/2;}
    zet(new THREE.CylinderGeometry(.3,.42,.26,48,1,true),m('#4a4a58',.35,.9,{side:THREE.DoubleSide}),-.93);
    zet(new THREE.CylinderGeometry(.055,.055,3.3,16),m('#c08a4c',.7,0,{clearcoat:0}),-.95,.57);
    G.scale.setScalar(.9);G.position.y=.25;const D=new THREE.Group();D.add(G);S.add(D);
    const uit=document.createElement('canvas');uit.width=B*6;uit.height=H*4;g=uit.getContext('2d');g.imageSmoothingQuality='high';
    for(let i=0;i<N;i++){const u=i/(N-1);G.rotation.y=i/N*Math.PI*2*1.5+.6;D.rotation.x=-(.12+.86*u);R.render(S,C);g.drawImage(R.domElement,i%6*B,Math.floor(i/6)*H,B,H);}
    return uit.toDataURL('image/webp',.86);});
  fs.writeFileSync(path.join(map,'beestenboel/vuurpijl.webp'),Buffer.from(u.split(',')[1],'base64'));await b.close();
})();
