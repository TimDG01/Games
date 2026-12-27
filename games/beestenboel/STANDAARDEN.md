# Beestenboel: onze standaarden

Hier staat wat afgesproken is over hoe moeilijk de levels zijn en wat je verdient. Verander je iets aan de levels, de regels,
de hulpjes of de prijzen, controleer dan of dit nog klopt. Wijzig een standaard alleen als de eigenaar dat vraagt, en pas dan dit bestand aan.

## Hoe moeilijk een level mag zijn

Zo vaak wint de nagebootste speler op 100 keer, gemeten in het echte spel (390×780). Die speler mag nooit meer weten dan een mens:
wat achter een vraagteken zit, ziet ze niet.

| Soort level | Zonder hulpje | Met 1 hulpje |
|---|---|---|
| Gewoon, ook met vraagtekens | 70 tot 90 | bijna altijd |
| Rustlevel: net na 3 vlammen (121, 151, 181...) en na elk 100e level (101, 201, 301...) | ongeveer 95 | bijna altijd |
| 1 vlam: elk 10e level | 45 tot 75 | bijna altijd |
| 3 vlammen: elk 30e level vanaf 120 | hoogstens 35 | minstens 70 |

- Een rustlevel is een beloning na een zwaar stuk: kort en vlot. Na 1 vlam komt er geen rustlevel, anders worden het er te veel.
- Gewone levels: na 8 tot 20 op de 100 tikken is de rij bijna vol (hoogstens 1 plek vrij). Dat bepaalt vooral hoe zwaar een level voelt: onder 5 gaat het vanzelf, boven 20 is het te zwaar.
- Een gewoon level dat zwaarder is dan een level met een vlam, is fout: daar waarschuwt niets voor.
- De ene keer valt een meting iets hoger of lager uit; een paar procent ernaast is geen fout.
- Levels die op 1 of 6 eindigen, zijn korter. Behalve de rustlevels volgen ze vanaf 101 dezelfde grenzen als een gewoon level.
- 2 vlammen bestaat niet.

### Ter vergelijking: hoe levels aanvoelden voor de eigenaar

| Level (verdeling) | Lukt | Rij bijna vol | Gevoel |
|---|---|---|---|
| 346 en 347 (17.2: 15 en 14) | 99 en 96 | 1 en 4% | veel te gemakkelijk |
| 355 (17.2: 11) | 77 | 24% | moeilijk |
| 356 (17.2: 15) | 40 | 22% | te moeilijk, meteen vast |
| 356 (17.3: 22) | 50 | 15% | goed; blijft zo |

## Een verborgen dier dat 'toevallig' tevoorschijn komt

Het dier dat je nodig hebt, komt traag met een randje onder de rij uit, alsof je geluk hebt. Dat gebeurt:

- als de rij vol is en enkel een verborgen dier past;
- als er nog 1 plek vrij is, niets in beeld in een kom past en je met één tik geen bel leeg krijgt. De laatste plek vullen lijkt dan zinloos.

De winstkans verandert er niet door (gemeten in 17.8).

## De eerste 100 levels

| Levels | Afspraak |
|---|---|
| 1 tot 50 | Gemakkelijk: je leert het spel nog. Nooit moeilijker maken. |
| 51 tot 100 | Overgang: het wordt stilaan moeilijker. Alleen verzachten wat minder dan 60 op de 100 keer lukt. |
| vanaf 101 | De tabel hierboven. |

## Wanneer iets nieuws komt

Vraagteken vanaf 17, slot en sleutel 30, tape 75, glitterbel 151, netje 250, kooitje 403, dichte bal 602.
Bij iets nieuws hoort een uitleg met een knop. Hoogstens 1 op de 3 bellen is dicht en hoogstens 5% van de dieren zit achter een vraagteken.

## Hulpjes in evenwicht

De moeilijkheid en de hulpjes die je krijgt, moeten bij elkaar passen: geen overvloed, maar ook geen tekort.

- Uit kistjes: zo'n 15 hulpjes per 100 nieuwe levels.
- Te koop met munten: nog zo'n 11 per 100 levels, als je aan niets anders munten uitgeeft.
- Nodig: zo'n 24 per 100 levels. Reken dit opnieuw na als de levels veranderen. Samen mogen de kistjes en de munten er maar weinig boven zitten.

| Betaal je met | Wat |
|---|---|
| Munten | Net 450, Vegen 400, Hussel 350, extra kom 400, extra plek in de rij 250, verder spelen 600 |
| Parels | Het uiterlijk: dieren, potten en achtergronden |

## Hoe een tester moet spelen

Alle cijfers hierboven gelden alleen voor een tester die speelt zoals een mens. Speelt hij slimmer, dan lijken levels gemakkelijker dan ze zijn:
met een tester die de vraagtekens kende, leek de oude 356 op 72 te zitten, terwijl het er 40 waren.

**Wat de tester mag weten**

- Hij speelt in het echte spel op telefoonformaat, en tikt enkel op wat een mens op dat moment op het scherm ziet (`ziet()`). Een dier achter de rij bestaat niet voor hem.
- Hij weet nooit welk dier achter een vraagteken zit. Let op: `kanTikken()`, `past()` en `nodig()` geven in de code wel het echte dier. Gebruik ze dus niet zomaar voor plekken uit `b.q`.
- Hij kent de volgorde niet waarin de kommen vragen, en ook niet welke bellen nog komen.

**Hoe hij speelt**

- Past er iets in een kom, dan neemt hij dat. Anders kiest hij een dier dat al in de rij ligt, of een bel die bijna leeg is.
- 1 op de 5 tikken is willekeurig: een mens let niet altijd op.
- Een vraagteken opent hij als er niets past en er nog minstens 3 plekken vrij zijn. Liever niet als de rij voller is.
- Is de rij vol en past er enkel nog iets achter een vraagteken, dan moet hij gokken. Een foute gok is verloren. Mag hij een hulpje gebruiken, dan neemt hij dat in de plaats.
- Is er nog 1 plek vrij en past er niets, dan wacht hij de helft van de keren even: soms komt er een dier tevoorschijn.
- Zonder hulpje: komt het venster "De rij is vol!", dan is het verloren. Met 1 hulpje: hij gebruikt dan één keer Vegen.

**Wat er gemeten wordt**

- **Lukt:** hoe vaak hij het level uitspeelt, op 100 keer.
- **Rij bijna vol:** na hoeveel van de 100 tikken er hoogstens 1 van de 5 plekken vrij is.
- Speel een level minstens 70 keer voor je beslist dat het goed is. Met 16 potjes zie je enkel wat er ver naast zit.
- Meet een nieuwe verdeling daarna nog eens apart: wie uit veel verdelingen de beste kiest, heeft soms gewoon geluk gehad.

**Klopt de tester nog?** Verander je iets aan het spel of aan de tester, meet dan eerst de levels uit de tabel "hoe levels aanvoelden". Komen die cijfers
niet meer uit, of voelt een level voor een echte speler anders dan de meting zegt, zoek dan eerst de fout in de tester en verander pas daarna levels.

## Meten en bijwerken

De tester zelf is de functie `speel` in `tools/beestenboel-verzachten.js`.

```
node tools/beestenboel-verzachten.js 1 1000 uit.json   # speelt de levels en zoekt een andere verdeling voor wat buiten de grenzen valt
node tools/beestenboel-keus.js uit.json                # zet die verdelingen in het spel
node tools/beestenboel-levels.js                       # controleert of alle 5000 levels uit te spelen zijn
```

De winstkans die `beestenboel-levels.js` zelf berekent, is te hoog: dat script kijkt niet naar wat er echt in beeld is.
Een level waar iemand al in bezig is, verandert niet.
