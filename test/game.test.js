"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { io: connect } = require("socket.io-client");
const { createGameServer } = require("../server");
const { classicDecks, dareDecks, nextCard, dealHands } = require("../decks");

const tick = () => new Promise(resolve => setTimeout(resolve, 60));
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
  return {add,ack,wait,create,rooms:instance.rooms};
}

test("classieke decks hebben passende thematische pools en unieke kaarten per hand", ()=>{
  const seen=new Set();
  for(const d of classicDecks){
    assert.ok(d.answers.length>=7);
    assert.equal(new Set(d.answers).size,d.answers.length);
    assert.ok(d.prompts.every(p=>!seen.has(p)));
    d.prompts.forEach(p=>seen.add(p));
    const players=new Map(Array.from({length:12},(_,i)=>[i,{}]));
    dealHands({players},d.id);
    for(const p of players.values()){
      assert.equal(new Set(p.hand).size,7);
      assert.ok(p.hand.every(c=>d.answers.includes(c)));
    }
  }
  for(const mode of ["classic","dare","intimacy"]){
    const room={mode,prompt:""};
    const total=mode==="classic"?seen.size:dareDecks[mode].length;
    const pulled=new Set();
    for(let i=0;i<total;i++){const c=nextCard(room);assert.ok(!pulled.has(c.text));pulled.add(c.text);room.prompt=c.text;}
    assert.notEqual(nextCard(room).text,room.prompt);
  }
});

test("twee spelers mogen op de eigen kaart stemmen en krijgen ieder een punt bij gelijkspel", async t=>{
  const g=await game(t);const players=await g.create("classic",2);
  players[0].emit("game:start");
  await Promise.all(players.map(s=>g.wait(s,r=>r.phase==="playing")));
  const deck=classicDecks.find(d=>d.prompts.includes(players[0].state.prompt));
  assert.ok(deck);
  for(const s of players){
    assert.equal(s.hand.length,7);
    assert.ok(s.hand.every(c=>deck.answers.includes(c)));
    s.emit("card:play",{card:s.hand[0],round:s.state.round});
  }
  await Promise.all(players.map(s=>g.wait(s,r=>r.phase==="voting")));
  for(const s of players){
    assert.equal(s.state.allowSelfVote,true);
    assert.equal(s.state.submissions.length,2);
    assert.equal(s.state.submissions.filter(c=>c.isOwn).length,1);
    s.emit("game:vote",{submissionId:s.state.submissions.find(c=>c.isOwn).id,round:s.state.round});
  }
  const result=await g.wait(players[0],r=>r.phase==="result");
  assert.equal(result.winnerIds.length,2);
  assert.ok(result.players.every(p=>p.score===1));
  players[1].emit("game:next",{round:result.round});
  await tick();assert.equal(players[0].state.phase,"result");
  players[0].emit("game:next",{round:result.round});
  await g.wait(players[0],r=>r.phase==="playing"&&r.round===2);
});

test("drie spelers mogen niet zelf stemmen, en kunnen na vertrek als twee doorgaan", async t=>{
  const g=await game(t);const [host,b,c]=await g.create("classic",3);
  host.emit("game:start");
  await Promise.all([host,b,c].map(s=>g.wait(s,r=>r.phase==="playing")));
  for(const s of [host,b,c])s.emit("card:play",{card:s.hand[0],round:1});
  await Promise.all([host,b,c].map(s=>g.wait(s,r=>r.phase==="voting")));
  assert.equal(host.state.allowSelfVote,false);
  host.emit("game:vote",{submissionId:host.state.submissions.find(s=>s.isOwn).id,round:1});
  await tick();assert.equal(host.state.votedPlayerIds.length,0);
  c.disconnect();
  await g.wait(host,r=>r.players.length===2);
  await g.wait(b,r=>r.players.length===2);
  assert.equal(host.state.allowSelfVote,true);
  for(const s of [host,b])s.emit("game:vote",{submissionId:s.state.submissions.find(c=>c.isOwn).id,round:1});
  await g.wait(host,r=>r.phase==="result");
});

test("Dare or Drink en Intimacy: alleen actieve speler kiest, beurten wisselen, host kan modus wijzigen",async t=>{
  const g=await game(t);const [host,b]=await g.create("dare",2);
  host.emit("game:start");
  await Promise.all([host,b].map(s=>g.wait(s,r=>r.phase==="dare")));
  assert.equal(host.state.activePlayerId,host.id);
  assert.ok(dareDecks.dare.includes(host.state.prompt));
  const first=host.state.prompt;
  b.emit("dare:choose",{choice:"done",round:1});
  await tick();assert.equal(host.state.phase,"dare");
  host.emit("dare:choose",{choice:"done",round:1});
  let r=await g.wait(host,r=>r.phase==="dareResult");
  assert.equal(r.dareOutcome,"done");
  assert.equal(r.players.find(p=>p.id===host.id).score,1);
  host.emit("game:next",{round:1});
  r=await g.wait(b,r=>r.phase==="dare"&&r.round===2);
  assert.notEqual(r.prompt,first);assert.equal(r.activePlayerId,b.id);
  b.emit("dare:choose",{choice:"skip",round:2});
  r=await g.wait(host,r=>r.phase==="dareResult");
  assert.equal(r.dareOutcome,"skip");
  host.emit("game:next",{round:2});
  r=await g.wait(host,r=>r.phase==="dare"&&r.round===3);
  assert.equal(r.activePlayerId,host.id);
  host.emit("game:lobby");
  await g.wait(host,r=>r.phase==="lobby");
  b.emit("room:mode",{mode:"intimacy"});
  await tick();assert.equal(host.state.mode,"dare");
  host.emit("room:mode",{mode:"intimacy"});
  await g.wait(b,r=>r.mode==="intimacy");
  host.emit("game:start");
  r=await g.wait(host,r=>r.phase==="dare");
  assert.ok(dareDecks.intimacy.includes(r.prompt));
  assert.equal(r.players.every(p=>p.score===0),true);
  host.emit("dare:choose",{choice:"drink",round:1});
  r=await g.wait(host,r=>r.phase==="dareResult");
  assert.equal(r.dareOutcome,"drink");
});

test("leeftijdsbevestiging, ongeldige modus en toegang tot de lobby worden gecontroleerd",async t=>{
  const g=await game(t);const host=await g.add();
  assert.ok((await g.ack(host,"room:create",{name:"Host",mode:"intimacy"})).error);
  assert.ok((await g.ack(host,"room:create",{name:"Host",mode:"fake",ageConfirmed:true})).error);
  const {code}=await g.ack(host,"room:create",{name:"Host",mode:"intimacy",ageConfirmed:true});
  assert.ok(code);
  const guest=await g.add();
  assert.ok((await g.ack(guest,"room:join",{name:"Gast",code})).error);
  assert.equal((await g.ack(guest,"room:join",{name:"Gast",code,ageConfirmed:true})).code,code);
  await g.wait(host,r=>r.players.length===2);
  guest.emit("room:leave");
  await g.wait(host,r=>r.players.length===1);
});
