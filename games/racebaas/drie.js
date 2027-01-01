// Racebaas: het mooie 3D-beeld (three.js, enkel in de mooie modus). De regels en de knoppen weten hier niets van.
// Wereld: x en z zijn de x en y van de baan, y is de hoogte. Een auto is AUTO lang en kijkt naar +x. Alles komt uit code, er zijn geen modellen of foto's.
// Lukt WebGL niet, of valt het weg, dan tekent race.js gewoon het 2D-beeld van bovenaf.
const DRIE={klaar:false,kapot:false,bezig:false};
(()=>{
'use strict';
const D=DRIE;let H3=null;   // H3: THREE, zodra het geladen is
const smal=(a,b,t)=>a+(b-a)*t,zacht=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const canvasje=(w,h,fn)=>{const c=doek(w,h);fn(c.getContext('2d'),c.width,c.height);return c;};

/* ---------- laden en opruimen ---------- */
D.kan=()=>!licht&&!D.kapot&&!!window.WebGL2RenderingContext;
let wachtend=[];
D.laad=fn=>{   // haalt three.js op, één keer
  if(!D.kan())return;if(D.klaar){if(fn)fn();return;}if(fn)wachtend.push(fn);if(D.bezig)return;D.bezig=true;
  const s=document.createElement('script');s.src='lib/three-0.149.min.js';s.onerror=()=>{D.stuk('laden');};
  s.onload=()=>{try{begin();D.klaar=true;const w=wachtend;wachtend=[];w.forEach(f=>f());}catch(e){D.stuk(e);}};document.head.appendChild(s);
};
D.stuk=e=>{   // terug naar het 2D-beeld
  if(D.kapot)return;D.kapot=true;D.fout=e;D.klaar=false;console.warn('Racebaas: 3D staat uit',e&&e.message||e);
  try{D.weg&&D.weg();}catch(q){}if(D.cv&&D.cv.parentNode)D.cv.parentNode.removeChild(D.cv);if(D.over&&D.over.parentNode)D.over.parentNode.removeChild(D.over);
  cv.style.visibility='';if(typeof maten==='function'&&!veld.hidden){maten();if(R&&T)teken(0);}
};
function begin(){
  H3=window.THREE;H3.ColorManagement.legacyMode=false;
  // eigen kleurbewerking, zoals bij een televisiebeeld: zachte hoge lichten, volle kleuren, iets koelere schaduwen
  H3.ShaderChunk.tonemapping_pars_fragment=H3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','float gt_(float x){float w0=1.-smoothstep(0.,.22,x),w2=step(.55,x),w1=1.-w0-w2;float t=.22*pow(x/.22,1.2),l=.22+(x-.22),s=1.-.45*exp(-(x-.55)/.45);return t*w0+l*w1+s*w2;}\nvec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;float y=dot(c,vec3(.27,.67,.06));c=max(mix(vec3(y),c,.9),0.);c=vec3(gt_(c.r),gt_(c.g),gt_(c.b));y=dot(c,vec3(.3,.59,.11));return clamp(c*mix(vec3(.93,.985,1.09),vec3(1.025,1.,.965),smoothstep(.0,.55,y)),0.,1.);}');
  const c=document.createElement('canvas');c.className='drie';c.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;display:block;pointer-events:none';
  const r=new H3.WebGLRenderer({canvas:c,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false});
  if(!r.capabilities.isWebGL2)throw new Error('geen WebGL2');
  r.outputEncoding=H3.sRGBEncoding;r.toneMapping=H3.CustomToneMapping;r.shadowMap.type=H3.PCFShadowMap;r.info.autoReset=false;
  D.cv=c;D.r=r;D.scherp=Math.min(8,r.capabilities.getMaxAnisotropy());
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();D.stuk('context kwijt');});
}
const doekje=(c,o)=>{   // canvas naar textuur
  const t=new H3.CanvasTexture(c);t.encoding=H3.sRGBEncoding;t.anisotropy=D.scherp;t.flipY=false;if(o&&o.herhaal)t.wrapS=t.wrapT=H3.RepeatWrapping;if(o&&o.lineair)t.encoding=H3.LinearEncoding;return t;};
D.ruim=o=>{   // geeft alles onder o terug aan het geheugen
  o.traverse(q=>{if(q.geometry&&!q.geometry.vast)q.geometry.dispose();if(q.isInstancedMesh)q.dispose();
    for(const m of[].concat(q.material||[])){if(m.vast)continue;for(const k in m){const t=m[k];if(t&&t.isTexture&&!t.vast)t.dispose();}if(m.extra)m.extra.forEach(t=>t.dispose());m.dispose();}});
};

/* ---------- vormen bouwen ---------- */
// Een Bouwer verzamelt driehoeken in één geheel, zodat het in één keer getekend wordt. aMat = [ruwheid, metaal, gloed].
class Bouwer{
  constructor(){this.P=[];this.N=[];this.U=[];this.C=[];this.M=[];this.I=[];this.n=0;}
  // vlak uit een raster van punten: fn(u,v) geeft [x,y,z,uu,vv]; de lichtval loopt vloeiend door over het hele stuk
  rooster(nu,nv,fn,m,om){
    const p=[],b=this.n;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(fn(i/nu,j/nv,i,j));
    const T=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,c=a+nv+1;if(om)T.push(a,a+1,c,c,a+1,c+1);else T.push(a,c,a+1,a+1,c,c+1);}
    return this.stuk(p,T,m);
  }
  stuk(p,T,m){
    m=m||{};const b=this.n,n=new Float64Array(p.length*3),som=new Map(),sl=p.map(q=>Math.round(q[0]*200)+','+Math.round(q[1]*200)+','+Math.round(q[2]*200));
    for(let i=0;i<T.length;i+=3){const[A,B,C]=[p[T[i]],p[T[i+1]],p[T[i+2]]],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      for(let k=0;k<3;k++){const s=m.hoekig?T[i+k]:sl[T[i+k]];let q=som.get(s);if(!q)som.set(s,q=[0,0,0]);q[0]+=nx;q[1]+=ny;q[2]+=nz;}}
    p.forEach((q,i)=>{const s=som.get(m.hoekig?i:sl[i])||[0,1,0],l=Math.hypot(s[0],s[1],s[2])||1;this.P.push(q[0],q[1],q[2]);this.N.push(s[0]/l,s[1]/l,s[2]/l);this.U.push(q[3]||0,q[4]||0);
      const c=typeof m.kleur==='function'?m.kleur(q):m.kleur||WIT;this.C.push(c[0],c[1],c[2]);const d=m.mat||MAT0;this.M.push(d[0],d[1],d[2]);});
    for(const t of T)this.I.push(b+t);this.n+=p.length;return this;
  }
  vlak(a,b,c,d,m){return this.stuk([a,b,c,d],[0,1,2,0,2,3],m);}   // tegen de klok in, van buiten gezien
  doos(x,y,z,w,h,d,m,draai){   // midden onderaan op x,y,z; draai om de verticale as
    const c=Math.cos(draai||0),s=Math.sin(draai||0),q=(i,j,k)=>{const a=i*w/2,b=k*d/2;return[x+a*c-b*s,y+(j?h:0),z+a*s+b*c];};
    const p=(...r)=>r.map(e=>q(e[0],e[1],e[2]));
    for(const f of[p([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]),p([-1,0,1],[1,0,1],[1,1,1],[-1,1,1]),p([1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]),p([1,0,1],[1,0,-1],[1,1,-1],[1,1,1]),p([-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1])])this.stuk(f,[0,1,2,0,2,3],m);
    return this;
  }
  maak(k){
    const g=new H3.BufferGeometry(),a=(n,d,s)=>g.setAttribute(n,new H3.BufferAttribute(new Float32Array(d),s));a('position',this.P,3);a('normal',this.N,3);a('uv',this.U,2);a('color',this.C,3);if(k)a('aMat',this.M,3);
    g.setIndex(this.n>65535?new H3.BufferAttribute(new Uint32Array(this.I),1):new H3.BufferAttribute(new Uint16Array(this.I),1));g.computeBoundingSphere();return g;
  }
}
const WIT=[1,1,1],MAT0=[.8,0,0];
const lin=h=>{const c=new H3.Color(h);return[c.r,c.g,c.b];};   // '#rrggbb' naar lineaire kleur
D.Bouwer=Bouwer;D.lin=lin;D.doekje=doekje;D.canvasje=canvasje;
/* ---------- de helm: vorm en beschildering, voor helm.js (groot) en voor de rijder in de auto ----------
   Nagemeten op foto's van F1-helmen uit 2024 en 2025: hoge bol, vizier laag en ver naar opzij, kin vooruit, onderrand die naar achteren oploopt.
   Een plek op de helm is een draaihoek a (0 = voorkant, 180 = achterkant) en een hoogtehoek f (90 = kruin, -60 = onderaan). */
const HV=[[[-60,1.46],[-37,1.4],[-26.6,1.335],[-18.7,1.245],[-11.9,1.17],[5,1.115],[18,1.105],[33,1.115],[53,1.11],[71,1.1],[90,1.1],[109,1.073],[132.6,1.02],[159,.997],[181.7,1],[203,1],[217,.985],[240,.95]],
  [[-60,1.17],[-49,1.09],[-34,.975],[-13,.9],[10,.893],[31,.965],[49,1.045],[66,1.085],[90,1.1],[114,1.085]]];
const hvLees=(t,f)=>{let i=0;while(i<t.length-2&&t[i+1][0]<f)i++;const A=t[Math.max(0,i-1)],B=t[i],C=t[i+1],E=t[Math.min(t.length-1,i+2)],d=C[0]-B[0],u=(f-B[0])/d,m=(C[1]-A[1])/(C[0]-A[0])*d,n=(E[1]-B[1])/(E[0]-B[0])*d,q=u*u,w=q*u;return(2*w-3*q+1)*B[1]+(w-2*q+u)*m+(3*q-2*w)*C[1]+(w-q)*n;};
const GR=Math.PI/180;
D.helmPunt=(a,f)=>{   // graden naar [x,y,z]; de kruin zit rond 1,08 en de helm is iets meer dan 2 lang en hoog
  const c=Math.cos(a*GR),s=Math.sin(a*GR),v=hvLees(HV[0],c>=0?f:180-f),z=hvLees(HV[1],f),q=Math.pow(Math.pow(Math.abs(c)/v,2.25)+Math.pow(Math.abs(s)/z,2.25),-1/2.25),d=(90-f)*GR,t=Math.min(1,d/.75),w=t*t*(3-2*t),r=q*w+(1.1+.045*d*c-.085*d*d)*(1-w),k=Math.cos(f*GR)*r;return[c*k,Math.sin(f*GR)*r,s*k];};
D.helmHoek=(a,y)=>{let l=-60,h=90;for(let i=0;i<14;i++){const m=(l+h)/2;if(D.helmPunt(a,m)[1]<y)l=m;else h=m;}return(l+h)/2;};   // welke f hoort bij hoogte y
D.helmVerf=(g,x,y,w,h,k,code)=>{   // de helm opengevouwen: van links naar rechts helemaal rond (voorkant in het midden), van boven naar onder van kruin naar kin
  const[a,b,c,p]=k,r4=k[4]||c,X=q=>x+w*(180-q)/360,Y=f=>y+h*(90-f)/150,gr=w/360;
  const vlak=(kl_,pt,rond)=>{for(const s of[1,-1]){g.beginPath();if(rond){g.moveTo(X(s*pt[0][0]),Y(pt[0][1]));for(let i=1;i<rond-1;i++){const A=pt[i],B=pt[i+1],e=i===rond-2;g.quadraticCurveTo(X(s*A[0]),Y(A[1]),X(s*(e?B[0]:(A[0]+B[0])/2)),Y(e?B[1]:(A[1]+B[1])/2));}for(let i=rond;i<pt.length;i++)g.lineTo(X(s*pt[i][0]),Y(pt[i][1]));}else for(const q of pt)g.lineTo(X(s*q[0]),Y(q[1]));g.fillStyle=kl_;g.fill();}};
  const boven=(pt,d)=>pt.map(q=>[q[0],q[1]+d]),dicht=(pt,f)=>pt.concat([[180,f],[0,f]]);
  const streep=(kl_,van,tot,voor,achter)=>{   // een baan over de kruin, van het voorhoofd (hoogte voor) naar het achterhoofd (hoogte achter); van en tot: afstand tot het midden
    for(const kant of[0,1]){const L=[],R=[],f0=kant?achter:voor;for(let i=0;i<=30;i++){const f=f0+(90-f0)*i/30,q=D.helmPunt(kant?180:0,f),r=Math.abs(q[0])+1e-4,hk=d=>{const e=d>=r?90:Math.asin(d/r)/GR;return kant?180-e:e;};L.push([hk(van),f]);R.push([hk(tot),f]);}vlak(kl_,L.concat(R.reverse()));}};
  const ster=(q,f,R,r,n,kl_)=>{for(const s of[1,-1]){g.beginPath();for(let i=0;i<n*2;i++){const t=-Math.PI/2+i*Math.PI/n,d=i%2?r:R;g.lineTo(X(s*q)+Math.cos(t)*d*gr*1.05,Y(f)+Math.sin(t)*d*gr);}g.fillStyle=kl_;g.fill();}},rondje=(q,f,R,kl_)=>{for(const s of[1,-1]){g.beginPath();g.ellipse(X(s*q),Y(f),R*gr*1.05,R*gr,0,0,TAU);g.fillStyle=kl_;g.fill();}};
  const don=tint(b,-.35),lich=tint(a,.3);
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=a;g.fillRect(x,y,w,h);
  if(p===0){   // golven die van de kin naar achteren oplopen
    const G=[[0,-27],[38,-25],[78,-19],[112,4],[146,34],[180,42]];vlak(c,dicht(boven(G,7),-60),6);vlak(a,dicht(boven(G,4.6),-60),6);vlak(b,dicht(boven(G,3),-60),6);
    const K=[[0,-46],[50,-43],[95,-36],[135,-14],[180,-6]];vlak(don,dicht(boven(K,1.5),-60),5);vlak(c,dicht(K,-60),5);
    streep(b,0,.3,17,48);streep(c,.35,.4,17,48);streep(c,0,.05,17,48);
  }else if(p===1){   // racestrepen over de kruin en een schuin blok achter het vizier
    streep(b,0,.36,17,-60);streep(c,.42,.5,17,-60);
    vlak(b,[[112,40],[146,46],[128,-6],[92,-60],[0,-60],[0,-33],[30,-31],[74,-24],[104,-2]]);vlak(c,[[150,46],[157,46],[139,-8],[108,-60],[97,-60],[132,-6]]);
    vlak(c,[[0,-33],[30,-31],[74,-24],[104,-2],[104,1.5],[74,-20.5],[30,-28],[0,-30]]);
  }else if(p===2){   // scherpe scherven vanuit het draaipunt
    const Z=[[0,34],[26,41],[52,31],[84,50],[112,36],[140,56],[160,42],[180,50]];vlak(c,Z.map(q=>[q[0],q[1]-3.4]).concat([[180,90],[0,90]]));vlak(b,Z.concat([[180,90],[0,90]]));
    [[[180,30],[180,19],c],[[180,12],[180,-4],b],[[178,-12],[164,-34],c],[[152,-42],[128,-56],b]].forEach(q=>vlak(q[2],[[114,14],q[0],q[1]]));
    vlak(c,[[0,-24],[24,-26],[58,-21],[86,-19],[112,4],[100,-60],[0,-60]]);vlak(b,[[0,-28],[24,-30],[58,-25],[84,-23],[104,-6],[92,-60],[0,-60]]);streep(c,0,.07,38,54);
  }else if(p===4){   // twee helften: boven en onder een andere kleur
    const G=[[0,-19],[60,-19],[100,-8],[118,9],[150,14],[180,12]];vlak(c,dicht(boven(G,3.4),-60),5);vlak(b,dicht(G,-60),5);streep(b,0,.12,17,30);streep(c,.17,.2,17,30);
  }else if(p===5){   // effen, met een fijn lijntje en een donkerder kin
    const G=[[0,-42],[50,-39],[95,-31],[135,-14],[180,-8]];vlak(c,dicht(boven(G,3),-60),5);vlak(b,dicht(G,-60),5);
    vlak(r4,[[114,17],[150,23],[180,24],[180,20.5],[150,19.5],[114,13.5]]);vlak(c,[[114,11],[150,17],[180,18],[180,14.5],[150,13.5],[114,7.5]]);streep(b,.05,.16,24,40);
  }else if(p===6){   // een gekleurde kroon met een ring eromheen, en een veeg achter het vizier
    const G=[[0,40],[50,43],[90,46],[130,40],[180,34]];g.fillStyle=b;vlak(c,G.map(q=>[q[0],q[1]-6]).concat([[180,90],[0,90]]),5);vlak(a,G.map(q=>[q[0],q[1]-2]).concat([[180,90],[0,90]]),5);vlak(b,G.concat([[180,90],[0,90]]),5);
    vlak(r4,[[112,4],[150,10],[180,6],[180,-14],[150,-10],[120,-24],[96,-60],[70,-60],[92,-26]]);vlak(b,[[120,-4],[150,0],[180,-3],[180,-10],[150,-7],[126,-14]]);
  }else if(p===7){   // vleugels: veren die vanaf het vizier naar achteren waaieren
    [[56,44,b],[36,25,c],[17,5,b],[-3,-15,c]].forEach((q,i)=>vlak(q[2],[[113,15-i*5],[146,(q[0]+15)/2+4],[180,q[0]],[180,q[1]],[146,(q[1]+10)/2],[114,11-i*5]]));
    vlak(c,[[0,-29],[40,-30],[86,-22],[108,-8],[96,-60],[0,-60]]);vlak(b,[[0,-33],[40,-34],[82,-27],[101,-15],[88,-60],[0,-60]]);streep(b,0,.14,17,42);streep(c,.19,.23,17,42);
  }else if(p===8){   // drie banden rondom, zoals op een vlag
    const G=d=>[[0,44-d*.62],[60,45-d*.62],[112,36-d*.9],[150,29-d],[180,27-d]],V=[[0,r4],[10,b],[20,c],[30,a]];for(const[d,kl2]of V)vlak(kl2,dicht(G(d),-60),5);
    vlak(c,dicht([[0,-38],[50,-36],[95,-30],[135,-26],[180,-28]],-60),5);vlak(b,dicht([[0,-42],[50,-40],[95,-34],[135,-31],[180,-33]],-60),5);
  }else{   // embleem achter het vizier, met grote vlakken eromheen
    vlak(b,[[0,46],[44,50],[84,44],[106,30],[122,-10],[84,-23],[40,-27],[0,-29],[0,-60],[180,-60],[180,-22],[150,-28],[126,-8],[116,34],[92,54],[48,62],[0,58]]);
    vlak(c,[[0,43],[44,47],[82,41],[102,28],[102,25],[82,37.6],[44,44],[0,40]]);streep(b,0,.16,58,20);streep(c,.2,.25,62,20);
    rondje(148,14,25,c);rondje(148,14,22.5,a);rondje(148,14,20.5,b);ster(148,14,16,7,5,c);
  }
  if(code){g.textAlign='center';g.textBaseline='middle';g.font='800 '+Math.round(gr*13)+'px Outfit,Arial,sans-serif';g.fillStyle=parseInt(b.slice(1,3),16)*.3+parseInt(b.slice(3,5),16)*.59+parseInt(b.slice(5),16)*.11>140?'#14161c':'#fff';for(const s of[1,-1]){g.save();g.translate(X(s*70),Y(p===0?-32:-36));g.rotate(s*.12);g.fillText(code,0,0);g.restore();}}
  const v=g.createLinearGradient(0,Y(-15),0,Y(-55));v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=v;g.fillRect(x,y,w,h);g.restore();
};
const kromme=(P,t)=>{   // vloeiende lijn door de punten (Catmull-Rom); elk punt mag even veel getallen hebben
  const n=P.length-1,f=kl(t,0,1)*n,i=Math.min(n-1,Math.floor(f)),u=f-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u));};
const opX=(P,x)=>{   // zelfde, maar gezocht op het eerste getal (x loopt af)
  let i=0;while(i<P.length-2&&x<P[i+1][0])i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],h=c[0]-b[0],u=kl((x-b[0])/h,0,1);
  return b.map((_,k)=>{const m0=(c[k]-a[k])/(c[0]-a[0])*h,m1=(d[k]-b[k])/(d[0]-b[0])*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1;});};

/* ---------- de auto ---------- */
// Maten in honderdsten van de lengte (100 lang), y=0 is de grond. Op het einde wordt alles SCH zo groot.
const SCH=AUTO/100,AT=1024;   // AT: maat van het blad met de beschildering, waar alle vakken hieronder in liggen
const PX=AT/104;   // beeldpunten per eenheid op dat blad
const vakC=(x,a)=>[(x+52)*PX/AT,(200+a*PX)/AT];   // romp: a is de afstand langs de huid vanaf het midden bovenaan, rechts positief
const vakS=(x,a,z)=>[(x+44)*PX/AT,(z>0?404+a*PX:896-a*PX)/AT];   // zijkant, links en rechts apart zodat tekst klopt
const VW={x:560,y:404,w:456,h:110},AW={x:560,y:522,w:456,h:92},EV={x:560,y:622,w:150,h:84},EA={x:720,y:622,w:150,h:110},HE={x:560,y:740,w:310,h:155},ST={y:908,m:56};
const staal=i=>[(i*ST.m+ST.m/2)/AT,(ST.y+ST.m/2)/AT];   // effen vakjes: 0 kool, 1 metaal, 2 zwart, 3 glas, 4 rood licht, 5 camera, 6 hoofdkleur, 7 tweede kleur, 8 vleugelkleur, 9 grijs, 10 wit
const M={lak:[.3,.12,0],kool:[.5,.05,0],mat:[.75,0,0],metaal:[.28,.9,0],glas:[.06,.3,0],licht:[.4,0,1],helm:[.18,.05,0]};
const ROMP=[[51.2,.5,4.5,5,2],[50.6,1.6,4,5.6,2.1],[49,2.3,3.7,6.3,2.3],[46,2.8,3.7,7.2,2.5],[41,3.2,4,8.5,2.7],[36,3.55,4.2,9.7,2.9],[30,3.95,4.2,10.8,3.1],[24,4.35,3.9,11.6,3.2],[18,4.8,3.3,12.2,3.3],[12,5.25,2.6,12.7,3.4],[6,5.6,2.2,13,3.5],[0,5.7,2,13.3,3.4],[-4,5.6,2,13.5,3.2]];   // x, halve breedte, onder, boven, hoekigheid
const KAP=[[-3.4,18.4,2.1,3.5,14.2,5.6,11,2],[-8,18.7,2.1,3.5,13.8,5.8,10.2,2],[-14,17.9,1.7,3.1,13,5.6,9.2,2],[-20,16.2,1.35,2.6,12,5,8.2,2.2],[-27,13.8,1.05,2.1,10.6,4,7.3,2.6],[-34,11.4,.95,1.7,9.2,3,6.7,3.2],[-40,9.6,.9,1.45,8.2,2.3,6.3,3.8],[-46,8.3,.8,1.2,7.3,1.6,6,4.6]];   // x, top, breedte boven, breedte en hoogte halverwege, breedte en hoogte onder, bodem
const POD=[[9.4,5,13.1,7.9,11.9,5],[7,4.6,14,6.6,12.4,5],[2,4.4,14.4,4.2,12.3,4.6],[-4,4.2,14.2,2.8,11.5,4.1],[-11,3.8,13.2,2.1,10.3,3.7],[-18,3.2,11.2,1.8,8.9,3.3],[-25,2.4,8.5,1.7,7.6,3],[-32,1.4,5.8,1.7,6.6,2.8],[-39,.6,3.8,1.9,5.9,2.6],[-44,.3,2.7,2.2,5.4,2.4]];   // x, binnenkant, buitenkant, onder, boven, hoekigheid
const macht=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const kuip=x=>x>12.4||x<-3.2?0:4.35*Math.pow(1-Math.pow(Math.abs((x-4.6)/7.8),2.6),.5);   // halve breedte van de cockpitopening

D.autoVorm=(fijn,o)=>{   // fijn: 2 showroom, 1 dichtbij, 0 ver weg. Geeft een vorm terug, zonder de wielen
  o=o||{};const g=new Bouwer(),F=fijn,nR=[9,22,40][F],nP=[6,14,24][F];
  const ao=q=>{const v=.42+.58*zacht(.5,8.5,q[1]);return[v,v,v];};
  const eff=(i,m,a)=>({mat:m,kleur:ao,s:staal(i)});
  const verf=(f,s)=>(...a)=>{const q=f(...a);q[3]=s[0];q[4]=s[1];return q;};   // geeft een heel stuk één effen vakje
  // romp van neus tot cockpit, met een echte opening
  for(const z of[1,-1])g.rooster(nR,nP,(u,v)=>{const x=smal(51.2,-4,Math.pow(u,1.15)),[,w,b,t,n]=opX(ROMP,x),m=(b+t)/2,h=(t-b)/2,k=Math.min(.999,kuip(x)/w),t0=Math.asin(Math.pow(k,n/2))/Math.PI,a=(t0+(1-t0)*v)*Math.PI;
    const Z=w*macht(Math.sin(a),2/n),Y=m+h*macht(Math.cos(a),2/n);
    const boog=v<=0?Z:Z+Math.max(0,(t-Y))*(Y>b+.3?1:1)*.92;const c=vakC(x,z*boog);return[x,Y,Z*z,c[0],c[1]];},{mat:M.lak,kleur:ao},z<0);
  // de kuip zelf, zwart
  g.rooster([14,22,34][F],[2,3,4][F],verf((u,v)=>{const a=u*TAU,c=Math.cos(a),x=4.6+7.75*Math.sign(c)*Math.pow(Math.abs(c),.8),w=kuip(kl(x,-3.15,12.35)),r=opX(ROMP,kl(x,-4,51)),k=Math.min(.999,w/r[1]),y=(r[2]+r[3])/2+(r[3]-r[2])/2*Math.pow(1-Math.pow(k,r[4]),1/r[4]);
    return[smal(x,4.6,v*v*.35),y-v*5.5,Math.sign(Math.sin(a))*w*(1-v*v*.3),0,0];},staal(2)),{mat:M.mat,kleur:q=>{const v=.25+.6*zacht(7,13,q[1]);return[v,v,v];}},true);
  g.stuk([[13,8,-6],[13,8,6],[-4,8,6],[-4,8,-6]].map(q=>q.concat(staal(2))),[0,2,1,0,3,2],{mat:M.mat});
  // motorkap met de luchthapper
  for(const z of[1,-1])g.rooster(nR,nP,(u,v)=>{const x=smal(-3.4,-46,u),[,t,wt,wm,ym,wb,yl,b]=opX(KAP,x),[Y,Z]=kromme([[t,0],[t-wt*.34,wt*.86],[smal(t,ym,.55),smal(wt,wm,.42)],[ym,wm],[yl,wb],[smal(yl,b,.55),wb*.97],[b,wb*.6],[b,0]],v);
    let bg=0;{const n=6;let p=[t,0];for(let i=1;i<=n;i++){const q=kromme([[t,0],[t-wt*.34,wt*.86],[smal(t,ym,.55),smal(wt,wm,.42)],[ym,wm],[yl,wb],[smal(yl,b,.55),wb*.97],[b,wb*.6],[b,0]],v*i/n);bg+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q;}}const c=vakC(x,z*bg);return[x,Y,Math.max(0,Z)*z,c[0],c[1]];},{mat:M.lak,kleur:ao},z<0);
  {const[,t,wt,wm,ym]=KAP[0],om=a=>{const c=Math.cos(a),s=Math.sin(a),y=(t+ym)/2+c*(t-ym)/2*.99,w=smal(wm,wt,zacht(ym,t,y))*.98;return[y,Math.sign(s)*Math.pow(Math.abs(s),.75)*w];},n=[6,14,28][F];
    g.rooster(n,2,(u,v)=>{const[y,z]=om(u*TAU),k=1-v*.2,my=(t+ym)/2;const c=staal(6);return[-3.4+Math.sin(v*Math.PI)*.45,my+(y-my)*k,z*k,c[0],c[1]];},{mat:M.lak,kleur:ao});
    g.rooster(n,2,verf((u,v)=>{const[y,z]=om(u*TAU),k=.8-v*.8,my=(t+ym)/2;return[-3.4-Math.min(1,v*2)*3,my+(y-my)*k,z*k];},staal(2)),{mat:M.mat});
    g.rooster(n,1,verf((u,v)=>{const a=u*Math.PI*2,y=6.6+Math.cos(a)*6,z=Math.sin(a)*5.4;return[-3.45,Math.min(13.8,y*(1-v)+6.6*v),z*(1-v)];},staal(2)),{mat:M.mat});}
  // rugvin
  {const P=[[-17,17.2],[-24,16.9],[-36,16.4],[-42.5,16],[-43.5,14.6],[-43.5,9],[-30,12],[-22,15]];for(const z of[1,-1]){const p=P.map(q=>{const c=vakC(q[0],z*Math.max(.2,18-q[1]));return[q[0],q[1],z*.18,c[0],c[1]];});const t=[];for(let i=1;i<p.length-1;i++)z>0?t.push(0,i,i+1):t.push(0,i+1,i);g.stuk(p,t,{mat:M.lak});}
    if(F)g.rooster(3,1,verf((u,v)=>{const q=P[Math.round(u*3)];return[q[0],q[1],(v-.5)*.36];},staal(6)),{mat:M.lak},true);}
  // zijkanten met luchtinlaat
  const podp=(x,v)=>{const[,zi,zo,b,t,n]=opX(POD,x),a=v*Math.PI*1.5-Math.PI*.25,zm=(zi+zo)/2,w=(zo-zi)/2,m=(b+t)/2,h=(t-b)/2;return[m+h*macht(Math.cos(a),2/n),zm+w*macht(Math.sin(a),2/n)];};   // van binnen boven, over de zijkant, naar onder
  const nS=[7,14,26][F],mS=[7,12,20][F];
  for(const z of[1,-1]){
    g.rooster(nS,mS,(u,v)=>{const x=smal(9.4,-44,Math.pow(u,1.1)),[Y,Z]=podp(x,v);let bg=0,p=podp(x,0);for(let i=1;i<=5;i++){const q=podp(x,v*i/5);bg+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q;}const c=vakS(x,bg,z);return[x,Y,Z*z,c[0],c[1]];},{mat:M.lak,kleur:ao},z<0);
    const om=(a,k,x)=>{const[,zi,zo,b,t,n]=POD[0],zm=(zi+zo)/2,m=(b+t)/2;return[x,m+(t-b)/2*macht(Math.cos(a),2/n)*k,(zm+(zo-zi)/2*macht(Math.sin(a),2/n)*k)*z];},n=[6,14,26][F];
    g.rooster(n,2,(u,v)=>{const q=om(u*TAU,1-v*.12,9.4+Math.sin(v*Math.PI)*.5),c=staal(8);q[3]=c[0];q[4]=c[1];return q;},{mat:M.lak,kleur:ao},z<0);
    g.rooster(n,2,verf((u,v)=>om(u*TAU,.88-v*.88,9.4-Math.min(1,v*2)*5),staal(2)),{mat:M.mat},z<0);
  }
  // vloer, zijschotten en diffusor (koolstof)
  const vl=x=>x>11?smal(4.6,14.4,zacht(17,11,x)):x>-18?15:x>-26?smal(15,10,zacht(-18,-26,x)):9.8;
  {const X=F?[17,15,13,11,4,-6,-18,-20,-23,-26,-33,-47]:[17,13,11,-18,-26,-47],y=x=>1.35+(x<-34?(-34-x)*.3:0)+zacht(15,17,x)*.8,n=X.length-1;
    for(const s of[1,-1])g.rooster(n,1,verf((u,v)=>{const x=X[Math.round(u*n)];return[x,y(x)+(s>0?.35:-.25),(v*2-1)*vl(x)];},staal(0)),{mat:M.kool,kleur:s>0?[.5,.5,.5]:[.25,.25,.25]},s>0);
    for(const z of[1,-1]){g.rooster(n,1,verf((u,v)=>{const x=X[Math.round(u*n)];return[x,y(x)+.35-v*.6,z*vl(x)];},staal(0)),{mat:M.kool},z<0);
      const pl=(P,zz,d,s,m,uv)=>plaat3(g,P,zz,d,s,m,uv);
      pl([[17.5,1.6],[13,1.6],[12.2,7.2],[14,8],[16.4,6.4]],z*12.6,.3,staal(0),M.kool);pl([[15.5,1.6],[12.4,1.6],[11.6,5.6],[13.4,6]],z*14.4,.25,staal(7),M.lak);
      pl([[-34,1.2],[-47.5,1.2],[-47.5,6.4],[-40,3.4]],z*9.7,.3,staal(0),M.kool);if(F){pl([[-36,1.4],[-47.3,2.2],[-47.3,5.6],[-40,3]],z*4.6,.2,staal(0),M.kool);pl([[2,1.4],[-14,1.4],[-16,3.1],[-6,2.6]],z*14.9,.2,staal(9),M.kool);}}}
  // vleugels: een profiel dat in de breedte meeloopt. S(z) geeft [x voorkant, y voorkant, lengte, hoek]
  const blad=(S,b,V,n,m,sp)=>{const N=[2,5,8][F];for(const k of[1,-1])g.rooster(n,N,(u,v)=>{const z=(u*2-1)*b,[x,y,c,h]=S(z),q=v,d=(k>0?.055:-.03)*Math.sin(Math.PI*Math.pow(q,.6))*c-.18*c*q*(1-q)*.55,X=q*c;
      const uv=k>0?[(V.x+(z/b*.5+.5)*V.w)/AT,(V.y+(sp?sp[0]+(sp[1]-sp[0])*q:q)*V.h)/AT]:staal(0);
      return[x-X*Math.cos(h)-d*Math.sin(h),y+X*Math.sin(h)+d*Math.cos(h),z,uv[0],uv[1]];},{mat:k>0?M.lak:M.kool,kleur:k>0?WIT:[.5,.5,.5]},k>0);};
  const nV=[4,14,30][F],zv=z=>Math.abs(z)/17,boven=(z,a)=>a*zacht(.16,.4,zv(z));
  blad(z=>[50.6-5.2*Math.pow(zv(z),2),2.1+.5*Math.pow(zv(z),3),5,.05+boven(z,.07)],17,VW,nV,0,[.0,.45]);
  blad(z=>[46.1-4.7*Math.pow(zv(z),2),2.9+.7*Math.pow(zv(z),3)+boven(z,.2),3.6,.14+boven(z,.2)],17,VW,nV,0,[.45,.75]);
  blad(z=>[42.9-4.1*Math.pow(zv(z),2),3.9+.9*Math.pow(zv(z),3)+boven(z,.5),2.9,.2+boven(z,.36)],17,VW,nV,0,[.75,1]);
  for(const z of[1,-1]){
    plaat3(g,[[46.6,1],[37.2,1],[36.4,3],[36.8,6.6],[39.5,7.3],[43.5,5.2],[46.4,2.7]],z*17.1,.5,null,M.lak,(x,y)=>[(EV.x+(x-36)/11*EV.w)/AT,(EV.y+(7.6-y)/7*EV.h)/AT]);
    if(F)g.doos(41.5,.85,z*18,9,.35,2,{mat:M.kool,kleur:[.02,.02,.025]});   // voetplaat
    for(const y of[[2.4,4.4]])plaat3(g,[[48.6,2.6],[44.5,2.7],[43.5,5],[47.6,5]],z*2.5,.5,staal(6),M.lak);
  }
  const nA=[2,6,16][F];
  blad(z=>[-41.8,14.3+.5*Math.pow(zv(z)*1.25,3),5.4,.1],13.7,AW,nA,0,[0,.5]);
  blad(z=>[-46.4,15.4+.3*Math.pow(zv(z)*1.25,3),3.4,.42],13.7,AW,nA,0,[.5,.8]);
  blad(z=>[-48.9,17,2.4,.72],13.7,AW,nA,0,[.8,1]);
  for(const z of[1,-1]){
    plaat3(g,[[-40.4,16.4],[-41.2,17.3],[-51.4,18.3],[-52,18],[-51.8,11.2],[-50.4,8.8],[-44.6,8.2],[-42.6,9.8],[-41,13]],z*13.9,.42,null,M.lak,(x,y,k)=>[(EA.x+(k<0?1-(x+52)/12:(x+52)/12)*EA.w)/AT,(EA.y+(19-y)/12*EA.h)/AT]);
    plaat3(g,[[-41,7],[-44,7],[-46.4,14.2],[-43.2,14.4]],z*1.5,.4,staal(0),M.kool);
    if(F)plaat3(g,[[-51.9,16.8],[-52.15,16.8],[-52.15,12],[-51.9,12]],z*13.9,.5,staal(4),M.licht);   // lichtstrip achteraan
  }
  // regenlicht en uitlaat
  g.doos(-48.8,4.2,0,3,2.6,2.2,{mat:M.kool,kleur:[.02,.02,.025]});{const s=staal(4);g.stuk([[-50.4,4.4,-.95],[-50.4,4.4,.95],[-50.4,6.6,.95],[-50.4,6.6,-.95]].map(q=>q.concat(s)),[0,1,2,0,2,3],{mat:M.licht});}
  g.rooster([6,10,18][F],1,verf((u,v)=>[-45.4-v*2.6,7.5+Math.cos(u*TAU)*1.25,Math.sin(u*TAU)*1.25],staal(1)),{mat:M.metaal,kleur:[.6,.5,.45]},true);
  // ophanging en remtrommels
  const arm=(a,b,w,d)=>{const n=F>1?8:F?4:3,l=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];g.rooster(1,n,verf((u,v)=>{const q=v*TAU;return[a[0]+l[0]*u+Math.cos(q)*w,a[1]+l[1]*u+Math.sin(q)*d,a[2]+l[2]*u];},staal(9)),{mat:M.kool},l[2]>0);};
  for(const z of[1,-1]){
    const A=(x,y,q,X,Y,Q,w,d)=>arm([x,y,q*z],[X,Y,Q*z],w||.55,d||.2);
    A(35.5,9.4,3,31.8,9.2,12);A(26.5,10.2,3.8,30.6,9.2,12);A(36.5,4.8,2.8,31.8,4.2,12);A(25.5,4.6,3.8,30.6,4.2,12);A(34.2,7.4,3,33.6,7.2,12,.4,.18);A(30,10.4,3.6,31.2,5.2,11.6,.4,.35);
    A(-27,9,2.8,-33,9.6,11);A(-39.5,8,1.8,-34.4,9.6,11);A(-26,4.4,3.4,-33,4.2,11);A(-41,4.8,1.6,-34.4,4.2,11);A(-37,6.4,2,-36.4,6.2,11,.4,.18);A(-30,8.6,2.8,-33.4,5,11,.4,.35);
    for(const[x,r,a,b]of[[31,4.5,10.6,12.6],[-33.5,4.6,9.6,11.4]]){const n=[5,12,24][F];g.rooster(n,2,verf((u,v)=>{const k=v<.4?0:1,q=k?r:r*.2;return[x+Math.cos(u*TAU)*q,6.8+Math.sin(u*TAU)*q,(v<.9&&v>.4?a:v<.4?a:b)*z];},staal(0)),{mat:M.kool},z>0);}
  }
  // spiegels
  for(const z of[1,-1]){const n=[6,10,16][F];g.rooster(n,[3,5,8][F],verf((u,v)=>{const a=u*TAU,b=v*Math.PI,s=Math.pow(Math.sin(b),.7);return[11.2+Math.cos(b)*.0+(Math.sin(a)*s)*.85,13.9+Math.cos(a)*s*.95,(9.2-Math.cos(b)*1.9)*z];},staal(8)),{mat:M.lak},z<0);
    if(F){const s=staal(3);g.stuk([[10.3,13.2,7.7*z],[10.3,13.2,10.7*z],[10.3,14.6,10.7*z],[10.3,14.6,7.7*z]].map(q=>q.concat(s)),z>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],{mat:M.glas});}
    arm([11.4,12,5*z],[11.4,13.6,8*z],.4,.12);}
  // halo
  const buis=(P,r,n,m,s,k)=>{const Q=P.map(q=>q),st=(t)=>{const a=kromme(Q,Math.max(0,t-.02)),b=kromme(Q,Math.min(1,t+.02));const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l];};
    g.rooster(n,k||8,verf((u,v)=>{const p=kromme(Q,u),t=st(u),a=v*TAU;let e=[t[2],0,-t[0]];const l=Math.hypot(e[0],e[2])||1;e=l<.05?[0,0,1]:[e[0]/l,0,e[2]/l];const f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],R=typeof r==='function'?r(u):[r,r];
      return[p[0]+(e[0]*Math.cos(a)*R[0]+f[0]*Math.sin(a)*R[1]),p[1]+(e[1]*Math.cos(a)*R[0]+f[1]*Math.sin(a)*R[1]),p[2]+(e[2]*Math.cos(a)*R[0]+f[2]*Math.sin(a)*R[1])];},s),{mat:m,kleur:ao},false);};
  buis([[-4.6,13.2,-4.9],[-1,15.2,-5.4],[4,16.6,-5],[8.6,17,-3.4],[11.4,16.9,0],[8.6,17,3.4],[4,16.6,5],[-1,15.2,5.4],[-4.6,13.2,4.9]],()=>[.62,.72],[8,20,48][F],M.kool,staal(o.halo===undefined?9:o.halo),[3,6,12][F]);
  buis([[11.3,16.8,0],[13.6,14.8,0],[15.8,12.1,0]],()=>[.34,.8],[3,5,10][F],M.kool,staal(9),[5,7,10][F]);
  // helm, kraag en stuur
  {const hx=2.9,hy=13.8,r=2.95;g.rooster([10,20,40][F],[6,11,26][F],(u,v)=>{const a=(u-.5)*360,q=D.helmPunt(a,90-v*140);return[hx+q[0]*r,hy+q[1]*r,q[2]*r,(HE.x+(1-u)*HE.w)/AT,(HE.y+v*140/150*HE.h)/AT];},{mat:M.helm},false);
    buis([[7,12.7,-4.1],[2,13.1,-4.4],[-1.6,13.6,-3.6],[-2.8,13.9,0],[-1.6,13.6,3.6],[2,13.1,4.4],[7,12.7,4.1]],()=>[.95,.9],[6,12,26][F],M.mat,staal(2),[3,5,10][F]);
    if(F){g.doos(9.2,11,0,.7,2,4.4,{mat:M.mat,kleur:[.03,.03,.035]});}
    g.rooster([6,10,16][F],[3,4,7][F],verf((u,v)=>{const a=(u-.5)*TAU,b=v*Math.PI*.5;return[2.4+Math.cos(a)*Math.sin(b)*3.2,9.6+Math.cos(b)*2.4,Math.sin(a)*Math.sin(b)*4.2];},staal(7)),{mat:M.mat},false);}   // schouders
  // camera op de luchthapper, antenne en buis op de neus
  g.doos(-6.4,18.4,0,2.2,1.1,.6,{mat:M.kool,kleur:[.02,.02,.025]});plaat3(g,[[-5.2,19.4],[-7.7,19.4],[-7.9,20.1],[-5.6,20.1]],0,1.9,staal(5),M.lak);
  if(F){plaat3(g,[[27,11.2],[26.4,11.2],[26.2,14],[26.5,14]],0,.16,staal(2),M.kool);plaat3(g,[[21.5,11.9],[20.9,11.9],[20.7,13.6],[21,13.6]],1,.16,staal(2),M.kool);}
  if(o.schim)for(const[x,z,st,b]of D.WIEL)g.rooster(9,2,(u,v)=>{const r=v>.7?0:st/SCH,a=u*TAU,k=Math.sign(z);return[x/SCH+Math.cos(a)*r,st/SCH+Math.sin(a)*r,(Math.abs(z)-b/2+(v?b:0))/SCH*k];},{},z>0);   // ruwe wielen, enkel voor de schaduw
  for(let i=0;i<g.P.length;i++)g.P[i]*=SCH;
  // de doosjes hebben geen plaats op het blad: geef ze het witte vakje, dan telt enkel hun eigen kleur
  const w=staal(10);for(let i=0;i<g.U.length;i+=2)if(!g.U[i]&&!g.U[i+1]){g.U[i]=w[0];g.U[i+1]=w[1];}
  return g.maak(true);
};
function plaat3(g,P,z,d,s,m,uv){   // een plat stuk met een dikte, recht op z. P is een bolle omtrek in x en y
  const p=[],T=[],n=P.length;let op=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];op+=a[0]*b[1]-b[0]*a[1];}const Q=op<0?P.slice().reverse():P,c=(q,k)=>s||uv(q[0],q[1],k);
  for(const k of[1,-1]){const b=p.length;for(const q of Q)p.push([q[0],q[1],z+k*d/2].concat(c(q,k)));for(let i=1;i<n-1;i++)k>0?T.push(b,b+i,b+i+1):T.push(b,b+i+1,b+i);}
  g.stuk(p,T,{mat:m,hoekig:1});const e=[],E=[];for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],k=e.length;e.push([a[0],a[1],z+d/2].concat(c(a)),[a[0],a[1],z-d/2].concat(c(a)),[b[0],b[1],z-d/2].concat(c(b)),[b[0],b[1],z+d/2].concat(c(b)));E.push(k,k+1,k+2,k,k+2,k+3);}
  g.stuk(e,E,{mat:m,hoekig:1});
}

/* Het wiel: straal 1 en breedte 1, om de z-as, de buitenkant naar +z. */
const BANDP=[[.655,.4],[.67,.49],[.72,.515],[.85,.52],[.93,.485],[.975,.42],[.995,.33],[1,.2],[1,-.2],[.995,-.33],[.975,-.42],[.93,-.485],[.85,-.52],[.66,-.5]];
D.wielVorm=fijn=>{
  const g=new Bouwer(),n=[12,20,56][fijn],BP=fijn>1?BANDP:[0,1,3,5,7,8,10,12,13].map(i=>BANDP[i]),ho=[.55,.02,0],uv=(x,y,r)=>[.25+x*.245,.25+y*.245];
  g.rooster(n,BP.length-1,(u,v,i,j)=>{const a=u*TAU,[r,z]=BP[j],x=Math.cos(a)*r,y=Math.sin(a)*r;const q=r>.96?[u*6%1*.98,.55+(.45-z)*.44]:uv(z<0?-x:x,y);return[x,y,z,q[0],q[1]];},{mat:[.82,0,0]},true);   // aan de binnenkant de letters spiegelen, zodat je ze ook daar kan lezen
  // velg, naar foto's van 18 duim F1-velgen: blinkende rand, een kuip en tien smalle spaken, aan beide kanten (in de pits zie je ook de binnenkant)
  const staal_=[.24,.88,0],W_=[.95,.05];
  for(const k of[1,-1]){const V=k>0?[[.665,.42],[.645,.4],[.62,.37],[.6,.16],[.16,.16]]:[[.665,.5],[.64,.49],[.615,.46],[.6,.06],[.16,.06]],P=(r,a,z,q)=>[Math.cos(a)*r,Math.sin(a)*r,z*k,q?q[0]:W_[0],q?q[1]:W_[1]];
    g.rooster(n,3,(u,v,i,j)=>P(...[V[j][0],u*TAU,V[j][1]]),{mat:staal_},k<0);
    g.rooster(n,1,(u,v,i,j)=>{const a=u*TAU,r=j?0:.6;return P(r,a,V[3][1],uv(Math.cos(a)*r,Math.sin(a)*r));},{mat:[.4,.6,0]},k<0);
    if(fijn){const z0=k>0?.4:.3,z1=k>0?.34:.38,d=V[3][1];for(let i=0;i<10;i++){const a=i/10*TAU,h=(r,b)=>a+b/r,S=(b0,q0,b1,q1)=>g.rooster(1,1,(u,v)=>{const r=v?.13:.62,w=v?.034:.052,z=v?z0:z1,b=u?b1:b0,q=u?q1:q0;return P(r,h(r,b*w),q<0?d:z-q);},{mat:staal_,hoekig:1},k<0);
        S(-1,-1,-1,.05);S(-1,.05,0,0);S(0,0,1,.05);S(1,.05,1,-1);}   // twee schuine vlakken met een nok, zo vangt elke spaak het licht
      g.rooster(n,2,(u,v,i,j)=>P([.17,.14,0][j],u*TAU,z0+[-.05,.03,.03][j]),{mat:staal_},k<0);g.rooster(n,2,(u,v,i,j)=>P([.085,.075,0][j],u*TAU,z0+[.02,.07,.07][j]),{mat:[.3,.5,0],kleur:[.75,.03,.04]},k<0);}}
  return g.maak(true);
};
D.ringVorm=fijn=>{   // de gekleurde bogen op de zijkant van de band, en een smalle ring
  const g=new Bouwer(),n=[7,12,26][fijn];for(const z of[1,-1]){for(const b of[-.45,Math.PI-.45])g.rooster(n,1,(u,v)=>{const a=b+u*2.35,r=smal(.75,.89,v);return[Math.cos(a)*r,Math.sin(a)*r,z*.532,0,0];},{mat:[.6,0,0]},z>0);
    g.rooster(n*2,1,(u,v)=>{const a=u*TAU,r=smal(.685,.715,v);return[Math.cos(a)*r,Math.sin(a)*r,z*.525,0,0];},{mat:[.6,0,0]},z>0);}return g.maak(true);
};
D.wielBlad=()=>canvasje(512,512,(g,w)=>{
  g.fillStyle='#0f1012';g.fillRect(0,0,w,w);g.save();g.translate(128,128);const s=125.4;
  g.fillStyle='#121315';g.beginPath();g.arc(0,0,s,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;for(const r of[.98,.9,.72,.69]){g.beginPath();g.arc(0,0,r*s,0,TAU);g.stroke();}
  g.fillStyle='rgba(255,255,255,.8)';g.font='700 13px Outfit,Arial,sans-serif';g.textAlign='center';for(const[t,b]of[['RACEBAAS',2.55],['GRIP 27',5.7]])for(let i=0;i<t.length;i++){g.save();g.rotate(b+(i-t.length/2)*.115+Math.PI/2);g.fillText(t[i],0,-.775*s);g.restore();}
  g.fillStyle='#c4c9d2';g.beginPath();g.arc(0,0,s*.66,0,TAU);g.fill();g.fillStyle='#17181c';g.beginPath();g.arc(0,0,s*.6,0,TAU);g.fill();g.strokeStyle='#d4d9e2';g.lineWidth=s*.085;for(let i=0;i<10;i++){const a=i/10*TAU;g.beginPath();g.moveTo(Math.cos(a)*s*.1,Math.sin(a)*s*.1);g.lineTo(Math.cos(a)*s*.62,Math.sin(a)*s*.62);g.stroke();}
  g.fillStyle='#c9ced8';g.beginPath();g.arc(0,0,s*.17,0,TAU);g.fill();g.fillStyle='#d3222a';g.beginPath();g.arc(0,0,s*.09,0,TAU);g.fill();g.restore();g.fillStyle='#dde1e9';g.fillRect(440,0,72,72);   // dit lichte vakje is het blanke metaal van de velg
  const r=zaad(4);g.fillStyle='#101113';g.fillRect(0,270,w,242);for(let i=0;i<2600;i++){g.fillStyle=r()<.5?'rgba(255,255,255,'+r()*.07+')':'rgba(0,0,0,'+r()*.35+')';g.fillRect(r()*w,282+r()*205,2+r()*9,1+r()*1.6);}
});

/* De beschildering, op één blad: romp, zijkanten, vleugels, helm en effen vakjes. */
const STEUN=[['RACEBAAS','NIMBO','VOLTARO'],['KRAAK','ZONNIG','PIXO'],['NIMBO','IJSBEER','KWIK'],['GOLF 9','PIXO','NIMBO'],['VOLTARO','KWIK','BLITS'],['TWIJG','ZONNIG','KRAAK']];   // verzonnen reclame
const lichtheid=h=>{const n=parseInt(h.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11;};
D.lakBlad=(o,k)=>canvasje(AT*k,AT*k,(g)=>{   // o: {l lak, nr, helm, cam, team}; k schaal
  const l=vulLak(o.l),v0=l.a,steun=o.spons?[sponsorVan(o.spons).naam.toUpperCase(),sponsorVan(o.spons).naam.toUpperCase(),STEUN[0][1]]:STEUN[(o.team||0)%STEUN.length],op=licht3(l.a),pas=(t,h,n)=>Math.round(h*Math.min(1,n/t.length));g.scale(k,k);g.fillStyle=l.a;g.fillRect(0,0,AT,AT);
  const vak=(x,y,w,h,fn)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore();};
  const tekst=(t,x,y,h,kl2,om,rand,vet)=>{g.save();g.translate(x,y);if(om)g.rotate(Math.PI);g.font=(vet||'italic 800')+' '+h+'px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(rand){g.strokeStyle=rand;g.lineWidth=h*.16;g.strokeText(t,0,0);}g.fillStyle=kl2;g.fillText(t,0,0);g.restore();};
  // romp
  vak(0,0,AT,400,()=>{
    g.fillStyle=l.a;g.fillRect(0,0,AT,400);g.save();g.translate(52*PX,200);g.scale(PX,PX*1.55);patroon(g,l);g.restore();
    g.fillStyle='#101116';for(const s of[1,-1]){g.beginPath();g.moveTo(0,200+s*150);g.lineTo(430,200+s*168);g.lineTo(700,200+s*128);g.lineTo(AT,200+s*70);g.lineTo(AT,200+s*200);g.lineTo(0,200+s*200);g.fill();}   // zwarte onderkant
    g.strokeStyle='rgba(0,0,0,.42)';g.lineWidth=1.4;g.beginPath();for(const x of[29,16.5,-10,-31]){const X=(x+52)*PX;g.moveTo(X,40);g.lineTo(X,360);}for(const s of[1,-1]){g.moveTo((-10+52)*PX,200+s*74);g.lineTo(60,200+s*56);g.moveTo((16.5+52)*PX,200+s*44);g.lineTo((46+52)*PX,200+s*30);}g.stroke();
    for(const s of[1,-1])for(let i=0;i<7;i++){g.fillStyle='rgba(0,0,0,.75)';g.save();g.translate((-19-i*2.1+52)*PX,200+s*(88-i*3));g.rotate(s*.35);g.fillRect(-3,-13,6,26);g.restore();}   // koelsleuven
    g.fillStyle='rgba(255,255,255,.5)';for(const s of[1,-1])for(let i=0;i<12;i++){g.beginPath();g.arc((29.6+52)*PX,200+s*(i*5+4),.9,0,TAU);g.arc((-9.4+52)*PX,200+s*(i*8+6),.9,0,TAU);g.fill();}
    for(const s of[1,-1]){const om=s<0;
      tekst(steun[0],(23+52)*PX,200+s*66,pas(steun[0],25,9),op,om);tekst(steun[2],(-27+52)*PX,200+s*42,15,'#fff',om,'rgba(0,0,0,.55)');
      tekst(String(o.nr),(-33+52)*PX,200+s*22,33,'#fff',om,'rgba(0,0,0,.75)','800');}
    g.save();if(o.spons)for(const s of[1,-1]){g.save();g.translate((-18.5+52)*PX,200+s*44);if(s<0)g.rotate(Math.PI);g.scale(.42,.42);g.translate(-60,-60);sponsorLogo(g,o.spons);g.restore();}   // het logo op de motorkap
    g.translate((41.5+52)*PX,200);g.rotate(-Math.PI/2);g.font='800 36px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(o.nr,0,0);g.fillStyle='#fff';g.fillText(o.nr,0,0);g.restore();
  });
  // zijkanten
  for(const s of[1,-1]){const y0=s>0?404:648;vak(0,y0,551,247,()=>{g.fillStyle=l.a;g.fillRect(0,y0,551,247);g.save();g.translate(44*PX,s>0?404:896);g.scale(PX,PX*2.15*s);g.translate(0,-4.4);patroon(g,l);g.restore();
    const Y=a=>s>0?404+a*PX:896-a*PX;g.fillStyle='#0e0f14';g.beginPath();g.moveTo(551,Y(18.5));g.quadraticCurveTo(300,Y(20.5),130,Y(12.5));g.lineTo(0,Y(9));g.lineTo(0,Y(26));g.lineTo(551,Y(26));g.fill();
    g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.4;g.beginPath();g.moveTo((-2+44)*PX,Y(0));g.lineTo((-4+44)*PX,Y(24));g.moveTo((-24+44)*PX,Y(0));g.lineTo((-25+44)*PX,Y(24));g.stroke();
    for(let i=0;i<9;i++){g.fillStyle='rgba(0,0,0,.72)';g.save();g.translate((-9-i*1.7+44)*PX,Y(5.4-i*.12));g.rotate(-s*.28);g.fillRect(-2.4,-19,4.8,38);g.restore();}
    tekst(steun[1],(0.6+44)*PX,Y(13.2),pas(steun[1],33,6.4),op,s<0);});}
  // vleugels, eindplaten
  vak(VW.x,VW.y,VW.w,VW.h,()=>{g.fillStyle=v0;g.fillRect(VW.x,VW.y,VW.w,VW.h);g.fillStyle='#0a0b0e';g.fillRect(VW.x,VW.y,VW.w,VW.h*.45);g.fillStyle=l.c;g.fillRect(VW.x,VW.y+VW.h*.71,VW.w,VW.h*.06);for(const s of[-1,1])tekst(steun[2],VW.x+VW.w/2+s*142,VW.y+VW.h*.62,20,licht3(v0),1);});
  vak(AW.x,AW.y,AW.w,AW.h,()=>{g.fillStyle=v0;g.fillRect(AW.x,AW.y,AW.w,AW.h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(AW.x,AW.y+AW.h*.8,AW.w,3);
    tekst(steun[0],AW.x+AW.w/2,AW.y+AW.h*.27,42,licht3(v0));tekst(steun[2],AW.x+AW.w/2,AW.y+AW.h*.66,24,licht3(v0));});
  vak(EV.x,EV.y,EV.w,EV.h,()=>{g.fillStyle=l.c;g.fillRect(EV.x,EV.y,EV.w,EV.h);g.fillStyle=l.a;g.fillRect(EV.x,EV.y+EV.h*.72,EV.w,EV.h*.08);});
  vak(EA.x,EA.y,EA.w,EA.h,()=>{g.fillStyle=l.c;g.fillRect(EA.x,EA.y,EA.w,EA.h);g.fillStyle=v0;g.fillRect(EA.x,EA.y+EA.h*.66,EA.w,EA.h*.34);tekst(String(o.nr),EA.x+EA.w*.5,EA.y+EA.h*.37,42,licht3(l.c),0,0,'800');});
  // helm: het midden van het vak is de voorkant
  vak(HE.x,HE.y,HE.w,HE.h,()=>{const h=o.helm||['#fff','#333','#c00',0],mx=HE.x+HE.w/2,X=q=>mx-q/360*HE.w,Y=f=>HE.y+(90-f)/150*HE.h;D.helmVerf(g,HE.x,HE.y,HE.w,HE.h,h);
    // vizier met een strook bovenaan, rubberen rand, draaipunt en luchtgaten
    const viz=(d,k)=>{g.beginPath();g.moveTo(X(-112),Y(18+d));g.quadraticCurveTo(X(0),Y(14.5+d),X(112),Y(18+d));g.lineTo(X(113+d),Y(6-d));g.quadraticCurveTo(X(88),Y(-15-d),X(50),Y(-15-d));g.quadraticCurveTo(X(0),Y(-12.5-d),X(-50),Y(-15-d));g.quadraticCurveTo(X(-88),Y(-15-d),X(-113-d),Y(6-d));g.closePath();g.fillStyle=k;g.fill();};
    const v=g.createLinearGradient(0,Y(18),0,Y(-15));v.addColorStop(0,'#39506e');v.addColorStop(.4,'#141c28');v.addColorStop(1,'#07090d');viz(1.6,'#08090c');viz(0,v);g.save();g.clip();g.fillStyle=h[4]||h[2];g.fillRect(X(125),Y(20),X(-125)-X(125),Y(8)-Y(20));g.restore();
    g.fillStyle='#0b0c10';for(const q of[-1,1]){g.beginPath();g.arc(X(q*109),Y(15),5,0,TAU);g.fill();g.fillRect(X(q*23)-8,Y(-18.5),16,3);}});
  // effen vakjes
  const eff=['#0c0d0f','#aab0bb','#040405','#5d6f86','#ff2a1c',o.cam||'#14161c',l.a,l.b,l.c,'#141519','#ffffff'];eff.forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*ST.m,ST.y,ST.m,ST.m);});
  g.fillStyle='rgba(255,255,255,.035)';for(let y=0;y<14;y++)for(let x=0;x<14;x++)if((x+y)%4<2)g.fillRect(x*4,ST.y+y*4,4,4);   // weefsel van de koolstof
});

/* Materiaal voor de auto's: ruwheid, metaal en gloed komen per punt mee (aMat). */
D.gloed={value:1};
/* Afwerking van de lak: [ruwheid, metaal, glinstering, parelmoer]. */
const AFW={glans:[.24,.1,0,0],metaal:[.3,.62,1,0],mat:[.66,0,0,0],chroom:[.17,.5,.35,1]};
D.flits={value:-99};   // waar de lichtflits over de lak loopt, in de lengte van de auto (enkel in de studio)
D.afwerking=(m,g)=>{m.lak_.value.set(...(AFW[g]||AFW.glans));if(m.clearcoat!==undefined)m.clearcoat=g==='mat'?0:1;};
D.autoMat=(o,fysisch,extra)=>{
  const m=new H3[fysisch?'MeshPhysicalMaterial':'MeshStandardMaterial'](Object.assign({vertexColors:true},o));
  m.lak_={value:new H3.Vector4(...AFW.glans)};m.customProgramCacheKey=()=>'auto'+(fysisch?1:0)+(extra?1:0);
  m.onBeforeCompile=s=>{s.uniforms.uGloed=D.gloed;s.uniforms.uLak=m.lak_;s.uniforms.uFlits=D.flits;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aMat;varying vec3 vMat;varying float vPx;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMat=aMat;vPx=position.x+position.y*.55;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMat;varying float vPx;uniform float uGloed,uFlits;uniform vec4 uLak;').replace('#include <roughnessmap_fragment>','float lak_=step(abs(vMat.x-.3)+abs(vMat.y-.12),.02);float roughnessFactor=mix(vMat.x,uLak.x,lak_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vMat.y,uLak.y,lak_);'+(fysisch?'\n#ifdef USE_UV\n{vec2 f_=floor(vUv*1500.);float k_=fract(sin(dot(f_,vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb*=1.+lak_*uLak.z*(k_*k_*k_*.8-.15);roughnessFactor+=lak_*uLak.z*(k_-.5)*.16;}\n#endif':''))
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vMat.z*uGloed;\n{float v_=abs(dot(normalize(vNormal),normalize(vViewPosition)));vec3 r_=.5+.5*cos(6.2832*(v_*1.15+vec3(.0,.33,.67)));float y_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+r_*(.16+.7*y_),lak_*uLak.w*.42);'+(fysisch?'float q_=(vPx-uFlits)/1.5;totalEmissiveRadiance+=lak_*(diffuseColor.rgb*.8+.5)*(exp(-q_*q_)+.35*exp(-(q_+2.6)*(q_+2.6)*5.));':'')+'}').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=step(vMat.x,.35)*max(lak_,step(vMat.x,.2));\n#endif');
    if(extra)extra(s);};
  return m;
};
D.lakVan=a=>({spons:a.mij?sponsorOpAuto():null,l:vulLak(teamLak(a.team)),nr:nummer(a.code),team:a.team,helm:ALLES[a.code]?ALLES[a.code].h:HELMEN[(a.team*2+a.j)%HELMEN.length],cam:a.j?'#ffe14a':'#14161c'});
// plaats van de vier wielen: [x, z, straal, breedte], in wereldmaten
D.WIEL=[[31,1],[31,-1],[-33.5,1],[-33.5,-1]].map(([x,z])=>{const v=x>0;return[x*SCH,z*(v?15:14.3)*SCH,(v?6.75:6.95)*SCH,(v?6.4:8.2)*SCH];});
/* Een auto zonder zijn voor- of achtervleugel, en die vleugel apart: dezelfde punten, met andere driehoeken. SPIL: waar de losse vleugel om draait. */
D.SPIL={voor:[43*SCH,3.5*SCH],achter:[-45*SCH,13*SCH]};
D.breek=(g,deel)=>{const k=g.gebroken||(g.gebroken={});if(k[deel])return k[deel];const P=g.attributes.position.array,I=g.index.array,A=[],B=[],hoort=deel==='voor'?i=>P[i*3]>36*SCH:i=>P[i*3]<-38.5*SCH&&P[i*3+1]>8*SCH;
  for(let i=0;i<I.length;i+=3)(hoort(I[i])&&hoort(I[i+1])&&hoort(I[i+2])?B:A).push(I[i],I[i+1],I[i+2]);
  const maak=L=>{const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(L);q.boundingSphere=g.boundingSphere;q.vast=true;return q;};return k[deel]={zonder:maak(A),los:maak(B)};};
D.SCH=SCH;D.kromme=kromme;D.opX=opX;D.staal=staal;D.plaat3=plaat3;D.ringKleur=b=>{const c=new H3.Color(b==='H'?'#6d7380':(SOORT[b]||SOORT.M).kleur);c.multiplyScalar(.72);if(b==='Z')c.g*=.4,c.b*=.4;return c;};
})();

/* ================= het circuit ================= */
(()=>{
'use strict';
let HB=19,HX=0;   // halve breedte van de baan van deze wereld, en hoeveel dat meer is dan de smalste: zoveel schuiven muren, hekken en palen op
const D=DRIE,smal=(a,b,t)=>a+(b-a)*t,zacht=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t);},hex=h=>new THREE.Color(h);
/* Licht en lucht per sfeer. zon: [richting in graden, hoogte], zk: kleur en kracht, lucht: [boven, midden, horizon], mist: dichtheid,
   hemel: [van boven, van onder, kracht], wolk: hoeveel wolken, eind: wat er aan de horizon staat, licht: belichting. nacht: het licht komt van de lampen langs de baan. */
const SFEER3={
  park:{zon:[222,43],zk:['#fff0d2',3.1],lucht:['#2f6fc0','#7db4e6','#d6e6ee'],mist:3.6,hemel:['#b4d2f5','#5c6a3a',.72],wolk:.75,eind:'bomen',licht:.92},
  bos:{zon:[238,33],zk:['#ffe2b0',3.3],lucht:['#3a73b8','#93bde0','#f0e2c8'],mist:5,hemel:['#a9c8ec','#4d5c30',.66],wolk:.6,eind:'bergen',licht:.95},
  veld:{zon:[214,47],zk:['#fff2d8',3],lucht:['#2c6cc4','#79b3ea','#dceaf2'],mist:3.4,hemel:['#b8d4f5','#6a7440',.74],wolk:1,eind:'velden',licht:.9},
  droog:{zon:[246,25],zk:['#ffc98a',3.6],lucht:['#3b6cae','#9dbad2','#ffd9a6'],mist:4.6,hemel:['#a8bfe2','#7a6a40',.62],wolk:.45,eind:'bergen',licht:.96},
  palmen:{zon:[228,38],zk:['#ffedcc',3.2],lucht:['#1f78cc','#62bfe8','#d8f0ee'],mist:3.2,hemel:['#a8d6f5','#6b7a4a',.75],wolk:.65,eind:'stad',licht:.9},
  stad:{zon:[236,36],zk:['#ffe8c4',3.2],lucht:['#2a74c6','#78bce8','#e4ecec'],mist:3.4,hemel:['#aed2f5','#8a7c68',.72],wolk:.35,eind:'kust',licht:.9},
  stadzand:{zon:[250,27],zk:['#ffcf95',3.5],lucht:['#3f74b4','#a2bfd4','#ffdcab'],mist:4.6,hemel:['#aac2e4','#8f7852',.64],wolk:.3,eind:'stad',licht:.95},
  stadnacht:{nacht:1,zon:[200,62],zk:['#dfe9ff',2.5],lucht:['#040710','#0a1428','#263056'],mist:4.6,hemel:['#5a76c4','#2a2c44',.42],wolk:.25,eind:'nachtstad',licht:1.12},
  neon:{nacht:1,zon:[205,62],zk:['#ffe9dc',2.5],lucht:['#05040d','#120c24','#3c2040'],mist:4.6,hemel:['#7a5cc0','#3a2440',.44],wolk:.2,eind:'nachtstad',licht:1.12},
  kustnacht:{nacht:1,zon:[210,62],zk:['#f2ecff',2.6],lucht:['#04070f','#0e1a30','#3a4a66'],mist:4.2,hemel:['#5c7cc0','#3a3428',.42],wolk:.15,eind:'nachtstad',licht:1.12},
  palmnacht:{nacht:.75,zon:[285,30],zk:['#ffd0a0',2.3],lucht:['#141a40','#5a3a6a','#ff9a5a'],mist:4.2,hemel:['#8a86d0','#6a4a3a',.62],wolk:.6,eind:'nachtstad',licht:1.05},
  woestijnnacht:{nacht:1,zon:[200,60],zk:['#fff0d8',2.6],lucht:['#050811','#101a30','#4a4250'],mist:4,hemel:['#5a74b8','#5a4028',.4],wolk:0,eind:'duinen',licht:1.12},
};
let vast=null;   // vast: vormen en plaatjes die voor elk circuit dezelfde zijn

/* ---------- plaatjes die zich herhalen ---------- */
function golfKaart(n){   // naadloze golfjes: rood en groen is de helling, blauw de hoogte. Dient voor water, plassen en vlekken in gras en asfalt
  const r=zaad(77),G=[];for(let i=0;i<26;i++){const k=1+Math.floor(r()*r()*13),a=r()*TAU;G.push([Math.round(Math.cos(a)*k),Math.round(Math.sin(a)*k),r()*TAU,1/(1+Math.pow(k,1.15))]);}
  return D.canvasje(n,n,g=>{const d=g.createImageData(n,n),q=d.data,H=new Float32Array(n*n);let mi=9,ma=-9;const S=new Float32Array(n+1);for(let i=0;i<=n;i++)S[i]=Math.sin(i/n*TAU);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){let h=0;for(const[a,b,p,k]of G)h+=S[((a*x+b*y+Math.floor(p/TAU*n))%n+n)%n]*k;H[y*n+x]=h;if(h<mi)mi=h;if(h>ma)ma=h;}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,h=H[i],dx=H[y*n+(x+1)%n]-h,dy=H[((y+1)%n)*n+x]-h;q[i*4]=128+dx*420;q[i*4+1]=128+dy*420;q[i*4+2]=(h-mi)/(ma-mi)*255;q[i*4+3]=255;}g.putImageData(d,0,0);});
}
const korrelKaart=()=>D.canvasje(512,512,(g,w)=>{   // rood: gras en zand, groen: asfalt
  const r=zaad(5),d=g.createImageData(w,w),q=d.data;for(let i=0;i<w*w;i++){q[i*4]=118+r()*36;const a=r();q[i*4+1]=a<.06?200+r()*50:a<.2?70+r()*30:112+r()*34;q[i*4+3]=255;}g.putImageData(d,0,0);
  g.globalCompositeOperation='lighter';g.lineWidth=1.3;for(let i=0;i<5200;i++){const x=r()*w,y=r()*w,l=3+r()*9,a=-Math.PI/2+(r()-.5)*1.9;g.strokeStyle='rgb('+Math.floor(r()*78)+',0,0)';for(const[ox,oy]of[[0,0],[w,0],[0,w]]){if(ox&&x>9||oy&&y>9)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke();}}
  g.globalCompositeOperation='multiply';for(let i=0;i<2600;i++){const x=r()*w,y=r()*w,l=3+r()*8,a=r()*TAU;g.strokeStyle='rgb('+(120+Math.floor(r()*90))+',255,255)';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
});
const wolkKaart=()=>D.canvasje(1024,512,(g,w,h)=>{
  const r=zaad(12),b=(k)=>{const c=doek(64,64),q=c.getContext('2d'),v=q.createRadialGradient(32,32,2,32,32,32);v.addColorStop(0,'rgba('+k+',.55)');v.addColorStop(.5,'rgba('+k+',.24)');v.addColorStop(1,'rgba('+k+',0)');q.fillStyle=v;q.fillRect(0,0,64,64);return c;},wit=b('255,255,255'),gr=b('168,180,200');
  for(let i=0;i<17;i++){const y=h*(.98-Math.pow(r(),1.2)*.8),s=.35+(h-y)/h*1.5,x=r()*w,br=(50+r()*120)*s,n=34;for(let laag=0;laag<2;laag++)for(let j=0;j<n;j++){const u=(r()-.5)*2,p=1-u*u,X=x+u*br,Y=y-(laag?9*s:0)-r()*p*26*s,m=(9+r()*17*p)*s*(laag?.95:1.1);for(const o of[-w,0,w])g.drawImage(laag?wit:gr,X+o-m,Y-m*.7,m*2,m*1.4);}}
  for(let i=0;i<26;i++){const y=h*r()*.6,x=r()*w,l=120+r()*220;g.globalAlpha=.16;for(const o of[-w,0,w])g.drawImage(wit,x+o,y,l,5+r()*9);}g.globalAlpha=1;
});
function eindKaart(soort,F3){   // wat er ver weg aan de horizon staat, al in de kleur van de mist
  return D.canvasje(2048,256,(g,w,h)=>{
    const r=zaad(soort.length*7+3),hor=hex(F3.lucht[2]),meng=(k,t)=>{const c=hex(k).lerp(hor,t);return'#'+c.getHexString();},golf=(hoog,ruw,k,voet)=>{const f=[];for(let i=0;i<7;i++)f.push([Math.round((1+i*1.7)*ruw),r()*TAU,1/(1+i*.75)]);g.fillStyle=k;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=3){let y=0;for(const[n,p,a]of f)y+=Math.sin(x/w*TAU*n+p)*a;g.lineTo(x,h-voet-hoog*(.55+.2*y));}g.lineTo(w,h);g.fill();};
    if(soort==='bergen'||soort==='kust'){golf(150,2,meng('#5a7090',.72),10);golf(105,3,meng('#4d6a6c',.55),6);golf(66,5,meng(soort==='kust'?'#6c7a58':'#3c5a38',.38),4);}
    if(soort==='velden'){golf(46,3,meng('#6f8f6a',.62),4);golf(28,6,meng('#4f7a3c',.4),2);}
    if(soort==='bomen'){golf(62,3,meng('#6f90a0',.68),6);}
    if(soort==='duinen'){golf(60,3,meng('#3a3040',.45),6);golf(34,5,meng('#5a4434',.3),2);}
    if(soort==='bomen'||soort==='velden'||soort==='bergen'){const k=meng('#2f5a2c',.34);g.fillStyle=k;for(let i=0;i<900;i++){const x=r()*w,m=5+r()*9;g.beginPath();g.arc(x,h-6-r()*13,m,0,TAU);g.fill();}}
    if(soort==='stad'||soort==='nachtstad'||soort==='kust'){const nacht=soort==='nachtstad';for(let laag=0;laag<3;laag++)for(let i=0,x=0;x<w;i++){const b=14+r()*34,t=soort==='kust'?14+r()*26:(laag?1:1.5)*(18+r()*r()*(150-laag*36));g.fillStyle=meng(nacht?['#1c2546','#161d38','#10162c'][laag]:['#8b98ac','#77859b','#6c7688'][laag],nacht?.34-laag*.12:.6-laag*.14);g.fillRect(x,h-t,b,t);
        if(nacht)for(let k=0;k<b*t/60;k++){g.fillStyle=['rgba(255,214,140,.85)','rgba(190,215,255,.7)','rgba(255,240,205,.6)','rgba(255,110,190,.7)'][Math.floor(r()*r()*4)];g.fillRect(x+2+Math.floor(r()*(b-4)/4)*4,h-t+4+Math.floor(r()*(t-6)/6)*6,2,3);}x+=b+(r()<.3?r()*12:0);}}
  });
}
// gevels: [vakken breed, vakken hoog]; nacht geeft het lichtblad met de brandende ramen
function gevelKaart(st,nacht){
  return D.canvasje(512,512,(g,w)=>{const r=zaad(st*13+2),n=st===2?16:8,m=w/n;g.fillStyle=nacht?'#000':['#ffffff','#f2f0ec','#8ea2ba'][st];g.fillRect(0,0,w,w);
    if(st===2&&!nacht){const v=g.createLinearGradient(0,0,0,w);v.addColorStop(0,'#a9c2dc');v.addColorStop(.5,'#6f8aa8');v.addColorStop(1,'#a9c2dc');g.fillStyle=v;g.fillRect(0,0,w,w);}
    for(let j=0;j<n;j++){const vol=st===2?Math.pow(r(),2.6)*.95:.2+r()*.2;for(let i=0;i<n;i++){const x=i*m,y=j*m,aan=r()<vol,k=['#ffd08a','#ffe3b0','#ffb95c','#cfe0ff','#fff0d0'][Math.floor(r()*5)],f=.16+r()*r()*.8;
      if(st===0){if(nacht){if(aan){g.globalAlpha=f;g.fillStyle=k;g.fillRect(x+m*.32,y+m*.24,m*.36,m*.54);g.globalAlpha=1;}continue;}
        g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x,y+m-3,m,3);g.fillStyle='#fbf8f0';g.fillRect(x+m*.28,y+m*.2,m*.44,m*.62);g.fillStyle='#2d3a4c';g.fillRect(x+m*.32,y+m*.24,m*.36,m*.54);g.fillStyle='rgba(170,205,235,.5)';g.fillRect(x+m*.32,y+m*.24,m*.16,m*.26);g.fillStyle='#fbf8f0';g.fillRect(x+m*.485,y+m*.24,2,m*.54);
        g.fillStyle=j%3===1?'#7d9a8c':'#8c7a66';g.fillRect(x+m*.14,y+m*.22,m*.13,m*.58);g.fillRect(x+m*.73,y+m*.22,m*.13,m*.58);if(i%2&&j%2){g.fillStyle='rgba(30,34,44,.75)';g.fillRect(x+m*.2,y+m*.76,m*.6,3);for(let q=0;q<7;q++)g.fillRect(x+m*(.21+q*.095),y+m*.6,1.6,m*.17);}}
      else if(st===1){if(nacht){if(aan){g.globalAlpha=f;g.fillStyle=k;g.fillRect(x+3,y+m*.28,m-6,m*.46);g.globalAlpha=1;}continue;}
        g.fillStyle='#38485c';g.fillRect(x+2,y+m*.26,m-4,m*.5);g.fillStyle='rgba(180,212,240,'+(.12+r()*.4)+')';g.fillRect(x+3,y+m*.28,m*.44,m*.44);g.fillRect(x+m*.52,y+m*.28,m*.44,m*.44);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,y+m*.76,m,4);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x,y+m*.9,m,2);}
      else{if(nacht){if(aan){g.globalAlpha=f*.9;g.fillStyle=k;g.fillRect(x+2,y+3,m-4,m-8);g.globalAlpha=1;}continue;}
        g.fillStyle='rgba('+(r()<.5?'255,255,255':'20,34,58')+','+r()*.24+')';g.fillRect(x+2,y+2,m-4,m-4);g.fillStyle='rgba(28,38,54,.85)';g.fillRect(x,y,2,m);g.fillRect(x,y,m,3);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+2.4,y,1,m);}}}
  });
}
const publiekKaart=()=>D.canvasje(1024,512,(g,w,h)=>{   // rijen met zittende en juichende mensen, van voren gezien
  const r=zaad(9),k=['#a8322a','#d9b13a','#e4e2dc','#39699c','#d0692a','#20283a','#5f9a66','#c07a96','#6a4a34','#ece6d8','#8f2028','#4a5262','#8fa8c0'],hd=['#dfae86','#bd855c','#7c5236','#ebc3a0'],rij=h/14;g.fillStyle='#262b36';g.fillRect(0,0,w,h);
  for(let j=0;j<14;j++){const y=j*rij;g.fillStyle='#4c5362';g.fillRect(0,y+rij-7,w,7);g.fillStyle='#191d27';g.fillRect(0,y+rij-9,w,2.5);for(let i=0;i<78;i++){const x=(i+.5)*w/78+(r()-.5)*3,op=r()<.16?-6:0,Y=y+op;if(r()<.1){g.fillStyle='#7c2a26';blok(g,x-4.5,y+13,9,13,2);g.fill();continue;}
      g.fillStyle=k[Math.floor(r()*13)];blok(g,x-5,Y+13,10,17,4);g.fill();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-5,y+25,10,5);const hk=hd[Math.floor(r()*4)];if(op){g.strokeStyle=hk;g.lineWidth=2;g.beginPath();g.moveTo(x-4,Y+16);g.lineTo(x-6.5,Y+4);g.moveTo(x+4,Y+16);g.lineTo(x+6.5,Y+4);g.stroke();}
      g.fillStyle=hk;g.beginPath();g.arc(x,Y+9,3.7,0,TAU);g.fill();g.fillStyle=r()<.4?k[Math.floor(r()*13)]:['#2a1d14','#4a3322','#8a6a40','#15120f'][Math.floor(r()*4)];g.beginPath();g.arc(x,Y+7.8,3.9,Math.PI,TAU);g.fill();}}
});
const RECL=[['NIMBO','#1450b8','#fff'],['VOLTARO','#101318','#ffd21e'],['KRAAK','#d3222a','#fff'],['ZONNIG','#ffb200','#1a1408'],['PIXO','#f4f2ec','#d3222a'],['RACEBAAS','#ff7a1a','#14213d'],['IJSBEER','#0f8fb0','#fff'],['KWIK','#f4f2ec','#1450b8'],['BLITS','#17191f','#5fe0a0'],['TWIJG','#1b7a44','#fff'],['GOLF 9','#5a22b8','#fff'],['NIMBO','#f4f2ec','#1450b8']];   // verzonnen merken
const reclameKaart=()=>D.canvasje(1024,512,(g,w,h)=>{RECL.forEach(([t,a,b],i)=>{const x=i%2*512,y=Math.floor(i/2)*h/6,H=h/6;g.fillStyle=a;g.fillRect(x,y,512,H);g.fillStyle=b;g.globalAlpha=.9;g.fillRect(x+18,y+H*.3,30,H*.4);g.beginPath();g.moveTo(x+494,y+H*.24);g.lineTo(x+470,y+H*.76);g.lineTo(x+452,y+H*.76);g.lineTo(x+476,y+H*.24);g.fill();g.globalAlpha=1;g.font='italic 800 62px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+254,y+H/2+3);});});
const hekKaart=()=>D.canvasje(128,128,(g,w)=>{g.strokeStyle='rgba(190,198,212,.9)';g.lineWidth=1.7;g.beginPath();for(let i=0;i<=8;i++){g.moveTo(i*16,0);g.lineTo(i*16,w);g.moveTo(0,i*16);g.lineTo(w,i*16);}g.stroke();g.fillStyle='rgba(120,128,144,1)';g.fillRect(0,0,6,w);});
const bandenKaart=()=>D.canvasje(512,256,(g,w,h)=>{   // boven: stapels banden van bovenaf, onder: van opzij, met rood en wit om de beurt
  g.fillStyle='#08090a';g.fillRect(0,0,w,h);const n=8,m=w/n;
  for(let i=0;i<n;i++){const x=(i+.5)*m,k=i%4<2?'#c9ccd2':'#b3252b';for(const y of[16,48]){g.fillStyle='#1b1c20';g.beginPath();g.arc(x,y,15.5,0,TAU);g.fill();g.strokeStyle='#33353b';g.lineWidth=2;g.stroke();g.fillStyle='#050506';g.beginPath();g.arc(x,y,7,0,TAU);g.fill();}
    for(let j=0;j<4;j++){const y=68+j*47,b=j===1?k:'#1d1e22',v=g.createLinearGradient(x-m/2,0,x+m/2,0);v.addColorStop(0,'rgba(0,0,0,.85)');v.addColorStop(.3,'rgba(0,0,0,0)');v.addColorStop(.6,'rgba(0,0,0,.05)');v.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=b;blok(g,x-m/2+1,y,m-2,43,11);g.fill();g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x-m/2+8,y+5,m-16,4);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x-m/2+4,y+33,m-8,8);for(let q=0;q<3;q++)g.fillRect(x-m/2+4,y+13+q*7,m-8,1.6);g.fillStyle=v;blok(g,x-m/2+1,y,m-2,43,11);g.fill();}}
});
const wolkje=()=>D.canvasje(128,64,(g)=>{const v=g.createRadialGradient(32,32,0,32,32,31);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.3,'rgba(255,255,255,.62)');v.addColorStop(.65,'rgba(255,255,255,.17)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,64,64);   // links zacht licht, rechts een rookwolk
  const r=zaad(3);for(let i=0;i<26;i++){const a=r()*TAU,l=Math.sqrt(r())*17,m=5+r()*10,x=96+Math.cos(a)*l,y=32+Math.sin(a)*l,q=g.createRadialGradient(x,y,0,x,y,m);q.addColorStop(0,'rgba(255,255,255,.3)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(64,0,64,64);}});

/* ---------- bomen ---------- */
const bladKaart=F=>D.canvasje(1024,256,(g,w)=>{   // vier vakken: loof, palmblad, spar, struik
  const r=zaad(21),t=(a,b)=>{const c=hex(F.boom[a]).lerp(hex(F.boom[b]),r());c.r=Math.min(1,c.r*1.25+.012);c.g=Math.min(1,c.g*1.12+.008);return'#'+c.getHexString();};
  for(const o of[0,768]){g.save();g.translate(o+128,128);for(let i=0;i<(o?330:430);i++){const a=r()*TAU,l=Math.pow(r(),.6)*104,x=Math.cos(a)*l,y=Math.sin(a)*l,m=(o?4.5:6)+r()*7;g.fillStyle=i<140?t(0,1):t(1,2);g.save();g.translate(x,y);g.rotate(r()*TAU);g.beginPath();g.ellipse(0,0,m,m*.55,0,0,TAU);g.fill();g.restore();}g.restore();}
  g.save();g.translate(256,128);g.lineCap='round';for(const z of[-1,1])for(let i=0;i<52;i++){const x=6+i*4.7,l=(1-Math.pow(i/52-.35,2)*1.7)*82;g.strokeStyle=t(1,2);g.lineWidth=4.6;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+l*.3,z*l*.6,x+l*.55,z*l);g.stroke();}g.strokeStyle=F.boom[2];g.lineWidth=5;g.beginPath();g.moveTo(2,0);g.lineTo(250,0);g.stroke();g.restore();
  g.save();g.translate(512,0);for(let i=0;i<620;i++){const x=r()*256,y=30+r()*196,l=26+r()*34;g.strokeStyle=t(0,r()<.5?1:2);g.lineWidth=2.4;g.beginPath();g.moveTo(x,y-20);g.lineTo(x+(r()-.5)*16,Math.min(254,y+l*.7));g.stroke();}g.restore();
});
function boomVorm(soort){   // maat 1 is de straal van de kroon in bovenaanzicht
  const b=new D.Bouwer(),r=zaad(soort.length*5),bruin=[.075,.05,.03],vlakje=(p,n,m,vak,k)=>{   // een blad van takjes op p, naar n gekeerd
    let e=[n[2],0,-n[0]];let l=Math.hypot(e[0],e[2])||1;e=l<.01?[1,0,0]:[e[0]/l,0,e[2]/l];const f=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],a=r()*TAU,c=Math.cos(a)*m,s=Math.sin(a)*m,q=(u,v)=>{const x=u*c-v*s,y=u*s+v*c;return[p[0]+e[0]*x+f[0]*y,p[1]+e[1]*x+f[1]*y,p[2]+e[2]*x+f[2]*y,vak+(u+1)/8,(v+1)/2];};
    const i0=b.N.length;b.stuk([q(-1,-1),q(1,-1),q(1,1),q(-1,1)],[0,1,2,0,2,3],{kleur:k});const L=Math.hypot(...p.map((x,i)=>i===1?(x-1.35)*1:x))||1;for(let i=i0;i<b.N.length;i+=3){b.N[i]=p[0]/L;b.N[i+1]=(p[1]-1.35)/L*.8+.35;b.N[i+2]=p[2]/L;}};
  const stam=(h,d,kr)=>b.rooster(5,1,(u,v)=>[Math.cos(u*TAU)*d*(1-v*.35)+kr*v,v*h,Math.sin(u*TAU)*d*(1-v*.35),.126,.5],{kleur:bruin},true);
  if(soort==='boom'){stam(1.1,.13,0);for(let i=0;i<30;i++){const y=1-(i+.5)/30*1.75,a=i*2.4,q=Math.sqrt(Math.max(0,1-y*y)),n=[Math.cos(a)*q,y,Math.sin(a)*q],k=.62+.75*zacht(-.8,.7,y),m=.72+r()*.24;vlakje([n[0]*m*.92,1.42+n[1]*m*.86,n[2]*m*.92],[n[0]+(r()-.5)*.8,n[1]+.25,n[2]+(r()-.5)*.8],.5+r()*.16,0,[k,k,k*.94]);}
    b.rooster(7,4,(u,v)=>{const a=u*TAU,q=Math.sin(v*Math.PI);return[Math.cos(a)*q*.66,1.4+Math.cos(v*Math.PI)*.64,Math.sin(a)*q*.66,.125,.5];},{kleur:[.5,.54,.46]},false);}
  if(soort==='struik'){for(let i=0;i<13;i++){const a=i*2.4,y=.12+(i%4)*.13,m=.44;vlakje([Math.cos(a)*m*.8,y+.1,Math.sin(a)*m*.8],[Math.cos(a)*.7,.9,Math.sin(a)*.7],.34,.75,[.6+y,.6+y,.6+y]);}}
  if(soort==='den'){stam(.9,.1,0);for(let j=0;j<5;j++){const y=.5+j*.56,R=.98*(1-j/5.6),h=.92;b.rooster(9,1,(u,v)=>{const a=u*TAU+j*.7,q=R*v+.02,g=(u*9%2<1?1:.86);return[Math.cos(a)*q*g,y+h*(1-v)-.1*v,Math.sin(a)*q*g,.5+(.02+u*.92%.96)*.25,.12+v*.86];},{kleur:q=>{const k=.62+.75*zacht(.05,.95,Math.hypot(q[0],q[2]))*(.6+.12*j);return[k,k,k];}},false);}
    b.rooster(6,1,(u,v)=>[Math.cos(u*TAU)*v*.4,3.5-v*3,Math.sin(u*TAU)*v*.4,.6,.6],{kleur:[.3,.34,.3]},false);}
  if(soort==='palm'){stam(2.25,.1,.16);for(let i=0;i<11;i++){const a=i/11*TAU+(i%2)*.2,st=i%3===0?.75:.35,lg=1.25+r()*.2,c=Math.cos(a),s=Math.sin(a),k=.7+st*.4;b.rooster(4,2,(u,v)=>{const x=u*lg*(1-u*.12),y=2.25+st*u*1.05-u*u*(.95+st*.3),z=(v-.5)*.62,d=-Math.abs(v-.5)*.36*u;return[.16+x*c-z*s,y+d,x*s+z*c,.25+u*.249,v];},{kleur:[k,k,k]},true);}b.doos(.16,2.12,0,.26,.2,.26,{kleur:[.1,.07,.03]});}
  if(soort==='rots'){const h=(a,c)=>.62+.22*Math.sin(a*3+1)+.16*Math.sin(a*5+c*4);b.rooster(8,4,(u,v)=>{const a=u*TAU,c=v*Math.PI*.55,q=Math.sin(c)*h(a%TAU,0);return[Math.cos(a)*q,Math.cos(c)*.62*h(0,v)-.02,Math.sin(a)*q,.126,.5];},{hoekig:0,kleur:q=>{const k=.5+q[1]*.7;return[.42*k,.25*k,.15*k];}},false);}
  return b.maak(false);
}
D.boomVorm=boomVorm;

/* ---------- glsl-stukken die meer dan één materiaal gebruikt ---------- */
const deel={uKaart:{value:null},uVak:{value:null},uKorrel:{value:null},uGolf:{value:null},uNat:{value:0},uVaart:{value:0},uTijd:{value:0},uZon:{value:null},uZonk:{value:null},uHor:{value:null},uMid:{value:null},uTop:{value:null},uGrijs:{value:0},uGrijsk:{value:null}};
const KOPV='varying vec3 vWk;',KOPF='varying vec3 vWk;uniform sampler2D uKaart,uKorrel,uGolf;uniform vec4 uVak;uniform float uNat,uTijd;vec3 kaart(){vec2 q=(vWk.xz-uVak.xy)/uVak.zw,e=1.1/uVak.zw,o=vec2(e.x,-e.y);return(texture2D(uKaart,q+e).rgb+texture2D(uKaart,q-e).rgb+texture2D(uKaart,q+o).rgb+texture2D(uKaart,q-o).rgb)*.25;}';
const SCHADUW='#include <lights_fragment_begin>\n{vec3 k_=kaart();reflectedLight.directDiffuse*=k_.r;reflectedLight.directSpecular*=k_.r;}';
const VWK='#include <project_vertex>\nvWk=(modelMatrix*vec4(transformed,1.0)).xyz;';
const NAAO='#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=kaart().g;';
function metKaart(s){for(const k of['uKaart','uVak','uKorrel','uGolf','uNat','uTijd'])s.uniforms[k]=deel[k];s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+KOPV).replace('#include <project_vertex>',VWK);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+KOPF).replace('#include <lights_fragment_begin>',SCHADUW).replace('#include <aomap_fragment>',NAAO);}
D.autoKaart=s=>{metKaart(s);s.fragmentShader=s.fragmentShader.replace('vec3 kaart(){','vec3 kaart(){{vec3 k=texture2D(uKaart,(vWk.xz-uVak.xy)/uVak.zw).rgb;return vec3(max(k.r,.3),1.,1.);}');};
const LUCHT='uniform vec3 uZon,uZonk,uHor,uMid,uTop,uGrijsk;uniform float uGrijs;vec3 lucht(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.13,h));c=mix(c,uTop,smoothstep(.09,.6,h));float z=max(dot(d,uZon),0.);c+=uZonk*(pow(z,6.)*.10*(1.-h)+pow(z,48.)*.22)*(1.-uGrijs);float y_=dot(c,vec3(.3,.59,.11));c=mix(vec3(y_),c,.8);return mix(c,uGrijsk*(.8+.35*h),uGrijs*.88);}';
const zetU=(...n)=>{const u={};for(const k of n)u[k]=deel[k];return u;};

function luchtMat(F3){
  return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:Object.assign({uWolk:{value:vast.wolk},uW:{value:F3.wolk},uNacht:{value:F3.nacht||0}},zetU('uZon','uZonk','uHor','uMid','uTop','uGrijs','uGrijsk','uTijd')),
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 vD;uniform sampler2D uWolk;uniform float uW,uNacht,uTijd;'+LUCHT+'float ster(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float r=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);return r>.93?smoothstep(.22,.0,length(f))*fract(r*97.):0.;}\nvoid main(){vec3 d=normalize(vD);vec3 c=lucht(d);float z=max(dot(d,uZon),0.);if(uNacht<.5)c+=uZonk*(smoothstep(.9992,.9996,z)*6.+pow(z,900.)*1.6)*(1.-uGrijs);'+
      'if(d.y>.0){vec4 w=texture2D(uWolk,vec2(atan(d.z,d.x)*.4774+uTijd*.0006,1.-min(d.y/.62,1.)));float a=w.a*uW*smoothstep(.0,.05,d.y)*(1.-uGrijs);vec3 k=mix(uMid,vec3(1.),.62)*(w.rgb/max(w.a,.01))*mix(.95,.28,step(.7,uNacht))+uZonk*pow(z,5.)*.16;c=mix(c,k,a*.92);if(uNacht>.8)c+=vec3(.8,.88,1.)*ster(d.xz/(d.y+.35)*70.)*smoothstep(.12,.45,d.y)*(1.-uGrijs);}\ngl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
}

/* ---------- één circuit opbouwen, in stappen ---------- */
const naastH=(T,s,l)=>{const i=T.i(s);return[T.x[i]+T.HY[i]*l,T.y[i]-T.HX[i]*l];};
const KH=17,KL=150;   // hoogte van de brug en lengte van de oprit
function hoogte(T,s){if(!T.kruis)return 0;const d=Math.abs(((s-T.kruis[1])%T.LEN+T.LEN*1.5)%T.LEN-T.LEN/2);return d>KL?0:KH*zacht(KL,42,d);}
D.hoogte=hoogte;
/* Gebouwen, muren en tribunes zitten per soort in één vorm voor het hele circuit. Daarvan staat meestal maar een klein deel in beeld. inStukken verdeelt zo'n vorm in stukken
   van STUK driehoeken, elk met een doos eromheen, en stukkenKiezen laat enkel tekenen wat in beeld kan komen. De volgorde blijft gelijk, dus het beeld ook.
   Doorschijnende vormen (hekken, water) blijven heel: three.js tekent daar eerst alle achterkanten en dan alle voorkanten, en per stuk geeft dat andere kleuren. */
const STUK=400,kijkv=new Float64Array(24);   // kijkv: de zes vlakken rond wat de camera ziet
function inStukken(w,e){
  const g=e.geometry,I=g.index.array,P=g.attributes.position.array,n=Math.ceil(I.length/3/STUK),D_=new Float32Array(n*6);
  for(let k=0;k<n;k++){let a=1e9,b=1e9,c=1e9,d=-1e9,f=-1e9,h=-1e9;for(let i=k*STUK*3,m=Math.min(I.length,i+STUK*3);i<m;i++){const o=I[i]*3,x=P[o],y=P[o+1],z=P[o+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>f)f=y;if(z<c)c=z;if(z>h)h=z;}D_.set([a-1,b-1,c-1,d+1,f+1,h+1],k*6);}
  g.addGroup(0,I.length,0);(w.stukken||(w.stukken=[])).push({e,g,n,doos:D_,groep:[g.groups[0]],lang:I.length});
}
function kijkVlakken(cam){   // uit de camera: a*x+b*y+c*z+d>=0 is binnen
  const m=_M().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
  for(let i=0;i<6;i++){const k=i>>1,t=i%2?-1:1,o=i*4;let l=0;for(let j=0;j<4;j++){kijkv[o+j]=m[j*4+3]+t*m[j*4+k];if(j<3)l+=kijkv[o+j]*kijkv[o+j];}l=Math.sqrt(l)||1;for(let j=0;j<4;j++)kijkv[o+j]/=l;}
}
const bolInBeeld=(x,y,z,r)=>{for(let o=0;o<24;o+=4)if(kijkv[o]*x+kijkv[o+1]*y+kijkv[o+2]*z+kijkv[o+3]<-r)return false;return true;};
function stukkenKiezen(w){
  for(const s of w.stukken||[]){const D_=s.doos,G=s.g.groups;G.length=0;let nu=null;
    for(let k=0;k<s.n;k++){const q=k*6;let in_=true;for(let o=0;o<24&&in_;o+=4)if(kijkv[o]*D_[q+(kijkv[o]>0?3:0)]+kijkv[o+1]*D_[q+(kijkv[o+1]>0?4:1)]+kijkv[o+2]*D_[q+(kijkv[o+2]>0?5:2)]+kijkv[o+3]<0)in_=false;
      if(!in_){nu=null;continue;}const van=k*STUK*3,lang=Math.min(STUK*3,s.lang-van);if(nu)nu.count+=lang;else{nu=s.groep[G.length]||(s.groep[G.length]={});nu.start=van;nu.count=lang;nu.materialIndex=0;G.push(nu);}}
    s.e.visible=G.length>0;}
}
function*bouwWereld(T){HB=T.breed/2;HX=HB-19;
  const F=sfeer(T),F3=SFEER3[T.c.sfeer]||SFEER3.park,c=T.c,nacht=F3.nacht||0,w={T,F3,nacht,scene:new THREE.Scene(),stad:!!F.stad},sc=w.scene,t0=performance.now(),tijd=w.tijd={},klok3=n=>{tijd[n]=Math.round(performance.now()-t0);};
  if(!vast){vast={korrel:D.doekje(korrelKaart(),{herhaal:1,lineair:1}),golf:D.doekje(golfKaart(256),{herhaal:1,lineair:1}),wolk:D.doekje(wolkKaart()),pub:D.doekje(publiekKaart(),{herhaal:1}),recl:D.doekje(reclameKaart()),hek:D.doekje(hekKaart(),{herhaal:1}),banden:D.doekje(bandenKaart(),{herhaal:1}),dot:D.doekje(wolkje(),{lineair:1})};vast.wolk.wrapS=THREE.RepeatWrapping;for(const k in vast)vast[k].vast=true;yield;
    vast.auto=[D.autoVorm(0),D.autoVorm(1)];vast.schim=D.autoVorm(0,{schim:1});vast.wiel=D.wielVorm(1);vast.wiel0=D.wielVorm(0);vast.ring=D.ringVorm(1);vast.blad=D.doekje(D.wielBlad());vast.sc=safetyVorm();vast.ploeg=ploegVorm();vast.ploeg1=ploegVorm(1);for(const g of[...vast.auto,vast.schim,vast.wiel,vast.wiel0,vast.ring,vast.blad,vast.sc,vast.ploeg,vast.ploeg1])g.vast=true;yield;}
  klok3('vast');
  const I=inrichting(T);yield;
  // het geschilderde vlak
  const rand=240,vak=w.vak=[-rand,-rand,T.b+rand*2,T.h+rand*2],k=Math.min(3072/Math.max(vak[2],vak[3]),2.4),gr=doek(vak[2]*k,vak[3]*k),g=gr.getContext('2d',{alpha:false});
  g.setTransform(k,0,0,k,-vak[0]*k,-vak[1]*k);const L=[];L.basis=[k,-vak[0]*k,-vak[1]*k];LIJST3=L;try{schilder(g,T,vak,k);}finally{LIJST3=null;}w.lijst=L;klok3('grond');yield;
  // zon en licht
  const az=F3.zon[0]*Math.PI/180,el=F3.zon[1]*Math.PI/180,zon=w.zonr=new THREE.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
  const sx=-zon.x/zon.y,sz=-zon.z/zon.y;   // hoe ver een schaduw per eenheid hoogte valt
  deel.uZon.value=zon;deel.uZonk.value=hex(F3.zk[0]).multiplyScalar(nacht?.0:1.4);deel.uHor.value=hex(F3.lucht[2]);deel.uMid.value=hex(F3.lucht[1]);deel.uTop.value=hex(F3.lucht[0]);deel.uGrijsk.value=hex(nacht?'#20263a':'#8d98a6');deel.uVak.value=new THREE.Vector4(...vak);deel.uKorrel.value=vast.korrel;deel.uGolf.value=vast.golf;
  if(nacht&&nacht<1)deel.uZonk.value=hex('#ff8a48').multiplyScalar(1.6);
  w.zon=new THREE.DirectionalLight(hex(F3.zk[0]),F3.zk[1]);w.zon.shadow.mapSize.set(1024,1024);const q=w.zon.shadow.camera;q.left=q.bottom=-105;q.right=q.top=105;q.near=20;q.far=700;w.zon.shadow.bias=-.0012;w.zon.shadow.normalBias=.3;w.hemel=new THREE.HemisphereLight(hex(F3.hemel[0]),hex(F3.hemel[1]),F3.hemel[2]);sc.add(w.zon,w.zon.target,w.hemel);
  sc.fog=new THREE.FogExp2(hex(F3.lucht[2]).lerp(hex(F3.lucht[1]),.35),F3.mist*1e-4);w.mistk=sc.fog.color.clone();
  const lm=luchtMat(F3);w.lucht=new THREE.Mesh(new THREE.SphereGeometry(4000,24,14),lm);w.lucht.renderOrder=-20;w.lucht.frustumCulled=false;sc.add(w.lucht);
  {const e=eindKaart(F3.eind,F3),t=D.doekje(e);t.flipY=true;t.wrapS=THREE.RepeatWrapping;t.repeat.set(3,1);w.eind=new THREE.Mesh(new THREE.CylinderGeometry(3000,3000,{bergen:330,kust:300,velden:210,bomen:240}[F3.eind]||330,48,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));w.eind.position.y=(w.eind.geometry.parameters.height)/2-26;w.eind.renderOrder=-19;w.eind.frustumCulled=false;sc.add(w.eind);}
  yield;
  // spiegelbeeld van de lucht voor lak en nat asfalt
  {const es=new THREE.Scene(),l2=new THREE.Mesh(w.lucht.geometry,lm),mk=(kl2,f)=>new THREE.MeshBasicMaterial({color:hex(kl2).multiplyScalar(f),fog:false}),gm=new THREE.Mesh(new THREE.CircleGeometry(3900,24),mk(nacht?'#14161f':F.grind?F.gras[1]:'#6a6a68',nacht?1:.55));gm.rotation.x=-Math.PI/2;gm.position.y=-60;es.add(l2,gm);const weg=[gm];
    if(nacht)for(let i=0;i<9;i++)for(const z of[-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(260,30,60),mk('#eaf1ff',26));m.position.set((i-4)*620,900,z*760);es.add(m);weg.push(m);}
    else{const m=new THREE.Mesh(new THREE.SphereGeometry(150,12,8),mk(F3.zk[0],70));m.position.copy(zon).multiplyScalar(3000);es.add(m);weg.push(m);}
    const p=new THREE.PMREMGenerator(D.r);w.env=p.fromScene(es,0,1,9000);p.dispose();weg.forEach(m=>{m.geometry.dispose();m.material.dispose();});}
  klok3('lucht');yield;
  /* de kaart met schaduw (rood) en verstrooid licht (groen) van alles wat stilstaat */
  const ks=Math.min(2048/Math.max(vak[2],vak[3]),1.4),kc=doek(vak[2]*ks,vak[3]*ks),K=kc.getContext('2d',{alpha:false});K.fillStyle=nacht?'rgb(34,255,0)':'#ffff00';K.fillRect(0,0,kc.width,kc.height);K.setTransform(ks,0,0,ks,-vak[0]*ks,-vak[1]*ks);
  const DAG=nacht?.45:1;
  if(nacht){K.globalCompositeOperation='lighter';const v=doek(128,128),q=v.getContext('2d'),z=q.createRadialGradient(64,64,0,64,64,64);z.addColorStop(0,'rgba(170,0,0,1)');z.addColorStop(.35,'rgba(110,0,0,1)');z.addColorStop(.7,'rgba(36,0,0,1)');z.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=z;q.fillRect(0,0,128,128);w.palen=[];
    for(let s=0,i=0;s<T.LEN;s+=88,i++){const bp=(s<150||s>T.LEN-PITIN-30),zij=bp?-T.zij:(i%2?1:-1);const p=naastH(T,s,zij*((F.grind?31:31.5)+HX));if(afstand(T,p[0],p[1])>27+HX&&!I.bijPit(p[0],p[1],4))w.palen.push([p[0],p[1],s,zij]);const m=naastH(T,s,zij*8);K.drawImage(v,m[0]-72,m[1]-72,144,144);}
    for(let s=-250;s<30;s+=44){const m=naastH(T,s,T.zij*50);K.drawImage(v,m[0]-70,m[1]-70,140,140);}}
  const donker=w.donker=(P,h,a)=>{   // schaduw van een blok met grondvlak P (hoekpunten) en hoogte h
    K.globalCompositeOperation='multiply';a*=DAG;K.fillStyle='rgb('+Math.round(255*(1-a))+',255,255)';const dx=sx*h,dz=sz*h,Q=P.map(p=>[p[0]+dx,p[1]+dz]),n=P.length;const pts=P.concat(Q).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),U=[],O=[];
    for(const p of pts){while(U.length>1&&kr(U[U.length-2],U[U.length-1],p)<=0)U.pop();U.push(p);}for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(O.length>1&&kr(O[O.length-2],O[O.length-1],p)<=0)O.pop();O.push(p);}
    K.beginPath();for(const p of U.concat(O))K.lineTo(p[0],p[1]);K.closePath();K.fill();};
  const voet=(x,y,m,a)=>{K.globalCompositeOperation='multiply';for(const f of[1.25,.85]){K.fillStyle='rgb(255,'+Math.round(255*(1-a))+',255)';K.beginPath();K.arc(x,y,m*f,0,TAU);K.fill();}};
  w.B={bont:new D.Bouwer(),gloei:new D.Bouwer(),gevel:[new D.Bouwer(),new D.Bouwer(),new D.Bouwer()],recl:new D.Bouwer(),hek:new D.Bouwer(),pub:new D.Bouwer(),band:new D.Bouwer()};
  /* bomen */
  const soorten=[...new Set(F.groei)],bomen=[];w.soorten=soorten;const pr=Math.ceil(420/PERK);
  for(let j=-pr;j<=Math.floor(T.h/PERK)+pr;j++){for(let i=-pr;i<=Math.floor(T.b/PERK)+pr;i++)for(const[x,y,m,z]of bomenIn(T,i,j)){if(F.stad&&!opPlein(T,x,y,m))continue;const st=F.groei[Math.floor(z*F.groei.length)],af=afstand(T,x,y);let M=m*(F.stad?.8:1)*(st==='struik'||st==='rots'?.9:1.05);const h={boom:2.35,den:3.6,palm:2.7,struik:.8,rots:.5}[st]*M,max=Math.max(9,af*.56);if(h>max)M*=max/h;bomen.push([x,y,M,soorten.indexOf(st),z]);}if(j%3===0)yield;}
  w.bomen=bomen;
  for(const[x,y,m,st]of bomen){if(x<vak[0]-40||y<vak[1]-40||x>vak[0]+vak[2]+40||y>vak[1]+vak[3]+40)continue;const so=soorten[st],h={boom:1.4,den:1.7,palm:2.1,struik:.3,rots:.25}[so]*m,rr={boom:.95,den:.72,palm:.85,struik:.6,rots:.7}[so]*m;voet(x,y,rr*.8,so==='palm'?.1:.2);
    K.globalCompositeOperation='multiply';K.fillStyle='rgb('+Math.round(255*(1-DAG*(so==='palm'?.45:.66)))+',255,255)';const X=x+sx*h,Y=y+sz*h,a=Math.atan2(sz,sx),v=1+Math.hypot(sx,sz)*(so==='den'?.75:.42);
    if(so==='palm'){K.beginPath();for(let i=0;i<18;i++){const b=i/18*TAU,l=rr*(i%2?.45:1.35);K.lineTo(X+Math.cos(b)*l,Y+Math.sin(b)*l);}K.fill();}else{K.beginPath();K.ellipse(X,Y,rr*v,rr*.94,a,0,TAU);K.fill();if(so==='den'){K.beginPath();K.moveTo(X+Math.cos(a+1.57)*rr*.8,Y+Math.sin(a+1.57)*rr*.8);K.lineTo(x+sx*m*3.3,y+sz*m*3.3);K.lineTo(X-Math.cos(a+1.57)*rr*.8,Y-Math.sin(a+1.57)*rr*.8);K.fill();}}}
  klok3('bomen');yield;
  w.rad=(c.iets||[]).filter(q=>q[0]==='rad').map(q=>radPlek(T,I,q));
  yield*gebouwen(T,w,I,F,F3,donker);klok3('gebouwen');yield;
  yield*baanDelen(T,w,I,F,F3,donker);klok3('baan');yield;
  bijzonder(T,w,F3,donker);yield;
  // alles in de scene
  const kt=D.doekje(kc,{lineair:1});kt.anisotropy=2;deel.uKaart.value=w.kaart=kt;
  const gt=D.doekje(gr);w.grondMat=grondMat(gt,F,F3,nacht);const gv=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000,12,12),w.grondMat);gv.rotation.x=-Math.PI/2;gv.position.set(T.b/2,0,T.h/2);gv.updateMatrixWorld();gv.receiveShadow=true;gv.renderOrder=5;sc.add(gv);
  const mesh=(b,m,o)=>{if(!b.n)return null;const heel=m.transparent,e=new THREE.Mesh(b.maak(false),heel?m:[m]);if(!heel)inStukken(w,e);e.matrixAutoUpdate=false;e.frustumCulled=false;if(o)e.renderOrder=o;sc.add(e);return e;};
  w.gloei=1;
  mesh(w.B.bont,new THREE.MeshLambertMaterial({vertexColors:true}));mesh(w.B.gloei,new THREE.MeshBasicMaterial({vertexColors:true}));
  w.B.gevel.forEach((b,i)=>{if(!b.n)return;const t=D.doekje(gevelKaart(i),{herhaal:1}),o={vertexColors:true,map:t};if(nacht){o.emissiveMap=D.doekje(gevelKaart(i,1),{herhaal:1});o.emissive=new THREE.Color(1,1,1);o.emissiveIntensity=nacht*1.5;}mesh(b,new THREE.MeshLambertMaterial(o));});
  mesh(w.B.recl,new THREE.MeshLambertMaterial({vertexColors:true,map:vast.recl,emissiveMap:nacht?vast.recl:null,emissive:nacht?new THREE.Color(1,1,1):new THREE.Color(0,0,0),emissiveIntensity:.42}));
  mesh(w.B.pub,new THREE.MeshLambertMaterial({vertexColors:true,map:vast.pub}));
  mesh(w.B.band,new THREE.MeshLambertMaterial({vertexColors:true,map:vast.banden}));
  mesh(w.B.hek,new THREE.MeshLambertMaterial({vertexColors:true,map:vast.hek,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.75}),12);
  if(w.water){const m=mesh(w.water,waterMat(F3,nacht),6);}
  yield;boomMeshes(T,w,F);klok3('bomen3d');yield;
  autoMeshes(w);yield;deeltjesMesh(w);
  klok3('klaar');w.bouwtijd=performance.now()-t0;return w;
}

function grondMat(t,F,F3,nacht){
  const m=new THREE.MeshLambertMaterial({color:0xffffff}),ver=hex(F.gras[0]).lerp(hex(F.gras[1]),.4);m.extra=[t];m.t=t;
  m.onBeforeCompile=s=>{metKaart(s);s.uniforms.uGrond={value:t};s.uniforms.uVer={value:ver};
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uGrond;uniform vec3 uVer;').replace('#include <map_fragment>',`vec2 w_=vWk.xz,q_=(w_-uVak.xy)/uVak.zw;vec2 r_=min(q_,1.-q_);float in_=smoothstep(0.,.045,min(r_.x,r_.y));
      float g1=texture2D(uKorrel,w_/37.).r,g2=texture2D(uKorrel,w_.yx/151.).r,g3=texture2D(uGolf,w_/930.).b,g4=texture2D(uGolf,w_/210.).b;
      vec3 b_=in_>0.?texture2D(uGrond,q_).rgb:uVer;vec3 v_=uVer*(.72+.5*g3);diffuseColor.rgb=mix(v_,b_,in_);
      diffuseColor.rgb*=(${F.strook?'.45+1.1*g1':'.74+.52*g1'})*(${F.strook?'.8+.4*g2':'.9+.2*g2'})*(.84+.32*g4)${F.strook?'*.8':''};{float y_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(y_)*vec3(1.06,1.,.6),${F.strook?'.24':'.12'});}diffuseColor.rgb*=${F.strook?'vec3(.74,.78,.66)':'.9'};diffuseColor.rgb*=1.-.3*uNat;`).replace('vec3 kaart(){','vec3 kaart(){{vec2 q=(vWk.xz-uVak.xy)/uVak.zw,r=min(q,1.-q),e=.9/uVak.zw;return mix(vec3('+(nacht?'.18':'1.')+',1.,1.),(texture2D(uKaart,q+e).rgb+texture2D(uKaart,q-e).rgb)*.5,smoothstep(0.,.03,min(r.x,r.y)));}');};
  return m;
}
function baanMat(F,env,nacht){
  const m=new THREE.MeshStandardMaterial({color:hex(F.asfalt).lerp(hex('#50555f'),.5).multiplyScalar(nacht?.62:.95),roughness:.9,metalness:0,envMap:env,envMapIntensity:nacht?.42:.55,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  m.onBeforeCompile=s=>{metKaart(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aBaan;attribute float aS;varying vec4 vB;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aBaan;vS=aS;');s.uniforms.uVaart=deel.uVaart;
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vB;varying float vS;uniform float uVaart;').replace('#include <map_fragment>',`vec2 w_=vWk.xz;float g1=mix(texture2D(uKorrel,w_/30.).g,.17+.66*texture2D(uKorrel,vec2(vB.x/17.,vS/760.)).g,uVaart),g2=texture2D(uKorrel,w_.yx/113.).g,g3=texture2D(uGolf,w_/260.).b,g4=texture2D(uGolf,w_/61.).b;
      float l_=vB.x,h_=vB.y,d_=l_-vB.z;diffuseColor.rgb*=(.5+1.*g1)*(.78+.44*g2)*(.8+.4*g3);
      float naad=smoothstep(.35,.0,abs(l_-.4))*.2;float st=texture2D(uKorrel,vec2(l_/9.,w_.x/900.+w_.y/700.)).g;
      float spoor=exp(-pow((abs(d_)-2.7)/1.7,2.)),breed=exp(-d_*d_/62.);float rub=(breed*.26+spoor*.3*(.55+.9*st))*(.75+vB.w*.75);diffuseColor.rgb*=1.-min(.72,rub)-naad*.4;
      float e_=h_-abs(l_),f_=fwidth(l_)+.05;float wit=smoothstep(.55-f_,.55,e_)*(1.-smoothstep(1.75,1.75+f_,e_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.78,.76)*(.72+.5*g1),wit*(.93-.25*g4));
      float plas=smoothstep(.5,.6,g3*.5+g4*.5+(1.-breed)*.07)*smoothstep(.35,.95,uNat)*${nacht?'.45':'1.'};diffuseColor.rgb*=1.-uNat*.5-plas*${nacht?'.0':'.25'};`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.86-.18*breed,.34+.16*g1,uNat);roughnessFactor=mix(roughnessFactor,.04,plas);').replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float y_=dot(reflectedLight.indirectSpecular,vec3(.3,.59,.11));reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,vec3(.97,1.,1.05)*y_,uNat*'+(nacht?'.2':'.85')+')*(1.+uNat*.7);}');};
  return m;
}
function waterMat(F3,nacht){
  return new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uDiep:{value:hex(nacht?'#06202e':'#0b5577')},uOnd:{value:hex(nacht?'#0c3a48':'#1f8fa6')}},zetU('uGolf','uTijd','uZon','uZonk','uHor','uMid','uTop','uGrijs','uGrijsk')),
    vertexShader:'varying vec3 vWk;varying float vO;attribute vec3 color;\n#include <common>\n#include <fog_pars_vertex>\nvoid main(){vO=color.r;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vWk=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:'varying vec3 vWk;varying float vO;uniform sampler2D uGolf;uniform float uTijd;uniform vec3 uDiep,uOnd;\n#include <common>\n#include <fog_pars_fragment>\n'+LUCHT+`void main(){vec2 w=vWk.xz;vec2 a=texture2D(uGolf,w/64.+uTijd*vec2(.012,.02)).rg-.5,b=texture2D(uGolf,w.yx/173.-uTijd*vec2(.009,.006)).rg-.5,c=texture2D(uGolf,w/23.+uTijd*vec2(-.03,.024)).rg-.5;vec3 v=cameraPosition-vWk;float af=length(v);v/=af;float k=1./(1.+af*.0011);
      vec3 n=normalize(vec3((a.x+b.x*1.3+c.x*.6)*k,1.15,(a.y+b.y*1.3+c.y*.6)*k));vec3 r=reflect(-v,n);r.y=abs(r.y);float f=.03+.97*pow(1.-max(dot(v,n),0.),5.);vec3 d=mix(uDiep,uOnd,vO*.75+(a.x+b.y)*.5);vec3 col=mix(d*${nacht?'.8':'1.05'},lucht(r),clamp(f*1.05,0.,1.));
      float g=pow(max(dot(r,${nacht?'normalize(vec3(.2,.55,-.4))':'uZon'}),0.),${nacht?'60.':'260.'});col+=${nacht?'vec3(.6,.68,.85)*.5':'uZonk*7.'}*g*(1.-uGrijs);gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}`});
}
Object.assign(D,{SFEER3,deel,bouwWereld,naastH,baanMat,vastD:()=>vast});

/* ---------- huizen en torens ---------- */
function huisIn(w,F,x,y,b,l,h,st,kl_,r,o){   // x,y is de hoek linksboven; o: {neon, schuin}
  const G=w.B.gevel[st],B=w.B.bont,x1=x+b,y1=y+l,ou=Math.floor(r()*8)/8,ov=Math.floor(r()*8)/8,vm=st===2?5.4:7.6,nn_=st===2?16:8,uv=(n,hh)=>[Math.max(1,Math.round(n/(st===1?8.5:st===2?4.6:7.2)))/nn_,Math.max(1,Math.round(hh/vm))/nn_],y0=o&&o.y0||0,k=q=>{const v=y0?1:.5+.5*zacht(0,15,q[1]);return[kl_[0]*v,kl_[1]*v,kl_[2]*v];};
  const V=uv(1,h)[1];for(const[a,c,d,e,n]of[[x,y1,x1,y1,b],[x1,y1,x1,y,l],[x1,y,x,y,b],[x,y,x,y1,l]]){const U=uv(n,h)[0];G.vlak([a,y0,c,ou,ov+V],[d,y0,e,ou+U,ov+V],[d,y0+h,e,ou+U,ov],[a,y0+h,c,ou,ov],{kleur:k});}
  const t=y0+h;
  if(o&&o.schuin){const p=1.6,n=Math.min(b,l)*.3,dk=o.schuin,X=x-p,Y=y-p,X1=x1+p,Y1=y1+p,m={kleur:dk},m2={kleur:dk.map(v=>v*.82)},t0=t-.6;
    if(b>=l){const yy=(Y+Y1)/2;B.vlak([X,t0,Y1],[X1,t0,Y1],[X1,t+n,yy],[X,t+n,yy],m);B.vlak([X1,t0,Y],[X,t0,Y],[X,t+n,yy],[X1,t+n,yy],m2);B.stuk([[x1,t-.4,y1],[x1,t-.4,y],[x1,t+n,yy]],[0,1,2],{kleur:kl_});B.stuk([[x,t-.4,y],[x,t-.4,y1],[x,t+n,yy]],[0,1,2],{kleur:kl_});}
    else{const xx=(X+X1)/2;B.vlak([X1,t0,Y1],[X1,t0,Y],[xx,t+n,Y],[xx,t+n,Y1],m);B.vlak([X,t0,Y],[X,t0,Y1],[xx,t+n,Y1],[xx,t+n,Y],m2);B.stuk([[x,t-.4,y1],[x1,t-.4,y1],[xx,t+n,y1]],[0,1,2],{kleur:kl_});B.stuk([[x1,t-.4,y],[x,t-.4,y],[xx,t+n,y]],[0,1,2],{kleur:kl_});}
    if(r()<.6)B.doos(smal(x,x1,.3),t,smal(y,y1,.35),2.6,n+2.4,2.6,{kleur:kl_.map(v=>v*.7)});return;}
  const mx=(x+x1)/2,my=(y+y1)/2;B.doos(mx,t,my,b+1.2,1.3,l+1.2,{kleur:kl_.map(v=>v*.9)});const dk=w.nacht?[.03,.035,.055]:[.3,.29,.27];B.vlak([x+.8,t+1.36,y1-.8],[x1-.8,t+1.36,y1-.8],[x1-.8,t+1.36,y+.8],[x+.8,t+1.36,y+.8],{kleur:dk});
  if(o&&o.top)return;for(let i=0;i<3;i++){const a=4+r()*Math.min(9,b*.2),c=4+r()*Math.min(9,l*.2);B.doos(smal(x+a/2+2,x1-a/2-2,r()),t+1.3,smal(y+c/2+2,y1-c/2-2,r()),a,2+r()*3.4,c,{kleur:w.nacht?[.07,.08,.12]:[.5,.5,.49]});}
  if(o&&o.neon){const n=o.neon,g=w.B.gloei;for(const yy of o.lijnen)for(const[a,c,d,e]of[[mx,y1+.5,b+1.4,.6],[mx,y-.5,b+1.4,.6],[x1+.5,my,.6,l+1.4],[x-.5,my,.6,l+1.4]])g.doos(a,yy,c,d,1,e,{kleur:n});}
}
// het reuzenrad heeft in 3D poten: zoek vlakbij een plek waar het naast de baan en de pits past. Geeft [x, y, hoek, punten onder het rad]
function radPlek(T,I,[,x,y,m]){
  for(let r=0;r<700;r+=18)for(let i=0;i<(r?18:1);i++)for(const a of[.7,2.27,0,1.57]){const X=x+Math.cos(i/18*TAU)*r,Y=y+Math.sin(i/18*TAU)*r,P=[];for(let u=-1;u<=1.01;u+=.2)P.push([X+Math.cos(a)*m*u,Y+Math.sin(a)*m*u]);if(P.every(p=>afstand(T,p[0],p[1])>46&&!I.bijPit(p[0],p[1],16)&&!inWater(I.W,p[0],p[1],8)&&!I.bezet(p[0],p[1],14)))return[X,Y,a,P];}
  return[x,y,.7,[]];
}
function*gebouwen(T,w,I,F,F3,donker){
  if(!F.stad)return;const sf=T.c.sfeer,E=400,nacht=w.nacht,NEON=['#ff3fa4','#27e0ff','#ffd21e','#8cff5a','#b46bff'];let n=0;
  for(let j=Math.floor(-E/BLOKY);j<=(T.h+E)/BLOKY;j++)for(let i=Math.floor(-E/BLOKX);i<=(T.b+E)/BLOKX;i++){
    for(const[x,y,b,l,sd]of huizen(T,i,j).huis){if(w.rad.some(q=>q[3].some(p=>p[0]>x-14&&p[0]<x+b+14&&p[1]>y-14&&p[1]<y+l+14)))continue;const r=zaad(sd+5);let af=1e9;for(const u of[0,.5,1])for(const v of[0,.5,1])af=Math.min(af,afstand(T,x+b*u,y+l*v));
      const kk=F.stad[Math.floor(r()*F.stad.length)],pan=!nacht&&c4(kk);let h={stad:22+r()*36+(r()<.12?34:0),stadzand:24+r()*r()*110,palmen:18+Math.pow(r(),3)*190,stadnacht:26+r()*r()*230,neon:22+r()*r()*180,kustnacht:20+r()*r()*130,palmnacht:18+r()*r()*110}[sf]||30;
      const top=af<175?8+(af-30)*.5:999;h=Math.min(h,top);if(pan)h=Math.min(h,60);if(h<9)h=9;const smalst=Math.min(b,l);
      const st=pan||sf==='stad'&&r()<.75?0:h>62||r()<.3?2:1;let kl_=D.lin(kk);if(nacht)kl_=kl_.map((v,q)=>v*.75+.012);else if(pan)kl_=D.lin(['#efe0c4','#f3ead8','#e8cfa6','#f0d3bd'][Math.floor(r()*4)]);else kl_=kl_.map((v,q)=>st===2?smal(Math.min(.9,v*1.3),[.82,.9,.98][q],.55):Math.min(.88,v*1.25+.05));
      const nn=F.neon&&r()<F.neon*1.5?D.lin(NEON[Math.floor(r()*5)]).map(v=>v*1.5+.02):null,P=[[x,y],[x+b,y],[x+b,y+l],[x,y+l]];
      if(h>74&&smalst>30&&r()<.75){const h1=h*(.34+r()*.2),q=smalst*.13;huisIn(w,F,x,y,b,l,h1,st,kl_,r,{top:1});huisIn(w,F,x+q,y+q,b-q*2,l-q*2,h-h1,st,kl_,r,{y0:h1,neon:nn,lijnen:[h-1,h1+4]});if(h>120)w.B.bont.doos(x+b/2,h,y+l/2,1.1,26,1.1,{kleur:[.5,.5,.52]});if(h>120&&nacht)w.B.gloei.doos(x+b/2,h+26,y+l/2,1.8,1.8,1.8,{kleur:[3,.15,.1]});}
      else huisIn(w,F,x,y,b,l,h,st,kl_,r,{schuin:pan?D.lin(kk).map(v=>v*.95):null,neon:nn,lijnen:h>30?[h-1,h*.5]:[h-1]});
      if(x<w.vak[0]+w.vak[2]+80&&x>w.vak[0]-140&&y>w.vak[1]-140&&y<w.vak[1]+w.vak[3]+80)donker(P,Math.min(h,150),.8);
      if(++n%60===0)yield;}}
}

/* ---------- alles langs de baan ---------- */
const raam=(T,s,zij)=>{const i=T.i(s),hx=T.HX[i],hz=T.HY[i],nx=hz*zij,nz=-hx*zij,ox=T.x[i],oz=T.y[i],om=zij>0;   // een assenstelsel langs de baan: a mee met de rijrichting, b van de baan weg
  const p=(a,y,b,u,v)=>[ox+hx*a+nx*b,y,oz+hz*a+nz*b,u||0,v||0];
  return{p,vlak(B,q,m){B.vlak(...(om?[q[1],q[0],q[3],q[2]]:q),m);},doos(B,a0,a1,y0,y1,b0,b1,kl_){const m={kleur:kl_},f=q=>this.vlak(B,q.map(e=>p(...e)),m);f([[a0,y1,b1],[a1,y1,b1],[a1,y1,b0],[a0,y1,b0]]);f([[a0,y0,b1],[a1,y0,b1],[a1,y1,b1],[a0,y1,b1]]);f([[a1,y0,b0],[a0,y0,b0],[a0,y1,b0],[a1,y1,b0]]);f([[a1,y0,b1],[a1,y0,b0],[a1,y1,b0],[a1,y1,b1]]);f([[a0,y0,b0],[a0,y0,b1],[a0,y1,b1],[a0,y1,b0]]);}};};
function strook(B,T,van,tot,st,zij,prof,kleur,mag,uvw){   // trekt een doorsnede [[opzij, hoog], ...] langs de baan
  let vorig=null;const n=Math.max(1,Math.round((tot-van)/st));for(let i=0;i<=n;i++){const s=van+(tot-van)*i/n,ok=!mag||mag(s),h=hoogte(T,s),K=T.K[T.i(s)],hi=T.i(s),P=ok?(typeof prof==='function'?prof(s,i/n):prof).map(([l,y],q)=>{l*=zij;if(l*K<0){const m=.86/Math.abs(K);if(Math.abs(l)>m)l=m*Math.sign(l);}const p=naastH(T,s,l);
      if(vorig){const e=vorig[q];if((p[0]-e[0])*T.HX[hi]+(p[1]-e[2])*T.HY[hi]<.02)return[e[0],y+h,e[2]];}return[p[0],y+h,p[1]];}):null;   // in een krappe bocht loopt de binnenkant nooit terug, anders plooit ze
    if(P&&vorig)for(let q=0;q<P.length-1;q++){const a=vorig[q],b=P[q],c=P[q+1],d=vorig[q+1],k=typeof kleur==='function'?kleur(i,q,s):kleur;if(!k)continue;let U=[[0,0],[0,0],[0,0],[0,0]];if(uvw)U=uvw(i,q,s,st);const v=[a.concat(U[0]),b.concat(U[1]),c.concat(U[2]),d.concat(U[3])];B.vlak(...(zij>0?v:[v[1],v[0],v[3],v[2]]),{kleur:k});}
    vorig=P;}
}
function*baanDelen(T,w,I,F,F3,donker){
  const B=w.B.bont,G=w.B.gloei,nacht=w.nacht,L=T.LEN,bochten=I.bocht;
  /* het wegdek met de ideale lijn, en de pitstraat */
  const P=[],BA=[],Ix=[],SA=[];const lint=(van,tot,st,half,lat,lijn,y,W=T)=>{const n=Math.round((tot-van)/st),b0=P.length/3;for(let i=0;i<=n;i++){const s=van+(tot-van)*i/n,m=lat?lat(s):0,h=hoogte(T,s)+y,rem=kl((T.V[T.i(s)]-T.V[T.i(s+26)])/40,0,1);for(const z of[-1,0,1]){const p=naastH(W,s,m+z*half);P.push(p[0],h,p[1]);BA.push(z*half,half,lijn?lijn(s):90,rem);SA.push(s);}
      if(i)for(const q of[0,1]){const a=b0+(i-1)*3+q,c=a+3;Ix.push(a,c,a+1,a+1,c,c+1);}}};
  lint(0,L,5,HB+1.3,null,s=>T.L[T.i(s)],.2);lint(L-PITIN+3,L+PITUIT-3,4,11.5,s=>LANE*T.zij,s=>0,.17,T.P);
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(P.length).map((_,i)=>i%3===1?1:0),3));g.setAttribute('aBaan',new THREE.BufferAttribute(new Float32Array(BA),4));g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(SA),1));g.setIndex(Ix);w.wegMat=baanMat(F,w.env.texture,nacht);const m=new THREE.Mesh(g,w.wegMat);m.receiveShadow=true;m.renderOrder=6;m.frustumCulled=false;m.matrixAutoUpdate=false;w.scene.add(m);}
  // de oprit van een brug: taluds, muren en een dek
  if(T.kruis){const k=T.kruis[1],gr=[.085,.135,.04],bt=[.42,.42,.43];for(const z of[1,-1]){strook(B,T,k-KL,k+KL,6,-z,[[-(HB+4),0],[-(HB+3.8),0]],null);
      for(const[a,b]of[[k-KL,k-34],[k+34,k+KL]])strook(B,T,a,b,6,z,[[HB+1.6,.05],[HB+1.6,2.4],[HB+2.6,2.4],[HB+2.6,-.1],[HB+4.2,-.1]],bt);
      // de helling loopt af tot op de grond
      for(const[a,b]of[[k-KL,k-34],[k+34,k+KL]]){let v=null;for(let s=a;s<=b+.1;s+=6){const h=hoogte(T,s),p=naastH(T,s,z*(HB+4)),fq=[.85,.7,.5,.3,.1].find(f=>{const e=naastH(T,s,z*(HB+4+h*f));return afstand(T,e[0],e[1])>HB+2+h*f*.9;})||.05,q=naastH(T,s,z*(HB+4+h*fq)),n=[[p[0],h-.1,p[1]],[q[0],-.05,q[1]]];if(v){const r=[v[1],n[1],n[0],v[0]];B.vlak(...(z<0?r:[r[1],r[0],r[3],r[2]]),{kleur:gr});}v=n;}}
      strook(B,T,k-36,k+36,6,z,[[HB+1,.05],[HB+3,.05],[HB+3,2.6],[HB+3.8,2.6],[HB+3.8,-3],[-(HB+3.8),-3]],bt);
      const r=raam(T,k,z);for(const e of[-35,35])r.doos(B,e-1.5,e+1.5,0,KH-1,0,HB+5,bt);}}
  yield;
  // kerbs
  const kk=nacht?['#e0218a','#1f6fc4','#d3222a'][T.c.id.length%3]:T.c.sfeer==='palmen'?'#0fa3b1':T.c.sfeer==='stadzand'?'#1f6fc4':'#d3222a',k1=D.lin(kk).map(v=>v*.82+.01),k2=[.66,.65,.62];
  for(const b of bochten)for(const[zij,van,tot]of[[b.zij,-.55,.6],[-b.zij,.35,1.05]]){if(-zij===T.zij&&pitDeel(T,b.s)>0)continue;const u=b.s+b.l*van-8,v=b.s+b.l*tot+8;strook(B,T,u,v,2.6,-zij,(s,t)=>{const e=zacht(0,12,Math.min(s-u,v-s));return[[HB-.5,.26],[HB+.2+.7*e,.28+.24*e],[HB+.3+3.5*e,.3+.4*e],[HB+.4+4*e,0]];},i=>i%4<2?k1:k2,s=>-zij!==T.zij||pitDeel(T,s)<=0);}
  /* finish en startvakken */
  const wit=[.82,.82,.8],vlakP=(r,a0,a1,b0,b1,y,k)=>r.vlak(B,[r.p(a0,y,b1),r.p(a1,y,b1),r.p(a1,y,b0),r.p(a0,y,b0)],{kleur:k});
  {const r=raam(T,0,1);const fv=HB/5;for(let i=0;i<10;i++)for(let j=0;j<3;j++)vlakP(r,j*3.6,j*3.6+3.6,-HB+i*fv,-HB+i*fv+fv,.42,(i+j)%2?[.02,.02,.02]:wit);}
  for(let i=0;i<TEAMS.length*2;i++){const r=raam(T,L-11-i*STARTGAT+AUTO/2+1.5,1),y=startLat(T,i);vlakP(r,-.8,0,y-6,y+6,.42,wit);vlakP(r,-5,0,y-6,y-5.3,.42,wit);vlakP(r,-5,0,y+5.3,y+6,.42,wit);}
  /* pitmuur, vakken voor de garages */
  strook(B,T.P,L+boxPlek(-1)-BOXGAT/2,L+boxPlek(TEAMS.length-1)+BOXGAT/2+2,4,T.zij,[[BOX-9,.15],[BOX+11,.15]],()=>[.15,.155,.165]);
  const PM=HB-HX*.5;   // de pitmuur staat op een brede baan wat dichter bij de baan, want de pitstraat ligt vast
  strook(B,T,L+I.pit.van,L+42,6,T.zij,[[PM+6,0],[PM+6,3.4],[PM+8,3.4],[PM+8,0]],(i,q)=>q===1?[.7,.7,.72]:Math.floor(i/2)%2?[.62,.63,.66]:k1);
  // het wachtvak achter jouw vak: daar staat je tweede auto als ze samen binnenkomen
  {const r=raam(T.P,L+boxPlek(-1),T.zij),q=BOXGAT/2-.8;for(let x=-q;x<q-1;x+=4.2)for(const b of[BOX-7,BOX+6.4])vlakP(r,x,Math.min(q,x+2.4),b,b+.6,.36,[.8,.62,.08]);for(let b=BOX-7;b<BOX+6;b+=4.2)vlakP(r,-q,-q+.6,b,b+2.4,.36,[.8,.62,.08]);}
  TEAMS.forEach((t,i)=>{const r=raam(T.P,L+boxPlek(i),T.zij),k=i?t:lak(),a=D.lin(k.a);const q=BOXGAT/2-.8;vlakP(r,-q,q,BOX-7,BOX+7,.2,[.13,.135,.15]);for(const[x0,x1,b0,b1]of[[-q,q,BOX-7,BOX-6.4],[-q,-q+.6,BOX-7,BOX+7],[q-.6,q,BOX-7,BOX+7]])vlakP(r,x0,x1,b0,b1,.36,[.8,.62,.08]);vlakP(r,-q,q,BOX+5.6,BOX+7,.36,a);
    // bok van de pitmuur: een afdakje met schermen in de kleur van het team
    r.doos(B,-7.5,7.5,3.4,3.8,PM+8.2,PM+11.6,[.1,.1,.12]);r.doos(B,-7.5,7.5,9.6,10.2,PM+7.4,PM+12,a);for(const x of[-7.2,6.8])r.doos(B,x,x+.4,3.4,9.6,PM+8.2,PM+8.6,[.2,.2,.22]);for(const x of[-6.6,-2.1,2.4])r.vlak(G,[r.p(x+4.2,5,PM+9),r.p(x,5,PM+9),r.p(x,7.4,PM+8.6),r.p(x+4.2,7.4,PM+8.6)],{kleur:[.12,.3,.5]});});
  /* het pitgebouw, dat meebuigt met de baan */
  {const pit=I.pit,a0=pit.k(boxPlek(0)-BOXGAT/2),b0=pit.k(boxPlek(TEAMS.length-1)+BOXGAT/2),d=pit.diep,om=T.zij<0,q=(k,e,y)=>{const p=pit.op(k,e);return[p[0],y,p[1]];};
    const rij=(A,Z,e0,y0,e1,y1,kl_,doel)=>{for(let k=A;k<Z-.01;k=Math.min(Z,k+1)){const k2_=Math.min(Z,k+1),f=(e,t)=>typeof e==='function'?e(t):e,v=[q(k,f(e0,k),y0),q(k2_,f(e0,k2_),y0),q(k2_,f(e1,k2_),y1),q(k,f(e1,k),y1)];(doel||B).vlak(...(om?[v[1],v[0],v[3],v[2]]:v),{kleur:kl_});}};
    const licht_=[.72,.74,.78],glas=nacht?[.5,.42,.26]:[.05,.09,.14],H1=11,H2=20.5;
    rij(a0,b0,0,H1,-3,H1+.8,[.86,.87,.9]);rij(a0,b0,-3,H1+.8,-3,H1+1.8,k1);rij(a0,b0,-3,H1+1.8,3,H1+1.8,[.5,.52,.56]);rij(a0,b0,3,H1+1.8,3,H1+3.6,licht_);rij(a0,b0,3.1,H1+3.6,3.1,H2-1.4,glas,nacht?G:B);rij(a0,b0,3,H2-1.4,-1,H2-1.2,[.8,.81,.84]);rij(a0,b0,-1,H2-1.2,-1,H2+.5,[.93,.94,.96]);rij(a0,b0,-1,H2+.5,d,H2+.5,[.36,.38,.42]);rij(a0,b0,d,H2+.5,d,0,licht_);
    for(const[k,z]of[[a0,0],[b0,1]]){const v=[q(k,0,0),q(k,d(k),0),q(k,d(k),H2),q(k,0,H2)];B.vlak(...((z?!om:om)?v:[v[1],v[0],v[3],v[2]]),{kleur:licht_});}
    TEAMS.forEach((t,i)=>{const k=i?t:lak(),a=D.lin(k.a),b=D.lin(k.b),A=pit.k(boxPlek(i)-BOXGAT/2),Z=pit.k(boxPlek(i)+BOXGAT/2);rij(A,Z,0,8.8,0,H1,a);rij(A,Z,.02,8.3,.02,8.8,b);
      for(const[u,v]of[[A,A+.42],[Z-.42,Z]])rij(u,v,0,0,0,8.4,[.78,.79,.82]);const M_=(A+Z)/2;rij(M_-.12,M_+.12,0,0,0,8.4,[.5,.5,.54]);
      rij(A+.42,Z-.42,9,0,9,8.4,nacht?[.62,.62,.6]:[.36,.37,.4],G);rij(A+.42,Z-.42,0,.24,9,.24,[.32,.33,.36]);rij(A+.42,Z-.42,8.8,3,8.8,5.4,a.map(v=>v*.8),G);rij(A+.42,Z-.42,9,8.4,0,8.4,[.3,.3,.33]);
      for(let e=1;e<4;e++){const kc_=smal(A,Z,e/4),h=d(kc_);if(h>20){const c=pit.op(kc_,h*.68);B.doos(c[0],H2+.5,c[1],7,3,6,{kleur:e===2?a:[.5,.52,.56]},Math.atan2(pit[Math.round(kc_)].ny,pit[Math.round(kc_)].nx)+1.57);}}});
    const hoek=[];for(let k=a0;k<=b0;k+=2){const k3=Math.min(b0,k+2);const v=[q(k,0,0),q(k3,0,0),q(k3,d(k3),0),q(k,d(k),0)].map(p=>[p[0],p[2]]);donker(v,H2,.8);}}
  yield;
  /* startportaal */
  {const r=raam(T,14,1),k=[.05,.055,.07];for(const z of[-1,1]){r.doos(B,-1.6,1.6,0,25,z*(28+HX)-1.4,z*(28+HX)+1.4,k);}r.doos(B,-1.8,1.8,21.6,27.4,-28-HX,28+HX,k);r.vlak(w.B.recl,[r.p(-1.95,21.9,-15,.5,.5),r.p(-1.95,21.9,15,0,.5),r.p(-1.95,27.1,15,0,2/6),r.p(-1.95,27.1,-15,.5,2/6)],{kleur:WIT_});donker([r.p(-2,0,-28-HX),r.p(2,0,-28-HX),r.p(2,0,28+HX),r.p(-2,0,28+HX)].map(p=>[p[0],p[2]]),27,.35);
    const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1.25,10,6),new THREE.MeshBasicMaterial({color:0xffffff}),10),M4=new THREE.Matrix4();for(let i=0;i<10;i++){const p=r.p(-2.3,20.2-(i>4?2.8:0),((i%5)-2)*4.6);m.setMatrixAt(i,M4.makeTranslation(p[0],p[1],p[2]));m.setColorAt(i,new THREE.Color(.05,.01,.01));}m.frustumCulled=false;w.startl=m;w.scene.add(m);r.doos(B,-2,1.2,15.8,21.6,-12.4,12.4,[.02,.02,.025]);}
  /* muren of vangrails, hekken en reclame */
  const vrij=(l,zij)=>s=>{if(hoogte(T,s)>.4)return false;if(zij===T.zij&&(pitDeel(T,s)>0||pitDeel(T,s+14)>0||pitDeel(T,s-14)>0))return false;const p=naastH(T,s,l*zij);return afstand(T,p[0],p[1])>l-3.4;};
  const inGrind=(s,zij)=>F.grind&&bochten.find(b=>b.zij===zij&&!b.pit&&b.vrij&&b.l>=26&&[0,L,-L].some(o=>s+o>b.s-b.l*.45-34&&s+o<b.s+b.l*.7+34));
  if(!F.grind)for(const zij of[1,-1]){const ok=vrij(28+HX,zij),c1=nacht?[.42,.44,.52]:[.66,.66,.64],c2=nacht?[.3,.32,.4]:[.5,.5,.49];
    strook(B,T,0,L,8,zij,[[26+HX,0],[26+HX,4.2],[27.4+HX,4.2],[27.4+HX,0]],(i,q)=>q===1?[.75,.75,.74]:c1,ok);
    strook(w.B.recl,T,0,L,8,zij,[[25.9+HX,.5],[25.9+HX,3.9]],(i,q,s)=>Math.floor(s/160+zij*.25)%3===0?null:WIT_,ok,(i,q,s)=>{const n=((Math.floor(s/160)*5+(zij>0?3:0))%12+12)%12,x=n%2*.5,y=Math.floor(n/2)/6,du=8/48*zij;let u1=((s/48*zij)%1+1)%1,u0=u1-du;if(u0<0){u0=0;}else if(u0>1){u0=1;}u0=kl(u0,0,1);u1=kl(u1,0,1);return[[x+u0*.5,y+1/6],[x+u1*.5,y+1/6],[x+u1*.5,y],[x+u0*.5,y]];});
    strook(w.B.hek,T,0,L,8,zij,[[26.8+HX,4.2],[26.8+HX,11.5],[25.6+HX,13]],[1,1,1],ok,(i,q)=>{const u=i*8/12,v=[0,.9,1.1];return[[u-8/12,v[q]],[u,v[q]],[u,v[q+1]],[u-8/12,v[q+1]]];});}
  else for(const zij of[1,-1]){const l=s=>inGrind(s,zij)?62:29.5+HX;let v=null;const ok62=vrij(62,zij),ok29=vrij(29.5+HX,zij);
    for(let s=0;s<=L+.1;s+=8){const a=l(s),p=naastH(T,s,a*zij),ok=(a>40?ok62(s):ok29(s))&&!inWater(I.W,p[0],p[1],0)&&!I.tribunes.some(t=>a>40&&Math.hypot(t.x-p[0],t.yy-p[1])<t.w*.5+6),h=hoogte(T,s);
      if(ok&&v&&v.a===a){const e=[[v.p[0],v.p[1]],[p[0],p[1]]],R_=(y0,y1,k)=>{for(const f of[0,1]){const r=[[e[0][0],y0+h,e[0][1]],[e[1][0],y0+h,e[1][1]],[e[1][0],y1+h,e[1][1]],[e[0][0],y1+h,e[0][1]]];B.vlak(...((zij>0)!==!!f?r:[r[1],r[0],r[3],r[2]]),{kleur:k});}};R_(.7,2,[.58,.6,.64]);R_(2.3,3.6,[.66,.68,.72]);if(Math.round(s/8)%2)B.doos(p[0],h,p[1],.7,3.6,.7,{kleur:[.3,.31,.33]});}
      v=ok?{a,p}:null;}}
  // reclameborden
  for(const[a,b,n]of I.borden){if(!F.grind)continue;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,x=n%12%2*.5,y=Math.floor(n%12/2)/6,Ha=6.4,p=(q,h,u,v)=>[q[0],h,q[1],x+u*.5,y+v/6];
    const f=(q,e)=>[p(q,.6,0,1),p(e,.6,1,1),p(e,Ha,1,0),p(q,Ha,0,0)];w.B.recl.vlak(...f(a,b),{kleur:WIT_});w.B.recl.vlak(...f(b,a),{kleur:WIT_});donker([a,b,[b[0]+1,b[1]+1]],Ha,.6);}
  yield;
  /* tribunes */
  for(const q of I.tribunes){const r=raam(T,q.s,q.zij),n=q.w/2,b0=q.y+2,b1=q.y+q.h,y0=3.6,rr=zaad(Math.round(q.s)),top=y0+(b1-b0)*.6,U=q.w/84,V=(b1-b0)/37,o=Math.floor(rr()*8)/8,bt=nacht?[.3,.32,.38]:[.6,.61,.64],PB=w.B.pub;
    r.vlak(PB,[r.p(n,y0,b0,o+U,V),r.p(-n,y0,b0,o,V),r.p(-n,top,b1,o,0),r.p(n,top,b1,o+U,0)],{kleur:nacht?[.42,.42,.5]:WIT_});
    r.vlak(B,[r.p(n,0,b0),r.p(-n,0,b0),r.p(-n,y0+1.6,b0),r.p(n,y0+1.6,b0)],{kleur:bt});r.vlak(B,[r.p(-n,0,b1),r.p(n,0,b1),r.p(n,top+9,b1),r.p(-n,top+9,b1)],{kleur:bt.map(v=>v*.8)});
    for(const z of[-1,1]){const m=[r.p(z*n,0,b0),r.p(z*n,0,b1),r.p(z*n,top+1,b1),r.p(z*n,y0+1,b0)];for(const e of[0,1])B.vlak(...(e?m:[m[1],m[0],m[3],m[2]]),{kleur:bt.map(v=>v*.9)});}
    // overkapping, licht schuin naar voor, op dunne palen
    const h0=top+7.5,h1=top+10,bv=smal(b0,b1,.3),dk=nacht?[.4,.42,.5]:[.86,.87,.9],rood=q.s*7%3<1?k1:[D.lin('#1f6fc4'),D.lin('#d3222a'),D.lin('#ffb347')][Math.floor(rr()*3)];
    r.vlak(B,[r.p(-n-2,h1,b1+2),r.p(n+2,h1,b1+2),r.p(n+2,h0+3.4,bv),r.p(-n-2,h0+3.4,bv)],{kleur:dk});r.vlak(B,[r.p(n+2,h1-.8,b1+2),r.p(-n-2,h1-.8,b1+2),r.p(-n-2,h0+2.4,bv),r.p(n+2,h0+2.4,bv)],{kleur:[.4,.41,.44]});r.vlak(B,[r.p(n+2,h0+1.9,bv),r.p(-n-2,h0+1.9,bv),r.p(-n-2,h0+3.6,bv),r.p(n+2,h0+3.6,bv)],{kleur:rood});
    for(let x=-n+3;x<=n-2;x+=Math.max(14,q.w/4))r.doos(B,x,x+.7,smal(y0,top,.5),h0+2.4,smal(b0,b1,.5),smal(b0,b1,.5)+.7,[.5,.5,.54]);
    for(let x=-n+6;x<n;x+=18){const p=r.p(x,h1,b1);w.B.bont.doos(p[0],h1,p[2],.35,7,.35,{kleur:[.5,.5,.52]});const k=[D.lin('#d3222a'),D.lin('#ffd21e'),D.lin('#1f6fc4'),[.8,.8,.8]][Math.floor(rr()*4)],a=r.p(x,h1+3.8,b1),b=r.p(x+4.6,h1+3.9,b1+1),c=r.p(x+4.4,h1+6.7,b1+1),d=r.p(x,h1+6.8,b1);B.vlak(a,b,c,d,{kleur:k});B.vlak(b,a,d,c,{kleur:k});}
    if(nacht)r.vlak(G,[r.p(n,h0+1.7,bv+.4),r.p(-n,h0+1.7,bv+.4),r.p(-n,h0+2.1,bv-.1),r.p(n,h0+2.1,bv-.1)],{kleur:[2.4,2.5,2.8]});
    donker([r.p(-n-2,0,b0),r.p(n+2,0,b0),r.p(n+2,0,b1+2),r.p(-n-2,0,b1+2)].map(p=>[p[0],p[2]]),top+7,.72);}
  yield;
  /* de losse dingen uit de lijst van schilder */
  const glas=nacht?[.02,.025,.04]:[.04,.055,.08];
  for(const[so,x,y,a,p,q_]of w.lijst){
    if(so==='auto'&&afstand(T,x,y)<260&&!I.bijPit(x,y,12)){const h=a+(p?Math.PI/2:0),k=D.lin(q_);B.doos(x,.35,y,14.6,1,6.6,{kleur:[.02,.02,.025]},h);B.doos(x,1.3,y,15.4,2.3,6.8,{kleur:k},h);B.doos(x-Math.cos(h)*.9,3.6,y-Math.sin(h)*.9,8.6,1.9,6,{kleur:glas},h);B.doos(x-Math.cos(h)*1.1,5.5,y-Math.sin(h)*1.1,6.6,.3,5.5,{kleur:k},h);donker([[-7.7,-3.4],[7.7,-3.4],[7.7,3.4],[-7.7,3.4]].map(([u,v])=>[x+Math.cos(h)*u-Math.sin(h)*v,y+Math.sin(h)*u+Math.cos(h)*v]),4,.6);
      if(nacht&&!p||nacht&&T.c.id.length%2){const c=Math.cos(h),s=Math.sin(h);G.doos(x+c*7.8,2,y+s*7.8,.4,.8,5.8,{kleur:[2,1.8,1.3]},h);G.doos(x-c*7.8,2.2,y-s*7.8,.4,.8,5.8,{kleur:[1.4,.06,.03]},h);}}
    if(so==='truck'){const c=Math.cos(a),s=Math.sin(a);B.doos(x-c*3.5,1.4,y-s*3.5,21,9.4,9,{kleur:D.lin(p)},a);B.doos(x-c*2,1.6,y-s*2,4,9.3,9.15,{kleur:D.lin(q_)},a);B.doos(x+c*11.5,.8,y+s*11.5,6.4,8,8.6,{kleur:[.75,.77,.8]},a);B.doos(x+c*14.3,4.6,y+s*14.3,1.2,3,7.8,{kleur:glas},a);donker([[-14,-5],[15,-5],[15,5],[-14,5]].map(([u,v])=>[x+c*u-s*v,y+s*u+c*v]),9,.7);}
    if(so==='tent'){const c=Math.cos(a),s=Math.sin(a),h=(u,v,y_)=>[x+c*u-s*v,y_,y+s*u+c*v],P4=[[-12.5,16.5],[12.5,16.5],[12.5,-16.5],[-12.5,-16.5]],k=D.lin(p);for(let i=0;i<4;i++){const A=P4[i],Z=P4[(i+1)%4];B.vlak(h(A[0],A[1],0),h(Z[0],Z[1],0),h(Z[0],Z[1],8),h(A[0],A[1],8),{kleur:[.72,.72,.7]});B.stuk([h(A[0]*1.06,A[1]*1.06,7.8),h(Z[0]*1.06,Z[1]*1.06,7.8),h(0,0,16)],[0,1,2],{kleur:i%2?[.85,.85,.83]:k});}donker(P4.map(e=>{const g=h(e[0],e[1],0);return[g[0],g[2]];}),9,.7);}
    if(so==='steiger'){const c=Math.cos(a),s=Math.sin(a);B.doos(x+c*(p/2-7),.4,y+s*(p/2-7),p+14,1.4,6,{kleur:[.42,.33,.22]},a);for(let e=8;e<p;e+=26)B.doos(x+c*e,.4,y+s*e,.7,6,.7,{kleur:[.5,.5,.52]},a);}
    if(so==='boot')boot3(w,x,y,a,p,q_);}
  // rijen banden tegen de muur in de buitenbochten, met een band erover zoals op een echt circuit
  for(const b of bochten){if(b.pit||!b.vrij)continue;const l0=F.grind?59:23.4+HX,di=F.grind?4.6:2.4,u=b.s-b.l*.4,v=u+b.l*1.25;if(b.l<14)continue;
    strook(w.B.band,T,u,v,3.2,b.zij,[[l0,0],[l0,3.9],[l0+di,3.9],[l0+di,0]],[1,1,1],s=>{const p=naastH(T,s,b.zij*(l0+di/2));return afstand(T,p[0],p[1])>l0-1.5&&!inWater(I.W,p[0],p[1],2)&&!I.bijPit(p[0],p[1],2);},(i,q)=>{const a=i*.25,y=q===1?[.02,.23]:q===0?[.98,.27]:[.27,.98];return[[a-.25,y[0]],[a,y[0]],[a,y[1]],[a-.25,y[1]]];});}
  if(nacht)for(const[x,y,s,zij]of w.palen){const r=raam(T,s,zij),h=hoogte(T,s),lt=(F.grind?31:31.5)+HX;r.doos(B,-.45,.45,h,h+27,lt-.45,lt+.45,[.2,.21,.25]);r.doos(B,-.35,.35,h+26.4,h+27,lt-9,lt,[.2,.21,.25]);r.doos(B,-2.4,2.4,h+26.3,h+27.3,lt-12,lt-7.6,[.12,.12,.14]);r.vlak(G,[r.p(-2,h+26.2,lt-11.6),r.p(2,h+26.2,lt-11.6),r.p(2,h+26.2,lt-8),r.p(-2,h+26.2,lt-8)],{kleur:[7,7.4,8.4]});}
}
const WIT_=[1,1,1];
function boot3(w,x,y,a,m,vastl){   // een jacht, midden op x,y en met de boeg naar a
  const B=w.B.bont,c=Math.cos(a)*m,s=Math.sin(a)*m,h=(u,q,v)=>[x+c*u-s*v,q*m,y+s*u+c*v],O=[[17,0],[13,2.8],[7,4.7],[-14,5]],n=O.length,wit=[.84,.85,.87],P=[];for(const q of O)P.push([q[0],q[1]]);for(let i=n-1;i>0;i--)P.push([O[i][0],-O[i][1]]);
  for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];B.vlak(h(q[0]*.93,0,q[1]*.8),h(p[0]*.93,0,p[1]*.8),h(p[0],4+Math.max(0,p[0])*.06,p[1]),h(q[0],4+Math.max(0,q[0])*.06,q[1]),{kleur:wit});}
  const d=P.map(p=>h(p[0]*.95,3.9+Math.max(0,p[0])*.055,p[1]*.9)),t=[];for(let i=1;i<d.length-1;i++)t.push(0,i+1,i);B.stuk(d,t,{kleur:[.5,.34,.19]});
  const M_=m,dz=(u,y0,l,hh,b,k)=>B.doos(x+c*u,y0*M_,y+s*u,l*M_,hh*M_,b*M_,{kleur:k},a);dz(-1.5,3.9,13,3,6.6,wit);dz(-1.3,4.9,12.6,1.2,6.8,[.03,.05,.08]);dz(-3,6.9,8,2.4,5.2,wit);dz(-2.8,7.6,7.7,1,5.4,[.03,.05,.08]);dz(-4,9.3,6,.4,4.6,wit);
  if(w.nacht)w.B.gloei.doos(x-c*1.3,5.2*m,y-s*1.3,12.7*m,.5*m,6.9*m,{kleur:[1.3,.95,.5]},a);
}
/* reuzenrad, stadion, lichtbol en het water */
function bijzonder(T,w,F3,donker){
  const c=T.c,B=w.B.bont,G=w.B.gloei,nacht=w.nacht;
  let nr=0;for(let[so,x,y,m]of c.iets||[]){
    if(so==='rad'){const W=w.rad[nr++];x=W[0];y=W[1];const R=m*.98,cy=R+13,a=W[2],ca=Math.cos(a),sa=Math.sin(a),p=(h,r,z)=>[x+Math.cos(h)*r*ca-z*sa,cy+Math.sin(h)*r,y+Math.cos(h)*r*sa+z*ca],n=32,kr=nacht?[.35,1.2,1.9]:[.78,.8,.84],D2=nacht?G:B;
      const balk=(A,Z,d,k,doel)=>{const e=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]],l=Math.hypot(...e),u=e.map(v=>v/l),f=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],g=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]],gl=Math.hypot(...g),v=g.map(q=>q/gl),t=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
        (doel||B).rooster(1,4,(i,j)=>{const h=j*TAU+.78,q=i?Z:A;return q.map((o,z)=>o+(v[z]*Math.cos(h)+t[z]*Math.sin(h))*d);},{kleur:k});};
      for(const z of[-3,3])for(let i=0;i<n;i++)balk(p(i/n*TAU,R,z),p((i+1)/n*TAU,R,z),.8,kr,D2);for(let i=0;i<16;i++){balk(p(i/16*TAU,R,0),p(i/16*TAU,2,0),.28,nacht?[.3,.6,.9]:[.7,.72,.76],D2);const q=p(i/16*TAU,R+3.4,0);B.doos(q[0],q[1]-3,q[2],5.6,5,5.6,{kleur:D.lin(['#e8402f','#ffd21e','#2f8fe0','#5cc070','#ff7a1a','#b46bff'][i%6])},a);}
      for(const z of[-7,7])for(const u of[-.5,.5])balk([x-z*sa,cy,y+z*ca],[x+u*R*ca-z*1.8*sa,0,y+u*R*sa+z*1.8*ca],1.5,[.75,.77,.8]);donker([[x-R*ca,y-R*sa],[x+R*ca,y+R*sa],[x+R*ca+3,y+R*sa+3]],R*1.4,.35);}
    if(so==='stadion'){const e=(a,k)=>[x+Math.cos(a)*m*k,y+Math.sin(a)*m*.78*k],n=36,H=Math.min(34,8+(afstand(T,x,y)-m)*.6),PB=w.B.pub,o=[.85,.86,.88];
      B.rooster(n,1,(u,v)=>{const p=e(u*TAU,1);return[p[0],v*H,p[1]];},{kleur:q=>q[1]>H*.6?o:o.map(v=>v*.75)},true);PB.rooster(n,2,(u,v)=>{const p=e(u*TAU,smal(.99,.62,v));return[p[0],smal(H,3,v),p[1],u*13,v];},{},true);
      B.rooster(n,1,(u,v)=>{const p=e(u*TAU,smal(1.05,.78,v));return[p[0],H+smal(5,8,v),p[1]];},{kleur:o},true);B.rooster(n,1,(u,v)=>{const p=e(u*TAU,.62);return[p[0],v*3,p[1]];},{kleur:D.lin('#1f6fc4')},false);
      const gk=D.lin('#2f7a35');B.vlak([x-m*.5,.3,y+m*.32],[x+m*.5,.3,y+m*.32],[x+m*.5,.3,y-m*.32],[x-m*.5,.3,y-m*.32],{kleur:gk});for(let i=0;i<5;i++)B.vlak([x+m*(-.4+i*.18),.34,y+m*.26],[x+m*(-.31+i*.18),.34,y+m*.26],[x+m*(-.31+i*.18),.34,y-m*.26],[x+m*(-.4+i*.18),.34,y-m*.26],{kleur:gk.map(v=>v*1.35)});
      const P=[];for(let i=0;i<16;i++)P.push(e(i/16*TAU,1));donker(P,H+5,.75);}
    if(so==='bol'){const t=D.doekje(D.canvasje(1024,512,(g,W_,H_)=>{const r=zaad(6);const v=g.createLinearGradient(0,0,0,H_);['#2b1a7a','#8a1fa8','#ff2f86','#ff8a3c','#ffd76a'].forEach((k,i)=>v.addColorStop(i/4,k));g.fillStyle=v;g.fillRect(0,0,W_,H_);for(let i=0;i<46;i++){const X=r()*W_,Y=r()*H_,q=30+r()*110,z=g.createRadialGradient(X,Y,0,X,Y,q);z.addColorStop(0,['rgba(60,220,255,.75)','rgba(255,240,170,.75)','rgba(255,60,160,.7)'][i%3]);z.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=z;g.fillRect(X-q,Y-q,q*2,q*2);}
        g.fillStyle='rgba(8,4,24,.5)';for(let i=0;i<W_;i+=8)g.fillRect(i,0,2,H_);for(let i=0;i<H_;i+=8)g.fillRect(0,i,W_,2);}));t.wrapS=THREE.RepeatWrapping;const b=new THREE.Mesh(new THREE.SphereGeometry(m*.8,36,22),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(1.5,1.5,1.5)}));b.position.set(x,m*.52,y);w.scene.add(b);w.bol=b;}
  }
  // water: kade-randen staan al op de grond geschilderd, hier komt het oppervlak zelf
  const W=[];const boog=(P,dicht)=>{const u=[],n=P.length;if(dicht){for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c_=P[(i+1)%n],A=[(a[0]+b[0])/2,(a[1]+b[1])/2],Z=[(b[0]+c_[0])/2,(b[1]+c_[1])/2];for(let t=0;t<8;t++){const v=t/8;u.push([(1-v)*(1-v)*A[0]+2*v*(1-v)*b[0]+v*v*Z[0],(1-v)*(1-v)*A[1]+2*v*(1-v)*b[1]+v*v*Z[1]]);}}return u;}
    if(n===2)return[P[0],[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],P[1]];let A=P[0];for(let i=1;i<n-1;i++){const b=P[i],Z=i===n-2&&0?P[n-1]:[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];for(let t=0;t<8;t++){const v=t/8;u.push([(1-v)*(1-v)*A[0]+2*v*(1-v)*b[0]+v*v*Z[0],(1-v)*(1-v)*A[1]+2*v*(1-v)*b[1]+v*v*Z[1]]);}A=Z;}u.push(A,P[n-1]);return u;};
  if((c.water||[]).length+(c.zee||[]).length){const b=w.water=new D.Bouwer(),pt=a=>{const u=[];for(let i=0;i<a.length;i+=2)u.push([a[i],a[i+1]]);return u;},m={kleur:[0,0,0]};
    for(const q of c.water||[]){const P=boog(pt(q.slice(1))),r=q[0]/2;let v=null;const rond=(p,a)=>{const s=[[p[0],.12,p[1]]],t=[];for(let i=0;i<=12;i++){const h=a+i/12*Math.PI;s.push([p[0]+Math.cos(h)*r,.12,p[1]+Math.sin(h)*r]);if(i)t.push(0,i+1,i);}b.stuk(s,t,m);};
      P.forEach((p,i)=>{const o=P[Math.max(0,i-1)],z=P[Math.min(P.length-1,i+1)],l=Math.hypot(z[0]-o[0],z[1]-o[1])||1,nx=-(z[1]-o[1])/l*r,ny=(z[0]-o[0])/l*r,e=[[p[0]+nx,.12,p[1]+ny],[p[0]-nx,.12,p[1]-ny]];if(v)b.vlak(v[0],e[0],e[1],v[1],m);v=e;if(!i)rond(p,Math.atan2(z[1]-o[1],z[0]-o[0])+Math.PI/2);if(i===P.length-1)rond(p,Math.atan2(z[1]-o[1],z[0]-o[0])-Math.PI/2);});}
    for(const q of c.zee||[]){const P=boog(pt(q),1).map(p=>new THREE.Vector2(p[0],p[1]));const t=THREE.ShapeUtils.triangulateShape(P,[]),T_=[];const op=THREE.ShapeUtils.area(P)>0;for(const f of t)op?T_.push(f[0],f[2],f[1]):T_.push(f[0],f[1],f[2]);b.stuk(P.map(p=>[p.x,.12,p.y]),T_,m);}}
}

/* ---------- bomen in beeld: dichtbij echte takken, verder een plaatje dat naar de camera kijkt ---------- */
function boomMeshes(T,w,F){
  const n=w.soorten.length;w.bladt=D.doekje(bladKaart(F));w.bladt.anisotropy=2;const bm=w.boomMat=new THREE.MeshLambertMaterial({map:w.bladt,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,color:new THREE.Color(.74,.72,.66)});
  bm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');};   // ook de achterkant van een blad vangt het licht van de kroon
  w.near=w.soorten.map(so=>{const m=new THREE.InstancedMesh(boomVorm(so),bm,so==='den'?260:200);m.count=0;m.frustumCulled=false;m.setColorAt(0,new THREE.Color(1,1,1));w.scene.add(m);return m;});
  // de plaatjes: elke soort één keer getekend, schuin van opzij en van hoog
  const S=192,rt=w.rt=new THREE.WebGLRenderTarget(S*n,S*2,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,encoding:THREE.LinearEncoding}),es=new THREE.Scene(),ec=new THREE.OrthographicCamera(-1,1,1,-1,.1,30),mm=new THREE.MeshBasicMaterial({map:w.bladt,vertexColors:true,alphaTest:.3,side:THREE.DoubleSide}),r=D.r,maat=w.boomMaat=w.soorten.map(so=>({boom:[1.32,1.26],den:[1.95,1.86],palm:[1.62,1.55],struik:[.62,.36],rots:[.9,.25]})[so]);   // [halve hoogte van het plaatje, hoogte van het midden]
  const tm=r.toneMapping;r.toneMapping=THREE.NoToneMapping;r.setRenderTarget(rt);r.setClearColor(hex(F.boom[1]).multiplyScalar(.55),0);r.clear();r.autoClear=false;
  w.near.forEach((nm,i)=>{const o=new THREE.Mesh(nm.geometry,mm);es.add(o);[24,54].forEach((e,j)=>{const a=e*Math.PI/180,h=maat[i][0];ec.left=ec.bottom=-h;ec.right=ec.top=h;ec.position.set(0,maat[i][1]+Math.sin(a)*8,Math.cos(a)*8);ec.lookAt(0,maat[i][1],0);ec.updateProjectionMatrix();rt.viewport.set(i*S+1,j*S+1,S-2,S-2);rt.scissor.set(i*S,j*S,S,S);rt.scissorTest=true;r.setRenderTarget(rt);r.render(es,ec);});es.remove(o);});
  r.setRenderTarget(null);r.autoClear=true;r.toneMapping=tm;mm.map=null;mm.dispose();
  const N=Math.max(1,w.bomen.length),g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const A=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),C_=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);A.setUsage(THREE.DynamicDrawUsage);C_.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iP',A);g.setAttribute('iS',C_);
  const m=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uB:{value:rt.texture},uN:{value:n},uRij:{value:0},uZs:{value:new THREE.Vector3()},uLicht:{value:new THREE.Color()},uHem:{value:new THREE.Color()},uGr:{value:new THREE.Color()},uMaat:{value:maat.map(q=>new THREE.Vector2(...q)).concat([new THREE.Vector2(),new THREE.Vector2(),new THREE.Vector2()]).slice(0,4)}}),
    vertexShader:'attribute vec4 iP;attribute vec2 iS;uniform vec2 uMaat[4];uniform float uN,uRij;varying vec2 vU;varying vec2 vQ;varying float vT;\n#include <common>\n#include <fog_pars_vertex>\nvoid main(){int k=int(iP.w+.5);vec2 mt=k==0?uMaat[0]:k==1?uMaat[1]:k==2?uMaat[2]:uMaat[3];vec4 mvPosition=viewMatrix*vec4(iP.x,mt.y*iP.z,iP.y,1.);mvPosition.xy+=position.xy*mt.x*iP.z*vec2(iS.y,1.);vQ=position.xy;vU=vec2((iP.w+(position.x*.98+1.)*.5)/uN,(uRij+(position.y*.98+1.)*.5)*.5);vT=iS.x;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:'uniform sampler2D uB;uniform vec3 uZs,uLicht,uHem,uGr;varying vec2 vU;varying vec2 vQ;varying float vT;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){vec4 c=texture2D(uB,vU);if(c.a<.4)discard;c.rgb/=max(c.a,.5);vec3 n=normalize(vec3(vQ*.9,.62));float d=max(dot(n,uZs),0.);gl_FragColor=vec4(c.rgb*vec3(.8,.84,.78)*vT*(uLicht*d+mix(uGr,uHem,n.y*.5+.5)),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}'});
  const p=w.ver=new THREE.Mesh(g,m);p.frustumCulled=false;w.scene.add(p);w.verA=A;w.verC=C_;w.lodp=null;
}
const _m=new Float32Array(16);
function bomenKiezen(w,cam,ver){   // verdeelt de bomen over dichtbij en ver, en laat weg wat achter de camera staat
  const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],fl=Math.hypot(fx,fz)||1,dx=fx/fl,dz=fz/fl,cx=cam.position.x,cz=cam.position.z,L=w.lodp;
  if(L&&L.ver===ver&&L.n===D.niveau&&Math.hypot(L.x-cx,L.z-cz)<14&&L.dx*dx+L.dz*dz>.9985)return;w.lodp={x:cx,z:cz,dx,dz,ver,n:D.niveau};
  const A=w.verA.array,C=w.verC.array,tel=w.near.map(()=>0),grens=ver?0:D.niveau>1?150:270,hv=Math.tan(cam.fov*Math.PI/360)*cam.aspect*1.12+.06,g2=grens*grens;let n=0;
  for(const b of w.bomen){const X=b[0]-cx,Z=b[1]-cz,d=X*dx+Z*dz;if(!ver){if(d<-30)continue;if(Math.abs(X*dz-Z*dx)>(d+90)*hv+40||d>2400)continue;}const af=X*X+Z*Z,so=b[3];
    if(af<g2&&tel[so]<w.near[so].instanceMatrix.count){const i=tel[so]++,m=w.near[so],h=b[4]*40,c=Math.cos(h)*b[2],s=Math.sin(h)*b[2],a=m.instanceMatrix.array,o=i*16,hh=b[2]*(.9+b[4]*7%1*.22),t=.82+(b[4]*13%1)*.4;a[o]=c;a[o+1]=0;a[o+2]=-s;a[o+3]=0;a[o+4]=0;a[o+5]=hh;a[o+6]=0;a[o+7]=0;a[o+8]=s;a[o+9]=0;a[o+10]=c;a[o+11]=0;a[o+12]=b[0];a[o+13]=0;a[o+14]=b[1];a[o+15]=1;const k=m.instanceColor.array;k[i*3]=t*(1+(b[4]*31%1-.5)*.24);k[i*3+1]=t;k[i*3+2]=t*.92;continue;}
    A[n*4]=b[0];A[n*4+1]=b[1];A[n*4+2]=b[2]*(.96+b[4]*7%1*.16);A[n*4+3]=so;C[n*2]=.82+(b[4]*13%1)*.4;C[n*2+1]=b[4]*17%1<.5?-1:1;n++;}
  w.near.forEach((m,i)=>{m.count=tel[i];m.visible=tel[i]>0;if(tel[i]){m.instanceMatrix.updateRange={offset:0,count:tel[i]*16};m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}});
  w.ver.geometry.instanceCount=n;w.ver.visible=n>0;w.verA.updateRange={offset:0,count:n*4};w.verC.updateRange={offset:0,count:n*2};w.verA.needsUpdate=w.verC.needsUpdate=true;w.ver.material.uniforms.uRij.value=ver?1:0;
}

/* ---------- safety car ---------- */
function safetyVorm(){
  const g=new D.Bouwer(),S=D.SCH,zilver=[.62,.65,.7],lk=[.25,.35,0],P=[[43,4,7,9],[41,3,9,13],[34,2.6,10.6,15.2],[24,2.4,12,15.8],[12,2.4,13,15.4],[0,2.4,13.6,15.4],[-14,2.4,13.8,16],[-28,2.6,14,16.4],[-38,3.4,13.2,15.4],[-43,5,11.6,13]];   // x, onder, boven, halve breedte
  for(const z of[1,-1])g.rooster(26,9,(u,v)=>{const[x,b,t,w]=D.opX(P,smal(43,-43,u)),a=v*Math.PI;const y=(b+t)/2+(t-b)/2*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.55),q=w*Math.pow(Math.sin(a),.42);return[x,y,q*z];},{mat:lk,kleur:q=>Math.abs(q[2])>11&&q[1]>6.4&&q[1]<8.6?[1,.24,.01]:q[0]>18&&Math.abs(q[2])<5?[.02,.02,.025]:q[1]<4?[.02,.02,.025]:zilver},z<0);
  const K=[[15,12.6,9.6],[8,18.4,9.2],[1,20.6,9],[-8,20.8,8.8],[-18,18.8,8.6],[-30,13.6,8.4]];for(const z of[1,-1])g.rooster(16,6,(u,v)=>{const[x,t,w]=D.opX(K,smal(15,-30,u)),a=v*Math.PI/2;return[x,smal(12.4,t,Math.pow(Math.cos(a),.6)),(w+(1-Math.cos(a))*4)*Math.pow(Math.sin(a),.5)*z];},{mat:[.07,.3,0],kleur:q=>q[1]>19.2?zilver:[.02,.03,.045]},z<0);
  g.doos(-4,20.6,0,3.4,2,17,{mat:[.5,0,0],kleur:[.03,.03,.035]});g.doos(-4,21,4.6,3.7,2,7.4,{mat:[.4,0,1],kleur:[1,.42,.02]});g.doos(-4,21,-4.6,3.7,2,7.4,{mat:[.4,0,1],kleur:[1,.42,.02]});g.doos(-41,16,0,4,.7,28,{mat:[.4,0,0],kleur:[.02,.02,.025]});for(const z of[-9,9])g.doos(-40,12,z,1.5,4.4,.8,{kleur:[.02,.02,.025]});
  for(const z of[-10,10]){g.doos(41,8,z,2.6,1.3,5,{mat:[.3,0,1],kleur:[1,.95,.8]});g.doos(-43,9.6,z,1,1.2,7,{mat:[.3,0,1],kleur:[1,.03,.02]});}
  for(let i=0;i<g.P.length;i++)g.P[i]*=S;const u=D.staal(10);for(let i=0;i<g.U.length;i+=2){g.U[i]=u[0];g.U[i+1]=u[1];}return g.maak(true);
}

/* ---------- de pitploeg ---------- */
function ploegVorm(knielt){   // één monteur in pak en helm, kijkt naar +x: rechtop, of geknield bij een wiel. pak: kleur 1 van zijn team, pak2: kleur 2, baan: kleur 1 met een streep van kleur 2 in het midden (de negatieve getallen leest de shader in autoMeshes)
  const g=new D.Bouwer(),pak=[1,1,1],baan=[-1,-1,-1],pak2=[-4,-4,-4],bk=[.014,.015,.018],zw=[.01,.01,.012],gr=[.16,.16,.17];
  const deel_=(P,k,m,z)=>{   // buigzame buis door de punten [x, y, z, straal, straal opzij]
    const n=(P.length-1)*3,nk=8;g.rooster(n,nk,(u,v)=>{const q=D.kromme(P,u),e=D.kromme(P,Math.max(0,u-.04)),f=D.kromme(P,Math.min(1,u+.04)),t=[f[0]-e[0],f[1]-e[1],f[2]-e[2]],l=Math.hypot(...t)||1;for(let i=0;i<3;i++)t[i]/=l;let r=[-t[2],0,t[0]];const rl=Math.hypot(r[0],r[2]);r=rl<.25?[0,0,1]:[r[0]/rl,0,r[2]/rl];const o=[t[1]*r[2]-t[2]*r[1],t[2]*r[0]-t[0]*r[2],t[0]*r[1]-t[1]*r[0]],a=v*TAU,dicht=u<=0||u>=1?.02:1,A=Math.cos(a)*q[3]*dicht,B_=Math.sin(a)*(q[4]||q[3])*dicht;return[q[0]+o[0]*A+r[0]*B_,q[1]+o[1]*A+r[1]*B_,q[2]+o[2]*A+r[2]*B_];},{kleur:k,mat:m||[.78,0,0]},!!z);};
  const been=(P,z)=>{deel_(P.map(q=>[q[0],q[1],q[2]*z,q[3]*.93]),pak);const v=P[P.length-1];g.rooster(6,4,(u,w)=>{const a=u*TAU,b=w*Math.PI;return[v[0]+.45+Math.cos(a)*Math.sin(b)*1.15,Math.max(.02,v[1]-.1+Math.cos(b)*.55),v[2]*z+Math.sin(a)*Math.sin(b)*.52];},{kleur:zw},true);};
  let H,kop,S;
  if(knielt){H=[-.9,3.7];S=[1.1,6.8];kop=[2,8.5];been([[-.9,3.8,.55,.85],[.9,4,.8,.78],[1.9,3.6,.85,.66],[1.75,1.9,.85,.55],[1.6,.55,.85,.42]],1);been([[-.9,3.7,.55,.85],[-.1,2,.8,.78],[.3,.75,.85,.62],[-1.4,.65,.85,.5],[-2.6,.6,.85,.4]],-1);}
  else{H=[-.1,5.7];S=[.05,9];kop=[.3,10.9];for(const z of[1,-1])been([[-.1,5.8,.55,.86],[.1,4.3,.68,.74],[.12,3,.72,.6],[-.05,1.7,.74,.54],[0,.6,.76,.4]],z);}
  const mx=(H[0]+S[0])/2,my=(H[1]+S[1])/2;deel_([[H[0]-.05,H[1]-.5,0,.8,1.15],[H[0],H[1]+.4,0,.82,1.12],[mx,my+.1,0,.86,1.2],[S[0],S[1]-.5,0,.98,1.55],[S[0]+.12,S[1]+.4,0,.62,1.05],[S[0]+.2,S[1]+.8,0,.4,.5]],baan);
  deel_([[H[0]-.02,H[1]+.05,0,.9,1.24],[H[0]+.03,H[1]+.42,0,.9,1.24]],zw);   // riem
  for(const z of[1,-1]){const h=knielt?[3.9,4.6]:[1.15,6.4];deel_((knielt?[[S[0],S[1]-.1,1.5,.6],[S[0]+.7,S[1]-1.2,1.95,.5],[S[0]+1.5,S[1]-1.9,1.6,.44],[h[0],h[1],.75,.34]]:[[S[0],S[1]-.1,1.5,.6],[S[0]-.15,S[1]-1.4,2.05,.5],[S[0]+.2,S[1]-2.2,2,.42],[h[0],h[1],1.35,.34]]).map(q=>[q[0],q[1],q[2]*z,q[3]]),q=>q[0]>(knielt?S[0]+1.2:.6)?zw:q[1]>S[1]-.75?pak2:pak);}
  if(knielt){g.doos(4.6,4,0,2.4,.9,.8,{kleur:gr,mat:[.35,.7,0]});g.doos(4,3,0,.7,1.4,.6,{kleur:zw});}   // de moersleutel
  g.rooster(16,10,(u,v)=>{const a=u*TAU,b=v*Math.PI,s=Math.sin(b);return[kop[0]+Math.cos(a)*s*1.12,kop[1]+Math.cos(b)*1.12,Math.sin(a)*s*1];},{kleur:q=>q[0]>kop[0]+.5&&Math.abs(q[1]-kop[1]-.12)<.5?[.35,.38,.42]:baan,mat:[.22,.05,0]},false);
  const u=D.staal(10);for(let i=0;i<g.U.length;i+=2){g.U[i]=u[0];g.U[i+1]=u[1];}const o=g.maak(true);o.setAttribute('aKl2',new THREE.InstancedBufferAttribute(new Float32Array(TEAMS.length*NP*3),3));return o;
}
/* Per wiel drie monteurs: één met de moersleutel, één die het oude wiel wegneemt en één die het nieuwe brengt. Daarbij twee krikken, vooraan en achteraan.
   Wat er wanneer gebeurt, staat in pitFase (regels.js). een() tekent één wiel, zie hieronder bij het tekenen. */
const NP=14,MENS=AUTO/36*1.04,LOSW=TEAMS.length*8;
function ploegen(w,R,cam,dt,een){
  const T=w.T,P=T.P,ms=w.ploeg,mid=P.plek(T.LEN+boxPlek(TEAMS.length>>1),0),zie=kijk==='dicht'&&D.niveau<3&&Math.hypot(mid.x-cam.position.x,mid.y-cam.position.z)<620;ms[0].visible=ms[1].visible=false;if(!zie)return;const tel=[0,0];w.ploegb=w.ploegb||[];
  for(let t=0;t<TEAMS.length;t++){
    let auto=null;for(const a of R.cars)if(a.team===t&&(a.stop>0||a.inpit&&!a.gestopt&&!a.wacht&&a.doel&&a.doel-a.s<70))if(!auto||a.stop>0)auto=a;
    const b_=w.ploegb[t]||(w.ploegb[t]={});if(auto){b_.a=auto;if(!auto.stop||!b_.oud||b_.wie!==auto.id+'/'+auto.stops){b_.oud=auto.band;b_.nieuw=auto.pit||auto.band;b_.wie=auto.id+'/'+auto.stops;}}
    const v=w.ploegt[t]=kl(w.ploegt[t]+(auto?dt:-dt)/.45,0,1),e=v*v*(3-2*v),i=P.i(T.LEN+boxPlek(t)),hx=P.HX[i],hz=P.HY[i],nx=hz*T.zij,nz=-hx*T.zij,ox=P.x[i],oz=P.y[i];
    if(Math.hypot(ox-cam.position.x,oz-cam.position.z)>170)continue;const c=w.ploegk[t],yaw=Math.atan2(hz,hx),f=auto?pitFase(auto):b_.a?{u:1,til:0,los:()=>1,aan:()=>1}:null;
    const mens=(j,a1,b1,ka,kb,knielt)=>{   // a: langs de auto, b: opzij, van het midden van het vak; ka, kb: waar hij naar kijkt
      const a=smal(-11+j*1.7,a1,e)+Math.sin(e*Math.PI)*(b1<0?Math.sign(a1)*7:0),b=BOX+smal(9.4+(j%2)*1.7,b1,e),kx=smal(-nx,hx*ka+nx*kb,e),kz=smal(-nz,hz*ka+nz*kb,e),laagte=1+Math.sin(klok*1.7+j+t)*.008-(e>.3&&e<1?.08:0),m_=knielt&&e>.75?1:0,m=ms[m_],k=tel[m_]++,kl_=m.instanceColor.array,k2=m.geometry.attributes.aKl2.array;
      basis(m.instanceMatrix.array,k*16,ox+hx*a+nx*b,.24,oz+hz*a+nz*b,Math.atan2(kz,kx),0,0,MENS,MENS*laagte,MENS);for(let i=0;i<3;i++){kl_[k*3+i]=c[0][i];k2[k*3+i]=c[1][i];}return[a,b-BOX];};
    if(!e||!f){for(let j=0;j<(t?3:6);j++)mens(j,0,0,0,-1);continue;}
    for(let q=0;q<4;q++){const[lx,lz,st]=D.WIEL[q],zb=-T.zij*Math.sign(lz),B0=Math.abs(lz),r=Math.sign(lx),los=f.los(q),aan=f.aan(q);
      const l1=kl(los*2,0,1),l2=kl(los*2-1,0,1),n1=kl(aan*2,0,1),n2=kl(aan*2-1,0,1),wijk=kl(los*3,0,1)*(1-kl(aan*4-3,0,1)),werkt=los>0&&aan<1?0:1;
      const wa=lx-r*5.4*l2,wb=B0+2.9*l1+.5*l2,na=lx+r*5.4*(1-n1),nb=B0+2.9*(1-n2)+.5*(1-n1);   // het oude wiel gaat naar het midden van de auto, het nieuwe komt van de buitenkant
      const tril=werkt&&f.u>.03&&f.u<.9?Math.sin(klok*53+q*2)*.1:0;
      mens(q*3,lx,zb*(B0+4.1+1.5*wijk+tril),0,-zb,true);
      const m1=mens(q*3+1,wa-r*(1-l1)*2.6,zb*(wb+2.5),0,-zb),m2=mens(q*3+2,na+r*n2*2.6,zb*(nb+2.5+n2*.6),0,-zb);
      const teken_=(a,b,h,band)=>een(q,ox+hx*a+nx*(BOX+b),h,oz+hz*a+nz*(BOX+b),yaw,0,1,ringKleur(band),true),til=f.til*.85+.25;
      if(los>0&&b_.oud)teken_(wa+m1[0]-(wa-r*(1-l1)*2.6),zb*wb+m1[1]-zb*(wb+2.5),st+smal(til,2.1,l2),b_.oud);
      if(aan<1&&b_.nieuw)teken_(na+m2[0]-(na+r*n2*2.6),zb*nb+m2[1]-zb*(nb+2.5+n2*.6),st+smal(2.1,til,n1),b_.nieuw);
      if(dt&&werkt&&(f.u>.03&&f.u<.13||aan>=1&&f.u<.8)&&rnd()<.35)stof(ox+hx*lx+nx*(BOX+zb*(B0+1.4)),st+.4,oz+hz*lx+nz*(BOX+zb*(B0+1.4)),(rnd()-.5)*26,8+rnd()*18,(rnd()-.5)*26,.16+rnd()*.16,.2,.12,4,2,.5,0,2);}
    mens(12,17.2-f.til*.4,.6,-1,0);mens(13,-17.2+f.til*.4,-.6,1,0);}
  ms.forEach((m,i)=>{m.count=tel[i];m.visible=tel[i]>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=m.geometry.attributes.aKl2.needsUpdate=true;});
}

/* ---------- auto's ---------- */
function autoMeshes(w){
  const V=vast,nA=TEAMS.length*2+1,n=nA*4,W=w.wiel=new THREE.InstancedMesh(V.wiel,D.autoMat({map:V.blad,envMap:w.env.texture,envMapIntensity:.7},false,D.autoKaart),n+LOSW),W0=w.wiel0=new THREE.InstancedMesh(V.wiel0,W.material,n+LOSW),Ri=w.ring=new THREE.InstancedMesh(V.ring,D.autoMat({envMap:w.env.texture,envMapIntensity:.25},false,D.autoKaart),n+LOSW);
  Ri.setColorAt(0,new THREE.Color(1,1,1));for(const m of[W,W0,Ri]){m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.renderOrder=8;w.scene.add(m);}
  const sm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),S=w.schim=new THREE.InstancedMesh(V.schim,sm,nA);S.castShadow=true;S.frustumCulled=false;S.renderOrder=-30;w.scene.add(S);
  S.onBeforeRender=()=>{S.telt=S.count;S.count=0;};S.onAfterRender=()=>{S.count=S.telt;};   // enkel voor de schaduw: in het gewone beeld is er niets van te zien, dus daar tekenen we hem niet
  const vl=new THREE.InstancedMesh(new THREE.PlaneGeometry(256/2.1*D.SCH,128/2.1*D.SCH).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:D.doekje(D.canvasje(256,128,(g,b,h)=>{g.translate(b/2,h/2);g.scale(2.1,2.1);g.shadowColor='#000';g.shadowBlur=13;g.shadowOffsetX=4000;g.translate(-4000/2.1,0);g.fillStyle='#000';schaduwAuto(g);g.fill();})),transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),nA);vl.frustumCulled=false;vl.renderOrder=7;w.vlek=vl;w.scene.add(vl);
  w.scm=new THREE.Mesh(V.sc,D.autoMat({envMap:w.env.texture,envMapIntensity:1},false,D.autoKaart));w.scm.visible=false;w.scm.renderOrder=8;w.scene.add(w.scm);
  // het schild: een doorschijnende schil die aan de randen oplicht
  w.schild=new THREE.InstancedMesh(new THREE.SphereGeometry(1,20,12),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTijd:deel.uTijd},vertexShader:'varying vec3 vN,vV,vP;void main(){vP=position;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*(normal/vec3(23.*23.,8.*8.,11.*11.)*100.));vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 vN,vV,vP;uniform float uTijd;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);vec2 h=vP.xy*7.;float r=.5+.5*sin(h.x*3.+uTijd*3.)*sin(h.y*4.);float g=smoothstep(.06,.0,abs(fract(vP.x*3.-uTijd*.9)-.5)*.35);gl_FragColor=vec4(vec3(.25,.75,1.)*(f*1.5+r*.12+g*.35),1.);}'}),nA);w.schild.count=0;w.schild.visible=false;w.schild.frustumCulled=false;w.schild.renderOrder=20;w.scene.add(w.schild);
  const pm=D.autoMat({envMap:w.env.texture,envMapIntensity:.95},false,s=>{D.autoKaart(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aKl2;varying vec3 vK2;varying vec2 vS;').replace('#include <color_vertex>','#include <color_vertex>\nif(color.r<0.)vColor.rgb=instanceColor;vK2=aKl2;vS=vec2(color.r,position.z);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK2;varying vec2 vS;').replace('#include <color_fragment>','#include <color_fragment>\n{float d_=.38-abs(vS.y),w_=fwidth(vS.y)+.001;diffuseColor.rgb=mix(diffuseColor.rgb,vK2,max(step(vS.x,-1.5),step(vS.x,-.2)*smoothstep(-w_,w_,d_)));}');});pm.customProgramCacheKey=()=>'ploeg';w.ploeg=[V.ploeg,V.ploeg1].map(v=>{const P=new THREE.InstancedMesh(v,pm,TEAMS.length*NP);P.frustumCulled=false;P.renderOrder=8;P.visible=false;P.setColorAt(0,new THREE.Color(1,1,1));w.scene.add(P);return P;});w.ploegt=TEAMS.map(()=>0);
  w.autos=[];
}
const LAK={};   // beschilderingen blijven bewaard voor de volgende race
function*zetAutos(w,R){
  for(const a of w.autos||[]){w.scene.remove(a.m,a.sp);if(a.los)w.scene.remove(a.los);a.mat.dispose();a.sp.material.dispose();}w.autos=[];w.R=R;w.ploegk=TEAMS.map((t,i)=>ploegLak(i).map(h=>D.lin(h).map(v=>v*1.02+.012)));const nodig={};
  for(const a of R.cars){const o=D.lakVan(a),s=a.code+(o.spons||'')+JSON.stringify(o.l)+o.cam+o.helm.join();nodig[s]=1;if(!LAK[s]){LAK[s]=D.doekje(D.lakBlad(o,a.mij?1:.5));LAK[s].vast=true;D.r.initTexture(LAK[s]);yield;}
    const mat=D.autoMat({map:LAK[s],envMap:w.env.texture,envMapIntensity:w.nacht?1.25:1.05},false,D.autoKaart),m=new THREE.Mesh(vast.auto[1],mat);D.afwerking(mat,o.l.g);m.renderOrder=8;m.matrixAutoUpdate=false;w.scene.add(m);
    const sp=new THREE.Mesh(vast.auto[0],new THREE.MeshBasicMaterial({map:LAK[s],vertexColors:true,blending:THREE.CustomBlending,opacity:0,depthWrite:false,depthFunc:THREE.GreaterDepth}));sp.renderOrder=7;sp.matrixAutoUpdate=false;sp.visible=false;w.scene.add(sp);w.autos.push({a,m,mat,sp});}
  for(const s in LAK)if(!nodig[s]){LAK[s].dispose();delete LAK[s];}
}
D.zetAutos=zetAutos;

/* ---------- deeltjes: rook, water, vonken en gloed in één keer ---------- */
const DN=420;
function deeltjesMesh(w){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const at=(n,k)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(DN*k),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a;};
  w.dp={p:at('iP',4),k:at('iK',4),r:at('iR',4)};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uD:{value:vast.dot}},   // iK: kleur al maal dekking; dekking 0 is dus puur licht. iR: [richting x,y,z, soort]
    vertexShader:'attribute vec4 iP,iK,iR;varying vec4 vK;varying vec2 vU;void main(){vK=iK;vU=vec2((position.x*.5+.5+floor(iR.w))*.5,position.y*.5+.5);vec4 p=viewMatrix*vec4(iP.xyz,1.);float l=length(iR.xyz);if(l>.01){vec4 e=viewMatrix*vec4(iP.xyz+iR.xyz,1.);vec2 d=e.xy/-e.z-p.xy/-p.z;d=length(d)>1e-5?normalize(d):vec2(1.,0.);vec4 q=mix(p,e,position.x*.5+.5);q.xy+=vec2(-d.y,d.x)*position.y*iP.w;p=q;}else{float a=fract(iR.w)*6.283;p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*iP.w;}gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform sampler2D uD;varying vec4 vK;varying vec2 vU;void main(){float a=texture2D(uD,vU).a;float d=vK.a>.0?vK.a:1.;gl_FragColor=vec4(vK.rgb/d,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a*d,vK.a*a);}'});
  const p=w.deel=new THREE.Mesh(g,m);p.frustumCulled=false;p.renderOrder=22;w.scene.add(p);
  // regen: streepjes in een doos die met de camera meegaat
  const n=420,P=new Float32Array(n*6),E=new Float32Array(n*2),r=zaad(8);for(let i=0;i<n;i++){const x=r()*200,y=r()*130,z=r()*200;for(let k=0;k<2;k++){P[i*6+k*3]=x;P[i*6+k*3+1]=y;P[i*6+k*3+2]=z;E[i*2+k]=k;}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(P,3));rg.setAttribute('aE',new THREE.BufferAttribute(E,1));
  w.regen=new THREE.LineSegments(rg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTijd:deel.uTijd,uM:{value:new THREE.Vector3()},uA:{value:0}},vertexShader:'attribute float aE;uniform vec3 uM;uniform float uTijd;varying float vA;void main(){vec3 b=position;b.y=mod(b.y-uTijd*210.,130.);b.x+=uTijd*26.;vec3 o=uM-vec3(100.,0.,100.);b.xz=mod(b.xz-o.xz,200.)+o.xz;vec3 p=vec3(b.x,b.y,b.z)+vec3(-.7,5.4,0.)*aE;vA=1.-aE*.8;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uA;varying float vA;void main(){gl_FragColor=vec4(.78,.86,.98,uA*vA);}'}));w.regen.frustumCulled=false;w.regen.visible=false;w.regen.renderOrder=23;w.scene.add(w.regen);
}

/* ================= tekenen tijdens de race ================= */
const pool=[];let poolN=0;for(let i=0;i<DN;i++)pool.push({});   // vaste voorraad deeltjes, zodat er tijdens het rijden niets bijgemaakt wordt
function stof(x,y,z,vx,vy,vz,d,m0,m1,r,g,b,a,o){   // o: 0 gloed, 1 rook, 2 vonk (een streep in de richting waarin hij vliegt)
  if(poolN>=DN-70)return;const p=pool[poolN++];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=0;p.d=d;p.m0=m0;p.m1=m1;p.r=r;p.g=g;p.b=b;p.a=a;p.o=o;p.w=rnd()*.99;}
let nG=0;
function gloed(w,x,y,z,m,r,g,b,rx,ry,rz){if(nG>=DN)return;const i=nG++*4,{p,k,r:q}=w.dp;p.array[i]=x;p.array[i+1]=y;p.array[i+2]=z;p.array[i+3]=m;k.array[i]=r;k.array[i+1]=g;k.array[i+2]=b;k.array[i+3]=0;q.array[i]=rx||0;q.array[i+1]=ry||0;q.array[i+2]=rz||0;q.array[i+3]=0;}
D.niveau=0;D.meet={js:[],n:0};
const C={cam:null,x:0,z:0,hoek:0,over:0,klaar:null};let over=null,og=null,laden=null;
const _M=()=>_M.m||(_M.m=new THREE.Matrix4()),basis=(e,o,x,y,z,yaw,pitch,rol,sx,sy,sz)=>{   // matrix van een auto: neus naar yaw, met wat kantelen
  const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(rol),sr=Math.sin(rol),fx=c*cp,fy=sp,fz=s*cp;   // vooruit
  let rx=-s,ry=0,rz=c;const ux0=ry*fz-rz*fy,uy0=rz*fx-rx*fz,uz0=rx*fy-ry*fx;   // rechts, en rechts x vooruit = omhoog
  const ux=ux0*cr-rx*sr,uy=uy0*cr-ry*sr,uz=uz0*cr-rz*sr;rx=rx*cr+ux0*sr;ry=ry*cr+uy0*sr;rz=rz*cr+uz0*sr;
  e[o]=fx*sx;e[o+1]=fy*sx;e[o+2]=fz*sx;e[o+3]=0;e[o+4]=ux*sy;e[o+5]=uy*sy;e[o+6]=uz*sy;e[o+7]=0;e[o+8]=rx*sz;e[o+9]=ry*sz;e[o+10]=rz*sz;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;};

D.sprong=()=>{C.w=null;C.pit=C.pits=0;poolN=0;};   // het beeld springt naar een andere plaats of tijd
let bouw=null;
D.wil=()=>D.kan();   // mag de race in 3D?
D.actief=()=>!!(D.klaar&&!D.kapot&&!bouw&&D.w&&D.w.T===T&&R&&D.w.R===R);
function wissel(T){   // gooit het vorige circuit weg en begint aan het nieuwe
  if(D.w){sloopWereld(D.w);D.w=null;}bouw={T,gen:bouwWereld(T)};}
/* ---------- wat er na een ongeluk rondvliegt: alles volgt uit de racetijd (brokStand in regels.js), dus ook een herhaling toont precies hetzelfde ---------- */
const SCHERF=90,wielLos=(o,b,q,s,een)=>{   // een los wiel rolt, stuitert en valt plat; de as van het wiel is de z-as
  const zz=b.i%2?-1:1,m=[];basis(m,0,q.x,q.y0+q.h*s,q.y,zz>0?q.a:q.a+Math.PI,0,q.om*Math.PI/2*zz*(b.z3>0?1:-1),1,1,1);const f=-q.rol*zz,c=Math.cos(f),d=Math.sin(f);
  for(let i=0;i<3;i++){const x=m[i],y=m[4+i];m[i]=c*x+d*y;m[4+i]=c*y-d*x;}een(b.i,0,0,0,0,0,s,ringKleur(o.a.band),true,m);};
function brokkenBij(w,ms,een,DI){
  let S=w.scherf,n=0;for(const au of w.autos)if(au.los)au.los.visible=false;
  for(const o of R.ongelukken||[]){const t=R.t-o.t;if(t<0||R.t>(o.weg||(o.uit?1e9:o.t+T.T*.8)))continue;const au=w.autos.find(q=>q.a===o.a);if(!au)continue;
    for(const b of brokken(T,o)){const q=brokStand(b,t);q.y0=hoogte(T,o.s+Math.min(o.v*t,90));
      if(b.soort==='wiel')wielLos(o,b,q,ms,een);
      else if(b.soort==='scherf'){if(!DI||n>=SCHERF)continue;
        if(!S){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-.5, .9,.12,-.7, .5,0,.6, -.7,.16,.5]),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
          S=w.scherf=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,metalness:.1,side:THREE.DoubleSide,envMap:w.env.texture,envMapIntensity:.8}),SCHERF);S.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(SCHERF*3),3);S.frustumCulled=false;S.castShadow=true;w.scene.add(S);}
        const m=b.m*1.5;basis(S.instanceMatrix.array,n*16,q.x,q.y0+q.h+.1,q.y,q.a,q.kip,q.om,m,m,m);const k=b.k?D.lin(teamLak(o.a.team).a):[.025,.026,.03];for(let i=0;i<3;i++)S.instanceColor.array[n*3+i]=k[i];n++;}
      else{let L=au.los;if(!L){L=au.los=new THREE.Mesh(vast.auto[1],au.mat);L.matrixAutoUpdate=false;L.frustumCulled=false;L.renderOrder=8;L.castShadow=true;w.scene.add(L);}
        L.geometry=D.breek(vast.auto[1],b.soort).los;L.visible=true;const e=L.matrix.elements,[px,py]=D.SPIL[b.soort];basis(e,0,q.x,q.y0+(q.h+.6)*ms,q.y,q.a,q.kip,q.om,ms,ms,ms);for(let i=0;i<3;i++)e[12+i]-=e[i]*px+e[4+i]*py;L.matrixWorld.copy(L.matrix);L.matrixWorldNeedsUpdate=false;}
    }}
  if(S){S.count=n;S.visible=n>0;S.instanceMatrix.needsUpdate=true;S.instanceColor.needsUpdate=true;}
}
function sloopWereld(w){for(const a of w.autos||[]){a.mat.dispose();a.sp.material.dispose();}w.autos=[];w.scene.environment=null;D.ruim(w.scene);if(w.kaart)w.kaart.dispose();if(w.bladt)w.bladt.dispose();if(w.rt)w.rt.dispose();if(w.env)w.env.dispose();if(w.zon&&w.zon.shadow)w.zon.shadow.dispose();w.scene.clear();}
D.weg=()=>{if(D.w){try{sloopWereld(D.w);}catch(e){}}D.w=null;bouw=null;};
function werk(ms){   // werkt een poosje aan het circuit; geeft true als het klaar is
  const t0=performance.now();while(bouw){const q=bouw.gen.next();if(q.done){if(q.value){D.w=q.value;}bouw=null;break;}if(performance.now()-t0>ms)return false;}return!bouw;}
D.zorg=(T,ms)=>{   // zet het circuit klaar; in stukjes van ms milliseconden
  if(!D.klaar)return false;if(D.w&&D.w.T===T&&!bouw)return true;if(!bouw||bouw.T!==T){if(bouw)bouw=null;wissel(T);}return werk(ms);};
// tussen de races alvast het volgende circuit klaarzetten
function vooraf(){
  setTimeout(vooraf,140);if(D.kapot||licht)return;try{
    if(!D.klaar){if(document.readyState==='complete')D.laad();return;}
    if(state==='start'&&B.team&&!document.hidden){Showroom.klaar();return;}
    if(state!=='hub'||typeof B==='undefined'||!B.seizoen||document.hidden)return;const kies=typeof vrij!=='undefined'&&vrij?vrij.i:B.seizoen.k[B.seizoen.race];if(kies===undefined)return;const T=baanVan(kies);if(D.w&&D.w.T===T&&!bouw)return;if(D.r.eigenaar==='showroom'&&Showroom.zicht.sleep)return;D.zorg(T,6);
  }catch(e){D.stuk(e);}
}
if(!licht)setTimeout(vooraf,600);

function klaarzetten(){   // hangt het beeld in het racescherm
  if(D.cv.parentNode!==veld){veld.insertBefore(D.cv,cv.nextSibling);}if(!over){over=D.over=document.createElement('canvas');over.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;display:block;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(4,7,16,.34) 100%)';og=over.getContext('2d');}
  if(over.parentNode!==veld)veld.insertBefore(over,D.cv.nextSibling);if(D.r.eigenaar!=='race'){D.r.eigenaar='race';C.maat='';if(window.Showroom){Showroom.weg();Showroom.sloop();}}
  const pr=Math.min(window.devicePixelRatio||1,[2,2,1.5,1.2][D.niveau]),s=W+'|'+H+'|'+pr;if(C.maat!==s){C.maat=s;D.r.setPixelRatio(pr);D.r.setSize(W,H,false);const p=Math.min(window.devicePixelRatio||1,3);over.width=Math.round(W*p);over.height=Math.round(H*p);C.op=p;C.verK=null;}
}
function laadmelding(aan){if(aan&&!laden){laden=document.createElement('div');laden.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#0b0f1a;color:#e9edf6;font:600 16px Outfit,Arial,sans-serif;text-align:center';laden.textContent='Het circuit wordt klaargezet…';}
  if(aan){if(laden.parentNode!==veld)veld.insertBefore(laden,D.over&&D.over.parentNode===veld?D.over.nextSibling:cv.nextSibling);}else if(laden&&laden.parentNode)laden.parentNode.removeChild(laden);}
let opv=0;
function opvolgen(){opv=0;if(D.kapot||!T||!R||veld.hidden)return;if(D.actief())return;D.teken(0);}   // blijft bouwen als het spel zelf even stilstaat (uitleg, pauze)

/* ---------- de camera ---------- */
const hoekVer=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
const meng3=(A,B_,t)=>{for(let i=0;i<7;i++)A[i]=smal(A[i],B_[i],t);return A;};   // [oog x,y,z, kijkpunt x,y,z, beeldhoek]
function camDicht(w,dt,f){
  const cam=C.cam,v=W/H,s=f.s+(f.v||0)*.02,p=f.inpit?T.P.plek(f.s,f.lat-.3*(f.lat-(LANE-PITRAND)*T.zij)):T.plek(f.s,f.lat*.7),snel=kl(((f.v||0)-110)/290,0,1),ver=50+snel*46,q=f.inpit?T.P.plek(s+Math.min(ver,30),LANE*T.zij):T.plek(s+ver,0),q0=f.inpit?T.P.plek(s-16,LANE*T.zij):T.plek(s-16,0),doel=f.inpit&&f.stop>0?p.a:Math.atan2(q.y-q0.y,q.x-q0.x),hg=hoogte(T,f.s);
  if(C.volg!==f||C.w!==w){const ver2=C.w===w&&C.volg?Math.hypot(C.x-p.x,C.z-p.y):1e9;C.volg=f;C.w=w;C.tv='';if(ver2>420){C.x=p.x;C.z=p.y;C.y=hg;C.hoek=doel;C.over=0;C.snel=snel;}else{C.ox=C.x-p.x;C.oz=C.z-p.y;C.over=1;}}
  if(dt){C.over=Math.max(0,C.over-dt*1.25);C.hoek+=hoekVer(C.hoek,doel)*(1-Math.exp(-dt*2.3));C.snel=(C.snel||0)+(snel-(C.snel||0))*(1-Math.exp(-dt*1.6));}else if(!C.over)C.hoek=doel;
  const o=zacht(0,1,C.over),z=C.snel||0;C.x=p.x+(C.ox||0)*o;C.z=p.y+(C.oz||0)*o;C.y+=(hg-(C.y||0))*(dt?1-Math.exp(-dt*3):1);if(!(C.y>=0))C.y=0;
  // rustig hoog en dichtbij, op volle snelheid lager, verder en met een wijdere lens
  const staand=v<1.15,dx=Math.cos(C.hoek),dz=Math.sin(C.hoek),fov0=staand?48:v<1.8?40:35,ac=(staand?60:66)+z*7,hh=(staand?35:31)-z*7,voor=(staand?40:46)+z*26;
  const K=[C.x-dx*ac,C.y+hh,C.z-dz*ac,C.x+dx*voor,C.y*.9,C.z+dz*voor,fov0+z*(staand?8:7)];
  if(state==='race'&&!w.stil)for(const[i,a]of[[1,.16],[4,.22]])K[i]+=Math.sin(klok*(i*7+31))*a*z*z;   // heel lichte trilling
  // de pits: vanaf de kant van de baan, dan staat het gebouw erachter en niet ervoor
  C.pit=(C.pit||0)+((f.inpit?1:0)-(C.pit||0))*(dt?1-Math.exp(-dt*2.6):1);if(!(f.inpit||C.pit>.004))C.pit=0;
  if(C.pit){const st=C.pits=(C.pits||0)+((f.stop>0?1:0)-(C.pits||0))*(dt?1-Math.exp(-dt*3):1),e=plekVan(T,f),hx=Math.cos(e.a),hz=Math.sin(e.a),nx=hz*T.zij,nz=-hx*T.zij,u=f.stop>0?pitFase(f).u:C.pitu||0,l=smal(-40,staand?-21+u*9:-16+u*8,st),b=smal(-17,staand?-21.5:-21,st);C.pitu=f.stop>0?u:f.gestopt?1:0;   // tijdens de stop dichterbij, en traag rond de auto
    meng3(K,[e.x+hx*l+nx*b,smal(23,staand?26:19,st),e.y+hz*l+nz*b,e.x+hx*smal(16,1,st)+nx*1.5,smal(3,1.5,st),e.y+hz*smal(16,1,st)+nz*1.5,staand?46:36],zacht(0,1,C.pit));}
  // televisiecamera's bij de start en bij de finish
  let tv='';const aan=state==='lampen'||state==='uitleg'&&R.t===0||D.aanloop!==undefined;
  if(aan){const t=D.aanloop!==undefined?D.aanloop:kl(lamp/5.6,0,1),n=R.cars.length*STARTGAT+14,zij=-T.zij;
    if(t<.42){tv='rij';const u=zacht(0,.44,t),a=T.plek(smal(-n-26,-n*.35,u),zij*smal(3,1,u)),b=T.plek(smal(-n*.55,60,u),0);K[0]=a.x;K[1]=smal(30,17,u);K[2]=a.y;K[3]=b.x;K[4]=smal(3,8,u);K[5]=b.y;K[6]=fov0+smal(4,-4,u);}   // over de opstelling heen
    else if(t<.72){tv='neus';const u=(t-.42)/.3,a=T.plek(smal(24,17,u),zij*smal(-7,-4,u)),b=T.plek(-46,0);K[0]=a.x;K[1]=smal(7.4,8.6,u);K[2]=a.y;K[3]=b.x;K[4]=2;K[5]=b.y;K[6]=staand?46:32;}   // recht in de neuzen van de eerste rij
    else{tv='';const u=1-zacht(.72,1,t);K[1]+=u*10;K[0]-=dx*u*18;K[2]-=dz*u*18;}}
  else if(state==='race'||state==='stil'||state==='over'){const m=((f.s%T.LEN)+T.LEN)%T.LEN,rest=T.LEN-m,einde=f.ronde>=R.ronden&&!f.fin&&rest<230||f.fin&&m<260;
    if(einde&&!f.inpit){tv='finish';const a=T.plek(34,-T.zij*(HB+4)),e=T.plek(f.s+(f.v||0)*.03,f.lat),d=Math.hypot(e.x-a.x,e.y-a.y);K[0]=a.x;K[1]=11;K[2]=a.y;K[3]=e.x;K[4]=smal(6,1.5,zacht(20,120,d));K[5]=e.y;K[6]=kl(Math.atan(27/Math.max(26,d))*2*57.3*(staand?1:.8),13,62);}}
  else if(state==='film'){tv=f.inpit||f.pit?'':'film';Film.camera(K,f,staand,hoogte);}
  C.tv=tv;cam.fov=K[6];cam.aspect=v;cam.near=2.5;cam.far=8000;cam.clearViewOffset();cam.position.set(K[0],K[1],K[2]);cam.up.set(0,1,0);cam.lookAt(K[3],K[4],K[5]);cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
const EL=50*Math.PI/180;
function camVer(w){   // het hele circuit in beeld, schuin van boven, naast het kaartje
  const cam=C.cam;cam.up.set(0,1,0);
  if(!C.verK||C.verK.T!==T){
    const r=veld.getBoundingClientRect(),k=($('hoek')||$('cam')).getBoundingClientRect(),kx=k.width?k.left-r.left-4:1e9,ky=k.bottom-r.top+4,ks=k.right-r.left+4,P=[];for(let i=0;i<T.N;i+=12)P.push([T.x[i],T.y[i]]);for(let s=-250;s<=10;s+=26){const p=T.plek(T.LEN+s,T.zij*96);P.push([p.x,p.y]);}
    const F=26,mx=T.b/2,mz=T.h/2,af=Math.max(T.b,T.h)*1.9+260;cam.clearViewOffset();cam.fov=F;cam.aspect=W/H;cam.near=200;cam.far=9000;cam.updateProjectionMatrix();let best=null;const v=new THREE.Vector3();
    for(let n=0;n<24;n++){const az=n*Math.PI/12;cam.position.set(mx+Math.sin(az)*Math.cos(EL)*af,Math.sin(EL)*af,mz+Math.cos(az)*Math.cos(EL)*af);cam.lookAt(mx,0,mz);cam.updateMatrixWorld();const Q=P.map(([x,z])=>{v.set(x,0,z).project(cam);return[(v.x*.5+.5)*W,(.5-v.y*.5)*H];});
      let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of Q){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
      const ra=17,top=36,max=Math.min((W-ra*2)/(x1-x0),(H-top-ra)/(y1-y0));let kans=null;for(let z=max,m=0;m<18&&!kans;z*=.97,m++){const sx=W-ra*2-(x1-x0)*z,sy=H-top-ra-(y1-y0)*z;let q=1e9;for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const X=ra+sx*i/6,Y=top+sy*j/6,e=Math.abs(i-3)+Math.abs(j-3);if(e>=q)continue;if(Q.some(([x,y])=>{const u=X+(x-x0)*z,t=Y+(y-y0)*z;return u+13>kx&&u-13<ks&&t-30<ky;}))continue;q=e;kans=[z,X-x0*z,Y-y0*z];}}
      if(!kans)continue;const d=Math.min(n,24-n)/12,sc=kans[0]*(n?.86-.05*d:1);if(!best||sc>best.sc)best={sc,az,z:kans[0],X:kans[1],Y:kans[2],af,F,mx,mz,T};}
    C.verK=best||{az:0,z:.8,X:W*.1,Y:H*.1,af,F,mx,mz,T};}
  const b=C.verK;cam.fov=b.F;cam.aspect=W/H;cam.near=200;cam.far=9000;cam.position.set(b.mx+Math.sin(b.az)*Math.cos(EL)*b.af,Math.sin(EL)*b.af,b.mz+Math.cos(b.az)*Math.cos(EL)*b.af);cam.lookAt(b.mx,0,b.mz);
  cam.setViewOffset(W,H,-b.X/b.z,-b.Y/b.z,W/b.z,H/b.z);cam.updateMatrixWorld();
}

/* ---------- één beeld ---------- */
D.teken=dt=>{   // true als het beeld in 3D getekend is (of er een laadmelding staat)
  if(!D.kan())return false;
  try{
    if(!D.klaar){D.laad(()=>{if(R&&T&&!veld.hidden)D.teken(0);});laadmelding(true);if(state==='lampen')lamp=0;return true;}
    if(D.w&&D.w.T===T&&D.w.R!==R&&!bouw){const w=D.w;bouw={T,gen:(function*(){yield*zetAutos(w,R);C.cam=C.cam||new THREE.PerspectiveCamera(45,1,6,8000);deelLicht(w,1);D.r.compile(w.scene,C.cam);return w;})()};}
    if(!D.actief()){laadmelding(true);if(state==='lampen')lamp=0;klaarzetten();D.zorg(T,40);if(!opv)opv=setTimeout(opvolgen,8);if(!D.actief())return true;}
    laadmelding(false);klaarzetten();
    const t0=performance.now();beeld3(D.w,dt);const js=performance.now()-t0;D.meet.js.push(js);if(D.meet.js.length>240)D.meet.js.shift();tempoBij(dt);return true;
  }catch(e){laadmelding(false);D.stuk(e);return false;}
};
let ftot=0,fn=0,fvorig=0,proef=null;
function tempoBij(){   // te traag? Dan eerst zonder echte schaduw, daarna met minder beeldpunten
  const t=performance.now(),d=t-fvorig;fvorig=t;if(state!=='race'||d>250||D.vastNiveau){ftot=fn=0;return;}ftot+=d;if(++fn<100)return;const g=ftot/fn;ftot=fn=0;
  if(proef){if(g>proef.g*.92&&g>30&&proef.n>=2){D.niveau=proef.n-2<0?0:proef.van;D.vastNiveau=true;proef=null;return;}proef=null;}   // hielp het niet, dan houdt het toestel zelf het beeld op 30: zet het terug
  if(g>1000/45&&D.niveau<3){if(!D.van0)D.van0={g};proef={g:D.van0.g,n:D.niveau+1,van:0};D.niveau++;}
}
function deelLicht(w,k){
  const F3=w.F3,rg=kl(R?R.regen*.75+R.nat*.35:0,0,1),r=D.r;deel.uGrijs.value=rg;deel.uNat.value=R?R.nat:0;w.zon.intensity=F3.zk[1]*(1-(w.nacht?.25:.78)*rg);w.hemel.intensity=F3.hemel[2]*(1+(w.nacht?0:.95)*rg);
  w.scene.fog.color.copy(w.mistk).lerp(deel.uGrijsk.value,rg*.85);w.eind.material.color.setRGB(1-.5*rg,1-.47*rg,1-.42*rg);w.eind.material.opacity=1-.55*rg;r.toneMappingExposure=F3.licht*(kijk==='dicht'?1:w.nacht?1.25:1.12);r.shadowMap.enabled=true;w.zon.castShadow=D.niveau<1&&kijk==='dicht';
}
function beeld3(w,dt){
  const r=D.r,DI=kijk==='dicht',cam=C.cam,f=gevolgd(),rijdt=state==='race'||state==='film',nat=R.nat,F=sfeer(T);deel.uTijd.value=klok%1000+(state==='lampen'?lamp:0);D.gloed.value=nat>.3||w.nacht?(klok*2%1<.5||w.nacht?2.6:.5):.35;
  deelLicht(w);if(DI)camDicht(w,dt,f);else camVer(w);deel.uVaart.value=DI&&!C.tv&&rijdt?zacht(.1,.75,C.snel||0)*.85:0;w.scene.fog.density=DI?w.F3.mist*1e-4*(1+R.regen*1.1):.00006;
  w.lucht.position.copy(cam.position);w.eind.position.x=cam.position.x;w.eind.position.z=cam.position.z;w.eind.visible=w.lucht.visible=DI;if(w.bol)w.bol.rotation.y=klok*.12;
  kijkVlakken(cam);stukkenKiezen(w);bomenKiezen(w,cam,!DI);{const u=w.ver.material.uniforms,q=1/Math.PI;u.uZs.value.copy(w.zonr).transformDirection(cam.matrixWorldInverse);u.uLicht.value.copy(w.zon.color).multiplyScalar(w.zon.intensity*q*(w.nacht?.45:DI?1.05:1.75));u.uHem.value.copy(w.hemel.color).multiplyScalar(w.hemel.intensity*q*1.05);u.uGr.value.copy(w.hemel.groundColor).multiplyScalar(w.hemel.intensity*q);}
  if(w.nacht&&!w.nb){w.nb=1;w.boomMat.color.multiplyScalar(.6);}
  // hoe groot de auto's van ver moeten zijn om ze goed te zien
  let ms=1;if(!DI){const e=AUTO*C.verK.z*H/(2*Math.tan(C.verK.F*Math.PI/360)*C.verK.af);ms=Math.max(1.15,(W>700?26:20)/e);}
  const labels=C.labels||(C.labels=[]);labels.length=0;const Wm=w.wiel.instanceMatrix.array,W0=w.wiel0.instanceMatrix.array,Rm=w.ring.instanceMatrix.array,Rk=w.ring.instanceColor.array,Sm=w.schim.instanceMatrix.array,Vm=w.vlek.instanceMatrix.array;let nw=0,nw0=0,nw1=0,nsc=0,ns=0,nb=0;nG=0;
  // de deeltjes die nog leven
  if(rijdt||!dt)for(let i=0;i<poolN;i++){const p=pool[i];p.t+=dt*vaart;if(p.t>=p.d){const l=pool[--poolN];pool[poolN]=p;pool[i]=l;i--;continue;}p.x+=p.vx*dt*vaart;p.y=Math.max(.4,p.y+p.vy*dt*vaart);p.z+=p.vz*dt*vaart;if(p.o===2)p.vy-=120*dt*vaart;}
  if(state==='lampen')poolN=0;
  const een=(i,X,Y,Z,h,rs,s,kl_,dicht_,eigen)=>{const[,lz,st,br]=D.WIEL[i],zz=lz>0?1:-1,o=nw*16;
      // het wiel draait om zijn eigen as: kantelen om de zijrichting
      basis(Rm,o,X,Y,Z,zz>0?h:h+Math.PI,-rs/st*zz,0,st*s,st*s,br*s);   // links een halve slag gedraaid en niet gespiegeld: gespiegeld toont three.js het wiel binnenstebuiten
      if(eigen)for(let k=0;k<16;k++)Rm[o+k]=k>11?eigen[k]:eigen[k]*(k<8?st:br)*s;   // eigen: een kant en klare stand, voor een los wiel
      const M_=dicht_?Wm:W0,O=(dicht_?nw1++:nw0++)*16;for(let k=0;k<16;k++)M_[O+k]=Rm[o+k];Rk[nw*3]=kl_.r;Rk[nw*3+1]=kl_.g;Rk[nw*3+2]=kl_.b;nw++;};
  const wielen=(x,y,z,yaw,pitch,rol,s,rs,stuur,kl_,dicht_,f,kn)=>{const c=Math.cos(yaw),q=Math.sin(yaw);for(let i=0;i<4;i++){if(f&&f.los(i)>0&&f.aan(i)<1)continue;const[lx,lz,st]=D.WIEL[i];een(i,x+(c*lx-q*lz)*s,y+st*s,z+(q*lx+c*lz)*s,yaw+(i<2?stuur:0),rs,s,f&&f.aan(i)>=1?kn:kl_,dicht_);}};   // f, kn: tijdens een pitstop, en de kleur van de nieuwe band
  const licht0=w.nacht?1:.55;
  for(const au of w.autos){
    const a=au.a,ong=a.breuk&&R.t>=a.breuk.t?a.breuk:null;if(ong&&ong.weg&&R.t>=ong.weg){au.m.visible=au.sp.visible=false;continue;}   // het wrak is weggehaald
    const i=T.i(a.s),weg=zwenkt(T,a),p=plekVan(T,a,weg);
    if(a.hoek===undefined)a.hoek=0;const st=kl((a.lat-(a.vlat===undefined?a.lat:a.vlat))*60*(dt?.016/dt:0)*.006,a.inpit?-.5:-.22,a.inpit?.5:.22);a.vlat=a.lat;a.hoek+=(st-a.hoek)*Math.min(1,dt*8);
    if(dt){const v=((a.vv===undefined?a.v:a.vv)-a.v)/dt;a.rood=(a.rood||0)+((v>120&&!a.uit?1:0)-(a.rood||0))*Math.min(1,dt*12);a.kip=(a.kip||0)+(kl(-v*.00006,-.02,.014)-(a.kip||0))*Math.min(1,dt*7);a.vv=a.v;}
    let yaw=p.a-a.hoek;if(a.spin>0)yaw+=Math.sin(a.spin*8.4)*.9;yaw+=ongHoek(R,a);const pf=DI&&a.stop>0?pitFase(a):null,y0=hoogte(T,a.s)+(pf?pf.til*.85:0),hel=T.kruis?Math.atan2(hoogte(T,a.s+12)-hoogte(T,a.s-12),24):0,tril=rijdt&&a.v>150&&DI?Math.sin(klok*61+a.id*2)*.045:0,zak3=ong&&ong.uit?kl((R.t-ong.t)*5,0,1):0,rol=zak3?-ong.wk*.055*zak3:kl(T.K[i]*a.v*a.v*.0000011*2.2,-.022,.022),kip=(a.kip||0)+hel-.03*zak3;   // zak3: hij zakt door op de hoek waar het wiel weg is
    const s=a.mij&&!DI?ms*1.18:ms,zak=DI?0:a.pos*.02;basis(au.m.matrix.elements,0,p.x,y0+tril+.3*s-.2+zak,p.y,yaw,kip,rol,s,s,s);au.m.matrixWorld.copy(au.m.matrix);au.m.matrixWorldNeedsUpdate=false;
    const af=Math.hypot(p.x-cam.position.x,p.y-cam.position.z,y0-cam.position.y);const nabij=DI&&af<(D.niveau>1?70:115)*32/cam.fov;au.m.geometry=vast.auto[nabij?1:0];if(ong&&!ong.uit&&R.t<(ong.tot||1e9))au.m.geometry=D.breek(au.m.geometry,ong.deel).zonder;const zicht=af<1700||!DI;au.m.visible=zicht;
    const spg=nat>.12&&DI&&af<420&&D.niveau<3;au.sp.visible=spg;if(spg){basis(au.sp.matrix.elements,0,p.x,y0-.1,p.y,yaw,0,0,1,-1,1);au.sp.matrixWorld.copy(au.sp.matrix);au.sp.material.opacity=.42*nat;}
    if(zicht){const raak=bolInBeeld(p.x,y0,p.y,42*s);if(DI&&af<190)basis(Sm,nsc++*16,p.x,y0+.2,p.y,yaw,0,0,s,s,s);if(raak){basis(Vm,ns*16,p.x,y0+.42-(pf?pf.til*.85:0)+(DI?0:1),p.y,yaw,hel,0,s*(DI?1:1.15),1,s*(DI?1:1.3));ns++;wielen(p.x,y0+.25*s,p.y,yaw,kip,rol,s,a.s%2000,a.uit?0:kl(T.K[i]*26-a.hoek*.6,-.32,.32)*(pf?0:1),ringKleur(a.band),nabij,pf||(ong&&ong.uit?{los:q=>q===(ong.wk>0?1:0)?1:0,aan:()=>0}:null),pf&&ringKleur(a.pit));}}   // buiten beeld: geen wielen en geen vlek onder de auto
    const c=Math.cos(yaw),q=Math.sin(yaw),sa=s*AUTO/36,punt=(lx,ly,lz)=>[p.x+(c*lx-q*lz)*sa,y0+ly*sa,p.y+(q*lx+c*lz)*sa];
    // sporen en wolkjes
    if(rijdt&&dt&&D.niveau<3){const wt=()=>(rnd()-.5),k=dt*vaart*60;
      if(DI&&af<700){
        if(nat>.25&&a.v>110&&!a.uit)for(const z of[-1,1])if(rnd()<.75*Math.min(1,k)){const g=punt(-14,2,z*5);stof(g[0]+wt()*3,g[1],g[2]+wt()*3,c*a.v*.42+wt()*30,16+rnd()*26,q*a.v*.42+wt()*30,.55+rnd()*.35,4,17+rnd()*9,.62,.67,.74,.17*nat,1);}
        if(a.spin>0||slipt(R,a)){const gr=F.grind&&Math.abs(a.lat+weg)>HB-3;if(rnd()<.9){const g=punt(-8*rnd(),1.5,wt()*12);gr?stof(g[0],g[1],g[2],c*a.v*.2+wt()*40,14+rnd()*16,q*a.v*.2+wt()*40,1.2,5,22,.62,.5,.32,.42,1):stof(g[0],g[1],g[2],wt()*24,8+rnd()*8,wt()*24,1,4,17,.8,.8,.82,.3,1);}}
        else if(R.t<1.8&&a.v>5&&a.v<190&&nat<.3&&rnd()<.55){const g=punt(-12,1.4,rnd()<.5?-5:5);stof(g[0],g[1],g[2],wt()*18,6+rnd()*8,wt()*18,1,4,16,.82,.82,.84,.2,1);}
        if(a.v>345&&nat<.1&&!a.inpit&&rnd()<(w.nacht?.05:.022)*k)for(let n=0;n<7;n++){const g=punt(-15,.6,wt()*6);stof(g[0],g[1],g[2],c*a.v*.55+wt()*50,14+rnd()*34,q*a.v*.55+wt()*50,.3+rnd()*.35,.32,.2,4.4,2.1,.5,0,2);}}
      if(DI&&ong&&af<700){const t=R.t-ong.t;
        if(ong.uit&&a.v>25&&t>.04){const buiten=Math.abs(a.lat)>HB+1&&F.grind;for(let n=.6*k*(DI?1:0);rnd()<n;n--){const g=punt(wt()*22,1.2,wt()*10);buiten?stof(g[0],g[1],g[2],wt()*60,16+rnd()*26,wt()*60,1.3,5,24,.62,.5,.32,.34,1):stof(g[0],g[1],g[2],wt()*30,7+rnd()*9,wt()*30,1.1,4,20,.78,.78,.8,.3,1);}
          if(rnd()<(buiten?.2:.8)*k)for(let n=0;n<4;n++){const g=punt(9+wt()*4,.5,ong.kant*-4.4);stof(g[0],g[1],g[2],wt()*130,16+rnd()*50,wt()*130,.3+rnd()*.4,.34,.2,4.6,2.2,.55,0,2);}}
        else if(!ong.uit&&t<.16)for(let n=0;n<5;n++){const g=punt(ong.deel==='voor'?17:-17,1.5,wt()*10);stof(g[0],g[1],g[2],wt()*120,20+rnd()*50,wt()*120,.3+rnd()*.3,.32,.2,4.4,2.1,.5,0,2);}
        else if(ong.deel==='voor'&&!ong.uit&&R.t<(ong.tot||1e9)&&a.v>150&&rnd()<.25*k){const g=punt(15,.5,wt()*4);stof(g[0],g[1],g[2],c*a.v*.4+wt()*40,8+rnd()*20,q*a.v*.4+wt()*40,.25,.28,.2,4,1.9,.45,0,2);}}   // de neus sleept over het asfalt
      if(a.uit&&R.sc&&rnd()<.2)stof(p.x+wt()*6,y0+6,p.y+wt()*6,8+rnd()*8,16+rnd()*12,4,2.2,5*ms,24*ms,.09,.09,.1,.4,1);}
    // lichten
    if(!a.uit&&zicht){const g=punt(-18.2,2,0),vl=nat>.3&&(klok*4+a.id*.3)%1<.55||a.inpit&&klok*3%1<.5,rd=vl?1:a.rood>.2?a.rood*.75:0;if(DI&&rd)gloed(w,g[0]-c*.6,g[1],g[2]-q*.6,vl?7:4.6,2.6*rd*licht0,.12*rd*licht0,.05*rd*licht0);if(DI&&w.nacht&&af<500){const b=punt(-20,.6,0);gloed(w,b[0],b[1],b[2],3,.16+rd*.3,.008,.003,-c*6,0,-q*6);}
      if(a.modusAan>0){const k=Math.min(1,a.modusAan*2)*(.8+.2*Math.sin(klok*34+a.id)),L=(26+Math.sin(klok*21)*3)*s;for(const z of[-1,1]){const b=punt(-18.4,5,z*4.8);gloed(w,b[0],b[1],b[2],2.6*s,1.5*k,.5*k,3.4*k,-c*L,0,-q*L);}const b=punt(-18.6,3.4,0);gloed(w,b[0],b[1],b[2],8*s,1.3*k,.42*k,3*k);gloed(w,b[0],b[1],b[2],1.5*s,3*k,1.8*k,4.2*k,-c*L*.75,0,-q*L*.75);if(DI){const u=punt(-22,.5,0);gloed(w,u[0],u[1],u[2],11,.42*k,.1*k,.95*k,-c*20,0,-q*20);}}
      if(a.bf&&a.bf.muur&&a.modusAan>0){const b=punt(0,2.6,0);basis(w.schild.instanceMatrix.array,nb*16,b[0],b[1],b[2],yaw,0,0,23*s,8*s,11*s);nb++;}}
    if(!(DI&&a.stop>0))if(DI?(a.mij||(!a.uit&&state!=='lampen'&&D.aanloop===undefined&&af<460))&&(typeof B==='undefined'||B.tags!=='mijn'||a.mij):a.mij||!a.uit&&(typeof B==='undefined'||B.tags!=='mijn'))labels.push(a,p.x,y0+(DI?6.5:5*s),p.y);
  }
  if(R.sc){const a=R.sc,p=T.plek(a.s,T.L[T.i(a.s)]*.5),y=hoogte(T,a.s);w.scm.visible=true;w.scm.position.set(p.x,y+.2,p.y);w.scm.rotation.set(0,-p.a,0);w.scm.scale.setScalar(ms);wielen(p.x,y,p.y,p.a,0,0,ms,a.s%2000,0,ringKleur('H'));basis(Vm,ns*16,p.x,y+.42,p.y,p.a,0,0,ms,1,ms);basis(Sm,nsc++*16,p.x,y+.2,p.y,p.a,0,0,ms,ms,ms);ns++;
    const k=klok*2.6%1,z=(k<.5?-1.7:1.7)*ms,f=k%.25<.16?1:.35,c=Math.cos(p.a),q=Math.sin(p.a);gloed(w,p.x-c*1.4*ms-q*z,y+8.4*ms,p.y-q*1.4*ms+c*z,(DI?15:11)*ms,2.6*f,1.05*f,.05);}else w.scm.visible=false;
  ploegen(w,R,cam,dt||0,een);brokkenBij(w,ms,een,DI);
  w.wiel.count=nw1;w.wiel0.count=nw0;w.wiel.visible=nw1>0;w.wiel0.visible=nw0>0;w.ring.count=nw;w.schim.count=nsc;w.vlek.count=ns;for(const m of[w.wiel,w.wiel0,w.ring,w.schim,w.vlek])m.instanceMatrix.needsUpdate=true;w.ring.instanceColor.needsUpdate=true;w.schim.visible=w.zon.castShadow&&nsc>0;w.schild.count=nb;w.schild.visible=nb>0;if(nb)w.schild.instanceMatrix.needsUpdate=true;
  // startlichten: tellen mee met de lampen bovenaan het scherm
  if(w.startl){const n=state==='lampen'?Math.floor(lamp):0,z=T.plek(0,0);w.startl.visible=DI&&Math.hypot(z.x-cam.position.x,z.y-cam.position.z)<900;if(w.lampn!==n){w.lampn=n;const k=w.startl.instanceColor.array;for(let i=0;i<10;i++){const u=n>i%5;k[i*3]=u?6:.06;k[i*3+1]=u?.25:.012;k[i*3+2]=u?.12:.012;}w.startl.instanceColor.needsUpdate=true;}if(n)for(let i=0;i<n;i++){const q=T.plek(11,((i%5)-2)*-4.6);gloed(w,q.x,19,q.y,5,2.2,.08,.04);}}
  if(w.nacht&&DI&&D.niveau<2)for(const l of w.palen){const dx=l[0]-cam.position.x,dz=l[1]-cam.position.z,d=dx*dx+dz*dz;if(d>640000||nG>DN-60)continue;const q=naastH(T,l[2],l[3]*21.5);gloed(w,q[0],25.4,q[1],8,1,1.1,1.4);if(nat>.2)gloed(w,q[0],.6,q[1],3,.5*nat,.55*nat,.7*nat,(cam.position.x-q[0])*.09,0,(cam.position.z-q[1])*.09);}
  // deeltjes naar de kaart
  {const{p,k,r:q}=w.dp;for(let i=0;i<poolN&&nG<DN;i++,nG++){const e=pool[i],t=e.t/e.d,o=nG*4,m=e.m0+(e.m1-e.m0)*Math.sqrt(t),v=e.o===2?1-t:(1-t)*Math.min(1,t*8),da=w.nacht&&e.o===1?.42:1;p.array[o]=e.x;p.array[o+1]=e.y;p.array[o+2]=e.z;p.array[o+3]=m;const al=e.o===2?1:e.a;k.array[o]=e.r*v*al*da;k.array[o+1]=e.g*v*al*da;k.array[o+2]=e.b*v*al*da;k.array[o+3]=e.o===2?0:e.a*v;const l=e.o===2?.022:0;q.array[o]=-e.vx*l;q.array[o+1]=-e.vy*l;q.array[o+2]=-e.vz*l;q.array[o+3]=(e.o===1?1:0)+e.w;}
    w.deel.geometry.instanceCount=nG;w.deel.visible=nG>0;for(const a of[p,k,q]){a.updateRange={offset:0,count:nG*4};a.needsUpdate=true;}}
  w.regen.visible=DI&&R.regen>.05;if(w.regen.visible){w.regen.material.uniforms.uA.value=.34*R.regen;const e=cam.matrixWorld.elements;w.regen.material.uniforms.uM.value.set(cam.position.x-e[8]*75,0,cam.position.z-e[10]*75);}
  if(w.zon.castShadow){{const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1;w.zon.target.position.set(cam.position.x-e[8]/l*88,C.y||0,cam.position.z-e[10]/l*88);}w.zon.position.copy(w.zon.target.position).addScaledVector(w.zonr,320);w.zon.target.updateMatrixWorld();}else w.zon.position.copy(w.zonr).multiplyScalar(300).add(w.zon.target.position);
  r.info.reset();r.render(w.scene,cam);naamplaatjes(labels,cam,DI,dt);
}
const RK={};function ringKleur(b){return RK[b]||(RK[b]=D.ringKleur(b));}
/* ---------- naamplaatjes, scherp getekend boven op het beeld ---------- */
const doos_=[];let kiesT=0;
function naamplaatjes(L,cam,DI,dt){   // elk plaatje houdt zijn plek zolang het kan en schuift anders rustig op; wie bijkomt of wegvalt, verschijnt en verdwijnt zacht
  const g=og,k=C.op,v=C.v||(C.v=new THREE.Vector3());g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';doos_.length=0;const n=L.length/4,A=[],nieuw=C.lbk!==DI||!dt;C.lbk=DI;
  for(let i=0;i<n;i++){const a=L[i*4];v.set(L[i*4+1],L[i*4+2],L[i*4+3]).project(cam);const q=a.lb||(a.lb={al:0,aan:0,kz:0,ox:0,oy:0,z:0,t:0});q.X=(v.x*.5+.5)*W;q.Y=(.5-v.y*.5)*H;q.d=v.z>1?1e9:Math.hypot(L[i*4+1]-cam.position.x,L[i*4+3]-cam.position.z);q.z=v.z;q.in_=q.X>-10&&q.X<W+10&&q.Y>-6&&q.Y<H+14&&v.z<1;A.push(a);}
  // wie krijgt een plaatje? Jouw auto's altijd, van de anderen enkel de dichtste (van ver: wie vlak bij jou rijdt, en de leider). Dat wordt twee keer per seconde bekeken.
  if((kiesT-=dt||0)<=0||nieuw){kiesT=.5;const an=A.filter(a=>!a.mij&&a.lb.in_),af=a=>DI?a.lb.d*(a.lb.aan?.85:1):(a.pos===1?0:Math.min(...R.cars.slice(0,2).map(m=>Math.abs(m.pos-a.pos))))-(a.lb.aan?.5:0);an.sort((a,b)=>af(a)-af(b));const max=DI?(W<430?6:8):(W<430?5:9);for(const a of A)if(!a.mij)a.lb.aan=0;an.slice(0,max).forEach(a=>{a.lb.aan=1;});}
  const vrij=(x,y,w,h,streng)=>{for(const b of doos_)if((streng||b[4])&&Math.abs(b[0]-x)<(b[2]+w)/2+3&&Math.abs(b[1]-y)<(b[3]+h)/2+2)return false;return x>w/2+2&&x<W-w/2-2&&y>h/2+2&&y<H-h/2-2;};
  if(!DI){for(const a of A)doos_.push([a.lb.X,a.lb.Y+6,16,13,0]);
    for(const a of A)if(a.mij){const x=a.lb.X,y=a.lb.Y+7;g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=4.6;g.fillStyle='rgba(255,196,110,.22)';g.beginPath();g.ellipse(x,y,18,14,0,0,TAU);g.fill();g.stroke();g.strokeStyle='#ffb347';g.lineWidth=2.6;g.stroke();}}
  const kd=$('hoek');if(kd&&kd.offsetWidth)doos_.push([kd.offsetLeft+kd.offsetWidth/2,kd.offsetTop+kd.offsetHeight/2,kd.offsetWidth,kd.offsetHeight,1]);
  {const e=$('links');if(e.offsetWidth)doos_.push([e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2,e.offsetWidth,e.offsetHeight,1]);}
  A.sort((a,b)=>(b.mij?1:0)-(a.mij?1:0)||b.lb.al-a.lb.al||a.id-b.id);const T_=[];
  for(const a of A){const q=a.lb,mij=a.mij,wil=q.in_&&(mij||q.aan);if(!wil){q.al=dt?Math.max(0,q.al-dt*5):0;if(!q.al||!q.in_)continue;}
    const h=mij?22:16,t=mij?a.pos+'  '+a.code:a.code;g.font=(mij?'800 14.5px':'700 11px')+' Outfit,Arial,sans-serif';const w=q.w=g.measureText(t).width+(mij?14:31),hoog=DI?(mij?25:18):(mij?28:20),zij=w/2+(mij?26:15);
    const K=DI?[0,-hoog,0,-hoog-23,zij+16,-8,-zij-16,-8]:[0,-hoog,zij,6,-zij,6,0,hoog+14,zij+6,-16,-zij-6,-16,zij+10,26,-zij-10,26,0,-hoog-24],nk=K.length/2;let past=-1;
    if(wil){if(vrij(q.X+K[q.kz%nk*2],q.Y+K[q.kz%nk*2+1],w,h,0)&&q.al)past=q.kz%nk;for(let r=0;r<2&&past<0;r++)for(let i=0;i<nk;i++)if(vrij(q.X+K[i*2],q.Y+K[i*2+1],w,h,!r)){past=i;break;}}
    let dx=K[Math.max(0,past)*2],dy=K[Math.max(0,past)*2+1];if(past<0){if(!mij){q.al=dt?Math.max(0,q.al-dt*5):0;}}else q.kz=past;
    const f=!q.al||nieuw?1:1-Math.exp(-dt*9);q.ox+=(dx-q.ox)*f;q.oy+=(dy-q.oy)*f;if(wil&&(past>=0||mij))q.al=nieuw?1:Math.min(1,q.al+dt*5);if(q.al<=0)continue;
    let x=q.X+q.ox,y=q.Y+q.oy;if(mij){x=kl(x,w/2+4,W-w/2-4);y=kl(y,h/2+3,H-h/2-8);}doos_.push([past<0?x:q.X+dx,past<0?y:q.Y+dy,w,h,1]);T_.push([a,x,y,w,h,t,hoog]);}
  for(const[a,x,y,w,h,t,hoog]of T_.reverse()){const q=a.lb,mij=a.mij,X=q.X,Y=q.Y,boven=Math.abs(x-X)<3&&y<Y&&y>Y-hoog-4;g.globalAlpha=q.al;g.font=(mij?'800 14.5px':'700 11px')+' Outfit,Arial,sans-serif';
    if(!boven){g.strokeStyle=mij?'#ffb347':'rgba(9,12,20,.6)';g.lineWidth=mij?2:1.2;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y+(DI?0:5));g.stroke();}
    if(mij){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.roundRect(x-w/2-1,y-h/2,w+2,h+2.5,6);g.fill();g.fillStyle='#ffb347';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,5.5);g.fill();if(boven){g.beginPath();g.moveTo(X-5,y+h/2-1);g.lineTo(X+5,y+h/2-1);g.lineTo(X,y+h/2+6);g.fill();}g.fillStyle='#141008';g.fillText(t,x,y+.8);}
    else{g.fillStyle='rgba(9,12,20,.78)';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,3.5);g.fill();g.fillStyle=TEAMS[a.team].a;g.fillRect(x-w/2+3.5,y-4.5,3.5,9);for(const[k,b]of[['#a3aac6',3.8],[SOORT[a.band].kleur,2.4]]){g.strokeStyle=k;g.lineWidth=b;g.beginPath();g.arc(x+w/2-8,y,3.3,0,TAU);g.stroke();}g.fillStyle='#fff';g.fillText(t,x-2.5,y+.6);}if(a.blauw)vlagje(g,x+w/2-4,y-h/2+2,mij?17:15);}
  g.globalAlpha=1;
}
Object.assign(D,{C,beeld3,camVer,werk,get bouwt(){return!!bouw;}});
})();
