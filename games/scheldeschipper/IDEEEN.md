# Ideeën voor Scheldeschipper

Nog **niet** gebouwd. Bouw ze pas als de eigenaar erom vraagt, en haal ze hier weg als ze klaar zijn.
Deze repo is openbaar: schrijf hier enkel spelideeën, niets persoonlijks.

De volgorde is zo gekozen dat niets twee keer gemaakt moet worden. Ze is een voorstel, net als de ideeën met *(voorstel)*: de eigenaar heeft ze nog niet gekozen. De rest stond al op de planning. Wanneer iets vrijkomt in het spel, staat in [VERLOOP.md](VERLOOP.md).

1. **Havenkantoor.** Eerst, want het zijn bladen met tekst en beelden, en die blijven in 3D gewoon bestaan. Wat erin kan *(voorstel)*:
   - postkaarten: van elke nieuwe haven een kaart met het bekende gebouw, voor aan de muur (klein);
   - vaste klant worden;
   - het weerbericht komt er pas bij met nacht en weer (4): zonder weer valt er niets te melden.
2. **Alles in 3D** (groot, in stappen). Voorstel: geen derde lay-out, maar **klassiek en 3D**. De 3D-versie vervangt de mooie versie scherm per scherm, zodat er nooit drie versies te onderhouden zijn. Lukt 3D niet op een toestel, dan neemt de klassieke versie het over; bij het aanmeren werkt dat al zo. *Komt vrij: meteen te kiezen, want het is een lay-out.*
   - Al in 3D: het aanmeren (`haven3d.js`), en de boten, die in de andere schermen foto's van die 3D-modellen zijn. Nog niet: het havenscherm, de zeekaart en het varen onderweg, en de markt, winkel, werf en kantoren.
   - Stap 1: het havenscherm, met dezelfde haven als bij het aanmeren maar een lagere camera, en de borden bij de gebouwen. Stap 2: onderweg op zee. Stap 3: de winkel, de werf en de markt als ruimte. Prijzen en lijsten blijven leesbare bladen die erover komen.
   - Vlotheid: die haven telt ongeveer 130.000 driehoeken in 30 tot 50 tekenopdrachten, evenveel als nu bij het aanmeren. Meet dit na stap 1 op een echte iPhone, voor de mooie versie verdwijnt. Teken het stilstaande havenscherm minder vaak, dat spaart de batterij.
3. **Eigen kleuren en namen** *(voorstel, klein)*: op de werf kies je de kleur van de romp en de naam op de boeg, voor één schip of voor je hele vloot. `boten3d.js` kan al een andere kleur en naam tekenen; de foto's van de boten in `beeld/` hebben een vaste kleur. Daarom na 2: waar de boot dan echt in 3D staat, is er geen gekleurde foto meer nodig. *Komt vrij: na 20 reizen.*
4. **Nacht en weer in de haven** *(voorstel, middelgroot)*: soms kom je aan in het donker, met verlichte kranen, een vuurtoren en een schijnwerper op je boot. In het noorden kan het sneeuwen. Enkel uitzicht: aanmeren wordt er niet moeilijker door. Na 2, want het havenscherm en het aanmeren delen dan dezelfde haven: één keer maken is genoeg. Hierbij hoort het weerbericht in het havenkantoor. *Komt vrij: na 36 reizen.*
5. **Basishaven in 3D** *(voorstel, groot)*: het havenscherm van 2, met je eigen gebouwen en je boten aan de steiger in je eigen kleuren. Wat je bouwt, zie je verschijnen. *Komt vrij: samen met de basishaven.*
6. **Zelf vissen** met een kotter, op de zee uit stap 2 van 3D. *Komt vrij: na 60 reizen.*
7. **Noodoproep op zee** *(voorstel, middelgroot)*: een schip met motorpech vraagt hulp. Je vaart met een sleepboot en brengt het veilig binnen, voor een beloning. Weigeren kost niets. Op dezelfde zee als het vissen. *Komt vrij: na 75 reizen.*
8. **Zelf laden met de kraan** *(voorstel, groot)*: kisten en containers netjes in het ruim zetten voor een kleine premie. Overslaan mag altijd. *Komt vrij: na 150 reizen, rond het containerschip.*
9. **Boten vergelijken met echte foto's.** Enkel foto's met een vrije licentie. Staat los van de rest en kan er op elk moment tussen. *Komt vrij: na 100 reizen.*

- **Meer verdienen met een basishaven** (idee van de eigenaar): los van de lijst hierboven, want het zijn enkel spelregels en geen tekenwerk; het kan dus op elk moment.
   - Waarom: volgens de meting in `GELD.md` duurt het spel met een basishaven nu iets langer (1347 dagen in het midden) dan zonder (1248). Ze brengt dus minder op dan ze kost.
   - *(voorstel)* Geen belastingen toevoegen: die zijn er nu niet, en korting op iets nieuws voelt niet als winst.
   - *(voorstel)* Minder loon voor de bemanning van boten die je klaarzet: 20 in plaats van 25 procent (`VLOOT.loon`).
   - *(voorstel)* Een paar procent meer voor wat je in je eigen haven verkoopt. Enkel voor waren uit een andere haven, anders koop en verkoop je ter plaatse voor gratis geld (zoals bij `meer` van de roeiboot).
   - Na het bouwen narekenen met `BASIS=1 node balans.js`: met basishaven moet iets sneller gaan dan zonder, niet veel.
