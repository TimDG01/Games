// Racebaas: de showroom in de garage. Je eigen auto's in een donkere studio, traag draaiend en met de vinger te draaien.
// Showroom.toon(houder,{auto:0|1}) geeft true als het 3D-beeld in houder komt, en false in klassiek of zonder WebGL. Showroom.weg() ruimt op.
window.Showroom=(()=>{
'use strict';
const D=DRIE;let S=null,houder=null,nu=0,vorm=null,loopt=0,vorig=0;
const sleutel=()=>B.kleur+'|'+(sponsorOpAuto()||'')+'|'+JSON.stringify(B.lak||0)+'|'+B.stoel.join()+B.stoel.map(id=>ALLES[id].h.join()).join()+(B.stuk[0]||B.stuk[1]?'|'+B.stuk.join():'');   // ook wat er kapot is
let proef=null,flitsT=-1;   // proef: de lak die je in het kleurenscherm aan het kiezen bent
const mijnLak=()=>vulLak(proef||lak()),blad=(i,k)=>D.doekje(D.lakBlad({spons:sponsorOpAuto(),l:mijnLak(),nr:nummer(B.stoel[i]),team:0,helm:(ALLES[B.stoel[i]]||RIJDERS[0]).h,cam:i?'#ffe14a':'#14161c'},k||(D.r.capabilities.maxTextureSize>=4096?1.75:1)));
const zicht={hoek:.62,snel:.22,sleep:null,schuif:0,doel:0,kip:.2};
function studio(){   // de omgeving die in de lak spiegelt: een donkere hal met grote lampen
  const s=new THREE.Scene(),g=new THREE.BoxGeometry(1,1,1),b=(x,y,z,w,h,d,k,f)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(k).multiplyScalar(f)}));m.position.set(x,y,z);m.scale.set(w,h,d);s.add(m);return m;};
  const kamer=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x0b0e16,side:THREE.BackSide}));kamer.scale.set(60,30,60);kamer.position.y=8;s.add(kamer);
  b(0,20,0,26,.5,5,'#fff6e6',17);b(0,19,-13,30,.5,2.2,'#e8f0ff',10);b(0,19,13,30,.5,2.2,'#e8f0ff',10);
  b(-27,8,0,.5,9,22,'#bcd2ff',3.2);b(27,8,6,.5,8,14,'#ffd9b0',4);b(4,7,-27,30,5,.5,'#dfe8ff',2.4);b(0,7,27,18,5,.5,'#cfdcff',1.6);b(0,-6,0,60,.5,60,'#14171f',1);
  const p=new THREE.PMREMGenerator(D.r),t=p.fromScene(s,.02,.1,120);p.dispose();s.traverse(q=>{if(q.material)q.material.dispose();});g.dispose();return t;
}
function bouw(){
  const r=D.r,sc=new THREE.Scene(),env=studio();sc.environment=env.texture;sc.background=new THREE.Color(0x05070b);sc.fog=null;
  if(!vorm){const f=innerWidth*devicePixelRatio>700?2:1;vorm={romp:D.autoVorm(2),wiel:D.wielVorm(2),ring:D.ringVorm(2),blad:D.doekje(D.wielBlad())};vorm.blad.vast=true;}
  const cam=new THREE.PerspectiveCamera(26,1,1,400),zon=new THREE.DirectionalLight(0xfff1dc,1.5);zon.position.set(14,42,18);zon.castShadow=true;zon.shadow.mapSize.set(1024,1024);const q=zon.shadow.camera;q.left=q.bottom=-23;q.right=q.top=23;q.near=10;q.far=90;zon.shadow.bias=-.0006;zon.shadow.normalBias=.05;zon.shadow.radius=3;sc.add(zon,zon.target);
  // vloer: donker en half doorzichtig over een gespiegelde auto, met een lichtvlek in het midden
  const vl=new THREE.Mesh(new THREE.PlaneGeometry(340,340),new THREE.MeshBasicMaterial({transparent:true,map:D.doekje(D.canvasje(512,512,(g,w)=>{const v=g.createRadialGradient(w/2,w/2,6,w/2,w/2,w/2);v.addColorStop(0,'rgba(64,70,86,.72)');v.addColorStop(.09,'rgba(44,49,63,.78)');v.addColorStop(.24,'rgba(19,22,31,.9)');v.addColorStop(.5,'rgba(10,12,19,.97)');v.addColorStop(1,'rgba(7,9,14,0)');g.fillStyle=v;g.fillRect(0,0,w,w);}))}));vl.rotation.x=-Math.PI/2;vl.renderOrder=2;sc.add(vl);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.5}));sm.rotation.x=-Math.PI/2;sm.position.y=.03;sm.receiveShadow=true;sm.renderOrder=3;sc.add(sm);
  const vlek=D.doekje(D.canvasje(256,128,(g,w,h)=>{g.filter='none';g.translate(w/2,h/2);g.scale(2.1,2.1);g.shadowColor='#000';g.shadowBlur=16;g.shadowOffsetX=4000;g.translate(-4000/2.1,0);g.fillStyle='#000';schaduwAuto(g);g.fill();}));
  // achterwand: een zachte gloed in de kleur van het team
  const a=mijnLak().a,wand=new THREE.Mesh(new THREE.PlaneGeometry(260,90),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:D.doekje(D.canvasje(256,128,(g,w,h)=>{g.save();g.scale(2,1);const v=g.createRadialGradient(64,h*.0,2,64,h*.0,h*.62);v.addColorStop(0,tint(a,.05).replace(')',',.34)').replace('rgb','rgba'));v.addColorStop(.5,tint(a,-.45).replace(')',',.12)').replace('rgb','rgba'));v.addColorStop(1,'rgba(10,13,21,0)');g.fillStyle=v;g.fillRect(0,0,w,h);g.restore();}))}));wand.renderOrder=-1;sc.add(wand);
  const maakAuto=i=>{
    const t=blad(i),stuk=B.stuk[i];   // een kapotte auto staat er zonder zijn vleugel of wiel
    const m=D.autoMat({map:t,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15},true),mw=D.autoMat({map:vorm.blad,envMapIntensity:.9}),mr=D.autoMat({color:D.ringKleur('Z'),envMapIntensity:.3}),G=new THREE.Group(),zet=(o,spiegel)=>{
      const b=new THREE.Mesh(stuk==='voor'||stuk==='achter'?D.breek(vorm.romp,stuk).zonder:vorm.romp,m);b.castShadow=b.receiveShadow=!spiegel;o.add(b);
      D.WIEL.forEach(([x,z,st,br],n)=>{const w=new THREE.Group();w.position.set(x,st,z);w.scale.set(st,st,z>0?br:-br);w.rotation.y=n<2?.0:0;w.visible=!(stuk==='veer'&&n===0);for(const q of[new THREE.Mesh(vorm.wiel,mw),new THREE.Mesh(vorm.ring,mr)]){q.castShadow=!spiegel&&q.material===mw;q.receiveShadow=!spiegel;q.rotation.z=n*.7;w.add(q);}o.add(w);});};
    const echt=new THREE.Group(),sp=new THREE.Group();zet(echt);zet(sp,1);sp.scale.y=-1;G.add(echt,sp);G.lakm=m;G.scale.setScalar(36/AUTO);   // de studio is gemaakt voor een auto van 36 lang
    D.afwerking(m,mijnLak().g);
    const c=new THREE.Mesh(new THREE.PlaneGeometry(256/2.1*D.SCH,128/2.1*D.SCH),new THREE.MeshBasicMaterial({map:vlek,transparent:true,opacity:.85,depthWrite:false}));c.rotation.x=-Math.PI/2;c.position.y=.02;c.renderOrder=3;G.add(c);G.wielen=[...echt.children.slice(1),...sp.children.slice(1)];return G;};
  const autos=[0,1].map(maakAuto);sc.add(autos[0],autos[1]);
  return S={sc,cam,env,autos,wand,vlek,zon,sleutel:sleutel(),kleur:B.kleur+JSON.stringify(B.lak||0)};
}
/* De foto van je eigen auto: gemaakt van het 3D-beeld zelf en op dit toestel bewaard. Ze staat er meteen, tot het 3D-beeld klaar is en het vloeiend overneemt. */
const FOTO='racebaas-foto',HOEK=.62,KIP=.2;let foto=null,fotoT=0,hint=null;   // foto: {k: welke auto, v: versie, u: beeld}
const fotoImg=new Image();fotoImg.className='kijkfoto';fotoImg.alt='';
if(!licht)try{foto=JSON.parse(localStorage.getItem(FOTO));if(foto&&foto.u)fotoImg.src=foto.u;else foto=null;}catch(e){foto=null;}
const isDoos=h=>typeof kijkdoos!=='undefined'&&h===kijkdoos,haal=e=>{if(e&&e.parentNode)e.parentNode.removeChild(e);};
function wacht(h){   // wat er staat zolang er geen 3D-beeld is; geeft true als dat je eigen auto is
  haal(hint);haal(fotoImg);fotoImg.classList.remove('weg');if(!isDoos(h)||proef||S&&!S.oud&&S.sleutel===sleutel())return false;
  if(foto&&!nu&&foto.k===sleutel()){if(!zicht.sleep){zicht.hoek=HOEK;zicht.kip=KIP;zicht.snel=0;}h.appendChild(fotoImg);return true;}
  if(!D.klaar){hint=hint||el('<div class="kijkwacht">Je auto wordt klaargezet…</div>');h.appendChild(hint);}return false;
}
function neemOver(){haal(hint);if(fotoImg.parentNode&&!fotoImg.classList.contains('weg')){fotoImg.classList.add('weg');const p=fotoImg.parentNode;setTimeout(()=>{if(fotoImg.parentNode===p&&fotoImg.classList.contains('weg'))haal(fotoImg);},450);}}
function maakFoto(b){   // één keer per auto en per versie, op een rustig moment
  const k=sleutel(),v=typeof SITE_VERSION==='undefined'?'':SITE_VERSION;if(!isDoos(houder)||proef||nu||zicht.schuif||S.oud||S.sleutel!==k||foto&&foto.k===k&&foto.v===v)return;
  const h=zicht.hoek,q=zicht.kip;zicht.hoek=HOEK;zicht.kip=KIP;teken3(b.width,b.height);zicht.hoek=h;zicht.kip=q;
  const c=doek(Math.round(b.width*2),Math.round(b.height*2));c.getContext('2d').drawImage(D.cv,0,0,c.width,c.height);foto={k,v,u:c.toDataURL('image/jpeg',.84)};fotoImg.src=foto.u;try{localStorage.setItem(FOTO,JSON.stringify(foto));}catch(e){}
}
function klaar(){   // op het startscherm: de studio alvast bouwen, zodat ze na Start meteen staat
  if(S||houder||!D.klaar)return;bouw();teken3(360,190);
}
function beeldje(t){
  loopt=0;if(!houder||!S)return;if(!houder.isConnected){weg();return;}
  loopt=requestAnimationFrame(beeldje);const dt=Math.min(.05,(t-vorig)/1000||0);
  if(document.hidden||state!=='hub'&&!proef){vorig=t;return;}const b=houder.getBoundingClientRect();if(b.width<2||b.bottom<0||b.top>innerHeight)return;vorig=t;
  if(!zicht.sleep){zicht.snel+=((zicht.rust?0:.22)-zicht.snel)*Math.min(1,dt*1.6);zicht.hoek+=zicht.snel*dt;zicht.kip+=(.2-zicht.kip)*Math.min(1,dt*.8);}
  zicht.schuif+=(nu-zicht.schuif)*(1-Math.exp(-dt*6));if(Math.abs(nu-zicht.schuif)<.0008)zicht.schuif=nu;
  if(flitsT>=0){flitsT+=dt;D.flits.value=smalF(-17,24,flitsT/.85);if(flitsT>.95){flitsT=-1;D.flits.value=-99;}}
  if(fotoT>0&&!zicht.sleep){fotoT-=dt;if(fotoT<=0)maakFoto(b);}
  teken3(b.width,b.height);neemOver();
}
const smalF=(a,b,t)=>a+(b-a)*t;
function verf(l,grof){   // een andere lak proberen (null: terug naar de echte). grof: vlug, terwijl je aan een balk schuift
  proef=l;if(!S)return;S.sleutel=sleutel();if(!l){S.sleutel='';return;}const G=S.autos[nu],o=G.lakm.map;G.lakm.map=blad(nu,grof?.6:0);o.dispose();D.afwerking(G.lakm,mijnLak().g);if(!grof)flitsT=0;
}
function teken3(w,h){
  const r=D.r,pr=Math.min(devicePixelRatio||1,2);if(S.w!==w||S.h!==h||S.pr!==pr||r.eigenaar!=='showroom'){S.w=w;S.h=h;S.pr=pr;r.eigenaar='showroom';r.setPixelRatio(pr);r.setSize(w,h,false);}
  r.toneMappingExposure=1.22;r.shadowMap.enabled=true;
  const v=w/h,cam=S.cam,af=Math.max((proef?39:42)/v/Math.tan(13*Math.PI/180)/2+7,13.5/Math.tan(13*Math.PI/180)/2*1.55+10),kip=zicht.kip;cam.aspect=v;cam.position.set(0,2.6+Math.sin(kip)*af,Math.cos(kip)*af);cam.lookAt(0,2.4,0);cam.updateProjectionMatrix();
  S.wand.position.set(0,44,-90);
  const br=30+26*v;S.autos.forEach((a,i)=>{const p=i-zicht.schuif;a.visible=Math.abs(p)<.995;a.position.x=p*br;a.rotation.y=zicht.hoek+p*.9;});
  r.info.reset();r.render(S.sc,cam);
}
function vingers(h){
  if(h.showroom_)return;h.showroom_=1;h.style.touchAction='none';const stop=e=>{e.stopPropagation();};
  h.addEventListener('pointerdown',e=>{stop(e);if(zicht.sleep)return;zicht.sleep={id:e.pointerId,x:e.clientX,y:e.clientY};zicht.snel=0;try{h.setPointerCapture(e.pointerId);}catch(q){}});
  h.addEventListener('pointermove',e=>{stop(e);const s=zicht.sleep;if(!s||s.id!==e.pointerId)return;const dx=(e.clientX-s.x)*.011;zicht.hoek+=dx;zicht.snel=zicht.snel*.6+dx*60*.4;zicht.kip=kl(zicht.kip+(e.clientY-s.y)*.005,.05,.95);s.x=e.clientX;s.y=e.clientY;});
  const los=e=>{stop(e);if(zicht.sleep&&zicht.sleep.id===e.pointerId){zicht.sleep=null;zicht.snel=kl(zicht.snel,-5,5);}};h.addEventListener('pointerup',los);h.addEventListener('pointercancel',los);
  for(const n of['touchstart','touchmove'])h.addEventListener(n,stop,{passive:true});
}
function start(){
  if(!houder||!D.klaar)return;try{if(S&&(S.oud||S.sleutel!==sleutel()))sloop();const nieuw=!S;if(!S)bouw();S.w=0;if(nieuw)zicht.schuif=nu;houder.appendChild(D.cv);D.r.eigenaar='';if(!loopt)loopt=requestAnimationFrame(beeldje);fotoT=.9;}catch(e){plat(e);}
}
function eigen(){   // terug naar de lak die echt op de auto zit
  if(!proef)return;proef=null;flitsT=-1;D.flits.value=-99;if(!S)return;const k=B.kleur+JSON.stringify(B.lak||0);if(S.kleur!==k){S.oud=1;return;}   // andere kleur gekozen: de studio wordt opnieuw gebouwd zodra ze weer nodig is
  const G=S.autos[nu],o=G.lakm.map;G.lakm.map=blad(nu);o.dispose();D.afwerking(G.lakm,mijnLak().g);
}
function plat(e){const h=houder;haal(hint);haal(fotoImg);D.stuk(e);if(h&&h.plat_){h.plat_();return;}if(proef&&window.Verf){Verf.plat3();return;}if(h){const c=doek(1200,460);c.className='held';held(c);h.appendChild(c);}}
function sloop(){if(!S)return;S.autos.forEach(D.ruim);S.vlek.dispose();S.env.dispose();S.zon.shadow.dispose();S.sc.environment=null;D.ruim(S.sc);S=null;}
function weg(){houder=null;cancelAnimationFrame(loopt);loopt=0;if(D.cv&&D.cv.parentNode&&D.r.eigenaar!=='race')D.cv.parentNode.removeChild(D.cv);}
return{
  toon(h,o){if(!D.kan())return false;nu=o&&o.auto?1:0;houder=h;if(getComputedStyle(h).position==='static')h.style.position='relative';vingers(h);if(wacht(h)&&D.klaar)requestAnimationFrame(()=>setTimeout(start,0));else D.laad(start);setTimeout(()=>{if(D.kapot&&houder===h&&!h.querySelector('canvas'))plat('laden');},4000);return true;},
  weg,sloop,klaar,zicht,verf,eigen,studio,flits(){flitsT=0;},get S(){return S;},teken:teken3,
};
})();
