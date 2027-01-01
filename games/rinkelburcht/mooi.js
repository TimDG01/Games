// Het 3D-beeld van Rinkelburcht (three.js). BEELD3D.maak(canvas) geeft {maat, teken, wereldX, scherm} terug, net als licht.js.
// Gooit een fout als WebGL niet lukt; index.html neemt dan het lichte beeld.
const BEELD3D=(function(){
const V={},M=SCHUIF.M,T=THREE,TAU=Math.PI*2;
const kleur=h=>new T.Color(h).convertSRGBToLinear();
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c;};
function vel(c,lin){const t=new T.CanvasTexture(c);if(!lin)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;}
// van een hoogtekaart naar een normalenkaart
function normalen(c,kracht){
  const n=c.width,a=c.getContext('2d').getImageData(0,0,n,n).data,u=canvas(n),g=u.getContext('2d'),d=g.createImageData(n,n),q=(x,y)=>a[(Math.min(n-1,Math.max(0,y))*n+Math.min(n-1,Math.max(0,x)))*4]/255;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=(q(x-1,y)-q(x+1,y))*kracht,dy=(q(x,y+1)-q(x,y-1))*kracht,l=1/Math.sqrt(dx*dx+dy*dy+1),i=(y*n+x)*4;
    d.data[i]=(dx*l*.5+.5)*255;d.data[i+1]=(dy*l*.5+.5)*255;d.data[i+2]=(l*.5+.5)*255;d.data[i+3]=255;
  }
  g.putImageData(d,0,0);return vel(u,true);
}
/* ---------- vormen ---------- */
function muntVorm(R,D,n){
  const f=Math.min(.03,D*.18),pts=[[0,-D/2],[R-f,-D/2],[R,-D/2+f],[R,D/2-f],[R-f,D/2],[0,D/2]].map(p=>new T.Vector2(p[0],p[1]));
  const g=new T.LatheGeometry(pts,n).toNonIndexed();g.computeVertexNormals();
  const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/R*.495,.5-p.getZ(i)/R*.495);
  return g;
}
V.munt=(k,env,n)=>{
  const K=TEKEN.KLEUR[k],s=k==='grote'?512:256,h=canvas(s),c=canvas(s),g=c.getContext('2d'),goud=k==='goud'||k==='grote';TEKEN.relief(h.getContext('2d'),k,s);
  g.fillStyle=goud?'#ffbe1e':K.a;g.fillRect(0,0,s,s);g.save();g.translate(s/2,s/2);g.scale(s/200,s/200);
  if(!goud){g.fillStyle=K.l;g.beginPath();g.arc(0,0,100,0,TAU);g.fill();g.fillStyle=K.a;g.beginPath();g.arc(0,0,85,0,TAU);g.fill();g.fillStyle=K.i;TEKEN.icoon(g,k);}
  else{g.fillStyle='rgba(190,105,0,.35)';g.beginPath();g.arc(0,0,85,0,TAU);g.fill();g.fillStyle='#ffd84a';TEKEN.icoon(g,k);}
  g.restore();
  return new T.MeshStandardMaterial({map:vel(c),normalMap:normalen(h,s/110),roughness:.3,metalness:goud?.62:.35,envMap:env,envMapIntensity:goud?.95:.85});
};
V.muntVorm=muntVorm;
// de lampen en wanden die in het metaal weerspiegelen
V.omgeving=r=>{
  const s=new T.Scene(),blok=(k,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:kleur(k).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  s.background=kleur('#2a1c33');
  blok('#fff0d0',5,9,2.4,0,10,-3);blok('#ffe0b0',5,3,7,-9,6,2);blok('#ffc890',4,3,7,9,5,1);blok('#a8c8ff',2.6,12,3,0,6,11);blok('#ff9a60',1.6,16,3,0,1,-12);blok('#5a3a30',1,20,20,0,-9,0);
  const p=new T.PMREMGenerator(r),t=p.fromScene(s,.03,.1,60).texture;p.dispose();return t;
};
V.maakTekenaar=(c,o)=>{
  const r=new T.WebGLRenderer(Object.assign({canvas:c,antialias:true,powerPreference:'high-performance'},o));
  r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.86;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;return r;
};
/* ---------- de kast ---------- */
function bord(w,h,f){const c=canvas(w,h);f(c.getContext('2d'),w,h);return vel(c);}
function kast(s,env,S,th){
  const stof=(k,ro,me,o)=>new T.MeshStandardMaterial(Object.assign({color:kleur(k),roughness:ro,metalness:me,envMap:env},o));
  const wand=(rx,ry)=>{const t=bord(512,512,(g,w)=>THEMA.patroon(g,w,th));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return new T.MeshStandardMaterial({map:t,roughness:.5,metalness:.05,envMap:env,envMapIntensity:.55});};
  const rood=wand(1,1),zij=wand(1.3,1),goud=stof(th.rand,.25,.85),chroom=stof('#d9dde6',.16,1),donker=stof('#1a1020',.7,.1);
  const blok=(m,w,h,d,x,y,z,sch)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.receiveShadow=true;q.castShadow=!!sch;s.add(q);return q;};
  // de tafel: blauw email met een zonnetje van stralen
  const blad=bord(1024,1024,(g,w,h)=>{
    const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,th.tafel[0]);a.addColorStop(1,th.tafel[1]);g.fillStyle=a;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(255,255,255,.09)';for(let i=0;i<24;i+=2){g.beginPath();g.moveTo(w/2,h*.45);g.arc(w/2,h*.45,w,i/24*TAU,(i+1)/24*TAU);g.fill();}
    g.strokeStyle=th.rand;g.lineWidth=12;g.strokeRect(20,20,w-40,h-40);g.lineWidth=4;g.strokeRect(40,40,w-80,h-80);
  });
  const L=M.VOOR-M.ACHTER+.5,tafel=new T.Mesh(new T.BoxGeometry(M.B*2,1,L),[rood,rood,new T.MeshStandardMaterial({map:blad,roughness:.22,metalness:.25,envMap:env,envMapIntensity:.8}),rood,rood,rood]);
  tafel.position.set(0,-.5,M.VOOR-L/2);tafel.receiveShadow=true;s.add(tafel);
  blok(chroom,M.B*2,.07,.07,0,-.03,M.VOOR+.02);
  // voorkant onder de rand: paneel met pijlen naar de bak
  const voor=bord(1024,160,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,th.kast);a.addColorStop(1,th.kast2);g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=th.rand;for(let i=0;i<9;i++){const x=w*(i+.5)/9;g.beginPath();g.moveTo(x-30,50);g.lineTo(x+30,50);g.lineTo(x,105);g.fill();}});
  const vp=new T.Mesh(new T.PlaneGeometry(M.B*2,1.1),new T.MeshStandardMaterial({map:voor,roughness:.35,envMap:env}));vp.position.set(0,-.64,M.VOOR+.012);s.add(vp);
  // goten, buitenwanden en de winbak
  for(const k of[-1,1]){
    blok(donker,1.4,1.9,.1,k*(M.B+.75),-1.65,M.GOOT+.03);                            // achterkant van het gat
    blok(donker,1.4,.1,M.VOOR-M.GOOT,k*(M.B+.75),-2.6,(M.VOOR+M.GOOT)/2);
    blok(rood,.3,3.1,M.VOOR-M.GOOT+.2,k*(M.B+1.55),-1.2,(M.VOOR+M.GOOT)/2+.1,1);
    blok(goud,.36,.12,M.VOOR-M.GOOT+.3,k*(M.B+1.55),.4,(M.VOOR+M.GOOT)/2+.1);
    blok(zij,1.7,2.4,M.GOOT+4.3,k*(M.B+.85),.3,(M.GOOT-4.3)/2,1);                     // zijkast
    blok(goud,.16,.12,M.GOOT+4.3,k*(M.B+.06),1.53,(M.GOOT-4.3)/2);blok(goud,1.7,.12,.16,k*(M.B+.85),1.53,M.GOOT-.06);blok(goud,.1,2.4,.12,k*(M.B+.03),.3,M.GOOT+.02);
    blok(chroom,.03,1.3,M.GOOT+4,k*(M.B-.012),.65,(M.GOOT-4)/2);
  }
const o1=new T.Mesh(new T.PlaneGeometry(20,4.2),wand(5,1.1));o1.position.set(0,-3.2,M.VOOR-.02);o1.receiveShadow=true;s.add(o1);const o2=new T.Mesh(new T.PlaneGeometry(20,10),wand(5,2.6));o2.material.color.setScalar(.5);o2.rotation.x=-Math.PI/2;o2.position.set(0,-5.3,M.VOOR+4.98);s.add(o2);   // de muur onder de rand
  // achterwand met het uithangbord
  const ach=bord(1024,358,(g,w,h)=>{
    const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,th.bord[0]);a.addColorStop(1,th.bord[1]);g.fillStyle=a;g.fillRect(0,0,w,h);
    for(let i=0;i<32;i+=2){g.fillStyle='rgba(255,220,150,.16)';g.beginPath();g.moveTo(w/2,h*.95);g.arc(w/2,h*.95,w,i/32*TAU,(i+1)/32*TAU);g.fill();}
    g.strokeStyle=th.rand;g.lineWidth=10;g.strokeRect(16,16,w-32,h-32);
    g.fillStyle='#ffd873';for(const[x,y,r]of[[90,200,34],[934,200,34]]){g.save();g.translate(x,y);g.scale(r/50,r/50);TEKEN.icoon(g,'goud');g.restore();}
    g.font='400 92px Bungee,Impact,sans-serif';g.textAlign='center';const t=NAAM.join('');g.fillStyle='rgba(0,0,0,.5)';g.fillText(t,w/2+5,238,740);g.fillStyle='#fff0c0';g.fillText(t,w/2,232,740);
  });
  S.achter=new T.Mesh(new T.PlaneGeometry(M.B*2,2.1),new T.MeshStandardMaterial({map:ach,roughness:.4,envMap:env,envMapIntensity:.5}));S.achter.position.set(0,M.DUWH+1.08,M.ACHTER+.01);S.achter.receiveShadow=true;s.add(S.achter);
  blok(goud,M.B*2,.1,.1,0,M.DUWH+.1,M.ACHTER+.05);
  // de schuif
  const top=bord(1024,640,(g,w,h)=>{g.fillStyle=th.schuif[0];g.fillRect(0,0,w,h);g.fillStyle=th.schuif[1];for(let i=-4;i<12;i+=2){g.beginPath();g.moveTo(i*w/8,0);g.lineTo((i+1)*w/8,0);g.lineTo((i+4)*w/8,h);g.lineTo((i+3)*w/8,h);g.fill();}g.strokeStyle=th.rand;g.lineWidth=14;g.strokeRect(-20,-20,w+40,h+8);});
  const fr=bord(1024,104,(g,w,h)=>{g.fillStyle=th.rand;g.fillRect(0,0,w,h);g.fillStyle=th.kast2;g.fillRect(14,14,w-28,h-28);g.fillStyle=th.rand;for(let i=0;i<11;i++){g.save();g.translate(w*(i+.5)/11,h/2);g.scale(.48,.48);TEKEN.icoon(g,'goud');g.restore();}});
  const fm=new T.MeshStandardMaterial({map:fr,roughness:.25,metalness:.45,envMap:env});
  S.duw=new T.Mesh(new T.BoxGeometry(M.B*2-.04,M.DUWH,3),[goud,goud,new T.MeshStandardMaterial({map:top,roughness:.25,metalness:.2,envMap:env}),goud,fm,goud]);S.duw.castShadow=S.duw.receiveShadow=true;s.add(S.duw);
  // muren die omhoog komen
  const mm=new T.MeshStandardMaterial({color:kleur('#58b4ff'),emissive:kleur('#1c62c8'),emissiveIntensity:.9,roughness:.15,metalness:.3,envMap:env,transparent:true,opacity:.62});
  S.muren=new T.Group();for(const k of[-1,1]){const q=new T.Mesh(new T.BoxGeometry(.2,1.2,M.VOOR-M.GOOT),mm);q.position.set(k*(M.B+.1),.6,(M.VOOR+M.GOOT)/2);S.muren.add(q);const b=new T.Mesh(new T.BoxGeometry(.26,.1,M.VOOR-M.GOOT+.05),chroom);b.position.set(k*(M.B+.1),1.2,(M.VOOR+M.GOOT)/2);S.muren.add(b);}s.add(S.muren);
  // gloeilampjes: één vorm, kleur per lampje
  const pl=[];for(const k of[-1,1]){for(let i=0;i<10;i++)pl.push([k*(M.B+.85),1.62,-3.9+i*.5]);for(let i=0;i<8;i++)pl.push([k*(M.B+1.55),.53,M.GOOT+.3+i*.5]);for(let i=0;i<3;i++)pl.push([k*(M.B+.45),.1+i*.5,M.GOOT+.05]);}
  for(let i=0;i<13;i++)pl.push([-2.88+i*.48,M.DUWH+1.95,M.ACHTER+.1]);
  S.lamp=new T.InstancedMesh(new T.SphereGeometry(.11,10,8),new T.MeshBasicMaterial(),pl.length);S.lampn=pl.length;
  const m=new T.Matrix4();pl.forEach((p,i)=>{m.makeTranslation(p[0],p[1],p[2]);S.lamp.setMatrixAt(i,m);S.lamp.setColorAt(i,new T.Color(1,.8,.4));});s.add(S.lamp);
}
V.maak=c=>{
  let S={},r=V.maakTekenaar(c),s=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.5,80),env=V.omgeving(r);
  const hemel=new T.HemisphereLight(0xffffff,0x604050,.45);s.add(hemel);let th=null;
  const zon=new T.DirectionalLight(0xfff0d8,1.35);zon.position.set(-2.4,10,4.2);zon.target.position.set(0,0,.8);zon.castShadow=true;
  zon.shadow.mapSize.set(1536,1536);const sc=zon.shadow.camera;sc.left=-6.4;sc.right=6.4;sc.top=6.3;sc.bottom=-6.3;sc.near=1;sc.far=18;zon.shadow.bias=-.0006;zon.shadow.normalBias=.02;zon.shadow.radius=3;s.add(zon,zon.target);
  const groep={},vorm=muntVorm(M.R,M.D,36);
  for(const k in SCHUIF.SOORT){const q=groep[k]=new T.InstancedMesh(k==='grote'?muntVorm(M.REUS,M.REUSD,64):vorm,V.munt(k,env),k==='goud'?SCHUIF.MAX+80:k==='grote'?4:60);}
  const pstof=PRIJZEN.stof(env);SCHUIF.REEKS.forEach((R,i)=>R.dingen.forEach((d,j)=>{groep['p'+(i*SCHUIF.PER+j)]=new T.InstancedMesh(PRIJZEN.vorm(d[0]),pstof,12);}));
  for(const k in groep){const q=groep[k];q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);s.add(q);}
  const m=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),p=new T.Vector3(),een=new T.Vector3(1,1,1),lk=new T.Color();let W=1,H=1,dichtheid=Math.min(2,window.devicePixelRatio||1),lamptel=-1;
  const B={soort:'mooi'};
  const achter=()=>{if(s.background&&s.background.dispose)s.background.dispose();s.background=W>1?bord(Math.round(W*1.5),Math.round(H*1.5),(g,w,h)=>THEMA.landschap(g,w,h,th)):null;};
  B.thema=t=>{
    th=t;if(S.g){s.remove(S.g);S.g.traverse(q=>{if(q.geometry)q.geometry.dispose();[].concat(q.material||[]).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});});}
    S={g:new T.Group()};s.add(S.g);kast(S.g,env,S,t);zon.color.copy(kleur(t.licht));hemel.groundColor.copy(kleur(t.mist));lamptel=-1;achter();
  };
  B.maat=(w,h,rand)=>{W=w;H=h;r.setPixelRatio(dichtheid);r.setSize(w,h,false);V.richt(cam,w,h,rand);if(th)achter();};
  B.trager=()=>{if(dichtheid<=1)return false;dichtheid=Math.max(1,dichtheid-.5);r.setPixelRatio(dichtheid);r.setSize(W,H,false);return true;};
  B.teken=(f,t,schud)=>{
    for(const k in groep)groep[k].count=0;
    for(const d of SCHUIF.dingen){
      const g=groep[d.k==='prijs'?'p'+d.p:d.k];if(!g||g.count>=g.instanceMatrix.count)continue;
      p.set(d.px+(d.x-d.px)*f,d.py+(d.y-d.py)*f,d.pz+(d.z-d.pz)*f);q0.set(d.q0.x,d.q0.y,d.q0.z,d.q0.w);q1.set(d.q.x,d.q.y,d.q.z,d.q.w);q0.slerp(q1,f);
      g.setMatrixAt(g.count++,m.compose(p,q0,een));
    }
    for(const k in groep){groep[k].visible=groep[k].count>0;groep[k].instanceMatrix.needsUpdate=true;}
    S.duw.position.set(0,M.DUWH/2,SCHUIF.duw.z-SCHUIF.duw.v*SCHUIF.DT*(1-f)-1.5);S.muren.position.y=SCHUIF.muur.y;S.muren.visible=SCHUIF.muur.y>-1.2;
    const n=Math.floor(t*(B.feest?9:3));if(n!==lamptel){lamptel=n;for(let i=0;i<S.lampn;i++){const a=(i+n)%3===0;lk.setRGB(th.lamp[0]*(a?2.4:.5),th.lamp[1]*(a?2.4:.42),th.lamp[2]*(a?2.4:.36));S.lamp.setColorAt(i,lk);}S.lamp.instanceColor.needsUpdate=true;}
    S.g.position.set(schud?Math.sin(t*61)*schud*.09:0,schud?Math.sin(t*47)*schud*.06:0,0);
    r.render(s,cam);
  };
  B.scherm=(x,y,z)=>{p.set(x,y,z).project(cam);return{x:(p.x+1)/2*W,y:(1-p.y)/2*H};};
  B.camera=cam;B.r=r;return B;
};
// de camera: dezelfde stand als in licht.js (zie STAND in index.html)
V.richt=(cam,w,h,rand)=>{const q=STAND(w,h,rand);cam.fov=q.fov;cam.aspect=w/h;cam.position.set(q.p[0],q.p[1],q.p[2]);cam.lookAt(q.k[0],q.k[1],q.k[2]);cam.setViewOffset(w,h,0,q.dy,w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();};
return V;
})();
