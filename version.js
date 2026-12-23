// Versie van de site. Verhoog met tools/bump-version.sh, dat ook de verwijzingen in alle pagina's bijwerkt.
const SITE_VERSION = '13.24';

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
      const settle=()=>{home();for(const ms of[60,250,500,900])setTimeout(home,ms);};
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
    document.querySelectorAll('.snd').forEach(b=>{b.textContent=label();b.setAttribute('aria-pressed',on);});
    document.querySelectorAll('.sndbtn').forEach(b=>{b.textContent=on?'\u{1F50A}':'\u{1F507}';b.setAttribute('aria-pressed',on);b.title=on?'Geluid uitzetten':'Geluid aanzetten';});
  }
  if(/\/games\//.test(location.pathname)){
    const add=()=>{
      const st=document.createElement('style');
      st.textContent='.panel .snd{font-family:inherit;font-size:14px;font-weight:600;color:#9097b5;background:transparent;border:2px solid #2f3860;'+
        'border-radius:4px;padding:8px 12px;box-shadow:none;align-self:center;cursor:pointer}.panel .snd:active{transform:none;box-shadow:none}'+
        '.sndbtn{pointer-events:auto;width:40px;height:40px;display:grid;place-items:center;border-radius:4px;background:rgba(29,36,64,.7);'+
        'border:0;padding:0;font-size:17px;line-height:1;cursor:pointer;z-index:5;box-shadow:none;color:#f4f0e6}'+
        '.sndbtn:active{transform:none;box-shadow:none}.sndbtn:focus-visible{outline:3px solid #f4f0e6;outline-offset:2px}';
      document.head.appendChild(st);
      document.querySelectorAll('.sndbtn').forEach(b=>{b.type='button';b.addEventListener('click',e=>{e.stopPropagation();api.set(!on);b.blur();});});
      document.querySelectorAll('.overlay .panel').forEach(p=>{
        const b=document.createElement('button');b.type='button';b.className='snd';
        b.addEventListener('click',()=>api.set(!on));
        const ver=p.querySelector('.ver');ver?p.insertBefore(b,ver):p.appendChild(b);
      });
      refresh();
    };
    document.readyState==='loading'?document.addEventListener('DOMContentLoaded',add):add();
    addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)api.set(!on);});
  }
  return api;
})();
