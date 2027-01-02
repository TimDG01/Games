/* Scheldeschipper: de vijftien boten in 3D (enkel in de mooie lay-out, na three.js).
   KM.boten3d.maak(id,{naam,vol,lading,kleur}) -> THREE.Group   boeg naar +x, y=0 is de waterlijn, maten in meter (L en B uit KM.data.BOTEN)
      group.userData = {L,B,diep,hoog};  vol = hoe vol het ruim is, 0 tot 1: zoveel lading ligt er zichtbaar
   aan boord en zo diep ligt het schip (zonder vol: de gewone boot uit de winkel). lading = graan, erts, kolen, suiker, olie, diesel of leeg (kisten en containers)
   KM.boten3d.omgeving(renderer) -> lucht om in te weerspiegelen (voor scene.environment)
   KM.boten3d.gereed   kleine bouwhulpjes, ook gebruikt door haven3d.js
   Alles zit samengevoegd per soort verf: een schip is hoogstens een zestal tekenopdrachten. */
(function(){ 'use strict';
const KM=window.KM=window.KM||{};if(typeof THREE==='undefined')return;
const T=THREE,PI=Math.PI,cos=Math.cos,sin=Math.sin,min=Math.min,max=Math.max,abs=Math.abs,pow=Math.pow;
const klem=(v,a,b)=>v<a?a:v>b?b:v,meng=(a,b,t)=>a+(b-a)*t,zacht=t=>{t=klem(t,0,1);return t*t*(3-2*t);};
const kleuren={};
const lin=c=>{if(typeof c!=='string')return c;let k=kleuren[c];if(!k){const n=parseInt(c.slice(1),16);k=kleuren[c]=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:pow((v+.055)/1.055,2.4);});}return k;};
function toeval(s){return(a,b)=>{s=(s*48271)%2147483647;const v=s/2147483647;return b===undefined?v*(a===undefined?1:a):a+v*(b-a);};}
function doek(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;}

// ---- gedeelde verf: de kleur zit in de punten, dus een tiental kleuren kost maar een tekenopdracht ----
let ST=null;
function stof(){if(ST)return ST;const S=(o)=>new T.MeshStandardMaterial(Object.assign({vertexColors:true,envMapIntensity:.6},o));
  ST={verf:S({roughness:.62}),huid:S({roughness:.34,metalness:.05,envMapIntensity:.75,side:T.DoubleSide,shadowSide:T.BackSide}),metaal:S({roughness:.35,metalness:.7,envMapIntensity:1}),
    glas:S({roughness:.08,metalness:.55,envMapIntensity:1.5}),licht:new T.MeshStandardMaterial({vertexColors:true,emissive:'#ffcf6a',emissiveIntensity:.55,roughness:.4})};
  ST.container=new T.MeshStandardMaterial({roughness:.6,metalness:.08,envMapIntensity:.55,map:doek(256,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);
    for(let i=8;i<w-8;i+=12){const l=g.createLinearGradient(i,0,i+12,0);l.addColorStop(0,'rgba(0,0,0,.02)');l.addColorStop(.45,'rgba(0,0,0,.02)');l.addColorStop(.6,'rgba(0,0,0,.3)');l.addColorStop(.85,'rgba(0,0,0,.22)');l.addColorStop(1,'rgba(0,0,0,.02)');g.fillStyle=l;g.fillRect(i,8,12,h-16);}
    g.fillStyle='rgba(0,0,0,.34)';g.fillRect(0,0,w,3);g.fillRect(0,h-4,w,4);g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(3,3,w-6,3);})});
  for(const k in ST)ST[k].userData={gedeeld:true};
  return ST;}

// ---- verzamelaar: alle stukken van een verfsoort in een geheel ----
const M4=new T.Matrix4(),M3=new T.Matrix3(),V3=new T.Vector3(),Q=new T.Quaternion(),EU=new T.Euler(),OP=new T.Vector3(0,1,0);
class Bouw{
  constructor(){this.per={};this.los=[];this.basis=null;}
  bak(k){return this.per[k]||(this.per[k]={p:[],n:[],c:[]});}
  zet(g,kleur,soort,m){const b=this.bak(soort||'verf'),q=g.index?g.toNonIndexed():g,P=q.attributes.position,N=q.attributes.normal,c=lin(kleur);if(this.basis)m=m?M4.copy(this.basis).multiply(m.clone()):this.basis;
    if(m)M3.getNormalMatrix(m);for(let i=0;i<P.count;i++){V3.fromBufferAttribute(P,i);if(m)V3.applyMatrix4(m);b.p.push(V3.x,V3.y,V3.z);V3.fromBufferAttribute(N,i);if(m)V3.applyMatrix3(M3).normalize();b.n.push(V3.x,V3.y,V3.z);b.c.push(c[0],c[1],c[2]);}
    return this;}
  op(x,y,z,rx,ry,rz,sx,sy,sz){return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(sx||1,sy||sx||1,sz||sx||1));}
  // blok met de onderkant op y; (x,z) is het midden
  blok(w,h,d,x,y,z,k,s,ry,rz,rx){return this.zet(KUB,k,s,this.op(x,y+h/2,z,rx,ry,rz,w,h,d));}
  buis(r1,r0,h,x,y,z,k,s,n){return this.zet(new T.CylinderGeometry(r1,r0,h,n||14),k,s,this.op(x,y+h/2,z));}
  bol(r,x,y,z,k,s,sx,sy,sz){return this.zet(BOL,k,s,this.op(x,y,z,0,0,0,r*(sx||1),r*(sy||1),r*(sz||1)));}
  staaf(a,b,d,k,s,rond){const A=new T.Vector3(a[0],a[1],a[2]),B=new T.Vector3(b[0],b[1],b[2]),l=A.distanceTo(B);Q.setFromUnitVectors(OP,B.clone().sub(A).normalize());
    return this.zet(rond?STAAF:KUB,k,s,new T.Matrix4().compose(A.add(B).multiplyScalar(.5),Q,new T.Vector3(d,l,d)));}
  // kist met afgeronde hoeken, van bovenaf gezien
  rond(w,h,d,r,x,y,z,k,s,top){const S=new T.Shape(),a=w/2,b=d/2;r=min(r,a*.99,b*.99);S.moveTo(-a+r,-b);S.lineTo(a-r,-b);S.quadraticCurveTo(a,-b,a,-b+r);S.lineTo(a,b-r);S.quadraticCurveTo(a,b,a-r,b);S.lineTo(-a+r,b);S.quadraticCurveTo(-a,b,-a,b-r);S.lineTo(-a,-b+r);S.quadraticCurveTo(-a,-b,-a+r,-b);
    const e=top||0,g=new T.ExtrudeGeometry(S,{depth:h-e,bevelEnabled:e>0,bevelThickness:e,bevelSize:e*.8,bevelOffset:-e*.8,bevelSegments:2,curveSegments:5});g.rotateX(-PI/2);return this.zet(g,k,s,this.op(x,y,z));}
  // ruit in een wand: kant 'x+','x-','z+','z-'
  ruit(w,h,x,y,z,kant,k){const r=kant==='z+'?0:kant==='z-'?PI:kant==='x+'?PI/2:-PI/2;return this.zet(VLAK,k||'#16283a','glas',this.op(x,y,z,0,r,0,w,h,1));}
  ring(R,r,x,y,z,k,rx,ry,s){return this.zet(new T.TorusGeometry(R,r,6,14),k,s,this.op(x,y,z,rx,ry,0));}
  klaar(){const G=new T.Group(),S=stof();for(const k in this.per){const b=this.per[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
      const m=new T.Mesh(g,S[k]);m.name=k;m.castShadow=m.receiveShadow=true;if(k==='glas')m.castShadow=false;G.add(m);}this.los.forEach(m=>G.add(m));this.per={};return G;}
}
const plat=g=>g.toNonIndexed();
const KUB=plat(new T.BoxGeometry(1,1,1)),BOL=plat(new T.SphereGeometry(1,16,11)),STAAF=plat(new T.CylinderGeometry(.5,.5,1,8)),VLAK=plat(new T.PlaneGeometry(1,1));

/* ---- romp ----
   De huid is een net over doorsneden: aan dek breed, op de waterlijn smaller naar boeg en hek, onderaan een ronde kim.
   o: L,B,D (dek boven water),T (diepgang),boeg (lengte van de boeg, deel),vol (hoe stomp, hoger is stomper),rake (overhang boeg in m),
      V0,V1 (verschansing midden/boeg),ops (dek loopt op naar de boeg),opa (naar het hek),hek (breedte hek),kleur,onder,streep,rand,dek,binnen,bulb */
function romp(b,o){
  if(b.verf)o=Object.assign({},o,b.verf);
  const L=o.L,B=o.B,D=o.D,Tg=o.T,n=o.n||54,bl=o.boeg||.2,vol=o.vol||2.2,rake=o.rake===undefined?L*.03:o.rake,V0=o.V0||0,V1=o.V1===undefined?V0:o.V1,hek=o.hek||.9;
  const dekY=t=>D+(o.ops||0)*pow(klem((t-(o.opv||.72))/(1-(o.opv||.72)),0,1),o.opm||2)+(o.opa||0)*pow(klem((.2-t)/.2,0,1),2);
  const top=t=>dekY(t)+meng(V0,V1,zacht((t-(1-bl*1.15-.03))/(o.Vz||.06)));
  const wd=t=>{const s=klem((t-1+bl)/bl,0,1);return(t<.07?meng(hek,1,zacht(.5+t/.14)*2-1):1)*pow(1-pow(s,vol),o.rondB||.72);};
  const bw=bl*1.3,ww=t=>{const s=klem((t-1+bw)/bw,0,1);return meng(o.hekW===undefined?.5:o.hekW,1,zacht(t/.22))*pow(1-pow(s,vol*.9),.95);};
  const y1=o.y1||max(.05*D,Tg*.06),y2=y1+(o.streepH||max(.035*D,.03));
  const R=[];   // rijen van kiel naar boord: [soort, waarde]
  for(const k of[0,.03,.1,.24,.5,.78])R.push([0,k]);R.push([1,0],[1,y1],[1,y2]);for(const f of[.16,.34,.52,.7,.86,.955,1])R.push([2,f]);
  const yv=(t,r)=>r[0]===0?-Tg*(1-r[1]):r[0]===1?r[1]:y2+(top(t)-y2)*r[1];
  const half=(t,y)=>{const W=ww(t);if(y<0){const k=klem(1+y/Tg,0,1),e=meng(1.7,7,pow(W,3));return W*pow(1-pow(1-k,e),1/e)*B/2;}const f=klem(y/top(t),0,1);return meng(W,wd(t),pow(f,o.flare||.8))*B/2;};
  const xv=(t,y)=>{const f=klem(y/top(t),0,1),a=y<0?-L/2+L*.012+(o.snij===undefined?.05:o.snij)*L*pow(-y/Tg,1.1):-L/2+L*.012*(1-f),e=y<0?L/2-rake-pow(-y/Tg,2)*rake*.25:L/2-rake*pow(1-f,1.25);return a+(e-a)*t;};
  const punt=(t,y,kant)=>[xv(t,y),y,half(t,y)*kant];
  const ts=[];for(let i=0;i<=n;i++){const u=i/n;ts.push(u<.5?.5*pow(u*2,1.25):1-.5*pow((1-u)*2,1.7));}
  const m=R.length,J=m*2-1,P=[],I=[];
  for(const t of ts)for(let j=0;j<J;j++){const k=j<m?-1:1,r=R[j<m?m-1-j:j-m+1],p=punt(t,yv(t,r),k);P.push(p[0],p[1],p[2]);}
  for(let i=0;i<n;i++)for(let j=0;j<J-1;j++){const a=i*J+j,c=a+J;I.push(a,a+1,c,c,a+1,c+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal.array,bk=b.bak('huid');
  const duw=(i,c)=>{bk.p.push(P[i*3],P[i*3+1],P[i*3+2]);bk.n.push(N[i*3],N[i*3+1],N[i*3+2]);bk.c.push(c[0],c[1],c[2]);};
  const ko=lin(o.onder||'#9c2f28'),ks=lin(o.streep||'#f3efe4'),kk=lin(o.kleur),kr=lin(o.rand||o.kleur);
  for(let i=0;i<n;i++)for(let j=0;j<J-1;j++){const q=j<m-1?m-2-j:j-m+1,c=q<7?ko:q===7?ks:q>=m-2?kr:kk,a=i*J+j,d=a+J;[a,a+1,d,d,a+1,d+1].forEach(v=>duw(v,c));}
  // spiegel (hek) dicht
  for(let q=0;q<m-1;q++){const A=m-1+q,Z=m-1-q,c=q<7?ko:q===7?ks:q>=m-2?kr:kk;for(const v of[A,A+1,Z,Z,A+1,Z-1]){bk.p.push(P[v*3],P[v*3+1],P[v*3+2]);bk.n.push(-1,0,0);bk.c.push(c[0],c[1],c[2]);}}
  // dek, binnenkant van de verschansing en de rand erop
  const dik=o.dik||max(.05,B*.012),vf=b.bak('verf'),vier=(a,c,d,e,nx,ny,nz,k)=>{for(const p of[a,c,d,d,c,e]){vf.p.push(p[0],p[1],p[2]);vf.n.push(nx,ny,nz);vf.c.push(k[0],k[1],k[2]);}};
  const kd=lin(o.dek||'#8b4a3c'),kb=lin(o.binnen||'#e9e5da'),krn=lin(o.boord||'#f3efe4'),bin=(t,y,k)=>[xv(t,y)-(t>.9?dik*(t-.9)*10:0)+(t<.01?dik:0),y,max(0,half(t,y)-dik)*k];
  for(let i=0;i<n;i++){const a=ts[i],c=ts[i+1],ya=dekY(a)+.001,yc=dekY(c)+.001;
    vier(bin(a,ya,-1),bin(a,ya,1),bin(c,yc,-1),bin(c,yc,1),0,1,0,kd);
    for(const k of[-1,1]){const ta=top(a),tc=top(c);if(ta-ya>.02||tc-yc>.02){const A=bin(a,ya,k),C=bin(c,yc,k),A2=bin(a,ta,k),C2=bin(c,tc,k);k>0?vier(A,A2,C,C2,0,0,-1,kb):vier(C,C2,A,A2,0,0,1,kb);}
      const A=bin(a,ta+.01*D,k),C=bin(c,tc+.01*D,k),E=punt(a,ta,k),F=punt(c,tc,k);E[1]+=.01*D;F[1]+=.01*D;E[2]+=k*dik*.35;F[2]+=k*dik*.35;k>0?vier(A,E,C,F,0,1,0,krn):vier(E,A,F,C,0,1,0,krn);}}
  if(V0>.02){const A=bin(0,dekY(0),-1),C=bin(0,dekY(0),1),A2=bin(0,top(0),-1),C2=bin(0,top(0),1);vier(C,C2,A,A2,1,0,0,kb);}
  // bulbsteven en roer
  if(o.bulb!==0){const r=o.bulb||Tg*.26;b.zet(BOL,o.onder||'#9c2f28','huid',b.op(L/2-rake*1.1-r*.9,-Tg*.66,0,0,0,0,r*3,r*1.2,r*.85));}
  b.blok(L*.018,Tg*.72,B*.03,-L/2+L*.022,-Tg*.98,0,o.onder||'#9c2f28');b.zet(new T.TorusGeometry(Tg*.24,Tg*.05,6,16),'#c79a4a','metaal',b.op(-L/2+L*.052,-Tg*.62,0,0,PI/2,0));
  const h={o:o,top:top,dekY:dekY,punt:punt,half:half,xv:xv,tv:x=>klem((x+L/2)/L,0,1)};
  // stuk huid met een opdruk
  h.opdruk=(tx,t0,t1,f0,f1,kanten)=>{for(const k of kanten||[-1,1]){const gp=[],gu=[],gi=[],nn=14;for(let i=0;i<=nn;i++)for(let j=0;j<=3;j++){const u=i/nn,v=j/3,t=meng(t0,t1,u),y=o.D*meng(f0,f1,v)+(dekY(t)-D)*v*.6,p=punt(t,y,k);p[2]+=k*max(.012,B*.0035);gp.push(p[0],p[1],p[2]);gu.push(k>0?u:1-u,v);}
      for(let i=0;i<nn;i++)for(let j=0;j<3;j++){const a=i*4+j,c=a+4;k>0?gi.push(a,c,a+1,a+1,c,c+1):gi.push(a,a+1,c,c,a+1,c+1);}
      const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(gp,3));q.setAttribute('uv',new T.Float32BufferAttribute(gu,2));q.setIndex(gi);q.computeVertexNormals();
      const me=new T.Mesh(q,tx);me.name='opdruk';me.receiveShadow=true;b.los.push(me);}};
  return h;
}
const SCHRIFT='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
function letters(tekst,kleur,dik){const t=doek(1024,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.font=(dik||700)+' 150px '+SCHRIFT;g.fillStyle=kleur;g.textAlign='center';g.textBaseline='middle';const m=g.measureText(tekst).width;g.save();g.translate(w/2,h/2+8);g.scale(min(1.4,(w-20)/m),1);g.fillText(tekst,0,0);g.restore();});
  return new T.MeshStandardMaterial({map:t,alphaTest:.45,roughness:.5,envMapIntensity:.5});}

// ---- onderdelen aan dek ----
// reling langs de romp van t0 tot t1
function reling(b,h,t0,t1,hoog,k,n,d){n=n||Math.round((t1-t0)*h.o.L/(hoog*2.2));d=d||hoog*.06;for(const s of[-1,1]){let v=null;for(let i=0;i<=n;i++){const t=meng(t0,t1,i/n),y=h.top(t),p=h.punt(t,y,s);p[2]-=s*h.o.B*.015;const q=[p[0],p[1]+hoog,p[2]];b.staaf(p,q,d,k||'#eef0ee');if(v){b.staaf(v,q,d*1.15,k||'#eef0ee');const m=f=>[v[0],v[1]-hoog*f,v[2]];b.staaf(m(.5),[q[0],q[1]-hoog*.5,q[2]],d*.8,k||'#eef0ee');}v=q;}}}
function hekje(b,P,hoog,k){const d=hoog*.06;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],n=max(1,Math.round(Math.hypot(a[0]-c[0],a[2]-c[2])/(hoog*1.6)));for(let j=0;j<=n;j++){const p=[0,1,2].map(q=>meng(a[q],c[q],j/n));b.staaf(p,[p[0],p[1]+hoog,p[2]],d,k||'#eef0ee');}for(const f of[1,.5])b.staaf([a[0],a[1]+hoog*f,a[2]],[c[0],c[1]+hoog*f,c[2]],d,k||'#eef0ee');}}
/* Dekhuis met brug. x = midden, y = dek. o:{dx,br,lagen,h,B,kl (schoorsteen),vleugel,wit,trap (hoeveel elke laag inspringt)} ; geeft de hoogte van het brugdak */
function dekhuis(b,x,y,o){
  const w='#f6f5f0',h=o.h||2.8,dx=o.dx,br=o.br,rw=h*.34;let yy=y,a=dx,c=br;
  for(let i=0;i<o.lagen;i++){
    b.blok(a,h,c,x,yy,0,o.wit||w);b.blok(a+h*.28,h*.07,c+h*.34,x,yy+h*.96,0,'#dfe3e1');
    const nz=max(2,Math.round(c/(h*.78))),nx=max(1,Math.round(a/(h*.85)));
    for(let k=0;k<nz;k++){const z=-c/2+c*(k+.5)/nz;b.ruit(rw,rw*1.1,x+a/2+.03*h,yy+h*.56,z,'x+');if(k%2)b.ruit(rw,rw,x-a/2-.03*h,yy+h*.56,z,'x-');}
    for(let k=0;k<nx;k++)for(const s of[1,-1]){const q=x-a/2+a*(k+.5)/nx;if(i%2===0&&k===0){b.zet(VLAK,'#c9cfce','verf',b.op(q,yy+h*.4,s*(c/2+.03*h),0,s>0?0:PI,0,h*.34,h*.74,1));continue;}b.ruit(rw,rw,q,yy+h*.56,s*(c/2+.03*h),s>0?'z+':'z-');}
    // buitentrap
    if(o.lagen>2)for(const s of[1,-1])b.staaf([x+(i%2?-1:1)*a*.28,yy+h*.05,s*(c/2+h*.17)],[x-(i%2?-1:1)*a*.12,yy+h,s*(c/2+h*.17)],h*.13,'#c6ccca');
    if(i)hekje(b,[[x+a/2+h*.12,yy+h*.02,-c/2-h*.14],[x+a/2+h*.12,yy+h*.02,c/2+h*.14]],h*.3);
    yy+=h;a-=(o.trap||0);}
  // brug: een band schuine ruiten onder een overstekend dak
  const ba=a*.78,bb=c*(o.bb||.96),bh=h*1.05,X=x+(a-ba)/2-.02*a;
  if(o.vleugel){const vl=o.vleugel;b.blok(h*.95,h*.12,vl,X+ba*.18,yy,0,'#dfe3e1');for(const s of[1,-1]){b.blok(h*.95,h*.4,h*.07,X+ba*.18,yy,s*vl/2,w);b.blok(h*.07,h*.4,(vl-bb)/2,X+ba*.18+h*.46,yy,s*(vl+bb)/4,w);b.blok(h*.5,h*.1,h*.5,X+ba*.18,yy+h*.5,s*(vl/2-h*.3),'#2a3640');}}
  b.blok(ba,bh*.38,bb,X,yy,0,o.wit||w);
  {const s=new T.Shape();s.moveTo(-ba/2,0);s.lineTo(ba/2,0);s.lineTo(ba/2+bh*.16,bh*.46);s.lineTo(-ba/2-bh*.04,bh*.46);const g=new T.ExtrudeGeometry(s,{depth:bb,bevelEnabled:false});g.translate(0,0,-bb/2);b.zet(g,'#14283a','glas',b.op(X,yy+bh*.38,0));}
  const ns=max(3,Math.round(bb/(h*.62)));for(let k=0;k<=ns;k++){const z=meng(-bb/2,bb/2,k/ns);b.staaf([X+ba/2+h*.015,yy+bh*.38,z],[X+ba/2+bh*.165+h*.015,yy+bh*.84,z],h*.055,w);}
  for(const s of[1,-1])for(let k=0;k<=3;k++){const q=meng(-ba/2,ba/2,k/3);b.staaf([X+q,yy+bh*.38,s*(bb/2+h*.01)],[X+q,yy+bh*.84,s*(bb/2+h*.01)],h*.055,w);}
  const dy=yy+bh*.84;b.rond(ba+bh*.44,h*.13,bb+h*.3,h*.3,X+bh*.06,dy,0,o.dak||'#eceeea');
  hekje(b,[[X-ba*.4,dy+h*.13,-bb*.45],[X-ba*.4,dy+h*.13,bb*.45]],h*.28);
  // mast met radar en antennes
  const mx=X-ba*.12,mh=o.mast||h*1.9;b.staaf([mx-h*.3,dy,-h*.3],[mx,dy+mh*.8,0],h*.09,w);b.staaf([mx-h*.3,dy,h*.3],[mx,dy+mh*.8,0],h*.09,w);b.staaf([mx+h*.25,dy,0],[mx,dy+mh,0],h*.11,w);
  b.blok(h*.5,h*.07,h*.7,mx+h*.15,dy+mh*.5,0,w);b.blok(h*.14,h*.14,h*1.15,mx+h*.25,dy+mh*.58,0,'#ffffff');b.blok(h*.1,h*.1,h*.75,mx+h*.1,dy+mh*.84,0,'#ffffff');
  b.staaf([mx,dy+mh*.72,-h*.55],[mx,dy+mh*.72,h*.55],h*.06,w);b.buis(h*.03,h*.03,mh*.35,mx,dy+mh,0,'#30363c');
  for(const s of[1,-1]){b.buis(h*.07,h*.1,h*.28,X-ba*.3,dy+h*.1,s*bb*.3,w);b.bol(h*(s>0?.26:.18),X-ba*.3,dy+h*.48,s*bb*.3,'#ffffff');}
  return{y:dy,x:X,wand:x-a/2,voor:x+dx/2};
}
function schoorsteen(b,x,y,z,w,h,d,k,band){b.rond(w,h*.8,d,min(w,d)*.3,x,y,z,k);b.rond(w*1.02,h*.17,d*1.02,min(w,d)*.3,x,y+h*.45,z,band||'#f6f5f0');b.rond(w*1.01,h*.1,d*1.01,min(w,d)*.3,x,y+h*.8,z,'#22262b');
  for(const q of[-.24,.02,.26])b.buis(w*.075,w*.075,h*.26,x+w*q,y+h*.84,z+(q>.1?-d*.12:d*.1),'#8b9197','metaal',8);}
// scheepskraan: o {h,len,a (richting van de giek),k}
function kraan(b,x,y,z,o){const h=o.h,k=o.k||'#eda31d',l=o.len,a=o.a||0,c=cos(a),s=-sin(a),r=h*.085,d=h*.022,op=o.op===undefined?.16:o.op,ty=y+h*.62+l*op;
  b.buis(r,r*1.25,h*.5,x,y,z,o.voet||k,0,12);b.buis(r*1.35,r*1.35,h*.05,x,y+h*.5,z,'#5d656b',0,12);b.zet(KUB,k,'verf',b.op(x-c*r*.5,y+h*.72,z-s*r*.5,0,a,0,r*2.6,h*.36,r*2));b.zet(KUB,'#14283a','glas',b.op(x+c*r*1.05,y+h*.74,z+s*r*1.05-.001,0,a,0,r*.7,h*.12,r*1.3));
  const vx=-s,vz=c;for(const q of[-1,1]){const w0=r*.85*q,w1=r*.3*q;b.staaf([x+c*r*1.2+vx*w0,y+h*.6,z+s*r*1.2+vz*w0],[x+c*l+vx*w1,ty,z+s*l+vz*w1],d*1.5,k);b.staaf([x-c*r*.6+vx*w1,y+h*.9,z-s*r*.6+vz*w1],[x+c*l*.96+vx*w1,ty+d,z+s*l*.96+vz*w1],d*.45,'#33383d');}
  const n=Math.round(l/(r*2.2));for(let i=1;i<n;i++){const f=i/n,w=meng(r*.85,r*.3,f),X=x+c*meng(r*1.2,l,f),Y=meng(y+h*.6,ty,f),Z=z+s*meng(r*1.2,l,f),g=(i+1)/n,w2=meng(r*.85,r*.3,g);b.staaf([X+vx*w,Y,Z+vz*w],[X-vx*w,Y,Z-vz*w],d*.8,k);if(i<n-1)b.staaf([X+vx*w*(i%2?1:-1),Y,Z+vz*w*(i%2?1:-1)],[x+c*meng(r*1.2,l,g)-vx*w2*(i%2?1:-1),meng(y+h*.6,ty,g),z+s*meng(r*1.2,l,g)-vz*w2*(i%2?1:-1)],d*.55,k);}
  const hy=max(y+h*.12,ty-h*.3);b.staaf([x+c*l,ty,z+s*l],[x+c*l,hy,z+s*l],d*.4,'#33383d');b.blok(r*.7,r*.9,r*.5,x+c*l,hy-r*.6,z+s*l,'#d8342c');}
// oranje reddingsboot; schuin: valt zo van de helling aan het hek
function redding(b,x,y,z,l,schuin){const m=b.op(x,y,z,0,0,schuin||0);const S=(g,k,t,q)=>b.zet(g,k,t,m.clone().multiply(q));S(BOL,'#f2642a','huid',b.op(0,l*.16,0,0,0,0,l*.5,l*.17,l*.17));S(KUB,'#f2642a','verf',b.op(schuin?l*.2:-l*.05,l*.32,0,0,0,0,l*.24,l*.13,l*.22));S(KUB,'#14283a','glas',b.op(schuin?l*.2:-l*.05,l*.335,0,0,0,0,l*.25,l*.05,l*.225));S(KUB,'#ffffff','verf',b.op(0,l*.14,0,0,0,0,l*.8,l*.018,l*.345));
  if(schuin)for(const s of[1,-1]){S(KUB,'#eceeea','verf',b.op(-l*.05,-.03*l,s*l*.16,0,0,0,l*1.35,l*.06,l*.05));const p=[l*.5,-.03*l,s*l*.16],c=cos(schuin),q=sin(schuin);b.staaf([x+p[0]*c-p[1]*q,y+p[0]*q+p[1]*c,z+p[2]],[x+p[0]*c,y-l*.45,z+p[2]],l*.05,'#eceeea');}
  else for(const s of[-.36,.36]){b.staaf([x+l*s,y-l*.14,z],[x+l*s,y+l*.4,z],l*.045,'#eceeea');b.staaf([x+l*s,y+l*.4,z],[x+l*s,y+l*.4,z+(z>0?-1:1)*l*.25],l*.045,'#eceeea');}}
// voordek: ankerlieren, bolders, voormast en ankers in de romp
function voordek(b,h,x,mast,ankers){const t=h.tv(x),y=h.dekY(t),B=h.o.B,g=B*.045;for(const s of[1,-1]){const z=s*h.half(t,y)*.42;b.blok(g*2.2,g*.3,g*2.2,x,y,z,'#5d656b');b.zet(new T.CylinderGeometry(g*.6,g*.6,g*1.9,10),'#3f8a62','verf',b.op(x,y+g*.9,z,PI/2,0,0));b.blok(g*.8,g*1.2,g*.4,x-g*1,y,z+g*.9,'#3f8a62');b.staaf([x,y+g*.9,z],[x+B*.2,y+g*.15,z*.9],g*.22,'#33383d');for(const q of[-g*3.6,g*3.4]){b.buis(g*.28,g*.34,g*.8,x+q,y,z*1.25,'#22262b',0,8);b.buis(g*.28,g*.34,g*.8,x+q+g*.9,y,z*1.25,'#22262b',0,8);}}
  if(mast){b.buis(mast*.022,mast*.035,mast,x-B*.06,y,0,'#f6f5f0',0,8);b.staaf([x-B*.06,y+mast*.72,-mast*.12],[x-B*.06,y+mast*.72,mast*.12],mast*.03,'#f6f5f0');b.bol(mast*.035,x-B*.06,y+mast,0,'#ffe9a8','licht');}
  if(ankers!==0)for(const s of[1,-1]){const ta=ankers||.935,f=.64,ya=h.o.D*f,p=h.punt(ta,ya,s),k=B*.035,hoek=s*.5;b.zet(new T.CylinderGeometry(k*.9,k*.9,k*.5,12),'#1d2226','verf',b.op(p[0],p[1]+k*.9,p[2]-s*k*.05,PI/2,-hoek,0));b.zet(KUB,'#2b3136','verf',b.op(p[0],p[1],p[2]+s*k*.16,0,-hoek,0,k*.4,k*2,k*.4));b.zet(KUB,'#2b3136','verf',b.op(p[0],p[1]-k*.9,p[2]+s*k*.16,0,-hoek,0,k*2.1,k*.5,k*.45));}}
function bolders(b,h,ts,g){for(const t of ts)for(const s of[1,-1]){const y=h.dekY(t),p=h.punt(t,y,s);for(const q of[-g,g])b.buis(g*.45,g*.5,g*1.5,p[0]+q,y,p[2]-s*g*2.4,'#22262b',0,8);}}
function luik(b,x,y,l,br,h,k,k2,delen){b.blok(l,h*.7,br,x,y,0,k2);b.blok(l*1.02,h*.34,br*1.04,x,y+h*.68,0,k);for(let i=1;i<(delen||4);i++)b.blok(h*.12,h*.1,br*1.045,x-l/2+l*i/(delen||4),y+h*.99,0,k2);for(const s of[1,-1])for(let i=0;i<4;i++)b.blok(h*.16,h*.7,h*.14,x-l*.4+l*.8*i/3,y,s*(br/2+h*.05),k2);}
// containers: een voorwerp, honderden keren
const CK=['#b23a2e','#1f5f9e','#d9772b','#2c7a55','#e4e2da','#8c9aa3','#12808a','#7d2739','#e0b23c','#2b3f63','#c9503c','#5aa0c4'];
function stapels(b,L,R){if(!L.length)return;const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),stof().container,L.length),c=new T.Color();L.forEach((q,i)=>{M4.compose(V3.set(q[0],q[1],q[2]),Q.identity(),new T.Vector3(q[3],q[4],q[5]));m.setMatrixAt(i,M4);const k=lin(q[6]||CK[Math.floor(R(CK.length))]);const f=R(.86,1.06);c.setRGB(k[0]*f,k[1]*f,k[2]*f);m.setColorAt(i,c);});m.castShadow=m.receiveShadow=true;m.name='containers';m.frustumCulled=false;b.los.push(m);}
function kist(b,x,y,z,s,k){b.blok(s,s*.8,s,x,y,z,k||'#b98548');for(const f of[.04,.4,.72])b.blok(s*1.03,s*.09,s*1.03,x,y+s*f,z,'#8f6132');}
function autootje(b,x,y,z,k,s,ry){s=s||1;const m=b.op(x,y,z,0,ry||0,0),S=(w,h,d,a,c,e,kl,t)=>b.zet(KUB,kl,t,m.clone().multiply(b.op(a*s,(c+h/2)*s,e*s,0,0,0,w*s,h*s,d*s)));S(4.3,.75,1.8,0,.35,0,k);S(2.3,.6,1.55,-.2,1.1,0,'#14283a','glas');S(1.9,.08,1.5,-.2,1.68,0,k);for(const a of[-1.35,1.35])for(const c of[-.8,.8])S(.62,.62,.25,a,0,c,'#1b1e22');}

// ---- lading: hoeveel er zichtbaar is ----
// welke van n plaatsen zijn gevuld? van het midden naar de uiteinden, zoals een schip recht blijft liggen
function gevuld(n,vol){const w=[];for(let i=0;i<n;i++)w.push(i);w.sort((a,b)=>abs(a-(n-1)/2)-abs(b-(n-1)/2)||a-b);const uit={};w.slice(0,aantal(n,vol)).forEach(i=>{uit[i]=1;});return uit;}
const aantal=(n,vol)=>vol>0?max(1,Math.round(n*Math.min(1,vol))):0;
// containers: eerst onderaan en in het midden. Zo zie je van opzij en van boven hoe vol het schip is
function deel(S,vol,L,top){if(vol>=1)return S;return S.map((q,i)=>[abs(q[0])/L*1.3+q[1]/top*.55+(i*7%13)*.002,q]).sort((a,b)=>a[0]-b[0]).slice(0,aantal(S.length,vol)).map(q=>q[1]);}
const HOOP={graan:['#e3b64a','#c99431'],erts:['#54403c','#3d2e2c'],olie:['#15171b','#15171b'],diesel:['#e8b22c','#e8b22c'],kolen:['#24262b','#17191d'],suiker:['#f3f1ea','#d9d6cb']};
// een open ruim met een berg graan of erts
function hoop(b,x,y,l,br,h,soort){const k=HOOP[soort]||HOOP.graan;b.blok(l,h*.3,br,x,y,0,k[1]);b.zet(boogluik(l*.96,br*.94,h),k[0],'verf',b.op(x,y+h*.2,0));for(const q of[-.28,.02,.3])b.bol(h*.5,x+l*q,y+h*.72,br*q*.35,k[0],0,1.9,.8,1.5);}

// ---- de boten ----
const NAAM={roei:'Pier',sloep:'Wulp',visser:'Noordzon',kotter:'Garnaal',kust:'Scheldewind',binnen:'Volharding',koel:'Winterkoning',bulk:'Graanjutter',tanker:'Goudvis',container:'Westenwind',auto:'Zeepaard',reus:'Scheldeschipper',spits:'Nooitgedacht',feeder:'Zeezwaluw',aframax:'Rode Arend',gas:'Noorderlicht'};
const MAAT={roei:[4,1.5],sloep:[10,3.4],visser:[18,5.5],kotter:[18,5.5],kust:[82,12.5],binnen:[110,11.4],koel:[140,21],bulk:[180,30],tanker:[183,32],container:[222,30],auto:[200,35],reus:[400,61],spits:[39,5.1],feeder:[140,22],aframax:[244,42],gas:[290,46]};
const WERF={
roei(b,L,B,o,R){
  const h=romp(b,{L,B,D:.16,T:.22,boeg:.52,vol:2.1,rake:L*.07,V0:.36,ops:.16,V1:.42,Vz:.5,opv:.35,hek:.84,hekW:.7,kleur:'#1f7f86',rand:'#f4f1e7',onder:'#e9e4d6',streep:'#f0a437',dek:'#c99a63',binnen:'#dfe6e2',boord:'#b9763c',dik:.09,bulb:0,y1:.05,streepH:.035,flare:.6,n:40});
  for(let i=0;i<5;i++)b.blok(L*.66,.012,.018,-.2,.166,(i-2)*B*.13,'#9c6b3a');                       // naden in de vloer
  for(const x of[-1.15,.05,1.05]){const w=h.half(h.tv(x+.16),.34)*2-.14;b.blok(.27,.035,w,x,.38,0,'#d2a065');b.blok(.05,.24,.05,x,.15,0,'#b07b42');}
  for(const s of[1,-1]){const z=s*B*.5;b.ring(.04,.012,.3,.58,z*.98,'#c9a24a',0,0,'metaal');b.staaf([-1.35,.45,s*.3],[.75,.47,s*.24],.045,'#e2c08c',0,1);b.blok(.45,.02,.13,.92,.46,s*.235,'#d9683a');
    for(const x of[-.9,.75]){const w=h.half(h.tv(x),.36);b.zet(new T.CapsuleGeometry(.065,.2,3,8),'#f4f1e7','huid',b.op(x,.3,s*(w+.07)));b.staaf([x,.42,s*(w+.06)],[x,.53,s*w],.015,'#33383d');}}
  // buitenboordmotor
  b.rond(.34,.36,.27,.1,-L/2-.1,.62,0,'#22272d','huid',.06);b.blok(.345,.05,.275,-L/2-.1,.72,0,'#e8a33a');b.blok(.13,.95,.1,-L/2-.1,-.28,0,'#22272d');b.blok(.3,.03,.14,-L/2-.14,-.2,0,'#22272d');b.ring(.1,.02,-L/2-.22,-.3,0,'#9aa2a8',0,PI/2,'metaal');b.staaf([-L/2+.05,.78,.02],[-L/2+.55,.8,.12],.035,'#22272d');
  b.rond(.3,.17,.22,.05,-1.55,.17,-.35,'#c8352c','huid',.03);b.buis(.025,.025,.05,-1.55,.34,-.35,'#22262b',0,8);
  for(let i=0;i<3;i++)b.ring(.13-.012*i,.016,1.5,.2+i*.03,0,'#d9c69a',PI/2);
  if(o.vol===undefined){kist(b,-.55,.17,.12,.42);b.blok(.34,.24,.3,.55,.17,-.1,'#3a7fb5');}
  else{const n=aantal(6,o.vol),P=[[-.58,.14,0],[.55,.05,1],[-.1,-.12,2],[1.02,0,0],[-.34,.02,3],[.72,.02,3]];   // stapeltjes die boven de rand uitkomen
    for(let i=0;i<n;i++){const[x,z,t]=P[i];if(t===3)kist(b,x,.77,z,.36,'#c8955a');else{if(t!==0)b.blok(.36,.3,.5,x,.17,z,'#8f6132');else kist(b,x,.17,z,.4);if(t===1){b.blok(.38,.3,.5,x,.47,z,'#3a7fb5');b.blok(.39,.05,.51,x,.58,z,'#f4f1e7');}else if(t===2)b.blok(.4,.28,.46,x,.47,z,'#d9683a');else kist(b,x,.46,z,.4,i?'#c8955a':'#b98548');}}}
  return h;},
sloep(b,L,B,o,R){const k=L/10;
  const h=romp(b,{L,B,D:.75*k,T:.75*k,boeg:.42,vol:2.2,rake:L*.06,V0:.42*k,V1:.62*k,Vz:.3,ops:.35*k,hek:.9,hekW:.72,kleur:'#21506e',rand:'#21506e',onder:'#9c2f28',dek:'#9aa4a6',binnen:'#e6e9e6',boord:'#2a2e33',dik:.1*k,bulb:0});
  b.ring(.01,.01,0,0,0,'#222');
  const d=.75*k,x=1.1*k;b.rond(2.9*k,.85*k,2.3*k,.3*k,x,d,0,'#f6f5f0');
  {const s=new T.Shape();s.moveTo(-1.25*k,0);s.lineTo(1.4*k,0);s.lineTo(1.02*k,.82*k);s.lineTo(-1.1*k,.82*k);const g=new T.ExtrudeGeometry(s,{depth:2.1*k,bevelEnabled:false});g.translate(0,0,-1.05*k);b.zet(g,'#14283a','glas',b.op(x,d+.85*k,0));
  for(const q of[-1.05,0,1.05]){b.staaf([x+1.41*k,d+.85*k,q*k],[x+1.03*k,d+1.67*k,q*k],.09*k,'#f6f5f0');b.staaf([x-1.26*k,d+.85*k,q*k],[x-1.11*k,d+1.67*k,q*k],.09*k,'#f6f5f0');}for(const s2 of[1,-1])for(const q of[-.3,.5])b.staaf([x+q*k,d+.85*k,s2*1.055*k],[x+q*k,d+1.67*k,s2*1.055*k],.09*k,'#f6f5f0');}
  b.rond(2.75*k,.12*k,2.4*k,.25*k,x-.1*k,d+1.67*k,0,'#f0a437');b.blok(.5*k,.06*k,.9*k,x-.2*k,d+1.95*k,0,'#ffffff');b.buis(.05*k,.07*k,.25*k,x-.2*k,d+1.75*k,0,'#f6f5f0');b.buis(.03*k,.04*k,1.6*k,x-.8*k,d+1.78*k,0,'#e9ecea');b.bol(.07*k,x-.8*k,d+3.4*k,0,'#ffe9a8','licht');b.bol(.14*k,x+.5*k,d+1.9*k,.7*k,'#ffffff');
  for(const s of[1,-1]){b.ring(.2*k,.055*k,x-.3*k,d+.5*k,s*1.19*k,'#f2642a',0,0);hekje(b,[[3*k,h.top(.8),s*h.half(.8,1)*.9],[4.4*k,h.top(.94),s*.42*k]],.42*k,'#cfd6d6');for(const t of[.14,.36,.6]){const p=h.punt(t,.6*k,s);b.zet(new T.TorusGeometry(.24*k,.095*k,8,14),'#1b1e22','verf',b.op(p[0],p[1],p[2]+s*.08*k));}}
  b.buis(.07*k,.08*k,.7*k,-1.1*k,d,0,'#22262b');b.staaf([-1.1*k,d+.5*k,-.3*k],[-1.1*k,d+.5*k,.3*k],.08*k,'#22262b');
  for(const s of[1,-1]){b.rond(.62*k,.75*k,.5*k,.16*k,-L/2-.18*k,d+.3*k,s*.5*k,'#22272d','huid',.1*k);b.blok(.63*k,.09*k,.51*k,-L/2-.18*k,d+.5*k,s*.5*k,'#f0a437');b.blok(.25*k,1.5*k,.18*k,-L/2-.18*k,-.7*k,s*.5*k,'#22272d');}
  {const n=o.vol===undefined?4:aantal(6,o.vol);if(n>0)kist(b,-2.4*k,d,.6*k,1*k,'#c8955a');if(n>1)kist(b,-2.3*k,d,-.65*k,.95*k);if(n>2)kist(b,-3.5*k,d,-.1*k,.85*k);if(n>3)b.rond(.8*k,.55*k,.6*k,.1*k,-3.6*k,d,1*k,'#2f8f9d');if(n>4)kist(b,-2.35*k,d+.8*k,0,.95*k);if(n>5)kist(b,-3.45*k,d+.7*k,.1*k,.85*k,'#c8955a');}
  h.opdruk(letters(o.naam,'#f6f5f0'),.68,.86,.55,1.05);return h;},
visser(b,L,B,o,R){const k=L/18,K=B/5.5;   // de vrachtboot: stuurhut achteraan, ruim in het midden, laadmast vooraan
  const h=romp(b,{L,B,D:1.35*k,T:1.9*k,boeg:.36,vol:2.4,rake:L*.06,V0:.5*k,V1:1.1*k,Vz:.25,ops:1.3*k,opv:.55,opm:1.7,opa:.15*k,hek:.88,hekW:.62,kleur:'#1f6b52',rand:'#f6f5f0',streep:'#f0a437',onder:'#9c2f28',dek:'#8b7a63',binnen:'#f0efe8',boord:'#f6f5f0',dik:.12*k,bulb:0});
  const d=1.35*k,x=-5.7*k,g='#eda31d';
  b.rond(4.2*k,1.7*k,3.9*K,.45*k,x,d,0,'#f6f5f0');for(const s of[1,-1]){for(const q of[-1.1,.1])b.zet(new T.CircleGeometry(.24*k,14),'#14283a','glas',b.op(x+q*k,d+.95*k,s*1.955*K,0,s>0?0:PI,0));b.ring(.28*k,.08*k,x+1.35*k,d+.95*k,s*2*K,'#f2642a');}
  const y=d+1.7*k;b.rond(4.6*k,.1*k,4.2*K,.4*k,x,y,0,'#dfe3e1');
  {const w=3*K,s=new T.Shape(),X=x+.35*k;b.rond(2.8*k,.6*k,w,.3*k,X,y+.1*k,0,'#f6f5f0');s.moveTo(-1.3*k,0);s.lineTo(1.35*k,0);s.lineTo(1.65*k,.9*k);s.lineTo(-1.35*k,.9*k);const q=new T.ExtrudeGeometry(s,{depth:w*.98,bevelEnabled:false});q.translate(0,0,-w*.49);b.zet(q,'#14283a','glas',b.op(X,y+.7*k,0));
   for(const a of[-1,-.33,.33,1])b.staaf([X+1.36*k,y+.7*k,a*w*.49],[X+1.67*k,y+1.6*k,a*w*.49],.11*k,'#f6f5f0');for(const a of[1,-1])for(const c of[-1.3,-.2,.75])b.staaf([X+c*k,y+.7*k,a*w*.495],[X+c*k,y+1.6*k,a*w*.495],.12*k,'#f6f5f0');
   b.rond(3.7*k,.16*k,w*1.14,.35*k,X+.15*k,y+1.6*k,0,'#f0a437');b.blok(.16*k,.14*k,1.3*k,X,y+2.3*k,0,'#ffffff');b.buis(.06*k,.09*k,1.9*k,X-.5*k,y+1.76*k,0,'#f6f5f0',0,10);b.bol(.1*k,X-.5*k,y+3.7*k,0,'#ffe9a8','licht');b.buis(.05*k,.05*k,.6*k,X,y+1.76*k,0,'#f6f5f0');}
  b.rond(.75*k,1.5*k,.75*k,.2*k,x-1.7*k,y,1*K,'#1f6b52');b.blok(.77*k,.25*k,.77*k,x-1.7*k,y+1*k,1*K,'#f0a437');b.buis(.1*k,.1*k,.45*k,x-1.7*k,y+1.5*k,1*K,'#33383d');
  // ruim met luiken, en vooraan de koelkast van het koelruim
  const x0=-3.1*k,x1=3.9*k,n=5,l=(x1-x0)/n;b.blok(x1-x0,.7*k,3.5*K,(x0+x1)/2,d,0,'#d7dad4');for(let i=0;i<n;i++){b.blok(l*.95,.16*k,3.7*K,x0+l*(i+.5),d+.7*k,0,i%2?'#3f6f86':'#4a7d95');for(const s of[1,-1])b.blok(.12*k,.7*k,.1*k,x0+l*(i+.5),d,s*1.8*K,'#a9adaa');}
  const yd=h.dekY(h.tv(4.6*k));b.rond(1.15*k,1.05*k,2.3*K,.12*k,4.65*k,yd-.05*k,0,'#f4f8f9');b.blok(1.17*k,.2*k,2.32*K,4.65*k,yd+.6*k,0,'#2f86b8');for(const q of[-.5,.5])b.zet(new T.CircleGeometry(.26*k,14),'#33424e','verf',b.op(4.65*k-.585*k,yd+.42*k,q*K,0,-PI/2,0));
  // laadmast met giek boven het ruim
  const m=5.75*k,ym=h.dekY(h.tv(m));b.buis(.13*k,.19*k,5.6*k,m,ym,0,g,0,12);b.staaf([m,ym+5.1*k,-.8*K],[m,ym+5.1*k,.8*K],.14*k,g);b.staaf([m-.15*k,ym+1.25*k,0],[.6*k,d+5.2*k,0],.2*k,g,0,1);b.staaf([m,ym+5.5*k,0],[.6*k,d+5.2*k,0],.05*k,'#33383d');b.staaf([.6*k,d+5.2*k,0],[.6*k,d+3.5*k,0],.05*k,'#33383d');b.blok(.25*k,.35*k,.25*k,.6*k,d+3.2*k,0,'#33383d');for(const s of[1,-1])b.staaf([m,ym+5.3*k,0],[m+.9*k,h.top(h.tv(m+.9*k)),s*.9*K],.045*k,'#33383d');
  {const P=[],top=d+.87*k;for(let r=0;r<2;r++)for(let i=0;i<5;i++)for(const z of[-.92,.92])P.push([x0+l*(i+.5),top+r*.96*k,z*K,(i*3+r+(z>0?1:0))%4]);P.sort((a,c)=>a[1]-c[1]||abs(a[0]-.4*k)-abs(c[0]-.4*k));
    const N=o.vol===undefined?5:aantal(20,o.vol);for(let i=0;i<N;i++){const q=P[i];if(q[3]===2){b.blok(1.15*k,.9*k,1.1*k,q[0],q[1],q[2],'#f4f8f9');b.blok(1.17*k,.16*k,1.12*k,q[0],q[1]+.5*k,q[2],'#2f86b8');}else kist(b,q[0],q[1],q[2],1.15*k,['#b98548','#c8955a',0,'#ad7a3f'][q[3]]);}}
  for(const s of[1,-1])for(const t of[.16,.36,.56]){const p=h.punt(t,.55*k,s);b.zet(new T.TorusGeometry(.3*k,.12*k,8,14),'#1b1e22','verf',b.op(p[0],p[1],p[2]+s*.08*k));}
  voordek(b,h,L*.39,0,.9);reling(b,h,.62,.92,.5*k,'#eef0ee',6,.05*k);
  h.opdruk(letters(o.naam,'#f6f5f0'),.74,.9,.95,1.5);return h;},
kotter(b,L,B,o,R){   /* enkel nog als buur in de haven */const k=L/18,K=B/5.5;
  const h=romp(b,{L,B,D:1.35*k,T:1.9*k,boeg:.4,vol:2.25,rake:L*.07,V0:.85*k,V1:1.15*k,Vz:.25,ops:1.5*k,opv:.5,opm:1.7,opa:.25*k,hek:.86,hekW:.6,kleur:'#1f5f94',rand:'#f6f5f0',onder:'#9c2f28',dek:'#5f7f78',binnen:'#f0efe8',boord:'#f6f5f0',dik:.12*k,bulb:0});
  const d=1.35*k,x=2.9*k;
  b.rond(5*k,1.9*k,3.7*K,.5*k,x,d,0,'#f6f5f0');for(const s of[1,-1]){for(let i=0;i<3;i++)b.zet(new T.CircleGeometry(.24*k,14),'#14283a','glas',b.op(x-1.6*k+i*1.5*k,d+1.1*k,s*(1.855*K),0,s>0?0:PI,0));}b.zet(KUB,'#1f5f94','verf',b.op(x-2.51*k,d+.85*k,.7*K,0,0,0,.05,1.5*k,.8*K));
  const y=d+1.9*k;b.blok(4.9*k,.1*k,4*K,x,y,0,'#dfe3e1');
  {const w=3.1*K,s=new T.Shape();b.rond(3.3*k,.75*k,w,.35*k,x+.3*k,y+.1*k,0,'#f6f5f0');s.moveTo(-1.5*k,0);s.lineTo(1.6*k,0);s.lineTo(1.95*k,.85*k);s.lineTo(-1.5*k,.85*k);const g=new T.ExtrudeGeometry(s,{depth:w*.98,bevelEnabled:false});g.translate(0,0,-w*.49);b.zet(g,'#14283a','glas',b.op(x+.3*k,y+.85*k,0));
   for(const q of[-1,-.5,0,.5,1])b.staaf([x+1.92*k,y+.85*k,q*w*.49],[x+2.27*k,y+1.7*k,q*w*.49],.11*k,'#f6f5f0');for(const q of[1,-1])for(const a of[-1.4,-.3,.8])b.staaf([x+a*k,y+.85*k,q*w*.495],[x+a*k,y+1.7*k,q*w*.495],.11*k,'#f6f5f0');b.rond(4.1*k,.16*k,w*1.12,.4*k,x+.45*k,y+1.7*k,0,'#f6f5f0');}
  const t=y+1.86*k,m=x-.6*k;b.buis(.09*k,.14*k,2.6*k,m,t,0,'#eda31d',0,10);b.blok(.16*k,.16*k,1.5*k,m+.3*k,t+1.1*k,0,'#ffffff');b.staaf([m,t+1.7*k,-.8*k],[m,t+1.7*k,.8*k],.08*k,'#eda31d');b.bol(.28*k,m+1.5*k,t+.3*k,.8*K,'#ffffff');b.bol(.2*k,m+1.6*k,t+.22*k,-.8*K,'#ffffff');for(const q of[-.8,.8])b.bol(.1*k,m,t+1.85*k,q*k,'#ffe9a8','licht');
  b.rond(.8*k,1.5*k,.8*k,.25*k,x-1.9*k,y,-1*K,'#1f5f94');b.buis(.1*k,.1*k,.5*k,x-1.9*k,y+1.5*k,-1*K,'#33383d');
  // portaal en gieken met netten
  const g='#eda31d',gx=-1.2*k;for(const s of[1,-1]){b.staaf([gx,d,s*1.9*K],[gx,d+5.6*k,s*1*K],.24*k,g,0,1);b.staaf([gx+.1*k,d+1.1*k,s*1.95*K],[gx-1.3*k,d+5.3*k,s*4.6*K],.2*k,g,0,1);b.staaf([gx,d+5.6*k,s*.8*K],[gx-1.3*k,d+5.3*k,s*4.6*K],.045*k,'#33383d');
    const p=[gx-1.3*k,d+5.3*k,s*4.6*K];b.staaf(p,[p[0]-.1*k,p[1]-1.6*k,p[2]],.05*k,'#33383d');b.staaf([p[0]-1.1*k,p[1]-1.7*k,p[2]],[p[0]+1*k,p[1]-1.7*k,p[2]],.16*k,'#8b9197','metaal',1);
    for(let i=0;i<7;i++){const a=i/7*PI*2;b.staaf([p[0]+cos(a)*.85*k,p[1]-1.75*k,p[2]+sin(a)*.2*k],[p[0]+cos(a+.5)*.16*k,p[1]-4.1*k,p[2]+sin(a+.5)*.12*k],.05*k,i%2?'#2f8a66':'#3da07a');}b.bol(.24*k,p[0],p[1]-4.2*k,p[2],'#2f8a66',0,1,1.5,1);}
  b.staaf([gx,d+5.6*k,-1.1*K],[gx,d+5.6*k,1.1*K],.26*k,g,0,1);b.staaf([gx,d+5.6*k,0],[m,t+2*k,0],.05*k,'#33383d');
  const ht=-L/2+1.5*k;for(const s of[1,-1]){b.staaf([ht,d,s*1.7*K],[ht-.3*k,d+3*k,s*1.5*K],.2*k,g,0,1);b.blok(.25*k,1.2*k,.16*k,-5*k,d,s*1.35*K,'#8b9197');}b.staaf([ht-.3*k,d+3*k,-1.6*K],[ht-.3*k,d+3*k,1.6*K],.22*k,g,0,1);
  b.zet(new T.CylinderGeometry(.62*k,.62*k,2.2*K,16),'#2f8a66','verf',b.op(-5*k,d+1*k,0,PI/2,0,0));for(const s of[1,-1])b.zet(new T.CylinderGeometry(.95*k,.95*k,.1*k,18),'#eda31d','verf',b.op(-5*k,d+1*k,s*1.15*K,PI/2,0,0));
  if(o.vol!==undefined)for(let i=0;i<aantal(20,o.vol);i++){const q=[1,2,0,3][(i/5)|0],r=i%5,X=(q<2?-2.35:-3.35)*k,Z=(q%2?1:-1)*.85*K;b.blok(.92*k,.42*k,1.3*k,X,d+r*.46*k,Z,(q+r)%2?'#f08a2e':'#2f7fb8');b.blok(.8*k,.06*k,1.15*k,X,d+(r*.46+.4)*k,Z,'#dfe9ee');}
  const bakken=o.vol===undefined?9:0;for(let i=0;i<(o.vol===undefined?9:3);i++){const q=i%3,r=(i/3)|0;b.blok(.85*k,.4*k,.6*k,-2.9*k-(r<2?q*.9:q*.9)*k,d+(r===2?.42*k:0),(r%2?-1:1)*1.5*K,['#2f7fb8','#f08a2e','#2f7fb8'][q]);if(i<bakken)b.blok(.72*k,.05*k,.48*k,-2.9*k-q*.9*k,d+(r===2?.8*k:.38*k),(r%2?-1:1)*1.5*K,'#dfe9ee');}
  voordek(b,h,L*.36,0,.9);for(const s of[1,-1])b.ring(.28*k,.08*k,x+.6*k,d+1.1*k+0*s,s*1.9*K,'#f2642a');reling(b,h,.56,.9,.5*k,'#eef0ee',7,.05*k);
  h.opdruk(letters(o.naam,'#f6f5f0'),.74,.9,.95,1.5);h.opdruk(letters('Z 27','#f6f5f0',800),.18,.33,.55,1.2);return h;},
kust(b,L,B,o,R){const k=L/82,K=B/12.5;
  const h=romp(b,{L,B,D:3.1*k,T:4.6*k,boeg:.17,vol:2.4,rake:3.4*k,V0:.05*k,V1:1.3*k,ops:2.2*k,opv:.86,opm:.7,opa:0,hek:.93,kleur:'#c23b2b',rand:'#f6f5f0',streep:'#f6f5f0',dek:'#7f8a8c',boord:'#f6f5f0'});
  const d=3.1*k,w=dekhuis(b,-L*.385,d,{dx:10*k,br:10.6*K,lagen:3,h:2.5*k,vleugel:B*1.01,trap:1*k,dak:'#eceeea'});
  schoorsteen(b,-L*.452,d+5*k,0,2.8*k,5.6*k,3.4*K,'#c23b2b');redding(b,-L*.47,d+4.2*k,-3.9*K,4.6*k,.5);
  // lang ruim met luiken en een rijdende portaalkraan erover
  const x0=-L*.3,x1=L*.33;b.blok(x1-x0,1.7*k,9.6*K,(x0+x1)/2,d,0,'#c9ccc8');const n=10,los=HOOP[o.lading]&&o.vol>0?gevuld(n,o.vol):{};for(let i=0;i<n;i++){const l=(x1-x0)/n;if(los[i]){hoop(b,x0+l*(i+.5),d+1.1*k,l,9*K,2*k,o.lading);continue;}b.blok(l*.96,.5*k,10*K,x0+l*(i+.5),d+1.7*k,0,i%2?'#3f6f86':'#4a7d95');b.blok(l*.1,.14*k,9*K,x0+l*(i+.5),d+2.2*k,0,'#34596c');for(const s of[1,-1])b.blok(.25*k,1.7*k,.25*k,x0+l*(i+.5),d,s*4.95*K,'#a9adaa');}
  for(const s of[1,-1])for(const q of[-1.6,1.6])b.blok(.5*k,3.7*k,.5*k,L*.07+q*k,d,s*5.45*K,'#eda31d');for(const q of[-1.6,1.6])b.blok(.7*k,.7*k,11.4*K,L*.07+q*k,d+3.5*k,0,'#eda31d');for(const s of[1,-1])b.blok(4*k,.5*k,.5*k,L*.07,d+3.7*k,s*5.45*K,'#eda31d');b.blok(2*k,1.1*k,1.6*K,L*.07,d+4.1*k,4*K,'#eceeea');
  if(!HOOP[o.lading]){const P=[];for(let i=0;i<9;i++){const x=L*(-.245+.06*(i<5?i:i+1.6));if(abs(x-L*.07)<4*k||x>L*.31)continue;for(const z of[-3,0,3])if(R()<.9)P.push([x+R(-.3,.3)*k,d+2.22*k,z*K,['#b98548','#c8955a','#ad7a3f'][Math.floor(R(3))]]);}
    if(o.vol!==undefined)P.slice().forEach((q,i)=>P.push([q[0],q[1]+1.95*k,q[2],P[(i*5+2)%P.length][3]]));   // een tweede laag als ze echt vol is
    for(const q of(o.vol===undefined?P:deel(P,o.vol,L,12*k)))kist(b,q[0],q[1],q[2],2.4*k,q[3]);}
  voordek(b,h,L*.415,7*k);reling(b,h,.01,.8,1.1*k);bolders(b,h,[.03,.5,.78],.35*k);h.opdruk(letters(o.naam,'#f6f5f0'),.845,.935,.95,1.35);return h;},
binnen(b,L,B,o,R){const k=B/11.4,d=1.7*k,sp=o.soort==='spits';
  const h=romp(b,{L,B,D:d,T:2.6*k,boeg:.075,vol:2.6,rondB:.5,rake:2.4*k,V0:.06*k,V1:.9*k,ops:1*k,opv:.9,opm:1,hek:.8,hekW:.6,kleur:sp?'#1f5a41':'#1e2a38',rand:'#f6f5f0',streep:sp?'#f6f5f0':'#f0a437',onder:'#1b1e22',dek:sp?'#6d777b':'#8a4438',boord:'#f6f5f0',bulb:0,snij:.03});
  const a=-L/2;   // achteraan: woning, stuurhut, auto
  b.rond(11*k,2.3*k,9.2*k,1*k,a+11.5*k,d,0,'#f6f5f0');b.rond(11.5*k,.18*k,9.7*k,1*k,a+11.5*k,d+2.3*k,0,'#dfe3e1');for(const s of[1,-1])for(let i=0;i<5;i++)b.ruit(1.25*k,.85*k,a+7.6*k+i*2*k,d+1.45*k,s*4.63*k,s>0?'z+':'z-');for(let i=0;i<4;i++)b.ruit(1.2*k,.85*k,a+17.03*k,d+1.45*k,(-3+i*2)*k,'x+');
  const y=d+2.48*k,x=a+14.2*k,w=5*k;b.rond(4.2*k,1.1*k,w,.5*k,x,y,0,'#f6f5f0');{const s=new T.Shape();s.moveTo(-1.9*k,0);s.lineTo(2*k,0);s.lineTo(2.4*k,1.3*k);s.lineTo(-2.2*k,1.3*k);const g=new T.ExtrudeGeometry(s,{depth:w*.97,bevelEnabled:false});g.translate(0,0,-w*.485);b.zet(g,'#14283a','glas',b.op(x,y+1.1*k,0));}
  for(const q of[-1,-.33,.33,1]){b.staaf([x+2.02*k,y+1.1*k,q*w*.485],[x+2.42*k,y+2.4*k,q*w*.485],.13*k,'#f6f5f0');b.staaf([x-1.92*k,y+1.1*k,q*w*.485],[x-2.22*k,y+2.4*k,q*w*.485],.13*k,'#f6f5f0');}for(const s of[1,-1])for(const q of[-.7,.7])b.staaf([x+q*k,y+1.1*k,s*w*.49],[x+q*k,y+2.4*k,s*w*.49],.13*k,'#f6f5f0');
  b.rond(5.5*k,.2*k,w*1.14,.6*k,x+.1*k,y+2.4*k,0,'#f6f5f0');b.blok(.25*k,.2*k,2.2*k,x+.6*k,y+3.3*k,0,'#ffffff');b.buis(.09*k,.13*k,.8*k,x+.6*k,y+2.6*k,0,'#eceeea');b.buis(.05*k,.07*k,3*k,x-1.2*k,y+2.6*k,0,'#eceeea');b.bol(.3*k,x-1*k,y+2.9*k,1.4*k,'#ffffff');
  for(const s of[1,-1])b.buis(.3*k,.34*k,1.6*k,a+4.8*k,d+1*k,s*2.8*k,'#8b9197','metaal');
  if(sp){b.rond(4.4*k,.9*k,1.9*k,.7*k,a+9*k,y+.2*k,-1.6*k,'#2b6ca3');b.rond(3.8*k,.1*k,1.4*k,.5*k,a+9*k,y+1.1*k,-1.6*k,'#e9dcc0');}else autootje(b,a+8.4*k,y,-2.1*k,'#c8352c',k,0);b.staaf([a+7.2*k,y,2.6*k],[a+7.2*k,y+1.6*k,2.6*k],.35*k,'#eda31d');b.staaf([a+7.2*k,y+1.5*k,2.6*k],[a+11.8*k,y+1.9*k,2.6*k],.25*k,'#eda31d');
  hekje(b,[[a+6.2*k,y,-4.6*k],[a+11.8*k,y,-4.6*k]],.9*k);hekje(b,[[a+6.2*k,y,4.6*k],[a+11.8*k,y,4.6*k]],.9*k);
  const x0=a+19.5*k,x1=L/2-10.5*k,n=sp?7:12,l=(x1-x0)/n;b.blok(x1-x0,1.25*k,9.3*k,(x0+x1)/2,d,0,'#b8c0c4');const los=o.vol>0?gevuld(n,o.vol):{};for(let i=0;i<n;i++){const q=i%2;if(los[i]){if(HOOP[o.lading])hoop(b,x0+l*(i+.5),d+1*k,l,8.6*k,1.9*k,o.lading);else{b.blok(l,.1*k,9*k,x0+l*(i+.5),d+1.2*k,0,'#5d656b');for(const a of[-.25,.25])for(const c of[-1,0,1])kist(b,x0+l*(i+.5+a),d+1.3*k,c*2.9*k,2.5*k,['#b98548','#c8955a','#ad7a3f'][(i*3+c+(a>0?2:1))%3]);}continue;}b.zet(boogluik(l*(q?.99:1.03),9.5*k,.85*k),sp?(q?'#c99a5e':'#b9874b'):q?'#dfe5e7':'#cdd5d8',sp?'verf':'metaal',b.op(x0+l*(i+.5),d+(q?1.25:1.35)*k,0));}
  for(const s of[1,-1])for(let i=0;i<=n*2;i++)b.blok(.14*k,1.2*k,.16*k,x0+(x1-x0)*i/n/2,d,s*4.7*k,'#98a1a5');
  const v=L/2-5.5*k,dv=h.dekY(h.tv(v));b.rond(2.6*k,1*k,3*k,.4*k,v-1.5*k,dv-.4*k,0,'#f6f5f0');voordek(b,h,v+1.6*k,0,0);b.buis(.06*k,.1*k,4.6*k,v-1.5*k,dv,0,'#f6f5f0');b.zet(KUB,'#1f4fa0','verf',b.op(v-1.5*k-.7*k,dv+4*k,0,0,0,0,1.3*k,.8*k,.05*k));
  reling(b,h,.02,.13,.9*k);bolders(b,h,[.05,.5,.9],.28*k);h.opdruk(letters(o.naam,'#f6f5f0'),.9,.962,.5,1.1);return h;},
spits(b,L,B,o,R){return WERF.binnen(b,L,B,Object.assign({},o,{soort:'spits'}),R);},
koel(b,L,B,o,R){const k=L/140,K=B/21;
  const h=romp(b,{L,B,D:6.6*k,T:7.2*k,boeg:.34,vol:2,rake:7.5*k,V0:.05*k,V1:1.6*k,ops:3.4*k,opv:.66,opm:1.6,opa:.6*k,hek:.88,hekW:.42,kleur:'#f4f4ef',rand:'#0f7c86',streep:'#0f7c86',onder:'#1d6b78',dek:'#3f7f74',boord:'#f6f5f0'});
  const d=6.6*k;dekhuis(b,-L*.31,d,{dx:12*k,br:17.5*K,lagen:4,h:2.8*k,vleugel:B*1.02,trap:.8*k});schoorsteen(b,-L*.385,d+5*k,0,5*k,10*k,5.4*K,'#0f7c86');for(const s of[1,-1])redding(b,-L*.385,d+4.2*k,s*6.9*K,7*k);b.blok(9*k,3*k,16*K,-L*.39,d,0,'#f6f5f0');
  const X=[-.19,-.055,.08,.205];X.forEach((q,i)=>{const br=(i===3?10.5:13.5)*K,y=h.dekY(h.tv(q*L));luik(b,q*L,y-.1*k,13.5*k,br,2.3*k,'#e9efed','#0f7c86',4);if(i<3)for(const s of[-1,0,1])b.los.stapel=(b.los.stapel||[]).concat([[q*L,y+2.4*k+1.45*k,s*3*K,12*k,2.9*k,2.7*K,['#eef1f0','#dfe6e8','#f4f4ef'][s+1]]]);});
  [-.252,-.122,.013,.145].forEach((q,i)=>{for(const s of[1,-1])kraan(b,q*L,h.dekY(h.tv(q*L)),s*1.9*K,{h:13*k,len:13.5*k,a:s*.06,k:'#f4f4ef',op:.1,voet:'#dfe6e3'});});
  if(b.los.stapel){const S=b.los.stapel;delete b.los.stapel;if(o.vol!==undefined)S.slice().forEach(q=>S.push([q[0],q[1]+2.95*k].concat(q.slice(2))));stapels(b,o.vol===undefined?S:deel(S,o.vol,L,22*k),R);}
  voordek(b,h,L*.39,9*k);reling(b,h,.01,.62,1.2*k);bolders(b,h,[.03,.3,.62],.5*k);h.opdruk(letters(o.naam,'#0f4f5a'),.83,.935,1,1.28);h.opdruk(letters('SCHELDE KOELVRACHT','#0f7c86',800),.34,.62,.3,.72);return h;},
bulk(b,L,B,o,R){const k=L/180,K=B/30,d=7*k;
  const h=romp(b,{L,B,D:d,T:10*k,boeg:.13,vol:2.5,rake:3.6*k,V0:.05*k,V1:1.5*k,ops:2.6*k,opv:.9,opm:.6,hek:.9,kleur:'#23466b',rand:'#23466b',streep:'#f6f5f0',dek:'#9a4a3a',boord:'#f6f5f0',bulb:2.5*k});
  dekhuis(b,-L*.415,d,{dx:12*k,br:24*K,lagen:5,h:2.9*k,vleugel:B*1.02,trap:.5*k});schoorsteen(b,-L*.47,d+6*k,0,6*k,12*k,8*K,'#d9772b');b.blok(7*k,6*k,16*K,-L*.465,d,0,'#f6f5f0');redding(b,-L*.487,d+8.4*k,-8.6*K,8*k,.62);
  const los=o.vol>0?gevuld(5,o.vol):{};for(let i=0;i<5;i++){const x=L*(-.283+i*.15),l=17.5*k,z=los[i]?10.4:4.3;b.blok(l,1.9*k,17*K,x,d,0,'#8a4033');if(los[i]&&HOOP[o.lading])hoop(b,x,d+1.3*k,l*.95,16*K,4.8*k,o.lading);else if(los[i])for(const q of[-1,0,1])for(const z of[-1.5,-.5,.5,1.5]){const M=b.op(x+q*5.4*k,d+3.4*k,z*4*K,PI/2,0,0);b.zet(new T.CylinderGeometry(2.3*k,2.3*k,3.5*K,18),'#9aa6b0','metaal',M);b.zet(new T.CylinderGeometry(.9*k,.9*k,3.56*K,12),'#2b3036','verf',M);}for(const s of[1,-1]){b.blok(l*1.03,.75*k,(los[i]?5:8.5)*K,x,d+1.9*k,s*z*K,'#b9604a');for(let j=0;j<5;j++)b.blok(.3*k,.28*k,(los[i]?5:8.5)*K,x-l*.42+l*.84*j/4,d+2.65*k,s*z*K,'#a35140');}for(const s of[1,-1])for(const q of[-.5,.5]){b.blok(.5*k,1.3*k,8.6*K,x+q*l*.8,d+.6*k,s*13*K*.99,'#8a4033');}}
  for(let i=0;i<4;i++)kraan(b,L*(-.208+i*.15),d,0,{h:20*k,len:22*k,a:i%2?PI-.03:.03,k:'#eda31d',op:.13,voet:'#eceeea'});
  for(const s of[1,-1]){b.staaf([-L*.36,d+.7*k,s*B*.4],[L*.38,d+.7*k,s*B*.4],.45*k,'#c9cdca',0,1);for(let i=0;i<7;i++)b.buis(.5*k,.5*k,1.4*k,L*(-.33+i*.1),d,s*B*.43,'#eceeea',0,8);}
  voordek(b,h,L*.435,10*k);reling(b,h,.01,.86,1.3*k);bolders(b,h,[.03,.3,.6,.85],.55*k);h.opdruk(letters(o.naam,'#f6f5f0'),.885,.958,.85,1.2);return h;},
tanker(b,L,B,o,R){const k=L/183,K=B/32,d=6.6*k,af=o.soort==='aframax',N=af?9:7,balk=af?'#3d6b52':'#8d3a30',pijp=af?'#23466b':'#1f7a5c';
  const h=romp(b,{L,B,D:d,T:10.5*k,boeg:.13,vol:2.6,rake:3.2*k,V0:.05*k,V1:1.4*k,ops:2.4*k,opv:.9,opm:.6,hek:.9,kleur:af?'#a8392a':'#22272e',rand:af?'#a8392a':'#22272e',streep:'#f6f5f0',dek:af?'#4f8465':'#a4453a',boord:'#eda31d',bulb:2.6*k});
  dekhuis(b,-L*.405,d,{dx:12*k,br:22*K,lagen:5,h:2.9*k,vleugel:B*1.02,trap:.4*k});b.blok(9*k,7*k,15*K,-L*.462,d,0,'#f6f5f0');schoorsteen(b,-L*.465,d+6.6*k,0,6.4*k,11*k,8*K,pijp);redding(b,-L*.487,d+8.4*k,9*K,8*k,.62);
  const x0=-L*.35,x1=L*.4,P='#d7dcdc';for(const[z,q]of[[-2.6,.45],[-1.5,.45],[-.4,.55],[1.6,.4],[2.5,.4]])b.staaf([x0,d+1.5*k,z*K],[x1,d+1.5*k,z*K],q*2*k,P,'metaal',1);
  // loopbrug in het midden
  b.blok(x1-x0,.25*k,1.5*K,(x0+x1)/2,d+2.6*k,4.2*K,'#7fb0a0');hekje(b,[[x0,d+2.85*k,3.5*K],[x1,d+2.85*k,3.5*K]],1.2*k,'#eda31d');hekje(b,[[x0,d+2.85*k,4.95*K],[x1,d+2.85*k,4.95*K]],1.2*k,'#eda31d');
  for(let i=0;i<=13;i++){const x=meng(x0,x1,i/13);b.blok(.6*k,1.2*k,9.5*K,x,d,1*K,balk);}
  const los=o.vol>0?gevuld(N,o.vol):{};for(let i=0;i<N;i++){const x=L*(-.29+i*.63/(N-1));if(los[i])for(const s of[1,-1]){b.buis(4*k,4*k,1.5*k,x,d,s*9.4*K,'#eceeea',0,22);b.buis(3.5*k,3.5*k,.1*k,x,d+1.5*k,s*9.4*K,(HOOP[o.lading]||HOOP.olie)[0],'huid',22);}b.blok(.5*k,.9*k,B*.94,x+L*.05,d,0,balk);for(const s of[1,-1]){const z=s*9*K;if(!los[i])b.buis(1.25*k,1.25*k,1.7*k,x,d,z,'#eceeea',0,14);if(!los[i])b.buis(1.45*k,1.45*k,.3*k,x,d+1.7*k,z,pijp,0,14);b.staaf([x,d+.9*k,z],[x,d+1.3*k,s*3*K],.5*k,P,'metaal',1);b.buis(.3*k,.4*k,3.2*k,x+3.4*k,d,s*12*K,'#eceeea',0,8);b.bol(.55*k,x+3.4*k,d+3.3*k,s*12*K,pijp);}}
  // aansluitingen midscheeps en slangenkraan
  for(let i=0;i<6;i++){const x=(-5.5+i*2.2)*k;b.staaf([x,d+2*k,-B*.42],[x,d+2*k,B*.42],.75*k,['#c8352c','#e0b23c','#c8352c','#e0b23c','#3a7fb5','#c8352c'][i],0,1);for(const s of[1,-1]){b.zet(new T.CylinderGeometry(.75*k,.75*k,.35*k,12),'#33383d','verf',b.op(x,d+2*k,s*B*.42,PI/2,0,0));b.blok(.35*k,2*k,.35*k,x,d,s*B*.38,balk);}}for(const s of[1,-1])b.blok(15*k,.5*k,3*K,0,d+.3*k,s*B*.42,'#5d656b');
  kraan(b,10*k,d,0,{h:13*k,len:13*k,a:PI-.25,k:'#eda31d',op:.06,voet:'#eceeea'});
  voordek(b,h,L*.437,9*k);reling(b,h,.01,.86,1.3*k);bolders(b,h,[.03,.28,.6,.85],.55*k);h.opdruk(letters(o.naam,'#f6f5f0'),.885,.958,.85,1.2);if(af)h.opdruk(letters('SCHELDE TANKERS','#f6f5f0',800),.36,.68,.3,.8);return h;},
gas(b,L,B,o,R){const k=L/290,K=B/46,d=11*k,P='#dfe4e4';
  const h=romp(b,{L,B,D:d,T:15*k,boeg:.15,vol:2.5,rake:7*k,V0:.05*k,V1:2.4*k,ops:3.5*k,opv:.88,opm:.7,hek:.9,kleur:'#1f6b5c',rand:'#1f6b5c',streep:'#f6f5f0',dek:'#8f4438',boord:'#f6f5f0',bulb:3.6*k});
  dekhuis(b,-L*.395,d,{dx:17*k,br:31*K,lagen:8,h:3.3*k,vleugel:B*1.02,trap:.4*k});b.blok(15*k,9*k,22*K,-L*.457,d,0,'#f6f5f0');schoorsteen(b,-L*.462,d+8.6*k,0,9*k,17*k,10*K,'#e8951c');redding(b,-L*.487,d+10.4*k,12*K,10*k,.62);
  // vier bollen: oranje als er gas in zit, lichtgrijs als ze leeg zijn
  const r=19.2*K,los=o.vol===undefined?{0:1,1:1,2:1,3:1}:o.vol>0?gevuld(4,o.vol):{};for(let i=0;i<4;i++){const x=L*(-.258+i*.163),c=los[i]?'#eda31d':P,y=d+3.4*k;b.buis(r*1.03,r*1.06,5.4*k,x,d-1*k,0,'#f6f5f0',0,40);b.zet(new T.SphereGeometry(r,40,20,0,6.2832,0,1.72),c,'huid',b.op(x,y,0));b.buis(r*.2,r*.24,2.2*k,x,y+r*.965,0,'#f6f5f0',0,18);b.zet(new T.TorusGeometry(r*.86,.3*k,8,40),los[i]?'#c9801a':'#b4bcbe','verf',b.op(x,y+r*.51,0,PI/2,0,0));}
  // loopbrug en leidingen over de bollen, met steunen ertussen
  const x0=-L*.35,x1=L*.33,yb=d+3.4*k+r*1.07;b.blok(x1-x0,.5*k,3*K,(x0+x1)/2,yb,0,'#7fb0a0');for(const s of[1,-1]){hekje(b,[[x0,yb+.5*k,s*1.5*K],[x1,yb+.5*k,s*1.5*K]],1.6*k,'#f6f5f0');b.staaf([x0,yb+.9*k,s*2.6*K],[x1,yb+.9*k,s*2.6*K],1*k,'#c9d0d2','metaal',1);}for(let i=0;i<5;i++){const x=L*(-.34+i*.163);for(const s of[1,-1])b.staaf([x,d,s*7*K],[x,yb,s*1.6*K],.9*k,'#f6f5f0');}
  for(let i=0;i<5;i++){const x=(3-5*i*.0+(i-2)*3)*k+L*-.013;b.staaf([x,d+3.2*k,-B*.44],[x,d+3.2*k,B*.44],1*k,i===2?'#3a7fb5':'#c9d0d2',0,1);}for(const s of[1,-1]){b.blok(20*k,1*k,3*K,L*-.01,d+.4*k,s*B*.44,'#5d656b');b.staaf([-L*.34,d+1.4*k,s*B*.46],[L*.36,d+1.4*k,s*B*.46],.6*k,'#e0b23c',0,1);}
  voordek(b,h,L*.435,13*k);reling(b,h,.01,.86,1.6*k);bolders(b,h,[.03,.28,.6,.85],.7*k);h.opdruk(letters(o.naam,'#f6f5f0'),.885,.958,.85,1.2);h.opdruk(letters('SCHELDE LNG','#f6f5f0',800),.38,.66,.25,.78);return h;},
aframax(b,L,B,o,R){return WERF.tanker(b,L,B,Object.assign({},o,{soort:'aframax'}),R);},
feeder(b,L,B,o,R){const k=L/140,K=B/22,d=6.4*k;
  const h=romp(b,{L,B,D:d,T:8.5*k,boeg:.24,vol:2.1,rake:6*k,V0:.05*k,V1:1.8*k,ops:2.8*k,opv:.82,opm:1,hek:.94,hekW:.4,kleur:'#d9701f',rand:'#d9701f',streep:'#f6f5f0',dek:'#7d4038',boord:'#f6f5f0',bulb:2.2*k});
  const hx=-L*.375;dekhuis(b,hx,d,{dx:10*k,br:18*K,lagen:6,h:2.8*k,vleugel:B*1.03,trap:0,bb:.8});b.blok(6*k,6*k,13*K,hx-8*k,d,0,'#eceeea');schoorsteen(b,hx-8.5*k,d+5*k,0,5*k,14*k,6*K,'#23466b');for(const s of[1,-1])redding(b,hx-8*k,d+6.2*k,s*8.4*K,6.5*k);
  // enkele grote containers in plaats van veel kleine: zo zie je dat dit schip klein is
  const S=[],cl=12.2*k,ch=2.7*k,cb=2.62*K;for(let i=0;i<7;i++){const x=hx+13.5*k+i*13.4*k+(i>1?2*k:0)+(i>4?2*k:0),n=i<6?8:6,hoog=i<6?4:3,y=max(d,h.dekY(h.tv(x+cl*.5)))+1.4*k;b.blok(cl,1.2*k,n*cb+.5*K,x,y-1.2*k,0,'#6d7478');
    for(let q=0;q<n;q++){const hh=hoog-(R()<.35?1:0);for(let j=0;j<hh;j++)S.push([x,y+ch*(j+.5),(q-(n-1)/2)*cb,cl*.985,ch*.965,cb*.955]);}}
  stapels(b,o.vol===undefined?S:deel(S,o.vol,L,d+4*ch),R);
  for(const i of[1,4])kraan(b,hx+13.5*k+(i+.5)*13.4*k+(i>1?3*k:1*k),d,-B*.44,{h:24*k,len:24*k,a:i===1?.04:PI-.04,k:'#f4f4ef',op:.1,voet:'#f4f4ef'});
  voordek(b,h,L*.425,9*k,.94);reling(b,h,.01,.72,1.3*k);bolders(b,h,[.02,.4,.7],.5*k);h.opdruk(letters(o.naam,'#f6f5f0'),.87,.95,.95,1.25);h.opdruk(letters('SCHELDE LIJN','#f6f5f0',800),.36,.66,.28,.78);return h;},
container(b,L,B,o,R){const k=L/222,K=B/30,d=8.6*k;
  const h=romp(b,{L,B,D:d,T:11*k,boeg:.25,vol:2.1,rake:8*k,V0:.05*k,V1:2*k,ops:3*k,opv:.84,opm:1,hek:.96,hekW:.4,kleur:'#1d4f8c',rand:'#1d4f8c',streep:'#f6f5f0',dek:'#7d4038',boord:'#f6f5f0',bulb:2.9*k});
  const hx=-L*.285;dekhuis(b,hx,d,{dx:12*k,br:25*K,lagen:7,h:2.9*k,vleugel:B*1.03,trap:0,bb:.8});schoorsteen(b,hx-10.5*k,d+4*k,0,6*k,21*k,10*K,'#1d4f8c');b.blok(7*k,7*k,18*K,hx-10.2*k,d,0,'#eceeea');for(const s of[1,-1])redding(b,hx-9*k,d+7*k,s*11.5*K,8*k);
  const S=[],cl=12.9*k,ch=2.75*k,cb=2.62*K,zet=(x,n,hoog)=>{const y=max(d,h.dekY(h.tv(x+cl*.5)))+1.5*k;b.blok(cl,1.2*k,n*cb+.6*K,x,y-1.3*k,0,'#6d7478');for(let i=0;i<n;i++){const hh=max(1,hoog-(R()<.3?1:0)-(R()<.08?1:0));for(let j=0;j<hh;j++)S.push([x,y+ch*(j+.5),(i-(n-1)/2)*cb,cl*.985,ch*.965,cb*.955]);}
    for(const s of[1,-1]){b.blok(.5*k,2.2*ch,.5*K,x+cl/2+.55*k,y-.1*k,s*(n/2*cb+.2*K),'#9aa2a6');}for(const q of[1,2])b.blok(.7*k,.22*k,n*cb+.6*K,x+cl/2+.55*k,y+ch*q*1.05,0,'#9aa2a6');};
  zet(-L/2+8.3*k,10,4);zet(-L/2+22.6*k,10,4);
  for(let i=0;i<9;i++){const x=hx+14.3*k+i*14.2*k;zet(x,i<7?10:i===7?8:6,i<7?5:i===7?4:3);}
  stapels(b,o.vol===undefined?S:deel(S,o.vol,L,d+6*ch),R);voordek(b,h,L*.45,11*k,.94);reling(b,h,.01,.72,1.4*k);bolders(b,h,[.02,.4,.72],.6*k);h.opdruk(letters(o.naam,'#f6f5f0'),.885,.96,.98,1.25);h.opdruk(letters('SCHELDE LIJN','#f6f5f0',800),.4,.68,.28,.82);return h;},
auto(b,L,B,o,R){const k=L/200,K=B/35,d=8*k,H=19*k;
  const h=romp(b,{L,B,D:d,T:9.5*k,boeg:.16,vol:2.5,rake:2.5*k,V0:0,V1:0,ops:0,hek:.97,hekW:.5,kleur:'#16324f',rand:'#16324f',streep:'#f0a437',dek:'#dfe3e1',boord:'#f0a437',bulb:2.6*k});
  // de gesloten garage volgt de vorm van de romp, met een ronde, aflopende neus
  const ts=[],n=46;for(let i=0;i<=n;i++){const u=i/n;ts.push(u<.5?.5*pow(u*2,1.2):1-.5*pow((1-u)*2,1.9));}
  const RY=[0,.1,.35,.62,.8,.9,.96,1],W='#f4f4ef',P=[],I=[],J=RY.length*2+1;
  const pt=(t,f,s)=>{const neus=zacht((f-.3)/.7)*13*k,a=-L/2+.02*L*0,e=L/2-.6*k-neus,x=a+(e-a)*t,kim=f>.9?pow(1-pow((f-.9)/.1,2.2),.45):1,sl=klem((t-.84)/.16,0,1),hw=pow(1-pow(sl,2.5),.6)*B/2;return[x,d+H*f,s*max(0,hw-(1-kim)*1.7*k)];};
  for(const t of ts){for(let j=0;j<RY.length;j++){const p=pt(t,RY[j],-1);P.push(...p);}const c=pt(t,1,0);P.push(c[0],c[1]+.25*k,0);for(let j=RY.length-1;j>=0;j--)P.push(...pt(t,RY[j],1));}
  for(let i=0;i<n;i++)for(let j=0;j<J-1;j++){const a=i*J+j,c=a+J;I.push(a,c,a+1,c,c+1,a+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();b.zet(g,W,'huid');
  {const s=new T.Shape();for(let j=0;j<RY.length;j++){const p=pt(0,RY[j],-1);s.lineTo(p[2],p[1]);}for(let j=RY.length-1;j>=0;j--){const p=pt(0,RY[j],1);s.lineTo(p[2],p[1]);}const q=new T.ShapeGeometry(s);q.rotateY(-PI/2);b.zet(q,W,'huid',b.op(-L/2-.01,0,0));}
  // roosters en kleurbaan langs de zijkant
  for(const s of[1,-1]){for(let i=0;i<22;i++)b.blok(2.6*k,1.1*k,.12*k,L*(-.44+i*.036),d+H*.79,s*B/2,'#8e9a9f');for(let i=0;i<34;i++)b.blok(1*k,.7*k,.1*k,L*(-.45+i*.0245),d+H*.56,s*B/2,'#33424e');b.blok(L*.8,.35*k,.1*k,-L*.07,d+H*.44,s*B/2,'#d5dad8');b.blok(L*.84,1.5*k,.1*k,-L*.06,d+.1*k,s*B/2,'#f0a437');b.blok(L*.8,.2*k,.1*k,-L*.07,d+H*.25,s*B/2,'#d5dad8');
    b.blok(11*k,9*k,.16*k,-L*.2,d+.2*k,s*(B/2),'#dfe3e1');for(const q of[-1,1])b.blok(.35*k,9*k,.3*k,-L*.2+q*5.5*k,d+.2*k,s*B/2,'#8e9a9f');b.blok(11.3*k,.35*k,.3*k,-L*.2,d+9.2*k,s*B/2,'#8e9a9f');}
  // klep aan het hek
  b.blok(.8*k,13*k,12*K,-L/2-.5*k,d-3*k,8*K,'#aab3b7');for(const q of[-4.6,0,4.6])b.blok(.5*k,13*k,.6*K,-L/2-1*k,d-3*k,(8+q)*K,'#7e888d');for(const q of[-6.2,6.2])b.staaf([-L/2-.6*k,d+13*k,(8+q)*K],[-L/2-.6*k,d+3*k,(8+q)*K],.4*k,'#eda31d');
  const t=d+H+.2*k;const br=dekhuis(b,L*.33,t,{dx:15*k,br:28*K,lagen:1,h:3*k,vleugel:B*1.02,trap:2*k});
  for(const s of[1,-1]){redding(b,L*.24,t+2*k,s*13.5*K,8*k);}schoorsteen(b,-L*.37,t,8*K,9*k,9*k,7*K,'#16324f','#f0a437');b.blok(12*k,3*k,11*K,-L*.36,t,8*K,'#eceeea');
  for(let i=0;i<17;i++)for(const s of[-12.2,12.2]){b.buis(1*k,1*k,1.5*k,L*(-.42+i*.037),t,s*K,'#dfe3e1',0,10);b.buis(1.4*k,1.2*k,.5*k,L*(-.42+i*.037),t+1.5*k,s*K,'#b9c2c4',0,10);}
  {const P=[],ck=['#c8352c','#f4f4ef','#2b6ca3','#33383d','#8c9aa3','#e0b23c','#2c7a55'];for(let r=0;r<4;r++)for(let i=0;i<18;i++)if(!(i<5&&r>1))P.push([L*(-.3+i*.0265),0,(-8.5+r*3.9)*K,ck[Math.floor(R(ck.length))]]);for(const q of(o.vol===undefined?P:deel(P,o.vol,L,1)))autootje(b,q[0],t+.1*k,q[2],q[3],(o.vol===undefined?1.02:1.2)*k);}
  hekje(b,[[-L*.47,t,-B*.44],[L*.28,t,-B*.44]],1.3*k);hekje(b,[[-L*.47,t,B*.44],[L*.28,t,B*.44]],1.3*k);hekje(b,[[-L*.47,t,-B*.44],[-L*.47,t,B*.44]],1.3*k);
  const ol=h.opdruk;ol(letters(o.naam,'#f6f5f0'),.87,.945,.5,.8);
  for(const s of[1,-1]){const m=new T.Mesh(new T.PlaneGeometry(74*k,8*k),letters('SCHELDE AUTO','#16324f',800));m.position.set(L*.12,d+H*.345,s*(B/2+.14*k));if(s<0)m.rotation.y=PI;m.name='opdruk';b.los.push(m);}
  return h;},
reus(b,L,B,o,R){const k=L/400,K=B/61,d=14*k;
  const h=romp(b,{L,B,D:d,T:15*k,boeg:.17,vol:2.3,rake:7*k,V0:.1*k,V1:4*k,ops:3*k,opv:.9,opm:1,hek:.98,hekW:.45,kleur:'#0e5a5e',rand:'#0e5a5e',streep:'#f0a437',dek:'#7d4038',boord:'#f6f5f0',bulb:4*k,n:64});
  const S=[],cl=13.3*k,ch=3.35*k,cb=3.42*K,st=14.9*k,bx=L*.17,fx=-L*.255;
  // brug vooraan, schoorsteen achteraan
  dekhuis(b,bx,d,{dx:12*k,br:44*K,lagen:9,h:3.75*k,vleugel:B*1.02,trap:0,bb:.72});for(const s of[1,-1])redding(b,bx,d+9*k,s*25.5*K,10*k);
  b.blok(13*k,27*k,38*K,fx,d,0,'#f6f5f0');for(const s of[1,-1]){schoorsteen(b,fx,d+26*k,s*9*K,10*k,16*k,11*K,'#0e5a5e','#f0a437');for(let i=0;i<5;i++)b.blok(.3*k,1*k,3*K,fx+6.6*k,d+(5+i*4.4)*k,s*9*K,'#8e9a9f');}
  const vak=(x,n,hoog)=>{const y=max(d,h.dekY(h.tv(x+cl*.5)))+2*k;b.blok(cl,1.7*k,n*cb+.6*K,x,y-1.8*k,0,'#6d7478');
    for(let i=0;i<n;i++){const hh=max(2,hoog-(R()<.28?1:0)-(R()<.1?1:0));for(let j=0;j<hh;j++)S.push([x,y+ch*(j+.5),(i-(n-1)/2)*cb,cl*.985,ch*.965,cb*.955]);}
    const X=x+cl/2+.8*k;for(const s of[1,-1])b.blok(.8*k,ch*4.3,.8*K,X,y,s*(n/2*cb+.3*K),'#aeb6b9');for(const q of[1,2,3,4])b.blok(1*k,.3*k,n*cb+1*K,X,y+ch*q*1.04,0,'#aeb6b9');for(let i=0;i<=4;i++)b.blok(.5*k,ch*4.2,.4*K,X,y,(i/4-.5)*n*cb,'#aeb6b9');};
  for(let i=0;i<25;i++){const x=-L/2+9*k+i*st;if(abs(x-bx)<12.5*k||abs(x-fx)<13*k||x>L*.425)continue;const q=x/L;vak(x,q>.4?11:q>.36?13:17,q>.4?5:q>.36?6:q>.17?7:i<2?6:8);}
  stapels(b,o.vol===undefined?S:deel(S,o.vol,L,d+8*ch),R);voordek(b,h,L*.462,14*k,.95);reling(b,h,.01,.8,2*k);bolders(b,h,[.02,.3,.55,.8],.9*k);h.opdruk(letters(o.naam,'#f6f5f0'),.905,.965,.95,1.2);h.opdruk(letters('SCHELDE LIJN','#f6f5f0',800),.33,.62,.24,.8);return h;}
};
function boogluik(l,br,h){const s=new T.Shape();s.moveTo(-br/2,0);s.lineTo(br/2,0);s.lineTo(br/2,h*.45);s.quadraticCurveTo(0,h*1.5,-br/2,h*.45);const g=new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:8});g.rotateY(PI/2);g.translate(-l/2,0,0);return g;}

function maak(id,o){
  o=Object.assign({},o);const D=KM.data&&KM.data.BOTEN&&KM.data.BOTEN.find(q=>q.id===id),m=MAAT[id]||MAAT.kust,L=o.L||(D&&D.L)||m[0],B=o.B||(D&&D.B)||m[1];
  if(!WERF[id])id='kust';o.naam=(o.naam||NAAM[id]).toUpperCase();
  const b=new Bouw();if(o.kleur)b.verf={kleur:o.kleur};WERF[id](b,L,B,o,toeval(id.length*977+id.charCodeAt(0)*131));
  const G=b.klaar();
  // leeg ligt een schip hoger op het water, geladen zakt het
  if(o.vol!==undefined){const op=(1-klem(o.vol,0,1))*-new T.Box3().setFromObject(G).min.y*(L>60?.3:.18);G.children.forEach(q=>{q.position.y+=op;q.updateMatrix();});}
  const x=new T.Box3().setFromObject(G);G.userData={id:id,L:L,B:B,diep:-x.min.y,hoog:x.max.y};return G;
}
/* Opruimen: eigen vormen en opdrukken weg, gedeelde verf blijft */
function weg(G){G.traverse(q=>{if(!q.isMesh)return;q.geometry.dispose();if(q.material.userData.gedeeld)return;if(q.material.map)q.material.map.dispose();q.material.dispose();});}
let OMG=null;
function omgeving(r){if(OMG&&OMG.r===r)return OMG.t;
  const e=new T.Scene(),R=toeval(77),t=doek(512,256,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#3a7fd0');l.addColorStop(.36,'#9ccdf0');l.addColorStop(.49,'#fdf0da');l.addColorStop(.52,'#8fb4bf');l.addColorStop(1,'#2c5a68');g.fillStyle=l;g.fillRect(0,0,512,256);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<30;i++){g.beginPath();g.ellipse(R(512),R(40,112),R(14,48),R(3,9),0,0,7);g.fill();}
    const z=g.createRadialGradient(150,60,2,150,60,46);z.addColorStop(0,'rgba(255,250,230,1)');z.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=z;g.fillRect(90,0,120,130);});
  e.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.MeshBasicMaterial({map:t,side:T.BackSide})));const p=new T.PMREMGenerator(r),u=p.fromScene(e).texture;p.dispose();t.dispose();OMG={r:r,t:u};return u;}
KM.boten3d={maak:maak,weg:weg,omgeving:omgeving,NAAM:NAAM,ids:Object.keys(WERF),gereed:{Bouw:Bouw,stof:stof,lin:lin,doek:doek,romp:romp,kraan:kraan,letters:letters,stapels:stapels,autootje:autootje,hekje:hekje,toeval:toeval,SCHRIFT:SCHRIFT,CK:CK,KUB:KUB,BOL:BOL}};
})();
