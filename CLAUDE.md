# Werkafspraken

- Schrijf in het Nederlands: teksten in de games, commitberichten en antwoorden.
- Push wijzigingen direct naar `main`. Pull requests zijn niet nodig; de eigenaar kijkt de code niet na.
- Omdat niemand de code nakijkt: test elke wijziging zelf in de browser (Playwright, ook op telefoonformaat, bv. 390×780)
  en controleer dat er geen fouten in de console staan, voordat je pusht.
- Verhoog bij elke wijziging de versie met `tools/bump-version.sh <versie>` (zie README.md).
- Lees `SPELREGELS-BOUWEN.md` voor je een game maakt, verandert of herstelt, en vul het aan als je iets nieuws leert.
- Nieuwe games: volg de stappen in README.md (map `games/<naam>/`, regel in `GAMES` in `index.html`).
- Ideeën voor later staan per game in `games/<naam>/IDEEEN.md`, en ideeën voor alle games in `IDEEEN.md` in de hoofdmap. Zet nieuwe ideeën daar, en haal ze weg als ze gebouwd zijn.

# Waar staat wat

- `README.md`: hoe de repo in elkaar zit, met per grote game een overzicht van haar bestanden.
- `games/scheldeschipper/GELD.md`: alle prijzen en regels van Scheldeschipper, met bron, en wat geschat is. Lees dit voor je een getal verandert.
- `games/scheldeschipper/VERLOOP.md`: wat wanneer vrijkomt in Scheldeschipper, nu en gepland. Lees dit voor je iets nieuws toevoegt.
- `tools/scheldeschipper/LEESMIJ.md`: de testscripts van Scheldeschipper. Draai wat past na elke wijziging.
- `tools/scheldeschipper/tekenen/LEESMIJ.md`: de tekenscripts (boten, lading, kaart, routes), met de stappen voor een nieuwe boot of haven.
- `tools/rinkelburcht-*.js`, `tools/racebaas-*.js`, `tools/beestenboel-*.js`: hulpscripts van die games; bovenaan elk script staat wat het doet.
- Deze repo is openbaar: geen namen, sleutels of andere persoonlijke gegevens. Schrijf "de eigenaar".
