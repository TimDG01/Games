# Beestenboel: onze standaarden

Hier staat wat afgesproken is over hoe moeilijk de levels zijn en wat je verdient. Verander je iets aan de levels, de regels,
de hulpjes of de prijzen, controleer dan of dit nog klopt. Wijzig een standaard alleen als de eigenaar dat vraagt, en pas dan dit bestand aan.

## Hoe moeilijk een level mag zijn

Zo vaak wint de vaste tester op 100 keer. Hoe die speelt, staat verderop. Deze grenzen koos de eigenaar op 27-12-2026 en ze gelden voor alle levels vanaf 101 tot en met 5000.

| Soort level | Zonder hulpje | Met 1 hulpje |
|---|---|---|
| Gewoon, ook met vraagtekens | 65 tot 85 | bijna altijd |
| Rustlevel: net na 3 vlammen (121, 151, 181...) en na elk 100e level (101, 201, 301...) | ongeveer 95, vanaf 65 goed genoeg | bijna altijd |
| 1 vlam: elk 10e level | 30 tot 55 | meestal |
| 3 vlammen: elk 30e level vanaf 120 | 10 tot 25 | minstens 50 |

- Een vlam betekent overal hetzelfde: op level 200 even zwaar als op level 4000.
- Een rustlevel is een beloning na een zwaar stuk: kort en vlot. Na 1 vlam komt er geen rustlevel, anders worden het er te veel.
- Mik bij een rustlevel op 95. Valt het minstens binnen de grenzen van een gewoon level (65 of meer), dan is het goed en blijft het zoals het is (besluit van de eigenaar op 29 december 2026).
- Gewone levels: na 10 tot 27 op de 100 tikken is de rij bijna vol (hoogstens 1 plek vrij). Eronder gaat het vanzelf, erboven voelt het te zwaar.
- Een gewoon level dat zwaarder is dan een level met een vlam, is fout: daar waarschuwt niets voor.
- Een paar punten naast de grens is geen fout: de ene meting valt iets hoger uit dan de andere.
- Levels die op 1 of 6 eindigen, zijn korter. Behalve de rustlevels volgen ze dezelfde grenzen als een gewoon level.
- Er zijn geen uitzonderingen, ook 356 niet. 2 vlammen bestaat niet.
- Voelen de levels niet goed, verander dan deze percentages, nooit de tester.

## Een verborgen dier dat 'toevallig' tevoorschijn komt

Het dier dat je nodig hebt, komt traag met een randje onder de rij uit, alsof je geluk hebt. Dat gebeurt:

- als de rij vol is en enkel een verborgen dier past;
- als er nog 1 plek vrij is, niets in beeld in een kom past en je met één tik geen bel leeg krijgt. De laatste plek vullen lijkt dan zinloos.

De winstkans verandert er niet door (gemeten in 17.8).

## De eerste 100 levels

| Levels | Afspraak |
|---|---|
| 1 tot 50 | Gemakkelijk: je leert het spel nog. Nooit moeilijker maken. |
| 51 tot 100 | Overgang: het wordt stilaan moeilijker. Alleen verzachten wat minder dan 50 op de 100 keer lukt met de vaste tester. |
| vanaf 101 | De tabel hierboven. |

## Wanneer iets nieuws komt

Vraagteken vanaf 17, slot en sleutel 30, tape 75, glitterbel 151, netje 250, kooitje 403, dichte bal 602.
Bij iets nieuws hoort een uitleg met een knop. Hoogstens 1 op de 3 bellen is dicht en hoogstens 5% van de dieren zit achter een vraagteken.

## Nieuwe dieren en pakketten

Dieren met hetzelfde patroon in een andere kleur zijn moeilijk uit elkaar te houden, tenzij de kleur echt sterk verschilt (de eigenaar, 28-12-2026). Let daarop bij elk nieuw pakket:

- Geef elk nieuw dier een eigen patroon, of iets dat je in één oogopslag ziet: een streep, een sjaal, andere oren.
- Kan dat niet, geef het dan een kleur die sterk verschilt van elk dier met hetzelfde patroon.
- Dit geldt ook voor de glitterdieren onderling.
- Zet de nieuwe dieren klein naast de bestaande met hetzelfde patroon en kijk of je ze meteen herkent.
- Draai `node tools/beestenboel-lijkt.js <soort>`: dat houdt dieren die te veel op elkaar lijken uit hetzelfde level. Het vervangt de punten hierboven niet.

Fluodieren (de eigenaar, 29-12-2026): grote patronen in meerdere fluokleuren zijn te overheersend. Geef een fluodier één volle fluokleur
met een klein accent, en zorg dat geen enkel dier hetzelfde is als een ander, ook niet als een dier uit een ander pakket.

## Hulpjes in evenwicht

De moeilijkheid en de hulpjes die je krijgt, moeten bij elkaar passen: geen overvloed, maar ook geen tekort.

- Uit kistjes: zo'n 15 hulpjes per 100 nieuwe levels.
- Te koop met munten: nog 13 of 14 per 100 levels (zo'n 5450 munten rond level 300 tot 400), als je aan niets anders munten uitgeeft. Het dagcadeau komt daar nog bij.
- Nodig: niets voor wie opnieuw begint, zo'n 10 per 100 levels voor wie enkel bij vlammen een hulpje neemt, en zo'n 37 voor wie er altijd een neemt als het fout loopt.
- Gemeten met de vaste tester (level 201 tot 700, Vegen), zonder en met 1 hulpje: gewoon 72 en 92%, 1 vlam 42 en 72%, 3 vlammen 13 en 60%.
- Besluit van de eigenaar op 28 december 2026: bedragen en prijzen blijven zo. Reken dit opnieuw na als de levels of de grenzen veranderen.

| Betaal je met | Wat |
|---|---|
| Munten | Net 450, Vegen 400, Hussel 350, extra kom 400, extra plek in de rij 250, verder spelen 600 |
| Parels | Het uiterlijk: dieren, potten en achtergronden |

## Hoe een tester moet spelen

**Er is maar één tester: `tools/beestenboel-tester.js`.** Elke meting gebruikt die, ook als je maar één level wilt nakijken. Maak geen eigen versie:
met een andere tester kun je de cijfers niet vergelijken met de grenzen hierboven.

```
node tools/beestenboel-tester.js 1000 358          # 1000 potjes van level 358
node tools/beestenboel-tester.js 300 356:15 358+1  # verdeling 15 van level 356, en level 358 met 1 hulpje (Vegen)
```

**Wat de tester weet: enkel wat een mens op het scherm ziet**

- Hij speelt het echte spel op telefoonformaat (390×780) en tikt enkel op dieren die in beeld zijn.
- Een dier achter een vraagteken is onbekend, tot het wegvliegt.
- Een dier dat nog achter de rij hangt, is ook onbekend. Hij ziet aan de bel dat er nog iets zit, maar niet wat. Hij rekent erop dat het niet past.
- Hangt een dier in een netje samen met een dier dat niet te zien is, dan rekent hij op 2 plekken in de rij.
- Een sleutel telt pas mee als hij te zien is.
- Hij kent de volgorde niet waarin de kommen vragen, en ook niet welke bellen nog komen.
- Let op: `kanTikken()`, `past()` en `nodig()` in de code kennen wel elk dier. Gebruik ze nooit voor een dier dat een mens niet ziet.

**De tester ligt vast (beslist door de eigenaar op 27-12-2026).** Pas hem niet meer aan. Voelen de levels niet goed, draai dan aan de grenzen
bovenaan. Zo blijven alle cijfers met elkaar te vergelijken. Alleen als de spelregels zelf veranderen, of als hij echt iets weet wat een mens niet ziet, mag hij mee.

**Zo speelt hij een potje, stap voor stap** (vaste instellingen, afgesteld op echte potjes van de eigenaar)

Voor het begint: het level start zoals voor een echte speler, met 2 kommen, 5 plekken in de rij en geen gekochte hulp. Hij wacht 4 seconden tot de bellen liggen.
In de helft van de potjes is hij een "vroege opener" (zie stap 4). Daarna herhaalt hij dit voor elke tik:

1. **Kijken.** Welke dieren zijn in beeld en mogen getikt worden? Een dier dat in een open kom past, kost 0 plekken. Een ander dier of een vraagteken kost 1 plek, een netje met een onzichtbaar dier 2. Wat niet meer in de rij kan, valt af.
2. **Nog 1 plek vrij en past er niets?** In de helft van de gevallen wacht hij eerst tot er een dier tevoorschijn komt: hoogstens zo'n 12 seconden.
3. **Kan er niets meer?** Dan wacht hij tot er een dier tevoorschijn komt of tot het venster "De rij is vol!" verschijnt.
   - Met een hulpje: hij gebruikt één keer Vegen en speelt verder.
   - Zonder hulpje: zijn er nog vraagtekens en toont het spel geen venster, dan gokt hij op een willekeurig vraagteken. Fout gegokt of het venster, dan is het potje verloren.
4. **Vroeg een vraagteken?** Is hij een vroege opener en zijn er minstens 3 plekken vrij, dan opent hij in 15 op de 100 tikken een vraagteken dat in beeld is, ook al past er iets anders.
5. **Iets over het hoofd zien.** Bij 1 op de 10 tikken ziet hij niet dat er iets past. Is de rij vol en is er een vraagteken, dan gokt hij daarop. Anders kiest hij uit wat niet past.
6. **Kiezen uit welke dieren?** Past er iets in een kom, dan kiest hij enkel daaruit. Anders uit al de rest.
7. **3 op de 10 tikken zijn willekeurig** binnen die groep.
8. **De andere tikken zijn doordacht.** Hij neemt het dier met de laagste score:
   - past er niets in een kom: +1 voor elk dier in die bel dat nergens past. Vraagtekens en dieren achter de rij tellen mee als "past niet";
   - +0,3 voor elk dier in die bel (liever een bel die bijna leeg is);
   - -0,8 als er een zichtbare sleutel in zit;
   - -0,35 als hetzelfde dier al in de rij ligt;
   - een vraagteken: -50 (eerst openen) met minstens 3 vrije plekken, of met 1 vrije plek als hij geen enkele bel leeg krijgt; anders +50 (liever niet);
   - een beetje toeval: 0 tot 0,3.
9. **Tikken en wachten.** Na elke tik wacht hij kort: de ene helft van de keren een halve seconde, de andere helft bijna niet. Trager tikken veranderde de cijfers bijna niet.

Het potje is gewonnen als alle dieren weg zijn. Verder spelen met munten, een extra kom of een extra plek gebruikt hij nooit.

**Wat hij meet**

- **Lukt:** hoe vaak hij het level uitspeelt, op 100 keer.
- **Rij bijna vol:** na hoeveel van de 100 tikken er hoogstens 1 van de 5 plekken vrij is.
- **Per tiende van het level:** hetzelfde, maar apart voor elk stuk. Zo zie je een zwaar stuk dat het gemiddelde verbergt. Hier is nog geen grens voor afgesproken.
- Aantal potjes: minstens 70 om te beslissen of een level goed is, 300 voor een cijfer dat je aan iemand meldt (5 punten speling), 1000 voor een zeker cijfer (3 punten speling). Met 16 potjes zie je enkel wat er ver naast zit.
- Meet een nieuwe verdeling daarna nog eens apart: wie uit veel verdelingen de beste kiest, heeft soms gewoon geluk gehad.

**Klopt de tester nog?** Zijn de spelregels veranderd, meet dan eerst deze controlelevels:

`node tools/beestenboel-tester.js 300 346:15 347:14 355:11 356:15 356:22 358:4`

| Level en verdeling | Lukt | Rij bijna vol | Zwaarste tiende | Gevoel van de eigenaar |
|---|---|---|---|---|
| 346, verdeling 15 | 96 | 6% | 9% | veel te gemakkelijk |
| 347, verdeling 14 | 90 | 10% | 21% | veel te gemakkelijk |
| 355, verdeling 11 | 72 | 28% | 73% | moeilijk |
| 356, verdeling 15 | 19 | 31% | 97% | te moeilijk, meteen vast |
| 356, verdeling 22 | 61 | 16% | 80% | veel beter |
| 358, verdeling 4 | 68 | 20% | 75% | 3 keer verloren, daarna gelukt |

Krijg je dezelfde cijfers (hoogstens 6 punten verschil), dan meet je op dezelfde manier. Wijken ze meer af, zoek dan eerst waarom en verander nog niets.

**Vergeleken met een echte speler (27-12-2026).** De eigenaar speelde zonder hulpjes en telde hoe vaak het duurde. Eén keer bij 278 was een tikfout.

| Level en verdeling | Tester: lukt | Eigenaar: aantal keer |
|---|---|---|
| 214, verdeling 9 | 71 | 1 |
| 253, verdeling 16 | 51 | 2 |
| 283, verdeling 9 | 86 | 1 |
| 203, verdeling 5 | 59 | 1 |
| 278, verdeling 14 | 71 | 3 |
| 293, verdeling 16 | 82 | 1 |
| 356, verdeling 22 | 61 | 3, later nog eens 1 |
| 358, verdeling 4 | 68 | 4 of 5 |
| Controle achteraf: 217, verdeling 22 | 50 | 1 |
| Controle achteraf: 208, verdeling 13 | 63 | 1 |
| Na het vastzetten: 360, verdeling 7 (3 vlammen) | 19 | 3 |
| Tweede speler: 300 in 17.9 (3 vlammen) | 1 | 1, met 2 keer het scherm draaien |

De tester draait het scherm nooit. Gekanteld zie je andere bellen, dus dat kan een voordeel zijn dat hij niet meet.
De eerste 8 levels dienden om de tester af te stellen, 217 en 208 waren een controle. Twee levels bewijzen weinig: de kans dat allebei in 1 keer lukken, was 3 op 10.

## Meten en bijwerken

Zo doe je het, stap voor stap. Je hebt Node en Playwright nodig.

1. Meet de controlelevels hierboven. Kloppen ze, dan werkt alles zoals het hoort.
2. Laat levels nakijken. Dit verandert nog niets aan het spel:
   `node tools/beestenboel-verzachten.js 101 450 uit.json`
3. Lees de uitvoer. Achter een level dat buiten de grenzen valt, staat de nieuwe verdeling. Staat er BIJNA of NIETS achter, dan past geen enkele verdeling. Geef het level dan wat extra dieren (idee van de eigenaar): `node tools/beestenboel-meer.js meer.json 570 870`. Dat probeert 3, 6, 9 of 12 dieren meer, van de soorten die er al zijn, en geeft zo telkens 24 nieuwe verdelingen. Lukt dat niet, probeer dan andere aantallen, ook minder dieren: `MEER=-1,-2,5 node tools/beestenboel-meer.js ...` (telkens maal 3). Gemakkelijke levels die te zwaar blijven, lukken door ze korter te maken (-5 tot -21). Het aantal staat in `MEER` in het spel. Doe zo'n 12 levels per keer, anders loopt het geheugen vol. Lukt het ook dan niet, kies de beste en noteer het.
4. Zet de nieuwe verdelingen in het spel: `node tools/beestenboel-keus.js uit.json` (en ook `meer.json`)
5. Controleer dat alle 5000 levels uit te spelen zijn: `node tools/beestenboel-levels.js` (nooit met `--kies`: dat maakt alles hierboven ongedaan)
6. Speel een level in de browser uit in beide lay-outs, verhoog de versie en zet het online.

`beestenboel-verzachten.js` speelt eerst 8 of 16 potjes en gaat pas verder als dat nodig is: tot 70 voor een gewoon level, 60 voor een rustlevel en 100 voor vlammen.
Een nieuwe verdeling moet ruim binnen de grenzen vallen en wordt daarna nog eens apart 100 keer gespeeld. Een level heeft 24 mogelijke verdelingen.

De winstkans die `beestenboel-levels.js` zelf berekent, is te hoog: dat script kijkt niet naar wat er echt in beeld is.
Een level waar iemand al in bezig is, verandert niet.
