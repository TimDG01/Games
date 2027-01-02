/* Scheldeschipper: alle getallen van het spel. Geen beeld, geen staat. Uitleg, formules en bronnen: GELD.md.
   Gewicht in ton, geld in euro, lengte en diepgang in meter, snelheid in knopen (zeemijl per uur).
   schatting:true = het hoofdgetal heeft geen bron. geschat:[...] = deze velden zijn geschat, de rest heeft een bron. */
(function(){ 'use strict'; const KM=window.KM=window.KM||{};
const D=KM.data={};

/* kan = welke soorten waren de boot laadt, of het id van een losse ware (een bulkschip neemt ook staal en hout mee).
   oceaan = mag naar de verre havens (ver:true). lading = ton in het ruim, tank = ton brandstof, verbruik = ton per dag varen. Volgorde = prijs. */
D.BOTEN=[
 {id:'roei',naam:'Roeiboot met motor',prijs:3999,lading:.3,knopen:5,tank:.06,verbruik:.03,brandstof:'benzine',
  L:3.7,B:1.6,diep:.3,gas:10,draai:10,kan:['stuk'],rivier:true,meer:1.25,
  zin:'Draait op een zakdoek, maar komt niet verder dan de rivieren.',bron:'https://www.boat24.com/en/smallboats/marine/marine-12r/detail/504194/',bron2:'https://awn.de/en/products/honda-aussenborder-bf-5-dh-shnu',geschat:['lading','knopen','tank','verbruik','B','diep']},
 {id:'sloep',naam:'Werksloep',prijs:19950,lading:2.5,knopen:6,tank:.4,stop:true,verbruik:.09,brandstof:'mgo',
  L:7,B:2.5,diep:.6,gas:8,draai:8,kan:['stuk'],rivier:true,
  zin:'Klein en wendbaar, en sterk genoeg voor de Noordzee.',bron:'https://www.marktplaats.nl/v/watersport-en-boten/sloepen/m2424554485-reddingssloep-met-volvo-penta-md2b',bron2:'https://hamble.boatshed.com/steel_work_boat-boat-346031.html',geschat:['lading','tank','verbruik']},
 /* was tot 19.08 een garnalenkotter; het id blijft 'visser' zodat bewaarde spellen en vloten blijven werken */
 {id:'visser',naam:'Vrachtboot',prijs:79500,lading:14,knopen:7,tank:5,stop:true,verbruik:.6,brandstof:'mgo',
  L:15.5,B:3.5,diep:1.4,gas:7,draai:7,kan:['stuk','koel','vis'],rivier:true,schatting:true,
  zin:'Je eerste boot met een koelruim: haal zalm in Bergen of bananen in Antwerpen.',geschat:['alles']},
 {id:'spits',naam:'Spits',prijs:95000,lading:340,knopen:6,tank:4,verbruik:.5,brandstof:'mgo',
  L:39,B:5.1,diep:2.4,gas:5,draai:5,kan:['bulk','stuk'],rivier:true,enkelRivier:true,
  zin:'Je eerste echte ruim: veel lading voor weinig geld, maar enkel over de rivieren.',bron:'https://www.boat24.com/uk/powerboats/spits-3897-cvo-rijn/detail/529550/',geschat:['lading','knopen','tank','verbruik']},
 {id:'kust',naam:'Kustvaarder',prijs:600000,lading:2100,knopen:8,tank:90,stop:true,verbruik:3.5,brandstof:'mgo',
  L:82.5,B:11.4,diep:4.5,gas:5,draai:5,kan:['stuk','bulk'],rivier:false,
  zin:'Alleskunner: kisten, staal en graan, in elke zeehaven.',bron:'https://shipselector.com/offers/sale/cargo-ship/general-cargo/17081-for-sale-general-cargo-vessel-laila-i-ice-class-e1-european-built',geschat:['diep','tank','verbruik']},
 {id:'binnen',naam:'Binnenschip',prijs:2375000,lading:3103,knopen:8,tank:40,verbruik:4,brandstof:'mgo',
  L:110,B:11.4,diep:3.5,gas:4,draai:4,kan:['bulk','stuk'],rivier:true,enkelRivier:true,
  zin:'Lang en laag: vaart enkel over de rivieren, niet op zee.',bron:'https://gallemakelaars.nl/scheepsaanbod/vrachtschip',geschat:['B','diep','knopen','tank','verbruik']},
 {id:'koel',naam:'Koelschip',prijs:5503000,oceaan:true,lading:2000,knopen:12,tank:150,verbruik:6,brandstof:'mgo',
  L:75.8,B:12,diep:5,gas:7,draai:6,kan:['koel','vis'],rivier:false,
  zin:'Vlot en koud: zalm naar het zuiden, sinaasappels naar het noorden.',bron:'https://shipselector.com/offers/sale/cargo-ship/reefer/16574-2017-built-2000-dwt-refrigerated-cargo-vessel-reefer-ship',geschat:['diep','knopen','tank','verbruik']},
 {id:'feeder',naam:'Feeder',prijs:16800000,oceaan:true,lading:12000,knopen:16,tank:700,verbruik:22,brandstof:'vlsfo',
  L:140,B:22,diep:8.5,gas:6,draai:5,kan:['stuk'],rivier:false,
  zin:'Een klein containerschip met eigen kranen, dat in elke zeehaven binnen kan.',bron:'https://www.hellenicshippingnews.com/wp-content/uploads/2026/07/Market-Report-Week-28-2.pdf',geschat:['lading','knopen','tank','verbruik','L','B','diep']},
 {id:'bulk',naam:'Bulkschip',prijs:23356000,oceaan:true,lading:38000,knopen:14,tank:1500,verbruik:26,brandstof:'vlsfo',
  L:180,B:29.8,diep:10.5,gas:3,draai:3,kan:['bulk','staal','hout'],rivier:false,
  zin:'Een drijvende graanschuur: log, maar met een reusachtig ruim.',bron:'https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf',bron2:'https://www.balticexchange.com/content/dam/balticexchange/consumer/data-services-/historicalcircular_docs/BHSI_38_benchmarkvessel+routes_4917.pdf',geschat:['tank']},
 {id:'container',naam:'Containerschip',prijs:42040000,oceaan:true,lading:30000,knopen:19,tank:3000,verbruik:47,brandstof:'vlsfo',
  L:195,B:32,diep:11.5,gas:6,draai:3,kan:['stuk','koel'],rivier:false,
  zin:'Snel: kisten, staal, hout en fruit in één keer.',bron:'https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf',bron2:'https://man-es.com/docs/default-source/document-sync/propulsion-of-2-200---3-000-teu-container-vessels-eng.pdf',geschat:['lading','tank']},
 {id:'tanker',naam:'Tanker',prijs:50448000,oceaan:true,lading:51000,knopen:14,tank:1400,verbruik:26,brandstof:'vlsfo',
  L:183,B:32.2,diep:12,gas:2,draai:2,kan:['vloeibaar'],rivier:false,
  zin:'Zwaar en traag in de bocht: rem op tijd.',bron:'https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf',geschat:['diep','knopen','tank','verbruik']},
 {id:'aframax',naam:'Grote olietanker',prijs:75700000,oceaan:true,lading:115000,knopen:14,tank:2500,verbruik:42,brandstof:'vlsfo',
  L:244,B:42,diep:14.5,gas:1,draai:1,kan:['vloeibaar'],rivier:false,
  zin:'Twee tankers in \u00e9\u00e9n. Enkel diepe havens kunnen haar ontvangen.',bron:'https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf',geschat:['L','B','diep','knopen','tank','verbruik']},
 {id:'auto',naam:'Autoschip',prijs:125654000,oceaan:true,lading:11200,knopen:18,tank:3500,verbruik:45,brandstof:'vlsfo',
  L:200,B:38,diep:10,gas:5,draai:3,kan:['auto'],rivier:false,
  zin:'Een varende parkeergarage voor 7.000 auto\u2019s, of voor tractoren.',bron:'https://www.rivieramm.com/news-content-hub/ray-car-carriers-linked-to-us270m-pctc-newbuilding-contract-at-hd-hyundai-88493',bron2:'https://www.bairdmaritime.com/amp/story/shipping/dry-cargo/pcc-pctc/vessel-review-padma-leader-nyks-new-lng-dual-fuel-car-carrier-boasts-7000ceu-capacity',geschat:['lading','diep','tank','verbruik']},
 {id:'reus',naam:'Megacontainerschip',prijs:209268000,oceaan:true,lading:200000,knopen:20,tank:12000,verbruik:150,brandstof:'vlsfo',
  L:400,B:61,diep:15,gas:1,draai:1,kan:['stuk','koel'],rivier:false,
  zin:'400 meter staal: past maar in de diepste havens.',bron:'https://container-news.com/fresh-containership-orders-span-1800-to-22000-teu/',bron2:'https://en.wikipedia.org/wiki/HMM_Algeciras',geschat:['lading','diep','knopen','tank','verbruik']}
];

/* vanaf = enkel in een boot met minstens zoveel ton laadruimte.
   prijs = gemiddelde in euro per ton. schommel = gewone afwijking door de dagkoers.
   vlot = zoveel ton verkoop je in een haven met de volle winst (ontbreekt = geen grens). Daarboven daalt de winst per ton, tot het deel rest. Kopen is enkel begrensd door wat er ligt (D.VOORRAAD). */
D.WAREN=[
 {id:'koffie',naam:'Koffie',prijs:6783,soort:'stuk',schommel:.05,vlot:15,rest:0.025,bron:'PINK'},
 {id:'koper',naam:'Koper',prijs:13522,soort:'stuk',schommel:.04,vlot:12,rest:0.02,bron:'PINK'},
 {id:'olijfolie',naam:'Olijfolie',prijs:3284,soort:'stuk',schommel:.05,vlot:40,rest:0.04,bron:'https://wikifarmer.com/library/en/article/olive-oil-prices-italy-spain-week-52-2026'},
 {id:'zalm',naam:'Zalm',prijs:8401,soort:'vis',schommel:.03,vlot:700,rest:0.06,bron:'https://www.ssb.no/en/laks'},
 {id:'sinaas',naam:'Sinaasappels',prijs:738,soort:'koel',schommel:.05,vlot:3000,rest:0.3,bron:'PINK'},
 {id:'staal',naam:'Staal',prijs:795,soort:'stuk',schommel:.012,bron:'https://gmk.center/en/news/eu-hrc-mills-strengthen-pricing-power-amid-limited-supply-alternatives/'},
 {id:'hout',naam:'Hout',prijs:924,soort:'stuk',schommel:.012,vlot:8000,rest:0.35,bron:'PINK'},
 {id:'graan',naam:'Graan',prijs:260,soort:'bulk',schommel:.02,bron:'PINK'},
 {id:'erts',naam:'IJzererts',prijs:91,soort:'bulk',schommel:.03,bron:'PINK'},
 {id:'olie',naam:'Ruwe olie',prijs:800,soort:'vloeibaar',schommel:.012,bron:'PINK'},
 {id:'diesel',naam:'Diesel',prijs:934,soort:'vloeibaar',schommel:.012,bron:'COMPASS'},
 {id:'auto',naam:'Auto\u2019s',prijs:19121,soort:'auto',schommel:.005,schatting:true},
 {id:'wijn',naam:'Wijn',prijs:2880,soort:'stuk',schommel:.04,vlot:25,rest:0.05,bron:'https://www.vinetur.com/en/20260925107794/spains-wine-exports-lost-euro1795-million-over-12-months-through-july-2026.html'},
 {id:'cacao',naam:'Cacao',prijs:5531,soort:'stuk',schommel:.05,vlot:12,rest:0.03,vanaf:2,bron:'PINK'},
 {id:'aluminium',naam:'Aluminium',prijs:3067,soort:'stuk',schommel:.03,vlot:25,rest:0.09,vanaf:10,bron:'PINK'},
 {id:'bananen',naam:'Bananen',prijs:1046,soort:'koel',schommel:.04,vlot:600,rest:0.3,bron:'PINK'},
 {id:'suiker',naam:'Suiker',prijs:355,soort:'bulk',schommel:.02,vlot:4000,rest:0.4,bron:'PINK'},
 {id:'kolen',naam:'Steenkool',prijs:92,soort:'bulk',schommel:.03,bron:'PINK'},
 {id:'kunstmest',naam:'Kunstmest',prijs:748,soort:'bulk',schommel:.015,vlot:6000,rest:0.35,bron:'PINK'},
 {id:'zonolie',naam:'Zonnebloemolie',prijs:1467,soort:'vloeibaar',schommel:.01,vlot:12000,rest:0.3,bron:'https://www.tridge.com/prices/sunflower-oil'},
 {id:'tractor',naam:'Tractoren',prijs:18508,soort:'auto',schommel:.005,vlot:3000,rest:0.3,bron:'https://www.landwirt.com/en/detail/john-deere-6m-125-7460773'}
];
const PINK='https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf',COMPASS='https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf';
D.WAREN.forEach(function(w){if(w.bron==='PINK')w.bron=PINK;if(w.bron==='COMPASS')w.bron=COMPASS;});

/* factor: onder 1 = goedkoop (het gebied maakt of verdeelt het), boven 1 = duur. Ontbreekt = daar niet te koop en niet te verkopen.
   brandstof = factor op de brandstofprijs. indeling = de vaarweg in varen.js (elke haven een eigen), spiegel = links en rechts omgewisseld, kade = het nummer, baken = het bekende bouwwerk. */
/* Voorraad: is er veel van een waar, dan is ze goedkoop; is er weinig, dan is ze duur. vol = in de goedkoopste haven ligt er zoveel keer het grootste schip dat er past,
   klein = reken voor een kleine haven met een schip van minstens zoveel ton, leeg = in de duurste haven ligt er nog dit deel van. terug = wat er na een dag nog overblijft van wat jij kocht of verkocht. Bedacht voor het spel. */
/* Grote partijen groeien mee met je schip: de grens voor volle winst is minstens vlot, en anders rest * mee van je laadruimte. Boven die grens telt enkel nog rest * rest. */
D.PARTIJ={mee:.4,rest:.1};
D.VOORRAAD={vol:2,leeg:.05,klein:1500,terug:.5};
/* Tekorten: af en toe betaalt een haven tijdelijk meer voor een waar. kans = per dag, rust = zoveel dagen na het vorige, sterk = zoveel keer
   het gewone verschil tussen de duurste en de goedkoopste haven, extra = zoveel dagen [van,tot] nadat je er kan zijn. Bedacht voor het spel. */
D.TEKORT={kans:.1,rust:5,sterk:.55,minst:.04,extra:[3,8]};
/* Opdrachten: aantal = briefjes per haven, deelMin/deelMax = deel van je ruim, sterk = zoveel keer wat dat deel van je ruim gewoonlijk verdient,
   spoed = zoveel keer meer als je meteen moet vertrekken, laat = dit deel krijg je als je te laat bent. Bedacht voor het spel. */
D.OPDRACHT={aantal:3,deelMin:.15,deelMax:.36,sterk:.9,kansSpoed:.3,spoed:1.35,laat:.5};
/* Te ver voor een volle tank? Een boot met oceaan laat zich onderweg bijvullen door een tankschip, vooraf te betalen:
   vast = voor het langskomen, keer = zoveel keer de prijs van de haven waar je vertrekt. Bedacht voor het spel. */
D.TANKSCHIP={vast:15000,keer:2.5};
/* Tankstop voor kleine zeeboten (stop:true, wens van de eigenaar): een keer per reis bijvullen, je betaalt enkel wat je nodig hebt.
   keer = maal de gewone brandstofprijs, ver = zoveel volle tanks ver geraak je dan hoogstens. */
D.TANKSTOP={vast:0,keer:1.5,ver:1.9};
/* Simpel beginnen: dit komt er een voor een bij, na zoveel reizen, vanaf die boot of (tekort) als het voor het eerst voorvalt.
   Bij elk onderdeel hoort uitleg: wat is het, wat heb je eraan, hoe begin je. Die staat ook in de handleiding. Markt, tanken, werf en botenwinkel zijn er altijd. */
D.STAPPEN=[
 {id:'prijzen',naam:'Prijzen vergelijken',reizen:1,knop:'Bekijk de prijzen',
  wat:'Je ziet nu al in de haven wat een andere haven betaalt voor je waren.',
  nut:'Je weet voor je koopt waar je er winst op maakt. Terwijl je vaart, veranderen de prijzen nog een beetje.',
  begin:'Tik op de markt op <b>Prijzen elders</b>, of tik op de zeekaart op een haven en dan op <b>Prijzen</b>. Groen is winst, rood is verlies. Bovenaan kies je een andere haven.'},
 {id:'opdrachten',naam:'Opdrachten',reizen:2,
  wat:'In elke haven hangt een prikbord met vrachten van klanten. Je brengt zo\u2019n vracht op tijd naar een andere haven.',
  nut:'Je krijgt een vaste beloning en hoeft de vracht niet zelf te kopen. Ze neemt wel plaats in je ruim. Te laat? Dan krijg je nog de helft.',
  begin:'Tik aan de kade op <b>Handel</b> en dan op <b>Opdrachten</b>. Kies een vracht en tik op <b>Aannemen</b>. Vul de rest van je ruim met eigen waren en vaar naar de haven op het briefje. Je kan \u00e9\u00e9n opdracht tegelijk doen.'},
 {id:'logboek',naam:'Logboek',reizen:3,
  wat:'Een lijst van al je reizen: waar je voer, wat je aan boord had en wat de reis opbracht.',
  nut:'Je ziet welke reizen goed opbrengen, en hoeveel je geld, boot en lading samen waard zijn.',
  begin:'Tik aan de kade op <b>Kantoor</b> en dan op <b>Logboek</b>, en bekijk je eerste reis.'},
 {id:'bank',naam:'Bank',reizen:4,
  wat:'De bank leent je geld als je eigen geld op is. Hoeveel, hangt af van wat je boten waard zijn.',
  nut:'Je vult je ruim voller en verdient dus meer per reis. Elke dag komt er een beetje rente bij.',
  begin:'Is je geld op de markt op, tik dan op <b>Leen</b> en kies hoeveel je nog koopt. Terugbetalen doe je bij <b>Kantoor</b>, op het blad <b>Bank</b>, wanneer je zelf wil.'},
 {id:'tekort',naam:'Een tekort',als:'tekort',ga:'kaart',knop:'Naar de zeekaart',
  wat:'Soms ligt er in een haven bijna niets meer van een waar. Ze betaalt er dan enkele dagen meer voor.',
  nut:'Breng je die waar op tijd, dan verdien je extra. Het hoeft niet: gewoon verder handelen mag ook.',
  begin:'Op de <b>zeekaart</b> staat welke haven het is en hoeveel dagen het nog duurt. Koop die waar op de markt en vaar erheen.'},
 {id:'vloot',naam:'Vloot',boot:'sloep',
  wat:'Je kan meer dan \u00e9\u00e9n boot hebben. Op de boten waar je niet zelf mee vaart, zet je een kapitein.',
  nut:'Een kapitein vaart heen en weer tussen twee havens en verdient geld terwijl jij zelf vaart.',
  begin:'Koop je nog een boot, kies dan <b>Oude houden</b> in de botenwinkel. Tik daarna bij <b>Rederij</b> op <b>Vloot</b> en dan op de oude boot, kies <b>Kapitein zoeken</b> en een lijn. Het verdiende geld haal je daar zelf op.'},
 {id:'kansen',naam:'Wat brengt een reis op?',boot:'sloep',ga:'kaart',knop:'Naar de zeekaart',
  wat:'Op de zeekaart zie je nu bij elke haven wat je er ongeveer kan verdienen.',
  nut:'Je vergelijkt havens voor je waren koopt. De brandstof is er al af. Welke waren je daarvoor moet hebben, zoek je zelf uit.',
  begin:'Zorg dat je ruim leeg is, open de zeekaart en tik op een haven. Tik daarna op een andere en vergelijk.'},
 {id:'hangar',naam:'Hangar',boot:'visser',
  wat:'Een hangar is een loods in een haven, waar je waren kan bewaren. Je kan er \u00e9\u00e9n per streek kopen, met eigen geld.',
  nut:'Je koopt waren als ze goedkoop zijn en verkoopt ze als de prijs stijgt. Zo moet je ze niet meteen kwijt.',
  begin:'Kies een haven waar je vaak komt, tik op <b>Handel</b> en dan op <b>Hangar</b>. Begin met de kleinste: uitbreiden kan later. Leg er waren uit je ruim in en haal ze terug als de prijs goed is.'},
 {id:'wereld',naam:'Wereldmarkt',boot:'kust',ga:'prijzen',
  wat:'De prijzen van vandaag in elke haven, voor alle waren die je boot kan laden.',
  nut:'Je kan havens vergelijken voor je kiest waar je heen vaart. Wat de beste reis is, zoek je zelf uit.',
  begin:'Tik op de markt op <b>Wereldmarkt</b> en blader met de pijlen door de havens. Heb je gekozen, tik dan op <b>Kies als bestemming</b>.'},
 {id:'bestemming',naam:'Je bestemming',boot:'kust',ga:'kaart',knop:'Naar de zeekaart',
  wat:'Je kiest vooraf naar welke haven je wil varen.',
  nut:'Je ziet dan op \u00e9\u00e9n plek welke opdrachten naar die haven gaan en welke waren er winst opleveren. Op de markt en op het opdrachtenbord staan die bovenaan.',
  begin:'Tik op de markt op <b>Waar wil je heen?</b>, of tik op de zeekaart op een haven en dan op <b>Kies als bestemming</b>. Je ziet dan bij elke waar de prijs hier, de prijs daar en je winst. Je kan ze altijd wijzigen of wissen. Kom je ergens aan, dan is ze weg.'},
 {id:'basis',naam:'Je basishaven',boot:'kust',boten:3,stil:true,
  wat:'Je koopt een eigen haven voor je rederij. Ze heeft een pot die de brandstof en de herstellingen van je vloot betaalt.',
  nut:'Je breidt ze uit met een tankplaats, een werf, een pakhuis, ligplaatsen en een kantoor. Daardoor kost je vloot minder en brengt ze meer op.',
  begin:'Vaar naar de haven waar je wil blijven, tik op <b>Rederij</b> en dan op <b>Basishaven</b>. Vul na het kopen eerst de pot. Is die leeg, dan blijven je boten wachten; je verliest niets.'},
 {id:'oceaan',naam:'De wereldzee\u00ebn',boot:'koel',ga:'kaart',arg:{wereld:true},knop:'Bekijk de wereldkaart',
  wat:'Je schip is sterk genoeg voor de oceaan. Er komen vier verre havens bij: New York, Santos, Abidjan en Singapore.',
  nut:'Sommige waren zijn daar veel goedkoper of brengen er meer op dan in Europa. De reis duurt wel langer en kost meer brandstof.',
  begin:'Tik op de zeekaart op <b>Wereldkaart</b> en kies een haven. Is je tank te klein voor de reis? Dan vult een tankschip je onderweg bij. Dat is duurder dan tanken in de haven, en je ziet de prijs voor je vertrekt.'},
 {id:'prestige',naam:'Prestige',boot:'reus',stil:true,
  wat:'Je kan je hele rederij verkopen en opnieuw beginnen met de roeiboot. Dat hoeft niet, en je kiest zelf wanneer.',
  nut:'Je krijgt gouden ankers voor wat je rederij waard is. Daarmee koop je voordelen die altijd blijven. Je kiest ook een schip dat voor altijd aan je erekade ligt.',
  begin:'Tik op <b>Kantoor</b> en dan op <b>Prestige</b>. Daar zie je eerst wat je krijgt, wat je houdt en wat je verliest.'}
];
/* Hangars: een per streek (elke verre haven is een eigen streek), in een haven naar keuze. Prijzen bedacht voor het spel. HANGAR_TERUG = dit deel krijg je terug bij verkoop. */
D.STREKEN=[{naam:'Schelde en Rijn',havens:['wetteren','antwerpen','rotterdam','duisburg']},{naam:'het noorden',havens:['hamburg','bergen']},{naam:'de Atlantische kust',havens:['bilbao','lissabon','casablanca']},{naam:'de Middellandse Zee',havens:['barcelona','napels']},{naam:'Noord-Amerika',havens:['newyork']},{naam:'Zuid-Amerika',havens:['santos']},{naam:'West-Afrika',havens:['abidjan']},{naam:'Azi\u00eb',havens:['singapore']}];
D.HANGARS=[{naam:'Berging',ton:3,prijs:1500},{naam:'Loods',ton:30,prijs:9000},{naam:'Hangar',ton:3000,prijs:180000},{naam:'Grote hangar',ton:40000,prijs:2400000},{naam:'Havenloods',ton:200000,prijs:14000000}];
D.HANGAR_TERUG=.8;
/* De vloot: vul = hoe vol een kapitein laadt, terug = op de beste lijn brengt een boot haar prijs pas na zoveel dagen op,
   hoogsteDeel = hoogstens dit deel van de handelswinst is voor de speler, slijt = schade per tocht,
   kansStorm = per tocht, herstelVanaf = bij zoveel schade naar de werf, hoogstens = boten samen met die van de speler. Bedacht voor het spel. */
D.VLOOT={vul:.6,terug:55,hoogsteDeel:.75,slijt:.3,kansStorm:.04,herstelVanaf:30,hoogstens:10};
D.HAVENS=[
 {id:'wetteren',naam:'Wetteren',land:'België',lat:51.005,lon:3.885,diep:2.5,brandstof:1.02,indeling:5,spiegel:-1,kade:1,baken:'kerk',rivier:true,
  factor:{koffie:1.12,koper:.93,olijfolie:1.16,staal:1.01,hout:1.02,graan:.95,wijn:1.14,cacao:1.14}},
 {id:'antwerpen',naam:'Antwerpen',land:'België',lat:51.27,lon:4.35,diep:16,brandstof:1,indeling:2,spiegel:1,kade:7,baken:'havenhuis',
  factor:{koffie:.78,koper:1.12,olijfolie:1.18,zalm:1.06,sinaas:1.16,staal:.97,hout:.965,graan:.9,erts:1.04,olie:1.025,diesel:.94,auto:.995,wijn:1.12,cacao:.86,aluminium:1.01,bananen:.84,suiker:.93,kolen:.92,kunstmest:.97,zonolie:1.02,tractor:.985}},
 {id:'rotterdam',naam:'Rotterdam',land:'Nederland',lat:51.95,lon:4.05,diep:19.6,brandstof:.98,indeling:1,spiegel:1,kade:4,baken:'euromast',
  factor:{koffie:.88,koper:1.08,olijfolie:1.18,zalm:1.05,sinaas:1.14,staal:.98,hout:.955,graan:.92,erts:.9,olie:1.01,diesel:.93,auto:1.02,wijn:1.13,cacao:.82,aluminium:.98,bananen:.88,suiker:.95,kolen:.88,kunstmest:.99,zonolie:1.02,tractor:.99}},
 {id:'duisburg',naam:'Duisburg',land:'Duitsland',lat:51.44,lon:6.73,diep:3.5,brandstof:1.04,indeling:6,spiegel:1,kade:3,baken:'hoogoven',rivier:true,
  factor:{koffie:1.2,koper:.86,olijfolie:1.22,sinaas:1.2,staal:.925,hout:1.07,graan:1,erts:1.2,diesel:1.05,wijn:1.16,cacao:1.12,aluminium:1.07,bananen:1.14,suiker:1.04,kolen:1.2,kunstmest:1.03}},
 {id:'hamburg',naam:'Hamburg',land:'Duitsland',lat:53.53,lon:9.93,diep:15.4,brandstof:1.03,indeling:7,spiegel:1,kade:8,baken:'concertzaal',
  factor:{koffie:.82,koper:.88,olijfolie:1.22,zalm:1.07,sinaas:1.2,staal:.985,hout:.97,graan:.87,erts:1.08,olie:1.035,diesel:1.02,auto:.975,wijn:1.17,cacao:.95,aluminium:1.03,bananen:.92,suiker:.96,kolen:1.1,kunstmest:1.04,zonolie:1.035,tractor:.975}},
 {id:'bergen',naam:'Bergen',land:'Noorwegen',lat:60.40,lon:5.30,diep:12.2,brandstof:1.05,indeling:8,spiegel:-1,kade:2,baken:'bryggen',
  factor:{koffie:1.22,koper:1.1,olijfolie:1.28,zalm:.78,sinaas:1.28,staal:1.045,hout:.935,graan:1.1,erts:.86,olie:.92,diesel:1.035,auto:1.03,wijn:1.25,cacao:1.2,aluminium:.89,bananen:1.25,suiker:1.1,kunstmest:1.05,zonolie:1.045,tractor:1.02}},
 {id:'bilbao',naam:'Bilbao',land:'Spanje',lat:43.35,lon:-3.05,diep:21,brandstof:1.03,indeling:9,spiegel:1,kade:5,baken:'zweefbrug',
  factor:{koffie:1.06,koper:1.05,olijfolie:.92,zalm:1.08,sinaas:.96,staal:.95,hout:1.005,graan:1.07,erts:1.12,olie:1.045,diesel:.965,auto:.972,wijn:.87,cacao:1.08,aluminium:1.05,bananen:1.06,suiker:1.05,kolen:1.08,kunstmest:1.03,zonolie:.99,tractor:1.015}},
 {id:'lissabon',naam:'Lissabon',land:'Portugal',lat:38.70,lon:-9.15,diep:14,brandstof:1.03,indeling:0,spiegel:1,kade:6,baken:'belem',
  factor:{koffie:1.05,koper:.97,olijfolie:.82,zalm:1.11,sinaas:.88,staal:1.015,hout:.98,graan:1.1,olie:1.055,diesel:1.035,auto:.975,wijn:.84,cacao:1.05,aluminium:1.06,bananen:1.05,suiker:1.06,kolen:1.05,kunstmest:1.01,zonolie:1,tractor:1.02}},
 {id:'casablanca',naam:'Casablanca',land:'Marokko',lat:33.61,lon:-7.60,diep:12.5,brandstof:1.08,indeling:10,spiegel:-1,kade:9,baken:'minaret',
  factor:{koffie:1.14,koper:1.07,olijfolie:.85,sinaas:.8,staal:1.05,hout:1.06,graan:1.14,diesel:1.08,auto:.97,wijn:1.1,aluminium:1.09,bananen:1.12,suiker:1.12,kolen:1.16,kunstmest:.96,zonolie:1.04,tractor:1.03}},
 {id:'barcelona',naam:'Barcelona',land:'Spanje',lat:41.35,lon:2.17,diep:16.5,brandstof:1.01,indeling:4,spiegel:-1,kade:3,baken:'kabelbaan',
  factor:{koffie:1.02,koper:1.12,olijfolie:.8,zalm:1.13,sinaas:.78,staal:1.05,hout:1.05,graan:1.1,olie:1.055,diesel:1,auto:.97,wijn:.88,cacao:1.1,aluminium:1.07,bananen:1.08,suiker:1.07,kunstmest:1.03,zonolie:.96,tractor:1.015}},
 {id:'napels',naam:'Napels',land:'Italië',lat:40.83,lon:14.27,diep:14,brandstof:1.02,indeling:3,spiegel:1,kade:2,baken:'kasteel',
  factor:{koffie:1.18,koper:1.15,olijfolie:1.08,zalm:1.14,sinaas:.94,staal:1.02,hout:1.05,graan:1.12,olie:1.065,diesel:1.03,auto:1.03,wijn:.9,cacao:1.16,aluminium:1.1,bananen:1.14,suiker:1.06,kolen:1.12,kunstmest:1.04,zonolie:1.01,tractor:1.01}},
 /* ver = aan de overkant van de oceaan: enkel voor boten met oceaan, staat op de wereldkaart (wereld.js) */
 {id:'newyork',naam:'New York',land:'Verenigde Staten',lat:40.67,lon:-74.04,diep:15.2,brandstof:1.02,indeling:1,spiegel:-1,kade:5,baken:'vrijheid',ver:true,
  factor:{koffie:1.14,koper:.98,olijfolie:1.3,zalm:1.16,sinaas:1.1,staal:1.06,hout:.94,graan:.9,erts:1.08,olie:.985,diesel:.985,auto:1.03,wijn:1.3,cacao:1.18,aluminium:1.1,bananen:1.12,suiker:1.14,kolen:.9,kunstmest:1.05,zonolie:1.06,tractor:.975}},
 {id:'santos',naam:'Santos',land:'Brazili\u00eb',lat:-23.98,lon:-46.31,diep:15,brandstof:1.05,indeling:7,spiegel:-1,kade:6,baken:'koffiebeurs',ver:true,
  factor:{koffie:.64,koper:1.06,olijfolie:1.3,zalm:1.2,sinaas:.7,staal:.95,hout:1.04,graan:.92,erts:.84,olie:.975,diesel:1.055,auto:1.035,wijn:1.22,aluminium:.98,bananen:.84,suiker:.78,kolen:1.2,kunstmest:1.09,zonolie:1.07,tractor:1.03}},
 {id:'abidjan',naam:'Abidjan',land:'Ivoorkust',lat:5.28,lon:-4.02,diep:16,brandstof:1.08,indeling:0,spiegel:-1,kade:8,baken:'piramide',ver:true,
  factor:{koffie:.72,koper:1.12,olijfolie:1.26,zalm:1.18,staal:1.07,hout:.94,graan:1.12,olie:.985,diesel:1.06,auto:1.035,wijn:1.24,cacao:.62,aluminium:1.1,bananen:.72,suiker:1.12,kunstmest:1.07,zonolie:1.07,tractor:1.035}},
 {id:'singapore',naam:'Singapore',land:'Singapore',lat:1.25,lon:103.75,diep:18,brandstof:.96,indeling:9,spiegel:-1,kade:9,baken:'torens',ver:true,
  factor:{koffie:1.1,koper:1.14,olijfolie:1.34,zalm:1.28,sinaas:1.3,staal:.95,hout:1.1,graan:1.12,erts:1.18,olie:1.065,diesel:.955,auto:1.035,wijn:1.34,cacao:1.2,aluminium:.92,bananen:.8,suiker:1.14,kolen:1.18,kunstmest:1.06,zonolie:.94,tractor:1.03}}
];

/* Afstand in zeemijl en route als [lengte, breedte]; sleutel = de twee havens op alfabet. Gebruik liever D.weg(). */
D.AFSTAND={
 'antwerpen-barcelona':1921,
 'antwerpen-bergen':604,
 'antwerpen-bilbao':782,
 'antwerpen-casablanca':1402,
 'antwerpen-hamburg':373,
 'antwerpen-lissabon':1105,
 'antwerpen-napels':2380,
 'antwerpen-rotterdam':89,
 'barcelona-bergen':2436,
 'barcelona-bilbao':1437,
 'barcelona-casablanca':729,
 'barcelona-hamburg':2204,
 'barcelona-lissabon':848,
 'barcelona-napels':648,
 'barcelona-rotterdam':1920,
 'bergen-bilbao':1297,
 'bergen-casablanca':1917,
 'bergen-hamburg':493,
 'bergen-lissabon':1619,
 'bergen-napels':2894,
 'bergen-rotterdam':536,
 'bilbao-casablanca':918,
 'bilbao-hamburg':1065,
 'bilbao-lissabon':620,
 'bilbao-napels':1896,
 'bilbao-rotterdam':781,
 'casablanca-hamburg':1685,
 'casablanca-lissabon':329,
 'casablanca-napels':1187,
 'casablanca-rotterdam':1401,
 'hamburg-lissabon':1388,
 'hamburg-napels':2663,
 'hamburg-rotterdam':305,
 'lissabon-napels':1306,
 'lissabon-rotterdam':1103,
 'napels-rotterdam':2379,
 'abidjan-antwerpen':3953,
 'abidjan-barcelona':3467,
 'abidjan-bergen':4467,
 'abidjan-bilbao':3469,
 'abidjan-casablanca':2785,
 'abidjan-hamburg':4236,
 'abidjan-lissabon':2897,
 'abidjan-napels':3925,
 'abidjan-newyork':4468,
 'abidjan-rotterdam':3951,
 'abidjan-santos':3292,
 'abidjan-singapore':9917,
 'antwerpen-newyork':3413,
 'antwerpen-santos':5629,
 'antwerpen-singapore':8371,
 'barcelona-newyork':3729,
 'barcelona-santos':5143,
 'barcelona-singapore':6659,
 'bergen-newyork':3928,
 'bergen-santos':6144,
 'bergen-singapore':8886,
 'bilbao-newyork':3177,
 'bilbao-santos':5145,
 'bilbao-singapore':7887,
 'casablanca-newyork':3210,
 'casablanca-santos':4462,
 'casablanca-singapore':7179,
 'hamburg-newyork':3696,
 'hamburg-santos':5912,
 'hamburg-singapore':8655,
 'lissabon-newyork':2968,
 'lissabon-santos':4574,
 'lissabon-singapore':7298,
 'napels-newyork':4187,
 'napels-santos':5601,
 'napels-singapore':6178,
 'newyork-rotterdam':3412,
 'newyork-santos':5018,
 'newyork-singapore':10179,
 'rotterdam-santos':5628,
 'rotterdam-singapore':8370,
 'santos-singapore':11593
};
D.ROUTE={
 'antwerpen-barcelona':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[-0.45,37.4],[0.5,38.75],[2.3,41.25],[2.17,41.35]],
 'antwerpen-bergen':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[3.35,51.75],[4.2,53.2],[3.6,54.5],[4.5,59.2],[4.7,60.42],[5.3,60.4]],
 'antwerpen-bilbao':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-3.15,43.6],[-3.05,43.35]],
 'antwerpen-casablanca':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-7.7,33.8],[-7.6,33.61]],
 'antwerpen-hamburg':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[3.35,51.75],[4.2,53.2],[6,53.85],[8.3,54.03],[8.9,53.89],[9.2,53.88],[9.35,53.825],[9.47,53.73],[9.6,53.68],[9.66,53.63],[9.93,53.53]],
 'antwerpen-lissabon':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-9.35,38.63],[-9.15,38.7]],
 'antwerpen-napels':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'antwerpen-rotterdam':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[3.35,51.75],[3.85,52.02],[4.05,51.95]],
 'barcelona-bergen':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.35,51.75],[4.2,53.2],[3.6,54.5],[4.5,59.2],[4.7,60.42],[5.3,60.4]],
 'barcelona-bilbao':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-7.9,44.05],[-5.8,43.95],[-3.15,43.6],[-3.05,43.35]],
 'barcelona-casablanca':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-7.7,33.8],[-7.6,33.61]],
 'barcelona-hamburg':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.35,51.75],[4.2,53.2],[6,53.85],[8.3,54.03],[8.9,53.89],[9.2,53.88],[9.35,53.825],[9.47,53.73],[9.6,53.68],[9.66,53.63],[9.93,53.53]],
 'barcelona-lissabon':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-9.3,36.85],[-9.35,38.63],[-9.15,38.7]],
 'barcelona-napels':[[2.17,41.35],[2.3,41.25],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'barcelona-rotterdam':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'bergen-bilbao':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-3.15,43.6],[-3.05,43.35]],
 'bergen-casablanca':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-7.7,33.8],[-7.6,33.61]],
 'bergen-hamburg':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[8.3,54.03],[8.9,53.89],[9.2,53.88],[9.35,53.825],[9.47,53.73],[9.6,53.68],[9.66,53.63],[9.93,53.53]],
 'bergen-lissabon':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-9.35,38.63],[-9.15,38.7]],
 'bergen-napels':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'bergen-rotterdam':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.85,52.02],[4.05,51.95]],
 'bilbao-casablanca':[[-3.05,43.35],[-3.15,43.6],[-5.8,43.95],[-7.9,44.05],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-7.7,33.8],[-7.6,33.61]],
 'bilbao-hamburg':[[-3.05,43.35],[-3.15,43.6],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.35,51.75],[4.2,53.2],[6,53.85],[8.3,54.03],[8.9,53.89],[9.2,53.88],[9.35,53.825],[9.47,53.73],[9.6,53.68],[9.66,53.63],[9.93,53.53]],
 'bilbao-lissabon':[[-3.05,43.35],[-3.15,43.6],[-5.8,43.95],[-7.9,44.05],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-9.35,38.63],[-9.15,38.7]],
 'bilbao-napels':[[-3.05,43.35],[-3.15,43.6],[-5.8,43.95],[-7.9,44.05],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'bilbao-rotterdam':[[-3.05,43.35],[-3.15,43.6],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'casablanca-hamburg':[[-7.6,33.61],[-7.7,33.8],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.35,51.75],[4.2,53.2],[6,53.85],[8.3,54.03],[8.9,53.89],[9.2,53.88],[9.35,53.825],[9.47,53.73],[9.6,53.68],[9.66,53.63],[9.93,53.53]],
 'casablanca-lissabon':[[-7.6,33.61],[-7.7,33.8],[-9.3,36.85],[-9.35,38.63],[-9.15,38.7]],
 'casablanca-napels':[[-7.6,33.61],[-7.7,33.8],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'casablanca-rotterdam':[[-7.6,33.61],[-7.7,33.8],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'hamburg-lissabon':[[9.93,53.53],[9.66,53.63],[9.6,53.68],[9.47,53.73],[9.35,53.825],[9.2,53.88],[8.9,53.89],[8.3,54.03],[6,53.85],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-9.35,38.63],[-9.15,38.7]],
 'hamburg-napels':[[9.93,53.53],[9.66,53.63],[9.6,53.68],[9.47,53.73],[9.35,53.825],[9.2,53.88],[8.9,53.89],[8.3,54.03],[6,53.85],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'hamburg-rotterdam':[[9.93,53.53],[9.66,53.63],[9.6,53.68],[9.47,53.73],[9.35,53.825],[9.2,53.88],[8.9,53.89],[8.3,54.03],[6,53.85],[4.2,53.2],[3.85,52.02],[4.05,51.95]],
 'lissabon-napels':[[-9.15,38.7],[-9.35,38.63],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'lissabon-rotterdam':[[-9.15,38.7],[-9.35,38.63],[-9.65,38.68],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'napels-rotterdam':[[14.27,40.83],[13.9,40.6],[9.8,38.75],[8.5,38.45],[7.6,38.6],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-9.3,36.85],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'abidjan-antwerpen':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-14.9,33.7],[-9.65,38.68],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.42,51.46],[3.7,51.407],[3.95,51.413],[4.1,51.405],[4.35,51.27]],
 'abidjan-barcelona':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-13.1,32.4],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[-0.45,37.4],[0.5,38.75],[2.3,41.25],[2.17,41.35]],
 'abidjan-bergen':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-14.9,33.7],[-9.65,38.68],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.35,51.75],[4.2,53.2],[3.6,54.5],[4.5,59.2],[4.7,60.42],[5.3,60.4]],
 'abidjan-bilbao':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-14.9,33.7],[-9.65,38.68],[-9.9,39.4],[-9.7,43.4],[-7.9,44.05],[-5.8,43.95],[-3.15,43.6],[-3.05,43.35]],
 'abidjan-casablanca':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-7.7,33.8],[-7.6,33.61]],
 'abidjan-hamburg':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-14.9,33.7],[-9.65,38.68],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.35,51.75],[4.2,53.2],[6,53.85],[8.3,54.03],[8.9,53.89],[9.2,53.88],[9.35,53.825],[9.47,53.73],[9.6,53.68],[9.66,53.63],[9.93,53.53]],
 'abidjan-lissabon':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-14.9,33.7],[-9.65,38.68],[-9.35,38.63],[-9.15,38.7]],
 'abidjan-napels':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-13.1,32.4],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[7.6,38.6],[8.5,38.45],[9.8,38.75],[13.9,40.6],[14.27,40.83]],
 'abidjan-newyork':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-26,13],[-32.5,18.5],[-39.4,23.8],[-46.8,28.8],[-55,33.3],[-64,37.3],[-73.9,40.45],[-74.04,40.67]],
 'abidjan-rotterdam':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-14.9,33.7],[-9.65,38.68],[-9.9,39.4],[-9.7,43.4],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'abidjan-santos':[[-4.02,5.28],[-8,3.9],[-16.6,-0.1],[-25.3,-4.1],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'abidjan-singapore':[[-4.02,5.28],[-8,3.9],[-18,9.5],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-13.1,32.4],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'antwerpen-newyork':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-17.8,48.8],[-29.3,47.6],[-40.2,45.2],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'antwerpen-santos':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-14.9,33.7],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'antwerpen-singapore':[[4.35,51.27],[4.1,51.405],[3.95,51.413],[3.7,51.407],[3.42,51.46],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'barcelona-newyork':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-16.3,38.9],[-27.1,41.1],[-38.5,42.1],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'barcelona-santos':[[2.17,41.35],[2.3,41.25],[0.5,38.75],[-0.45,37.4],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-13.1,32.4],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'barcelona-singapore':[[2.17,41.35],[2.3,41.25],[7.6,38.6],[8.5,38.45],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'bergen-newyork':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-17.8,48.8],[-29.3,47.6],[-40.2,45.2],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'bergen-santos':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-14.9,33.7],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'bergen-singapore':[[5.3,60.4],[4.7,60.42],[4.5,59.2],[3.6,54.5],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'bilbao-newyork':[[-3.05,43.35],[-3.15,43.6],[-5.8,43.95],[-7.9,44.05],[-9.7,43.4],[-19.8,44.4],[-30.1,44.5],[-40.3,43.7],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'bilbao-santos':[[-3.05,43.35],[-3.15,43.6],[-5.8,43.95],[-7.9,44.05],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-14.9,33.7],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'bilbao-singapore':[[-3.05,43.35],[-3.15,43.6],[-5.8,43.95],[-7.9,44.05],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'casablanca-newyork':[[-7.6,33.61],[-7.7,33.8],[-9.3,36.85],[-18.8,39.5],[-28.9,41.2],[-39.4,42.1],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'casablanca-santos':[[-7.6,33.61],[-7.7,33.8],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'casablanca-singapore':[[-7.6,33.61],[-7.7,33.8],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'hamburg-newyork':[[9.93,53.53],[9.66,53.63],[9.6,53.68],[9.47,53.73],[9.35,53.825],[9.2,53.88],[8.9,53.89],[8.3,54.03],[6,53.85],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-17.8,48.8],[-29.3,47.6],[-40.2,45.2],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'hamburg-santos':[[9.93,53.53],[9.66,53.63],[9.6,53.68],[9.47,53.73],[9.35,53.825],[9.2,53.88],[8.9,53.89],[8.3,54.03],[6,53.85],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-14.9,33.7],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'hamburg-singapore':[[9.93,53.53],[9.66,53.63],[9.6,53.68],[9.47,53.73],[9.35,53.825],[9.2,53.88],[8.9,53.89],[8.3,54.03],[6,53.85],[4.2,53.2],[3.35,51.75],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'lissabon-newyork':[[-9.15,38.7],[-9.35,38.63],[-9.65,38.68],[-19.2,40.8],[-29.3,42.1],[-39.7,42.5],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'lissabon-santos':[[-9.15,38.7],[-9.35,38.63],[-9.65,38.68],[-14.9,33.7],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'lissabon-singapore':[[-9.15,38.7],[-9.35,38.63],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'napels-newyork':[[14.27,40.83],[13.9,40.6],[9.8,38.75],[8.5,38.45],[7.6,38.6],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-16.3,38.9],[-27.1,41.1],[-38.5,42.1],[-50,42],[-59.9,41.5],[-69.5,40.2],[-73.9,40.45],[-74.04,40.67]],
 'napels-santos':[[14.27,40.83],[13.9,40.6],[9.8,38.75],[8.5,38.45],[7.6,38.6],[-2.1,36.5],[-5.45,35.97],[-6.2,35.9],[-13.1,32.4],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'napels-singapore':[[14.27,40.83],[15.3,38.5],[15.62,38.22],[15.75,37.6],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'newyork-rotterdam':[[-74.04,40.67],[-73.9,40.45],[-69.5,40.2],[-59.9,41.5],[-50,42],[-40.2,45.2],[-29.3,47.6],[-17.8,48.8],[-5.9,48.8],[-3,49.85],[-0.5,50.25],[1.5,51.08],[3.85,52.02],[4.05,51.95]],
 'newyork-santos':[[-74.04,40.67],[-73.9,40.45],[-67.6,36.1],[-62,31.5],[-55.5,24.5],[-49.7,17.3],[-44.4,9.9],[-39.3,2.5],[-34.2,-5],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'newyork-singapore':[[-74.04,40.67],[-73.9,40.45],[-69.5,40.2],[-59.9,41.5],[-50,42],[-38.5,42.1],[-27.1,41.1],[-16.3,38.9],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'rotterdam-santos':[[4.05,51.95],[3.85,52.02],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.65,38.68],[-14.9,33.7],[-19.5,28.5],[-19.5,21.7],[-19.5,15],[-24.4,7.4],[-29.2,-0.3],[-34,-8],[-37.4,-15.9],[-41,-23.7],[-46.2,-24.2],[-46.31,-23.98]],
 'rotterdam-singapore':[[4.05,51.95],[3.85,52.02],[1.5,51.08],[-0.5,50.25],[-3,49.85],[-5.9,48.8],[-9.7,43.4],[-9.9,39.4],[-9.3,36.85],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]],
 'santos-singapore':[[-46.31,-23.98],[-46.2,-24.2],[-41,-23.7],[-37.4,-15.9],[-34,-8],[-29.2,-0.3],[-24.4,7.4],[-19.5,15],[-19.5,21.7],[-19.5,28.5],[-13.1,32.4],[-6.2,35.9],[-5.45,35.97],[-2.1,36.5],[5,37.5],[10.2,37.75],[11.4,37.3],[14.6,36.4],[24,34.2],[32.4,31.7],[32.33,30.9],[32.55,29.85],[33.1,28.6],[34.3,27.3],[38.3,20.5],[41.2,15.8],[43.3,12.6],[45,12],[51.5,13],[55,13.2],[63.6,10.9],[72.1,8.3],[80.5,5.6],[87.7,5.9],[95,6.2],[98.3,5.2],[100.5,3.2],[101.9,2.1],[103.4,1.15],[103.75,1.25]]
};
D.RIVIER_AFSTAND={
 'antwerpen-wetteren':34,
 'rotterdam-wetteren':114,
 'duisburg-wetteren':193,
 'antwerpen-rotterdam':80,
 'duisburg-rotterdam':131,
 'antwerpen-duisburg':159
};
D.RIVIER_ROUTE={
 'antwerpen-wetteren':[[4.35,51.27],[4.39,51.22],[4.33,51.17],[4.29,51.13],[4.215,51.125],[4.2,51.06],[4.1,51.035],[4.02,51],[3.885,51.005]],
 'rotterdam-wetteren':[[4.05,51.95],[4.35,51.9],[4.62,51.82],[4.62,51.72],[4.4,51.7],[4.16,51.62],[4.23,51.45],[4.35,51.27],[4.39,51.22],[4.33,51.17],[4.29,51.13],[4.215,51.125],[4.2,51.06],[4.1,51.035],[4.02,51],[3.885,51.005]],
 'duisburg-wetteren':[[6.73,51.44],[6.6,51.66],[6.38,51.77],[6.1,51.86],[5.87,51.86],[5.45,51.83],[5,51.82],[4.62,51.82],[4.62,51.72],[4.4,51.7],[4.16,51.62],[4.23,51.45],[4.35,51.27],[4.39,51.22],[4.33,51.17],[4.29,51.13],[4.215,51.125],[4.2,51.06],[4.1,51.035],[4.02,51],[3.885,51.005]],
 'antwerpen-rotterdam':[[4.35,51.27],[4.23,51.45],[4.16,51.62],[4.4,51.7],[4.62,51.72],[4.62,51.82],[4.35,51.9],[4.05,51.95]],
 'antwerpen-duisburg':[[4.35,51.27],[4.23,51.45],[4.16,51.62],[4.4,51.7],[4.62,51.72],[4.62,51.82],[5,51.82],[5.45,51.83],[5.87,51.86],[6.1,51.86],[6.38,51.77],[6.6,51.66],[6.73,51.44]],
 'duisburg-rotterdam':[[6.73,51.44],[6.6,51.66],[6.38,51.77],[6.1,51.86],[5.87,51.86],[5.45,51.83],[5,51.82],[4.62,51.82],[4.35,51.9],[4.05,51.95]]
};

/* Hoe vaart deze boot van a naar b? Geeft {nm, route (begint bij a), rivier} of null als het niet kan
   (te ondiep, te ver van de rivier of van zee). Tanken is een aparte vraag. */
D.weg=function(a,b,boot){
 if(a===b)return null;
 const h={};D.HAVENS.forEach(function(x){h[x.id]=x;});
 if(!h[a]||!h[b]||boot&&!boot.oceaan&&(h[a].ver||h[b].ver)||boot&&(boot.diep>h[a].diep||boot.diep>h[b].diep))return null;
 const k=a<b?a+'-'+b:b+'-'+a,om=a>b;
 const zee=!(boot&&boot.enkelRivier)&&D.AFSTAND[k],riv=(!boot||boot.rivier)&&D.RIVIER_AFSTAND[k];
 if(!zee&&!riv)return null;
 const r=!!(riv&&(!zee||riv<zee)),p=(r?D.RIVIER_ROUTE:D.ROUTE)[k].slice();
 return {nm:r?riv:zee,route:om?p.reverse():p,rivier:r};
};

D.BRANDSTOF={benzine:2421,mgo:934,vlsfo:624}; /* euro per ton */
/* Basishaven (basis.js). deel[n] = wat het onderdeel op trap n doet: tank en werf = korting, pakhuis = hoe vol kapiteins laden, plaats = hoogste aantal boten.
   De pot waarschuwt onder zoveel dagen; een kantoor vult ze bij onder bijVanaf dagen, tot bijTot. Alle prijzen bedacht voor het spel. */
D.BASIS={prijs:150000,waarschuw:10,bijVanaf:15,bijTot:40,delen:['tank','werf','pakhuis','plaats','kantoor'],
 tank:{naam:'Tankplaats',icoon:'tank',prijs:[25000,150000,900000],deel:[0,.15,.3,.5]},
 werf:{naam:'Eigen werf',icoon:'werf',prijs:[20000,120000,750000],deel:[0,.2,.35,.5]},
 pakhuis:{naam:'Pakhuis',icoon:'hangar',prijs:[75000,750000,7000000],deel:[.6,.66,.72,.8]},
 plaats:{naam:'Ligplaatsen',icoon:'boot',prijs:[100000,1000000,8000000],deel:[10,12,14,16]},
 kantoor:{naam:'Kantoor',icoon:'zaken',prijs:[200000],deel:[0,1]}};
/* Prestige (prestige.js). ankers = factor * wortel(vermogen / per). kost = ankers voor trap 1, 2 en 3. deel[n] = wat het voordeel op trap n doet. Bedacht voor het spel. */
D.PRESTIGE={per:2e8,factor:3,kost:[1,2,3],gaven:[
 {id:'start',naam:'Startkapitaal',icoon:'bank',deel:[1500,10000,100000,1000000]},
 {id:'snel',naam:'Snelle schroeven',icoon:'boot',deel:[0,.1,.2,.3]},
 {id:'zuinig',naam:'Zuinige motoren',icoon:'tank',deel:[0,.1,.2,.3]},
 {id:'romp',naam:'Sterke romp',icoon:'werf',deel:[0,.2,.4,.6]},
 {id:'klanten',naam:'Goede klanten',icoon:'opdracht',deel:[0,.2,.4,.6]},
 {id:'handel',naam:'Groothandel',icoon:'markt',deel:[1,1.25,1.5,2]}]};
D.START={geld:1500,haven:'wetteren',boot:'roei'};
/* De bank leent hoogstens de inruilwaarde van al je boten samen. Enkel met de eerste boot alleen: opVracht*inkoopwaarde van het ruim + opBoot*ruilwaarde.
   rente per dag. respijt = zoveel reizen krijg je als je schuld groter wordt dan je boten waard zijn. Zie GELD.md. */
D.BANK={opVracht:.8,opBoot:.3,rente:.0002,respijt:5};
/* knoppen voor regels.js */
D.REGELS={ruilDeel:.7};
/* De werf. uurloon = gemiddelde voor botenbouw in Duitsland in 2026, zonder btw: https://www.yacht.de/en/yachts/cruising-yachts/2026-shipyard-survey-how-much-do-repairs-and-servicing-cost-in-the-boatbuilding-industry/
   Per boot: uren en materiaal (euro) per procent schade, minst = minstens zoveel uren per beurt, dok = de boot droogzetten. Die vier zijn geschat;
   de grote schepen zo dat alles herstellen past bij wat een echte droogdokbeurt kost (zie GELD.md). zelf = de schipper doet het werk zelf. */
D.WERF={uurloon:83,boten:{
 roei:{zelf:true,uren:.2,minst:1,mat:6,dok:0},sloep:{uren:.3,minst:1,mat:12,dok:0},visser:{uren:1,minst:2,mat:60,dok:150},spits:{uren:1.3,minst:4,mat:90,dok:400},kust:{uren:9,minst:8,mat:700,dok:3000},binnen:{uren:16,minst:8,mat:1600,dok:4000},
 koel:{uren:30,minst:16,mat:4000,dok:10000},feeder:{uren:85,minst:24,mat:12000,dok:25000},bulk:{uren:130,minst:40,mat:20000,dok:60000},container:{uren:140,minst:40,mat:23000,dok:70000},tanker:{uren:140,minst:40,mat:23000,dok:70000},aframax:{uren:200,minst:60,mat:33000,dok:110000},auto:{uren:160,minst:40,mat:28000,dok:80000},reus:{uren:400,minst:120,mat:75000,dok:250000}}};
/* per sleepboot, op lengte van het schip: Boluda Rotterdam 2025; onder 60 m geschat (kleine boten slepen elkaar). Geeft de totale prijs. */
D.SLEEPBOOT=function(L){
 if(L<10)return 25;if(L<60)return 150;
 const T=[[139,1717],[151,1971],[164,2249],[176,2477],[188,2715],[213,3005],[237,3445],[261,4015],[286,4700],[310,5789],[335,6169],[359,6488],[384,6882],[1e9,7177]];
 let p=0;for(let i=0;i<T.length;i++)if(L<T[i][0]){p=T[i][1];break;}
 return p*D.SLEPERS(L);
};
D.SLEPERS=function(L){return L<139?1:L<300?2:3;};   /* zoveel sleepboten duwen mee */
})();
