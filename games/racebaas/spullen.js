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
/* De rijders van 2027, enkel met hun naam. De specs zijn onze eigen spelwaarden op niveau 1 (een hogere graad maakt ze groter), in lijn met de eindstand van 2026.
   Elk: code, naam, graad, vanaf welke klasse er kaarten van hem in koffers zitten, specs (tempo, inhalen, verdedigen, banden, start, regen), helm, prijs.
   Kopen mag altijd, als je genoeg gespaard hebt. Koop je iemand, dan rijdt er bij zijn oude team een invaller, ook als hij bij jou op de reservebank zit. */
const ECHT=[
  ['ANT','Kimi Antonelli',3,9,[11,9.5,8.5,9,9,9],['#2a93e0','#ffffff','#d8232f',8,'#16934a'],4200],
  ['RUS','George Russell',2,7,[10,8.5,9,8.5,11,8.5],['#74c5f3','#f6f9fc','#1b2440',1],1700],
  ['LEC','Charles Leclerc',2,6,[10.5,9,8.5,7,8.5,7.5],['#d4121f','#ffffff','#1b1b1f',4],1450],
  ['HAM','Lewis Hamilton',2,7,[9.5,9.5,9.5,9.5,8,11],['#ffd60a','#f2b400','#d4121f',5],1800],
  ['VER','Max Verstappen',3,9,[10.3,11.5,10.5,7.5,9,10.5],['#f6f7fa','#d4121f','#1d3c8f',2],3900],
  ['HAD','Isack Hadjar',1,5,[9.5,9,8,8,10,8],['#8fdc3a','#ff6a55','#1d3170',2],760],
  ['NOR','Lando Norris',2,6,[10,9,8,10,7,8.5],['#d3f23a','#14161c','#e0b02c',0],1600],
  ['PIA','Oscar Piastri',2,5,[9.5,8.5,9.5,11,9,6.5],['#2b7fd8','#ff9a1f','#c8f02e',8,'#e8402a'],1350],
  ['LAW','Liam Lawson',1,4,[9,9.5,11,7.5,8,8],['#f8f5f8','#ff8fc0','#26397f',7],620],
  ['LIN','Arvid Lindblad',1,3,[9,10.5,7,7,9.5,7.5],['#ffd62e','#45aee3','#ff7a1f',0],520],
  ['GAS','Pierre Gasly',1,4,[9,8,8.5,9,8,10.5],['#a3dcf5','#ffffff','#d4121f',5,'#1f3fa8'],580],
  ['COL','Franco Colapinto',1,3,[8.5,11,7.5,8,8,7],['#ffffff','#7cc8f2','#ff8fc0',6],480],
  ['BEA','Oliver Bearman',1,3,[9,9,9,7,8,8.5],['#ece53a','#1f4fb0','#ffffff',4],460],
  ['CAM','Rafael Câmara',0,2,[8.5,9,7,7,9.5,7],['#d4121f','#17803f','#ffd92e',7],190],
  ['HUL','Nico Hülkenberg',0,2,[9,7,9,8,7,11],['#eef0f2','#a4abb5','#ff5a1f',1],270],
  ['BOR','Gabriel Bortoleto',0,2,[8.5,8.5,8,9,9.5,7.5],['#ffffff','#ffd92e','#17924a',6],280],
  ['SAI','Carlos Sainz',0,3,[9.5,8,10,9.5,7,7],['#2380dd','#d4121f','#ffd21e',7],300],
  ['ALB','Alexander Albon',0,1,[8.5,8,8.5,11.5,7.5,7],['#f4f7fa','#2440c4','#aeb8c4',6],250],
  ['ALO','Fernando Alonso',0,3,[8.5,9,12,8,10.5,8],['#3f9fe8','#ffd21e','#d4121f',0],290],
  ['STR','Lance Stroll',0,1,[7.5,8,8,8,8,11],['#17191e','#4a505a','#0f7a5c',7],180],
  ['PER','Sergio Pérez',0,1,[8,7.5,9,12,7,7],['#17191e','#c4ee2a','#17803f',6,'#c4ee2a'],200],
  ['BOT','Valtteri Bottas',0,1,[8,6.5,8.5,9,11,7.5],['#14161c','#3b7fd0','#9aa3b0',2],170],
];
// de verzonnen rijders van vroeger. Wie er een heeft, houdt hem, maar ze zijn niet meer te koop. De anderen zijn invallers.
const VROEGER=[
  ['VOS','Sam Vos',0,1,[8,8,8,7,9,7],['#ff7a1a','#ffffff','#14213d',0]],
  ['MAA','Lotte Maas',0,1,[8,7,8,10,7,8],['#2ec4b6','#0b3c49','#ffffff',1]],
  ['KER','Milo Kersten',0,1,[8,11,7,6,11,6],['#e63946','#1d1d1d','#ffd166',2]],
  ['OKA','Emi Okabe',0,2,[9,8,8,13,7,8],['#ffffff','#e85d9b','#3a2a6b',3]],
  ['DUB','Luc Dubosc',0,2,[9,8,11,8,7,14],['#1d4ed8','#93c5fd','#ffffff',0]],
  ['SIL','Rafa Silvano',1,3,[8.5,10.5,7,7,9,6.5],['#16a34a','#fde047','#1e3a8a',1]],
  ['LDH','Freya Lindahl',1,3,[8.5,7,9,10.5,7,9.5],['#7dd3fc','#1e3a5f','#ffe14a',2]],
  ['ADE','Kofi Adeyo',1,4,[9.5,9,9.5,8,9,7],['#111827','#f59e0b','#dc2626',3]],
  ['RSS','Bianca Rosso',2,5,[9,9.5,8,8,9,8],['#b91c1c','#ffffff','#16a34a',1]],
  ['VAL','Nico Valcor',2,7,[9.5,8,10,9,9,8.5],['#4c1d95','#e9d5ff','#facc15',2]],
  ['ZHA','Mei Zhao',2,8,[9.5,10,9,9.5,8,9],['#f5f5f4','#dc2626','#111827',0]],
  ['STM','Astrid Storm',3,10,[9.5,9.5,9.5,9,9.5,10],['#facc15','#111827','#ffffff',3]],
  ['HAV','Nora Haven',0,3,[7.5,6,13,9,6,8],['#0f766e','#fde68a','#ffffff',2]],
  ['PEL','Tibo Pellin',1,6,[8,13,6,7,12,6],['#f97316','#1e1b4b','#ffffff',1]],
  ['IDR','Samir Idrissi',2,9,[8.5,8,8,12,8,11.5],['#e0f2fe','#0369a1','#f43f5e',0]],
  ['KAV','Priya Kaval',3,8,[10.5,9,8,9,9,8],['#701a75','#f0abfc','#fde047',3]],
];
/* Een helm: hoofdkleur, tweede kleur, accent, patroon (HELMPATRONEN in tekenen.js) en desgewenst de kleur van de vizierrand (anders het accent).
   De kleuren volgen de echte helmen van 2026, afgelezen van foto's (Wikimedia Commons, GP van China 2026). De patronen zijn van ons: geen logo's, geen kopieën. */
const RIJDERS=ECHT.map(d=>d.concat(0)).concat(VROEGER.map(d=>d.concat(0,1))).map(d=>({id:d[0],soort:'rijder',code:d[0],naam:d[1],graad:d[2],van:d[3],h0:d[5],prijs:d[6],oud:d[7],k:{tempo:d[4][0],inhalen:d[4][1],verdedigen:d[4][2],banden:d[4][3],start:d[4][4],regen:d[4][5]}}));
// x.h is de helm die een rijder nu draagt: zijn eigen helm als je er hem een gaf, anders zijn gewone helm (h0)
RIJDERS.forEach(x=>{x.h0.code=x.code;Object.defineProperty(x,'h',{get(){return eigenHelm(x)||x.h0;}});});
const ALLES={};DELEN.concat(RIJDERS).forEach(x=>ALLES[x.id]=x);
/* Een boost geldt één race lang voor één rijder: +6 en +25% op één eigenschap (maakRace in regels.js), en bij vijf boosts nog iets extra (BOOSTEXTRA in regels.js). Alleen het plaatje, de tekst en de raad staan hier.
   c: kleur, prijs: in de eerste klasse, doet: wat hij doet, goed en niet: wanneer wel en wanneer niet. Nagemeten met node tools/racebaas-balans.js boosts:
   Turbokoffie, Rechtuitraket en Bochtenkoning leveren het meest op (3 tot 5 plaatsen) en kosten daarom meer, de andere vijf 2 tot 3. */
const BOOSTS={
  tempo:{naam:'Turbokoffie',c:'#ff7a1a',prijs:90,doet:'De hele ronde sneller',goed:'Altijd. Hij werkt op elk circuit, droog en nat. Weet je niet wat te kiezen, neem dan deze.',niet:'Nooit echt, maar op een circuit met veel rechte stukken kan de Rechtuitraket meer opleveren.'},
  snel:{naam:'Rechtuitraket',c:'#e23a2e',prijs:90,doet:'Sneller op rechte stukken',goed:'Circuits met lange rechte stukken, zoals Monza, Spielberg en Las Vegas.',niet:'Circuits met veel bochten, zoals Monaco en Austin.'},
  bocht:{naam:'Bochtenkoning',c:'#e9a91c',prijs:90,doet:'Sneller in de bochten',goed:'Circuits met veel bochten, zoals Monaco, Austin en Singapore.',niet:'Circuits met lange rechte stukken, zoals Monza en Spielberg.'},
  banden:{naam:'Bandenbalsem',c:'#2fae6b',prijs:50,doet:'Banden slijten half zo snel',goed:'Een gewone race, zeker als je langer wilt doorrijden voor je stopt of vaak Vol gas kiest.',niet:'Een sprint: die is te kort om je banden op te rijden.'},
  inhalen:{naam:'Haaientand',c:'#2b8cff',prijs:50,doet:'Haalt veel vlotter in',goed:'Je start in het midden of achteraan, met een auto die sneller is dan die voor je.',niet:'Je start helemaal vooraan: dan valt er weinig in te halen.'},
  verdedigen:{naam:'Muurtje',c:'#c8442c',prijs:50,doet:'Anderen raken veel moeilijker voorbij',goed:'Je start hoger dan je auto eigenlijk aankan en wilt je plaats houden.',niet:'Je start achteraan: dan is er bijna niemand om tegen te houden.'},
  pit:{naam:'Snelle handen',c:'#19b8b0',prijs:50,doet:'Veel kortere pitstops',goed:'Een race waarin je minstens één keer stopt, bijvoorbeeld als er regen op komst is. Er loopt ook nooit iets mis bij het wisselen.',niet:'Een sprint: daar hoef je niet te stoppen.'},
  modus:{naam:'Extra volt',c:'#7a5cff',prijs:50,doet:'Veel sterkere inhaalmodus',goed:'Je gebruikt de inhaalmodus zo vaak je kunt. De stoot is sterker, duurt langer en laadt sneller op.',niet:'Je vergeet de knop weleens, of je rijdt op kop. Dan doet hij niets.'},
};
const boostPrijs=b=>Math.round(BOOSTS[b].prijs*maalK()/5)*5;
for(const b in BOOSTS)Object.assign(BOOSTS[b],{id:'boost-'+b,soort:'boost',b,slot:'b_'+b});
const KLEUREN=[   // a: hoofdkleur, b: tweede kleur, p: patroon
  {id:'oranje',naam:'Vlammend oranje',prijs:0,a:'#ff7a1a',b:'#14213d',p:0},{id:'nacht',naam:'Nachtblauw',prijs:200,a:'#1b2a6b',b:'#ff5da2',p:0},{id:'munt',naam:'Muntfris',prijs:200,a:'#7ff0c8',b:'#20304f',p:1},
  {id:'rood',naam:'Bessenrood',prijs:300,a:'#a30f3a',b:'#ffffff',p:2},{id:'camo',naam:'Bosloper',prijs:500,a:'#4d6b3c',b:'#c9d6a3',p:3},{id:'paars',naam:'Paarse nevel',prijs:500,a:'#6d28d9',b:'#22d3ee',p:4},
  {id:'zebra',naam:'Zebra',prijs:800,a:'#f5f5f5',b:'#17171c',p:5},{id:'lava',naam:'Lava',prijs:1000,a:'#1b1113',b:'#ff4d1c',p:3},{id:'zilver',naam:'Zilverpegel',prijs:1200,a:'#cfd8e3',b:'#0ea5e9',p:4},{id:'goud',naam:'Kampioensgoud',prijs:2500,a:'#f0b429',b:'#1a1408',p:2},
];
const EIGENPRIJS=1500;   // een zelfgemaakt ontwerp kopen: meer dan de vaste kleuren, op Kampioensgoud na
const HELMPRIJS=750;   // een zelfgekleurde helm: de helft van een ontwerp voor de auto
const KOFFERS={   // aantal kaarten, hoeveel soorten, kans op een boost, minstens zoveel van een hogere graad
  brons:{naam:'Bronzen koffer',n:6,s:2,boost:.5,prijs:120,c:['#c98a55','#7b4a25']},zilver:{naam:'Zilveren koffer',n:11,s:3,boost:.7,prijs:260,c:['#dfe7f2','#7f8ba0']},
  goud:{naam:'Gouden koffer',n:18,s:4,boost:1,hoog:1,prijs:480,c:['#ffd45a','#a86a10']},kampioen:{naam:'Kampioenskoffer',n:34,s:5,boost:2,hoog:2,c:['#d7a6ff','#5a22b8']},
};
const nodigK=[2,3,5,7,10,13,17,22];   // kaarten voor het volgende niveau
/* Meesterniveaus: voorbij het hoogste niveau groeit alles traag en zonder einde verder. B.heeft telt gewoon door: niveau 11 bij hoogstens 9 is meester 2.
   Elk meesterniveau vraagt meer kaarten en munten dan het vorige en geeft MEESTER van de beginpunten. */
const MEESTER=.04,MEESTERK=[16,12,8,5],MEESTERERBIJ=[3,2.5,2,1];
const topNiv=x=>GRAAD[x.graad].max,isTop=x=>niv(x)>=topNiv(x),meester=x=>Math.max(0,niv(x)-topNiv(x));
const nodig=x=>isTop(x)?Math.round(MEESTERK[x.graad]+MEESTERERBIJ[x.graad]*meester(x)):nodigK[niv(x)-1];
const kostUp=x=>Math.round(35*Math.pow(1.42,Math.min(niv(x),topNiv(x))-1)*GRAAD[x.graad].duur*(1+.2*meester(x))/5)*5;
const nivNaam=(x,n)=>{n=n||niv(x);return n>topNiv(x)?'meester '+(n-topNiv(x)):'niveau '+n;};
const kaartPrijs=x=>[9,24,60,150][x.graad];
const koopPrijs=x=>x.prijs||[90,320,900,2600][x.graad]+(x.soort==='rijder'?40:0);

/* ---------- wie rijdt waar ---------- */
// Elke plek bij een ander team heeft een vaste invaller, en een tweede voor als de eerste bij jou rijdt. Zo verspringt er midden in een seizoen niets.
const RESERVE=['CON Conti','BAU Bauer','NIL Nilsen','KSK Koski','TAN Tanabe','REY Reyes','MRO Moro','CLY Clay','NVK Novik','FAR Faraz','DRI Driessen','WES Westra','OLM Olmos','PIR Pires','HEN Hendrix','JAN Jansson','MUR Murai','TOR Torvald','GRE Greco','DEL Delvaux','SOU Souto','WIN Winters'];
const teamVan=x=>TEAMS.findIndex(t=>t.r&&t.r.some(q=>q[0]===x.id));
function ploeg(t){   // de twee rijders die nu voor team t rijden
  return TEAMS[t].r.map(([c,kr],j)=>{const x=ALLES[c];if(!niv(x))return{code:c,naam:x.naam,kracht:kr,k:x.k};
    const n=(t-1)*2+j,v=VROEGER[n]&&ALLES[VROEGER[n][0]];if(v&&!niv(v))return{code:v.id,naam:v.naam,kracht:kr-INVAL,k:v.k,inval:x};
    return{code:RESERVE[n].slice(0,3),naam:RESERVE[n].slice(4),kracht:kr-INVAL,inval:x};});
}
// een plek op de baan: '#0' en '#1' zijn jouw auto's, '3-1' is de tweede rijder van team 3
function plekInfo(s){if(s[0]==='#'){const x=ALLES[B.stoel[+s[1]]];return{code:x.code,naam:x.naam,kleur:lak().a,mij:1,x};}const t=+s.split('-')[0],q=ploeg(t)[+s.split('-')[1]];return{code:q.code,naam:q.naam,kleur:TEAMS[t].a,mij:0,team:t};}
const achternaam=n=>n.split(' ').slice(1).join(' ')||n;

/* ---------- bewaren ---------- */
const OPSLAG='racebaas-spel';
const leegSpel=()=>({munten:150,heeft:{motor0:1,batterij0:1,voor0:1,achter0:1,bak0:1,rem0:1,veer0:1,ALB:1,BOT:1},kaart:{},zit:{motor:'motor0',batterij:'batterij0',voor:'voor0',achter:'achter0',bak:'bak0',rem:'rem0',veer:'veer0'},
  stoel:['ALB','BOT'],boost:{tempo:1,inhalen:1},kleur:'oranje',kleuren:['oranje'],klasse:1,koffers:[],seizoen:null,doelen:[],nieuw:{},aanbod:null,races:0,winst:0,titels:0,podia:0,team:null,tr:{},tags:'alle',lak:null,eigen:[],schets:null,helmen:[],helmSchets:null,vast:0,top:0,topTitels:0,reeks:0,besteReeks:0,prestige:0,echt:1,
  rtitels:0,topRtitels:0,verdiend:null,telt:0,punten:0,snelste:0,ingehaald:0,hoogste:1,palmares:[],rij:{},verkocht:{},pit:{n:1,p:4,t:{},dag:-1},sponsor:{nu:null,bod:null,vorig:null,vorm:[]},sponsorOk:0,stuk:[null,null]});   // de laatste twee regels: de teampagina
// wat een team nooit kwijtraakt, ook niet na een prestige
const BLIJFT=['races','winst','podia','titels','topTitels','besteReeks','rtitels','topRtitels','verdiend','telt','punten','snelste','ingehaald','hoogste','palmares','rij','sponsorOk'];
let B=leegSpel();
/* Een spel van voor de echte rijders (tot 17.53): Lindahl en Storm krijgen een andere code, want LIN en STR zijn nu Lindblad en Stroll.
   De punten van de vijf teams van toen gaan naar de vijf sterkste teams van nu. */
function zetOm(o){
  if(o.echt)return;o.echt=1;const om={LIN:'LDH',STR:'STM'},sl=q=>{if(q&&typeof q==='object')for(const c in om)if(q[c]!==undefined){q[om[c]]=q[c];delete q[c];}};
  if(!o.heeft)return;[o.heeft,o.kaart,o.tr,o.nieuw].forEach(sl);if(o.stoel)o.stoel=o.stoel.map(c=>om[c]||c);if(o.aanbod)o.aanbod.forEach(a=>{a.id=om[a.id]||a.id;});
  const S=o.seizoen;if(S&&S.punt){const p={};['CON','BAU','NIL','KSK','TAN','REY','MRO','CLY','NVK','FAR'].forEach((c,i)=>{if(S.punt[c])p[(1+(i>>1))+'-'+i%2]=S.punt[c];});for(const c of['#0','#1'])if(S.punt[c])p[c]=S.punt[c];S.punt=p;}
}
try{const o=JSON.parse(localStorage.getItem(OPSLAG));if(o&&typeof o==='object'){zetOm(o);B=Object.assign(B,o);
  // een spel van voor je zelf een team kon maken: alles blijft, het team heet gewoon 'Jouw team'. Was er nog niets gedaan, dan mag je er nog een maken.
  if(!o.team&&(o.races>0||o.munten!==150||Object.keys(o.heeft||{}).length>9||Object.keys(o.kaart||{}).length||o.seizoen&&o.seizoen.race>0))B.team={naam:'Jouw team'};}}catch(e){}
const schoneNaam=t=>Array.from(String(t||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()).slice(0,14).join('').trim();
const teamNaam=()=>B.team&&schoneNaam(B.team.naam)||'Jouw team';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');   // een zelfgekozen naam mag nooit als html gelezen worden
function zetTeam(naam){if(naam!==undefined)B.team={naam:schoneNaam(naam)||'Jouw team'};TEAMS[0].naam=teamNaam();}
zetTeam();
// de kleuren die de speler zelf mengde (verf.js); enkel echte kleurcodes, want ze gaan ook de pagina in
const isKleur=c=>/^#[0-9a-f]{6}$/i.test(c),goedeLak=(l,id,naam)=>l&&isKleur(l.a)&&isKleur(l.b)?{id,naam:schoneNaam(l.naam)||naam,a:l.a,b:l.b,c:isKleur(l.c)?l.c:l.b,p:+l.p||0,g:l.g}:null;
// B.lak: de gratis kleuren van bij de start (id 'eigen'), B.eigen: gekochte ontwerpen met een naam ('e1', 'e2', ...), B.schets: gemaakt maar nog niet gekocht
const ontwerpen=()=>[goedeLak(B.lak,'eigen','Eigen kleuren')].concat((Array.isArray(B.eigen)?B.eigen:[]).map((l,i)=>goedeLak(l,'e'+(i+1),'Ontwerp '+(i+1)))).filter(Boolean);
/* Eigen helmen. B.helmen: gekochte ontwerpen {a,b,c,v,p,naam,van}, van = de rijder die hem draagt. Een helm zit op één hoofd tegelijk, maar het ontwerp blijft altijd van
   de speler: vertrekt de rijder (nieuw team, prestige), dan ligt de helm klaar en mag hij gratis naar een ander. B.helmSchets: gemaakt maar nog niet gekocht. */
const goedeHelm=l=>!!l&&isKleur(l.a)&&isKleur(l.b)&&isKleur(l.c)&&isKleur(l.v),HELMRIJTJE={};
function helmVan(l,x){   // een ontwerp als rijtje kleuren; hetzelfde ontwerp geeft telkens hetzelfde rijtje, want de foto's worden daarop bewaard
  const s=[l.a,l.b,l.c,l.v,+l.p||0,x.code].join();if(HELMRIJTJE[s])return HELMRIJTJE[s];const h=[l.a,l.b,l.c,+l.p||0,l.v];h.code=x.code;h.eigen=s;return HELMRIJTJE[s]=h;
}
const helmLijst=()=>(Array.isArray(B.helmen)?B.helmen:[]).filter(q=>q&&typeof q==='object');
const draagt=l=>l.van&&ALLES[l.van]&&niv(ALLES[l.van])?ALLES[l.van]:null;   // wie draagt dit ontwerp nu?
function eigenHelm(x){if(!niv(x))return null;const l=helmLijst().find(q=>q&&q.van===x.id&&goedeHelm(q));return l?helmVan(l,x):null;}
function zetHelm(x,l){helmLijst().forEach(q=>{if(q.van===x.id)q.van=null;});if(l)l.van=x.id;bewaar();}   // l: een ontwerp uit B.helmen, of niets voor zijn gewone helm
function bewaar(){
  if(typeof N!=='undefined'&&N)return;   // terwijl je een nieuw team maakt, blijft je oude spel staan
  try{localStorage.setItem(OPSLAG,JSON.stringify(B));localStorage.setItem('racebaas-klasse',Math.max(B.klasse,+localStorage.getItem('racebaas-klasse')||1))}catch(e){}}
const niv=x=>B.heeft[x.id]||0,kaarten=x=>B.kaart[x.id]||0;
const punten=(x,n)=>{const r={},g=GRAAD[x.graad].maal,h=n||niv(x)||1,l=topNiv(x),m=g*(1+.13*(Math.min(h,l)-1)+MEESTER*Math.max(0,h-l)),t=x.soort==='rijder'&&training(x).t;for(const s in x.k)r[s]=x.k[s]*m+(t&&t[s]||0)*g;return r;};
function autoStats(zit){const r={snel:0,bocht:0,kracht:0,pit:0,modus:0};for(const s of SLOTS){const k=punten(ALLES[(zit||B.zit)[s.id]]);for(const q in k)r[q]+=k[q];}return r;}
const som=k=>Math.round(Object.keys(k).reduce((a,s)=>a+k[s],0));
const teamScore=()=>som(autoStats())+som(punten(ALLES[B.stoel[0]]))+som(punten(ALLES[B.stoel[1]]));
const magUp=x=>niv(x)>0&&kaarten(x)>=nodig(x);
const wijsUp=x=>magUp(x)&&B.munten>=kostUp(x)&&(!isTop(x)||gebruikt(x)>0);   // krijgt een pijltje: een meesterniveau enkel voor wat je gebruikt
function verbeter(x){B.kaart[x.id]-=nodig(x);B.heeft[x.id]++;}
const open=x=>niv(x)>0||!x.oud&&x.van<=B.klasse&&!B.verkocht[x.id];   // zit het in koffers?
const teKoop=x=>!niv(x)&&!x.oud&&(x.soort==='rijder'||open(x));
const alleX=()=>DELEN.concat(RIJDERS);
const lak=()=>ontwerpen().find(k=>k.id===B.kleur)||KLEUREN.find(k=>k.id===B.kleur)||KLEUREN[0];
function geld(n){B.munten+=n;if(n>0)verdien(n);toonGeld();}
function verdien(n){B.verdiend=(B.verdiend||0)+n;}   // enkel om te tonen op de teampagina
// Geld staat overal in miljoenen euro. In B.munten en in alle prijzen blijft het een klein getal: 1 is 10.000 euro.
const euro=n=>'€\u00a0'+String(Math.round(n)/100).replace('.',',')+'\u00a0M';
function toonGeld(){document.querySelectorAll('.geld').forEach(e=>e.textContent=euro(B.munten));}
function geefKaart(x,n){
  if(!niv(x)){B.heeft[x.id]=1;B.nieuw[x.id]=1;n--;}
  if(n>0)B.kaart[x.id]=kaarten(x)+n;
}
/* Een reserverijder verkopen: de helft van zijn prijs en van wat zijn niveaus kostten. Kopen en verkopen kost dus altijd geld. Wie je verkocht, zit niet meer in koffers
   en niet meer in het aanbod (anders verkoop je dezelfde rijder telkens opnieuw), maar staat wel weer op de markt, op niveau 1. Verkoopgeld telt niet als verdiend geld. */
const magVerkoop=x=>x.soort==='rijder'&&niv(x)>0&&!gebruikt(x);
function verkoopPrijs(x){let s=koopPrijs(x);const h=niv(x);for(let n=1;n<h;n++){B.heeft[x.id]=n;s+=kostUp(x);}B.heeft[x.id]=h;return Math.floor(s/2);}
function verkoop(x){
  if(!magVerkoop(x))return 0;const p=verkoopPrijs(x);zetHelm(x,null);for(const q of[B.heeft,B.kaart,B.nieuw,B.tr])delete q[x.id];
  B.verkocht[x.id]=1;if(B.aanbod)B.aanbod=B.aanbod.filter(a=>a.id!==x.id);B.munten+=p;toonGeld();bewaar();return p;
}
function vulKoffer(soort){   // wat er in een koffer zit
  const K=KOFFERS[soort],uit=[],over=alleX().filter(open);let n=K.n+Math.floor(B.klasse/2),hoog=K.hoog||0;
  for(let i=0;i<K.s&&over.length;i++){
    const gew=x=>[10,4.2,1.7,.7][x.graad]*(niv(x)?1:1.6)*(gebruikt(x)?2:isTop(x)?.2:1);   // van wat af is en niet gebruikt wordt, komen er nog weinig kaarten
    let keus=over;if(hoog>0){const h=over.filter(x=>x.graad>0);if(h.length)keus=h;hoog--;}
    let t=rnd()*keus.reduce((a,x)=>a+gew(x),0),x=keus[0];for(const q of keus){t-=gew(q);if(t<=0){x=q;break;}}
    over.splice(over.indexOf(x),1);
    const deel=Math.max(1,Math.round(n/(K.s-i)*(.75+rnd()*.5)/[1,1.7,3,5][x.graad]));n-=Math.min(n-1,Math.round(n/(K.s-i)));
    uit.push({x,n:deel,nieuw:!niv(x)});geefKaart(x,deel);
  }
  for(let i=0,b=K.boost;b>0;i++,b--)if(rnd()<b){const k=Object.keys(BOOSTS),q=k[Math.floor(rnd()*k.length)];B.boost[q]=(B.boost[q]||0)+1;uit.push({boost:q,n:1});}
  const m=Math.round(K.n*(2+rnd()*1.5)*geldK());B.munten+=m;verdien(m);uit.push({munt:m});
  return uit;
}
function maakAanbod(){   // drie kaartenpakjes in de winkel, na elke race andere
  const k=alleX().filter(x=>open(x)&&niv(x)&&(!isTop(x)||gebruikt(x))),r=[];
  k.sort((a,b)=>(gebruikt(b)-gebruikt(a))*.5+rnd()-.5);
  for(const x of k.slice(0,3)){const n=[5,3,2,1][x.graad]+Math.floor(B.klasse/3);r.push({id:x.id,n,prijs:Math.round(n*kaartPrijs(x)/5)*5,op:0});}
  B.aanbod=r;
}
const gebruikt=x=>B.zit[x.slot]===x.id||B.stoel.indexOf(x.id)>=0?1:0;

/* ---------- prestige ---------- */
/* Vanaf klasse PRESTIGEVAN (dan is alles open) mag je opnieuw beginnen met een nieuw team. Per keer verdien je voortaan 20% van het gewone loon extra,
   en je nieuwe auto krijgt een basispakket: alle onderdelen beginnen op een hoger niveau. Prijzen stijgen niet mee. */
const PRESTIGEVAN=12,geldK=()=>1+.2*(B.prestige||0),magPrestige=()=>B.klasse>=PRESTIGEVAN;
const pakket=p=>{p=p===undefined?B.prestige:p;return p?Math.min(5,2+p):1;};
function meeNemen(o,prest){   // een leeg spel met wat je nooit kwijtraakt
  const n=leegSpel(),neem=['lak','eigen','schets','helmen','helmSchets','prestige'].concat(prest?['kleuren'].concat(BLIJFT):[]);
  for(const k of neem)if(o[k]!==undefined&&o[k]!==null)n[k]=Array.isArray(o[k])?o[k].slice():o[k];
  if(prest)n.prestige=(n.prestige||0)+1;return n;
}

/* ---------- een nieuw team ---------- */
// zit: de onderdelen waarmee je begint, op: welke daarvan al op niveau 2 staan. Er blijft altijd genoeg over voor twee rijders: tel de duurste auto en de twee goedkoopste rijders op.
const STARTBUDGET=1000,STARTZIT={motor:'motor0',batterij:'batterij0',voor:'voor0',achter:'achter0',bak:'bak0',rem:'rem0',veer:'veer0'};
const STARTAUTOS=[
  {id:'schicht',naam:'Schicht',prijs:540,kort:'Voor rechte stukken',tekst:'Vliegt over de rechte stukken, maar glijdt wat in de bochten.',zit:{voor:'voor1',achter:'achter1',bak:'bak1'},op:{}},
  {id:'slinger',naam:'Slinger',prijs:540,kort:'Voor de bochten',tekst:'Plakt aan het asfalt in de bochten en staat vlug klaar in de pits.',zit:{rem:'rem1'},op:{voor0:2,rem1:2,veer0:2}},
  {id:'kompas',naam:'Kompas',prijs:470,kort:'Van alles wat',tekst:'Nergens de beste, maar ook nergens zwak. Werkt op elk circuit.',zit:{},op:{motor0:2,rem0:2}},
  {id:'spaarvarken',naam:'Spaarvarken',prijs:330,kort:'Goedkoop',tekst:'Een eenvoudige auto. Je houdt geld over voor betere rijders of voor je eerste kaarten.',zit:{},op:{}},
];
const STARTRIJDERS=RIJDERS.filter(x=>!x.oud&&!x.graad).sort((a,b)=>a.prijs-b.prijs).map(x=>[x.id,x.prijs]);
const startZit=a=>Object.assign({},STARTZIT,a.zit);
function startStats(a){const z=startZit(a),r={snel:0,bocht:0,kracht:0,pit:0,modus:0};for(const s in z){const k=punten(ALLES[z[s]],Math.max(a.op[z[s]]||1,pakket()));for(const q in k)r[q]+=k[q];}return r;}
function maakSpel(o){   // o: {naam, kleur, auto: id, rijders: [code, code]}
  const a=STARTAUTOS.find(q=>q.id===o.auto),prijs=c=>STARTRIJDERS.find(q=>q[0]===c)[1];const mee=B.kleuren;B=meeNemen(B,0);if(o.mee)for(const k in o.mee)B[k]=o.mee[k];B.zit=startZit(a);B.heeft={};
  for(const s in B.zit)B.heeft[B.zit[s]]=Math.max(a.op[B.zit[s]]||1,pakket());for(const c of o.rijders)B.heeft[c]=1;
  B.stoel=o.rijders.slice();B.kleur=o.kleur;B.kleuren=(o.mee?mee:[]).concat(o.kleur==='eigen'?'oranje':o.kleur).filter((k,i,A)=>A.indexOf(k)===i);B.munten=STARTBUDGET-a.prijs-prijs(o.rijders[0])-prijs(o.rijders[1]);B.verdiend=B.verdiend||0;zetTeam(o.naam);
}

/* ---------- rijders trainen ---------- */
// B.tr[code] = {p: punten die nog te verdelen zijn, t: {spec: hoeveel keer getraind}, dag: na welke race de laatste testdag was}
// Elke training geeft 1 punt op een spec (meer bij een zeldzamere rijder). Er is een plafond per spec en een plafond in totaal; een hoger niveau tilt beide op.
function training(x){return B.tr&&B.tr[x.id]||{p:0,t:{}};}
const trainNu=(x,s)=>training(x).t[s]||0,trainSom=x=>RIJDSTATS.reduce((a,s)=>a+trainNu(x,s),0);
const trainMax=x=>4*Math.min(niv(x)||1,topNiv(x))+meester(x),specMax=x=>2+Math.min(niv(x)||1,topNiv(x))+Math.ceil(meester(x)/2),trainKost=(x,s)=>2+trainNu(x,s);
const magTrain=(x,s)=>niv(x)>0&&trainSom(x)<trainMax(x)&&trainNu(x,s)<specMax(x)&&training(x).p>=trainKost(x,s);
const kanTrain=x=>RIJDSTATS.some(s=>magTrain(x,s));
function geefTraining(id,n){B.tr=B.tr||{};const t=B.tr[id]=B.tr[id]||{p:0,t:{}};t.p+=n;}
function train(x,s){if(!magTrain(x,s))return false;const t=B.tr[x.id];t.p-=trainKost(x,s);t.t[s]=(t.t[s]||0)+1;return true;}
const raceTraining=a=>a.eind===1?5:a.eind<=3?4:a.eind<=10?3:2;   // hoeveel trainingspunten een rijder aan een race overhoudt
const testPrijs=()=>Math.round(60*maalK()/5)*5,magTest=x=>niv(x)>0&&training(x).dag!==B.races;   // één testdag per rijder tussen twee races: 2 punten
function testdag(x){if(!magTest(x))return false;geefTraining(x.id,2);B.tr[x.id].dag=B.races;return true;}

/* ---------- het pitteam ---------- */
// B.pit = {n: niveau, p: punten te verdelen, t: {spec: hoeveel keer getraind}, dag: na welke race de laatste oefendag was}. Werkt zoals een rijder: punten na elke race, en een hoger
// niveau (met geld, zonder kaarten) geeft plaats voor nieuwe trainingen. Een nieuw team en een prestige beginnen opnieuw. Wat elke spec doet, staat in PLOEGK in regels.js.
const PITSPEC={wissel:['Banden wisselen','Elke stop duurt korter'],zeker:['Vaste handen','Elke stop even vlot, met minder pech'],weg:['Vlug weg','De auto trekt sneller op uit de box']};
const PITSPECS=Object.keys(PITSPEC),PITTOP=8;
const pitNu=s=>B.pit.t[s]||0,pitSom=()=>PITSPECS.reduce((a,s)=>a+pitNu(s),0),pitMax=()=>3*B.pit.n,pitSpecMax=()=>Math.min(PITTOP,B.pit.n+1),pitKost=s=>2+pitNu(s);
const pitPloeg=()=>({wissel:pitNu('wissel'),zeker:pitNu('zeker'),weg:pitNu('weg')});
const magPit=s=>pitSom()<pitMax()&&pitNu(s)<pitSpecMax()&&B.pit.p>=pitKost(s),kanPitTrain=()=>PITSPECS.some(magPit);
const pitUpKost=()=>Math.round(100*Math.pow(1.5,B.pit.n-1)/5)*5,magPitUp=()=>B.pit.n<PITTOP,wijsPitUp=()=>magPitUp()&&pitSom()>=pitMax()&&B.munten>=pitUpKost();
function trainPit(s){if(!magPit(s))return false;B.pit.p-=pitKost(s);B.pit.t[s]=pitNu(s)+1;return true;}
const pitPunten=mij=>1+Math.min(2,mij.reduce((a,q)=>a+q.stops,0));   // na een race: 1, en 1 voor elke stop, samen hoogstens 3
const magPitDag=()=>B.pit.dag!==B.races&&pitSom()<pitMax();
function pitDag(){if(!magPitDag())return false;B.pit.p+=2;B.pit.dag=B.races;return true;}

/* ---------- doelen ---------- */
const DOELEN=[
  {id:'inhaal',t:n=>'Haal '+n+' auto’s in',n:[8,12,18]},{id:'top',t:n=>'Eindig '+n+' keer bij de eerste tien',n:[1,2,4]},{id:'podium',van:3,t:n=>'Eindig '+n+' keer op het podium',n:[1,2,3]},{id:'ronde',t:n=>n>1?'Rijd '+n+' keer de snelste ronde':'Rijd de snelste ronde van een race',n:[1,1,2]},
  {id:'punten',t:n=>'Haal '+n+' punten',n:[8,20,40]},{id:'modus',t:n=>'Gebruik '+n+' keer de inhaalmodus',n:[5,8,12]},{id:'race',t:n=>'Rijd '+n+' races uit',n:[2,3,4]},{id:'up',t:n=>'Verbeter '+n+' keer iets',n:[1,2,3]},{id:'train',t:n=>'Train '+n+' keer een rijder',n:[1,2,3]},{id:'nat',t:()=>'Haal punten in een natte race',n:[1]},
];
function vulDoelen(){while(B.doelen.length<3){const v=DOELEN.filter(d=>!(d.van>B.klasse)&&!B.doelen.some(q=>q.id===d.id)&&d.id!==B.laatsteDoel),d=v[Math.floor(rnd()*v.length)],i=Math.floor(rnd()*d.n.length);B.doelen.push({id:d.id,n:d.n[i],nu:0,loon:Math.round((50+35*i)*(1+.12*(B.klasse-1))*geldK()/5)*5});}}
function doel(id,n){if(vrij)return;for(const d of B.doelen)if(d.id===id)d.nu=Math.min(d.n,d.nu+n);}

/* ---------- sponsors ---------- */
/* Je kiest een van drie sponsors. Haal je zijn doel binnen het aantal races, dan krijg je een bonus; haal je het niet, dan kost dat niets. Daarna kies je een nieuwe.
   B.sponsor = {nu: het lopende contract, bod: de drie voorstellen, vorig: hoe het laatste afliep, vorm: wat je in je laatste races deed}.
   De doelen passen zich aan je vorm aan: bij elke soort wordt geschat hoe groot de kans is (SPONSORKANS), zodat er altijd een haalbaar doel bij zit, ook voor wie achteraan rijdt.
   De namen zijn verzonnen. De tekeningen staan in sponsor.js. */
const SPONSORS=[   // soort: wat hij van je vraagt
  {id:'zwaluw',naam:'Zwaluwpost',kort:'Pakjes, sneller dan de wind',soort:'top',a:'#123a8c',b:'#ffd21e'},{id:'krakkel',naam:'Krakkel Chips',kort:'Knapperig tot de finish',soort:'top',a:'#c8231f',b:'#ffe9a8'},
  {id:'schild',naam:'Schildpolis',kort:'Verzekerd van a tot z',soort:'beide',a:'#0f6b4f',b:'#c8f2a0'},{id:'nachtuil',naam:'Nachtuil Koffie',kort:'Klaarwakker aan de start',soort:'start',a:'#3b2230',b:'#ffb866'},
  {id:'bliksem',naam:'Bliksemfris',kort:'Limonade die knettert',soort:'inhaal',a:'#5a22b8',b:'#ffe14a'},{id:'kwaak',naam:'Kwaakschoen',kort:'Schoenen met sprongkracht',soort:'inhaal',a:'#e06a12',b:'#c9f26b'},
  {id:'eekhoorn',naam:'Eekhoornbank',kort:'Elk puntje telt',soort:'punten',a:'#0b5563',b:'#ffc27a'},{id:'tiktoren',naam:'Tiktoren',kort:'Horloges op de duizendste',soort:'ronde',a:'#1b1e2a',b:'#e9c46a'},
];
const SPONSORKANS=[.8,.5,.27],SPONSORLOON=[50,100,180],SPONSORZWAAR=['Makkelijk','Gewoon','Gedurfd'],SPONSORRACES=[[2,3],[3],[3,4]];   // loon: voor een contract van 3 races in klasse 1
const sponsorVan=id=>SPONSORS.find(s=>s.id===id),keerWoord=n=>n===1?'1 keer':n+' keer';
function sponsorDoel(q){
  if(q.soort==='top')return q.p===1?(q.n===1?'Win een race':'Win '+q.n+' races'):'Eindig '+keerWoord(q.n)+(q.p===3?' op het podium':' in de top\u00a0'+q.p);
  if(q.soort==='beide')return'Eindig '+keerWoord(q.n)+' met allebei je auto’s in de top\u00a0'+q.p;
  if(q.soort==='start')return q.p===1?'Start '+keerWoord(q.n)+' op de eerste plaats':'Start '+keerWoord(q.n)+' in de top\u00a0'+q.p;
  if(q.soort==='inhaal')return'Haal '+q.n+' auto’s in';
  if(q.soort==='punten')return'Haal '+q.n+(q.n===1?' punt':' punten');
  return'Rijd '+keerWoord(q.n)+' de snelste ronde';
}
const klokKans=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-d:d;};   // normale verdeling
function minstens(n,van,p){let s=0;for(let i=n;i<=van;i++){let c=1;for(let j=0;j<i;j++)c=c*(van-j)/(j+1);s+=c*Math.pow(p,i)*Math.pow(1-p,van-i);}return s;}
function sponsorVorm(){   // gemiddelden van je laatste races, met een voorzichtige schatting erbij zolang het er weinig zijn
  const l=B.sponsor.vorm,g=(f,begin,w)=>(l.reduce((a,q)=>a+f(q),0)+begin*w)/(l.length+w);
  return{eind:g(q=>(q.e[0]+q.e[1])/2,13,1),start:g(q=>(q.s[0]+q.s[1])/2,13,1),inh:g(q=>q.i,6,1),pt:g(q=>q.p,4,1),ronde:g(q=>q.r,.06,5)};
}
function sponsorKans(q,v){   // hoe groot is de kans dat dit doel lukt?
  const p=m=>klokKans((q.p+.5-m)/6),r=q.races;
  if(q.soort==='top')return minstens(q.n,2*r,p(v.eind));if(q.soort==='start')return minstens(q.n,2*r,p(v.start));
  if(q.soort==='beide')return minstens(q.n,r,Math.pow(p(v.eind),1.7));if(q.soort==='ronde')return minstens(q.n,r,Math.min(.9,v.ronde));
  const m=q.soort==='inhaal'?v.inh:v.pt,s=q.soort==='inhaal'?1.5+.4*m:2+.9*m;return klokKans((m*r-q.n+.5)/(s*Math.sqrt(r)));
}
function sponsorBod(s,zwaar,v,ruim){   // een doel van de juiste moeilijkheid, of niets als deze sponsor daar nu niet bij past
  const k=[];
  for(const races of SPONSORRACES[zwaar]){
    const P={top:[1,3,5,10,15,20],beide:[5,10,15,20],start:[1,3,5,10,15,20]}[s.soort]||[0],N=s.soort==='inhaal'||s.soort==='punten'?Array.from({length:60},(_,i)=>i+3):[1,2,3,4,5];
    for(const p of P)for(const n of N){const q={id:s.id,soort:s.soort,p,n,nu:0,races,nog:races,zwaar},d=Math.abs(sponsorKans(q,v)-SPONSORKANS[zwaar]);if(d<(ruim||.12))k.push(q);}
  }
  if(!k.length)return null;const q=k[Math.floor(rnd()*k.length)];q.loon=Math.round(SPONSORLOON[zwaar]*q.races/3*maalK()*geldK()/5)*5;return q;
}
const sponsorOpAuto=()=>B.sponsor.nu?B.sponsor.nu.id:B.sponsor.vorig?B.sponsor.vorig.id:null;   // het logo blijft staan tot je een andere sponsor kiest
const sponsorOpen=()=>B.races>0&&!B.sponsor.nu;   // na je eerste race melden ze zich
function vulSponsors(){   // drie voorstellen: makkelijk, gewoon en gedurfd, elk van een andere sponsor en met een andere soort doel
  const S=B.sponsor;if(!sponsorOpen()||S.bod)return;const v=sponsorVorm(),bod=[],mix=SPONSORS.map(s=>[rnd()+(S.vorig&&S.vorig.id===s.id?1:0),s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  for(const z of[2,1,0])zoek:for(const ruim of[.12,.25,.6])for(const s of mix){if(bod.some(q=>q.soort===s.soort))continue;const q=sponsorBod(s,z,v,ruim);if(q){bod.unshift(q);break zoek;}}   // past er niets precies, dan iets ruimer zoeken
  S.bod=bod;
}
function tekenContract(i){const S=B.sponsor;if(S.nu||!S.bod||!S.bod[i])return false;S.nu=S.bod[i];S.bod=null;S.vorig=null;return true;}
/* Na elke race van je seizoen. r: {e: [eindplaatsen, 99 bij uitvallen], s: [startplaatsen], i: ingehaald, p: punten, r: snelste ronde}.
   Geeft terug wat er met je contract gebeurde: {q, af, ok}. De bonus zelf betaalt de aanroeper uit met geld(). */
function telSponsor(r){
  const S=B.sponsor,q=S.nu;S.vorm.push({e:r.e.map(n=>Math.min(24,n)),s:r.s,i:r.i,p:r.p,r:r.r?1:0});if(S.vorm.length>6)S.vorm.shift();
  if(!q){S.bod=null;return null;}   // niets gekozen: na de race staan er andere klaar
  const in_=l=>l.filter(n=>n<=q.p).length;
  q.nu=Math.min(q.n,q.nu+({top:()=>in_(r.e),beide:()=>in_(r.e)===2?1:0,start:()=>in_(r.s),inhaal:()=>r.i,punten:()=>r.p,ronde:()=>r.r?1:0}[q.soort])());q.nog--;
  const ok=q.nu>=q.n,af=ok||q.nog<=0;if(af){S.vorig={id:q.id,ok,loon:q.loon};S.nu=null;S.bod=null;if(ok)B.sponsorOk++;}
  return{q,af,ok};
}

/* ---------- seizoen ---------- */
// vier races, waarvan één sprint; de beste STIJGERS teams gaan naar de volgende klasse
// Komt de speler voor het eerst in een klasse, dan staan de nieuwe circuits van die klasse vooraan. De rest is gemengd, liefst circuits
// die vorig seizoen niet aan de beurt waren.
const STIJGERS=4,WILDCARD=3;   // na zoveel seizoenen zonder te stijgen, stijg je het volgende seizoen in elk geval
/* De topklasse is de laatste: daar stijg je niet meer, maar rijd je voor de titel. B.top zegt hoeveel sterker (of zwakker) de tegenstanders er zijn.
   Na een titel gaat het omhoog, na een seizoen buiten de beste STIJGERS omlaag, en elke keer op rij meer. Zo vindt iedereen tegenstand op maat. */
const TOPKLASSE=20,TOPOP=3,TOPAF=[0,4,8,12],TOPMIN=-60;
const inTop=()=>B.klasse>=TOPKLASSE,klasseNaam=k=>k>=TOPKLASSE?'Topklasse':'Klasse '+k;
if(B.klasse>TOPKLASSE){B.top=(B.top||0)+B.klasse-TOPKLASSE;B.klasse=TOPKLASSE;B.vast=0;}   // tot 17.67 ging het eindeloos door
const TELWOORD=['','','twee','drie','vier','vijf','zes'];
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
  B.seizoen={klasse:B.klasse,race:0,k,sprint:s,zaad:Math.floor(r()*1e9),punt:{},rang:{}};
}
// een bewaard seizoen van voor de echte circuits: de races en punten blijven, de circuits komen uit de nieuwe lijst
function herstelSeizoen(){
  const S=B.seizoen;if(!S)return;
  if(S.k&&S.k.length===4&&S.k.every(i=>CIRCUITS[i]&&CIRCUITS[i].van<=B.klasse))return;
  nieuwSeizoen();const N=B.seizoen;N.race=Math.min(3,S.race||0);N.punt=S.punt||{};if(S.sprint===1||S.sprint===2){const t=N.k[N.sprint];N.k[N.sprint]=N.k[S.sprint];N.k[S.sprint]=t;N.sprint=S.sprint;}
}
herstelSeizoen();
/* ---------- wat je bereikte (teampagina) ---------- */
const rijderTel=c=>B.rij[c]=B.rij[c]||{r:0,w:0,d:0,p:0,t:0};   // per rijder, zolang hij voor jou reed: races, zeges, podia, punten, titels
function telRace(mij,ptn,inh,sr){
  mij.forEach(a=>{const q=rijderTel(a.code),p=a.uit?0:ptn[a.eind-1]||0;q.r++;q.p+=p;B.punten+=p;if(!a.uit){if(a.eind===1)q.w++;if(a.eind<4)q.d++;}});B.ingehaald+=inh;if(sr)B.snelste++;
}
/* Een spel van voor de teampagina hield het verdiende geld niet bij. We tellen wat je nog hebt plus wat er in verbeteringen en kleuren zit,
   min wat je hoogstens overhield van je startgeld. Wat je aan kaarten en onderdelen kocht, weten we niet meer: het is dus een ondergrens. */
function schatVerdiend(){
  let s=B.munten;const p=pakket();
  for(const x of alleX()){const h=niv(x);let n=x.soort==='rijder'?1:Math.max(p,1,...STARTAUTOS.map(a=>a.op[x.id]||1));for(;n<h;n++){B.heeft[x.id]=n;s+=kostUp(x);}if(h)B.heeft[x.id]=h;}
  for(const k of KLEUREN)if(B.kleuren.indexOf(k.id)>=0)s+=k.prijs;s+=(Array.isArray(B.eigen)?B.eigen.length:0)*EIGENPRIJS;
  return Math.max(0,s-(STARTBUDGET-Math.min(...STARTAUTOS.map(a=>a.prijs))-STARTRIJDERS[0][1]-STARTRIJDERS[1][1]));
}
if(typeof B.verdiend!=='number'){B.verdiend=B.team?schatVerdiend():0;B.telt=B.team?B.races:0;}   // telt: zoveel races reed je voor we alles bijhielden
B.hoogste=Math.max(B.hoogste||1,B.klasse,B.prestige?PRESTIGEVAN:1);
let vrij=null;   // een vrije race: {i: circuit, zaad}. Telt nergens voor mee.
const VRIJLOON=.2;   // deel van het gewone prijzengeld
// Een race kost nooit geld en iedereen verdient er iets mee, ook wie laatste wordt.
const LOON=[150,128,112,100,92,85,79,74,70,66,62,59,56,54,52,50,48,46,45,44,43,42,41,40];
const SEIZOENLOON=[400,300,240,200,170,150,135,120,110,100,95,90],ONTWIKKEL=[0,160,260,360];   // ontwikkelingsgeld voor wie niet stijgt, elk seizoen meer
const maalK=()=>1+.17*(B.klasse-1);
function teamStand(){   // bij gelijke punten telt de som van alle plaatsen
  const p=B.seizoen.punt,g=B.seizoen.rang||{};return TEAMS.map((t,i)=>{const k=i?[i+'-0',i+'-1']:['#0','#1'],tel=q=>k.reduce((a,c)=>a+(q[c]||0),0);return{i,naam:t.naam,p:tel(p),g:tel(g)};}).sort((a,b)=>b.p-a.p||a.g-b.g||a.i-b.i);}
function rijderStand(){   // alle 24 plaatsen op volgorde van punten
  const S=B.seizoen,l=[];TEAMS.forEach((t,i)=>[0,1].forEach(j=>{const sl=i?i+'-'+j:'#'+j,z=plekInfo(sl);l.push({sl,code:i?z.code:B.stoel[j],naam:z.naam,kleur:z.kleur,mij:z.mij,p:S.punt[sl]||0,g:(S.rang||{})[sl]||0});}));return l.sort((a,b)=>b.p-a.p||a.g-b.g);}
function telPunten(U,ptn){const S=B.seizoen;S.rang=S.rang||{};U.forEach((a,i)=>{S.punt[a.sl]=(S.punt[a.sl]||0)+(a.uit?0:ptn[i]||0);S.rang[a.sl]=(S.rang[a.sl]||0)+i+1;});}
/* Het einde van een seizoen: prijzengeld, koffer, en stijgen of blijven. Wie blijft, krijgt ontwikkelingsgeld en de volgende keer iets tragere tegenstanders. */
function sluitSeizoen(){
  const st=teamStand(),p=st.findIndex(q=>q.i===0)+1,rs=rijderStand(),rp=rs.findIndex(q=>q.mij),top=inTop(),e={st,p,m:Math.round(SEIZOENLOON[p-1]*maalK()*geldK()/10)*10};
  B.koffers.push(p===1?'kampioen':p<=3?'goud':'zilver');if(p===1)B.titels++;
  e.r=rp+1;e.rc=rs[rp].code;e.wk=top;if(!rp){B.rtitels++;if(top)B.topRtitels++;rijderTel(e.rc).t++;}
  B.palmares.push({n:teamNaam(),k:B.klasse,p,r:e.r,c:e.rc,pr:B.prestige});if(B.palmares.length>60)B.palmares.shift();
  if(inTop()){
    e.top=1;B.vast=p<=STIJGERS?0:(B.vast||0)+1;if(p===1){B.topTitels++;B.reeks++;B.besteReeks=Math.max(B.besteReeks,B.reeks);B.top+=TOPOP;}else B.reeks=0;
    if(B.vast){B.top=Math.max(TOPMIN,B.top-TOPAF[Math.min(B.vast,TOPAF.length-1)]);e.dev=Math.round(ONTWIKKEL[Math.min(B.vast,ONTWIKKEL.length-1)]*maalK()*geldK()/10)*10;}
  }else if(p<=STIJGERS||B.vast>=WILDCARD){e.wild=p>STIJGERS;B.klasse++;B.vast=0;e.op=1;}else{B.vast=(B.vast||0)+1;e.dev=Math.round(ONTWIKKEL[Math.min(B.vast,ONTWIKKEL.length-1)]*maalK()*geldK()/10)*10;}
  B.munten+=e.m+(e.dev||0);verdien(e.m+(e.dev||0));B.hoogste=Math.max(B.hoogste,B.klasse);B.seizoen=null;nieuwSeizoen();return e;
}
const kofferVoor=best=>best===1?'goud':best<=6?'zilver':'brons';
