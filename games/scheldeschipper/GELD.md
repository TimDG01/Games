# Scheldeschipper: het geld

Alle getallen staan in `data.js`. Koers: 1 € = 1,0704 $ ([Banca d'Italia, 18-12-2026](https://www.bancaditalia.it/compiti/operazioni-cambi/cambio/cambi_rif_20261218)) en 10,6955 NOK ([ECB, 8-12-2026](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-nok.nl.html)).

## Afspraken met regels.js

Alle zes staan al in `regels.js`; verander ze niet los van `data.js`.

1. **Afstand en route: gebruik `KM.data.weg(a,b,type)`.** Geeft `{nm,route,rivier}` of `null` (kan niet). Lees `AFSTAND` en `ROUTE` niet rechtstreeks: **Duisburg ligt aan de Rijn en staat daar niet in**, dus `AFSTAND[..]||0` zou een gratis reis van 0 mijl geven. Boten met `rivier:true` nemen vanzelf de kortere weg over het kanaal. Het binnenschip (`enkelRivier`) komt enkel in Antwerpen, Rotterdam en Duisburg. `null` = haven grijs op de kaart.
2. **Winkel.** Een boot met `enkelRivier` is enkel te koop in Antwerpen, Rotterdam en Duisburg. Anders koopt iemand in Napels een boot die nergens heen kan. De test op diepgang blijft.
3. **Voorraad.** De hoeveelheid bepaalt de prijs: veel is goedkoop, schaars is duur (model van de eigenaar). `ligtEr(h,w)` en `prijs(h,w)` volgen uit hetzelfde getal per dag; een tekort is een haven die bijna leeg is. De koopprijs blijft vast tijdens een bezoek. Zie "Voorraad en grote partijen".
4. **Roeiboot verkoopt aan winkels.** `boot.meer` (1,25): lading uit een andere haven brengt dat keer de prijs op. Onthoud bij elke partij in het ruim in welke haven ze gekocht is; in diezelfde haven geldt `meer` niet, anders is kopen en meteen verkopen gratis geld. Toon het: "Je verkoopt rechtstreeks aan cafés: +25%".
5. **De bank** (`D.BANK`), één getal: `S.lening`. Regels van de eigenaar sinds 19.28:
   - je leent hoogstens de inruilwaarde van al je boten samen (`pand()`); lading telt niet mee. Enkel met de roeiboot alleen (`starter()`) blijft het zoals vroeger: `0,8 × ladingWaarde + 0,3 × ruilwaarde`.
   - is de schuld groter (rente, schade), dan krijg je `respijt` reizen (`S.maning`). Daarna haalt de bank het verschil uit je geld, of neemt ze één boot uit je vloot aan nieuwprijs min schade. Nooit de boot waar je zelf mee vaart. Oude spellen met een te hoge lening krijgen hetzelfde respijt.
   - een boot verkopen: dekken de overige boten je lening niet, dan gaat het verschil meteen naar de bank (`vloot.naarBank`), en het briefje zegt dat vooraf.
   - nagerekend (16 spellen): met vloot en opdrachten klaar na 1119/1234/1328 dagen (ervoor 1072/1171/1267).
   - eerst eigen geld, de rest komt bij `lening`. Tanken, herstellen en de sleepboot mogen ook uit de ruimte.
   - lenen gebeurt nooit ongemerkt (wens van de eigenaar): `koop` gebruikt enkel eigen geld, tenzij je `leen` meegeeft. Op de markt wordt de + dan een knop Leen met een briefje; tanken, herstellen en uitvaren vragen het via `SC.leen`, de sleepboot zegt het in zijn eigen briefje;
   - verkoop lost niet vanzelf af: de speler betaalt zelf terug bij de bank (`betaalTerug`, wens van de eigenaar). Geld en een lening kunnen dus samen bestaan. Zit de lening boven de grens, dan leent de bank niets bij, maar je eigen geld mag je wel uitgeven. Elke dag: `lening × 1,0002` (ongeveer 7,5% per jaar).
   - vermogen = geld + boot + lading − lening. Een nieuwe boot kopen: `geld − lening ≥ bijbetalen`.
   - nooit vast: zolang er ruimte is, kan je tanken. De noodregeling `nood()` blijft voor de rest; tel daar de ruimte mee.
6. De werf rekent sinds 19.21 met `D.WERF` (zie "De werf"); `herstelDeel` bestaat niet meer.
7. **Kg of ton** (wens van de eigenaar, 19.46): zodra een boot in de vloot 3 ton of meer laadt, staat alles per ton, ook aan boord van een kleine boot. Met enkel kleine boten blijft het kg. Gebruik altijd `klein()`, `hoeveel()` en `aantal()`, nooit zelf omrekenen.


## Formules

- Prijs vandaag = `ware.prijs × haven.factor × dagkoers`.
- Dagkoers: elke dag 12% terug naar 1, plus toeval van 0,45 × `schommel` (regels.js). De gewone afwijking is daardoor ongeveer `schommel`.
- Brandstof (ton) = `zeemijl / (knopen × 24) × verbruik`; kost = ton × `BRANDSTOF` × `haven.brandstof`.
- Ruilwaarde = `0,7 × prijs − herstelkost`. Geschat.

### De werf
Wens van de eigenaar (19.21): een bon met echte werkuren in plaats van een vast deel van de prijs van de boot. `K.werfbon` telt op:
- werkuren maal € 83, het gemiddelde uurtarief voor botenbouw in Duitsland in 2026, zonder btw ([rondvraag bij 81 bedrijven](https://www.yacht.de/en/yachts/cruising-yachts/2026-shipyard-survey-how-much-do-repairs-and-servicing-cost-in-the-boatbuilding-industry/): € 82,59). Een Belgisch cijfer is niet gevonden. Er is altijd een minimum: 1 uur voor de werksloep, 2 voor de vrachtboot, tot 120 voor het megacontainerschip;
- bij de roeiboot zijn de uren gratis: je herstelt zelf (wens van de eigenaar). Het materiaal betaal je wel;
- materiaal per procent schade, en vanaf de vrachtboot een vast bedrag om de boot droog te zetten.

Uren, materiaal en dok per boot zijn geschat. De grote schepen zijn zo gezet dat alles herstellen (van 100 naar 0 procent) uitkomt bij een grote droogdokbeurt: [1,5 tot 4,5 miljoen dollar voor een bulkschip](https://oithamarine.com/the-economics-of-dry-docking-a-bulk-carrier-cost-benefits-and-financial-consideration-2026/), [1,5 tot 2,8 miljoen dollar voor een containerschip van 3.500 tot 6.500 TEU](https://trident-maritime.com/en/news/blog/container-ship-management-from-feeder-to-ulcv-operations.html) (enkel de vijfjaarlijkse keuring, zonder schade). In het spel: bulk € 3,1 miljoen, container € 3,5 miljoen. Voor het megacontainerschip (€ 11 miljoen) en de kleinere zeeschepen is geen bron gevonden.
Nagerekend (24 spellen): evenveel reizen per boot als voordien, op hoogstens één na.
- Sleepboot = `SLEEPBOOT(lengte)`: [Rotterdam 2025, Boluda](https://portofrotterdam.com/sites/default/files/2025-01/port-tariffs-2025-third-parties.pdf), gebied Rotterdam, per sleepboot. Tot 139 m 1 sleepboot, tot 300 m 2, daarboven 3 (aantal geschat). Onder 60 m: € 25 of € 150, geschat.
- Start: € 1.500, Wetteren, roeiboot (keuze van de eigenaar en spelkeuze).

## Boten

Winst en reizen komen uit de nagespeelde reizen van 19.00, behalve bij de vrachtboot (19.09). Sindsdien kwamen er opdrachten en waren bij; de nieuwste cijfers staan bij Balans.
De vrachtboot verving in 19.09 de garnalenkotter (wens van de eigenaar: een vissersboot vervoert geen koffie). Prijs, ruim, maten en snelheid bleven gelijk voor de balans. Voor een zeewaardig vrachtbootje van deze maat is geen openbare prijs gevonden, dus alles is geschat en de winkel zegt dat ook. Het id in de code blijft `visser`, zodat bewaarde spellen werken.

| boot | prijs | lading (t) | kn | diep (m) | laadt | winst/reis | reizen tot de volgende | geschat |
|---|---|---|---|---|---|---|---|---|
| [Roeiboot met motor](https://www.boat24.com/en/smallboats/marine/marine-12r/detail/504194/) ([2](https://awn.de/en/products/honda-aussenborder-bf-5-dh-shnu)) | € 3.999 | 0,3 | 5 | 0,3 | stuk | € 1.575 | 11 | lading, knopen, tank, verbruik, B, diep |
| [Werksloep](https://www.marktplaats.nl/v/watersport-en-boten/sloepen/m2424554485-reddingssloep-met-volvo-penta-md2b) ([2](https://hamble.boatshed.com/steel_work_boat-boat-346031.html)) | € 19.950 | 2,5 | 6 | 0,6 | stuk | € 6.680 | 10 | lading, tank, verbruik |
| Vrachtboot | € 79.500 | 14 | 7 | 1,4 | stuk, koel, vis | € 47.181 | 12 | alles |
| [Spits](https://www.boat24.com/uk/powerboats/spits-3897-cvo-rijn/detail/529550/) | € 95.000 | 340 | 6 | 2,4 | bulk, stuk (enkel rivier) | € 72.123 | 8 | lading, knopen, tank, verbruik |
| [Kustvaarder](https://shipselector.com/offers/sale/cargo-ship/general-cargo/17081-for-sale-general-cargo-vessel-laila-i-ice-class-e1-european-built) | € 600.000 | 2.100 | 8 | 4,5 | stuk, bulk | € 126.115 | 16 | diep, tank, verbruik |
| [Binnenschip](https://gallemakelaars.nl/scheepsaanbod/vrachtschip) | € 2.375.000 | 3.103 | 8 | 3,5 | bulk, stuk | € 224.018 | 18 | B, diep, knopen, tank, verbruik |
| [Koelschip](https://shipselector.com/offers/sale/cargo-ship/reefer/16574-2017-built-2000-dwt-refrigerated-cargo-vessel-reefer-ship) | € 5.503.000 | 2.000 | 12 | 5 | koel, vis | € 1.113.232 | 18 | diep, knopen, tank, verbruik |
| [Feeder](https://www.hellenicshippingnews.com/wp-content/uploads/2026/07/Market-Report-Week-28-2.pdf) | € 16.800.000 | 12.000 | 16 | 8,5 | stuk | € 3.201.022 | 7 | lading, knopen, tank, verbruik, L, B, diep |
| [Bulkschip](https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf) ([2](https://www.balticexchange.com/content/dam/balticexchange/consumer/data-services-/historicalcircular_docs/BHSI_38_benchmarkvessel+routes_4917.pdf)) | € 23.356.000 | 38.000 | 14 | 10,5 | bulk, staal, hout | € 1.264.001 | 20 | tank |
| [Containerschip](https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf) ([2](https://man-es.com/docs/default-source/document-sync/propulsion-of-2-200---3-000-teu-container-vessels-eng.pdf)) | € 42.040.000 | 30.000 | 19 | 11,5 | stuk, koel | € 1.262.378 | 17 | lading, tank |
| [Tanker](https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf) | € 50.448.000 | 51.000 | 14 | 12 | vloeibaar | € 3.745.276 | 25 | diep, knopen, tank, verbruik |
| [Grote olietanker (Aframax)](https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf) | € 75.700.000 | 115.000 | 14 | 14,5 | vloeibaar | € 18.195.339 | 4 | L, B, diep, knopen, tank, verbruik |
| Gastanker (bron: zie onder) | € 121.420.000 | 72.000 | 19 | 12 | gas | € 11.400.000 (gemeten in 12 testspellen) | 4 | ton, L, B, diep, knopen, tank, verbruik |
| [Autoschip](https://www.rivieramm.com/news-content-hub/ray-car-carriers-linked-to-us270m-pctc-newbuilding-contract-at-hd-hyundai-88493) ([2](https://www.bairdmaritime.com/amp/story/shipping/dry-cargo/pcc-pctc/vessel-review-padma-leader-nyks-new-lng-dual-fuel-car-carrier-boasts-7000ceu-capacity)) | € 125.654.000 | 11.200 | 18 | 10 | auto | € 5.427.293 | 23 | lading, diep, tank, verbruik |
| [Megacontainerschip](https://container-news.com/fresh-containership-orders-span-1800-to-22000-teu/) ([2](https://en.wikipedia.org/wiki/HMM_Algeciras)) | € 209.268.000 | 200.000 | 20 | 15 | stuk, koel | € 5.872.428 | laatste boot | lading, diep, knopen, tank, verbruik |

Spits, feeder en grote olietanker kwamen erbij in 19.33 (wens van de eigenaar). Hun winst en reizen komen uit 30 nagespeelde spellen van 19.33 met vloot en opdrachten, en zijn dus niet te vergelijken met de andere rijen. De spits is een echte advertentie (1958, 38,97 bij 5,08 m, diepgang 2,43 m). De feeder is een schip van 900 tot 1.200 containers van 10 jaar oud ($ 18 miljoen), de olietanker 115.000 ton en 10 jaar oud ($ 81 miljoen).
De feeder laadt geen fruit: met een koelruim was het hele spel ongeveer 180 dagen korter.

Nagerekend voor 19.33: klaar na 971/1107/1253 dagen (19.31: 987/1156/1299). De vrachtboot duurt nu 7 dagen in plaats van 56, want de spits is snel betaalbaar. De momenten waarop iets vrijkomt, verschuiven niet: die hangen aan het id van een boot (`D.STAPPEN`), en de spits staat voor de kustvaarder.

Lading, tank en verbruik zijn bijna overal geschat. Andere echte maten komen uit de tweede bron, soms van een gelijkaardig schip. De prijs van de roeiboot is romp (€ 2.350) plus motor (€ 1.649). De sloep is een reddingssloep met dieselmotor; haar lengte en breedte komen van een andere stalen werkboot, diepgang van de advertentie zelf. Het autoschip is de helft van een bestelling van twee. De megacontainerprijs is voor 22.000 TEU, de maten zijn van een iets groter schip. De reus vaart niet helemaal vol en steekt daarom 15 m diep in plaats van het maximum van 16,5 m (geschat).

## Waren

| ware | € per ton | soort | schommel | te koop per bezoek | goedkoop in | duur in | bron |
|---|---|---|---|---|---|---|---|
| Koffie | 6.783 | stuk | 5% | 15 t | Antwerpen 0,78, Hamburg 0,82 | Bergen 1,22, Duisburg 1,2 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Koper | 13.522 | stuk | 4% | 12 t | Duisburg 0,86, Hamburg 0,88 | Napels 1,15, Barcelona 1,12 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Olijfolie | 3.284 | stuk | 5% | 40 t | Barcelona 0,8, Lissabon 0,82 | Bergen 1,28, Hamburg 1,22 | [bron](https://wikifarmer.com/library/en/article/olive-oil-prices-italy-spain-week-52-2026) |
| Zalm | 8.401 | vis | 3% | 700 t | Bergen 0,78, Rotterdam 1,05 | Napels 1,14, Barcelona 1,13 | [bron](https://www.ssb.no/en/laks) |
| Sinaasappels | 738 | koel | 5% | 3.000 t | Barcelona 0,78, Casablanca 0,8 | Bergen 1,28, Hamburg 1,2 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Staal | 795 | stuk | 1,2% | onbeperkt | Duisburg 0,925, Bilbao 0,95 | Barcelona 1,05, Casablanca 1,05 | [bron](https://gmk.center/en/news/eu-hrc-mills-strengthen-pricing-power-amid-limited-supply-alternatives/) |
| Hout | 924 | stuk | 1,2% | 8.000 t | Bergen 0,935, Rotterdam 0,955 | Duisburg 1,07, Casablanca 1,06 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Graan | 260 | bulk | 2% | onbeperkt | Hamburg 0,87, Antwerpen 0,9 | Casablanca 1,14, Napels 1,12 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| IJzererts | 91 | bulk | 3% | onbeperkt | Bergen 0,86, Rotterdam 0,9 | Duisburg 1,2, Bilbao 1,12 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Ruwe olie | 800 | vloeibaar | 1,2% | onbeperkt | Bergen 0,92, Rotterdam 1,01 | Napels 1,065, Barcelona 1,055 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Vloeibaar gas | 1093 | gas | zie data.js | onbeperkt | Hammerfest 0,88 | Shanghai 1,16, Singapore 1,14, Dubai 1,12 | zie onder |
| Diesel | 934 | vloeibaar | 1,2% | onbeperkt | Rotterdam 0,93, Antwerpen 0,94 | Casablanca 1,08, Duisburg 1,05 | [bron](https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf) |
| Auto’s | 19.121 | auto | 0,5% | onbeperkt | Casablanca 0,97, Barcelona 0,97 | Napels 1,03, Bergen 1,03 | deels geschat |
| Wijn | 2.880 | stuk | 4,0% | 25 t | Lissabon 0,84, Bilbao 0,87 | Bergen 1,25, Hamburg 1,17 | [bron](https://www.vinetur.com/en/20260925107794/spains-wine-exports-lost-euro1795-million-over-12-months-through-july-2026.html) |
| Cacao | 5.531 | stuk (vanaf 2 t ruim) | 5,0% | 12 t | Rotterdam 0,82, Antwerpen 0,86 | Bergen 1,2, Napels 1,16 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Aluminium | 3.067 | stuk (vanaf 10 t ruim) | 3,0% | 25 t | Bergen 0,89, Rotterdam 0,98 | Napels 1,1, Casablanca 1,09 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Bananen | 1.046 | koel | 4,0% | 600 t | Antwerpen 0,84, Rotterdam 0,88 | Bergen 1,25, Napels 1,14 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Suiker | 355 | bulk | 2,0% | 4.000 t | Antwerpen 0,93, Rotterdam 0,95 | Casablanca 1,12, Bergen 1,1 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Steenkool | 92 | bulk | 3,0% | onbeperkt | Rotterdam 0,88, Antwerpen 0,92 | Duisburg 1,2, Casablanca 1,16 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Kunstmest | 748 | bulk | 1,5% | 6.000 t | Casablanca 0,96, Antwerpen 0,97 | Bergen 1,05, Napels 1,04 | [bron](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-October-2026.pdf) |
| Zonnebloemolie | 1.467 | vloeibaar | 1,0% | 12.000 t | Barcelona 0,96, Bilbao 0,99 | Bergen 1,045, Casablanca 1,04 | [bron](https://www.tridge.com/prices/sunflower-oil) |
| Tractoren | 18.508 | auto | 0,5% | 3.000 t | Hamburg 0,975, Antwerpen 0,985 | Casablanca 1,03, Lissabon 1,02 | [bron](https://www.landwirt.com/en/detail/john-deere-6m-125-7460773) |

- Omrekening: olie 7,33 vaten per ton (vuistregel); hout $ 642,9 per m³ bij 0,65 ton per m³ (dichtheid geschat); auto € 30.593 per stuk ([Eurostat: € 165,2 mld voor 5,4 miljoen auto's in 2024](https://ec.europa.eu/eurostat/de/web/products-eurostat-news/w/ddn-20250401-1)) bij 1,6 ton (gewicht geschat).
- Nieuw in 19.09: cacao $ 5,92, bananen $ 1,12 en suiker (EU) $ 0,38 per kg; aluminium $ 3.283, steenkool (Zuid-Afrika) $ 98,2 en kunstmest (DAP) $ 800,6 per ton, allemaal september 2026. Wijn € 2,88 per liter verpakte Spaanse uitvoer (augustus 2025 tot juli 2026), gerekend als 1 kg per liter zonder de fles. Zonnebloemolie is het gemiddelde van Spanje en Italië, groothandel december 2026 ($ 1,55 en $ 1,59 per kg). Tractor € 112.900 zonder btw (een advertentie, John Deere 6M 125 met 100 draaiuren) bij [ongeveer 6,1 ton](https://www.tractordata.com/farm-tractors/011/7/4/11740-john-deere-6m-125.html).
- **Wat welk schip laadt** volgt de echte scheepstypes: [droge bulk, koelwaren, tankers, rollend en stukgoed](https://en.wikipedia.org/wiki/List_of_cargo_types), [tankers met olieproducten en eetbare olie](https://www.stenabulk.com/what-we-do/products-chemicals), [autoschepen met auto's, vrachtwagens en machines](https://hoeghautoliners.com/what-we-ship/trucks-buses-and-trailers-shipping). Dat containerschepen ook koelcontainers hebben en bulkschepen ook staal en hout vervoeren, is algemeen bekend maar hier niet met een bron nagekeken. `vanaf` (cacao, aluminium) is een spelkeuze: grotere boot, meer soorten.
- Olijfolie is het gemiddelde van Spanje en Italië, staal van Noord- en Zuid-Europa. Zalm is week 52 van 2026 en ligt rond Kerstmis hoger.
- **De factoren per haven zijn een spelkeuze, geen gemeten prijzen.** De richting volgt wat een streek maakt of verdeelt (zalm en olie in Noorwegen, staal en koper in het Ruhrgebied, koper in Hamburg, olijfolie en sinaasappels in Spanje, Portugal en Marokko, graan uit Hamburg, koffie via Antwerpen en Hamburg, diesel uit Antwerpen en Rotterdam). Daarvoor is geen bron per haven opgezocht. De verschillen zijn groter dan echt.
- Ook `schommel`, `vlot` en `rest` zijn spelkeuzes.

### Voorraad en grote partijen
Getallen in `KM.data.VOORRAAD`, en `vlot` en `rest` bij de waren. Bedacht voor het spel.
- In de goedkoopste haven ligt twee keer het grootste schip dat er past, in de duurste 5 procent daarvan. Zo geraakt elk schip vol, ook het grootste.
- Boven `vlot` ton daalt de winst per ton bij het verkopen, tot het deel `rest`. Betaalt de haven meer dan jij betaalde, dan blijft er altijd winst over. Na een dag telt nog de helft van wat je verkocht mee.
- Sinds 19.31 groeit de grens mee met je schip (`D.PARTIJ`, wens van de eigenaar): minstens `vlot`, en anders `rest x 0,4` van het laadruim. Koper gaat zo van 12 ton (kleine boten) naar 17 (kustvaarder), 240 (containerschip) en 1.600 ton (megacontainerschip). Boven die grens telt nog `rest x 0,1`. Groothandel (prestige) maakt de grens 25, 50 of 100 procent groter.
- Nagerekend voor 19.31 (30 spellen, met vloot en opdrachten): klaar na 987/1156/1299 dagen, met de vaste grens 1095/1234/1344. Met alle voordelen van prestige op trap 3: 541/623/687.
- Nagerekend (16 spellen, met vloot en opdrachten): klaar na 1072/1171/1267 dagen; met de oude vaste grenzen 1120/1248/1418. Zonder lagere winst op grote partijen 745/817/928, met twee reizen voor een containerschip: daarom blijft die regel.
- Kopen en meteen terug verkopen geeft nooit winst; ook met hangar houdt elk deel zijn eigen inkoopprijs (`r.kost`).

## Brandstof

Benzine € 1,804 per liter ([België, 1-1-2027](https://www.fuel-prices.eu/live/belgium/nl?format=md)) bij 0,745 kg per liter = € 2.421 per ton. MGO $ 1.000 en VLSFO $ 667,5 per ton in Rotterdam ([Compass](https://compassmar.com/wp-content/uploads/2026/12/Compass-Weekly-Report-Dec-21-26.pdf)). Het verschil per haven is geschat.

## Diepte van de havens

[Antwerpen](https://www.portofantwerpbruges.com/en/shipping/maritime-services/nautical-draught-and-tides) 16 m met het tij, [Rotterdam](https://www.findaport.com/port-of-rotterdam) 19,6 (containers), [Hamburg](https://www.hafen-hamburg.de/en/portofhamburg/fairway-adjustment/) 15,4 met het tij, [Bergen](https://www.findaport.com/port-of-bergen) 12,2, [Bilbao](https://www.findaport.com/port-of-bilbao) 21, [Lissabon](https://shipnext.com/port/58266f8eda72a50108cc7076) 14, [Casablanca](https://www.findaport.com/port-of-casablanca) 12,5 (bulk), [Barcelona](https://findaport.com/port-of-barcelona) 16,5, [Napels](https://www.findaport.com/port-of-naples) 14. [Duisburg](https://www.findaport.com/port-of-duisburg-ruhrort) 3,5 (grootste toegelaten diepgang). Eén getal per haven is een vereenvoudiging: elke kade is anders.

Verre havens (19.18): [New York](https://en.wikipedia.org/wiki/Port_of_New_York_City) 15,2 (50 voet), [Santos](https://agenciainfra.com/blog/?p=18000) 15 (officieel, enkel bij gunstig water), [Abidjan](https://www.apmterminals.com/en/cit/about/our-terminal) 16 (nieuwe containerterminal), [Singapore](https://www.globalpsa.com/wp-content/uploads/2026/04/PSA-SINGAPORE.pdf) 18 (in de bron staan terminals van 15 tot 23 m).

Zes havens van 19.36: [Gent](https://maritime-executive.com/article/new-lock-opens-access-for-larger-ships-at-north-sea-ports) 12,5 (via de nieuwe sluis van Terneuzen), [Londen](https://findaport.com/port-of-london-gateway) 17 (London Gateway; aan oudere kades minder), [Gdansk](https://www.portgdansk.pl/en/business/general-information/) 15 (buitenhaven), [Kaapstad](https://dlca.logcluster.org/print-preview-current-section/363) 14,2 (containers), [Dubai](https://www.findaport.com/port-of-jebel-ali) 17 (Jebel Ali, containers), [Shanghai](https://www.findaport.com/port-of-yangshan) 18,2 (Yangshan, tankers; containers 16).

Wetteren 2,5 m is geschat: een bron voor de toegelaten diepgang is niet gevonden. Het gevolg is dat enkel roeiboot, sloep, vrachtboot en spits er komen; grotere boten koop je in Antwerpen.

## Kaart en routes

Wetteren ligt op 51°00′ N 3°53′ O ([Wikipedia](https://en.wikipedia.org/wiki/Wetteren)). De Schelde van daar naar Antwerpen is met de hand gezet (Dendermonde, Temse, Rupelmonde), afstand geschat zoals de andere rivieren. De zee bereik je enkel via Antwerpen.

Kustlijn: Natural Earth, publiek domein. Zeeroutes zijn met de hand gezette punten, de kortste weg is berekend. Gecontroleerd elke halve zeemijl: geen route over land op meer dan 20 mijl van de haven, behalve 21 punten op de Elbe voor Hamburg, die smaller is dan de kaart kan tonen. `RIVIER_ROUTE` loopt bewust over land (kanaal en Rijn); de rivierafstand is geschat (lijn × 1,15).

Havens die later vrijkomen (19.36): een haven met `stap` staat pas op de kaart, in de prijzen en in de opdrachten als dat onderdeel uit `KM.data.STAPPEN` open is. Gebruik daarom `KM.regels.havens()` voor alles wat de speler ziet. Gent na 6 reizen, Londen na 14 reizen vanaf de vrachtboot, Gdansk na 20 reizen vanaf de kustvaarder. Ligt er al een boot, dan is de haven open. De afstanden van en naar de zes nieuwe havens zijn berekend en nagekeken zoals bij de verre havens; naar Gdansk gaat het rond Denemarken, niet door het Kielerkanaal.
`kaart.js` loopt sindsdien tot 33 graden oost en 76 graden noord, `wereld.js` tot 136 graden oost. Opnieuw maken: `tools/scheldeschipper/tekenen/kaart.js`. Let op de ring van Europa en Azië: die gaat over de datumgrens, en moet eerst aaneengerekend worden, anders ontbreekt het hele vasteland.

### Gastanker, vloeibaar gas en Hammerfest

Wens van de eigenaar (19.37): een gastanker. Het gas komt uit Noorwegen en niet uit Rusland, omdat de EU Russisch vloeibaar gas [sinds 1 januari 2027 verbiedt](https://www.eunews.it/en/2026/12/30/eu-to-halt-russian-lng-imports-from-1-january-as-last-contract-with-moscow-ends/).
- **Prijs van het schip** € 121,42 mln: een gastanker uit 2015 werd in 2026 voor ongeveer $ 130 mln verkocht ([Cygnus](https://cygnus-energy.com/wp-content/uploads/2026/10/Cygnus-Energy-LNG-News-Weekly-29th-August-2026.pdf)), maal 0,934. Lading, maten, diepgang, snelheid, tank en verbruik zijn geschat; een schip dat in Hammerfest laadt, is [288 bij 49 m en 12,33 m diep](https://naviecapitani.it/gallerie%20navi/gassiere/Schede/A/Arctic%20Princess.htm).
- **Prijs van het gas** € 1.093 per ton: $ 22,5 per MMBtu op de Europese beurs op [18-12-2026](https://globallnghub.com/natural-gas-prices-weekly-update-jkm-ttf-and-henry-hub-21-december-2026/), maal ongeveer 52 MMBtu per ton, maal 0,934. De verschillen per haven zijn een spelkeuze.
- **Waar gas heen kan**: enkel havens waar een gasterminal is opgezocht: Rotterdam, Bilbao, Barcelona, Dubai, Singapore en Shanghai. Londen staat er ook bij (Isle of Grain ligt aan de monding van de Theems; de stad zelf heeft er geen).
- **Hammerfest** is 13 m diep: geschat. De haven komt vrij met de gastanker. Opdrachten voor de gastanker gaan enkel naar havens met een terminal. Gas gaat nooit overboord.
- Lengte van het spel (12 spellen, vloot en opdrachten): 1214, 1302 en 1422 dagen tegen 981, 1216 en 1317 ervoor. De gastanker zelf: 3 of 4 reizen, ongeveer 83 dagen.

### Je bestemming
Wens van de eigenaar (19.22), samen vrij met de wereldmarkt. `KM.S.doel` is de haven die de speler koos; `KM.bestemming` (in `prijzen.js`) kijkt na of de boot er kan komen en rekent per waar uit wat ze daar meer opbrengt. Sinds 19.27 staat alles op de markt zelf (wens van de eigenaar: simpel, geen verschillende schermen): bovenaan waar je heen gaat, dan de opdrachten naar die haven, en per waar de prijs hier, de prijs daar en de winst. Uitvaren kan rechtstreeks van daar. Het scherm "Prijzen" toont dan enkel nog de wereldmarkt. Kom je in je bestemming aan, dan is ze leeg; bij een tussenstop blijft ze staan (19.49).

### Wat een reis opbracht
Het briefje bij aankomst (19.49, wens van de eigenaar) telt op: brandstof, bijvullen, sleepboot, kist, verloren lading, opdracht en de winst als je al je lading hier verkoopt (`SC.reisgeld` in `schermen.js`). Het gebruikt `K.opbrengst`, net als de markt. Met **Alles verkopen** (vrijwillig) kiest de speler per ware of ze verkocht wordt of aan boord blijft; een ware die in je bestemming meer opbrengt of hier verlies geeft, zegt dat. De bedragen zijn die van de markt, er is geen extra of korting. Kapiteins staan er apart onder en tellen niet mee. De brandstof telt aan de prijs in de haven van vertrek.

### De wereldkaart en de verre havens

New York, Santos, Abidjan, Singapore, Kaapstad, Dubai en Shanghai hebben `ver:true`. Enkel boten met `oceaan:true` (vanaf het koelschip) komen er; `D.weg` geeft anders `null`. Dat is een spelkeuze. Ze staan op een eigen kaart (`wereld.js`, Natural Earth 1:50m).
De afstanden zijn **berekend, niet opgezocht**: met de hand gezette punten op zee, daartussen de kortste lijn over de bol. Naar Singapore gaat het door het Suezkanaal (zonder tol in het spel). Nagekeken elke 2 zeemijl: geen land, behalve bij kanalen, de Straat van Messina en het binnenlopen van havens. Opnieuw maken: `tools/scheldeschipper/tekenen/kaart.js`.
De prijsfactoren daar zijn ook een spelkeuze. Opdrachten betalen vanaf de negende dag varen nog een kwart per dag, anders zou een briefje naar Singapore te veel opbrengen.

## Havenkantoor

Vrij na 10 reizen (19.48, `KM.data.KANTOOR`, `kantoor.js`). Een opdracht die op tijd aankomt, geeft een stempel van die haven. Vanaf 3, 6 en 10 stempels betalen opdrachten naar die haven 10, 20 en 30 procent meer; die percentages zijn bedacht voor het spel. Te laat: de helft van de hele beloning, en geen stempel. Stempels en postkaarten tellen vanaf de eerste reis en blijven na prestige. Postkaarten geven geen geld.

Nagerekend (24 spellen, met vloot, opdrachten, hangar en basishaven): opdrachten brengen samen 7 procent meer op. Het spel wordt er niet korter door: in het midden ongeveer 2250 dagen met en 2200 zonder, en dat verschil is toeval.

## Balans

`node tools/scheldeschipper/balans.js 150` speelt 150 volledige spellen na met de echte functies van `regels.js` (kopen, tanken, varen, schade, krediet, boot kopen). De speler ziet de prijs van vandaag in zijn haven en de gewone prijs elders, kiest de beste reis met een blik op de volgende, neemt 1 keer op 4 de tweede beste en herstelt altijd. Schade bij het aanmeren is aangenomen: de helft van de keren 0 tot 10%; grote schepen nemen de helft van de keren een sleepboot.
Een slordige speler (6 keer op 10 de tweede beste, tot 30% schade) heeft bij sommige boten tot zowat 45% meer reizen nodig. De noodregeling was in geen enkel spel nodig. Van roeiboot tot megacontainerschip: ongeveer 175 reizen. Dit is een nagebootste speler, geen echte.
Met opdrachten, tekorten en de 21 waren van 19.09 (30 spellen): 588 dagen tot het einde tegen 654 met 12 waren, en per boot 8 tot 18 reizen. De noodregeling was niet nodig.
Met de zes havens van 19.36 (12 spellen, vloot en opdrachten): 981, 1216 en 1317 dagen tot het einde (10, 50 en 90 procent) tegen 971, 1107 en 1253 ervoor. De noodregeling was niet nodig.
De wereldkaart komt pas vrij met het koelschip, de eerste boot die de oceaan op mag (19.20, wens van de eigenaar). Ervoor staat er geen knop.

Is de tank van een oceaanschip te klein voor een reis, dan komt er onderweg een tankschip (19.20, `KM.data.TANKSCHIP`, bedragen bedacht voor het spel): € 15.000 voor het langskomen, plus 2,5 keer de brandstofprijs van de haven van vertrek voor elke ton die niet in de tank past. Je betaalt alles voor het vertrek. Voorbeeld: Antwerpen naar Singapore met het koelschip vraagt 174 ton, in de tank past 150 ton, het tankschip kost ongeveer € 72.000. Enkel het koelschip heeft dit nodig; de grotere schepen hebben een tank die groot genoeg is. Andere boten, kapiteins en opdrachten blijven binnen één volle tank.

Kleine zeeboten (`stop:true`: werksloep, vrachtboot, kustvaarder) maken in dat geval een tankstop (`KM.data.TANKSTOP`, wens van de eigenaar, bedragen bedacht): een keer per reis, 1,5 keer de gewone brandstofprijs voor wat niet in de tank past, zonder vast bedrag. Zo geraken ze hoogstens 1,9 volle tanks ver. Voorbeeld: de werksloep vaart nu van Antwerpen naar Bergen met wat schade, en naar Bilbao. De roeiboot blijft op de rivieren.

Met de verre havens (19.18, 24 spellen, een rekenspeler die altijd de reis met de meeste winst kiest): zonder vloot en opdrachten evenveel reizen per boot als voordien. Met vloot en opdrachten zijn het er bij de grote boten ongeveer een tiende tot de helft minder, omdat de kapiteins tijdens een lange reis doorvaren. Het aantal dagen in het spel verdubbelt ongeveer.
Verander je een prijs, factor of voorraad, draai dit dan opnieuw.

Lading verlies je enkel bij ruwe zee (`kansRuw`), die je als hoge golven op de kaart ziet: nooit op de rivier en met minstens drie reizen ertussen. In de helft van de gevallen (`kansLading`) gaat dan 2 tot 5 procent van een van je waren overboord. Op de eerste reis gebeurt er nooit iets.

## Vloot
Rekenwerk in `vloot.js`, getallen in `KM.data.VLOOT`. Ze zijn bedacht voor het spel, niet uit een bron.
- Houdt de speler de oude boot, dan is de volle prijs te betalen. Hoogstens 10 boten, twee van dezelfde soort mag.
- Een kapitein vaart een vaste lijn heen en weer, laadt 60 procent en neemt de waren met de beste marge mee. De dagen lopen enkel als de speler vaart.
- Van de handelswinst komt enkel een deel in de kas van de boot. Dat deel volgt uit de beste lijn van dat type: een boot brengt daar haar prijs op in 55 dagen of meer. Zonder die grens verdiende de boot van 14 ton zichzelf in 4 dagen terug.
- Brandstof, slijtage (0,3 procent per tocht), soms storm en de werf vanaf 30 procent schade gaan van de kas af. De kas kan even onder nul; de speler betaalt nooit bij en leent nooit ongemerkt.
- Nagerekend (30 spellen van een rekenspeler): altijd houden en een kapitein zetten duurt tot het einde 652 dagen, altijd inruilen 650 dagen (middelste spel).

## Tekorten
Getallen in `KM.data.TEKORT`, bedacht voor het spel. Hoogstens een tekort tegelijk, pas na drie reizen, in een haven waar de boot kan komen en voor een waar die te koop is waar de speler ligt of aankomt.
- De opslag is 55 procent van het gewone verschil tussen de duurste en de goedkoopste haven: koffie ongeveer 24 procent, auto's 4 procent. Zo blijft het voor elke boot een mooie, geen gekke winst.
- Het duurt tot 3 a 8 dagen nadat de speler er kan zijn. De zeekaart zegt het als de reis te lang duurt.
- Nagerekend (30 spellen): wie de tekorten volgt is klaar na 602 dagen, wie ze negeert na 623 (middelste spel).

## Opdrachten
Rekenwerk in `opdrachten.js`, getallen in `KM.data.OPDRACHT`, bedacht voor het spel. Drie briefjes per haven, een opdracht tegelijk, enkel naar havens en met waren die de boot aankan.
- De vracht is van de klant en vult 15 tot 36 procent van het ruim. De beloning is 0,9 keer wat dat deel van het ruim op de beste route per dag verdient, maal het aantal dagen varen; bij haast 1,35 keer zoveel. Te laat: de helft.
- Het loont omdat de vracht niets kost om te kopen, vooral als je nog weinig geld hebt of toch die kant op vaart.
- Nagerekend (24 spellen): per boot ongeveer 10 tot 25 procent minder reizen tot de volgende boot, en ongeveer evenveel dagen in het hele spel. Met 1,3 in plaats van 0,9 ging het spel merkbaar te snel.

## Rangen

`rang.js` en `KM.data.RANGEN` (19.40, wens van de eigenaar). Een rang houdt niets tegen. Gemeten met de rekenspeler (6 spellen, met vloot en opdrachten), het midden: stuurman na 5 reizen, schipper na 11, kapitein (6 havens) na 18, kapitein-reder (4 boten) na 25, reder (koelschip) na 64 en grote reder na 109 reizen. Met 10 havens en 3 boten zou kapitein pas na 40 reizen komen en kapitein-reder al na 22. De premies zijn bedacht, elk hoogstens 2 procent van wat een volgende boot kost. Een ouder spel krijgt alle verdiende rangen en premies in één briefje.

## Varen met meer boten

Rekenwerk in `vloot.js` (`alleenPlan`, `klaarzet`, `vertrekKlaar`, `zelfAan`), getallen in `KM.data.VLOOT`. Sinds 19.43 (wens van de eigenaar, in plaats van "Zelf sturen" en "Overstappen"), vanaf twee boten.
- Boven in de haven kiest de speler een boot zonder kapitein, in welke haven ze ook ligt. Dat is gratis. Alles werkt dan zoals bij de eerste boot, want ze is gewoon `K.actief()`. De vorige boot blijft liggen met haar lading, bestemming en opdracht (`opdracht.boot`).
- **Klaarzetten**: de boot (`b.klaar`) vertrekt zodra de speler uitvaart of een dag wacht, en vaart alleen. De speler zit altijd op een boot die niet klaarstaat, dus de laatste boot vaart hij zelf of hij wacht.
- **Loon van de bemanning** (19.44, vraag van de eigenaar): een boot die alleen vaart, geeft een kwart van haar winst aan de bemanning (`VLOOT.loon`; met een basishaven een vijfde), bij elke soort boot. Wat lading en brandstof kostten, krijg je bij aankomst volledig terug, en driekwart van de winst komt erbij. Bij verlies is er geen loon en draag je het hele verlies. Een opdracht is helemaal voor de speler. Wie zelf meevaart, betaalt geen loon. Vroeger was je deel drie keer dat van een vaste lijn, bij de vrachtboot maar 17 procent. Kapiteins op een vaste lijn houden hun eigen deel.
- **Tanken en herstellen** doet de speler zelf, zoals bij elke boot. Bijvullen onderweg betaal je bij het klaarzetten; haal je ze weer van klaar, dan krijg je dat terug.
- **Volgende dag** geeft geen gratis geld: kapiteins op een vaste lijn rusten dan, in de haven waar je ligt blijven prijs en voorraad gelijk, en de knop werkt enkel als er een boot klaarstaat of alleen onderweg is. Rente, tekorten en de termijn van je opdracht lopen wel door. Vijf keer telt voor de bank als een reis (`bankdagen`).
- **Even aan boord** (19.45): stap je op een boot die klaarstaat en daarna weer op een andere, dan staat ze vanzelf weer klaar (`b.was`, `weerKlaar`). Enkel niet als je haar leegmaakte, een andere bestemming koos of ze er niet meer geraakt; het spel zegt dat dan.
- **Wacht tot er een boot aankomt** (19.45) is gewoon zo vaak Volgende dag als nodig, met dezelfde regels. Een bericht van de bank houdt het wachten tegen.
- **Een extra boot kopen** (19.45): lading en opdracht blijven in je oude boot, de nieuwe is leeg. Enkel bij inruilen verhuist alles mee.
- Waren die je nog niet verscheepte, verkoop je nooit voor meer dan je ervoor betaalde, ook niet na een paar dagen.
- Het prikbord blijft per haven en soort boot hetzelfde tot je volgende reis, zodat heen en weer wisselen geen nieuwe opdrachten geeft.
- Gemeten (02-01-2027) met `balans.js 1`, `STUUR=.1 RUST=3`, telkens een spel: met een kwart loon uit na 4352 dagen en 263 eigen reizen, met 40 procent 5102 en 316, met 60 procent 5244 en 297; met de oude delen 3945 en 273, zonder alleen varende boten 2772 dagen. Geen noodregeling. Steekt de speler meer geld in elke boot (`STUUR=.5`), dan gaat het wel sneller: 2238 dagen en 147 eigen reizen, tegen 4116 en 250 bij 77 procent loon. Kleine en middelgrote boten verdienen zich wel vlugger terug (binnenschip 83 in plaats van 149 dagen). Ander loon proberen: `LOON=.4`.

## Hangars
Rekenwerk in `hangar.js`, getallen in `KM.data.HANGARS` en `KM.data.STREKEN`. Een hangar per streek (vier in Europa, en elke verre haven apart), in een haven naar keuze; kopen kan enkel met eigen geld, uitbreiden kost het verschil en bij verkoop krijg je 80 procent terug.
- Prijzen sinds 19.39 naar echte richtprijzen (wens van de eigenaar). Plaats: ongeveer 6 ton per m², zoals de [bulkloods van Euroports in Gent](https://www.euroports.com/euroports-expands-its-bulk-warehousing-capacity-in-ghent-belgium/) (ruim 120.000 ton op ongeveer 20.000 m²).

| maat | ton | prijs | hoe berekend |
|---|---|---|---|
| Berging | 3 | € 1.950 | [nieuwe container van 6 voet](https://containereu.com/nl/opslagcontainer), de middelste prijs; de 3 ton is geschat |
| Twee containers | 30 | € 3.350 | twee [nieuwe containers van 20 voet](https://containereu.com/nl/opslagcontainer) van € 1.675; 15 ton per container is geschat |
| Loods | 700 | € 45.300 | [bouwpakket van 10 bij 12 m](https://www.optistaal.nl/kennisbank/wat-kost-een-loods), € 36.250 plus 25 procent montage; zonder fundering |
| Hangar | 3.000 | € 175.000 | 500 m² maal € 350, het midden van [€ 300 tot € 400 per m²](https://www.visser-dokkum.nl/kennisbank/wat-kost-een-loods-van-1000-m2/) voor een geïsoleerde loods met betonvloer |
| Grote hangar | 40.000 | € 3.300.000 | € 83 per ton: Euroports stak € 10 mln in een programma rond die loods in Gent, dus de loods zelf kan goedkoper zijn |
| Havenloods | 200.000 | € 16.700.000 | idem |

- Olie, diesel, zonnebloemolie en vloeibaar gas mogen sinds 19.39 niet meer in een hangar (die horen in een tank). Wat er nog lag, kan er wel uit. Olijfolie zit in flessen en mag wel.
- Waren uit de hangar moeten via je boot naar de markt. Wat je in die haven zelf kocht, krijgt geen toeslag van kleine boten.
- Er is geen huur: het nadeel is dat je geld vastzit. Nagerekend (24 spellen): een rekenspeler die bij elke dip een flink deel van zijn geld in de hangar steekt, doet langer over het spel dan een die alles in de handel houdt (919 tegen 654 dagen). De hangar maakt het spel dus niet te makkelijk; ze loont vooral bij een tekort.

## Simpel beginnen
Rekenwerk in `stappen.js`, getallen in `KM.data.STAPPEN` (wens van de eigenaar: een makkelijke instap). Markt, tanken, werf en botenwinkel zijn er altijd. Prijzen vergelijken na 1 reis, opdrachten na 2, logboek na 3, bank en lenen op de markt na 4, vloot en tekorten (uitleg bij het eerste tekort) vanaf de werksloep, hangar vanaf de vrachtboot, wereldmarkt vanaf de kustvaarder.
- Tanken en herstellen mag altijd met een lening, anders kan een beginner vastzitten; de bank gaat dan meteen open.
- Spellen van voor 19.10 hebben alles al open.
- Nagerekend (24 spellen): 605 dagen tot het einde tegen 588 zonder stappen; de roeiboot duurt even lang (9 reizen).

**Regel van de eigenaar:** alles moet je kunnen vrijspelen, maar pas op een later niveau. Het begin is een simpel basisspel. Een laat onderdeel krijgt `stil:true`: zolang het op slot is, staat het nergens, ook niet grijs.

## Basishaven
Rekenwerk in `basis.js`, getallen in `KM.data.BASIS`, bedacht voor het spel. Vrij met drie boten, waarvan een kustvaarder of groter. Een per rederij, in de haven waar je ligt.
- Een pot voor de hele vloot betaalt brandstof (bij vertrek) en herstellingen. Zonder basishaven betaalt elke boot dat uit haar eigen kas, zoals voordien. Is de pot leeg, dan krijgt een boot `stil` en blijft ze liggen; ze verliest niets en vertrekt meteen als je bijvult.
- Tankplaats en werf geven korting aan de vloot, en aan je eigen boot als die in de basishaven ligt. Het pakhuis laat kapiteins voller laden, ligplaatsen laten meer dan 10 boten toe, en het kantoor vult de pot bij uit de kassen van de boten, nooit uit het geld van de speler.
- Verkopen geeft 80 procent van alles terug, plus de pot.
- **Meteen na het kopen** (19.47, wens van de eigenaar): wat je van elders in je basishaven verkoopt, brengt 7 procent meer op (`BASIS.thuis`), ook bij klaargezette boten en kapiteins. En de bemanning van een klaargezette boot krijgt 20 in plaats van 25 procent van de winst (`BASIS.loon`).
- Waren die je in de basishaven zelf kocht, brengen er niets extra op, ook niet na een rondje langs een andere haven of de hangar (`r.eigen` = zoveel ton in de partij). Zonder die regel bracht rondvaren met dezelfde lading bij dure waren evenveel op als echt handelen. Een opdracht verandert niet.
- Nagerekend op 02-01-2027, het midden van het aantal dagen tot het einde:

| speler | zonder basishaven | basishaven vroeger | 5 procent | 7 procent (nu) |
|---|---|---|---|---|
| met kapiteins, 24 spellen (`VLOOT=1 OPDR=1 STAP=1 BASIS=1`) | 1302 | 1458 | 1320 | 1202 |
| met kapiteins en hangar, 24 spellen (ook `HANG=1`) | 2022 | 2276 | 2043 | 1763 |
| klaarzetten, 8 spellen (`STUUR=.1 RUST=3 BOUW=tank,werf`) | 1733 | 1832 | 1554 | 1542 |

  Met 5 procent kwam een speler met kapiteins maar net gelijk; met 7 gaat het ongeveer een tiende sneller. De klaarzetter bouwt hier enkel tankplaats en werf: pakhuis en kantoor helpen enkel kapiteins. Bouwt hij toch alles, dan is hij trager dan zonder basishaven (1922).

## Prijzen vergelijken
`prijzen.js`. De speler zoekt zelf de beste reis: het spel stelt geen routes voor en zegt nergens welke haven de beste is (wens van de eigenaar, sinds 19.32).

- **Na 1 reis:** per haven de prijs hier en daar, met het verschil.
- **Vanaf de kustvaarder** (`wereld`): de wereldmarkt. Je bladert door de havens en ziet per waar de voorraad, de prijs daar en je winst of verlies per ton als je ze koopt waar je nu ligt. Zonder brandstof, zonder totaal, en in een vaste volgorde.
- De zeekaart toont geen verwachte winst voor een leeg ruim. Dat stond er enkel in 19.32 en 19.33: de speler hoefde dan maar alle havens af te tikken (wens van de eigenaar: zelf blijven zoeken).

Getoond worden de prijzen van vandaag; onderweg verschuiven ze nog.

## Tanken met een schuif

Wens van de eigenaar: zelf kiezen hoeveel je tankt, want een volle tank is duur voor wie pas een groot schip kocht. De schuif begint bij wat je bestemming nodig heeft (rood streepje). Zonder bestemming begint ze bij vol, maar nooit voor meer dan een kwart van je geld. Lenen gebeurt enkel na een vraag.

## Prestige

Wens van de eigenaar. Vrij met het grootste schip, altijd vrijwillig. Je verkoopt alles en begint opnieuw met de roeiboot en het gewone startgeld. Wat al vrijgespeeld was, blijft open. Eén schip naar keuze komt aan de erekade te liggen, enkel om naar te kijken.

- Gouden ankers: `3 x wortel(vermogen / € 200 miljoen)`, naar beneden afgerond, minstens 1 (`D.PRESTIGE`).
- Zes voordelen met elk drie trappen, voor 1, 2 en 3 ankers. Ze blijven altijd.
- De bedragen en voordelen zijn zelf gekozen, niet opgezocht.

Nagespeeld met `tools/scheldeschipper/balans.js` (10 spellen, vloot en opdrachten aan), dagen tot het grootste schip (snelste tiende, midden, traagste tiende): zonder voordelen 1046, 1181 en 1339; met drie voordelen op trap 1 1021, 1093 en 1213; met alles op trap 3 703, 743 en 866. Het vermogen is dan rond € 242 miljoen, goed voor 3 ankers.
