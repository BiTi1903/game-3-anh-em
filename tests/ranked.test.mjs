import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {issueSession,siteKey} from '../worker/access.js';
import {room} from '../worker/index.js';
import {duelApi} from '../worker/ranked.js';
import {card} from './fixtures/legacy/service.js';
import {side,winningLine} from '../public/caro.js';
import {recover,remix} from '../public/collection.js';
import {options,lookFor,cleanLook} from '../public/closet.js';
import {player} from '../public/player.js';
import {items,selected,access} from '../public/wardrobe.js';
import {begin,route,progress} from './fixtures/legacy/shop.js';
import {racks} from './fixtures/legacy/touch.js';
const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:()=>s.get(...v),run:()=>s.run(...v),all:()=>({results:s.all(...v)})}}}}};
const tokens=[];
for(const [i,name] of ['Thiện','Mây','Ngọc'].entries()){
 const id=String(i+1).repeat(64);
 db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify({hero:i%2,name}),Date.now());
 tokens.push(await issueSession(await siteKey(DB),id))
}
async function call(index,op,payload={},status=200,fn=duelApi){
 const r=await fn(new Request('https://example.org/api/duel',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':tokens[index]||''},body:JSON.stringify({op,...payload})}),DB);
 const body=await r.json();
 assert.equal(r.status,status,JSON.stringify(body).slice(0,125));assert.doesNotMatch(JSON.stringify(body),/1111111111111111111111111|"uid"/);
 return body
}
test('Five in a row handles four axes, edges and overlines without wrapping rows',()=>{
 for(const [start,gap] of [[0,1],[0,side],[0,side+1],[10,side-1],[110,1]]){
  const board=Array(side**2).fill(0);
  for(let i=0;i<6;i++)board[start+gap*i]=2;
  assert.equal(winningLine(board,start+gap*2).length,6)
 }
 const board=Array(side**2).fill(0);board.fill(1,8,13);assert.equal(winningLine(board,9),null)
});
test('Online Caro validates turns, rejects strangers, scores once and switches sides on rematch',async()=>{
 await call(-1,'rank',{},401);
 const {code,mid}=await call(0,'find',{kind:'caro'}),id={code,mid};
 assert.equal((await call(1,'find',{kind:'caro'})).code,code);
 await call(2,'poll',id,404);await call(0,'ready',id);const ready=await call(1,'ready',id);
 assert.equal(ready.until-ready.now,20000);
 await call(1,'move',{...id,seq:0,i:44},409);
 let s;
 for(let seq=0;seq<9;seq++){
  s=await call(seq%2,'move',{...id,seq,i:Math.floor(seq/2)+(seq%2)*11});
  if(!seq)await call(1,'move',{...id,seq:1,i:0},409)
 }
 assert.equal(s.winner,0);assert.deepEqual(s.line,[0,1,2,3,4]);
 await call(1,'poll',id);await call(0,'poll',id);
 const {rows}=await call(0,'rank',{kind:'caro'});
 assert.deepEqual(rows.map(x=>[x.name,x.pts,x.games]),[['Thiện',3,1],['Mây',0,1]]);
 await call(0,'again',id);const next=await call(1,'again',id);
 assert.equal(next.winner,null);assert.equal(next.turn,1);assert.notEqual(next.mid,mid);
 await call(0,'leave',{code,mid:next.mid});assert.equal((await call(1,'rank',{kind:'caro'})).rows[0].games,1)
});
for(const kind of ['pizza','tea'])test('Retired '+kind+' duels cannot be opened or matched',async()=>{
 for(const op of ['create','find'])await call(0,op,{kind},400)
});
test('Arena results bind to the original room accounts and do not duplicate on sync',async()=>{
 const h=await call(0,'create',{},200,room),id={code:h.code,me:0,token:h.token};
 await call(1,'join',{code:h.code},200,room);
 await call(0,'start',id,200,room);
 await call(0,'finish',{...id,frame:{time:0,p:[{id:0,k:3,d:1},{id:1,k:1,d:3}]}},200,room);
 await call(0,'sync',id,200,room);
 assert.deepEqual((await call(1,'rank',{kind:'arena'})).rows.map(q=>q.pts),[3,0])
});
test('Retired outfits, saved sets and surprise outfits preserve skin, body, level and unlocks',()=>{
 const u=player({hero:0});u.look[50]=2;u.look[15]=10;
 for(let i=0;i<4;i++){
  const legacy=u.look.slice();legacy[21]=7+i;legacy[23]=6+i;legacy[28]=5+i;legacy[43]=7+i;
  const l=lookFor(0,legacy);
  assert.notEqual(l[21],legacy[21]);assert.equal(l[28],0);assert.equal(l[43],0);
  assert.deepEqual(cleanLook(l),l);assert.deepEqual(recover(u,u.look,l),l);
  for(const look of [l,remix(u,l)]){
   assert.equal(look[15],10);assert.equal(look[50],2);
   for(const {slot} of options)assert.equal(access(u,slot,items(slot)[selected(look,slot)]).owned,true,'slot '+slot)
  }
 }
});
test('Both kitchen tap paths run from empty ingredients to serving, with a valid hint at every step',async()=>{
 globalThis.Image=class{decode(){return Promise.resolve()}};
 const {quickUse,stepText}=await import('./fixtures/legacy/quick-cook.js');
 for(const kind of ['pizza','tea']){
  const j=begin(kind),count={knead:4,roll:4,water:2,steep:4,pour:2,shake:4,decant:2};
  let served=false;
  const api={row:()=>racks(j).flat(),complete(){assert.ok(progress(j,route(j)[0]));j.amount=0},sale(){served=true},update(){}};
  const use=k=>{assert.equal(typeof stepText(j.step,j),'string');assert.ok(quickUse(j,k,{},api),j.step+' '+k)};
  for(let t=0;t<20&&!served;t++){
   const s=j.step;
   if(s==='roll')use('classic');
   if(count[s])for(let n=0;n<count[s];n++)use('action');
   else if(s==='bake'){use('bake');j.cooked=true;j.heat=5;use('bake')}
   else for(const k of {stock:['flour','water','yeast','salt'],fill:['tomato','cheese','pepperoni','nextStep'],spread:['tomato','action'],decorate:['pepperoni','nextStep'],cup:['cup','leaf0'],mix:['berry','milk','pearl','nextStep'],finish:['straw0','nextStep'],ready:['serve']}[s])use(k)
  }
  assert.ok(served)
 }
});
test('Maze records from twelve gardens rank level with the six that remain, then by time',async()=>{
 const set=(i,stages,time)=>db.prepare("UPDATE player_saves SET data=json_set(data,'$.mazeStages',?,'$.mazeBestTime',?) WHERE id=?").run(stages,time,String(i+1).repeat(64));
 set(0,12,900);set(1,6,300);set(2,5,20);
 const {rows}=await call(0,'rank',{kind:'mazeSolo'});
 assert.deepEqual(rows.map(r=>[r.rank,r.name,r.stages,r.time]),[[1,'Mây',6,300],[2,'Thiện',6,900],[3,'Ngọc',5,20]]);
 assert.equal((await call(0,'rank',{kind:'mazeSolo',offset:0})).self.rank,2)
});
test('Maze winner and opponent score once even if the client resends finish',async()=>{
 const {garden}=await import('../public/garden.js');
 const h=await call(0,'create',{duel:3,seats:2},200,room),b=await call(1,'join',{code:h.code},200,room);
 const sync=(q,x=1,z=1)=>call(q.me,'sync',{code:q.code,me:q.me,token:q.token,maze:{level:3,x:x*100,z:z*100,yaw:0,ready:true}},200,room);
 await sync(h);await sync(b);
 db.prepare("UPDATE rooms SET frame=json_set(frame,'$.start',?) WHERE code=?").run(Date.now()-40000,h.code);
 const {gate}=garden(h.code,3);
 assert.equal((await sync(b,gate.x,gate.z)).race.winner,1);
 await sync(b,gate.x,gate.z);
 const result=await call(0,'rank',{kind:'maze'});
 assert.deepEqual(result.rows.map(q=>[q.pts,q.games]),[[3,1],[0,1]])
});
test('First shelf prioritizes the order but keeps the same stock and respects manual arrangement',()=>{
 // All pizzas and teas can be completed without searching for the sauce, base or main flavor.
 return import('./fixtures/legacy/touch.js').then(({controls})=>{
  for(const kind of ['tea','pizza'])for(let i=0;i<12;i++){
   const j=begin(kind);j.target=card(kind,i);
   const {d}=j.target,user={};
   const c=controls({job:()=>j,user});
   for(const step of kind==='pizza'?['roll','fill']:['mix']){
    j.step=step;
    assert.equal(c.row()[0],step==='roll'?d.base:step==='fill'?d.sauce:d.flavor);
    assert.deepEqual(c.rows().flat().sort(),racks(j).flat().sort());
    user.shelves={[step]:racks(j).flat().reverse()};assert.equal(c.row()[0],user.shelves[step][0])
   }
  }
 })
});

test('Room chat requires a live seat, stays out of the lobby and isolates different rooms',async()=>{
 const api=(i,op,data={},status=200)=>call(i,op,data,status,room);
 const host=await api(0,'create',{name:'Mai'}),code=host.code;
 const guest=await api(1,'join',{code,name:'Mây'});
 const channel={kind:'arena',code};
 await api(-1,'roomChat',channel,401);
 await api(2,'roomChat',{...channel,text:'stranger'},403);
 await api(0,'roomChat',{...channel,kind:'kitchen'},403);
 const a=await api(0,'roomChat',{...channel,text:'Xin chào',name:'Other'});
 assert.equal(a.chat[0].from,a.me);assert.equal(a.chat[0].name,'Thiện','the account names the speaker, not the page');
 const read={...channel,last:a.chat[0].id,count:1};
 assert.equal((await api(1,'roomChat',read)).unchanged,true);
 const b=await api(1,'roomChat',{...channel,emote:'heart'});
 assert.equal((await api(1,'roomChat',read)).chat.length,2);
 assert.equal(b.chat.length,2);assert.equal(b.chat[0].text,'Xin chào');
 assert.equal((await api(0,'roomChat',channel)).chat.at(-1).emote,'heart');
 assert.deepEqual((await api(2,'plaza')).chat,[]);
 await api(2,'plaza',{text:'lobby'});
 assert.equal((await api(1,'roomChat',channel)).chat.length,2);
 const other=await api(0,'create');
 assert.deepEqual((await api(0,'roomChat',{...channel,code:other.code})).chat,[]);
 await api(1,'leave',{code,token:guest.token,me:guest.me});
 await api(1,'roomChat',channel,403);
 db.prepare("UPDATE rooms SET p0=json_set(p0,'$.t',0) WHERE code=?").run(code);
 await api(0,'roomChat',channel,403)
});

test('Caro publishes equipped looks and only seated players can read Caro and kitchen conversations',async()=>{
 const chat=(i,data,status=200)=>call(i,'roomChat',data,status,room);
 const {code,mid}=await call(0,'create',{kind:'caro'});
 const joined=await call(1,'join',{code});
 assert.deepEqual(joined.players.map(p=>p.look),[lookFor(0,[]),lookFor(1,[])]);
 const channel={code,kind:'caro'};
 await chat(1,{...channel,text:'X'});
 assert.equal((await chat(0,channel)).chat[0].text,'X');
 await chat(2,channel,403);
 await call(1,'leave',{code,mid});
 await chat(1,channel,403);
 const kitchen=await call(0,'pantry',{action:'create',mode:'free'},200,room);
 const k={code:kitchen.code,kind:'kitchen'};
 await call(1,'pantry',{code:k.code,action:'join'},200,room);
 await chat(0,{...k,text:'tea'});
 assert.equal((await chat(1,k)).chat[0].text,'tea');
 await chat(2,k,403);
 await call(1,'pantry',{code:k.code,action:'leave'},200,room);
 await chat(1,k,403)
});

test('Input-only battle sync preserves the seat and returns full players again on lobby reset',async()=>{
 const api=(i,op,data)=>call(i,op,data,200,room);
 const a=await api(0,'create',{name:'Chủ phòng'}),code=a.code;
 const b=await api(1,'join',{code,name:'Mai'});
 const host={code,me:a.me,token:a.token},guest={code,me:b.me,token:b.token};
 const start=await api(0,'start',host);
 assert.ok(start.inputSync&&!start.inputsOnly);
 const ctrl=[0,0,1,0,1,0,1,.35];
 await api(1,'sync',{...guest,inputsOnly:true,ctrl});
 const compact=await api(0,'sync',{...host,inputsOnly:true,frame:{time:86}});
 assert.ok(compact.inputsOnly);
 assert.deepEqual(compact.players[1],{id:1,ctrl});
 assert.ok(JSON.stringify(compact.players).length<JSON.stringify(start.players).length);
 assert.ok(start.frameDelta);
 const frame={time:83,compact:true,p:[{id:0,x:1},{id:1,x:2}]};
 await api(0,'sync',{...host,inputsOnly:true,frame});
 const received=await api(1,'sync',{...guest,inputsOnly:true,ctrl});
 assert.equal(received.frame.p[1].name,'Mây');
 assert.equal(received.frame.p[1].x,2);
 assert.deepEqual(received.frame.p[1].look,start.players[1].look);
 assert.equal(received.frame.p[1].uid,undefined);
 db.prepare("UPDATE rooms SET p1=json_set(p1,'$.t',?) WHERE code=?").run(Date.now()-1000,code);
 const stalled=await api(0,'sync',{...host,inputsOnly:true});
 assert.deepEqual(stalled.players[1].ctrl,[0,0,0,0,0,0]);
 await api(0,'reset',host);
 const full=await api(1,'sync',{...guest,inputsOnly:true});
 assert.ok(!full.inputsOnly);
 assert.equal(full.players[1].name,'Mây');
 assert.deepEqual(full.players[1].look,start.players[1].look)
});

test('Blocked ends only count opposing stones, do not wrap, and do not hide a crossing win',()=>{
 for(const [a,gap] of [[22,1],[1,side],[0,side+1],[10,side-1]]){
  const b=Array(side*side).fill(0);
  b[a]=b[a+6*gap]=2;
  for(let i=1;i<6;i++)b[a+gap*i]=1;
  assert.equal(winningLine(b,a+3*gap,true),null);
  assert.equal(winningLine(b,a+3*gap).length,5);
  b[a]=0;assert.equal(winningLine(b,a+gap,true).length,5)
 }
 const b=Array(side*side).fill(0);b.fill(1,11,16);b[10]=b[16]=2;
 assert.equal(winningLine(b,13,true).length,5);
 const center=60;
 for(let i=-2;i<=2;i++)b[center+i]=b[center+i*side]=1;
 b[center-3]=b[center+3]=2;
 assert.deepEqual(winningLine(b,center,true),[38,49,60,71,82])
});

test('Caro matches only the selected rule, enforces it server-side and keeps it for rematches',async()=>{
 const {code,mid}=await call(0,'find',{kind:'caro',blockBoth:true}),id={code,mid};
 const free=await call(2,'find',{kind:'caro'});
 assert.notEqual(free.code,code);
 const guest=await call(1,'find',{kind:'caro',blockBoth:true});
 assert.equal(guest.code,code);assert.equal(guest.blockBoth,true);
 await call(2,'leave',free);
 await call(0,'ready',id);const ready=await call(1,'ready',id);
 assert.equal(ready.until-ready.now,20000);
 const moves=[1,0,2,6,3,21,4,22,5,23,11,24,12,25,13,26];
 for(const [seq,i] of moves.entries()){
  const result=await call(seq%2,'move',{...id,seq,i,blockBoth:false});
  assert.equal(result.winner,seq===15?1:null)
 }
 await call(0,'again',id);const next=await call(1,'again',id);
 assert.equal(next.blockBoth,true);
 assert.equal(next.turn,1);
 await call(0,'leave',{code,mid:next.mid})
});

test('Only the host receives join requests. Invites are private and can be resent in five seconds',async()=>{
 const plaza=(i,extra={},status=200)=>call(i,'plaza',extra,status,room);
 const {code}=await call(0,'create',{},200,room);
 const host={roomCode:code,roomKind:'arena'};
 const a=await plaza(0,host),b=await plaza(1),c=await plaza(2);
 const listed=c.users.find(u=>u.id===a.me);
 assert.equal(listed.inRoom,true);assert.equal(listed.roomCode,'');
 await plaza(1,{ask:a.me});
 assert.equal((await plaza(2)).asks.length,0);
 const [ask]=(await plaza(0,host)).asks;
 assert.equal(ask.from,b.me);
 await plaza(2,{...host,answerId:ask.id},409);
 const invite={...host,target:b.me,emote:'invite',text:'Mời vào phòng đấu'};
 await plaza(0,{...invite,answerId:ask.id});
 assert.equal((await plaza(0,host)).asks.length,0);
 assert.equal((await plaza(1)).chat.at(-1).roomCode,code);
 assert.ok(!(await plaza(2)).chat.some(m=>m.roomCode===code));
 await plaza(0,invite,429);
 await plaza(0,{...invite,target:c.me});
 const clock=Date.now,now=clock();
 try{Date.now=()=>now+5000;await plaza(0,invite)}finally{Date.now=clock}
 await call(0,'leave',{code,token:a.token},403,room)
});

test('Tiến lên PvP keeps hands private, serializes plays and returns a leaving seat to the lobby',async()=>{
 const game=(who,op,data={},status)=>call(who,op,{kind:'tienlen',...data},status);
 const {code}=await game(0,'create');
 await game(1,'join',{code});
 const lobby=await game(0,'poll',{code});
 await game(2,'poll',{code},403);
 await call(0,'poll',{kind:'caro',code},404);
 await game(1,'start',{code,seq:lobby.seq},409);
 const a=await game(0,'start',{code,seq:lobby.seq}),b=await game(1,'poll',{code});
 await game(2,'join',{code},409);
 assert.equal(new Set([...a.hand,...b.hand]).size,26);
 for(const view of [a,b]){
  assert.equal(view.hand.length,13);assert.equal(view.hands,undefined);
  assert.ok(view.players.every(p=>p.count===13&&!p.hand&&!p.cards))
 }
 const delta=await game(1,'poll',{code,delta:true,seq:b.seq});
 assert.deepEqual(Object.keys(delta).sort(),['now','seq']);
 const move={code,seq:a.seq,cards:[a.first]};
 await game(1-a.turn,'move',move,409);
 await game(a.turn,'move',{...move,cards:[]},409);
 await game(a.turn,'move',{...move,cards:[a.first,a.first]},409);
 const one=await game(a.turn,'move',move);
 assert.equal(one.hand.length,12);
 await game(a.turn,'move',move,409);
 const two=await game(1-a.turn,'move',{code,seq:one.seq,cards:[]});
 assert.equal(two.turn,a.turn);assert.equal(two.table,null);
 db.prepare("UPDATE duels SET state=json_set(state,'$.until',1) WHERE code=?").run(code);
 const timeout=await game(a.turn,'poll',{code});
 assert.equal(timeout.hand.length,11);assert.equal(timeout.turn,1-a.turn);
 assert.equal((await game(0,'leave',{code})).left,true);
 const rest=await game(1,'poll',{code});
 assert.equal(rest.me,0);assert.equal(rest.playing,false);assert.deepEqual(rest.hand,[]);
 await game(1,'leave',{code});await game(1,'poll',{code},404)
});

test('Private pool rooms seat two, settle shots once and keep server positions across reconnects',async()=>{
 const pool=(who,op,data={},status)=>call(who,op,{kind:'pool',...data},status);
 const a=await pool(0,'create',{pockets:6}),code=a.code;
 assert.equal(a.game.holes.length,6);assert.equal(a.players.length,1);
 await pool(0,'strike',{code,seq:a.seq,dx:100,dy:0},409);
 await pool(2,'poll',{code},403);
 await call(1,'join',{kind:'tienlen',code},404);
 await call(1,'join',{kind:'caro',code},404);
 const b=await pool(1,'join',{code:code.toLowerCase()});
 assert.equal(b.me,1);assert.equal(b.game.turn,0);assert.equal(b.game.holes.length,6);
 await pool(2,'join',{code},409);
 const play={code,seq:b.seq,dx:162,dy:0};
 await pool(1,'strike',play,409);
 await pool(0,'strike',{...play,dx:0},400);
 await pool(0,'strike',{...play,dx:'abc'},400);
 await pool(0,'strike',{...play,dy:300},400);
 const hit=await pool(0,'strike',{...play,game:{winner:0}});
 assert.ok(hit.shot.until>hit.now);assert.equal(hit.game.rolling,false);assert.equal(hit.game.first,1);
 assert.equal(hit.game.winner,null);
 assert.notDeepEqual(hit.game.balls,b.game.balls);
 await pool(0,'strike',play,409);
 await pool(hit.game.turn,'strike',{...play,seq:hit.seq},409);
 const guest=await pool(1,'poll',{code,seq:b.seq});
 assert.deepEqual(guest.game,hit.game);assert.deepEqual(guest.shot,hit.shot);
 assert.equal((await pool(0,'poll',{code,seq:hit.seq})).game,undefined);
 assert.deepEqual((await pool(0,'join',{code})).game,hit.game);
 db.prepare("UPDATE duels SET state=json_set(state,'$.shot.until',0,'$.game.winner',0) WHERE code=?").run(code);
 const waiting=await pool(1,'again',{code,seq:hit.seq});
 assert.equal(waiting.game.winner,0);
 const restarted=await pool(0,'again',{code,seq:waiting.seq});
 assert.equal(restarted.game.winner,null);assert.equal(restarted.game.turn,1);
 assert.deepEqual(restarted.game.balls,a.game.balls);assert.equal(restarted.shot,null);
 assert.equal((await pool(0,'leave',{code})).left,true);
 const lone=await pool(1,'poll',{code});assert.equal(lone.me,0);assert.equal(lone.players.length,1);
 await pool(1,'leave',{code});await pool(1,'poll',{code},404)
});

for(const kind of ['pool','tienlen'])test(kind+' chat and voice follow seats and reset after departure',async()=>{
 const {roomMember}=await import('../worker/social.js');
 const {code}=await call(0,'create',{kind});
 const seat=i=>roomMember(DB,String(i+1).repeat(64),code,kind);
 const host=await seat(0);
 assert.ok(host.voiceKey);
 assert.equal(await seat(1),null);
 await call(1,'join',{kind,code});
 assert.equal((await seat(1)).voiceKey,host.voiceKey);
 assert.equal((await seat(1)).key,host.key);
 assert.equal(await seat(2),null);
 await call(1,'leave',{kind,code});
 assert.equal(await seat(1),null);
 const after=await seat(0);
 assert.notEqual(after?.voiceKey,host.voiceKey)
});

test('Garden visits expose scenery only, and send one daily gift to the chosen recipient',async()=>{
 const plaza=(i,garden,target,status=200)=>call(i,'plaza',{garden,target},status,room);
 await plaza(-1,'list',null,401);
 const {friends}=await plaza(1,'list');
 const target=friends[0].id;
 const {farm,sent,reef}=await plaza(1,'visit',target);
 assert.deepEqual(Object.keys(reef).sort(),['decor','fish','rank','region','theme']);
 assert.deepEqual(Object.keys(reef.fish[0]).sort(),['form','id','key','mark','meals','rare']);
 assert.equal(sent,false);
 assert.ok(Array.isArray(farm.layout)&&!('food' in farm)&&!('stars' in farm)&&!('affection' in farm));
 assert.ok('trip' in farm&&farm.homes.length===4&&Array.isArray(farm.variants)&&farm.kin);
 assert.ok((await plaza(1,'gift',target)).sent);
 await plaza(1,'water',target,409);
 assert.equal((await plaza(1,'list')).gifts.length,0);
 const others=await Promise.all([plaza(0,'list'),plaza(2,'list')]);
 const gifts=others.flatMap(v=>v.gifts);
 assert.equal(gifts.length,1);
 assert.equal(gifts[0].kind,'gift');
 assert.ok((await plaza(1,'visit',target)).sent)
});

test('Friends stay on the list past the 32 latest saves and can be found by name',async()=>{
 const list=(i,extra)=>call(i,'plaza',{garden:'list',...extra},200,room);
 const before=(await list(1)).friends,old=before.find(f=>f.name==='Ngọc');
 const add=db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)'),later=Date.now()+1000;
 for(let i=0;i<40;i++)add.run('crowd'+i,JSON.stringify({hero:0,name:'Khách '+i}),later+i);
 try{
  const {friends}=await list(1);
  assert.equal(friends.length,32);assert.ok(!friends.some(f=>f.id===old.id));
  const kept=(await list(1,{known:[old.id,'zzz',7]})).friends;
  assert.equal(kept.length,33);assert.deepEqual(kept.at(-1),old);
  for(const q of ['ngoc','NGỌ',' ngọc '])assert.deepEqual((await list(1,{q})).friends,[old],q);
  assert.deepEqual((await list(1,{q:'*'})).friends,[]);
  assert.ok((await call(1,'plaza',{garden:'visit',target:old.id},200,room)).farm)
 }finally{db.exec("DELETE FROM player_saves WHERE id GLOB 'crowd*'")}
});

test('Tiến lên auto-passes blocked seats and keeps the hand alive when the first finisher leaves',async()=>{
 const {code}=await call(0,'create',{kind:'tienlen'});
 const send=(who,op,data={},status)=>call(who,op,{kind:'tienlen',code,...data},status);
 await send(1,'join');
 const lobby=await send(2,'join');
 const start=await send(0,'start',{seq:lobby.seq});
 assert.equal(start.until-start.now,20000);
 db.prepare("UPDATE duels SET state=json_set(state,'$.hands',json('[[0,1],[2,4],[8,9,12]]'),'$.turn',0,'$.first',0) WHERE code=?").run(code);
 const first=await send(0,'move',{seq:start.seq,cards:[0,1]});
 assert.deepEqual(first.order,[0]);assert.equal(first.turn,2);assert.equal(first.winner,null);
 assert.deepEqual(first.last.skipped,[1]);assert.equal(first.hands,undefined);
 await send(0,'leave');
 await send(0,'poll',{},403);
 const next=await send(2,'poll');
 assert.equal(next.host,1);assert.equal(next.until,first.until);
 const clean=await send(2,'move',{seq:next.seq,cards:[8,9]});
 assert.equal(clean.table,null);assert.equal(clean.turn,2);
 const end=await send(2,'move',{seq:clean.seq,cards:[12]});
 assert.deepEqual(end.order,[0,2,1]);assert.equal(end.winner,0);
 const again=await send(1,'start',{seq:end.seq});
 assert.equal(again.players.length,2);assert.equal(again.me,0);assert.deepEqual(again.order,[])
});

test('Pool clock excludes motion, forfeits late strikes and validates ball in hand on the server',async()=>{
 const {code}=await call(0,'create',{kind:'pool'});
 const send=(who,op,data={},status)=>call(who,op,{kind:'pool',code,...data},status);
 const start=await send(1,'join');
 assert.equal(start.until-start.now,20000);
 const shot={seq:start.seq,dx:80,dy:0,place:{x:222,y:220}};
 await send(0,'strike',shot,400);
 db.prepare("UPDATE duels SET state=json_set(state,'$.until',1) WHERE code=?").run(code);
 const late=await send(0,'strike',shot);
 assert.equal(late.shot,null);assert.equal(late.game.turn,1);assert.ok(late.game.inHand);
 assert.equal(late.until-late.now,20000);
 await send(1,'strike',{...shot,seq:late.seq,place:{x:610,y:225}},400);
 const hit=await send(1,'strike',{...shot,seq:late.seq});
 assert.equal(hit.until-hit.shot.until,20000);
 assert.deepEqual(hit.shot.place,shot.place);
 const mirror=await send(0,'poll');
 assert.deepEqual(mirror.game,hit.game);
 assert.equal(mirror.until,hit.until)
});
