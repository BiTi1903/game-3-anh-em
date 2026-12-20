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
