// Racebaas: de helmen in 3D. Elke rijder heeft een eigen ontwerp: drie kleuren en een patroon (h in spullen.js). Het zijn geen kopieën van echte helmen.
// Helm3.toon(houder,rijder) zet een grote helm neer die je met je vinger draait; false in klassiek of zonder WebGL. Helm3.weg() ruimt op.
// De kleine helmen in de lijsten komen uit helmen.webp: foto's van ditzelfde model, gemaakt met tools/racebaas-helmen.js. Verander je hier iets, maak ze dan opnieuw.
window.Helm3=(()=>{
'use strict';
if(typeof DRIE==='undefined')return null;   // drie.js niet geladen: dan blijven het de foto's
const D=DRIE,zacht=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const VIZIER=[['#2b5f9e',.9],['#a8742a',.95],['#8f98a6',.95],['#20242c',.7],['#4b3a8c',.9]];   // tint van het vizier
/* ---------- vorm ---------- */
// een punt op de helm: a draait rond (0 = voorkant), y is de hoogte van -1 tot 1, op zet het punt iets naar buiten
function punt(a,y,op){
  const s=Math.sqrt(Math.max(0,1-y*y)),p=2.45;let x=s*Math.cos(a),z=s*Math.sin(a);
  const r=Math.pow(Math.pow(Math.abs(x),p)+Math.pow(Math.abs(y),p)+Math.pow(Math.abs(z),p),-1/p)*(1+(op||0));x*=r;y*=r;z*=r;
  const laag=zacht(-.05,-.8,y),voor=zacht(-.1,.8,x);
  x*=x>0?1.1:1.2;x+=.17*laag*voor;if(x<0)x*=1-.1*laag;z*=.9-.1*laag-.05*voor*zacht(.2,-.6,y);
  return[x,y*1.02-(x<0?0:.05*laag),z];
}
function vlies(nu,nv,fn){   // een raster van punten als vlak; fn(u,v) geeft [x,y,z,uu,vv]
  const P=[],U=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=fn(i/nu,j/nv);P.push(q[0],q[1],q[2]);U.push(q[3]||0,q[4]||0);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;
}
const ONDER=-.8;
function schaal(){
  const n=72,m=44,g=vlies(n,m,(u,v)=>{const a=(u*2-1)*Math.PI,y=Math.cos(v*Math.acos(ONDER)),q=punt(a,y);return[q[0],q[1],q[2],(q[0]+1.25)/2.6,(1.05-q[1])/2.1];});
  const N=g.attributes.normal;for(let j=0;j<=m;j++){const a=j,b=n*(m+1)+j,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}   // geen naad achteraan
  for(let i=0;i<=n;i++)N.setXYZ(i*(m+1),0,1,0);return g;
}
const rand=()=>vlies(72,5,(u,v)=>{const q=punt((u*2-1)*Math.PI,ONDER),k=[1.004,1.02,1,.93,.84,.76][Math.round(v*5)],h=[.03,-.01,-.055,-.065,-.02,.12][Math.round(v*5)];return[q[0]*k,q[1]+h,q[2]*k];});   // rubberen rand onderaan
// een stuk dat op de helm ligt, met afgeronde hoeken en een rand die naar de helm loopt. am, ym: midden; ab, yh: halve breedte en hoogte; op: dikte
const lap=(am,ym,ab,yh,op,rond,nu,nv,scheef)=>vlies(nu||20,nv||8,(u,v)=>{const s=u*2-1,t=v*2-1,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(s),rond||5)),1/(rond||5)),r=Math.max(Math.abs(s),Math.abs(t)),q=punt(am+s*ab,ym-t*yh*e+(scheef?scheef(s):0),(typeof op==='function'?op(s,t):op)*(1-Math.pow(r,14))-.004);return[q[0],q[1],q[2],1-u,v];});
/* ---------- beschildering ---------- */
function verf(h,nr){   // van opzij gezien (kijkt naar rechts), dezelfde ontwerpen als de tekening in tekenen.js
  return D.canvasje(1024,1024,g=>{g.scale(1024/100,1024/100);g.translate(-3.5,-2.5);g.scale(1.03,1.03);const[a,b,c,p]=h,v=nr%3;
    const vul=(k,f)=>{g.fillStyle=k;g.beginPath();f();g.fill();},lijn=(k,d,f)=>{g.strokeStyle=k;g.lineWidth=d;g.beginPath();f();g.stroke();};
    g.fillStyle=a;g.fillRect(-10,-10,130,130);
    if(p===0){const golf=(y,d)=>{g.moveTo(-10,y+9);g.quadraticCurveTo(38,y-12,115,y+14);if(d){g.lineTo(115,y+14+d);g.quadraticCurveTo(38,y-12+d,-10,y+9+d);}};
      vul(b,()=>{golf(56);g.lineTo(115,120);g.lineTo(-10,120);});vul(c,()=>golf(56,6));lijn(tint(c,.35),.7,()=>golf(65));if(v)lijn(c,1.1,()=>golf(50));vul(c,()=>{g.moveTo(-10,14);g.quadraticCurveTo(30,2,62,2);g.lineTo(70,2);g.quadraticCurveTo(34,8,-10,24);});}
    if(p===1){const band=(x,d)=>{g.moveTo(x,-5);g.lineTo(x+d,-5);g.quadraticCurveTo(x-8+d*.8,45,x-26+d*.5,110);g.lineTo(x-26,110);g.quadraticCurveTo(x-8,45,x,-5);};
      vul(b,()=>band(30,22));vul(c,()=>band(55,7));vul(c,()=>band(24,3));if(v)vul(b,()=>band(65,2.4));lijn(tint(a,-.35),.5,()=>{g.moveTo(63.5,-5);g.quadraticCurveTo(54,45,34,110);});}
    if(p===2){vul(b,()=>{g.moveTo(-10,-10);g.lineTo(115,-10);g.lineTo(115,20);g.quadraticCurveTo(50,24,-10,38);});vul(c,()=>{g.moveTo(115,20);g.quadraticCurveTo(50,24,-10,38);g.lineTo(-10,41);g.quadraticCurveTo(50,27,115,23);});
      for(let i=0;i<4;i++)vul(i===3&&v?b:c,()=>{const x=8+i*11,y=70-i*2;g.moveTo(x,y);g.lineTo(x+13,y-28+i*3);g.lineTo(x+20,y-28+i*3);g.lineTo(x+8,y);});vul(b,()=>{g.moveTo(-10,80);g.lineTo(115,74);g.lineTo(115,120);g.lineTo(-10,120);});}
    if(p===3){vul(b,()=>{g.arc(35,48,25,0,TAU);});lijn(c,1.2,()=>{g.arc(35,48,22.5,0,TAU);});vul(c,()=>{for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5,r=i%2?7.5:18;g.lineTo(35+Math.cos(q)*r,48+Math.sin(q)*r);}});
      vul(b,()=>{g.moveTo(52,82);g.lineTo(115,70);g.lineTo(115,120);g.lineTo(-10,120);g.lineTo(-10,90);});vul(c,()=>{g.moveTo(52,79);g.lineTo(115,67);g.lineTo(115,70);g.lineTo(52,82);});}
    const w=g.createLinearGradient(0,60,0,100);w.addColorStop(0,'rgba(0,0,0,0)');w.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=w;g.fillRect(-10,-10,130,130);});
}
const vizierBlad=(k,code,b)=>D.canvasje(1024,256,g=>{   // het vizier met een strook bovenaan waar de code van de rijder op staat
  g.fillStyle=k;g.fillRect(0,0,1024,256);g.fillStyle=b;g.fillRect(0,0,1024,62);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,62,1024,4);
  g.fillStyle=licht_(b)?'#14161c':'#ffffff';g.font='800 40px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const x of[512,250,774])g.fillText(code,x,36);});
const licht_=k=>{const n=parseInt(k.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140;};
let vorm=null;
function vormen(){
  if(vorm)return vorm;const L=(am,y,ab,h,op,r,nu,nv,s)=>lap(am,y,ab,h,op,r,nu,nv,s),daal=s=>-.05*s*s;
  vorm={schaal:schaal(),rand:rand(),rubber:L(0,.1,1.4,.365,.022,3.4,48,12,daal),vizier:L(0,.1,1.33,.315,.042,3.4,48,14,daal),
    zwart:[L(0,-.55,.2,.05,.012,4),L(.42,-.53,.13,.045,.012,4),L(-.42,-.53,.13,.045,.012,4),L(.3,.74,.13,.028,.016,3),L(-.3,.74,.13,.028,.016,3)],
    draai:[L(1.36,.06,.13,.12,.06,2,14,10),L(-1.36,.06,.13,.12,.06,2,14,10)],knop:[L(1.36,.06,.06,.055,.075,2,12,8),L(-1.36,.06,.06,.055,.075,2,12,8)],
    vleugel:L(Math.PI,.36,.62,.16,(s,t)=>.02+.1*zacht(-1,.8,t),4,24,12)};
  for(const k in vorm)[].concat(vorm[k]).forEach(g=>{g.vast=true;});return vorm;
}
function maak(x){
  const V=vormen(),G=new THREE.Group(),h=x.h,nr=x.id.charCodeAt(0)+x.id.charCodeAt(1)*3+x.id.charCodeAt(2),z=VIZIER[nr%VIZIER.length],F=o=>new THREE.MeshPhysicalMaterial(Object.assign({side:THREE.DoubleSide},o)),doe=(g,m)=>[].concat(g).forEach(q=>{const b=new THREE.Mesh(q,m);b.castShadow=true;G.add(b);});
  const lak=F({map:D.doekje(verf(h,nr)),roughness:.3,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.85});doe(V.schaal,lak);
  const zw=F({color:0x0b0c10,roughness:.62});doe(V.rand,zw);doe(V.rubber,zw);doe(V.zwart,zw);
  doe(V.vizier,F({map:D.doekje(vizierBlad(z[0],x.code,h[2])),metalness:z[1],roughness:.07,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.25}));
  doe(V.draai,F({color:new THREE.Color(h[2]),roughness:.35,clearcoat:1,envMapIntensity:.8}));doe(V.knop,F({color:0xb9c0cc,metalness:1,roughness:.25}));
  doe(V.vleugel,F({color:new THREE.Color(h[1]),roughness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.85}));return G;
}
/* ---------- studio ---------- */
let S=null,houder=null,wie=null,loopt=0,vorig=0;const zicht={hoek:-.75,snel:.5,kip:.12,sleep:null};
function licht3(sc){const zon=new THREE.DirectionalLight(0xfff1dc,1.6);zon.position.set(2.5,6,4);zon.castShadow=true;zon.shadow.mapSize.set(1024,1024);const q=zon.shadow.camera;q.left=q.bottom=-2;q.right=q.top=2;q.near=2;q.far=14;zon.shadow.bias=-.002;zon.shadow.normalBias=.02;zon.shadow.radius=3;sc.add(zon,zon.target);return zon;}
function bouw(x){
  const sc=new THREE.Scene(),env=Showroom.studio(),k=GRAAD[x.graad].c;sc.environment=env.texture;
  const bg=D.doekje(D.canvasje(256,256,(g,w)=>{g.fillStyle='#0a0e1a';g.fillRect(0,0,w,w);const v=g.createRadialGradient(128,110,4,128,110,150);v.addColorStop(0,tint(k,-.45));v.addColorStop(1,'#0a0e1a');g.fillStyle=v;g.fillRect(0,0,w,w);}));bg.flipY=true;sc.background=bg;
  const zon=licht3(sc),vl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({opacity:.5}));vl.rotation.x=-Math.PI/2;vl.position.y=-.81;vl.receiveShadow=true;sc.add(vl);
  const helm=maak(x);sc.add(helm);S={sc,env,bg,zon,helm,id:x.id,cam:new THREE.PerspectiveCamera(24,1,.1,40)};
}
function sloop(){if(!S)return;S.env.dispose();S.bg.dispose();S.zon.shadow.dispose();S.sc.environment=S.sc.background=null;D.ruim(S.sc);S=null;}
function camera(c,v,kip,ruim){const af=1.23/Math.tan(12*Math.PI/180)*(ruim||1.06)/Math.min(1,v);c.aspect=v;c.position.set(0,-.02+Math.sin(kip)*af,Math.cos(kip)*af);c.lookAt(0,-.02,0);c.updateProjectionMatrix();}
function teken(w,h){
  const r=D.r,pr=Math.min(devicePixelRatio||1,2);if(S.w!==w||S.h!==h||r.eigenaar!=='helm'){S.w=w;S.h=h;r.eigenaar='helm';r.setPixelRatio(pr);r.setSize(w,h,false);}
  r.toneMappingExposure=1.15;r.shadowMap.enabled=true;camera(S.cam,w/h,zicht.kip,1.16);S.helm.position.y=.09;S.helm.rotation.y=zicht.hoek;r.info.reset();r.render(S.sc,S.cam);
}
function beeldje(t){
  loopt=0;if(!houder||!S)return;const b=houder.getBoundingClientRect();if(!houder.isConnected||b.width<2){weg();return;}
  loopt=requestAnimationFrame(beeldje);const dt=Math.min(.05,(t-vorig)/1000||0);vorig=t;if(document.hidden||b.bottom<0||b.top>innerHeight)return;
  if(!zicht.sleep){zicht.snel+=(.5-zicht.snel)*Math.min(1,dt*1.6);zicht.hoek+=zicht.snel*dt;zicht.kip+=(.12-zicht.kip)*Math.min(1,dt*.8);}
  teken(b.width,b.height);
}
function start(){
  if(!houder||!D.klaar)return;try{if(S&&S.id!==wie.id)sloop();if(!S)bouw(wie);S.w=0;teken(houder.clientWidth||300,houder.clientHeight||190);houder.appendChild(D.cv);if(!loopt)loopt=requestAnimationFrame(beeldje);}catch(e){houder=null;D.stuk(e);}
}
function vingers(h){
  h.style.touchAction='none';const stop=e=>e.stopPropagation();
  h.addEventListener('pointerdown',e=>{stop(e);if(zicht.sleep)return;zicht.sleep={id:e.pointerId,x:e.clientX,y:e.clientY};zicht.snel=0;try{h.setPointerCapture(e.pointerId);}catch(q){}});
  h.addEventListener('pointermove',e=>{stop(e);const s=zicht.sleep;if(!s||s.id!==e.pointerId)return;const dx=(e.clientX-s.x)*.012;zicht.hoek+=dx;zicht.snel=zicht.snel*.6+dx*60*.4;zicht.kip=kl(zicht.kip+(e.clientY-s.y)*.006,-.35,1.1);s.x=e.clientX;s.y=e.clientY;});
  const los=e=>{stop(e);if(zicht.sleep&&zicht.sleep.id===e.pointerId){zicht.sleep=null;zicht.snel=kl(zicht.snel,-6,6);}};h.addEventListener('pointerup',los);h.addEventListener('pointercancel',los);
  for(const n of['touchstart','touchmove'])h.addEventListener(n,stop,{passive:true});
}
function weg(){const h=houder;houder=null;zicht.sleep=null;cancelAnimationFrame(loopt);loopt=0;if(D.cv&&D.cv.parentNode&&D.cv.parentNode===h)h.removeChild(D.cv);if(D.klaar)sloop();}
return{
  toon(h,x){if(!D.kan())return false;if(window.Showroom)Showroom.weg();weg();houder=h;wie=x;zicht.hoek=-.75;zicht.snel=0;vingers(h);D.laad(start);return true;},
  weg,zicht,
  // enkel voor tools/racebaas-helmen.js: alle helmen op één blad met doorzichtige achtergrond
  blad(lijst,m,per){
    const oud=D.r,c=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.CustomToneMapping;r.toneMappingExposure=1.15;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.setSize(m*2,m*2,false);
    D.r=r;const env=Showroom.studio();D.r=oud;const uit=doek(m*per,m*Math.ceil(lijst.length/per)),g=uit.getContext('2d'),cam=new THREE.PerspectiveCamera(24,1,.1,40);g.imageSmoothingQuality='high';
    lijst.forEach((x,i)=>{const sc=new THREE.Scene();sc.environment=env.texture;licht3(sc);const h=maak(x);h.rotation.y=-.62;h.position.x=.03;sc.add(h);camera(cam,1,.1,1.07);r.render(sc,cam);g.drawImage(c,i%per*m,Math.floor(i/per)*m,m,m);D.ruim(sc);});return uit;
  },
};
})();
