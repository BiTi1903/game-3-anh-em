import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import game from '../worker/index.js';
import {player} from '../public/player.js';
import {gardenState} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {hashText,siteKey,mac,issueSession,sessionId} from '../worker/access.js';
import {validEconomy} from '../worker/economy.js';
import {setDevice} from '../scripts/admin-device.mjs';
import {fingerprint} from '../scripts/deploy-cloudflare.mjs';
import production from '../production.json' with {type:'json'};

const hex=buf=>Buffer.from(buf).toString('hex');
const origin='https://example.test';
async function sandbox(){
 const sql=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const db={
  prepare(query){
   const p=sql.prepare(query);
   return {bind(...args){return {first:()=>p.get(...args),run:()=>p.run(...args),all:()=>({results:p.all(...args)})}}}
  },
  batch(queries){
   sql.exec('BEGIN');
   try{const rows=queries.map(q=>q.all());sql.exec('COMMIT');return rows}
   catch(e){sql.exec('ROLLBACK');throw e}
  }
 };
 const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
 const key=hex(await crypto.subtle.exportKey('raw',pair.publicKey)),code=await hashText(key);
 const approve=()=>sql.prepare('INSERT INTO admin_devices VALUES(?,?)').run(code,Date.now());
 async function post(body,path='admin',from=origin,session=''){
  const req=new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:from,'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(body)});
  const r=await game.fetch(req,{DB:db,D1_FRESH:true});
  return {status:r.status,cors:r.headers.get('Access-Control-Allow-Origin'),...await r.json()}
 }
 async function signed(payload){
  const message=JSON.stringify({at:Date.now(),...payload});
  const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode('3anh-admin-v1:'+message)));
  return {key,message,signature}
 }
 const call=async(op,args={})=>post(await signed({op,...args}));
 return {sql,db,post,call,approve,signed}
}

test('Only approved browsers with a fresh signature can access the admin API',async()=>{
 const {post,signed,call,approve,sql}=await sandbox();
 assert.equal((await call('home')).status,403);
 approve();
 const data=await signed({op:'home'});
 assert.equal((await post(data)).status,200);
 assert.equal((await post({...data,message:data.message.replace('home','players')})).status,403);
 assert.equal((await call('home',{at:Date.now()-150000})).status,403);
 const foreign=await post(data,'admin','https://biti1903.github.io');
 assert.equal(foreign.status,403);assert.equal(foreign.cors,null);
 sql.exec('DELETE FROM admin_devices');
 assert.equal((await post(data)).status,403)
});

test('Published settings are validated, audited and versioned separately from private data',async()=>{
 const {call,post,approve}=await sandbox();approve();
 const {settings,catalog}=await call('home');
 const item=catalog[0];
 const publish=patch=>call('publish',{rev:0,settings:{...settings,...patch}});
 for(const patch of [{text:{welcome:'<img>'}},{closed:['admin']},{prices:{[item.key]:0}},{prices:{bad:10}},{labels:{fish:'x'.repeat(13)}}]){
  assert.equal((await publish(patch)).status,400)
 }
 const patch={prices:{[item.key]:450},registration:false,closed:['fish'],theme:'peach',labels:{farm:'Vườn'}};
 const published=await publish(patch);
 assert.equal(published.rev,1);assert.equal((await publish(patch)).status,409);
 const config=await post({},'config','https://biti1903.github.io');
 assert.equal(config.cors,'https://biti1903.github.io');assert.deepEqual(config.settings,published.settings);
 assert.deepEqual(Object.keys(config).sort(),['cors','rev','settings','status']);
 assert.equal((await post({op:'new',account:'test'},'profile')).status,403);
 const before=player({hero:item.heroes[0],coins:2000}),after={...before,purchases:[item.key],coins:1550};
 assert.equal(validEconomy(after,before,0,patch.prices),true);
 assert.equal(validEconomy(after,before,0),false);
 assert.equal((await call('publish',{rev:1,settings})).rev,2);
 assert.deepEqual((await call('revision',{rev:1})).settings,published.settings);
 assert.deepEqual((await call('history',{before:100})).events.map(e=>e.revision),[2,1])
});

test('Admin edits guard against stale saves, preserve private fields and revoke blocked sessions',async()=>{
 const {approve,sql,db,call,post}=await sandbox();approve();
 const key=await siteKey(db),id=await mac(key,'account:hoa');
 const data=player({name:'Hoa',farm:gardenState(),aquarium:aquarium(),rounds:23});
 const secret=crypto.randomUUID();
 sql.prepare('INSERT INTO player_saves(id,data,verifier,updated) VALUES(?,?,?,?)').run(id,JSON.stringify(data),secret,Date.now());
 const token=await issueSession(key,id);
 const userId=()=>sessionId(new Request(origin,{headers:{'X-Game-Session':token}}),db);
 const list=await call('players',{query:'hoa',offset:0});
 assert.equal(list.players[0].id,id);assert.equal(JSON.stringify(list).includes(secret),false);
 const detail=await call('player',{id});assert.equal(detail.player.rev,1);assert.equal(detail.player.verifier,undefined);
 const gift=(await call('home')).catalog.find(i=>i.heroes.includes(data.hero)).key;
 const edit=(patch,rev=1)=>call('edit',{id,rev,patch,reason:'Hỗ trợ'});
 for(const bad of [{coins:-10},{verifier:'abc'},{grant:['0:0']},{'farm.food':1e7},{name:'<script>'},{'__proto__.id':'a'}]){
  assert.equal((await edit(bad)).status,400)
 }
 assert.equal(await userId(),id);
 const update=await edit({coins:123,'farm.food':6,'aquarium.pearls':27,grant:[gift],name:'Đào',blocked:true});
 assert.equal(update.player.blocked,true);assert.equal(await userId(),null);
 assert.equal((await edit({blocked:false})).status,409);
 assert.equal((await call('player',{id})).player.blocked,true);
 assert.equal((await edit({blocked:false},2)).player.rev,3);
 assert.equal(await userId(),null);
 const row=sql.prepare('SELECT * FROM player_saves WHERE id=?').get(id),u=JSON.parse(row.data);
 assert.equal(row.verifier,secret);assert.equal(u.rounds,23);assert.equal(u.farm.food,6);assert.equal(u.aquarium.pearls,27);
 assert.deepEqual(u.purchases,[gift]);assert.equal(u.coins,123);assert.equal(u.name,'Đào');
 assert.equal((await call('history',{before:999})).events.length,2);
 const session=await issueSession(key,id);
 assert.equal((await post({op:'save',rev:3,data:u,steps:[]},'profile',origin,session)).status,200)
});

test('Workflow only approves a public fingerprint on the expected database',async()=>{
 const uuid=crypto.randomUUID(),previous={...production,fingerprint:fingerprint(uuid)},code='a'.repeat(64);
 const calls=[];
 const request=async(path,body)=>{
  if(path==='/workers/subdomain')return {subdomain:new URL(production.api).hostname.split('.')[1]};
  if(!body)return [{name:production.database,uuid}];
  if(body.params)calls.push(body);
  return [{success:true,results:[{name:'chibi_origin_1501626287_v1'}]}]
 };
 await assert.rejects(setDevice(request,previous,'approve','bad'));
 await assert.rejects(setDevice(request,{...previous,fingerprint:'bad'},'approve',code));
 await setDevice(request,previous,'approve',code);await setDevice(request,previous,'revoke',code);
 assert.equal(calls.length,2);assert.equal(calls[0].params[0],code);assert.match(calls[1].sql,/DELETE FROM admin_devices/)
});

test('Search matches Vietnamese display names and exact accounts with literal punctuation and status filters',async()=>{
 const {approve,sql,call}=await sandbox();approve();
 const insert=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)');
 const a='a'.repeat(64),b='b'.repeat(64);
 insert.run(a,JSON.stringify(player({name:'ĐÀO MÂY',hero:1})),10);
 insert.run(b,JSON.stringify(player({name:'Tên cũ',hero:1,followName:true,heroNames:{1:'Đào [Bé]*'}})),10);
 const search=async(query,status='all')=>(await call('players',{offset:0,query,status})).players;
 assert.deepEqual((await search('dao')).map(r=>r.id),[a,b]);
 assert.equal((await search('Đào Mây'.normalize('NFD')))[0].id,a);
 for(const q of ['[Bé]','*'])assert.deepEqual((await search(q)).map(r=>r.id),[b]);
 assert.equal((await search('Tên cũ')).length,0);
 const result=await call('edit',{id:a,rev:1,reason:'Kiểm tra',patch:{blocked:true}});
 assert.equal(result.status,200);
 assert.equal((await call('home')).locked,1);
 assert.deepEqual((await search('','active')).map(r=>r.id),[b]);
 assert.deepEqual((await search('dao','blocked')).map(r=>r.id),[a]);
 assert.equal((await call('players',{offset:0,status:'bad'})).status,400)
});

test('A grant is atomic, the audit filter separates players and revisions and paginates without duplicates',async()=>{
 const {approve,sql,call}=await sandbox();approve();
 const id='f'.repeat(64);
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(player({hero:1})),Date.now());
 const {settings,catalog}=await call('home'),grant=catalog.filter(i=>i.heroes.includes(1)).slice(0,3).map(i=>i.key);
 const edit=(patch,rev=1)=>call('edit',{id,rev,reason:'Hỗ trợ',patch});
 assert.equal((await edit({grant:[...grant,'bad'],coins:500})).status,400);
 assert.equal((await edit({grant:Array(31).fill(grant[0])})).status,400);
 assert.equal((await call('player',{id})).player.rev,1);
 assert.deepEqual((await edit({grant})).player.items,grant);
 await call('publish',{rev:0,settings:{...settings,registration:false}});
 for(let i=2;i<=26;i++)assert.equal((await edit({coins:i},i)).status,200);
 const history=(scope,before=Number.MAX_SAFE_INTEGER)=>call('history',{scope,before});
 const first=await history(id),second=await history(id,first.events.at(-1).seq);
 assert.equal(first.more,true);assert.equal(second.more,false);
 assert.equal(new Set([...first.events,...second.events].map(e=>e.seq)).size,26);
 assert.ok(first.events.every(e=>e.target===id&&!('snapshot' in e)&&e.device.length===10));
 assert.equal((await history('players')).events.length,25);
 assert.deepEqual((await history('site')).events.map(e=>e.revision),[1]);
 assert.equal((await history('bad')).status,400)
});

test('Undo takes back one change only, or the whole save when asked',async()=>{
 const {approve,sql,call}=await sandbox();approve();
 const id='e'.repeat(64),user=player({hero:1,name:'Mận',coins:500,farm:gardenState(),aquarium:aquarium()});
 user.nest={start:0,level:2,own:{},skins:[],shine:{},jobs:{},plan:null,saves:[],day:'',order:'',look:{}};
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(user),Date.now());
 const saved=()=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data);
 const rev=()=>sql.prepare('SELECT rev FROM player_saves WHERE id=?').get(id).rev;
 const {catalog,limits,nestCatalog,petCatalog}=await call('home'),item=catalog.find(i=>i.heroes.includes(1)).key,thing=nestCatalog[0].id;
 assert.equal(petCatalog.length,42);assert.ok(limits['farm.harvests']>999999);
 const edit=patch=>call('edit',{id,rev:rev(),patch,reason:'Thử'}),last=async()=>(await call('history',{scope:id,before:Number.MAX_SAFE_INTEGER})).events[0];
 const {player:after}=await edit({coins:900,'nest.level':3,'guard.wins':5,grant:[item],grantPets:[7],grantFish:[2],grantNest:[[thing,2]]});
 assert.equal(after.values['guard.wins'],5);assert.equal(after.values['nest.level'],3);assert.ok(after.ownedPets.includes(7));
 assert.equal((await edit({grantNest:[['nope',1]]})).status,400);
 assert.equal((await edit({'nest.level':0})).status,400);
 const change=await last();
 assert.deepEqual([change.single,change.whole],[1,1]);
 // The player earns 50 gold and a pet before the owner changes their mind.
 const played=saved(),things=played.nest.own[thing];
 played.coins+=50;played.farm.hatched.push(9);played.aquarium.fish[0].meals=3;
 sql.prepare('UPDATE player_saves SET data=?,rev=rev+1 WHERE id=?').run(JSON.stringify(played),id);
 const {player:undone}=await call('undoPlayer',{id,rev:rev(),seq:change.seq,reason:'Nhầm'});
 assert.equal(undone.values.coins,550);assert.equal(undone.values['guard.wins'],0);assert.equal(undone.values['nest.level'],2);
 assert.deepEqual(undone.items,[]);assert.ok(!undone.ownedPets.includes(7)&&undone.ownedPets.includes(9));
 assert.equal(saved().nest.own[thing],things-2);assert.equal(saved().aquarium.fish[0].meals,3);
 assert.equal((await last()).single,0,'an undo itself can only be rolled back as a whole');
 assert.equal((await call('undoPlayer',{id,rev:rev(),seq:(await last()).seq,reason:'x'})).status,409);
 const {player:whole}=await call('undoPlayer',{id,rev:rev(),seq:change.seq,whole:true,reason:'Về như cũ'});
 assert.equal(whole.values.coins,500);assert.ok(!whole.ownedPets.includes(9))
});

test('One gift reaches every open account once and says so in the history',async()=>{
 const {approve,sql,call,post,signed}=await sandbox();approve();
 const day=86400000,add=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)'),now=Date.now();
 const ids=['a','b','c'].map(c=>c.repeat(64));
 ids.forEach((id,i)=>add.run(id,JSON.stringify(player({name:'P'+i,coins:100})),now-i*5*day));
 sql.prepare("INSERT INTO game_settings VALUES(?,'locked')").run('block:'+ids[1]);
 const coins=()=>ids.map(id=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).coins);
 assert.equal((await call('gift',{days:0,count:true})).total,2);
 assert.equal((await call('gift',{days:3,count:true})).total,1);
 for(const bad of [{days:0,reason:'x'},{days:0,coins:-5,reason:'x'},{days:0,coins:1e9,reason:'x'},{days:0,coins:5}])assert.equal((await call('gift',bad)).status,400);
 const request=await signed({op:'gift',days:0,coins:250,gems:5,reason:'Mừng Giáng sinh'});
 assert.equal((await post(request)).total,2);assert.equal((await post(request)).status,409);
 assert.deepEqual(coins(),[350,100,350]);
 const row=sql.prepare('SELECT data,rev FROM player_saves WHERE id=?').get(ids[0]),{battleReceipt,gems}=JSON.parse(row.data);
 assert.deepEqual(battleReceipt.delta,{coins:250,gems:5});assert.equal(battleReceipt.rev,row.rev);assert.equal(gems,player({}).gems+5);
 const [entry]=(await call('history',{before:999})).events;
 assert.equal(entry.target,'gift');assert.match(entry.summary,/250 vàng, \+5 kim cương cho 2 người/);assert.equal(entry.canUndo,0)
});

test('Figures count each player once a day and read play from the saves',async()=>{
 const {approve,sql,post,call}=await sandbox();approve();
 const made=await post({op:'new',account:'bong',password:'123456',data:player({name:'Bống',coins:0})},'profile');
 assert.equal(made.status,200);
 const id=made.session.split('.')[0];
 sql.prepare('UPDATE player_saves SET updated=updated-? WHERE id=?').run(86400000,id);
 for(let rev=1;rev<4;rev++)assert.equal((await post({op:'save',rev,data:{...made.data,name:'Bống '+rev},steps:[]},'profile',origin,made.session)).status,200);
 sql.prepare("INSERT INTO match_points(match_id,player,kind,points) VALUES('m1',?,'caro',3),('m1','x','caro',0),('m2',?,'caro',1)").run(id,id);
 const info=await call('stats');
 assert.equal(info.status,200);assert.equal(info.total,1);assert.equal(info.week,1);
 assert.equal(info.days.length,14);assert.deepEqual([info.days[0].active,info.days[0].joined],[2,1],'the day of joining and one later save');assert.equal(info.days[0].gold,0);assert.equal(info.days[1].gold,null);
 assert.deepEqual(info.games.caro,{players:2,matches:2});assert.equal(info.games.nest.players,0)
});
