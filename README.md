# Games

Kleine browsergames. Open `index.html` voor het overzicht. Bouw of verander je iets, volg dan [SPELREGELS-BOUWEN.md](SPELREGELS-BOUWEN.md).

## Structuur

```
index.html                     landingspagina met alle games
games/<naam>/index.html        één map per game
games/<naam>/klassiek.html     stuurt oude links door naar de game
games/<naam>/handleiding/      plaatjes van de handleiding
version.js                     versie en alles wat de games delen
tools/                         versie verhogen, plaatjes maken, levels nakijken
```

## Een game toevoegen

1. Zet de game in `games/<naam>/index.html`. Een link `../../` (class `home`) brengt je terug naar het overzicht; geef die `position:relative;z-index:5` zodat hij boven de pop-ups blijft.
2. Voeg een regel toe aan de lijst `GAMES` in `index.html` (titel, link, beschrijving, soort, thumbnail, optioneel de `localStorage`-sleutel van het record, en `records` met de sleutel per niveau voor "Mijn records"). Voor elke soort (`tag`) staat er vanzelf een filterknop boven de tegels.
3. Bouw de game als één spel met twee lay-outs, mooi en licht (zie Klassieke modus).

## Versie

Het versienummer staat in `version.js` en wordt onderaan de landingspagina en op het startscherm van elke game getoond.
Verhoog het bij elke wijziging met:

```
tools/bump-version.sh 2.3
```

Dat zet de versie ook in de verwijzing naar `version.js` in elke pagina. Elke pagina kijkt bij het openen of er online
een nieuwere versie staat en laadt die dan meteen, zodat telefoons niet op een oude kopie blijven hangen.
De landingspagina kijkt ook telkens als je terugkomt naar de app. Games doen dat niet, zodat je nooit een potje kwijtraakt.
Een nieuwe game laadt `version.js` dus met `<script src="../../version.js?v=…"></script>`.

`version.js` zet ook dubbeltik-zoom uit, omdat iPhones `user-scalable=no` negeren: een snelle tweede tik annuleert
Safari's zoom en stuurt zelf de klik door, zodat de tik gewoon telt. In de games is ook knijp-zoom geblokkeerd.
In de games houdt `version.js` bovendien elke aanraking tegen, zodat Safari nooit een vergrootglas, selectie of menu
toont bij lang drukken of snel tikken. Pointer-events komen gewoon door; de klik stuurt `version.js` na een korte tik
zelf door, dus knoppen en `click`-handlers blijven werken. Formuliervelden (`input`, `label`, ...) blijven ongemoeid.
Elke pagina die `version.js` laadt, krijgt dat vanzelf.

Geluid: `version.js` zet een knop "Geluid aan/uit" op het start- en eindscherm (`.overlay .panel`) van elke game,
en koppelt elk `<button class="sndbtn">` (het luidsprekertje rechtsboven) zodat je ook tijdens het spelen kunt wisselen.
De toets M wisselt ook. De keuze geldt voor alle games. Laat een nieuwe game in zijn geluidsfunctie eerst
`if(window.SITE_SOUND&&!SITE_SOUND.on)return;` doen.

`version.js` vervangt in de games ook `AudioContext` door een doorgeefluik. iPhones laten het geluid soms dood achter na het
wisselen van app; bij de eerste tik na het terugkomen (en bij het aanzetten van het geluid) komt er dan vanzelf een nieuwe
`AudioContext` onder. Een game mag zijn `ac` dus gewoon bewaren, maar maak geluidsknopen (`createGain` enz.) per geluid
opnieuw: bewaarde knopen horen bij de oude.

Record: is een hogere score beter, zet dan onderaan de game `SITE_RECORD(()=>state!=='start'&&state!=='over'&&['<sleutel>',score]);`.
Dan telt je score ook als je midden in een potje stopt.

## Klassieke modus

De schakelaar "Klassieke modus" op de landingspagina is voor tragere toestellen en staat standaard uit. De keuze staat in `localStorage` als
`games-modus` (`klassiek`) en blijft op het toestel: ze gaat niet mee in het reservebestand. Records, levels en munten zijn gedeeld.

**Elke game is één spel met twee lay-outs.** De game leest `games-modus` zelf en houdt alleen het tekenen dubbel: mooi en licht (vlakke kleuren,
geen schaduwen of texturen, hoogstens 2 beeldpunten per pixel, niet tekenen als er niets verandert). De regels staan er maar één keer in.
In `games/vier-op-een-rij/index.html` en `games/blokken/index.html` (`beeld`) roept het spel enkele functies aan, en elke lay-out vult die op zijn manier in.
In `games/bloemperk/index.html` en `games/flower-power/index.html` kiest `licht` per onderdeel. De oude tegel van een game staat in `KLASSIEK` in `index.html`.
De bestanden `klassiek.html` sturen alleen nog oude links door; een nieuwe game heeft er geen nodig.

In Beestenboel (`licht`) staat al het lichte tekenwerk bij elkaar onder "klassieke modus": eigen dieren (`LICHTVIS`, `lichtHarig`, `lichtVogel`, `lichtVlinder`),
achtergronden (`LICHTPLEK`) en kommen (`lichtKop`). Verandert er iets in beeld buiten de vallende bellen en vliegende dieren om, roep dan `wek()` op, anders wordt het niet getekend.
Een klassieke versie moet ook op oudere browsers werken: geen `?.`, `??` of `inset:`.
Chrome voor 79 kent `max()`, `min()` en `clamp()` niet. `max(12px,env(...))` vangt `version.js` op (`SITE_ZONDERMAX`); zet bij de andere een gewone regel ervoor, of een `@supports not (width:max(1px,2px))`.

In de mooie modus krijgt het speelveld op een gekantelde telefoon de hele hoogte, met de tellers links en de knoppen rechts (`dwars` in 2048, Alien Invasie, Blokken, Breakout, Bubbels, Snake en Stenenregen).
De grens (liggend, hoogstens 480 hoog, minstens 560 breed) staat in de stijl én in het script: hou die gelijk. Raketschild doet bewust niet mee: daar bepaalt de lucht boven de stad hoeveel tijd je hebt.

Past een paneel in de klassieke modus niet op een gekantelde gsm, dan maakt `version.js` het vanzelf compacter (`krap`, `krap2`, `krap3`). Een paneel dat past, blijft onaangeroerd.

De laatste versie van voor de klassieke modus is 13.38, commit `d2aac23`.

## Handleiding

Elke game heeft op het startscherm (en op het pauzescherm, als die er is) een knop "Handleiding". Zet daarvoor onderaan de game
`SITE_HELP([...])`: een lijst met `['Tussenkop']` en `[plaatje, titel, tekst]`, met `'breed'` erachter voor een plaatje over de volle breedte.
`version.js` maakt de knop en het blad. Hou de tekst op het startscherm kort; de uitleg hoort in de handleiding. Verander je een regel, pas dan ook de handleiding aan.
Een game met een eigen lettertype (zoals Bloemperk) zet `--gidskop`, `--gidstekst` en `--gidsdikte` op `:root`.
De plaatjes staan in `games/<naam>/handleiding/` en worden uit de game zelf geknipt, volgens `tools/handleiding-recepten.js`:

```
node tools/handleiding-platen.js <naam>
node tools/handleiding-platen.js --klassiek <naam>   # voor de klassieke modus, in handleiding/klassiek/
```

## Uitleg bij iets nieuws

`SITE_VOORLEES.aan=true` (bovenaan het script van de game) zet een knop **Lees voor** bij de handleiding en de kaartjes, met de Nederlandse stem van het toestel. Zonder zo'n stem blijft de knop weg. Nu enkel aan in Scheldeschipper.

`SITE_UITLEG(['wesp','jager'],klaar,{erbij:'…',tel:true})` in `version.js` toont een kaartje met een knop Oké voor alles uit die lijst wat de speler nog nooit zag, en roept daarna `klaar` aan.
De naam is die van het plaatje in de handleiding: titel en tekst komen daaruit, dus een nieuw element heeft een stuk met een plaatje in `SITE_HELP` nodig.
Geeft het `true` terug, zet het spel dan zelf stil (`state='uitleg'`). In de actiespellen kijkt `nieuws()` elk beeld of er iets nieuws in beeld is.
Wat uitgelegd is, staat per spel in `localStorage` als `uitleg-<naam>`. Beestenboel kijkt bij de start van een level (`nieuwIn`), en het bord bij een lastig level blijft staan tot de speler op Start tikt.

## Flower Power

Flower Power is het eerste Bloemperk (versie 10.0, commit `be5bcc1`): verdeel het hele veld in rechthoeken met elk één getal. Bloemperk kreeg daarna andere regels.
De twee hebben elk hun eigen opslag (`flowerpower-` en `bloemperk-`). De mooie lay-out is spijkerstof met vilten lappen (`maakDoek`, `lapVan`, `vilt`, `knoop`), de klassieke is de vlakke tuin van toen (`bak`, `bed`, `flower`, `sign`). In klassiek staat alles wat stilstaat op een eigen laag (`stilleLaag`), zodat slepen ook op een oude gsm vlot gaat.

## Games ordenen

Na een tik op "Ordenen" op de landingspagina versleep je de tegels, tot je op "Klaar" tikt. Elke filterknop (Alles, Puzzel, ...) heeft een eigen volgorde in
`localStorage` (`games-volgorde`, met de mapnamen); een soort zonder eigen volgorde volgt die van Alles. Een game die er nog niet in staat, komt vooraan.
De volgorde gaat mee in het reservebestand; een bestand zonder volgorde laat de huidige staan. Hernoem je de map van een game, dan verliest die haar plaats.

## Reservebestand

De knop "Spullen opslaan" op de landingspagina bewaart alles wat in `localStorage` staat in één versleuteld bestand
(`mijn-games.games`, altijd dezelfde naam zodat je het kunt vervangen) en zet het ook weer terug. Een nieuwe game gaat vanzelf mee, zolang die in `localStorage` bewaart.
De landingspagina toont hoe lang geleden er bewaard is en herinnert eraan na een week.
Oude bestanden moeten blijven werken: verander `SLEUTEL` en `KOP` in `index.html` niet, en laat een game die zijn
opslag verandert ook de vorige vorm nog inlezen. De sleutel staat in de openbare code, dus het houdt alleen knoeien tegen.

## Beestenboel: feestdagen

De figuurtjes om te verzamelen volgen de datum van het toestel: `feest_()` in `games/beestenboel/index.html` geeft per periode twee
figuurtjes uit `FEESTFIG` (Pasen en carnaval worden berekend). Een feest toevoegen = twee tekeningen in `FEESTFIG` en een regel in `feest_()`.
Na elk tiende level (boven level 100 elk vijfde) komt er dan ook een eigen viering in plaats van confetti: `VIER` zegt per feest welke.
Met Nieuwjaar komt er nog iets bij: wie in een level alle vuurpijlen vond (`allePijlen()`), ziet ze op het einde naar het midden vliegen en ontploffen (`pijlenNaarMidden()`).
Na een 10e of 5e level begint de gewone viering daarna. De pijl is vooraf in 3D getekend: `node tools/beestenboel-vuurpijl.js` maakt `vuurpijl.webp` opnieuw (verhoog dan `?v=` in `haalPijl`).
In klassiek vliegt een getekende pijl recht, met minder vonken, en wordt enkel de achtergrond donker (`zetNacht`): dat houdt het vlot op een oude gsm.
De knallen zijn echte opnames in `klank/`, met makers en licenties in `klank/LICENTIES.txt`.

## Beestenboel: kistjes

Na elk nieuw 10e level staat er een kistje met een hulpje, en gemiddeld na 1 op 8 andere nieuwe levels een verrassingskistje (`kistje()`, met `KISTOM`, `KISTHULP` en
`KISTGELD`). De inhoud staat meteen op de rekening; het openen is alleen om te tonen. De beelden staan in `kist/` (16 beeldjes van dicht naar open), de lichte tekening is `lichtKist()`.
Mijlpalen vervangen dat kistje: elk 100e level een gouden kist (`GOUD`), elk 1000e een diamanten (`DIAMANT`) met een pot uit `UNIEK`. Zo'n pot staat als `uniek:<naam>` in
`B.gekocht` en past bij elk dier. `B.mijl` houdt bij of iemand die al voorbij level 100 was, zijn eenmalige gouden kist al opende.

## Beestenboel: vlot blijven

De mooie lay-out tekent zware dingen maar één keer. Hou je daaraan als je er iets bij tekent:

- Beeldjes van een dier ontstaan pas als ze nodig zijn (`uit`, `lui`). `vooruit()` tekent op rustige momenten de rest, en de dieren van het volgende level (`straks`), zodat een level zonder haperen begint.
- Ook de voorbeelden in de winkel worden zo vooraf getekend (`winkelWerk`).
- Wat stilstaat (plank, kaartjes, rij) staat op een laag via `laag_()`. Hangt het uitzicht van iets nieuws af, zet dat dan in `sl`, anders blijft de oude tekening staan.
- Een bel die helemaal achter de rij zit, wordt overgeslagen.
- Klassiek: dieren en bellen staan op maat en gedraaid klaar (`opMaat`, `belOpMaat`), en de plank met kommen en rij komt van een laag zolang er niets beweegt (`kopStil`). Hangt het uitzicht daar van iets nieuws af, zet dat dan in `kopStand`.

## Beestenboel: levels

De afspraken over moeilijkheid, hulpjes en prijzen staan in `games/beestenboel/STANDAARDEN.md`. Ideeën voor later, zoals nieuwe soorten bellen, staan in `games/beestenboel/IDEEEN.md`.

Elk level ontstaat uit zijn nummer; `LEVELKEUS` in `games/beestenboel/index.html` zegt welke verdeling het werd.
Verander je iets tussen `/*LOGICA*/` en `/*EINDE LOGICA*/`, controleer dan of alle 5000 levels nog uit te spelen zijn:

Een nagebootste gewone speler zonder hulpjes wint eerst bijna altijd en later stilaan minder vaak (`LIJN` in het script); elk 10e level is
pittiger. Vanaf 120 is elk 30e level (`R.boost`) zo gemaakt dat het net niet lukt zonder hulpje, en met één wel.

```
node tools/beestenboel-levels.js           # controleren
node tools/beestenboel-levels.js --kies    # opnieuw kiezen (duurt een kwartier); spelers krijgen dan andere levels
```

Die nagebootste speler kijkt niet naar wat er echt in beeld is en wint daardoor te vaak. Meet daarom altijd met `tools/beestenboel-tester.js`. Welke levels buiten de afgesproken
grenzen vallen, zoekt `tools/beestenboel-verzachten.js` uit; `tools/beestenboel-keus.js` zet de gevonden verdelingen in `LEVELKEUS`. Past er geen, dan zoekt `tools/beestenboel-meer.js` met wat extra dieren (`MEER`). De grenzen, de vaste tester
en alle stappen staan in `games/beestenboel/STANDAARDEN.md`. `--kies` maakt die aanpassingen ongedaan.

### Dierenpakketten

Elke diersoort heeft pakketten (`PAKKET`): basis, extra, extra2 en hun glitterversies, en fel (`EXTRA3`, in de winkel "Fluokatten" enzovoort, zonder glitter), elk apart aan of uit. In een pakket zit enkel dat dier zelf
(bij de vissen mogen er ook zeedieren in). `LIJKT` zegt welke dieren te veel op elkaar lijken om samen in een level te staan.
Teken je een dier bij of verander je er een, meet dat dan opnieuw, per diersoort (beide lay-outs samen):

```
node tools/beestenboel-lijkt.js vlinders
```

## Vuurvliegjes

Een level ontstaat uit zijn nummer (`maakLevel`), dus er is geen laatste level. `NIEUW` zegt vanaf welk level er iets bij komt; geef iets nieuws ook een stuk
met een plaatje in `SITE_HELP` en een regel in `nieuwIn()`, dan komt er vanzelf een kaartje met uitleg.
Het speelveld heeft overal dezelfde oppervlakte in eigen eenheden (`OPP`), zodat staand, gekanteld en een groot scherm even moeilijk zijn.
De regels staan in `stap`, `trek`, `zoekLus` en `sluit`. Verander je daar iets of in `maakLevel`, laat dan een nagebootste speler de levels spelen:

```
node tools/vuurvliegjes-levels.js   # hoe vaak een trage en een vlotte speler winnen, en hoeveel tijd er overblijft
```

Verdiensten per level zitten rond 25 tot 40 munten: 5 plus 5 per ster, lussen vanaf 3 (`sluit`), de ketting (`ket`, hoogstens 6) en het gouden slot (`slot`, 5 seconden na de winst, hoogstens 6).
Level, sterren en munten staan al vast als het slot begint. Na verlies krijgt de volgende poging er seconden bij (`B.pech`).

Beestjes keren bij de rand om (`vlieg`): je moet er altijd met je vinger rond kunnen. Is een potje vol, dan vliegt de rest van die soort weg (`wegwezen`).

Een plek is één schildering (`schilder`, licht: `lichtePlek`), een nachtvlinder een regel in `MOTTEN` (de volgorde telt: het album bewaart het nummer, dus voeg achteraan toe, per zes).

## Snoetjes

Eén dier per kleur, rij en kolom, en dieren raken elkaar niet. De 1500 borden staan als tekst in `LEVELS` (kleur per vakje, dan de kolom van het dier per rij); daarna komen
dezelfde borden terug, gedraaid of gespiegeld (`puzzel`). `volgendeStap` redeneert zoals een speler en gokt nooit: de lamp haalt er haar uitleg uit, en `tools/snoetjes-levels.js` meet er
de moeilijkheid mee. Verander je iets tussen `/*LOGICA*/` en `/*EINDE LOGICA*/`, controleer dan alle borden:

```
node tools/snoetjes-levels.js          # controleren
node tools/snoetjes-levels.js --bij    # levels bijmaken achter de bestaande (`aantal` in SOORT), de bestaande blijven gelijk
node tools/snoetjes-levels.js --maak   # nieuwe borden maken (halve minuut); spelers krijgen dan andere levels
node tools/snoetjes-levels.js --maak-tweelingen   # hetzelfde voor Tweelingen
```

Wijst de lamp rode kruisjes aan omdat er anders geen plaats overblijft (`raakt`), dan zegt `gevolg` per omrand vakje waarom het wegvalt. De cijfers op het bord horen bij de redenen in
het kaartje. Zijn er meer rode kruisjes, dan legt het kaartje het omcirkelde uit (`tips.kies`) en kies je een ander door erop te tikken.

Tweelingen is de tweede versie, met precies twee dieren per kleur, rij en kolom. Ze komt vrij na level 50 van de gewone versie (`VRIJ`, `tweeOpen`; wie al begonnen was, mag verder). De speler kiest dan op het startscherm of in het menu. Ze heeft eigen borden (`LEVELS2`, 800 stuks), een eigen redenering
(`volgendeStap2`), een eigen level (`snoetjes-tweelingen-level`) en een eigen bewaard bord (`B.bezig2`). Munten, dieren en hulpjes zijn gedeeld. `P.d` zegt hoeveel dieren er per groep in moeten,
`P.opl` is de lijst van vakjes waar ze zitten.

Via het level bovenaan of "Levels" op het startscherm speel je een oud level opnieuw (`herhaal`): 1 munt, geen cadeau, en het hoogste level verandert niet. Zo'n bord wordt apart
bewaard (`B.oud`, `B.oud2`), zodat het bord van het verste level (`B.bezig`, `B.bezig2`) blijft staan.

"Terug" (`stapTerug`) werkt met `noteer`: elke stap onthoudt per vakje hoe het voordien was. Zet je ergens nieuw kruisjes of dieren, noteer de stap dan ook. "Opnieuw" is zelf ook een stap.
`B.auto` zet kruisjes vanzelf (`vulAan`), standaard uit: de speler vult ze normaal zelf in.
Na elke 100 nieuwe levels ligt er een groot cadeau klaar (`GROOT`, `toonPakje`); `B.mijl` telt per versie hoeveel je er al kreeg.

Een dier is een functie in `KOP` (vak van 100 bij 100) met een regel in `DIEREN`; `hoed` zegt waar een hoedje komt. Een hoedje staat in `HOED` en `HOEDEN`, een bord in `STIJL`, `tegel`, `grond`,
`LICHTGROND` en `BORDEN`. De tekenhulpjes (`rond`, `bol`, `vacht`) tekenen vanzelf vlak in de klassieke modus. Er wordt alleen getekend als er iets beweegt: roep `wek()` op als je iets verandert.

## Scheldeschipper

Een handelsspel met schepen: kopen, varen, zelf aanmeren, verkopen, een grotere boot kopen. Wordt nog getest: `test: true` in `GAMES`, met het lint "In aanbouw" op beide tegels.

- `kantoor.js`: het havenkantoor, stempels en postkaarten. De postkaarten maak je met `tools/scheldeschipper/tekenen/postkaarten.js` en daarna `postkaarten.py`.
- `data.js`: alle getallen (boten, havens, waren, routes). `GELD.md` zegt waar ze vandaan komen, wat geschat is en welke regels samen horen. Lees dat voor je een prijs verandert.
- `opdrachten.js`: het prikbord met vrachten van klanten (een tegelijk, `KM.S.opdracht`, met in `boot` in welke boot de vracht ligt).
- `prijzen.js`: prijzen van andere havens, de wereldmarkt (bladeren per haven, met de winst per ton) en je bestemming (`KM.bestemming`).
- `stappen.js`: wat er wanneer vrijkomt (`KM.S.open`).
- `hangar.js`: hangars per streek om waren te bewaren (`KM.S.hangar`).
- `basis.js`: de basishaven met de pot en de gebouwen (`KM.S.basis`).
- `rang.js`: rangen van matroos tot grote reder (`KM.S.rang`), een ereteken met een kleine premie.
- `prestige.js`: de rederij verkopen en opnieuw beginnen, met gouden ankers en voordelen (`KM.S.prestige`).
- `vloot.js`: de andere boten van de speler, met kapitein, vaste lijn en kas per boot; `regels.js` roept elke dag `KM.vloot.dag()` op. `stapOver()` wisselt de speler van boot, ook naar een andere haven; `klaarzet()` laat een boot straks alleen mee vertrekken.
- `regels.js`: de regels en het bewaren (`scheldeschipper-spel`, `scheldeschipper-vermogen`). `varen.js`: sturen en botsen. Beide werken zonder beeld, ook in node (`global.window=global`).
- `haven3d.js` en `boten3d.js` (three.js uit de map van Racebaas) tekenen mooi, `haven2d.js` klassiek. `indeling` bij een haven kiest een van de vijf havens in `varen.js`.
- Lading op de boot: `KM.regels.vulling()` zegt hoe vol en waarmee, `boten3d.js` en `haven2d.js` tekenen het, en `beeld/vol-*` zijn de foto's voor het havenscherm. Nieuwe boot of laadsoort: ook die foto's maken.
- Havens: elke haven heeft een eigen vaarweg (`INDELING` in `varen.js`) en een bekend bouwwerk (`BAKEN` in `haven3d.js` en `haven2d.js`), gekozen in `data.js`. Nieuwe haven of vaarweg: laat eerst een stuurman alle boten erin varen, met alle maten, en kijk of ze zonder klappen kunnen aanmeren.
- Bank: kopen gebruikt enkel eigen geld. Lenen gebeurt pas na een klik (`leenKoop` op de markt, `SC.leen` elders) en terugbetalen doet de speler zelf.
- `onderdelen.js` bouwt knoppen, telegraaf, roer en zeekaart (`KM.ui`), met `stijl.css` of `stijl-licht.css`. `schermen.js`: de schermen aan wal. `spel.js`: opstart, menu en geluid.
- De boten in `beeld/` zijn foto's van de 3D-modellen: verander je een model, maak die dan opnieuw.
- Wetteren is de start. Het is er ondiep (2,5 m): enkel de vier kleinste boten komen er.
- Testscripts staan in `tools/scheldeschipper/`, met uitleg in `LEESMIJ.md` daar: tests in de browser, een stuurman die overal aanmeert en een speler die de balans meet. De map `tekenen/` daarin maakt de beelden, de kaart en de routes, met stappen voor een nieuwe boot of haven.

## Rinkelburcht

Een muntenschuiver in de stijl van Coin Dozer, met eigen naam en tekeningen. Ze wordt nog getest: `test: true` in `GAMES` zet ze onderaan. Is ze goedgekeurd, haal dat dan weg, samen met het lint "In aanbouw" op beide tegels (de gewone in `GAMES`, de klassieke in `KLASSIEK`).

- `schuif.js`: de regels, de natuurkunde (Rapier, `lib/`, versie 0.11.2: nieuwere versies werken niet in Chrome 70) en het bewaren (`rinkelburcht-spel`, `rinkelburcht-level`). Tekent niets en meldt alles via `meld(naam, gegevens)`.
- `mooi.js` (3D, three.js uit de map van Racebaas) en `licht.js` (klassiek) tekenen hetzelfde spel en hebben dezelfde functies. De camera staat in `STAND` in `index.html`, voor beide.
- `thema.js`: thema's, met kleuren, wandpatroon en landschap. `tekenen.js`: de munten. Een thema erbij is een regel in `LIJST` en een functie in `PLEK`.
- `prijzen.js`: de 48 beestjes en dingen in 3D (de vlinders en vissen volgen de soorten en kleuren van Beestenboel); `REEKS` in `schuif.js` zegt welke bij elkaar horen, `PER` hoeveel er in een reeks zitten. De opslag bewaart hun plaats in die lijst: verandert `PER`, zet dan in `S.lees` de oude stand om, zoals daar voor 4 naar 6 gebeurt. Draai na een wijziging `node tools/rinkelburcht-platen.js`, dat maakt `prijzen.webp`.
- Aanvullen stopt bij `maxMunten` (40, hoger via de reeks Jungle en `bak` in de winkel); wat je wint, mag erboven. Boosts zitten in `B.boost`, de dagbeloning in `S.dag` (één gemiste dag mag, na twee begin je opnieuw).
- In de winkel betaal je met kroontjes (`B.kronen`), niet met munten, zodat kopen je nooit zonder munten zet.
- Geluiden zijn opnames, met licenties in `klank/LICENTIES.txt`.

Verander je maten, kansen of beloningen, speel dan na hoeveel een speler terugkrijgt (rond 110 tot 125% in de eerste tien levels):

```
node tools/rinkelburcht-balans.js 400 1
```

## Racebaas

Racemanager op de echte circuits van de Formule 1-kalender van 2027. De 11 teams en 22 rijders van 2027 staan er enkel met hun naam in; gebruik geen echte logo's of beschilderingen. De verzonnen rijders van vroeger zijn invallers.
De game wordt nog getest: `test: true` in `GAMES` (`index.html`) zet ze onderaan. Haal dat weg als ze goedgekeurd is.
Ze heeft eigen scripts, die `tools/bump-version.sh` samen van versie laat veranderen:

- `circuitlijnen.js`: de lijnen van de circuits, gemaakt met `tools/racebaas-circuits.js` uit https://github.com/bacinger/f1-circuits (MIT). Niet met de hand aanpassen.
- `circuits.js`: per circuit de klasse waarin het opengaat, regen, slijtage, banden, sfeer en water. `regels.js`: de race zelf, zonder tekenwerk.
- `spullen.js`: onderdelen, batterijfuncties, rijders, prijzen, koffers, startauto's en startbudget, training, en bewaren (`racebaas-spel`, `racebaas-klasse`).
- `team.js`: een team maken, je twee auto's bekijken en rijders trainen. De naam van het team kiest de speler zelf: zet hem met `textContent` of door `esc()`, nooit rechtstreeks als html.
- `tekenen.js`: auto, helmen, onderdelen. `baan.js`: het circuit en de omgeving. `race.js`: het racescherm. `paddock.js`: de schermen tussen de races.
- `drie.js`: het 3D-racebeeld, `showroom.js`: je auto in 3D, `verf.js`: het kleurenscherm (`B.lak` bij een nieuw team, `B.schets` en na aankoop `B.eigen` in de garage). `helm.js`: de helmen in 3D; `helmen.webp` zijn foto's daarvan voor de lijsten. Draai `node tools/racebaas-helmen.js` na een wijziging aan `helm.js` of `RIJDERS` (ook aan de volgorde).
- `helmkeuze.js`: een eigen helm voor een rijder kleuren, kopen en doorgeven (`B.helmen`, zie `spullen.js`).
- `deel.js`: alle onderdelen, banden en koffers in 3D; `delen.webp` en `banden.webp` zijn foto's daarvan voor de lijsten. Draai `node tools/racebaas-delen.js` na een wijziging aan `deel.js` of `DELEN` (ook aan de volgorde). Klassiek tekent dezelfde ontwerpen licht na in `tekenDeel` (`tekenen.js`), zonder 3D. De boosts staan er ook in: `node tools/racebaas-delen.js boosts` maakt enkel `boosts.webp` (na een wijziging aan `BOOST` of aan `BOOSTS`, ook aan de volgorde).
- `geluid.js`: geluiden (WebAudio) en muziek (één `Audio`-speler). De bestanden staan in `klank/`, met makers en licenties in `klank/LICENTIES.txt`. Kevin MacLeod en WebbFilmsUK moeten in het menu vermeld blijven (`toonMakers`).
- `VERDER-BOUWEN.txt`: hoe alles samenhangt, wat de eigenaar wil en wat nog moet. Hou het bij.
- `feest.js`: het podium na een race bij de eerste drie, met rijders in 3D (`Feest.rijder`, houdingen in `houding`). Tikken slaat over. Klassiek krijgt een lichte tekening (`plat`).
- `pitteam.js`: het scherm om je pitteam te trainen (`B.pit`, regels in `spullen.js` en `PLOEGK` in `regels.js`).
- `herstel.js`: schade na een ongeluk en het herstellen ervan (`B.stuk` in `spullen.js`). De ongelukken zelf staan in `regels.js` (`ONGELUK`, `SCHADETRAAG`); nameten met `node tools/racebaas-balans.js schade`.
- `sponsor.js`: sponsors met een doel en een bonus (`SPONSORS`, `B.sponsor` en `telSponsor` in `spullen.js`), met hun logo's (`SPONSORBEELD`). Wat ze maken staat in 3D in `deel.js` (`SPON`); `node tools/racebaas-delen.js sponsors` maakt `sponsors.webp`. Enkel verzonnen merken.
- `teampagina.js`: de teampagina op het tabblad Kampioen. De bekers staan in `deel.js` (`beker`) en `PRIJZEN` in `tekenen.js`; `node tools/racebaas-delen.js prijzen` maakt `prijzen.webp`.

Verander je regels, prijzen of eigenschappen, draai dan `node tools/racebaas-balans.js` (speelt loopbanen na van een zwakke, een gewone en een goede speler).
Streefcijfers: een gewone speler doet 1,5 tot 3 seizoenen over een klasse, een goede speler 1 tot 1,7, een zwakke hoogstens 4 (dan is er de wildcard). Een race kost nooit munten. Klasse 20 is de laatste (`TOPKLASSE`): daar past de tegenstand zich aan (`B.top`) en wint een gewone speler zo'n 4 op 10 titels. Een gewone speler komt er na zo'n 170 tot 200 races en kan vanaf klasse 12 (na zo'n 75 races) naar prestige. `TRAAG` in `regels.js` bepaalt hoe lang een race duurt. De regenbanden (`NATVERLIES`) zijn zo afgesteld dat de intermediair wint op een vochtige baan en de wet in een stortbui.
