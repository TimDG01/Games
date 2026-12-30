// Racebaas: de handleiding. De eerste naam is het plaatje in handleiding/ (en handleiding/klassiek/), ook gebruikt door de uitleg-kaartjes.
const gids=licht?'klassiek/':'';
SITE_HELP([
  ['De race'],
  [gids+'tempo','Tempo','<b>Vol gas</b> is het snelst, maar verslijt de banden sneller en maakt de krachtbron leeg. <b>Sparen</b> is trager, spaart je banden en laadt de krachtbron vlug weer op. <b>Gewoon</b> zit ertussenin.','breed'],
  [gids+'pitstop','Banden en pitstop','Versleten banden maken je auto traag. Tik op Pitstop en kies nieuwe: <b>zacht</b> (rood) is snel maar kort, <b>medium</b> (geel) zit ertussenin, <b>hard</b> (zwart) gaat het langst mee. In een droge race moet elke rijder twee soorten gebruiken, anders krijgt hij 10 straftellen.','breed'],
  [gids+'inhaalmodus','Inhaalmodus','Zit je binnen 1 seconde van je voorganger en is de batterij vol, dan licht de knop paars op. Tik erop voor een stoot extra kracht. Het mag vanaf ronde 2, niet als je op kop rijdt en niet achter de safety car. Welke stoot je krijgt, hangt af van je batterij.','breed'],
  [gids+'regen','Regen','Op een natte baan glijden gewone banden weg. Wissel op tijd naar <b>regenbanden</b>, en weer terug als de baan opdroogt. Een ronde te vroeg of te laat scheelt veel plaatsen.','breed'],
  [gids+'safetycar','Safety car','Staat er een auto stil, dan rijdt iedereen traag achter de safety car. Inhalen mag niet, maar een pitstop kost nu veel minder tijd.','breed'],
  ['','Kijken','Tik op het kaartje rechtsboven of op de baan om te wisselen tussen dichtbij en het hele circuit. Tik op de naam van een rijder om die te volgen. Met 1× zet je de race sneller.'],
  ['','Twee auto’s, één pitplek','Komen je rijders in dezelfde ronde binnen, dan moet de tweede wachten.'],
  ['Het team'],
  [gids+'garage','Auto','Je auto heeft zeven onderdelen: motor, batterij, voorvleugel, achtervleugel, versnellingsbak, remmen en ophanging. Elk onderdeel maakt je auto op zijn manier beter. Per circuit telt er één eigenschap extra.','breed'],
  [gids+'batterij','Batterijen','Elke batterij doet iets wat de andere niet doen. Tik er in de garage op om te lezen wat ze doet. Ook de andere teams rijden met zulke batterijen.','breed'],
  ['','Welke batterij doet wat?',Object.keys(BATTERIJFUNCTIES).map(k=>{const f=BATTERIJFUNCTIES[k],x=DELEN.find(d=>d.f===k);return'<b>'+x.naam+'</b>: '+f.kort.charAt(0).toLowerCase()+f.kort.slice(1);}).join('.<br>')+'.'],
  [gids+'rijders','Rijders','Elke rijder is ergens goed in: tempo, inhalen, verdedigen, banden sparen, starten of regen. Kopen doe je op de rijdersmarkt.','breed'],
  ['','Verbeteren','Heb je genoeg kaarten van een onderdeel of rijder, dan kun je het voor munten een niveau hoger brengen. Kaarten zitten in koffers en in het aanbod van de winkel.'],
  [gids+'koffer','Koffers','Na elke race krijg je een koffer: brons, zilver voor een podium en goud voor een zege. Er zitten kaarten, munten en soms een boost in.'],
  ['','Boosts','Een boost maakt één rijder een hele race lang beter in één ding. Kies hem voor de start.'],
  ['Het kampioenschap'],
  ['','Vier races per seizoen','Een zege is 25 punten waard. Eén van de vier races is een sprint: ongeveer half zo lang, geen verplichte pitstop en minder punten. De beste twee teams gaan naar de volgende klasse. Daar zijn de tegenstanders sneller, maar verdien je meer en komen er nieuwe circuits, onderdelen en rijders vrij.'],
  ['','Echte circuits','Er zijn 24 circuits, met de lijn van de echte Formule 1-circuits. In klasse 1 rijd je op Silverstone, Spielberg, Spa en Monza, in elke volgende klasse komen er andere bij. Op elk circuit slijten de banden anders en is de kans op regen anders.'],
  ['','Vrije race','Op het tabblad Race kies je met Vrije race zelf een van de 24 circuits. Je verdient een beetje munten, maar geen punten en geen koffer. Ook doelen tellen dan niet mee.'],
]);
