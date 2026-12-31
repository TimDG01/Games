// Racebaas: alles wat je kunt kopen in 3D: motoren, batterijen, vleugels, versnellingsbakken, remmen, ophanging, banden en koffers.
// Gemaakt naar foto's van echte F1-onderdelen, maar elk ontwerp is van ons: geen merken of logo's.
// Deel3.maak(x) geeft een model van hoogstens 1 hoog en 1,5 breed naar elke kant. helm.js zet het neer, laat het draaien en maakt er foto's van.
// De kleine plaatjes komen uit delen.webp, banden.webp, boosts.webp, prijzen.webp (de bekers) en sponsors.webp. Verander je hier iets, maak ze dan opnieuw: node tools/racebaas-delen.js
window.Deel3=(()=>{
'use strict';
if(typeof DRIE==='undefined')return null;
const D=DRIE,PI=Math.PI,cos=Math.cos,sin=Math.sin,smal=(a,b,t)=>a+(b-a)*t;
/* ---------- materiaal ---------- */
let doeken=null;
function stof(){   // weefsel van koolstof, gietwerk en de verkleuring van een hete uitlaat: één keer gemaakt
  if(doeken)return doeken;const r=zaad(7),vast=t=>{t.vast=true;return t;};
  const weef=vast(D.doekje(D.canvasje(64,64,g=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const op=(x+y)%4<2,v=g.createLinearGradient(x*8,y*8,x*8+(op?8:0),y*8+(op?0:8));v.addColorStop(0,op?'#33373f':'#0d0e11');v.addColorStop(.5,op?'#4a4f59':'#17191d');v.addColorStop(1,op?'#2b2e35':'#0b0c0e');g.fillStyle=v;g.fillRect(x*8,y*8,8,8);}}),{herhaal:1}));
  const giet=vast(D.doekje(D.canvasje(128,128,(g,w)=>{g.fillStyle='#808080';g.fillRect(0,0,w,w);for(let i=0;i<5000;i++){g.fillStyle=r()<.5?'rgba(255,255,255,'+r()*.35+')':'rgba(0,0,0,'+r()*.35+')';g.fillRect(r()*w,r()*w,1+r()*2,1+r()*2);}}),{herhaal:1,lineair:1}));
  const heet=(...k)=>vast(D.doekje(D.canvasje(256,8,(g,w,h)=>{const v=g.createLinearGradient(0,0,w,0);k.forEach((c,i)=>v.addColorStop(i/(k.length-1),c));g.fillStyle=v;g.fillRect(0,0,w,h);})));
  return doeken={weef,giet,titaan:heet('#6a7fb0','#8a6c9c','#c08a4a','#d3b27a','#c9b48c','#b58a55','#d0b88c','#b9b0a0'),gloei:heet('#ff7a10','#ff4400','#c81e00','#741000','#3c1208','#6a4030')};
}
const vol=(k,f)=>new THREE.Color(k).multiplyScalar(f||.62);   // onder de studiolampen wordt lak snel bleek
function palet(k){   // k: eigen kleur van het onderdeel. De materialen worden pas gemaakt als een onderdeel ze gebruikt
  const T=stof(),F=o=>new THREE.MeshPhysicalMaterial(Object.assign({side:THREE.DoubleSide},o)),bron={
    kool:()=>F({map:T.weef,color:0x8c8c90,roughness:.42,metalness:.25,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.1}),koolmat:()=>F({map:T.weef,roughness:.6,metalness:.2}),
    giet:()=>F({color:0x9a9fa8,metalness:1,roughness:.46,bumpMap:T.giet,bumpScale:.004}),alu:()=>F({color:0xd2d6dd,metalness:1,roughness:.27}),staal:()=>F({color:0xb4bac6,metalness:1,roughness:.3}),donker:()=>F({color:0x4a4f5a,metalness:1,roughness:.36}),chroom:()=>F({color:0xf2f5fa,metalness:1,roughness:.06}),
    zwart:()=>F({color:0x101115,roughness:.55}),rubber:()=>F({color:0x141518,roughness:.86}),lak:()=>F({color:vol(k),roughness:.32,clearcoat:1,clearcoatRoughness:.04}),metaal:()=>F({color:new THREE.Color(k),metalness:.95,roughness:.27}),
    oranje:()=>F({color:0xd84c00,roughness:.45}),geel:()=>F({color:0xffc814,roughness:.45}),rood:()=>F({color:0x9c1010,roughness:.4,clearcoat:.6}),blauw:()=>F({color:0x1a57d0,roughness:.4,clearcoat:.6}),wit:()=>F({color:0xf2f3f5,roughness:.4}),koper:()=>F({color:0xd87a45,metalness:1,roughness:.26}),goud:()=>F({color:0xf0b338,metalness:1,roughness:.2}),
    titaan:()=>F({map:T.titaan,metalness:1,roughness:.26}),gloei:()=>F({map:T.gloei,metalness:.5,roughness:.5,emissive:0xffffff,emissiveMap:T.gloei,emissiveIntensity:.28,color:0xb0a09a}),
    licht:()=>F({color:new THREE.Color(k),emissive:new THREE.Color(k),emissiveIntensity:1.5,roughness:.4}),vuur:()=>F({color:0xff5a10,emissive:0xff4a08,emissiveIntensity:1.7,roughness:.6}),schuim:()=>F({color:0x16171b,roughness:1}),
  },P={};
  for(const n in bron)Object.defineProperty(P,n,{configurable:true,get(){const m=bron[n]();m.eigenUV=n==='titaan'||n==='gloei';m.maat=n==='giet'?3:9;Object.defineProperty(P,n,{value:m});return m;}});
  return P;
}
/* ---------- bouwen ---------- */
// Verzamelt alle stukken per materiaal, zodat een heel onderdeel in een tiental keer getekend wordt.
class Werk{
  constructor(){this.per=new Map();this.m=[new THREE.Matrix4()];}
  binnen(p,r,s,fn){const q=new THREE.Matrix4().compose(new THREE.Vector3(...(p||[0,0,0])),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),Array.isArray(s)?new THREE.Vector3(...s):new THREE.Vector3(s||1,s||1,s||1));this.m.push(this.m[this.m.length-1].clone().multiply(q));fn();this.m.pop();return this;}
  zet(g,mat,p,r,s){this.binnen(p,r,s,()=>{const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(this.m[this.m.length-1]);
    if(this.m[this.m.length-1].determinant()<0){for(const n of['position','normal','uv']){const a=q.attributes[n];if(!a)continue;for(let i=0;i<a.count;i+=3)for(let k=0;k<a.itemSize;k++){const A=a.array,x=(i+1)*a.itemSize+k,y=(i+2)*a.itemSize+k,t=A[x];A[x]=A[y];A[y]=t;}}}
    if(!this.per.has(mat))this.per.set(mat,[]);this.per.get(mat).push(q);});g.dispose();return this;}
  klaar(){
    const G=new THREE.Group();this.per.forEach((L,mat)=>{let n=0;L.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
      for(const g of L){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
      if(!mat.eigenUV){const z=mat.maat||9;for(let i=0;i<n;i++){const x=Math.abs(N[i*3]),y=Math.abs(N[i*3+1]),q=Math.abs(N[i*3+2]);U[i*2]=(x>y&&x>q?P[i*3+2]:P[i*3])*z;U[i*2+1]=(y>=x&&y>=q?P[i*3+2]:P[i*3+1])*z;}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));const b=new THREE.Mesh(g,mat);b.castShadow=!mat.geenSchaduw;b.receiveShadow=true;G.add(b);});
    return G;
  }
}
const V=(...p)=>new THREE.Vector3(...p);
const buis=(p,r,n,rond)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>V(...q)),false,'centripetal'),n||p.length*7,r,rond||12,false);
const cil=(r,h,n,r2)=>new THREE.CylinderGeometry(r2===undefined?r:r2,r,h,n||28);
const bol=(r,n)=>new THREE.SphereGeometry(r,n||24,(n||24)*.6|0);
const ringG=(R,r,n,a)=>new THREE.TorusGeometry(R,r,10,n||40,a||TAU);
const draaiG=(p,n)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),n||48);
function pad(p,rond){   // omtrek uit punten, met afgeronde hoeken
  const s=new THREE.Shape(),n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],l1=Math.hypot(a[0]-b[0],a[1]-b[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(b[2]===undefined?rond||0:b[2],l1/2.01,l2/2.01),x1=b[0]+(a[0]-b[0])/l1*r,y1=b[1]+(a[1]-b[1])/l1*r;
    i?s.lineTo(x1,y1):s.moveTo(x1,y1);if(r)s.quadraticCurveTo(b[0],b[1],b[0]+(c[0]-b[0])/l2*r,b[1]+(c[1]-b[1])/l2*r);}s.closePath();return s;
}
const gat=(s,x,y,r)=>{const h=new THREE.Path();h.absarc(x,y,r,0,TAU,true);s.holes.push(h);return s;};
const dik=(s,d,kant,n)=>{const b=kant===undefined?.012:kant,g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:n||10});g.translate(0,0,-d/2+b);return g;};   // midden op z=0
const kist=(w,h,d,r,kant)=>dik(pad([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],r===undefined?.03:r),d,kant,4);
function loft(R,dicht,uv){   // een huid over een rij doorsneden, elk evenveel punten; uv: [langs, rond]
  const n=R.length,m=R[0].length,P=[],U=[],I=[];R.forEach((r,i)=>r.forEach((q,j)=>{P.push(q[0],q[1],q[2]);U.push(i/(n-1),j/(m-1));}));
  for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,b,a+1,a+1,b,b+1);}
  if(dicht)for(const i of[0,n-1]){const c=P.length/3,q=[0,0,0];R[i].forEach(p=>{for(let k=0;k<3;k++)q[k]+=p[k]/m;});P.push(...q);U.push(i?1:0,.25);const b=c+1;R[i].forEach(p=>{P.push(p[0],p[1],p[2]);U.push(i?1:0,.25);});for(let j=0;j<m-1;j++)i?I.push(c,b+j,b+j+1):I.push(c,b+j+1,b+j);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;
}
const rondje=(w,h,macht,n)=>{const p=[];for(let i=0;i<=(n||32);i++){const a=i/(n||32)*TAU,c=cos(a),s=sin(a),e=2/(macht||4);p.push([Math.sign(c)*Math.pow(Math.abs(c),e)*w/2,Math.sign(s)*Math.pow(Math.abs(s),e)*h/2]);}return p;};
/* Een vleugelstuk. S: doorsneden {x,y,z,c:koorde,a:hoek,d:dikte,bol}. De voorkant ligt op y,z en het blad loopt naar kant (z) weg en omhoog. */
function blad(S,kant){
  const n=14,ps=[];for(let i=0;i<=n;i++){const u=1-i/n;ps.push([u*u*(3-2*u)*.4+u*.6,1]);}for(let i=1;i<=n;i++){const u=i/n;ps.push([u*u*(3-2*u)*.4+u*.6,-1]);}
  return loft(S.map(q=>ps.map(([s,k])=>{const t=(q.d||.12)*2.6*(.2969*Math.sqrt(s)-.126*s-.3516*s*s+.2843*s*s*s-.1036*s*s*s*s)*k,b=-(q.bol===undefined?.09:q.bol)*4*s*(1-s),l=s*q.c,h=(t+b)*q.c;return[q.x,q.y+l*sin(q.a)+h*cos(q.a),q.z+kant*(l*cos(q.a)-h*sin(q.a))];})),true);
}
const reeksS=(n,fn)=>{const r=[];for(let i=0;i<=n;i++)r.push(fn(i/n*2-1));return r;};
function bout(w,m,p,r,as){w.zet(cil(r,r*1.1,6),m,p,as==='x'?[0,0,PI/2]:as==='z'?[PI/2,0,0]:0);w.zet(cil(r*1.5,r*.35,18),m,[p[0]-(as==='x'?r*.45:0),p[1]-(as&&as!=='y'?0:r*.45),p[2]-(as==='z'?r*.45:0)],as==='x'?[0,0,PI/2]:as==='z'?[PI/2,0,0]:0);}
/* Een beschilderd vlak: fn(g,w,h) tekent het. Het wordt een eigen materiaal met een eigen plaatje. */
function verfje(bw,bh,fn,o){const m=new THREE.MeshPhysicalMaterial(Object.assign({map:D.doekje(D.canvasje(bw,bh,fn)),color:0xa8a8a8,side:THREE.DoubleSide,roughness:.35,clearcoat:.8,clearcoatRoughness:.08},o));m.eigenUV=true;return m;}
const vlakje=(w,h)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));return g;};   // onze doeken staan niet ondersteboven
const licht_=k=>{const n=parseInt(k.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>125;},opK=k=>licht_(k)?'#14161c':'#ffffff';
const schrijf=(g,t,x,y,h,k,max,stijl)=>{g.fillStyle=k;g.textAlign='center';g.textBaseline='middle';let s=h;do{g.font=(stijl||'italic 800')+' '+s+'px Outfit,Arial,sans-serif';s-=2;}while(max&&s>8&&g.measureText(t).width>max);g.fillText(t,x,y);};
const plaatje=(t,k,b,o)=>verfje(512,128,(g,w,h)=>{g.clearRect(0,0,w,h);if(b){g.fillStyle=b;blok(g,4,4,w-8,h-8,22);g.fill();}schrijf(g,t.toUpperCase(),w/2,h/2+4,86,k,w-50);},Object.assign({transparent:true},o));
const gevaar=()=>verfje(256,170,(g,w,h)=>{g.fillStyle='#ffc814';blok(g,2,2,w-4,h-4,14);g.fill();g.fillStyle='#14161c';g.beginPath();g.moveTo(66,22);g.lineTo(120,118);g.lineTo(12,118);g.closePath();g.fill();g.fillStyle='#ffc814';g.beginPath();g.moveTo(70,44);g.lineTo(52,82);g.lineTo(65,82);g.lineTo(58,110);g.lineTo(82,72);g.lineTo(69,72);g.closePath();g.fill();schrijf(g,'HOOG-',186,48,34,'#14161c',120,'800');schrijf(g,'SPANNING',186,84,30,'#14161c',122,'800');g.fillStyle='#14161c';for(let i=0;i<4;i++)g.fillRect(16,132+i*8,226-i*26,3);},{transparent:true});
const kabel=(w,m,a,b,p,r)=>{w.zet(buis([a,...p,b],r||.028),m);};
const stekker=(w,P,p,as,m)=>{const r=as==='x'?[0,0,PI/2]:as==='z'?[PI/2,0,0]:0;w.zet(cil(.055,.1,20),m||P.oranje,p,r);w.zet(cil(.066,.03,20),P.donker,p,r);};

/* ---------- motor: een V6 met turbo ---------- */
const MOTOR=[   // k: kleur, top: soort inlaat, uit: uitlaat, dop: kleur van de nokkenasdeksels
  {k:'#c8322b',top:'kelken',uit:'staal',dop:'lak'},{k:'#ffc61a',top:'dubbel',uit:'titaan',dop:'lak'},{k:'#ff7a1a',top:'dom',uit:'titaan',dop:'lak',mega:1},
  {k:'#ff4a14',top:'dom',uit:'gloei',dop:'zwart',gloed:1},{k:'#19b8b0',top:'dubbel',uit:'koper',dop:'metaal',water:1},{k:'#e9a91c',top:'hap',uit:'titaan',dop:'metaal',rijk:1},
];
function motor(w,P,o,naam){
  const op=opK(o.k),bank=.74;
  w.zet(dik(pad([[-.2,-.62],[.2,-.62],[.34,-.42],[.36,-.2],[.2,.06],[-.2,.06],[-.36,-.2],[-.34,-.42]],.05),1.3,.03),P.giet,0,[0,PI/2,0]);
  for(let i=0;i<5;i++)w.zet(kist(.03,.42,.78,.02,.008),P.giet,[-.56+i*.28,-.34,0]);   // ribben op het carter
  w.zet(kist(1.36,.05,.56,.02),P.alu,[0,-.6,0]);for(let i=0;i<7;i++)for(const z of[-.25,.25])bout(w,P.staal,[-.6+i*.2,-.565,z],.02);
  for(const s of[1,-1])w.binnen([0,-.2,0],[s*bank,0,0],1,()=>{   // de twee rijen cilinders
    w.zet(kist(1.2,.4,.34,.03,.02),P.giet,[0,.36,0]);w.zet(kist(1.24,.05,.4,.02),P.alu,[0,.46,0]);w.zet(kist(1.24,.2,.42,.04,.02),P.giet,[0,.58,0]);
    for(let i=0;i<3;i++)for(const q of[-1,1])w.zet(cil(.05,.012,20),P.donker,[-.38+i*.38,.35,q*.172],[PI/2,0,0]);
    w.zet(kist(1.22,.13,.4,.05,.035),P[o.dop],[0,.735,0]);for(const z of[-.105,.105])w.zet(kist(1.16,.07,.13,.035,.03),P[o.dop],[0,.8,z]);   // deksel over twee nokkenassen
    for(let i=0;i<4;i++)for(const z of[-.19,.19])bout(w,P.alu,[-.54+i*.36,.77,z],.02);
    for(let i=0;i<3;i++){w.zet(cil(.045,.1,18),P.zwart,[-.38+i*.38,.83,0]);w.zet(kist(.12,.05,.075,.015),P.zwart,[-.38+i*.38,.89,0]);kabel(w,P.zwart,[-.38+i*.38,.9,.02],[-.56,.8,-s*.21],[[-.45+i*.3,.93,-s*.12]],.012);}
    if(o.gloed)for(const z of[-.105,.105])w.zet(kist(1,.012,.02,.004,.002),P.vuur,[0,.838,z]);
    w.zet(vlakje(.66,.165),plaatje(naam,op,null),[0,.735,s*.2025],s>0?0:[0,PI,0]);
  });
  // uitlaat: per kant drie bochten die samenkomen en naar de turbo gaan
  const u=P[o.uit],dk=o.mega?.082:.066;for(const s of[1,-1]){
    for(let i=0;i<3;i++){const x=.38-i*.38;w.zet(buis([[x,.08,s*.56],[x+.03,.02,s*.74],[x+.02,-.16,s*.9],[x-.1,-.32,s*.86],[x-.26,-.33+i*.05,s*.76],[-.6,-.2+i*.055,s*(.72-i*.03)]],dk,46,16),u);w.zet(cil(.095,.03,24),P.staal,[x,.095,s*.545],[s*(PI/2-bank+.75),0,0]);}
    w.zet(buis([[-.52,-.17,s*.7],[-.72,-.08,s*.64],[-.86,.1,s*.46],[-.9,.22,s*.24]],.105,34,20),u);w.zet(ringG(.108,.014,30),P.staal,[-.66,-.115,s*.665],[0,-.9*s,0]);
    // steun van aluminium buis, zoals op echte motoren
    w.zet(buis([[.62,.28,s*.58],[-.62,.02,s*.68]],.022,4,10),P.alu);w.zet(buis([[.62,.28,s*.58],[.1,-.5,s*.36]],.022,4,10),P.alu);w.zet(buis([[-.62,.02,s*.68],[.1,-.5,s*.36]],.022,4,10),P.alu);for(const q of[[.62,.28,s*.58],[-.62,.02,s*.68]])w.zet(cil(.045,.05,18),P.alu,q,[PI/2,0,0]);
  }
  // turbo achteraan
  w.binnen([-.92,.26,0],[0,0,PI/2],1,()=>{const R=[];for(let i=0;i<=40;i++){const a=i/40*TAU*.98,r=smal(.17,.09,i/40);R.push(rondje(r*1.05,r*1.05,2,14).map(q=>[cos(a)*(.2+q[0]),q[1],sin(a)*(.2+q[0])]));}w.zet(loft(R,true),o.uit==='gloei'?P.gloei:P.giet);w.zet(buis([[.26,0,0],[.27,0,-.16],[.27,0,-.3]],.075,12,18),P.giet);
    w.zet(draaiG([[.0,.05],[.06,.1],[.1,.14],[.13,.2],[.15,.26],[.17,.26],[.17,.1],[.2,0]],36),P.alu);for(let i=0;i<9;i++)w.zet(kist(.1,.09,.008,.01,.003),P.chroom,[cos(i/9*TAU)*.07,.2,sin(i/9*TAU)*.07],[0,-i/9*TAU,.35]);w.zet(cil(.03,.2,16),P.chroom,[0,.18,0]);});
  // voorkant: koolstof kap met de elektromotor
  w.zet(dik(pad([[-.2,-.56],[.2,-.56],[.24,-.1],[.2,.36],[-.2,.36],[-.24,-.1]],.07),.1,.03),P.kool,[.7,0,0],[0,PI/2,0]);
  w.zet(cil(.17,.16,40),P.zwart,[.79,-.12,0],[0,0,PI/2]);w.zet(cil(.13,.03,40),P[o.rijk?'goud':'donker'],[.87,-.12,0],[0,0,PI/2]);for(let i=0;i<16;i++){const a=i/16*TAU;w.zet(kist(.14,.022,.03,.004,.003),P.donker,[.8,-.12+cos(a)*.172,sin(a)*.172],[a,0,0]);}for(let i=0;i<6;i++){const a=i/6*TAU;bout(w,P.staal,[.885,-.12+cos(a)*.1,sin(a)*.1],.014,'x');}
  for(const[y,z,r]of[[-.44,.27,.095],[-.42,-.28,.08],[-.16,.32,.07]]){w.zet(cil(r,.1,30),P.alu,[.7,y,z],[0,0,PI/2]);w.zet(cil(r*.6,.03,24),P.donker,[.76,y,z],[0,0,PI/2]);bout(w,P.staal,[.78,y,z],.018,'x');}
  for(let i=0;i<3;i++){kabel(w,P.oranje,[.76,-.26+i*.03,-.1-i*.055],[.3,-.56,-.42-i*.05],[[.95,-.4,-.2-i*.05],[.72,-.6,-.36-i*.05]],.026);}
  w.zet(cil(.075,.2,26),P[o.rijk?'goud':'rood'],[.38,-.44,.42],[PI/2,0,0]);w.zet(cil(.055,.24,26),P.alu,[.08,-.46,.4],[PI/2,0,0]);
  if(o.water){for(const s of[1,-1]){w.zet(buis([[.7,-.4,s*.24],[.9,-.2,s*.42],[.74,.22,s*.5],[.4,.62,s*.36],[-.1,.7,s*.4]],.055,40,16),P.blauw);w.zet(ringG(.057,.012,24),P.alu,[.4,.62,s*.36],[0,PI/2,.6]);}}
  // inlaat bovenop
  const y0=.36;w.zet(kist(1.02,.16,.42,.05,.03),P.giet,[0,y0-.02,0]);
  if(o.top==='kelken')for(let i=0;i<3;i++)for(const z of[-.13,.13]){w.zet(draaiG([[.07,0],[.068,.18],[.075,.26],[.1,.32],[.118,.335],[.112,.345],[.088,.325],[.062,.26],[.058,.05]],32),P.alu,[-.34+i*.34,y0+.05,z],[z*.7,0,0]);w.zet(cil(.056,.01,24),P.zwart,[-.34+i*.34,y0+.2,z*1.1]);}
  if(o.top==='dom'){const R=[];for(let i=0;i<=18;i++){const t=i/18,h=.62*Math.pow(sin(PI*smal(.08,.9,t)),.55);R.push(rondje(h*1.05,h*.86,2.6,36).map(q=>[smal(-.66,.66,t),y0+.2+q[1]*.72+h*.12,q[0]]));}w.zet(loft(R,true),P.kool);w.zet(cil(.2,.06,40),P.alu,[.665,y0+.22,0],[0,0,PI/2]);w.zet(cil(.17,.07,40),P.zwart,[.67,y0+.22,0],[0,0,PI/2]);
    for(const s of[1,-1])w.zet(vlakje(.62,.155),plaatje(naam,o.gloed?'#ff6a2a':o.k,null),[0,y0+.27,s*.333],[s*-.18,s>0?0:PI,0]);}
  if(o.top==='dubbel')for(const z of[-.21,.21]){const R=[];for(let i=0;i<=16;i++){const t=i/16,h=.4*Math.pow(sin(PI*smal(.1,.72,t)),.5);R.push(rondje(h,h,2.5,30).map(q=>[smal(-.6,.52,t),y0+.27+q[1],z+q[0]]));}w.zet(loft(R,true),P.kool);w.zet(cil(.185,.07,40),P.kool,[.54,y0+.27,z],[0,0,PI/2]);w.zet(ringG(.17,.022,40),P[o.dop],[.58,y0+.27,z],[0,PI/2,0]);w.zet(cil(.15,.02,40),P.zwart,[.575,y0+.27,z],[0,0,PI/2]);
    if(o.water)w.zet(ringG(.2,.02,40),P.koper,[0,y0+.27,z],[0,PI/2,0]);}
  if(o.top==='hap'){const R=[];for(let i=0;i<=16;i++){const t=i/16,b=smal(.62,.3,t),h=smal(.3,.36,t);R.push(rondje(b,h,5,36).map(q=>[smal(-.5,.86,t),y0+.2+t*t*.5+q[1],q[0]]));}w.zet(loft(R),P.kool);w.zet(loft([R[16],R[16].map(q=>[q[0]-.05,(q[1]-y0-.7)*.86+y0+.7,q[2]*.86])]),P.goud);w.zet(kist(.02,.3,.27,.04,.004),P.zwart,[.76,y0+.655,0]);
    for(const s of[1,-1])w.zet(vlakje(.72,.18),plaatje(naam,'#ffc93a',null),[.06,y0+.285,s*.262],[0,s>0?.115:PI-.115,s*.2]);w.zet(kist(.9,.03,.08,.01),P.goud,[-.02,y0+.4,0],[0,0,.25]);}
}

/* ---------- batterij: een platte kist met hoogspanning, en wat haar functie toont ---------- */
const BATTERIJ=[{k:'#8d9aad'},{k:'#39b54a'},{k:'#2b8cff'},{k:'#37e0c8'},{k:'#e0312b'},{k:'#7fc8ff'},{k:'#7a5cff'},{k:'#f0b02c'}];
function bak_(w,P,b,d,h,o){   // de kist zelf: onderbak, rand met bouten en deksel met verhoging
  w.zet(kist(b,h*.55,d,.04,.03),P.koolmat,[0,h*.27,0]);w.zet(kist(b+.1,.035,d+.1,.02,.01),P.donker,[0,h*.56,0]);w.zet(kist(b-.02,h*.42,d-.02,.05,.045),P[o&&o.deksel||'kool'],[0,h*.77,0]);
  const nx=Math.round(b/.2),nz=Math.round(d/.2);for(let i=0;i<=nx;i++)for(const s of[1,-1])bout(w,P.alu,[-b/2+i*b/nx,h*.59,s*(d/2+.028)],.015);for(let i=1;i<nz;i++)for(const s of[1,-1])bout(w,P.alu,[s*(b/2+.028),h*.59,-d/2+i*d/nz],.015);
  for(let i=0;i<nx*2;i++)for(const s of[1,-1])w.zet(kist(.02,h*.42,.02,.004,.003),P.donker,[-b/2+(i+.5)*b/nx/2,h*.27,s*(d/2+.004)]);   // koelribben
}
function batterij(w,P,v,naam,k){
  const naamop=(b,x,y,z,r,kl)=>w.zet(vlakje(b,b/4),plaatje(naam,kl||'#ffffff',null),[x,y,z],r||[-PI/2,0,0]);
  const zij=(b,x,y,z)=>{w.zet(kist(b+.03,b/4+.02,.03,.03,.008),P.donker,[x,y,z+.012]);w.zet(vlakje(b,b/4),plaatje(naam,opK(k),k),[x,y,z+.029]);},eind=(m,p,h)=>w.binnen(p,[0,h,PI/2],1,()=>{w.zet(cil(.052,.11,20),m);w.zet(cil(.06,.03,20),P.donker,[0,.03,0]);w.zet(cil(.03,.15,16),P.koper,[0,.03,0]);});
  const hoogsp=(b,d,h)=>{for(let i=0;i<3;i++){stekker(w,P,[b/2+.06,h*.3,-.22+i*.2],'x');kabel(w,P.oranje,[b/2+.1,h*.3,-.22+i*.2],[b/2+.02,.03,d/2+.34+i*.07],[[b/2+.3,h*.28,-.16+i*.2],[b/2+.3+i*.04,.05,.3+i*.1]],.034);eind(P.zwart,[b/2-.02,.05,d/2+.35+i*.07],-.35);}};
  if(v===0){bak_(w,P,1.5,.95,.42);w.zet(kist(.8,.06,.6,.04,.02),P.kool,[-.24,.42,0]);w.zet(vlakje(.36,.24),gevaar(),[-.36,.4525,.08],[-PI/2,0,0]);naamop(.34,-.05,.4525,-.2);zij(.62,-.3,.13,.483);
    w.binnen([.5,.6,0],[PI/2,0,0],1,()=>{w.zet(cil(.2,.5,40),P.donker);for(let i=0;i<9;i++)w.zet(ringG(.2,.022,36),P.koper,[0,-.18+i*.045,0],[PI/2,0,0]);for(const y of[-.26,.26])w.zet(cil(.215,.05,40),P.alu,[0,y,0]);w.zet(cil(.04,.72,20),P.staal);w.zet(cil(.09,.05,24),P.metaal,[0,.33,0]);});hoogsp(1.5,.95,.42);}
  if(v===1){bak_(w,P,1.6,1.05,.62,{deksel:'lak'});for(let i=0;i<11;i++)w.zet(kist(.045,.09,.8,.012,.008),P.alu,[-.62+i*.075,.65,0]);w.zet(vlakje(.4,.266),gevaar(),[.45,.6105,.2],[-PI/2,0,0]);naamop(.56,.45,.6105,-.2,0,opK(k));zij(1,-.1,.19,.533);
    for(const s of[1,-1]){w.zet(buis([[s*.5,.32,.6],[s*.5,.42,.68],[s*.2,.42,.68],[s*.2,.32,.6]],.024,24),P.alu);}hoogsp(1.6,1.05,.62);}
  if(v===2){bak_(w,P,1.6,.95,.26);for(const x of[-.4,.36])w.binnen([x,.26,0],0,1,()=>{w.zet(draaiG([[0,0],[.3,0],[.31,.04],[.31,.5],[.29,.56],[.22,.62],[.12,.64],[0,.64]],48),P.lak);for(const y of[.1,.44])w.zet(ringG(.312,.018,44),P.alu,[0,y,0],[PI/2,0,0]);w.zet(cil(.1,.08,28),P.donker,[0,.67,0]);w.zet(cil(.05,.08,24),P.koper,[0,.74,0]);
      for(const a of[.1,PI])w.zet(cil(.316,.28,40).clone(),verfje(512,128,(g,W,H)=>{g.clearRect(0,0,W,H);for(let i=0;i<4;i++){g.save();g.translate(i*128+64,64);g.fillStyle='#ffe14a';g.beginPath();g.moveTo(10,-54);g.lineTo(-22,8);g.lineTo(-2,8);g.lineTo(-10,54);g.lineTo(24,-10);g.lineTo(4,-10);g.closePath();g.fill();g.restore();}},{transparent:true,depthWrite:false}),[0,.27,0],[0,a,0]);});
    kabel(w,P.oranje,[-.4,1,0],[.36,1,0],[[-.36,1.14,0],[-.02,1.2,0],[.32,1.14,0]],.04);w.zet(vlakje(.3,.2),gevaar(),[.66,.2605,.3],[-PI/2,0,0]);zij(.8,0,.085,.483);hoogsp(1.6,.95,.26);}
  if(v===3){bak_(w,P,1.7,.9,.34);w.binnen([-.02,.56,0],[0,0,PI/2],1,()=>{w.zet(cil(.17,1.2,40),P.licht);for(let i=0;i<7;i++)w.zet(ringG(.215,.03,40),P.alu,[0,-.54+i*.18,0],[PI/2,0,0]);for(let i=0;i<6;i++){const a=i/6*TAU;w.zet(cil(.018,1.2,12),P.staal,[cos(a)*.235,0,sin(a)*.235]);}for(const s of[1,-1]){w.zet(draaiG([[0,.12],[.12,.12],[.2,.07],[.25,.02],[.26,-.06],[0,-.06]],44),P.kool,[0,s*.66,0],s>0?0:[PI,0,0]);w.zet(cil(.05,.08,20),P.donker,[0,s*.8,0]);}});
    for(const x of[-.5,.46])w.zet(kist(.1,.16,.5,.03),P.donker,[x,.36,0]);zij(1,-.1,.115,.458);w.zet(vlakje(.27,.18),gevaar(),[.66,.3405,.3],[-PI/2,0,0]);hoogsp(1.7,.9,.34);}
  if(v===4){bak_(w,P,1.35,.9,.5);w.zet(vlakje(.36,.24),gevaar(),[-.36,.4905,.22],[-PI/2,0,0]);zij(.8,-.15,.155,.458);
    for(const[x,m]of[[-.3,P.rood],[.2,P.zwart]]){w.zet(cil(.07,.09,26),P.alu,[x,.53,-.16]);w.zet(cil(.045,.14,24),P.koper,[x,.58,-.16]);   // klem met kabel
      w.binnen([x,.66,-.16],[0,.25,0],1,()=>{for(const s of[1,-1]){w.zet(dik(pad([[-.04,-.02],[.3,.05],[.62,.14],[.62,.22],[.26,.16],[-.06,.07]],.03),.09,.015),m,[0,s>0?-.02:-.1,0],s>0?0:[PI,0,0]);for(let i=0;i<3;i++)w.zet(kist(.02,.03,.08,.004,.003),P.koper,[-.03+i*.05,s*.0-.05,0]);}w.zet(cil(.04,.12,20),P.staal,[.2,-.05,0],[PI/2,0,0]);});}
    kabel(w,P.rood,[.3,.73,-.32],[.45,.05,.62],[[.62,.8,-.3],[.86,.5,-.1],[.8,.08,.25],[.6,.05,.5]],.045);eind(P.rood,[.41,.06,.64],-.6);eind(P.zwart,[.58,.06,.74],-.6);kabel(w,P.zwart,[.8,.73,-.32],[.62,.05,.72],[[1,.6,-.25],[1.02,.2,.1],[.86,.05,.5]],.045);}
  if(v===5){bak_(w,P,1.5,.95,.36);w.binnen([-.3,.42,0],0,1,()=>{w.zet(draaiG([[.3,0],[.3,.1],[.35,.16],[.38,.17],[.38,.14],[.33,.09],[.33,0]],52),P.kool);w.zet(cil(.3,.02,44),P.zwart);for(let i=0;i<11;i++){const a=i/11*TAU;w.zet(dik(pad([[.05,-.03],[.28,-.075],[.29,.055],[.05,.03]],.02),.012,.003),P.lak,[0,.08,0],[-PI/2+.0,0,0].map((q,j)=>j===2?a:q));}w.zet(draaiG([[0,.13],[.05,.115],[.08,.07],[.08,.02]],28),P.alu);});
    {const R=[];for(let i=0;i<=12;i++){const t=i/12;R.push(rondje(smal(.62,.4,t),smal(.34,.1,t),4,32).map(q=>[smal(.72,.12,t),.5+q[1]-t*.06,q[0]]));}w.zet(loft(R),P.kool);w.zet(loft([R[0],R[0].map(q=>[q[0]+.02,.5+(q[1]-.5)*1.07,q[2]*1.05])]),P.lak);for(let i=0;i<3;i++)w.zet(kist(.04,.012,.56,.004,.003),P.alu,[.7,.42+i*.08,0]);}
    zij(.9,-.15,.115,.483);w.zet(vlakje(.24,.16),gevaar(),[-.58,.3605,.34],[-PI/2,0,0]);for(let i=0;i<2;i++)kabel(w,P.oranje,[-.8,.12,-.1+i*.2],[-.6+i*.1,.03,.7],[[-.98,.12,0+i*.2],[-.95,.04,.4+i*.1]],.034);for(let i=0;i<2;i++)eind(P.zwart,[-.57+i*.1,.05,.71],-2.6);}
  if(v===6){bak_(w,P,1.5,.95,.42);const sch=(s,m,d,y)=>w.zet(dik(pad([[-.42*s,.36*s],[0,.46*s],[.42*s,.36*s],[.4*s,-.02*s],[.24*s,-.34*s],[0,-.5*s],[-.24*s,-.34*s],[-.4*s,-.02*s]],.05),d,.02),m,[-.12,y,.02],[-PI/2,0,PI/2]);   // schild op het deksel
    sch(1,P.donker,.08,.44);sch(.86,P.lak,.08,.49);sch(.5,P.chroom,.06,.54);w.zet(dik(pad([[.03,.16],[-.09,-.01],[-.02,-.01],[-.05,-.16],[.09,.03],[.02,.03]]),.05,.008),P.geel,[-.12,.575,.02],[-PI/2,0,PI/2]);
    for(const x of[-1,1])for(const z of[-1,1]){w.zet(kist(.2,.42,.2,.05,.03),P.lak,[x*.72,.22,z*.44]);bout(w,P.chroom,[x*.72,.445,z*.44],.035);}zij(.78,0,.13,.483);hoogsp(1.5,.95,.42);}
  if(v===7){for(const z of[-.34,.34]){w.binnen([0,0,z],0,1,()=>{bak_(w,P,1.5,.5,.44);w.zet(kist(1.1,.06,.3,.05,.02),P.metaal,[-.1,.44,0]);naamop(.62,-.1,.472,0,0,'#2a1c00');for(const x of[-.72,.52])w.zet(cil(.05,.05,20),P.goud,[x,.45,0]);});}
    for(const x of[-.72,.52])w.zet(buis([[x,.46,-.34],[x,.62,-.2],[x,.66,0],[x,.62,.2],[x,.46,.34]],.042,30,16),P.oranje);w.zet(kist(.3,.12,.36,.03),P.goud,[-.1,.16,0]);zij(.86,-.1,.135,.594);hoogsp(1.5,1.1,.42);}
}

/* ---------- voorvleugel met neus ---------- */
const VOOR=[   // n: aantal flappen, golf: hoe het blad buigt, ep: vorm van de eindplaat, b: tweede kleur
  {k:'#4f8f5b',b:'#e9efe6',n:2,golf:.0,neus:1},{k:'#d8dde6',b:'#e0312b',n:2,golf:.02,neus:.72,pijl:1},{k:'#1f7fe0',b:'#ffffff',n:3,golf:.05,neus:.9},{k:'#7b3fd1',b:'#ffcf3a',n:3,golf:.1,neus:.82,bek:1},{k:'#eef2f6',b:'#2f8fd8',n:2,golf:.2,neus:.95,meeuw:1},{k:'#15161b',b:'#f0b02c',n:4,golf:.1,neus:.8,rijk:1},
];
function voor(w,P,o,naam){
  const y=x=>{const t=Math.abs(x);return o.meeuw?.2*sin(t*PI)-.1*t:-.03+o.golf*Math.pow(t,2)*1.4;},z=x=>.42-(o.pijl?.55:.32)*Math.pow(Math.abs(x),1.25),vk=(s,kl,t)=>verfje(1024,256,(g,W,H)=>{g.fillStyle=kl;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,8);g.fillStyle=o.b;g.fillRect(0,0,W,14);if(t){g.save();if(s<0){g.translate(W,0);g.scale(-1,1);}g.translate(W/2,H*.31);if(s<0)g.scale(-1,1);g.scale(1,1);schrijf(g,t.toUpperCase(),0,0,56,opK(kl),W*.62);g.restore();}},{roughness:.28,clearcoat:1});
  w.zet(blad(reeksS(48,x=>({x:x*1.24,y:y(x)-.1,z:z(x)+.04,c:.46,a:.08,d:.09})),-1),P.kool);
  for(const s of[1,-1]){
    for(let f=0;f<o.n;f++){const S=[],d=.2/Math.max(1,o.n-1.2),lk=f===(o.n>2?1:0)||f===o.n-1&&o.n>2&&o.rijk;for(let i=0;i<=22;i++){const t=i/22,x=smal(.12,1.215,t),q=x/1.24,c=smal(.36,.25,t)*(o.n>3?.74:o.n>2?.9:1.15)*(f===o.n-1&&!o.meeuw?1-.35*t:1);S.push({x:s*x,y:y(q)-.03+f*.1+(f?.02:0)+(1-t)*.02*f,z:z(q)-.33-f*(o.n>3?.16:o.n>2?.2:.28),c,a:.34+f*.16-(o.meeuw?.12:0)+t*.05,d:.09});}
      if(s<0)S.reverse();w.zet(blad(S,-1),f===(o.n>2?1:0)?vk(s,o.k,naam):lk?P.goud:f===0?P.kool:vk(s,o.bek?o.b:o.k));}
    for(const x of[.45,.85])w.zet(kist(.012,.1,.34,.02,.004),P.alu,[s*x,y(x/1.24)+.02,z(x/1.24)-.36],[.25,0,0]);
    // eindplaat
    const e=o.meeuw?[[.1,-.16],[-.6,-.16],[-.66,.12],[-.5,.2],[-.2,.04],[.1,-.08]]:o.bek?[[.12,-.16],[-.62,-.16],[-.72,.34],[-.5,.36],[-.24,.06],[.12,-.04]]:o.rijk?[[.12,-.16],[-.62,-.16],[-.76,.42],[-.6,.42],[-.3,.12],[.12,-.02]]:[[.1,-.16],[-.62,-.16],[-.66,.28],[-.42,.28],[.1,.02]];
    w.binnen([s*1.25,y(1)-.0,z(1)-.0],[0,s*-.06,s*-.1],1,()=>{w.zet(dik(pad(e,.05),.022,.007),o.rijk?P.kool:P.lak,0,[0,-PI/2,0].map((q,i)=>i===1?-PI/2:q));w.zet(kist(.12,.015,.66,.01,.004),P.kool,[s*.04,-.155,-.26]);w.zet(vlakje(.32,.08),plaatje(naam,o.rijk?'#f0b02c':opK(o.k),null),[s*.0125,-.05,-.4],[0,s*PI/2,0]);});
  }
  // neus: van een lage, ronde punt naar de kreukelzone
  const R=[],nb=.27*o.neus;for(let i=0;i<=26;i++){const t=i/26,r=Math.pow(sin(Math.min(1,t*9+.05)*PI/2),.6),b=(nb+t*.2)*r,h=smal(.12,.33,Math.pow(t,.8))*r;R.push(rondje(b,h,3.8,44).map(q=>[q[0],smal(-.03,.36,Math.pow(t,1.15))+q[1],smal(.58,-.8,t)]));}
  w.zet(loft(R,true),verfje(512,1024,(g,W,H)=>{g.fillStyle=o.k;g.fillRect(0,0,W,H);},{roughness:.26,clearcoat:1}));
  // streep, nummer en naam op de neus
  const t0=t=>[smal(-.03,.36,Math.pow(t,1.15))+smal(.12,.33,Math.pow(t,.8))*Math.pow(sin(Math.min(1,t*9+.05)*PI/2),.6)/2+.003,smal(.58,-.8,t)],st=[];for(let i=0;i<=30;i++){const[a,b]=t0(smal(.05,1,i/30));st.push([[-1,1].map(q=>[q*nb*(o.pijl?smal(.02,.36,i/30):.24),a-.001,b])][0]);}w.zet(loft(st),P[o.rijk?'goud':'wit']===P.wit?verfje(8,8,(g,W,H)=>{g.fillStyle=o.b;g.fillRect(0,0,W,H);},{clearcoat:1}):P.goud);
  w.zet(cil(.05,.01,24),P[o.rijk?'goud':'chroom'],[0,t0(.16)[0]+.004,t0(.16)[1]],[.2,0,0]);
  w.zet(kist(nb+.16,.3,.05,.08,.01),P.kool,[0,.36,-.82]);for(const s of[1,-1])for(const q of[-.1,.1])w.zet(cil(.02,.08,14),P.staal,[s*.13,.36+q,-.87],[PI/2,0,0]);
  for(const s of[1,-1])w.zet(dik(pad([[.16,-.07],[-.12,-.07],[-.2,.12],[.02,.12]],.03),.02,.006),P.kool,[s*nb*.34,.0,.2],[0,-PI/2,0]);   // pilaren
}

/* ---------- achtervleugel ---------- */
const ACHTER=[
  {k:'#c9a06a',b:'#3a2a1a',vorm:'recht',n:1},{k:'#e4e8ee',b:'#1c4fd0',vorm:'recht',n:1,smal:1},{k:'#2a6fb8',b:'#9fe0ff',vorm:'lepel',n:2},{k:'#8a4be0',b:'#ffffff',vorm:'lepel',n:2,balk:2},{k:'#ff5a2a',b:'#ffffff',vorm:'recht',n:3,hoog:1},{k:'#15161b',b:'#f0b02c',vorm:'lepel',n:2,balk:2,rijk:1},
];
function achter(w,P,o,naam){   // de achterkant van de wagen kijkt naar +z
  const lep=o.vorm==='lepel',buig=x=>lep?.13*Math.pow(Math.abs(x),2.4)-.09:0,c0=o.smal?.3:o.hoog?.5:.46,y0=.42,B=.98;
  const S=(n,y,z,c,a,f)=>reeksS(36,x=>({x:x*B*(f||1),y:y+buig(x),z:z,c:c*(lep?1-.25*Math.pow(Math.abs(x),3):1),a,d:.1,bol:.1}));
  const v=verfje(1024,256,(g,W,H)=>{g.fillStyle=o.rijk?'#15161b':o.k;g.fillRect(0,0,W,H);g.save();g.translate(W/2,H*(lep?.9:.84));g.scale(1,-1);schrijf(g,naam.toUpperCase(),0,0,lep?44:64,o.rijk?'#f0b02c':opK(o.k),W*.7);g.restore();g.save();g.translate(W/2,H*.25);g.rotate(PI);schrijf(g,naam.toUpperCase(),0,0,80,o.rijk?'#f0b02c':opK(o.k),W*.7);g.restore();g.fillStyle=o.b;g.fillRect(0,0,W,12);g.fillRect(0,H-12,W,12);},{roughness:.26,clearcoat:1});
  w.zet(blad(S(0,y0-.12,-.3,c0,.12),1),P.kool);
  for(let i=0;i<o.n;i++)w.zet(blad(S(0,y0-.02+i*(o.hoog?.15:.13),-.3+c0*.86+i*(o.hoog?.1:.12),c0*(o.hoog?.66:i?.55:.82),.62+i*.22),1),i===o.n-1||o.n===1?v:o.rijk?P.goud:P.kool);
  // eindplaten met sleuven, onderaan smaller
  for(const s of[1,-1]){const e=lep?[[-.36,.4,.14],[-.42,-.12],[-.2,-.9],[.12,-.9],[.2,-.3],[.42,-.1],[.42,.76,.2],[-.02,.6,.2]]:[[-.4,.56],[-.44,-.16],[-.22,-.9],[.14,-.9],[.24,-.24],[.46,-.12],[.5,.62+(o.hoog?.3:0)],[o.hoog?.1:-.1,.62+(o.hoog?.3:0)]],f=pad(e,.05);
    for(let i=0;i<4;i++){const h=new THREE.Path();const Y=-.24-i*.06;h.moveTo(-.02,Y);h.lineTo(.17,Y+.03);h.lineTo(.17,Y+.055);h.lineTo(-.02,Y+.025);h.closePath();f.holes.push(h);}
    w.zet(dik(f,.024,.008),o.rijk?P.kool:P.lak,[s*(B+.012),.04,0],[0,-PI/2,0]);
    if(!lep)for(let i=0;i<4;i++)w.zet(kist(.05,.012,.34,.006,.003),P.kool,[s*(B-.0),.4+i*.055,-.2]);
    w.zet(vlakje(.52,.13),plaatje(naam,o.rijk?'#f0b02c':opK(o.k),null),[s*(B+.0255),.1,.02],[0,s*PI/2,0]);w.zet(kist(.028,.62,.022,.006,.003),P[o.rijk?'goud':'wit'],[s*(B+.012),.1,.44]);}
  // hals, pod van de verstelling en balkvleugel
  for(const s of o.n>2||o.balk?[.1,-.1]:[0])w.zet(buis([[s,-.86,-.1],[s,-.4,-.2],[s,.1,-.42],[s,.42,-.46],[s,.52,-.3],[s,.42,-.12]],.034,60,16),P.zwart,0,0,[1,1,1]);
  {const R=[];for(let i=0;i<=18;i++){const t=i/18,h=.13*Math.pow(sin(PI*smal(.06,.94,t)),.6);R.push(rondje(h*.9,h,2.4,24).map(q=>[q[0],y0+.04+q[1]+t*.05+buig(0),smal(-.36,.12,t)]));}w.zet(loft(R,true),o.rijk?P.goud:P.lak);w.zet(cil(.014,.16,12),P.staal,[0,y0+.12+buig(0),.13],[1.1,0,0]);}
  for(let i=0;i<(o.balk||1);i++)w.zet(blad(reeksS(20,x=>({x:x*(B-.0)*.97,y:-.46+i*.09-.05*(1-x*x),z:-.2+i*.13,c:.24,a:.25+i*.2,d:.1})),1),P.kool);
  w.zet(kist(.34,.1,.4,.04),P.kool,[0,-.84,-.08]);w.zet(kist(.09,.2,.05,.02),P.zwart,[0,-.72,.12]);for(let i=0;i<5;i++)for(const q of[-1,1])w.zet(bol(.013,10),P.vuur,[q*.018,-.8+i*.038,.146]);   // achterlicht
}

/* ---------- versnellingsbak ---------- */
function tand(r,n,d,asr,schuin){   // tandwiel om de y-as
  const s=new THREE.Shape(),h=TAU/n,d1=Math.min(.05,r*.2);for(let i=0;i<n;i++){const a=i*h;[[0,-d1],[.2*h,-d1],[.32*h,0],[.62*h,0],[.76*h,-d1]].forEach(([q,e],j)=>{const x=cos(a+q)*(r+e),y=sin(a+q)*(r+e);i||j?s.lineTo(x,y):s.moveTo(x,y);});}s.closePath();gat(s,0,0,asr);
  if(r>.24)for(let i=0;i<7;i++)gat(s,cos(i/7*TAU)*(r+asr)*.46,sin(i/7*TAU)*(r+asr)*.46,Math.min((r-asr)*.2,.045));
  const g=dik(s,d,.008,14),p=g.attributes.position;if(schuin)for(let i=0;i<p.count;i++){const a=p.getZ(i)*schuin/r,x=p.getX(i),y=p.getY(i);p.setXY(i,x*cos(a)-y*sin(a),x*sin(a)+y*cos(a));}
  g.rotateX(PI/2);g.computeVertexNormals();return g;
}
const BAK=[{k:'#9aa6b8',n:4},{k:'#e85a9b',n:7,bont:1},{k:'#4aa3e0',n:5,schuin:1.1,huis:1},{k:'#a77bff',n:6,schuin:.8,huis:1,chroom:1},{k:'#ff5a1f',n:5,huis:1,open:1},{k:'#f0b02c',n:6,klok:1,huis:1}];
function bak(w,P,o,naam){
  const n=o.n,H=1.36,st=H/n,m1=o.chroom?P.chroom:P.staal,m2=P.staal,pl=o.klok?P.goud:P.alu;
  // grondplaat met bouten, zoals de echte op de werkbank
  const f=pad([[-.62,-.34],[.62,-.34],[.74,0],[.62,.36],[-.62,.36],[-.74,0]],.14);w.zet(dik(f,.11,.02),P.alu,[0,-.8,0],[PI/2,0,0]);w.zet(dik(pad([[-.52,-.26],[.52,-.26],[.62,0],[.52,.28],[-.52,.28],[-.62,0]],.12),.05,.01),pl,[0,-.73,0],[PI/2,0,0]);
  for(let i=0;i<12;i++){const a=i/12*TAU;bout(w,P.staal,[cos(a)*.64,-.735,sin(a)*.315],.024);}for(const[x,z]of[[-.5,-.24],[.5,-.24],[.5,.26],[-.5,.26]])w.zet(cil(.028,.3,16),P.staal,[x,-.98,z]);
  const xa=-.17,xb=.31;w.zet(cil(.075,H+.34,28),m1,[xa,.02,0]);w.zet(cil(.065,H+.44,28),m1,[xb,.06,0]);for(const[x,y]of[[xa,H/2+.18],[xb,H/2+.26]]){w.zet(tand(.085,18,.12,.03),P.staal,[x,y,0]);w.zet(cil(.05,.05,20),P.chroom,[x,y+.07,0]);}
  const bont=['#e23b3b','#ff8a1f','#ffd21e','#35b558','#2d8cff','#6a4be0','#e85ad0'];
  for(let i=0;i<n;i++){const t=i/(n-1),r=smal(.335,.2,t),q=.48-r,y=-.6+st*(i+.35),d=st*.42,zs=o.schuin||0,nt=Math.round(r*92),kl=o.bont?new THREE.MeshPhysicalMaterial({color:bont[i],metalness:.85,roughness:.28,side:THREE.DoubleSide}):o.klok&&i%2?P.goud:i===1||i===n-2?P.metaal:m1;
    w.zet(tand(r,nt,d,.07,zs),kl,[xa,y,0]);w.zet(tand(q+.012,Math.round(q*92),d,.06,-zs),o.klok&&!(i%2)?P.goud:m2,[xb,y,0],[0,.08,0]);
    if(i<n-1){w.zet(tand(.17,20,st*.26,.07),P.donker,[xa,y+st*.5,0]);w.zet(ringG(.18,.02,40),P.koper,[xa,y+st*.5,0],[PI/2,0,0]);}}
  // schakelvorken op hun stang
  for(const[x,z]of[[-.56,.12],[-.5,-.2]]){w.zet(cil(.045,H+.3,22),P.donker,[x,0,z]);w.zet(cil(.055,.05,22),pl,[x,H/2+.15,z]);}
  for(let i=0;i<n-1;i+=2){const y=-.6+st*(i+.85);w.zet(dik(pad([[-.62,.06],[-.52,.2],[-.3,.23],[-.1,.25],[-.1,.19],[-.3,.17],[-.44,.08],[-.44,.02]],.03),.05,.012),pl,[0,y,0],[PI/2,0,0]);w.zet(cil(.075,.12,24),pl,[-.56,y,.12]);}
  if(o.huis){   // een opengewerkt huis van koolstof erachter
    const R=[];for(let i=0;i<=14;i++){const y=-.7+i/14*1.46,r=smal(1,.84,i/14),L=[];for(let j=0;j<=30;j++){const a=PI*smal(-.02,1.02,j/30);L.push([-cos(a)*.7*r,y,-.02-Math.pow(Math.max(0,sin(a)),.7)*.44*r]);}R.push(L);}
    w.zet(loft(R),P.kool);w.zet(loft(R.map(l=>l.map(q=>[q[0]*.965,q[1],q[2]*.94]))),P.koolmat);for(const i of[0,14])w.zet(buis(R[i].filter((_,j)=>j%3===0),.032,50,10),pl);for(const j of[0,30])w.zet(buis([R[0][j],R[7][j],R[14][j]],.03,16,10),pl);
    for(let i=0;i<5;i++)for(const j of[0,30]){const q=R[1+i*3][j];bout(w,P.staal,[q[0],q[1],q[2]+.035],.017,'z');}
    w.zet(dik(pad([[-.58,.0],[-.4,-.3],[.4,-.3],[.58,.0],[.5,.12],[-.5,.12]],.08),.06,.015),P[o.klok?'goud':'alu'],[0,.78,-.1],[PI/2,0,0].map((q,i)=>i?q:-PI/2));}
  if(o.open)for(let i=0;i<3;i++)w.zet(kist(.05,.05,.05,.015),P.lak,[0,-.45+i*.5,-.5]);
  if(o.klok){w.binnen([.02,.0,.4],[PI/2,0,0],1,()=>{w.zet(ringG(.2,.025,50),P.goud,[.3,0,.4],[PI/2,0,0]);w.zet(tand(.13,24,.04,.03),P.goud,[.3,0,.4]);w.zet(tand(.08,16,.05,.02),P.chroom,[.13,.02,.53]);});}
  w.zet(vlakje(.72,.18),plaatje(naam,opK(o.k),o.k),[0,-.8,.366],0,[.98,.52,1]);
}

/* ---------- rem: koolstof schijf met honderden luchtgaatjes, klauw en naaf ---------- */
const REM=[{k:'#d23a2c',g:3,z:4},{k:'#e8b21a',g:3,z:4,klauw:1},{k:'#2d7fe0',g:4,z:6,koker:1},{k:'#e3341f',g:5,z:6,koker:1,stop:1},{k:'#ff6a1a',g:4,z:6,heet:1},{k:'#f0b02c',g:5,z:8,koker:1,rijk:1}];
function rem(w,P,o,naam){
  const R=.86,d=.17;
  const kant=verfje(1024,64,(g,W,H)=>{g.fillStyle=o.heet?'#7a2408':'#33353a';g.fillRect(0,0,W,H);const m=64;for(let i=0;i<m;i++)for(let j=0;j<o.g;j++){g.fillStyle=o.heet?'#ffb04a':'#020203';g.beginPath();g.ellipse((i+(j%2?.5:0)+.25)*W/m,(j+.5)*H/o.g,W/m*.33,H/o.g*.36,0,0,TAU);g.fill();}},Object.assign({roughness:.7,clearcoat:0},o.heet?{emissive:0xff6a1a,emissiveIntensity:.9}:{}));if(o.heet)kant.emissiveMap=kant.map;kant.map.wrapS=THREE.RepeatWrapping;kant.map.repeat.set(3,1);
  {const g=new THREE.CylinderGeometry(R,R,d,120,1,true);w.zet(g,kant,0,[PI/2,0,0]);}
  const vl=verfje(1024,1024,(g,W)=>{const c=W/2,r=zaad(11),v=g.createRadialGradient(c,c,c*.5,c,c,c);if(o.heet){v.addColorStop(0,'#2a1410');v.addColorStop(.35,'#a8300a');v.addColorStop(.62,'#ff7a1a');v.addColorStop(.85,'#d8480c');v.addColorStop(1,'#6a1c08');}else{v.addColorStop(0,'#3a3c41');v.addColorStop(.5,'#5b5e65');v.addColorStop(.8,'#4a4d53');v.addColorStop(1,'#34363b');}g.fillStyle=v;g.fillRect(0,0,W,W);
    g.lineWidth=1;for(let i=0;i<260;i++){g.strokeStyle=r()<.5?'rgba(255,255,255,'+r()*.09+')':'rgba(0,0,0,'+r()*.22+')';g.beginPath();g.arc(c,c,c*(.5+r()*.5),r()*TAU,r()*TAU+2);g.stroke();}
    if(o.klauw||o.rijk){g.strokeStyle='rgba(0,0,0,.75)';g.lineWidth=7;for(let i=0;i<12;i++){g.beginPath();for(let j=0;j<=10;j++){const q=c*smal(.6,.95,j/10),a=i/12*TAU+j*.04;g.lineTo(c+cos(a)*q,c+sin(a)*q);}g.stroke();}}},Object.assign({roughness:.5,metalness:.35,clearcoat:0},o.heet?{emissive:0xffffff,emissiveIntensity:.6}:{}));if(o.heet)vl.emissiveMap=vl.map;
  for(const s of[1,-1]){const g=new THREE.RingGeometry(.43,R-.012,96,2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+p.getX(i)/2/R,.5+p.getY(i)/2/R);w.zet(g,vl,[0,0,s*d/2],s>0?0:[0,PI,0]);}
  w.zet(ringG(R-.012,.012,110),o.heet?P.vuur:P.donker,[0,0,d/2-.01]);
  // klok met de vingers die in de schijf grijpen
  const mt=o.rijk?P.goud:P.alu,nv=14;w.zet(draaiG([[.2,.14],[.32,.14],[.37,.1],[.39,.02],[.39,-.08],[.36,-.08],[.34,.0],[.3,.06],[.2,.06]],70),P[o.rijk?'goud':'titaan']===P.titaan?P.staal:P.goud,0,[PI/2,0,0]);
  for(let i=0;i<nv;i++){const a=i/nv*TAU;w.zet(kist(.12,.075,d+.02,.03,.008),mt,[cos(a)*.42,sin(a)*.42,0],[0,0,a]);bout(w,P.donker,[cos(a)*.435,sin(a)*.435,d/2+.02],.02,'z');}
  w.zet(draaiG([[0,.34],[.07,.34],[.09,.3],[.1,.18],[.17,.16],[.2,.1],[.21,-.2],[0,-.2]],48),P.donker,0,[PI/2,0,0]);w.zet(cil(.075,.06,6),P[o.rijk?'goud':'rood'],[0,0,.36],[PI/2,0,0]);for(let i=0;i<6;i++){const a=i/6*TAU;w.zet(cil(.024,.12,16),P.staal,[cos(a)*.145,sin(a)*.145,.2],[PI/2,0,0]);}
  // remklauw om de rand van de schijf
  const b0=-.52,b1=.52,klauw=(ri,ru)=>{const s=new THREE.Shape();s.absarc(0,0,ru,b0,b1,false);s.absarc(0,0,ri,b1,b0,true);s.closePath();return s;},mk=o.rijk?P.goud:P.lak;
  for(const s of[1,-1]){w.zet(dik(klauw(.56,1.03),.15,.035,24),mk,[0,0,s*.185]);for(let i=0;i<o.z/2;i++){const a=smal(-.36,.36,i/(o.z/2-1));w.zet(cil(.082,.05,30),mk,[cos(a)*.77,sin(a)*.77,s*.265],[PI/2,0,0]);w.zet(cil(.055,.02,28),P.alu,[cos(a)*.77,sin(a)*.77,s*.292],[PI/2,0,0]);}}
  for(const a of[-.46,-.15,.15,.46]){w.zet(kist(.14,.13,.42,.03,.02),mk,[cos(a)*.965,sin(a)*.965,0],[0,0,a]);bout(w,P.staal,[cos(a)*.97,sin(a)*.97,.265],.024,'z');}
  for(const s of[1,-1])w.zet(dik(klauw(.6,.85),.045,.008,20),P.koper,[0,0,s*.112]);
  {const g=new THREE.RingGeometry(.885,1.0,40,1,-.36,.72),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),r=Math.hypot(p.getX(i),p.getY(i));u.setXY(i,(.36-a)/.72,1-(r-.885)/.115);}w.zet(g,verfje(768,128,(g,W,H)=>{g.clearRect(0,0,W,H);schrijf(g,naam.toUpperCase(),W/2,H/2+4,96,opK(o.k),W-20);},{transparent:true}),[0,0,.2615]);}
  w.zet(buis([[.62,-.62,.2],[.5,-.84,.24],[.2,-.96,.1],[-.05,-.98,-.2]],.02,30,10),P.zwart);stekker(w,P,[.63,-.6,.2],'z',P.alu);
  if(o.koker){const a0=PI*.62,a1=PI*1.42,L=[];for(let i=0;i<=30;i++){const a=smal(a0,a1,i/30);L.push([[.95,.2],[1.03,.16],[1.05,-.1],[1.02,-.24],[.6,-.27]].map(([r,z])=>[cos(a)*r,sin(a)*r,z]));}w.zet(loft(L),P.kool);const e=o.stop?P.rood:o.rijk?P.goud:P.lak;w.zet(buis(L.filter((_,i)=>i%5===0).map(l=>l[0]),.017,50,8),e);   // luchtkoker
    const K=[];for(let i=0;i<=10;i++){const t=i/10;K.push(rondje(.3+t*.06,.26+t*.05,4,28).map(q=>[-.86-t*.34,.42+t*.2+q[1],-.08+q[0]]));}w.zet(loft(K),P.kool);w.zet(buis(K[10].filter((_,j)=>j%2===0),.016,60,8),e);}
  if(o.rijk){w.binnen([-.0,0,.4],0,.55,()=>{});}
}

/* ---------- ophanging: draagarmen, duwstang, wielnaaf en een veer met demper ---------- */
const VEER=[{k:'#e0312b',n:8,dr:.024},{k:'#2f9e55',n:6,dr:.036},{k:'#ff9a1f',n:9,dr:.022,twee:1},{k:'#7fb4ff',n:10,dr:.02,zweef:1},{k:'#8ed02f',n:12,dr:.02,lang:1},{k:'#f0b02c',n:9,dr:.024,twee:1,rijk:1}];
function schokker(w,P,o,a,b){   // veer met demper van a naar b
  const A=V(...a),B=V(...b),l=A.distanceTo(B),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize()),e=new THREE.Euler().setFromQuaternion(q),r=.13;
  w.binnen(a,[e.x,e.y,e.z],1,()=>{const y0=l*.2,y1=l*.84;w.zet(cil(.03,l*.6,20),P.chroom,[0,l*.68,0]);w.zet(cil(.066,l*.5,28),o.rijk?P.goud:P.alu,[0,l*.31,0]);w.zet(cil(.072,.05,28),P.donker,[0,l*.52,0]);
    for(const[y,m]of[[y0,P.donker],[y1,P.donker]]){w.zet(cil(r+.035,.035,36),m,[0,y,0]);w.zet(cil(r*.8,.06,30),P.alu,[0,y+(y<l/2?.03:-.03),0]);}for(let i=0;i<4;i++)w.zet(ringG(.068,.007,30),P.donker,[0,y0-.03-i*.02,0],[PI/2,0,0]);
    const p=[],m=o.n*16;for(let i=0;i<=m;i++){const t=i/m,c=t*o.n*TAU,z=smal(.02,.98,t);p.push(V(cos(c)*r,smal(y0+.03,y1-.03,z),sin(c)*r));}w.zet(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),m*2,o.dr,12,false),o.rijk?P.metaal:P.lak);
    for(const y of[0,l]){w.zet(ringG(.05,.024,28),P.alu,[0,y,0]);w.zet(bol(.042,18),P.chroom,[0,y,0]);}
    w.zet(cil(.045,l*.32,24),P[o.rijk?'goud':'metaal'],[.0,l*.3,.12]);w.zet(cil(.05,.03,24),P.donker,[0,l*.47,.12]);});   // reservoir
}
function arm(w,m,a,b,d,h){   // draagarm met een druppelvormige doorsnede
  const A=V(...a),B=V(...b),L=[],n=10,r=B.clone().sub(A).normalize(),zz=V(0,0,1).sub(r.clone().multiplyScalar(r.z)).normalize(),yy=r.clone().cross(zz);for(let i=0;i<=n;i++){const c=A.clone().lerp(B,i/n),s=i===0||i===n?.62:1,p=[];for(let j=0;j<=20;j++){const t=j/20*TAU,q=cos(t),e=sin(t)*(1-.45*q);const u=c.clone().add(zz.clone().multiplyScalar(q*d*s)).add(yy.clone().multiplyScalar(e*h*s));p.push([u.x,u.y,u.z]);}L.push(p);}w.zet(loft(L,true),m);
}
function veer(w,P,o,naam){
  const m=o.rijk?P.kool:o.zweef?P.kool:o.n%2?P.kool:P.koolmat,X=.82,x0=-.72,yb=.36,yo=-.42,dz=.44,hd=o.zweef?.06:.05;
  // stuk van het chassis met de scharnieren
  w.zet(dik(pad([[-.62,-.66],[.62,-.66],[.62,.36],[.42,.62],[-.42,.62],[-.62,.36]],.1),.1,.03),P.kool,[x0-.12,.04,0],[0,PI/2,0]);w.zet(vlakje(.92,.23),plaatje(naam,opK(o.k),o.k),[x0-.067,-.12,0],[0,PI/2,0]);for(const[y,z]of[[.5,.3],[.5,-.3],[-.54,.52],[-.54,-.52]])bout(w,P.staal,[x0-.055,y,z],.028,'x');
  const knoop=(p,mm)=>{w.zet(kist(.12,.12,.09,.03,.012),P[o.rijk?'goud':'alu'],[p[0]-.03,p[1],p[2]]);w.zet(cil(.03,.13,18),P.staal,p,[PI/2,0,0]);};
  for(const z of[dz,-dz]){const a=[x0,yb,z],b=[x0,yo,z*1.12];knoop(a);knoop(b);arm(w,m,a,[X-.07,yb-.06,0],hd+.02,.024);arm(w,m,b,[X-.03,yo-.02,0],hd+.025,.027);}
  arm(w,m,[x0,.1,-.5],[X-.08,.06,-.24],.045,.022);knoop([x0,.1,-.5]);   // stuurstang
  arm(w,o.rijk?P.goud:P.metaal,[X-.12,yo+.06,.0],[-.2,.44,.02],.045,.03);   // duwstang
  // wielnaaf met lager en remschijf
  w.zet(dik(gat(pad([[-.13,-.5],[.13,-.5],[.2,-.1],[.12,.38],[-.12,.38],[-.24,-.05]],.07),0,-.02,.1),.13,.02),P[o.rijk?'goud':'giet'],[X,.0,0],[0,PI/2,0]);
  w.zet(draaiG([[0,.3],[.05,.3],[.07,.22],[.1,.2],[.1,.12],[.24,.1],[.25,.06],[.13,.04],[.13,-.1],[0,-.1]],44),P.staal,[X+.06,-.02,0],[0,0,-PI/2]);for(let i=0;i<6;i++){const a=i/6*TAU;w.zet(cil(.02,.12,14),P[o.rijk?'goud':'alu'],[X+.2,-.02+cos(a)*.185,sin(a)*.185],[0,0,PI/2]);}w.zet(cil(.055,.06,6),P.rood,[X+.36,-.02,0],[0,0,PI/2]);
  for(const y of[yb-.05,yo-.02]){w.zet(bol(.06,20),P.chroom,[X-.05,y,0]);w.zet(cil(.045,.13,20),P.staal,[X-.05,y,0]);}
  // tuimelaar en veer(en)
  w.zet(dik(gat(pad([[-.16,-.1],[.14,-.06],[.02,.18]],.06),0,0,.03),.07,.012),P[o.rijk?'goud':'metaal'],[-.24,.5,.02]);w.zet(cil(.032,.2,18),P.staal,[-.24,.5,.02],[PI/2,0,0]);w.zet(kist(.5,.05,.1,.02),P.alu,[-.5,.44,.02]);
  if(o.lang)schokker(w,P,o,[x0+.1,-.72,.2],[-.02,.86,.14]);
  else if(o.twee)for(const z of[.2,-.2])schokker(w,P,o,[x0+.08,.72,z],[.18,.62,z]);
  else schokker(w,P,o,[x0+.08,.74,.02],[.24,.6,.02]);
  if(o.zweef){const S=reeksS(14,x=>({x:x*.6+.05,y:yb+.05,z:.24,c:.52,a:0,d:.07,bol:-.03}));w.zet(blad(S,-1),P.lak);}
}

/* ---------- band op een velg ---------- */
function band(w,P,b){
  const k=b==='H'?'#767c8a':SOORT[b].kleur,nat=b==='W'?2:b==='I'?1:0;
  // zijkant: gekleurde bogen en letters, op één blad (het midden van het blad is de as)
  const zij=verfje(1024,1024,(g,W)=>{const c=W/2;g.fillStyle='#17181b';g.fillRect(0,0,W,W);g.translate(c,c);g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2;for(const r of[.7,.74,.95,.97]){g.beginPath();g.arc(0,0,r*c,0,TAU);g.stroke();}
    g.strokeStyle=k;g.lineWidth=c*.15;for(const a of[.42,.42+PI]){g.beginPath();g.arc(0,0,c*.845,a,a+2.3);g.stroke();}g.lineWidth=c*.03;g.beginPath();g.arc(0,0,c*.71,0,TAU);g.stroke();
    g.fillStyle=k;g.font='800 '+c*.125+'px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const[t,a]of[['GRIP 27',-PI/2],['GRIP 27',PI/2]])for(let i=0;i<t.length;i++){g.save();g.rotate(a+(i-(t.length-1)/2)*.112+PI/2);g.fillText(t[i],0,-c*.845);g.restore();}},{roughness:.62,clearcoat:0,color:0xc8c8c8,envMapIntensity:.4});
  const vlakUV=g=>{const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+p.getX(i)/2,.5-p.getY(i)/2);return g;};   // na het draaien: x en y zijn het vlak
  const B=.42,ziijk=s=>{const p=[[.665,B-.02],[.69,B+.035],[.76,B+.055],[.86,B+.05],[.93,B+.015],[.968,B-.05],[.985,B-.1]],g=draaiG(p,96);g.rotateX(PI/2);if(s<0)g.rotateY(PI);return vlakUV(g);};for(const s of[1,-1])w.zet(ziijk(s),zij);
  const loop=verfje(1024,512,(g,W,H)=>{g.fillStyle='#1c1d20';g.fillRect(0,0,W,H);const r=zaad(3);for(let i=0;i<5000;i++){g.fillStyle=r()<.5?'rgba(255,255,255,'+r()*.05+')':'rgba(0,0,0,'+r()*.2+')';g.fillRect(r()*W,r()*H,2+r()*12,1.5);}
    if(nat){g.strokeStyle='#020203';g.lineCap='round';const n=nat>1?8:6;for(let i=0;i<n;i++)for(const s of[0,1]){const x=i*W/n+s*W/n/2;g.lineWidth=nat>1?15:10;for(const e of[-W,0,W]){g.beginPath();g.moveTo(x+e,s?H:0);g.quadraticCurveTo(x+e+W/n*.3,s?H*.75:H*.25,x+e+W/n*(nat>1?.95:.8),H/2+(s?20:-20));g.stroke();if(nat>1){g.beginPath();g.moveTo(x+e+W/n*.52,s?H:0);g.lineTo(x+e+W/n*.75,s?H*.72:H*.28);g.stroke();}}}
      g.lineWidth=nat>1?17:9;for(const y of nat>1?[.3,.5,.7]:[.38,.62]){g.beginPath();g.moveTo(0,H*y);g.lineTo(W,H*y);g.stroke();}}},{roughness:.8,clearcoat:0});loop.map.wrapS=THREE.RepeatWrapping;loop.map.repeat.set(nat?4:3,1);
  if(nat){loop.bumpMap=loop.map;loop.bumpScale=.03;}
  {const g=draaiG([[.985,-B+.1],[.998,-B+.18],[1,0],[.998,B-.18],[.985,B-.1]],120);g.rotateX(PI/2);w.zet(g,loop);}
  // velg: een diepe zwarte kuip met dubbele spaken en een dop met de letter
  w.zet((()=>{const g=draaiG([[.68,.41],[.665,.43],[.64,.42],[.625,.36],[.6,.1],[.58,-.4],[.66,-.42]],80);g.rotateX(PI/2);return g;})(),P.donker);w.zet(ringG(.655,.012,90),P.alu,[0,0,.425]);w.zet(cil(.58,.03,50),P.zwart,[0,0,-.2],[PI/2,0,0]);
  for(let i=0;i<10;i++)for(const q of[-.09,.09]){const a=i/10*TAU+q;w.binnen(0,[0,0,a],1,()=>{w.zet(dik(pad([[.4,-.02],[.63,-.017],[.63,.017],[.4,.02]],.004),.07,.012),P.donker,[0,0,.33],[0,.1,0]);});}
  w.zet(draaiG([[0,.41],[.42,.4],[.46,.385],[.475,.35],[.47,.27],[0,.27]],64),P.zwart,0,[PI/2,0,0]);
  const g=new THREE.CircleGeometry(.445,56);w.zet(vlakUV(g),verfje(1024,1024,(g,W)=>{const c=W/2;g.fillStyle=b==='H'?'#121317':k;g.fillRect(0,0,W,W);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=8;g.beginPath();g.arc(c,c,c*.415,0,TAU);g.stroke();schrijf(g,b,c,c+c*.045,c*.7,b==='M'?'#14161c':'#ffffff',0,'800');},{roughness:.9,clearcoat:0,color:0xb8b8b8,envMapIntensity:.3}),[0,0,.4125]);
}

/* ---------- koffer: een stevige transportkoffer ---------- */
const KOF={brons:{k:'#a8683a',m:'koper'},zilver:{k:'#c3ccd8',m:'alu'},goud:{k:'#e2a21c',m:'goud'},kampioen:{k:'#6d2fd0',m:'goud'}};
function koffer(w,P,o,deksel){   // deksel: enkel het deksel, met het scharnier op 0,0,0. Anders de onderbak
  const B=1.7,H=deksel?.42:.72,Z=1.02,m=P[o.m],zw=P.donker,lak=o.m==='alu'?P.giet:P.lak;
  w.binnen(deksel?[0,H/2,Z/2]:[0,-H/2,Z/2],0,1,()=>{
    const wand=(b,h,p,r)=>{w.zet(kist(b,h,.04,.02,.008),lak,p,r);const n=Math.round(b/.17);for(let i=0;i<n;i++)w.zet(kist(.045,h-.16,.03,.014,.008),lak,[p[0]+(r?0:(-b/2+.1+(b-.2)*i/(n-1))),p[1],p[2]+(r?(-b/2+.1+(b-.2)*i/(n-1)):0)].map((q,j)=>j===(r?0:2)?q+Math.sign(q)*.02:q),r);};
    wand(B-.04,H,[0,0,Z/2-.02]);wand(B-.04,H,[0,0,-Z/2+.02]);for(const s of[1,-1])wand(Z-.04,H,[s*(B/2-.02),0,0],[0,PI/2,0]);
    const yv=(deksel?1:-1)*(H/2-.02);w.zet(kist(B-.04,Z-.04,.04,.02,.008),lak,[0,yv,0],[PI/2,0,0]);if(deksel)for(let i=0;i<9;i++)w.zet(kist(.05,Z-.24,.03,.014,.008),lak,[-B/2+.2+i*(B-.4)/8,yv+.022,0],[PI/2,0,0]);
    // randen, hoeken
    for(const y of[-1,1])for(const s of[1,-1]){const e=y*(H/2-.015);w.zet(kist(B,.075,.075,.02,.012),m,[0,e,s*(Z/2-.02)]);w.zet(kist(.075,.075,Z,.02,.012),m,[s*(B/2-.02),e,0]);}
    for(const x of[-1,1])for(const z of[-1,1]){w.zet(kist(.075,H,.075,.02,.012),m,[x*(B/2-.02),0,z*(Z/2-.02)]);w.zet(bol(.085,20),m,[x*(B/2-.035),yv*.97,z*(Z/2-.035)]);w.zet(kist(.2,.14,.03,.03,.01),m,[x*(B/2-.12),yv*.86,z*(Z/2+.02)]);bout(w,zw,[x*(B/2-.15),yv*.84,z*(Z/2+.04)],.018,'z');}
    // binnenkant van schuim
    if(deksel)w.zet(kist(B-.16,Z-.16,.1,.05,.02),P.schuim,[0,H/2-.09,0],[PI/2,0,0]);else{w.zet(kist(B-.12,Z-.12,.06,.03,.01),P.schuim,[0,.1,0],[PI/2,0,0]);for(let i=0;i<9;i++)for(let j=0;j<5;j++)w.zet(new THREE.ConeGeometry(.09,.09,4),P.schuim,[-.66+i*.165,.17,-.34+j*.17],[0,PI/4,0]);}
    // sloten
    for(const x of[-.5,.5]){if(deksel){w.zet(kist(.2,.16,.035,.03,.01),P.chroom,[x,-H/2+.12,Z/2+.03]);w.zet(kist(.12,.05,.05,.02,.01),zw,[x,-H/2+.1,Z/2+.05]);}else{w.zet(kist(.2,.2,.035,.03,.01),P.chroom,[x,H/2-.14,Z/2+.03]);w.zet(cil(.055,.04,28),P.alu,[x,H/2-.14,Z/2+.055],[PI/2,0,0]);w.zet(kist(.11,.022,.03,.008,.004),zw,[x,H/2-.14,Z/2+.08]);w.zet(kist(.06,.14,.03,.015,.008),P.chroom,[x,H/2+.0,Z/2+.055]);}}
    if(deksel){for(const x of[-.3,.3])w.zet(kist(.12,.07,.12,.03,.01),m,[x,H/2+.03,0]);w.zet(buis([[-.3,H/2+.05,0],[-.28,H/2+.16,0],[-.18,H/2+.2,0],[.18,H/2+.2,0],[.28,H/2+.16,0],[.3,H/2+.05,0]],.042,40,14),P.rubber);}
    else{const s=verfje(512,512,(g,W)=>{const c=W/2;g.clearRect(0,0,W,W);g.beginPath();g.arc(c,c,c-4,0,TAU);g.fillStyle='#14161c';g.fill();g.save();g.beginPath();g.arc(c,c,c-44,0,TAU);g.clip();g.fillStyle='#f4f6fa';g.fillRect(0,0,W,W);g.fillStyle='#14161c';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)g.fillRect(i*W/8,j*W/8,W/8,W/8);g.restore();},{transparent:true});w.zet(cil(.215,.03,48),m,[0,-.06,Z/2+.03],[PI/2,0,0]);w.zet(vlakje(.38,.38),s,[0,-.06,Z/2+.0465]);}
  });
}

/* ---------- boosts: bij elke naam een ding dat je meteen herkent ---------- */
const SCHICHT=[[.12,.5],[-.3,-.08],[-.04,-.08],[-.14,-.5],[.3,.1],[.04,.1]],schicht=(z,d,b)=>dik(pad(SCHICHT.map(q=>[q[0]*z,q[1]*z]),.02*z),d,b===undefined?.02:b);
const BOOST={
  snel(w,P){   // raket die schuin wegschiet
    w.binnen(0,[0,0,-1.02],1,()=>{
      w.zet(draaiG([[0,-.62],[.2,-.62],[.27,-.4],[.31,-.1],[.3,.22],[.24,.52]],56),P.wit);w.zet(draaiG([[.243,.51],[.19,.7],[.11,.88],[.04,.98],[0,1]],56),P.lak);w.zet(ringG(.246,.018,50),P.chroom,[0,.51,0],[PI/2,0,0]);w.zet(draaiG([[.2801,-.36],[.303,-.2],[.31,-.12]].map(q=>[q[0]+.006,q[1]]),56),P.lak);
      for(let i=0;i<4;i++)w.binnen(0,[0,PI/4+i*PI/2,0],1,()=>w.zet(dik(pad([[.24,-.12],[.58,-.56],[.6,-.86],[.46,-.74],[.22,-.6]],.03),.05,.018),P.lak));
      for(const a of[.35,PI+.35])w.binnen(0,[0,a,0],1,()=>{w.zet(cil(.125,.05,36),P.chroom,[0,.2,.295],[PI/2,0,0]);w.zet(cil(.092,.06,36),P.blauw,[0,.2,.297],[PI/2,0,0]);for(let i=0;i<8;i++)w.zet(bol(.012,10),P.donker,[cos(i/8*TAU)*.109,.2+sin(i/8*TAU)*.109,.322]);});
      w.zet(draaiG([[.12,-.6],[.15,-.68],[.21,-.78],[.19,-.78],[.1,-.62]],44),P.donker);w.zet(draaiG([[0,-.7],[.16,-.76],[.19,-.92],[.12,-1.14],[.05,-1.32],[0,-1.42]],36),P.vuur);w.zet(draaiG([[0,-.68],[.08,-.8],[.1,-.92],[.05,-1.1],[0,-1.2]],30),P.gloeigeel);
    });
  },
  bocht(w,P){   // kroon op een stuk kerbstone dat de bocht om gaat
    const n=9;for(let i=0;i<n;i++){const a0=.42+i*(PI-.84)/n,a1=a0+(PI-.84)/n,s=[];for(const[r,a]of[[1.05,a0],[1.05,(a0+a1)/2],[1.05,a1],[1.55,a1],[1.55,(a0+a1)/2],[1.55,a0]])s.push([cos(a)*r,sin(a)*r,0]);w.zet(dik(pad(s),.13,.015),P[i%2?'wit':'rood'],[0,-.6,-1.25],[PI/2,0,0]);}
    w.binnen([0,-.5,.08],0,1,()=>{
      const R=.58,z=t=>1+.14*t;w.zet(draaiG([[R-.05,0],[R,0],[R+.015,.03],[R+.015,.2],[R+.03,.24],[R-.04,.24],[R-.05,0]],80),P.kroon);for(const y of[.03,.215])w.zet(ringG(R+.02,.022,80),P.kroon,[0,y,0],[PI/2,0,0]);
      const T=8,S=128,top=i=>{const f=i/S*T%1,q=Math.abs(f-.5)*2;return .34+.5*Math.pow(1-q,1.25);},P1=[];for(let j=0;j<=5;j++){const r=[];for(let i=0;i<=S;i++){const a=i/S*TAU,y=.22+(top(i)-.22)*j/5,k=R*z(y);r.push([sin(a)*k,y,cos(a)*k]);}P1.push(r);}w.zet(loft(P1),P.kroon);w.zet(loft(P1.map(r=>r.map(q=>[q[0]*.95,q[1],q[2]*.95]))),P.kroon);w.zet(loft([P1[5],P1[5].map(q=>[q[0]*.95,q[1],q[2]*.95])]),P.kroon);
      for(let i=0;i<T;i++){const a=(i+.5)/T*TAU,k=R*z(.86);w.zet(bol(.062,20),P[i%2?'alu':'kroon'],[sin(a)*k,.885,cos(a)*k]);w.zet(bol(.06,18),P[i%2?'blauw':'rood'],[sin(a)*(R+.005),.125,cos(a)*(R+.005)],0,1);const b=i/T*TAU;w.zet(bol(.03,14),P.alu,[sin(b)*(R+.01),.125,cos(b)*(R+.01)]);w.binnen([sin(a)*R*1.075,.5,cos(a)*R*1.075],[0,a,0],[.6,1,.3],()=>w.zet(bol(.08,16),P[i%2?'rood':'blauw']));}
      w.zet(draaiG([[R-.06,.1],[R-.05,.34],[.42,.52],[.24,.56],[0,.5]],56),P.fluweel);
    });
  },
  tempo(w,P){   // mok koffie op een remschijf, met stoom
    w.zet(dik(gat(new THREE.Shape().absarc(0,0,.86,0,TAU),0,0,.2),.1,.02,64),P.giet,[0,-.62,0],[PI/2,0,0]);for(let r=0;r<3;r++)for(let i=0;i<26;i++){const a=(i+r/3)/26*TAU,k=.56+r*.11;w.zet(cil(.026,.115,12),P.zwart,[cos(a)*k,-.62,sin(a)*k]);}w.zet(cil(.42,.13,48),P.lak,[0,-.61,0]);
    w.zet(draaiG([[0,-.54],[.4,-.54],[.45,-.5],[.47,-.4],[.49,.3],[.505,.36],[.495,.375],[.465,.36],[.45,.28],[.43,-.4],[0,-.44]],64),P.lak);w.zet(cil(.452,.02,56),P.koffie,[0,.24,0]);w.zet(ringG(.43,.024,56),P.schuimpje,[0,.252,0],[PI/2,0,0]);for(const[x,z,r]of[[.2,.1,.05],[.27,-.02,.03],[-.24,-.16,.04],[.1,.22,.028]])w.zet(cil(r,.012,18),P.schuimpje,[x,.252,z]);
    w.zet(buis([[.46,.2,0],[.68,.24,0],[.82,.06,0],[.78,-.18,0],[.62,-.32,0],[.45,-.32,0]],.062,50,16),P.lak);
    w.zet(new THREE.CylinderGeometry(.494,.482,.5,48,1,true,-.62,1.24),P.mokprent,[0,-.06,0]);
    for(const[x,z,h,f]of[[-.2,.05,.66,0],[.02,-.08,.8,1.4],[.22,.06,.62,2.6]]){const L=[];for(let i=0;i<=14;i++){const t=i/14,r=.055*Math.sqrt(sin(PI*smal(.06,.97,t))),cx=x+sin(t*5.4+f)*.075;L.push(rondje(r*2.1,r*1.3,2,14).map(q=>[cx+q[0],.34+t*h,z+q[1]]));}w.zet(loft(L,true),P.stoom);}
  },
  inhalen(w,P){   // haaientand aan een koord
    const kant=s=>{const L=[];for(let i=0;i<=16;i++){const t=i/16,x=s*(.62*Math.pow(1-t,.8)+.0)+.16*Math.pow(t,1.6),y=.3-t*1.32;L.push([x+(i%2&&i<16?s*.018:0),y]);}return L;},vm=kant(-1).concat(kant(1).reverse().slice(1)),hart=[.05,-.12];
    // de tand: een kussenvorm, dik in het midden en scherp aan de rand
    for(const s of[1,-1]){const R=[];for(let k=0;k<=12;k++){const f=k/12;R.push(vm.concat([vm[0]]).map(q=>[hart[0]+(q[0]-hart[0])*f,hart[1]+(q[1]-hart[1])*f,s*.2*Math.sqrt(1-f*f*.98)*(1-.35*Math.max(0,-(hart[1]+(q[1]-hart[1])*f)))-s*.02]));}w.zet(loft(R),P.tand);}
    w.zet(dik(pad([[-.7,.3],[-.76,.56],[-.5,.72],[-.22,.58],[0,.52],[.22,.58],[.5,.72],[.76,.56],[.7,.3],[.3,.22],[0,.12],[-.3,.22]],.1),.34,.09),P.wortel);
    w.zet(draaiG([[.1,-.1],[.14,-.06],[.14,.06],[.1,.1]],30),P.goud,[0,.42,.13],[PI/2,0,0]);w.zet(cil(.1,.4,24),P.zwart,[0,.42,0],[PI/2,0,0]);w.zet(ringG(.17,.03,40),P.goud,[0,.62,.0],[0,PI/2,0]);
    for(const s of[1,-1]){w.zet(buis([[0,.76,0],[s*.16,.9,.02],[s*.5,1.02,-.02],[s*.95,.92,-.08],[s*1.2,.6,-.12],[s*1.24,.2,-.12]],.036,60,12),P.leer);w.zet(bol(.075,18),P.lak,[s*.33,.965,0]);w.zet(bol(.055,18),P.goud,[s*.47,1.012,-.015]);}
  },
  verdedigen(w,P){   // bakstenen muurtje, met een gestreepte rand
    const r=zaad(11),bw=.42,bh=.2,d=.36;w.zet(kist(2.1,.88,d-.05,.01,.01),P.voeg,[0,-.02,0]);
    for(let y=0;y<4;y++){const half=y%2;for(let i=0;i<(half?6:5);i++){const rand=half&&(i===0||i===5),b=rand?bw/2:bw,x=half?(i===0?-1.05+bw/4:i===5?1.05-bw/4:-1.05+bw/2+(i-1)*bw+bw/2):-1.05+bw/2+i*bw;w.zet(kist(b-.03,bh-.028,d+r()*.02,.018,.014),P['steen'+Math.floor(r()*3)],[x,-.34+y*(bh+.012),r()*.012],[0,(r()-.5)*.02,0]);}}
    w.zet(kist(2.24,.1,.5,.03,.02),P.beton,[0,-.5,0]);for(let i=0;i<8;i++)w.zet(kist(2.2/8-.004,.12,.46,.012,.012),P[i%2?'wit':'lak'],[-1.1+(i+.5)*2.2/8,.455,0]);
    for(const s of[1,-1]){w.zet(vlakje(.62,.62),P.schild,[0,0,s*(d/2+.045)],[0,s>0?0:PI,0]);}
  },
  banden(w,P){   // pot balsem voor een band
    w.binnen([.42,.18,-.42],[0,-.18,0],.78,()=>band(w,P,'M'));
    w.binnen([-.42,-.6,.42],0,1,()=>{w.zet(draaiG([[0,0],[.4,0],[.45,.03],[.46,.08],[.46,.46],[.44,.5],[.4,.51],[.4,.58],[.37,.58],[.36,.44],[0,.44]],60),P.pot);w.zet(new THREE.CylinderGeometry(.466,.466,.34,60,1,true,0,TAU),P.potprent,[0,.27,0],[0,-.72,0]);
      w.zet(draaiG([[.365,.5],[.33,.565],[.27,.6],[.22,.605],[.19,.625],[.16,.665],[.12,.69],[.08,.7],[.05,.73],[.02,.785],[0,.79]],50),P.balsem);for(let i=0;i<3;i++)w.zet(ringG(.405,.012,50),P.alu,[0,.525+i*.022,0],[PI/2,0,0]);});
    w.binnen([.34,-.36,.62],[1.12,0,.12],1,()=>{w.zet(draaiG([[0,.09],[.4,.09],[.44,.07],[.45,.04],[.45,-.08],[.42,-.08],[.42,.05],[0,.05]],56),P.lak);for(let i=0;i<40;i++)w.zet(kist(.012,.11,.02,.004,.003),P.lak,[sin(i/40*TAU)*.452,-.01,cos(i/40*TAU)*.452],[0,i/40*TAU,0]);w.zet(cil(.3,.02,44),P.wit,[0,.095,0]);});
  },
  pit(w,P){   // handschoen met een wielsleutel, zoals in de pits
    w.binnen([.1,.3,0],0,1,()=>{   // de slagsleutel, langs x
      w.zet(cil(.25,.72,44),P.lak,[0,0,0],[0,0,PI/2]);w.zet(draaiG([[.25,0],[.24,.08],[.16,.2],[.13,.22],[.13,.34]],40),P.alu,[.36,0,0],[0,0,-PI/2]);w.zet(ringG(.252,.022,44),P.donker,[.34,0,0],[0,PI/2,0]);w.zet(ringG(.252,.022,44),P.donker,[-.34,0,0],[0,PI/2,0]);w.zet(draaiG([[.25,0],[.24,.08],[.18,.14],[0,.15]],40),P.zwart,[-.36,0,0],[0,0,PI/2]);
      w.zet(draaiG([[.13,.3],[.2,.32],[.21,.36],[.21,.66],[.19,.68],[.15,.68],[.14,.5],[0,.5]],36),P.chroom,[.36,0,0],[0,0,-PI/2]);for(let i=0;i<10;i++){const a=i/10*TAU;w.zet(kist(.2,.02,.03,.006,.004),P.donker,[.88,cos(a)*.212,sin(a)*.212],[a,0,0]);}
      for(let i=0;i<4;i++)w.zet(kist(.02,.03,.5,.006,.004),P.donker,[-.2+i*.07,.24,0]);for(const s of[1,-1])w.zet(vlakje(.56,.14),P.gunprent,[0,.02,s*.2535],[0,s>0?0:PI,0]);
      w.binnen([-.08,-.24,0],[0,0,-.12],1,()=>{w.zet(kist(.22,.86,.2,.07,.04),P.zwart,[0,-.3,0]);w.zet(kist(.27,.1,.25,.05,.03),P.lak,[0,-.72,0]);w.zet(buis([[0,-.76,0],[0,-.9,.02],[-.16,-1.0,.05],[-.5,-1.0,.0],[-.95,-.92,-.12]],.05,40,14),P.geel);
        // vingers rond het handvat, en de duim erover
        for(let i=0;i<4;i++){const y=-.12-i*.135,l=[.98,1,.97,.88][i];w.zet(buis([[-.24,y+.015,-.12],[-.1,y+.01,-.215],[.1,y,-.215],[.215*l,y,-.1],[.225*l,y,.06],[.14*l,y,.185],[.0,y,.2]],.072,40,16),P.handschoen);w.zet(bol(.073,16),P.handschoen,[.0,y,.2]);w.zet(bol(.05,14),P.grijp,[.21*l,y,-.02],0,[.7,1,1.5]);}
        w.zet(buis([[-.26,-.2,.05],[-.22,-.1,.17],[-.1,-.03,.225],[.04,-.02,.225]],.08,30,16),P.handschoen);w.zet(bol(.08,16),P.handschoen,[.04,-.02,.225]);
        const H=[];for(let i=0;i<=12;i++){const t=i/12;H.push(rondje(smal(.62,.4,Math.pow(t,.7)),smal(.3,.33,t),2.8,30).map(q=>[-.2-t*.62,-.33+q[0]*(t>.86?1.05:1)-t*.12,q[1]-.01]));}w.zet(loft(H,true),P.handschoen);
        w.zet(loft([0,1].map(t=>rondje(.45,.38,2.8,30).map(q=>[-.72-t*.24,-.44+q[0]-t*.05,q[1]-.01])),true),P.lak);w.zet(loft([0,1].map(t=>rondje(.47,.4,2.8,30).map(q=>[-.8-t*.08,-.457+q[0]-t*.016,q[1]-.01])),true),P.zwart);
        for(let i=0;i<4;i++)w.zet(bol(.065,14),P.grijp,[-.27,-.12-i*.135,-.135],0,[1.2,.8,.7]);
      });
    });
  },
  modus(w,P){   // batterijcel onder stroom
    w.zet(draaiG([[0,-.86],[.4,-.86],[.44,-.83],[.44,-.62]],60),P.chroom);w.zet(draaiG([[.44,-.62],[.452,-.6],[.452,.34],[.44,.36]],60),P.lak);w.zet(draaiG([[.44,.36],[.452,.38],[.452,.68],[.44,.72],[.38,.75],[0,.75]],60),P.goud);w.zet(draaiG([[.17,.74],[.17,.86],[.15,.89],[0,.89]],40),P.chroom);for(const y of[-.6,.36])w.zet(ringG(.45,.016,60),P.zwart,[0,y,0],[PI/2,0,0]);
    for(const a of[0,PI])w.binnen(0,[0,a,0],1,()=>{w.zet(schicht(.92,.1,.03),P.gloeigeel,[0,-.13,.46]);w.zet(kist(.17,.05,.03,.01,.008),P.zwart,[0,.54,.452]);w.zet(kist(.05,.17,.03,.01,.008),P.zwart,[0,.54,.452]);});
    const r=zaad(5);for(let k=0;k<5;k++){const a=k/5*TAU+.5,L=[],h=k%2?-.5:.1;for(let i=0;i<=8;i++){const t=i/8,q=.5+.34*sin(PI*t)+(r()-.5)*.13;L.push([cos(a+t*.9)*q,h+(t-.4)*.9+(r()-.5)*.12,sin(a+t*.9)*q]);}const c=new THREE.CurvePath();for(let i=0;i<8;i++)c.add(new THREE.LineCurve3(V(...L[i]),V(...L[i+1])));w.zet(new THREE.TubeGeometry(c,48,.02,8,false),P.vonk);for(const q of[L[0],L[8]])w.zet(bol(.035,12),P.vonk,q);}
  },
};
/* ---------- bekers voor de prijzenkast: eigen ontwerpen, geen kopie van een echte beker ---------- */
function beker(w,P,soort,top){   // top: 1 goud (topklasse), 0 zilver, 2 brons (derde op het podium)
  // iets minder spiegelend dan een onderdeel, anders kleurt een rechte wand zwart van de donkere studio
  const F=(c,g,i)=>new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,color:c,metalness:.72,roughness:.27,emissive:g,emissiveIntensity:i,clearcoat:.6,clearcoatRoughness:.08}),goud=F(0xf0a81e,0x6a3c00,.5),zilver=F(0xc4ccd8,0x39404e,.5),brons=F(0xc06a34,0x4a1c06,.5),m=top===2?brons:top?goud:zilver,m2=top===2?zilver:top?zilver:goud;
  w.zet(draaiG([[0,-1.2],[.52,-1.2],[.54,-1.18],[.54,-.98],[.5,-.94],[.46,-.92],[.46,-.78],[.42,-.74],[0,-.74]],72),P.zwart);w.zet(ringG(.542,.014,72),m,[0,-1.0,0],[PI/2,0,0]);w.zet(ringG(.462,.012,72),m,[0,-.79,0],[PI/2,0,0]);
  w.zet(kist(.34,.13,.02,.015,.005),m,[0,-1.09,.535]);
  if(soort==='rijder'){   // hoge kelk met twee oren, een lauwerkrans en een ster
    const vorm=[[.36,-.74],[.34,-.7],[.2,-.64],[.1,-.54],[.075,-.44],[.13,-.4],[.13,-.36],[.08,-.32],[.1,-.24],[.24,-.12],[.38,.08],[.46,.36],[.5,.7],[.54,.94],[.565,.97],[.55,.99],[.51,.95],[.46,.7],[.42,.38],[.33,.12],[0,-.08]];w.zet(draaiG(vorm,96),m);
    for(let i=0;i<20;i++)w.binnen(0,[0,i/20*TAU,0],1,()=>w.zet(buis([[0,-.235,.112],[0,-.12,.246],[0,.0,.325],[0,.13,.402]],.021,20,8),m2));w.zet(ringG(.425,.017,80),m2,[0,.17,0],[PI/2,0,0]);w.zet(ringG(.515,.013,80),m2,[0,.82,0],[PI/2,0,0]);
    for(const s of[1,-1]){w.zet(buis([[s*.5,.74,0],[s*.68,.88,0],[s*.86,.76,0],[s*.86,.46,0],[s*.7,.22,0],[s*.52,.12,0],[s*.38,.08,0]],.042,60,14),m);w.zet(bol(.062,18),m2,[s*.87,.64,0]);}
    w.binnen([0,.48,.468],[-.12,0,0],1,()=>{for(const s of[1,-1])for(let i=0;i<7;i++){const a=-PI/2+s*(.32+i*.36);w.zet(bol(.06,12),m2,[cos(a)*.21,sin(a)*.21,.02-Math.abs(cos(a))*.045],[0,0,a+s*(PI/2-.5)],[1.05,.42,.3]);}
      const S=[];for(let i=0;i<10;i++){const a=PI/2+i/10*TAU,r=i%2?.052:.125;S.push([cos(a)*r,sin(a)*r]);}w.zet(dik(pad(S),.05,.012),m2,[0,0,.015]);});
  }else{   // constructeurs: een wiel met spaken, gedragen door twee vleugels
    w.zet(draaiG([[.36,-.74],[.33,-.7],[.18,-.62],[.11,-.5],[.1,-.4],[.16,-.34],[0,-.3]],64),m);
    w.binnen([0,.3,0],0,1,()=>{
      w.zet(draaiG([[.44,-.13],[.5,-.17],[.6,-.17],[.655,-.12],[.67,0],[.655,.12],[.6,.17],[.5,.17],[.44,.13]],110),m,0,[PI/2,0,0]);w.zet(draaiG([[.44,-.13],[.42,-.1],[.42,.1],[.44,.13]],96),m2,0,[PI/2,0,0]);for(const s of[1,-1])w.zet(ringG(.565,.012,96),P.donker,[0,0,s*.176]);
      for(let i=0;i<48;i++){const a=i/48*TAU;w.zet(kist(.03,.022,.2,.006,.005),m,[cos(a)*.672,sin(a)*.672,0],[0,0,a+PI/2]);}
      for(let i=0;i<7;i++)w.binnen(0,[0,0,i/7*TAU+PI/2],1,()=>w.zet(dik(pad([[.1,-.045],[.43,-.022],[.43,.022],[.1,.045]],.006),.07,.018),m2));
      w.zet(cil(.14,.2,48),m,0,[PI/2,0,0]);for(const s of[1,-1]){w.zet(cil(.085,.04,6),m2,[0,0,s*.11],[PI/2,0,0]);w.zet(ringG(.125,.012,40),m2,[0,0,s*.1]);}
    });
    for(const s of[1,-1])for(let i=0;i<4;i++){const b=1.0-i*.22,x0=.1,y0=-.36+i*.02,W=1.2-i*.09;w.zet(dik(pad([[s*x0,y0-.05],[s*(.42+i*.05),y0+.06],[s*(W-.08),b-.42],[s*W,b],[s*(W-.26),b-.2],[s*(.44+i*.03),y0+.27],[s*x0,y0+.09]],.06),.055,.018),i%2?m2:m,[0,0,-.03-i*.045],[0,s*-.12,0]);}
  }
}
/* Materialen die alleen de boosts gebruiken. */
function boostPalet(k){
  const P=palet(k),F=(n,o,eigen)=>{const m=o.isMaterial?o:new THREE.MeshPhysicalMaterial(Object.assign({side:THREE.DoubleSide},o));if(eigen)m.eigenUV=true;m.geenSchaduw=!!m.transparent;Object.defineProperty(P,n,{configurable:true,value:m});},T=stof();
  F('gloeigeel',{color:0xffd21e,emissive:0xffb800,emissiveIntensity:.75,roughness:.35});F('vonk',{color:0x8fe4ff,emissive:0x49c8ff,emissiveIntensity:1.6,roughness:.4});F('fluweel',{color:0x7a0c22,roughness:.9});
  F('koffie',{color:0x3a1a0c,roughness:.45,envMapIntensity:.35});F('kroon',{color:0xf2b035,metalness:.82,roughness:.34,emissive:0x5a3600,emissiveIntensity:.5});F('schuimpje',{color:0xb98352,roughness:.7});F('stoom',{color:0xffffff,transparent:true,opacity:.34,roughness:1,depthWrite:false});
  F('tand',{color:0xd8cfb8,roughness:.2,clearcoat:1,clearcoatRoughness:.08});F('wortel',{color:0x9a7a58,roughness:.75,bumpMap:T.giet,bumpScale:.006});F('leer',{color:0x3a2012,roughness:.8});
  F('voeg',{color:0xa8a297,roughness:1,bumpMap:T.giet,bumpScale:.006});F('beton',{color:0x8d9097,roughness:.95,bumpMap:T.giet,bumpScale:.006});['#a5402a','#8e3422','#b65238'].forEach((c,i)=>F('steen'+i,{color:vol(c,.85),roughness:.88,bumpMap:T.giet,bumpScale:.01}));
  F('pot',{color:0x1d2230,roughness:.25,clearcoat:1});F('balsem',{color:0xa6f0c4,roughness:.3,clearcoat:1,clearcoatRoughness:.15});F('handschoen',{color:0x1d1f26,roughness:.8,bumpMap:T.weef,bumpScale:.004});F('grijp',{color:new THREE.Color(k),roughness:.6});
  const blik=(g,x,y,z,c)=>{g.fillStyle=c;g.beginPath();SCHICHT.forEach(q=>g.lineTo(x+q[0]*z,y-q[1]*z));g.closePath();g.fill();};
  F('mokprent',verfje(512,256,(g,W,H)=>{g.clearRect(0,0,W,H);g.translate(0,H);g.scale(1,-1);blik(g,W/2,H/2,H*.86,'#ffffff');},{transparent:true}),1);F('gunprent',plaatje('Pitstop','#ffffff',null),1);
  F('potprent',verfje(1536,256,(g,W,H)=>{g.translate(0,H);g.scale(1,-1);g.fillStyle='#2fae6b';g.fillRect(0,0,W,H);g.fillStyle='#ffffff';g.fillRect(0,14,W,8);g.fillRect(0,H-22,W,8);for(let i=0;i<3;i++){const x=(i+.5)*W/3;schrijf(g,'BANDEN',x,H*.36,78,'#ffffff',400,'800');schrijf(g,'BALSEM',x,H*.68,78,'#ffe14a',400,'800');}}),1);
  F('schild',verfje(256,256,(g,W)=>{g.clearRect(0,0,W,W);const v=(z,c)=>{g.save();g.translate(W/2,W/2);g.scale(z,z);g.fillStyle=c;g.beginPath();g.moveTo(0,-112);g.quadraticCurveTo(50,-80,96,-80);g.quadraticCurveTo(100,50,0,116);g.quadraticCurveTo(-100,50,-96,-80);g.quadraticCurveTo(-50,-80,0,-112);g.fill();g.restore();};v(1,'#f4f6fa');v(.86,k);g.fillStyle='#f4f6fa';g.fillRect(W/2-12,54,24,136);g.fillRect(62,100,132,24);},{transparent:true}),1);
  return P;
}

/* ---------- wat elke sponsor maakt (sponsor.js): eigen ontwerpen, met het logo erop dat ook op de auto komt ---------- */
function sponPalet(s){
  const P=palet(s.a),F=(n,o,eigen)=>{const m=o.isMaterial?o:new THREE.MeshPhysicalMaterial(Object.assign({side:THREE.DoubleSide},o));if(eigen)m.eigenUV=true;Object.defineProperty(P,n,{configurable:true,value:m});},T=stof();
  F('twee',{color:vol(s.b,.7),roughness:.35,clearcoat:.8,clearcoatRoughness:.08});F('karton',{color:vol('#c79a63',.78),roughness:.9,bumpMap:T.giet,bumpScale:.003});F('schub',{color:vol('#6fae4a',.62),roughness:.5,clearcoat:.4});
  F('noot',{color:vol('#b8692a',.72),roughness:.28,clearcoat:1,clearcoatRoughness:.1});F('dop',{color:vol('#6d4322',.8),roughness:.85,bumpMap:T.giet,bumpScale:.012});F('chip',{color:vol('#f3b73a',.8),roughness:.55,bumpMap:T.giet,bumpScale:.006});F('boon',{color:vol('#5a2f18',.9),roughness:.35,clearcoat:.5});
  F('drank',{color:vol('#7a3df0',.8),roughness:.06,clearcoat:1,emissive:new THREE.Color('#5a22b8'),emissiveIntensity:.22});F('gloei2',{color:0xffd21e,emissive:0xffb800,emissiveIntensity:.7,roughness:.35});F('leer',{color:0x2a2022,roughness:.75});F('glas',{color:0xffffff,transparent:true,opacity:.14,roughness:.03,clearcoat:1,depthWrite:false});P.glas.geenSchaduw=true;
  F('logo',verfje(512,512,(g,W)=>{g.clearRect(0,0,W,W);g.scale(W/120,W/120);sponsorLogo(g,s.id);},{alphaTest:.5}),1);
  F('logokaal',verfje(512,512,(g,W)=>{g.clearRect(0,0,W,W);g.scale(W/100,W/100);g.lineJoin=g.lineCap='round';SPONSORBEELD[s.id](g,s.a,s.b);},{alphaTest:.5}),1);
  F('naam',plaatje(s.naam,'#ffffff',null,{transparent:false,alphaTest:.45}),1);return P;
}
const rolprent=(b,h,fn)=>verfje(b,h,(g,W,H)=>{g.clearRect(0,0,W,H);g.translate(0,H);g.scale(1,-1);fn(g,W,H);},{alphaTest:.45});   // een prent rond een beker of fles
const SPON={
  zwaluw(w,P){   // een pakje met vleugels
    w.zet(kist(1.24,.82,.86,.03,.02),P.karton,[0,0,0]);w.zet(kist(.2,.835,.875,.01,.006),P.lak,[-.4,0,0]);w.zet(kist(1.25,.02,.12,.005,.004),P.twee,[0,.412,0]);
    w.zet(vlakje(.62,.62),P.logo,[.16,.02,.434]);w.zet(vlakje(.62,.62),P.logo,[.16,.02,-.434],[0,PI,0]);w.zet(vlakje(.8,.2),P.naam,[.14,.424,.24],[-PI/2,0,0]);
    for(const s of[1,-1])w.binnen([s*.6,.16,-.06],[0,s*.42,s*.26],1,()=>{for(let i=0;i<5;i++){const l=.98-i*.16,h=.2-i*.13;w.zet(dik(pad([[0,h-.09],[s*l*.55,h-.02],[s*l,h+.34-i*.05],[s*(l-.1),h+.1],[s*l*.5,h-.17],[0,h-.2]],.05),.05,.016),P[i%2?'wit':'twee'],[0,0,-i*.03]);}});
  },
  krakkel(w,P){   // een zak chips, bol in het midden, met chips ervoor
    const B=.62,H=.86,R=[];for(let i=0;i<=34;i++){const v=i/34,y=-H+v*2*H,q=Math.min(v,1-v),d=.32*Math.pow(sin(PI*kl((v-.06)/.88,0,1)),.55),r=[];for(let j=0;j<=56;j++){const a=j/56*TAU,c=cos(a),s=sin(a),e=Math.sign(s)*Math.pow(Math.abs(s),1.1)*(d+.012),kr=q<.07?.006*(j%2?1:-1):.012*sin(a*9+v*21)*Math.min(1,d*4);r.push([c*(B+(q<.07?.02:-.035*sin(PI*v))),y,e+kr]);}R.push(r);}
    w.zet(loft(R),P.lak);for(const s of[1,-1]){w.zet(kist(1.3,.075,.03,.01,.008),P.twee,[0,s*(H-.03),0]);}
    for(const s of[1,-1]){w.binnen([0,.1,s*.352],[0,s>0?0:PI,0],1,()=>{w.zet(vlakje(.72,.72),P.logokaal);w.zet(vlakje(.92,.23),P.naam,[0,-.44,-.0]);});}
    for(const[x,y,z,a,b]of[[-.62,-.74,.5,1.2,.3],[-.3,-.79,.66,1.45,.9],[.56,-.72,.55,1.1,-.5],[.8,-.6,.2,.5,-.3]]){const L=[];for(let i=0;i<=8;i++){const r=[];for(let j=0;j<=28;j++){const t=j/28*TAU,k=i/8*.23,X=cos(t)*k*1.2,Y=sin(t)*k;r.push([X,Y,X*X*1.7-Y*Y*1.1+.012*sin(X*70)]);}L.push(r);}w.zet(loft(L),P.chip,[x,y,z],[-a,b,0]);}
  },
  schild(w,P){   // een schildpad met een schild van zeshoeken
    const h=(x,z)=>.52*Math.sqrt(Math.max(0,1-x*x/.72/.72-z*z/.6/.6));
    const R=[];for(let i=0;i<=16;i++){const a=i/16*PI/2,r=[];for(let j=0;j<=56;j++){const t=j/56*TAU;r.push([sin(a)*.72*cos(t),cos(a)*.52,sin(a)*.6*sin(t)]);}R.push(r);}w.zet(loft(R),P.lak);
    w.zet(buis(Array.from({length:33},(_,j)=>[cos(j/32*TAU)*.735,-.01,sin(j/32*TAU)*.615]),.055,120,12),P.twee);w.zet(cil(.62,.1,48),P.twee,[0,-.05,0],0,[1.1,1,.94]);
    const zes=(cx,cz,r)=>{const p=[];for(let i=0;i<=6;i++){const a=i/6*TAU+PI/6,x=cx+cos(a)*r,z=cz+sin(a)*r;p.push([x,h(x,z)+.012,z]);}for(let i=0;i<6;i++)w.zet(buis([p[i],[(p[i][0]+p[i+1][0])/2,h((p[i][0]+p[i+1][0])/2,(p[i][2]+p[i+1][2])/2)+.014,(p[i][2]+p[i+1][2])/2],p[i+1]],.018,10,8),P.twee);};
    zes(0,0,.2);for(let i=0;i<6;i++){const a=i/6*TAU;zes(cos(a)*.35,sin(a)*.35,.18);}
    w.zet(bol(.21,28),P.schub,[.95,.14,0],0,[1.1,1,.95]);w.zet(buis([[.62,-.04,0],[.76,.0,0],[.9,.08,0]],.12,20,16),P.schub);for(const s of[1,-1]){w.zet(bol(.062,18),P.wit,[1.06,.22,s*.12]);w.zet(bol(.034,14),P.zwart,[1.105,.232,s*.14]);}w.zet(buis([[1.13,.07,-.1],[1.175,.045,0],[1.13,.07,.1]],.012,16,8),P.zwart);
    for(const x of[.46,-.46])for(const s of[1,-1])w.zet(bol(.18,20),P.schub,[x,-.17,s*.44],0,[1.05,.95,.8]);w.zet(new THREE.ConeGeometry(.08,.26,16),P.schub,[-.84,-.06,0],[0,0,PI/2+.2]);
  },
  nachtuil(w,P){   // een beker koffie met deksel en bonen
    w.zet(draaiG([[0,-.8],[.4,-.8],[.41,-.78],[.54,.52],[.52,.54]],72),P.lak);w.zet(new THREE.CylinderGeometry(.531,.455,.78,72,1,true,-1.0,2.0),rolprent(1024,768,(g,W,H)=>{const z=H*.72;g.save();g.translate((W-z)/2,10);g.scale(z/100,z/100);g.lineJoin=g.lineCap='round';SPONSORBEELD.nachtuil(g,'#3b2230','#ffb866');g.restore();schrijf(g,'NACHTUIL',W/2,H*.86,120,'#ffffff',W*.8);}),[0,-.1,0]);
    w.zet(draaiG([[.56,.5],[.575,.52],[.575,.58],[.55,.6],[.53,.6],[.5,.7],[.48,.715],[.43,.715],[.41,.68],[0,.68]],72),P.twee);w.zet(kist(.16,.02,.05,.01,.006),P.zwart,[0,.685,.3]);w.zet(ringG(.578,.012,72),P.wit,[0,.55,0],[PI/2,0,0]);
    for(const[x,z,a,k]of[[-.72,.3,.4,1],[-.5,.58,1.3,.95],[.66,.42,-.5,1],[.42,.66,.2,.9],[.84,.06,1.1,.95],[-.86,-.04,2,.9]])w.binnen([x,-.71,z],[0,a,.12],k,()=>{w.zet(bol(.12,22),P.boon,0,0,[1.35,.72,.95]);w.zet(buis([[-.13,.07,.01],[-.05,.092,-.02],[.05,.092,.02],[.13,.07,-.01]],.012,16,8),P.zwart);});
  },
  bliksem(w,P){   // een fles limonade met een schicht
    w.zet(draaiG([[0,-.94],[.3,-.94],[.35,-.9],[.36,-.84],[.36,-.1],[.35,.02],[.28,.2],[.17,.4],[.135,.52],[.13,.62],[0,.62]],72),P.drank);w.zet(draaiG([[.31,-.96],[.375,-.91],[.38,-.84],[.38,-.09],[.37,.03],[.3,.21],[.19,.41],[.155,.53],[.155,.78]],72),P.glas);
    w.zet(new THREE.CylinderGeometry(.386,.386,.62,72,1,true),rolprent(2048,512,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.fillStyle='#5a22b8';g.fillRect(0,26,W,H-52);for(let i=0;i<3;i++){const x=(i+.5)*W/3;g.save();g.translate(x-150,40);g.scale(3,3);g.lineJoin=g.lineCap='round';SPONSORBEELD.bliksem(g,'#5a22b8','#ffe14a');g.restore();schrijf(g,'BLIKSEMFRIS',x,H*.83,92,'#ffe14a',W/3-70);}}),[0,-.47,0],[0,PI/3*0+PI,0]);
    w.zet(draaiG([[.165,.74],[.175,.76],[.175,.93],[.16,.96],[0,.96]],48),P.twee);for(let i=0;i<24;i++)w.zet(kist(.012,.16,.02,.004,.003),P.twee,[sin(i/24*TAU)*.176,.845,cos(i/24*TAU)*.176],[0,i/24*TAU,0]);
    for(const s of[1,-1])w.zet(schicht(.95,.12,.03),P.gloei2,[s*.72,-.32,-.1],[0,s*-.25,s*-.16]);
  },
  kwaak(w,P){   // een sportschoen met kikkerogen op de neus
    const prof=t=>[smal(-.98,1.0,t),.27+.1*sin(PI*Math.min(1,t*1.35))+(t>.93?-.0:0),smal(.86,.2,Math.pow(kl((t-.22)/.62,0,1),.9))];   // x, halve breedte, hoogte
    const rnd_=t=>Math.pow(sin(PI*smal(.035,.965,t)),.36),R=[],Z=[];for(let i=0;i<=40;i++){const t=i/40,[x,b,h]=prof(t),k=rnd_(t),o=[],z=[];for(let j=0;j<=36;j++){const a=j/36*PI,c=cos(a),s=sin(a),n=t<.34?.55:.75;o.push([x,-.48+h*Math.pow(s,n)*(t>.86?.55+.45*k:1),Math.sign(c)*Math.pow(Math.abs(c),.62)*b*k*(1-.28*s*(h>.6?1:.4))]);}R.push(o);for(const q of rondje(2,1,3.4,36))z.push([x*1.03,-.6+q[1]*.26+(t>.75?(t-.75)*.28:0),q[0]*(b+.035)*k]);Z.push(z);}
    w.zet(loft(R),P.lak);w.zet(loft(Z,true),P.wit);w.zet(loft(Z.map(r=>r.map(q=>[q[0],(q[1]+.6)*.36-.72+(q[0]>.55?(q[0]-.55)*.14:0),q[2]*1.02])),true),P.twee);
    const top=(x)=>{const t=(x+.98)/1.98;return-.48+prof(t)[2];};w.zet(bol(.3,28),P.zwart,[-.62,.385,0],0,[1.05,.13,.78]);w.zet(buis(Array.from({length:25},(_,i)=>{const a=i/24*TAU;return[-.62+cos(a)*.32,.39-cos(a)*.03,sin(a)*.235];}),.045,80,12),P.twee);
    for(let i=0;i<5;i++){const x=-.2+i*.13,y=top(x)+.02;w.zet(buis([[x-.02,y-.11,-.2],[x,y,-.1],[x+.02,y+.02,0],[x,y,.1],[x-.02,y-.11,.2]],.026,30,10),P.wit);}
    for(const s of[1,-1]){w.zet(bol(.155,26),P.twee,[.64,-.13,s*.16]);w.zet(bol(.115,24),P.wit,[.71,-.1,s*.175]);w.zet(bol(.056,18),P.zwart,[.805,-.085,s*.185]);w.binnen([-.46,-.13,s*.3],[s*-.16,s>0?0:PI,0],1,()=>w.zet(dik(pad([[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]],.07),.06,.01),P.lak)&&w.zet(vlakje(.4,.4),P.logo,[0,0,.034]));}
    w.zet(buis([[.93,-.36,-.17],[1.0,-.4,0],[.93,-.36,.17]],.018,24,8),P.zwart);
  },
  eekhoorn(w,P){   // een gouden munt met een eikel, op een stapel geld
    for(const[x,z,n]of[[-.62,.12,3],[.64,.02,5],[.1,.52,2],[-.1,-.4,4]])for(let i=0;i<n;i++){const q=[x+sin(i*2.3)*.02,-.9+i*.085,z+cos(i*1.7)*.02];w.zet(cil(.3,.066,48),P.goud,q);w.zet(ringG(.27,.014,44),P.goud,[q[0],q[1]+.034,q[2]],[PI/2,0,0]);}
    w.binnen([0,.02,.02],[0,0,-.14],1,()=>{w.zet(draaiG([[0,-.86],[.03,-.84],[.06,-.78],[.2,-.66],[.36,-.42],[.44,-.14],[.45,.08],[.42,.16]],72),P.noot);w.zet(draaiG([[.43,.06],[.52,.08],[.55,.16],[.53,.3],[.44,.44],[.28,.54],[.1,.585],[0,.59]],72),P.dop);
      for(let r=0;r<6;r++){const a=.12+r*.21,n=30-r*4;for(let i=0;i<n;i++){const t=(i+(r%2)*.5)/n*TAU,k=.545*cos(a*.95),y=.13+.45*sin(a);w.zet(bol(.05,10),P.dop,[sin(t)*k,y,cos(t)*k],[0,t,0],[.95,.8,.45]);}}
      w.zet(buis([[0,.56,0],[.02,.7,0],[.12,.84,0]],.045,20,12),P.dop);w.binnen([0,-.12,.45],[.12,0,0],1,()=>{w.zet(cil(.2,.045,48),P.goud,[0,0,.0],[PI/2,0,0]);w.zet(vlakje(.27,.27),plaatjeE(),[0,0,.026]);});});
  },
  tiktoren(w,P){   // een horloge met band
    w.binnen([0,.0,0],0,1,()=>{for(const s of[1,-1]){const R=[];for(let i=0;i<=22;i++){const t=i/22,a=t*1.75;R.push(rondje(smal(.62,.44,t),.085,4,28).map(q=>[q[0],s*(.5+sin(a)*.42+q[1]*sin(a)*.5),.0-(1-cos(a))*.62+q[1]*cos(a)]));}w.zet(loft(R,true),P.leer);for(const x of[1,-1]){const L=[];for(let i=0;i<=16;i++){const t=.05+i/16*.9,a=t*1.75;L.push([x*(smal(.62,.44,t)/2-.045),s*(.5+sin(a)*.42+.02*sin(a)),-(1-cos(a))*.62+.046*cos(a)]);}w.zet(buis(L,.008,60,6),P.twee);}}
      w.zet(draaiG([[0,-.13],[.5,-.13],[.565,-.09],[.58,0],[.57,.08],[.53,.12],[.5,.125],[.485,.1],[0,.1]],110),P.goud,0,[PI/2,0,0]);for(let i=0;i<60;i++){const a=i/60*TAU;w.zet(kist(.022,.03,.05,.005,.004),P.goud,[cos(a)*.578,sin(a)*.578,.02],[0,0,a]);}
      w.zet(new THREE.CircleGeometry(.488,72),wijzerplaat(),[0,0,.104]);w.zet(cil(.055,.12,24),P.goud,[.65,0,0],[0,0,PI/2]);for(const s of[1,-1])w.zet(cil(.045,.1,20),P.chroom,[.61*cos(.5),s*.61*sin(.5)+0,0],[0,0,s*.5+PI/2]);
      const wz=(l,b,a,m,z)=>w.binnen([0,0,z],[0,0,a],1,()=>w.zet(dik(pad([[-b,-.07],[b,-.07],[b*.5,l],[-b*.5,l]],.004),.016,.004),m));wz(.24,.026,.95,P.donker,.122);wz(.37,.02,-.62,P.donker,.137);wz(.4,.009,2.4,P.rood,.15);w.zet(cil(.032,.05,20),P.rood,[0,0,.145],[PI/2,0,0]);w.zet(bol(.5,40),P.glas,[0,0,.09],0,[1,1,.14]);});
  },
};
const plaatjeE=()=>verfje(256,256,(g,W)=>{g.clearRect(0,0,W,W);schrijf(g,'€',W/2,W/2+8,210,'#7a4a05',0,'800');},{alphaTest:.45});
const wijzerplaat=()=>verfje(1024,1024,(g,W)=>{const c=W/2;g.translate(0,W);g.scale(1,-1);g.fillStyle='#f6f3ea';g.beginPath();g.arc(c,c,c-4,0,TAU);g.fill();g.strokeStyle='#1b1e2a';for(let i=0;i<60;i++){const a=i/60*TAU,k=i%5?.93:.86;g.lineWidth=i%5?5:15;g.beginPath();g.moveTo(c+cos(a)*c*.97,c+sin(a)*c*.97);g.lineTo(c+cos(a)*c*k,c+sin(a)*c*k);g.stroke();}
  for(let i=1;i<=12;i++){const a=i/12*TAU-PI/2;if(i!==6)schrijf(g,String(i),c+cos(a)*c*.72,c+sin(a)*c*.72+5,100,'#1b1e2a',0,'800');}schrijf(g,'TIKTOREN',c,c*.62,62,'#1b1e2a',0,'800');g.strokeStyle='#b98c2c';g.lineWidth=7;g.beginPath();g.arc(c,c*1.5,c*.2,0,TAU);g.stroke();for(let i=0;i<10;i++){const a=i/10*TAU;g.beginPath();g.moveTo(c+cos(a)*c*.19,c*1.5+sin(a)*c*.19);g.lineTo(c+cos(a)*c*.15,c*1.5+sin(a)*c*.15);g.stroke();}g.strokeStyle='#d8262b';g.beginPath();g.moveTo(c,c*1.5);g.lineTo(c+c*.1,c*1.38);g.stroke();});

/* ---------- alles samen ---------- */
const SOORTEN={motor:MOTOR,batterij:BATTERIJ,voor:VOOR,achter:ACHTER,bak:BAK,rem:REM,veer:VEER},DOE={motor,batterij,voor,achter,bak,rem,veer};
// hoe het onderdeel staat als je het opent, en op de foto: [hoek, kanteling]
const STAND={motor:[-.62,.2],batterij:[-.42,.5],voor:[-.46,.36],achter:[-.55,.16],bak:[.3,.2],rem:[.5,.12],veer:[-.38,.22],band:[-.42,.06],koffer:[-.4,.3],
  beker:[-.28,.1],b_snel:[-.3,.12],b_bocht:[.3,.34],b_tempo:[-.45,.34],b_inhalen:[-.35,.08],b_verdedigen:[-.5,.22],b_banden:[-.2,.24],b_pit:[-.35,.14],b_modus:[-.4,.16],
  s_zwaluw:[-.4,.2],s_krakkel:[-.35,.1],s_schild:[-.75,.3],s_nachtuil:[-.2,.16],s_bliksem:[-.2,.08],s_kwaak:[-.55,.24],s_eekhoorn:[-.2,.16],s_tiktoren:[-.4,.12]};
function maak(x){   // x: een onderdeel, of {soort:'band',b} of {soort:'koffer',k}, of een boost uit BOOSTS
  let G,lid=null;
  if(x.soort==='koffer'){const o=KOF[x.k],P=palet(o.k),a=new Werk(),b=new Werk();koffer(a,P,o,false);koffer(b,P,o,true);G=new THREE.Group();const d=b.klaar();d.position.set(0,.36,-.51);const c=a.klaar();c.position.set(0,.36,-.51);G.add(c,d);lid=d;
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.86),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,map:D.doekje(D.canvasje(128,128,g=>{const v=g.createRadialGradient(64,64,4,64,64,64);v.addColorStop(0,'rgba(255,240,180,1)');v.addColorStop(.5,'rgba(255,200,80,.55)');v.addColorStop(1,'rgba(255,180,40,0)');g.fillStyle=v;g.fillRect(0,0,128,128);}))}));gl.rotation.x=-PI/2;gl.position.y=.24;G.add(gl);lid.gloed=gl;}
  else{const w=new Werk();if(x.soort==='band')band(w,palet('#ffffff'),x.b);else if(x.soort==='beker')beker(w,palet('#e2a21c'),x.k,x.top);else if(x.soort==='boost')BOOST[x.b](w,boostPalet(x.c));else if(x.soort==='sponsor')SPON[x.s](w,sponPalet(sponsorVan(x.s)));else{const v=+x.id.slice(-1),o=SOORTEN[x.slot][v];if(x.slot==='batterij')batterij(w,palet(o.k),v,x.naam,o.k);else DOE[x.slot](w,palet(o.k),o,x.naam);}G=w.klaar();}
  // in het midden zetten en op maat brengen
  const d=new THREE.Box3().setFromObject(G),m=d.getCenter(V()),s=d.getSize(V()),r=Math.hypot(s.x,s.z)/2,z=Math.min(1/(s.y/2+(x.soort==='koffer'?.12:.0)),1.42/r)*(x.soort==='band'?.98:.93);
  G.children.forEach(q=>q.position.sub(m));const U=new THREE.Group();G.scale.setScalar(z);U.add(G);U.grond=-s.y/2*z;U.stand=STAND[x.slot||x.soort];
  if(lid)U.open=t=>{lid.rotation.x=-1.75*t;lid.gloed.material.opacity=t;};
  return U;
}
return{maak,STAND,gereed:{Werk,palet,buis,cil,bol,kist,ringG,dik,pad},ontwerp:(slot,v)=>SOORTEN[slot][v]};   // ontwerp: ook voor de lichte tekening in klassiek
})();
