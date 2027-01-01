// De regels van Rinkelburcht: natuurkunde (Rapier), munten, prijzen, levels en bewaren. Tekent niets en maakt geen geluid.
// Alles wat er gebeurt, gaat als gebeurtenis naar meld(naam, gegevens); index.html maakt er beeld, geluid en tekst van.
// Draait ook in Node, zodat tools/rinkelburcht-balans.js potjes kan naspelen.
const SCHUIF=(function(){
const S={};
/* ---------- maten: x naar rechts, y omhoog, z naar de speler toe ---------- */
const M=S.M={R:.5,D:.15,B:3,VOOR:5.4,GOOT:1.4,DUWH:.5,DUWMID:-1.6,DUWUIT:1.05,ACHTER:-3.75,VAL:-3.2,DIEP:-1.6,PRIJS:.5,REUS:1.45,REUSD:.3};
const DT=S.DT=1/40,MISPUNT=3,PERIODE=4.2,MAX=S.MAX=230;
/* ---------- munten ---------- */
// waarde: munten die je ervoor terugkrijgt, xp: ervaring, van: vanaf welk level ze vallen, kans: hoe vaak tegenover de andere
const SOORT=S.SOORT={
  goud:{waarde:1,xp:1},
  rood:{waarde:5,xp:3,van:1,kans:5,naam:'Rode munt'},
  ster:{waarde:1,xp:25,van:2,kans:3,naam:'Sterrenmunt'},
  muur:{waarde:1,xp:5,van:3,kans:2.4,naam:'Murenmunt'},
  regen:{waarde:1,xp:5,van:4,kans:2,naam:'Regenmunt'},
  reus:{waarde:1,xp:5,van:6,kans:2,naam:'Reuzenmunt'},
  cadeau:{waarde:1,xp:5,van:8,kans:2,naam:'Cadeaumunt'},
  grote:{waarde:10,xp:10,naam:'De reus'},
};
const BIJZONDER=S.BIJZONDER=['rood','ster','muur','regen','reus','cadeau'];
/* ---------- prijzen: 8 reeksen van PER; een volledige reeks geeft munten en kronen, en de eerste 5 keer ook een blijvend voordeel ---------- */
// dingen: [model in prijzen.js, naam, kleur van de vonken]. De plaats in de lijst is de plaats in prijzen.webp en in de opslag.
const REEKS=S.REEKS=[
  {id:'boer',naam:'Boerderij',dingen:[['koe','Koe','#ffffff'],['varken','Varken','#ff9fb8'],['schaap','Schaap','#fff6e4'],['kip','Kip','#ffb347'],['paard','Paard','#c07a3a'],['konijn','Konijn','#e8d8c8']],voordeel:t=>'Nieuwe munt elke '+String(S.tempo(t)).replace('.',',')+' seconden'},
  {id:'jungle',naam:'Jungle',dingen:[['leeuw','Leeuw','#ffb02e'],['aap','Aap','#b87a48'],['olifant','Olifant','#9ab4d8'],['papegaai','Papegaai','#ff4a4a'],['tijger','Tijger','#ff9020'],['giraf','Giraf','#ffc84a']],voordeel:t=>'Je bakje vult zich tot '+10*t+' munten hoger'},
  {id:'zee',naam:'Zee',dingen:[['dolfijn','Dolfijn','#6ab8ff'],['octopus','Octopus','#c07aff'],['krab','Krab','#ff6a3a'],['schildpad','Schildpad','#6ad06a'],['haai','Haai','#7a9ab8'],['zeepaardje','Zeepaardje','#ffb02e']],voordeel:t=>'Muren blijven '+(25+6*t)+' seconden staan'},
  {id:'bril',naam:'Brilletjes',dingen:[['zonnebril','Zonnebril','#ffd24a'],['hartjesbril','Hartjesbril','#ff5a8a'],['sterrenbril','Sterrenbril','#ffe05a'],['duikbril','Duikbril','#4ad0e8'],['leesbril','Leesbril','#c07a3a'],['skibril','Skibril','#ff6ad0']],voordeel:t=>'Bijzondere munten vallen '+8*t+'% vaker'},
  {id:'speel',naam:'Speelgoed',dingen:[['beer','Teddybeer','#d89a58'],['eend','Badeend','#ffd02e'],['auto','Autootje','#ff4a3a'],['robot','Robot','#9ac0e0'],['tol','Tol','#ff5a5a'],['treintje','Treintje','#4ad07a']],voordeel:t=>'De schudmeter is '+10*t+'% sneller vol'},
  {id:'snoep',naam:'Snoep',dingen:[['lolly','Lolly','#ff6aa8'],['donut','Donut','#ff9ac8'],['ijsje','IJsje','#ffc8d8'],['cupcake','Cupcake','#a8e0ff'],['gombeer','Gombeer','#6ae04a'],['chocolade','Chocolade','#a8683a']],voordeel:t=>'Rode munten vallen '+20*t+'% vaker'},
  {id:'vlinder',naam:'Vlinders',dingen:[['monarch','Monarch','#ff9420'],['morpho','Blauwe morpho','#4fd0ff'],['citroen','Citroenvlinder','#fff25a'],['pauwoog','Dagpauwoog','#e83a28'],['smaragd','Smaragdvlinder','#6cf07a'],['roos','Rozenvlinder','#ffa6d2']],voordeel:t=>'Beestjes en cadeautjes vallen '+10*t+'% vaker'},
  {id:'vis',naam:'Vissen',dingen:[['anemoonvis','Anemoonvis','#ff8a2a'],['doktersvis','Doktersvis','#3a6cff'],['citroenvis','Citroenvis','#ffe11e'],['goudvis','Goudvis','#ff5a3a'],['kogelvis','Kogelvis','#e8c080'],['zebravis','Zebravis','#ffffff']],voordeel:t=>'Je krijgt '+3*t+' munten extra per level'},
];
const PER=S.PER=6,AANTAL=REEKS.length*PER;
S.ding=p=>REEKS[Math.floor(p/PER)].dingen[p%PER];
/* ---------- winkel: je betaalt met kronen, die je krijgt voor levels, prijzen en volle reeksen ---------- */
S.KROON={prijs:1,level:2,reeks:5};
S.HULP=[   // boosts die je bewaart en zelf inzet
  {id:'muur',naam:'Muren',prijs:4,uitleg:'Er valt een tijdje niets opzij.'},{id:'regen',naam:'Muntenregen',prijs:5,uitleg:'14 munten vallen erbij.'},{id:'reus',naam:'Reuzenmunt',prijs:6,uitleg:'De reus schokt alles vooruit.'},
];
const TOP=S.TOP=5;
/* ---------- bewaren ---------- */
const SLEUTEL='rinkelburcht-spel',LEVEL='rinkelburcht-level';
const nieuw=()=>({munten:40,bak:0,boost:{muur:1,regen:0,reus:0},dag:0,dagop:'',tijd:Date.now(),level:1,xp:0,meter:0,prijzen:new Array(AANTAL).fill(0),sinds:0,sindsPrijs:0,muur:0,fase:0,tafel:null,lang:0,gevangen:0,gespeeld:0,kronen:0,thema:'burcht',heeft:[]});
let B=S.B=nieuw(),wereld=null,RA=null,meld=()=>{},nr=1,wacht=0,klaarzetten=[],toeval=Math.random;
const getal=(v,d)=>typeof v==='number'&&isFinite(v)&&v>=0?v:d;
S.lees=()=>{
  const n=nieuw();let q=null;
  try{q=JSON.parse(localStorage.getItem(SLEUTEL));}catch(e){}
  if(q&&typeof q==='object'){
    for(const k of['munten','tijd','xp','meter','sinds','sindsPrijs','muur','fase','gevangen','gespeeld','kronen','bak','dag','lang'])n[k]=getal(q[k],n[k]);
    n.level=Math.max(1,Math.floor(getal(q.level,1)));
    // tot 18.04 waren de reeksen van 4: schuif alles naar zijn nieuwe plaats. Wat volledig was, blijft volledig: de nieuwe twee krijg je erbij
    if(Array.isArray(q.prijzen)&&q.prijzen.length===24){
      const o=q.prijzen.map(v=>getal(v,0));q.prijzen=n.prijzen.map((_,i)=>{const r=Math.floor(i/PER)*4,j=i%PER;return r>23?0:j<4?o[r+j]:Math.min(o[r],o[r+1],o[r+2],o[r+3]);});
      if(Array.isArray(q.tafel))for(const d of q.tafel)if(Array.isArray(d)&&d[0]==='prijs')d[1]=Math.floor(d[1]/4)*PER+d[1]%4;
    }
    if(Array.isArray(q.prijzen))n.prijzen=n.prijzen.map((_,i)=>Math.floor(getal(q.prijzen[i],0)));
    if(Array.isArray(q.tafel))n.tafel=q.tafel;if(Array.isArray(q.heeft))n.heeft=q.heeft.map(String);if(typeof q.thema==='string')n.thema=q.thema;if(typeof q.dagop==='string')n.dagop=q.dagop;if(q.boost)for(const k in n.boost)n.boost[k]=Math.floor(getal(q.boost[k],0));n.bak=Math.min(BAKTOP,n.bak);
  }
  B=S.B=n;
};
S.bewaar=()=>{
  if(wereld)B.tafel=S.dingen.filter(d=>!d.weg).map(d=>{const p=d.b.translation(),r=d.b.rotation();return[d.k,d.p].concat([p.x,p.y,p.z,r.x,r.y,r.z,r.w].map(v=>Math.round(v*1000)));});
  try{localStorage.setItem(SLEUTEL,JSON.stringify(B));localStorage.setItem(LEVEL,B.level);}catch(e){}
};
/* ---------- voordelen ---------- */
const vol=S.vol=i=>Math.min.apply(null,B.prijzen.slice(i*PER,i*PER+PER));   // hoe vaak reeks i volledig is
const trap=S.trap=id=>Math.min(TOP,vol(REEKS.findIndex(r=>r.id===id)));
S.loon=n=>60+15*Math.min(TOP,n);   // munten voor de n-de volledige reeks
// zoveel munten komen er vanzelf bij; wat je wint, mag erboven gaan
const BAKTOP=S.BAKTOP=6;S.maxMunten=()=>40+10*trap('jungle')+10*B.bak;S.bakPrijs=()=>[8,15,25,40,60,90][B.bak];
S.tempo=t=>15-1.5*t;   // seconden tot er een munt bij komt
S.perMunt=()=>S.tempo(trap('boer'));
S.meterVol=()=>Math.round(60/(1+.1*trap('speel')));   // elke gegooide munt telt voor 1, een munt die opzij valt voor MISPUNT
S.muurTijd=()=>25+6*trap('zee');
S.nodig=n=>Math.min(500,30+20*(n-1));
// munten die er met de tijd bij komen, ook als het spel dicht is. Geeft de seconden tot de volgende, of 0 als het bakje vol is.
S.bijvullen=()=>{
  const nu=Date.now(),per=S.perMunt()*1000,max=S.maxMunten();
  if(B.munten>=max||B.tijd>nu){B.tijd=nu;return B.munten>=max?0:per/1000;}
  const n=Math.floor((nu-B.tijd)/per);
  if(n>0){const m=Math.min(n,max-B.munten);B.munten+=m;B.tijd+=n*per;meld('bij',{n:m});if(B.munten>=max){B.tijd=nu;return 0;}}
  return(per-(nu-B.tijd))/1000;
};
/* ---------- de tafel ---------- */
S.dingen=[];S.duw={z:0,v:0};S.muur={y:-1.2};S.t=0;
let duwer=null,muren=null;
const vast=(hx,hy,hz,x,y,z,wr)=>wereld.createCollider(RA.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(wr===undefined?.35:wr));
S.start=async(f,rnd)=>{
  meld=f||meld;toeval=rnd||toeval;
  RA=RAPIERBUNDEL.default;await RA.init();S.bouw();
};
S.bouw=()=>{
  if(wereld)wereld.free();
  // de tafel helt heel licht naar de speler: zo schuiven de munten plat uit elkaar in plaats van zich op te stapelen
  wereld=new RA.World({x:0,y:-22,z:2.1});wereld.timestep=DT;wereld.integrationParameters.erp=.9;wereld.integrationParameters.predictionDistance=.01;   // .01 rekent een vijfde vlugger dan de gewone .002, met even nette stapels
 
  S.dingen=[];klaarzetten=[];wacht=0;
  const d=(M.VOOR-M.ACHTER+3)/2;
  vast(M.B,.5,d,0,-.5,M.VOOR-d);                                             // de tafel
  for(const k of[-1,1]){
    vast(.5,4,4,k*(M.B+.5),3.5,M.GOOT-4,.05);                                // zijkant achteraan
    vast(.1,4,4,k*(M.B+1.5),0,M.GOOT+4,.05);                                 // buitenkant van de goot
  }
  vast(M.B+1,4,.5,0,M.DUWH+.03+4,M.ACHTER-.5,.05);                           // achterwand, net boven de schuif
  vast(M.B+1,3,.05,0,6,M.GOOT+.3,0);                                         // glas bovenaan: munten vallen altijd op de schuif
  duwer=wereld.createRigidBody(RA.RigidBodyDesc.kinematicPositionBased());
  wereld.createCollider(RA.ColliderDesc.cuboid(M.B-.02,M.DUWH/2-.01,2.5).setTranslation(0,M.DUWH/2+.01,-2.5).setFriction(.35),duwer);
  muren=wereld.createRigidBody(RA.RigidBodyDesc.kinematicPositionBased().setTranslation(0,S.muur.y=B.muur>0?0:-1.2,0));
  for(const k of[-1,1])wereld.createCollider(RA.ColliderDesc.cuboid(.1,.6,(M.VOOR-M.GOOT)/2).setTranslation(k*(M.B+.1),.6,(M.VOOR+M.GOOT)/2).setFriction(.05),muren);
  zetDuwer(0);duwer.setTranslation({x:0,y:0,z:S.duw.z},true);
  const gelijk=B.lang===M.VOOR,oud=gelijk?[]:(B.tafel||[]).filter(r=>r[0]!=='goud'&&r[0]!=='grote');B.lang=M.VOOR;   // 18.02 had een kortere tafel
  if(B.tafel&&B.tafel.length>10&&gelijk){
    for(const r of B.tafel)if(SOORT[r[0]]||r[0]==='prijs'&&r[1]>=0&&r[1]<AANTAL)maak(r[0],r[1],r[2]/1000,r[3]/1000,r[4]/1000,{x:r[5]/1000,y:r[6]/1000,z:r[7]/1000,w:r[8]/1000});
  }else{beginTafel();oud.forEach((r,i)=>{if(SOORT[r[0]]||r[0]==='prijs'&&r[1]>=0&&r[1]<AANTAL)maak(r[0],r[1],-2+i%4*1.3,1.1+Math.floor(i/4)*.3,4-i%3*1.3,draai(0));});}
};
function beginTafel(){
  const h=Math.sqrt(3)*.53;
  for(let laag=0;laag<2;laag++)for(let i=0;i*h<6;i++)for(let j=0;j<5;j++){
    if(laag&&toeval()<.88)continue;
    const x=-2.35+j*1.06+(i%2?.5:0)+(laag?-.2:0),z=4.9-i*h-(laag?.3:0);
    if(Math.abs(x)<2.6&&z>-.7)maak(laag&&toeval()<.05?'rood':'goud',-1,x+(toeval()-.5)*.04,.08+laag*.17,z,draai(toeval()*6));
  }
  for(let i=0;i<5;i++)maak('goud',-1,-2.2+i*1.08,M.DUWH+.1,-2.05,draai(0));
  maak('prijs',25,-.9,.8,3.4,draai(.4));maak('prijs',Math.floor(toeval()*24),1.2,.8,1.6,draai(-.5));
}
const draai=a=>({x:0,y:Math.sin(a/2),z:0,w:Math.cos(a/2)});
function maak(k,p,x,y,z,r,v){
  const b=wereld.createRigidBody(RA.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(r).setLinearDamping(.05).setAngularDamping(k==='prijs'?.9:.5)),
    c=k==='prijs'?RA.ColliderDesc.roundCuboid(.3,.34,.3,.1).setDensity(.55):k==='grote'?RA.ColliderDesc.cylinder(M.REUSD/2,M.REUS).setDensity(1.6):RA.ColliderDesc.roundCylinder(M.D/2-.025,M.R-.025,.025).setDensity(1);
  c.setFriction(.16).setRestitution(.04);wereld.createCollider(c,b);
  if(v)b.setLinvel(v,true);
  const d={id:nr++,k,p:p===undefined?-1:p,b,px:x,py:y,pz:z,q0:r,x,y,z,q:r,vy:0,weg:false,uit:0};
  S.dingen.push(d);return d;
}
function zetDuwer(dt){
  B.fase=(B.fase+dt/PERIODE)%1;const z=M.DUWMID+M.DUWUIT*Math.sin(B.fase*Math.PI*2);
  S.duw.v=dt?(z-S.duw.z)/dt:0;S.duw.z=z;
}
/* ---------- wat de speler doet ---------- */
S.gooi=x=>{   // false: even wachten, 'op': geen munten meer
  if(wacht>0)return false;
  if(B.munten<1)return'op';
  if(S.dingen.length>=MAX+60)return false;
  if(B.munten>=S.maxMunten())B.tijd=Date.now();
  B.munten--;B.gespeeld++;wacht=.24;
  if(B.meter<S.meterVol()&&++B.meter>=S.meterVol())meld('metervol',{});
  let k='goud';
  // de speler gooit altijd goud; op een vast gemiddelde valt er iets bijzonders bij
  val(k,-1,vrij(x));
  B.sinds++;B.sindsPrijs++;
  if(B.sinds>6&&toeval()<.075*(1+.08*trap('bril'))){B.sinds=0;klaar(kiesMunt(),-1,.5);}
  if(B.sindsPrijs>25&&toeval()<.035*(1+.1*trap('vlinder'))){B.sindsPrijs=0;klaar('prijs',kiesPrijs(),.7);}
  return true;
};
// de vrijste plek tegen de achterwand, hoogstens een munt van waar de speler tikt
function vrij(x){
  let best=x,laagst=1e9;
  for(let i=0;i<15;i++){
    const q=Math.ceil(i/2)*(i%2?.15:-.15),px=Math.max(-M.B+.55,Math.min(M.B-.55,x+q));let vol=Math.abs(q)*.12;
    for(const d of S.dingen)if(!d.uit&&d.y>M.DUWH-.1&&d.z<M.VAL+1.1)vol+=Math.max(0,1-Math.hypot(d.x-px,d.z-M.VAL)/(2*M.R));
    if(vol<laagst-.001){laagst=vol;best=px;}
  }
  return best;
}
// een munt valt plat, vlak tegen de achterwand, en hard: zo duwt ze de andere opzij in plaats van erop te blijven liggen; een prijs of de reus heeft meer plaats nodig
function val(k,p,x){
  const a=toeval()*3,groot=k==='grote';
  return maak(k,p,x,groot?5:k==='prijs'?3.4:2.3,groot?M.ACHTER+M.REUS+.1:k==='prijs'?M.VAL+.15:M.VAL,draai(a),{x:0,y:groot||k==='prijs'?-3:-5,z:0});
}
const klaar=(k,p,na,x)=>klaarzetten.push({k,p,na,x:x===undefined?(toeval()-.5)*2*(M.B-1.2):x});
function kiesMunt(){
  const l=BIJZONDER.filter(k=>SOORT[k].van<=B.level),w=k=>SOORT[k].kans*(k==='rood'?1+.2*trap('snoep'):1);
  let s=0;for(const k of l)s+=w(k);s*=toeval();for(const k of l)if((s-=w(k))<=0)return k;return'rood';
}
function kiesPrijs(){   // wat je nog het minst hebt, komt vaker
  const w=B.prijzen.map(n=>1/Math.pow(1+n,1.5));let s=w.reduce((a,b)=>a+b,0)*toeval();
  for(let i=0;i<AANTAL;i++)if((s-=w[i])<=0)return i;return AANTAL-1;
}
S.schud=()=>{
  if(B.meter<S.meterVol())return false;
  B.meter=0;schudden();return true;
};
const schudden=()=>{schok(2.6,1.5);meld('schud',{});};
S.koop=id=>{const h=S.HULP.filter(h=>h.id===id)[0];if(!h||B.kronen<h.prijs)return false;B.kronen-=h.prijs;B.boost[id]++;return true;};
S.koopBak=()=>{const p=S.bakPrijs();if(!p||B.kronen<p)return false;B.kronen-=p;B.bak++;return true;};
S.koopThema=t=>{if(B.heeft.indexOf(t.id)>=0||!t.prijs)return true;if(B.kronen<t.prijs)return false;B.kronen-=t.prijs;B.heeft.push(t.id);return true;};
// een bewaarde boost inzetten
S.zet=id=>{if(!B.boost[id])return false;B.boost[id]--;doe(id);return true;};
/* ---------- dagbeloning: 7 dagen, één gemiste dag mag ---------- */
S.DAGEN=[15,20,25,30,40,50,100];
const dagtekst=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
S.dag=()=>{   // de dag van de week (1 tot 7) die klaarligt, of 0 als je hem vandaag al had
  const d=new Date(),nu=dagtekst(d);if(B.dagop===nu)return 0;if(!B.dagop)return 1;
  const q=B.dagop.split('-'),n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(+q[0],q[1]-1,+q[2]))/864e5);
  if(!(n>0))return 0;              // de klok staat terug
  return n>2?1:B.dag%7+1;          // twee dagen of meer gemist: opnieuw vanaf dag 1
};
S.haalDag=()=>{const n=S.dag();if(!n)return null;B.dag=n;B.dagop=dagtekst(new Date());B.munten+=S.DAGEN[n-1];let p=-1;if(n===7){p=kiesPrijs();pak(p,{x:0,y:0,z:M.VOOR});}return{dag:n,munten:S.DAGEN[n-1],p};};
function doe(k){
  if(k==='muur'){B.muur=Math.max(B.muur,0)+S.muurTijd();meld('muur',{});}
  if(k==='regen'){for(let i=0;i<14;i++)klaar('goud',-1,.3+i*.13);meld('regen',{});}
  if(k==='reus'){klaar('grote',-1,.5,(toeval()-.5)*2);meld('reus',{});}
  if(k==='cadeau'){klaar('prijs',kiesPrijs(),.5);klaar(kiesMunt(),-1,1);meld('cadeau',{});}
}
function schok(op,voor){
  for(const d of S.dingen){if(d.weg)continue;const m=d.b.mass(),z=d.z>-3?1:.3;d.b.applyImpulse({x:(toeval()-.5)*m*.7,y:m*op*(.6+toeval()*.5)*z,z:m*voor*(.6+toeval()*.6)*z},true);}
}
/* ---------- verloop ---------- */
function xp(n){
  B.xp+=n;
  while(B.xp>=S.nodig(B.level)){
    B.xp-=S.nodig(B.level);B.level++;const m=5+Math.min(12,B.level)+3*trap('vis');B.munten+=m;B.kronen+=S.KROON.level;
    const nieuwe=BIJZONDER.filter(k=>SOORT[k].van===B.level)[0];
    if(nieuwe)klaar(nieuwe,-1,.9);else if(B.level%2)klaar('prijs',kiesPrijs(),.9);else klaar(kiesMunt(),-1,.9);
    let boost='';if(B.level%2===0){boost=S.HULP[B.level/2%3].id;B.boost[boost]++;}
    meld('level',{level:B.level,munten:m,boost});
  }
}
function pak(p,plek){
  const r=Math.floor(p/PER),oud=vol(r);B.prijzen[p]++;const nu=vol(r),loon=nu>oud?S.loon(nu):0;B.munten+=loon;B.kronen+=S.KROON.prijs+(loon?S.KROON.reeks:0);
  meld('prijs',{p,plek,vol:nu>oud?nu:0,loon,reeks:r});xp(20);
}
let golf=[];   // wanneer de laatste munten over de rand gingen
function gevangen(d){
  const plek={x:d.x,y:d.y,z:d.z};if(d.k==='prijs')return pak(d.p,plek);
  golf=golf.filter(t=>S.t-t<1);golf.push(S.t);if(golf.length>=7){golf=[];B.munten+=2;meld('golf',{munten:2});}
  const s=SOORT[d.k];B.munten+=s.waarde;B.gevangen+=s.waarde;meld('munt',{k:d.k,plek,waarde:s.waarde});xp(s.xp);
  doe(d.k);
}
S.stap=()=>{
  S.t+=DT;wacht-=DT;zetDuwer(DT);duwer.setNextKinematicTranslation({x:0,y:0,z:S.duw.z});
  if(B.muur>0){B.muur-=DT;if(B.muur<=0){B.muur=0;meld('muurweg',{});}}
  const my=B.muur>0?0:-1.25;S.muur.y+=Math.max(-DT*1.5,Math.min(DT*2.5,my-S.muur.y));muren.setNextKinematicTranslation({x:0,y:S.muur.y,z:0});
  for(let i=klaarzetten.length-1;i>=0;i--){const q=klaarzetten[i];if((q.na-=DT)<=0&&S.dingen.length<MAX+10){klaarzetten.splice(i,1);val(q.k,q.p,q.x);meld('val',{k:q.k,p:q.p});}}
  wereld.step();
  let weg=false;
  for(const d of S.dingen){
    const p=d.b.translation(),vy=d.vy;
    d.px=d.x;d.py=d.y;d.pz=d.z;d.q0=d.q;d.x=p.x;d.y=p.y;d.z=p.z;d.q=d.b.rotation();d.vy=d.b.linvel().y;
    if(d.k==='grote'&&!d.neer&&vy<-2&&d.vy>-1){d.neer=true;schok(2.2,1.9);meld('bons',{});}
    if(vy<-4&&d.vy>-1.5&&d.y>-.2)meld('tik',{v:-vy});
    if(!d.uit&&d.y<-.35){
      if(d.z>M.VOOR-.1||Math.abs(d.x)<M.B-.1){d.uit=1;gevangen(d);}
      else{d.uit=2;if(d.k!=='prijs'){const top=S.meterVol(),was=B.meter;B.meter=Math.min(top,B.meter+MISPUNT);meld('mis',{k:d.k});if(was<top&&B.meter>=top)meld('metervol',{});}else meld('mis',{k:'prijs',p:d.p});}
    }
    if(d.y<-5||!(Math.abs(d.x)<20)){d.weg=weg=true;}
  }
  if(weg)S.dingen=S.dingen.filter(d=>{if(d.weg)wereld.removeRigidBody(d.b);return!d.weg;});   // pas na de lus: schok() raakt alle dingen aan
};
return S;
})();
if(typeof module!=='undefined')module.exports=SCHUIF;
