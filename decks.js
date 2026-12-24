"use strict";

// Alle klassieke prompts vragen om een zelfstandig naamwoord of een gebeurtenis.
// Daardoor past elke antwoordkaart uit de betreffende categorie ook grammaticaal.
const classicDecks = [
  {
    id: "dating", label: "Dates & flirten",
    prompts: [
      "Wat is de grootste rode vlag op een eerste date?",
      "Wat mag er absoluut niet op mijn datingprofiel staan?",
      "Wat is het geheime ingrediënt van een rampzalige date?",
      "Wat zorgt ervoor dat ik nooit meer een tweede date krijg?",
      "Wat maakte mijn blind date onvergetelijk?",
      "Wat bezorgde mij het meest ongemakkelijke moment in het restaurant?",
      "Wat ontbrak er nog aan mijn totaal mislukte date?",
      "Wat is de slechtste verrassing op Valentijnsdag?"
    ],
    answers: [
      "Een date die eindigt met ‘ik bel je’ en een blokkade.",
      "Een veel te dure fles wijn om indruk te maken.",
      "Een ex die ineens ‘hey stranger’ appt.",
      "Een datingprofiel met ‘ik hou niet van drama’.",
      "Een flirtpoging met de charme van een natte vaatdoek.",
      "Een romantisch diner met voedselvergiftiging als dessert.",
      "Een onverwachte rekening na een ‘gratis’ date.",
      "Een flirt met iemand die crypto als persoonlijkheid heeft.",
      "Een romantische verrassing van de belastingdienst.",
      "Een date met iemand die zijn moeder laat kiezen wat hij aantrekt.",
      "Een PowerPoint over alle vorige relaties.",
      "Een tafel voor twee en een rekening voor zes.",
      "Een date die zijn eigen profielfoto niet herkent.",
      "Een liefdesbrief die begint met ‘Geachte heer/mevrouw’.",
      "Een sollicitatiegesprek vermomd als lunch.",
      "Een ongemakkelijke vergelijking met iemands ex.",
      "Een romantisch uitje naar de wasstraat.",
      "Een liefdesverklaring met typefouten én de verkeerde naam."
    ]
  },
  {
    id: "party", label: "Feest & chaos",
    prompts: [
      "Wat is het geheim van een compleet ontspoord feestje?",
      "Wat zorgde ervoor dat de buren vannacht wakker lagen?",
      "Wat was het hoogtepunt van het vrijgezellenweekend?",
      "Wat is de reden dat ik nooit meer de feestplanning doe?",
      "Wat was het gevolg van die ontspoorde afterparty?",
      "Wat heeft iedereen tijdens het feestje gezien maar niemand gefilmd?",
      "Wat is het laatste wat je bij een chique feest verwacht?",
      "Wat moet ik de volgende ochtend aan mijn vrienden uitleggen?"
    ],
    answers: [
      "Een kater die zelfs Google Calendar niet kan verklaren.",
      "Een dramatische karaokeversie van een liefdesballad.",
      "Een weekendje weg dat eindigt bij de huisartsenpost.",
      "Een vrijgezellenfeest dat juridisch advies nodig heeft.",
      "Een veel te serieuze speech over emotionele beschikbaarheid.",
      "Een voicemail die ik nooit meer durf terug te luisteren.",
      "Een afterparty waar zelfs de planten zich voor schamen.",
      "Een liefdesbrief aan de dj die niet eens aan het draaien was.",
      "Een rookmachine die de brandweer uitnodigt.",
      "Een ballonnenboog die de hele wc blokkeert.",
      "Een danswedstrijd met de uitsmijter als jury.",
      "Een ongevraagde congalijn door de garderobe.",
      "Een taxirit met vier verdwaalde feestgangers.",
      "Een playlist met uitsluitend afscheidsliedjes.",
      "Een onverwachte speech van de bezorger.",
      "Een confettikanon in een kamer met een laag plafond.",
      "Een verjaardagstaart met de naam van een onbekende.",
      "Een nep-award voor de slechtste dansmoves."
    ]
  },
  {
    id: "awkward", label: "Gênante momenten",
    prompts: [
      "Wat is de reden dat ik uit de groepsapp ben gezet?",
      "Wat stuurde ik per ongeluk naar mijn baas?",
      "Wat hadden mijn vrienden nooit over mij mogen ontdekken?",
      "Wat zat er in de familieapp dat daar absoluut niet hoorde?",
      "Wat veroorzaakt een ongemakkelijke stilte tijdens een familiediner?",
      "Wat maakt mijn sollicitatiegesprek onvergetelijk?",
      "Wat is het onderwerp van het volgende roddelverhaal over mij?",
      "Wat hoop ik nooit meer terug te zien in mijn zoekgeschiedenis?"
    ],
    answers: [
      "Een gênante bekentenis in de familieapp.",
      "Een appje van mijn moeder precies op het verkeerde moment.",
      "Een veel te persoonlijke voice memo.",
      "Een groepschat die beter nooit had bestaan.",
      "Een ongemakkelijke ontdekking in de zoekgeschiedenis.",
      "Een selfie met een zeer onflatteuze achtergrond.",
      "Een schermafbeelding van mijn eigen roddelgesprek.",
      "Een autocorrect-blunder met permanente gevolgen.",
      "Een zoekopdracht naar ‘hoe doe ik alsof ik werk’.",
      "Een per ongeluk ingeschakelde microfoon.",
      "Een automatische e-mail met ‘Groetjes, mama’.",
      "Een uitgebreide recensie van mijn eigen ongemakkelijke gedrag.",
      "Een foto van mijn mislukte thuiskapsel.",
      "Een dansfilmpje dat absoluut privé had moeten blijven.",
      "Een bericht bedoeld voor mijn beste vriend.",
      "Een lijst met excuses om niet naar een vergadering te gaan.",
      "Een spraakbericht van zeven minuten zonder enige context.",
      "Een zeer persoonlijke bijnaam die iedereen ineens kent."
    ]
  },
  {
    id: "relationship", label: "Relaties & thuis",
    prompts: [
      "Wat verklaart waarom mijn ex nog steeds boos is?",
      "Wat trof ik aan tijdens een onverwacht bezoek van mijn partner?",
      "Wat kan een romantische avond direct verpesten?",
      "Wat is de slechtste verrassing om thuis te vinden?",
      "Wat maakte ons eerste weekendje samen onvergetelijk?",
      "Wat is het onderwerp van onze volgende relatietherapiesessie?",
      "Wat hoort absoluut niet thuis in een romantische hotelkamer?",
      "Wat hebben mijn schoonouders over mij ontdekt?"
    ],
    answers: [
      "Een bed vol kruimels en twijfelachtige keuzes.",
      "Een buurman die nét iets te enthousiast meeluistert.",
      "Een hotelkamer met dunne muren en luidruchtige buren.",
      "Een bijzonder creatieve smoes om vroeg naar huis te gaan.",
      "Een ontbijt op bed met koude friet.",
      "Een ongemakkelijke ontdekking in de nachtkastla.",
      "Een partner die ‘we moeten praten’ zegt tijdens het ontbijt.",
      "Een gedeelde agenda vol mysterieuze afspraken.",
      "Een berg wasgoed met een eigen postcode.",
      "Een etentje dat ik per ongeluk dubbel geboekt heb.",
      "Een trouwalbum van een stel dat we niet kennen.",
      "Een enorme ruzie over de laatste friet.",
      "Een hotelkamer met uitzicht op een blinde muur.",
      "Een geheime verzameling lelijke mokken.",
      "Een romantisch kaarsje met de geur van oude kaas.",
      "Een verrassingsweekend dat ik een maand te vroeg verklap.",
      "Een wekker die elke zondag om zes uur afgaat.",
      "Een liefdesbrief die eigenlijk een boodschappenlijstje was."
    ]
  },
  {
    id: "absurd", label: "Pure onzin",
    prompts: [
      "Wat is het geheime wapen van de slechtste superheld ooit?",
      "Wat vind je in de minibar van het raarste hotel ter wereld?",
      "Wat zou de mascotte van onze vriendengroep moeten zijn?",
      "Wat krijg je bij aankoop van het meest waardeloze kerstpakket?",
      "Wat wordt het onderwerp van de gekste documentaire ooit?",
      "Wat wordt de nieuwe attractie in het slechtste pretpark?",
      "Wat is het belangrijkste item in mijn overlevingspakket?",
      "Wat zou ik absoluut nooit op de rommelmarkt kopen?"
    ],
    answers: [
      "Een duif met ambitie.",
      "Een wc-borstel met Bluetooth.",
      "Een opblaasbare coach die alleen maar klaagt.",
      "Een boze hamster met een stropdas.",
      "Een koelkast met verlatingsangst.",
      "Een robot die alleen de afwas vies maakt.",
      "Een fles water uit de printer.",
      "Een banaan met een eigen managementteam.",
      "Een onzichtbare paraplu zonder handvat.",
      "Een badjas met ingebouwde deurbel.",
      "Een op afstand bestuurbare bloemkool.",
      "Een gouden trofee voor verkeerd parkeren.",
      "Een sprekende sok met een superioriteitscomplex.",
      "Een cursus professioneel uitstellen.",
      "Een polonaise met alleen kantoormeubilair.",
      "Een miniatuurkasteel voor een zeer veeleisende goudvis.",
      "Een zelfrijdende kruiwagen zonder rem.",
      "Een mysterieuze doos met nóg een mysterieuze doos."
    ]
  }
];

const dareDecks = {
  dare: [
    "Doe twintig seconden alsof je een sportcommentator bent die dit feestje verslaat.",
    "Verkoop een willekeurig voorwerp alsof het een onmisbare luxe-uitvinding is.",
    "Doe een overdreven slow-motion overwinning zonder uitleg.",
    "Imiteer een dier; laat de rest raden welk dier het is.",
    "Verzin een nieuwe bijnaam voor jezelf en presenteer die heel serieus.",
    "Maak een reclameslogan voor de speler links van je.",
    "Houd een dankwoord voor een volkomen verzonnen prijs.",
    "Praat tot je volgende beurt alsof je een nieuwslezer bent.",
    "Doe tien seconden een luchtgitaar-optreden.",
    "Bedenk een dansmove en geef die een naam.",
    "Vertel een waargebeurd verhaal alsof het een spannende filmtrailer is.",
    "Maak met je gezicht drie verschillende emoji's; de rest mag raden.",
    "Beschrijf je ochtendroutine alsof je een internationale beroemdheid bent.",
    "Verzin in vijftien seconden een slogan voor KaartKabaal.",
    "Doe een dramatische scène waarin je afscheid neemt van een lepel.",
    "Zing één zelfverzonnen zin alsof je in een musical speelt.",
    "Geef commentaar op een willekeurig voorwerp alsof het een museumstuk is.",
    "Maak een compliment aan iedere andere speler.",
    "Beeld een bekend beroep uit zonder woorden.",
    "Verzin drie namen voor een band die uit deze groep bestaat.",
    "Vertel je beste slechte grap met een volledig serieus gezicht.",
    "Beschrijf een alledaagse taak alsof het een geheime missie is.",
    "Maak een overdreven koninklijke buiging.",
    "Noem vijf dingen die niet in een supermarkt thuishoren.",
    "Bedenk een absurde feestregel en leg hem uit.",
    "Spreek een zelfverzonnen tongbreker drie keer uit.",
    "Doe alsof je een reisgids bent die deze kamer aanprijst.",
    "Probeer een andere speler aan het lachen te maken zonder die aan te raken.",
    "Beschrijf je droomvakantie met alleen maar drie woorden.",
    "Verzin een nieuw woord en geef er een overtuigende definitie van.",
    "Maak een korte toespraak aan je denkbeeldige fans.",
    "Bedenk een grappige naam voor een denkbeeldige cocktail zonder alcohol."
  ],
  intimacy: [
    "Geef iemand naar keuze een oprecht compliment dat niet over uiterlijk gaat.",
    "Beschrijf je ideale romantische date in dertig seconden.",
    "Vertel welke eigenschap jij onweerstaanbaar charmant vindt.",
    "Verzin een speelse openingszin en draag die voor.",
    "Noem iets kleins waardoor jij je geliefd voelt.",
    "Bedenk drie woorden waarmee je een ideale partner zou beschrijven.",
    "Vertel welke vorm van aandacht jij het meest waardeert.",
    "Schrijf in gedachten een lief briefje en lees het hardop voor.",
    "Beschrijf het meest romantische fictieve filmscenario dat je kunt verzinnen.",
    "Vraag iemand of een knuffel welkom is; respecteer het antwoord.",
    "Geef een compliment aan iemand over diens persoonlijkheid.",
    "Vertel welke muziek volgens jou de perfecte date-sfeer geeft.",
    "Verzin een originele romantische verrassing zonder geld uit te geven.",
    "Beschrijf een gebaar dat jou onmiddellijk op je gemak stelt.",
    "Noem een eigenschap waardoor jij iemand snel vertrouwt.",
    "Maak een korte, overdreven romantische liefdesverklaring aan een kussen.",
    "Vertel wat jij een groene vlag in een relatie vindt.",
    "Vertel hoe jij graag laat merken dat iemand belangrijk voor je is.",
    "Beschrijf een ideaal moment samen zonder telefoons.",
    "Noem iets dat je graag samen met een geliefde zou willen leren.",
    "Vertel wat volgens jou een goede flirt speels én respectvol maakt.",
    "Bedenk een leuke bijnaam voor iemand die jij heel lief vindt.",
    "Vraag de groep welke complimenten zij graag ontvangen en deel jouw antwoord.",
    "Vertel welke woorden jou het meest geruststellen.",
    "Beschrijf een romantisch weekend zonder de bestemming te noemen.",
    "Vertel welk klein gebaar jij nooit zou vergeten.",
    "Noem een grens die jij belangrijk vindt bij flirten en daten.",
    "Maak een denkbeeldige uitnodiging voor een gezellige avond samen.",
    "Vertel wat volgens jou het verschil is tussen aandacht en echte verbinding.",
    "Bedenk een romantisch gebaar dat voor iedereen comfortabel kan zijn.",
    "Vertel welke hobby je graag met een partner zou delen.",
    "Noem iets waar je iemand op een speelse manier mee zou willen verrassen."
  ]
};

const modes = {
  classic: { label: "KaartKabaal", minimum: 2 },
  dare: { label: "Dare or Drink", minimum: 2 },
  intimacy: { label: "Dare or Drink Intimacy 18+", minimum: 2 }
};

function isMode(mode) {
  return typeof mode === "string" && Object.hasOwn(modes, mode);
}
function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Trek elke kaart een keer voordat de stapel opnieuw geschud wordt.
function nextCard(room) {
  const all = room.mode === "classic"
    ? classicDecks.flatMap(deck => deck.prompts.map(text => ({text, category: deck.id, label: deck.label})))
    : dareDecks[room.mode].map(text => ({text}));
  if (!room.deck || !room.deck.length) {
    room.deck = shuffle(all);
    if (room.deck.length > 1 && room.deck[room.deck.length - 1].text === room.prompt) {
      [room.deck[0], room.deck[room.deck.length - 1]] = [room.deck[room.deck.length - 1], room.deck[0]];
    }
  }
  return room.deck.pop();
}
function dealHands(room, category) {
  const deck = classicDecks.find(d => d.id === category);
  const stack = shuffle(deck.answers);
  // 7 unieke kaarten per speler; spreid ook dubbele kaarten over de tafel.
  let offset = 0;
  for (const player of room.players.values()) {
    player.hand = Array.from({length: 7}, (_, i) => stack[(offset + i) % stack.length]);
    offset = (offset + 7) % stack.length;
  }
}
function canVote(room, voter, chosen) {
  return Boolean(chosen && room.players.has(voter) && (room.players.size === 2 || chosen.playerId !== voter));
}
module.exports = { classicDecks, dareDecks, modes, isMode, shuffle, nextCard, dealHands, canVote };
