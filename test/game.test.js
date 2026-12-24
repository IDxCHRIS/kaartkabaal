"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { io: connect } = require("socket.io-client");
const { createGameServer } = require("../server");
const { classicPrompts, classicAnswers, dareDecks, nextCard, dealHands, drawAnswer, modes } = require("../decks");

const tick = () => new Promise(resolve => setTimeout(resolve, 55));
async function game(t) {
  const instance = createGameServer();
  await new Promise(resolve => instance.server.listen(0, "127.0.0.1", resolve));
  const sockets = [];
  t.after(async () => {
    sockets.forEach(s => s.disconnect());
    await new Promise(resolve => instance.io.close(resolve));
  });
  const add = async () => {
    const s = connect(`http://127.0.0.1:${instance.server.address().port}`, {forceNew:true, transports:["websocket"]});
    sockets.push(s);
    s.on("room:update", state => {s.state = state;});
    s.on("hand:update", hand => {s.hand = hand;});
    await new Promise((resolve,reject) => {s.once("connect",resolve);s.once("connect_error",reject);});
    return s;
  };
  const ack = (s, key, data) => new Promise((resolve,reject) => s.timeout(2000).emit(key,data,(err,result)=>err?reject(err):resolve(result)));
  const wait = async (s, predicate) => {
    if (s.state && predicate(s.state)) return s.state;
    return new Promise((resolve,reject) => {
      const timeout = setTimeout(()=>{s.off("room:update",onState);reject(new Error("Timed out waiting for state: "+JSON.stringify(s.state)));},2000);
      function onState(state){if(predicate(state)){clearTimeout(timeout);s.off("room:update",onState);resolve(state);}}
      s.on("room:update",onState);
    });
  };
  const create = async (mode, count=2) => {
    const host=await add();
    const result=await ack(host,"room:create",{name:"Host",mode,ageConfirmed:true});
    assert.ok(result.code);
    const players=[host];
    for(let i=1;i<count;i++){
      const s=await add();players.push(s);
      assert.equal((await ack(s,"room:join",{name:"Speler "+i,code:result.code,ageConfirmed:true})).code,result.code);
    }
    await Promise.all(players.map(s=>wait(s,r=>r.players.length===count)));
    return players;
  };
  function action(s,event,extra={}){
    s.emit(event,{round:s.state.round,gameId:s.state.gameId,...extra});
  }
  async function start(players){
    players[0].emit("game:start");
    await Promise.all(players.map(s=>wait(s,r=>r.phase==="playing"||r.phase==="dare")));
  }
  async function submitAll(players){
    for(const s of players){
      const before=[...s.hand];
      assert.equal(before.length,5);
      action(s,"card:play",{card:before[0]});
      await wait(s,r=>r.submittedPlayerIds.includes(s.id));
      assert.equal(s.hand.length,5);
      assert.deepEqual(s.hand.slice(0,4),before.slice(1));
      assert.notEqual(s.hand[4],before[0]);
      assert.equal(new Set(s.hand).size,5);
    }
    await Promise.all(players.map(s=>wait(s,r=>r.phase==="voting")));
  }
  return {add,ack,wait,create,action,start,submitAll,rooms:instance.rooms};
}

test("100 unieke invulzinnen, 180 unieke antwoorden en de twee toegestane spelmodi", ()=>{
  assert.equal(classicPrompts.length,100);
  assert.equal(new Set(classicPrompts).size,100);
  assert.ok(classicPrompts.every(p=>p.split("_____").length===2));
  assert.equal(classicAnswers.length,180);
  assert.equal(new Set(classicAnswers).size,180);
  assert.deepEqual(Object.keys(modes),["classic","dare"]);
  assert.deepEqual(Object.keys(dareDecks),["dare"]);
  for(const sample of ["een rectaal onderzoek","vastzitten in het toilet","gebruikte panties","een ei leggen"])assert.ok(classicAnswers.includes(sample));
  const room={mode:"classic",prompt:""};
  const seen=new Set();
  for(let i=0;i<100;i++){const c=nextCard(room);assert.ok(!seen.has(c));seen.add(c);room.prompt=c;}
  assert.notEqual(nextCard(room),room.prompt);
});

test("antwoordstapel blijft correct bij 12 spelers en 100 rondes inclusief herschudden",()=>{
  const players=new Map(Array.from({length:12},(_,i)=>[i,{}]));
  const room={players};dealHands(room);
  for(let round=0;round<100;round++){
    const played=[];
    for(const p of players.values()){
      const card=p.hand.shift();played.push(card);
      p.hand.push(drawAnswer(room));
      assert.equal(p.hand.length,5);
      assert.ok(!p.hand.includes(card));
    }
    const inPlay=[...players.values()].flatMap(p=>p.hand).concat(played);
    const all=[...inPlay,...room.answerDeck,...room.answerDiscard];
    assert.equal(all.length,classicAnswers.length);
    assert.equal(new Set(all).size,classicAnswers.length);
    room.answerDiscard.push(...played);
  }
});

test("twee spelers behouden vier kaarten en mogen op zichzelf stemmen", async t=>{
  const g=await game(t);const players=await g.create("classic",2);
  await g.start(players);
  assert.ok(classicPrompts.includes(players[0].state.prompt));
  assert.ok(players.every(s=>s.hand.length===5&&s.hand.every(c=>classicAnswers.includes(c))));
  await g.submitAll(players);
  const hands=players.map(s=>[...s.hand]);
  for(const s of players){
    assert.equal(s.state.allowSelfVote,true);
    g.action(s,"game:vote",{submissionId:s.state.submissions.find(c=>c.isOwn).id});
  }
  const result=await g.wait(players[0],r=>r.phase==="result");
  assert.equal(result.completedRounds,1);
  assert.equal(result.winnerIds.length,2);
  assert.ok(result.players.every(p=>p.score===1));
  g.action(players[1],"game:next");
  await tick();assert.equal(players[0].state.phase,"result");
  g.action(players[0],"game:next");
  await Promise.all(players.map(s=>g.wait(s,r=>r.phase==="playing"&&r.round===2)));
  for(let i=0;i<players.length;i++)assert.deepEqual(players[i].hand,hands[i]);
});

test("bij drie spelers wordt een eigen stem geweigerd; met twee overgebleven spelers mag het",async t=>{
  const g=await game(t);const [host,b,c]=await g.create("classic",3);
  await g.start([host,b,c]);
  await g.submitAll([host,b,c]);
  assert.equal(host.state.allowSelfVote,false);
  g.action(host,"game:vote",{submissionId:host.state.submissions.find(s=>s.isOwn).id});
  await tick();assert.equal(host.state.votedPlayerIds.length,0);
  c.disconnect();
  await g.wait(host,r=>r.players.length===2);
  await g.wait(b,r=>r.players.length===2);
  assert.equal(host.state.allowSelfVote,true);
  for(const s of [host,b])g.action(s,"game:vote",{submissionId:s.state.submissions.find(c=>c.isOwn).id});
  await g.wait(host,r=>r.phase==="result");
});

test("vijf rondes tellen automatisch op tot een finale met hoogste score",async t=>{
  const g=await game(t);const [host,b]=await g.create("classic",2);
  host.emit("room:settings",{roundLimit:5});
  await g.wait(b,r=>r.roundLimit===5);
  await g.start([host,b]);
  for(let i=1;i<=5;i++){
    await g.submitAll([host,b]);
    // Beide stemmen op de kaart van de host.
    const hostCard=host.state.submissions.find(c=>c.isOwn).id;
    g.action(host,"game:vote",{submissionId:hostCard});
    g.action(b,"game:vote",{submissionId:hostCard});
    await Promise.all([host,b].map(s=>g.wait(s,r=>r.completedRounds===i)));
    if(i<5){
      assert.equal(host.state.phase,"result");
      g.action(host,"game:next");
      await Promise.all([host,b].map(s=>g.wait(s,r=>r.phase==="playing"&&r.round===i+1)));
    }
  }
  assert.equal(host.state.phase,"finished");
  assert.equal(host.state.endReason,"completed");
  assert.deepEqual(host.state.finalWinnerIds,[host.id]);
  assert.deepEqual(host.state.finalStandings.map(p=>p.score),[5,0]);
  assert.equal(host.state.submissions.length,2);
  assert.ok(host.state.lastRoundComplete);
  // Een nieuwe lobby behoudt spelers, maar reset de wedstrijd.
  host.emit("game:lobby");
  await g.wait(b,r=>r.phase==="lobby");
  assert.ok(b.state.players.every(p=>p.score===0));
  assert.equal(b.state.completedRounds,0);
});

test("alleen de host stopt vroegtijdig; onvoltooide ronde telt niet mee",async t=>{
  const g=await game(t);const [host,b]=await g.create("classic",2);
  await g.start([host,b]);await g.submitAll([host,b]);
  for(const s of [host,b])g.action(s,"game:vote",{submissionId:s.state.submissions.find(c=>c.isOwn).id});
  await g.wait(host,r=>r.phase==="result");
  g.action(host,"game:next");
  await Promise.all([host,b].map(s=>g.wait(s,r=>r.phase==="playing"&&r.round===2)));
  g.action(b,"game:stop");await tick();assert.equal(host.state.phase,"playing");
  g.action(host,"card:play",{card:host.hand[0]});
  await g.wait(host,r=>r.submittedPlayerIds.length===1);
  g.action(host,"game:stop");
  await g.wait(b,r=>r.phase==="finished");
  assert.equal(b.state.completedRounds,1);
  assert.equal(b.state.endReason,"stopped");
  assert.equal(b.state.finalWinnerIds.length,2);
  assert.deepEqual(b.state.finalStandings.map(p=>p.score),[1,1]);
  assert.equal(b.state.submissions.length,0);
  const frozen=JSON.stringify(b.state.finalStandings);
  host.disconnect();
  await g.wait(b,r=>r.players.length===1);
  assert.equal(JSON.stringify(b.state.finalStandings),frozen);
});

test("Dare or Drink ondersteunt actieve beurten, punten, limiet en vroeg stoppen",async t=>{
  const g=await game(t);const [host,b]=await g.create("dare",2);
  assert.equal(host.state.roundLimit,10);
  b.emit("room:settings",{roundLimit:5});await tick();assert.equal(host.state.roundLimit,10);
  host.emit("room:settings",{roundLimit:100});await tick();assert.equal(host.state.roundLimit,10);
  host.emit("room:settings",{roundLimit:5});await g.wait(b,r=>r.roundLimit===5);
  await g.start([host,b]);
  assert.equal(host.state.activePlayerId,host.id);
  assert.ok(dareDecks.dare.includes(host.state.prompt));
  g.action(b,"dare:choose",{choice:"done"});
  await tick();assert.equal(host.state.phase,"dare");
  g.action(host,"dare:choose",{choice:"done"});
  await g.wait(host,r=>r.phase==="dareResult");
  g.action(host,"game:next");await g.wait(b,r=>r.phase==="dare"&&r.round===2);
  assert.equal(b.state.activePlayerId,b.id);
  g.action(b,"dare:choose",{choice:"skip"});
  await g.wait(host,r=>r.phase==="dareResult"&&r.dareOutcome==="skip");
  g.action(host,"game:stop");
  await g.wait(b,r=>r.phase==="finished");
  assert.deepEqual(b.state.finalWinnerIds,[host.id]);
  assert.equal(b.state.completedRounds,2);
  assert.equal(b.state.endReason,"stopped");
});

test("leeftijdsbevestiging, verwijderde modus en spelkeuze vanuit de lobby",async t=>{
  const g=await game(t);const host=await g.add();
  assert.ok((await g.ack(host,"room:create",{name:"Host",mode:"classic"})).error);
  assert.ok((await g.ack(host,"room:create",{name:"Host",mode:"intimacy",ageConfirmed:true})).error);
  const {code}=await g.ack(host,"room:create",{name:"Host",mode:"classic",ageConfirmed:true});
  assert.ok(code);
  const guest=await g.add();
  assert.ok((await g.ack(guest,"room:join",{name:"Gast",code})).error);
  assert.equal((await g.ack(guest,"room:join",{name:"Gast",code,ageConfirmed:true})).code,code);
  await g.wait(host,r=>r.players.length===2);
  guest.emit("room:mode",{mode:"dare"});await tick();assert.equal(host.state.mode,"classic");
  host.emit("room:settings",{roundLimit:100});await g.wait(host,r=>r.roundLimit===100);
  host.emit("room:mode",{mode:"intimacy"});await tick();assert.equal(host.state.mode,"classic");
  host.emit("room:mode",{mode:"dare"});await g.wait(guest,r=>r.mode==="dare");
  assert.equal(guest.state.roundLimit,10);
});
