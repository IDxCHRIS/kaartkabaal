"use strict";

// Eén open plek per zin. Antwoorden zijn zelfstandige naamwoordgroepen of
// genominaliseerde handelingen: zonder verplicht lidwoord, geslacht of getal.
// Daardoor kan een speler elke kaart uit zijn blijvende hand inzetten.
const classicPrompts = [
  "Mijn huisarts schrijft mij voortaan _____ voor tegen stress.",
  "Op mijn datingprofiel staat dat ik geen dag zonder _____ kan.",
  "In de grafrede van mijn opa werd iets gezegd over _____, en toen was het stil.",
  "Voor mijn volgende verjaardag heb ik _____ op mijn verlanglijstje gezet.",
  "Het enige wat mijn schoonouders niet over mij mochten weten, was mijn liefde voor _____.",
  "Bij mijn sollicitatiegesprek bleek dat ik gespecialiseerd ben in _____.",
  "De serveerster vroeg of we nog interesse hadden in _____ als dessert.",
  "Volgens de buurvrouw klonk ons feestje vannacht als _____.",
  "Mijn moeder vond _____ onder mijn bed en eiste onmiddellijk een verklaring.",
  "De gemeente geeft vanaf morgen subsidie voor _____.",
  "Ik heb mijn spaargeld geïnvesteerd in _____ en mijn bank belt sindsdien elke week.",
  "De priester besloot tijdens de huwelijksceremonie _____ ter sprake te brengen.",
  "Mijn verzekeraar weigert een schadeclaim te vergoeden vanwege _____.",
  "Bij de douane moest ik uitleggen waarom ik _____ mee op vakantie nam.",
  "Mijn therapeut vermoedt dat al mijn problemen terug te voeren zijn op _____.",
  "De baas heeft _____ toegevoegd aan de verplichte teamdag.",
  "In plaats van een welkomstdrankje bood het hotel ons _____ aan.",
  "Op mijn cv staat bij bijzondere vaardigheden: ervaring met _____.",
  "Toen de burgemeester _____ onthulde, werd er heel voorzichtig geklapt.",
  "Het restaurant kreeg één ster vanwege _____.",
  "De huisarts zei dat ik _____ voortaan rustig moest opbouwen.",
  "Tijdens het kerstdiner werd mijn vader emotioneel door _____.",
  "Mijn ideale eerste date begint met _____.",
  "De leraar betrapte mij terwijl ik een presentatie voorbereidde over _____.",
  "Op het familiefeest brak ruzie uit over _____.",
  "De enige reden dat ik geen huisdier mag, is mijn eerdere ervaring met _____.",
  "Na drie weken op de camping droom ik vooral van _____.",
  "De kapper vroeg of ik deze keer iets wilde proberen met _____.",
  "In het testament stond dat ik recht had op _____ en verder helemaal niets.",
  "Het nieuwe fitnessprogramma belooft resultaat dankzij _____.",
  "Ik probeer mijn ex terug te winnen met _____.",
  "Op mijn eerste werkdag kreeg ik een spoedcursus in _____.",
  "Volgens de handleiding mag je dit apparaat nooit gebruiken in combinatie met _____.",
  "Het grootste mysterie van de familie blijft _____.",
  "Voor de talentenjacht heb ik maandenlang geoefend met _____.",
  "De reisleider waarschuwde ons voor _____ in het zwembad.",
  "Het perfecte romantische avondje thuis begint met _____.",
  "Ik werd uit de buurtapp gezet na een bericht over _____.",
  "Mijn advocaat adviseert mij om niets meer te zeggen over _____.",
  "De tandarts blijft maar doorvragen over mijn fascinatie voor _____.",
  "Tijdens het teamuitje stond een workshop over _____ op het programma.",
  "Mijn oma denkt nog steeds dat TikTok vooral bestaat uit filmpjes over _____.",
  "De nieuwe attractie in het pretpark draait helemaal om _____.",
  "Mijn collega nam voor zijn afscheid _____ mee naar kantoor.",
  "De buurman dreigt te verhuizen vanwege _____.",
  "Ik kreeg een staande ovatie nadat ik vertelde over _____.",
  "Volgens mijn horoscoop moet ik deze week oppassen voor _____.",
  "De school stuurde een nieuwsbrief met een belangrijke waarschuwing over _____.",
  "Voor het jaarlijkse familieportret koos mijn oom als thema _____.",
  "De eerste les op de rijschool ging verrassend genoeg over _____.",
  "Onze grootste uitvinding zou nooit zijn ontstaan zonder _____.",
  "De bruid vroeg haar gasten tijdens het diner om respect voor _____.",
  "Mijn grootste nachtmerrie begint meestal met _____.",
  "In het wellnesshotel kon ik kiezen uit een massage of _____.",
  "De nieuwe directeur wil binnen een maand meer aandacht voor _____.",
  "De verslaggever stelde mij op straat een ongemakkelijke vraag over _____.",
  "Toen ik thuiskwam, bleek de hele woonkamer in het teken te staan van _____.",
  "Het museum opende een tentoonstelling over _____.",
  "Mijn eerste tatoeage was een eerbetoon aan _____.",
  "De coach beweert dat ons team kampioen kan worden met _____.",
  "Op mijn verlanglijstje voor Sinterklaas stond bovenaan _____.",
  "Iedereen wist dat het vrijgezellenfeest uit de hand liep toen het gesprek ging over _____.",
  "De kinderen konden tijdens de familiedag een demonstratie bekijken van _____.",
  "De uitreiking van de Nobelprijs werd onderbroken door een discussie over _____.",
  "Mijn broer durft sinds de vakantie niet meer te praten over _____.",
  "Het geheim van mijn jeugdige uitstraling is volgens mij _____.",
  "In het plaatselijke café ontstond een nieuwe traditie rond _____.",
  "De politie belde aan met een paar vragen over _____.",
  "Tijdens mijn sollicitatie werd gevraagd of ik ervaring had met _____.",
  "De diëtist vond dat mijn obsessie met _____ niets met voeding te maken had.",
  "Voor mijn huwelijk wil ik absoluut geen speech over _____.",
  "Bij de jaarlijkse APK bleek onze auto niet bestand tegen _____.",
  "De oppas stuurde om middernacht een zorgwekkend bericht over _____.",
  "Het bedrijfsfeest had als dresscode iets geïnspireerd op _____.",
  "Mijn droomhuis heeft een aparte kamer voor _____.",
  "Het nieuwe bordspel draait volledig om _____.",
  "De presentator vroeg of het publiek klaar was voor de grote finale met _____.",
  "Mijn moeder bood haar excuses aan voor mijn jarenlange interesse in _____.",
  "De hele trein keek mijn kant op toen ik begon over _____.",
  "Volgens de dierenarts is mijn huisdier overdreven geïnteresseerd in _____.",
  "De bakker verkoopt sinds kort een speciale editie geïnspireerd op _____.",
  "Op het vliegveld ging het alarm af vanwege een vermoeden van _____.",
  "De nieuwe reclameslogan belooft een beter leven dankzij _____.",
  "Mijn huisgenoot vindt _____ een prima reden om de afwas niet te doen.",
  "De schoolreünie draaide uiteindelijk voornamelijk om _____.",
  "Aan het einde van het sollicitatiegesprek bood de directeur mij _____ aan.",
  "Op de rommelmarkt vond ik eindelijk iets dat mij deed denken aan _____.",
  "Volgens de handleiding is _____ het geheime ingrediënt voor een geslaagde barbecue.",
  "Mijn vrienden hebben een WhatsApp-groep opgericht die alleen maar gaat over _____.",
  "De talkshow moest vroegtijdig stoppen door een discussie over _____.",
  "De reisverzekering biedt verrassend genoeg geen dekking voor _____.",
  "De sportschool introduceert volgende week een les met als thema _____.",
  "Op het vrijgezellenfeest moest de bruidegom een gedicht voordragen over _____.",
  "Bij het verlaten van de lift kreeg ik een ongemakkelijk compliment over _____.",
  "De makelaar vertelde dat het appartement ideaal was voor _____.",
  "In de jaarlijkse familiefoto wilde niemand naast _____ staan.",
  "De directeur had het over innovatie, maar bedoelde eigenlijk _____.",
  "Mijn laatste woorden op het podium gingen natuurlijk over _____.",
  "De beste herinnering aan mijn studententijd heb ik aan _____.",
  "Wanneer ik later rijk en beroemd ben, wil ik bekendstaan om _____."
];

// Eén grote gemengde antwoordstapel, zodat bewaren van vier kaarten zinvol is.
const classicAnswers = [
  "een rectaal onderzoek", "vastzitten in het toilet", "gebruikte panties", "een ei leggen",
  "een scheet met een verrassende afdronk", "een vluchtende tandarts", "een zweetplek in de vorm van Nederland",
  "een verstopte wc met karakter", "een duif met een burn-out", "een frikandel in mijn achterzak",
  "een potje teenkaas", "een onderbroek binnenstebuiten", "een stagiair met grootheidswaanzin",
  "een likkende lama", "een polonaise door een crematorium", "een diarree-aanval in een witte broek",
  "een wanhopige poging tot twerken", "een dikke snor van mayonaise", "een kromme komkommer met ambities",
  "een intiem gesprek met de belastingdienst", "een oma op een elektrische step", "een bezwete yogales",
  "een enkele sok met een verleden", "een emotionele speech over fritessaus", "een geheim dubbelleven als tuinkabouter",
  "een huilende gehaktbal", "een verdwaalde rol toiletpapier", "een kapotte dildo in de kringloopwinkel",
  "een handdoek die al drie weken nat is", "een kaassoufflé onder mijn kussen", "een ongemakkelijk proefritje op een scootmobiel",
  "een ingegroeide teennagel", "een kunstgebit in de soep", "een vergeten tampon in de rugzak",
  "een dramatische aflevering van mijn darmflora", "een onverwachte ontmoeting met een naaktslak",
  "een glitterpak dat veel te strak zit", "een opblaasbare krokodil met bindingsangst",
  "een bejaarde hamster met een identiteitscrisis", "een angstige goudvis in therapie",
  "een driedubbele onderkin op de pasfoto", "een beschimmelde boterham uit 2014",
  "een horrorverhaal uit de nachtkastla", "een sok die aan het plafond plakt",
  "een romantisch diner bij de snackbar", "een overenthousiaste proctoloog",
  "een verzameling afgeknipte nagels", "een belachelijk klein handdoekje",
  "een gender reveal voor een aardappel", "een boze meeuw met een zak patat",
  "een toiletbril met Bluetooth", "een dramatische sprong over een plas",
  "een uitgebreid rapport over mijn stoelgang", "een reclamefolder voor aambeienzalf",
  "een huilbui in de IKEA", "een sollicitatiegesprek in een badjas",
  "een zak diepvrieserwten op mijn voorhoofd", "een levensgrote kartonnen versie van mezelf",
  "een neusspray met persoonlijke problemen", "een vriendschap met een vuilnisbak",
  "een collectieve niesbui", "een krappe lift vol zweterige mensen",
  "een zeer persoonlijke bijnaam", "een noodpakket met kroketten",
  "een verjaardagstaart met de verkeerde naam", "een opblaasbare date",
  "een nachtelijke zoektocht naar mijn broek", "een pakketje van de douane",
  "een beroemdheid met een pruik van spaghetti", "een roadtrip met zes geiten",
  "een onverwachte rekening van de dierenarts", "een pizzadoos vol schaamte",
  "een natte vaatdoek met een eigen mening", "een jacuzzi vol soep",
  "een magnetron vol sokken", "een vergeten lunch onder de motorkap",
  "een willekeurige wildvreemde die me papa noemt", "een gênante voice memo in de familieapp",
  "een verwend konijn met een advocaat", "een trouwring uit een kauwgomballenautomaat",
  "een verrassingsbezoek van mijn ex", "een opvliegende kip in de slaapkamer",
  "een danswedstrijd met een stofzuiger", "een geheime kelder vol tuinstoelen",
  "een brandalarm tijdens een toiletbezoek", "een gênante scan van mijn billen",
  "een hilarisch slechte imitatie van een koe", "een wc-borstel in een cadeaudoos",
  "een groep roddelende flamingo's", "een nep-snor op een paspoortfoto",
  "een ongevraagd advies over mijn liefdesleven", "een ongepast geluid in een stille bibliotheek",
  "een sokpop die mijn manager is geworden", "een kleffe pannenkoek in mijn portemonnee",
  "een verdwaalde schoonmoeder", "een huwelijksaanzoek met een kapsalon",
  "een reuzenzak condooms bij de kassa", "een ongemakkelijke bodycheck",
  "een huilende clown op een kinderfeestje", "een abrupt einde aan mijn toiletpauze",
  "een krokodil in een gebreide trui", "een tupperwarebak vol geheimen",
  "een ongemakkelijke röntgenfoto", "een gênante erectie van een springkussen",
  "een natte broek na een niesbui", "een propje papier met een grote droom",
  "een fles parfum met de geur van augurken", "een scheve string aan de waslijn",
  "een plakkerige afstandsbediening", "een opblaasbare eenhoorn met pech",
  "een borstkas vol mislukte tatoeages", "een pratende cactus die mij beledigt",
  "een woedende tante bij de barbecue", "een onverklaarbare hoeveelheid glitter tussen mijn tenen",
  "een misplaatste deodorantreclame", "een toiletbezoek van drie kwartier",
  "een zakje chips dat luider klinkt dan de film", "een mysterieuze deuk op mijn voorhoofd",
  "een veel te enthousiaste fysiotherapeut", "een selfie waarop alleen mijn neus staat",
  "een onverwacht collectief boertje", "een karaoke-optreden van mijn schoonvader",
  "een bureau vol lege sausbakjes", "een fotolijstje met mijn ex erin",
  "een verwarde goochelaar in ondergoed", "een familieruzie over een magnetron",
  "een kantoorstoel die piept bij iedere beweging", "een ongevraagd voetbad",
  "een wanhopige poging tot moonwalken", "een papieren kroon met een vlek erop",
  "een rat die doet alsof hij mijn baas is", "een goudkleurige rollator",
  "een bak yoghurt in mijn sportschoenen", "een album vol ongemakkelijke selfies",
  "een volledig mislukte poging tot flirten", "een tandenborstel met een verdachte geschiedenis",
  "een piepkleine cowboyhoed", "een onzichtbare hand in de zak chips",
  "een professioneel schetenkussen", "een gênante bult in mijn joggingbroek",
  "een polsbandje van een feestje waar ik niet was", "een ongevraagd interview op de wc",
  "een briefje van de dokter met drie uitroeptekens", "een huilend standbeeld",
  "een natgespetterde stropdas", "een cursus romantisch strijken",
  "naakt in een slapende pose op de bank liggen", "met de broek op de enkels de deurbel beantwoorden",
  "de hele nacht boeren laten", "in mijn slaap een bestelling plaatsen",
  "achteruit in een winkelwagentje zitten", "doen alsof ik een brandweerman ben",
  "mijn sokken opeten in een nachtmerrie", "in een vuilniszak naar een gala gaan",
  "een banaan in mijn broekzak vergeten", "per ongeluk mijn oma op mute zetten",
  "een kip leren highfiven", "met mijn billen tegen de kerkbank botsen",
  "met twee linkerhanden een taart versieren", "een buitenaards wezen in de badkamer",
  "een verdacht grote pot pindakaas", "een audiosysteem in de wc-pot",
  "een knuffelbeer met ruzie", "een scheur in mijn netste broek",
  "een hond die applaus verwacht", "een emmer vol afgekeurde bitterballen",
  "een zwemshort met zakken vol zand", "een ongeopende liefdesbrief uit de jaren negentig",
  "een op afstand bedienbare poffertjespan", "een overbodige operatie aan mijn ego",
  "een vermiste wenkbrauw", "een op maat gemaakte neushaartrimmer",
  "een pepermuntje met de smaak van knoflook", "een prijswinnende snurkende oom",
  "een wekker met een existentiële crisis", "een hamster die DJ wil worden",
  "een uiterst verdachte zak wasmiddel", "een ei met een paspoort",
  "een lege doos met een emotionele bijsluiter", "een staande ovatie voor mijn toiletgang"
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
  ]
};

const modes = {
  classic: { label: "KaartKabaal", minimum: 2, roundLimits: [5, 10, 20, 30, 50, 100] },
  dare: { label: "Dare or Drink", minimum: 2, roundLimits: [5, 10, 20, 30] }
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

// Schud pas opnieuw wanneer de volledige vragen- of opdrachtenstapel op is.
function nextCard(room) {
  const all = room.mode === "classic" ? classicPrompts : dareDecks[room.mode];
  if (!room.deck || !room.deck.length) {
    room.deck = shuffle(all);
    if (room.deck.length > 1 && room.deck[room.deck.length - 1] === room.prompt) {
      [room.deck[0], room.deck[room.deck.length - 1]] = [room.deck[room.deck.length - 1], room.deck[0]];
    }
  }
  return room.deck.pop();
}
function drawAnswer(room) {
  if (!room.answerDeck.length) {
    room.answerDeck = shuffle(room.answerDiscard);
    room.answerDiscard = [];
  }
  // In-game kaarten worden nooit in de trek- of aflegstapel geplaatst.
  if (!room.answerDeck.length) throw new Error("Onvoldoende antwoordkaarten");
  return room.answerDeck.pop();
}
function dealHands(room) {
  room.answerDeck = shuffle(classicAnswers);
  room.answerDiscard = [];
  for (const player of room.players.values()) {
    player.hand = Array.from({length: 5}, () => drawAnswer(room));
  }
}
function canVote(room, voter, chosen) {
  return Boolean(chosen && room.players.has(voter) && (room.players.size === 2 || chosen.playerId !== voter));
}
module.exports = { classicPrompts, classicAnswers, dareDecks, modes, isMode, shuffle, nextCard, drawAnswer, dealHands, canVote };
