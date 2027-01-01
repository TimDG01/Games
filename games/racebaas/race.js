// Racebaas: het racescherm (camera, auto's, knoppen, radio).
const cv=$('c'),ctx=cv.getContext('2d',{alpha:false}),veld=$('veld');
let state='start',R=null,T=null,W=0,H=0,dpr=1,ver=null,dicht=null,cam={x:500,y:500},ver_=null,kijk='dicht',volg=0,snel=1,vaart=TRAAG,klok=0,lamp=0,sprites={},effect=[],rest=0,druppels=[],kaartT=0,torenT=0,torenS='',eindT=0;
let zD=1,zV=1,verVak=[0,0,1,1],verDraai=false,miniBeeld=null;
const in3d=()=>typeof DRIE!=='undefined'&&DRIE.wil();   // het mooie 3D-beeld, of anders het beeld van bovenaf
function maten(){
  const r=veld.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));dpr=Math.min(window.devicePixelRatio||1,licht?1.5:2);
  const d3=in3d();cv.style.visibility=d3?'hidden':'';if(d3){cv.width=cv.height=1;dicht=ver=null;sprites={};return;}   // dan tekent drie.js
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);if(!T)return;
  zD=Math.max(45/AUTO,Math.min(W,H*1.6)/330);zoekVer(r);   // een auto is minstens 45 beeldpunten lang
  dicht=ver=null;sprites={};
}
// van ver: de baan zo groot mogelijk in het vak, weg van het kaartje, en een kwartslag gedraaid als dat veel scheelt
function zoekVer(r){
  veld.classList.add('overzicht');const k=$('hoek').getBoundingClientRect();veld.classList.toggle('overzicht',kijk==='ver');const kx=k.width?k.left-r.left-5:1e9,ky=k.bottom-r.top+5,ks=k.right-r.left+5,P=[];
  for(let i=0;i<T.N;i+=10)P.push([T.x[i],T.y[i],34]);for(let s=-250;s<=10;s+=20){const p=T.plek(T.LEN+s,T.zij*108);P.push([p.x,p.y,6]);}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y,m]of P){x0=Math.min(x0,x-m);y0=Math.min(y0,y-m);x1=Math.max(x1,x+m);y1=Math.max(y1,y+m);}
  const kans=[];
  for(const d of[0,1]){
    const b=d?y1-y0:x1-x0,h=d?x1-x0:y1-y0,top=22,max=Math.min((W-8)/b,(H-top-6)/h);let beste=null;
    for(let z=max,n=0;n<16&&!beste;z*=.975,n++){const sx=W-8-b*z,sy=H-top-6-h*z;let af=1e9;
      for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const X=4+sx*i/8,Y=top+sy*j/8;if(P.some(([x,y,m])=>{const u=X+(d?y1-y:x-x0)*z,v=Y+(d?x-x0:y-y0)*z,q=m*z;return u+q>kx&&u-q<ks&&v-q<ky;}))continue;const q=Math.abs(i-4)+Math.abs(j-4);if(q<af){af=q;beste=[z,X,Y];}}}
    kans.push(beste||[max*.8,(W-b*max*.8)/2,H-6-h*max*.8]);
  }
  verDraai=kans[1][0]>kans[0][0]*1.2;const[z,X,Y]=kans[verDraai?1:0];zV=z;
  verVak=verDraai?[x0-Y/z,y1+X/z-W/z,H/z,W/z]:[x0-X/z,y0-Y/z,W/z,H/z];
}
function lagen(){   // de camera dichtbij en die van ver hebben elk hun eigen schildering
  if(in3d())return;
  if(kijk==='dicht'){if(!dicht)dicht=maakTegels();}
  else if(!ver)ver=laag(T,verVak,zV*dpr,verDraai);
}
/* Dichtbij is de hele baan te groot voor één canvas. Daarom ligt ze er in tegels, die één voor één geschilderd worden, telkens de tegel die straks in beeld komt.
   Zolang een tegel er nog niet is, staat er een grove schildering van de hele baan onder: zo hapert het beeld nooit. */
const TEGEL=licht?320:512;
function maakTegels(){
  const z=zD*dpr,m=Math.max(cv.width,cv.height)/z*.5+40,vak=[-m,-m,T.b+m*2,T.h+m*2],u=Math.min(1,1600/Math.max(vak[2],vak[3]));
  return{T,z,m:TEGEL/z,vak,u,grof:laag(T,vak,u),t:{},n:0,max:Math.ceil((cv.width/TEGEL+2)*(cv.height/TEGEL+2))+(licht?26:40),bezig:0};
}
function tegel(i,j){   // schildert één tegel; de langst niet gebruikte wordt hergebruikt als er te veel zijn
  const d=dicht,k=i+','+j;let e=d.t[k];if(e){e.n=d.n;return e;}
  let oud=null,aantal=0;for(const q in d.t){aantal++;if(!oud||d.t[q].n<d.t[oud].n)oud=q;}
  let c;if(aantal>=d.max&&d.t[oud].n<d.n){c=d.t[oud].c;delete d.t[oud];}else c=doek(TEGEL,TEGEL);
  const g=c.getContext('2d',{alpha:false});g.setTransform(d.z,0,0,d.z,-i*TEGEL,-j*TEGEL);g.globalAlpha=1;g.globalCompositeOperation='source-over';schilder(g,T,[i*d.m,j*d.m,d.m,d.m],d.z);return d.t[k]={c,n:d.n};
}
function grond(g,ox,oy,snel,vol){   // ox en oy in wereldmaat, al op hele beeldpunten van de tegels gelegd
  const d=dicht,z=d.z,w=cv.width,h=cv.height,X=Math.round(ox*z),Y=Math.round(oy*z),mist=[];d.n++;
  for(let j=Math.floor(Y/TEGEL);j*TEGEL<Y+h;j++)for(let i=Math.floor(X/TEGEL);i*TEGEL<X+w;i++){const e=d.t[i+','+j];if(e)e.n=d.n;else mist.push([i,j]);}
  if(mist.length&&snel){while(mist.length)tegel(...mist.pop());}   // stilstaand beeld: alles meteen
  if(vol)g.clearRect(0,0,w,h);   // alles wordt toch overschilderd. Zo weet de browser dat hij het vorige beeld niet eerst hoeft over te nemen, en dat scheelt op een oude gsm
  if(mist.length){const e=mist.pop();tegel(e[0],e[1]);}
  if(mist.length){const u=d.u,a=(ox-d.vak[0])*u,b=(oy-d.vak[1])*u;g.fillStyle=sfeer(T).gras[0];g.fillRect(0,0,w,h);g.drawImage(d.grof,a,b,w/z*u,h/z*u,0,0,w,h);}
  for(let j=Math.floor(Y/TEGEL);j*TEGEL<Y+h;j++)for(let i=Math.floor(X/TEGEL);i*TEGEL<X+w;i++){const e=d.t[i+','+j];if(e)g.drawImage(e.c,i*TEGEL-X,j*TEGEL-Y);}
  return!mist.length;
}
function tegelVooruit(f){   // schildert alvast wat de auto straks tegenkomt, hoogstens één tegel per paar beelden
  const d=dicht;if(!f||(d.bezig=(d.bezig+1)%3))return;
  for(let s=0;s<cv.height/d.z+420;s+=60){const p=T.plek(f.s+s,0),w=cv.width/d.z/2,h=cv.height/d.z/2;for(const a of[0,-1,1])for(const b of[0,-1,1]){const i=Math.floor((p.x+a*w)/d.m),j=Math.floor((p.y+b*h)/d.m);if(!d.t[i+','+j]){tegel(i,j);return;}}}
}
let naamT=0,maatT=0;
const FIJN=licht?1:1.5;   // de auto's staan iets groter in het geheugen dan op het scherm, dan blijven ze scherp als ze draaien
const mistNu=a=>{const o=a.breuk;return o&&R.t>=o.t&&(o.uit||R.t<(o.tot||1e9))?o.deel:'';};   // welk stuk er op dit ogenblik van de auto af is
function sprite(a,z,stuur){   // auto, schaduw en licht, elk één keer getekend per maat; de voorwielen kennen vijf standen
  const mist=a==='sc'?'':mistNu(a),maat=Math.round(z*100),s=(a==='sc'?'sc':a.id+'|'+a.band+'|'+(stuur||0)+mist)+'|'+maat;if(sprites[s])return sprites[s];
  const L=AUTO*z*FIJN,nieuw=()=>{const c=doek(L*1.16,L*.56),g=c.getContext('2d');g.translate(c.width/2,c.height/2);g.scale(L/100,L/100);return[c,g];},sc=a==='sc'?'sc':'auto';
  const[c,g]=nieuw();
  if(a==='sc')tekenSafety(g);
  else tekenAuto(g,teamLak(a.team),{band:SOORT[a.band].kleur,helm:ALLES[a.code]?ALLES[a.code].h:HELMEN[(a.team*2+a.j)%HELMEN.length],fijn:z>3,cam:a.j?'#ffe14a':'#14161c',stuur:(stuur||0)*.15,mist,kant:a.breuk?a.breuk.wk:1});
  const sd='schaduw|'+sc+maat,sl='licht|'+maat;
  if(!sprites[sd]){const[d,q]=nieuw();if(!licht){q.shadowColor='rgba(0,0,0,.55)';q.shadowBlur=L*.03;q.shadowOffsetX=4000;q.translate(-4000/(L/100),0);}q.fillStyle=licht?'rgba(0,0,0,.4)':'#000';if(a==='sc'){safetyPad(q);q.fill();}else schaduwAuto(q);sprites[sd]=d;}
  if(!licht&&!sprites[sl]){const[d,q]=nieuw();lichtLaag(q);sprites[sl]=d;}
  return sprites[s]={c,d:sprites[sd],l:sc==='auto'?sprites[sl]:null};
}
const HELMEN=[['#ffffff','#1f6fc4','#c00',0],['#1a1c24','#ffe14a','#c00',0],['#ffe14a','#c8141e','#111',0],['#ffffff','#111','#ffe14a',0],['#ff8a3c','#ffffff','#111',0],['#12b5a6','#ffffff','#111',0],['#ff5da2','#ffffff','#111',0],['#9fd8ff','#14213d','#fff',0],['#c8141e','#ffffff','#111',0],['#7c3aed','#ffe14a','#111',0],['#ffffff','#1b8f4d','#111',0],['#ffd21e','#14213d','#111',0]];
const EFF={};
function eff(k){   // één zacht wolkje, gloed of streep per kleur, vooraf getekend
  if(EFF[k])return EFF[k];const streep=k==='streep',c=doek(streep?128:64,streep?24:64),g=c.getContext('2d');
  if(streep){for(let i=0;i<3;i++){const h=[24,13,5][i];g.fillStyle=licht?'rgba(168,96,255,.35)':verloopG(g,0,0,128,0,['rgba(140,60,255,0)',['rgba(150,80,255,.4)','rgba(196,140,255,.6)','rgba(255,240,255,.95)'][i]]);g.beginPath();g.moveTo(128,12-h/2);g.lineTo(128,12+h/2);g.lineTo(i*18,12);g.fill();}}
  else if(licht){g.fillStyle='rgba('+k+',.7)';g.beginPath();g.arc(32,32,28,0,TAU);g.fill();}
  else{const v=g.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'rgba('+k+',1)');v.addColorStop(.45,'rgba('+k+',.55)');v.addColorStop(1,'rgba('+k+',0)');g.fillStyle=v;g.fillRect(0,0,64,64);}
  return EFF[k]=c;
}
const autoMaat=()=>kijk==='dicht'?1:Math.max(1.2,(W>700?26:21)/(AUTO*zV));   // van ver zijn de auto's groter dan echt, anders zie je ze niet
const pof=(x,y,vx,vy,d,m,k,a,onder)=>{if(effect.length<(licht?40:130))effect.push({x,y,vx,vy,t:0,d,m,k,a,onder});};
function teken(dt){
  if(!T)return;if(!dt||(maatT=(maatT+1)%20)===0){if(Math.abs(veld.clientWidth-W)>1||Math.abs(veld.clientHeight-H)>1)maten();}   // de rijen ernaast kunnen van maat veranderen
  if(in3d()&&R&&DRIE.teken(dt))return;
  const g=ctx,D=kijk==='dicht';lagen();
  const f=R&&gevolgd();let z,ox,oy,sx,sy;const dr=!D&&verDraai?Math.PI/2:0;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.imageSmoothingEnabled=true;
  if(D){
    z=zD*dpr;if(f){const u=f.inpit?1:0;f.zicht=f.zicht===undefined||ver_!==f?u:f.zicht+(u-f.zicht)*(1-Math.exp(-dt*4));}const p=T.plek(f?f.s+f.v*.2:0,0);if(f&&f.zicht>.01){const q=plekVan(T,f);p.x+=(q.x-p.x)*f.zicht;p.y+=(q.y-p.y)*f.zicht;}const w=cv.width/z,h=cv.height/z,sprong=ver_!==f;
    const k=ver_===f?1-Math.exp(-dt*5):1;ver_=f;cam.x+=(p.x-cam.x)*k;cam.y+=(p.y-cam.y)*k;
    ox=Math.round((cam.x-w/2)*z)/z;oy=Math.round((cam.y-h/2)*z)/z;   // op hele beeldpunten: scherper en sneller
    if(grond(g,ox,oy,sprong&&!dt,true)&&dt)tegelVooruit(f);
  }else{z=zV*dpr;g.drawImage(ver,0,0);ox=verVak[0];oy=verVak[1];}
  if(!R)return;
  if(dr){const e=(verVak[1]+verVak[3])*z;sx=(x,y)=>e-y*z;sy=(x)=>(x-ox)*z;}else{sx=x=>(x-ox)*z;sy=(x,y)=>(y-oy)*z;}
  const m=autoMaat(),F=sfeer(T),rijdt=state==='race'||state==='film';
  if(R.nat>.03)natteBaan(g,sx,sy,z,D);
  // auto's, achterste eerst
  const lijst=R.volg.slice().reverse(),cw=cv.width,ch=cv.height;
  const leg=(c,X,Y,co,si,k)=>{g.setTransform(co*k,si*k,-si*k,co*k,X,Y);g.drawImage(c,-c.width/2,-c.height/2);};
  const zet=(b,p,stuur)=>{const X=sx(p.x,p.y),Y=sy(p.x,p.y);if(X<-90||Y<-90||X>cw+90||Y>ch+90)return null;
    const s=sprite(b,z*m,stuur),h=kl(z*m*2,1.2,7),a=p.a+dr,co=Math.cos(a),si=Math.sin(a),k=1/FIJN;leg(s.d,X+h,Y+h*1.3,co,si,k);leg(s.c,X,Y,co,si,k);
    if(s.l){const l=lichtKracht(a);g.globalAlpha=Math.abs(l);const e=l<0?-k:k;g.setTransform(co*k,si*k,-si*e,co*e,X,Y);g.drawImage(s.l,-s.l.width/2,-s.l.height/2);g.globalAlpha=1;}
    g.setTransform(1,0,0,1,0,0);return[X,Y,co,si];};
  // iets op de auto leggen, in de maat van de tekening van de auto (100 lang)
  const opAuto=(q,c,x,y,w,h,a)=>{const e=z*m*AUTO/100;g.setTransform(q[2],q[3],-q[3],q[2],q[0],q[1]);g.globalAlpha=a;g.drawImage(c,(x-w/2)*e,(y-h/2)*e,w*e,h*e);g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);};
  const ploeg2=(q,a)=>{   // het pitteam van boven gezien: wie draagt welk wiel, zie pitFase
    const e=z*m*AUTO/100,f=pitFase(a),t=ploegLak(a.team);g.setTransform(q[2]*e,q[3]*e,-q[3]*e,q[2]*e,q[0],q[1]);
    const man=(x,y)=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+1.5,y+2,6,0,TAU);g.fill();g.fillStyle=t[0];g.strokeStyle='#10131c';g.lineWidth=2;g.beginPath();g.arc(x,y,5.4,0,TAU);g.fill();g.stroke();g.fillStyle=t[1];g.beginPath();g.arc(x,y,2.3,0,TAU);g.fill();},
      wiel=(x,y,b,t)=>{const k=b==='H'?'#a3a9b8':(SOORT[b]||SOORT.M).kleur;if(!t){g.fillStyle='#14161c';g.fillRect(x-7,y-4.2,14,8.4);g.fillStyle=k;g.fillRect(x-5,y-1.5,10,3);return;}   // t: hoe plat het wiel ligt, dan zie je de gekleurde band en de velg
        const h=smal2(4.2,8,t),o=(r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,8*r,h*r,0,0,TAU);g.fill();};o(1,'#14161c');o(.86,k);o(.62,'#14161c');o(.5,'#dfe3ea');o(.17,'#5b606c');},smal2=(a,b,t)=>a+(b-a)*t;
    for(let i=0;i<4;i++){const x=i<2?31:-33.5,s=i%2?-1:1,r=i<2?1:-1,l=f.los(i),n=f.aan(i),l1=kl(l*2,0,1),l2=kl(l*2-1,0,1),n1=kl(n*2,0,1),n2=kl(n*2-1,0,1),wx=x-r*19*l2,wy=s*(15+11*l1),nx=x+r*19*(1-n1),ny=s*(15+11*(1-n2));
      if(l>0){if(n<1){g.fillStyle='#6b7080';g.fillRect(x-7,s*15-4.2,14,8.4);}wiel(wx,wy,a.band,l1);}if(n<1||f.u<1)wiel(nx,ny,a.pit,1-n2);man(wx-r*(1-l1)*9,wy+s*11);man(nx+r*n2*9,ny+s*11);man(x,s*(l>0&&n<1?41:29));}
    man(63,2);man(-63,-2);g.setTransform(1,0,0,1,0,0);};
  const wolk=onder=>{let vonk=0;for(const e of effect){if(!!e.onder!==onder)continue;const k=e.t/e.d,X=sx(e.x,e.y),Y=sy(e.x,e.y),r=e.m*(.5+k)*z*(D?1.25:1.5);if(X<-r||Y<-r||X>cw+r||Y>ch+r)continue;if(e.vonk){vonk=1;continue;}g.globalAlpha=e.a*(1-k);g.drawImage(eff(e.k),X-r,Y-r,r*2,r*2);}g.globalAlpha=1;
    if(vonk){g.strokeStyle='#ffd27a';g.lineWidth=1.2*dpr;g.lineCap='round';g.beginPath();for(const e of effect)if(e.vonk&&!e.onder!==onder){const X=sx(e.x,e.y),Y=sy(e.x,e.y),q=(1-e.t/e.d)*.05;g.moveTo(X,Y);g.lineTo(sx(e.x-e.vx*q,e.y-e.vy*q),sy(e.x-e.vx*q,e.y-e.vy*q));}g.stroke();g.lineCap='butt';}};
  const labels=[],vakken=[];wolk(true);
  // waar de baan zichzelf kruist, rijden de auto's op het onderste stuk onder de brug door
  const onder=a=>{if(!T.kruis||a.uit)return false;const d=((a.s-T.kruis[0])%T.LEN+T.LEN*1.5)%T.LEN-T.LEN/2;return Math.abs(d)<60;};
  const brug=()=>{const s=T.kruis[1],b=T.breed/2+4,p=[T.plek(s-44,b),T.plek(s+44,b),T.plek(s+44,-b),T.plek(s-44,-b)];g.save();g.beginPath();p.forEach(q=>g.lineTo(sx(q.x,q.y),sy(q.x,q.y)));g.clip();
    if(D)grond(g,ox,oy);else g.drawImage(ver,0,0);g.restore();};
  let brugNodig=false;if(T.kruis){lijst.sort((a,b)=>onder(b)-onder(a));brugNodig=onder(lijst[0]);}
  if(!inStad(T))for(const o of R.ongelukken||[])if(D&&(o.w||o.na)&&o.w!==GRINDMUUR&&(!o.weg||R.t<o.weg)){   // de vangrail waar hij tegen botst: van boven staat die anders niet op de baan getekend
    const k=o.vk||o.kant;g.lineJoin='round';for(const[c,w]of[['rgba(0,0,0,.3)',3.4],['#c3c8d2',1.9]]){g.strokeStyle=c;g.lineWidth=w*z;g.beginPath();for(let e=-90;e<=170;e+=10){const p=T.plek(o.s+e,k*((o.w||o.na)+1.2));g.lineTo(sx(p.x,p.y),sy(p.x,p.y));}g.stroke();}}
  for(const a of lijst){
    if(brugNodig&&!onder(a)){brug();brugNodig=false;}
    const ong=a.breuk&&R.t>=a.breuk.t?a.breuk:null;if(ong&&ong.weg&&R.t>=ong.weg)continue;   // het wrak is weggehaald
    const i=T.i(a.s),weg=zwenkt(T,a),p=plekVan(T,a,weg);   // een fout: even wijd de bocht uit, enkel voor het oog
    if(a.hoek===undefined)a.hoek=0;const st=kl((a.lat-(a.vlat===undefined?a.lat:a.vlat))*60*(dt?.016/dt:0)*.006,a.inpit?-.5:-.22,a.inpit?.5:.22);a.vlat=a.lat;a.hoek+=(st-a.hoek)*Math.min(1,dt*8);
    if(dt){const r=((a.vv===undefined?a.v:a.vv)-a.v)/dt;a.remt=(a.remt||0)+((r>120&&!a.uit?1:0)-(a.remt||0))*Math.min(1,dt*12);a.vv=a.v;}
    p.a-=a.hoek;if(a.spin>0)p.a+=Math.sin(a.spin*8.4)*.9;p.a+=ongHoek(R,a);
    if(rijdt&&dt){const c=Math.cos(p.a),s=Math.sin(p.a),ax=p.x-c*11,ay=p.y-s*11,w=()=>(rnd()-.5)*22;
      if(R.nat>.25&&a.v>120&&!a.uit&&rnd()<(licht?.25:.8))pof(ax-c*4+w()*.2,ay-s*4+w()*.2,-c*22+w(),-s*22+w(),.6,6+rnd()*6,'222,233,247',.34*R.nat,1);
      if(a.spin>0||slipt(R,a)){const gr=F.grind&&Math.abs(a.lat+weg)>T.breed/2-3;if(rnd()<(licht?.35:.85))pof(p.x+w()*.3,p.y+w()*.3,w(),w(),gr?1.1:.9,gr?10:8,gr?'214,190,140':'232,232,236',gr?.7:.5);}
      else if(R.t<1.5&&a.v>10&&a.v<190&&rnd()<.3)pof(ax+w()*.2,ay+w()*.2,w()*.6,w()*.6,.8,6,'232,232,236',.3,1);   // slippende wielen bij de start
      if(!licht&&F.nacht&&D&&a.v>360&&!R.nat&&!a.inpit&&rnd()<.07)for(let n=0;n<5;n++)effect.push({x:ax,y:ay,vx:c*a.v*.45-c*rnd()*90+w()*1.6,vy:s*a.v*.45-s*rnd()*90+w()*1.6,t:0,d:.2+rnd()*.25,m:2,vonk:1,onder:1});
      if(ong&&ong.uit&&a.v>25){const gr=F.grind&&Math.abs(a.lat)>T.breed/2;pof(p.x+w()*.4,p.y+w()*.4,w(),w(),gr?1.5:1,gr?12:9,gr?'214,190,140':'232,232,236',gr?.7:.5);if(!licht)for(let n=0;n<3;n++)effect.push({x:p.x+c*8,y:p.y+s*8,vx:w()*7,vy:w()*7,t:0,d:.2+rnd()*.3,m:2,vonk:1});}
      if(ong&&!licht&&R.t-ong.t<.14)for(let n=0;n<4;n++)effect.push({x:p.x+c*9,y:p.y+s*9,vx:w()*7,vy:w()*7,t:0,d:.2+rnd()*.3,m:2,vonk:1});
      if(a.uit&&R.sc&&rnd()<.16)pof(p.x,p.y,8+rnd()*10,-12-rnd()*12,1.6,9,'70,70,75',.5);}
    if(!D&&a.mij){const X=sx(p.x,p.y),Y=sy(p.x,p.y);g.fillStyle='rgba(255,214,150,.38)';g.strokeStyle='#ffb347';g.lineWidth=2*dpr;g.beginPath();g.arc(X,Y,14*dpr,0,TAU);g.fill();g.stroke();}   // eigen auto's in een oranje cirkel
    const q=zet(a,p,a.uit?0:Math.round(kl(T.K[i]*26-a.hoek*.6,-.3,.3)/.15));if(q&&(a.mij||(D&&!a.uit&&state!=='lampen')))if(!(D&&a.stop))labels.push([a,q]);
    if(!q)continue;if(a.stop>0)ploeg2(q,a);
    if(a.modusAan>0)opAuto(q,eff('streep'),-92,0,86,D?20:26,Math.min(1,a.modusAan*2)*(licht?.8:.75+.25*Math.sin(klok*30+a.id)));
    if(D&&!licht&&!a.uit){if(R.nat>.3&&(klok*4+a.id*.3)%1<.55||a.inpit&&klok*3%1<.5)opAuto(q,eff('255,48,32'),-52,0,26,26,.95);else if(a.remt>.25)opAuto(q,eff('255,48,32'),-52,0,17,17,a.remt*.9);}
  }
  if(brugNodig)brug();
  for(const o of R.ongelukken||[]){const t=R.t-o.t;if(t<0||R.t>(o.weg||(o.uit?1e9:o.t+T.T*.8)))continue;const k=vulLak(teamLak(o.a.team)),e=z*m*AUTO/100;   // rondvliegende stukken, zie brokStand
    for(const b of brokken(T,o)){if(b.soort==='scherf'&&!D)continue;const q=brokStand(b,t),X=sx(q.x,q.y),Y=sy(q.x,q.y);if(X<-60||Y<-60||X>cw+60||Y>ch+60)continue;const h=q.h-(b.soort==='wiel'?1:0),h1=e*(1+Math.max(0,h)*.03),c=Math.cos(q.a+dr),s=Math.sin(q.a+dr);
      g.fillStyle='rgba(0,0,0,.35)';g.setTransform(e,0,0,e,X+h*z*.7+e*1.5,Y+h*z*.9+e*2);g.beginPath();g.arc(0,0,b.soort==='scherf'?b.m*2.4:b.soort==='wiel'?6:11,0,TAU);g.fill();
      const plat=b.soort==='voor'||b.soort==='achter'?Math.max(.25,Math.abs(Math.cos(q.kip))):1;g.setTransform(c*h1*plat,s*h1*plat,-s*h1,c*h1,X,Y);tekenBrok(g,b,k,o.a.band==='H'?'#a3a9b8':SOORT[o.a.band].kleur,q.om);}
    g.setTransform(1,0,0,1,0,0);}
  if(R.sc){const p=T.plek(R.sc.s,T.L[T.i(R.sc.s)]*.5),q=zet('sc',p);if(q){const k=klok*2.6%1,b=k<.5?-5:5;opAuto(q,eff('255,176,0'),-6,b,k%.25<.16?70:30,k%.25<.16?70:30,.8);}}
  wolk(false);
  // naamplaatjes
  g.textAlign='center';g.textBaseline='middle';
  // jouw auto's altijd, van de anderen enkel de dichtste; die keuze verandert hoogstens twee keer per seconde
  const mid=labels.filter(e=>e[0].mij).map(e=>e[0].pos),bij=a=>(a.pos===1&&!D?0:Math.min(...mid.map(p=>Math.abs(p-a.pos)).concat(99)))-(a.naamT?.5:0);
  if((naamT-=dt||0)<=0||!dt){naamT=.5;const an=labels.filter(e=>!e[0].mij).sort((a,b)=>bij(a[0])-bij(b[0]));an.forEach((e,i)=>{e[2]=i<(W<430?5:8);});labels.forEach(e=>{e[0].naamT=!!e[2];});}
  for(const[a,q]of labels.reverse().filter(e=>e[0].mij||e[0].naamT).sort((a,b)=>(b[0].mij?1:0)-(a[0].mij?1:0)||a[0].id-b[0].id)){const mij=a.mij,h=(mij?17:13)*dpr,t=mij?a.pos+' '+a.code:a.code;g.font='700 '+(mij?12:9.5)*dpr+'px Outfit,sans-serif';const w=g.measureText(t).width+(mij?9:26)*dpr,x=kl(q[0],w/2+3,cw-w/2-3),y=q[1]-(D?24:25)*dpr;
    if(vakken.some(v=>Math.abs(v[0]-x)<(v[2]+w)/2+2&&Math.abs(v[1]-y)<(v[3]+h)/2+1)){if(!mij)continue;}vakken.push([x,y,w,h]);
    g.fillStyle=mij?'#ffb347':'rgba(10,13,22,.78)';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,4*dpr);g.fill();if(mij){g.beginPath();g.moveTo(q[0]-4*dpr,y+h/2-1);g.lineTo(q[0]+4*dpr,y+h/2-1);g.lineTo(q[0],y+h/2+5*dpr);g.fill();}
    else{g.fillStyle=TEAMS[a.team].a;g.fillRect(x-w/2+4*dpr,y-3.5*dpr,2.5*dpr,7*dpr);}
    if(!mij)for(const[k,b]of[['#a3aac6',3.4],[SOORT[a.band].kleur,2]]){g.strokeStyle=k;g.lineWidth=b*dpr;g.beginPath();g.arc(x+w/2-7*dpr,y,2.8*dpr,0,TAU);g.stroke();}g.fillStyle=mij?'#141008':'#fff';g.fillText(t,x-(mij?0:2.5*dpr),y+.5*dpr);if(a.blauw)vlagje(g,x+w/2-4*dpr,y-h/2+2*dpr,(mij?15:13)*dpr);}
  // regen
  if(R.regen>.05){g.fillStyle='rgba(18,28,54,'+.26*R.regen+')';g.fillRect(0,0,cw,ch);g.strokeStyle='rgba(205,222,250,.42)';g.lineWidth=1.1*dpr;g.beginPath();const n=Math.round((licht?26:90)*R.regen);
    for(let i=0;i<n;i++){const x=rnd()*cw*1.1,y=rnd()*ch,l=(12+rnd()*16)*dpr;g.moveTo(x,y);g.lineTo(x-l*.28,y+l);}g.stroke();}
}
function vlagje(g,x,y,m){   // een wapperende blauwe vlag bij het naamplaatje van wie gedubbeld wordt; x en y: de voet van de stok, m: de maat
  const w=i=>Math.sin(klok*9-i*1.5)*m*.07*i;g.lineCap='round';g.lineWidth=m*.17;g.strokeStyle='#0a0d16';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-m*1.5);g.stroke();g.lineWidth=m*.09;g.strokeStyle='#eef1f8';g.stroke();g.lineCap='butt';
  g.beginPath();g.moveTo(x,y-m*1.5);for(let i=1;i<=4;i++)g.lineTo(x+m*.3*i,y-m*1.5+w(i));for(let i=4;i>=0;i--)g.lineTo(x+m*.3*i,y-m*.68+w(i));g.closePath();g.fillStyle='#1f7bff';g.fill();g.lineWidth=m*.08;g.strokeStyle='#fff';g.stroke();
}
function natteBaan(g,sx,sy,z,D){   // een donkere glans over het asfalt, enkel over het stuk dat in beeld is
  const stap=D?4:8,rand=40*z,w=cv.width,h=cv.height,stuk=[];let nu=null;
  for(let i=0;i<=T.N;i+=stap){const j=i%T.N,x=T.x[j],y=T.y[j],X=sx(x,y),Y=sy(x,y);if(X>-rand&&Y>-rand&&X<w+rand&&Y<h+rand){if(!nu)stuk.push(nu={s:i*T.ds,p:[]});nu.p.push(X,Y);}else nu=null;}
  if(!stuk.length)return;const pad=q=>{for(let i=0;i<q.p.length;i+=2)if(i)g.lineTo(q.p[i],q.p[i+1]);else g.moveTo(q.p[0],q.p[1]);};
  g.lineJoin='round';g.lineCap='butt';g.strokeStyle='rgba(20,34,62,'+.42*R.nat+')';g.lineWidth=T.breed*z;g.beginPath();stuk.forEach(pad);g.stroke();if(licht)return;
  for(const[b,a,d]of[[5,.15,[26,60,8,44]],[2.4,.2,[12,95,30,70]]]){g.strokeStyle='rgba(200,222,248,'+a*R.nat+')';g.lineWidth=b*z;g.setLineDash(d.map(v=>v*z));for(const q of stuk){g.lineDashOffset=q.s*z+b*9*z;g.beginPath();pad(q);g.stroke();}}
  g.setLineDash([]);g.lineDashOffset=0;
}
function tekenMini(){
  const c=$('cam').firstChild,g=c.getContext('2d');if(!miniBeeld||miniBeeld.T!==T){const q=doek(184,184);miniBeeld={T,c:q,z:plattegrond(q,T,'#e9edf6',4)};}
  g.clearRect(0,0,184,184);g.drawImage(miniBeeld.c,0,0);const{z,ox,oy}=miniBeeld.z;
  const stip=(x,y,r,k,rand,d)=>{g.fillStyle=k;g.strokeStyle=rand;g.lineWidth=d;g.beginPath();g.arc(ox+x*z,oy+y*z,r,0,TAU);g.fill();g.stroke();};
  for(const mij of[false,true])for(const a of R.volg.slice().reverse()){if(!!a.mij!==mij)continue;const p=a.inpit?plekVan(T,a):T.plek(a.s,0);if(a.uit){if(R.sc&&!(a.breuk&&R.t<a.breuk.t))stip(p.x,p.y,5,'#ff3b30','#fff',2);continue;}stip(p.x,p.y,mij?9.5:6,mij?'#ffb347':TEAMS[a.team].a,mij?'#141008':'rgba(0,0,0,.75)',mij?3.5:2);}
  if(R.sc){const p=T.plek(R.sc.s,0);stip(p.x,p.y,6.5,'#ffffff','#ff8a00',4);}
}

/* ---------- de kaarten van de twee rijders ---------- */
const kaarten_=[0,1].map(i=>{
  const d=document.createElement('div');d.className='kaart';
  d.innerHTML='<div class="kop"><canvas width="68" height="68"></canvas><div><span></span><small></small></div><b></b></div>'+
    '<div class="meters"><div class="band"></div><div class="staven"><div class="staafnaam"><span>Banden</span><span class="bp"></span></div><div class="staaf b"><i></i></div><div class="staafnaam"><span>Krachtbron</span><span class="kp"></span></div><div class="staaf k"><i></i></div></div></div>'+
    '<div class="tempo"><button class="t0">Sparen</button><button class="t1">Gewoon</button><button class="t2">Vol gas</button></div>'+
    '<div class="acties"><button class="inh"><span>Inhaal&shy;modus</span><i></i></button><button class="pit">Pitstop</button></div><div class="ktijden"><b></b><div><i></i><i></i><i></i></div></div><button class="nog">Nog een ronde</button><div class="kies" hidden></div>';
  $('kaarten').appendChild(d);const q=s=>d.querySelector(s);
  const e={d,naam:q('.kop span'),gat:q('.kop small'),pos:q('.kop b'),helm:q('.kop canvas'),band:q('.band'),bp:q('.bp'),b:q('.staaf.b i'),k:q('.staaf.k i'),kp:q('.kp'),t:d.querySelectorAll('.tempo button'),inh:q('.inh'),inht:q('.inh span'),inhb:q('.inh i'),pit:q('.pit'),kies:q('.kies'),kt:q('.ktijden b'),sec:d.querySelectorAll('.ktijden i'),nog:q('.nog')};
  q('.kop').onclick=()=>{const a=R&&R.cars[i];if(a&&a.uit&&!R.kwali||volg===i&&kijk==='dicht')return;volg=i;kijk='dicht';KLANK.tik();kaartT=0;};
  e.t.forEach((b,j)=>b.onclick=()=>{const a=R&&R.cars[i];if(!a||a.fin)return;if(j===2&&a.kracht<.04){radio(a,'Even wachten, mijn krachtbron is nog leeg.');return;}a.mode=j;a.hand=R.t+T.T*1.2;KLANK.tik();kaartT=0;});
  e.inh.onclick=()=>{const a=R&&R.cars[i];if(!a||a.fin||a.uit)return;if(gebruikModus(R,a))telStoot(a);else if(!a.modusAan&&!a.inpit)radio(a,waaromNiet(R,a));kaartT=0;};
  const kiesBand=klaar=>{   // de vijf banden over het kaartje heen
    e.kies.innerHTML='';const a=R.cars[i],moet=!R.kwali&&moetNogPitten(R,a);for(const b of BANDEN){const k=document.createElement('button');k.innerHTML=bandHtml(b)+'<span>'+(SOORT[b].kort||SOORT[b].naam)+(moet&&a.soorten[b]?'<small>telt niet</small>':'')+'</span>';k.setAttribute('aria-label',SOORT[b].naam+(moet&&a.soorten[b]?', telt niet als verplichte stop':''));k.onclick=()=>{klaar(b);e.kies.hidden=true;KLANK.tik();kaartT=0;};e.kies.appendChild(k);}
    const w=document.createElement('button');w.className='weg';w.textContent='Toch niet';w.onclick=()=>{e.kies.hidden=true;};e.kies.appendChild(w);e.kies.hidden=false;};
  e.pit.onclick=()=>{const a=R&&R.cars[i];if(!a||a.inpit||a.fin||a.uit)return;KLANK.tik();if(a.pit){a.pit=null;a.nietPit=R.t+T.T;kaartT=0;return;}if(!kanPit(R,a)){radio(a,a.ronde>=R.ronden?'Dit is de laatste ronde, ik rij door.':'Te laat, ik ben de pits al voorbij. Ik rij door.');return;}kiesBand(b=>{a.pit=b;});};
  e.nog.onclick=()=>{const a=R&&R.cars[i];if(!a||!R.kwali||!magNogEens(R,a))return;KLANK.tik();kiesBand(b=>{if(nogEens(R,a,b)){volg=i;kijk='dicht';}});};
  return e;
});
function zetUit(e,uit){   // uitgevallen: de kaart wordt grijs met OUT erover (stijl.css) en de knoppen doen niets meer
  if(e.uit===uit)return;e.uit=uit;e.d.classList.toggle('uit',uit);[e.t[0],e.t[1],e.t[2],e.inh,e.pit].forEach(b=>{b.disabled=uit;});if(uit)e.kies.hidden=true;
}
const telStoot=a=>{a.stootTel=a.stootNr;KLANK.modus();doel('modus',1);};
const gatT=v=>v>=60?'':v.toFixed(1).replace('.',',')+' s';
function zet(e,k,v){if(e[k]!==v)e[k]=v;}
const kwTijd=t=>rondetijd(t),secTijd=t=>(t*5.4).toFixed(1).replace('.',',');
const natTekst=()=>R.nat>.65?'Nat':'Vochtig';
function kwaliBij(){   // de kaarten tijdens de kwalificatie: tijd, sectoren en nog eens proberen
  const K=R.kwali;R.cars.slice(0,2).forEach((a,i)=>{const e=kaarten_[i];
    e.d.classList.toggle('volg',i===volg&&kijk==='dicht');zet(e.naam,'textContent',a.naam.split(' ')[0]);zet(e.pos,'textContent',a.kbest||a.af?'P'+a.pos:'–');e.d.classList.toggle('af',!!a.af);
    zet(e.gat,'textContent',a.af?'Uit in Q'+a.af:a.fase===2?'Rijdt zijn ronde':a.fase===1?'Neemt aanloop':a.kbest?'Beste '+kwTijd(a.kbest):'Vertrekt zo');
    zet(e.kt,'textContent',a.fase===2?kwTijd(a.rt):a.fase===3?kwTijd(a.laatste):'–:––,–––');
    e.sec.forEach((q,n)=>{const c=a.sec[n];zet(q,'textContent',c?secTijd(c.t):'S'+(n+1));zet(q,'className',c?c.k:a.fase===2&&a.sec.length===n?'nu':'');});
    e.t.forEach((b,j)=>b.classList.toggle('aan',a.mode===j));
    const mag=magNogEens(R,a);e.nog.disabled=!mag;zet(e.nog,'textContent',a.af?'Afgevallen':mag?'Nog een ronde':a.ks?'Klaar voor vertrek':a.fase<3?(a.run>1?'Tweede poging':'Eerste poging'):a.run>1?'Klaar':inGevaar(R,a)?'Geen tijd meer':K.deel<3?'Voorlopig door':'Klaar');if(!mag&&!e.kies.hidden)e.kies.hidden=true;
  });
  const over=Math.max(0,K.duur-R.t)/(TRAAG_K);zet($('ronde'),'textContent','Q'+K.deel+(over>0&&!K.tussen?' · '+Math.ceil(over)+' s':' klaar'));zetWeer(R.nat>.18?natTekst():'Droog',R.nat>.65?'stort':R.nat>.18?'regen':'zon');kijkBij();$('vlag').hidden=true;snelheidBij();
  // het tijdenbord: de besten, de laatste die nog door mag, en jouw rijders
  tussenBij();const grens=DOOR[K.deel],l=R.volg.filter(a=>a.kbest&&!a.af&&(a.pos<(grens?2:4)||a.pos===grens||a.mij)),t=$('tijden');t.className='';let h='';l.forEach((a,n)=>{h+='<div class="'+(a.mij?'mij':'')+(grens&&a.pos>grens?' gevaar':'')+(n&&l[n-1].pos<a.pos-1?' sprong':'')+'"><i style="background:'+(a.mij?lak().a:TEAMS[a.team].a)+'"></i><em>'+a.pos+'</em><span>'+a.code+'</span><b>'+(n?'+'+((a.kbest-l[0].kbest)*5.4).toFixed(3).replace('.',','):kwTijd(a.kbest))+'</b></div>';});if(t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h;}t.hidden=!l.length||!!K.tussen;
}
function tussenBij(){   // na Q1 en Q2: wie valt er af?
  const K=R.kwali,t=$('tussen'),aan=K.tussen>0;if(t.hidden===!aan)return;t.hidden=!aan;if(!aan)return;
  const mij=R.cars.slice(0,2),af=mij.filter(a=>a.af),nieuw=af.filter(a=>a.af===K.deel);t.innerHTML='<h2>Q'+K.deel+' is klaar</h2><p></p><small>Afgevallen</small><div class="lijst"></div>';
  t.children[1].textContent=!af.length?'Je rijders mogen allebei naar Q'+(K.deel+1)+'!':af.length===2?'Je rijders liggen eruit.':af[0].naam.split(' ')[0]+' ligt eruit'+(nieuw.length?'':' sinds Q'+af[0].af)+', '+mij.find(a=>!a.af).naam.split(' ')[0]+' gaat naar Q'+(K.deel+1)+'.';
  K.weg.forEach(a=>t.lastChild.appendChild(naamRij(a.sl,a.pos,bandRing(a.band))));(nieuw.length?KLANK.fout:KLANK.fin)();
}
function snelBij(){   // de balk met versnellen, automatisch en naar het einde
  const k=!!(R&&R.kwali),auto=!!(R&&R.auto&&(R.auto[0]||R.auto[1]));document.querySelectorAll('#tempoknop button').forEach((b,i)=>b.classList.toggle('aan',snel===[1,2,4][i]));
  $('auto').hidden=k;const w=k?['Rustig','Gewoon','Alles']:['Sparen','Gewoon','Vol gas'];kaarten_.forEach(e=>e.t.forEach((b,i)=>zet(b,'textContent',w[i])));$('auto').classList.toggle('aan',auto);zet($('auto'),'textContent',auto?'Team regelt het zelf':'Automatisch');zet($('einde'),'textContent',k?'Overslaan':'Naar het einde');$('spel').classList.toggle('kwali',k);$('spel').classList.toggle('vanzelf',auto&&!k);
}
const TRAAG_K=1.1;   // de kwalificatie loopt iets vlotter dan de race, anders duurt ze te lang
let autoAan=false;   // de knop Automatisch; wie versnelt, krijgt het er vanzelf bij
function zetSnel(n){snel=n;vaart=(R&&R.kwali?TRAAG_K:TRAAG)*snel;if(R){const a=R.kwali?snel>1:autoAan||snel>1;R.auto=[a,a];
    if(R.kwali&&a)R.cars.slice(0,2).forEach(q=>{if(magNogEens(R,q))nogEens(R,q);});
    if(!a)for(const q of R.cars.slice(0,2))q.stopNa=undefined;}snelBij();}
function plichtTekst(a){   // op de knop Pitstop: hoe staat het met de verplichte stop? Een stop met dezelfde soort band telt niet
  if(a.fin||a.uit||R.sprint||R.natStart)return'';if(Object.keys(a.soorten).length>1)return'<small>✓ gedaan</small>';if(!pitPlicht(R))return'<small>hoeft niet</small>';
  return'<small class="moet">'+(!kanPit(R,a)?'+'+STRAF+' s straf':a.stops?'andere soort':'verplicht')+'</small>';
}
function kaartBij(){
  if(R.kwali)return kwaliBij();
  R.cars.slice(0,2).forEach((a,i)=>{const e=kaarten_[i];
    zetUit(e,!!a.uit);e.d.classList.toggle('volg',a===gevolgd()&&kijk==='dicht');zet(e.naam,'textContent',a.naam.split(' ')[0]);zet(e.pos,'textContent',a.uit?'':'P'+a.pos);
    const na=R.volg[a.pos],voor=a.voor;zet(e.gat,'textContent',a.uit?(a.breuk&&a.breuk.uit?'Ongeluk':'Pech')+', ronde '+Math.max(1,a.ronde):a.fin?'Gefinisht':a.inpit?'In de pits':a.blauw?'Blauwe vlag':a.lap!==undefined&&a.lap!==null?'Dubbelt '+R.cars[a.lap].code:a.pos===1?(na&&!na.uit?'Voorsprong '+gatT((a.s-na.s)/280):'Op kop'):voor?'Op '+voor.code+': '+gatT(a.gat):'');
    if(e.soort!==a.band){e.soort=a.band;e.band.style.cssText=bandStijl(a.band);}const o=1-a.slijt;e.b.style.transform='scaleX('+o.toFixed(3)+')';e.b.style.background=o>.5?'#4fd06a':o>.25?'#f0c63a':'#ff4a3a';zet(e.bp,'textContent',Math.round(o*100)+'%');
    e.k.style.transform='scaleX('+a.kracht.toFixed(3)+')';e.t.forEach((b,j)=>b.classList.toggle('aan',a.mode===j));
    const rl=a.bf.rem&&!a.fin&&a.kracht<1&&(a.remt||R.sc);if(rl)e.laadt=klok;zet(e.kp,'textContent',e.laadt&&klok-e.laadt<.35?'⚡':'');
    const sn=a.bf.id==='snelstart'&&a.ronde>1;zet(e.inht,'textContent',sn?BATTERIJFUNCTIES.gewoon.knop:a.bf.knop);e.inh.classList.toggle('twee',a.bf.stoten>1);e.inh.classList.toggle('vlug',a.bf.volg>1&&a.modus<1&&!a.modusAan&&a.gat<1&&!R.sc);
    const kan=magModus(R,a);e.inh.classList.toggle('kan',kan);e.inh.classList.toggle('bezig',a.modusAan>0);e.inhb.style.transform='scaleX('+(a.modusAan>0?Math.min(1,a.modusAan/a.md):a.modus).toFixed(3)+')';
    e.pit.classList.toggle('aan',!!a.pit||!!a.inpit);zet(e.pit,'innerHTML',a.inpit?(a.stop>0?(a.stop/TRAAG).toFixed(1).replace('.',',')+' s':'In de pits'):a.pit?'Pit: '+(SOORT[a.pit].kort||SOORT[a.pit].naam)+' ✕'+(moetNogPitten(R,a)&&a.soorten[a.pit]?'<small class="nee">telt niet</small>':''):'Pitstop'+plichtTekst(a));if((a.inpit||a.fin)&&!e.kies.hidden)e.kies.hidden=true;
  });
  const r=Math.min(R.ronden,Math.max(1,R.volg[0].ronde));zet($('ronde'),'textContent','Ronde '+r+'/'+R.ronden);
  const k=R.buien.find(b=>b[0]>R.t&&b.gemeld);if(R.regen>.65)zetWeer('Stortbui','stort');else if(R.regen>.12)zetWeer('Motregen','regen');else if(R.nat>.18)zetWeer(natTekst(),'wolk');else if(k)zetWeer('Regen komt','druppel');else zetWeer('Droog','zon');kijkBij();
  $('vlag').hidden=!R.sc;snelheidBij();rondenBij();
}
function rondenBij(){   // het bord met de rondetijden van je eigen rijders en de snelste ronde van de race, vanaf het einde van ronde 1
  const l=R.cars.slice(0,2).filter(a=>a.laatste),s=R.snelste,t=$('tijden');t.className='ronden';t.hidden=!l.length;if(!l.length)return;
  let h='<div class="bordkop"><b>Laatste</b><b>Beste</b></div>';
  l.forEach(a=>{const k=s&&s.a===a&&s.t===a.laatste?'paars':a.best===a.laatste?'groen':'';h+='<div><i style="background:'+lak().a+'"></i><span>'+a.code+'</span><b class="'+k+'">'+rondetijd(a.laatste)+'</b><b>'+(a.best?rondetijd(a.best):'–')+'</b></div>';});
  if(s)h+='<div class="snelst"><i style="background:'+(s.a.mij?lak().a:TEAMS[s.a.team].a)+'"></i><span>Snelste: '+s.a.code+'</span><b>'+rondetijd(s.t)+'</b></div>';
  if(t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h;}
}
function kijkBij(){   // de knoppen naast het kaartje
  const ver=kijk==='ver',alle=B.tags!=='mijn';veld.classList.toggle('overzicht',ver);
  zet($('kijkknop').lastChild,'textContent',ver?'Dichtbij':'Hele baan');zet($('tagknop').lastChild,'textContent',alle?'Alle namen':'Mijn auto’s');$('tagknop').classList.toggle('uit',!alle);
}
const NAKLAP=2.4;   // zo lang blijft het beeld bij een auto die net gecrasht is
// wie staat er in beeld? Valt hij weg, dan een van je eigen auto's
function gevolgd(){const a=R.cars[volg];return!a.uit||a.breuk&&R.t<a.breuk.t+NAKLAP?a:volg<2?R.cars[1-volg]:R.cars[0].uit?R.cars[1]:R.cars[0];}
function kiesAuto(a){if(!a||a.uit||a.af)return;volg=R.cars.indexOf(a);kijk='dicht';KLANK.tik();kaartT=torenT=0;if(state!=='race'){kaartBij();torenBij();teken(0);}}
function snelheidBij(){   // de teller: hoe snel rijdt de auto die je volgt? In echte km/u, zie snelheid.js
  const a=gevolgd(),e=$('teller');e.classList.toggle('mij',!!a.mij);zet(e.children[0],'textContent',a.code);zet(e.children[1],'textContent',String(kmu(R,a)));}
$('toren').onclick=ev=>{if(!R||state!=='race'&&state!=='lampen')return;let d=ev.target;while(d&&d.parentNode!==$('toren'))d=d.parentNode;if(d)kiesAuto(R.volg[Array.prototype.indexOf.call(d.parentNode.children,d)]);};
function torenBij(){   // alle 24 rijders: van links naar rechts, rij per rij (gekanteld: twee kolommen)
  const k=!!R.kwali,s=R.volg.map(a=>a.code+(k?(a.kbest?'t':'')+a.af+a.band+R.kwali.deel:a.band+(a.uit?'x':'')+(a.inpit?'p':''))).join()+gevolgd().id;if(s===torenS)return;torenS=s;const t=$('toren'),n=R.volg.length;
  if(t.children.length!==n)t.innerHTML='<div><i></i><em></em><span></span><s></s></div>'.repeat(n);
  R.volg.forEach((a,i)=>{const d=t.children[i];d.className=(a.mij?'mij':'')+(k?a.af?' uit':DOOR[R.kwali.deel]&&a.pos>DOOR[R.kwali.deel]?' gevaar':'':a.uit?' uit':a.inpit?' pits':'')+(a===gevolgd()?' gevolgd':'');d.children[0].style.background=a.team?TEAMS[a.team].a:lak().a;d.children[1].textContent=i+1;d.children[2].textContent=a.code;d.children[3].style.borderColor=SOORT[a.band].kleur;d.children[3].style.visibility=k&&!a.kbest||a.inpit?'hidden':'visible';});
}
function radio(a,t,lang){
  const d=document.createElement('div');if(a){const b=document.createElement('b');b.textContent=a.code;d.appendChild(b);d.style.borderColor=a.mij?'#ffb347':TEAMS[a.team].a;}else d.style.borderColor='#ffd21e';d.appendChild(document.createTextNode(t));
  const q=$('radio');q.appendChild(d);while(q.children.length>2)q.removeChild(q.firstChild);setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d);},lang||4500);
}
const NIEUWKLANK={pech:'fout',klap:'klap',sc:'sc',regen:'regen',weer:'radio',groen:'radio',maat:'modus',schild:'radio',leeg:'radio',band:'radio',fout:'fout',pit:'radio',fin:'fin',tijd:'inhaal',blauw:'radio'};
function nieuws(){
  let uitleg=null;
  while(R.nieuws.length){const n=R.nieuws.shift();if(n.a&&!n.a.mij&&n.soort!=='pech'&&n.soort!=='klap')continue;if(!(n.soort==='sc'&&uitleg))radio(n.a,n.t,n.soort==='pit'?6500:0);const k=NIEUWKLANK[n.soort];if(k)KLANK[k]();if(n.soort==='sc')uitleg='safetycar';if(n.soort==='regen')uitleg='regenbanden';}
  if(uitleg==='safetycar'&&klapNa()){klapUitleg=true;uitleg=null;}   // eerst de herhaling, dan pas de uitleg
  if(uitleg&&SITE_UITLEG([uitleg],()=>{if(state==='uitleg')state='race';},{tel:true}))state='uitleg';
}

/* ---------- een ongeluk nog eens bekijken ----------
   Vliegt er iemand af, of verliest een van je eigen auto's een vleugel, dan staat de race even stil en speelt Film (hoogtepunten.js) het ongeluk vertraagd af. Met een tik ga je verder. */
let klapUitleg=false;
const HERHAALNA=2.2;   // zoveel racetellen na de klap, dan is alles uitgegleden
const klapAan=()=>{try{return localStorage.getItem('racebaas-klapkijk')!=='0';}catch(e){return true;}};
const klapKnop=()=>{$('klapkijk').textContent='Herhaling bij een ongeluk: '+(klapAan()?'aan':'uit');$('klapkijk').setAttribute('aria-pressed',klapAan());};
$('klapkijk').onclick=()=>{try{localStorage.setItem('racebaas-klapkijk',klapAan()?'0':'1');}catch(e){}KLANK.tik();klapKnop();};klapKnop();
const klapNa=()=>klapAan()&&!R.kwali&&!R.klaar?(R.ongelukken||[]).find(o=>!o.getoond&&(o.uit||o.a.mij)):null;   // het ongeluk dat nog getoond moet worden
function klapBij(){
  const o=klapNa();if(!o){if(klapUitleg){klapUitleg=false;if(SITE_UITLEG(['safetycar'],()=>{if(state==='uitleg')state='race';},{tel:true}))state='uitleg';}return;}
  if(R.t<o.t+HERHAALNA)return;o.getoond=1;
  Film.herhaal({a:o.a,b:o.raakt||undefined,raakt:o.raakt,t:o.t,van:o.t-1.8,tot:o.t+HERHAALNA,deel:o.deel,uit:o.uit,ronde:o.ronde,onder:o.onder,titel:o.a.naam+(o.uit?' crasht!':' raakt schade op!')},()=>{vorig=performance.now();kaartT=torenT=0;kijkBij();});
}

/* ---------- meekijken bij een pitstop ----------
   Stopt een eigen auto, dan gaat het beeld vanzelf naar hem toe en daarna terug. Enkel op gewone snelheid, en niet als je zelf iets anders kiest. */
let pitKijk=null,pitNa=null;
const pitAan=()=>{try{return localStorage.getItem('racebaas-pitkijk')!=='0';}catch(e){return true;}};
const pitKnop=()=>{$('pitkijk').textContent='Pitstops volgen: '+(pitAan()?'aan':'uit');$('pitkijk').setAttribute('aria-pressed',pitAan());};
$('pitkijk').onclick=()=>{try{localStorage.setItem('racebaas-pitkijk',pitAan()?'0':'1');}catch(e){}KLANK.tik();pitKnop();};pitKnop();
function pitBij(dt){
  const k=$('pitklok');if(R.kwali){k.hidden=true;return;}
  const wissel=(v,w)=>{volg=v;kijk=w;kaartT=torenT=0;kijkBij();};
  for(const j of[0,1]){const a=R.cars[j];if(a.stop>0&&!a.klonk){a.klonk=1;KLANK.pit();}if(!a.inpit)a.klonk=a.weggekeken=0;}
  if(pitKijk){const a=R.cars[pitKijk.j];if(volg!==pitKijk.j||kijk!=='dicht'){a.weggekeken=1;pitKijk=null;}else if(!a.inpit||a.gestopt&&a.vak<.1){const p=pitKijk;pitKijk=null;wissel(p.volg,p.kijk);}}
  if(!pitKijk&&snel===1&&pitAan())for(const j of[0,1]){const a=R.cars[j];if(!a.inpit||a.gestopt||a.wacht||a.weggekeken||!a.doel||a.doel-a.s>50||volg===j&&kijk==='dicht')continue;pitKijk={j,volg,kijk};wissel(j,'dicht');break;}
  const f=gevolgd();if(f.stop>0)pitNa={a:f,t:1.5};else if(pitNa&&(pitNa.a!==f||(pitNa.t-=dt)<0))pitNa=null;
  k.hidden=!pitNa||kijk!=='dicht';if(k.hidden)return;
  const t=f.stop>0?f.stopt-f.stop/TRAAG:f.stopt,kn=k.children;zet(kn[0],'textContent','Pitstop '+f.code);zet(kn[1],'textContent',Math.max(0,t).toFixed(1).replace('.',','));k.classList.toggle('klaar',!f.stop);
  const kl_=(SOORT[f.stop>0?f.pit:f.band]||SOORT.M).kleur;if(k.kl!==kl_)k.style.borderBottomColor=k.kl=kl_;
}

/* ---------- verloop ---------- */
function beginKwali(o,klaar){   // o: zie maakKwali; klaar(R) krijgt de uitslag
  if(window.Showroom)Showroom.weg();
  T=o.baan;R=maakKwali(o);R.naKwali=klaar;schermKlaar();document.querySelectorAll('.overlay').forEach(e=>e.hidden=true);$('hub').hidden=true;$('lampen').hidden=true;
  lagen();teken(0);state='race';if(SITE_UITLEG(['kwalificatie','afvallen'],()=>{state='race';}))state='uitleg';
}
function schermKlaar(){   // het racescherm klaarzetten voor R
  $('tussen').hidden=true;$('tijden').hidden=true;$('reken').hidden=true;zetSnel(1);maten();SFEERACHTER(T);volg=0;kijk='dicht';pitKijk=pitNa=null;$('pitklok').hidden=true;ver_=null;effect=[];lamp=0;klok=0;rest=0;eindT=0;torenS='';miniBeeld=null;$('radio').innerHTML='';
  kaarten_.forEach((e,i)=>{const h=e.helm.getContext('2d');h.clearRect(0,0,68,68);tekenHelm(h,68,ALLES[R.cars[i].code].h);e.kies.hidden=true;e.laadt=0;e.d.classList.remove('af');zetUit(e,false);});
  R.volg.forEach((a,i)=>a.pos=i+1);kaartBij();torenBij();tekenMini();
}
function beginRace(o){   // o: zie maakRace
  if(window.Showroom)Showroom.weg();
  T=o.baan;R=maakRace(o);Film.begin(R);schermKlaar();document.querySelectorAll('.overlay').forEach(e=>e.hidden=true);$('hub').hidden=true;$('lampen').hidden=false;document.querySelectorAll('#lampen i').forEach(i=>i.className='');
  lagen();teken(0);state='lampen';
  if(SITE_UITLEG(['tempo','pitstop','inhaalmodus','versnellen'],()=>{state='lampen';}))state='uitleg';
}
function SFEERACHTER(T){veld.style.background=sfeer(T).gras[0];}
function lampen(dt){
  const v=Math.floor(lamp);lamp+=dt*1.25;const n=Math.floor(lamp);if(n!==v&&n<=5){document.querySelectorAll('#lampen i')[n-1].className='aan';KLANK.lamp();}
  if(lamp>5.9+(R.t0||(R.t0=rnd()*.9))){$('lampen').hidden=true;state='race';KLANK.weg();}
}
let vorig=0;
function beeld(t){
  requestAnimationFrame(beeld);const dt=Math.min(.05,(t-vorig)/1000||0);vorig=t;
  if(state==='lampen'){lampen(dt);teken(dt);return;}
  if(state==='film'){Film.beeld(dt);return;}
  if(state!=='race')return;
  klok+=dt;rest+=dt*vaart;const st=1/60;while(rest>=st){if(R.kwali)stapKwali(R,st);else stap(R,st);rest-=st;}
  for(const a of R.cars)if(a.mij){if(a.ingehaald>(a.geteld||0)){KLANK.inhaal();a.geteld=a.ingehaald;}if(a.stootNr!==a.stootTel)telStoot(a);}
  for(const e of effect){e.t+=dt*vaart;e.x+=e.vx*dt;e.y+=e.vy*dt;}effect=effect.filter(e=>e.t<e.d);
  nieuws();if(state==='race')klapBij();if(state!=='race')return;pitBij(dt);teken(dt);
  if((kaartT-=dt)<=0){kaartT=.12;kaartBij();tekenMini();if(!R.kwali&&!$('tijden').hidden&&state==='race'&&!R.klaar&&SITE_UITLEG(['rondetijden'],()=>{if(state==='uitleg')state='race';},{tel:true}))state='uitleg';}if((torenT-=dt)<=0){torenT=.4;torenBij();}
  if(R.kwali){if(R.klaar&&(eindT+=dt)>1.4)eindeKwali();return;}
  if(R.klaar||R.cars[0].fin&&R.cars[1].fin){eindT+=dt;if(eindT>2.2){R.auto=[true,true];if(!R.klaar)for(let i=0;i<9000&&!R.klaar;i++)stap(R,1/30);R.nieuws=[];state='over';kaartBij();naRace();}}
}
$('cam').onclick=$('kijkknop').onclick=()=>{if(!R)return;kijk=kijk==='dicht'?'ver':'dicht';KLANK.tik();ver_=null;kaartT=0;kijkBij();if(state!=='race')teken(0);};
$('tagknop').onclick=()=>{B.tags=B.tags==='mijn'?'alle':'mijn';KLANK.tik();bewaar();kijkBij();if(R&&state!=='race')teken(0);};
cv.addEventListener('click',()=>$('cam').onclick());
function eindeKwali(){R.nieuws=[];state='over';kaartBij();torenBij();const f=R.naKwali;if(f)f(R);}
[1,2,4].forEach((n,i)=>{$('tempoknop').children[i].onclick=()=>{if(!R||state!=='race')return;const was=!!(R.auto&&R.auto[0]);KLANK.tik();zetSnel(n);if(!R.kwali&&!was&&R.auto[0])radio(null,'Het team regelt nu zelf de pitstops, de banden en het tempo.');if(was&&!R.auto[0]&&!R.kwali)radio(null,'Je beslist weer zelf.');kaartT=0;};});
$('auto').onclick=()=>{if(!R||R.kwali||state!=='race')return;KLANK.tik();const aan=!(R.auto&&R.auto[0]);autoAan=aan;if(!aan&&snel>1)snel=1;zetSnel(snel);radio(null,aan?'Het team regelt nu zelf de pitstops, de banden en het tempo.':'Je beslist weer zelf.');kaartT=0;};
$('einde').onclick=()=>{   // de rest uitrekenen, in stukjes zodat het scherm niet vastloopt
  if(!R||state!=='race')return;KLANK.tik();
  if(R.kwali){rekenKwali(R);$('tussen').hidden=true;eindeKwali();return;}
  const Q=R;state='reken';$('reken').hidden=false;$('radio').innerHTML='';R.auto=[true,true];
  (function deel(){if(R!==Q||state!=='reken'){$('reken').hidden=true;return;}const t=performance.now();let n=0;while(!R.klaar&&performance.now()-t<30&&n<4000){stap(R,1/30);n++;}
    $('reken').firstChild.style.width=Math.min(100,Math.max(0,R.volg[0].s)/(R.ronden*T.LEN)*100)+'%';if(!R.klaar){setTimeout(deel,0);return;}
    for(const a of R.cars.slice(0,2)){const n=(a.stootNr||0)-(a.stootTel||0);if(n>0)doel('modus',n);}
    $('reken').hidden=true;R.nieuws=[];state='over';kaartBij();torenBij();teken(0);naRace();})();
};
function pauzeer(){   // het menu: tijdens het rijden staat de race stil, tussen de races is het een gewoon menu
  if(state!=='race'&&state!=='lampen'&&state!=='hub')return;const hub=state==='hub',kw=!!(R&&R.kwali);pauzeer.van=state;state='pauze';
  $('menukop').textContent=hub?'Menu':'Pauze';$('menutekst').textContent=hub?'Je spel wordt vanzelf bewaard.':'Ga je nu weg, dan telt deze '+(kw?'kwalificatie':'race')+' niet. Je rijdt ze later opnieuw.';
  $('stoppen').hidden=hub;$('stoppen').textContent=kw?'Kwalificatie stoppen':'Race opgeven';$('paused').hidden=false;
}
$('menuknop').onclick=()=>{KLANK.tik();pauzeer();};
$('racemenu').onclick=e=>{if(state==='start')return;e.preventDefault();pauzeer();};   // het pijltje gaat enkel op het startscherm meteen naar alle games
$('pauze').onclick=pauzeer;$('verder').onclick=()=>{$('paused').hidden=true;state=pauzeer.van;vorig=performance.now();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state!=='hub')pauzeer();});
addEventListener('resize',()=>{maten();if(R&&state!=='start'&&!veld.hidden)teken(0);if(window.hubMaat)hubMaat();});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'){if(state==='pauze')$('verder').onclick();else if($('vel').hidden)pauzeer();}});
