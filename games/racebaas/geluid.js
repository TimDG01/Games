// Racebaas: alle geluiden en de muziek. De opnames staan in klank/ (makers en licenties: klank/LICENTIES.txt).
let ac=null;
function toon(f,d,v,soort,wacht,naar){
  if(window.SITE_SOUND&&!SITE_SOUND.on)return;
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(wacht||0);
    o.type=soort||'sine';o.frequency.setValueAtTime(f,t);if(naar)o.frequency.exponentialRampToValueAtTime(naar,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02);
  }catch(e){}
}
function ruis(d,v,f1,f2,wacht){   // ruis door een filter: banden, wind, luchtsleutel
  if(window.SITE_SOUND&&!SITE_SOUND.on)return;
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    const n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+(wacht||0);s.buffer=b;f.type='bandpass';f.Q.value=1.4;
    f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);
  }catch(e){}
}

/* Echte opnames. Ze worden pas geladen na de eerste tik op Start, en enkel als het geluid aan staat.
   Is een opname er nog niet, dan geeft opname() false en klinkt het nagemaakte geluid. */
const OPNAMES={win:0,pit:0,motor1:0,motor2:0,motor3:0,regen:0},spelend={};   // 0 = nog niet geladen, 1 = bezig, anders de klank zelf
let motorNr=Math.floor(Math.random()*3);
function haalOpnames(){
  if(window.SITE_SOUND&&!SITE_SOUND.on)return;
  try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  for(const n in OPNAMES)if(!OPNAMES[n]){OPNAMES[n]=1;
    fetch('klank/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ja,nee)=>ac.decodeAudioData(b,ja,nee))).then(b=>{OPNAMES[n]=b;}).catch(()=>{OPNAMES[n]=0;});}
}
function opname(n,v,lus){   // speelt een opname; spelend[n] wijst ernaar zolang ze klinkt
  if(window.SITE_SOUND&&!SITE_SOUND.on)return false;
  const b=OPNAMES[n];if(!b||b===1){haalOpnames();return false;}
  try{
    const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=b;s.connect(g);g.connect(ac.destination);
    g.gain.setValueAtTime(lus?.0001:v,t);if(lus){g.gain.linearRampToValueAtTime(v,t+1);s.loop=true;s.loopStart=.5;s.loopEnd=12.5;}   // regen.mp3 herhaalt zich na precies 12 s
    s.start(t);spelend[n]={s,g,v,klok:t,tot:lus?Infinity:performance.now()+b.duration*1000};return true;
  }catch(e){return false;}
}
function stopOpname(n){
  const q=spelend[n];if(!q)return;delete spelend[n];
  try{const t=ac.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setValueAtTime(q.v,t);q.g.gain.linearRampToValueAtTime(0,t+.3);q.s.stop(t+.35);}catch(e){}
}
const klinkt=n=>!!spelend[n]&&spelend[n].tot>performance.now();
function motorKlank(v){   // de drie opnames van echte wagens om de beurt, nooit twee tegelijk
  if(klinkt('motor1')||klinkt('motor2')||klinkt('motor3'))return false;
  if(!opname('motor'+(motorNr+1),v))return false;
  motorNr=(motorNr+1)%3;return true;
}
const KLANK={
  tik:()=>toon(620,.06,.05,'triangle'),
  lamp:()=>toon(440,.22,.08,'square'),
  weg:()=>{if(motorKlank(.9))return;toon(880,.5,.09,'square');for(let i=0;i<5;i++)toon(70+i*14,1.6,.05,'sawtooth',i*.07,190+i*45);ruis(1.8,.14,300,1500);},
  radio:()=>{ruis(.09,.05,1800,2200);toon(1300,.07,.03,'sine',.08);},
  inhaal:()=>{if(!motorKlank(.7))ruis(.45,.12,500,1900);},
  modus:()=>{if(!motorKlank(.8))ruis(.6,.14,300,2200);},
  pit:()=>{if(klinkt('pit')||opname('pit',.7))return;for(let i=0;i<4;i++)ruis(.12,.12,2400,3200,i*.14);},
  sc:()=>{toon(720,.2,.06,'square');toon(540,.2,.06,'square',.22);toon(720,.2,.06,'square',.44);},
  regen:()=>{if(!spelend.regen&&typeof OPNAMES.regen!=='object')ruis(1.4,.09,3000,1400);},   // de echte regen loopt in regenBij()
  fout:()=>ruis(.7,.12,1500,500),
  klap:()=>{ruis(.5,.3,2600,160);toon(92,.4,.16,'square',0,34);for(let i=0;i<5;i++)toon(1500+i*430,.1,.035,'square',.05+i*.055,700+i*160);ruis(1.1,.13,900,260,.16);},   // een botsing: de dreun, rondvliegende stukken en het schuiven
  fin:()=>[523,659,784,1047].forEach((f,i)=>toon(f,.3,.07,'triangle',i*.1)),
  win:()=>{if(opname('win',.8)){muziekBij();return;}[523,523,523,698,880,784,880,1047].forEach((f,i)=>toon(f,.28,.08,'triangle',[0,.12,.24,.36,.54,.72,.84,1][i]));},
  koop:()=>[660,880,1320].forEach((f,i)=>toon(f,.18,.06,'triangle',i*.07)),
  open:()=>{ruis(.4,.1,400,2600);[523,659,784,988,1318].forEach((f,i)=>toon(f,.3,.06,'sine',.15+i*.08));},
};

/* Muziek staat los van de geluidjes: SITE_SOUND.on is voor de geluidjes, MUZIEK.aan voor de muziek.
   Er is één speler (Audio), want een iPhone laat enkel een speler die ooit door een tik startte later zelf verdergaan.
   Zo'n speler luistert op een iPhone niet naar volume: hoe luid de muziek is, zit in de bestanden zelf. */
const MUZIEK={aan:true,
  zet(v){MUZIEK.aan=v;try{localStorage.setItem('racebaas-muziek',v?'aan':'uit');}catch(e){}MUZIEK.knop();muziekBij();},
  knop(){const b=document.getElementById('muziekknop');if(!b)return;b.textContent='\u266B Muziek '+(MUZIEK.aan?'aan':'uit');b.setAttribute('aria-pressed',MUZIEK.aan);b.onclick=()=>MUZIEK.zet(!MUZIEK.aan);}};
try{MUZIEK.aan=localStorage.getItem('racebaas-muziek')!=='uit';}catch(e){}
MUZIEK.knop();
// eigen muziek van de speler (bv. Spotify) mag blijven spelen, en de stille stand van de iPhone geldt ook voor onze muziek
try{if(navigator.audioSession)navigator.audioSession.type='ambient';}catch(e){}
const RACENUMMERS=4;let speler=null,muziekNu='',muziekRace=null,garageT=0;
let raceNr=0;try{raceNr=(+localStorage.getItem('racebaas-nummer')||0)%RACENUMMERS;}catch(e){}
function volgendNummer(){raceNr=(raceNr+1)%RACENUMMERS;try{localStorage.setItem('racebaas-nummer',raceNr);}catch(e){}}
function muziekBij(){   // zorgt dat het juiste nummer speelt, of niets
  const mag=MUZIEK.aan&&state!=='start'&&!document.hidden&&!klinkt('win');   // tijdens de fanfare zwijgt de muziek
  if(!mag){if(speler&&!speler.paused)speler.pause();return;}
  const race=R&&$('hub').hidden&&state!=='over'?R:null;
  if(race&&race!==muziekRace)volgendNummer();   // elke race een ander nummer
  muziekRace=race;const wil=race?'race'+(raceNr+1):'garage';
  if(!speler){speler=new Audio();speler.onended=()=>{if(muziekNu!=='garage')volgendNummer();muziekBij();};speler.onloadedmetadata=()=>{if(muziekNu==='garage'&&garageT)speler.currentTime=garageT;};}
  if(muziekNu!==wil){if(muziekNu==='garage')garageT=speler.currentTime;muziekNu=wil;speler.loop=wil==='garage';speler.src='klank/'+wil+'.mp3';}
  if(speler.paused||speler.ended){const p=speler.play();if(p)p.catch(()=>{});}   // geweigerd? de volgende tik probeert opnieuw
}
function regenBij(){
  const aan=window.SITE_SOUND?SITE_SOUND.on:true,rijdt=state==='race'||state==='uitleg'||state==='lampen'||state==='film';
  if(!aan)for(const n in spelend)stopOpname(n);
  else if(!rijdt)for(const n in spelend)if(n!=='win'&&(n!=='pit'||state==='pauze'))stopOpname(n);
  const h=aan&&rijdt&&R&&!document.hidden?R.regen||0:0,v=h>.65?1:h>.12?.55:0;let q=spelend.regen;
  if(q){let t=0;try{t=ac.currentTime;}catch(e){}if(t<q.klok){delete spelend.regen;q=null;}else q.klok=t;}   // version.js nam een verse AudioContext: opnieuw starten
  if(!v)stopOpname('regen');
  else if(!q)opname('regen',v,true);
  else if(q.v!==v){q.v=v;try{q.g.gain.setTargetAtTime(v,ac.currentTime,.6);}catch(e){}}
}
function klankBij(){if(state==='start')return;regenBij();muziekBij();}
addEventListener('pagehide',()=>{if(speler)speler.pause();});

/* De makers. Kevin MacLeod en WebbFilmsUK MOETEN vermeld blijven (CC BY 4.0). Verander je klank/, pas dan ook dit en klank/LICENTIES.txt aan. */
function toonMakers(){
  const cc='<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>';
  vel('Muziek en geluiden','<p><b>Muziek</b>: Leopard Print Elevator, Eighties Action, Exhilarate, Voltaic, Blown Away en Discovery Hit, van Kevin MacLeod (<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>), '+cc+'.</p>'+
    '<p><b>Motoren</b>: <a href="https://freesound.org/people/WebbFilmsUK/sounds/200810/" target="_blank" rel="noopener">F1 Single Car Pass</a> van WebbFilmsUK, '+cc+'. Ook van Ears68 en Heigh-hoo.</p><p><b>Pitstop</b>: sevenbsb. <b>Regen</b>: qubodup. Via freesound.org.</p><p>Sommige stukken zijn ingekort en het volume is aangepast.</p>',[knop('Oké',dicht_)]);
}
document.addEventListener('DOMContentLoaded',()=>{   // nu pas, want state en R staan in race.js
  setInterval(klankBij,500);
  document.addEventListener('click',()=>{if(state==='start')return;haalOpnames();klankBij();});
  document.addEventListener('visibilitychange',klankBij);
  // version.js zette net de rij met uitleg en geluid in het menu
  const m=$('muziekknop'),k=document.createElement('button'),rij=$('paused').querySelector('.knoprij');k.type='button';k.id='makers';k.textContent='Makers';k.onclick=toonMakers;
  if(rij){rij.appendChild(m);rij.appendChild(k);}else m.parentNode.insertBefore(k,m.nextSibling);
});
