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
  ["Een veel te enthousiaste motivational speaker", "Een koelkast vol mysterieuze bakjes", "Een gênante groepsapp", "Een ongevraagde TED-talk", "Een duif met ambitie", "Een bijzonder slechte smoes", "Een vergeten wachtwoord", "Een onverwachte polonaise", "Een natte sok", "Een hobby die uit de hand liep", "Een dramatische voice memo", "Een verdacht goedkope goocheltruc", "Een familietraditie waar niemand om vroeg", "Een robot met bindingsangst", "Een buurman die alles weet", "Een culinair experiment", "Een ongemakkelijke stilte", "Een influencer in het wild", "Een parkeerboete met gevoelens", "Een zeer specifieke complottheorie"],
  ["Wat absoluut niet thuishoort op een eerste date.", "Het geheime ingrediënt van een geslaagd feestje.", "De reden dat de groepschat ontploft.", "Wat je nooit tegen je schoonouders moet zeggen.", "De nieuwe olympische sport.", "Wat er écht in de kelder gebeurt.", "De slechtste manier om indruk te maken.", "Het thema van mijn autobiografie.", "Wat de wereld nodig heeft, maar niemand durft te vragen.", "De officiële mascotte van maandagochtend.", "Wat je vindt als je te diep googelt.", "De reden dat aliens ons overslaan.", "Het volgende grote wellness-trendje.", "Wat je absoluut niet wilt horen van je tandarts."]
];

const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const code = () => crypto.randomBytes(3).toString("hex").toUpperCase();
function publicRoom(room) {
  return {
    code: room.code, hostId: room.hostId, phase: room.phase, round: room.round,
    prompt: room.prompt, players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, score: p.score, isHost: p.id === room.hostId
    })),
    submissions: room.phase === "judge" ? room.submissions.map(s => ({ id: s.id, text: s.text })) : [],
    winnerId: room.winnerId || null
  };
}
function emitRoom(room) { io.to(room.code).emit("room:update", publicRoom(room)); }
function deal(room, player) {
  player.hand = Array.from({length: 7}, () => pick(hands[0]));
}
function startRound(room) {
  room.phase = "playing";
  room.round += 1;
  room.prompt = pick(hands[1]);
  room.submissions = [];
  room.winnerId = null;
  room.players.forEach(p => { if (p.id !== room.hostId) deal(room, p); });
  emitRoom(room);
}

io.on("connection", socket => {
  socket.on("room:create", ({name}, cb) => {
    const clean = String(name || "").trim().slice(0, 18);
    if (!clean) return cb?.({error: "Vul eerst je naam in."});
    let roomCode;
    do { roomCode = code(); } while (rooms.has(roomCode));
    const room = {code: roomCode, hostId: socket.id, phase: "lobby", round: 0, prompt: "", players: new Map(), submissions: [], winnerId: null};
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
    if (room.players.size < 3) return socket.emit("notice", "Je hebt minimaal 3 spelers nodig.");
    startRound(room);
  });

  socket.on("card:play", ({card}) => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.phase !== "playing" || socket.id === room.hostId) return;
    const player = room.players.get(socket.id);
    if (room.submissions.some(s => s.playerId === socket.id)) return;
    if (!player.hand.includes(card)) return;
    player.hand = player.hand.filter(c => c !== card);
    room.submissions.push({id: crypto.randomUUID(), playerId: socket.id, text: String(card).slice(0, 120)});
    socket.emit("hand:update", player.hand);
    const eligible = [...room.players.keys()].filter(id => id !== room.hostId);
    if (room.submissions.length === eligible.length) {
      room.phase = "judge";
    }
    emitRoom(room);
  });

  socket.on("game:choose", ({submissionId}) => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.hostId !== socket.id || room.phase !== "judge") return;
    const chosen = room.submissions.find(s => s.id === submissionId);
    if (!chosen) return;
    room.players.get(chosen.playerId).score += 1;
    room.winnerId = chosen.playerId;
    room.phase = "result";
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
        if (room.phase !== "lobby" && room.players.size < 3) room.phase = "lobby";
        emitRoom(room);
      }
    }
  });
});

server.listen(PORT, () => console.log(`Partyspel draait op http://localhost:${PORT}`));
