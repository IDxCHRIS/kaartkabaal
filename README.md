# KaartKabaal

Twee originele multiplayer partykaartspellen met lobbycodes, gebouwd met Node.js, Express en Socket.IO.

## Starten

Node.js 18 of nieuwer:

```bash
npm ci
npm start
```

Open http://localhost:3000. Verbind vrienden via hetzelfde netwerk of deploy de map naar een Node.js-host met WebSocket-ondersteuning.

## Spellen

Spelers kiezen op het startscherm een van twee spelkaarten. De host kan in de lobby het spel en het aantal rondes of beurten veranderen. Gasten zien welke kaart de host heeft gekozen. Beide games ondersteunen 2–12 spelers en zijn bedoeld voor volwassenen (18+).

### KaartKabaal

- 100 unieke zinnen met één open plek en 180 losse antwoordkaarten.
- Iedere speler krijgt bij het begin van de wedstrijd vijf antwoordkaarten.
- Per ronde speelt iedereen één kaart. Je krijgt direct één nieuwe kaart; de andere vier blijven behouden.
- Na het inleggen worden de ingevulde zinnen anoniem door elkaar getoond.
- Met precies twee spelers mag je op je eigen antwoord stemmen; vanaf drie spelers niet.
- Het antwoord met de meeste stemmen levert de eigenaar één punt op. Bij een gelijk aantal stemmen krijgen alle winnaars één punt.
- Kies 5, 10, 20, 30, 50 of 100 rondes (standaard 10).
- Na de laatste ronde wint de speler met de meeste punten. Gedeelde eerste plaatsen zijn mogelijk.
- De host kan het spel op elk moment vroegtijdig beëindigen. Alleen voltooide rondes tellen mee voor de eindstand.

### Dare or Drink

- 32 onafhankelijke opdrachten. Om de beurt krijgt een speler een kaart.
- De actieve speler kiest: opdracht gedaan, een drankje (alcoholvrij is ook mogelijk) of overslaan.
- Een uitgevoerde opdracht levert één punt op. Drinken en uitvoeren zijn nooit verplicht.
- Kies 5, 10, 20 of 30 beurten (standaard 10). Na de laatste beurt of na vroegtijdig stoppen wordt de eindstand getoond.

De host kan na de einduitslag teruggaan naar de lobby om een nieuw spel te starten. Vraagkaarten worden zonder herhaling getrokken tot de stapel op is. Antwoordkaarten worden pas na hun gespeelde ronde afgelegd en opnieuw geschud zodra de trekstapel leeg is.

## Testen

```bash
npm test
```

De tests draaien met echte Socket.IO-clients en controleren onder meer de handkaarten, het hergebruik van de stapel, stemmen met twee en drie spelers, punten, de einduitslag, vroegtijdig stoppen en lobbyrechten.

## Online zetten

Deploy als Node.js webservice met `npm ci` en `npm start`. Stel indien nodig de omgevingsvariabele `PORT` in. Lobby's worden in het geheugen bewaard en verdwijnen bij een herstart.

## Kaarten aanpassen

De teksten staan in `decks.js`. Elke invulzin in `classicPrompts` heeft precies één `_____` als open plek. `classicAnswers` bevat antwoordfragmenten die in die open plek worden ingevuld, zonder extra lidwoord of afsluitende punt. Zorg voor ruim voldoende unieke antwoorden, ook voor twaalf handen en een volledige ronde. De opdrachten staan in `dareDecks.dare`.
