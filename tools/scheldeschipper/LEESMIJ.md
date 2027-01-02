# Testscripts van Scheldeschipper

Voor wie aan het spel werkt; de site laadt deze map niet. Nodig: Node en `playwright` (enkel voor de browsertests).
Staat Playwright algemeen geïnstalleerd, zet er dan `NODE_PATH=$(npm root -g)` voor.

## In de browser

`node <test>.js mooi|licht 390 780` (`licht` is de klassieke versie). Elke test start zelf een server, speelt het onderdeel na,
toont wat er op het scherm staat en welke fouten er in de console kwamen, en zet beelden in `/tmp`. Kijk die beelden na: de test ziet niet of iets lelijk is.

- Handel: `aankomst` (of de bedragen op het aankomstbriefje kloppen met wat de markt daarna geeft, en alles verkopen met een ware die aan boord blijft), `markt`, `ton` (kg met enkel kleine boten, anders overal ton), `wereldwinst` (wereldmarkt), `nieuwehavens`, `noord` (Hammerfest), `hangar`, `hangarolie` (ouder bewaard spel met olie in de hangar)
- Varen: `zoom` (zeekaart), `wereld` (wereldkaart), `roer` (loslaten van het stuurwiel), `tank`, `tankstop`, `gas` (gastanker)
- Rederij: `vloot`, `samen` (van boot wisselen, klaarzetten en samen uitvaren, met twee en met zes boten), `wachten` (even aan boord van een klaarstaande boot, wachten tot er een boot aankomt, een extra boot kopen met een opdracht aan boord), `winkel`, `basis`, `thuis` (wat de basishaven extra opbrengt), `bank`, `rang`, `prestige`, `kantoor` (havenkantoor, alle maten tegelijk: `node kantoor.js [licht]`; kijkt ook na dat er hoogstens een nieuw onderdeel per reis vrijkomt)
- Oude bewaarde spellen: `oudspel`, `oudgroot` (zonder argumenten)

De beelden en de kaart maak je met de scripts in `tekenen/` (zie `LEESMIJ.md` daar).

`t.js` is de gedeelde hulp die de server en de browser start. Ze zet de briefjes bij een nieuwe rang uit, want die zitten andere tests in de weg (`rang:true` zet ze aan).

## Zonder browser

- `node regels-test.js`: speelt lukraak en zoekt fouten in de regels en spelers die vastzitten.
- `node bot.js`: een stuurman meert elke boot aan in elke haven waar ze mag komen. Draai dit na elke wijziging aan `varen.js`, een vaarweg of een boot. Moet "mislukt 0" geven.
- `node anker.js 2`: hetzelfde met een schip voor anker. `node wegkomen.js` (duurt 5 minuten): of je uit elke houding van de kade wegkomt. Bij 19.40: 68 van 3.537 houdingen lukken niet en 3 keer doet het roer niets.
- `VLOOT=1 OPDR=1 STAP=1 BASIS=1 HANG=1 node balans.js 10`: meet in 10 spellen hoelang het duurt tot elke boot. `RANG=1` toont ook de rangen,
  `THUIS=.05 BLOON=.25` probeert andere voordelen van de basishaven, `BOUW=tank,werf` bouwt enkel die delen, `VANAF=6` begint bij een ander spel (zo verdeel je de spellen over meer processen),
  `STUUR=.1 RUST=3` laat de speler boten zelf laden en klaarzetten. Draai dit na elke wijziging aan prijzen of premies en vergelijk met `GELD.md`.
- `node deelmeting.js` en `node rust.js`: wat een boot opbrengt op een vaste lijn en zelf gestuurd. `stuurhulp.js` is de gedeelde hulp.
