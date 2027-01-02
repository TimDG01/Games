# Werkafspraken

- Schrijf in het Nederlands: teksten in de games, commitberichten en antwoorden.
- Push wijzigingen direct naar `main`. Pull requests zijn niet nodig; de eigenaar kijkt de code niet na.
- Omdat niemand de code nakijkt: test elke wijziging zelf in de browser (Playwright, ook op telefoonformaat, bv. 390×780)
  en controleer dat er geen fouten in de console staan, voordat je pusht.
- Verhoog bij elke wijziging de versie met `tools/bump-version.sh <versie>` (zie README.md).
- Lees `SPELREGELS-BOUWEN.md` voor je een game maakt, verandert of herstelt, en vul het aan als je iets nieuws leert.
- Nieuwe games: volg de stappen in README.md (map `games/<naam>/`, regel in `GAMES` in `index.html`).
- Ideeën voor later staan per game in `games/<naam>/IDEEEN.md`, en ideeën voor alle games in `IDEEEN.md` in de hoofdmap. Zet nieuwe ideeën daar, en haal ze weg als ze gebouwd zijn.
