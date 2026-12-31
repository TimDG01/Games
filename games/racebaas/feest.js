// Racebaas: het feest na de race. Drie rijders op het podium met helm, racepak en beker, naamplaatjes zoals in de race, confetti en licht.
// Feest.podium(best,klaar): de eerste drie van R.uitslag. Tikken slaat over en roept klaar() op. Zonder 3D (klassiek, of geen WebGL) komt er een lichte tekening.
// Feest.titel(e,klaar): het grote feest bij een rijderstitel of constructeurstitel, met de auto, goud en vuurwerk. e komt van sluitSeizoen.
// Bewust geen gezichten: rijders zijn herkenbaar aan hun helm (helm.js), hun pak in teamkleuren en hun naam.
// Maten in meter, een rijder kijkt naar +z. Pakken en podium gemaakt naar foto's van echte huldigingen (Wikimedia Commons, Podiums in Formula One).
window.Feest=(()=>{
'use strict';
const D=typeof DRIE==='undefined'?{kan:()=>false}:DRIE,PI=Math.PI,cos=Math.cos,sin=Math.sin,smal=(a,b,t)=>a+(b-a)*t,zacht=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const REEKS=['NIMBO','VOLTARO','KRAAK','ZONNIG','PIXO','IJSBEER','KWIK','BLITS'];   // verzonnen reclame, zoals op de auto's
const helder=k=>{const n=parseInt(k.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11;},opK=k=>helder(k)>140?'#14161c':'#ffffff';

/* ---------- een rijder ---------- */
const rij=(P,v)=>{   // vloeiend door de rijen [v, ...]
  const n=P.length-1,f=kl(v,0,1)*n,i=Math.min(n-1,Math.floor(f)),u=f-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u));};
// een lijf of ledemaat rond de y-as: rijen [y, halve breedte, halve diepte, naar voren, hoekigheid, plooi]. u=.5 is de voorkant, v loopt van boven naar onder
const huid=(P,nu,nv,ruis_)=>Helm3.vlies(nu,nv,(u,v)=>{const q=rij(P,v),a=(u*2-1)*PI,s=sin(a),c=cos(a),e=2/q[4],pl=1+q[5]*(sin(q[0]*95+s*2.2+c*1.3+(ruis_||0))*.6+sin(q[0]*51-s*3+(ruis_||0)*2)*.6);
  return[Math.sign(s)*Math.pow(Math.abs(s),e)*q[1]*pl,q[0],Math.sign(c)*Math.pow(Math.abs(c),e)*q[2]*pl+q[3],u,v];});
const naad=g=>{const N=g.attributes.normal,P=g.attributes.position,m=new Map();for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(x=>Math.round(x*4000)).join();if(!m.has(k))m.set(k,[]);m.get(k).push(i);}m.forEach(l=>{if(l.length<2)return;let x=0,y=0,z=0;l.forEach(i=>{x+=N.getX(i);y+=N.getY(i);z+=N.getZ(i);});const d=Math.hypot(x,y,z)||1;l.forEach(i=>N.setXYZ(i,x/d,y/d,z/d));});return g;};
const ARM=.29,ONDER=.262,DIJ=.42,KUIT=.41;
let vorm=null;
function vormen(){
  if(vorm)return vorm;const G=Deel3.gereed,h={};
  const romp=naad(huid([[1.572,.064,.066,-.006,2,0],[1.53,.07,.072,-.004,2,0],[1.505,.088,.08,-.004,2,0],[1.482,.132,.095,-.004,2.2,0],[1.452,.176,.11,0,2.4,.006],[1.40,.197,.123,.006,2.5,.01],[1.33,.198,.131,.012,2.6,.012],[1.24,.187,.128,.012,2.6,.012],[1.15,.172,.12,.008,2.5,.02],[1.08,.166,.116,.004,2.4,.022],[1.02,.17,.12,.002,2.4,.012],[.94,.182,.128,0,2.5,.014],[.87,.178,.125,0,2.5,.014],[.81,.14,.1,0,2.2,0],[.79,.02,.02,0,2,0]],52,52));
  const bovenarm=naad(huid([[.066,.004,.004,0,2,0],[.05,.05,.05,0,2,0],[.0,.07,.07,0,2.1,.01],[-.08,.067,.067,0,2.1,.03],[-.17,.06,.061,0,2.1,.03],[-.24,.057,.058,0,2,.05],[-.29,.055,.056,0,2,.03],[-.325,.04,.042,0,2,0],[-.34,.003,.003,0,2,0]],28,34)),
    onderarm=naad(huid([[.052,.003,.003,0,2,0],[.034,.042,.043,0,2,0],[0,.056,.056,0,2,.03],[-.06,.054,.053,0,2,.05],[-.14,.047,.046,0,2,.03],[-.215,.039,.039,0,2,.012],[-.25,.036,.036,0,2,0],[-.262,.03,.03,0,2,0]],28,28,2)),
    dij=naad(huid([[.07,.004,.004,0,2,0],[.05,.07,.075,0,2,0],[0,.097,.105,0,2.2,.01],[-.1,.095,.102,0,2.2,.014],[-.24,.082,.088,0,2.1,.018],[-.36,.072,.078,0,2.1,.03],[-.42,.07,.075,.004,2.1,.03],[-.465,.05,.055,.004,2,0],[-.485,.004,.004,0,2,0]],30,36,1)),
    kuit=naad(huid([[.06,.003,.003,0,2,0],[.045,.05,.055,0,2,0],[0,.069,.074,0,2.1,.03],[-.1,.069,.073,-.008,2.1,.02],[-.22,.061,.064,-.006,2,.016],[-.33,.052,.055,0,2,.04],[-.375,.055,.058,0,2,.05],[-.39,.048,.05,0,2,0]],28,34,3));
  // handschoen: handpalm, vier gebogen vingers en een duim. De hand hangt naar -y en grijpt naar +z
  const hand=k=>{const w=new G.Werk(),m={eigenUV:1};w.zet(G.bol(.045,18),m,[0,-.048,.002],0,[.95,1.12,.55]);w.zet(new THREE.CylinderGeometry(.043,.04,.07,20,1,true),m,[0,.0,0]);
    for(let i=0;i<4;i++){const x=(i-1.5)*.0205,l=[.9,1,.96,.82][i];w.zet(G.buis([[x,-.075,.004],[x*1.03,-.075-.034*l,.012],[x*1.03,-.075-.045*l,.036],[x,-.075-.026*l,.056],[x*.98,-.068,.056]],.0112,16,9),m);w.zet(G.bol(.0112,9),m,[x*.98,-.068,.056]);}
    w.zet(G.buis([[k*.03,-.03,.008],[k*.052,-.05,.024],[k*.044,-.072,.046],[k*.024,-.082,.058]],.0135,14,9),m);w.zet(G.bol(.0135,9),m,[k*.024,-.082,.058]);return w.klaar().children[0].geometry;};
  // schoen: dunne raceschoen met een hoge schacht
  const schoen=naad(Helm3.vlies(30,16,(u,v)=>{const a=(u*2-1)*PI,q=rij([[.1,.046,.05,-.012],[.06,.047,.056,-.008],[.02,.046,.1,.03],[-.02,.047,.128,.055],[-.055,.05,.14,.062],[-.078,.049,.138,.062],[-.0785,.002,.002,.05]],v),z=cos(a);return[sin(a)*q[1]*(z>0?1-.12*z:1),q[0],z*q[2]+q[3],u,v];})),
    zool=Helm3.vlies(30,2,(u,v)=>{const a=(u*2-1)*PI,z=cos(a);return[sin(a)*.052*(z>0?1-.12*z:1),-.066-v*.02,z*.143+.062,0,0];});
  h.romp=romp;h.bovenarm=bovenarm;h.onderarm=onderarm;h.dij=dij;h.kuit=kuit;h.schoen=schoen;h.zool=zool;h.hand=[hand(1),hand(-1)];
  for(const k in h)[].concat(h[k]).forEach(g=>{g.vast=true;});return vorm=h;
}
let plooi=null;
function plooien(){   // zachte vouwen en een fijn weefsel
  if(plooi)return plooi;const r=zaad(11);plooi=D.doekje(D.canvasje(512,512,(g,w)=>{g.fillStyle='#808080';g.fillRect(0,0,w,w);g.filter='blur(5px)';for(let i=0;i<120;i++){g.strokeStyle=r()<.5?'rgba(255,255,255,.3)':'rgba(0,0,0,.32)';g.lineWidth=4+r()*12;const x=r()*w,y=r()*w,l=50+r()*110;g.beginPath();g.moveTo(x-l,y+(r()-.5)*60);g.quadraticCurveTo(x,y+(r()-.5)*50,x+l,y+(r()-.5)*60);g.stroke();}g.filter='none';for(let y=0;y<w;y+=3){g.fillStyle='rgba(0,0,0,.025)';g.fillRect(0,y,w,1);}}),{herhaal:1,lineair:1});plooi.vast=true;return plooi;
}
function pakDoeken(l,o){   // de tekeningen van het pak: romp, mouw en broekspijp
  const a=l.a,b=l.b,c=l.c,ta=opK(a),tb=opK(b),n=(o.nr||0)%REEKS.length,t=(g,s,x,y,m,k,br)=>{g.fillStyle=k;g.textAlign='center';g.textBaseline='middle';g.font='800 '+m+'px Outfit,Arial,sans-serif';const w=g.measureText(s).width,z=Math.min(1,(br||400)/w);g.save();g.translate(x,y);g.scale(z,1);g.fillText(s,0,0);g.restore();};
  const romp=D.canvasje(1024,1024,(g,W,H)=>{const y=r=>r/14*H;   // r: rijnummer in de tabel van de romp
    g.fillStyle=a;g.fillRect(0,0,W,H);
    g.fillStyle=b;g.beginPath();g.moveTo(0,y(7));for(let i=0;i<=40;i++){const u=i/40,d=Math.abs(Math.abs(u-.5)*2-0);g.lineTo(u*W,y(7.6-2.9*Math.pow(Math.min(d,2-d),1.5)));}g.lineTo(W,H);g.lineTo(0,H);g.fill();   // de flanken en de onderkant in de tweede kleur
    g.strokeStyle=c;g.lineWidth=11;g.beginPath();for(let i=0;i<=40;i++){const u=i/40,d=Math.abs(u-.5)*2;g.lineTo(u*W,y(7.6-2.9*Math.pow(d,1.5))-3);}g.stroke();
    for(const s of[-1,1]){g.fillStyle=c;g.beginPath();g.moveTo(W/2+s*70,y(2.1));g.lineTo(W/2+s*330,y(4));g.lineTo(W/2+s*330,y(4.5));g.lineTo(W/2+s*70,y(2.6));g.fill();}
    g.fillStyle=b;g.fillRect(0,0,W,y(1.75));g.fillStyle=c;g.fillRect(0,y(1.75),W,8);g.fillStyle=b;g.fillRect(W/2-14,y(.3),84,y(.9));g.fillStyle='rgba(0,0,0,.35)';g.fillRect(W/2+62,y(.3),3,y(.9));   // kraag met sluiting
    g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=4;g.beginPath();g.moveTo(W/2,y(1.7));g.lineTo(W/2,y(12));g.stroke();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;g.beginPath();g.moveTo(W/2+5,y(1.7));g.lineTo(W/2+5,y(12));g.stroke();   // rits
    t(g,o.team.toUpperCase(),W/2,y(5.75),64,ta,300);t(g,REEKS[n],W/2-88,y(4.72),30,ta,130);t(g,REEKS[(n+3)%8],W/2+88,y(4.72),30,ta,130);
    t(g,REEKS[(n+5)%8],W/2,y(8.3),46,tb,240);
    g.fillStyle='#101218';g.fillRect(0,y(9.55),W,y(.62));g.fillStyle=c;g.fillRect(0,y(9.8),W,7);g.fillStyle='#c9ced8';g.fillRect(W/2-26,y(9.5),52,y(.72));g.fillStyle='#101218';g.fillRect(W/2-14,y(9.66),28,y(.4));   // riem
    t(g,o.naam.toUpperCase(),20+W*.0,y(4.6),58,ta,300);   // op de rug staat de naam, over de naad heen
    t(g,o.naam.toUpperCase(),W+20,y(4.6),58,ta,300);
  });
  const mouw=D.canvasje(512,512,(g,W,H)=>{g.fillStyle=a;g.fillRect(0,0,W,H);for(const x of[W*.25,W*.75]){g.fillStyle=b;g.fillRect(x-52,0,104,H);g.fillStyle=c;g.fillRect(x-58,0,7,H);g.fillRect(x+51,0,7,H);g.save();g.translate(x,H*.52);g.rotate(PI/2);t(g,REEKS[(n+1)%8],0,2,60,tb,250);g.restore();}g.fillStyle=c;g.fillRect(0,H*.86,W,14);});
  const pijp=D.canvasje(512,512,(g,W,H)=>{g.fillStyle=b;g.fillRect(0,0,W,H);for(const x of[W*.25,W*.75]){g.fillStyle=a;g.fillRect(x-40,0,80,H);g.fillStyle=c;g.fillRect(x-46,0,7,H);g.fillRect(x+39,0,7,H);}});
  return{romp,mouw,pijp};
}
const _a=()=>new THREE.Vector3();
/* o: {l: lak van het team, h: helm, code, id, naam, team, nr}. Geeft een THREE.Group met zet(houding). */
function rijder(o){
  const V=vormen(),K=pakDoeken(o.l,o),G=new THREE.Group(),lijf=new THREE.Group(),b=plooien(),stof=c=>new THREE.MeshPhysicalMaterial({map:D.doekje(c),color:0xa8a8a8,roughness:.78,bumpMap:b,bumpScale:.006,envMapIntensity:.6,side:THREE.DoubleSide});
  const mr=stof(K.romp),mm=stof(K.mouw),mp=stof(K.pijp),hs=new THREE.MeshPhysicalMaterial({color:new THREE.Color(helder(o.l.c)>225||helder(o.l.c)<30?'#20232b':o.l.c).multiplyScalar(.7),roughness:.62,envMapIntensity:.7}),sc=new THREE.MeshPhysicalMaterial({color:0x14161b,roughness:.45,clearcoat:.3}),zl=new THREE.MeshStandardMaterial({color:0xd8dbe2,roughness:.7,side:THREE.DoubleSide});
  const mesh=(g,m,ouder)=>{const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;(ouder||G).add(q);return q;};
  mesh(V.romp,mr,lijf);lijf.position.y=0;G.add(lijf);
  const kop=new THREE.Group(),helm=Helm3.maak({h:o.h,code:o.code,id:o.id||'x'+o.code},.5);helm.rotation.y=-PI/2;helm.scale.setScalar(.92);kop.add(helm);kop.scale.setScalar(.152);kop.position.set(0,1.678,.012);lijf.add(kop);
  const L=[1,-1].map(s=>({s,b:mesh(V.bovenarm,mm,lijf),o:mesh(V.onderarm,mm,lijf),h:mesh(V.hand[s>0?0:1],hs,lijf),d:mesh(V.dij,mp),k:mesh(V.kuit,mp),v:mesh(V.schoen,sc),z:mesh(V.zool,zl)}));
  // twee botten van S naar T met lengtes l1 en l2; pool wijst waar de elleboog of knie heen gaat
  const d=_a(),e=_a(),p=_a(),x=_a(),y=_a(),z=_a(),M=new THREE.Matrix4();
  const leg=(m,van,naar,voor)=>{y.copy(van).sub(naar).normalize();z.copy(voor).addScaledVector(y,-voor.dot(y)).normalize();x.crossVectors(y,z);M.makeBasis(x,y,z);m.position.copy(van);m.quaternion.setFromRotationMatrix(M);};
  const buig=(S,T,l1,l2,pool)=>{d.copy(T).sub(S);let n=Math.min(d.length(),l1+l2-.002);d.normalize();const a=(l1*l1-l2*l2+n*n)/(2*n),h=Math.sqrt(Math.max(0,l1*l1-a*a));p.copy(pool).addScaledVector(d,-pool.dot(d)).normalize();T.copy(S).addScaledVector(d,n);return e.copy(S).addScaledVector(d,a).addScaledVector(p,h);};
  const S=_a(),T=_a(),P=_a(),F=_a(),E=_a();
  G.lijf=lijf;G.kop=kop;G.handen=[_a(),_a()];
  G.zet=q=>{   // q: {zak (door de knieën), sprong, wieg, draai, kop:[draai, knik], hand:[[x,y,z],[x,y,z]], pool:[..], greep:[voorwaartse richting van de hand]}
    const zak=q.zak||0,sp=q.sprong||0;lijf.position.set((q.wieg||0)*.4,-zak+sp,0);lijf.rotation.set(q.leun||0,q.draai||0,-(q.wieg||0)*.5);kop.rotation.set(q.kop?q.kop[1]:0,q.kop?q.kop[0]:0,(q.wieg||0)*.8);
    L.forEach((A,i)=>{const s=A.s,H=q.hand[i];S.set(s*.178,1.418+(H[1]>1.6?.03:0),0);T.set(H[0],H[1],H[2]);P.set(...(q.pool&&q.pool[i]||[s*.9,-.5,-.35]));buig(S,T,ARM,ONDER,P);E.copy(e);F.set(0,0,1);if(H[1]>1.6)F.set(-s*.2,.2,1);
      leg(A.b,S,E,F);leg(A.o,E,T,F);F.set(...(q.greep&&q.greep[i]||[-s,0,.4]));const w=y.copy(E).sub(T).normalize();P.copy(T).addScaledVector(w,-.05);leg(A.h,T,P,F);G.handen[i].copy(T);
      S.set(s*.09+lijf.position.x*.8,.895+lijf.position.y,0);T.set(s*.125,.088+sp,.0);P.set(s*.25,0,1);buig(S,T,DIJ,KUIT,P);E.copy(e);F.set(0,0,1);leg(A.d,S,E,F);leg(A.k,E,T,F);A.v.position.set(T.x,T.y,T.z);A.v.rotation.set(sp*1.6,s*.22,0);A.z.position.copy(A.v.position);A.z.rotation.copy(A.v.rotation);});
  };
  return G;
}

/* ---------- houdingen ---------- */
// elke houding geeft de handen en de plek van de beker (in het lijf). t loopt door, op: 0 = nog voor de borst, 1 = in de lucht
function houding(soort,t,op,ritme){
  const b=ritme,sw=sin(t*2.1),hup=Math.abs(sin(t*PI*1.05)),h2=(q,r,k)=>q.map((v,i)=>smal(v,r[i],k));
  if(soort==='eerste'){const y=smal(0,.055*hup,op),hoog=[.125,1.87+y,.11],laag=[.165,1.2,.31],A=h2(laag,hoog,op),A2=[-A[0],A[1],A[2]];A[0]+=sw*.04*op;A2[0]+=sw*.04*op;
    return{zak:.03+.05*(1-hup)*op,sprong:b*.13,wieg:sw*.05*op,kop:[sw*.18,smal(.22,-.2,op)],hand:[A,A2],pool:[[1,-.2,smal(-.3,.25,op)],[-1,-.2,smal(-.3,.25,op)]],greep:[[-1,0,.1],[1,0,.1]],beker:[sw*.04*op,smal(1.22,2.13+y,op),smal(.35,.125,op)],kip:[smal(-.12,-.05,op),sw*.12*op]};}
  if(soort==='tweede'){const y=.06*hup,A=h2([.2,1.18,.3],[.36,1.83+y,.12],op),v=.5+.5*sin(t*5.2);
    return{zak:.02+.04*(1-hup),sprong:b*.09,wieg:-.04+sw*.05,kop:[-.12+sw*.2,-.06],hand:[A,h2([-.16,1.12,.3],[-.36,1.5+v*.22,.26],op)],pool:[[.8,-.5,-.1],[-1,-.6,-.2]],greep:[[-.6,0,1],[.5,0,1]],beker:[A[0]-.045,A[1]+.29,A[2]+.03],kip:[0,-.1-sw*.08]};}
  if(soort==='derde'){const y=.03*hup,A=[-.29+sw*.015,1.33+y,.33],z=sin(t*6.4);
    return{zak:.02+.03*(1-hup),sprong:b*.08,wieg:.04+sw*.05,kop:[.1-sw*.22,.02],hand:[h2([.2,1.1,.22],[.4+z*.1,1.83,.14],op),A],pool:[[1,-.5,-.1],[-1,-.7,-.1]],greep:[[0,0,1],[.8,0,.7]],beker:[A[0]+.045,A[1]+.27,A[2]+.04],kip:[.04,.1+sw*.05]};}
  if(soort==='samen1'||soort==='samen-1'){   // met zijn tweeën één beker: de binnenste hand onder de voet, de andere vuist in de lucht
    const k=soort==='samen1'?1:-1,i=k>0?0:1,y=.05*hup,H=[];H[i]=h2([k*.2,1.12,.3],[k*.235,1.62+y,.2],op);H[1-i]=h2([-k*.2,1.05,.2],[-k*.36,1.78+.1*sin(t*5.6),.14],op);const Q=[],P=[];Q[i]=[-k*.6,0,1];Q[1-i]=[k*.4,0,1];P[i]=[k*.5,-1,-.1];P[1-i]=[-k,-.4,0];return{zak:0,wieg:0,draai:k*.12,kop:[k*.25+sw*.15,-.1],hand:H,pool:P,greep:Q};}
  if(soort==='juich'){const y=.08*hup;return{zak:.03+.05*(1-hup),sprong:b*.16,wieg:sw*.06,kop:[sw*.25,-.12],hand:[[.33,1.86+y,.12],[-.33,1.86+y,.12]],pool:[[1,-.3,.1],[-1,-.3,.1]],greep:[[-.3,0,1],[.3,0,1]]};}
  // rust: handen in de zij, voor het koopscherm
  return{zak:.005,wieg:sin(t*.9)*.018,kop:[sin(t*.55)*.22,.02],hand:[[.205,1.0,.03],[-.205,1.0,.03]],pool:[[1,0,-.25],[-1,0,-.25]],greep:[[-1,-.4,.2],[1,-.4,.2]]};
}

/* ---------- het podium in 3D ---------- */
const PLEK=[{x:0,h:.62,s:'eerste',m:1},{x:-.82,h:.42,s:'tweede',m:2},{x:.82,h:.33,s:'derde',m:3}],BR=.8,DP=.86;
const KNAL=[4.02,7.02],RONDE=12;   // de slagen in het liedje (Discovery Hit), en hoe lang het duurt
const schijn=(k,z)=>D.doekje(D.canvasje(128,128,g=>{const v=g.createRadialGradient(64,64,0,64,64,64);v.addColorStop(0,'rgba('+k+',1)');v.addColorStop(z||.35,'rgba('+k+',.35)');v.addColorStop(1,'rgba('+k+',0)');g.fillStyle=v;g.fillRect(0,0,128,128);}));
let S=null,doos=null,klaarFn=null,loopt=0,vorig=0,N=0,tik0=0;
function scherm3(o){   // het grote scherm achter het podium
  return D.canvasje(1024,1280,(g,W,H)=>{const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,'#1b2c6e');v.addColorStop(.55,'#101a45');v.addColorStop(1,'#080d22');g.fillStyle=v;g.fillRect(0,0,W,H);
    g.save();g.globalAlpha=.5;for(let i=0;i<9;i++){g.fillStyle=i%2?o.kleur:'#2f56d8';g.globalAlpha=.10+.04*(i%3);g.beginPath();g.moveTo(-200+i*170,H);g.lineTo(60+i*170,0);g.lineTo(130+i*170,0);g.lineTo(-90+i*170,H);g.fill();}g.restore();
    const n=16,z=W/n;if(!o.groot)for(let y=0;y<2;y++)for(let x=0;x<n;x++){g.fillStyle=(x+y)%2?'#f4f6fb':'#0a0d18';g.fillRect(x*z,y*z*.62,z,z*.62);}
    g.textAlign='center';g.textBaseline='middle';const t=(s,y,m,k,f,br)=>{g.font=f+' '+m+'px '+(f==='400'?'Bungee,Outfit':'Outfit')+',Arial,sans-serif';const w=g.measureText(s).width,q=Math.min(1,br/w);g.save();g.translate(W/2,y);g.scale(q,q);g.fillStyle=k;g.fillText(s,0,0);g.restore();};
    if(o.groot){g.save();g.shadowColor=o.kleur;g.shadowBlur=34;const m=o.muur;m.forEach((q,i)=>t(q,330+i*150,150,i%2?'#ffffff':'#ffd23c','400',640));g.restore();}else REEKS.concat(REEKS).slice(0,18).forEach((s,i)=>{const x=W*(.18+(i%3)*.32),y=230+Math.floor(i/3)*150;g.fillStyle='rgba(255,255,255,.09)';g.fillRect(x-130,y-42,260,84);g.font='800 44px Outfit,Arial,sans-serif';g.fillStyle='rgba(255,255,255,.62)';g.fillText(s,x,y+3);});
    g.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1);});
}
const publiek=(r,k,tel)=>D.canvasje(2048,512,(g,W,H)=>{   // het publiek van achteren: hoofden, armen en telefoons
  for(let i=0;i<tel;i++){const x=(i+.5+(r()-.5)*.7)*W/tel,y=H*(.58+r()*.16),m=30+r()*9;g.fillStyle=k;g.beginPath();g.ellipse(x,y,m*.8,m,0,0,TAU);g.fill();g.beginPath();g.moveTo(x-m*2.1,H);g.quadraticCurveTo(x-m*2,y+m*1.2,x-m*.4,y+m*.9);g.lineTo(x+m*.4,y+m*.9);g.quadraticCurveTo(x+m*2,y+m*1.2,x+m*2.1,H);g.fill();
    if(r()<.62)for(const s of r()<.6?[-1,1]:[1]){g.strokeStyle=k;g.lineCap='round';g.lineWidth=m*.52;const hx=x+s*m*(1.1+r()*1.1),hy=y-m*(1.5+r()*2.6);g.beginPath();g.moveTo(x+s*m*1.6,y+m*1.9);g.quadraticCurveTo(x+s*m*2.1,y,hx,hy);g.stroke();g.beginPath();g.arc(hx,hy,m*.36,0,TAU);g.fill();if(r()<.3){g.fillStyle='#0a0d16';g.fillRect(hx-m*.7,hy-m*.95,m*1.4,m*.85);g.fillStyle='#9fc4ff';g.fillRect(hx-m*.6,hy-m*.87,m*1.2,m*.69);g.fillStyle=k;}}}
});
function bouw(o){   // o: {drie:[{l,h,code,id,naam,team,mij}], titel, onder, vuurwerk, kleur}
  const sc=new THREE.Scene(),env=Showroom.studio(),r=zaad(23);sc.environment=env.texture;sc.background=new THREE.Color(0x060912);sc.fog=new THREE.Fog(0x060912,o.groot?16:9,o.groot?40:24);const az=o.groot?-2.6:0,achter=new THREE.Group();achter.position.z=az;sc.add(achter);
  const licht_=(k,i,x,y,z)=>{const l=new THREE.DirectionalLight(k,i);l.position.set(x,y,z);sc.add(l,l.target);l.target.position.set(0,1.4,0);return l;},zon=licht_(0xfff0dc,1.9,1.8,5.4,4.6);
  zon.castShadow=true;zon.shadow.mapSize.set(1024,1024);const q=zon.shadow.camera,qb=o.groot?3.6:2.2;q.left=q.bottom=-qb;q.right=q.top=qb;q.near=1;q.far=13;zon.shadow.bias=-.0012;zon.shadow.normalBias=.015;zon.shadow.radius=3;licht_(0x7fa6ff,1.5,-4,3,-3.5);licht_(0xffa860,1.3,4,2.6,-3.5);
  const S={sc,env,zon,az,t:0,o,fig:[],r,knal:[],schok:0,cam:new THREE.PerspectiveCamera(30,1,.1,60),kijk:null};
  // vloer, blokken en scherm
  const vl=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshStandardMaterial({color:0x0a0d18,roughness:1,envMapIntensity:.15}));vl.rotation.x=-PI/2;vl.receiveShadow=true;sc.add(vl);
  const wand=new THREE.Mesh(new THREE.PlaneGeometry(4.6,5.75),new THREE.MeshBasicMaterial({map:D.doekje(scherm3(o)),toneMapped:false,color:o.groot?0xe6e6e6:0xa8a8a8,fog:false}));wand.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v;});wand.position.set(0,2.95,-1.9);achter.add(wand);
  for(const s of[-1,1]){const z=wand.clone();z.position.set(s*4.75,2.2,-1.35);z.rotation.y=-s*.42;z.scale.set(.98,.8,1);z.material=wand.material.clone();z.material.color.set(0x5c5c5c);achter.add(z);}   // vleugels, enkel te zien als het toestel gekanteld is
  const G=Deel3.gereed,P=G.palet('#ffb347'),W=new G.Werk();
  for(const s of[-1,1]){W.zet(G.kist(.1,5.9,.1,.01,.01),P.donker,[s*2.37,2.95,-1.87]);W.zet(G.kist(.02,5.7,.02,.005,.004),P.licht,[s*2.37,2.95,-1.8]);}
  W.zet(G.kist(4.9,.12,.12,.01,.01),P.donker,[0,5.88,-1.87]);achter.add(W.klaar());
  if(o.groot)titelDecor(S,o);else podiumDecor(S,o);
  // lichtbundels van boven
  const bl=D.doekje(D.canvasje(64,256,(g,w,h)=>{const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(255,255,255,.55)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.beginPath();g.moveTo(w*.44,0);g.lineTo(w*.56,0);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.globalCompositeOperation='destination-in';const z=g.createLinearGradient(0,0,w,0);z.addColorStop(0,'rgba(0,0,0,0)');z.addColorStop(.5,'#000');z.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=z;g.fillRect(0,0,w,h);}));
  S.bundel=[-2.1,-1.25,-.4,.4,1.25,2.1].map((x,i)=>{const g=new THREE.PlaneGeometry(1.5,6);g.translate(0,-3,0);g.attributes.uv.array.forEach((v,j,a)=>{if(j%2)a[j]=1-v;});const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:bl,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(['#6f9dff','#ffb347','#ffffff','#ffffff','#ffb347','#6f9dff'][i]),opacity:.3,side:THREE.DoubleSide,fog:false}));m.position.set(x,5.8,-1.5+(i%2)*.25);achter.add(m);return m;});
  // publiek vooraan, twee rijen
  S.volk=[[1.5,'#1a2550',27],[1.95,'#060913',22]].map(([z,k,n],i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(9,1.5),new THREE.MeshBasicMaterial({map:D.doekje(publiek(r,k,n)),transparent:true,depthWrite:false,depthTest:false,fog:false}));m.geometry.attributes.uv.array.forEach((v,j,a)=>{if(j%2)a[j]=1-v;});m.position.set(0,0,z+(o.groot?3.2:0));m.renderOrder=10+i;sc.add(m);return m;});
  // confetti
  const kl_=o.groot?['#ffd23c','#ffc21a','#fff0b0','#ffd23c',o.kleur,'#ffffff']:[o.kleur,o.drie[0].l.a,o.drie[0].l.b,'#ffd23c','#ffd23c','#ffffff','#ff4d6d','#38c6ff'],n=S.nC=640,c=S.conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.05,.03),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.38,metalness:.25,envMapIntensity:1.3,emissive:0xffffff,emissiveIntensity:.06}),n);c.frustumCulled=false;c.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  S.c=[];for(let i=0;i<n;i++){c.setColorAt(i,new THREE.Color(kl_[i%kl_.length]));S.c.push({x:0,y:-9,z:0,vx:0,vy:0,vz:0,a:r()*TAU,b:r()*TAU,sa:2+r()*7,sb:2+r()*6,f:r()*TAU,w:.35+r()*.35});}sc.add(c);
  // vonken: vuurwerk en flitsen van fototoestellen, alles in één keer getekend
  const m=S.nV=700,vg=new THREE.BufferGeometry();S.vp=new Float32Array(m*3).fill(-99);S.vk=new Float32Array(m*3);S.v=[];for(let i=0;i<m;i++)S.v.push({d:0,t:1});vg.setAttribute('position',new THREE.BufferAttribute(S.vp,3));vg.setAttribute('color',new THREE.BufferAttribute(S.vk,3));
  S.vonk=new THREE.Points(vg,new THREE.PointsMaterial({size:.17,map:schijn('255,255,255',.25),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false}));S.vonk.frustumCulled=false;S.vonk.renderOrder=6;sc.add(S.vonk);S.vi=0;S.pijl=1;
  S.flits=[0,1,2].map(()=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:schijn('235,243,255',.18),transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,opacity:0,fog:false}));f.renderOrder=12;f.scale.setScalar(.7);sc.add(f);return f;});
  return S;
}
function podiumDecor(S,o){
  const sc=S.sc,G=Deel3.gereed,P=G.palet('#ffb347'),W=new G.Werk();
  PLEK.forEach((p,i)=>{const w=o.drie[i];W.zet(G.kist(BR-.012,p.h-.03,DP,.012,.012),P.zwart,[p.x,p.h/2-.015,0]);W.zet(G.kist(BR-.006,.03,DP+.02,.006,.006),P.alu,[p.x,p.h-.016,0]);
    const f=D.canvasje(512,Math.round(512*(p.h-.05)/(BR-.05)),(g,b,h)=>{const mij=w.mij,k=mij?'#ffb347':'#e9edf6',v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,mij?'#c25a06':'#28376f');v.addColorStop(1,mij?'#6b2a00':'#111938');g.fillStyle=v;g.fillRect(0,0,b,h);g.fillStyle=w.l.a;g.fillRect(0,h-22,b,22);g.fillStyle=w.l.b;g.fillRect(0,h-30,b,8);g.fillStyle=mij?'#ffffff':k;g.textAlign='center';g.textBaseline='middle';g.font='400 '+Math.min(230,(h-40)*.92)+'px Bungee,Outfit,Arial,sans-serif';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=12;g.shadowOffsetY=6;g.fillText(p.m,b/2,(h-26)/2+6);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(BR-.05,p.h-.05),new THREE.MeshStandardMaterial({map:D.doekje(f),roughness:.4,emissive:0xffffff,emissiveMap:null,envMapIntensity:.5}));m.material.emissive.set(0x000000);m.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v;});m.position.set(p.x,p.h/2-.012,DP/2+.004);m.receiveShadow=true;sc.add(m);
    const F=rijder(w),bk=Deel3.maak({soort:'beker',k:'rijder',top:[1,0,2][i]});bk.scale.setScalar([.262,.225,.21][i]);bk.traverse(q=>{q.castShadow=true;});F.lijf.add(bk);F.position.set(p.x,p.h,.02);F.rotation.y=-p.x*.16;sc.add(F);S.fig.push({F,bk,p,w,ritme:0});});
  sc.add(W.klaar());
}
const zetBeker=(x,m)=>{const b=Deel3.maak(x);b.scale.setScalar(m);b.traverse(q=>{q.castShadow=true;});return b;};
function titelDecor(S,o){   // de twee rijders op een verhoog met trappen, en hun auto ervoor
  const sc=S.sc,G=Deel3.gereed,P=G.palet(o.kleur),W=new G.Werk();
  W.zet(G.cil(1.62,.34,72),P.zwart,[0,.17,-1.25]);W.zet(G.ringG(1.63,.018,90),P.licht,[0,.33,-1.25],[PI/2,0,0]);W.zet(G.cil(1.2,.34,72),P.zwart,[0,.5,-1.25]);W.zet(G.ringG(1.21,.018,90),P.licht,[0,.665,-1.25],[PI/2,0,0]);
  o.plek.forEach(p=>{if(p.h>.7){W.zet(G.cil(.4,p.h-.66,48),P.zwart,[p.x,(p.h+.66)/2,p.z]);W.zet(G.ringG(.405,.014,60),P.licht,[p.x,p.h-.012,p.z],[PI/2,0,0]);}});sc.add(W.klaar());
  o.plek.forEach((p,i)=>{const w=o.drie[i],F=rijder(w),bk=p.beker?zetBeker(p.beker,p.beker.k==='team'?.27:.285):null;if(bk)F.lijf.add(bk);F.position.set(p.x,p.h,p.z);sc.add(F);S.fig.push({F,bk,p,w});});
  if(o.samen){S.samen=zetBeker(o.samen,.31);sc.add(S.samen);}
  // de auto, met de neus naar het publiek
  const A=new THREE.Group(),l=vulLak(lak()),x=o.drie[0],mt=D.doekje(D.lakBlad({l,spons:sponsorOpAuto(),nr:nummer(x.id),team:0,helm:x.h,cam:'#14161c'},1)),m=D.autoMat({map:mt,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1},true),mw=D.autoMat({map:D.doekje(D.wielBlad()),envMapIntensity:.9}),mr=D.autoMat({color:D.ringKleur('Z'),envMapIntensity:.3}),vw=D.wielVorm(1),vr=D.ringVorm(1),zet=(g,q,ou)=>{const b=new THREE.Mesh(g,q);b.castShadow=b.receiveShadow=true;ou.add(b);return b;};
  D.afwerking(m,l.g);zet(D.autoVorm(1),m,A);D.WIEL.forEach(([x,z,st,br],n)=>{const w=new THREE.Group();w.position.set(x,st,z);w.scale.set(st,st,z>0?br:-br);zet(vw,mw,w).rotation.z=n*.7;zet(vr,mr,w).rotation.z=n*.7;A.add(w);});
  A.scale.setScalar(4.7/AUTO);A.rotation.y=-PI/2+.34;A.position.set(.05,.0,1.7);sc.add(A);S.auto=A;
}
function schiet(S,van,tot,kracht){   // een confettikanon links en rechts
  for(let i=van;i<tot;i++){const p=S.c[i%S.nC],k=i%2?1:-1,r=Math.random;p.x=k*1.75;p.y=.5;p.z=(S.o.groot?-.6:.5)+r()*.5;p.vx=-k*(.5+r()*2.3)*kracht;p.vy=(4.6+r()*3.6)*kracht;p.vz=(r()-.35)*1.6;}
}
function vuur(S){   // een vuurpijl naast het scherm
  const r=Math.random,x=(r()<.5?-1:1)*(.75+r()*1.1),y=2.7+r()*1.3,k=new THREE.Color([S.o.kleur,'#ffd23c','#ff5a7a','#58c8ff','#ffffff','#9dff8a'][Math.floor(r()*6)]),n=70,kr=1.3+r()*.6;
  for(let i=0;i<n;i++){const v=S.v[S.vi=(S.vi+1)%S.nV],a=r()*TAU,b=Math.acos(2*r()-1),s=kr*(.75+r()*.3);v.x=x;v.y=y;v.z=-1.55+S.az;v.vx=sin(b)*cos(a)*s;v.vy=cos(b)*s;v.vz=sin(b)*sin(a)*s*.3;v.t=0;v.d=1.1+r()*.7;v.k=k;}
}
/* de camera: eerst drie, twee en één van dichtbij, dan alles samen */
const BEELD=[[0,2],[1.75,1],[3.35,0],[6.75,-1]];
const TITELBEELD=[[0,9],[3.2,0],[6.75,-1]];
function titelStand(S,nr,v,af){
  if(nr===9){const u=S.t,b=af(2.5,1.8);return[smal(1.5,-.9,zacht(0,3.3,u)),smal(.75,1.15,zacht(0,3.3,u)),2.2+b*.8,.1,.62,1.9];}   // langs de auto
  if(nr<0){const z=S.t*.15,d=af(3.15,v<.8?4.4:4.7);return[sin(z)*.35,2.35,d+.9,0,v<.8?1.85:1.95,0];}
  const p=S.o.samen?{x:0,h:S.o.plek[0].h,z:-1.25}:S.o.plek[0],d=af(S.o.samen?1.5:1.2,2.35);return[p.x-.5,p.h+1.55,p.z+d,p.x,p.h+1.5,p.z];
}
function stand_(S,nr,v){   // [oog, kijkpunt] voor een beeld, passend in elke verhouding
  const f=Math.tan(15*PI/180),af=(b,h)=>Math.max(b/2/(f*v),h/2/f);if(S.o.groot)return titelStand(S,nr,v,af);
  if(nr<0){const d=af(2.86,v<.8?3.6:4.15),z=S.t*.16;return[sin(z)*.5,1.75+.12*sin(S.t*.2),d+.45,0,v<.8?1.72:1.85,0];}
  const p=PLEK[nr],k=[0,.5,-.5][nr],d=af(1.12,nr?2.0:2.35),y=p.h+(nr?1.36:1.52);return[p.x+k*d*.45,y+.05,d*.95,p.x,y,0];
}
function stap3(S,dt,v,w,h){
  S.t+=dt;const t=S.t,T=t%RONDE,o=S.o;let nr=-1;for(const b of o.groot?TITELBEELD:BEELD)if(t>=b[0])nr=b[1];
  KNAL.forEach((k,i)=>{if(T>=k&&!S.knal[i]){S.knal[i]=1;schiet(S,i*320,i*320+320,i?1.05:.9);S.schok=1;if(o.vuurwerk)for(let j=o.groot?5:2;j--;)vuur(S);}});if(T<1&&t>RONDE)S.knal=[];
  // op de maat springen: na elke knal een paar keer
  S.fig.forEach((g,i)=>{const p=g.p,op=i===0||o.groot?zacht(3.5,4.1,t):i===1?zacht(1.7,2.3,t):zacht(.2,.8,t),s=t>7?Math.max(0,sin((t-7)*TAU/1.15+i*1.1)):0,ritme=(t>7&&(T>7||T<2.5)?s*s:0)*(i?.75:1)+(i===0&&t>4&&t<5.2?Math.max(0,sin((t-4)*TAU/.6))*.8:0);
    const q=houding(p.s,t*1.05+i*1.7,op,ritme);g.F.zet(q);if(!g.bk)return;g.bk.position.set(...q.beker);g.bk.rotation.set(q.kip[0],-.25+sin(t*.8+i)*.3,q.kip[1]);});
  if(S.samen){const p=o.plek[0],op=zacht(3.5,4.1,t);S.samen.position.set(0,p.h+smal(1.42,1.96,op)+.05*Math.abs(sin(t*1.05*PI*1.05+0))*op,p.z+smal(.32,.2,op));S.samen.rotation.y=-.2+sin(t*.8)*.25;}
  S.bundel.forEach((b,i)=>{b.rotation.z=sin(t*.7+i*1.3)*.32;b.material.opacity=(.2+.1*sin(t*2.3+i*2))*(1+S.schok);});S.volk.forEach((m,i)=>{m.position.y=(o.groot?.42:-.02)-i*.16+.05*Math.abs(sin(t*3.1+i*1.2))-(nr<0?0:.7);m.position.x=sin(t*.5+i)*.05;});S.schok*=Math.exp(-dt*2.5);
  // confetti
  const M=S.conf.instanceMatrix.array,vrij=t>KNAL[0];for(let i=0;i<S.nC;i++){const p=S.c[i];if(vrij&&p.y<-.2){p.y=4.6+Math.random()*1.6;p.x=(Math.random()-.5)*(o.groot?5.2:4.4);p.z=-1.2+S.az*.6+Math.random()*(2.9-S.az);p.vx=p.vz=0;p.vy=-.5;}
    const r=Math.exp(-dt*1.9);p.vx*=r;p.vz*=r;p.vy=(p.vy+p.w)*r-p.w-(p.vy>0?dt*2.2:0);p.x+=(p.vx+sin(t*1.7+p.f)*.22)*dt;p.y+=p.vy*dt;p.z+=(p.vz+cos(t*1.3+p.f)*.12)*dt;p.a+=p.sa*dt;p.b+=p.sb*dt;
    const ca=cos(p.a),sa=sin(p.a),cb=cos(p.b),sb=sin(p.b),k=i*16;M[k]=cb;M[k+1]=sa*sb;M[k+2]=-ca*sb;M[k+4]=0;M[k+5]=ca;M[k+6]=sa;M[k+8]=sb;M[k+9]=-sa*cb;M[k+10]=ca*cb;M[k+12]=p.x;M[k+13]=p.y;M[k+14]=p.z;M[k+15]=1;}S.conf.instanceMatrix.needsUpdate=true;
  // vuurwerk
  if(o.vuurwerk&&t>KNAL[0]&&(S.pijl-=dt)<0){vuur(S);S.pijl=(o.groot?.22:.5)+Math.random()*(o.groot?.45:.9);}
  for(let i=0;i<S.nV;i++){const q=S.v[i];if(q.t>=q.d){S.vk[i*3]=S.vk[i*3+1]=S.vk[i*3+2]=0;continue;}q.t+=dt;const r=Math.exp(-dt*1.7);q.vx*=r;q.vy=q.vy*r-dt*.5;q.vz*=r;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;S.vp[i*3]=q.x;S.vp[i*3+1]=q.y;S.vp[i*3+2]=q.z;const f=Math.max(0,1-q.t/q.d),l=f*(.75+.5*Math.random())*2.6;S.vk[i*3]=q.k.r*l;S.vk[i*3+1]=q.k.g*l;S.vk[i*3+2]=q.k.b*l;}
  S.vonk.geometry.attributes.position.needsUpdate=S.vonk.geometry.attributes.color.needsUpdate=true;
  S.flits.forEach((f,i)=>{f.material.opacity*=Math.exp(-dt*11);if(Math.random()<dt*1.1){f.material.opacity=.9;f.position.set((Math.random()-.5)*3,.35+Math.random()*.25,o.groot?5:1.8);}});
  // camera
  const wil=stand_(S,nr,v);if(!S.kijk)S.kijk=wil.slice();else{const f=1-Math.exp(-dt*(nr<0?2.1:4.2));for(let i=0;i<6;i++)S.kijk[i]+=(wil[i]-S.kijk[i])*f;}
  const c=S.cam,k=S.kijk;c.aspect=v;c.position.set(k[0],k[1],k[2]);c.lookAt(k[3],k[4],k[5]);c.updateProjectionMatrix();c.updateMatrixWorld();
  // naamplaatjes boven het hoofd, zoals in de race
  const P=S.punt||(S.punt=new THREE.Vector3());S.fig.forEach((g,i)=>{if(!g.d)return;const zie=nr<0||nr===i&&!o.samen;P.set(g.p.x*(o.samen?1.5:1),g.p.h+(g.p.top||(h<480?[2.6,2.42,2.1]:[2.5,2.42,2.12])[i]),g.p.z||.05).project(c);const x=(P.x+1)/2*w,y=Math.max(h<480?70:98,(1-P.y)/2*h),op=nr<0?1:0,q=g.pl||(g.pl=[w/2,h*.88,0]);
    // van dichtbij staat het plaatje groot onderaan, daarna schuift het naar boven het hoofd
    if(op){g.mee=Math.min(1,(g.mee||0)+dt*1.1);const m=zacht(0,1,g.mee),e=i&&nr<0?1:m;q[0]=smal(w/2,x,e);q[1]=smal(h*.88,y,e);q[2]=1-e;}else{q[0]=w/2;q[1]=h*.88;q[2]=1;g.mee=0;}
    g.d.style.transform='translate(-50%,-100%) translate('+q[0].toFixed(1)+'px,'+q[1].toFixed(1)+'px) scale('+(1+.45*q[2]).toFixed(3)+')';g.d.className='plaatje'+(g.w.mij?' mij':'')+(q[2]>.5?' nabij':'');g.d.style.opacity=zie?1:0;});
}
function teken(){const r=D.r;r.toneMappingExposure=1.12;r.shadowMap.enabled=true;r.info.reset();r.render(S.sc,S.cam);}
function maat(){const w=doos.clientWidth,h=doos.clientHeight,pr=Math.min(devicePixelRatio||1,2);if(S.w!==w||S.h!==h||D.r.eigenaar!=='feest'){S.w=w;S.h=h;D.r.eigenaar='feest';D.r.setPixelRatio(pr);D.r.setSize(w,h,false);}return[w,h];}
function sloop(){if(!S)return;S.env.dispose();S.zon.shadow.dispose();S.sc.environment=S.sc.background=null;D.ruim(S.sc);S=null;}

/* ---------- de lichte tekening: klassiek, of als 3D niet kan ---------- */
function mens2(g,x,y,z,w,i,x2){   // x,y: de voeten, z: beeldpunten per meter
  const l=w.l,lijn=(k,d,...p)=>{g.strokeStyle=k;g.lineWidth=d*z;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(x+p[i]*z,y-p[i+1]*z);g.stroke();},vlak=(k,...p)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(x+p[i]*z,y-p[i+1]*z);g.closePath();g.fill();};
  const beker=(bx,by,m)=>{g.save();g.translate(x+bx*z-m*z*.4,y-by*z);g.scale(m*z*.8/100,m*z*.8/100);beker2(g,['#f0b02c','#c3ccd9','#cf8450'][i],['#b97d10','#8791a5','#8f4f25'][i]);g.restore();};
  g.lineCap=g.lineJoin='round';for(const s of[-1,1]){lijn(l.b,.15,s*.08,.88,s*.11,.48,s*.12,.12);lijn(l.c,.03,s*.13,.86,s*.16,.48,s*.165,.14);lijn('#14161c',.09,s*.11,.05,s*.19,.05);}
  vlak(l.a,-.2,1.45,.2,1.45,.18,1.1,.17,.86,-.17,.86,-.18,1.1);vlak(l.b,-.18,1.12,0,1.02,.18,1.12,.17,.84,-.17,.84);lijn(l.c,.022,-.18,1.13,0,1.03,.18,1.13);lijn('#14161c',.035,-.16,.95,.16,.95);lijn('rgba(0,0,0,.35)',.01,0,1.45,0,.98);
  const arm=(s,ex,ey,hx,hy)=>{lijn(l.a,.115,s*.18,1.4,ex,ey);lijn(l.a,.095,ex,ey,hx,hy);lijn(l.c,.1,hx,hy,hx,hy);};
  if(i===0||i>2){if(x2)prijs2(g,x2,x,y-2.55*z,.72*z);else if(i===0)beker(0,2.42,.62);if(i===4){arm(1,.36,1.2,.21,.98);arm(-1,-.36,1.2,-.21,.98);}else{const u=i>2?.36:.12;arm(1,.33,1.66,u,1.92);arm(-1,-.33,1.66,-u,1.92);}}else if(i===1){arm(-1,-.4,1.5,-.3,1.78);beker(.36,2.28,.5);arm(1,.34,1.6,.36,1.84);}else{arm(1,.38,1.6,.36,1.86);beker(-.3,1.72,.5);arm(-1,-.3,1.16,-.3,1.3);}
  g.fillStyle=l.b;g.fillRect(x-.07*z,y-1.53*z,.14*z,.1*z);g.save();g.translate(x-.18*z,y-1.86*z);helmTekening(g,.36*z,w.h);g.restore();
}
const prijs2=(g,p,x,y,m)=>{g.save();g.translate(x-m/2,y);g.scale(m/100,m/100);tekenBeker(g,p);g.restore();};
function beker2(g,m,d){   // een beker in een vak van 100 bij 125
  const v=(k,p)=>{g.fillStyle=k;g.beginPath();p();g.closePath();g.fill();};g.fillStyle='#14161c';g.fillRect(28,102,44,20);g.strokeStyle=d;g.lineWidth=6;for(const s of[-1,1]){g.beginPath();g.moveTo(50+s*24,20);g.bezierCurveTo(50+s*46,8,50+s*46,46,50+s*18,53);g.stroke();}
  v(m,()=>{g.moveTo(32,102);g.quadraticCurveTo(46,94,46,78);g.lineTo(54,78);g.quadraticCurveTo(54,94,68,102);});v(m,()=>{g.moveTo(22,8);g.lineTo(78,8);g.bezierCurveTo(76,50,68,72,54,80);g.lineTo(46,80);g.bezierCurveTo(32,72,24,50,22,8);});v(d,()=>{g.moveTo(64,8);g.lineTo(78,8);g.bezierCurveTo(76,50,68,72,54,80);g.bezierCurveTo(62,64,65,40,64,8);});g.fillStyle='rgba(255,255,255,.75)';g.fillRect(20,4,60,5);
}
function plat(o){   // één stilstaand beeld en een klein beetje confetti erover
  const w=doos.clientWidth,h=doos.clientHeight,k=licht?1:Math.min(devicePixelRatio||1,2),c=doek(w*k,h*k),g=c.getContext('2d'),z=Math.min(w/2.75,h/(o.groot?h<480?5.6:4.9:h<480?4.9:4.3)),y0=Math.min(h-z*.45,h/2+z*1.55),X=i=>w/2+PLEK[i].x*z*1.06;c.className='plat';g.scale(k,k);
  const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#182763');v.addColorStop(1,'#080d20');g.fillStyle=v;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<5;i++){g.beginPath();g.moveTo(w*(.1+i*.2),0);g.lineTo(w*(.1+i*.2)-z*.7,y0);g.lineTo(w*(.1+i*.2)+z*.7,y0);g.fill();}g.fillStyle='#0b1022';g.fillRect(0,y0,w,h);
  const d=[];if(o.groot){   // de titel: de rijders op een verhoog en de auto ervoor
    const y=y0-z*.5;for(const[b,h_]of[[2.5,.26],[1.9,.5]]){g.fillStyle='#22305f';g.fillRect(w/2-b*z/2,y-h_*z,b*z,h_*z);g.fillStyle=o.kleur;g.fillRect(w/2-b*z/2,y-h_*z,b*z,4);}
    o.plek.forEach((p,i)=>{const x=w/2+p.x*z*1.05;mens2(g,x,y-.5*z,z*.92,o.drie[i],p.beker?0:3,p.beker&&p.prijs);d[i]=[x+(o.samen||h<480?p.x*z*(h<480?.75:.5):0),y-(p.beker?2.98:2.62)*z];});if(o.samen)prijs2(g,o.samenPrijs,w/2,y-2.75*z,.85*z);
    g.save();g.translate(w/2,y+z*.3);g.scale(z*.0215,z*.0215);tekenAuto(g,lak(),{helm:o.drie[0].h,band:SOORT.Z.kleur,nr:nummer(o.drie[0].id),fijn:true});g.restore();
  }else [1,2,0].forEach(i=>{const p=PLEK[i],q=o.drie[i],x=X(i),b=BR*z*1.06;g.fillStyle=q.mij?'#c25a06':'#2a396f';g.fillRect(x-b/2,y0-p.h*z,b-2,p.h*z);g.fillStyle='#d2d6dd';g.fillRect(x-b/2,y0-p.h*z,b-2,4);g.fillStyle=q.l.a;g.fillRect(x-b/2,y0-7,b-2,7);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='400 '+Math.round(p.h*z*.6)+'px Bungee,Arial,sans-serif';g.fillText(p.m,x,y0-p.h*z/2);mens2(g,x,y0-p.h*z,z,q,i);d[i]=[x,y0-(p.h+[2.52,2.4,2.02][i])*z];});
  doos.insertBefore(c,doos.firstChild);plaatjes(o).forEach((e,i)=>{e.style.opacity=1;e.style.transform='translate(-50%,-100%) translate('+d[i][0]+'px,'+Math.max(h<480?66:116,d[i][1])+'px)';});
  const f=doek(w,h),q=f.getContext('2d'),n=licht?46:90,L=[],K=o.groot?['#ffd23c','#ffc21a','#fff0b0','#ffd23c',o.kleur]:['#ffd23c','#ffffff','#ff4d6d','#38c6ff',o.kleur];f.className='plat';for(let i=0;i<n;i++)L.push([Math.random()*w,-Math.random()*h,60+Math.random()*70,Math.random()*6,K[i%5]]);doos.insertBefore(f,doos.children[1]);let laatst=0,vol=[];
  (function dwarrel(t){if(!f.isConnected)return;loopt=requestAnimationFrame(dwarrel);if(t-laatst<33||document.hidden)return;const dt=Math.min(.06,(t-laatst)/1000);laatst=t;for(const r of vol)q.clearRect(r[0],r[1],12,12);vol=[];for(const p of L){p[1]+=p[2]*dt;p[3]+=dt*5;if(p[1]>h)p[1]=-10;const x=Math.round(p[0]+Math.sin(p[3])*9),y=Math.round(p[1]),b=2+Math.round(Math.abs(Math.cos(p[3]))*6);q.fillStyle=p[4];q.fillRect(x,y,b,5);vol.push([x-1,y-1]);}})(0);
}

/* ---------- tonen ---------- */
function plaatjes(o){return o.drie.map((w,i)=>{const e=document.createElement('div');e.className='plaatje'+(w.mij?' mij':'');const n=document.createElement('b'),s=document.createElement('small');n.textContent=achternaam(w.naam);s.textContent=w.onder||(w.mij?'Jouw rijder':w.team);e.appendChild(n);e.appendChild(s);doos.appendChild(e);return e;});}
function lied(){   // het winnaarsliedje, drie keer achter elkaar; daarna neemt de gewone muziek over
  const mijn=++N;let n=0;(function nog(){if(mijn!==N||!doos||n>=3)return;if(!document.hidden){KLANK.win();n++;}setTimeout(nog,RONDE*1000);})();
}
function toon(o,klaar){
  weg();klaarFn=klaar;tik0=performance.now();doos=document.createElement('div');doos.id='feest';const k=document.createElement('div');k.className='feestkop';k.innerHTML='<h1></h1><p></p>';k.children[0].textContent=o.titel;k.children[1].textContent=o.onder;doos.appendChild(k);const v=document.createElement('div');v.className='feestvoet';v.textContent='Tik om verder te gaan';doos.appendChild(v);$('wrap').appendChild(doos);
  doos.addEventListener('click',()=>{if(performance.now()-tik0<700)return;KLANK.tik();dicht();});
  const mijn=doos,vlak=()=>{if(doos===mijn&&!mijn.querySelector('.plat')){if(S)sloop();[].slice.call(mijn.querySelectorAll('.plaatje')).forEach(e=>mijn.removeChild(e));plat(o);}};
  if(!D.kan()||!window.Helm3||!window.Deel3){vlak();lied();return;}
  D.laad(()=>{if(doos!==mijn)return;try{if(window.Showroom)Showroom.weg();Helm3.weg();S=bouw(o);plaatjes(o).forEach((e,i)=>S.fig[i].d=e);S.vlak=vlak;const[w,h]=maat();stap3(S,.001,w/h,w,h);teken();doos.insertBefore(D.cv,doos.firstChild);vorig=0;tik0=performance.now();lied();loopt=requestAnimationFrame(beeldje);}catch(e){D.stuk(e);vlak();lied();}});
  if(D.kapot)vlak();
}
function beeldje(t){
  loopt=0;if(!doos||!S)return;if(D.kapot){S.vlak();return;}loopt=requestAnimationFrame(beeldje);const dt=Math.min(.05,(t-vorig)/1000||0);vorig=t;if(document.hidden)return;const[w,h]=maat();if(!w||!h)return;stap3(S,vorig?dt:0,w/h,w,h);teken();
}
function weg(){if(!doos)return;N++;cancelAnimationFrame(loopt);loopt=0;const d=doos;doos=null;if(D.cv&&D.cv.parentNode===d)d.removeChild(D.cv);if(D.klaar)sloop();S=null;d.parentNode.removeChild(d);}
function dicht(){const f=klaarFn;klaarFn=null;weg();if(f)f();}
let nieuw='';
const mens=x=>{const t=teamVan(x),m=t>0&&!niv(x)?t:0;return{l:vulLak(teamLak(m)),h:x.h,code:x.code,id:x.id,naam:x.naam,team:m?TEAMS[m].naam:teamNaam(),nr:m};};
const monteur=i=>{const l=vulLak(lak());return{l,h:[l.a,l.b,l.c,1],code:'PIT'+i,naam:'Pitteam',team:teamNaam(),nr:i+1};};
const mijn_=x=>({l:vulLak(lak()),h:x.h,code:x.code,id:x.id,naam:x.naam,team:teamNaam(),nr:0,mij:true});
const wie=a=>{const q=plekInfo(a.sl),x=ALLES[a.code];return{l:vulLak(teamLak(a.team)),h:x?x.h:HELMEN[(a.team*2+a.j)%HELMEN.length],code:a.code,id:x&&x.id,naam:q.naam,team:a.team?TEAMS[a.team].naam:teamNaam(),nr:a.team,mij:!a.team};};
addEventListener('resize',()=>{const p=doos&&doos.querySelector('.plat');if(!p)return;const o=doos.o;[].slice.call(doos.querySelectorAll('.plat,.plaatje')).forEach(e=>doos.removeChild(e));plat(o);});
return{
  podium(best,klaar){const drie=R.uitslag.slice(0,3).map(wie),i=BANEN.indexOf(T),c=CIRCUITS[i]||{naam:'',land:''},o={drie,vuurwerk:best===1,kleur:lak().a,titel:best===1?'Gewonnen!':'Podium!',onder:c.naam+', '+c.land};toon(o,klaar);if(doos)doos.o=o;},
  titel(e,klaar){
    const rk=e.r===1,ck=e.p===1,k=ALLES[e.rc],twee=B.stoel.map(id=>ALLES[id]);let a=rk?k:twee[0],b=twee.filter(x=>x!==a)[0]||twee[1];const pr=PRIJZEN[e.wk?0:2],pc=PRIJZEN[e.wk?1:3],z=-1.25,kl=e.op?B.klasse-1:B.klasse,samen=ck&&!rk;
    const plek=samen?[{x:-.4,h:.67,z,s:'samen1',top:2.25},{x:.4,h:.67,z,s:'samen-1',top:2.25}]:[{x:-.42,h:.98,z,s:'eerste',beker:pr,prijs:pr,top:2.62},{x:.56,h:.67,z:z+.05,s:ck?'eerste':'juich',beker:ck?pc:null,prijs:pc,top:ck?2.62:2.2}];
    const o={groot:1,drie:[a,b].map(mijn_),plek,samen:samen?pc:null,samenPrijs:pc,vuurwerk:true,kleur:lak().a,muur:rk&&ck?['DUBBEL','KAMPIOEN']:e.wk&&rk?['WERELD','KAMPIOEN']:['KAMPIOEN'],
      titel:rk&&ck?'Dubbel kampioen!':rk&&e.wk?'Wereldkampioen!':'Kampioen!',onder:(rk&&ck?'Rijderstitel en constructeurstitel':rk?'Rijderstitel':'Constructeurstitel')+(e.wk?' van de topklasse':' van klasse '+kl)};if(rk)o.drie[0].onder=e.wk?'Wereldkampioen':'Kampioen';toon(o,klaar);if(doos)doos.o=o;},
  gekocht(x){nieuw=x.id;},   // net gekocht: dan juicht hij even
  toonbeeld(x){   // de rijder rechtop, om rond te draaien (Helm3.toon met x.mens). Hij draagt het pak van zijn team, en jouw kleuren als hij bij jou zit of vrij is
    const w=mens(x),blij=nieuw===x.id,t0=performance.now()/1000,F=rijder(w),U=new THREE.Group();F.scale.setScalar(1.06);F.position.y=-.99;U.add(F);U.grond=-.99;nieuw='';
    U.leef=t=>{const u=t-t0,k=blij?1-zacht(3.2,3.9,u):0,a=houding('rust',t,1,0);if(k>0){const j=houding('juich',u,1,Math.pow(Math.max(0,sin(u*TAU/.8)),2)*k);for(const q of['zak','sprong','wieg'])a[q]=smal(a[q]||0,j[q]||0,k);for(const q of['kop','hand','pool','greep'])a[q]=a[q].map((v,i)=>Array.isArray(v)?v.map((z,n)=>smal(z,j[q][i][n],k)):smal(v,j[q][i],k));}F.zet(a);};U.leef(t0);return U;
  },
  teken(c,x){const g=c.getContext('2d'),z=c.height/2.02;g.clearRect(0,0,c.width,c.height);mens2(g,c.width/2,c.height-.05*z,z,mens(x),4);},   // de lichte tekening, voor klassiek
  // het pitteam (pitteam.js): drie monteurs in jouw kleuren, met een slagmoersleutel en een band
  ploeg(){
    const U=new THREE.Group(),F=[-1,0,1].map((s,i)=>{const f=rijder(monteur(i));f.position.set(s*.72,-.99,s?-.2:.1);f.rotation.y=-s*.22;f.scale.setScalar(1.02);U.add(f);return f;}),band=Deel3.maak({soort:'band',b:'Z'}),sl=Deel3.maak(BOOSTS.pit);
    band.scale.setScalar(.35);band.position.set(0,1.12,.46);F[1].lijf.add(band);sl.scale.setScalar(.21);sl.position.set(.16,1.2,.4);sl.rotation.y=-.5;F[0].lijf.add(sl);U.grond=-.99;
    U.leef=t=>{const a=sin(t*1.1)*.012;F[0].zet({zak:.005,wieg:a,kop:[.15+sin(t*.5)*.15,.04],hand:[[.2,1.1,.32],[-.1,1.16,.34]],pool:[[1,-.6,-.2],[-1,-.6,-.2]],greep:[[-.6,.3,1],[.6,.3,1]]});
      F[1].zet({zak:.01,wieg:-a,kop:[sin(t*.4)*.2,.03],hand:[[.33,1.1,.42],[-.33,1.1,.42]],pool:[[1,-.5,-.2],[-1,-.5,-.2]],greep:[[-1,0,.35],[1,0,.35]]});F[2].zet(houding('rust',t+2,1,0));};U.leef(0);return U;
  },
  tekenPloeg(c){const g=c.getContext('2d'),z=c.height/2.1,y=c.height-.05*z,x=c.width/2;g.clearRect(0,0,c.width,c.height);mens2(g,x-.8*z,y,z*.96,monteur(0),4);mens2(g,x+.8*z,y,z*.96,monteur(2),4);mens2(g,x,y,z,monteur(1),4);
    const by=y-1.06*z,r=.33*z;for(const[k,m]of[['#15171d',1],['#e23a2e',.84],['#15171d',.76],['#c9ced8',.56],['#2a2e38',.44],['#c9ced8',.16]]){g.fillStyle=k;g.beginPath();g.arc(x,by,r*m,0,TAU);g.fill();}
    g.fillStyle=monteur(1).l.c;for(const s of[-1,1]){g.beginPath();g.arc(x+s*r,by,.06*z,0,TAU);g.fill();}},
  rijder,houding,weg,get S(){return S;},proef(t){const[w,h]=maat();while(S.t<t)stap3(S,1/30,w/h,w,h);teken();},
};
})();
