# Spelregels voor het bouwen

Checklist voor wie een game maakt, verandert of herstelt. Hoe de onderdelen precies werken, staat in [README.md](README.md).
Leer je iets nieuws, zet het er dan bij: één regel, bij het juiste onderdeel.

## Altijd

- [ ] **Raak de regels van een bestaand spel niet aan** als je iets herstelt, versnelt of opruimt. Ook geen omweg: een groter veld of een andere snelheid kan het moeilijker maken. Lijkt een regel zelf fout, vraag het dan eerst.
- [ ] **De mooie lay-out blijft mooi.** Sneller mag, zolang er niets zichtbaar verandert. Vergelijk voor en na per beeldpunt én kijk zelf naar de beelden: een kapot onderdeel kan amper opvallen in de cijfers.
- [ ] Records, levels, munten en aankopen blijven bewaard. Verandert de opslag, lees dan ook de vorige vorm nog in.
- [ ] Oude links blijven werken (`klassiek.html` stuurt door naar de game).
- [ ] Haal weg wat je vervangt. Na een ombouw bleef er in Blokken een hele oude tekenfunctie staan die niemand meer riep.

## Uiterlijk

- [ ] Eén tastbare wereld per spel, met echte materialen, licht en schaduw. Zeeslag is het voorbeeld. Bloemperk is bewust een getekende tuin.
- [ ] Het startpaneel volgt de huisstijl: donkerblauw, Bungee, oranje knop, een tekening uit het spel boven de titel en hoogstens één zin uitleg.
- [ ] Eén spel met twee lay-outs, mooi en klassiek. De regels staan er één keer in, alleen het tekenen is dubbel. Voorbeeld: `beeld` in Vier op een Rij en Blokken.
- [ ] Echte 3D-beelden kun je vooraf laten tekenen en als vellen meegeven. Dat is mooier en tijdens het spelen lichter dan alles live tekenen. Een voorbeeld staat in commit `d8bdbf8`, map `tools/ijskar/`.
- [ ] Komt er in de mooie lay-out iets bij, dan krijgt klassiek een lichte tekening ervan.
- [ ] Verschilt de stijl veel, gebruik dan twee stijlbladen (`stijl-mooi` en `stijl-licht`) en verwijder er meteen één. Een klasse als voorvoegsel verandert welke regel voorgaat.
- [ ] Knoppen bovenaan: pijltje terug en geluid links, het menu helemaal rechts (wens van de eigenaar). Kijk na op 320 breed met een score van vijf cijfers dat de laatste knop in beeld blijft. Oudere spellen met het geluid nog rechts pas aanpassen als de eigenaar het vraagt.

## Uitleg bij iets nieuws

- [ ] Verschijnt er tijdens het spelen voor het eerst iets nieuws (een vijand, een capsule, een bijzonder vakje), leg het dan uit met `SITE_UITLEG`. Het spel staat stil en de uitleg blijft staan tot de speler op **Oké** tikt. Dit geldt voor elk spel, mooi en klassiek.
- [ ] Laat uitleg over iets nieuws nooit vanzelf verdwijnen. Meldingen over het spel zelf ("Combo ×2", een tip) wel: een tip van twee zinnen blijft 6 seconden staan en gaat ook weg bij een tik (wens van de eigenaar).
- [ ] Beweegt alles meteen weer, geef dan `tel:true` mee: na Oké telt het spel af van 3.
- [ ] Een uitleg-kaartje schuift niet: hou de tekst op twee of drie zinnen, anders valt Oké op 320×568 van het scherm. Een lange lijst hoort in een eigen stuk van de handleiding, zonder plaatje.
- [ ] Een testscript zet `SITE_UITLEG.uit=true`, anders blijft het op een kaartje wachten.

## Snelheid

- [ ] Teken wat stilstaat één keer, op een eigen laag. Teken daarna alleen wat verandert, en niets als er niets beweegt.
- [ ] Gebruik `drawImage` op ware grootte en op hele beeldpunten. Geschaald of een half beeldpunt verschoven is 3 tot 13 keer trager. Bewaar gloed en rook vooraf per maat.
- [ ] Schermvullende canvassen kosten het meest. Maak een effectvel niet groter dan nodig en zet het uit als het leeg is.
- [ ] Doe zwaar werk vooraf in stukjes van zo'n 5 ms, terwijl het startscherm openstaat. Beelden in een winkel moeten er staan zodra die opent.
- [ ] Laat de computer geen leeg bord helemaal uitrekenen: Boter, Kaas en Eieren bleef daardoor hangen.
- [ ] Meet voor en na met de processor 6 keer vertraagd, en meet ook het laden. Een extra laag kan het laden net trager maken.
- [ ] Een canvas onthoudt instellingen van eerder tekenwerk, zoals `lineCap`. Neem die mee als je iets naar een eigen laag verhuist.

## Oude toestellen

Klassiek moet ook werken in Chrome 70. Test ook in 75, 77 en 78: die gedragen zich anders dan 70.

- [ ] Geen `?.`, `??` of `inset:`, ook niet in code die beide lay-outs delen.
- [ ] `max()`, `min()` en `clamp()` in css: zet er een gewone regel voor. `max(12px,env(...))` en `gap` in een flexbox vangt `version.js` op.
- [ ] Niet gekend: grid op een `button` (voor 83), `replaceChildren` (voor 86), `Blob.arrayBuffer` (voor 76) en `actualBoundingBoxAscent` (voor 77, zet er een schatting achter met `||`).
- [ ] Kijk het scherm na op 320 breed, ook met veel levens en een hoge score.

## iPhone en aanraken

- [ ] `version.js` houdt aanrakingen tegen, dus in een game schuift niets vanzelf. Een paneel of lijst moet passen of zelf meeschuiven.
- [ ] Test elk paneel ook gekanteld, op 844×390 en 667×375, en op 568×320 in klassiek.
- [ ] Draaien tijdens een potje: alles meet opnieuw. Safari meldt het soms te vroeg; `version.js` stuurt dan een tweede `resize`.
- [ ] Roep `matchMedia` telkens opnieuw aan, of gebruik `innerWidth` en `innerHeight`. Een bewaard antwoord klopt tijdens het draaien niet in Safari.
- [ ] Gaat er een venster open, gebruik dan `SITE_FOCUS(knop, venster)` uit `version.js` en niet `knop.focus()`: een iPhone tekent anders een rand om de knop, ook na een tik.
- [ ] Hou knoppen weg van de veilige randen, en de grens voor gekanteld gelijk in stijl en script.
- [ ] Sleep je iets dat boven de vinger hangt, controleer dan of de onderste rij haalbaar is met de vinger binnen het scherm. Met een muis zie je dat niet: test met `pointerType` `touch`.
- [ ] Versleep je een element in een lijst, verplaats dan de andere eromheen en laat het gesleepte in de pagina staan. Anders kan Safari de vinger kwijtraken.
- [ ] Een tik die een uitglijdende lijst stopt, mag niets kiezen of kopen. En vang een dubbele tik op als elke tik iets koopt (`rem` en `gekocht` in Vuurvliegjes).
- [ ] Pauze of van app wisselen telt nooit als het loslaten van de vinger: gooi een half gebaar gewoon weg.
- [ ] Onthoud je welke vinger iets vasthoudt, laat een nieuwe vinger die plaats dan altijd overnemen en laat alles los bij `touchend` zonder vingers, `blur`, verbergen en een pop-up. Een iPhone kan `pointerup` overslaan; dan zit het stuur vast.
- [ ] Geluid: vraag eerst `SITE_SOUND.on` en maak geluidsknopen per geluid opnieuw. Bewaarde knopen zwijgen na het wisselen van app.
- [ ] Muziek: één `Audio`-speler voor alle nummers, gestart in een tik. Een iPhone negeert `volume`, dus zet de luidheid in het bestand. Voorbeeld: `geluid.js` in Racebaas. Muziek en geluid krijgen elk een schakelaar, en de licentie en maker van elk bestand staan erbij.
- [ ] Scripts van één game delen hun globale namen: zoek een nieuwe naam eerst op in de andere bestanden. Een dubbele naam laat een heel bestand wegvallen.
- [ ] Ook binnen één bestand: een tweede `function` met dezelfde naam vervangt de eerste zonder foutmelding. In Beestenboel zweeg het vuurwerk daardoor (tweemaal `knal`, hersteld in 17.79).

## Afwerking

- [ ] Regel in `GAMES` in `index.html`, met `records` en `recordSoort` als er niveaus zijn. Tegel: JPEG van 320×180, onder 9 KB.
- [ ] `SITE_RECORD` als meer beter is, zodat ook een gestopt potje telt.
- [ ] Handleiding met `SITE_HELP`. Verandert een regel, getal of het uiterlijk, pas dan ook de tekst en de plaatjes aan, voor beide lay-outs.
- [ ] Alles in `localStorage`, dan gaat het vanzelf mee in het reservebestand.
- [ ] Versie verhogen met `tools/bump-version.sh`. Gebruik elk nummer één keer: kreeg een andere wijziging het al, neem dan het volgende, anders blijven telefoons op de oude kopie.

## Testen voor je pusht

- [ ] Speel het spel van start tot einde in de browser, mooi en klassiek, op 390×780 en gekanteld. Geen fouten in de console.
- [ ] Veranderde er iets dat meer spellen delen, zoals `version.js`, open dan alle spellen.
- [ ] Vergelijk oud en nieuw met vast toeval en een vaste klok, zodat beide hetzelfde potje spelen. Vergelijk ook eens oud met oud: kleine verschillen komen soms van de browser zelf.
- [ ] Beestenboel, levels veranderd: draai `node tools/beestenboel-levels.js`. Hoe moeilijk een level mag zijn, staat in `games/beestenboel/STANDAARDEN.md`; hou je daaraan.
- [ ] Meet je hoe moeilijk een spel is met een nagebootste speler, dan mag die nooit meer weten dan een mens ziet (vraagtekens, verborgen dieren, wat nog komt). Hoe dat moet, staat in hetzelfde bestand onder "Hoe een tester moet spelen".
- [ ] Beestenboel, levels veranderd: een speler kan nog midden in het oude level zitten. Test ook: oud level bewaard, openen, en dan ↻. Bewaarde beeldjes horen bij de soorten van dat level (`plaatSleutel`), anders krijgen twee soorten hetzelfde beeld (fout tot 17.4).
- [ ] Beestenboel, keuze van de dieren: ze komen om de beurt (`omDeBeurt`, `B.beurt`), wie het langst niet kwam gaat voor. De keuze reist mee met de stand (`T.wie`): een level waar iemand mee bezig is, moet na een update en na herladen dezelfde dieren houden. ↻ geeft andere dieren.
- [ ] Beestenboel, dieren getekend of veranderd: draai `node tools/beestenboel-lijkt.js <soort>`, zodat er nooit twee gelijkende dieren in een level staan. In een pakket zit enkel het dier zelf (wens van de eigenaar).
- [ ] Beestenboel, dieren die op hun kom wachten (`wachters`) staan enkel voor het oog in of onder de rij: ze tellen nooit mee in `T.rij`, anders verlies je door snel te tikken.
- [ ] Een nagebootste iPhone of oude gsm is geen echte. Zeg erbij wat je niet op een echt toestel kon testen.
- Racebaas: een weg op een vaste afstand naast de baan loopt in een krappe bocht terug op zichzelf (auto's reden er achteruit). Geef zo'n weg een eigen vloeiende lijn, zoals `maakPit` in `circuits.js`, en teken alles wat erbij hoort met diezelfde lijn.
- Racebaas: laat auto's in de pits nooit op elkaar wachten zonder na te rekenen dat er geen kring ontstaat. Speel honderden races na zonder beeld en tel wie blijft staan.
- Racebaas: laat voorwerpen die om de beurt bewegen, elkaar vergelijken op hetzelfde moment (`s0`, `p0` aan het begin van de stap). Anders is de ene al verder dan de andere en rijden ze op elkaar. Meet botsingen op het echte beeld (gedraaide rechthoeken), want in een bocht zegt de afstand langs de baan te weinig.
- Racebaas: beweegt een auto naar links en rechts op een recht stuk, zoek dan eerst in de ideale lijn (`T.L`): ruis in de bochten van de kaart maakt daar kleine zwenkingen. Laat een inhaalpoging altijd aan één kant tot ze voorbij is.
- Telt een handeling van de speler niet mee voor een regel, zeg dat dan vóór de keuze en meteen erna. In Racebaas telde een pitstop met dezelfde soort band niet als verplichte stop, en dat leek een fout.
- Een MutationObserver op `hidden`: zet het kenmerk enkel als het verandert. Ook dezelfde waarde zetten telt als wijziging, en dan blijft hij zichzelf oproepen tot de pagina vastloopt.
- **Iets echts namaken: eerst foto's opzoeken en opmeten.** De eerste 3D-helmen van Racebaas waren uit het hoofd gemaakt en leken er niet op. Zet foto's en je eigen model vanuit dezelfde hoeken naast elkaar voor je iets toont (foto's op Wikimedia Commons: `commons.wikimedia.org/w/thumb.php?f=<bestand>&w=500`).
- **Spiegel nooit een `InstancedMesh` met een negatieve schaal.** three.js toont hem dan binnenstebuiten, en je kijkt erdoorheen (de wielen van Racebaas hadden zo een gat). Draai het voorwerp een halve slag, en bekijk elk 3D-voorwerp van beide kanten van dichtbij.
- **Het eerste beeld mag niet op scripts wachten.** De startfoto van Racebaas werd pas na alle scripts opgevraagd en kwam op een traag net 5 seconden later dan de rest. Zet zo'n foto als achtergrond in de html zelf (klein erin, scherp met `preload`), en laad het lettertype zonder de pagina op te houden. Live 3D: bewaar een foto van het beeld en laat 3D die vloeiend vervangen. Test met een traag net.
- 3D-voorwerpen voor lijsten: verzamel alle stukken per materiaal in één geheel (`Werk` in `games/racebaas/deel.js`), zodat een motor in een tiental keer getekend wordt. Toon in lijsten foto's van het model en enkel het geopende voorwerp live. Klassiek krijgt geen 3D, wel een lichte tekening van hetzelfde ontwerp (wens van de eigenaar).
- Foto's op Wikimedia Commons: de zoekfunctie weigert vlug (te veel vragen). Haal liever de pagina van een categorie op (bv. `Category:2026_Chinese_Grand_Prix`), met een paar seconden tussen elke vraag; daar staan alle bestandsnamen in.
- Racebaas, herhalingen (`hoogtepunten.js`): het beeld wordt teruggezet uit opgenomen getallen. Hangt iets in beeld af van een nieuw veld op een auto, zet dat veld dan in `FILMVELD`; hangt het af van tijd, reken dan met `R.t` en niet met een eigen teller. Anders klopt de herhaling niet.
- Racebaas, iets dat rondvliegt of wegglijdt: laat het volgen uit de tijd sinds het begon (`brokStand`, `ongHoek` in `regels.js`), niet stap voor stap. Dan ziet het er in de race, op pauze en in de herhaling precies hetzelfde uit.
- **Een gevolg heeft altijd een zichtbare oorzaak.** Breekt, valt of ontploft er iets, toon dan ook waardoor, en laat het pas gebeuren op het ogenblik dat het geraakt wordt. De eigenaar vond wielen die zomaar afbraken niet logisch.
- **Een opdruk op een 3D-model (logo, wijzerplaat):** gebruik `alphaTest` in plaats van `transparent`, of een vorm die past (`CircleGeometry`).
  Anders zie je een donker vierkant rond de opdruk.
- **Vlotter maken zonder zichtbaar verschil:** vergelijk oud en nieuw per beeldpunt met vast toeval, en laat tijdens het vergelijken niets uit zichzelf doorlopen (zet `state` stil, wacht op het lettertype), anders zie je verschillen die er niet zijn.
  Geef voorwerpen die elke stap doorrekenen (auto's) meteen al hun velden: komen die er later in wisselende volgorde bij, dan rekent de browser half zo vlug.
- three.js: een doorschijnende vorm met twee kanten (`DoubleSide`) niet in stukken tekenen, dan veranderen de kleuren waar vlakken over elkaar liggen. Gewone vormen mogen wel in stukken, in dezelfde volgorde.
- Natuurkunde met Rapier: verwijder een voorwerp pas na de lus over alle voorwerpen. Wie in die lus nog een verwijderd voorwerp aanraakt, legt het hele spel stil met `unreachable`.
- Liggen voorwerpen in Rapier half in elkaar of in de vloer, zet dan `erp` hoger (.9). Stapelen munten zich op, laat de vloer dan heel licht hellen (een beetje zwaartekracht opzij) en maak ze gladder. Houd er rekening mee dat meldingen al kunnen komen terwijl het beeld nog laadt.
- Geluid van echte dingen (munten, metaal): gebruik opnames, geen berekende tonen (wens van de eigenaar). Laat elke klank natuurlijk uitklinken, verander de toonhoogte hoogstens een paar procent en speel er weinig tegelijk: korte knipsels op andere toonhoogtes klonken voor de eigenaar niet als munten. Echte CC0-opnames vind je op freesound.org. Kijk na of een "opname" er echt een is: op een spectrogram heeft een berekend geluid kaarsrechte lijnen.
- Noem een eigen schakelaar nooit `stop`, `open`, `close`, `name` of `status` op het hoogste niveau: dat zijn ingebouwde functies of velden van `window`, dus `if(stop)` is altijd waar.
- Liggen twee doelen op een kaart dicht bij elkaar (Wetteren en Antwerpen), laat dan het doel winnen dat het dichtst bij de vinger ligt, niet het laatst getekende.
- Batterij: laat een tekenlus bij pauze echt stoppen (nog een tiental beelden, daarna met `setTimeout` tien keer per seconde kijken of het verdergaat) en sla beelden over die sneller komen dan 10,5 ms, anders tekent een scherm van 120 Hz dubbel zoveel. Teken wel opnieuw na kantelen en na terugkomen in de app. Voorbeeld: `aanmeren` in `games/scheldeschipper/spel.js`.
- Laat een speler nooit ongemerkt geld lenen of een schuld aflossen (wens van de eigenaar): zeg wanneer het eigen geld op is, toon bedrag en rente, en laat de speler zelf klikken. Verandert een knop van betekenis (+ wordt Leen), negeer dan een halve seconde lang tikken, anders opent doortikken het venster ongewild.
- Komt er een knop of bord bij op een vol scherm, kijk dan op 390×780, 320×568 en 780×390 in beide versies of het beeld erachter (hier: de boot met haar lading) nog zichtbaar is.
- Geld dat vanzelf binnenkomt, moet je narekenen tegenover zelf spelen: laat een rekenspeler beide manieren uitspelen en vergelijk hoe lang het spel dan duurt.
- Een tabel groeit mee met haar langste woord (bv. een webadres) en valt dan buiten het briefje: laat zo'n cel afbreken en meet bij alle boten of waren of de tekst binnen het papier blijft, ook op 320 breed.
- Pech die toevallig is, voelt snel oneerlijk als ze twee keer na elkaar komt: bouw een pauze in en laat ze op voorhand zien.
- Geluid hoort bij wat je ziet: start het op dezelfde drempel als het beeld (hier `H.tros>.3`), niet pas bij het einde.
- Een hindernis op een willekeurige plek: laat een proefstuurman ze eerst varen en leg ze anders niet.
- Vervang je iets dat al in bewaarde spellen zit (een boot, een ware), houd dan het oude id en verander enkel naam en beeld. Open daarna een spel van de vorige versie.
- Laat een buurschip of ander decor ook echt in beeld komen tijdens de test: een fout daarin zet de hele haven ongemerkt op het lichte beeld.
- Maak je kaarten of andere gegevens opnieuw met een script, bekijk dan het beeld. Een ontbrekend stuk land geeft geen enkele fout in de console.
- Groeit een spel, laat een beginner dan met weinig knoppen starten en laat de rest een voor een vrijkomen, met een korte uitleg en één bord dat zegt wat volgt. Neem in bestaande spellen nooit iets af.
- Komt er iets nieuws vrij, leg dan telkens uit wat het is, wat je eraan hebt en hoe je begint, en zet dezelfde tekst in de handleiding.
- Voorlezen (`SITE_VOORLEES`): lees zin per zin, toon welk stuk gelezen wordt, zet het spelgeluid zachter en zwijg als het venster dichtgaat. Browsers zonder scherm hebben geen stemmen: test met een nagebootste `speechSynthesis`.
- Meer dan zes knoppen op een scherm is te veel. Maak hoogstens vier groepen met tabbladen, zet het dringendste al op de groep, en toon wat nog op slot is grijs met wanneer het vrijkomt.
- Wordt een knop grijs, zeg er dan bij waarom (uitverkocht, vol, te weinig geld) en wat de speler wel kan doen.
- Regel van de eigenaar: alles moet je kunnen vrijspelen, maar pas later. Het begin blijft een heel simpel basisspel. Toon grote, late onderdelen niet eens grijs voor ze vrijkomen.
- Een harde grens ("maar 12 ton te koop") voelt als een fout zodra de speler een groot schip heeft. Test een handelsspel met de kleinste en de grootste boot, en hou het evenwicht met de prijs in plaats van met een lage voorraad.
- Wat een speler samen nodig heeft voor een keuze (prijs hier, prijs daar, opdracht, vertrekken), hoort op een scherm. Tel de schermen en tikken van een gewone beurt na, en haal weg wat op twee plaatsen staat.
- Maak je een nieuwe plek bereikbaar (verder varen, een extra halte), laat dan ook de noodregeling weten hoe je er weer weg raakt. Laat daarna duizenden willekeurige reizen naspelen en tel of er iemand vastloopt.
- Laat het spel geen kant-en-klare beste zet tonen ("koop hier, verkoop daar"). Geef de cijfers per keuze als de speler ernaar vraagt, zodat vergelijken zelf het spel blijft.
- Voeg je iets toe in het midden van een reeks (een boot tussen twee andere), hang wat vrijkomt dan aan een naam en niet aan een rangnummer. Speel het hele spel opnieuw na: een extra tussenstap kan het spel ook korter maken.
