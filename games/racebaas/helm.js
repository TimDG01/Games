// Racebaas: de helmen in 3D. Elke rijder heeft de kleuren van zijn echte helm op een patroon van ons (h in spullen.js). Het zijn geen kopieën van echte helmen.
// Helm3.toon(houder,x) zet iets groot neer dat je met je vinger draait: een rijder toont zijn helm, een onderdeel, band of koffer komt uit deel.js.
// Het geeft false in klassiek of zonder WebGL. Helm3.weg() ruimt op, Helm3.open(t) doet een getoonde koffer open (0 dicht, 1 open).
// De kleine helmen in de lijsten komen uit helmen.webp: foto's van ditzelfde model, gemaakt met tools/racebaas-helmen.js. Verander je hier iets, maak ze dan opnieuw.
window.Helm3=(()=>{
'use strict';
if(typeof DRIE==='undefined')return null;   // drie.js niet geladen: dan blijven het de foto's
const D=DRIE,zacht=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const VIZIER=[['#2b5f9e',.9],['#a8742a',.95],['#8f98a6',.95],['#20242c',.7],['#4b3a8c',.9]];   // tint van het vizier
/* ---------- vorm ---------- */
// een punt op de helm: a draait rond (0 = voorkant), y is de hoogte van -0,9 tot 1,08, op zet het punt iets naar buiten. De vorm zelf staat in drie.js (helmPunt)
const GR=Math.PI/180,buiten=(a,f,op)=>{const q=D.helmPunt(a/GR,f),m=1+(op||0);return[q[0]*m,q[1]*m,q[2]*m];};
const punt=(a,y,op)=>buiten(a,D.helmHoek(a/GR,y),op);
function vlies(nu,nv,fn){   // een raster van punten als vlak; fn(u,v) geeft [x,y,z,uu,vv]
  const P=[],U=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=fn(i/nu,j/nv);P.push(q[0],q[1],q[2]);U.push(q[3]||0,q[4]||0);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;
}
const onder=a=>{const c=Math.cos(a);return-.8-.175*c+.025*c*c;};   // de onderrand: laag aan de kin, hoger in de nek
const blad_=(a,f)=>[(Math.PI-a)/TAU,(90-f)/150];   // plek op de beschildering
function schaal(){
  const n=96,m=56,g=vlies(n,m,(u,v)=>{const a=(u*2-1)*Math.PI,f=90-v*(90-D.helmHoek(a/GR,onder(a))),q=buiten(a,f),t=blad_(a,f);return[q[0],q[1],q[2],t[0],t[1]];});
  const N=g.attributes.normal;for(let j=0;j<=m;j++){const a=j,b=n*(m+1)+j,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}   // geen naad achteraan
  let x=0,y=0,z=0;for(let i=0;i<n;i++){const k=i*(m+1)+2;x+=N.getX(k);y+=N.getY(k);z+=N.getZ(k);}const l=Math.hypot(x,y,z);for(let i=0;i<=n;i++)N.setXYZ(i*(m+1),x/l,y/l,z/l);return g;
}
const ring=(L,n)=>vlies(n||72,L.length-1,(u,v)=>{const a=(u*2-1)*Math.PI,q=punt(a,onder(a)),k=L[Math.round(v*(L.length-1))];return[q[0]*k[0]-.06*(1-k[0]),q[1]+k[1],q[2]*k[0]];});
const rand=()=>ring([[1.004,.03],[1.018,.01],[1.018,-.012],[.99,-.03],[.95,-.03]]);   // rubberen rand onderaan
const kraag=()=>ring([[.96,.02],[.965,-.06],[.935,-.12],[.86,-.155],[.74,-.15],[.64,-.05],[0,0]]);   // de zachte kraag die eronderuit komt
// het vizier: van draaipunt tot draaipunt, vooraan hoog en naar de zijkant toe smaller. extra: hoeveel groter dan het glas zelf
const VB=116*GR,glas=(op,extra)=>vlies(72,14,(u,v)=>{const s=u*2-1,t=Math.abs(s),e=Math.pow(Math.max(0,1-Math.pow(t,9)),1/2.2),h=.31+.02*zacht(.3,1,t),l=-.25+.41*zacht(.42,.95,t),m=(h+l)/2+.03*zacht(.8,1,t),r=((h-l)/2+extra)*e;
  const a=s*(VB+extra*.8),w=v*2-1,y=m-w*r,k=Math.max(Math.pow(t,24),Math.pow(Math.abs(w),10)),q=punt(a,y,op*(1-k)+.002);return[q[0],q[1],q[2],1-u,kl((.33-y)/.6,0,1)];});
// een stuk dat op de helm ligt, met afgeronde hoeken en een rand die naar de helm loopt. am, ym: midden; ab, yh: halve breedte en hoogte; op: dikte
const lap=(am,ym,ab,yh,op,rond,nu,nv,scheef)=>vlies(nu||20,nv||8,(u,v)=>{const s=u*2-1,t=v*2-1,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(s),rond||5)),1/(rond||5)),r=Math.max(Math.abs(s),Math.abs(t)),q=punt(am+s*ab,ym-t*yh*e+(scheef?scheef(s):0),(typeof op==='function'?op(s,t):op)*(1-Math.pow(r,14))-.004);return[q[0],q[1],q[2],1-u,v];});
/* ---------- beschildering ---------- */
const verf=(h,code,k)=>D.canvasje(2048*(k||1),1024*(k||1),g=>D.helmVerf(g,0,0,2048*(k||1),1024*(k||1),h,code));   // de ontwerpen staan in drie.js, want de rijder in de auto draagt dezelfde helm
const vizierBlad=(k,code,b)=>D.canvasje(1024,256,g=>{   // het vizier met een strook bovenaan waar de code van de rijder op staat
  g.fillStyle=k;g.fillRect(0,0,1024,256);g.fillStyle=b;g.fillRect(0,0,1024,62);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,62,1024,4);
  g.fillStyle=licht_(b)?'#14161c':'#ffffff';g.font='800 46px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const x of[512,250,774]){g.save();g.translate(x,38);g.scale(.58,1);g.fillText(code,0,0);g.restore();}});
const licht_=k=>{const n=parseInt(k.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140;};
let vorm=null;
function vormen(){
  if(vorm)return vorm;const L=lap,beide=(a,...r)=>[L(a,...r),L(-a,...r)];
  vorm={schaal:schaal(),rand:rand(),kraag:kraag(),rubber:glas(.014,.028),vizier:glas(.03,0),
    zwart:[].concat(beide(.4,-.365,.18,.034,.008,4,16,6,s=>.014*s),beide(.3,.93,.13,.022,.01,3),beide(2.75,.02,.12,.03,.01,3),beide(2.75,-.1,.12,.03,.01,3)),   // luchtgaten: kin, voorhoofd en achteraan
    lip:[L(0,-.3,.09,.035,.03,4)],draai:beide(1.9,.255,.15,.115,.05,2,20,12),knop:beide(1.9,.255,.075,.058,.066,2,16,8),
    anker:beide(2.55,-.42,.055,.05,.05,2,14,8),
    // spoiler achteraan op de bol: loopt op naar achteren en stopt dan plots
    vleugel:vlies(40,16,(u,v)=>{const s=u*2-1,b=Math.sqrt(Math.max(0,1-s*s*s*s)),a=Math.PI+s*.95,f0=70-6*s*s,f=f0-v*(34*b+4),o=.085*b*(v<.8?zacht(0,.8,v):1-zacht(.8,1,v)*.98),q=buiten(a,f,o+.001),t=blad_(a>Math.PI?a-TAU:a,f);return[q[0],q[1],q[2],t[0],t[1]];})};
  for(const k in vorm)[].concat(vorm[k]).forEach(g=>{g.vast=true;});return vorm;
}
function maak(x,fijn){   // fijn: hoe scherp de beschildering is (1 = 2048 breed)
  const V=vormen(),G=new THREE.Group(),h=x.h,nr=x.id.charCodeAt(0)+x.id.charCodeAt(1)*3+x.id.charCodeAt(2),z=VIZIER[nr%VIZIER.length],F=o=>new THREE.MeshPhysicalMaterial(Object.assign({side:THREE.DoubleSide},o)),doe=(g,m)=>[].concat(g).forEach(q=>{const b=new THREE.Mesh(q,m);b.castShadow=true;G.add(b);});
  const lak=F({map:D.doekje(verf(h,x.code,fijn||1)),roughness:.3,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.85});doe(V.schaal,lak);doe(V.vleugel,lak);
  const zw=F({color:0x0b0c10,roughness:.62});doe(V.rand,zw);doe(V.rubber,zw);doe(V.zwart,zw);doe(V.lip,zw);doe(V.draai,zw);doe(V.kraag,F({color:0x14161d,roughness:1}));
  const vz=F({map:D.doekje(vizierBlad(z[0],x.code,h[4]||h[2])),metalness:z[1],roughness:.07,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.25});doe(V.vizier,vz);
  G.lakken=(k,grof)=>{for(const[m,c]of[[lak,verf(k,x.code,grof?.5:1)],[vz,vizierBlad(z[0],x.code,k[4]||k[2])]]){const o=m.map;m.map=D.doekje(c);o.dispose();}};
  const st=F({color:0xb9c0cc,metalness:1,roughness:.25});doe(V.knop,st);doe(V.anker,st);
  G.scale.setScalar(.92);return G;
}
/* ---------- studio ---------- */
let S=null,houder=null,wie=null,loopt=0,vorig=0,open=0;const zicht={hoek:-.75,snel:.5,kip:.12,rust:.12,sleep:null};
function licht3(sc){const zon=new THREE.DirectionalLight(0xfff1dc,1.6);zon.position.set(2.5,6,4);zon.castShadow=true;zon.shadow.mapSize.set(1024,1024);const q=zon.shadow.camera;q.left=q.bottom=-2;q.right=q.top=2;q.near=2;q.far=14;zon.shadow.bias=-.002;zon.shadow.normalBias=.02;zon.shadow.radius=3;sc.add(zon,zon.target);return zon;}
// x.mens: niet enkel de helm maar de hele rijder in zijn racepak (feest.js)
const isHelm=x=>x.soort==='rijder'&&!x.mens,model=x=>x.ploeg?Feest.ploeg():x.mens?Feest.toonbeeld(x.mens):isHelm(x)?maak(x):Deel3.maak(x),rust=x=>x.ploeg?[-.2,.07]:x.mens?[-.35,.07]:isHelm(x)?[-.75,.12]:Deel3.STAND[x.slot||x.soort];
// een onderdeel krijgt een zachte lamp van voren bij, anders is de onderkant van een vleugel zwart
function vulLicht(sc){const l=new THREE.DirectionalLight(0xdfe8ff,1.1);l.position.set(-2.5,.6,6);sc.add(l);const q=new THREE.DirectionalLight(0xffe9d0,.7);q.position.set(5,1,2);sc.add(q);}
function bouw(x){
  const sc=new THREE.Scene(),env=Showroom.studio(),k=x.soort==='koffer'?KOFFERS[x.k].c[1]:x.c||GRAAD[x.graad||0].c;sc.environment=env.texture;
  const bg=D.doekje(D.canvasje(256,256,(g,w)=>{g.fillStyle='#0a0e1a';g.fillRect(0,0,w,w);const v=g.createRadialGradient(128,110,4,128,110,150);v.addColorStop(0,tint(k,-.45));v.addColorStop(1,'#0a0e1a');g.fillStyle=v;g.fillRect(0,0,w,w);}));bg.flipY=true;sc.background=bg;
  const zon=licht3(sc);if(!isHelm(x))vulLicht(sc);const vl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({opacity:.5}));vl.rotation.x=-Math.PI/2;vl.receiveShadow=true;sc.add(vl);
  const helm=model(x);vl.position.y=isHelm(x)?-1.02:helm.grond-.01;sc.add(helm);S={sc,env,bg,zon,helm,x,id:x.id,cam:new THREE.PerspectiveCamera(24,1,.1,40)};
}
function sloop(){if(!S)return;S.env.dispose();S.bg.dispose();S.zon.shadow.dispose();S.sc.environment=S.sc.background=null;D.ruim(S.sc);S=null;}
function camera(c,v,kip,ruim){const af=1.23/Math.tan(12*Math.PI/180)*(ruim||1.06)/Math.min(1,v);c.aspect=v;c.position.set(0,-.02+Math.sin(kip)*af,Math.cos(kip)*af);c.lookAt(0,-.02,0);c.updateProjectionMatrix();}
function cameraDeel(c,v,kip,x){c.zoom=1;if(x.mens){const af=1.17/Math.tan(12*Math.PI/180)/Math.min(1,v*(x.ploeg?.95:1.7));c.aspect=v;c.position.set(0,.12+Math.sin(kip)*af,Math.cos(kip)*af);c.lookAt(0,.12,0);c.updateProjectionMatrix();return;}const af=1.1/Math.tan(12*Math.PI/180)/Math.min(1,v/1.42)+.75,y=x.soort==='koffer'?.12:-.09;c.aspect=v;c.position.set(0,y+Math.sin(kip)*af,Math.cos(kip)*af);c.lookAt(0,y,0);c.updateProjectionMatrix();}   // een onderdeel is hoogstens 1 hoog en 1,42 breed naar elke kant
function teken(w,h){
  const r=D.r,pr=Math.min(devicePixelRatio||1,2);if(S.w!==w||S.h!==h||r.eigenaar!=='helm'){S.w=w;S.h=h;r.eigenaar='helm';r.setPixelRatio(pr);r.setSize(w,h,false);}
  r.toneMappingExposure=1.15;r.shadowMap.enabled=true;if(isHelm(S.x)){const k=S.x.kop||0,ruim=1.07*Math.min(w,h)/Math.min(w,h-k);camera(S.cam,w/h,zicht.kip,ruim);S.helm.position.y=.05-k/2/h*2.46*ruim/Math.min(1,w/h);}else{cameraDeel(S.cam,w/h,zicht.kip,S.x);if(S.helm.open)S.helm.open(open);}S.helm.rotation.y=zicht.hoek;if(S.helm.leef)S.helm.leef(performance.now()/1000);r.info.reset();r.render(S.sc,S.cam);
}
function beeldje(t){
  loopt=0;if(!houder||!S)return;const b=houder.getBoundingClientRect();if(!houder.isConnected||b.width<2){weg();return;}
  loopt=requestAnimationFrame(beeldje);const dt=Math.min(.05,(t-vorig)/1000||0);vorig=t;if(document.hidden||b.bottom<0||b.top>innerHeight)return;
  if(!zicht.sleep){zicht.snel+=((S.x.soort==='koffer'?0:.5)-zicht.snel)*Math.min(1,dt*1.6);zicht.hoek+=zicht.snel*dt;zicht.kip+=(zicht.rust-zicht.kip)*Math.min(1,dt*.8);}
  teken(b.width,b.height);
}
function start(){
  if(!houder||!D.klaar)return;try{if(S&&S.id!==wie.id)sloop();if(!S)bouw(wie);S.w=0;teken(houder.clientWidth||300,houder.clientHeight||190);houder.appendChild(D.cv);if(!loopt)loopt=requestAnimationFrame(beeldje);}catch(e){houder=null;D.stuk(e);if(window.Verf)Verf.plat3();}
}
function vingers(h){
  h.style.touchAction='none';const stop=e=>e.stopPropagation();
  h.addEventListener('pointerdown',e=>{stop(e);if(zicht.sleep)return;zicht.sleep={id:e.pointerId,x:e.clientX,y:e.clientY};zicht.snel=0;try{h.setPointerCapture(e.pointerId);}catch(q){}});
  h.addEventListener('pointermove',e=>{stop(e);const s=zicht.sleep;if(!s||s.id!==e.pointerId)return;const dx=(e.clientX-s.x)*.012;zicht.hoek+=dx;zicht.snel=zicht.snel*.6+dx*60*.4;zicht.kip=kl(zicht.kip+(e.clientY-s.y)*.006,-.35,1.1);s.x=e.clientX;s.y=e.clientY;});
  const los=e=>{stop(e);if(zicht.sleep&&zicht.sleep.id===e.pointerId){zicht.sleep=null;zicht.snel=kl(zicht.snel,-6,6);}};h.addEventListener('pointerup',los);h.addEventListener('pointercancel',los);
  for(const n of['touchstart','touchmove'])h.addEventListener(n,stop,{passive:true});
}
function weg(){const h=houder;houder=null;zicht.sleep=null;cancelAnimationFrame(loopt);loopt=0;if(D.cv&&D.cv.parentNode&&D.cv.parentNode===h)h.removeChild(D.cv);if(D.klaar)sloop();}
function verfHelm(h,grof){if(wie)wie=Object.assign({},wie,{h});if(S&&S.helm.lakken){S.helm.lakken(h,grof);S.x=wie;}}   // andere kleuren op de getoonde helm. grof: vlug, terwijl je aan een balk schuift
/* Een foto van een zelfgekleurde helm voor de lijsten, met het beeld dat er al is: één keer op zwart en één keer op wit, het verschil geeft de doorzichtigheid.
   Alles gebeurt in één beurt. Wie het beeld in gebruik had, tekent daarna zelf opnieuw (eigenaar is dan leeg). */
function kiekje(h,n){
  const r=D.r,sc=new THREE.Scene(),env=Showroom.studio(),cam=new THREE.PerspectiveCamera(24,1,.1,40),x=RIJDERS.find(q=>q.code===h.code),q=maak({id:x.id,code:x.code,h}),P=[];sc.environment=env.texture;licht3(sc);q.rotation.y=-.62;q.position.set(-.08*Math.cos(.62),-.035,0);sc.add(q);camera(cam,1,.1,1.0);
  r.eigenaar='';if(S)S.w=0;r.setPixelRatio(1);r.setSize(n,n,false);r.toneMappingExposure=1.15;r.shadowMap.enabled=true;
  for(const k of[0,0xffffff]){sc.background=new THREE.Color(k);r.info.reset();r.render(sc,cam);const c=doek(n,n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(D.cv,0,0);P.push(c,g.getImageData(0,0,n,n));}
  const z=P[1].data,w=P[3].data;for(let i=0;i<z.length;i+=4){const a=255-Math.max(0,((w[i]-z[i])+(w[i+1]-z[i+1])+(w[i+2]-z[i+2]))/3),f=a>2?255/a:0;for(let k=0;k<3;k++)z[i+k]=Math.min(255,z[i+k]*f);z[i+3]=a;}
  P[0].getContext('2d').putImageData(P[1],0,0);sc.background=null;D.ruim(sc);env.dispose();return P[0];
}
function vul(cam,q){   // schuift en vergroot het beeld tot het onderdeel de foto vult
  let a=9,b=-9,c=9,d=-9;cam.zoom=1;cam.updateProjectionMatrix();const v=new THREE.Vector3();cam.updateMatrixWorld();q.updateMatrixWorld(true);q.traverse(m=>{if(!m.geometry)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).project(cam);a=Math.min(a,v.x);b=Math.max(b,v.x);c=Math.min(c,v.y);d=Math.max(d,v.y);}});
  const z=1.86/Math.max(b-a,d-c);cam.zoom=z;cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]+=(a+b)/2*z;cam.projectionMatrix.elements[9]+=(c+d)/2*z;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
function foto(w,h){   // maakt foto's met doorzichtige achtergrond, twee keer zo groot als w en h
  const oud=D.r,c=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.CustomToneMapping;r.toneMappingExposure=1.15;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.setSize(w*2,h*2,false);
  D.r=r;const env=Showroom.studio(),cam=new THREE.PerspectiveCamera(24,1,.1,40);D.r=oud;
  return(x,hoek,kip,op)=>{const sc=new THREE.Scene();sc.environment=env.texture;licht3(sc);const q=model(x),st=rust(x);if(hoek===undefined){hoek=st[0];kip=st[1];}q.rotation.y=hoek;sc.add(q);
    if(isHelm(x)){q.position.set(-.08*Math.cos(hoek),-.035,0);camera(cam,w/h,kip,1.0);}else{const vl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({opacity:.45}));vl.rotation.x=-Math.PI/2;vl.position.y=q.grond-.01;vl.receiveShadow=true;if(x.soort!=='band')sc.add(vl);if(q.open)q.open(op||0);vulLicht(sc);cameraDeel(cam,w/h,kip,x);if(x.soort!=='koffer')vul(cam,q);}
    r.render(sc,cam);D.ruim(sc);return c;};
}
return{
  toon(h,x){if(!D.kan())return false;if(window.Showroom)Showroom.weg();weg();houder=h;wie=x;open=0;[zicht.hoek,zicht.rust]=rust(x);zicht.kip=zicht.rust;zicht.snel=0;vingers(h);D.laad(start);return true;},
  weg,zicht,maak,vlies,open(t){open=t;},verf:verfHelm,kiekje,
  // enkel voor tools/racebaas-helmen.js en tools/racebaas-delen.js: alles op één blad met doorzichtige achtergrond. lijst: rijders, onderdelen, of [iets, hoek, kip, open]
  blad(lijst,w,h,per){
    const uit=doek(w*per,h*Math.ceil(lijst.length/per)),g=uit.getContext('2d'),f=foto(w,h);g.imageSmoothingQuality='high';lijst.forEach((x,i)=>g.drawImage(Array.isArray(x)?f(...x):f(x),i%per*w,Math.floor(i/per)*h,w,h));return uit;
  },
  proef:(x,w,h,hoek,kip,op)=>foto(w,h)(x,hoek,kip,op),   // één ding vanuit een gekozen hoek, om na te kijken
};
})();
