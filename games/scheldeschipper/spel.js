/* Scheldeschipper: opstart, menu, geluid, toetsen en het aanmeren. De regels staan in regels.js, de schermen in schermen.js. */
(function(){ 'use strict';
const KM=window.KM,K=KM.regels,U=KM.ui,SC=KM.schermen,$=id=>document.getElementById(id);
const SP=KM.spel={};
let gestart=false,menuOpen=false;
if(window.SITE_VERSION)$('ver').textContent=SITE_VERSION;
$('pic').src='handleiding/'+(KM.licht?'klassiek/':'')+'voorplaat.webp?v='+(window.SITE_VERSION||'');

/* ---------- geluid: echte opnames, zie klank/LICENTIES.txt ---------- */
SITE_VOORLEES.aan=true;   // uitleg laten voorlezen; het geluid gaat dan zachter
let zacht=1;SITE_VOORLEES.bij=b=>{zacht=b?.2:1;lussen();};
let ac=null,stemmen=0;const KLANKEN={},LUS={motor:[.1,6.1],haven:[.1,21.1]},loopt={};
function haalKlank(){
  if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  for(const n of['hoorn','hoorn-groot','motor','haven','bons','klap','touw','kassa','munten','tik','krat','tanken','hamer','golf','zeil'])
    fetch('klank/'+n+'.mp3?v='+(window.SITE_VERSION||'')).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ja,nee)=>ac.decodeAudioData(b,ja,nee))).then(b=>{KLANKEN[n]=b;}).catch(()=>{});
}
const aan=()=>!window.SITE_SOUND||SITE_SOUND.on;
KM.klank=(n,v,hoog)=>{
  if(!aan()||!gestart)return;haalKlank();const b=KLANKEN[n];if(!b||stemmen>7)return;
  try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=hoog||1;g.gain.value=(v===undefined?.7:v)*zacht;s.connect(g);g.connect(ac.destination);stemmen++;s.onended=()=>{stemmen=Math.max(0,stemmen-1);};s.start();}catch(e){}
};
// motor en havengeluid lopen door. Krijgt de pagina een verse AudioContext (version.js), dan begint de klok opnieuw en starten wij ook opnieuw.
const wil={motor:0,haven:0};let toer=1,klokZag=0;
function lussen(){
  const stil=!aan()||!gestart||document.hidden||menuOpen;
  if(ac&&ac.currentTime<klokZag)for(const n in loopt)delete loopt[n];
  if(ac)klokZag=ac.currentTime;
  for(const n in wil){
    const v=stil?0:wil[n]*zacht,l=loopt[n];
    if(v>0&&!l&&KLANKEN[n]&&ac)try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=KLANKEN[n];s.loop=true;s.loopStart=LUS[n][0];s.loopEnd=LUS[n][1];g.gain.value=0;s.connect(g);g.connect(ac.destination);s.start(0,LUS[n][0]);loopt[n]={s,g};}catch(e){}
    const q=loopt[n];if(!q)continue;
    try{q.g.gain.setTargetAtTime(v,ac.currentTime,.25);if(n==='motor')q.s.playbackRate.setTargetAtTime(toer,ac.currentTime,.3);if(!v){if((q.uit=(q.uit||0)+1)>6){q.s.stop();delete loopt[n];}}else q.uit=0;}catch(e){delete loopt[n];}
  }
}
setInterval(lussen,250);
document.addEventListener('visibilitychange',()=>{stemmen=0;lussen();});
KM.sfeer=n=>{wil.haven=n==='varen'?.12:n==='aanmeren'?.3:.4;wil.motor=n==='varen'?.22:n==='aanmeren'?.16:0;toer=n==='varen'?1:.8;lussen();};

/* ---------- menu, start en vragen ---------- */
const open_=id=>{const e=$(id);return e&&!e.hidden;};
// staat er iets over het spel, dan staat het varen stil
SP.stil=()=>!gestart||menuOpen||document.hidden||!$('briefvak').hidden||open_('nieuw')||open_('nieuwtel')||open_('handleiding');
SP.menu=()=>{
  if(menuOpen||!gestart)return;menuOpen=true;K.bewaar();toets={};lussen();
  const s=KM.S;$('stand').textContent='Dag '+s.dag+'. Je geld, '+(s.boten.length>1?'boten':'boot')+' en lading zijn samen '+K.kort(K.vermogen())+' waard.';$('paused').hidden=false;SITE_FOCUS($('verder'),$('paused'));
};
const verder=()=>{$('paused').hidden=true;menuOpen=false;lussen();};
$('verder').onclick=verder;
let zeker=0;
$('opnieuw').onclick=()=>{
  // twee keer tikken: alles is anders weg
  if(performance.now()-zeker>4000){zeker=performance.now();$('opnieuw').textContent='Zeker? Je boot en je geld zijn dan weg';setTimeout(()=>{$('opnieuw').textContent='Opnieuw beginnen';},4000);return;}
  if(performance.now()-zeker<400)return;
  zeker=0;$('opnieuw').textContent='Opnieuw beginnen';K.nieuw();K.bewaar();verder();SP.verder();
};
// ga naar waar de speler gebleven was
SP.verder=()=>{
  const s=KM.S;
  if(s.reis){if(s.reis.fase==='aanmeren')SP.naarHaven();else SC.toon('varen');return;}
  SC.toon('haven');
  if(s.aankomst)SC.aankomst();else if(!SITE_UITLEG(['haven'],SP.nakijken))SP.nakijken();
};
// zit de speler zonder geld, lading en brandstof? Dan is er altijd een uitweg
SP.nakijken=()=>{
  if(!$('briefvak').hidden||SC.nu!=='haven')return;if(SC.bankbericht()||SC.vlootpost()||SC.rangbericht())return;const n=K.nood();
  // wie al een basishaven had voor ze meer opbracht (19.47), krijgt het een keer uitgelegd
  if(!n&&KM.basis.is()&&!KM.S.voordeelGezien){const B=KM.data.BASIS,p=x=>Math.round(x*100)+' procent';SC.brief({titel:'Je basishaven brengt meer op',html:'<p>Breng je waren van elders naar <b>'+K.haven(KM.S.basis.haven).naam+'</b>, dan krijg je er voortaan <b>'+p(B.thuis)+' meer</b> voor.</p><p>De bemanning van een boot die je klaarzet, krijgt nog <b>'+p(B.loon)+'</b> van de winst in plaats van '+p(KM.data.VLOOT.loon)+'.</p>',lees:true,knoppen:[{tekst:'Oké',soort:'hoofd',doe:()=>{KM.S.voordeelGezien=true;K.bewaar();}}],na:()=>{if(KM.S.voordeelGezien)SP.nakijken();}});return;}
  if(!n){const q=KM.stappen.nieuws();   // er is een onderdeel vrijgekomen
    if(q)SC.brief({titel:q.haven?'Nieuwe haven: '+q.haven:'Nieuw: '+q.naam.toLowerCase(),html:'<p>'+KM.stappen.uitleg(q.id,'</p><p>')+'</p><p><small>Later teruglezen? Het staat in de handleiding, in het menu.</small></p>',lees:true,knoppen:[{tekst:q.knop||'Bekijken',soort:'hoofd',doe:()=>{KM.stappen.gemeld(q.id);SC.toon(q.ga||q.id,q.arg);}},{tekst:'Later',doe:()=>KM.stappen.gemeld(q.id)}],na:()=>SP.nakijken()});return;}
  const geef=()=>{K.helpUitNood();KM.klank(n.soort==='werf'?'hamer':'munten',.7);SC.toon('haven');SP.nakijken();};
  if(n.soort==='werf')SC.brief({titel:'Te veel schade',html:'<p>Met zoveel schade geraak je hier niet weg, en je hebt geen geld voor de werf. De werfbaas lapt ze gratis op'+(n.tot?' tot '+n.tot+' procent schade':'')+'. Dat duurt een dag.</p>',lees:true,knoppen:[{tekst:'Dank je',soort:'hoofd',doe:geef}]});
  else SC.brief({titel:'Werk aan de kade',html:'<p>Je hebt te weinig geld om nog uit te varen. De havenmeester heeft werk voor je: een dag laden en lossen voor <b>'+K.euro(n.loon)+'</b>.</p>',lees:true,knoppen:[{tekst:'Aan het werk',soort:'hoofd',doe:geef}]});
};
const oudToon=SC.toon;
SC.toon=(n,a)=>{oudToon(n,a);if(n==='haven'&&gestart&&!KM.S.aankomst)SP.nakijken();};

/* ---------- aanmeren ---------- */
let A=null,toets={};   // A: wat er tijdens het aanmeren loopt
SP.aanmeer=()=>A;   // voor de tester
let beeldKlaar=null;
const haal=src=>new Promise((ja,nee)=>{const s=document.createElement('script');s.async=false;s.src=src+'?v='+(window.SITE_VERSION||'');s.onload=ja;s.onerror=()=>nee(new Error(src));document.head.appendChild(s);});
function haalBeeld(){   // het havenbeeld: 3D in mooi, pixels in klassiek (en als 3D niet lukt)
  if(beeldKlaar)return beeldKlaar;
  const plat=()=>haal('haven2d.js');
  return beeldKlaar=KM.licht?plat():Promise.all(['../racebaas/lib/three-0.149.min.js','boten3d.js','haven3d.js'].map(haal)).catch(e=>{console.warn('3D lukt niet, het lichte beeld neemt over',e);return plat();});
}
SP.naarHaven=()=>SC.toon('aanmeren');
const TIP={varen:n=>'Meer aan bij kade '+n,tevlug:()=>'Te snel: zet de telegraaf op stop',scheef:()=>'Leg je boot langs de kade',vast:()=>'Goed zo, de trossen gaan vast'};
SC.S.aanmeren={open(el){
  const s=KM.S,R=s.reis,b=K.actief(),t=K.type(b),h=K.haven(R.naar);
  $('s-aanmeren').querySelector('.balk .plaat span').textContent=h.naam;
  el.innerHTML='<div class="havenbeeld"></div><div class="opdracht"><span>Even laden…</span></div>';
  const q=A={el,H:null,beeld:null,hut:null,klap:0,raf:0,klaar:0,stuur:0,gas:0,rust:0,weg:false};
  haalBeeld().then(()=>{
    if(q.weg)return;
    const H=q.H=KM.varen.maak({haven:h,boot:t,schade:b.schade,zaad:R.zaad,uitdaging:R.uitdaging});
    const prijs=K.sleepPrijs();
    q.hut=U.stuurhut(el,{prijs:K.kort(prijs),stuur:v=>{if(!toets.l&&!toets.r)H.stuur=v;},gas:v=>{H.gas=q.gas=v;},sleepboot:()=>{
      if(H.klaar||H.sleept||SP.stil())return;const kan=Math.min(prijs,Math.floor(K.budget()));
      SC.brief({titel:K.slepers()>1?'Sleepboten roepen?':'Sleepboot roepen?',html:'<p>'+(K.slepers()>1?'Je schip is zo groot dat er <b>'+K.slepers()+' sleepboten</b> komen. Ze leggen':'De sleepboot legt')+' je veilig aan de kade voor <b>'+K.euro(prijs)+'</b>.</p>'+(kan<prijs?'<p>Zoveel heb je niet. De schipper neemt genoegen met '+K.euro(kan)+'.</p>':'')+(kan>s.geld?'<p>Je hebt zelf '+K.euro(Math.floor(s.geld))+'. De rest, '+K.euro(Math.ceil(kan-s.geld))+', leen je van de bank.</p>':''),
        knoppen:[{tekst:K.slepers()>1?'Ja, roep ze':'Ja, roep hem',soort:'hoofd',doe:()=>{H.slepers=K.slepers();H.sleepboot();q.hut.zet({gas:0,stuur:0,sleepboot:{uit:true}});KM.klank('hoorn',.6,1.2);}},{tekst:'Zelf varen'}]});
    }});
    // zoveel beeld zit onder de balk en de stuurhut
    q.rand=()=>{const r=q.hut.ruimte(),top=$('s-aanmeren').querySelector('.balk').getBoundingClientRect().height+44;return{boven:top,onder:r.onder,links:r.links,rechts:r.rechts};};
    const houder=el.querySelector('.havenbeeld'),vol=K.vulling(b),lading={vol:vol.deel,lading:vol.soort};
    try{q.beeld=KM.haven.open(houder,H,{rand:q.rand(),lading:lading});}catch(e){
      if(KM.licht)throw e;console.warn('3D lukt niet, het lichte beeld neemt over',e);houder.innerHTML='';
      haal('haven2d.js').then(()=>{if(!q.weg)q.beeld=KM.haven.open(houder,H,{rand:q.rand(),lading:lading});});
    }
    const namen=s.reizen<=1?['aanmeren','stuurhut']:['aanmeren'];SITE_UITLEG(namen);
    let vorig=performance.now();const tip=el.querySelector('.opdracht span');let oudTip='';
    const lus=n=>{
      if(q.weg)return;const stil=SP.stil();
      // staat het spel stil, teken dan nog even en laat de gsm daarna rusten: tien keer per seconde kijken of het weer verder gaat
      if(stil)q.hut.los();if(!stil)q.rust=0;else if(++q.rust>10){vorig=n;setTimeout(()=>{if(!q.weg)q.raf=requestAnimationFrame(lus);},100);return;}
      q.raf=requestAnimationFrame(lus);if(n-vorig<10.5)return;   // een scherm van 120 beelden per seconde krijgt er 60
      const dt=Math.min(.1,(n-vorig)/1000);vorig=n;
      if(!stil&&!q.klaar){
        // pijlen links en rechts draaien het wiel mee, loslaten draait het terug
        const wilS=(toets.r?1:0)-(toets.l?1:0);
        if(wilS||q.toetste){const v=(wilS?2.2:3)*dt,d=wilS-q.stuur;q.stuur=Math.abs(d)<=v?wilS:q.stuur+Math.sign(d)*v;H.stuur=q.stuur;q.hut.zet({stuur:q.stuur});q.toetste=!!wilS||q.stuur!==0;}else q.stuur=H.stuur;
        H.stap(dt);toer=.72+Math.abs(H.gas)*.5;wil.motor=.1+Math.abs(H.gas)*.16;
        const k=H.klappen[H.klappen.length-1];if(k&&k.t!==q.klap){q.klap=k.t;KM.klank('bons',Math.min(1,.45+k.kracht),1.05-k.kracht*.25);if(k.kracht>.3)KM.klank('klap',k.kracht);if(navigator.vibrate)try{navigator.vibrate(30);}catch(e){}q.auw=n;}
        // de trossen: je hoort ze zodra je ze ziet vastgrijpen, en pas opnieuw als de boot echt weg geweest is
        if(H.tros>.3&&!q.touw){q.touw=1;q.touwTijd=H.tijd;KM.klank('touw',.9);}else if(q.touw&&H.tros<=0&&H.tijd-q.touwTijd>3)q.touw=0;
        const ts=H.sleept?(K.slepers()>1?'De sleepboten brengen':'De sleepboot brengt')+' je naar kade '+H.kade.nr:n-(q.auw||-9e9)<1800?'Dat kraakte: '+Math.round(H.schade)+' procent schade':H.anker&&H.tijd<7&&H.toestand()==='varen'?'Een schip voor anker: vaar er rustig omheen':TIP[H.toestand()](H.kade.nr);
        if(ts!==oudTip){oudTip=ts;tip.textContent=ts;}
        if(H.klaar){q.klaar=n;tip.textContent='Aangemeerd!';wil.motor=0;if(!q.touw)KM.klank('touw',.9);KM.klank(t.L>60?'hoorn-groot':'hoorn',.45);}
      }
      q.hut.zet({knopen:H.knopen});
      if(q.beeld)q.beeld.teken(stil?0:dt);
      if(q.klaar&&n-q.klaar>1500&&!stil){K.kom_aan({schade:H.schade,sleepboot:!!H.metSleepboot});K.onthoud();SC.toon('haven');SC.aankomst();}
    };
    q.raf=requestAnimationFrame(lus);
  }).catch(e=>{console.error(e);el.querySelector('.opdracht span').textContent='Het havenbeeld laadt niet. Herlaad het spel.';beeldKlaar=null;});
},weg(){const q=A;A=null;toets={};if(!q)return;q.weg=true;cancelAnimationFrame(q.raf);if(q.hut)q.hut.weg();if(q.beeld&&q.beeld.weg)q.beeld.weg();}};
addEventListener('resize',()=>{if(A&&A.beeld&&A.beeld.maat){A.beeld.maat(A.rand());A.rust=0;}});

/* ---------- toetsen ---------- */
const GAS=()=>U.STANDEN.map(s=>s.g);   // van vol naar achteruit
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){if(menuOpen)verder();else if(SC.briefWeg)SC.briefWeg();else if(gestart){if(SC.nu==='haven'||SC.nu==='varen'||SC.nu==='aanmeren')SP.menu();else SC.terug();}return;}
  if(e.key==='p'&&gestart&&SC.nu!==''){menuOpen?verder():SC.briefWeg||SP.menu();return;}
  const pijl={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'o',ArrowDown:'n'}[e.key];if(!pijl)return;
  if(A&&A.H&&!SP.stil()){
    e.preventDefault();
    if(pijl==='l'||pijl==='r'){toets[pijl]=true;A.toetste=true;}
    else if(!e.repeat&&!A.H.klaar&&!A.H.sleept){const g=GAS();let i=0;g.forEach((v,j)=>{if(Math.abs(v-A.gas)<Math.abs(g[i]-A.gas))i=j;});i=Math.max(0,Math.min(g.length-1,i+(pijl==='o'?-1:1)));A.gas=A.H.gas=g[i];A.hut.zet({gas:g[i]});KM.klank('tik',.4);}
    return;
  }
  const r=document.querySelector('.scherm:not([hidden]) .rol');if(r&&gestart&&!menuOpen&&(pijl==='o'||pijl==='n')){e.preventDefault();r.scrollTop+=pijl==='o'?-70:70;}
});
addEventListener('keyup',e=>{const p={ArrowLeft:'l',ArrowRight:'r'}[e.key];if(p)toets[p]=false;});
addEventListener('blur',()=>{toets={};});
document.addEventListener('visibilitychange',()=>{if(A)A.rust=0;if(document.hidden){toets={};if(KM.S)K.bewaar();}});
addEventListener('pagehide',()=>{if(KM.S)K.bewaar();});

/* ---------- opstart ---------- */
const bestond=K.lees();
SC.bouw();SC.toon('haven');
$('go').disabled=false;$('go').textContent=bestond&&KM.S.reizen?'Verder spelen':'Start';
$('go').onclick=()=>{
  if(gestart)return;gestart=true;haalKlank();$('start').hidden=true;K.bewaar();SP.verder();
  haalBeeld().catch(()=>{beeldKlaar=null;});   // alvast ophalen, zodat het er is bij de eerste haven
};
SITE_RECORD(()=>gestart&&[K.RECORD,K.vermogen()]);

const P=KM.licht?'klassiek/':'';
SITE_HELP([
  ['Zo speel je'],
  [P+'haven','De haven','Koop waren op de <b>markt</b>, kies op de <b>zeekaart</b> een haven en verkoop ze daar voor meer. Met de winst koop je een grotere boot.','breed'],
  ['','Het vlokje',KM.ui.vlok()+' Zalm, bananen en sinaasappels moeten <b>gekoeld</b> blijven. Dat kan enkel in een boot met een koelruim; die heeft in de botenwinkel hetzelfde vlokje. De vrachtboot en het koelschip koelen vis en fruit, de containerschepen enkel fruit.'],
  ['','Welke boot laadt wat?','Er zijn <b>22 waren</b>, maar niet elke boot kan alles laden. Met een grotere boot krijg je er meer bij: bananen en zalm met een koelruim, graan en steenkool los in het ruim, olie in een tanker, vloeibaar gas in een gastanker, auto\u2019s en tractoren in een autoschip. In de botenwinkel staat wat elke boot laadt.'],
  [P+'markt','De markt','Tik op <b>+</b> om te kopen en op <b>−</b> om te verkopen. Vasthouden gaat sneller. Groen is goedkoop: dan koop je best. Prijzen veranderen elke dag. Van sommige waren ligt er maar weinig: is iets <b>uitverkocht</b>, vul je ruim dan aan met iets anders.','breed'],
  ['','Aankomen en alles verkopen','Kom je aan, dan zie je op het briefje wat de brandstof kostte, wat je <b>opdracht</b> opbracht en hoeveel <b>winst</b> je lading hier geeft, met het totaal eronder. Met <b>Alles verkopen</b> verkoop je je lading ineens. Tik eerst op een rij om die lading aan boord te houden. Het hoeft niet: bij een tussenstop ga je gewoon naar de markt of de kade. De vracht van een opdracht blijft altijd aan boord.'],
  [P+'direct','Recht aan de klant','Met je roeiboot verkoop je aan cafés en winkels op de kade. Waren uit een andere haven brengen daardoor <b>een kwart meer</b> op.','breed'],
  [P+'kaart','De zeekaart','Tik op een haven: je ziet hoeveel dagen het varen is, hoeveel brandstof je nodig hebt en wat ze er graag kopen. Naar een haven met een <b>grijze bol</b> kan je boot niet. Zoom met twee vingers, of tik op <b>Alle havens</b>.','breed'],
  ['','Veel of schaars','Ligt er in een haven <b>veel</b> van iets, dan is het er goedkoop. Is het er <b>schaars</b>, dan is het er duur. Koop dus waar er veel is en verkoop waar het schaars is. Elke dag komen en gaan er schepen, dus de hoeveelheden en de prijzen schommelen. Verkoop je een heel grote partij tegelijk, dan krijg je er per ton minder voor. Hoe groter je schip, hoe grotere partijen je met volle winst verkoopt.'],
  ['Wat er gaandeweg bij komt'],
  ['','De borden op de kade','<b>Handel:</b> markt, opdrachten en hangar. <b>Onderhoud:</b> tanken en werf. <b>Rederij:</b> botenwinkel en vloot. <b>Kantoor:</b> bank, logboek en later het havenkantoor. Is er iets dringends, zoals een bijna lege tank, dan zie je dat al op het bord.'],
  ['','Stap voor stap','Je begint met de markt, tanken, de werf en de botenwinkel. De rest komt er een voor een bij, met uitleg. Wat nog op slot is, staat grijs op het bord, met wanneer het vrijkomt.'],
  ['','Prijzen vergelijken',KM.stappen.uitleg('prijzen','<br>')],
  ['','Opdrachten',KM.stappen.uitleg('opdrachten','<br>')],
  ['','Logboek',KM.stappen.uitleg('logboek','<br>')],
  [P+'bank','De bank',KM.stappen.uitleg('bank','<br>'),'breed'],
  [P+'havenkantoor','Het havenkantoor',KM.stappen.uitleg('havenkantoor','<br>'),'breed'],
  ['','Een tekort',KM.stappen.uitleg('tekort','<br>')],
  ['','Je vloot',KM.stappen.uitleg('vloot','<br>')],
  ['','Varen met meer boten',KM.stappen.uitleg('samen','<br>')],
  ['','Je rang','Je begint als matroos en klimt op. Elke nieuwe rang geeft een kleine premie. In de haven staat je rang onder je geld: tik erop en je ziet het volgende doel. Een rang houdt niets tegen.'],
  ['','De hangar',KM.stappen.uitleg('hangar','<br>')],
  ['','Wereldmarkt',KM.stappen.uitleg('wereld','<br>')],
  ['','Je bestemming',KM.stappen.uitleg('bestemming','<br>')],
  ['','Je basishaven',KM.stappen.uitleg('basis','<br>')],
  ['','Prestige',KM.stappen.uitleg('prestige','<br>')],
  ['Varen en aanmeren'],
  [P+'aanmeren','Aanmeren','Volg de <b>stippellijn</b> naar het vak aan de kade. Vaar traag, leg je boot evenwijdig en zet de telegraaf op stop. De trossen trekken je de laatste meter erin.','breed'],
  [P+'stuurhut','Wiel en telegraaf','Draai het <b>wiel</b> om te sturen; los draait het terug. Met de <b>telegraaf</b> kies je hoe hard je vaart. Een boot remt niet vanzelf: zet hem op tijd op stop of achter.','breed'],
  ['','Schip voor anker','Soms ligt er in de haven een schip <b>in de weg</b>. De stippellijn loopt er ruim omheen: volg ze rustig. In een smalle haven komt dat niet voor.'],
  ['','De sleepboot','Lukt het niet? De rode knop roept een <b>sleepboot</b>. Die legt je zonder schade aan de kade. Voor een groot schip komen er twee of drie. De prijs staat op de knop en hangt af van hoe lang je boot is.'],
  ['','Toetsenbord','Pijl links en rechts draaien het wiel, pijl op en neer zetten de telegraaf een stand hoger of lager. Escape opent het menu.'],
  ['','Onderweg','Soms vaar je door een storm, heb je wind mee of drijft er een kist in het water. Je ziet het op de kaart al liggen.'],
  ['','Ruwe zee','Zie je <b>hoge golven</b> op de kaart, dan kan een klein stukje van je lading overboord gaan, hoogstens 5 procent van één soort. Op een kalme zee en op de rivier verlies je nooit iets.'],
  ['Je boot'],
  [P+'tanken','Tanken','Elke dag varen kost brandstof. In elke haven kun je <b>bijtanken</b>, maar niet overal is het even duur. Is je tank te leeg, dan zegt de zeekaart dat voor je vertrekt. Is de tank van een kleine zeeboot net te klein voor een reis, dan maakt ze onderweg een <b>tankstop</b>. Een oceaanschip wordt bijgevuld door een <b>tankschip</b>. De prijs zie je voor je vertrekt.','breed'],
  [P+'werf','Schade en herstellen','Een klap tegen de kade of een storm geeft <b>schade</b>. Je boot wordt er trager van en stuurt moeilijker. De werf herstelt ze. Boven 80 procent mag je niet uitvaren.','breed'],
  [P+'winkel','De botenwinkel','Er zijn <b>15 boten</b>. Een grotere boot laadt meer, maar draait trager en kan niet in elke haven. Je oude boot ruil je in. Elke boot laadt andere waren.','breed'],
  ['','Hoe vol is je boot?','Kijk naar de boot zelf: leeg ligt ze hoog op het water, en hoe meer je koopt, hoe meer <b>lading</b> je aan boord ziet liggen.'],
  ['','Zonder geld','Je kunt niet verliezen. Kan je niet meer uitvaren, dan is er werk aan de kade of lapt de werfbaas je boot gratis op.'],
  ['','Echte prijzen','De boten, waren en brandstof hebben richtprijzen uit 2026. Wat een haven meer of minder betaalt, is voor het spel verzonnen.'],
]);
})();
