# KaartKabaal

Een origineel multiplayer partykaartspel met lobbycodes, gebouwd met Node.js, Express en Socket.IO.

## Lokaal starten

Node.js 18 of nieuwer:

```bash
npm install
npm start
```

Open http://localhost:3000. Laat vrienden op hetzelfde netwerk jouw lokale IP-adres openen, of deploy de map naar een Node.js-host om online te spelen.

## Spellen

Kies bij het aanmaken van een lobby een van drie spelmodi. De host kan het spel in de lobby wijzigen; gasten gebruiken dezelfde lobbycode. Alle spellen ondersteunen 2–12 spelers en zijn bedoeld voor volwassenen (18+).

### KaartKabaal

- Iedere ronde krijgen spelers zeven unieke kaarten uit dezelfde thematische groep als de vraag.
- Iedereen speelt één antwoordkaart; daarna worden de kaarten in willekeurige volgorde getoond.
- Met precies twee spelers mag je op je eigen kaart stemmen. Vanaf drie spelers niet.
- De kaart(en) met de meeste stemmen winnen. Bij gelijkspel krijgt iedere winnaar één punt.
- De host start de volgende ronde.

### Dare or Drink

- Om de beurt krijgt een speler een willekeurige grappige opdracht.
- Alleen de actieve speler kan kiezen: opdracht gedaan, een drankje (alcoholvrij is ook mogelijk) of overslaan.
- Een uitgevoerde opdracht levert één punt op. De host gaat door naar de volgende speler.
- Drinken is nooit verplicht.

### Dare or Drink Intimacy 18+

- Dezelfde beurtstructuur, met een aparte stapel romantische, flirterige en persoonlijke opdrachten voor volwassenen.
- Iedereen mag zonder uitleg overslaan. Opdrachten met anderen worden alleen gedaan als iedereen ermee instemt.
- Leeftijdsbevestiging is verplicht; dit is geen officiële leeftijdscontrole.

De host kan teruggaan naar de lobby, waarbij de huidige score en spel worden gereset. Kaarten worden pas herhaald nadat de betreffende stapel is doorlopen.

## Testen

```bash
npm test
```

De tests draaien met echte Socket.IO-clients, en controleren onder meer de spelmodi, het stemmen, de beurtstructuur en de leeftijdsbevestiging.

## Online zetten

Deploy als Node.js webservice met `npm ci` en `npm start`. Stel indien nodig de omgevingsvariabele `PORT` in. Zorg voor ondersteuning van WebSockets/Socket.IO. Lobby's worden in het geheugen bewaard en verdwijnen bij een herstart.

## Kaarten aanpassen

De kaartteksten staan in `decks.js`. Elke klassieke groep bevat bijpassende vragen en antwoordkaarten. Voeg minimaal zeven unieke antwoordkaarten per groep toe (bij voorkeur veel meer). De twee Dare or Drink-spellen hebben ieder hun eigen stapel.
