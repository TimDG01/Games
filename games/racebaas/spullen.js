// Racebaas: onderdelen, rijders, boosts, koffers, prijzen en wat er bewaard wordt.
const STATS={   // naam en uitleg van elke eigenschap
  snel:['Snelheid','op rechte stukken'],bocht:['Bochten','snelheid in de bochten'],kracht:['Krachtbron','laadt sneller op na vol gas'],pit:['Pitstop','kortere pitstops'],modus:['Inhaalmodus','sterker, langer en sneller geladen'],
  tempo:['Tempo','over de hele ronde'],inhalen:['Inhalen','komt vlotter voorbij'],verdedigen:['Verdedigen','houdt anderen achter zich'],banden:['Banden','doet langer met een set'],start:['Start','sneller weg'],regen:['Regen','grip op een natte baan'],
};
const AUTOSTATS=['snel','bocht','kracht','pit','modus'],RIJDSTATS=['tempo','inhalen','verdedigen','banden','start','regen'];
const GRAAD=[{naam:'Gewoon',max:9,maal:1,duur:1,c:'#b9c6de'},{naam:'Zeldzaam',max:8,maal:1.5,duur:2,c:'#4db4ff'},{naam:'Episch',max:7,maal:2.1,duur:3.6,c:'#c77dff'},{naam:'Legende',max:6,maal:2.7,duur:6,c:'#ffc02e'}];
const SLOTS=[
  {id:'motor',naam:'Motor'},{id:'batterij',naam:'Batterij'},{id:'voor',naam:'Voorvleugel',kort:'Voor\u00advleugel'},{id:'achter',naam:'Achtervleugel',kort:'Achter\u00advleugel'},{id:'bak',naam:'Versnellingsbak',kort:'Versnel\u00adling'},{id:'rem',naam:'Remmen'},{id:'veer',naam:'Ophanging'},
];
/* Wat een batterij doet met de inhaalmodus. Aanpassen? Draai daarna node tools/racebaas-balans.js batterijen: geen enkele mag overal de beste zijn.
   stoten: hoeveel stoten er in een volle lading zitten    duur, kracht, laad: maal de gewone inhaalmodus    begin: lading bij de start (1 = vol)
   vanaf: eerste ronde waarin het mag    muur: mag ook als er iemand vlak achter zit, en maal hoe vlot die er dan voorbij raakt
   volg: maal de laadsnelheid vlak achter een ander    rem: krachtbron die er per seconde bijkomt bij remmen en achter de safety car
   maat: hoe sterk de stoot is die de ploegmaat meekrijgt    start: punten extra voor de start
   knop: opschrift in de race, kort: op het kaartje, tekst: in het detailvenster */
const BATTERIJFUNCTIES={
  gewoon:{naam:'Vaste stoot',knop:'Inhaal\u00admodus',kort:'Eén stevige stoot',tekst:'Eén stevige stoot per volle lading. Eenvoudig en altijd goed.'},
  remkracht:{naam:'Remkracht',knop:'Inhaal\u00admodus',kort:'Krachtbron laadt bij remmen',tekst:'Je krachtbron laadt extra op telkens als je auto remt, en achter de safety car nog meer. Zo kun je langer vol gas rijden.',rem:.05,kracht:.9},
  snelstart:{naam:'Snelstart',knop:'Snel\u00adstart',kort:'Vol en klaar bij de start',tekst:'De batterij is vol bij de start en je mag hem al in ronde 1 gebruiken. Daarna werkt hij gewoon.',begin:1,vanaf:1},
  dubbel:{naam:'Dubbele stoot',knop:'Dubbele stoot',kort:'Twee korte stoten',tekst:'Een volle lading geeft twee korte stoten in plaats van één lange. De eerste mag al als de batterij half vol is.',stoten:2,duur:.6,kracht:1.05},
  slipstream:{naam:'Slipstream',knop:'Inhaal\u00admodus',kort:'Laadt snel achter een ander',tekst:'Laadt veel sneller als je binnen 1 seconde achter een ander rijdt. Rij je alleen, dan laadt hij trager dan de andere.',volg:2.6,laad:.7},
  schild:{naam:'Schild',knop:'Schild',kort:'Helpt ook bij verdedigen',tekst:'Mag ook als er iemand binnen 1 seconde achter je zit, zelfs als je op kop rijdt. Zolang het schild aan staat, raakt die moeilijk voorbij.',muur:.1,laad:1.25},
  lang:{naam:'Lange adem',knop:'Lange stoot',kort:'Lange, zachte stoot',tekst:'Eén stoot die dubbel zo lang duurt, maar zachter is. Sterk op lange rechte stukken.',duur:2,kracht:.68},
  duo:{naam:'Duo',knop:'Duo\u00adstoot',kort:'Je ploegmaat krijgt ook een stoot',tekst:'Gebruikt één rijder de inhaalmodus, dan krijgt zijn ploegmaat meteen een halve stoot mee, waar hij ook rijdt.',maat:.6},
};
for(const id in BATTERIJFUNCTIES)BATTERIJFUNCTIES[id]=Object.assign({id,stoten:1,duur:1,kracht:1,laad:1,begin:.6,vanaf:2,muur:0,volg:1,rem:0,maat:0,start:0},BATTERIJFUNCTIES[id]);
// elk onderdeel: slot, naam, graad, vanaf welke klasse, punten op niveau 1 van een gewoon onderdeel, en bij een batterij haar functie.
// Een nieuw onderdeel komt achteraan bij zijn soort: het nummer erachter (motor0, motor1, ...) staat in bewaarde spellen.
const DELEN=[
  ['motor','Stamper',0,1,{snel:8,kracht:4}],['motor','Zoemer',0,2,{snel:6,kracht:8}],['motor','Brulaap',1,3,{snel:9,kracht:4}],['motor','Vulkaan',2,6,{snel:8.5,kracht:6}],['motor','Waterkoker',1,5,{snel:5.5,kracht:9}],['motor','Donderhart',3,9,{snel:10,kracht:5}],
  ['batterij','Dynamo',0,1,{modus:10,kracht:5},'gewoon'],['batterij','Accu Maxi',0,2,{modus:7,kracht:8},'remkracht'],['batterij','Bliksemvat',1,4,{modus:11,kracht:5},'dubbel'],['batterij','Kernlader',2,7,{modus:10,kracht:8},'lang'],
  ['batterij','Startkabel',0,3,{modus:9,kracht:6},'snelstart'],['batterij','Windhapper',1,5,{modus:8.5,kracht:7.5},'slipstream'],['batterij','Stormschild',2,6,{modus:11,kracht:7},'schild'],['batterij','Tweeling',3,10,{modus:11,kracht:8},'duo'],
  ['voor','Snoek',0,1,{bocht:8}],['voor','Pijl',0,1,{bocht:6.5,snel:2}],['voor','Zwaardvis',1,3,{bocht:9}],['voor','Valkenbek',2,6,{bocht:8.5,snel:2}],['voor','Meeuw',1,5,{bocht:5,snel:5}],['voor','Adelaar',3,10,{bocht:9,snel:3}],
  ['achter','Plank',0,1,{bocht:5,snel:4}],['achter','Strak',0,2,{bocht:3.5,snel:6}],['achter','Mantarog',1,4,{bocht:6.5,snel:4}],['achter','Condor',2,7,{bocht:6,snel:5.5}],['achter','Parachute',1,3,{bocht:9.5,snel:1}],['achter','Orkaan',3,8,{bocht:4.5,snel:8}],
  ['bak','Klikker',0,1,{snel:5,pit:4}],['bak','Zevensprong',0,2,{snel:6.5,pit:2}],['bak','Zijdezacht',1,4,{snel:6,pit:5}],['bak','Kwikzilver',2,6,{snel:6.5,pit:5}],['bak','Sprinter',1,5,{snel:8.5,pit:1.5}],['bak','Tijdslot',3,10,{snel:7,pit:5.5}],
  ['rem','Bijter',0,1,{bocht:5,pit:4}],['rem','Klauw',0,1,{bocht:6.5,pit:2}],['rem','Koolstofklem',1,3,{bocht:6,pit:5}],['rem','Noodstop',2,7,{bocht:6.5,pit:5}],['rem','Vuurvreter',1,5,{bocht:8.5,pit:1.5}],['rem','Anker',3,9,{bocht:7,pit:5.5}],
  ['veer','Springveer',0,1,{bocht:5,pit:5}],['veer','Stabiel',0,2,{bocht:3.5,pit:8}],['veer','Kattenpoot',1,4,{bocht:6.5,pit:5}],['veer','Zweefarm',2,6,{bocht:6.5,pit:6}],['veer','Sprinkhaan',1,5,{bocht:3,pit:9.5}],['veer','Zwanendons',3,8,{bocht:8.5,pit:4.5}],
].map((d,i,A)=>({id:d[0]+A.slice(0,i).filter(q=>q[0]===d[0]).length,soort:'deel',slot:d[0],naam:d[1],graad:d[2],van:d[3],k:d[4],f:d[5]}));
// rijders zijn verzonnen; de punten zijn die op niveau 1. h: helm (hoofdkleur, tweede kleur, streepkleur, patroon)
const RIJDERS=[
  ['VOS','Sam Vos',0,1,[8,8,8,7,9,7],['#ff7a1a','#ffffff','#14213d',0]],
  ['MAA','Lotte Maas',0,1,[8,7,8,10,7,8],['#2ec4b6','#0b3c49','#ffffff',1]],
  ['KER','Milo Kersten',0,1,[8,11,7,6,11,6],['#e63946','#1d1d1d','#ffd166',2]],
  ['OKA','Emi Okabe',0,2,[9,8,8,13,7,8],['#ffffff','#e85d9b','#3a2a6b',3]],
  ['DUB','Luc Dubosc',0,2,[9,8,11,8,7,14],['#1d4ed8','#93c5fd','#ffffff',0]],
  ['SIL','Rafa Silvano',1,3,[8.5,10.5,7,7,9,6.5],['#16a34a','#fde047','#1e3a8a',1]],
  ['LIN','Freya Lindahl',1,3,[8.5,7,9,10.5,7,9.5],['#7dd3fc','#1e3a5f','#ffe14a',2]],
  ['ADE','Kofi Adeyo',1,4,[9.5,9,9.5,8,9,7],['#111827','#f59e0b','#dc2626',3]],
  ['RSS','Bianca Rosso',2,5,[9,9.5,8,8,9,8],['#b91c1c','#ffffff','#16a34a',1]],
  ['VAL','Nico Valcor',2,7,[9.5,8,10,9,9,8.5],['#4c1d95','#e9d5ff','#facc15',2]],
  ['ZHA','Mei Zhao',2,8,[9.5,10,9,9.5,8,9],['#f5f5f4','#dc2626','#111827',0]],
  ['STR','Astrid Storm',3,10,[9.5,9.5,9.5,9,9.5,10],['#facc15','#111827','#ffffff',3]],
  ['HAV','Nora Haven',0,3,[7.5,6,13,9,6,8],['#0f766e','#fde68a','#ffffff',2]],
  ['PEL','Tibo Pellin',1,6,[8,13,6,7,12,6],['#f97316','#1e1b4b','#ffffff',1]],
  ['IDR','Samir Idrissi',2,9,[8.5,8,8,12,8,11.5],['#e0f2fe','#0369a1','#f43f5e',0]],
  ['KAV','Priya Kaval',3,8,[10.5,9,8,9,9,8],['#701a75','#f0abfc','#fde047',3]],
].map(d=>({id:d[0],soort:'rijder',code:d[0],naam:d[1],graad:d[2],van:d[3],h:d[5],k:{tempo:d[4][0],inhalen:d[4][1],verdedigen:d[4][2],banden:d[4][3],start:d[4][4],regen:d[4][5]}}));
const ALLES={};DELEN.concat(RIJDERS).forEach(x=>ALLES[x.id]=x);
// een boost geldt één race lang voor één rijder
const BOOSTS={snel:'Rechtuitraket',bocht:'Bochtenkoning',tempo:'Turbokoffie',inhalen:'Haaientand',verdedigen:'Muurtje',banden:'Bandenbalsem',pit:'Snelle handen',modus:'Extra volt'};
const KLEUREN=[   // a: hoofdkleur, b: tweede kleur, p: patroon
  {id:'oranje',naam:'Vlammend oranje',prijs:0,a:'#ff7a1a',b:'#14213d',p:0},{id:'nacht',naam:'Nachtblauw',prijs:200,a:'#1b2a6b',b:'#ff5da2',p:0},{id:'munt',naam:'Muntfris',prijs:200,a:'#7ff0c8',b:'#20304f',p:1},
  {id:'rood',naam:'Bessenrood',prijs:300,a:'#a30f3a',b:'#ffffff',p:2},{id:'camo',naam:'Bosloper',prijs:500,a:'#4d6b3c',b:'#c9d6a3',p:3},{id:'paars',naam:'Paarse nevel',prijs:500,a:'#6d28d9',b:'#22d3ee',p:4},
  {id:'zebra',naam:'Zebra',prijs:800,a:'#f5f5f5',b:'#17171c',p:5},{id:'lava',naam:'Lava',prijs:1000,a:'#1b1113',b:'#ff4d1c',p:3},{id:'zilver',naam:'Zilverpegel',prijs:1200,a:'#cfd8e3',b:'#0ea5e9',p:4},{id:'goud',naam:'Kampioensgoud',prijs:2500,a:'#f0b429',b:'#1a1408',p:2},
];
const KOFFERS={   // aantal kaarten, hoeveel soorten, kans op een boost, minstens zoveel van een hogere graad
  brons:{naam:'Bronzen koffer',n:6,s:2,boost:.5,prijs:120,c:['#c98a55','#7b4a25']},zilver:{naam:'Zilveren koffer',n:11,s:3,boost:.7,prijs:260,c:['#dfe7f2','#7f8ba0']},
  goud:{naam:'Gouden koffer',n:18,s:4,boost:1,hoog:1,prijs:480,c:['#ffd45a','#a86a10']},kampioen:{naam:'Kampioenskoffer',n:34,s:5,boost:2,hoog:2,c:['#d7a6ff','#5a22b8']},
};
const nodigK=[2,3,5,7,10,13,17,22];   // kaarten voor het volgende niveau
const kostUp=x=>Math.round(35*Math.pow(1.42,niv(x)-1)*GRAAD[x.graad].duur/5)*5;
const kaartPrijs=x=>[9,24,60,150][x.graad];
const koopPrijs=x=>[90,320,900,2600][x.graad]+(x.soort==='rijder'?40:0);

/* ---------- bewaren ---------- */
const OPSLAG='racebaas-spel';
const leegSpel=()=>({munten:150,heeft:{motor0:1,batterij0:1,voor0:1,achter0:1,bak0:1,rem0:1,veer0:1,VOS:1,MAA:1},kaart:{},zit:{motor:'motor0',batterij:'batterij0',voor:'voor0',achter:'achter0',bak:'bak0',rem:'rem0',veer:'veer0'},
  stoel:['VOS','MAA'],boost:{tempo:1,inhalen:1},kleur:'oranje',kleuren:['oranje'],klasse:1,koffers:[],seizoen:null,doelen:[],nieuw:{},aanbod:null,races:0,winst:0,titels:0,podia:0,team:null,tr:{},tags:'alle'});
let B=leegSpel();
try{const o=JSON.parse(localStorage.getItem(OPSLAG));if(o&&typeof o==='object'){B=Object.assign(B,o);
  // een spel van voor je zelf een team kon maken: alles blijft, het team heet gewoon 'Jouw team'. Was er nog niets gedaan, dan mag je er nog een maken.
  if(!o.team&&(o.races>0||o.munten!==150||Object.keys(o.heeft||{}).length>9||Object.keys(o.kaart||{}).length||o.seizoen&&o.seizoen.race>0))B.team={naam:'Jouw team'};}}catch(e){}
const schoneNaam=t=>Array.from(String(t||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()).slice(0,14).join('').trim();
const teamNaam=()=>B.team&&schoneNaam(B.team.naam)||'Jouw team';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');   // een zelfgekozen naam mag nooit als html gelezen worden
function zetTeam(naam){if(naam!==undefined)B.team={naam:schoneNaam(naam)||'Jouw team'};TEAMS[0].naam=teamNaam();}
zetTeam();
function bewaar(){try{localStorage.setItem(OPSLAG,JSON.stringify(B));localStorage.setItem('racebaas-klasse',Math.max(B.klasse,+localStorage.getItem('racebaas-klasse')||1))}catch(e){}}
const niv=x=>B.heeft[x.id]||0,kaarten=x=>B.kaart[x.id]||0;
const punten=(x,n)=>{const r={},g=GRAAD[x.graad].maal,m=g*(1+.13*((n||niv(x)||1)-1)),t=x.soort==='rijder'&&training(x).t;for(const s in x.k)r[s]=x.k[s]*m+(t&&t[s]||0)*g;return r;};
function autoStats(zit){const r={snel:0,bocht:0,kracht:0,pit:0,modus:0};for(const s of SLOTS){const k=punten(ALLES[(zit||B.zit)[s.id]]);for(const q in k)r[q]+=k[q];}return r;}
const som=k=>Math.round(Object.keys(k).reduce((a,s)=>a+k[s],0));
const teamScore=()=>som(autoStats())+som(punten(ALLES[B.stoel[0]]))+som(punten(ALLES[B.stoel[1]]));
const magUp=x=>niv(x)&&niv(x)<GRAAD[x.graad].max&&kaarten(x)>=nodigK[niv(x)-1];
const open=x=>x.van<=B.klasse||niv(x)>0;
const alleX=()=>DELEN.concat(RIJDERS);
const lak=()=>KLEUREN.find(k=>k.id===B.kleur)||KLEUREN[0];
function geld(n){B.munten+=n;toonGeld();}
function toonGeld(){document.querySelectorAll('.geld').forEach(e=>e.textContent=B.munten);}
function geefKaart(x,n){
  if(!niv(x)){B.heeft[x.id]=1;B.nieuw[x.id]=1;n--;}
  if(n>0)B.kaart[x.id]=kaarten(x)+n;
}
function vulKoffer(soort){   // wat er in een koffer zit
  const K=KOFFERS[soort],uit=[],over=alleX().filter(x=>open(x)&&!(niv(x)>=GRAAD[x.graad].max));let n=K.n+Math.floor(B.klasse/2),hoog=K.hoog||0;
  for(let i=0;i<K.s&&over.length;i++){
    const gew=x=>[10,4.2,1.7,.7][x.graad]*(niv(x)?1:1.6)*(B.zit[x.slot]===x.id||B.stoel.indexOf(x.id)>=0?2:1);
    let keus=over;if(hoog>0){const h=over.filter(x=>x.graad>0);if(h.length)keus=h;hoog--;}
    let t=rnd()*keus.reduce((a,x)=>a+gew(x),0),x=keus[0];for(const q of keus){t-=gew(q);if(t<=0){x=q;break;}}
    over.splice(over.indexOf(x),1);
    const deel=Math.max(1,Math.round(n/(K.s-i)*(.75+rnd()*.5)/[1,1.7,3,5][x.graad]));n-=Math.min(n-1,Math.round(n/(K.s-i)));
    uit.push({x,n:deel,nieuw:!niv(x)});geefKaart(x,deel);
  }
  for(let i=0,b=K.boost;b>0;i++,b--)if(rnd()<b){const k=Object.keys(BOOSTS),q=k[Math.floor(rnd()*k.length)];B.boost[q]=(B.boost[q]||0)+1;uit.push({boost:q,n:1});}
  const m=Math.round(K.n*(2+rnd()*1.5));B.munten+=m;uit.push({munt:m});
  return uit;
}
function maakAanbod(){   // drie kaartenpakjes in de winkel, na elke race andere
  const k=alleX().filter(x=>open(x)&&niv(x)&&niv(x)<GRAAD[x.graad].max),r=[];
  k.sort((a,b)=>(gebruikt(b)-gebruikt(a))*.5+rnd()-.5);
  for(const x of k.slice(0,3)){const n=[5,3,2,1][x.graad]+Math.floor(B.klasse/3);r.push({id:x.id,n,prijs:Math.round(n*kaartPrijs(x)/5)*5,op:0});}
  B.aanbod=r;
}
const gebruikt=x=>B.zit[x.slot]===x.id||B.stoel.indexOf(x.id)>=0?1:0;

/* ---------- een nieuw team ---------- */
// zit: de onderdelen waarmee je begint, op: welke daarvan al op niveau 2 staan. Er blijft altijd genoeg over voor twee rijders: tel de duurste auto en de twee goedkoopste rijders op.
const STARTBUDGET=1000,STARTZIT={motor:'motor0',batterij:'batterij0',voor:'voor0',achter:'achter0',bak:'bak0',rem:'rem0',veer:'veer0'};
const STARTAUTOS=[
  {id:'schicht',naam:'Schicht',prijs:540,kort:'Voor rechte stukken',tekst:'Vliegt over de rechte stukken, maar glijdt wat in de bochten.',zit:{voor:'voor1',achter:'achter1',bak:'bak1'},op:{}},
  {id:'slinger',naam:'Slinger',prijs:540,kort:'Voor de bochten',tekst:'Plakt aan het asfalt in de bochten en staat vlug klaar in de pits.',zit:{rem:'rem1'},op:{voor0:2,rem1:2,veer0:2}},
  {id:'kompas',naam:'Kompas',prijs:470,kort:'Van alles wat',tekst:'Nergens de beste, maar ook nergens zwak. Werkt op elk circuit.',zit:{},op:{motor0:2,rem0:2}},
  {id:'spaarvarken',naam:'Spaarvarken',prijs:330,kort:'Goedkoop',tekst:'Een eenvoudige auto. Je houdt geld over voor betere rijders of voor je eerste kaarten.',zit:{},op:{}},
];
const STARTRIJDERS=[['KER',150],['VOS',200],['MAA',210],['DUB',260],['OKA',280]];
const startZit=a=>Object.assign({},STARTZIT,a.zit);
function startStats(a){const z=startZit(a),r={snel:0,bocht:0,kracht:0,pit:0,modus:0};for(const s in z){const k=punten(ALLES[z[s]],a.op[z[s]]||1);for(const q in k)r[q]+=k[q];}return r;}
function maakSpel(o){   // o: {naam, kleur, auto: id, rijders: [code, code]}
  const a=STARTAUTOS.find(q=>q.id===o.auto),prijs=c=>STARTRIJDERS.find(q=>q[0]===c)[1];B=leegSpel();B.zit=startZit(a);B.heeft={};
  for(const s in B.zit)B.heeft[B.zit[s]]=a.op[B.zit[s]]||1;for(const c of o.rijders)B.heeft[c]=1;
  B.stoel=o.rijders.slice();B.kleur=o.kleur;B.kleuren=[o.kleur];B.munten=STARTBUDGET-a.prijs-prijs(o.rijders[0])-prijs(o.rijders[1]);zetTeam(o.naam);
}

/* ---------- rijders trainen ---------- */
// B.tr[code] = {p: punten die nog te verdelen zijn, t: {spec: hoeveel keer getraind}, dag: na welke race de laatste testdag was}
// Elke training geeft 1 punt op een spec (meer bij een zeldzamere rijder). Er is een plafond per spec en een plafond in totaal; een hoger niveau tilt beide op.
function training(x){return B.tr&&B.tr[x.id]||{p:0,t:{}};}
const trainNu=(x,s)=>training(x).t[s]||0,trainSom=x=>RIJDSTATS.reduce((a,s)=>a+trainNu(x,s),0);
const trainMax=x=>4*(niv(x)||1),specMax=x=>2+(niv(x)||1),trainKost=(x,s)=>2+trainNu(x,s);
const magTrain=(x,s)=>niv(x)>0&&trainSom(x)<trainMax(x)&&trainNu(x,s)<specMax(x)&&training(x).p>=trainKost(x,s);
const kanTrain=x=>RIJDSTATS.some(s=>magTrain(x,s));
function geefTraining(id,n){B.tr=B.tr||{};const t=B.tr[id]=B.tr[id]||{p:0,t:{}};t.p+=n;}
function train(x,s){if(!magTrain(x,s))return false;const t=B.tr[x.id];t.p-=trainKost(x,s);t.t[s]=(t.t[s]||0)+1;return true;}
const raceTraining=a=>a.uit?1:a.eind===1?4:a.eind<=3?3:a.eind<=8?2:1;   // hoeveel trainingspunten een rijder aan een race overhoudt
const testPrijs=()=>Math.round(60*maalK()/5)*5,magTest=x=>niv(x)>0&&training(x).dag!==B.races;   // één testdag per rijder tussen twee races: 2 punten
function testdag(x){if(!magTest(x))return false;geefTraining(x.id,2);B.tr[x.id].dag=B.races;return true;}

/* ---------- doelen ---------- */
const DOELEN=[
  {id:'inhaal',t:n=>'Haal '+n+' auto’s in',n:[8,12,18]},{id:'podium',t:n=>'Eindig '+n+' keer op het podium',n:[1,2,3]},{id:'ronde',t:n=>n>1?'Rijd '+n+' keer de snelste ronde':'Rijd de snelste ronde van een race',n:[1,1,2]},
  {id:'punten',t:n=>'Haal '+n+' punten',n:[30,50,80]},{id:'modus',t:n=>'Gebruik '+n+' keer de inhaalmodus',n:[5,8,12]},{id:'race',t:n=>'Rijd '+n+' races uit',n:[2,3,4]},{id:'up',t:n=>'Verbeter '+n+' keer iets',n:[1,2,3]},{id:'train',t:n=>'Train '+n+' keer een rijder',n:[1,2,3]},{id:'nat',t:()=>'Haal punten in een natte race',n:[1]},
];
function vulDoelen(){while(B.doelen.length<3){const v=DOELEN.filter(d=>!B.doelen.some(q=>q.id===d.id)&&d.id!==B.laatsteDoel),d=v[Math.floor(rnd()*v.length)],i=Math.floor(rnd()*d.n.length);B.doelen.push({id:d.id,n:d.n[i],nu:0,loon:Math.round((50+35*i)*(1+.12*(B.klasse-1))/5)*5});}}
function doel(id,n){if(vrij)return;for(const d of B.doelen)if(d.id===id)d.nu=Math.min(d.n,d.nu+n);}

/* ---------- seizoen ---------- */
// vier races, waarvan één sprint; de beste twee teams gaan naar de volgende klasse
// Komt de speler voor het eerst in een klasse, dan staan de nieuwe circuits van die klasse vooraan. De rest is gemengd, liefst circuits
// die vorig seizoen niet aan de beurt waren.
const nieuweCircuits=k=>CIRCUITS.map((c,i)=>i).filter(i=>CIRCUITS[i].van===k);
function nieuwSeizoen(){
  const r=zaad(Math.floor(rnd()*1e9)),k=[],vorig=B.vorig||[],vers=B.versKlasse!==B.klasse,lot={};
  CIRCUITS.forEach((c,i)=>{lot[i]=r()+(vorig.indexOf(i)>=0?1:0)-(vers&&c.van===B.klasse?5:0);});
  const o=CIRCUITS.map((c,i)=>i).filter(i=>CIRCUITS[i].van<=B.klasse).sort((a,b)=>lot[a]-lot[b]);
  for(let i=0;i<4;i++)k.push(o[i]);
  // de sprint is race 2 of 3, op een circuit waar er in het echt ook een is
  if(!k.some(i=>CIRCUITS[i].sprint)){const q=o.slice(4).find(i=>CIRCUITS[i].sprint);if(q!==undefined)k[3]=q;}
  let s=1+Math.floor(r()*2);
  if(!CIRCUITS[k[s]].sprint){if(CIRCUITS[k[3-s]].sprint)s=3-s;else{const q=[3,0].find(i=>CIRCUITS[k[i]].sprint);if(q!==undefined){const t=k[s];k[s]=k[q];k[q]=t;}}}
  B.vorig=k.slice();B.versKlasse=B.klasse;
  B.seizoen={klasse:B.klasse,race:0,k,sprint:s,zaad:Math.floor(r()*1e9),punt:{}};
}
// een bewaard seizoen van voor de echte circuits: de races en punten blijven, de circuits komen uit de nieuwe lijst
function herstelSeizoen(){
  const S=B.seizoen;if(!S)return;
  if(S.k&&S.k.length===4&&S.k.every(i=>CIRCUITS[i]&&CIRCUITS[i].van<=B.klasse))return;
  nieuwSeizoen();const N=B.seizoen;N.race=Math.min(3,S.race||0);N.punt=S.punt||{};if(S.sprint===1||S.sprint===2){const t=N.k[N.sprint];N.k[N.sprint]=N.k[S.sprint];N.k[S.sprint]=t;N.sprint=S.sprint;}
}
herstelSeizoen();
let vrij=null;   // een vrije race: {i: circuit, zaad}. Telt nergens voor mee.
const VRIJLOON=.2;   // deel van het gewone prijzengeld
const LOON=[130,105,88,75,64,55,47,40,33,27,21,15];
const maalK=()=>1+.17*(B.klasse-1);
function teamStand(){const p=B.seizoen.punt;return TEAMS.map((t,i)=>({i,naam:t.naam,p:(i?t.r.map(r=>r[0]):['#0','#1']).reduce((a,c)=>a+(p[c]||0),0)})).sort((a,b)=>b.p-a.p||a.i-b.i);}
