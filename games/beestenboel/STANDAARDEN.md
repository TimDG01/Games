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

Er zijn geen uitzonderingen: ook 356 moet binnen de grenzen vallen (beslist op 27-12-2026). Hoe levels aanvoelden voor de eigenaar, staat bij de controlelevels onderaan.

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

**Hoe hij speelt**

- Past er iets in een kom, dan neemt hij dat. Anders kiest hij een dier dat al in de rij ligt, of een bel die bijna leeg is.
- 1 op de 5 tikken is willekeurig: een mens let niet altijd op.
- Een vraagteken opent hij als er niets past en er nog minstens 3 plekken vrij zijn. Liever niet als de rij voller is.
- Is de rij vol en past er enkel nog iets achter een vraagteken, dan moet hij gokken. Een foute gok is verloren. Mag hij een hulpje gebruiken, dan neemt hij dat in de plaats.
- Is er nog 1 plek vrij en past er niets, dan wacht hij de helft van de keren even: soms komt er een dier tevoorschijn.
- Zonder hulpje: komt het venster "De rij is vol!", dan is het verloren. Met 1 hulpje: hij gebruikt dan één keer Vegen.

**Wat hij meet**

- **Lukt:** hoe vaak hij het level uitspeelt, op 100 keer.
- **Rij bijna vol:** na hoeveel van de 100 tikken er hoogstens 1 van de 5 plekken vrij is.
- **Per tiende van het level:** hetzelfde, maar apart voor elk stuk. Zo zie je een zwaar stuk dat het gemiddelde verbergt. Hier is nog geen grens voor afgesproken.
- Aantal potjes: minstens 70 om te beslissen of een level goed is, 300 voor een cijfer dat je aan iemand meldt (5 punten speling), 1000 voor een zeker cijfer (3 punten speling). Met 16 potjes zie je enkel wat er ver naast zit.
- Meet een nieuwe verdeling daarna nog eens apart: wie uit veel verdelingen de beste kiest, heeft soms gewoon geluk gehad.

**Klopt de tester nog?** Verander je iets aan de tester of aan de spelregels, meet dan eerst deze controlelevels:

`node tools/beestenboel-tester.js 300 346:15 347:14 355:11 356:15 356:22 358:4`

| Level en verdeling | Lukt | Rij bijna vol | Zwaarste tiende | Gevoel van de eigenaar |
|---|---|---|---|---|
| 346, verdeling 15 | 99 | 1% | 3% | veel te gemakkelijk |
| 347, verdeling 14 | 93 | 4% | 12% | veel te gemakkelijk |
| 355, verdeling 11 | 73 | 22% | 54% | moeilijk |
| 356, verdeling 15 | 35 | 24% | 95% | te moeilijk, meteen vast |
| 356, verdeling 22 | 48 | 15% | 81% | veel beter, maar 2 keer opnieuw begonnen |
| 358, verdeling 4 | 79 | 15% | 67% | 3 keer verloren |

Wijken je cijfers meer dan 6 punten af, zoek dan eerst waarom. Past de tester aan, dan moeten deze tabel en de grenzen bovenaan mee.
Voelt een level voor een echte speler anders dan de meting zegt, zoek dan eerst de fout in de tester en verander pas daarna levels.

**Vergeleken met een echte speler (27-12-2026).** De eigenaar speelde 6 levels zonder hulpjes en telde hoe vaak het duurde. Eén keer was een tikfout.

| Level en verdeling | Tester: lukt | Eigenaar: aantal keer |
|---|---|---|
| 214, verdeling 9 | 81 | 1 |
| 253, verdeling 16 | 65 | 2 |
| 283, verdeling 9 | 88 | 1 |
| 203, verdeling 5 | 66 | 1 |
| 278, verdeling 14 | 80 | 3 (1 tikfout) |
| 293, verdeling 16 | 88 | 1 |
| Samen | verwacht: 8 keer | 9 keer |

Dat past goed, maar 6 levels is weinig: een iets slordiger speler past ook nog. 356 en 358 kostten meer pogingen dan verwacht.
Tempo maakt weinig uit: even traag tikken als op de opnames (ongeveer 1 tik per seconde) geeft bijna dezelfde cijfers.
Vraagtekens maken veel uit: wie ze vroeg opent, als de rij nog bijna leeg is, haalt 356 (verdeling 22) 77 op de 100 keer; wie ze lang uitstelt, 7. De tester zit ertussen.

De tester is geen exacte mens. Laat je hem slordiger spelen (1 op de 3 tikken willekeurig), dan lukt 358 nog 66 op de 100 keer en 356 (verdeling 22) nog 32.
De volgorde van gemakkelijk naar moeilijk blijft dezelfde. De grenzen hierboven horen bij 1 op de 5.

## Meten en bijwerken

```
node tools/beestenboel-verzachten.js 1 1000 uit.json   # speelt de levels en zoekt een andere verdeling voor wat buiten de grenzen valt
node tools/beestenboel-keus.js uit.json                # zet die verdelingen in het spel
node tools/beestenboel-levels.js                       # controleert of alle 5000 levels uit te spelen zijn
```

De winstkans die `beestenboel-levels.js` zelf berekent, is te hoog: dat script kijkt niet naar wat er echt in beeld is.
Een level waar iemand al in bezig is, verandert niet.
