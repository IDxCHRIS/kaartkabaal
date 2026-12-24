# KaartKabaal

Een origineel multiplayer partykaartspel met lobbycodes, gebouwd met Node.js, Express en Socket.IO.

## Lokaal starten

1. Installeer Node.js 18 of nieuwer.
2. Pak deze map uit en open een terminal in de projectmap.
3. Voer uit:

   ```bash
   npm install
   npm start
   ```

4. Open http://localhost:3000.
5. Laat vrienden op hetzelfde netwerk jouw lokale IP-adres openen, of deploy de map naar een Node.js-host om online te spelen.

## Spelregels

- Eén speler maakt een lobby en deelt de lobbycode.
- Minimaal 2 spelers, maximaal 12.
- Iedere speler krijgt 7 antwoordkaarten en legt per ronde één kaart in.
- Als iedereen een kaart heeft ingelegd, worden de antwoorden anoniem getoond.
- Iedere speler stemt op het grappigste antwoord; je kunt niet op je eigen kaart stemmen.
- De kaart(en) met de meeste stemmen winnen. Bij gelijkspel krijgen alle winnaars een punt.
- De host start de volgende ronde, maar speelt en stemt net als iedereen mee.

## Online zetten

Deploy als Node.js webservice met `npm install` en `npm start`. Stel indien nodig de omgevingsvariabele `PORT` in. De host moet een platform kiezen dat WebSockets/Socket.IO ondersteunt.

## Aanpassen

De kaartteksten staan bovenaan in `server.js` in de arrays `hands[0]` (antwoordkaarten) en `hands[1]` (promptkaarten). Voeg eigen kaartteksten toe om het spel persoonlijker te maken.
