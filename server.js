"use strict";
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");
const path = require("path");
const { modes, isMode, shuffle, nextCard, drawAnswer, dealHands, canVote } = require("./decks");

const DEFAULT_ROUND_LIMIT = 10;
const ACTIVE_PHASES = ["playing", "voting", "result", "dare", "dareResult"];

function createGameServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server);
  const rooms = new Map();
  app.use(express.static(path.join(__dirname, "public")));

  const makeCode = () => crypto.randomBytes(3).toString("hex").toUpperCase();
  const playerName = name => String(name || "").trim().slice(0, 18);
  const notice = (socket, message) => socket.emit("notice", message);
  function roomFor(socket) {
    return rooms.get(socket.data.roomCode);
  }
  function publicRoom(room, viewerId) {
    const reveal = ["voting", "result"].includes(room.phase) ||
      (room.phase === "finished" && room.lastRoundComplete && room.mode === "classic");
    const showVotes = room.phase === "result" ||
      (room.phase === "finished" && room.lastRoundComplete && room.mode === "classic");
    return {
      code: room.code, hostId: room.hostId, mode: room.mode,
      phase: room.phase, round: room.round, roundLimit: room.roundLimit,
      completedRounds: room.completedRounds, gameId: room.gameId,
      prompt: room.prompt, allowSelfVote: room.players.size === 2,
      activePlayerId: room.activePlayerId, activePlayerName: room.activePlayerName,
      dareOutcome: room.dareOutcome,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, score: p.score, isHost: p.id === room.hostId
      })),
      submissions: reveal
        ? room.submissions.map(s => ({id: s.id, text: s.text, isOwn: s.playerId === viewerId})) : [],
      submittedPlayerIds: room.submissions.map(s => s.playerId),
      votedPlayerIds: [...room.votes.keys()],
      voteCounts: showVotes
        ? Object.fromEntries(room.submissions.map(s => [s.id, [...room.votes.values()].filter(id => id === s.id).length])) : {},
      winnerIds: room.winnerIds, finalWinnerIds: room.finalWinnerIds,
      finalStandings: room.finalStandings, endReason: room.endReason,
      lastRoundComplete: room.lastRoundComplete
    };
  }
  function emitRoom(room) {
    for (const player of room.players.values()) io.to(player.id).emit("room:update", publicRoom(room, player.id));
  }
  function resetGame(room) {
    Object.assign(room, {
      phase: "lobby", round: 0, completedRounds: 0, prompt: "", deck: [],
      answerDeck: [], answerDiscard: [], gameId: crypto.randomUUID(),
      submissions: [], votes: new Map(), winnerIds: [], activePlayerId: null,
      activePlayerName: "", dareOutcome: null, turnQueue: [],
      finalWinnerIds: [], finalStandings: [], endReason: null, lastRoundComplete: false
    });
    for (const player of room.players.values()) {
      player.score = 0;
      player.hand = [];
      io.to(player.id).emit("hand:update", []);
    }
  }
  function finishGame(room, reason) {
    // De stand wordt bevroren, zodat het vertrek van een speler de uitslag niet wijzigt.
    room.phase = "finished";
    room.endReason = reason;
    room.finalStandings = [...room.players.values()]
      .map(({id, name, score}) => ({id, name, score}))
      .sort((a,b) => b.score - a.score);
    const highest = room.finalStandings[0]?.score || 0;
    room.finalWinnerIds = highest > 0
      ? room.finalStandings.filter(p => p.score === highest).map(p => p.id) : [];
    // Laat bij vroegtijdig stoppen geen onbeoordeelde antwoorden van anderen zien.
    if (!room.lastRoundComplete) {
      room.submissions = [];
      room.votes = new Map();
      room.winnerIds = [];
    }
  }
  function completeRound(room, phase) {
    room.lastRoundComplete = true;
    room.completedRounds++;
    room.phase = phase;
    if (room.completedRounds >= room.roundLimit) finishGame(room, "completed");
  }
  function startRound(room) {
    if (room.completedRounds >= room.roundLimit) {
      finishGame(room, "completed");
      emitRoom(room);
      return;
    }
    // Afgespeelde kaarten mogen pas na de ronde opnieuw in de aflegstapel komen.
    if (room.mode === "classic") room.answerDiscard.push(...room.submissions.map(s => s.text));
    room.round = room.completedRounds + 1;
    room.prompt = nextCard(room);
    room.submissions = [];
    room.winnerIds = [];
    room.votes = new Map();
    room.dareOutcome = null;
    room.lastRoundComplete = false;
    if (room.mode === "classic") {
      room.phase = "playing";
      // Niet opnieuw delen: exact dezelfde hand blijft beschikbaar.
    } else {
      room.phase = "dare";
      room.turnQueue = room.turnQueue.filter(id => room.players.has(id));
      if (!room.turnQueue.length) room.turnQueue = [...room.players.keys()];
      room.activePlayerId = room.turnQueue.shift();
      room.turnQueue.push(room.activePlayerId);
      room.activePlayerName = room.players.get(room.activePlayerId).name;
    }
    emitRoom(room);
  }
  function beginVoting(room) {
    room.phase = "voting";
    room.submissions = shuffle(room.submissions);
    room.votes = new Map();
  }
  function finishVotingIfReady(room) {
    if (room.phase !== "voting" || room.votes.size !== room.players.size) return;
    const counts = new Map(room.submissions.map(s => [s.id, 0]));
    for (const id of room.votes.values()) counts.set(id, (counts.get(id) || 0) + 1);
    const high = Math.max(...counts.values());
    room.winnerIds = room.submissions.filter(s => counts.get(s.id) === high).map(s => s.playerId);
    for (const id of room.winnerIds) {
      const player = room.players.get(id);
      if (player) player.score++;
    }
    completeRound(room, "result");
  }
  function sameRound(room, data) {
    return data?.round === room.round && data?.gameId === room.gameId;
  }
  function removePlayer(socket) {
    const room = roomFor(socket);
    if (!room) return;
    const departing = room.players.get(socket.id);
    socket.leave(room.code);
    delete socket.data.roomCode;
    if (room.mode === "classic" && departing) room.answerDiscard.push(...departing.hand);
    room.players.delete(socket.id);
    if (!room.players.size) {
      rooms.delete(room.code);
      return;
    }
    if (room.hostId === socket.id) room.hostId = room.players.keys().next().value;
    if (ACTIVE_PHASES.includes(room.phase) && room.players.size < modes[room.mode].minimum) {
      finishGame(room, "notEnoughPlayers");
      emitRoom(room);
      return;
    }
    room.turnQueue = room.turnQueue.filter(id => id !== socket.id);
    if (room.mode === "dare") {
      if (room.activePlayerId === socket.id && room.phase === "dare") {
        startRound(room);
        return;
      }
    } else if (room.phase === "playing" || room.phase === "voting") {
      const withdrawn = room.submissions.filter(s => s.playerId === socket.id);
      room.answerDiscard.push(...withdrawn.map(s => s.text));
      room.submissions = room.submissions.filter(s => s.playerId !== socket.id);
      room.votes.delete(socket.id);
      const remainingIds = new Set(room.submissions.map(s => s.id));
      for (const [voter, submissionId] of room.votes) {
        if (!remainingIds.has(submissionId)) room.votes.delete(voter);
      }
      if (room.phase === "playing" && room.submissions.length === room.players.size) beginVoting(room);
      finishVotingIfReady(room);
    }
    emitRoom(room);
  }

  io.on("connection", socket => {
    socket.on("room:create", (data, cb) => {
      const { name, mode = "classic", ageConfirmed } = data || {};
      const clean = playerName(name);
      if (!clean) return cb?.({error: "Vul eerst je naam in."});
      if (ageConfirmed !== true) return cb?.({error: "Bevestig eerst dat je 18+ bent."});
      if (!isMode(mode)) return cb?.({error: "Kies een geldig kaartspel."});
      if (roomFor(socket)) return cb?.({error: "Je zit al in een lobby."});
      let code;
      do { code = makeCode(); } while (rooms.has(code));
      const room = {code, mode, roundLimit: DEFAULT_ROUND_LIMIT, hostId: socket.id, players: new Map()};
      resetGame(room);
      room.players.set(socket.id, {id: socket.id, name: clean, score: 0, hand: []});
      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;
      cb?.({code});
      emitRoom(room);
    });

    socket.on("room:join", (data, cb) => {
      const {code: raw, name, ageConfirmed} = data || {};
      const code = String(raw || "").trim().toUpperCase();
      const clean = playerName(name);
      const room = rooms.get(code);
      if (!clean) return cb?.({error: "Vul eerst je naam in."});
      if (ageConfirmed !== true) return cb?.({error: "Bevestig eerst dat je 18+ bent."});
      if (roomFor(socket)) return cb?.({error: "Je zit al in een lobby."});
      if (!room) return cb?.({error: "Deze lobbycode bestaat niet (meer)."});
      if (room.phase !== "lobby") return cb?.({error: "Het spel is al begonnen. Vraag de host om terug te gaan naar de lobby."});
      if (room.players.size >= 12) return cb?.({error: "Deze lobby zit vol (maximaal 12 spelers)."});
      if ([...room.players.values()].some(p => p.name.toLowerCase() === clean.toLowerCase())) return cb?.({error: "Deze naam wordt al gebruikt."});
      room.players.set(socket.id, {id: socket.id, name: clean, score: 0, hand: []});
      socket.join(code);
      socket.data.roomCode = code;
      cb?.({code});
      emitRoom(room);
    });

    socket.on("room:mode", (data) => {
      const room = roomFor(socket);
      if (!room || room.hostId !== socket.id || room.phase !== "lobby" || !isMode(data?.mode)) return;
      if (room.mode !== data.mode) {
        room.mode = data.mode;
        if (!modes[room.mode].roundLimits.includes(room.roundLimit)) room.roundLimit = DEFAULT_ROUND_LIMIT;
        resetGame(room);
        emitRoom(room);
      }
    });
    socket.on("room:settings", (data) => {
      const room = roomFor(socket);
      if (!room || room.hostId !== socket.id || room.phase !== "lobby") return;
      if (!modes[room.mode].roundLimits.includes(data?.roundLimit)) return;
      room.roundLimit = data.roundLimit;
      emitRoom(room);
    });
    socket.on("room:leave", () => removePlayer(socket));
    socket.on("game:lobby", () => {
      const room = roomFor(socket);
      if (!room || room.hostId !== socket.id || room.phase !== "finished") return;
      resetGame(room);
      emitRoom(room);
    });

    socket.on("game:start", () => {
      const room = roomFor(socket);
      if (!room || room.hostId !== socket.id || room.phase !== "lobby") return;
      if (room.players.size < modes[room.mode].minimum) return notice(socket, "Je hebt minimaal 2 spelers nodig.");
      room.gameId = crypto.randomUUID();
      if (room.mode === "classic") {
        dealHands(room);
        // Handkaarten komen uitsluitend bij de eigenaar terecht.
        for (const p of room.players.values()) io.to(p.id).emit("hand:update", p.hand);
      }
      startRound(room);
    });

    socket.on("game:stop", (data) => {
      const room = roomFor(socket);
      if (!room || room.hostId !== socket.id || !ACTIVE_PHASES.includes(room.phase) || data?.gameId !== room.gameId) return;
      finishGame(room, "stopped");
      emitRoom(room);
    });

    socket.on("card:play", (data) => {
      const room = roomFor(socket);
      if (!room || room.mode !== "classic" || room.phase !== "playing" || !sameRound(room, data)) return;
      const player = room.players.get(socket.id);
      const index = player.hand.indexOf(data?.card);
      if (room.submissions.some(s => s.playerId === socket.id) || index < 0) return;
      player.hand.splice(index, 1);
      room.submissions.push({id: crypto.randomUUID(), playerId: socket.id, text: data.card});
      // Direct één kaart bijtrekken. De andere vier blijven exact behouden.
      player.hand.push(drawAnswer(room));
      socket.emit("hand:update", player.hand);
      if (room.submissions.length === room.players.size) beginVoting(room);
      emitRoom(room);
    });

    socket.on("game:vote", (data) => {
      const room = roomFor(socket);
      if (!room || room.mode !== "classic" || room.phase !== "voting" || !sameRound(room, data) || room.votes.has(socket.id)) return;
      const chosen = room.submissions.find(s => s.id === data?.submissionId);
      if (!canVote(room, socket.id, chosen)) return notice(socket, "Je kunt alleen bij twee spelers op je eigen kaart stemmen.");
      room.votes.set(socket.id, chosen.id);
      finishVotingIfReady(room);
      emitRoom(room);
    });

    socket.on("dare:choose", (data) => {
      const room = roomFor(socket);
      if (!room || room.mode !== "dare" || room.phase !== "dare" || room.activePlayerId !== socket.id || !sameRound(room, data)) return;
      if (!["done", "drink", "skip"].includes(data?.choice)) return;
      room.dareOutcome = data.choice;
      if (data.choice === "done") room.players.get(socket.id).score++;
      completeRound(room, "dareResult");
      emitRoom(room);
    });

    socket.on("game:next", (data) => {
      const room = roomFor(socket);
      if (!room || room.hostId !== socket.id || !sameRound(room, data) || !["result", "dareResult"].includes(room.phase)) return;
      startRound(room);
    });
    socket.on("disconnect", () => removePlayer(socket));
  });

  return { app, server, io, rooms };
}

if (require.main === module) {
  const { server } = createGameServer();
  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => console.log(`Partyspel draait op http://localhost:${PORT}`));
}
module.exports = { createGameServer };
