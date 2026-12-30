import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {issueSession,siteKey} from '../worker/access.js';
import {room} from '../worker/index.js';
import {duelApi} from '../worker/ranked.js';
import {inviteKind} from '../public/room-invites.js';
import {festCode} from '../public/nest-fest.js';
import {lobbyChatLife,lobbyPage,mergeChat} from '../public/chat.js';

const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:async()=>s.get(...v),run:async()=>s.run(...v),all:async()=>({results:s.all(...v)})}}}}};
const tokens=[];
for(const [i,name] of ['Mai','Mây','Ngọc'].entries()){
 const id=String(i+1).repeat(64);
 db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify({hero:i%2,name}),Date.now());
 tokens.push(await issueSession(await siteKey(DB),id))
}
async function call(who,op,data={},status=200,fn=room){
 const r=await fn(new Request('https://example.invalid/api/room',{method:'POST',
  headers:{'content-type':'application/json','X-Game-Session':tokens[who]},body:JSON.stringify({op,...data})}),DB);
 const body=await r.json();
 assert.equal(r.status,status,op+' '+JSON.stringify(body).slice(0,160));
 return body
}
const duel=(who,op,data,status)=>call(who,op,data,status,duelApi);
const plaza=(who,data,status)=>call(who,'plaza',data,status);
const chat=(who,data,status)=>call(who,'roomChat',data,status);
const texts=page=>page.chat.map(m=>m.text);
const me=[];
for(const i of [0,1,2])me.push((await plaza(i)).me);

test('The lobby keeps twelve hours of messages and hands them out a page at a time',async()=>{
 const now=Date.now(),add=db.prepare("INSERT INTO lobby_chat(id,sender,target,emote,body) VALUES(?,?,'','',?)");
 const say=(at,text)=>add.run(at,me[1],JSON.stringify({name:'Mây',hero:1,text,at}));
 say(now-lobbyChatLife-1000,'quá cũ');
 for(let i=0;i<lobbyPage+20;i++)say(now-lobbyChatLife+60000+i,'tin '+i);
 const first=await plaza(0,{after:0});
 assert.equal(first.chat.length,lobbyPage);assert.equal(first.more,true);assert.equal(first.reset,true);
 assert.equal(first.chat.at(-1).text,'tin '+(lobbyPage+19));
 const older=await plaza(0,{before:first.chat[0].id});
 assert.deepEqual([older.chat.length,older.more,older.chat[0].text],[20,false,'tin 0'],'a message past twelve hours is not served');
 const all=mergeChat(first.chat,older.chat);
 assert.equal(all.length,lobbyPage+20);assert.deepEqual(all.map(m=>m.id),all.map(m=>m.id).toSorted((a,b)=>a-b));
 // From now on only what is new crosses the network.
 const sent=await plaza(1,{text:'mới',after:all.at(-1).id});
 assert.deepEqual([texts(sent),sent.reset],[['mới'],undefined]);
 assert.deepEqual((await plaza(0,{after:sent.chat[0].id})).chat,[]);
 assert.equal(db.prepare('SELECT count(*) AS n FROM lobby_chat WHERE id<?').get(now-lobbyChatLife).n,0,'speaking sweeps out what expired');
 // A page that slept through more than one page starts again instead of leaving a gap.
 const slept=await plaza(0,{after:all[0].id});
 assert.deepEqual([slept.reset,slept.more,slept.chat.length],[true,true,lobbyPage]);
 // Two messages in one millisecond both stay.
 await Promise.all([plaza(0,{text:'một'}),plaza(2,{text:'hai'})]);
 assert.deepEqual(texts(await plaza(1,{after:sent.chat[0].id})).sort(),['hai','một'])
});

test('Tổ Ấm talks in a channel of its own, and nothing said there reaches the lobby',async()=>{
 const last=(await plaza(0,{after:0})).chat.at(-1).id;
 assert.equal((await plaza(0,{after:last})).nest,undefined,'a page outside Tổ Ấm never asks for it');
 const sent=await plaza(0,{text:'Nhà mình có hồ cá',place:'nest',nest:0,after:last});
 assert.deepEqual([sent.nest.chat.map(m=>[m.name,m.text]),texts(sent)],[[['Mai','Nhà mình có hồ cá']],[]]);
 await plaza(1,{text:'Ở sảnh nè',after:last});
 const both=await plaza(2,{nest:0,after:last});
 assert.deepEqual([texts(both.nest),texts(both)],[['Nhà mình có hồ cá'],['Ở sảnh nè']]);
 assert.deepEqual((await plaza(2,{nest:both.nest.chat[0].id,after:last})).nest.chat,[]);
 // A sticker stays there too. The lobby neither shows it nor floats it over the player.
 await plaza(0,{emote:'laugh',place:'nest',target:me[1],after:last});
 const seen=await plaza(1,{nest:0,after:last});
 assert.deepEqual([seen.nest.chat.at(-1).emote,seen.nest.chat.at(-1).target,texts(seen)],['laugh','',['Ở sảnh nè']]);
 assert.equal(seen.users.find(u=>u.id===me[0]).emote,'');
 await plaza(0,{emote:'chick',place:'nest'},409);
 await plaza(0,{emote:'invite',place:'nest',target:me[1],roomCode:'ABCDEF'},400);
 // Older pages come from the same channel.
 const page=await plaza(1,{before:seen.nest.chat.at(-1).id,place:'nest'});
 assert.deepEqual([texts(page),page.more],[['Nhà mình có hồ cá'],false])
});

test('A room only talks to the people inside it, from the moment they sit down',async()=>{
 const host=await call(0,'create'),code=host.code,channel={kind:'arena',code};
 const lobby=(await plaza(0,{after:0})).chat.at(-1).id;
 await chat(0,{...channel,text:'trước khi Mây vào'});
 await new Promise(r=>setTimeout(r,3));
 const guest=await call(1,'join',{code});
 assert.deepEqual((await chat(1,{...channel,after:0})).chat,[],'a newcomer sees nothing from before');
 await chat(0,{...channel,text:'chào Mây'});
 const heard=await chat(1,{...channel,after:0});
 assert.deepEqual(texts(heard),['chào Mây']);
 assert.deepEqual(texts(await chat(0,{...channel,after:0})),['trước khi Mây vào','chào Mây']);
 assert.deepEqual((await chat(1,{...channel,after:heard.chat[0].id})).chat,[]);
 assert.deepEqual((await plaza(1,{after:lobby})).chat,[],'the lobby never hears a room');
 await plaza(2,{text:'sảnh ơi'});
 assert.deepEqual(texts(await plaza(1,{after:lobby,roomCode:code})),['sảnh ơi'],'the lobby stays readable from inside a room');
 // Leaving loses the conversation, for whoever left.
 await call(1,'leave',{code,me:guest.me,token:guest.token});
 await chat(1,{...channel,after:0},403);
 await new Promise(r=>setTimeout(r,3));
 await call(1,'join',{code});
 const back=await chat(1,{...channel,after:0});
 assert.deepEqual(back.chat,[]);assert.notEqual(back.since,heard.since);
 assert.equal((await chat(0,{...channel,after:0})).chat.length,2);
 await call(0,'leave',{code,me:0,token:host.token});
 assert.equal(db.prepare("SELECT count(*) AS n FROM rooms WHERE phase='chat'").get().n,0,'closing the room erases what was said')
});

test('The host of a room can remove a guest, who only returns with a new invitation',async()=>{
 const host=await call(0,'create'),code=host.code,seat={code,me:0,token:host.token};
 const guest=await call(1,'join',{code}),other=await call(2,'join',{code});
 const kick={...seat,seat:guest.me,who:'Mây'};
 await call(1,'kick',{code,me:guest.me,token:guest.token,seat:other.me,who:'Ngọc'},403);
 await call(0,'kick',{...kick,who:'Ngọc'},409);
 await call(0,'start',{...seat,arena:4,round:1});
 await call(0,'kick',kick,409);
 await call(0,'finish',{...seat,round:1,frame:{time:0,p:[]}});await call(0,'reset',seat);
 const left=await call(0,'kick',kick);
 assert.deepEqual(left.players.map(p=>p.name),['Mai','Ngọc']);
 assert.doesNotMatch(JSON.stringify(left),/kicked|1111111111/);
 const told=await call(1,'sync',{code,me:guest.me,token:guest.token},410);
 assert.match(told.error,/kick/);
 assert.match((await call(1,'join',{code},403)).error,/kick/);
 // The rest of the room carries on, and the host's own updates keep the list.
 await call(2,'sync',{code,me:other.me,token:other.token});await call(0,'sync',seat);
 await call(1,'join',{code},403);
 await plaza(1);await plaza(2,{emote:'invite',target:me[1],roomCode:code,roomKind:'arena',text:'Vào chơi nhé'});
 await call(1,'join',{code},403);
 await plaza(0,{emote:'invite',target:me[1],roomCode:code,roomKind:'arena',text:'Vào chơi nhé'});
 assert.equal((await call(1,'join',{code})).players.length,3)
});

test('A kitchen, a card table, a pool table and a Caro room remove a guest the same way',async()=>{
 const at={mode:'free',at:{x:0,z:0}},cook=(who,action,data={},status)=>call(who,'pantry',{action,...at,...data},status);
 const kitchen=await cook(0,'create'),joined=await cook(1,'join',{code:kitchen.code});
 assert.equal(joined.host,0);
 await cook(1,'kick',{code:kitchen.code,visit:joined.visit,seat:0,who:'Mai'},403);
 const alone=await cook(0,'kick',{code:kitchen.code,visit:kitchen.visit,seat:1,who:'Mây'});
 assert.deepEqual(alone.players.map(p=>p.name),['Mai']);
 for(const action of ['sync','join'])assert.match((await cook(1,action,{code:kitchen.code},403)).error,/kick/);
 await plaza(0,{emote:'invite',target:me[1],roomCode:kitchen.code,roomKind:'kitchen',text:'Bếp'});
 assert.equal((await cook(1,'join',{code:kitchen.code})).players.length,2);

 for(const kind of ['tienlen','pool','caro']){
  const {code}=await duel(0,'create',{kind});
  await duel(1,'join',{kind,code});
  let table=await duel(0,'poll',{kind,code});
  const ask=()=>({kind,code,seq:table.seq,mid:table.mid,seat:1,who:'Mây'});
  await duel(1,'kick',{...ask(),seat:0,who:'Mai'},kind==='pool'?409:403);
  if(kind==='tienlen'){
   table=await duel(0,'start',ask());
   await duel(0,'kick',ask(),409);
   await duel(1,'leave',{kind,code});await duel(1,'join',{kind,code});
   table=await duel(0,'poll',{kind,code})
  }
  const before=kind==='caro'?table.mid:'';
  table=await duel(0,'kick',ask());
  assert.equal(table.players.length,1);assert.doesNotMatch(JSON.stringify(table),/kicked|channel|2222222222/);
  if(kind==='caro')assert.notEqual(table.mid,before,'points of the last game stay with that game');
  for(const op of ['poll','join'])assert.match((await duel(1,op,{kind,code},kind==='caro'&&op==='poll'?404:403)).error,/kick/);
  await plaza(0,{emote:'invite',target:me[1],roomCode:code,roomKind:kind,text:'Vào bàn'});
  assert.equal((await duel(1,'join',{kind,code})).players.length,2)
 }
});

test('Only a signed-in player can resolve a public Tele target, through the live street',async()=>{
 const {ArenaLive}=await import('../worker/live.js');
 const friends=[{id:me[1],name:'Mây',p:[0,1,2,3,4,0],at:me[2],since:Date.now()}];
 const live=new ArenaLive({getWebSockets:()=>friends.map(f=>({readyState:1,deserializeAttachment:()=>f}))},{DB});
 const arenas={getByName(key){assert.equal(key,'nest-street');return {fetch:(url,options)=>live.fetch(new Request(url,options))}}};
 const ask=(data,status=200,who=0)=>call(who,'plaza',data,status,(req,db)=>room(req,db,arenas));
 assert.deepEqual(await ask({garden:'street',ids:me}),{inside:[me[1]]});
 assert.deepEqual(await ask({garden:'tele',target:me[1],me:me[2]}),{at:me[2],name:'Mây',f:1,x:2,z:4});
 assert.equal((await ask({garden:'tele',target:me[1]},200,2)).at,'');
 await ask({garden:'tele',target:me[1]},401,7);await ask({garden:'tele',target:me[0]},400);
 friends[0].at=null;await ask({garden:'tele',target:me[1]},404)
});

test('Only the owner of a party on right now can call a friend to it, and not twice at once',async()=>{
 const ask=async(who,target,on,status)=>{
  const arenas={getByName:()=>({fetch:async(url,{body})=>{assert.equal(body,me[who]);return Response.json({on})}})};
  const r=await room(new Request('https://example.invalid/api/room',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':tokens[who]},body:JSON.stringify({op:'plaza',garden:'party',target})}),DB,arenas);
  assert.equal(r.status,status,JSON.stringify(await r.clone().json()));return r.json()
 };
 await ask(0,me[1],false,409);await ask(0,me[0],true,400);await ask(0,'0'.repeat(10),true,404);
 assert.deepEqual(await ask(0,me[1],true,200),{sent:true});await ask(0,me[1],true,429);
 const got=(await plaza(1)).chat.at(-1);
 assert.deepEqual([got.emote,got.from,got.name,got.roomCode,inviteKind(got)],['invite',me[0],'Mai',festCode,'party']);
 assert.ok(!(await plaza(2)).chat.some(m=>m.roomCode===festCode),'nobody else reads it')
});

test('A block keeps two players apart, and only the one who made it stops reading',async()=>{
 const last=(await plaza(0,{after:0})).chat.at(-1).id;
 const list=await plaza(0,{garden:'block',target:me[1]});
 assert.deepEqual(list.blocked,[{id:me[1],name:'Mây'}]);
 await plaza(1,{text:'Bạn đọc được không',after:last});await plaza(1,{text:'Trong nhà',place:'nest',nest:0,after:last});
 const mine=await plaza(0,{after:last,nest:0});
 assert.ok(!texts(mine).includes('Bạn đọc được không'));assert.ok(!texts(mine.nest).includes('Trong nhà'));
 assert.ok(texts(await plaza(2,{after:last})).includes('Bạn đọc được không'),'others still read it');
 assert.ok(!mine.users.some(u=>u.id===me[1]));
 const theirs=await plaza(1,{after:last});
 assert.ok(!theirs.users.some(u=>u.id===me[0]));
 await plaza(0,{text:'Mình vẫn nói ở sảnh'});
 assert.ok(texts(await plaza(1,{after:last})).includes('Mình vẫn nói ở sảnh'));
 // Neither side can reach the other: stickers, invitations, visits and gifts.
 for(const [a,b] of [[0,1],[1,0]]){
  await plaza(a,{emote:'cry',target:me[b]},404);await plaza(a,{emote:'invite',target:me[b],roomCode:'ABCDEF'},404);
  await plaza(a,{garden:'visit',target:me[b]},404);await plaza(a,{garden:'water',target:me[b]},404);await plaza(a,{garden:'tele',target:me[b]},404);
  assert.ok(!(await plaza(a,{garden:'list'})).friends.some(f=>f.id===me[b]))
 }
 await plaza(0,{garden:'block',target:me[0]},400);await plaza(0,{garden:'block',target:'0123456789'},404);
 assert.deepEqual((await plaza(0,{garden:'unblock',target:me[1]})).blocked,[]);
 assert.ok(texts(await plaza(0,{after:last})).includes('Bạn đọc được không'));
 assert.ok((await plaza(0,{garden:'list'})).friends.some(f=>f.id===me[1]))
});

test('A report carries the words the server kept, once, and never what the page claims',async()=>{
 const last=(await plaza(0,{after:0})).chat.at(-1).id;
 const {id}=(await plaza(1,{text:'Lời khó nghe',after:last})).chat.find(m=>m.text==='Lời khó nghe');
 const report=data=>plaza(0,{garden:'report',target:me[1],reason:0,place:'lobby',message:id,said:'bịa',...data});
 assert.deepEqual(await report(),{reported:true});await report();
 await plaza(0,{garden:'report',target:me[1],reason:99},400);
 // A message of someone else is not evidence against this player.
 await plaza(0,{garden:'report',target:me[2],reason:1,place:'lobby',message:id});
 const rows=db.prepare('SELECT target,reason,said,place FROM player_reports ORDER BY id').all().map(r=>({...r}));
 assert.deepEqual(rows,[{target:'2'.repeat(64),reason:0,said:'Lời khó nghe',place:'lobby'},{target:'3'.repeat(64),reason:1,said:'',place:'lobby'}]);
 for(let i=2;i<20;i++)db.prepare('INSERT INTO player_reports(at,reporter,target,reason) VALUES(?,?,?,0)').run(Date.now(),'1'.repeat(64),'x'+i);
 await plaza(0,{garden:'report',target:me[1],reason:3},429)
});
