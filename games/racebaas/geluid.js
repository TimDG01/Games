// Racebaas: alle geluiden.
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
const KLANK={
  tik:()=>toon(620,.06,.05,'triangle'),
  lamp:()=>toon(440,.22,.08,'square'),
  weg:()=>{toon(880,.5,.09,'square');for(let i=0;i<5;i++)toon(70+i*14,1.6,.05,'sawtooth',i*.07,190+i*45);ruis(1.8,.14,300,1500);},
  radio:()=>{ruis(.09,.05,1800,2200);toon(1300,.07,.03,'sine',.08);},
  inhaal:()=>{ruis(.45,.12,500,1900);toon(660,.12,.04,'triangle',.05);toon(880,.16,.04,'triangle',.15);},
  modus:()=>{toon(220,.5,.05,'sawtooth',0,900);},
  pit:()=>{for(let i=0;i<4;i++)ruis(.12,.12,2400,3200,i*.14);},
  sc:()=>{toon(720,.2,.06,'square');toon(540,.2,.06,'square',.22);toon(720,.2,.06,'square',.44);},
  regen:()=>ruis(1.4,.09,3000,1400),
  fout:()=>ruis(.7,.12,1500,500),
  fin:()=>[523,659,784,1047].forEach((f,i)=>toon(f,.3,.07,'triangle',i*.1)),
  win:()=>[523,523,523,698,880,784,880,1047].forEach((f,i)=>toon(f,.28,.08,'triangle',[0,.12,.24,.36,.54,.72,.84,1][i])),
  koop:()=>[660,880,1320].forEach((f,i)=>toon(f,.18,.06,'triangle',i*.07)),
  open:()=>{ruis(.4,.1,400,2600);[523,659,784,988,1318].forEach((f,i)=>toon(f,.3,.06,'sine',.15+i*.08));},
};

/* Muziek staat los van de geluidjes: SITE_SOUND.on is voor de geluidjes, MUZIEK.aan voor de muziek.
   Er is nog geen muziek. Zet klaar op true zodra ze er is: dan verschijnt de knop in het menu, en vraagt de speler MUZIEK.aan voor hij iets afspeelt.
   bij(aan) wordt opgeroepen als de speler de muziek aan- of uitzet. */
const MUZIEK={klaar:false,aan:true,bij:null,
  zet(v){MUZIEK.aan=v;try{localStorage.setItem('racebaas-muziek',v?'aan':'uit');}catch(e){}MUZIEK.knop();if(MUZIEK.bij)MUZIEK.bij(v);},
  knop(){const b=document.getElementById('muziekknop');if(!b)return;b.hidden=!MUZIEK.klaar;b.textContent='\u266B Muziek '+(MUZIEK.aan?'aan':'uit');b.setAttribute('aria-pressed',MUZIEK.aan);b.onclick=()=>MUZIEK.zet(!MUZIEK.aan);}};
try{MUZIEK.aan=localStorage.getItem('racebaas-muziek')!=='uit';}catch(e){}
MUZIEK.knop();
