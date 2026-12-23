// Versie van de site. Verhoog met tools/bump-version.sh, dat ook de verwijzingen in alle pagina's bijwerkt.
const SITE_VERSION = '13.91';

// Staat er online al een nieuwere versie? Dan meteen de verse pagina laden, één keer per versie.
// Elke pagina kijkt bij het openen. De landingspagina kijkt ook telkens als je terugkomt naar de app: een iPhone houdt
// die op de achtergrond open en laadt hem dan niet opnieuw. Een game doet dat niet, want daar zou je je potje kwijtraken.
(function(){
  try{
    const me=new URL(document.currentScript.src);
    let busy=false, leaving=false;
    const check=retry=>{
      if(busy)return;
      busy=true;
      me.search='?t='+Date.now();
      fetch(me,{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{
        busy=false;
        const live=(t.match(/SITE_VERSION\s*=\s*'([^']+)'/)||[])[1];
        const url=new URL(location.href);
        if(leaving||!live||live===SITE_VERSION||url.searchParams.get('v')===live)return;
        url.searchParams.set('v',live);
        location.replace(url);
      }).catch(()=>{
        busy=false;
        // net na het terugkomen is er soms nog geen verbinding: één keer opnieuw proberen
        if(retry)setTimeout(check,3000);
      });
    };
    check();
    if(/\/games\//.test(location.pathname))return;
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){leaving=false;check(true);}});
    addEventListener('pageshow',e=>{leaving=false;if(e.persisted)check(true);});
    // net een game aangetikt? Dan niet meer vernieuwen, anders kom je weer op de landingspagina uit
    document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a[href]'))leaving=true;});
  }catch(e){}
})();

// Is er op de landingspagina een reservebestand teruggezet terwijl deze game nog openstond? Dan zou de game met zijn oude
// stand verder spelen en die er weer overheen bewaren. Daarom bewaart hij niets meer en laadt hij opnieuw.
(function(){
  if(!/\/games\//.test(location.pathname))return;
  const mark=()=>{try{return localStorage.getItem('games-teruggezet')}catch(e){return null}};
  const start=mark();
  const check=()=>{
    if(document.hidden||mark()===start)return;
    Storage.prototype.setItem=Storage.prototype.removeItem=()=>{};
    location.reload();
  };
  document.addEventListener('visibilitychange',check);
  addEventListener('pageshow',check);
  addEventListener('storage',check);
})();

// Oudere browsers (iPhone voor iOS 16, Android met Chrome voor 99) kennen roundRect niet; een game zou daar dan op vastlopen.
// Alleen daar zetten we er zelf een neer, met één straal of een straal per hoek.
(function(){
  const ronde=function(x,y,w,h,r){
    if(w<0){x+=w;w=-w;}if(h<0){y+=h;h=-h;}
    let q=(Array.isArray(r)?r:[r||0]).map(v=>Math.max(0,+v||0));
    q=q.length===1?[q[0],q[0],q[0],q[0]]:q.length===2?[q[0],q[1],q[0],q[1]]:q.length===3?[q[0],q[1],q[2],q[1]]:q;
    const k=Math.min(1,w/(q[0]+q[1]||1),w/(q[2]+q[3]||1),h/(q[0]+q[3]||1),h/(q[1]+q[2]||1));
    const [a,b,c,d]=q.map(v=>v*k);
    this.moveTo(x+a,y);this.lineTo(x+w-b,y);this.arcTo(x+w,y,x+w,y+b,b);this.lineTo(x+w,y+h-c);this.arcTo(x+w,y+h,x+w-c,y+h,c);
    this.lineTo(x+d,y+h);this.arcTo(x,y+h,x,y+h-d,d);this.lineTo(x,y+a);this.arcTo(x,y,x+a,y,a);this.closePath();
  };
  for(const K of[window.CanvasRenderingContext2D,window.Path2D])if(K&&!K.prototype.roundRect)K.prototype.roundRect=ronde;
})();

// Browsers zonder max() (Chrome voor 79) aanvaarden een regel met max(12px,env(...)) wel, maar maken er daarna 0 van: alles plakt dan
// tegen de rand, ook als er een gewone regel voor staat. Die toestellen kennen toch geen veilige rand, dus blijft de vaste maat over.
function SITE_ZONDERMAX(blad){
  try{
    if(!window.CSS||CSS.supports('width','max(1px,2px)'))return;
    for(const r of Array.from(blad.cssRules)){
      if(r.cssRules&&r.media){SITE_ZONDERMAX(r);continue;}
      if(!r.style||!/max\([^()]*env\(/.test(r.cssText))continue;
      r.style.cssText=r.style.cssText.replace(/max\(\s*([\d.]+px)\s*,\s*env\([^()]*\)\s*\)/g,'$1');
    }
  }catch(e){}
}
Array.from(document.styleSheets).forEach(SITE_ZONDERMAX);

// Oudere browsers (Chrome voor 84, iPhone voor iOS 14.5) kennen gap niet in een flexbox: knoppen en tekst plakken dan aan elkaar.
// Alleen daar zetten we bij elke stijlregel met gap een marge tussen de kinderen. Een media-regel krijgt de zijne op dezelfde plek.
function SITE_KENTGAP(){
  const d=document.createElement('div');d.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
  d.innerHTML='<i></i><i></i>';document.body.appendChild(d);const kent=d.scrollHeight===1;document.body.removeChild(d);
  return kent;
}
(function(){
  const spel=/\/games\//.test(location.pathname);
  document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{
    try{
      if(SITE_KENTGAP())return;
      document.documentElement.classList.add('geengap');   // voor een rij die afbreekt: die regelt de game zelf (zie .bar in Bloemperk)
      const draait=[];   // een rij die na het draaien van de gsm een kolom wordt (of omgekeerd) krijgt haar marges dan aan de andere kant
      let later=[];      // regels die nu nog nergens op slaan, zoals .wide #area; na het draaien misschien wel
      const loop=blad=>{
        for(let i=blad.cssRules.length-1;i>=0;i--){
          const r=blad.cssRules[i];
          if(r.cssRules&&r.media){loop(r);continue;}
          regel(blad,r,i);
        }
      };
      const regel=(blad,r,i)=>{
        const g=r.style&&(r.style.gap||r.style.rowGap||r.style.columnGap);if(!g||!r.selectorText)return;
        const el=document.querySelector(r.selectorText),cs=el&&getComputedStyle(el);
        if(cs&&!/flex/.test(cs.display)&&cs.display!=='none'||!cs&&!/flex/.test(r.style.display)){if(!cs)later.push([blad,r]);return;}
        const kolom=(r.style.flexDirection||(cs?cs.flexDirection:'')).indexOf('column')===0;
        if(!spel&&(r.style.flexWrap||(cs?cs.flexWrap:''))==='wrap'){   // startpagina: hier breken rijen af, dus marge rechts en onder
          blad.insertRule(r.selectorText.split(',').map(s=>s+' > *').join(',')+'{margin-right:'+(r.style.columnGap||g)+';margin-bottom:'+(r.style.rowGap||g)+'}',i+1);return;
        }
        const hier=kolom?'top':'left',daar=kolom?'left':'top';
        blad.insertRule(r.selectorText.split(',').map(s=>s+' > * + *').join(',')+'{margin-'+hier+':'+((kolom?r.style.rowGap:r.style.columnGap)||g)+' !important'+
          (blad.media&&!blad.ownerNode?';margin-'+daar+':0 !important':'')+'}',i+1);
        if(!r.style.flexDirection)draait.push({nu:kolom,sel:r.selectorText,regel:blad.cssRules[i+1],rij:r.style.columnGap||g,kol:r.style.rowGap||g});
      };
      for(const s of Array.from(document.styleSheets)){let ok=false;try{ok=!!s.cssRules}catch(e){}if(ok)loop(s);}
      addEventListener('resize',()=>{
        let anders=false;
        const nu=later.filter(([,r])=>document.querySelector(r.selectorText));
        if(nu.length){later=later.filter(x=>nu.indexOf(x)<0);anders=true;nu.forEach(([b,r])=>regel(b,r,Array.from(b.cssRules).indexOf(r)));}
        for(const d of draait){
          const el=document.querySelector(d.sel);if(!el)continue;
          const kolom=getComputedStyle(el).flexDirection.indexOf('column')===0;if(kolom===d.nu)continue;
          d.nu=kolom;anders=true;
          d.regel.style.setProperty('margin-top',kolom?d.kol:'0','important');d.regel.style.setProperty('margin-left',kolom?'0':d.rij,'important');
        }
        if(anders)dispatchEvent(new Event('resize'));
      });
      dispatchEvent(new Event('resize'));
    }catch(e){}
  },0));   // na de stijl die version.js zelf nog toevoegt
})();

// Record ook bewaren als je midden in een potje stopt (terug naar het overzicht, andere app, app weg). Een game roept dit
// één keer aan met een functie die [sleutel, score] geeft tijdens een potje, en anders niets. Alleen voor records waarbij
// meer beter is. De game houdt zelf zijn oude record in het geheugen, dus "nieuw record!" op het eindscherm blijft kloppen.
// Geeft een functie terug om ook op een ander moment te bewaren, bijvoorbeeld bij opnieuw beginnen.
function SITE_RECORD(stand){
  const bewaar=()=>{
    try{
      const r=stand();
      if(r&&r[1]>0&&r[1]>(+localStorage.getItem(r[0])||0))localStorage.setItem(r[0],r[1]);
    }catch(e){}
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)bewaar();});
  addEventListener('pagehide',bewaar);
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a.home'))bewaar();},true);
  return bewaar;
}

// Geen zoom bij dubbel tikken. iPhones negeren user-scalable=no, en touch-action: manipulation is niet altijd genoeg.
// Daarom: komt er snel een tweede korte tik, dan annuleren we Safari's zoom en sturen we zelf de klik door,
// zodat de tik gewoon blijft tellen. Vegen en scrollen tellen niet als tik.
// In de games gaan we verder: daar houden we elke aanraking tegen, zodat Safari nooit een vergrootglas, selectie,
// menu of zoom toont bij lang drukken of snel tikken. Pointer-events (waar de games op spelen) komen gewoon door;
// alleen de klik zou wegvallen, dus die sturen we na een korte tik zelf door. Formuliervelden blijven zoals ze zijn.
(function(){
  try{
    const inGame=/\/games\//.test(location.pathname);
    const st=document.createElement('style');
    st.textContent='html,body,*{touch-action:manipulation}'+
      (inGame?'*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}':'');
    document.head.prepend(st);
    let lastTap=0, start=null;
    // niet elk element kent click() (een svg bijvoorbeeld niet); dan sturen we de klik als gebeurtenis
    const click=el=>el.click?el.click():el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    const isTap=(t,e)=>Math.hypot(t.clientX-start.x,t.clientY-start.y)<12&&e.timeStamp-start.time<(inGame?1500:500);
    if(inGame){
      const native=el=>el.closest&&el.closest('input,select,textarea,label');
      document.addEventListener('touchstart',e=>{
        const t=e.touches[0];
        start=e.touches.length===1&&!native(e.target)?{x:t.clientX,y:t.clientY,time:e.timeStamp,el:e.target}:null;
        if(!native(e.target)&&e.cancelable)e.preventDefault();
      },{passive:false});
      document.addEventListener('touchend',e=>{
        if(!start||e.touches.length)return;
        const t=e.changedTouches[0], el=start.el;
        if(isTap(t,e)&&el.isConnected)click(el);
        start=null;
      },{passive:false});
      document.addEventListener('touchcancel',()=>{start=null;});
      // knijpen om te zoomen tegenhouden (Safari)
      for(const ev of['gesturestart','gesturechange'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
      // geen menu bij lang drukken (Android toont dat soms toch)
      document.addEventListener('contextmenu',e=>{if(!native(e.target))e.preventDefault();});
      // Een game vult het scherm en schuift nooit. Na het draaien van een iPhone laat Safari de pagina soms toch een stuk
      // verschoven staan: je ziet de game dan op de ene plek, terwijl je aanraking op een andere plek telt.
      // Daarom zetten we de pagina terug op nul bij elke verschuiving, en na het draaien nog een paar keer kort daarna.
      const vv=window.visualViewport;
      const home=()=>{if(window.scrollX||window.scrollY||(vv&&(vv.offsetTop||vv.offsetLeft)))window.scrollTo(0,0);};
      // Safari meldt het draaien soms te vroeg: de pagina heeft dan nog haar oude maat en er komt daarna geen melding meer.
      // Is ze even later toch anders dan bij de laatste melding, dan geven we die zelf nog eens, zodat de game opnieuw meet.
      const maat=()=>{const r=(document.getElementById('wrap')||document.documentElement).getBoundingClientRect();return [innerWidth,innerHeight,r.width,r.height].join();};
      let gemeld='';
      const nakijken=()=>{home();if(gemeld&&maat()!==gemeld)dispatchEvent(new Event('resize'));};
      const settle=e=>{if(e&&e.type==='resize')gemeld=maat();home();for(const ms of[60,250,500,900])setTimeout(nakijken,ms);};
      addEventListener('scroll',home,{passive:true});
      addEventListener('resize',settle);
      addEventListener('orientationchange',settle);
      if(vv){vv.addEventListener('scroll',home);vv.addEventListener('resize',settle);}
      return;
    }
    document.addEventListener('touchstart',e=>{
      const t=e.touches[0];start=e.touches.length===1?{x:t.clientX,y:t.clientY,time:e.timeStamp}:null;
    },{passive:true});
    document.addEventListener('touchend',e=>{
      if(!start||e.touches.length)return;
      const t=e.changedTouches[0];
      if(!isTap(t,e)){start=null;return;}
      if(e.timeStamp-lastTap<350&&e.cancelable){
        e.preventDefault();
        const el=document.elementFromPoint(t.clientX,t.clientY);
        if(el)click(el);
      }
      lastTap=e.timeStamp;start=null;
    },{passive:false});
  }catch(e){}
})();

// Geluid dat blijft werken na het wisselen van app. iPhones zetten het geluid van een pagina stil zodra je naar een andere
// app gaat, en krijgen het daarna soms niet meer aan de praat: de AudioContext blijft 'interrupted', of zegt 'running' terwijl
// er niets klinkt (WebKit-bugs 263627, 276016 en 291892). Alleen een nieuwe AudioContext helpt dan. Een game bewaart de zijne,
// daarom krijgt hij hier een doorgeefluik dat altijd naar de actuele wijst. Die vervangen we bij de eerste aanraking na het
// terugkomen, en ook als hij vastzit. Games hoeven zelf niets te doen, zolang ze geen geluidsknopen (nodes) bewaren.
const SITE_AUDIO=(function(){
  const Real=window.AudioContext||window.webkitAudioContext;
  const none={renew(){}};
  if(!Real||!window.Proxy||!/\/games\//.test(location.pathname))return none;
  let real=null, born=0, stale=false, check=0;
  const make=()=>{real=new Real();born=performance.now();stale=false;};
  const resume=()=>{try{const p=real.resume();if(p)p.catch(()=>{});}catch(e){}};
  function renew(){
    if(!real)return;
    const old=real;
    try{make();}catch(e){return;}
    try{const p=old.close();if(p)p.catch(()=>{});}catch(e){}
    resume();
  }
  const facade=new Proxy({},{
    get(_,k){const v=real[k];return typeof v==='function'?v.bind(real):v;},
    set(_,k,v){real[k]=v;return true;}
  });
  const Shared=function(){if(!real)make();return facade;};
  window.AudioContext=window.webkitAudioContext=Shared;

  const left=()=>{stale=true;};
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)left();
    else if(real&&real.state!=='running')resume();
  });
  addEventListener('pagehide',left);
  // vinger neer: alvast een verse, zodat het geluid van deze tik er al in terechtkomt
  addEventListener('pointerdown',()=>{if(real&&stale)renew();},true);
  // pas het loslaten (of een toets) geldt op een iPhone als toestemming om geluid te starten
  const gesture=()=>{
    if(!real)return;
    // stond hij al langer stil, dan zitten er oude geluiden in de wachtrij die anders allemaal tegelijk klinken
    if(stale||(real.state!=='running'&&performance.now()-born>400))renew();
    else if(real.state!=='running')resume();
    // loopt de klok niet door, dan zit hij vast: bij de volgende tik een nieuwe
    clearTimeout(check);
    const ctx=real,t=ctx.currentTime;
    check=setTimeout(()=>{if(ctx===real&&!document.hidden&&ctx.currentTime===t)stale=true;},700);
  };
  for(const ev of['pointerup','touchend','click','keydown'])addEventListener(ev,gesture,true);
  return {renew};
})();

// Geluid aan/uit, gedeeld door alle games. Elke game vraagt SITE_SOUND.on voor hij een geluid maakt.
// Op het start- en eindscherm van elke game komt een knop, en een luidsprekertje (.sndbtn) bovenaan werkt ook
// tijdens het spelen. Op de computer werkt ook de toets M.
window.SITE_SOUND=(function(){
  let on=true;try{on=localStorage.getItem('geluid')!=='uit'}catch(e){}
  const api={get on(){return on},set(v){on=v;if(v)SITE_AUDIO.renew();try{localStorage.setItem('geluid',v?'aan':'uit')}catch(e){}refresh();}};
  const label=()=>on?'\u{1F50A} Geluid aan':'\u{1F507} Geluid uit';
  function refresh(){
    document.querySelectorAll('.snd:not(.hlp)').forEach(b=>{b.textContent=label();b.setAttribute('aria-pressed',on);});
    document.querySelectorAll('.sndbtn').forEach(b=>{b.textContent=on?'\u{1F50A}':'\u{1F507}';b.setAttribute('aria-pressed',on);b.title=on?'Geluid uitzetten':'Geluid aanzetten';});
  }
  if(/\/games\//.test(location.pathname)){
    const add=()=>{
      const st=document.createElement('style');
      st.textContent='.panel .snd{font-family:inherit;font-size:14px;font-weight:600;color:#9097b5;background:transparent;border:2px solid #2f3860;'+
        'border-radius:4px;padding:8px 12px;box-shadow:none;align-self:center;cursor:pointer}.panel .snd:active{transform:none;box-shadow:none}'+
        '.knoprij{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}.panel .knoprij .hlp{color:#ffd591;border-color:#b87a2c}'+
        '@media (max-width:345px){.panel .levels button{font-size:11px;min-width:0;padding-left:0;padding-right:0}}'+   // anders steekt het paneel rechts buiten beeld
        '.panel .hlp:focus-visible{outline:3px solid #f4f0e6;outline-offset:2px}'+
        '.sndbtn{pointer-events:auto;width:40px;height:40px;display:grid;place-items:center;border-radius:4px;background:rgba(29,36,64,.7);'+
        'border:0;padding:0;font-size:17px;line-height:1;cursor:pointer;z-index:5;box-shadow:none;color:#f4f0e6}'+
        '.sndbtn:active{transform:none;box-shadow:none}.sndbtn:focus-visible{outline:3px solid #f4f0e6;outline-offset:2px}';
      document.head.appendChild(st);
      document.querySelectorAll('.sndbtn').forEach(b=>{b.type='button';b.addEventListener('click',e=>{e.stopPropagation();api.set(!on);b.blur();});});
      document.querySelectorAll('.overlay .panel').forEach(p=>{
        const b=document.createElement('button');b.type='button';b.className='snd';
        b.addEventListener('click',()=>api.set(!on));
        // op het start- en pauzescherm staat de handleiding ernaast
        const rij=SITE_HELP.knop&&p.parentNode.matches('#start,#paused')?document.createElement('div'):b;
        if(rij!==b){rij.className='knoprij';rij.append(SITE_HELP.knop(),b);}
        const ver=p.querySelector('.ver');ver?p.insertBefore(rij,ver):p.appendChild(rij);
      });
      refresh();
    };
    document.readyState==='loading'?document.addEventListener('DOMContentLoaded',add):add();
    addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)api.set(!on);});
  }
  return api;
})();

// Klassieke modus op een gekantelde gsm: past een paneel niet op het scherm, dan krijgt het stap voor stap minder witruimte, meer breedte
// en kleinere letters, tot het past. Een paneel dat past, blijft zoals het is.
(function(){
  let klassiek=false;try{klassiek=localStorage.getItem('games-modus')==='klassiek'}catch(e){}
  if(!klassiek||!/\/games\/(?!netwerk\/)/.test(location.pathname))return;   // Netwerk past zijn panelen zelf aan
  const STAP=['krap','krap2','krap3'],P='.overlay .panel.';
  const st=document.createElement('style');
  st.textContent=P+'krap{display:flex;flex-direction:column;gap:7px!important;padding-top:12px!important;padding-bottom:12px!important;margin-top:0!important;margin-bottom:0!important}'+
    '@media (orientation:landscape){'+P+'krap2{max-width:460px!important}}'+
    P+'krap3 h1{font-size:22px!important}'+P+'krap3 .big{font-size:36px!important}'+P+'krap3 p{font-size:14px!important;line-height:1.3!important}'+
    P+'krap3>button:not(.snd):not(.link){padding-top:7px!important;padding-bottom:7px!important;font-size:17px!important}';
  document.head.appendChild(st);
  const pas=()=>{
    document.querySelectorAll('.overlay:not([hidden]) .panel').forEach(p=>{
      STAP.forEach(k=>p.classList.remove(k));
      if(getComputedStyle(p).display!=='flex')return;
      const h=()=>{const c=getComputedStyle(p);return p.offsetHeight+(parseFloat(c.marginTop)||0)+(parseFloat(c.marginBottom)||0)+(parseFloat(getComputedStyle(p.parentNode).paddingTop)||0)};
      if(!p.offsetHeight||h()<=innerHeight)return;
      for(const k of STAP){p.classList.add(k);if(h()<=innerHeight-8)break;}
    });
  };
  document.addEventListener('DOMContentLoaded',()=>{
    const o=new MutationObserver(pas);
    document.querySelectorAll('.overlay').forEach(e=>o.observe(e,{attributes:true,attributeFilter:['hidden'],childList:true,characterData:true,subtree:true}));
    pas();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pas);
  });
  addEventListener('resize',pas);
})();

// Klassieke modus op een smal scherm: wordt de balk bovenaan te vol (veel levens, een hoge score), dan komt er "♥×6" in plaats van een
// rij hartjes, en als dat niet volstaat kleinere letters. Zolang alles past, verandert er niets.
(function(){
  let klassiek=false;try{klassiek=localStorage.getItem('games-modus')==='klassiek'}catch(e){}
  if(!klassiek||!/\/games\/(alien-invasie|breakout|kevervanger)\//.test(location.pathname))return;
  document.addEventListener('DOMContentLoaded',()=>{
    const top=document.querySelector('.top'),lv=document.getElementById('lives');if(!top||!lv)return;
    const st=document.createElement('style');
    // Kevervanger heeft vier getallen naast elkaar: daar krijgt eerst elk getal zoveel plaats als het nodig heeft
    const vier=top.querySelectorAll('.stat').length>3,trap=vier?['breed','vol','vol2']:['vol','vol2'];
    st.textContent='.top.breed{grid-template-columns:44px repeat(4,minmax(max-content,1fr)) 44px 44px}'+
      '.top.vol .stat b{font-size:'+(vier?14:17)+'px}.top.vol .stat span{font-size:9px;letter-spacing:.02em}'+
      '.top.vol2 .stat b{font-size:12px}.top.vol2 .stat span{font-size:8px;letter-spacing:0}';
    document.head.appendChild(st);
    let vol='',kort='';
    const past=()=>{
      const r=top.getBoundingClientRect(),k=top.querySelector('.sndbtn').getBoundingClientRect();
      if(k.right>r.right-8)return false;
      return Array.from(top.querySelectorAll('.stat b')).every(b=>b.scrollWidth<=b.clientWidth+1);
    };
    const zie=new MutationObserver(kijk);
    function kijk(){
      if(lv.textContent!==kort)vol=lv.textContent;
      kort='';if(lv.textContent!==vol)lv.textContent=vol;
      trap.forEach(k=>top.classList.remove(k));
      if(!past()){
        if(vol.length>2){kort=vol[0]+'×'+vol.length;lv.textContent=kort;}
        for(const k of trap){if(past())break;top.classList.add(k);}
      }
      zie.takeRecords();
    }
    zie.observe(top,{childList:true,characterData:true,subtree:true});
    addEventListener('resize',kijk);kijk();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(kijk);
  });
})();

// Handleiding. Een game roept onderaan SITE_HELP([...]) aan en krijgt dan een knop "Handleiding" op het start- en pauzescherm.
// Elk stuk is ['Tussenkop'] of [plaatje, titel, tekst] met optioneel 'breed' voor een plaatje over de volle breedte.
// Een plaatje is de naam van een bestand in handleiding/<naam>.webp naast de game (zie tools/handleiding-platen.js), of ''.
function SITE_HELP(stukken){
  let blad=null, terug=null, vinger=null;
  const maak=()=>{
    const st=document.createElement('style');
    st.textContent='#handleiding{position:fixed;top:0;right:0;bottom:0;left:0;z-index:5000;display:flex;flex-direction:column;align-items:center;box-sizing:border-box;'+
        'background:linear-gradient(#1f2a55,#10172e);color:#f4f0e6;font-family:var(--gidstekst,Outfit,system-ui,sans-serif);font-weight:400;text-align:left;outline:none;cursor:default;'+
        'padding:10px 14px 12px;'+   // voor browsers zonder max()
        'padding:calc(env(safe-area-inset-top,0px) + 10px) max(14px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 12px) max(14px,env(safe-area-inset-left,0px))}'+
      '#handleiding[hidden]{display:none}#handleiding *{box-sizing:border-box}#handleiding>*{width:100%;max-width:560px}'+
      '#handleiding header{flex:none;display:flex;align-items:center;gap:12px;padding-bottom:10px}'+
      '#handleiding h2{flex:1;margin:0;font:var(--gidsdikte,400) 21px/1.15 var(--gidskop,Bungee,Impact,sans-serif);color:#f4f0e6;letter-spacing:0}'+
      '#handleiding button{font-family:var(--gidskop,Bungee,Impact,sans-serif);border:0;cursor:pointer;margin:0}'+
      '#handleiding button:focus-visible{outline:3px solid #f4f0e6;outline-offset:2px}'+
      '#handleiding .dicht{flex:none;width:44px;height:44px;padding:0;border-radius:8px;font-size:19px;line-height:1;color:#f4f0e6;background:#33407a;box-shadow:none}'+
      '#handleiding .rol{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:2px 0 18px;'+
        'display:grid;gap:10px;align-content:start}'+
      '#handleiding .rol::-webkit-scrollbar{display:none}'+
      '#handleiding h3{margin:14px 2px 0;font:var(--gidsdikte,400) 17px/1.2 var(--gidskop,Bungee,Impact,sans-serif);color:#ffb347;letter-spacing:0}#handleiding h3:first-child{margin-top:0}'+
      '#handleiding section{display:flex;gap:14px;align-items:center;background:rgba(255,255,255,.07);border-radius:12px;padding:10px 14px 10px 10px}'+
      '#handleiding section.breed{flex-direction:column;align-items:stretch;gap:10px;padding:10px}'+
      '#handleiding section.kaal{padding-left:14px}'+
      '#handleiding img{flex:none;display:block;width:96px;height:96px;object-fit:cover;border-radius:8px;background:rgba(0,0,0,.25)}'+
      '#handleiding .breed img{width:100%;height:auto;max-height:44vh;object-fit:contain}#handleiding .breed div{padding:0 4px 2px}'+
      '#handleiding b.kop{display:block;font-size:17px;line-height:1.25;font-weight:600;color:#fff;margin-bottom:3px}'+
      '#handleiding p{margin:0;font-size:16px;line-height:1.4;color:#cfd6ee}#handleiding p b{color:#fff;font-weight:600}'+
      '#handleiding footer{flex:none;padding-top:10px;display:flex;justify-content:center}'+
      '#handleiding .ok{width:100%;max-width:340px;font-size:18px;padding:13px;border-radius:6px;color:#0b0f1d;background:#ffb347;box-shadow:0 4px 0 #b86e14}'+
      '@media (max-height:520px) and (min-width:560px){#handleiding>*{max-width:940px}#handleiding .rol{grid-template-columns:1fr 1fr}'+
        '#handleiding h3{grid-column:1/-1}#handleiding footer{display:none}#handleiding .breed img{max-height:150px}}';
    // dit blad komt er pas bij als je het opent, dus de opvang voor oudere browsers hierboven heeft het niet gezien
    if(!SITE_KENTGAP())st.textContent+='#handleiding header>*+*{margin-left:12px}#handleiding section>*+*{margin-left:14px}#handleiding section.breed>*+*{margin:10px 0 0}';
    document.head.appendChild(st);SITE_ZONDERMAX(st.sheet);
    blad=document.createElement('div');blad.id='handleiding';blad.hidden=true;blad.tabIndex=-1;
    blad.setAttribute('role','dialog');blad.setAttribute('aria-modal','true');blad.setAttribute('aria-label','Handleiding');
    blad.innerHTML='<header><h2>Zo werkt het</h2><button type="button" class="dicht" aria-label="Sluit de handleiding">\u2715</button></header><div class="rol">'+
      stukken.map(([plaat,kop,tekst,soort])=>kop===undefined?'<h3>'+plaat+'</h3>':
        '<section class="'+(plaat?soort||'':'kaal')+'">'+(plaat?'<img alt="" src="handleiding/'+(/klassiek\.html$/.test(location.pathname)?'klassiek/':'')+plaat+'.webp?v='+SITE_VERSION+'">':'')+
        '<div><b class="kop">'+kop+'</b><p>'+tekst+'</p></div></section>').join('')+
      '</div><footer><button type="button" class="ok">Begrepen</button></footer>';
    document.body.appendChild(blad);
    blad.querySelector('.dicht').onclick=blad.querySelector('.ok').onclick=sluit;
    // de game eronder merkt niets van aanrakingen op dit blad
    for(const ev of['click','mousedown','mouseup','pointerup'])blad.addEventListener(ev,e=>e.stopPropagation());
    // schuiven met de vinger doen we zelf, want hierboven houden we gewoon scrollen in de games tegen
    const rol=blad.querySelector('.rol');
    blad.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.pointerType!=='mouse')vinger={id:e.pointerId,y:e.clientY,t:e.timeStamp,v:0};});
    blad.addEventListener('pointermove',e=>{
      e.stopPropagation();if(!vinger||vinger.los||e.pointerId!==vinger.id)return;
      const d=vinger.y-e.clientY,t=Math.max(1,e.timeStamp-vinger.t);
      rol.scrollTop+=d;vinger.v=vinger.v*.6+d/t*.4;vinger.y=e.clientY;vinger.t=e.timeStamp;
    });
    const los=e=>{
      if(!vinger||vinger.los||e.pointerId!==vinger.id)return;
      const q=vinger;q.los=true;if(e.timeStamp-q.t>80)q.v=0;
      let y=rol.scrollTop,l=performance.now();
      (function glij(){
        if(vinger!==q||blad.hidden)return;
        const n=performance.now(),d=Math.min(40,n-l);l=n;y+=q.v*d;q.v*=Math.pow(.997,d);rol.scrollTop=y;
        if(Math.abs(q.v)>.02)requestAnimationFrame(glij);
      })();
    };
    blad.addEventListener('pointerup',los);blad.addEventListener('pointercancel',los);
  };
  function open(){if(!blad)maak();terug=document.activeElement;vinger=null;blad.hidden=false;blad.querySelector('.rol').scrollTop=0;blad.focus({preventScroll:true});}
  function sluit(){blad.hidden=true;if(terug&&terug.focus)terug.focus({preventScroll:true});}
  // toetsen gaan naar de handleiding en niet naar de game; version.js staat vóór de game, dus deze luistert het eerst
  SITE_HELP.toets=e=>{
    if(!blad||blad.hidden)return;
    e.stopImmediatePropagation();
    const stap={ArrowDown:70,ArrowUp:-70,PageDown:400,PageUp:-400}[e.key];
    if(stap&&e.type==='keydown'){e.preventDefault();blad.querySelector('.rol').scrollTop+=stap;}
    if(e.key==='Escape'&&e.type==='keydown'){e.preventDefault();sluit();}
  };
  SITE_HELP.knop=()=>{
    const b=document.createElement('button');b.type='button';b.className='snd hlp';b.textContent='\u2753 Handleiding';
    b.addEventListener('click',open);return b;
  };
}
for(const ev of['keydown','keyup'])addEventListener(ev,e=>{if(SITE_HELP.toets)SITE_HELP.toets(e);},true);
