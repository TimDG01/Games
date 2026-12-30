// Racebaas: het kleurenscherm. Je auto staat in het midden in de studio en je kiest zelf de kleuren, het patroon en de afwerking van de lak.
// Verf.open(houder,klaar): vult houder (of het hele scherm) en roept klaar(true) na Klaar en klaar(false) na Terug. Verf.sluit() ruimt op.
window.Verf=(()=>{
'use strict';
const VAKKEN=['#f4f5f7','#b9c0cc','#4a505c','#14161c','#d3141f','#7d0f22','#ff5a1f','#ff9a1f','#ffd21e','#a6d92b','#168a4a','#13b8a6','#38b6ff','#1f4fd8','#6a2be0','#ff5da2'];
const SOORTEN=[['a','Hoofdkleur','Hoofd'],['b','Tweede kleur','Tweede'],['c','Accent','Accent'],['p','Patroon','Patroon'],['g','Afwerking','Lak']];
const HELMSOORTEN=[['a','Hoofdkleur','Hoofd'],['b','Tweede kleur','Tweede'],['c','Accent','Accent'],['v','Vizierrand','Vizier'],['p','Patroon','Patroon']];   // voor een helm: geen afwerking, wel de strook boven het vizier
const CSS=`
.verf{position:absolute;top:0;right:0;bottom:0;left:0;z-index:70;display:flex;flex-direction:column;background:#07090f;color:#f4f0e6;font-family:var(--body);touch-action:none;overflow:hidden}
.verf button{font-family:var(--body);font-weight:700;border:0;cursor:pointer;color:inherit;padding:0;margin:0}
.verf .podium{flex:1;min-height:0;min-width:0;position:relative;overflow:hidden}
.verf .podium canvas{display:block}.verf .doek2{position:absolute;top:0;left:0;width:100%;height:100%}
.verf .titel{position:absolute;top:0;left:0;right:0;text-align:center;font:400 19px/1.2 var(--display);padding-top:14px;padding-top:calc(env(safe-area-inset-top,0px) + 14px);pointer-events:none;z-index:2}
.verf .titel small{display:block;font:600 13px/1.4 var(--body);color:#aeb6d0}
.verf .paneel{flex:none;background:#151b30;padding:9px 12px 10px;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 10px);border-radius:16px 16px 0 0;z-index:2}
.verf .tabjes{display:flex;background:#0a0e1b;border-radius:10px;padding:3px}
.verf .tabjes button{flex:1 1 auto;padding:0 2px;min-width:0;height:36px;background:none;border-radius:8px;font-size:13px;color:#aab2cd;display:flex;align-items:center;justify-content:center}
.verf .tabjes button.aan{background:#2c3760;color:#fff}
.verf .tabjes i{width:12px;height:12px;border-radius:50%;margin-right:5px;flex:none;border:1px solid rgba(255,255,255,.35)}
.verf .kern{height:166px;padding-top:9px;position:relative}
.verf .vakken{display:flex;flex-wrap:wrap;margin:0 -3px}
.verf .vakken button{width:12.5%;height:38px;background:none;padding:3px;border-radius:10px}
.verf .vakken i{display:block;height:100%;border-radius:8px;border:2px solid rgba(255,255,255,.12)}
.verf .vakken button.aan i{border-color:#fff}
.mooi .verf .vakken i{box-shadow:inset 0 7px 9px -4px rgba(255,255,255,.55),inset 0 -5px 7px -3px rgba(0,0,0,.45)}
.verf .balk{position:relative;height:36px;margin-top:4px;touch-action:none;cursor:pointer}
.verf .balk span{position:absolute;top:10px;left:0;right:0;height:16px;border-radius:8px;border:1px solid rgba(255,255,255,.2)}
.verf .balk b{position:absolute;top:3px;width:30px;height:30px;margin-left:-15px;border-radius:50%;border:4px solid #fff;pointer-events:none}
.mooi .verf .balk b{box-shadow:0 2px 6px rgba(0,0,0,.6)}
.verf .rijtje{display:flex;flex-wrap:wrap;margin:0 -3px}
.verf .rijtje button{width:20%;height:78px;padding:3px;background:none}
.verf .rijtje button>div{height:100%;border-radius:10px;background:#222b48;border:2px solid transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11.5px;line-height:1.1;overflow:hidden}
.verf .rijtje button.aan>div{border-color:var(--accent);background:#303c66}
.verf .rijtje canvas{width:58px;height:27px;margin-bottom:5px;display:block}
.verf .rijtje.vier button{width:25%;height:156px;font-size:13px}.verf .rijtje.vier button>div{font-size:13px}
.verf .bol{width:56px;height:56px;border-radius:50%;margin-bottom:9px}
.verf .onder{display:flex;margin-top:9px}
.verf .onder button{flex:1;height:46px;border-radius:10px;background:#2b3558;font-size:15px}
.verf .onder button+button{margin-left:8px}
.verf .onder .ok{background:var(--accent);color:#141008;font:400 17px/1 var(--display);flex:1.25}
.verf .glans{position:absolute;top:0;bottom:0;left:-40%;width:30%;pointer-events:none;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.28),rgba(255,255,255,0));opacity:0}
.verf .glans.loopt{animation:verfglans .8s ease-out}
@keyframes verfglans{0%{left:-40%;opacity:1}90%{opacity:1}100%{left:110%;opacity:0}}
.verf.breed{flex-direction:row}
.verf.breed .paneel{width:47%;max-width:430px;border-radius:0;display:flex;flex-direction:column;justify-content:center;padding:8px 12px;padding-right:calc(env(safe-area-inset-right,0px) + 12px)}
.verf.laag .kern{height:154px;padding-top:6px}.verf.laag .vakken button{height:34px}.verf.laag .balk{margin-top:2px}
.verf.laag .rijtje button{height:72px}.verf.laag .rijtje.vier button{height:140px}.verf.laag .onder button{height:42px}
.verf.smal .tabjes button{font-size:12px}.verf.smal .tabjes i{width:10px;height:10px;margin-right:3px}.verf.smal.breed .tabjes button{font-size:11.5px}.verf.smal.breed .tabjes i{width:8px;height:8px;margin-right:2px}.verf.smal .rijtje canvas{width:48px;height:22px}.verf.smal .rijtje button>div{font-size:10.5px}
.verf.smal .paneel{padding-left:8px;padding-right:8px}.verf.smal .onder button{font-size:14px}.verf.smal .onder .ok{font-size:15px}.verf.smal .bol{width:44px;height:44px}
`;
let H=null;   // de rijder van wie je de helm kleurt, of null voor de auto
const rijtje_=()=>{const h=[L.a,L.b,L.c,L.p,L.v];h.code=H.code;return h;};
let d=null,L=null,tab='a',klaarFn=null,stop=null,hoek=-.35,lus=0,grofT=0,kleuren=null,doek2=null;
/* ---------- kleuren rekenen: tint 0 tot 360, verzadiging en helderheid 0 tot 1 ---------- */
const naarHsl=x=>{const n=parseInt(x.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,ma=Math.max(r,g,b),mi=Math.min(r,g,b),l=(ma+mi)/2,q=ma-mi;if(!q)return[0,0,l];const s=q/(1-Math.abs(2*l-1)),h=ma===r?(g-b)/q%6:ma===g?(b-r)/q+2:(r-g)/q+4;return[(h*60+360)%360,s,l];};
const naarHex=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};return'#'+f(0)+f(8)+f(4);};
const maak=(html,k)=>{const e=document.createElement('div');if(k)e.className=k;e.innerHTML=html;return e;};
const in3=()=>doek2===null;
function toon(grof){   // de auto in de nieuwe lak
  if(in3()&&H)Helm3.verf(rijtje_(),grof);else if(in3())Showroom.verf(Object.assign({},L),grof);else{plat();if(!grof&&!licht){const g=d.querySelector('.glans');g.classList.remove('loopt');void g.offsetWidth;g.classList.add('loopt');}}
}
function zacht(){   // tijdens het schuiven hoogstens tien keer per seconde
  if(grofT)return;grofT=setTimeout(()=>{grofT=0;if(d)toon(true);},in3()?100:30);}
function klik(){KLANK.tik();}
/* ---------- zonder 3D: een grote tekening van bovenaf ---------- */
function plat(){
  if(!doek2)return;const p=d.querySelector('.podium'),w=p.clientWidth,h=p.clientHeight,k=Math.min(window.devicePixelRatio||1,licht?1.5:2);if(!w||!h)return;const W_=Math.round(w*k),H_=Math.round(h*k);if(doek2.width!==W_||doek2.height!==H_){doek2.width=W_;doek2.height=H_;}
  const g=doek2.getContext('2d'),kop=46*k,m=H_-kop,c=Math.abs(Math.cos(hoek)),s=Math.abs(Math.sin(hoek)),z=Math.min(W_*.92/(104*c+38*s),m*.9/(104*s+38*c));g.setTransform(1,0,0,1,0,0);
  if(licht){g.fillStyle='#1a2240';g.fillRect(0,0,W_,H_);}else{const v=g.createRadialGradient(W_/2,kop+m/2,10,W_/2,kop+m/2,Math.max(W_,H_)*.62);v.addColorStop(0,'#59617a');v.addColorStop(.45,'#272d40');v.addColorStop(1,'#07090f');g.fillStyle=v;g.fillRect(0,0,W_,H_);}
  if(H){const n=Math.min(W_*.8,m*.94);g.translate((W_-n)/2,kop+(m-n)/2);helmTekening(g,n,rijtje_());return;}
  g.translate(W_/2,kop+m/2);const x=ALLES[B.stoel[0]]||RIJDERS[0];g.save();g.translate(5*k,7*k);g.rotate(hoek);g.scale(z,z);g.fillStyle='rgba(0,0,0,.45)';schaduwAuto(g);g.restore();
  g.rotate(hoek);g.scale(z,z);tekenAuto(g,L,{helm:x.h,fijn:true,band:SOORT.Z.kleur,nr:nummer(x.id),a:hoek});
}
function draaien(p){   // met de vinger draaien, enkel nodig zonder 3D
  let v=null;p.addEventListener('pointerdown',e=>{v={id:e.pointerId,x:e.clientX};try{p.setPointerCapture(e.pointerId);}catch(q){}});
  p.addEventListener('pointermove',e=>{if(!v||v.id!==e.pointerId)return;hoek+=(e.clientX-v.x)*.01;v.x=e.clientX;if(!lus)lus=requestAnimationFrame(()=>{lus=0;if(d)plat();});});
  for(const n of['pointerup','pointercancel'])p.addEventListener(n,()=>{v=null;});
}
/* ---------- het paneel ---------- */
function tabjes(){
  const t=d.querySelector('.tabjes'),smal=d.classList.contains('smal')||d.classList.contains('breed')||d.clientWidth<480;t.innerHTML='';
  for(const[k,naam,kort]of H?HELMSOORTEN:SOORTEN){const b=document.createElement('button');if('abcv'.indexOf(k)>=0){const i=document.createElement('i');i.style.background=L[k];b.appendChild(i);}b.appendChild(document.createTextNode(smal?kort:naam));b.setAttribute('aria-label',naam);b.className=k===tab?'aan':'';b.onclick=()=>{tab=k;klik();bouw();};t.appendChild(b);}
}
function balk(naam,waarde,achter,fn){   // een schuifbalk van 0 tot 1
  const e=maak('<span></span><b></b>','balk'),s=e.firstChild,k=e.lastChild;e.setAttribute('role','slider');e.setAttribute('aria-label',naam);let v=null;
  const zet=w=>{k.style.left='calc(15px + (100% - 30px)*'+w.toFixed(4)+')';e.setAttribute('aria-valuenow',Math.round(w*100));};
  const lees=ev=>{const r=e.getBoundingClientRect(),w=Math.max(0,Math.min(1,(ev.clientX-r.left-15)/(r.width-30)));zet(w);fn(w,false);};
  e.addEventListener('pointerdown',ev=>{ev.stopPropagation();v=ev.pointerId;try{e.setPointerCapture(v);}catch(q){}lees(ev);});e.addEventListener('pointermove',ev=>{if(v===ev.pointerId)lees(ev);});
  for(const n of['pointerup','pointercancel'])e.addEventListener(n,ev=>{if(v!==ev.pointerId)return;v=null;fn(null,true);});
  zet(waarde);e.zet=zet;e.kleur=(a,b)=>{s.style.background=a;k.style.background=b;};e.kleur(achter,'#fff');return e;
}
function bouw(){
  tabjes();const q=d.querySelector('.kern');q.innerHTML='';
  if(tab==='p'){
    const r=maak('','rijtje');(H?HELMPATRONEN:PATRONEN).forEach((naam,i)=>{const b=document.createElement('button'),c=H?doek(120,120):doek(174,81),g=c.getContext('2d');b.innerHTML='<div></div>';if(H){c.style.width=c.style.height='46px';c.style.marginBottom='2px';const h=rijtje_();h[3]=i;helmTekening(g,120,h);}else{g.translate(87,40);g.scale(1.65,1.65);tekenAuto(g,Object.assign({},L,{p:i}),{band:SOORT.Z.kleur,helm:['#fff','#222','#c00',0],a:0});}b.firstChild.appendChild(c);b.firstChild.appendChild(document.createTextNode(naam));b.className=L.p===i?'aan':'';
      b.onclick=()=>{L.p=i;klik();Array.from(r.children).forEach((e,j)=>{e.className=j===i?'aan':'';});toon();};r.appendChild(b);});q.appendChild(r);return;}
  if(tab==='g'){
    const r=maak('','rijtje vier'),a=L.a,l=tint(a,.55),don=tint(a,-.6);Object.keys(AFWERKING).forEach(id=>{const b=document.createElement('button');b.innerHTML='<div><i class="bol"></i></div>';const o=b.querySelector('i');o.style.background=licht?a:{glans:'radial-gradient(circle at 34% 26%,#fff 0,rgba(255,255,255,0) 17%),radial-gradient(circle at 40% 34%,'+l+','+a+' 42%,'+don+')',metaal:'linear-gradient(150deg,'+l+' 8%,'+a+' 34%,'+don+' 52%,'+a+' 66%,'+l+' 88%)',mat:'radial-gradient(circle at 38% 30%,'+tint(a,.12)+','+a+' 45%,'+tint(a,-.42)+')',chroom:'radial-gradient(circle at 34% 26%,#fff 0,rgba(255,255,255,0) 18%),linear-gradient(140deg,#8ee8ff,'+a+' 34%,#ff9be8 60%,'+a+' 76%,#ffe9a0)'}[id];
      b.firstChild.appendChild(document.createTextNode(AFWERKING[id]));b.className=L.g===id?'aan':'';b.onclick=()=>{L.g=id;klik();Array.from(r.children).forEach(e=>{e.className=e===b?'aan':'';});toon();};r.appendChild(b);});q.appendChild(r);return;}
  // een kleur: de vakken en de twee balken
  const h=kleuren[tab]=kleuren[tab]||naarHsl(L[tab]),r=maak('','vakken'),HEL=[.05,.97];let T1,H1;
  const merk=()=>{Array.from(r.children).forEach((e,i)=>{e.className=VAKKEN[i]===L[tab]?'aan':'';});const i=d.querySelectorAll('.tabjes i')['abcv'.indexOf(tab)];if(i)i.style.background=L[tab];
    const s=h[1]<.06?0:h[1];T1.kleur('linear-gradient(90deg,'+[0,60,120,180,240,300,360].map(x=>'hsl('+x+',90%,52%)').join()+')',naarHex(h[0],.9,.52));H1.kleur('linear-gradient(90deg,'+naarHex(h[0],s,.05)+','+naarHex(h[0],s,.5)+','+naarHex(h[0],s,.97)+')',L[tab]);};
  const vrij=()=>{L[tab]=naarHex(h[0],h[1],h[2]);merk();};
  T1=balk('Tint',h[0]/360,'',(w,af)=>{if(af){toon();return;}h[0]=w*359.9;if(h[1]<.3)h[1]=.85;if(h[2]>.9||h[2]<.12){h[2]=.5;H1.zet((h[2]-HEL[0])/(HEL[1]-HEL[0]));}vrij();zacht();});
  H1=balk('Helderheid',Math.max(0,Math.min(1,(h[2]-HEL[0])/(HEL[1]-HEL[0]))),'',(w,af)=>{if(af){toon();return;}h[2]=HEL[0]+w*(HEL[1]-HEL[0]);vrij();zacht();});
  for(const k of VAKKEN){const b=document.createElement('button');b.innerHTML='<i style="background:'+k+'"></i>';b.setAttribute('aria-label','Kleur '+k);b.onclick=()=>{L[tab]=k;const n=naarHsl(k);h[0]=n[0];h[1]=n[1];h[2]=n[2];T1.zet(h[0]/360);H1.zet((h[2]-HEL[0])/(HEL[1]-HEL[0]));klik();merk();toon();};r.appendChild(b);}
  q.appendChild(r);q.appendChild(T1);q.appendChild(H1);merk();
}
function verras(){   // een toevallige lak waarvan de kleuren goed bij elkaar passen
  const h=Math.random()*360,donker=Math.random()<.4,a=Math.random()<.16?['#f4f5f7','#14161c','#b9c0cc'][Math.floor(Math.random()*3)]:naarHex(h,.72+Math.random()*.25,.36+Math.random()*.2),bij=[150,180,210,32,-32][Math.floor(Math.random()*5)];
  const b=donker?naarHex((h+bij+360)%360,.55,.13):Math.random()<.4?'#f4f5f7':naarHex((h+bij+360)%360,.8,.46+Math.random()*.12);let c='#f4f5f7';for(const k of[naarHex((h+bij/2+400)%360,.95,.58),'#f4f5f7','#ffd21e','#14161c'])if(kleurVer(k,a)>190&&kleurVer(k,b)>190){c=k;break;}
  const vorig=L.p;L={a,b,c,p:vorig,g:['glans','glans','metaal','metaal','mat','chroom'][Math.floor(Math.random()*6)]};if(H){delete L.g;L.v=Math.random()<.6?c:'#14161c';}while(L.p===vorig)L.p=Math.floor(Math.random()*(H?HELMPATRONEN:PATRONEN).length);kleuren={};KLANK.tik();bouw();toon();
}
function maatje(){if(!d)return;const w=d.clientWidth,h=d.clientHeight,br=w>h;const s=['verf'];if(br)s.push('breed');if(h<400||!br&&h<600)s.push('laag');if((br?w*.47:w)<350)s.push('smal');const k=s.join(' ');if(d.className!==k){d.className=k;bouw();}plat();}
function sluit(){
  if(!d)return;clearTimeout(grofT);grofT=0;cancelAnimationFrame(lus);lus=0;removeEventListener('resize',maatje);if(H){if(window.Helm3)Helm3.weg();}else if(window.Showroom){Showroom.verf(null);Showroom.weg();}if(d.parentNode)d.parentNode.removeChild(d);if(houder_&&houder_.id==='verf')houder_.hidden=true;d=null;doek2=null;H=null;
}
let houder_=null;
function open(houder,klaar,begin,rijder){   // rijder: kleur zijn helm in plaats van de auto; begin is dan {a,b,c,v,p}
    // begin: van deze lak vertrekken en niets op de auto zetten; klaar krijgt dan de nieuwe lak
  sluit();if(!document.getElementById('verfstijl')){const s=document.createElement('style');s.id='verfstijl';s.textContent=CSS;document.head.appendChild(s);}
  H=rijder||null;const l=H?begin:vulLak(begin||lak());L={a:l.a,b:l.b,c:l.c,p:l.p};if(H)L.v=l.v;else L.g=l.g;kleuren={};tab='a';hoek=-.35;houder_=houder||null;klaarFn=klaar||null;
  d=maak('<div class="podium"><div class="titel">'+(H?'Helm van '+H.naam.split(' ')[0]:'Jouw kleuren')+'<small>'+(H&&(licht||DRIE.kapot)?'Kies kleuren en een patroon':'Draai '+(H?'de helm':'de auto')+' met je vinger')+'</small></div></div><div class="paneel"><div class="tabjes"></div><div class="kern"></div><div class="onder"><button class="terug">Terug</button><button class="gok">Verras me</button><button class="ok">Klaar</button></div></div>','verf');
  if(houder){houder.hidden=false;houder.appendChild(d);if(getComputedStyle(houder).position==='static')d.style.position='fixed';}else{d.style.position='fixed';document.body.appendChild(d);}
  if(!d.clientHeight||d.clientHeight<200)d.style.position='fixed';
  const p=d.querySelector('.podium'),af=ja=>{const f=klaarFn;klaarFn=null;klik();const nw=Object.assign({},L);if(ja&&!begin){B.lak=nw;B.kleur='eigen';bewaar();}sluit();if(f)f(ja,nw);};
  d.querySelector('.terug').onclick=()=>af(false);d.querySelector('.ok').onclick=()=>af(true);d.querySelector('.gok').onclick=verras;for(const n of['pointerdown','touchstart','touchmove'])d.addEventListener(n,e=>e.stopPropagation(),{passive:true});
  doek2=null;const kan=!licht&&(H?window.Helm3&&Helm3.toon(p,{soort:'rijder',id:H.id,code:H.code,graad:H.graad,h:rijtje_(),kop:54}):window.Showroom&&Showroom.verf&&Showroom.toon(p,{auto:0}));if(H&&kan){const m=d;setTimeout(()=>{if(d===m&&DRIE.kapot)Verf.plat3();},4000);}
  if(!kan){doek2=document.createElement('canvas');doek2.className='doek2';p.insertBefore(doek2,p.firstChild);p.appendChild(maak('','glans'));if(!H)draaien(p);}
  maatje();bouw();addEventListener('resize',maatje);if(kan&&H);else if(kan)Showroom.verf(Object.assign({},L));else plat();
}
return{open,sluit,get lak(){return L;},plat3(){if(d&&!doek2){doek2=document.createElement('canvas');doek2.className='doek2';const p=d.querySelector('.podium');p.insertBefore(doek2,p.firstChild);p.appendChild(maak('','glans'));if(!H)draaien(p);plat();}}};
})();
