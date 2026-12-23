import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import game from '../worker/index.js';
import {player} from '../public/player.js';
import {gardenState,tend} from '../public/farm.js';
import {withNumbers} from '../public/numbers.js';
import {hashText,siteKey,mac,issueSession} from '../worker/access.js';

const hex=buf=>Buffer.from(buf).toString('hex'),origin='https://example.test';

test('Published numbers rule the next save, and a player still on the old ones loses nothing',async()=>{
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
 const key=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
 sql.prepare('INSERT INTO admin_devices VALUES(?,?)').run(await hashText(key),Date.now());
 async function post(path,body,session=''){
  const r=await game.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(body)}),{DB:db,D1_FRESH:true});
  return {status:r.status,...await r.json()}
 }
 async function call(op,args={}){
  const message=JSON.stringify({op,at:Date.now(),...args});
  return post('admin',{key,message,signature:hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode('3anh-admin-v1:'+message)))})
 }
 const site=await siteKey(db),id=await mac(site,'account:hoa'),session=await issueSession(site,id);
 const start=player({name:'Hoa',farm:{...gardenState(),harvests:30,stars:60}});
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(start),Date.now());
 // Play one step under the given numbers, then save as the page does.
 async function upgrade(numbers,config){
  const row=sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get(id),user={...player(JSON.parse(row.data)),_steps:[]};
  assert.ok(withNumbers(numbers,()=>tend(user,0,'upgrade')));
  const {_steps:steps,...data}=user;
  const r=await post('profile',{op:'save',rev:row.rev,data,steps,config},session);
  return {...r,stars:JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).farm.stars}
 }
 const {settings,numbers}=await call('home');
 assert.ok(numbers.some(g=>g.fields.some(f=>f.id==='garden.store.cost.0'&&f.base===8)));
 for(const bad of [{'garden.store.cost.0':-1},{'garden.store.cost.0':1.5},{'garden.store.cost.0':'9'}]){
  assert.equal((await call('publish',{rev:0,settings:{...settings,numbers:bad}})).status,400)
 }
 const next={'garden.store.cost.0':10,'garden.store.cost.1':20};
 assert.equal((await call('publish',{rev:0,settings:{...settings,numbers:next}})).rev,1);
 assert.match((await call('history',{before:100})).events[0].summary,/Cấp 2 8 sao → 10 sao/);
 // Bought for 8 stars before the change reached this player.
 const late=await upgrade({},0);
 assert.equal(late.status,200);assert.equal(late.stars,52);assert.equal(late.config,1);
 // The same trick under the new revision is replayed at the new price.
 const other=await upgrade({},1);
 assert.equal(other.status,200);assert.equal(other.stars,32);
 assert.equal((await call('publish',{rev:1,settings:{...settings,numbers:{}}})).rev,2)
});
