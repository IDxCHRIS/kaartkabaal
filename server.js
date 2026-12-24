const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const rooms = new Map();
const hands = [
  [
    "Een date die eindigt met: ‘ik bel je’ en een blokkade.",
    "Een kater die zelfs Google Calendar niet kan verklaren.",
    "Een veel te dure fles wijn om indruk te maken.",
    "Een ex die ineens ‘hey stranger’ appt.",
    "Een gênante fetisj die per ongeluk in de familieapp belandt.",
    "Een trio waar alleen de planning soepel verliep.",
    "Een dronken karaokeversie van ‘Total Eclipse of the Heart’.",
    "Een bed vol kruimels en twijfelachtige keuzes.",
    "Een seksspeeltje met meer batterijen dan mijn afstandsbediening.",
    "Een openingszin die direct een straatverbod verdient.",
    "Een soa-test als romantisch cadeau.",
    "Een slippertje met de slechtste timing ooit.",
    "Een naaktfoto die naar de verkeerde groepsapp gaat.",
    "Een buurman die nét iets te enthousiast meeluistert.",
    "Een datingprofiel met ‘ik hou niet van drama’.",
    "Een weekendje weg dat eindigt bij de huisartsenpost.",
    "Een striptease met de motoriek van een kapotte printer.",
    "Een pornofilmtitel die verdacht veel op mijn leven lijkt.",
    "Een dronken speech over mijn emotionele beschikbaarheid.",
    "Een Airbnb met een camera die er niet hoort te zijn.",
    "Een flirtpoging met de charme van een natte vaatdoek.",
    "Een romantisch diner met voedselvergiftiging als dessert.",
    "Een onverwachte rekening na een ‘gratis’ date.",
    "Een appje van mijn moeder precies op het verkeerde moment.",
    "Een vrijgezellenfeest dat juridisch advies nodig heeft.",
    "Een seksspeeltje dat klinkt alsof het opstijgt.",
    "Een ongemakkelijke stilte na de vraag: ‘was het lekker?’.",
    "Een slippertje met iemand uit de managementlaag.",
    "Een fles tequila en een gebrek aan zelfrespect.",
    "Een hotelkamer met dunne muren en luidruchtige buren.",
    "Een bijzonder creatieve smoes om niet te hoeven blijven slapen.",
    "Een morning-after ontbijt met spijt en koude friet.",
    "Een date die ‘spiritueel’ blijkt te betekenen: geen baan.",
    "Een pornofilmplot met een nog slechter script dan dit spel.",
    "Een dronken voicemail die ik nooit meer kan terugluisteren.",
    "Een ongemakkelijke ontdekking in de nachtkastla.",
    "Een flirt met iemand die ‘crypto’ als persoonlijkheid heeft.",
    "Een veel te expliciete voice memo.",
    "Een weekend zonder grenzen, behalve het budget.",
    "Een romantische verrassing van de belastingdienst.",
    "Een groepschat die beter nooit had bestaan.",
    "Een partner die ‘we moeten praten’ zegt tijdens het ontbijt.",
    "Een wel heel enthousiaste massage aan huis.",
    "Een date met iemand die zijn moeder laat kiezen wat hij aantrekt.",
    "Een afterparty waar zelfs de planten zich voor schamen.",
    "Een gewaagde outfit die vooral de buren wakker houdt.",
    "Een liefdesbrief geschreven onder invloed van drie espresso martini’s.",
    "Een ongemakkelijke ontdekking in de zoekgeschiedenis.",
    "Een bedankje na de seks dat klinkt als een klantenenquête.",
    "Een romantische avond met een lege condoomautomaat."
  ],
  [
    "Wat je absoluut niet op je datingprofiel moet zetten.",
    "De slechtste reden om iemand mee naar huis te nemen.",
    "Wat mijn buren vannacht waarschijnlijk hebben gehoord.",
    "Het geheime ingrediënt van een rampzalige date.",
    "Wat je nooit tegen je schoonouders moet zeggen na drie glazen wijn.",
    "De reden dat ik uit de groepsapp ben gezet.",
    "Wat er écht gebeurde tijdens dat vrijgezellenweekend.",
    "Mijn meest twijfelachtige talent in bed is…",
    "Wat de dokter liever niet op een maandag hoort.",
    "De slechtste manier om een romantische avond te beginnen.",
    "Wat je vindt naast mijn bed en liever niet wilt aanraken.",
    "De officiële slogan van een dubieuze datingapp.",
    "Wat ik bedoel als ik zeg: ‘ik ben zo terug’.",
    "De reden dat mijn ex nog steeds boos is.",
    "Wat absoluut niet thuishoort in een hotelreview.",
    "Het meest ongemakkelijke cadeau voor Valentijnsdag.",
    "Wat je beter niet kunt googelen tijdens een familiediner.",
    "De slechtste openingszin aller tijden.",
    "Wat mijn therapeut op mijn dossier heeft geschreven.",
    "De reden dat de buren de politie belden.",
    "Wat ik na middernacht nooit meer moet bestellen.",
    "Het nieuwe televisieprogramma waar niemand om vroeg.",
    "Wat je niet wilt horen tijdens een romantische massage.",
    "De grootste rode vlag op een eerste date.",
    "Mijn persoonlijke definitie van ‘een avond om nooit te vergeten’.",
    "Wat ik per ongeluk naar mijn baas stuurde.",
    "Het enige dat nog ontbrak aan deze toch al rampzalige avond.",
    "Wat er gebeurt als je ‘nog eentje dan’ zegt.",
    "De slechtste manier om te vragen of iemand single is.",
    "Wat absoluut niet in de minibar thuishoort.",
    "Mijn geheim voor een succesvolle one-nightstand is…",
    "De reden dat ik nooit meer truth or dare speel.",
    "Wat je niet moet roepen in een stil restaurant.",
    "De meest verdachte reden om je telefoon op vliegtuigstand te zetten.",
    "Wat mijn vrienden nooit over mij hadden mogen ontdekken.",
    "Het motto van een club waar je niet met je ouders naartoe gaat.",
    "Wat je krijgt als je lust, alcohol en slechte beslissingen combineert.",
    "De meest ongemakkelijke zin om naakt te zeggen.",
    "Wat mijn zoekgeschiedenis over mij verraadt.",
    "De reden dat ik voortaan mijn eigen taxi bestel."
  ]
];

const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const code = () => crypto.randomBytes(3).toString("hex").toUpperCase();
function publicRoom(room, viewerId) {
  return {
    code: room.code, hostId: room.hostId, phase: room.phase, round: room.round,
    prompt: room.prompt, players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, score: p.score, isHost: p.id === room.hostId
    })),
    submissions: ["voting", "result"].includes(room.phase) ? room.submissions.map(s => ({ id: s.id, text: s.text, isOwn: s.playerId === viewerId })) : [],
    submittedPlayerIds: room.submissions.map(s => s.playerId),
    votedPlayerIds: [...room.votes.keys()],
    voteCounts: room.phase === "result" ? Object.fromEntries(room.submissions.map(s => [s.id, [...room.votes.values()].filter(id => id === s.id).length])) : {},
    winnerIds: room.winnerIds || []
  };
}
function emitRoom(room) { for (const player of room.players.values()) io.to(player.id).emit("room:update", publicRoom(room, player.id)); }
function deal(room, player) {
  player.hand = Array.from({length: 7}, () => pick(hands[0]));
}
function startRound(room) {
  room.phase = "playing";
  room.round += 1;
  room.prompt = pick(hands[1]);
  room.submissions = [];
  room.winnerIds = [];
  room.votes = new Map();
  room.players.forEach(p => { deal(room, p); io.to(p.id).emit("hand:update", p.hand); });
  emitRoom(room);
}

io.on("connection", socket => {
  socket.on("room:create", ({name}, cb) => {
    const clean = String(name || "").trim().slice(0, 18);
    if (!clean) return cb?.({error: "Vul eerst je naam in."});
    let roomCode;
    do { roomCode = code(); } while (rooms.has(roomCode));
    const room = {code: roomCode, hostId: socket.id, phase: "lobby", round: 0, prompt: "", players: new Map(), submissions: [], votes: new Map(), winnerIds: []};
    room.players.set(socket.id, {id: socket.id, name: clean, score: 0, hand: []});
    rooms.set(roomCode, room);
    socket.join(roomCode);
    cb?.({code: roomCode});
    emitRoom(room);
  });

  socket.on("room:join", ({code: raw, name}, cb) => {
    const roomCode = String(raw || "").trim().toUpperCase();
    const clean = String(name || "").trim().slice(0, 18);
    const room = rooms.get(roomCode);
    if (!clean) return cb?.({error: "Vul eerst je naam in."});
    if (!room) return cb?.({error: "Deze lobbycode bestaat niet (meer)."});
    if (room.phase !== "lobby") return cb?.({error: "Deze ronde is al begonnen. Vraag de host om een nieuwe lobby."});
    if (room.players.size >= 12) return cb?.({error: "Deze lobby zit vol (maximaal 12 spelers)."});
    if ([...room.players.values()].some(p => p.name.toLowerCase() === clean.toLowerCase())) return cb?.({error: "Deze naam wordt al gebruikt."});
    room.players.set(socket.id, {id: socket.id, name: clean, score: 0, hand: []});
    socket.join(roomCode);
    cb?.({code: roomCode});
    emitRoom(room);
  });

  socket.on("game:start", () => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.hostId !== socket.id) return;
    if (room.players.size < 2) return socket.emit("notice", "Je hebt minimaal 2 spelers nodig.");
    startRound(room);
  });

  socket.on("card:play", ({card}) => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.phase !== "playing") return;
    const player = room.players.get(socket.id);
    if (room.submissions.some(s => s.playerId === socket.id)) return;
    if (!player.hand.includes(card)) return;
    player.hand = player.hand.filter(c => c !== card);
    room.submissions.push({id: crypto.randomUUID(), playerId: socket.id, text: String(card).slice(0, 120)});
    socket.emit("hand:update", player.hand);
    if (room.submissions.length === room.players.size) {
      room.phase = "voting";
      room.votes = new Map();
    }
    emitRoom(room);
  });

  socket.on("game:vote", ({submissionId}) => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.phase !== "voting") return;
    if (room.votes.has(socket.id)) return;
    const chosen = room.submissions.find(s => s.id === submissionId);
    if (!chosen || chosen.playerId === socket.id) return;
    room.votes.set(socket.id, submissionId);
    if (room.votes.size === room.players.size) {
      const counts = new Map(room.submissions.map(s => [s.id, 0]));
      for (const id of room.votes.values()) counts.set(id, (counts.get(id) || 0) + 1);
      const high = Math.max(...counts.values());
      room.winnerIds = room.submissions.filter(s => counts.get(s.id) === high).map(s => s.playerId);
      room.winnerIds.forEach(id => { const player = room.players.get(id); if (player) player.score += 1; });
      room.phase = "result";
    }
    emitRoom(room);
  });

  socket.on("game:next", () => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.hostId !== socket.id || room.phase !== "result") return;
    startRound(room);
  });

  socket.on("disconnect", () => {
    for (const [roomCode, room] of rooms) {
      if (!room.players.has(socket.id)) continue;
      room.players.delete(socket.id);
      if (room.players.size === 0) rooms.delete(roomCode);
      else {
        if (room.hostId === socket.id) room.hostId = room.players.keys().next().value;
        room.votes.delete(socket.id);
        room.submissions = room.submissions.filter(s => s.playerId !== socket.id);
        if (room.phase !== "lobby" && room.players.size < 2) room.phase = "lobby";
        emitRoom(room);
      }
    }
  });
});

server.listen(PORT, () => console.log(`Partyspel draait op http://localhost:${PORT}`));
