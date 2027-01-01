// Racebaas: de regels van de race, zonder tekenwerk. Verander je hier iets, draai dan tools/racebaas-balans.js.
/* ---------- banden ---------- */
// zes droge soorten zoals in de regels van 2027, van C1 (hard) tot C6 (zachtst), en twee regenbanden: intermediair (I) en wet (W)
const GRIP=[0,.008,.016,.024,.033,.042],DUUR=[13.5,11.4,9.4,7.6,6,4.7];
const SOORT={H:{naam:'Hard',kleur:'#17181d'},M:{naam:'Medium',kleur:'#ffd21e'},Z:{naam:'Zacht',kleur:'#ff3b30'},I:{naam:'Intermediair',kort:'Inter',kleur:'#2fc561'},W:{naam:'Wet',kleur:'#2d8cff'}};
const NATBAND={I:1,W:1},DROOGBANDEN=['Z','M','H'],BANDEN=['Z','M','H','I','W'];
/* Hoeveel trager een regenband is dan een gewone band op een droge baan, volgens hoe nat de baan is (0 droog, 1 kletsnat): [nat, verlies] met rechte lijnen ertussen.
   Op vochtig asfalt (0,25 tot 0,65) wint de intermediair, daarboven de wet, eronder een gewone band. */
const NATVERLIES={I:[[0,.042],[.3,.02],[.55,.032],[1,.13]],W:[[0,.08],[.5,.048],[.75,.041],[1,.044]]};
const uitTabel=(t,x)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]||i===t.length-1){const a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*kl((x-a[0])/(b[0]-a[0]),0,1);}};
const natWoord=n=>n>.65?'nat':n>.18?'vochtig':'droog';   // zo heet de baan op het scherm
/* Het weerbericht: per derde van de race een teken. w is een eigen toevalsreeks, zodat het bericht bij dezelfde race altijd hetzelfde is.
   Zon, wolken en regen kloppen altijd. Eén druppel is twijfel: in ongeveer de helft van die gevallen regent het echt. Het begin is altijd zeker. */
const TWIJFEL=.45;
function weerbericht(R,w){
  const Tr=R.T.T*R.ronden,c=R.T.c,p=c.regen*.75,u=[];
  for(let i=0;i<3;i++){const a=Tr*i/3,b=Tr*(i+1)/3;let h=0;for(const q of R.buien)if(Math.min(b,q[1])-Math.max(a,q[0])>Tr*.01)h=Math.max(h,q[2]);u.push(h);}
  return u.map((h,i)=>{const x=w(),y=w();
    if(h)return i&&x<TWIJFEL?'druppel':h>.65?'stort':'regen';
    if(i&&x<TWIJFEL*p/(1-p))return'druppel';
    return u[i-1]||u[i+1]||y<c.regen?'wolk':'zon';});
}
const buiWoord=k=>k>.65?'stortbui':'lichte bui';
const bandNr=(c,b)=>c.banden['HMZ'.indexOf(b)];

/* ---------- de race ---------- */
/* De race duurt op het scherm langer dan in de berekening: één echte seconde is TRAAG seconden hier. Zo duurt een race 3 tot 4 minuten.
   De tijd van een pitstop staat overal in echte seconden, zodat de teller klopt. */
const TRAAG=.56;
// De tegenstanders: de teams en rijders van 2027, enkel met hun naam. De kleuren zijn van ons. r: de twee rijders (zie RIJDERS in spullen.js)
// met hoeveel sneller of trager ze zijn dan het gemiddelde van de klasse, volgens de eindstand van 2026. Mercedes blijft dus in elke klasse het sterkst.
// bat: welke batterijfunctie het team heeft (zie BATTERIJFUNCTIES in spullen.js) en vanaf welke klasse; ervoor is het een gewone.
const TEAMS=[
  {naam:'Jouw team',a:'#ff7a1a',b:'#14213d'},
  {naam:'Mercedes',a:'#1cc7b2',b:'#10151c',bat:['lang',5],r:[['ANT',.0205],['RUS',.0155]]},
  {naam:'Ferrari',a:'#d4121f',b:'#ffe14a',bat:['schild',5],r:[['LEC',.014],['HAM',.0148]]},
  {naam:'Red Bull',a:'#26348f',b:'#ff4d5e',bat:['remkracht',4],r:[['VER',.0175],['HAD',.009]]},
  {naam:'McLaren',a:'#ffb52e',b:'#1d3f8f',bat:['dubbel',3],r:[['NOR',.015],['PIA',.0118]]},
  {naam:'Racing Bulls',a:'#f2f4f8',b:'#3355ff',bat:['snelstart',3],r:[['LAW',.007],['LIN',.0035]]},
  {naam:'Alpine',a:'#ff6fb5',b:'#1c3fc4',bat:['slipstream',4],r:[['GAS',.005],['COL',.0025]]},
  {naam:'Haas',a:'#aab1bf',b:'#c3202b',bat:['dubbel',6],r:[['BEA',.0012],['CAM',-.004]]},
  {naam:'Audi',a:'#a5794a',b:'#17171c',bat:['duo',7],r:[['HUL',-.0008],['BOR',-.0002]]},
  {naam:'Williams',a:'#43a0ff',b:'#ffffff',bat:['slipstream',6],r:[['SAI',-.0015],['ALB',-.003]]},
  {naam:'Aston Martin',a:'#0f7a4b',b:'#d6f74a',bat:['schild',8],r:[['ALO',-.0025],['STR',-.0065]]},
  {naam:'Cadillac',a:'#3b3f4a',b:'#e6c36a',bat:['remkracht',8],r:[['PER',-.0058],['BOT',-.007]]},
];
const INVAL=.0045;   // hoeveel trager een invaller is dan de rijder die hij vervangt
const PUNTEN=[25,18,15,12,10,8,6,4,2,1],SPRINT=[8,7,6,5,4,3,2,1];   // wie lager eindigt, krijgt er geen
const NIVEAU=[0,.001,.0115,.021,.031,.039,.046,.054,.0635,.073,.082];
// Vangrail: wie een seizoen niet stijgt, krijgt de volgende keer iets tragere tegenstanders, tot hij weer meedoet.
const HULP=[0,.012,.034,.06];
const hulpVan=v=>HULP[Math.min(v||0,HULP.length-1)];
const TRAP=.0025;   // topklasse: verschil per stap van B.top (zie spullen.js)
const niveau=k=>k<=10?NIVEAU[k]:k<=15?.082+(k-10)*.0098:.131+(k-15)*.0025;   // hoeveel sneller de tegenstand per klasse wordt
const functieVan=(t,klasse)=>TEAMS[t].bat&&klasse>=TEAMS[t].bat[1]?TEAMS[t].bat[0]:'gewoon';
const rondenVan=(c,sprint)=>sprint?Math.round(c.ronden*.55):c.ronden;   // een sprint is iets meer dan de helft
/* mijn: twee keer {code,naam,k:{snel,bocht,kracht,pit,modus,tempo,inhalen,verdedigen,banden,start,regen},band,boost,bat,ploeg}   bat: de functie van de batterij, ploeg: hoe goed het pitteam is
   k.* zijn punten zoals in de garage; 8 is een beginner */
const PERPUNT={snel:.00102,bocht:.00078,tempo:.00085};   // hoeveel sneller een auto rijdt per punt: snel op rechte stukken, bocht in de bochten, tempo overal
const pitTijd=p=>kl(3.8-.055*p,2.1,3.9),boostPlus=v=>6+v*.25;   // wat een boost bij een eigenschap optelt
/* Wat een boost deze rijder op dit circuit oplevert, met dezelfde getallen als in de race. k: de punten van auto en rijder.
   Bij snel, bocht en tempo: seconden per ronde, zoals op de klok. Bij pit: seconden per stop. */
/* Vijf boosts doen nog iets extra, want met alleen punten leverden ze bijna niets op. slijt: maal de slijtage. pit: zoveel seconden korter, maar nooit korter dan min, en zonder fouten.
   inhalen: durf: haalt ook in met iets minder snelheid, kans: extra kans per seconde, zuig: sterker in de slipstream. verdedigen: maal de kans dat iemand voorbij raakt.
   modus: kracht, duur en laden van de inhaalmodus. Nameten: node tools/racebaas-balans.js boosts */
const BOOSTEXTRA={slijt:.5,pit:2,pitMin:1.2,durf:.003,kans:.25,zuig:.004,muur:.45,kracht:1.35,duur:1.2,laad:1.2};
/* Het pitteam (PITSPEC in spullen.js), elk van 0 tot 8 trainingen. wissel: zoveel korter per training, op elke stop. zeker: maal de kans op een fout en de
   schommeling tussen twee stops. weg: zoveel vlotter optrekken uit de box. Enkel voor het team van de speler: de anderen trainen niet. Nameten: node tools/racebaas-balans.js pitteam */
const PLOEGK={wissel:.02,zeker:.11,vast:.0625,weg:.075,pech:.12},GEENPLOEG={wissel:0,zeker:0,weg:0};
const ploegTijd=q=>1-PLOEGK.wissel*(q?q.wissel:0),pechKans=q=>Math.max(0,PLOEGK.pech*(1-PLOEGK.zeker*q.zeker));
/* Hoe lang een stop duurt, voor elk team. Afgesteld op echte stops van 2025 en 2026 (f1pace.com, the-race.com, formula1.com): de beste stop van een race duurt 1,9 tot 2,4 s, een heel seizoen
   gemiddeld 2,4 tot 3,1 s per team, en 7 tot 30 op de 100 stops duren langer dan 3 s. Dus: bijna altijd vlot met een kleine schommeling, soms een wiel dat even klemt (0,5 tot 1,4 s erbij)
   en heel soms een grote fout (2 tot 4 s erbij). a.goed: hoe lang hij zonder die fout geduurd had. PITFOUT: maal de kans op een fout, per team, naar hun vastheid in 2025. */
const PITFOUT=[1,.9,.5,.7,1.4,.7,1.1,1.2,1,1.3,1,1.3];
function maakStop(a){
  const kalm=1-PLOEGK.vast*a.ploeg.zeker,mis=a.boost!=='pit'&&rnd()<pechKans(a.ploeg)*PITFOUT[a.team];
  a.goed=(a.pitt+(a.kapot?ONGELUK.neus:0))*(1+(Math.min(.35,-Math.log((1-rnd())*(1-rnd()))*.055)-.08)*kalm);   // de meeste rond het gemiddelde, met een staartje naar trager
  a.stopt=a.goed+(mis?rnd()<.17?2+rnd()*2:.5+rnd()*.9:0);a.haper=mis?Math.floor(rnd()*4):-1;a.stop=a.stopt*TRAAG;
}
const WIELNAAM=['vooraan','vooraan','achteraan','achteraan'];
const stopTekst=a=>{const t=a.stopt.toFixed(1).replace('.',',')+' seconden';return a.haper>=0?'Een wiel '+WIELNAAM[a.haper]+' klemde! De pitstop duurde '+t+'.':a.stopt<=a.pitt*.98?'Heel vlotte pitstop: '+t+'!':'Pitstop klaar in '+t+'.';};
const boostPit=(p,q)=>Math.max(BOOSTEXTRA.pitMin,(pitTijd(p)-BOOSTEXTRA.pit)*ploegTijd(q));
function boostWinst(T,k,b,ploeg_){
  const p=boostPlus(k[b]);if(b==='pit')return pitTijd(k.pit)*ploegTijd(ploeg_)-boostPit(k.pit,ploeg_);if(!PERPUNT[b])return 0;
  if(T.recht===undefined){let a=0,t=0;for(let i=0;i<T.N;i++){a+=T.R[i]/T.V[i];t+=1/T.V[i];}T.recht=a/t;}   // deel van de ronde op rechte stukken
  return PERPUNT[b]*p*(b==='snel'?T.recht:b==='bocht'?1-T.recht:1)*T.T*5.4;
}
function maakRace(o){
  const T=o.baan,c=T.c,sprint=!!o.sprint,R={T,sprint,ronden:rondenVan(c,sprint),t:0,cars:[],sc:null,scGeweest:0,nat:0,regen:0,buien:[],nieuws:[],klaar:false,eersteFin:0,klasse:o.klasse,mist:0,verwacht:null,snelste:null,momenten:[]};
  const n=niveau(o.klasse)-hulpVan(o.hulp)+TRAP*(o.top||0),ref=8+(o.klasse-1)*1.35;
  // het weer
  const w=o.weer||zaad(Math.floor(rnd()*1e9)),Tr=T.T*R.ronden;
  // een bui: [begin, einde, hoe hard het regent]. Soort: een lichte bui, een stortbui, of een bui die onderweg harder of zachter wordt
  const u=w(),zacht=.42+w()*.14,hard=.86+w()*.14;R.soortBui=u<.42?'licht':u<.74?'stort':'wissel';
  if(w()<(o.kans===undefined?c.regen:o.kans)){const a=w()<.22?-20:Tr*(.18+w()*.5),d=Tr*(.3+w()*.4),h=a+d*.5;
    if(u<.74)R.buien.push([a,a+d,u<.42?zacht:hard]);else R.buien.push([a,h,u<.87?zacht:hard],[h,a+d,u<.87?hard:zacht]);}
  R.natStart=!!R.buien[0]&&R.buien[0][0]<0;if(R.natStart)R.nat=R.regen=R.buien[0][2];
  if(!sprint&&w()<.42||o.sc){const wie=1+Math.floor(w()*(TEAMS.length-1));R.pech={t:Tr*(.25+w()*.45),team:wie,wie:Math.floor(w()*2)};if(rnd()<ONGELUK.pech)R.pech.deel='veer';}
  const _=undefined,maak=(team,j,code,naam,bat)=>{const bf=BATTERIJFUNCTIES[bat]||BATTERIJFUNCTIES.gewoon;return{bat:bf.id,bf,id:R.cars.length,team,j,sl:team?team+'-'+j:'#'+j,code,naam,s:0,v:0,lat:0,dlat:(rnd()-.5)*3,band:'M',slijt:0,mode:1,kracht:1,modus:bf.begin,modusAan:0,mf:1,remt:0,pit:null,inpit:0,stop:0,stops:0,soorten:{},ronde:0,rt:0,best:0,fin:0,uit:0,spin:0,pas:null,pasT:0,gang:0,rem:0,ingehaald:0,pakt:0,blok:0,ploeg:GEENPLOEG,
    // alles wat er later nog bij komt, ook van het beeld. Zo zijn alle auto's voor de browser van dezelfde vorm, en dat rekent veel vlugger. Een nieuw veld? Zet het hier bij als undefined.
    mij:_,k:_,boost:_,x:_,ps:_,pb:_,inh:_,ver:_,regenk:_,startk:_,slijtf:_,laad:_,pitt:_,mk:_,md:_,ml:_,stuk:_,wachtRegen:_,ruis:_,kwali:_,gridlat:_,grid:_,reactie:_,stopNa:_,pos:_,s0:_,p0:_,zij0:_,krimp:_,denk:_,gat:_,voor:_,buren:_,straks:_,dw:_,vast:_,kant:_,
    lap:_,lapk:_,blauw:_,blauwk:_,blauwT:_,rest:_,vak:_,lp:_,wacht:_,schuin:_,gestopt:_,doel:_,pitnr:_,opzij:_,van:_,goed:_,stopt:_,haper:_,w1:_,w2:_,fout:_,hand:_,nietPit:_,stootNr:_,schildGemeld:_,zk:_,laatste:_,finT:_,finPos:_,straf:_,totaal:_,eind:_,kapot:_,breuk:_,schade:_,
    af:_,kbest:_,fase:_,run:_,sec:_,secb:_,ks:_,ks2:_,uitT:_,vers:_,foutR:_,foutOp:_,foutM:_,hoek:_,vlat:_,vv:_,rood:_,kip:_,zicht:_,naamT:_,lb:_,stootTel:_,geteld:_,klonk:_,weggekeken:_};};
  o.mijn.forEach((m,j)=>{
    const a=maak(0,j,m.code,m.naam,m.bat),k=m.k;a.mij=true;a.k=k;a.boost=m.boost||null;
    const b=a.boost,x={snel:k.snel,bocht:k.bocht,kracht:k.kracht,pit:k.pit,modus:k.modus,tempo:k.tempo,inhalen:k.inhalen,verdedigen:k.verdedigen,banden:k.banden,start:k.start,regen:k.regen};
    if(b&&x[b]!==undefined)x[b]+=boostPlus(x[b]);
    a.x=x;
    a.ps=PERPUNT.snel*(x.snel-17)+PERPUNT.tempo*(x.tempo-8);a.pb=PERPUNT.bocht*(x.bocht-23)+PERPUNT.tempo*(x.tempo-8);
    const f=.0005*(k[c.rijder]-ref);a.ps+=f;a.pb+=f;   // de rijdersstat die op dit circuit telt
    if(c.deel==='snel')a.ps+=.0005*(k.snel-ref*2);if(c.deel==='bocht')a.pb+=.0004*(k.bocht-ref*2.7);if(c.deel==='kracht')x.kracht*=1.2;if(c.deel==='pit')x.pit*=1.2;
    a.inh=x.inhalen;a.ver=x.verdedigen;a.regenk=x.regen;a.startk=x.start+a.bf.start;
    a.slijtf=slijtVan(x.banden);a.laad=.75+.02*x.kracht;a.pitt=pitTijd(x.pit);
    a.mk=(.022+.0008*x.modus)*a.bf.kracht;a.md=(2.6+.07*x.modus)*a.bf.duur;a.ml=(.75+.02*x.modus)*a.bf.laad;
    if(b==='banden')a.slijtf*=BOOSTEXTRA.slijt;if(b==='modus'){a.mk*=BOOSTEXTRA.kracht;a.md*=BOOSTEXTRA.duur;a.ml*=BOOSTEXTRA.laad;}
    a.ploeg=m.ploeg||GEENPLOEG;a.pitt=b==='pit'?boostPit(k.pit,a.ploeg):a.pitt*ploegTijd(a.ploeg);
    a.band=m.band||'M';if(SCHADE[m.stuk]){a.stuk=m.stuk;a.ps-=SCHADETRAAG;a.pb-=SCHADETRAAG;}   // schade van een vorige race die nog niet hersteld is
    R.cars.push(a);
  });
  for(let t=1;t<TEAMS.length;t++)ploeg(t).forEach((r,j)=>{
    // k: hoe goed de rijder is in elke spec, tegenover een gemiddelde rijder. Een goede starter is dat dus ook bij de tegenstander.
    const a=maak(t,j,r.code,r.naam,functieVan(t,o.klasse)),z=zaad(t*31+j*7+o.klasse*3),p=n+r.kracht+(z()-.5)*.004-.0035-.001*Math.min(7,o.klasse),k=q=>ref+((r.k?r.k[q]:8)-8.5)*1.6;
    a.ps=p+(z()-.5)*.008;a.pb=2*p-a.ps;a.inh=k('inhalen');a.ver=k('verdedigen');a.regenk=k('regen');a.startk=k('start');a.slijtf=slijtVan(k('banden'));a.laad=1;a.pitt=kl(3.3-.05*o.klasse,2.4,3.3)+z()*.3;a.mk=.03*a.bf.kracht;a.md=3*a.bf.duur;a.ml=a.bf.laad;a.wachtRegen=.3+rnd()*1.1;
    a.band=sprint?(rnd()<.6?'M':'Z'):['M','Z','M','H'][Math.floor(rnd()*4)];
    R.cars.push(a);
  });
  if(R.nat>.3)for(const a of R.cars)if(!a.mij)a.band=besteBand(R,a,R.ronden);
  for(const a of R.cars){a.soorten[a.band]=1;a.ruis=0;}
  for(const a of R.cars)if(!a.mij&&!sprint)planAI(R,a);
  planOngeluk(R,o,Tr);
  // kwalificatie: iedereen een rondje op zachte banden
  for(const a of R.cars)a.kwali=T.T/(1+(a.ps+a.pb)/2+(rnd()-.5)*.022+(a.mij?.0006*(a.x.tempo-8):0));
  zetGrid(R,o.grid);
  return R;
}
function zetGrid(R,grid){
  const r=grid?grid.map(k=>R.cars.find(a=>a.sl===k)).filter(Boolean):R.cars.slice().sort((a,b)=>a.kwali-b.kwali);
  r.forEach((a,i)=>{a.s=-(11+i*STARTGAT);a.lat=startLat(R.T,i);a.gridlat=a.lat;a.grid=i+1;a.reactie=kl(.42-.009*a.startk+(rnd()-.3)*.3,.04,.7);});
  R.volg=r;
}
const slijtVan=b=>1.04/(1+.018*Math.max(0,b-8));   // de spec Banden: hoe hoger, hoe trager de banden slijten
// hoeveel ronden een rijder langer doet met een set mediums dan een beginner, op een gemiddeld circuit
const rondenExtra=b=>6.1*(1/slijtVan(b)-1/slijtVan(8));
const leven=(R,a,b)=>(NATBAND[b]?(b==='I'?10.5:12)/slijtNat(R,b):DUUR[bandNr(R.T.c,b)]/R.T.c.slijt)*R.T.c.ronden/9;
const slijtNat=(R,b)=>b==='I'?1+2.2*Math.max(0,.3-R.nat)/.3:1+2.2*Math.max(0,.6-R.nat)/.6;   // een regenband op een te droge baan slijt tot drie keer zo snel
function planAI(R,a){   // na hoeveel ronden de volgende stop komt
  const l=leven(R,a,a.band)/a.slijtf;a.stopNa=a.ronde+Math.max(a.slijt>.3?0:2,Math.round(l*(.72+rnd()*.16)*(1-a.slijt)));
}
const inBaan=a=>!a.uit&&!a.inpit;
function tempo(R,a){   // hoeveel sneller of trager dan de gewone snelheid op dit punt
  const T=R.T,r=T.R[T.i(a.s)];
  let p=1+a.ps*r+a.pb*(1-r)+a.ruis;
  if(NATBAND[a.band])p-=uitTabel(NATVERLIES[a.band],R.nat)-.0005*(a.regenk-8)*R.nat;
  else{p+=GRIP[bandNr(T.c,a.band)];p-=Math.max(0,R.nat-.06)*(.44-.003*a.regenk);}
  p-=.022*a.slijt+.075*Math.max(0,a.slijt-.75)/.25;if(a.slijt>=1)p-=.06;
  if(a.mode===2)p+=.014;else if(a.mode===0)p-=.014;
  if(a.modusAan>0)p+=a.mk*a.mf*(.35+.65*r);
  if(a.kapot)p-=ONGELUK.vleugel;
  return p;
}
// De inhaalmodus: wat hij doet, hangt af van de functie van de batterij (a.bf).
const heeftStoot=a=>a.modus>=1/a.bf.stoten-1e-6;   // genoeg lading voor een stoot
const belaagd=(R,a)=>{const b=R.volg.find(q=>q.voor===a&&inBaan(q)&&!q.fin);return!!b&&b.gat<1;};   // er zit iemand vlak achter mij
const mikt=(R,a)=>a.pos>1&&a.gat<1||a.bf.muur&&belaagd(R,a);
/* De pitstraat heeft twee stroken: de rijstrook (LANE) en de vakken (BOX). Een auto gaat opzij naar het vak van zijn team en laat de rijstrook vrij.
   Staat zijn ploegmaat er nog, dan wacht hij in het vak erachter, een plek terug in dezelfde strook. Is dat vak bezet door een ander team, dan wacht hij op de rijstrook.
   a.vak: hoever hij al opzij staat, 0 op de rijstrook en 1 in het vak   a.schuin: wat nog overblijft van zijn plaats op de baan bij het binnenrijden */
const VAKOPZIJ=BOX-LANE,PITGAT=AUTO+3;
// van de baan naar de pitstraat en terug: andere lijn, zelfde plek op het scherm (hoek en vlat zijn van het beeld)
function wisselLijn(a,van,naar,lat){if(a.hoek!==undefined){let d=naar.plek(a.s,0).a-van.plek(a.s,0).a;d-=Math.round(d/TAU)*TAU;a.hoek+=d;a.vlat=lat+(a.vlat===undefined?0:a.vlat-a.lat);}a.lat=lat;a.dw=0;}
function inPits(R,a){const T=R.T,o=plekVan(T,a);a.inpit=1;a.gestopt=0;a.pas=null;a.vak=0;a.pitnr=R.pitnr=(R.pitnr||0)+1;a.lp=0;a.wacht=0;const q=T.plek(a.s,a.lat),p=T.P.plek(a.s,LANE*T.zij);a.schuin=((q.x-p.x)*Math.sin(p.a)-(q.y-p.y)*Math.cos(p.a))*T.zij;wisselLijn(a,T,T.P,(LANE+a.schuin)*T.zij);restVan(T,a,o);}
function uitPits(R,a){const T=R.T,o=plekVan(T,a);a.inpit=0;a.vak=0;wisselLijn(a,T.P,T,(PITRAND+a.schuin)*T.zij);restVan(T,a,o);}
function restVan(T,a,o){a.rest=null;const p=plekVan(T,a);a.rest=[o.x-p.x,o.y-p.y];}   // het verschil tussen de twee lijnen verdwijnt al rijdend, zie plekVan
/* Een ander team laat zijn twee auto's niet samen komen: de tweede rijdt nog een ronde, tenzij het zijn laatste kans is. Dat doet hij ook als er een file staat tot aan de inrit. Zo staat de rijstrook niet vol wachtende auto's.
   Jouw auto's komen altijd binnen als je dat vraagt: achter jouw vak, het eerste van de rij, is er altijd plaats om te wachten. */
const stapelt=(R,a)=>!a.mij&&(a.ronde<R.ronden-1||!moetNogPitten(R,a))&&R.cars.some(c=>c!==a&&c.inpit&&(c.team===a.team?!c.gestopt||c.vak>.5:c.vak<.65&&c.v<90&&c.s-a.s<90&&c.s>=a.s));
const boxS=(R,a)=>(Math.floor((a.s+PITIN)/R.T.LEN))*R.T.LEN+boxPlek(a.team);   // de plaats van zijn vak in deze ronde
const vakVrij=(R,a,s)=>!R.cars.some(c=>c!==a&&c.inpit&&c.vak>.3&&Math.abs(c.s-s)<AUTO&&!(c.team===a.team&&c.s<=a.s));
function pitDoel(R,a){   // hoe snel hij mag in de pitstraat, en waar hij stopt
  let v=1e9;const rem=(d,w)=>Math.sqrt(w*w+840*Math.max(0,d));
  if(a.stop>0)return 0;
  if(!(a.vak>.65&&!a.gestopt))for(const c of R.cars)if(c!==a&&c.inpit&&(c.vak<.65||c.gestopt&&c.lp)){let d=c.s0-a.s0;if(d>0&&d<60)d=Math.min(d,Math.hypot(c.p0.x-a.p0.x,c.p0.y-a.p0.y));if(d<200&&(d>0||!d&&c.pitnr<a.pitnr))v=Math.min(v,d<PITGAT?c.v*(d<AUTO?.25:.7):rem(d-PITGAT,c.v));}
  if(a.gestopt){
    if(!a.lp&&R.cars.some(c=>{   // wegrijden mag pas als de rijstrook vrij is
      if(c===a||!c.inpit||c.vak>.65&&!(c.gestopt&&c.lp))return false;const d=c.s0-a.s0;
      if(d>=0)return d<(c.v>100?17:PITGAT);
      return-d<(c.v<20?AUTO-2:PITGAT+c.v*c.v/840)&&!(!c.gestopt&&boxS(R,c)<a.s-AUTO/2);}))return 0;
    return v;
  }
  const s=boxS(R,a),maat=R.cars.some(c=>c!==a&&c.team===a.team&&c.inpit&&(c.s>a.s||c.s===a.s&&c.pitnr<a.pitnr)&&c.s<s+AUTO),vrij=!maat&&vakVrij(R,a,s);
  a.wacht=vrij?0:1;a.doel=vrij?s:s-BOXGAT;a.opzij=vrij||a.vak>.3||vakVrij(R,a,a.doel)?1:0;
  const d=a.doel-a.s;
  if(d<1){a.v=0;if(vrij)maakStop(a);return 0;}
  return Math.min(v,rem(d,0)+6,d*20);
}
/* Wat er tijdens een pitstop te zien is, voor het beeld in 3D en in 2D: til = hoe hoog de auto op de krikken staat, en per wiel (0,1 vooraan, 2,3 achteraan)
   los = hoever het oude eraf is en aan = hoever het nieuwe erop zit, telkens 0 tot 1. Alles loopt in één beweging door: oud wiel weg, nieuw erop, zakken en weg.
   De vier wielen gaan altijd even vlot. Ging er iets fout, dan blijft enkel dat ene wiel (a.haper) hangen en wacht de auto erop. */
function pitFase(a){
  const nu=a.stop>0?a.stopt-a.stop/TRAAG:a.gestopt?1e3:0,g=(x,y)=>{const t=kl((nu-x)/(y-x),0,1);return t*t*(3-2*t);},d=a.goed||1,e=a.stopt||1;   // in echte seconden
  return{u:kl(nu/e,0,1),til:a.stop>0?g(0,.09*d)*(1-g(e-.1*d,e)):0,los:i=>g((.08+i*.012)*d,(.42+i*.012)*d),aan:i=>a.haper===i?g(.36*d,.6*d)*.62+g(e-.4*d,e-.12*d)*.38:g((.36+i*.012)*d,(.84+i*.012)*d)};}
function pitOpzij(R,a,stuk){   // opzij gaat hij enkel door te rijden
  if(!a.gestopt&&a.doel&&a.s>a.doel&&a.s-stuk<=a.doel){stuk-=a.s-a.doel;a.s=a.doel;}   // nooit voorbij zijn vak
  const z=R.T.zij,glad=x=>{x=kl(x,0,1);return x*x*(3-2*x);};a.schuin*=Math.exp(-stuk/80);
  if(a.gestopt){if(!a.lp&&stuk>0){a.lp=vakVrij(R,a,a.s+BOXGAT)?40:20;a.van=a.s;}if(a.lp)a.vak=1-glad((a.s-a.van)/a.lp);}
  else if(a.stop>0){a.vak=Math.min(1,a.vak+.08);a.lp=0;}
  else if(a.opzij&&a.vak<1){if(!a.lp){a.lp=vakVrij(R,a,a.doel-BOXGAT)&&!R.cars.some(c=>c!==a&&c.inpit&&!c.gestopt&&Math.abs(c.doel-a.doel+BOXGAT)<5)?40:20;}a.vak=Math.min(a.vak+stuk*.11,Math.max(a.vak,glad((a.lp-(a.doel-a.s))/(a.lp-3))));}
  a.lat=(LANE+a.schuin+a.vak*VAKOPZIJ)*z;
}
const magModus=(R,a)=>heeftStoot(a)&&!a.modusAan&&a.ronde>=a.bf.vanaf&&!R.sc&&!a.inpit&&!a.uit&&!a.fin&&a.slijt<1&&mikt(R,a);
function gebruikModus(R,a){
  if(!magModus(R,a))return false;
  a.modusAan=a.md;a.mf=1;a.modus=Math.max(0,a.modus-1/a.bf.stoten);a.stootNr=(a.stootNr||0)+1;
  if(a.bf.maat){const b=R.cars.find(q=>q.team===a.team&&q!==a);if(!b.uit&&!b.fin&&!b.inpit&&!b.modusAan){b.modusAan=b.md;b.mf=a.bf.maat;if(b.mij)meld(R,b,'Ik krijg een stoot mee van '+a.naam.split(' ')[0]+'!','maat');}}
  return true;
}
function waaromNiet(R,a){   // wat de rijder zegt als de inhaalmodus nu niet mag
  const f=a.bf;
  if(R.sc)return'Achter de safety car mag dat niet.';
  if(a.ronde<f.vanaf)return'De inhaalmodus mag pas vanaf ronde 2.';
  if(!heeftStoot(a))return f.volg>1?'Nog aan het laden. Vlak achter een ander gaat het veel sneller.':f.stoten>1?'Beide stoten zijn op, de batterij laadt nog.':'De batterij is nog aan het laden.';
  if(f.muur)return'Er zit niemand dichtbij, ik bewaar mijn schild.';
  return a.pos===1?'Ik rij op kop, ik hoef niemand in te halen!':'Dat mag pas binnen 1 seconde van mijn voorganger.';
}
// kan de auto nog binnenkomen? In de voorlaatste ronde voorbij de ingang van de pits is het te laat
const kanPit=(R,a)=>a.ronde<R.ronden-1||a.ronde===R.ronden-1&&((a.s%R.T.LEN)+R.T.LEN)%R.T.LEN<R.T.LEN-PITIN;
const moment=(R,soort,a,o)=>{R.momenten.push(Object.assign({soort,a:a.id,t:R.t,ronde:a.ronde,pos:a.pos},o));};   // iets voor de hoogtepunten na de race, zie hoogtepunten.js
function meld(R,a,t,soort){R.nieuws.push({a,t,soort});}
function besteBand(R,a,over){   // wat een verstandige tegenstander kiest
  // verwacht: waar de baan naartoe gaat. Regent het nog, dan wordt ze zo nat als de bui hard is; anders droogt ze op.
  const nat=R.regen>.2?(R.nat+Math.max(R.nat*.7,R.regen))/2:R.nat-.12;
  if(nat>.62)return'W';if(nat>.24)return'I';
  const k=['Z','M','H'];for(const b of k)if(leven(R,a,b)*.93>=over&&(!R.droog||Object.keys(a.soorten).length>1||!a.soorten[b]))return b;
  return a.soorten.H&&Object.keys(a.soorten).length<2?'M':'H';
}
function denkAI(R,a){
  const over=R.ronden-a.ronde+1-.1;a.mode=1;
  const nodigSoort=!R.sprint&&R.droog&&Object.keys(a.soorten).length<2;
  if(a.slijt<.45&&a.kracht>.6)a.mode=2;if(a.kracht<.25&&a.mode===2)a.mode=1;if(a.slijt>.82)a.mode=0;
  if(R.sc)a.mode=0;else if(over<2.2&&a.slijt<.8&&a.kracht>.08)a.mode=2;
  if(magModus(R,a)&&rnd()<.03)gebruikModus(R,a);
  denkPit(R,a,over,nodigSoort);
}
function denkPit(R,a,over,nodigSoort){
  if(a.pit||a.inpit||over<1||!kanPit(R,a))return;
  if(a.kapot&&over>1.6){a.pit=besteBand(R,a,over);return;}   // een vleugel kwijt: meteen een nieuwe halen
  const natfout=a.band==='W'?R.regen<.2?R.nat<.36:R.nat<.55&&R.regen<.6:a.band==='I'?R.nat<.17||R.nat>.76&&R.regen>.6:R.nat>.32;
  if(natfout){a.fout=(a.fout||0)+1/3;if(a.fout>a.wachtRegen*4&&over>1){const b=besteBand(R,a,over);if(b!==a.band)a.pit=b;}return;}
  a.fout=0;if(NATBAND[a.band]){if(a.slijt>.86&&over>1.5)a.pit=besteBand(R,a,over);return;}if(R.sprint)return;
  if(a.ronde>=a.stopNa&&(over>1.6||nodigSoort)&&(a.slijt+over/leven(R,a,a.band)>.98||nodigSoort)||R.sc&&a.slijt>.38&&over>2&&nodigSoort||nodigSoort&&over<(a.j&&R.cars.some(c=>c!==a&&c.team===a.team&&!c.uit&&moetNogPitten(R,c))?3.2:2.2))a.pit=besteBand(R,a,over);
}
/* Het team regelt het zelf voor een eigen rijder: pitstops, banden, tempo en inhaalmodus.
   Wat de speler zelf aantikte, gaat voor: a.hand is tot wanneer zijn tempo blijft staan, a.nietPit tot wanneer het team niet binnenroept. */
function denkTeam(R,a){
  const over=R.ronden-a.ronde+.9,nodigSoort=!R.sprint&&R.droog&&Object.keys(a.soorten).length<2,maat=R.cars[1-a.j];
  if(a.stopNa===undefined){a.wachtRegen=.35;planAI(R,a);}
  if(!(a.hand>R.t))a.mode=R.sc||a.slijt>.9?0:a.kracht>.6&&a.slijt<.8||a.mode===2&&a.kracht>.06||over<1.6&&a.kracht>.06?2:1;
  if(rnd()<.3)gebruikModus(R,a);
  if(a.nietPit>R.t||(maat.pit||maat.inpit)&&!maat.uit&&a.slijt<.88&&over>2)return;   // niet samen binnen
  if(R.sprint&&a.slijt>.95&&over>1.5&&kanPit(R,a)&&!a.pit&&!a.inpit){a.pit=besteBand(R,a,over);return;}
  denkPit(R,a,over,nodigSoort);
}
/* Auto's rijden nooit door elkaar. Elke auto kijkt naar wie er echt rond hem rijdt, ook naar wie een ronde achter ligt (a.buren, telkens [auto, hoever voor mij, zijn plaats opzij]):
   - rijdt iemand voor hem in zijn spoor, dan blijft hij erachter tot hij er opzij langs kan (volgV);
   - rijdt iemand naast hem, dan stuurt hij niet die kant op (ruimte). Wie ingehaald wordt, laat aan die kant plaats.
   Dichtbij telt de afstand op het scherm en niet s: aan de binnenkant van een bocht zitten auto's veel dichter bij elkaar. */
const DURF=5,PASDUUR=9;   // hoe graag rijders inhalen als er plaats is, en hoelang een poging duurt
const naastMaat=(T,a)=>11.6+Math.min(6,T.KM[T.i(a.s0)]*90);   // zoveel opzij van elkaar passen twee auto's naast elkaar; in een bocht steken de hoeken uit
const verschil=(T,d)=>rondom(d+T.LEN/2,T.LEN)-T.LEN/2;   // afstand langs de baan, over de streep heen
const lengte=(T,a)=>AUTO+2.5+Math.min(6,T.KM[T.i(a.s0)]*110);
const zwenkt=(T,a)=>a.spin>0&&!a.inpit&&pitDeel(T,a.s)<=0?Math.sin(kl(a.spin/.75,0,1)*Math.PI)*(a.zk===undefined?T.K[T.i(a.s)]>0?13:-13:a.zk):0;   // een fout: even wijd de bocht uit, enkel voor het oog
function zwenkKant(R,a){   // naar de buitenkant, of de andere kant als daar iemand rijdt; is er nergens plaats, dan enkel een zwieper
  const k=R.T.K[R.T.i(a.s)]>0?1:-1,vrij=q=>!a.buren.some(([c,d,lat])=>d>-95&&d<60&&(lat-a.lat)*q>2);a.zk=vrij(k)?k*13:vrij(-k)?-k*13:0;}
// waar iedereen aan het begin van een stap is: s0 langs de baan, zij0 opzij, p0 op het scherm, en krimp: hoeveel trager hij daar in de binnenbocht vooruitgaat dan a.v zegt
function zetPlek(T,a){a.s0=a.s;if(a.inpit||a.rest){const p=plekVan(T,a),q=T.plek(a.s,0);a.p0=p;a.zij0=(p.x-q.x)*Math.sin(q.a)-(p.y-q.y)*Math.cos(q.a);}else{a.zij0=a.lat+zwenkt(T,a);a.p0=T.plek(a.s,a.zij0);}a.krimp=a.inpit?1:kl(1+T.K[T.i(a.s)]*a.zij0,.35,1.5);}
const inPitweg=(T,a)=>a.inpit&&Math.abs(a.zij0)>33&&!(a.gestopt&&verschil(T,a.s-PITUIT)>-60);   // al zo ver van de baan dat hij niemand op de baan nog raakt
function zoekBuren(R,a){const T=R.T,l=[];if(inPitweg(T,a))return l;for(let q=0;q<R.cars.length;q++){const c=R.cars[q];if(c===a||a.inpit&&c.inpit||R.bots&&(R.bots.d===a&&R.bots.g===c||R.bots.d===c&&R.bots.g===a)||c.uit&&(Math.abs(c.lat)>T.breed/2+4||c.breuk&&c.breuk.weg))continue;   // een wrak tegen de muur staat nog half op de baan, daar rijdt iedereen omheen
    let d=verschil(T,c.s0-a.s0);if(d>170||d<-110||inPitweg(T,c))continue;
    const vp=d>0||!d&&c.id<a.id;if(Math.abs(d)<60){const x=c.p0.x-a.p0.x,y=c.p0.y-a.p0.y,z=c.zij0-a.zij0;d=Math.sqrt(Math.max(0,x*x+y*y-z*z));if(!vp)d=-d;}l.push([c,d,c.zij0,vp]);}return l;}
function volgV(R,a,v){   // hoe snel hij mag zonder iemand te raken
  const T=R.T,n=naastMaat(T,a)-1.2;for(let q=0;q<a.buren.length;q++){const e=a.buren[q],c=e[0],d=e[1],lat=e[2],vp=e[3],wil=c.straks&&(a.lat-c.lat)*T.zij>3||a.straks&&(c.lat-a.lat)*T.zij>3;   // een van beiden moet voorbij de ander om naar de pits te gaan
    if(!vp||!(wil&&d<AUTO+6)&&Math.min(Math.abs(lat-a.zij0),Math.abs(lat-a.lat-(a.inpit?a.zij0-a.lat:0)),c.spin>0?Math.abs(c.lat-a.lat):99)>=n+(d>10&&T.KM[T.i(a.s0)]>.025?3.5:0))continue;
    const g=d-lengte(T,c),w=c.v*c.krimp;v=Math.min(v,(g>0?Math.sqrt(w*w+500*g)+g*.5:w*(d<AUTO*.6?.8:.93)-2)/a.krimp);}
  return Math.max(a.inpit?0:35,v);   // iedereen wacht enkel op wie voor hem rijdt, zo wacht nooit iemand in een kring
}
/* Blauwe vlag. Komt iemand een achterblijver dubbelen, dan krijgt die een blauwe vlag: hij laat plaats, haalt gas weg en valt zelf niemand aan, tot de ander voorbij is.
   a.lap = wie a nu dubbelt (zijn nummer) en a.lapk langs welke kant, a.blauw = 1 wie nu moet wijken en a.blauwk welke kant hij vrijlaat. Niet achter de safety car, niet in de pits en niet beginnen in een krappe bocht.
   Het telt niet als inhalen, want de plaatsen veranderen niet. Wie trager is dan de achterblijver, krijgt geen voorrang. */
const BLAUWBIJ=60,BLAUWGAS=.86;   // vanaf hoe dichtbij, en hoeveel snelheid de achterblijver dan nog houdt
function blauweVlag(R){
  const T=R.T;for(const a of R.cars)a.blauw=0;
  for(const a of R.volg){
    const mag=!R.sc&&!a.uit&&!a.fin&&!a.inpit&&!a.straks&&!(a.spin>0)&&!(a.breuk&&R.t<a.breuk.t+RANDTIJD)&&!(R.bots&&(R.bots.d===a||R.bots.g===a)),goed=c=>!c.uit&&!c.fin&&!c.inpit&&!c.straks&&!(c.spin>0)&&a.s-c.s>T.LEN/2&&!(R.bots&&(R.bots.d===c||R.bots.g===c));
    if(a.lap!==undefined&&a.lap!==null){const c=R.cars[a.lap],d=verschil(T,c.s-a.s);if(!mag||!goed(c)||d<-AUTO-3||d>BLAUWBIJ*1.8)a.lap=null;}
    if(mag&&(a.lap===undefined||a.lap===null)&&a.buren&&T.KM[T.i(a.s)]<.024){
      let c=null,bd=BLAUWBIJ;for(const[b,d,,vp]of a.buren)if(vp&&d<bd&&goed(b)){c=b;bd=d;}
      if(c&&tempo(R,a)>tempo(R,c)*.985){const zelfde=R.cars.find(b=>b.lap===c.id),k=zelfde?zelfde.lapk:vrijeKant(R,a,c);if(k){a.lap=c.id;a.lapk=k;a.pas=null;}}
    }
    if(a.lap!==undefined&&a.lap!==null){const e=R.cars[a.lap];
      for(const c of R.cars){if(c!==e&&!(goed(c)&&verschil(T,c.s-e.s)>0&&verschil(T,c.s-a.s)<BLAUWBIJ*1.8))continue;if(!c.blauw)c.blauwk=a.lapk;c.blauw=1;c.pas=null;   // ook wie net voor hem rijdt, maakt al dezelfde kant vrij
        if(!(c.blauwT>R.t)&&c.mij)meld(R,c,'Blauwe vlag, ik laat '+a.naam+' voorbij.','blauw');c.blauwT=R.t+8;}}
  }
}
function ruimte(R,a,l){   // tot waar hij opzij kan
  const T=R.T,N=naastMaat(T,a);let lo=-T.zijmax,hi=T.zijmax;if(a.blauw){if(a.blauwk>0)hi-=N;else lo+=N;}
  for(let q=0;q<a.buren.length;q++){const b=a.buren[q],c=b[0],d=b[1],vp=b[3];let lat=b[2];
    if(c.inpit&&c.gestopt)lat=T.zij*PITRAND;   // hij komt uit de pits: nu al plaats laten
    if(c.pas===a.id&&!vp&&d>-75){if(c.kant>0)hi=Math.min(hi,T.zijmax-N);else lo=Math.max(lo,N-T.zijmax);}
    const n=lengte(T,a)+4+Math.max(0,vp?a.v-c.v:c.v-a.v)*.5;if(Math.abs(d)>n)continue;
    let e=a.lat-lat||(a.id<c.id?1:-1);if(Math.abs(e)<N&&!a.straks&&(c.inpit||c.straks))e=-T.zij;   // wie van of naar de pits gaat, krijgt die kant
    if(Math.abs(e)<N-3&&Math.abs(d)>AUTO)continue;   // achter elkaar in hetzelfde spoor
    if(e>0)lo=Math.max(lo,lat+N);else hi=Math.min(hi,lat-N);
  }
  return lo>hi?kl((lo+hi)/2,-T.zijmax,T.zijmax):kl(l,lo,hi);
}
function vrijeKant(R,a,voor){   // aan welke kant is er plaats om erlangs te gaan? De binnenkant van de volgende bocht heeft de voorkeur; 0: nergens
  const T=R.T,N=naastMaat(T,voor),dv=verschil(T,voor.s0-a.s0),k=T.L[T.i(a.s+90)]>0?1:-1,past=q=>{const l=kl(voor.lat+q*N,-T.zijmax,T.zijmax);
    return!a.buren.some(([c,d,lat])=>c!==voor&&(Math.abs(d-dv)<AUTO*1.7&&Math.abs(lat-l)<N-1||Math.abs(d)<AUTO+4&&(lat-a.lat)*q>0&&(l-lat)*q>-N));};
  return past(k)?k:past(-k)?-k:0;
}
/* ---------- ongelukken ---------- */
/* Af en toe gaat het mis, en altijd met een oorzaak die je ziet: er breekt pas iets af op het ogenblik dat de auto echt iets raakt. De soorten (oz) zijn afgekeken van hoe het in echte races gaat:
     wielen  twee auto's naast elkaar, de voorkant van de een raakt het achterwiel van de ander: er vliegt een voorwiel af en de auto schuift naar de kant
     muur    de rijder verliest in een bocht de controle, schuift rechtdoor en raakt met zijn voorwiel de vangrail, de bandenstapel of de muur
     kus     op een stratencircuit: hij stuurt te vroeg in, tikt de muur aan de binnenkant en schuift dan zonder wiel naar de overkant
     tik     de voorvleugel raakt het achterwiel van de auto ervoor, of de auto erachter remt te laat en rijdt op de achtervleugel
     rand    de rijder remt te laat of spint, tikt met zijn neus of met zijn achterkant de muur en rijdt verder zonder vleugel
   Een wiel kwijt: hij valt uit en de safety car komt. Een vleugel kwijt: hij rijdt trager door tot hij in de pits een noodvleugel krijgt. Is het jouw auto, dan heb je daarna een nieuw onderdeel nodig:
   B.stuk in spullen.js, de winkel in herstel.js. Niet hersteld? Dan mag de auto gewoon starten, maar rijdt hij SCHADETRAAG trager. Een beschadigde auto krijgt nooit nog een ongeluk erbij, zodat niemand vast kan zitten.
   ONGELUK: zelf = kans per race op een ongeluk met een van jouw twee auto's, wiel = deel daarvan waarbij een wiel afbreekt, ander = kans dat iemand anders een vleugel verliest,
   pech = deel van de uitvallers bij de anderen die crashen in plaats van stil te vallen, vleugel = hoeveel trager zonder vleugel, neus = extra seconden voor een noodvleugel, samen = hoe vaak er een andere auto bij betrokken is.
   Nameten: node tools/racebaas-balans.js schade, en hoe ze gebeuren: node tools/racebaas-balans.js ongelukken. Strenger maken? Verhoog SCHADETRAAG. */
const SCHADE={voor:'Voorvleugel',achter:'Achtervleugel',veer:'Ophanging'},SCHADETRAAG=.009;
const ONGELUK={zelf:.12,wiel:.45,ander:.16,pech:.6,vleugel:.01,neus:.8,samen:.75};
function planOngeluk(R,o,Tr){   // R.plan: wat er nog gebeurt   R.ongelukken: wat er gebeurd is, {a, deel, oz, t, s, ronde, uit, ...}
  R.plan=[];R.ongelukken=[];R.wrak=R.bots=null;const heel=R.cars.filter(a=>a.mij&&!a.stuk),kans=o.zelf===undefined?ONGELUK.zelf:o.zelf;
  if(heel.length&&rnd()<kans){const u=rnd(),deel=o.deel||(u<ONGELUK.wiel?'veer':u<ONGELUK.wiel+.35?'voor':'achter');R.plan.push({t:Tr*(.15+rnd()*.65),a:heel[Math.floor(rnd()*heel.length)],deel});if(deel==='veer')R.pech=null;}   // nooit twee crashes met een safety car in een race
  else if(rnd()<ONGELUK.ander)R.plan.push({t:Tr*(.12+rnd()*.6),a:R.cars[2+Math.floor(rnd()*(R.cars.length-2))],deel:rnd()<.75?'voor':'achter'});
  for(const p of R.plan.concat(R.pech&&R.pech.deel?[R.pech]:[]))p.oz=o.oz||(rnd()<ONGELUK.samen?p.deel==='veer'?'wielen':'tik':p.deel!=='veer'?'rand':inStad(R.T)&&rnd()<.5?'kus':'muur');
}
// een stadscircuit heeft geen grindbakken: daar staat meteen naast de baan een muur. Elders ligt er enkel grind in de grotere bochten (zie bocht en inGrind in baan.js en drie.js), met verder een vangrail
const inStad=T=>!/^(park|bos|veld|droog|woestijnnacht)$/.test(T.c.sfeer),GRINDMUUR=58;
function wand(T,s,kant){   // hoever van het midden van de baan staat er op plaats s aan deze kant iets hards? 0: niets om op te rekenen. Moet kloppen met de muren, vangrails en rijen banden in drie.js
  if(!T.bakken){const B=T.bakken=[];let b=null;const af=()=>{if(b&&b.tot-b.van>10){const l=(b.tot-b.van)*T.ds,m=(b.van+b.tot)/2*T.ds,z=b.k>0?1:-1,p=T.plek(m,z*62);let vrij=l>=14&&!(z===T.zij&&[m,m+l*.7,m-l*.45].some(q=>pitDeel(T,q)>0));
      for(let i=0;i<T.N&&vrij;i+=4){const x=T.x[i]-p.x,y=T.y[i]-p.y;if(x*x+y*y<2500)vrij=false;}if(vrij)B.push([m,l,z]);}b=null;};
    for(let i=0;i<T.N;i++){const k=T.K[i];if(Math.abs(k)>.0072){if(b&&b.k*k<0)af();if(!b)b={van:i,k:0};b.k+=k;b.tot=i;}else af();}af();}
  const m=((s%T.LEN)+T.LEN)%T.LEN,stad=inStad(T),bij=(v,t,e)=>T.bakken.some(([q,l,z])=>z===kant&&(stad||l>=26)&&[0,T.LEN,-T.LEN].some(o=>m+o>q-l*v-e&&m+o<q+l*t+e));
  if(stad)return T.breed/2+(bij(.4,.85,0)?4.3:6.8);
  return bij(.4,.85,-3)?GRINDMUUR:bij(.45,.7,38)?0:T.breed/2+10.4;
}
function wandVrij(T,van,tot,kant){   // dezelfde wand over dat hele stuk, zonder pitstraat, brug of ander stuk baan? Dan hoever ze staat, anders 0
  let w=0;for(let s=van;s<=tot+19;s+=20){const q=wand(T,s,kant);if(!q||w&&Math.abs(q-w)>3||kant===T.zij&&pitDeel(T,s)>0)return 0;w=w?Math.min(w,q):q;}
  for(let s=van;s<=tot+39;s+=40){const p=T.plek(s,kant*40);for(let i=0;i<T.N;i+=6){const a=T.x[i]-p.x,b=T.y[i]-p.y;if(a*a+b*b<900)return 0;}}
  return w;
}
const GLIJREM=230,SLIPREM=150,uitglij=v=>v*v/2/GLIJREM;   // hoe hard een wrak en een schuivende auto vertragen, en hoever een wrak nog doorglijdt
const slipV=(a,d)=>Math.max(130,a.v)-SLIPREM*d;
const reik=h=>13*Math.abs(Math.sin(h))+4.7*Math.abs(Math.cos(h));   // hoever een auto die h gedraaid staat opzij uitsteekt
function plekOngeluk(R,a,p,volg){   // kan het hier en nu beginnen? Geeft terug hoe, of niets
  const T=R.T,s=a.s,m=((s%T.LEN)+T.LEN)%T.LEN;if(a.inpit||a.pit||a.spin>0||a.ronde<1||m<120||m>T.LEN-PITIN-420)return null;   // niet bij de pits of de streep
  if(T.kruis)for(const k of T.kruis)if(Math.abs(verschil(T,s-k))<360)return null;   // niet op of onder de brug
  let oz=p.oz;const laat=R.t-p.t;
  if((oz==='wielen'||oz==='tik')&&laat<T.T*1.2)return samen(R,a,p,volg);
  if(oz==='wielen'||oz==='tik')oz=p.deel==='veer'?'muur':'rand';   // niemand in de buurt gevonden: dan gaat hij alleen in de fout
  const k=T.K[T.i(s+30)],kant=k>0?1:-1;if(Math.abs(k)<.0045)return null;
  if(volg.some(b=>b!==a&&inBaan(b)&&b.s-s<(laat>T.T*2?30:60)&&b.s-s>(laat>T.T*2?-60:-150)))return null;   // niemand vlak in de buurt, anders rijden die door hem heen
  const v=Math.max(130,a.v),ver=d=>v*d-SLIPREM*d*d/2;
  if(oz==='kus'){const D=.55,w=wandVrij(T,s+ver(D)-20,s+ver(D)+20,-kant),na=wandVrij(T,s+ver(D),s+ver(D)+uitglij(slipV(a,D)*.88),kant);return w&&na?{oz,kant,w,na,D,vk:-kant,h:kant*.16}:null;}
  if(oz==='rand'){const D=.7,w=wandVrij(T,s+ver(D)-20,s+ver(D)+50,kant),rug=p.deel==='achter';return w&&w<GRINDMUUR?{oz,kant,w,D,vk:kant,h:kant*(rug?1.2:-.5)}:null;}
  const grind=wand(T,s+ver(.85),kant)===GRINDMUUR;if(!inStad(T)&&!grind&&laat<T.T)return null;   // het liefst door een grindbak
  const D=grind?.85:.65,w=wandVrij(T,s+ver(D)-10,s+ver(D)+uitglij(slipV(a,D)*.75),kant);return w?{oz:'muur',kant,w,na:w,D,vk:kant,h:-kant*.45}:null;
}
/* Twee auto's die elkaar raken. d is de auto erachter, g die ervoor. R.bots: d rijdt naar g toe (botsBij) tot de stukken elkaar echt raken (botsRaak), en pas dan is het een ongeluk. */
function samen(R,a,p,volg){
  const T=R.T,achter=p.deel==='achter',goed=b=>b!==a&&inBaan(b)&&!b.fin&&!b.pit&&!(b.spin>0)&&!(b.mij&&a.mij);if(R.bots||T.KM[T.i(a.s+80)]>.016||T.KM[T.i(a.s+160)]>.02)return null;
  const b=volg.filter(q=>goed(q)&&(achter?a.s-q.s:q.s-a.s)>(achter?26:20)&&(achter?a.s-q.s:q.s-a.s)<75).sort((x,y)=>Math.abs(x.s-a.s)-Math.abs(y.s-a.s))[0];if(!b)return null;
  const d=achter?b:a,g=achter?a:b;if(volg.some(c=>c!==d&&c!==g&&inBaan(c)&&c.s-d.s>-45&&c.s-g.s<35))return null;   // niemand ertussen of ernaast
  for(const kant of[1,-1].sort((x,y)=>Math.abs(g.lat+x*9)-Math.abs(g.lat+y*9))){
    if(Math.abs(g.lat+kant*13)>T.breed/2-1&&p.deel==='veer')continue;
    if(p.deel!=='veer')return{oz:'tik',d,g,kant};
    return{oz:'wielen',d,g,kant,w:0,na:0};
  }
  return null;
}
function botsBij(R,a){   // hoe snel d nu rijdt, en waar hij heen stuurt
  const B=R.bots,T=R.T,ds=verschil(T,B.g.s-a.s),zij=(a.lat-B.g.lat)*B.kant;let doel,l;
  if(B.oz==='wielen'){const naast=zij>10.6||ds<20.5;doel=naast?16.6:28;if((B.kijk=(B.kijk||0)-1)<0){B.kijk=5;B.w=B.na=naast?wandVrij(T,a.s+8,a.s+8+uitglij(a.v*.88),B.kant):0;}l=naast&&B.w&&Math.abs(ds-16.8)<2.6?7:13;}   // eerst ernaast, dan wijkt hij naar de ander toe, op een plek waar hij daarna kan uitschuiven
  else{doel=15;l=B.deel==='achter'?2:5.8;}
  B.v=Math.max(60,B.g.v+kl((ds-doel)*2.4,-45,55));B.l=kl(B.g.lat+B.kant*l,-T.breed/2+5,T.breed/2-5);
}
function botsRaak(R){   // raken de twee auto's elkaar nu? In de maten van de tekening: wielen en vleugels waar ze ook in beeld staan
  const B=R.bots,T=R.T,p=plekVan(T,B.d),q=plekVan(T,B.g),x=q.x-p.x,y=q.y-p.y,c=Math.cos(q.a),s=Math.sin(q.a),ds=x*c+y*s,zij=Math.abs(x*s-y*c);
  if(B.oz==='wielen')return!!B.w&&Math.abs(ds-16.8)<3.4&&zij<9.5;
  return ds<(B.deel==='achter'?25.6:22.9)&&ds>8&&zij<9;
}
function ongelukken(R,volg){
  const q=R.pech;if(q&&R.t>q.t){const a=R.cars.find(c=>c.team===q.team&&c.j===q.wie);
    if(a.uit||a.fin||a.breuk)R.pech=null;
    else if(q.deel){if(begint(R,a,q,volg))R.pech=null;}
    else if(a.inpit||R.T.R[R.T.i(a.s)]>.6||pitDeel(R.T,a.s)>0)q.t+=.4;
    else{R.pech=null;a.uit=1;a.v=0;a.lat=(R.T.K[R.T.i(a.s)]>0?1:-1)*(R.T.breed/2+7);meld(R,a,a.naam+' staat stil langs de baan!','pech');stuurSafety(R,volg);}}
  for(let i=0;i<R.plan.length;i++){const p=R.plan[i];if(R.t<p.t)continue;
    if(p.a.uit||p.a.fin||R.eersteFin||p.a.ronde>=R.ronden)R.plan.splice(i--,1);else if(begint(R,p.a,p,volg))R.plan.splice(i--,1);}
  const B=R.bots;if(B){const{d,g}=B;
    if(botsRaak(R)){R.bots=null;const v=B.a,o=v.breuk=Object.assign(maakBreuk(R,v,B),{raakt:v===d?g:d,b:v===d?g:d});klap(R,v,o);}
    else if(R.sc||R.t>B.tot||d.inpit||g.inpit||d.pit||g.pit||d.fin||g.fin||g.spin>0||d.spin>0||g.uit){R.bots=null;B.p.t+=3;if(B.p.team)R.pech=B.p;else R.plan.push(B.p);}}   // het lukte niet: straks opnieuw
}
function begint(R,a,p,volg){
  if(R.sc||R.bots)return false;const e=plekOngeluk(R,a,p,volg);if(!e)return false;e.deel=p.deel;
  if(e.d){R.bots=Object.assign(e,{a,p,tot:R.t+7});e.d.pas=null;return true;}
  a.breuk=Object.assign(maakBreuk(R,a,e),{van:R.t,t:R.t+e.D,s0:a.s,l0:a.lat});a.pas=null;a.modusAan=0;a.dw=0;a.v=Math.max(130,a.v);return true;
}
// een ongeluk: t = wanneer hij iets raakt, van = vanaf wanneer hij alleen in de fout gaat, kant = waar hij heen schuift, h = hoe hij dan gedraaid staat, wk = aan welke kant het wiel afbreekt, w en na = waar de wand staat
const maakBreuk=(R,a,e)=>({a,deel:e.deel,oz:e.oz,t:R.t,kant:e.kant,vk:e.vk||0,wk:e.oz==='muur'?e.kant:-e.kant,h:e.h||0,w:e.w||0,na:e.na||0,uit:e.deel==='veer'?1:0,z:Math.floor(rnd()*1e9)});
function stuurSafety(R,volg){const l=volg.find(inBaan)||volg[0];R.sc={s:l.s+110,v:200,tot:R.t+R.T.T*2.1,fase:1};R.scGeweest=1;meld(R,null,'Safety car op de baan. Een pitstop kost nu minder tijd.','sc');}
const WANDNAAM=(T,o)=>o.w===GRINDMUUR||inStad(T)&&o.w<T.breed/2+5?'de bandenmuur':inStad(T)?'de muur':'de vangrail';
function klap(R,a,o){   // nu raakt hij echt iets
  const T=R.T,uit=o.uit,n=o.raakt&&o.raakt.naam,w=WANDNAAM(T,o),wie=a.mij?'Ik':a.naam;o.s=a.s;o.lat=a.lat;o.ronde=a.ronde;o.v=Math.max(120,a.v*(o.oz==='muur'?.75:.88));R.ongelukken.push(o);if(a.mij)a.schade=o.deel;a.pas=null;
  o.onder={wielen:'De wielen raken die van '+n+': er breekt een wiel af',muur:'Controle kwijt en tegen '+w+': er breekt een wiel af',kus:'Hij tikt de muur aan de binnenkant: er breekt een wiel af',
    tik:o.deel==='voor'?'De voorvleugel raakt het achterwiel van '+n:n+' remt te laat en rijdt op de achtervleugel',rand:o.deel==='voor'?'Te laat geremd: de voorvleugel raakt '+w:'Een spin: de achtervleugel raakt '+w}[o.oz];
  if(uit){a.uit=1;R.wrak=a;a.v=o.v;a.modusAan=0;a.pit=null;meld(R,a,(o.oz==='wielen'?wie+(a.mij?' raakte de wielen van ':' raakt de wielen van ')+n+'!':o.oz==='kus'?wie+(a.mij?' tikte de muur!':' tikt de muur!'):wie+(a.mij?' verloor de controle en raakte '+w+'!':' verliest de controle en raakt '+w+'!'))+(a.mij?' Er is een wiel afgebroken, ik lig eruit.':' Er breekt een wiel af.'),'klap');stuurSafety(R,volgNu(R));}
  else{const v=o.deel==='voor'?'voorvleugel':'achtervleugel';a.kapot=o.deel;
    meld(R,a,a.mij?(o.oz==='rand'?'Ik raakte '+w+'!':o.deel==='voor'?'Ik raakte het achterwiel van '+n+'!':n+' reed achteraan op mij!')+' Mijn '+v+' is afgebroken, ik rij trager. In de pits krijg ik een noodvleugel.':a.naam+(o.oz==='rand'?' raakt '+w+' en verliest zijn '+v+'!':' en '+n+' raken elkaar: '+a.naam+' verliest zijn '+v+'!'),'klap');}
}
const volgNu=R=>R.volg||R.cars;
/* Hoe de auto gedraaid staat, volgt enkel uit de tijd (ongHoek), zodat een herhaling vanzelf klopt. Eerst schuift hij in RANDTIJD of korter naar de wand, dan tolt hij uit (wiel kwijt) of rijdt hij verder (vleugel kwijt). */
const RANDTIJD=1.15,glijTijd=o=>o.v/GLIJREM,vloei=u=>{u=kl(u,0,1);return u*u*(3-2*u);};
function ongHoek(R,a){
  const o=a.breuk,t=R.t;let h=a.uit&&!(o&&o.uit)?2.2:0;
  if(o&&t>=(o.van===undefined?o.t:o.van)){
    if(t<o.t)h=o.h*vloei((t-o.van)/(o.t-o.van));
    else if(o.uit){const u=kl((t-o.t)/glijTijd(o),0,1),eind=o.oz==='muur'?o.kant*2.75:-o.kant*2.75;h=o.h+(eind-o.h)*(1-(1-u)*(1-u));}
    else h=o.h*(1-vloei((t-o.t)/RANDTIJD))+tril(t-o.t,o.kant);}
  for(const q of R.ongelukken||[])if(q.raakt===a&&t>=q.t)h+=tril(t-q.t,-q.kant)*.7;   // wie geraakt werd, slingert even
  return h;
}
const tril=(t,k)=>t<1.4?k*Math.sin(t*13)*.26*Math.exp(-t*3.2):0;
const slipt=(R,a)=>{const o=a.breuk;return!!o&&o.van!==undefined&&R.t>o.van+.12&&R.t<o.t+(o.uit?0:.5);};   // schuift hij nu met rokende banden?
function naarWand(R,a,dt){   // hij gaat alleen in de fout: van de baan tot tegen de wand, en met een kapotte vleugel ook weer terug
  const T=R.T,o=a.breuk,raak=o.vk*(o.w-reik(o.h));a.rt+=dt;a.buren=[];a.spin=0;
  if(R.t<o.t){a.v=Math.max(110,a.v-SLIPREM*dt);const u=kl((R.t-o.van)/(o.t-o.van),0,1);a.lat=o.l0+(raak-o.l0)*Math.pow(u,1.7);}
  if(R.t>=o.t&&o.s===undefined){a.lat=raak;klap(R,a,o);}
  if(R.t>=o.t&&!o.uit){a.v+=kl(150-a.v,-300*dt,90*dt);const u=vloei((R.t-o.t)/RANDTIJD);a.lat=raak+(kl(o.l0,-T.max,T.max)-raak)*u;}
  a.gang=a.v;a.s+=a.v*dt;a.dw=0;
}
function glijd(R,a,dt){   // het wrak schuift met een draai naar de kant en komt daar tot stilstand, nooit door de wand
  const o=a.breuk,u=kl((R.t-o.t)/glijTijd(o),0,1),e=1-(1-u)*(1-u),r=reik(ongHoek(R,a));a.v=Math.max(0,o.v*(1-u));a.gang=a.v;a.s+=a.v*dt;
  a.lat=o.oz==='muur'?o.kant*(o.w-r-(o.w===GRINDMUUR?5:1.5)*e):o.kant*Math.min(o.kant*o.lat+(o.na-7-o.kant*o.lat)*Math.min(1,e*1.25),o.na-r);
  if(u>=1)a.v=a.gang=0;
}
/* Alles wat afbreekt, als functie van de tijd: brokken(o) geeft de stukken, brokStand(b,t) waar een stuk t seconden na de klap is: x en y op de kaart, h hoog, a gedraaid,
   rol hoever het wiel rolde, om hoe plat het ligt (0 rechtop, 1 op zijn kant), en kip en draai voor alles wat door de lucht tolt. Zo ziet een herhaling er altijd hetzelfde uit. */
function brokken(T,o){
  if(o.stukken)return o.stukken;const r=zaad(o.z),p=T.plek(o.s,o.lat),c=Math.cos(p.a),s=Math.sin(p.a),H=p.a+o.h,ch=Math.cos(H),sh=Math.sin(H),uit=[],n=[Math.sin(p.a),-Math.cos(p.a)];   // n wijst opzij; H is hoe de auto op dat ogenblik staat
  const weg=o.vk?-o.vk:o.wk,rug=o.deel==='achter',hk=o.oz==='wielen'||o.vk?-(o.vk||o.wk)*4.4:o.kant*(rug?1:4);   // weg: naar die kant vliegen de stukken: weg van de wand, of naar de auto die geraakt werd
  const bij=(soort,x,z,h,vooruit,opzij,omhoog,rem,extra)=>{uit.push(Object.assign({soort,x:p.x+ch*x-sh*z,y:p.y+sh*x+ch*z,h,a:H,vx:c*vooruit+n[0]*opzij,vy:s*vooruit+n[1]*opzij,vh:omhoog,rem,z1:r()*6,z2:r()*9-4.5,z3:r()*9-4.5},extra));};
  if(o.uit)bij('wiel',8,-o.wk*4.4,1.9,o.v*(o.oz==='muur'?.8:1.02),weg*(o.vk?9:7),34,2.3,{i:o.wk>0?1:0});
  else bij(o.deel,rug?-12:11,0,rug?4:1,o.v*(rug?.4:.52),weg*(o.vk?20:14),rug?34:22,2.1);
  for(let i=0;i<(o.uit?16:11);i++)bij('scherf',(rug?-11:o.uit?8:11)+(r()-.5)*4,hk+(r()-.5)*4,1.2+r()*2,o.v*(.25+r()*.55),weg*(r()-(o.vk?.1:.4))*38,14+r()*34,1.9+r(),{m:.35+r()*.9,k:r()<.4?1:0});
  return o.stukken=uit;
}
const ZWAAR=92;   // zwaartekracht, in dezelfde maat
function brokStand(b,t){
  const g=(1-Math.exp(-b.rem*t))/b.rem,q={x:b.x+b.vx*g,y:b.y+b.vy*g,h:0,a:b.a,rol:0,om:0,kip:0,draai:0},rust=b.soort==='wiel'?1.9:.25;
  let v=b.vh,h=b.h-rust,u=t,n=0,lucht=0;for(;n<4;n++){const d=(v+Math.sqrt(v*v+2*ZWAAR*Math.max(0,h)))/ZWAAR;if(u<d){q.h=h+v*u-ZWAAR*u*u/2;lucht+=u;break;}u-=d;lucht+=d;h=0;v=Math.abs(v-ZWAAR*d)*.42;}   // stuitert telkens lager
  q.h=Math.max(0,q.h)+rust;const af=Math.hypot(q.x-b.x,q.y-b.y);
  if(b.soort==='wiel'){q.a=Math.atan2(b.vy,b.vx)+.5*(1-Math.exp(-t*.9))*(b.z2>0?1:-1);q.rol=af/1.9;const e=kl((t-2.1)/.7,0,1);q.om=e*e;q.h-=.85*q.om;}
  else{const f=Math.min(lucht,1.1);q.draai=b.z1*(1-Math.exp(-t*2.2))*2;q.kip=n<4?b.z2*f:0;q.om=n<4?b.z3*f:0;q.a=b.a+q.draai;}
  return q;
}
function stap(R,dt){
  const T=R.T,LEN=T.LEN;R.t+=dt;
  // weer
  let doel=0,bui=null;for(const b of R.buien)if(R.t>b[0]&&R.t<=b[1]){bui=b;doel=b[2]||1;}
  const komt=R.buien.find(b=>b[0]>R.t&&b[0]-R.t<T.T*2.2);
  if(komt&&!komt.gemeld){komt.gemeld=1;const n=Math.max(1,Math.round((komt[0]-R.t)/T.T));meld(R,null,'Over ongeveer '+n+(n>1?' ronden':' ronde')+(bui?(komt[2]>bui[2]?' gaat het harder regenen.':' gaat het zachter regenen.'):' verwachten we een '+buiWoord(komt[2]||1)+'.'),'weer');}
  if(bui&&bui!==R.bui){const v=R.bui;R.bui=bui;R.isRegen=1;const h=(bui[2]||1)>.65;if(R.t>1)meld(R,null,v?(h?'Het regent nu veel harder. Denk aan wets!':'De regen wordt zachter. Intermediairs worden sneller.'):h?'Het giet! Denk aan wets.':'Het begint zacht te regenen. Denk aan intermediairs!',v?'weer':'regen');}
  if(!bui&&R.bui&&!R.stopGemeld){R.stopGemeld=1;R.bui=null;meld(R,null,'De regen stopt, de baan droogt op.','weer');}
  // de baan wordt zo nat als de bui hard is, en droogt trager op dan ze nat wordt
  const plas=R.regen>.1?doel:0;R.regen+=kl(doel-R.regen,-dt/5,dt/5);R.nat+=kl(plas-R.nat,-dt/(T.T*2.4),dt/(T.T*.8));
  R.droog=R.nat<.18&&!R.isRegen&&!R.natStart;
  // volgorde
  const volg=R.cars.slice().sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:a.uit!==b.uit?a.uit-b.uit:b.s-a.s);
  volg.forEach((a,i)=>{a.pos=i+1;zetPlek(T,a);});R.volg=volg;   // zetPlek: waar iedereen aan het begin van deze stap was, want wie eerst aan de beurt is, is straks al verder
  ongelukken(R,volg);blauweVlag(R);
  if(R.sc){
    const max=Math.max.apply(null,volg.filter(a=>inBaan(a)&&!a.fin).map(a=>a.s).concat([-1e9]));
    R.sc.v+=kl(T.V[T.i(R.sc.s)]*.52-R.sc.v,-300*dt,200*dt);R.sc.s=Math.max(R.sc.s+R.sc.v*dt,max+34);
    if(R.t>R.sc.tot||R.eersteFin||(volg[0]&&R.ronden*LEN-volg[0].s<LEN*.7)){R.sc=null;if(R.wrak){R.wrak.breuk.weg=R.t;R.wrak=null;}meld(R,null,'De safety car gaat eraf. We racen weer!','groen');}   // het wrak is dan weggehaald
  }
  let vorige=null;
  for(let q=0;q<volg.length;q++){
    const a=volg[q];if(a.uit){if(a.v>0&&a.breuk)glijd(R,a,dt);else a.gang=0;continue;}
    if(a.breuk&&a.breuk.van!==undefined&&R.t<a.breuk.t+(a.breuk.uit?dt:RANDTIJD)){naarWand(R,a,dt);continue;}
    const bots=R.bots&&R.bots.d===a?R.bots:null;
    const i=T.i(a.s),base=T.V[i];
    if(!a.fin)a.rt+=dt;
    if((a.denk=(a.denk||0)-dt)<=0){a.denk=.33;a.ruis+=((rnd()-.5)*.02-a.ruis)*.25;if(!a.fin){if(!a.mij)denkAI(R,a);else if(R.auto&&R.auto[a.j])denkTeam(R,a);}}
    // batterij, motorstand en banden
    if(R.t>.5&&!a.fin&&!a.stop){
      if(a.mode===2){a.kracht-=dt/24;if(a.kracht<=0){a.kracht=0;a.mode=1;if(a.mij)meld(R,a,'Mijn krachtbron is leeg, ik ga terug naar gewoon.','leeg');}}
      else a.kracht=Math.min(1,a.kracht+dt*a.laad/(a.mode?62:27));
      if(a.bf.rem&&(a.remt||R.sc))a.kracht=Math.min(1,a.kracht+dt*a.bf.rem);
      if(a.modusAan>0){a.modusAan-=dt;if(a.modusAan<0||a.inpit||R.sc)a.modusAan=0;}else a.modus=Math.min(1,a.modus+dt*a.ml*(a.gat<1&&!R.sc?a.bf.volg:1)/26);
      a.slijt=Math.min(1,a.slijt+dt/(T.T*leven(R,a,a.band))*a.slijtf*(R.sc?.35:a.mode===2?1.5:a.mode===0?.62:1)*(a.inpit?0:1));
      if(a.mij){if(a.slijt>.75&&!a.w1){a.w1=1;meld(R,a,'Mijn banden raken op!','band');}if(a.slijt>=1&&!a.w2){a.w2=1;meld(R,a,'Mijn banden zijn helemaal op, haal me binnen!','band');}}
    }
    let p=tempo(R,a),doelv=base*p;
    if(a.fin)doelv=base*Math.max(.6,1-.12*(R.t-a.finT));   // uitbollen, zo rijdt niemand op wie net gefinisht is
    a.buren=zoekBuren(R,a);
    // de auto vlak voor mij
    let voor=null;for(let j=q-1;j>=0;j--)if(inBaan(volg[j])){voor=volg[j];break;}
    a.gat=voor&&!a.fin?(voor.s-a.s)/Math.max(120,(a.v+voor.v)/2):99;a.voor=voor;
    if(!a.inpit&&voor&&!voor.fin&&!a.fin&&R.t>3){
      const d=voor.s-a.s;
      if(d<600&&d>29&&T.R[i]>.5&&!R.sc)doelv*=(a.boost==='inhalen'?BOOSTEXTRA.zuig:0)+1.012+kl((p-tempo(R,voor))*10,0,.1);   // in de slipstream
      if(R.sc){}
      else if(a.pas===voor.id){doelv*=1.12;a.pasT-=dt;if(a.pasT<0)a.pas=null;}
      else if(d<62&&!a.blauw&&(a.lap===undefined||a.lap===null)){
        const pv=tempo(R,voor),kans=(.45+(p-pv)*120+(a.inh-voor.ver)*.016+(voor.spin>0?3:0))*(T.R[i]>.5?1.6:.75)*(voor.modusAan>0&&voor.bf.muur||1)*(voor.boost==='verdedigen'?BOOSTEXTRA.muur:1),haai=a.boost==='inhalen';
        if(a.mij&&voor.bf.muur&&voor.modusAan>0&&voor.schildGemeld!==voor.stootNr){voor.schildGemeld=voor.stootNr;meld(R,a,voor.naam+' heeft zijn schild aan, ik kom er moeilijk voorbij.','schild');}
        a.vast=(a.vast||0)+dt;
        if(p>pv-(haai?.004+BOOSTEXTRA.durf:.004)&&T.KM[i]<.024&&rnd()<(kans+(haai?BOOSTEXTRA.kans:0))*(T.breed-30)/12*DURF*dt&&(a.kant=vrijeKant(R,a,voor))){a.pas=voor.id;a.pasT=PASDUUR;}
        else if(d<AUTO+5)doelv=Math.min(doelv,voor.v*(d<AUTO+1?.88:.96));else doelv=Math.min(doelv,Math.max(voor.v*1.01,120));
      }
    }
    if(a.pas!==null){const b=R.cars[a.pas];if(a.s>b.s+AUTO+3){a.pas=null;if(!b.inpit&&!b.uit){a.ingehaald++;moment(R,'inhaal',a,{b:b.id});}}else if(b.inpit||b.uit)a.pas=null;}
    if(a.spin>0){a.spin-=dt;doelv=Math.min(doelv,95);}
    else if(!a.fin&&!a.inpit&&!R.sc&&R.t>4&&!(R.bots&&(bots||R.bots.g===a))){
      const f=(a.mij?.0011:.0016)*(a.mode===2?2.2:a.mode===0?.4:1)*(1+5*Math.max(0,a.slijt-.7)/.3)*(1+(a.band==='W'?.4*R.nat:a.band==='I'?.5*R.nat+7*Math.max(0,R.nat-.65):7*R.nat)*(1-kl(a.regenk/45,0,.6)));
      if(rnd()<f*dt){a.spin=.75;zwenkKant(R,a);if(a.mij)meld(R,a,'Foutje, ik gleed even van de baan!','fout');}
    }
    if(R.sc&&!a.inpit&&!a.fin){
      const v=voor&&!voor.fin?voor.s:R.sc.s,vv=voor&&!voor.fin?voor.v:R.sc.v,d=v-a.s;
      doelv=Math.min(doelv*.8,d<34?vv*.9:d<70?vv*1.03:9e9);
    }
    if(a.blauw&&T.KM[i]<.03)doelv*=BLAUWGAS;
    if(a.breuk&&!a.breuk.uit&&R.t<a.breuk.t+.25)doelv=Math.min(doelv,95);   // even van slag
    if(bots){botsBij(R,a);doelv=bots.v;}
    doelv=volgV(R,a,doelv);
    if(R.wrak&&R.t<R.wrak.breuk.t+1.6&&!a.inpit&&!a.fin){const d=R.wrak.s-a.s;if(d>-8&&d<200)doelv=Math.min(doelv,150);}   // wie er vlak achter zat, gaat vol op de rem
    // pitstraat
    const m=((a.s%LEN)+LEN)%LEN;
    const straks=a.pit&&!a.fin&&m>LEN-PITIN-330&&m<LEN-PITIN+30&&a.ronde<R.ronden&&a.ronde>0;   // hij komt binnen: alvast naar de kant van de pits
    a.straks=straks;
    if(!a.inpit&&a.pit&&!a.fin&&m>=LEN-PITIN&&m<LEN-PITIN+30&&a.ronde<R.ronden&&a.ronde>0&&!stapelt(R,a))inPits(R,a);
    if(a.inpit){
      doelv=Math.min(doelv,180,pitDoel(R,a));
      if(a.stop>0){doelv=0;a.v=0;a.stop-=dt;if(a.stop<=0){a.stop=0;a.gestopt=1;a.stops++;moment(R,'pit',a,{duur:a.stopt,haper:a.haper});const moest=moetNogPitten(R,a),nieuw=a.kapot;if(nieuw){a.kapot=null;a.breuk.tot=R.t;}a.band=a.pit;a.soorten[a.band]=1;a.pit=null;a.slijt=0;a.w1=a.w2=0;a.fout=0;if(!R.sprint)planAI(R,a);if(a.mij)meld(R,a,stopTekst(a)+(nieuw?' Er zit een noodvleugel op.':'')+(!moest?'':moetNogPitten(R,a)?' Maar het is dezelfde soort band, dus deze stop telt niet als verplichte stop.':' De verplichte stop is gedaan ✓'),'pit');}}
      const m2=((a.s%LEN)+LEN)%LEN;if(a.gestopt&&m2>PITUIT&&m2<LEN/2)uitPits(R,a);
    }
    // rijden
    if(R.t<a.reactie)doelv=0;
    const trek=260*(a.inpit&&a.gestopt?1+PLOEGK.weg*a.ploeg.weg:1)+(R.t<4?a.startk*1.8:0);
    const vv0=a.v;a.v+=kl(doelv-a.v,-700*dt,trek*dt);if(a.v<0)a.v=0;a.remt=a.v<vv0-60*dt;
    const oud=a.s;a.gang=a.v/(a.inpit?1:kl(a.krimp,.5,1));a.s+=a.gang*dt;   // aan de binnenkant van een bocht is de weg korter
    if(a.rest){const f=Math.exp(-a.v*dt/60);a.rest[0]*=f;a.rest[1]*=f;if(Math.abs(a.rest[0])+Math.abs(a.rest[1])<.05)a.rest=null;}
    // opzij: startplek, ideale lijn, inhalen, pit
    let l,wijk=false;
    if(a.inpit)pitOpzij(R,a,a.s-oud);
    else{
      const i2=T.i(a.s);l=T.L[i2]+a.dlat;if(straks)l=PITRAND*T.zij;if(R.t<4.5&&a.ronde<2){const f=kl((R.t-1.5)/3,0,1);l=a.gridlat*(1-f)+l*f;}
      const b=a.pas!==null?R.cars[a.pas]:null;
      if(b&&Math.abs(b.s-a.s)<80)l=kl(b.lat+a.kant*naastMaat(T,a),-T.zijmax,T.zijmax);   // inhalen: naar één kant en daar blijven tot je erlangs bent
      else if(a.lap!==undefined&&a.lap!==null){const c=R.cars[a.lap];if(Math.abs(verschil(T,c.s-a.s))<80)l=kl(c.lat+a.lapk*naastMaat(T,a),-T.zijmax,T.zijmax);}   // iemand dubbelen: hij laat aan deze kant plaats
      if(a.fin)l=T.L[i2]*.3;
      if(R.wrak){const w=R.wrak,d=((w.s-a.s)%LEN+LEN*1.5)%LEN-LEN/2;if(d>-25&&d<170){wijk=R.t<w.breuk.t+2.5;if(Math.abs(w.lat)<T.breed/2+8&&l*w.breuk.kant>(wijk?-7:1))l=w.breuk.kant*(wijk?-7:1);}}   // met een boogje om het wrak
      if(a.spin>0)l+=Math.sin(a.spin*9)*7;
      if(bots)l=bots.l;
      l=ruimte(R,a,l);
      // sturen gaat vloeiend: eerst rustig op gang komen, dan rustig uitkomen
      const mw=wijk?48:26,vw=wijk?260:85,w=kl((l-a.lat)*2.4,-mw,mw);a.dw=(a.dw||0)+kl(w-(a.dw||0),-vw*dt,vw*dt);a.lat+=a.dw*dt;
    }
    // over de streep
    if(Math.floor(a.s/LEN)>Math.floor(oud/LEN)&&a.s>=0){
      const na=(a.s-Math.floor(a.s/LEN)*LEN)/Math.max(1,a.v),tijd=a.rt-na;   // na: hoelang geleden de streep precies gepasseerd werd, zo kloppen de rondetijden op de duizendste
      if(a.ronde>0&&!a.fin){a.laatste=tijd;if(a.ronde>1&&(!a.best||tijd<a.best))a.best=tijd;if(a.ronde>1&&(!R.snelste||tijd<R.snelste.t))R.snelste={a,t:tijd,ronde:a.ronde};}   // ronde 1 telt niet: die begint uit stilstand
      a.rt=na;if(!a.fin){a.ronde++;if(a.ronde>R.ronden||R.eersteFin&&a.ronde>1){a.finT=R.t;a.fin=R.t+(a.ronde>R.ronden?0:1000*(R.ronden-a.ronde+1));a.finPos=a.pos;if(!R.eersteFin)R.eersteFin=R.t;if(a.mij)meld(R,a,'Finish!','fin');}}
    }
  }
  if(R.eersteFin&&(R.cars.every(a=>a.uit||a.fin)||R.t>R.eersteFin+T.T*1.6)&&!R.klaar)sluitAf(R);
  if(R.film)R.film.neem(R);
}
// In een droge race moet elke rijder twee soorten banden gebruiken, dus minstens één keer stoppen. Niet in een sprint, en niet als het regent of geregend heeft.
const STRAF=10,pitPlicht=R=>!R.sprint&&!R.isRegen&&!R.natStart,moetNogPitten=(R,a)=>pitPlicht(R)&&Object.keys(a.soorten).length<2;
function sluitAf(R){
  // wie nog rijdt, houdt zijn plaats. In een droge race zijn twee soorten banden verplicht, anders 10 straftellen.
  let eind=Math.max.apply(null,R.cars.map(a=>a.fin||0));
  for(const a of R.volg)if(!a.uit&&!a.fin)a.fin=eind+=1;
  for(const a of R.cars){a.straf=!a.uit&&moetNogPitten(R,a)?STRAF:0;a.totaal=a.uit?1e9-a.s:a.fin+a.straf;}
  R.uitslag=R.cars.slice().sort((a,b)=>a.totaal-b.totaal);R.uitslag.forEach((a,i)=>a.eind=i+1);R.klaar=true;
}

/* ---------- de kwalificatie ---------- */
/* Drie delen, zoals in het echt. In Q1 vallen de traagste 7 af, in Q2 weer 7, en in Q3 rijden de laatste 10 om pole position. De tijden beginnen telkens opnieuw.
   Iedereen rijdt alleen: een korte aanloop en dan één ronde tegen de klok. Wie dreigt af te vallen, en iedereen in Q3, mag het nog één keer proberen als er tijd is.
   a.fase: 0 wacht in de pits, 1 aanloop, 2 de ronde tegen de klok, 3 klaar   a.ks: wanneer hij vertrekt   a.sec: tijden van de drie sectoren in deze ronde
   a.af: in welk deel hij afviel (0: rijdt nog mee)   a.mode is hier hoe hard hij duwt: 0 voorzichtig, 1 gewoon, 2 alles geven. */
const AANLOOP=.12,KWALIFOUT=[.02,.1,.3];   // aanloop in deel van een ronde, en de kans op een fout per ronde
const DOOR=[0,17,10,0];   // hoeveel auto's er na elk deel overblijven
const TUSSEN=2.8;         // zo lang staat de tussenstand er
function maakKwali(o){   // o zoals bij maakRace, met o.duw: hoe hard elke rijder duwt
  const R=maakRace(o),T=R.T;R.kwali={deel:0,duur:T.T*1.25+4,sb:[0,0,0],rit:T.T*AANLOOP,tussen:0,weg:[]};
  R.buien=[];R.pech=null;R.plan=[];R.regen=R.natStart?R.nat:0;
  for(const a of R.cars){a.af=0;a.kbest=0;a.mode=a.mij?(o.duw?o.duw[a.j]:1):rnd()<.35?2:1;if(!a.mij)a.band=R.nat>.62?'W':R.nat>.24?'I':'Z';}
  startDeel(R);return R;
}
function startDeel(R){
  const K=R.kwali,T=R.T,mee=R.cars.filter(a=>!a.af);K.deel++;K.sb=[0,0,0];K.weg=[];
  for(const a of mee){a.fase=0;a.run=0;a.kbest=0;a.sec=[];a.secb=[];a.uit=1;a.lat=9000;a.v=0;a.ks=0;a.ks2=0;a.spin=0;}
  // de anderen zijn al bezig als jij vertrekt, mooi verdeeld over de baan; sommigen proberen het nog eens
  const voor=T.T*1.15,rij=mee.filter(a=>!a.mij).sort(()=>rnd()-.5),gat=voor*1.08/Math.max(1,rij.length);
  rij.forEach((a,i)=>{a.ks=-voor+gat*(i+.5);if(rnd()<.4)a.ks2=T.T*(.05+rnd()*.15);});
  R.t=-voor;while(R.t<-.02)stapKwali(R,1/30);R.t=0;
  R.nieuws=[];mee.filter(a=>a.mij).forEach((a,i)=>{a.ks=.01+i*T.T*.12;});kwaliStand(R);
}
const kwVolg=(a,b)=>a.af!==b.af?(a.af||9)>(b.af||9)?-1:1:a.kbest&&b.kbest?a.kbest-b.kbest:a.kbest?-1:b.kbest?1:a.id-b.id;
function kwaliStand(R){R.volg=R.cars.slice().sort(kwVolg);R.volg.forEach((a,i)=>{a.pos=i+1;});}
const inGevaar=(R,a)=>!a.af&&(!a.kbest||R.kwali.deel<3&&a.pos>DOOR[R.kwali.deel]);
const magNogEens=(R,a)=>!a.af&&!R.kwali.tussen&&a.fase===3&&a.run<2&&!a.ks&&(R.kwali.deel===3||inGevaar(R,a))&&R.t<R.kwali.duur-R.kwali.rit;
function nogEens(R,a,band){   // vertrekken zodra er plaats is op de baan
  if(!magNogEens(R,a))return false;if(band)a.band=band;a.ks=R.t+.05;return true;
}
function eindeDeel(R){
  const K=R.kwali;kwaliStand(R);
  if(K.deel===3){for(const a of R.cars)a.kwali=a.kbest||1e3+a.id;R.klaar=true;return;}
  K.weg=R.volg.slice(DOOR[K.deel]).filter(a=>!a.af);for(const a of K.weg)a.af=K.deel;
  for(const a of R.cars){a.uit=1;a.lat=9000;a.ks=0;}
  kwaliStand(R);K.tussen=TUSSEN;
}
function stapKwali(R,dt){
  const T=R.T,LEN=T.LEN,K=R.kwali;
  if(R.klaar)return;
  if(K.tussen){if((K.tussen-=dt)<=0){K.tussen=0;startDeel(R);if(R.cars[0].af&&R.cars[1].af){R.auto=[true,true];while(!R.klaar)stapKwali(R,1/30);}}return;}   // rijden jouw auto's niet meer mee, dan wordt de rest berekend
  R.t+=dt;
  for(const a of R.cars){
    if(a.af)continue;
    if(a.ks&&R.t>=a.ks){
      const s0=-AANLOOP*LEN;
      if(R.cars.some(b=>b!==a&&!b.uit&&(b.fase<3||b.mij)&&Math.abs(((b.s-s0)%LEN+LEN*1.5)%LEN-LEN/2)<AUTO*3))a.ks=R.t+.15;
      else{a.ks=0;a.run++;a.fase=1;a.uit=0;a.s=s0;a.v=T.V[T.i(a.s)]*.9;a.lat=T.L[T.i(a.s)];a.dw=0;a.rt=0;a.sec=[];a.spin=0;a.slijt=.02;a.vers=1;
        a.ruis=(rnd()-.5)*.017+(a.run>1?.0025:0)+(a.mij?0:.004);   // de baan wordt een beetje sneller
        a.foutR=rnd();a.foutOp=a.foutR<KWALIFOUT[a.mode]*(1+R.nat*.8)?LEN*(.08+rnd()*.85):0;a.foutM=a.mode;}
    }
    if(a.uit)continue;
    const i=T.i(a.s),oud=a.s;let doelv=T.V[i]*tempo(R,a);
    if(a.mij&&a.fase===2&&a.foutM!==a.mode){a.foutM=a.mode;a.foutOp=a.foutR<KWALIFOUT[a.mode]*(1+R.nat*.8)?Math.max(a.s+40,LEN*(.1+a.foutR*2.5)):0;}   // onderweg harder of zachter gaan duwen
    if(a.foutOp&&a.fase===2&&a.s>a.foutOp&&T.R[i]<.5){a.foutOp=0;a.spin=.7;if(a.mij)meld(R,a,'Foutje! Ik gleed even wijd.','fout');}
    if(a.spin>0){a.spin-=dt;doelv*=.66;}
    if(a.fase===3)doelv=T.V[i]*.55;
    const vv0=a.v;a.v=Math.max(0,a.v+kl(doelv-a.v,-700*dt,260*dt));a.remt=a.v<vv0-60*dt;a.s+=a.v*dt;
    let l=T.L[T.i(a.s)];if(a.fase===3)l=T.zij*-T.max;   // uitrijden doe je aan de kant
    const w=kl((l-a.lat)*2.4,-26,26);a.dw=(a.dw||0)+kl(w-(a.dw||0),-85*dt,85*dt);a.lat+=a.dw*dt;
    if(a.fase===1&&a.s>=0){a.fase=2;a.rt=a.s/a.v;}
    else if(a.fase===2){
      a.rt+=dt;const n=a.sec.length,grens=LEN*(n+1)/3;
      if(oud<grens&&a.s>=grens){
        const tot=a.rt-(a.s-grens)/a.v,t=tot-a.sec.reduce((x,q)=>x+q.t,0),k=!K.sb[n]||t<K.sb[n]?'paars':!a.secb[n]||t<a.secb[n]?'groen':'geel';
        if(k==='paars')K.sb[n]=t;if(!a.secb[n]||t<a.secb[n])a.secb[n]=t;a.sec.push({t,k});
        if(n===2){a.rt=tot;a.fase=3;a.uitT=1.3;a.laatste=tot;const eerst=!R.cars.some(q=>q.kbest&&q.kbest<=tot);if(!a.kbest||tot<a.kbest)a.kbest=tot;kwaliStand(R);
          if(a.mij)meld(R,a,(eerst?'De snelste tijd van allemaal!':'Klaar! Voorlopig sta ik '+a.pos+'e.'+(inGevaar(R,a)?' Dat is niet genoeg.':'')),'tijd');
          if(!a.mij&&a.run<2&&a.ks2){a.ks=Math.max(a.ks2,R.t+1.6);if(a.ks>K.duur-K.rit)a.ks=0;}}
      }
    }else if(a.fase===3&&!a.mij&&(a.uitT-=dt)<0){a.uit=1;a.lat=9000;}
  }
  if(R.t<0)return;
  if(R.auto)for(const a of R.cars.slice(0,2))if(R.auto[a.j]&&a.pos>2&&magNogEens(R,a))a.ks=R.t+.6;
  if(!R.cars.some(a=>!a.af&&(a.ks||a.fase===1||a.fase===2))&&!R.cars.slice(0,2).some(a=>magNogEens(R,a)))eindeDeel(R);
}
function rekenKwali(R){R.auto=[true,true];for(let i=0;i<20000&&!R.klaar;i++)stapKwali(R,1/30);return R;}   // de rest uitrekenen
