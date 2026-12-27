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

| Level | Lukt | Rij bijna vol | Gevoel |
|---|---|---|---|
| 346 en 347 (17.2) | 99 en 96 | 1 en 4% | veel te gemakkelijk |
| 355 (17.2) | 77 | 24% | moeilijk |
| 356 (17.2) | 40 | 22% | te moeilijk, meteen vast |
| 356 (17.3) | 50 | 15% | goed; blijft zo |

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

## Meten en bijwerken

```
node tools/beestenboel-verzachten.js 1 1000 uit.json   # speelt de levels en zoekt een andere verdeling voor wat buiten de grenzen valt
node tools/beestenboel-keus.js uit.json                # zet die verdelingen in het spel
node tools/beestenboel-levels.js                       # controleert of alle 5000 levels uit te spelen zijn
```

De winstkans die `beestenboel-levels.js` zelf berekent, is te hoog: dat script kijkt niet naar wat er echt in beeld is.
Een level waar iemand al in bezig is, verandert niet.
