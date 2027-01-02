/* Scheldeschipper: de haven van bovenaf in 3D (mooie lay-out; na three.js, varen.js en boten3d.js).
   KM.haven.open(houder,H,{rand:{boven,onder,links,rechts},kwaliteit}) -> {teken(dt), maat(rand), weg(), plek(x,z), kwaliteit()}
     rand      wat er door knoppen bedekt is (in px): boot en ligvak blijven daarbuiten
     teken(dt) een beeld; H.stap(dt) roept het spel zelf op
     plek(x,z) waar een punt op het scherm staat ({x,y} in px)
   Lukt WebGL niet, dan neemt haven2d.js over (als dat geladen is). */
(function(){ 'use strict';
const KM=window.KM=window.KM||{};if(typeof THREE==='undefined'||!KM.boten3d)return;
const T=THREE,PI=Math.PI,cos=Math.cos,sin=Math.sin,min=Math.min,max=Math.max,abs=Math.abs,hyp=Math.hypot;
const GR=KM.boten3d.gereed,Bouw=GR.Bouw,lin=GR.lin,doek=GR.doek;
const klem=(v,a,b)=>v<a?a:v>b?b:v,kleur=c=>new T.Color().fromArray(lin(c)),zachtjes=(dt,s)=>1-Math.exp(-dt*s);
let R_=null,KWAL=0;   // een tekenaar voor alle havens (telefoons kunnen er maar enkele aan)
function tekenaar(){if(R_)return R_;
  const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.82;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.domElement.style.cssText='display:block;position:absolute;left:0;top:0;width:100%;height:100%';
  r.domElement.addEventListener('webglcontextlost',e=>e.preventDefault());return R_=r;}

// ---- water: twee golfkaarten die over elkaar schuiven, met lichte toppen en lucht erin weerspiegeld ----
let GOLF=null;
function golfkaart(){if(GOLF)return GOLF;const N=256,R=GR.toeval(7),ws=[];for(let i=0;i<30;i++){const k=3+Math.floor(Math.pow(R(),1.4)*17),a=R(6.283);ws.push([Math.round(cos(a)*k),Math.round(sin(a)*k),R(6.283),1/Math.pow(k+1,.9)]);}
  const h=new Float32Array(N*N),sn=new Float32Array(2048);for(let i=0;i<2048;i++)sn[i]=sin(i/2048*6.28318);let mn=9,mx=-9;
  for(const w of ws){const f=w[2]/6.28318*2048;for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]+=sn[((w[0]*x+w[1]*y)*8+f)&2047]*w[3];}
  for(let i=0;i<h.length;i++){h[i]=h[i]*.3-abs(h[i])*.7;mn=min(mn,h[i]);mx=max(mx,h[i]);}
  const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=(h[y*N+(x+1)%N]-h[i])*5,dy=(h[((y+1)%N)*N+x]-h[i])*5,l=hyp(dx,dy,1);d[i*4]=127-127*dx/l;d[i*4+1]=127-127*dy/l;d[i*4+2]=127+127/l;d[i*4+3]=255*(h[i]-mn)/(mx-mn);}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return GOLF=t;}
function water(U,tint){
  const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.2,metalness:.02,envMapIntensity:.55}),u={golf:{value:golfkaart()},tijd:{value:0},maatU:{value:U},diep:{value:kleur(tint[0])},top:{value:kleur(tint[1])}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPlek;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPlek=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPlek;uniform sampler2D golf;uniform float tijd;uniform float maatU;uniform vec3 diep;uniform vec3 top;vec4 g1;vec4 g2;vec4 g3;')
      .replace('#include <map_fragment>','vec2 p=vPlek/maatU;g1=texture2D(golf,p*1.5+tijd*vec2(.010,.006));g2=texture2D(golf,p.yx*2.6+tijd*vec2(-.009,.013));g3=texture2D(golf,p*.21+tijd*vec2(.003,-.002));float hg=g1.a*.55+g2.a*.45;float tp=smoothstep(.66,1.02,hg);diffuseColor.rgb=mix(diep,top,tp*tp*.4+(g3.a-.72)*.3+.07);')
      .replace('#include <normal_fragment_maps>','vec2 nn=(g1.rg-.5)*.55+(g2.gr-.5)*.5;normal=normalize((viewMatrix*vec4(normalize(vec3(nn.x,1.,nn.y)),0.)).xyz);');};
  const w=new T.Mesh(new T.PlaneGeometry(U*44,U*44),m);w.rotation.x=-PI/2;w.receiveShadow=true;w.userData.tijd=u.tijd;return w;}

// ---- schuim: wolkjes die groter en lichter worden ----
let SCHUIMT=null;
const schuimbeeld=()=>SCHUIMT||(SCHUIMT=doek(128,128,g=>{const R=GR.toeval(31);for(let i=0;i<300;i++){const a=R(6.283),d=Math.pow(R(),.75)*54,r=R(1.5,8)*(1-d/90);g.fillStyle='rgba(255,255,255,'+(R(.1,.5)*(1-d/62)).toFixed(3)+')';g.beginPath();g.arc(64+cos(a)*d,64+sin(a)*d,r,0,7);g.fill();}}));
class Schuim{
  constructor(n){this.n=n;this.i=0;const g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);b.rotateX(-PI/2);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;
    this.a=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.b=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.a.setUsage(T.DynamicDrawUsage);this.b.setUsage(T.DynamicDrawUsage);g.setAttribute('pa',this.a);g.setAttribute('pb',this.b);g.instanceCount=n;
    this.u={tijd:{value:0},beeld:{value:schuimbeeld()}};for(let i=0;i<n;i++)this.b.array[i*4]=-999;
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.u,
      vertexShader:'attribute vec4 pa;attribute vec4 pb;uniform float tijd;varying vec2 vu;varying float va;void main(){float l=(tijd-pb.x)/pb.y;float s=l>1.||l<0.?0.:pa.z*(.55+l*pb.z);float c=cos(pa.w+l*.5),d=sin(pa.w+l*.5);vu=uv;va=pb.w*(1.-l)*(1.-l)*smoothstep(0.,.06,l);vec3 p=vec3(pa.x+(position.x*c-position.z*d)*s,position.y,pa.y+(position.x*d+position.z*c)*s);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:'uniform sampler2D beeld;varying vec2 vu;varying float va;void main(){float a=texture2D(beeld,vu).a*va;if(a<.004)discard;gl_FragColor=vec4(.93,.98,1.,min(.92,a*1.5));}'}));this.m.frustumCulled=false;this.m.renderOrder=2;}
  nieuw(x,z,maat,duur,groei,kracht){const i=this.i=(this.i+1)%this.n,a=this.a.array,b=this.b.array;a[i*4]=x;a[i*4+1]=z;a[i*4+2]=maat;a[i*4+3]=Math.random()*6.28;b[i*4]=this.u.tijd.value;b[i*4+1]=duur;b[i*4+2]=groei;b[i*4+3]=kracht;this.vuil=true;}
  stap(dt){this.u.tijd.value+=dt;if(this.vuil){this.a.needsUpdate=this.b.needsUpdate=true;this.vuil=false;}}
}
// zachte witte rand op de waterlijn
function waterrand(L,B){const t=doek(512,160,(g,w,h)=>{const P=KM.varen.hoekpunten({romp:true,x:0,z:0,hoek:0,L:1,B:1}),teken=(m,k,b)=>{g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](w/2+p[0]*(w-60)*m,h/2+p[1]*(h-60)*m));g.closePath();g.strokeStyle=k;g.lineWidth=b;g.lineJoin='round';g.stroke();};teken(1.02,'rgba(255,255,255,.10)',30);teken(1.01,'rgba(255,255,255,.22)',18);teken(1,'rgba(255,255,255,.6)',8);});
  const m=new T.Mesh(new T.PlaneGeometry(L*512/452,B*160/100),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.renderOrder=3;return m;}

// ---- land per streek ----
const STREEK={
  nl:{muur:['#a5482f','#b86a42','#8c3b2a','#e9dfc9','#c98a52'],dak:['#4a4f57','#8f3d2c','#5b3a34'],trap:1,boom:'loof',grond:'#7f9a55'},
  de:{muur:['#a2452f','#8f3a2a','#b5593a','#dcd2bd'],dak:['#40464e','#556066','#7a3328'],boom:'loof',grond:'#7a9656'},
  noord:{muur:['#a62f26','#d99a2b','#f0ede2','#c4452e','#3f6f86'],dak:['#3b424a','#54433c','#2f3a40'],boom:'spar',grond:'#6b8f57'},
  spanje:{muur:['#f0d9a8','#e7b184','#f4ecd9','#d98d63','#e9c77c'],dak:['#b5552f','#c4683c'],boom:'palm',grond:'#b0a566'},
  portugal:{muur:['#f4efe2','#f0cf6b','#9cc4d4','#e8a08e','#f6f2e8'],dak:['#c05a33','#b24c2b'],boom:'palm',grond:'#a3a665'},
  italie:{muur:['#e8a45c','#d9785a','#f0d596','#eab9a0','#c96a4e'],dak:['#a84f30','#b8633f'],boom:'pijn',grond:'#9aa35c'},
  stad:{muur:['#8e4a36','#a86a4c','#c9bda6','#7a6a5c','#b9b2a4'],dak:['#4a4c50','#5d5a56'],plat:1,boom:'loof',grond:'#7f9a62'},
  tropen:{muur:['#f0e0b8','#e6b98a','#f6efe0','#9cc0b0','#e0a070'],dak:['#9a4a30','#6f7a78'],boom:'palm',grond:'#8fa658'},
  stad2:{muur:['#f0ece0','#dfe6e4','#f0cf8e','#cfd9dc','#e7b79c'],dak:['#b5552f','#8d9698'],plat:1,boom:'palm',grond:'#7fa65e'},
  marokko:{muur:['#f4efe3','#eddcb9','#f7f4ec','#e4c79a'],dak:['#e9e1cf'],plat:1,boom:'palm',grond:'#cdb37c'}};
const LANDEN={Nederland:'nl','België':'nl',Duitsland:'de',Noorwegen:'noord',Spanje:'spanje',Portugal:'portugal','Italië':'italie',Marokko:'marokko','Verenigde Staten':'stad','Brazilië':'portugal',Ivoorkust:'tropen',Singapore:'stad2','Verenigd Koninkrijk':'stad',Polen:'de','Zuid-Afrika':'portugal',Emiraten:'marokko',China:'stad2'};
let BETON=null;
function beton(){if(BETON)return BETON;BETON=doek(512,512,(g,w,h)=>{const R=GR.toeval(5);g.fillStyle='#b9b6ab';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle='rgba('+(R()<.5?'255,252,240':'70,72,70')+','+R(.1).toFixed(3)+')';g.fillRect(x*128,y*128,128,128);}
    for(let i=0;i<900;i++){g.fillStyle='rgba('+(R()<.5?'255,255,250':'60,60,55')+','+R(.07).toFixed(3)+')';const s=R(1,9);g.fillRect(R(w),R(h),s,s*R(.3,1));}
    for(let i=0;i<14;i++){const x=R(w),y=R(h),l=g.createRadialGradient(x,y,1,x,y,R(14,46));l.addColorStop(0,'rgba(50,50,48,.16)');l.addColorStop(1,'rgba(50,50,48,0)');g.fillStyle=l;g.fillRect(0,0,w,h);}
    g.strokeStyle='rgba(60,60,55,.35)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke();}});
  BETON.wrapS=BETON.wrapT=T.RepeatWrapping;return BETON;}

// ---- gebouwen en dingen op de kade (g = hoeveel meter een maat telt) ----
function huis(b,x,y,z,ry,g,S,R){const w=R(7,11)*g,d=R(8,10)*g,v=2+Math.floor(R(3)),vh=3*g,h=v*vh+.6*g,k=S.muur[Math.floor(R(S.muur.length))],dk=S.dak[Math.floor(R(S.dak.length))];
  b.basis=b.op(x,y,z,0,ry,0);b.blok(w,h,d,0,0,0,k);b.blok(w*1.01,.5*g,d*1.01,0,0,0,'#8f8a80');
  if(S.plat){b.blok(w*1.04,.5*g,d*1.04,0,h,0,'#f6f2e8');b.blok(w*.9,.1*g,d*.9,0,h+.45*g,0,'#d9ceb6');b.blok(w*.3,2*g,d*.3,w*.2,h,-d*.2,k);if(R()<.5)b.bol(1*g,-w*.22,h+.9*g,d*.15,'#f1f1ec');}
  else{const s=new T.Shape(),q=d/2+.5*g,t=d*.44;s.moveTo(-q,0);s.lineTo(q,0);s.lineTo(0,t);const e=new T.ExtrudeGeometry(s,{depth:w+.5*g,bevelEnabled:false});e.rotateY(PI/2);e.translate(-w/2-.25*g,0,0);b.zet(e,dk,0,b.op(0,h,0));
    if(S.trap)for(const a of[1,-1])for(let i=0;i<4;i++)b.blok(.45*g,t*.3,d*(1-i*.25),a*(w/2+.1*g),h+i*t*.27,0,k);b.blok(.9*g,t*.7,.9*g,w*.25,h+t*.5,d*.1,k);if(R()<.4)b.blok(1.7*g,.14*g,2.4*g,-w*.18,h+t*.5,d*.24,'#1d3352','glas',0,0,Math.atan2(t,q));}
  const n=max(2,Math.round(w/(2.6*g)));for(let i=0;i<v;i++)for(let j=0;j<n;j++){const q=-w/2+w*(j+.5)/n,yy=(i+.56)*vh+.3*g;for(const a of[1,-1]){if(i===0&&j===(n>>1)){b.blok(1.2*g,2.2*g,.12*g,q,.1*g,a*d/2,'#3c4c44');continue;}b.blok(1.35*g,1.7*g,.1*g,q,yy-.85*g,a*d/2,'#f4f0e4');b.ruit(1*g,1.35*g,q,yy,a*(d/2+.07*g),a>0?'z+':'z-','#1f3648');}}
  b.basis=null;return hyp(w,d)/2;}
function loods(b,x,y,z,ry,w,d,h,g,k,R){b.basis=b.op(x,y,z,0,ry,0);b.blok(w,h,d,0,0,0,k);for(let i=0;i<w/(1.5*g);i++)for(const a of[1,-1])b.blok(.14*g,h*.96,.14*g,-w/2+(i+.5)*1.5*g,0,a*d/2,'#ffffff',0);
  b.blok(w*1.005,1.1*g,d*1.005,0,h*.84,0,'#2f4658');const s=new T.Shape(),t=d*.09;s.moveTo(-d/2-.4*g,0);s.lineTo(d/2+.4*g,0);s.lineTo(0,t);const e=new T.ExtrudeGeometry(s,{depth:w+.8*g,bevelEnabled:false});e.rotateY(PI/2);e.translate(-w/2-.4*g,0,0);b.zet(e,'#c9ced0',0,b.op(0,h,0));
  const hl=Math.atan2(t,d/2),n=Math.floor(w/(3.1*g));for(let i=0;i<n;i++){const q=-w/2+w*(i+.5)/n;b.blok(.12*g,.1*g,d*.5,q-w/n/2,h+t*.5,d*.25,'#a9b0b3',0,0,0,hl);b.blok(.12*g,.1*g,d*.5,q-w/n/2,h+t*.5,-d*.25,'#a9b0b3',0,0,0,-hl);
    if(i%4===1)b.blok(1.5*g,.16*g,d*.3,q,h+t*.5+.06*g,-d*.24,'#e8f2f4','glas',0,0,-hl);else for(const r of[.13,.26,.39])b.blok(w/n*.86,.16*g,d*.11,q,h+t*(1-r*2)+.16*g,d*r,'#183055','glas',0,0,hl);}
  const m=max(2,Math.floor(w/(6.5*g)));for(let i=0;i<m;i++)for(const a of[1,-1]){const q=-w/2+w*(i+.5)/m;b.blok(3.6*g,h*.6,.16*g,q,0,a*d/2,'#e9ecea');for(let j=1;j<5;j++)b.blok(3.6*g,.08*g,.2*g,q,h*.6*j/5,a*d/2,'#aeb5b7');b.blok(4*g,.2*g,1.1*g,q,h*.63,a*(d/2+.5*g),'#2f4658');}
  b.basis=null;}
function boom(b,x,y,z,g,soort,R){const s=g*R(.85,1.2);
  if(soort==='palm'){b.staaf([x,y,z],[x+.5*s,y+5*s,z],.5*s,'#8a6a48',0,1);for(let i=0;i<8;i++){const a=i/8*6.283+R(.4),c=cos(a),q=sin(a);b.staaf([x+.5*s,y+5*s,z],[x+.5*s+c*1.5*s,y+5.5*s,z+q*1.5*s],.6*s,i%2?'#4f8a3e':'#5d9a46');b.staaf([x+.5*s+c*1.4*s,y+5.5*s,z+q*1.4*s],[x+.5*s+c*2.9*s,y+4.4*s,z+q*2.9*s],.42*s,i%2?'#478038':'#568f40');}}
  else if(soort==='spar'){b.buis(.2*s,.3*s,1*s,x,y,z,'#5f4630',0,6);for(let i=0;i<3;i++)b.buis(0,(1.9-i*.5)*s,2.2*s,x,y+(.8+i*1.3)*s,z,['#2f5f43','#356b4a','#3d7852'][i],0,9);}
  else if(soort==='pijn'){b.buis(.2*s,.34*s,4*s,x,y,z,'#7d5b3e',0,6);for(const q of[[0,4.4,0,2.2],[1.3,4.1,.5,1.5],[-1.2,4.2,-.6,1.5]])b.bol(q[3]*s,x+q[0]*s,y+q[1]*s,z+q[2]*s,'#3f7443',0,1,.42,1);}
  else{b.buis(.22*s,.32*s,1.8*s,x,y,z,'#6f5238',0,6);for(const q of[[0,3.1,0,1.7],[.9,2.6,.5,1.2],[-.9,2.7,-.3,1.25],[.1,2.7,-1,1.1]])b.bol(q[3]*s,x+q[0]*s,y+q[1]*s,z+q[2]*s,['#4c8a45','#57974c','#437d40','#5fa152'][Math.floor(R(4))],0,1,.92,1);}}
// ---- het bekende bouwwerk van elke haven, in eenvoudige vorm. u = een honderdste van het speelveld, +z wijst naar het water ----
const BAKEN={
  kerk(b,u){const m='#a5573d',d='#4a4f57';b.blok(9*u,9*u,22*u,0,0,-8*u,m);b.blok(20*u,8*u,7*u,0,0,-12*u,m);for(const[w,l,z]of[[10,23,-8],[8,21,0]]){const s=new T.Shape();s.moveTo(-w/2*u,0);s.lineTo(w/2*u,0);s.lineTo(0,6*u);const e=new T.ExtrudeGeometry(s,{depth:l*u,bevelEnabled:false});e.translate(0,0,-l/2*u);if(z)b.zet(e,d,0,b.op(0,9*u,z*u));else{e.rotateY(PI/2);b.zet(e,d,0,b.op(0,8*u,-12*u));}}
    b.blok(8*u,23*u,8*u,0,0,6*u,m);b.blok(8.8*u,1*u,8.8*u,0,22.6*u,6*u,'#e9dfc9');for(const a of[-1,1]){b.blok(1.6*u,5*u,.4*u,a*1.9*u,15*u,10.1*u,'#2b2f34');b.blok(.4*u,5*u,1.6*u,a*4.1*u,15*u,6*u,'#2b2f34');}b.zet(new T.CylinderGeometry(1.7*u,1.7*u,.5*u,18),'#f4f0e4',0,b.op(0,12*u,10.1*u,PI/2,0,0));
    b.buis(.1*u,5.2*u,15*u,0,23.5*u,6*u,d,0,4);b.bol(.8*u,0,39*u,6*u,'#e9b23a');},
  havenhuis(b,u,R){const m='#b0543a';b.blok(30*u,9*u,18*u,0,0,-4*u,m);b.blok(31*u,1*u,19*u,0,9*u,-4*u,'#e9dfc9');b.blok(16*u,.6*u,7*u,0,9.6*u,-4*u,'#9fb4bd','glas');for(let i=-3;i<=3;i++)for(const a of[1,-1]){b.blok(2*u,5*u,.4*u,i*4*u,2*u,(-4+a*9.1)*u,'#f4f0e4');b.blok(1.5*u,4.4*u,.5*u,i*4*u,2.3*u,(-4+a*9.1)*u,'#1f3648');}
    b.blok(5*u,9*u,4*u,3*u,9*u,-4*u,'#8f979c');
    // de schuine glazen romp erbovenop
    const e=new T.ConeGeometry(6*u,24*u,6),f=new T.ConeGeometry(6*u,17*u,6);b.zet(e,'#a9cbdc','glas',b.op(-14*u+2*u,21*u,-4*u,0,0,PI/2+.07));b.zet(f,'#8db6cc','glas',b.op(8.5*u,22.4*u,-4*u,0,0,-PI/2+.07));},
  euromast(b,u){b.blok(12*u,2*u,12*u,0,0,0,'#8f8a80');b.buis(1.5*u,2.3*u,40*u,0,1*u,0,'#f0efe9',0,18);b.buis(6.2*u,3*u,3*u,0,24*u,0,'#dfe3e1',0,24);b.buis(6.2*u,6.2*u,1.6*u,0,27*u,0,'#1f3648','glas',24);b.buis(5.4*u,6.4*u,1*u,0,28.6*u,0,'#f0efe9',0,24);b.buis(3*u,3*u,1.6*u,0,29.6*u,0,'#c8352c',0,18);b.buis(.5*u,.9*u,13*u,0,41*u,0,'#c8352c',0,10);b.buis(1.5*u,1.5*u,2*u,0,45*u,0,'#1f3648','glas',14);},
  hoogoven(b,u){for(const[x,z,h]of[[-12,-6,34],[-5,-9,40]]){for(let i=0;i<8;i++)b.buis((2-i*.1)*u,(2.1-i*.1)*u,h/8*u,x*u,h/8*i*u,z*u,i>4?(i%2?'#c8352c':'#f4f2ea'):'#a9654a',0,16);}
    b.buis(3*u,5*u,9*u,5*u,0,-5*u,'#6a4a3c',0,18);b.buis(2.2*u,3.2*u,9*u,5*u,9*u,-5*u,'#7d5544',0,18);b.buis(3*u,2.2*u,4*u,5*u,18*u,-5*u,'#54403a',0,18);for(const a of[0,1.6,3.2,4.8])b.staaf([(5+cos(a)*6)*u,0,(-5+sin(a)*6)*u],[(5+cos(a)*2.4)*u,20*u,(-5+sin(a)*2.4)*u],.6*u,'#8a5a44');b.staaf([5*u,21*u,-5*u],[14*u,10*u,-5*u],1.5*u,'#8a5a44');for(const z of[-9,-3])b.buis(2.4*u,2.4*u,12*u,14*u,0,z*u,'#8d6a58',0,16),b.bol(2.4*u,14*u,12*u,z*u,'#8d6a58');
    for(const[x,z,r,k]of[[-12,7,6,'#2b2c30'],[-1,8,5.4,'#33343a'],[10,7,6,'#7a3a2a']])b.buis(0,r*u,r*.62*u,x*u,0,z*u,k,0,18);},
  concertzaal(b,u){b.blok(30*u,13*u,19*u,0,0,0,'#8c3b2a');for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)for(const a of[1,-1])b.blok(1.2*u,2*u,.3*u,i*2.6*u,(2+j*3.6)*u,a*9.6*u,'#33241f');b.blok(28*u,1.4*u,17*u,0,13*u,0,'#1f3648','glas');
    const s=new T.Shape();s.moveTo(-15*u,0);s.lineTo(15*u,0);s.lineTo(15*u,20*u);s.quadraticCurveTo(10*u,10*u,5*u,15*u);s.quadraticCurveTo(0,8*u,-5*u,13*u);s.quadraticCurveTo(-10*u,9*u,-15*u,24*u);s.lineTo(-15*u,0);const e=new T.ExtrudeGeometry(s,{depth:19*u,bevelEnabled:false});e.translate(0,0,-9.5*u);b.zet(e,'#9cc3d8','glas',b.op(0,14.4*u,0));for(let i=0;i<15;i++){const x=-14+i*2;b.blok(.3*u,9*u,19.3*u,x*u,14.4*u,0,'#e6eef0');}},
  bryggen(b,u,R){const k=['#c4452e','#e0a63a','#f0ede2','#a62f26','#d98b2e','#c4452e','#f0ede2','#8f3a24'];k.forEach((c,i)=>{const x=(i-3.5)*7.2*u,w=6.6*u,h=(9+(i%3))*u,d=20*u;b.blok(w,h,d,x,0,0,c);const s=new T.Shape();s.moveTo(-w/2-.3*u,0);s.lineTo(w/2+.3*u,0);s.lineTo(0,6*u);const e=new T.ExtrudeGeometry(s,{depth:d+.6*u,bevelEnabled:false});e.translate(0,0,-d/2-.3*u);b.zet(e,i%2?'#5a4038':'#3b424a',0,b.op(x,h,0));const t=s.clone(),g2=new T.ExtrudeGeometry(t,{depth:.4*u,bevelEnabled:false});b.zet(g2,c,0,b.op(x,h,d/2+.2*u));
      for(let j=0;j<3;j++)for(const a of[-1,1])b.blok(1.5*u,1.9*u,.3*u,x+a*1.6*u,(1.6+j*2.9)*u,d/2+.15*u,j||a<0?'#f4f0e4':'#3a2a22');b.blok(1.3*u,1.7*u,.3*u,x,h+1*u,d/2+.65*u,'#f4f0e4');});},
  zweefbrug(b,u,R,q){const l=q.tot/2/1,k='#a8402c',H_=44*u;for(const a of[1,-1]){const z=a*(l+4*u);for(const x of[-5,5]){for(const e of[-2.2,2.2]){b.staaf([x*u,0,z+e*u],[x*.7*u,H_,z+e*.6*u],1*u,k);}for(let i=0;i<7;i++){const y=i/7*H_;b.staaf([x*u,y,z-2*u],[x*.85*u,y+H_/7,z+2*u],.5*u,k);}}for(let i=1;i<=3;i++)b.staaf([-5*u,i*H_/3,z],[5*u,i*H_/3,z],.9*u,k);for(const x of[-3.5,3.5])b.staaf([x*u,H_,z],[x*u,0,z+a*26*u],.35*u,'#5a3a34');}
    for(const x of[-3.4,3.4]){b.staaf([x*u,H_*.94,-l-6*u],[x*u,H_*.94,l+6*u],1.2*u,k);b.staaf([x*u,H_*.94+3*u,-l-6*u],[x*u,H_*.94+3*u,l+6*u],.6*u,k);}for(let i=0;i<=16;i++){const z=-l+i/16*2*l;b.staaf([-3.4*u,H_*.94,z],[3.4*u,H_*.94,z],.5*u,k);}
    const z=-l*.62;for(const x of[-3,3])for(const e of[-3,3])b.staaf([x*u,H_*.94,z+e*.4*u],[x*u,7*u,z+e*u],.25*u,'#33404a');b.blok(8*u,4*u,8*u,0,3.4*u,z,'#f0efe9');b.blok(8.3*u,1.6*u,8.3*u,0,5*u,z,'#1f3648','glas');},
  belem(b,u){const k='#efe6cf',d='#d9ccae';b.zet(new T.CylinderGeometry(11*u,11.6*u,6*u,6),k,0,b.op(0,3*u,6*u,0,PI/6,0));b.blok(12*u,24*u,12*u,0,0,-4*u,k);b.blok(14*u,1.6*u,14*u,0,15*u,-4*u,d);b.blok(13.4*u,1.4*u,13.4*u,0,23*u,-4*u,d);b.blok(8*u,5*u,8*u,0,24*u,-4*u,k);const t=(x,y,z,s)=>{b.buis(1.5*s*u,1.5*s*u,3.4*s*u,x*u,y*u,z*u,k,0,10);b.bol(1.7*s*u,x*u,(y+3.4*s)*u,z*u,d,0,1,1.1,1);};for(const a of[-1,1])for(const c of[-1,1])t(a*6,22.5,-4+c*6,1);for(let i=0;i<6;i++){const a=i/6*6.283;t(cos(a)*10.6,5.4,6+sin(a)*10.6,.8);}for(let i=-2;i<=2;i++)b.blok(1.2*u,3*u,.4*u,i*2.2*u,11*u,2.1*u,'#6a5a44');},
  minaret(b,u){const k='#efe3c8',g='#2f8f6b';b.blok(30*u,11*u,17*u,2*u,0,-10*u,k);b.blok(31*u,1*u,18*u,2*u,11*u,-10*u,g);const e=new T.ConeGeometry(11*u,6*u,4);b.zet(e,g,0,b.op(2*u,15*u,-10*u,0,PI/4,0));for(let i=-4;i<=4;i++)b.blok(1.8*u,6*u,.4*u,(2+i*3.2)*u,0,-1.4*u,'#8a6a48');b.blok(8*u,36*u,8*u,-10*u,0,5*u,k);for(const y of[9,18])b.blok(8.3*u,1*u,8.3*u,-10*u,y*u,5*u,'#d8bf90');b.blok(8.4*u,6*u,8.4*u,-10*u,28*u,5*u,g);b.blok(9*u,1*u,9*u,-10*u,36*u,5*u,k);b.blok(4.4*u,8*u,4.4*u,-10*u,37*u,5*u,k);b.blok(4.8*u,1.4*u,4.8*u,-10*u,43*u,5*u,g);for(const[y,r]of[[47,1.5],[49.6,1.1],[51.4,.7]])b.bol(r*u,-10*u,y*u,5*u,'#e9b23a');},
  /* de verre havens: een vrouw met een fakkel, een beurs met klokkentoren, een trappenpiramide en drie torens met een dak erover */
  vrijheid(b,u){const g='#7fb3a0',d='#68998a',s='#d8cdb4';b.blok(26*u,4*u,26*u,0,0,0,'#b9ad94');b.blok(15*u,5*u,15*u,0,4*u,0,s);b.blok(10*u,15*u,10*u,0,9*u,0,s);b.blok(12*u,1.5*u,12*u,0,24*u,0,'#c4b89c');
    b.buis(2.6*u,5*u,17*u,0,25*u,0,g,0,10);for(let i=0;i<6;i++){const a=i/6*6.283;b.staaf([cos(a)*4.6*u,25*u,sin(a)*4.6*u],[cos(a)*2.4*u,41*u,sin(a)*2.4*u],.7*u,d);}b.bol(2.2*u,0,45*u,0,g);for(let i=0;i<7;i++){const a=(i/6-.5)*2.6;b.staaf([0,46*u,0],[sin(a)*5*u,(46+cos(a)*4.4)*u,0],.35*u,d);}
    b.staaf([2*u,41*u,0],[5*u,53*u,0],1.5*u,g);b.buis(1.3*u,.7*u,1.6*u,5*u,53*u,0,d,0,8);b.bol(1.3*u,5*u,56*u,0,'#f2c14a');b.staaf([-2.2*u,40*u,0],[-4*u,34*u,2.4*u],1.4*u,g);b.blok(3*u,4.5*u,1*u,-4*u,32*u,3*u,d);},
  koffiebeurs(b,u){const k='#efe2bf',d='#c9a86a',g='#4f8a6c';b.blok(32*u,13*u,20*u,0,0,0,k);b.blok(33*u,1.2*u,21*u,0,13*u,0,d);b.blok(33*u,1*u,21*u,0,6.4*u,0,d);for(let i=-3;i<=3;i++)for(const a of[1,-1]){b.blok(2*u,4*u,.3*u,i*4.3*u,1.4*u,a*10.1*u,'#3a4a50');b.blok(2*u,4*u,.3*u,i*4.3*u,8*u,a*10.1*u,'#3a4a50');}
    b.bol(6*u,0,14*u,0,g,0,1,.8,1);b.blok(8*u,30*u,8*u,-12*u,0,6*u,k);b.blok(9*u,1*u,9*u,-12*u,22*u,6*u,d);b.blok(9*u,1*u,9*u,-12*u,30*u,6*u,d);b.blok(6*u,6*u,6*u,-12*u,31*u,6*u,k);const e=new T.ConeGeometry(4.6*u,7*u,8);b.zet(e,g,0,b.op(-12*u,40.5*u,6*u));for(const a of[1,-1]){b.zet(new T.CylinderGeometry(2.4*u,2.4*u,.4*u,16),'#f8f5ea',0,b.op(-12*u,26.6*u,(6+a*4.2)*u,PI/2,0,0));b.blok(.4*u,1.8*u,.2*u,-12*u,26.6*u,(6+a*4.5)*u,'#33241f');}},
  piramide(b,u){const k='#e7e0d2',d='#9a8f7d';for(let i=0;i<11;i++){const w=(30-i*2.3)*u,y=i*3.4*u;b.blok(w,2*u,w*.72,0,y,0,'#2f5560','glas');b.blok(w+1.6*u,1.4*u,w*.72+1.6*u,0,y+2*u,0,i%2?k:'#f3eee2');}for(const x of[-1,1]){b.blok(3*u,41*u,6*u,x*3.4*u,0,0,d);}b.blok(12*u,3*u,8*u,0,39*u,0,k);b.staaf([0,42*u,0],[0,50*u,0],.5*u,'#8a8f92');},
  torens(b,u){const k='#e9ecec',g='#3f7f96';for(let i=-1;i<=1;i++){const x=i*14*u;b.blok(8*u,40*u,4*u,x,0,-2.4*u,k);b.blok(7.4*u,40*u,3*u,x,0,1.6*u,g,'glas');for(let j=1;j<10;j++)b.blok(8.2*u,.5*u,8*u,x,j*4*u,-.4*u,'#cfd6d6');}b.blok(44*u,2.4*u,9*u,2*u,40*u,0,'#dfe3e0');b.blok(40*u,1*u,7*u,2*u,42.4*u,0,'#5a9a58');b.blok(18*u,.5*u,2.4*u,-6*u,43.3*u,2.6*u,'#4fb6d6');b.zet(new T.ConeGeometry(3.4*u,8*u,12),'#dfe3e0',0,b.op(27.6*u,41.2*u,0,0,0,-PI/2));},
  kabelbaan(b,u,R,q){const k='#8f9aa3',H_=42*u;b.blok(12*u,5*u,12*u,0,0,0,'#e9c77c');for(const x of[-1,1])for(const z of[-1,1])b.staaf([x*5*u,4*u,z*5*u],[x*2*u,H_,z*2*u],1*u,k);for(let i=0;i<8;i++){const a=i/8,c=(i+1)/8,r=(5-3*a)*u,t=(5-3*c)*u,y=4*u+(H_-4*u)*a,y2=4*u+(H_-4*u)*c;for(const s of[1,-1]){b.staaf([-r,y,s*r],[t,y2,s*t],.5*u,k);b.staaf([s*r,y,-r],[s*t,y2,t],.5*u,k);b.staaf([-t,y2,s*t],[t,y2,s*t],.5*u,k);}}
    b.blok(9*u,4*u,9*u,0,H_,0,'#f0efe9');b.blok(9.3*u,1.6*u,9.3*u,0,H_+1.4*u,0,'#1f3648','glas');b.blok(10*u,.8*u,10*u,0,H_+4*u,0,'#c8352c');
    for(const a of[-1.4,1.4])b.staaf([a*u,H_+2*u,4*u],[(a-60)*u,H_*.9,-150*u],.3*u,'#33404a');for(const f of[.16,.5]){const x=-60*f*u,z=(4-154*f)*u,y=H_+2*u-H_*.06*f;b.staaf([x,y,z],[x,y-4*u,z],.3*u,'#33404a');b.blok(4.4*u,4*u,6*u,x,y-8*u,z,'#d8342c');b.blok(4.6*u,1.5*u,6.2*u,x,y-6.4*u,z,'#f4f2ea');}},
  belfort(b,u){const k='#d9c9a3',d='#4a5058',o='#b8a67c',tent=(w,h,x,y,z)=>b.zet(new T.ConeGeometry(w*.72*u,h*u,4),d,0,b.op(x*u,(y+h/2)*u,z*u,0,PI/4,0));
    b.blok(20*u,11*u,13*u,6*u,0,-4*u,k);{const s=new T.Shape();s.moveTo(-7.2*u,0);s.lineTo(7.2*u,0);s.lineTo(0,8*u);const e=new T.ExtrudeGeometry(s,{depth:20*u,bevelEnabled:false});e.rotateY(PI/2);e.translate(-10*u,0,0);b.zet(e,d,0,b.op(6*u,11*u,-4*u));}for(let i=0;i<4;i++){b.blok(2*u,6*u,.4*u,(2.6+i*4)*u,2.5*u,2.5*u,'#2b2f34');b.blok(.8*u,10*u,.9*u,(.6+i*4)*u,0,2.7*u,o);}
    b.blok(9*u,31*u,9*u,-8*u,0,0,k);for(const y of[10,20,30.4])b.blok(10*u,.9*u,10*u,-8*u,y*u,0,o);for(const a of[-1,1]){for(const y of[12,22])for(const x of[-2,2]){b.blok(1.5*u,6*u,.3*u,(x-8)*u,y*u,a*4.6*u,'#2b2f34');b.blok(.3*u,6*u,1.5*u,(-8+a*4.6)*u,y*u,x*u,'#2b2f34');}for(const c of[-1,1]){b.blok(1.8*u,4*u,1.8*u,(-8+a*4.2)*u,31*u,c*4.2*u,k);tent(1.9,4,-8+a*4.2,35,c*4.2);}}
    tent(7.6,8,-8,31.3,0);b.blok(3.4*u,4*u,3.4*u,-8*u,37*u,0,k);tent(3.8,8,-8,41,0);b.bol(.7*u,-8*u,49.4*u,0,'#e9b23a');b.blok(2.4*u,.8*u,.5*u,-8*u,50*u,0,'#e9b23a');},
  torenbrug(b,u){const k='#cdbd98',d='#4a5058',bl='#5a93b8';b.blok(52*u,1.4*u,6*u,0,7*u,0,'#8f9aa3');b.blok(52*u,1*u,.5*u,0,8.4*u,3*u,bl);b.blok(52*u,1*u,.5*u,0,8.4*u,-3*u,bl);for(const z of[-1.8,1.8]){b.blok(20*u,1.4*u,.8*u,0,23*u,z*u,bl);b.blok(20*u,.4*u,1*u,0,25*u,z*u,'#f4f2ea');}
    for(const a of[-1,1]){const x=a*12;b.blok(11*u,4*u,12*u,x*u,0,0,'#a79a7c');b.blok(8*u,27*u,8*u,x*u,0,0,k);for(const y of[14,26.4])b.blok(8.8*u,.9*u,8.8*u,x*u,y*u,0,'#efe6cf');for(const c of[-1,1]){for(const y of[9.5,16,21])for(const e of[-1.7,1.7]){b.blok(1.3*u,3.4*u,.3*u,(x+e)*u,y*u,c*4.1*u,'#2b2f34');b.blok(.3*u,3.4*u,1.3*u,(x+c*4.1)*u,y*u,e*u,'#2b2f34');}
      for(const e of[-1,1]){b.buis(1*u,1*u,7*u,(x+c*4)*u,23*u,e*4*u,k,0,8);b.zet(new T.ConeGeometry(1.2*u,3.6*u,8),d,0,b.op((x+c*4)*u,31.8*u,e*4*u));}}
      b.zet(new T.ConeGeometry(5*u,8*u,4),d,0,b.op(x*u,31.2*u,0,0,PI/4,0));b.bol(.6*u,x*u,35.8*u,0,'#e9b23a');
      for(const z of[-2.8,2.8]){let v=null;for(let i=0;i<=6;i++){const f=i/6,p=[a*(16+f*10)*u,(22-13.5*f*(2-f)+.6)*u,z*u];if(v)b.staaf(v,p,.7*u,bl);if(i)b.staaf(p,[p[0],8*u,p[2]],.25*u,'#f4f2ea');v=p;}}b.blok(4*u,13*u,7*u,a*26*u,0,0,k);}},
  houtkraan(b,u){const h='#5a3b26',d='#3c2a1e',m='#9c4a34';for(const a of[-1,1]){b.buis(5.2*u,5.6*u,20*u,a*9*u,0,0,m,0,18);b.buis(.2*u,5.9*u,6*u,a*9*u,20*u,0,'#7a3328',0,18);for(const y of[6,13])for(const q of[-.5,.5])b.blok(1.2*u,2.6*u,.5*u,(a*9+q*5)*u,y*u,4.7*u,'#f4f0e4');}
    b.blok(11*u,27*u,11*u,0,0,1*u,h);for(let i=-3;i<=3;i++)b.blok(.4*u,27*u,11.5*u,i*1.7*u,0,1*u,d);for(const y of[9,18])b.blok(11.8*u,.8*u,12*u,0,y*u,1*u,d);b.blok(11*u,10*u,6*u,0,17*u,8*u,h);b.blok(11.6*u,.7*u,6.6*u,0,17*u,8*u,d);{const s=new T.Shape();s.moveTo(-6.4*u,0);s.lineTo(6.4*u,0);s.lineTo(0,9*u);const e=new T.ExtrudeGeometry(s,{depth:17.5*u,bevelEnabled:false});e.translate(0,0,-5.4*u);b.zet(e,'#4a3a30',0,b.op(0,27*u,0));}
    b.blok(5*u,8*u,.5*u,0,0,6.7*u,'#1d1712');b.staaf([0,26*u,8*u],[0,29*u,15*u],1*u,d);b.staaf([0,29*u,15*u],[0,9*u,15*u],.35*u,'#33291f');b.blok(3*u,3*u,3*u,0,6*u,15*u,'#c8955a');},
  tafelberg(b,u,R){const lagen=[[46,4,26,'#6f8f4a'],[42,4,22,'#7d8a55'],[38,5,18,'#8a8068'],[35,7,15,'#857d70'],[33,8,13,'#918a7e']];let y=0;for(const[w,h,d,k]of lagen){b.blok(w*u,h*u,d*u,0,y*u,-4*u,k);y+=h;}b.blok(33.6*u,1*u,13.6*u,0,y*u,-4*u,'#7f9352');
    for(let i=0;i<13;i++){const x=(i-6)*2.6,h=8+R(8);b.blok(1.3*u,h*u,1*u,x*u,(y-h)*u,3*u,i%2?'#7a7266':'#9c9588');}b.zet(new T.ConeGeometry(7*u,20*u,7),'#857d70',0,b.op(-21*u,10*u,0));b.bol(8*u,22*u,2*u,0,'#7d8a55',0,1.1,1.3,1);
    b.blok(4*u,2.6*u,3*u,13*u,(y+1)*u,-1*u,'#f0efe9');b.staaf([13*u,(y+2)*u,1*u],[17*u,2*u,11*u],.25*u,'#33404a');b.blok(3*u,2.6*u,3*u,15.3*u,10*u,7*u,'#c8352c');
    ['#f0cf6b','#e8a08e','#9cc4d4','#f4efe2','#d98d63'].forEach((k,i)=>{const x=(i-2)*6.4;b.blok(5*u,4*u,4.4*u,x*u,0,12*u,k);b.blok(5.4*u,.6*u,4.8*u,x*u,4*u,12*u,'#b24c2b');b.blok(1.1*u,1.8*u,.3*u,x*u,1.6*u,14.3*u,'#33505f');});},
  hogetoren(b,u){const k='#b9c9d2',g='#4f86a3';b.blok(28*u,2.4*u,22*u,0,0,0,'#e6d6b4');for(const[x,z,w]of[[-10,5,5],[10,5,5],[9,-7,4]]){b.blok(w*u,15*u,w*u,x*u,2*u,z*u,'#e9ecec');b.blok((w+.2)*u,13*u,(w-1.4)*u,x*u,3*u,z*u,g,'glas');}
    const trap=[[6.4,16],[5.6,24],[4.6,33],[3.6,42],[2.6,50]];for(let a=0;a<3;a++){const c=cos(a*2.094+.5),s=sin(a*2.094+.5);trap.forEach((t,i)=>{const r=(5.6-i*1.15),h=t[1]-a*2.6;b.buis(2.1*u,2.3*u,h*u,c*r*u,2*u,s*r*u,i%2?k:'#cfdbe1',0,12);b.buis(2.16*u,2.36*u,h*.94*u,c*r*u,2*u,s*r*u,g,'glas',12);});}
    b.buis(2.2*u,3.4*u,54*u,0,2*u,0,k,0,12);for(let i=1;i<9;i++)b.buis(2.9*u,2.9*u,.5*u,0,(6+i*5.6)*u,0,'#eef3f5',0,12);b.buis(.9*u,1.8*u,9*u,0,56*u,0,'#dfe7ea',0,10);b.buis(.15*u,.7*u,13*u,0,65*u,0,'#eef3f5',0,8);},
  parels(b,u){const k='#d5d8da',p='#b03a68';b.buis(12*u,13*u,2*u,0,0,0,'#8fa08a',0,24);for(let a=0;a<3;a++){const c=cos(a*2.094+.5),s=sin(a*2.094+.5);b.staaf([c*11*u,1*u,s*11*u],[c*2*u,15*u,s*2*u],1.7*u,k);b.buis(1.2*u,1.2*u,38*u,c*2.4*u,2*u,s*2.4*u,k,0,10);}
    b.bol(6.4*u,0,15*u,0,p);b.buis(6.7*u,6.7*u,1.2*u,0,14.4*u,0,'#3f7f96','glas',24);for(let i=0;i<4;i++)b.bol(1.3*u,0,(24+i*3.6)*u,0,p);b.bol(4.6*u,0,41*u,0,p);b.buis(4.9*u,4.9*u,1*u,0,40.5*u,0,'#3f7f96','glas',24);b.buis(.9*u,1.1*u,8*u,0,45*u,0,k,0,10);b.bol(1.8*u,0,53*u,0,p);b.buis(.2*u,.6*u,12*u,0,54*u,0,'#eef3f5',0,8);b.bol(2.2*u,11*u,3.6*u,6*u,p);b.bol(2.2*u,-11*u,3.6*u,6*u,p);},
  gasfabriek(b,u){b.blok(34*u,1*u,26*u,0,0,0,'#9a9c96');for(const x of[-10.5,4.5]){b.buis(6.4*u,6.4*u,12*u,x*u,1*u,-4*u,'#f0efe9',0,28);b.bol(6.4*u,x*u,13*u,-4*u,'#e3e6e4',0,1,.42,1);b.buis(6.5*u,6.5*u,.8*u,x*u,9*u,-4*u,'#2e77b5',0,28);for(let i=0;i<9;i++)b.blok(.5*u,1.25*u,1.4*u,(x+6.5)*u,(1+i*1.35)*u,(-4+i*.5-2)*u,'#e0b23c');}
    for(const[x,z,w,h]of[[-9,8,8,7],[1,8,7,10]]){b.blok(w*u,h*u,7*u,x*u,1*u,z*u,'#cfd6d6');for(let i=1;i<3;i++)b.blok((w+.4)*u,.6*u,7.4*u,x*u,h*i/3*u,z*u,'#c8352c');}for(let i=0;i<5;i++){b.buis(.9*u,.9*u,(9+i%3*3)*u,(7.5+i*1.8)*u,1*u,8*u,i%2?'#c9d0d2':'#a7b2ba',0,10);}for(const z of[3.4,4.6])b.staaf([-15*u,3.4*u,z*u],[15*u,3.4*u,z*u],.7*u,'#e0b23c');
    b.staaf([14*u,1*u,-9*u],[14*u,40*u,-9*u],1.1*u,'#c8352c');for(let i=0;i<4;i++)b.blok(1.8*u,3*u,1.8*u,14*u,(6+i*9)*u,-9*u,'#f4f2ea');for(const a of[0,2.1,4.2])b.staaf([(14+cos(a)*6)*u,1*u,(-9+sin(a)*6)*u],[14*u,30*u,-9*u],.3*u,'#7e888d');b.bol(1.7*u,14*u,42*u,-9*u,'#f08a2e','licht',1,1.6,1);b.bol(1*u,14.6*u,45*u,-9*u,'#ffd24a','licht',1,1.9,1);},
  kasteel(b,u){const k='#7d7264',d='#6b6156',t=(x,z,r,h)=>{b.buis(r*u,(r+.9)*u,h*u,x*u,0,z*u,k,0,20);b.buis((r+.9)*u,(r+.5)*u,2.6*u,x*u,h*u,z*u,d,0,20);for(let i=0;i<10;i++){const a=i/10*6.283;b.blok(1.1*u,1.4*u,1.1*u,(x+cos(a)*(r+.3))*u,(h+2.6)*u,(z+sin(a)*(r+.3))*u,k,0,-a);}b.buis((r-.4)*u,(r-.4)*u,.3*u,x*u,(h+2.5)*u,z*u,'#a49782',0,18);};
    for(const[w,l,x,z]of[[28,3,0,-11],[28,3,0,11],[3,22,-13,0],[3,22,13,0]])b.blok(w*u,12*u,l*u,x*u,0,z*u,k);b.blok(23*u,.4*u,19*u,0,0,0,'#c9b894');b.blok(8*u,9*u,7*u,7*u,0,-6*u,'#b8a888');
    t(-13,-11,4.4,17);t(13,-11,4.4,16);t(-13,11,4.4,18);t(13,11,4.4,16);t(-4.6,12,3.8,20);t(5,12,3.8,20);b.blok(5*u,19*u,2.4*u,.2*u,0,13*u,'#f6f2e6');b.blok(3*u,5*u,2.8*u,.2*u,0,13*u,'#2b2420');b.blok(3*u,4*u,2.8*u,.2*u,10*u,13*u,'#b9ac94');}
};
// kadekraan: giek over het water (neer) of omhoog in rust. Plaatselijk: +z wijst naar het water
function kadekraan(b,x,y,z,ry,g,neer,k){b.basis=b.op(x,y,z,0,ry,0);const w='#f4f2ea',p=(a,c,e)=>[a*g,c*g,e*g],S=(a,c,t,q)=>b.staaf(a,c,t*g,q||k);
  for(const a of[-6,6]){for(const c of[-7,5]){S(p(a,1.4,c),p(a*.86,21,c),1.15);b.blok(3.6*g,1.1*g,1.3*g,a*g,0,c*g,'#33404a');for(const q of[-1.1,0,1.1])b.zet(new T.CylinderGeometry(.5*g,.5*g,1.5*g,8),'#1d2226',0,b.op((a+q)*g,.5*g,c*g,PI/2,0,0));}S(p(a*.86,20.6,-7.4),p(a*.86,20.6,5.4),1);S(p(a*.93,10,-7),p(a*.93,10,5),.8);S(p(a*.93,10,-7),p(a*.86,20.6,5),.45);}
  for(const c of[-7,5]){S(p(-5.3,20.6,c),p(5.3,20.6,c),1);S(p(-5.9,3.2,c),p(5.9,3.2,c),.8);}
  for(const a of[-1.9,1.9]){S(p(a,22,-15),p(a,22,6),.95);S(p(a*.8,22,1),p(a*.5,33,2),.75);S(p(a*.5,33,2),p(a,22.4,-12),.3,'#39424f');}
  for(let i=-14;i<6;i+=3.2)S(p(-1.9,22,i),p(1.9,22,i),.45);b.blok(5.4*g,3.2*g,6*g,0,22.6*g,-10*g,w);b.blok(5.5*g,.5*g,6.1*g,0,24.3*g,-10*g,k);
  const e=neer?[23,22.6]:[11,39],l=neer?17:0;for(const a of[-1.9,1.9]){S(p(a,22,6),p(a,e[1],e[0]),.85);S(p(a*.5,33,2),p(a,(22+e[1])/2,(6+e[0])/2),.22,'#39424f');}for(let i=1;i<6;i++){const f=i/5.5;S(p(-1.9,22+(e[1]-22)*f,6+(e[0]-6)*f),p(1.9,22+(e[1]-22)*f,6+(e[0]-6)*f),.4);}
  if(neer){b.blok(3*g,1.3*g,2.8*g,0,20.9*g,l*g*.72,w);b.blok(1.8*g,1.9*g,1.8*g,2.4*g,18.8*g,l*g*.72,'#1b3140','glas');for(const a of[-1.2,1.2])S(p(a,21,l*.72),p(a,15.6,l*.72),.14,'#222');b.blok(6*g,.5*g,2.2*g,0,15.2*g,l*g*.72,k);b.blok(6*g,2.5*g,2.4*g,0,12.6*g,l*g*.72,'#1f6fa8');}
  b.basis=null;}
function vrachtwagen(b,x,y,z,ry,g,k){b.basis=b.op(x,y,z,0,ry,0);b.blok(2.2*g,2.3*g,2.3*g,4.6*g,.6*g,0,'#f0efe9');b.blok(.3*g,1*g,2.1*g,5.6*g,1.7*g,0,'#1b3140','glas');b.blok(7.6*g,2.5*g,2.3*g,-.6*g,1.1*g,0,k);b.blok(10*g,.4*g,2*g,.6*g,.6*g,0,'#33404a');for(const q of[-3.6,-2.3,3,4.9])for(const a of[1,-1])b.zet(new T.CylinderGeometry(.55*g,.55*g,.4*g,10),'#1d2226',0,b.op(q*g,.55*g,a*g,PI/2,0,0));b.basis=null;}
function lamp(b,x,y,z,g){b.buis(.12*g,.2*g,9*g,x,y,z,'#7e888d',0,6);b.blok(3*g,.25*g,.5*g,x,y+9*g,z,'#7e888d');for(const a of[1,-1])b.blok(.9*g,.16*g,.6*g,x+a*1.3*g,y+8.85*g,z,'#fff2c4','licht');}

const SOORT_BIJ=(L,B,nr)=>L<5.5?'roei':L<11?'sloep':L<26?(nr%2?'kotter':'visser'):L/B>8?'binnen':L<120?(nr%2?'kust':'koel'):L<260?['bulk','container','tanker'][nr%3]:'reus';

function open(houder,H,o){
  o=o||{};let r;try{r=tekenaar();}catch(e){if(KM.haven2d)return KM.haven2d.open(houder,H,o);throw e;}
  let rand=Object.assign({boven:70,onder:0,links:0,rechts:0},o.rand),kwal=o.kwaliteit===undefined?KWAL:o.kwaliteit;const vast=o.kwaliteit!==undefined;
  const U=H.U,g=U/42,klein=U<24,B3=KM.boten3d,zaad=Math.round(abs(H.obst[1].x*7+H.kade.nr*131+H.indeling*17))+3,R=GR.toeval(zaad),hk=U*.046;
  const S=STREEK[LANDEN[(H.haven||{}).land]]||STREEK.nl,warm=S===STREEK.noord||S===STREEK.nl||S===STREEK.de;
  const sc=new T.Scene();sc.background=kleur('#2a7f95');sc.environment=B3.omgeving(r);
  const zon=new T.DirectionalLight(kleur('#ffe7c2'),3.1);zon.castShadow=true;sc.add(zon,zon.target,new T.HemisphereLight(kleur('#cfe6ff'),kleur('#5d7477'),.55));
  const rivier=(H.haven||{}).rivier||(H.haven||{}).kanaal,zee=water(U,rivier?['#2c5a52','#7ea58f']:S===STREEK.noord?['#06384f','#2f7f97']:warm?['#07506a','#3c9db0']:['#07597c','#3fb0bf']);sc.add(zee);
  const weg_=[];const erbij=G=>{sc.add(G);weg_.push(G);return G;};

  // ---- land en kades ----
  const kades=H.obst.filter(q=>q.soort==='kade').map(q=>{let x0=q.x-q.L/2,x1=q.x+q.L/2,z0=q.z-q.B/2,z1=q.z+q.B/2;if(!q.pier){if(x0<-3*U)x0-=8*U;if(x1>3*U)x1+=8*U;if(z0<-3.15*U)z0-=7*U;if(z1>4*U)z1+=6*U;}return{x0,x1,z0,z1,pier:q.pier,hoofd:q.hoofd,oever:q.oever};});
  const opLand=(x,z,m)=>kades.some(k=>x>k.x0+(m||0)&&x<k.x1-(m||0)&&z>k.z0+(m||0)&&z<k.z1-(m||0));
  const b=new Bouw(),betonM=new T.MeshStandardMaterial({map:beton(),color:kleur('#d3d0c6'),roughness:.92,envMapIntensity:.45});
  {const P=[],N=[],V=[];for(const k of kades){if(k.oever){b.blok(k.x1-k.x0,.02*U,k.z1-k.z0,(k.x0+k.x1)/2,hk-.02*U,(k.z0+k.z1)/2,S.grond);continue;}const q=[[k.x0,k.z0],[k.x0,k.z1],[k.x1,k.z0],[k.x1,k.z0],[k.x0,k.z1],[k.x1,k.z1]];for(const p of q){P.push(p[0],hk,p[1]);N.push(0,1,0);V.push(p[0]/U/.62,p[1]/U/.62);}}
    const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('normal',new T.Float32BufferAttribute(N,3));e.setAttribute('uv',new T.Float32BufferAttribute(V,2));const m=new T.Mesh(e,betonM);m.receiveShadow=true;erbij(m);}
  const rots=[];
  // randen die aan het water liggen: muur, gele streep, bolders en stootkussens
  const randen=[];
  for(const k of kades)for(const[ax,az,bx,bz,nx,nz]of[[k.x0,k.z0,k.x1,k.z0,0,-1],[k.x0,k.z1,k.x1,k.z1,0,1],[k.x0,k.z0,k.x0,k.z1,-1,0],[k.x1,k.z0,k.x1,k.z1,1,0]]){
    const n=Math.ceil(hyp(bx-ax,bz-az)/(.05*U)),st=[bx-ax,bz-az].map(v=>v/n);let s=-1;
    for(let i=0;i<=n;i++){const x=ax+st[0]*(i+.5)+nx*.01*U,z=az+st[1]*(i+.5)+nz*.01*U,nat=i<n&&abs(x)<3*U&&z>-3.1*U&&z<4*U&&!opLand(x,z);
      if(nat&&s<0)s=i;if(!nat&&s>=0){randen.push({x0:ax+st[0]*s,z0:az+st[1]*s,x1:ax+st[0]*i,z1:az+st[1]*i,nx,nz,l:(i-s)*hyp(st[0],st[1]),pier:k.pier,hoofd:k.hoofd,oever:k.oever,k});s=-1;}}}
  for(const q of randen){const mx=(q.x0+q.x1)/2,mz=(q.z0+q.z1)/2,lx=abs(q.nx)<.5?q.l:0,lz=lx?0:q.l,tx=(q.x1-q.x0)/q.l,tz=(q.z1-q.z0)/q.l;
    if(q.oever){   // groene oever: een helling met stenen en riet, geen kade
      b.blok(lx?lx:.05*U,hk+.06*U,lz?lz:.05*U,mx+q.nx*.0*U,-.064*U,mz,'#7c8a52');
      for(let l=.01*U;l<q.l;l+=.03*U){const f=l/q.l,x=q.x0+(q.x1-q.x0)*f,z=q.z0+(q.z1-q.z0)*f,a=R(.002,.03)*U;rots.push([x+q.nx*a,R(-.006,.012)*U,z+q.nz*a,R(.012,.026)*U,R(6),R(6)]);if(R()<.5)for(let i=0;i<3;i++){const h=R(.03,.055)*U,X=x-q.nx*R(.0,.05)*U+R(-.012,.012)*U,Z=z-q.nz*R(.0,.05)*U+R(-.012,.012)*U;b.staaf([X,hk*.6,Z],[X+R(-.01,.01)*U,hk+h,Z+R(-.01,.01)*U],.006*U,['#8f9f4a','#6f8f45','#b0a35a'][i]);}}
      continue;}
    b.blok(lx||.016*U,hk+.1*U,lz||.016*U,mx-q.nx*.008*U,-.1*U,mz-q.nz*.008*U,'#6f6d66');b.blok(lx?lx+.006*U:.022*U,.008*U,lz?lz+.006*U:.022*U,mx-q.nx*.011*U,hk,mz-q.nz*.011*U,'#dedbd0');b.blok(lx||.012*U,.0015*U,lz||.012*U,mx-q.nx*.043*U,hk,mz-q.nz*.043*U,'#e9a91f');
    const n=max(1,Math.floor(q.l/(.17*U)));for(let i=0;i<n;i++){const f=(i+.5)/n*q.l,x=q.x0+tx*f,z=q.z0+tz*f,s=.011*U;b.buis(s*.8,s*.9,s*1.5,x-q.nx*.022*U,hk+.006*U,z-q.nz*.022*U,'#2b2f34',0,10);b.buis(s*1.25,s*1.1,s*.5,x-q.nx*.022*U,hk+.006*U+s*1.4,z-q.nz*.022*U,'#2b2f34',0,10);
      for(const e of[-.3,.3]){const f2=f+e*q.l/n,X=q.x0+tx*f2,Z=q.z0+tz*f2;b.zet(new T.CylinderGeometry(.013*U,.013*U,.036*U,10),'#1b1d20',0,b.op(X+q.nx*.008*U,hk*.45,Z+q.nz*.008*U,0,0,0));}}}
  // ---- alles op het land, zonder dat het op elkaar staat ----
  const bezet=[[H.kade.x+H.kade.nx*(H.kade.B*.5+.2*U),H.kade.z+H.kade.nz*(H.kade.B*.5+.2*U),.13*U]];if(H.baken)bezet.push([H.baken.x,H.baken.z,(H.baken.soort==='zweefbrug'?.1:.32)*U]);if(H.baken&&H.baken.soort==='bryggen')for(const a of[-.38,-.2,.2,.38])bezet.push([H.baken.x,H.baken.z+a*U,.22*U]);
  const vrij=(x,z,m)=>{if(!opLand(x,z,m*.6))return false;for(const q of randen){const a=abs((x-q.x0)*q.nx+(z-q.z0)*q.nz),e=q.nx?z:x,lo=min(q.nx?q.z0:q.x0,q.nx?q.z1:q.x1),hi=max(q.nx?q.z0:q.x0,q.nx?q.z1:q.x1);if(a<m*.8&&e>lo-m&&e<hi+m)return false;}return bezet.every(q=>hyp(q[0]-x,q[1]-z)>q[2]+m);};
  const kisten=[],KM_=H.kade;
  const pad=(q,a,l)=>[q.x0+(q.x1-q.x0)*l/q.l-q.nx*a,q.z0+(q.z1-q.z0)*l/q.l-q.nz*a],draai=q=>Math.atan2(q.nx,q.nz);   // +z wijst naar het water
  const groen=new Bouw();
  // losse spullen: telkens iets anders
  let sp=Math.floor(R(8));const spul=(x,z,ry)=>{b.basis=b.op(x,hk,z,0,ry,0);const t=klein?1.25*g:g;switch(sp++%8){
    case 0:for(let i=0;i<5;i++){const a=i*1.26;b.buis(.95*t,.95*t,2.5*t,cos(a)*1.8*t,0,sin(a)*1.8*t,i%2?'#2e77b5':'#c8352c',0,14);b.buis(.99*t,.99*t,.18*t,cos(a)*1.8*t,1.2*t,sin(a)*1.8*t,'#e9ecea',0,14);}break;
    case 1:for(let i=0;i<4;i++)b.ring(1.9*t-i*.36*t,.24*t,0,(.24+i*.06)*t,0,i%2?'#d9c08a':'#c9ae74',PI/2);break;
    case 2:for(const[a,c,h,k]of[[-1.6,0,0,'#b98548'],[1.6,.3,0,'#c8955a'],[-1.4,0,1,'#d2a065'],[1.5,3.2,0,'#a9763c']]){b.blok(2.9*t,2.2*t,2.9*t,a*t,h*2.25*t,c*t,k);for(const e of[-1.1,0,1.1])b.blok(.3*t,2.24*t,3*t,(a+e)*t,h*2.25*t,c*t,'#8f6132');}break;
    case 3:{b.blok(3.4*t,1.5*t,1.9*t,0,.5*t,0,'#e8951c');b.blok(1.7*t,.16*t,1.8*t,-.2*t,3.2*t,0,'#33404a');for(const a of[-.9,.6])for(const c of[-.8,.8])b.staaf([a*t,2*t,c*t],[a*t,3.3*t,c*t],.14*t,'#33404a');for(const c of[-.5,.5]){b.blok(.24*t,3.8*t,.24*t,1.9*t,.2*t,c*t,'#33404a');b.blok(2.2*t,.14*t,.3*t,3*t,.3*t,c*t,'#33404a');}b.blok(1.8*t,1.5*t,1.9*t,3.2*t,.5*t,0,'#b98548');for(const a of[-1.1,1.1])for(const c of[-1,1])b.zet(new T.CylinderGeometry(.55*t,.55*t,.4*t,12),'#1d2226',0,b.op(a*t,.55*t,c*t,PI/2,0,0));break;}
    case 4:for(let i=0;i<3;i++)for(let j=0;j<2;j++){b.blok(2*t,1*t,1.3*t,(i-1)*2.2*t,0,(j-.5)*1.6*t,['#2f7fb8','#f08a2e','#2c7a55'][i]);b.blok(1.7*t,.12*t,1*t,(i-1)*2.2*t,.95*t,(j-.5)*1.6*t,i===1?'#dfe9ee':'#e6b8a0');}break;
    case 5:for(let i=0;i<5;i++)b.zet(new T.CylinderGeometry(.62*t,.62*t,7*t,12),i%2?'#8a5a34':'#9c6a3e',0,b.op(0,(i<3?.62:1.7)*t,(i<3?i-1:i-3.5)*1.28*t,0,0,PI/2));break;
    case 6:for(const a of[-1.5,1.5]){b.zet(new T.CylinderGeometry(1.25*t,1.25*t,1.9*t,18),'#a7b2ba','metaal',b.op(a*t,1.25*t,0,PI/2,0,0));b.zet(new T.CylinderGeometry(.5*t,.5*t,1.94*t,12),'#33404a',0,b.op(a*t,1.25*t,0,PI/2,0,0));}break;
    default:b.blok(5*t,1.5*t,2.2*t,0,0,0,'#2c7a55');b.blok(4.7*t,.2*t,1.9*t,0,1.4*t,0,'#1b2a24');b.blok(5.1*t,.2*t,2.3*t,0,.7*t,0,'#245f45');}
    b.basis=null;};
  const hut=(x,z,ry,k)=>{const w=6.4*g,d=6*g,h=4.2*g;b.basis=b.op(x,hk,z,0,ry,0);b.blok(w,h,d,0,0,0,k);for(let i=-3;i<=3;i++)b.blok(.12*g,h,.12*g,i*.95*g,0,d/2,'#ffffff');const s=new T.Shape();s.moveTo(-w/2-.5*g,0);s.lineTo(w/2+.5*g,0);s.lineTo(0,w*.42);const e=new T.ExtrudeGeometry(s,{depth:d+.9*g,bevelEnabled:false});e.translate(0,h,-d/2-.45*g);b.zet(e,S.plat?['#2e77b5','#c8653a','#3c8f7a'][Math.floor(R(3))]:S.dak[Math.floor(R(S.dak.length))]);b.blok(1.9*g,3.2*g,.2*g,-1.1*g,0,d/2,'#f4f0e4');b.blok(1.5*g,2.9*g,.24*g,-1.1*g,0,d/2,'#33505f');b.blok(1.6*g,1.5*g,.2*g,1.7*g,1.5*g,d/2,'#f4f0e4');b.ruit(1.2*g,1.1*g,1.7*g,2.25*g,d/2+.12*g,'z+');b.basis=null;};
  randen.sort((a,c)=>(c.hoofd?1:0)-(a.hoofd?1:0)||c.l-a.l);
  const hoofdrand=randen.find(q=>q.hoofd);
  if(H.baken&&BAKEN[H.baken.soort]){const q=H.baken;b.basis=b.op(q.x,hk,q.z,0,q.soort==='zweefbrug'||q.soort==='kabelbaan'||q.soort==='concertzaal'||q.soort==='torenbrug'||q.soort==='tafelberg'?0:Math.atan2(KM_.nx?-KM_.nx:0,KM_.nx?0:-KM_.nz),0);BAKEN[q.soort](b,U*(({zweefbrug:.01,concertzaal:.0165,hoogoven:.0165,bryggen:.0165,torenbrug:.0165,tafelberg:.0165})[q.soort]||.0195),R,q);b.basis=null;}void hoofdrand;
  for(const q of randen){if(q.oever){
      for(const a of[.12,.24,.38,.55,.75,1,1.3,1.6])for(let l=.05*U;l<q.l;l+=.11*U){const p=pad(q,(a+R(-.05,.05))*U,l+R(-.03,.03)*U);if(R()<.34||!opLand(p[0],p[1],.03*U)||!bezet.every(e=>hyp(e[0]-p[0],e[1]-p[1])>e[2]+.05*U))continue;if(a>.3&&R()<.1){bezet.push([p[0],p[1],huis(b,p[0],hk,p[1],draai(q)+R(-.5,.5),g*1.25,S,R)*.95]);continue;}boom(b,p[0],hk,p[1],g*1.25,S.boom,R);bezet.push([p[0],p[1],.05*U]);}
      continue;}
    if(q.pier){
      for(let l=.16*U;l<q.l-.1*U;l+=.3*U){const p=pad(q,.19*U,l);if(!vrij(p[0],p[1],.07*U))continue;bezet.push([p[0],p[1],.09*U]);if(klein||R()<.35){spul(p[0],p[1],draai(q));if(!klein)lamp(b,p[0]+5*g,hk,p[1],g);}else for(let c=-1;c<=1;c++)for(let j=0;j<1+(R()<.5?1:0);j++)kisten.push([p[0]+(q.nx?0:c*2.6*g),hk+(j+.5)*2.5*g,p[1]+(q.nx?c*2.6*g:0),q.nx?6.4*g:2.4*g,2.4*g,q.nx?2.4*g:6.4*g]);}continue;}
    const ry=draai(q),lang=q.l>.9*U,kl=((KM_.x-q.x0)*(q.x1-q.x0)+(KM_.z-q.z0)*(q.z1-q.z0))/q.l,bijKade=abs((KM_.x-q.x0)*q.nx+(KM_.z-q.z0)*q.nz)<.5*U;
    if(!klein&&lang){   // rails en kranen
      for(const a of[.075,.36]){const p=pad(q,a*U,q.l/2);b.blok(q.nz?q.l:.006*U,.002*U,q.nz?.006*U:q.l,p[0],hk,p[1],'#5a5f63');}
      const pl=[];for(const e of H.obst)if(e.soort==='schip'&&abs((e.x-q.x0)*q.nx+(e.z-q.z0)*q.nz)<.2*U)pl.push([((e.x-q.x0)*(q.x1-q.x0)+(e.z-q.z0)*(q.z1-q.z0))/q.l,1]);
      if(bijKade){pl.push([kl-KM_.L*.5-.2*U,0],[kl+KM_.L*.5+.2*U,0]);}
      for(const c of pl){if(c[0]<.2*U||c[0]>q.l-.2*U)continue;const p=pad(q,.2*U,c[0]);if(bezet.every(e=>hyp(e[0]-p[0],e[1]-p[1])>.36*U)&&vrij(p[0],p[1],.14*U)){kadekraan(b,p[0],hk,p[1],ry,g,c[1],warm?'#e8951c':'#2e77b5');bezet.push([p[0],p[1],.21*U]);}}}
    // dicht bij het water: losse spullen en een wagen die geladen wordt
    if(klein){for(let l=.2*U;l<q.l-.12*U;l+=R(.24,.4)*U){const p=pad(q,.46*U,l);if(vrij(p[0],p[1],.09*U)){hut(p[0],p[1],ry,S.muur[Math.floor(R(S.muur.length))]);bezet.push([p[0],p[1],.1*U]);}}}
    else for(let l=.16*U;l<q.l-.1*U;l+=R(.2,.34)*U){const p=pad(q,.215*U,l);if(!vrij(p[0],p[1],.1*U))continue;bezet.push([p[0],p[1],.1*U]);if(R()<.34)vrachtwagen(b,p[0],hk,p[1],ry+(R()<.5?0:PI),g,GR.CK[Math.floor(R(GR.CK.length))]);else spul(p[0],p[1],ry);}
    // containers, kisten en wagens vlak achter de kade
    for(let l=.12*U;l<q.l-.08*U;l+=.2*U){const a=klein?R(.16,.24):.5,p=pad(q,a*U,l);if(!vrij(p[0],p[1],.1*U)||R()<.16)continue;bezet.push([p[0],p[1],.1*U]);
      if(klein||R()<.18)spul(p[0],p[1],ry+(R()<.3?PI/2:0));
      else{const n=1+Math.floor(R(3));for(let c=-1;c<=1;c++)for(let j=0;j<n-(R()<.4?1:0);j++){const e=pad(q,a*U,l+c*2.55*g);kisten.push([e[0],hk+(j+.5)*2.5*g,e[1],q.nx?6.4*g:2.4*g,2.4*g,q.nx?2.4*g:6.4*g]);}}}
    // weg met wagens
    {const p=pad(q,.76*U,q.l/2);if(lang){b.blok(q.nz?q.l:.17*U,.0012*U,q.nz?.17*U:q.l,p[0],hk,p[1],'#565b5f');for(let l=.05*U;l<q.l;l+=.13*U){const e=pad(q,.76*U,l);b.blok(q.nz?.06*U:.006*U,.0006*U,q.nz?.006*U:.06*U,e[0],hk+.0012*U,e[1],'#e9e6da');}
      for(let l=.2*U;l<q.l-.1*U;l+=.45*U){const e=pad(q,(.76+(R()<.5?.04:-.04))*U,l+R(.2)*U);if(opLand(e[0],e[1],.1*U)&&R()<.75&&!(H.baken&&hyp(H.baken.x-e[0],H.baken.z-e[1])<.42*U))klein||R()<.4?GR.autootje(b,e[0],hk,e[1],['#c8352c','#f4f4ef','#2b6ca3','#8c9aa3'][Math.floor(R(4))],g,ry):vrachtwagen(b,e[0],hk,e[1],ry+(R()<.5?0:PI),g,GR.CK[Math.floor(R(GR.CK.length))]);}
      for(let l=.1*U;l<q.l;l+=.5*U){const e=pad(q,.65*U,l);if(vrij(e[0],e[1],.03*U))lamp(b,e[0],hk,e[1],g);}}}
    // loodsen, bomen en huizen
    if(!lang)continue;
    for(let l=.3*U;l<q.l-.2*U;l+=.1*U){const w=R(20,30)*g,p=pad(q,1.1*U,l),m=w*.52;if(R()<.62&&vrij(p[0],p[1],m)){loods(b,p[0],hk,p[1],ry,w,16*g,R(7,9)*g,g,['#dfe3e1','#c9d4d8','#e8dcc2','#b8543e','#6f8ea0'][Math.floor(R(5))],R);bezet.push([p[0],p[1],m]);l+=.4*U;}}
    for(let l=.06*U;l<q.l;l+=.17*U){const p=pad(q,.9*U,l);if(vrij(p[0],p[1],.05*U)){boom(b,p[0],hk,p[1],g*1.15,S.boom,R);bezet.push([p[0],p[1],.05*U]);}}
    {const p=pad(q,2.35*U,q.l/2);groen.blok(q.nz?q.l+2*U:2.1*U,.001*U,q.nz?2.1*U:q.l+2*U,p[0],hk*(1.01+R(.01)),p[1],S.grond);}
    for(const a of[1.5,1.86,2.25])for(let l=.05*U;l<q.l;l+=.07*U){const p=pad(q,(a+R(-.04,.04))*U,l);if(abs(p[0])>2.9*U||!vrij(p[0],p[1],.13*U))continue;if(R()<.24){boom(b,p[0],hk,p[1],g*1.3,S.boom,R);bezet.push([p[0],p[1],.06*U]);}else bezet.push([p[0],p[1],huis(b,p[0],hk,p[1],ry+(R()<.25?PI/2:0),g*1.25,S,R)*.95]);}}
  // groen alleen waar land is: knip het tot op de kades
  {const G=groen.per.verf;if(G){const V=[];for(let i=0;i<G.p.length;i+=108){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y=0;for(let j=0;j<36;j++){x0=min(x0,G.p[i+j*3]);x1=max(x1,G.p[i+j*3]);z0=min(z0,G.p[i+j*3+2]);z1=max(z1,G.p[i+j*3+2]);y=max(y,G.p[i+j*3+1]);}V.push([x0,x1,z0,z1,y]);}
      for(const v of V)for(const k of kades){if(k.pier)continue;const m=1.28*U,a=max(v[0],k.x0+(abs(k.x0)>3*U?0:0)),c=min(v[1],k.x1),d=max(v[2],k.z0),e=min(v[3],k.z1);let A=a,C=c,D=d,E=e;for(const q of randen){if(q.pier||q.k!==k)continue;if(q.nx>0)C=min(C,k.x1-m);if(q.nx<0)A=max(A,k.x0+m);if(q.nz>0)E=min(E,k.z1-m);if(q.nz<0)D=max(D,k.z0+m);}if(C>A&&E>D)b.blok(C-A,.0006*U,E-D,(A+C)/2,v[4]-.0006*U,(D+E)/2,S.grond);}}}
  GR.stapels(b,kisten,R);

  // ---- hindernissen in het water ----
  const boeien=[],rk=new T.DodecahedronGeometry(1,0);let sn=0;const botenLos=[];
  for(const q of H.obst){
    if(q.soort==='schip'){const id=SOORT_BIJ(q.L,q.B,sn+++(H.zaadje||zaad)),G=erbij(B3.maak(id,{L:q.L,B:q.B*.96,kleur:['#2f5d50','#7a2f2a','#39424c','#b5762a','#55708a'][(sn*2+zaad)%5],naam:['Albatros','Zeemeeuw','Meridiaan','Horizon'][(sn+zaad)%4]}));G.position.set(q.x,0,q.z);G.rotation.y=q.hoek;botenLos.push([G,sn]);const w=waterrand(q.L,q.B);w.material.opacity=.45;w.position.set(q.x,.004*U,q.z);const h=new T.Group();h.position.copy(w.position);h.rotation.y=q.hoek;w.position.set(0,0,0);h.add(w);erbij(h);
      if(q.anker){const c=cos(q.hoek),s=sin(q.hoek);b.staaf([q.x+c*q.L*.46,.03*U,q.z-s*q.L*.46],[q.x+c*q.L*.68,-.01*U,q.z-s*q.L*.68],.005*U,'#3a3f45');}}   // de ankerketting
    if(q.soort==='steiger'){const lang=max(q.L,q.B),hor=q.L>q.B,n=Math.round(lang/(.028*U)),y=hk*.5;for(let i=0;i<n;i++){const f=(i+.5)/n*lang-lang/2;b.blok(hor?lang/n*.86:q.L,.01*U,hor?q.B:lang/n*.86,q.x+(hor?f:0),y,q.z+(hor?0:f),i%3?'#a98560':'#b8936b');}
      for(let i=0;i<5;i++)for(const a of[-.42,.42]){const f=(i/4-.5)*lang*.94;b.buis(.011*U,.011*U,hk*1.5,q.x+(hor?f:a*q.L),-.03*U,q.z+(hor?a*q.B:f),'#5f4a38',0,8);}for(const f of[-.3,.1,.42]){const x=q.x+(hor?f*lang:0),z=q.z+(hor?0:f*lang);b.blok(.02*U,.035*U,.02*U,x,y+.01*U,z,'#f0efe9');b.blok(.021*U,.008*U,.021*U,x,y+.045*U,z,'#2e77b5');}}
    if(q.soort==='brug'){const y=hk*1.5,n=12;b.blok(q.L*1.12,.018*U,q.B*.7,q.x,y,q.z,'#c9a06a');for(const a of[1,-1]){const z=q.z+a*q.B*.36;b.blok(q.L*1.12,.012*U,.012*U,q.x,y+.035*U,z,'#f4f2ea');for(let i=0;i<=n;i++){const f=i/n-.5,x=q.x+f*q.L,h=(1-4*f*f)*.17*U;b.staaf([x,y,z],[x,y+max(.035*U,h),z],.006*U,'#f4f2ea');if(i<n){const f2=(i+1)/n-.5;b.staaf([x,y+h,z],[q.x+f2*q.L,y+(1-4*f2*f2)*.17*U,z],.018*U,'#f4f2ea');}}}
      for(const f of[-.3,.3])b.blok(.07*U,y+.05*U,q.B,q.x+f*q.L,-.05*U,q.z,'#9a968b');}
    if(q.soort==='golfbreker'){const c=cos(q.hoek),s=sin(q.hoek),n=Math.round(q.L*q.B/(U*U)*620);for(let i=0;i<n;i++){const u=R(-.5,.5)*q.L,v=R(-.5,.5)*q.B,rd=(1-abs(v)/q.B*2),t=R(.024,.046)*U;rots.push([q.x+u*c+v*s,rd*.05*U-.008*U+R(.01)*U,q.z-u*s+v*c,t,R(6),R(6)]);}
      b.basis=b.op(q.x,0,q.z,0,q.hoek,0);b.rond(q.L*.97,.03*U,q.B*.8,q.B*.35,0,-.02*U,0,'#6d6a60');b.basis=null;
      const po=f=>[q.x+f*q.L*c,q.z-f*q.L*s];if(q.toren){const[x,z]=po(q.toren),k=U*.026,y=.055*U;b.buis(k*2.3,k*2.6,k*1.2,x,y,z,'#d8d4c8',0,20);for(let i=0;i<5;i++)b.buis(k*(1.22-(i+1)*.09),k*(1.22-i*.09),k*1.35,x,y+k*(1.2+i*1.35),z,i%2?'#f6f5f0':'#c8352c',0,20);b.buis(k*1.25,k*1.1,k*.25,x,y+k*7.95,z,'#33404a',0,20);b.buis(k*.6,k*.6,k*1,x,y+k*8.2,z,'#fff2c4','licht',14);b.buis(k*.1,k*.85,k*.7,x,y+k*9.2,z,'#c8352c',0,16);}
      if(q.licht){const[x,z]=po(q.licht),k=U*.016;b.buis(k*1.6,k*1.8,k*.8,x,.055*U,z,'#d8d4c8',0,14);b.buis(k*.5,k*.7,k*4.4,x,.055*U,z,'#3c9a62',0,12);b.bol(k*.6,x,.055*U+k*4.8,z,'#d8ffd0','licht');}}
    if(q.soort==='boei'){const e=new Bouw(),k=q.r,c=q.kleur==='groen'?'#1f9a5b':'#d8342c';e.buis(k*1.05,k*.95,k*.7,0,-k*.25,0,c,0,18);e.ring(k*1.02,k*.13,0,k*.3,0,'#f4f2ea',PI/2);for(let i=0;i<4;i++){const a=i/4*6.283+.78;e.staaf([cos(a)*k*.75,k*.4,sin(a)*k*.75],[cos(a)*k*.24,k*2,sin(a)*k*.24],k*.16,c);}e.buis(k*.42,k*.5,k*.6,0,k*1.2,0,c,0,12);if(q.kleur==='groen')e.buis(0,k*.42,k*.8,0,k*2,0,c,0,12);else e.buis(k*.36,k*.36,k*.62,0,k*2,0,c,0,12);e.bol(k*.17,0,k*2.95,0,'#fff2c4','licht');const G=erbij(e.klaar());G.position.set(q.x,0,q.z);boeien.push([G,q,R(6)]);}}
  // plezierbootjes: twee modellen, een paar keer geplaatst
  {const mal=[0,1].map(i=>{const e=new Bouw(),L=10,B=3.7;GR.romp(e,{L,B,D:.95,T:.5,boeg:.5,vol:2.1,rake:.7,V0:.12,V1:.2,ops:.35,opv:.4,kleur:i?'#1d3f66':'#f6f5f0',rand:'#f6f5f0',streep:'#c8352c',onder:'#2b4c66',dek:'#c49a68',boord:'#f6f5f0',bulb:0,n:18});
      e.rond(4.4,.75,2.1,.7,.4,.95,0,'#f6f5f0',0,.2);e.rond(3.4,.3,2.14,.6,.5,1.25,0,'#14283a','glas');if(i){e.rond(2.6,.12,2,.4,-.6,2.1,0,'#f6f5f0');for(const a of[-.8,.8])e.staaf([-1.6,1.1,a],[-1.4,2.1,a],.09,'#aab2b6');}else{e.buis(.06,.08,11,.9,1.5,0,'#dfe3e4','metaal',8);e.staaf([.8,2.3,0],[-3.6,2.2,0],.12,'#dfe3e4');e.staaf([.5,2.45,0],[-3.4,2.35,0],.3,'#2e6f9c',0,1);}return e.klaar();});
    H.obst.filter(q=>q.soort==='bootje').forEach((q,i)=>{const G=mal[i%2].clone();G.scale.setScalar(q.L/10);G.position.set(q.x,0,q.z);G.rotation.y=q.hoek;erbij(G);botenLos.push([G,i*1.7]);});}
  if(rots.length){const m=new T.InstancedMesh(rk,new T.MeshStandardMaterial({roughness:.95,flatShading:true,envMapIntensity:.4}),rots.length),M=new T.Matrix4(),c=new T.Color();rots.forEach((q,i)=>{M.compose(new T.Vector3(q[0],q[1],q[2]),new T.Quaternion().setFromEuler(new T.Euler(q[4],q[5],0)),new T.Vector3(q[3],q[3]*.8,q[3]));m.setMatrixAt(i,M);const k=lin(['#8f8b80','#a19c8f','#7c796f','#b0aa9b'][i%4]);m.setColorAt(i,c.fromArray(k));});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;erbij(m);}
  erbij(b.klaar());

  // ---- het ligvak: gele streepjes, nummer, en een pijl naar de kade ----
  const K=H.kade,recht=((K.hoek%PI)+PI*1.5)%PI-PI/2||0,vakHoek=abs(abs(K.hoek)-PI/2)<.01?PI/2:abs(K.hoek)>PI/2?K.hoek+PI:K.hoek;void recht;
  const vakBeeld=(k,vol)=>doek(1024,Math.round(1024*K.B/K.L),(c,w,h)=>{const s=h*.05;c.fillStyle=vol;c.fillRect(s,s,w-2*s,h-2*s);c.strokeStyle=k;c.lineWidth=s*1.5;const sx=(w-2*s)/21,sy=(h-2*s)/max(3,2*Math.round((h-2*s)/sx/2)+1);c.setLineDash([sx,sx]);for(const y of[s,h-s]){c.beginPath();c.moveTo(s,y);c.lineTo(w-s,y);c.stroke();}c.setLineDash([sy,sy]);for(const x of[s,w-s]){c.beginPath();c.moveTo(x,s);c.lineTo(x,h-s);c.stroke();}
    c.setLineDash([]);const f=min(h*.56,w*.2);c.font='400 '+f+'px Bungee,"Barlow Condensed","Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(20,50,64,.45)';c.fillText('KADE '+K.nr,w/2+f*.05,h/2+f*.1);c.fillStyle='#fffbe9';c.fillText('KADE '+K.nr,w/2,h/2+f*.05);});
  const vakG=new T.Mesh(new T.PlaneGeometry(K.L,K.B),new T.MeshBasicMaterial({map:vakBeeld('#ffc72e','rgba(255,205,70,.24)'),transparent:true,depthWrite:false,toneMapped:false})),vakGroen=vakG.clone();vakGroen.material=new T.MeshBasicMaterial({map:vakBeeld('#63f0a0','rgba(90,235,150,.3)'),transparent:true,depthWrite:false,toneMapped:false,opacity:0});
  {const q=erbij(new T.Group());q.position.set(K.x,.006*U,K.z);q.rotation.y=vakHoek;for(const m of[vakG,vakGroen]){m.rotation.x=-PI/2;m.renderOrder=1;q.add(m);}}
  const letterbord=[()=>{vakG.material.map=vakBeeld('#ffc72e','rgba(255,205,70,.24)');vakGroen.material.map=vakBeeld('#63f0a0','rgba(90,235,150,.3)');}];
  {const nrBeeld=()=>doek(256,256,(c,w)=>{c.strokeStyle='#e2960c';c.lineWidth=20;c.strokeRect(20,20,w-40,w-40);c.fillStyle='#22323c';c.font='400 180px Bungee,"Barlow Condensed","Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(K.nr,w/2,w/2+12);});
   const m=new T.Mesh(new T.PlaneGeometry(.2*U,.2*U),new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.9,map:nrBeeld()}));letterbord.push(()=>{m.material.map=nrBeeld();});m.rotation.x=-PI/2;const d=K.B*.5+.2*U;m.position.set(K.x+K.nx*d,hk+.003*U,K.z+K.nz*d);m.receiveShadow=true;erbij(m);}
  if(document.fonts&&document.fonts.load&&!document.fonts.check('40px Bungee'))document.fonts.load('40px Bungee').then(l=>{if(dood||!l.length)return;for(const m of letterbord)m();}).catch(()=>{});
  // stippen van de hulplijn
  const stipN=40,stip=new T.InstancedMesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:kleur('#fff4c8'),transparent:true,opacity:.95,depthWrite:false,toneMapped:false}),stipN);stip.frustumCulled=false;stip.renderOrder=4;stip.instanceMatrix.setUsage(T.DynamicDrawUsage);erbij(stip);

  // ---- eigen boot ----
  const bt=H.boot,G=new T.Group(),model=B3.maak(bt.id||'kust',Object.assign({L:bt.L,B:bt.B},o.lading||{})),wr=waterrand(bt.L,bt.B);model.scale.set(1,1,1);G.add(model);wr.position.y=.005*U;const grond=new T.Group();grond.add(wr);erbij(G);erbij(grond);
  const sch=new Schuim(kwal>1?130:260);sch.m.position.y=.0035*U;erbij(sch.m);
  // trossen naar de kade
  const tros=[-.42,-.2,.2,.42].map(f=>{const m=new T.Mesh(GR.KUB,new T.MeshStandardMaterial({color:kleur('#e6d7a6'),roughness:.9}));m.visible=false;m.castShadow=true;erbij(m);return[m,f];});
  // sleepboot (pas gemaakt als je hem roept)
  let sleep=null;   // een of meer, volgens H.slepers: langszij achteraan, langszij vooraan en achter de spiegel
  const maakSleep=()=>{const e=new Bouw(),L=28,B=10.5;GR.romp(e,{L,B,D:2.6,T:3,boeg:.45,vol:2.5,rake:1.6,V0:1,V1:1.5,ops:1.4,opv:.45,kleur:'#1d2b38',rand:'#e8951c',dek:'#8a4438',boord:'#1b1d20',bulb:0,n:26});e.rond(9,2.8,7,1.2,1,2.6,0,'#f6f5f0');e.rond(6,1,5.6,1,1.6,5.4,0,'#e8951c');e.rond(5.8,1.6,5.4,1,1.6,6.4,0,'#14283a','glas');e.rond(6.6,.4,6.2,1,1.6,8,0,'#f6f5f0');e.buis(.12,.18,6,0,8.4,0,'#f6f5f0');e.blok(.3,.3,3,.2,11.5,0,'#ffffff');for(const a of[1,-1])e.rond(2,4,1.4,.5,-3.4,5.4,a*2.3,'#e8951c');e.buis(.6,.7,1.3,-8,2.6,0,'#33404a');
    for(let i=0;i<7;i++)for(const a of[1,-1])e.zet(new T.TorusGeometry(.8,.34,6,12),'#15171a',0,e.op(-10+i*3,2.2,a*5.35));e.zet(new T.TorusGeometry(3.4,.8,8,14,PI),'#15171a',0,e.op(9.6,2.6,0,PI/2,0,-PI/2));const q=e.klaar();q.scale.setScalar(max(.24*U/28,0));erbij(q);return q;};
  // meeuwen
  const meeuw=[0,1,2,3].map(i=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([0,0,-.3, 0,0,.3, 1.25,.25,.1, 0,0,-.3, -1.25,.25,.1, 0,0,.3, -.14,.03,0, .14,.03,0, 0,0,.8],3));q.computeVertexNormals();const m=new T.Mesh(q,new T.MeshBasicMaterial({color:kleur('#ffffff'),side:T.DoubleSide,toneMapped:false}));m.scale.setScalar(.03*U);m.castShadow=true;erbij(m);return[m,i*1.9,.55+i*.16,i%2?1:-1];});

  // ---- camera ----
  const cam=new T.PerspectiveCamera(30,1,U*.5,U*60),HEL=.42,C={x:0,z:0,d:0,klaar:false};   // HEL: hoeveel schuin
  let W=1,Hh=1,dprNu=0,schaduwT=0,tel=0,som=0,warmloop=0,stil=0,laatste={x:1e9};
  const DPR=[2,1.6,1.25,1],SCH=[2048,1536,1024,1024];
  function kwaliteit(){const d=min(DPR[kwal],window.devicePixelRatio||1);if(d!==dprNu){dprNu=d;r.setPixelRatio(d);}if(zon.shadow.mapSize.x!==SCH[kwal]){zon.shadow.mapSize.set(SCH[kwal],SCH[kwal]);if(zon.shadow.map){zon.shadow.map.dispose();zon.shadow.map=null;}}r.shadowMap.needsUpdate=true;}
  function maat(nr){if(nr)rand=Object.assign(rand,nr);W=max(1,houder.clientWidth||innerWidth);Hh=max(1,houder.clientHeight||innerHeight);kwaliteit();r.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix();C.klaar=false;mikken(0);}
  function mikken(dt){   // hou boot en ligvak samen in het vrije stuk van het scherm
    const sH=Math.sqrt(1+HEL*HEL),py=1/sH,tan=Math.tan(cam.fov*PI/360),vb=max(80,W-rand.links-rand.rechts),vh=max(80,Hh-rand.boven-rand.onder);
    const L=bt.L*.56,bx=abs(cos(bt.hoek))*L+.1*U,bz=abs(sin(bt.hoek))*L+.1*U,kx=abs(K.nz)*K.L*.5+.16*U,kz=abs(K.nx)*K.L*.5+.16*U,vx=bt.v*cos(bt.hoek)*.6,vz=-bt.v*sin(bt.hoek)*.6;
    const x0=min(bt.x-bx+min(0,vx),K.x-kx-(K.nx<0?.16*U:0)),x1=max(bt.x+bx+max(0,vx),K.x+kx+(K.nx>0?.16*U:0)),z0=min(bt.z-bz+min(0,vz),K.z-kz),z1=max(bt.z+bz,K.z+kz);
    const br=max(x1-x0,1.55*U),ho=max(z1-z0,1.5*U);
    // afstand: breedte en hoogte moeten passen (hoogte gekrompen door de hellende blik)
    const d=max(br/(2*tan*(W/Hh)*(vb/W))*1.05+ho*HEL/sH*.5,ho*py/(2*tan*(vh/Hh))*1.07+ho*HEL/sH*.28);
    const px=2*tan*d/Hh,sx=((rand.links-rand.rechts)/2)*px,sz=((rand.boven-rand.onder)/2)*px/py,mx=(x0+x1)/2-sx,mz=(z0+z1)/2-sz;
    if(!C.klaar){C.x=mx;C.z=mz;C.d=d;C.klaar=true;}else{const a=zachtjes(dt,1.5);C.x+=(mx-C.x)*a;C.z+=(mz-C.z)*a;C.d+=(d-C.d)*zachtjes(dt,1.1);}
    cam.position.set(C.x,C.d/sH,C.z+C.d*HEL/sH);cam.lookAt(C.x,0,C.z);
    // de zon volgt de blik
    const bereik=max(1.2*U,C.d*tan*max(1,W/Hh)*1.12);zonzet(C.x,C.z,bereik);
  }
  let zx=1e9,zz=0,zb=0;
  function zonzet(x,z,q){if(hyp(x-zx,z-zz)<.12*U&&abs(q-zb)<.1*U)return;zx=x;zz=z;zb=q;const s=zon.shadow.camera;zon.position.set(x-1.5*U,2.5*U,z+.55*U);zon.target.position.set(x,0,z);q+=.15*U;s.left=s.bottom=-q;s.right=s.top=q;s.near=.1*U;s.far=7*U;zon.shadow.bias=-.0004;zon.shadow.normalBias=U*.0028*(2048/SCH[kwal]);zon.shadow.radius=2;s.updateProjectionMatrix();r.shadowMap.needsUpdate=true;}
  const M=new T.Matrix4(),Q0=new T.Quaternion().setFromEuler(new T.Euler(-PI/2,0,0)),V1=new T.Vector3(),V2=new T.Vector3(),OP=new T.Vector3(0,1,0);let tijd=0,kiel=0,klapNr=H.klappen.length,schud=0,stipT=0;
  function teken(dt){
    if(dood)return;dt=min(.1,dt||.016);tijd+=dt;const c=cos(bt.hoek),s=sin(bt.hoek),f=klem(bt.v/H.top,-1,1);
    // te traag? dan vanzelf lichter
    if(!vast&&++warmloop>30){som+=dt;if(++tel>=40){if(som/tel>.027&&kwal<3){kwal++;KWAL=kwal;maat();C.klaar=true;}som=tel=0;}}
    zee.userData.tijd.value=tijd;
    for(let i=klapNr;i<H.klappen.length;i++)schud=min(1,schud+H.klappen[i].kracht*1.4);klapNr=H.klappen.length;schud*=Math.exp(-dt*4);
    G.position.set(bt.x,sin(tijd*1.1)*.0015*U,bt.z);G.rotation.set(0,bt.hoek,0);model.rotation.x=sin(tijd*.9)*.008+klem(bt.gier*abs(f)*.09,-.05,.05)+sin(tijd*19)*schud*.02;model.rotation.z=sin(tijd*.7)*.004+klem(f,0,1)*.006;
    grond.position.set(bt.x,0,bt.z);grond.rotation.y=bt.hoek;wr.material.opacity=.4+.6*min(1,abs(f)*1.6);
    for(const q of botenLos){q[0].position.y=sin(tijd*.8+q[1]*2)*.0012*U;q[0].rotation.x=sin(tijd*.7+q[1])*.006;}
    for(const[m,q,a]of boeien){const na=q.geraakt===undefined?0:Math.exp(-(H.tijd-q.geraakt)*1.3)*.7;m.position.y=sin(tijd*1.4+a)*.006*U;m.rotation.x=sin(tijd*1.2+a)*.07+sin(tijd*6)*na;m.rotation.z=cos(tijd*1.05+a)*.07;}
    for(const q of meeuw){const a=tijd*.22*q[2]*q[3]+q[1],rr=U*(.5+q[2]*.9);q[0].position.set(C.x+cos(a)*rr,.62*U,C.z+sin(a*1.2)*rr);q[0].rotation.y=-a*1.1+(q[3]>0?PI:0);q[0].scale.y=.03*U*(1+sin(tijd*7+q[1])*1.6);}
    // kielzog en boeggolf
    kiel+=dt*(abs(f)*1.1+abs(H.gas||0)*.35)*(kwal>1?22:38);
    while(kiel>1){kiel--;const a=Math.random(),e=Math.random()<.5?1:-1,L=bt.L,B=bt.B;
      if(a<.5){const ac=H.gas<0?1:-1,x=-L*.5,z=(Math.random()-.5)*B*.62;sch.nieuw(bt.x+x*c+z*s,bt.z-x*s+z*c,B*(.42+Math.random()*.3),2.4+Math.random()*2.6,1.7,.3+.85*min(1,abs(H.gas||0)*.6+abs(f)*.7)*(ac<0?1:.8));}
      else if(abs(f)>.08){const u=Math.random(),x=f>0?L*(.44-u*.9):-L*.45,z=e*(B*(.3+min(.24,u*1.1)));sch.nieuw(bt.x+x*c+z*s,bt.z-x*s+z*c,B*(.18+Math.random()*.2),1.8+Math.random()*2.2,2.6,1*min(1,abs(f)*1.7)*(1-u*.4));}}
    sch.stap(dt);
    // ligvak en hulplijn
    const goed=max(H.tros,H.meer>0?1:0);vakGroen.material.opacity+=(goed-vakGroen.material.opacity)*zachtjes(dt,6);vakG.material.opacity=(.8+.2*sin(tijd*3))*(1-vakGroen.material.opacity);
    stipT+=dt*.35;const W_=H.hulplijn,zicht=(1-goed)*(H.sleept?.5:1);let n=0;
    for(let i=0;i<W_.length-1&&n<stipN;i++){const p=W_[i],q=W_[i+1],u=stipT%1,x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u;if(hyp(x-K.x,z-K.z)<K.B*.55)continue;const gr=min(1,(i+u)/1.6)*(i===0?u:1),t=.021*U*gr*(.85+.15*sin(tijd*5-i))*zicht;M.compose(V1.set(x,.0065*U,z),Q0,V2.set(t,t,t));stip.setMatrixAt(n++,M);}
    stip.count=n;stip.instanceMatrix.needsUpdate=true;stip.visible=zicht>.03;
    // trossen
    for(const[m,d]of tros){m.visible=H.tros>.3;if(!m.visible)continue;const k=K.nx*s+K.nz*c>0?1:-1,x=d*bt.L,z=k*bt.B*.44;V1.set(bt.x+x*c+z*s,hk*1.15,bt.z-x*s+z*c);const e=d*K.L*1.06,kc=cos(K.hoek),ks=sin(K.hoek),om=c*kc+s*ks>0?1:-1;V2.set(K.x+e*om*kc+K.nx*(K.B*.5+.045*U),hk*1.15,K.z-e*om*ks+K.nz*(K.B*.5+.045*U));const l=V1.distanceTo(V2);m.position.copy(V1).add(V2).multiplyScalar(.5);m.quaternion.setFromUnitVectors(OP,V2.sub(V1).normalize());m.scale.set(.0045*U,l*min(1,(H.tros-.3)*2+.3),.0045*U);}
    // sleepboot langszij, aan de kant van het water
    if(H.sleept||sleep){if(!sleep){sleep=[maakSleep()];for(let i=1;i<(H.slepers||1);i++){const q=sleep[0].clone();erbij(q);sleep.push(q);}}const nu=H.sleept?(K.nx*s+K.nz*c>0?-1:1):(sleep.k||1),k=sleep.k=nu,n=sleep.length;
      sleep.forEach((q,i)=>{const z=i===2?0:k*(bt.B*.5+.055*U),x=i===2?-bt.L*.5-.125*U:i===1?bt.L*.27:-bt.L*(n>1?.27:.18);q.position.set(bt.x+x*c+z*s,0,bt.z-x*s+z*c);q.rotation.y=bt.hoek+(i===2?0:k*.12);if(Math.random()<dt*14)sch.nieuw(q.position.x-c*.13*U,q.position.z+s*.13*U,.07*U,2.4,2,.5);});}
    mikken(dt);
    // schaduw enkel vernieuwen als de boot bewoog
    const be=abs(laatste.x-bt.x)+abs(laatste.z-bt.z)+abs(laatste.h-bt.hoek)*bt.L*.5;if(!(be<.0008*U)&&++schaduwT>=[2,2,3,4][kwal]){schaduwT=0;laatste={x:bt.x,z:bt.z,h:bt.hoek};r.shadowMap.needsUpdate=true;}
    if(schud>.02)cam.position.x+=sin(tijd*41)*schud*.012*U;
    r.render(sc,cam);
  }
  let dood=false;
  const plekV=new T.Vector3();
  if(!houder.style.position&&getComputedStyle(houder).position==='static')houder.style.position='relative';
  houder.insertBefore(r.domElement,houder.firstChild);maat();
  return{teken:teken,maat:maat,plek:(x,z)=>{plekV.set(x,0,z).project(cam);return{x:(plekV.x+1)/2*W,y:(1-plekV.y)/2*Hh};},kwaliteit:()=>kwal,tel:()=>({tekeningen:r.info.render.calls,driehoeken:r.info.render.triangles}),
    weg:()=>{if(dood)return;dood=true;for(const q of weg_){B3.weg(q);}zee.geometry.dispose();zee.material.dispose();if(zon.shadow.map)zon.shadow.map.dispose();r.renderLists.dispose();if(r.domElement.parentNode===houder)houder.removeChild(r.domElement);}};
}
KM.haven3d={open:open};if(!KM.licht)KM.haven=KM.haven3d;
})();
