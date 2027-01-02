# Tekenscripts van Scheldeschipper

Hiermee zijn de beelden, de kaart en de zeeroutes van het spel gemaakt. De site laadt deze map niet.
Nodig: Node met `playwright`, Python 3 met `Pillow` en `numpy`, en voor de kaart `npm install world-atlas@2` (in een map buiten de repo; zet dan `NODE_PATH` naar die `node_modules`).

| Script | Maakt |
|---|---|
| `foto.js` | de beelden van de mooie versie in `beeld/`: boten, lading, waren, knoppen, stuurwiel. De boten zijn foto's van `boten3d.js`; `kop.js` en `lagen.js` tekenen de rest |
| `pixel.js` | alle beelden van de klassieke versie in `beeld/licht/` |
| `stof.py` | de achtergronden: hout, wand, werkbank, papier, krijtbord, kasseien |
| `platen.js` | de beelden van de handleiding en het startscherm, uit het spel zelf (`node platen.js` en `node platen.js licht`) |
| `postkaarten.js`, daarna `postkaarten.py` | de postkaarten van het havenkantoor, uit de 3D-havens: `beeld/kaart-*.webp` en `beeld/licht/kaart-*.png` |
| `tegel.js` | de tegel met het lint "In aanbouw", uit de tegelbeelden van `platen.js`. Het resultaat staat in `/tmp` en moet als base64 in `index.html` |
| `kaart.js` | de afstanden en routes in `data.js`, en de kustlijnen `kaart.js` en `wereld.js`, uit de vaarpunten in `zeenet.js` |

Met `UIT=/tmp/x/` voor `foto.js`, `pixel.js` of `stof.py` komen de beelden eerst ergens anders terecht (maak die map zelf). Kijk ze na voor je ze overneemt.
`pixel.js` geeft de containers op drie schepen telkens andere kleuren als er een boot bij komt. Dat is geen fout.

## Een nieuwe boot

1. `data.js`: de boot in `BOTEN`, op volgorde van prijs. De prijs met bron in `GELD.md`. Nieuwe waren horen in `WAREN`.
2. `boten3d.js`: het model, de naam en de maten. `haven2d.js`: dezelfde boot van boven (`ST` en `LAAD`).
3. Kan ze los gestort spul laden dat je moet zien liggen, zet ze dan in `ZICHT` in `regels.js` en in `SOORT` in `foto.js`.
4. `onderdelen.js`: hoe groot ze in de haven staat (`GROOT`).
5. `foto.js`: het id in `BOTEN`, dan `node foto.js <id>`. `pixel.js`: de lengte en het uitzicht, dan `node pixel.js`.
6. Testen, een map hoger: `node bot.js` (kan ze overal aanmeren?), `node winkel.js`, `node balans.js` (duurt het spel niet plots korter of langer?).

## Een nieuwe haven

1. `zeenet.js`: de plaats van de haven en een lijn naar het dichtste vaarpunt.
2. `node kaart.js` zegt of een lijn over land loopt en toont de afstanden. Een paar punten vlak bij de haven of in een riviermond mogen over land gaan. Klopt het, dan zet `node kaart.js schrijf` alles in `data.js`.
3. `data.js`: de haven in `HAVENS` (diepte, vaarweg `indeling`, bouwwerk `baken`, prijsverschil per waar in `factor`), en in `STREKEN` voor de hangar. Later vrij: een onderdeel in `STAPPEN` en `stap` bij de haven, met het moment in `stappen.js`.
4. Een nieuw bouwwerk teken je in `BAKEN` van `haven3d.js` en van `haven2d.js`.
5. Ligt de haven buiten de kaart, pas dan de grenzen aan in `kaart.js` en draai `node kaart.js kust`.
6. De postkaart: `node postkaarten.js <haven>` en `python3 postkaarten.py`, en een zin in `KAARTEN` in `data.js`.
7. Testen, een map hoger: `node bot.js`, `node nieuwehavens.js`, `node balans.js`.
