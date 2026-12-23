import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {duelApi} from '../worker/ranked.js';
import {room,liveFrame,profile} from '../worker/index.js';
import {issueSession,siteKey} from '../worker/access.js';
import {validEconomy} from '../worker/economy.js';
import {restoreRoster} from '../public/room-sync.js';
import {player} from '../public/player.js';
import {priceOf,fits} from '../public/closet.js';

async function sandbox(){
 const sql=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const db={
  prepare(query){
   const p=sql.prepare(query);
   return {bind(...args){return {first:()=>p.get(...args),run:()=>p.run(...args),rows:()=>p.all(...args)}}}
  },
  batch(items){
   sql.exec('BEGIN');
   try{
    const out=items.map(q=>({results:q.rows()}));sql.exec('COMMIT');return out
   }catch(e){sql.exec('ROLLBACK');throw e}
  }
 };
 const headers=[];
 for(let i=0;i<2;i++){
  const id=String(i+1).repeat(64);
  sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(player({hero:i})),Date.now());
  headers.push({'Content-Type':'application/json','X-Game-Session':await issueSession(await siteKey(db),id)})
 }
 async function send(body,who=0){
  const r=await room(new Request('https://game.test/api/room',{method:'POST',headers:headers[who],body:JSON.stringify(body)}),db);
  return {...await r.json(),status:r.status}
 }
 const row=code=>sql.prepare('SELECT * FROM rooms WHERE code=?').get(code);
 return {sql,send,row,db,headers}
}

test('Payment is atomic, replayable after seat expiry and never credits the same collection twice',async()=>{
 const {sql,send,row}=await sandbox();
 const kitchen=(action,data={})=>send({op:'pantry',action,...data});
 const {code,state}=await kitchen('create',{mode:'serve'});
 const meal={kind:'cup',parts:[{id:'milk',amount:200}]};
 Object.assign(state.tables[0],{rating:{coins:190,stars:5},meal,until:0});
 sql.prepare('UPDATE rooms SET frame=? WHERE code=?').run(JSON.stringify(state),code);
 const op={code,nonce:'order-1',cmd:{type:'collect',i:19},profileRev:1};
 const profile=()=>sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get('1'.repeat(64));
 sql.exec("CREATE TRIGGER simulate_lost_write BEFORE UPDATE ON rooms BEGIN SELECT RAISE(ABORT,'failure');END;");
 await assert.rejects(kitchen('sync',op),/failure/);
 assert.equal(profile().rev,1);
 assert.equal(JSON.parse(row(code).frame).tables[0].rating.coins,190);
 sql.exec('DROP TRIGGER simulate_lost_write');
 const receipts=await Promise.all([kitchen('sync',op),kitchen('sync',op)]);
 assert.equal(receipts.filter(r=>r.paidRev===2).length>=1,true);
 sql.prepare("UPDATE rooms SET p0=json_set(p0,'$.t',0) WHERE code=?").run(code);
 const retry=await kitchen('sync',op);
 assert.equal(retry.receiptOnly,true);
 assert.equal(retry.result.coins,190);
 assert.equal((await kitchen('sync',{...op,nonce:'other'})).status,412);
 const u=JSON.parse(profile().data);
 assert.deepEqual([u.coins,u.xp,u.sales.tea,u.notebook.length,profile().rev],[190,65,1,1,2]);
 assert.equal(JSON.parse(row(code).frame).tables[0].rating,undefined)
});

test('An idle lobby and an idle kitchen cost no additional writes between heartbeats',async()=>{
 const {send,sql}=await sandbox();
 const {code,token}=await send({op:'create'});
 const kitchen=await send({op:'pantry',action:'create'});
 const writes=()=>sql.prepare('SELECT total_changes() n').get().n;
 const n=writes();
 for(let i=0;i<10;i++){
  assert.equal((await send({op:'sync',me:0,token,code})).status,200);
  assert.equal((await send({op:'pantry',code:kitchen.code,action:'sync',rev:0})).status,200)
 }
 assert.equal(writes(),n);
 const plan=sql.prepare('EXPLAIN QUERY PLAN SELECT id,data,updated FROM player_saves ORDER BY updated DESC LIMIT 32').all();
 assert.match(JSON.stringify(plan),/recent_saves/)
});

test('Round replay repairs a failed ranking write, never awards twice and cannot end a rematch',async()=>{
 const {send,sql,row}=await sandbox();
 const {code,token}=await send({op:'create'}),key={code,token,me:0};
 await send({op:'join',code},1);
 const {round}=await send({op:'start',...key});
 const state=row(code),frame={time:0,p:[{id:0,k:1,d:0},{id:1,k:0,d:1}]};
 liveFrame(state,0,{frame:{...frame,compact:true}});
 const remote=liveFrame(state,1,{ctrl:[1,0]});
 assert.equal(remote.frame.p[0].hero,0);
 assert.ok(!JSON.stringify(remote).includes(token));
 assert.equal(remote.players[1].ctrl[0],1);
 const light=liveFrame(state,1,{ctrl:[1,0],knownRoster:true,round});
 assert.ok(light.frame.compact&&!light.frame.p[0].look);
 assert.ok(JSON.stringify(light).length<JSON.stringify(remote).length);
 assert.deepEqual(restoreRoster(light.frame,[...remote.frame.p].reverse()),remote.frame);
 assert.equal(liveFrame(state,1,{knownRoster:true,round:round+1}).frame.p[0].hero,0);
 assert.ok(!JSON.stringify(light).includes(token));
 const finish={op:'finish',...key,round,frame};
 sql.exec("CREATE TRIGGER interrupt_score BEFORE INSERT ON match_points BEGIN SELECT RAISE(ABORT,'ranking');END;");
 await assert.rejects(send(finish),/ranking/);
 sql.exec('DROP TRIGGER interrupt_score');
 for(let i=0;i<2;i++)assert.equal((await send(finish)).phase,'finished');
 assert.deepEqual(sql.prepare('SELECT points FROM match_points ORDER BY player').all().map(q=>q.points),[3,0]);
 await send({op:'reset',...key});await send({op:'start',...key});
 assert.notEqual((await send(finish)).status,200);
 assert.equal(row(code).phase,'playing')
});

test('A wardrobe purchase must debit the right price and match the character',()=>{
 const before=player({hero:1,coins:1800});
 const i=[13,14].find(i=>fits(1,21,i));
 const purchase={...before,purchases:['21:'+i]};
 assert.equal(validEconomy(purchase,before),false);
 purchase.coins-=priceOf(21,i);
 assert.equal(validEconomy(purchase,before),true);
 assert.equal(validEconomy({...purchase,purchases:['21:'+i,'21:'+i]},before),false);
 assert.equal(validEconomy({...purchase,xp:Infinity},before),false);
 assert.equal(validEconomy({...purchase,coins:-1},before),false);
 assert.equal(validEconomy({...before,coins:0},null),true)
});

test('A maze result survives a ranking outage and credits each runner once',async()=>{
 const {send,sql,row}=await sandbox();
 const {code,token}=await send({op:'create',duel:1});
 const guest=await send({op:'join',code},1);
 const maze={ready:true,level:1,x:10,z:10};
 const sync={op:'sync',code,me:0,token,maze};
 await send({...sync,me:1,token:guest.token},1);
 await send(sync);
 const race=JSON.parse(row(code).frame);
 assert.ok(race.start);
 race.start=Date.now()-1200;
 sql.prepare('UPDATE rooms SET frame=? WHERE code=?').run(JSON.stringify(race),code);
 sql.exec("CREATE TRIGGER interrupted BEFORE INSERT ON match_points BEGIN SELECT RAISE(ABORT,'temporarily unavailable');END;");
 maze.x=Math.round(race.gate.x*100);
 maze.z=Math.round(race.gate.z*100);
 await assert.rejects(send(sync),/temporarily unavailable/);
 sql.exec('DROP TRIGGER interrupted');
 for(let i=0;i<2;i++){
  const result=await send(sync);
  assert.equal(result.race.winner,0);
  assert.ok(!JSON.stringify(result).includes('pending'))
 }
 assert.ok(!JSON.parse(row(code).frame).pending);
 assert.deepEqual(sql.prepare('SELECT points FROM match_points ORDER BY player').all().map(q=>q.points),[3,0])
});

test('Live movement requires the current seat and round and falls back when another peer leaves',async()=>{
 const {ArenaLive}=await import('../worker/live.js');
 const {send,row}=await sandbox();
 const {code,token}=await send({op:'create'});
 await send({op:'join',code},1);
 const {round}=await send({op:'start',code,me:0,token});
 const peers=[{readyState:1},{readyState:1}];
 const channel=new ArenaLive({getWebSockets:slot=>[peers[slot]]},{});
 channel.row=row(code);
 channel.seen.set(1,Date.now());
 const auth={me:0,round,token},events=[];
 const socket={
  deserializeAttachment:()=>auth,
  send:data=>events.push(JSON.parse(data)),
  close:(code,reason)=>events.push([code,reason])
 };
 const emit=extra=>channel.webSocketMessage(socket,JSON.stringify({op:'sync',me:0,round,code,...extra}));
 emit({});
 assert.equal(events.pop().players.length,2);
 emit({round:round+1});
 assert.deepEqual(events.pop(),[1008,'round']);
 peers[1].readyState=3;
 emit({});
 assert.equal(events.pop(),null);
 auth.token=crypto.randomUUID();
 emit({});
 assert.deepEqual(events.pop(),[1008,'seat']);
 channel.row=null;
 emit({});
 assert.deepEqual(events.pop(),[1008,'resync'])
});

test('A kitchen gesture is visible between syncs, expires and never enters the room save',async()=>{
 const {sql,send,row}=await sandbox();
 const {code}=await send({op:'pantry',action:'create'});
 const sync=(data={},i=0)=>send({op:'pantry',code,action:'sync',...data},i);
 await send({op:'pantry',code,action:'join'},1);
 await sync({pose:'kiss'});
 assert.equal((await sync({},1)).players[0].pose.kind,'kiss');
 assert.ok(!row(code).frame.includes('pose'));
 sql.prepare("UPDATE rooms SET p0=json_set(p0,'$.pose.at',1) WHERE code=?").run(code);
 assert.equal((await sync({pose:'constructor'})).players[0].pose,undefined);
 sql.close()
});
test('Bom Hoa starts on the selected board for guests without affecting shooting ranks',async()=>{
 const {send,sql}=await sandbox();
 const {code,token}=await send({op:'create'}),key={code,token,me:0};
 const who=await send({op:'join',code},1);
 const {round}=await send({op:'start',boom:18,seed:312654,...key});
 const guest=await send({op:'sync',code,me:who.me,token:who.token},1);
 assert.equal(guest.frame.boom,18);assert.equal(guest.frame.seed,312654);
 await send({op:'finish',...key,round,frame:{boom:18,seed:312654,time:0,p:[{id:0,k:0,d:0},{id:1,k:0,d:0}]}});
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM match_points').get().n,0);sql.close()
});

test('Only the host can advertise an active kitchen or Caro room in the shared lobby',async()=>{
 const {send,sql}=await sandbox();
 const {code,token}=await send({op:'create'});
 const guest=await send({op:'join',code},1);
 const sync=(who,activity)=>send({op:'sync',me:who,code,token:who?guest.token:token,activity},who);
 const link={kind:'kitchen',code:'B45X67'};
 await sync(0,link);
 const shared=await sync(1,{kind:'caro',code:'ABCDEF'});
 assert.deepEqual(shared.players[0].activity,link);
 assert.equal(shared.players[1].activity,undefined);
 await sync(0,{kind:'caro',code:'bad'});
 assert.equal((await sync(1)).players[0].activity,undefined);
 sql.close()
});

test('A recovery code requires the owner, works once and revokes earlier sessions',async()=>{
 const {db}=await sandbox();
 const account='Hoa lam',password='012345',data=player();
 const post=async(op,payload={},token='')=>{
  const r=await profile(new Request('https://game.test/api/profile',{method:'POST',
   headers:{'content-type':'application/json','x-game-session':token},
   body:JSON.stringify({account,password,op,...payload})}),db,'local',true);
  return {...await r.json(),status:r.status}
 };
 const {session,rev}=await post('new',{data});
 assert.ok(session);
 assert.equal((await post('backup')).status,401);
 const {code}=await post('backup',{},session);
 assert.match(code,/^[0-9a-f]{32}$/);
 const change={code,password:'063519'};
 assert.equal((await post('recover',change)).status,200);
 assert.equal((await post('recover',change)).status,401);
 assert.equal((await post('save',{data,rev},session)).status,401);
 assert.equal((await post('load')).status,401);
 const restored=await post('load',{password:change.password});
 assert.equal(restored.rev,rev+1);
 assert.equal((await post('save',{data,rev:restored.rev},restored.session)).status,200)
});

test('After an HTTP departure the live room resumes from D1 and keeps its newer frame',async()=>{
 const {ArenaLive}=await import('../worker/live.js');
 const {db,send,row}=await sandbox();
 const {code,token}=await send({op:'create'});
 const guest=await send({op:'join',code},1);
 await send({op:'start',code,token,me:0});
 const channel=new ArenaLive({},{DB:db});
 const local=channel.row=row(code);local.frame='{"time":987}';
 assert.ok(local.p1);
 await send({op:'leave',me:1,token:guest.token,code},1);
 await channel.refreshSeats(local,Date.now());
 assert.equal(channel.row.p1,null);
 assert.equal(channel.row.frame,'{"time":987}')
});

test('Indexed solo ranking includes tied leaders and the viewer outside the first 20',async()=>{
 const {sql,db,headers}=await sandbox();
 const insert=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)');
 for(let i=0;i<25;i++)insert.run('extra'+i,JSON.stringify({name:'P'+i,colorBest:7,colorBestTime:15}),1);
 sql.prepare('UPDATE player_saves SET data=? WHERE id=?').run(JSON.stringify({name:'Mây',colorBest:3,colorBestTime:8}),'1'.repeat(64));
 const r=await duelApi(new Request('https://game.test/api/duel',{method:'POST',headers:headers[0],body:JSON.stringify({op:'rank',kind:'color'})}),db);
 const {rows}=await r.json();
 assert.equal(rows.length,21);assert.ok(rows.slice(0,20).every(p=>p.rank===1));
 assert.equal(rows.at(-1).rank,26);assert.equal(rows.at(-1).me,1)
});

test('Island ranking scores each island, breaks ties and skips saves from before the restart',async()=>{
 const {sql,db,headers}=await sandbox();
 const {petLevel}=await import('../public/farm.js');
 const insert=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)');
 const add=(id,name,harvests,delivered,fed,seen,rank,extra={islandSeason:1})=>insert.run(id,JSON.stringify({name,
  farm:{harvests,delivered,hatched:Object.keys(fed).map(Number),fed},aquarium:{seen,rank},...extra}),1);
 add('a','An',30,4,{1:0,2:65},[0,1],1);
 add('b','Bình',30,9,{1:1,2:2},[0,1],2);
 add('c','Chi',0,0,{1:0},[0,1,2],0);
 sql.prepare("UPDATE player_saves SET data=json_set(data,'$.aquarium.fish',json('[{\"id\":1},{\"id\":7}]')) WHERE id='c'").run();
 add('old','Cũ',999,99,{1:65,2:65,3:65},[0,1,2,3],4,{});
 const read=async kind=>(await duelApi(new Request('https://game.test/api/duel',{method:'POST',headers:headers[0],body:JSON.stringify({op:'rank',kind,offset:0})}),db)).json();
 const list=async kind=>(await read(kind)).rows.map(r=>[r.rank,r.name,r.score,r.extra]);
 assert.deepEqual(await list('farm'),[[1,'Bình',802,9],[2,'An',802,4]]);
 sql.prepare("UPDATE player_saves SET data=json_set(data,'$.farm.harvests',803,'$.farm.scoreRule',1) WHERE id='a'").run();
 assert.deepEqual(await list('farm'),[[1,'An',803,4],[2,'Bình',802,9]]);
 const levelSum=fed=>Object.keys(fed).reduce((n,id)=>n+petLevel({farm:{fed}},id),0);
 assert.deepEqual(await list('pets'),[[1,'An',2,levelSum({1:0,2:65})],[2,'Bình',2,levelSum({1:1,2:2})],[3,'Chi',1,1]]);
 assert.deepEqual(await list('fish'),[[1,'Chi',4,1],[2,'Bình',2,3],[3,'An',2,2]]);
 assert.equal((await read('farm')).self,null);
 for(let i=0;i<25;i++)add('x'+i,'P'+i,50,1,{1:0},[0],0);
 const first=await read('farm');
 assert.equal(first.rows.length,20);assert.equal(first.nextOffset,20)
});

test('Vườn Hộ Vệ ranks endless runs by waves, then by the shorter time',async()=>{
 const {sql,db,headers}=await sandbox();
 const insert=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)');
 for(const [name,guardBest,guardBestTime] of [['An',12,400],['Bình',12,350],['Chi',20,900],['Dừa',0,0]])
  insert.run(name,JSON.stringify({name,guardBest,guardBestTime}),1);
 insert.run('none',JSON.stringify({name:'Em'}),1);
 const r=await duelApi(new Request('https://game.test/api/duel',{method:'POST',headers:headers[0],body:JSON.stringify({op:'rank',kind:'guard',offset:0})}),db);
 const {rows,self}=await r.json();
 assert.deepEqual(rows.map(p=>[p.rank,p.name,p.stages,p.time]),[[1,'Chi',20,900],[2,'Bình',12,350],[3,'An',12,400]]);
 assert.equal(self,null)
});

test('Bom Hoa awards ranked points exactly once for an online finish',async()=>{
 const {sql,send}=await sandbox();
 const {code,token}=await send({op:'create'});
 await send({op:'join',code},1);
 const {round}=await send({op:'start',code,token,me:0,boom:1,seed:15});
 const frame={boom:1,time:600,winner:0,p:[{id:0,hp:1},{id:1,hp:0}]};
 for(let i=0;i<2;i++)await send({op:'finish',code,token,me:0,round,frame});
 assert.deepEqual(sql.prepare("SELECT points FROM match_points WHERE kind='bloom' ORDER BY player").all().map(r=>r.points),[3,0])
});

test('Updated records require earned XP and cannot remove same-day claims',()=>{
 const u=player({daily:{date:'2026-10-02',claimed:['play'],play:1}});
 const next={...u,xp:8,coins:23,colorBest:1,colorBestTime:.6};
 assert.ok(validEconomy(next,u));
 assert.equal(validEconomy({...next,colorBest:999},u),false);
 assert.equal(validEconomy({...next,daily:{...u.daily,claimed:[]}},u),false);
 assert.equal(validEconomy({...next,tasksDone:1000},u),false);
 assert.ok(validEconomy({...u,xp:25,coins:90,mazeStages:1,mazeBestTime:9},u));
 const veteran={...u,mazeStages:11,mazeBestTime:84};
 assert.ok(validEconomy({...veteran,xp:25,coins:200,mazeStages:12,mazeBestTime:97},veteran));
 assert.equal(validEconomy({...veteran,xp:50,mazeStages:13,mazeBestTime:98},veteran),false)
});

for(const mode of ['arena','bloom'])test('Durable '+mode+' payouts survive a reset before the guest reconnects',async()=>{
 const {sql,send,db,headers}=await sandbox();
 const {code,token}=await send({op:'create',payout:true});
 const guest=await send({op:'join',code,payout:true},1);
 const host={code,token,me:0,payout:true};
 const {round}=await send({...host,op:'start',boom:mode==='bloom'?1:0});
 const frame=mode==='arena'?{time:0,p:[{id:0,k:0,d:0},{id:1,k:0,d:0}]}:{boom:1,time:13,winner:1,p:[{id:0,hp:0},{id:1,hp:2}]};
 const finish={...host,op:'finish',round,frame};
 const profile=()=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get('2'.repeat(64)).data);
 sql.exec("CREATE TRIGGER lost_points BEFORE INSERT ON match_points BEGIN SELECT RAISE(ABORT,'write failed');END");
 await assert.rejects(send(finish),/write failed/);
 assert.equal(profile().rounds,0);
 sql.exec('DROP TRIGGER lost_points');
 for(let i=0;i<2;i++)assert.equal((await send(finish)).status,200);
 await send({...host,op:'reset'});
 const sync=await send({op:'sync',code,me:1,token:guest.token,payout:true},1);
 assert.equal(sync.phase,'lobby');
 assert.equal(sync.frame,null);
 const {coins,xp,rounds,battleReceipt}=profile();
 assert.deepEqual([coins,xp,rounds,battleReceipt.base,battleReceipt.rev],[140,mode==='arena'?60:35,1,1,2]);
 assert.equal(sql.prepare('SELECT count(*) total FROM match_points').get().total,2);
 const api=body=>profileRequest(db,headers[1],body);
 const result=await api({op:'receipt'});
 assert.deepEqual((await result.json()).receipt,battleReceipt);
 const stale=await api({op:'save',rev:1,data:player({hero:1})});
 assert.equal(stale.status,409);
 assert.deepEqual((await stale.json()).receipt,battleReceipt);
 assert.equal(profile().coins,140)
});

function profileRequest(db,headers,body){
 return profile(new Request('https://game.test/api/profile',{method:'POST',headers,body:JSON.stringify(body)}),db,'local',true)
}

test('Idle HTTP guests read the current snapshot without repeated D1 updates',async()=>{
 const {sql,send}=await sandbox();
 const {code,token}=await send({op:'create'});
 const guest=await send({op:'join',code},1);
 const {round}=await send({op:'start',code,me:0,token});
 const poll={op:'sync',inputsOnly:true,code,round,me:1,token:guest.token,ctrl:[0,0,1,0,0,0]};
 await send(poll,1);
 const writes=()=>sql.prepare('SELECT total_changes() n').get().n;
 const before=writes();
 for(let i=0;i<10;i++)assert.equal((await send(poll,1)).phase,'playing');
 assert.equal(writes(),before);
 await send({...poll,ctrl:[1,0,1,0,0,0]},1);
 assert.equal(writes(),before+1)
})

test('An expired guest cannot erase the starting roster or the final awards',async()=>{
 const {sql,send}=await sandbox();
 const {code,token}=await send({op:'create',payout:true});
 const host={code,token,me:0,payout:true};
 const guest=await send({op:'join',code,payout:true},1);
 const start=await send({...host,op:'start'});
 assert.doesNotMatch(JSON.stringify(start),/roster|"uid"|2222222222222222/);
 await send({...host,op:'sync',inputsOnly:true,frame:{time:12000}});
 await send({op:'leave',code,token:guest.token,me:1},1);
 const finish={...host,op:'finish',round:start.round,frame:{time:0,p:[{id:0,k:1,d:0},{id:1,k:0,d:1}]}};
 for(let i=0;i<2;i++)assert.equal((await send(finish)).status,200);
 assert.deepEqual(sql.prepare("SELECT json_extract(data,'$.coins') c FROM player_saves ORDER BY id").all().map(r=>r.c),[270,140]);
 await send({...host,op:'reset'});
 const solo=await send({...host,op:'start'});
 await send({...finish,round:solo.round});
 assert.equal(sql.prepare('SELECT count(*) total FROM match_points').get().total,2)
});

test('Pool final shot and points commit together, survive replay and count again only after a new match',async()=>{
 const {sql,db,headers}=await sandbox();
 async function pool(who,op,details={},status=200){
  const r=await duelApi(new Request('https://game.test/api/duel',{method:'POST',headers:headers[who],body:JSON.stringify({kind:'pool',op,...details})}),db);
  assert.equal(r.status,status);return r.json()
 }
 const {code}=await pool(0,'create');
 let table=await pool(1,'join',{code});
 for(const who of [0,1]){
  const g=table.game;
  g.group=0;
  for(const b of g.balls){
   b.out=b.id!==0&&b.id!==8;b.x=450;b.y=b.id===8?60:180
  }
  sql.prepare("UPDATE duels SET state=json_set(state,'$.game',json(?)) WHERE code=?").run(JSON.stringify(g),code);
  const shot={code,seq:table.seq,dx:0,dy:-60};
  if(!who){
   sql.exec("CREATE TRIGGER stop_pool BEFORE INSERT ON match_points BEGIN SELECT RAISE(ABORT,'interrupted');END;");
   await assert.rejects(pool(who,'strike',shot),/interrupted/);
   assert.equal((await pool(0,'poll',{code})).game.winner,null);
   sql.exec('DROP TRIGGER stop_pool')
  }
  const end=await pool(who,'strike',shot);
  assert.equal(end.game.winner,who);
  await pool(who,'strike',shot,409);
  await pool(1,'poll',{code});
  const ranks=await pool(0,'rank',{offset:0});
  assert.deepEqual(ranks.rows.map(r=>r.pts),who?[3,3]:[3,0]);
  assert.equal(ranks.self.games,who+1);
  assert.deepEqual((await pool(0,'rank',{kind:'all',offset:0})).rows,ranks.rows);
  assert.deepEqual((await pool(0,'rank',{kind:'caro',offset:0})).rows,[]);
  sql.prepare("UPDATE duels SET state=json_set(state,'$.shot.until',0) WHERE code=?").run(code);
  const wait=await pool(0,'again',{code,seq:end.seq});
  table=await pool(1,'again',{code,seq:wait.seq})
 }
 assert.equal(sql.prepare("SELECT COUNT(*) n FROM match_points WHERE kind='pool'").get().n,4)
});

test('Ranking pages keep ties across the cutoff and show personal rank separately',async()=>{
 const {sql,db,headers}=await sandbox();
 for(let i=0;i<25;i++){
  const id='extra'+i;
  sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify({name:'P'+i,colorBest:7,colorBestTime:15}),1);
  sql.prepare("INSERT INTO match_points VALUES('m',?,'pool',3)").run(id)
 }
 sql.prepare("UPDATE player_saves SET data=? WHERE id=?").run(JSON.stringify({name:'Mây',colorBest:4,colorBestTime:8}),'1'.repeat(64));
 sql.prepare("INSERT INTO match_points VALUES('m',?,'pool',0)").run('1'.repeat(64));
 for(const kind of ['color','pool','all']){
  async function read(offset,status=200){
   const r=await duelApi(new Request('https://game.test/api/duel',{method:'POST',headers:headers[0],body:JSON.stringify({op:'rank',kind,offset})}),db);
   assert.equal(r.status,status);return r.json()
  }
  const a=await read(0),b=await read(a.nextOffset);
  assert.equal(a.rows.length,20);assert.equal(b.rows.length,6);assert.equal(b.nextOffset,null);
  assert.equal(a.self.rank,26);assert.deepEqual(a.self,b.rows.at(-1));
  const all=[...a.rows,...b.rows];
  assert.equal(new Set(all.map(r=>r.name)).size,26);assert.ok(all.slice(0,25).every(r=>r.rank===1));
  await read(-1,400);await read(1.2,400)
 }
});

test('Profile saves preserve the garden, recipe timers and companion level independently of currency',async()=>{
 const {sql,db,headers}=await sandbox();
 const {tend}=await import('../public/farm.js');
 const user=player({hero:0,farm:{nursery:2,hatched:[1],harvests:4,stock:[3],food:2}});
 sql.prepare('UPDATE player_saves SET data=? WHERE id=?').run(JSON.stringify(user),'1'.repeat(64));
 user._steps=[];
 assert.ok(tend(user,1,'meal',0));assert.ok(tend(user,1,'cook',0));
 user.look[32]=1;
 const {_steps:steps,...data}=player(user);
 const write=(doc,rev=1)=>profileRequest(db,headers[0],{op:'save',rev,data:doc,steps});
 const save=await write(data);
 assert.equal(save.status,200);
 const row=sql.prepare('SELECT data FROM player_saves WHERE id=?').get('1'.repeat(64));
 const loaded=player(JSON.parse(row.data));
 assert.deepEqual(loaded.farm,data.farm);
 assert.equal((await write(data)).status,200);
 assert.equal((await write(data,2)).status,422);
 assert.equal(loaded.look[51],1);assert.equal(loaded.xp,data.xp);assert.equal(loaded.xp,11);assert.equal(loaded.coins,0)
});

test('A late kitchen leave cannot evict a player who already rejoined',async()=>{
 const {send,row}=await sandbox();
 const call=(action,extra={},who=0)=>send({op:'pantry',action,...extra},who);
 const {code,visit}=await call('create');
 const guest=await call('join',{code},1);
 assert.ok(visit&&guest.visit&&guest.visit!==visit);
 assert.equal(JSON.stringify(guest.players).includes(visit),false);
 const current=await call('join',{code});
 assert.notEqual(current.visit,visit);
 await call('leave',{code,visit});
 assert.equal(JSON.parse(row(code).p0).visit,current.visit);
 assert.equal((await call('sync',{code,visit})).status,403);
 assert.equal((await call('sync',{code,visit:current.visit})).players.length,2);
 await call('leave',{code,visit:current.visit});
 assert.equal((await call('sync',{code,visit:guest.visit},1)).players.length,1)
});

test('Long reconnect journals resume in bounded steps, then write D1 once',async()=>{
 const {db,sql,headers}=await sandbox();
 const {tend}=await import('../public/farm.js');
 const {progressSender,batchSize}=await import('../public/activity.js');
 const user=player({farm:{nursery:2,hatched:[1,2]}});
 const id='1'.repeat(64),read=()=>sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get(id);
 sql.prepare('UPDATE player_saves SET data=? WHERE id=?').run(JSON.stringify(user),id);
 const before=read();user._steps=[];
 for(let i=0;i<1201;i++)assert.ok(tend(user,1+i%2,'helper'));
 const {_steps:steps,...data}=user;
 let calls=0,first,last;
 const post=(body,index=0)=>profileRequest(db,headers[index],{op:'save',...body});
 const send=progressSender(async payload=>{
  assert.ok(payload.steps.length<=batchSize);
  assert.deepEqual(read(),before);
  if(++calls===3)throw Error('offline');
  const response=await post(payload);
  assert.equal(response.status,200);
  const result=await response.json();
  if(payload.stage)first??=result.checkpoint;
  else last=payload;
  return result
 });
 await assert.rejects(send(data,1,steps),/offline/);
 assert.equal(first.state.worldSeq,batchSize);
 const retry={rev:1,stage:true,steps:steps.slice(batchSize,batchSize*2),checkpoint:first};
 assert.equal((await post(retry,1)).status,422);
 assert.equal((await post({...retry,rev:2})).status,422);
 const altered=structuredClone(retry);
 altered.checkpoint.state.farm.stars=500;
 assert.equal((await post(altered)).status,422);
 assert.equal((await send(data,1,steps)).rev,2);
 assert.equal(calls,Math.ceil(steps.length/batchSize)+1);
 assert.equal((await post(last)).status,200);
 assert.equal(read().rev,2);
 assert.deepEqual(JSON.parse(read().data).farm,data.farm)
});

test('The latest snapshot is private to the session and unchanged saves omit data',async()=>{
 const {db,headers}=await sandbox();
 const payload={op:'latest',rev:0};
 assert.equal((await profileRequest(db,{'Content-Type':'application/json'},payload)).status,401);
 const latest=await (await profileRequest(db,headers[1],payload)).json();
 assert.equal(latest.data.hero,1);
 assert.ok(latest.rev>0);
 const unchanged=await (await profileRequest(db,headers[1],{...payload,rev:latest.rev})).json();
 assert.equal(unchanged.rev,latest.rev);
 assert.equal(unchanged.data,undefined)
});

test('No island avatar or gesture is shared, including with an older client',async()=>{
 const {send}=await sandbox();
 const {code,token}=await send({op:'create'});
 const guest=await send({op:'join',code},1);
 const host={op:'sync',code,me:0,token};
 const other=async area=>(await send({op:'sync',code,token:guest.token,me:1,island:{area}},1)).players.find(p=>p.id===0);
 const island={area:0,action:'wave',turn:42};
 await send({...host,island});
 assert.equal((await other(1)).island,undefined);
 assert.equal((await other(0)).island,undefined);
 await send({...host,island:{area:0,action:'dance',turn:50}});
 assert.equal((await other(0)).island,undefined);
 await send(host);
 assert.equal((await other(0)).island,undefined)
});

test('The first offline island action keeps its server time boundary across edits and retries',async()=>{
 const {db,sql,headers}=await sandbox();
 const {changeSeason,fishAction}=await import('../public/world.js');
 const {mergeProgress}=await import('../public/save-merge.js');
 const now=Date.now(),at=now-130000,id='1'.repeat(64);
 sql.prepare('UPDATE player_saves SET updated=? WHERE id=?').run(at,id);
 const read=async()=>await (await profileRequest(db,headers[0],{op:'latest',rev:0})).json();
 const {data:base,rev}=await read();
 const local={...structuredClone(base),_steps:[]};
 assert.ok(changeSeason(local,false,at+2000));
 assert.ok(fishAction(local,'feed',0,{},at+3000));
 const rename={op:'save',rev,data:{...base,name:'Mây',worldStart:1},steps:[]};
 for(let i=0;i<2;i++)assert.equal((await profileRequest(db,headers[0],rename)).status,200);
 const remote=await read();
 assert.equal(remote.rev,rev+1);assert.equal(remote.data.worldStart,at);
 const {_steps,...snapshot}=local;
 const merged=mergeProgress(base,snapshot,remote.data,_steps);
 const save={op:'save',rev:remote.rev,...merged};
 for(let i=0;i<2;i++)assert.equal((await profileRequest(db,headers[0],save)).status,200);
 const latest=await read();
 assert.equal(latest.rev,rev+2);assert.equal(latest.data.name,'Mây');
 assert.equal(latest.data.aquarium.fish[0].meals,1);
 assert.equal(latest.data.worldAt,at+3000)
});

// Saves are versioned by revision, not by game rules. A page opened before a
// release sends results that today's rules cannot reproduce.
async function worldSave(farm,aquarium){
 const {sql,db,headers}=await sandbox(),id='1'.repeat(64);
 const user=player({hero:0,islandSeason:2,farm,aquarium});
 sql.prepare('UPDATE player_saves SET data=? WHERE id=?').run(JSON.stringify(user),id);
 user._steps=[];
 return {user,
  read:()=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data),
  async write(doc,rev=1){
   const {_steps:steps,...data}=structuredClone(doc);
   const r=await profileRequest(db,headers[0],{op:'save',rev,data,steps});
   return {status:r.status,...await r.json()}
  }}
}
test('A save played under older rules keeps its valid actions and stores the server result',async()=>{
 const {tend}=await import('../public/farm.js');
 const {recordStep}=await import('../public/activity.js');
 const {user,read,write}=await worldSave({nursery:2,hatched:[1],helper:1,harvests:20,fed:{1:65},affection:{1:100},stock:[9,9,9,9,9,9]});
 const now=Date.now();
 assert.ok(tend(user,1,'cook',1,0,now));
 // The old client could feed a full pet, and its oven was slower.
 recordStep(user,now,0,1,'meal',0,0);user.farm.stock[0]--;
 assert.ok(tend(user,1,'mill',1,0,now));
 const expected=structuredClone(user.farm);expected.stock[0]++;
 user.farm.queue[0].ready+=5000;user.coins=0;
 const first=await write(user);
 assert.equal(first.status,200);assert.equal(first.rebased,true);
 assert.deepEqual(read().farm,JSON.parse(JSON.stringify(expected)));
 assert.equal(read().worldSeq,3);
 // The answer was lost: the same payload is recognised, and not replayed twice.
 const again=await write(user);
 assert.equal(again.status,200);assert.equal(again.rev,2);assert.equal(again.rebased,true);
 assert.equal((await write({...user,xp:1})).status,409);
 // The old page goes on from its own numbers and still saves.
 user._steps=[];
 assert.ok(tend(user,1,'mill',1,0,now+1));
 const second=await write(user,2);
 assert.equal(second.status,200);assert.equal(second.rebased,true);
 assert.equal(read().farm.stock[1],expected.stock[1]-2);
 assert.equal(read().worldSeq,4)
});
test('A rebased save never stores edited balances, pets or a repeated journal',async()=>{
 const {tend}=await import('../public/farm.js');
 const {user,read,write}=await worldSave({nursery:2,hatched:[1],harvests:20,stock:[9,9]},{version:2,pearls:5,fish:[{id:0,key:0}]});
 assert.ok(tend(user,1,'mill',0));
 const honest=structuredClone(user);
 user.farm.stars=5000;user.farm.hatched.push(32);user.look[32]=32;user.look[51]=3;user.aquarium.pearls=9999;
 const saved=await write(user);
 assert.equal(saved.status,200);assert.equal(saved.rebased,true);
 const row=read();
 assert.equal(row.farm.stars,honest.farm.stars);assert.deepEqual(row.farm.hatched,[1]);
 assert.equal(row.aquarium.pearls,5);assert.equal(row.look[32],0);assert.equal(row.look[51],0);
 assert.equal((await write(user,2)).status,422);
 assert.equal((await write({...user,_steps:[[Date.now(),9,0]],worldSeq:2},2)).status,422);
 assert.equal((await write({...user,coins:9e6,worldSeq:1,_steps:[]},2)).status,422)
});
test('A long old journal continues through checkpoints when one step is refused',async()=>{
 const {tend}=await import('../public/farm.js');
 const {progressSender,recordStep,batchSize}=await import('../public/activity.js');
 const {user,read,write}=await worldSave({nursery:2,hatched:[1],harvests:20,fed:{1:65},affection:{1:100},stock:[240]});
 recordStep(user,Date.now(),0,1,'meal',0,0);
 for(let i=0;i<batchSize+3;i++)assert.ok(tend(user,1,'mill',0));
 const {db,headers,sql}=await sandbox(),id='1'.repeat(64);
 sql.prepare('UPDATE player_saves SET data=? WHERE id=?').run(JSON.stringify(read()),id);
 const {_steps:steps,...data}=user;data.farm.stock[0]--;
 const result=await progressSender(async payload=>{
  const r=await profileRequest(db,headers[0],{op:'save',...payload});
  assert.equal(r.status,200);return r.json()
 })(data,1,steps);
 assert.equal(result.rebased,true);
 const saved=JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data);
 assert.equal(saved.farm.stock[0],240-3*(batchSize+3));assert.equal(saved.worldSeq,steps.length)
});
test('A device with a wrong clock keeps its actions but gains no time',async()=>{
 const {tend}=await import('../public/farm.js');
 for(const offsets of [[90000,90000],[-600000,-600000],[0,-2000]]){
  const {user,read,write}=await worldSave({nursery:2,hatched:[1],helper:1,harvests:20,stock:[9,9,9]});
  const start=Date.now();
  assert.ok(tend(user,1,'mill',0,0,start+offsets[0]));
  assert.ok(tend(user,1,'cook',0,0,start+offsets[1]));
  const saved=await write(user);
  assert.equal(saved.status,200,String(offsets));
  const row=read(),end=Date.now();
  assert.deepEqual(row.farm.stock,JSON.parse(JSON.stringify(user.farm.stock)));
  assert.ok(row.worldAt>=start-1000&&row.worldAt<=end,String(offsets));
  assert.ok(row.farm.queue[0].ready>row.worldAt);
  const again=await write(user);
  assert.equal(again.status,200,String(offsets));assert.equal(again.rev,2)
 }
 // A clock a day ahead cannot finish the oven early.
 const {user,read,write}=await worldSave({nursery:2,hatched:[1],helper:1,harvests:20,stock:[9,9,9]});
 const now=Date.now(),food=user.farm.food||0;
 assert.ok(tend(user,1,'cook',0,0,now));assert.ok(tend(user,1,'take',0,0,now+86400000));
 assert.equal((await write(user)).status,200);
 assert.equal(read().farm.queue.length,1);assert.equal(read().farm.food,food)
});

const call=async(db,op,payload,{session='',ip='local'}={})=>{
 const r=await profile(new Request('https://game.test/api/profile',{method:'POST',
  headers:{'content-type':'application/json','x-game-session':session},body:JSON.stringify({op,...payload})}),db,ip,true);
 return {status:r.status,...await r.json()}
};
test('Guessing one account from many networks is limited, other players still sign in',async()=>{
 const {sql,db}=await sandbox(),who={account:'Mây hồng',password:'012345'};
 const made=await call(db,'new',{...who,data:player()});
 assert.equal((await call(db,'new',{...who,account:'Bạn khác',data:player()})).status,200);
 // Successful sign-ins never use up the allowance; each new login supersedes the previous session.
 let active=made;
 for(let i=0;i<2;i++){active=await call(db,'load',who,{ip:'home'});assert.equal(active.status,200)}
 // Fast forward: 39 wrong guesses are already counted for each account bucket.
 assert.equal((await call(db,'load',{...who,password:'999999'},{ip:'a'})).status,401);
 const hour=sql.prepare('SELECT bucket FROM game_attempts WHERE hits=1 AND expires%3600000=0 ORDER BY expires DESC').all();
 assert.ok(hour.length);
 for(const {bucket} of hour)sql.prepare('UPDATE game_attempts SET hits=40 WHERE bucket=?').run(bucket);
 assert.equal((await call(db,'load',who,{ip:'new-network'})).status,429);
 assert.equal((await call(db,'load',{...who,account:'Bạn khác'},{ip:'new-network'})).status,200);
 // The owner's latest signed-in phone keeps working; the superseded earlier session is revoked.
 assert.equal((await call(db,'latest',{rev:active.rev},{session:active.session})).status,200);
 assert.equal((await call(db,'latest',{rev:made.rev},{session:made.session})).status,401)
});
test('An active session renews before it ends, a revoked one does not, answers carry server time',async t=>{
 const {sql,db}=await sandbox(),id='1'.repeat(64),key=await siteKey(db),real=Date.now();
 const issued=await issueSession(key,id);
 const fresh=await call(db,'latest',{rev:1},{session:issued});
 assert.equal(fresh.status,200);assert.equal(fresh.session,undefined);
 assert.ok(Math.abs(fresh.now-real)<5000);
 t.mock.method(Date,'now',()=>real+3*86400000);
 const later=await call(db,'latest',{rev:1},{session:issued});
 assert.equal(later.session.split('.')[0],id);
 assert.equal(+later.session.split('.')[1],real+10*86400000);
 sql.prepare('INSERT INTO game_settings(key_name,secret) VALUES(?,?)').run('reset:'+id,String(real+3*86400000));
 const revoked=await call(db,'latest',{rev:1},{session:later.session});
 assert.equal(revoked.status,401);assert.equal(revoked.session,undefined);assert.ok(revoked.now)
});
test('Repeated saves share one XP allowance that the player never receives',async()=>{
 const {sql,db}=await sandbox(),id='1'.repeat(64),session=await issueSession(await siteKey(db),id);
 const user=player({hero:0});delete user._steps;
 const save=(xp,rev)=>call(db,'save',{rev,data:{...user,xp,earn:{left:99999,at:0}}},{session});
 assert.equal((await save(2900,1)).status,200);
 // A lost answer: the same bytes are recognised.
 const again=await save(2900,1);assert.equal(again.status,200);assert.equal(again.rev,2);
 assert.equal((await save(5800,2)).status,422);
 assert.equal((await save(2950,2)).status,200);
 const stored=JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data);
 assert.ok(stored.earn.left<=60);
 assert.equal((await call(db,'latest',{rev:0},{session})).data.earn,undefined)
});
test('A guest who switches apps does not push the others onto HTTP',async t=>{
 const {ArenaLive}=await import('../worker/live.js');
 const {send,row}=await sandbox();
 const {code,token}=await send({op:'create'});
 await send({op:'join',code},1);
 const {round}=await send({op:'start',code,me:0,token});
 const peers=[{readyState:1},{readyState:3}],events=[];
 const channel=new ArenaLive({getWebSockets:slot=>[peers[slot]]},{});
 channel.row=row(code);channel.seen.set(1,Date.now());
 const host={deserializeAttachment:()=>({me:0,round,token}),send:data=>events.push(JSON.parse(data)),close(){}};
 const guest={deserializeAttachment:()=>({me:1,round}),close(){}};
 const sync=()=>{channel.webSocketMessage(host,JSON.stringify({op:'sync',me:0,round,code}));return events.pop()};
 channel.webSocketClose(guest,1006);assert.equal(sync(),null);
 channel.webSocketClose(guest,4001);
 assert.equal(sync().players.length,2);
 const now=Date.now();t.mock.method(Date,'now',()=>now+90001);
 assert.equal(sync(),null)
});
