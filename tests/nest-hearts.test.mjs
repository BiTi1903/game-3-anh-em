import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {issueSession,siteKey} from '../worker/access.js';
import {room} from '../worker/index.js';
import {publicId} from '../worker/kick.js';
import {hearts,weekOf,daysLeft} from '../public/nest-hearts.js';
import {beautySheet} from '../public/nest-beauty.js';
import {applyNumbers} from '../public/numbers.js';

const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:async()=>s.get(...v),run:async()=>s.run(...v),all:async()=>({results:s.all(...v)})}}}}};
const ids=[],tokens=[],pids=[];
for(const [i,name] of ['Mai','Mây','Ngọc','Khóa','Trọ'].entries()){
 const id=String(i+1).repeat(64);ids.push(id);
 db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify({hero:i%2,name,...i<4&&{nest:{level:i+1}}}),Date.now());
 tokens.push(await issueSession(await siteKey(DB),id));pids.push(await publicId(id))
}
db.prepare("INSERT INTO game_settings(key_name,secret) VALUES(?,'locked')").run('block:'+ids[3]);
async function call(who,garden,data={},status=200){
 const r=await room(new Request('https://example.invalid/api/room',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':tokens[who]||''},body:JSON.stringify({op:'plaza',garden,...data})}),DB);
 const body=await r.json();assert.equal(r.status,status,JSON.stringify(body));
 for(const id of ids)assert.ok(!JSON.stringify(body).includes(id),'an account id left the server');
 return body
}

test('A week runs from Monday to Sunday in Vietnam',()=>{
 const at=text=>Date.parse(text+'+07:00');
 assert.equal(weekOf(at('2026-12-28T00:00:00')),weekOf(at('2027-01-03T23:59:59')));
 assert.equal(weekOf(at('2026-12-27T23:59:59')),weekOf(at('2026-12-28T00:00:00'))-1);
 assert.equal(daysLeft(at('2026-12-28T00:00:00')),7);assert.equal(daysLeft(at('2027-01-03T23:59:59')),1)
});
test('A guest leaves one heart for a home, never for their own, a missing or a blocked one',async()=>{
 assert.deepEqual(await call(0,'hearts',{target:pids[1]}),{n:0,given:false,left:hearts.daily});
 const one={n:1,given:true,left:hearts.daily-1};
 assert.deepEqual(await call(0,'heart',{target:pids[1]}),one);assert.deepEqual(await call(0,'heart',{target:pids[1]}),one);
 assert.deepEqual(await call(2,'hearts',{target:pids[1]}),{n:1,given:false,left:hearts.daily});
 for(const target of [pids[0],pids[3],pids[4],'0000000000',ids[1],null])await call(0,'heart',{target},404);
 await call(4,'heart',{target:pids[1]},409);await call(-1,'heart',{target:pids[1]},401)
});
test('The daily number of the admin page holds, and a heart already given stays',async()=>{
 applyNumbers({'nest.hearts.daily':1});
 try{await call(0,'heart',{target:pids[2]},409);assert.equal((await call(0,'heart',{target:pids[1]})).left,0)}
 finally{applyNumbers({})}
});
test('The board counts one week, puts who was first higher and names the own place',async()=>{
 const week=weekOf(Date.now()),add=(w,to,from,at)=>db.prepare('INSERT INTO nest_hearts(week,target,giver,day,at) VALUES(?,?,?,0,?)').run(w,ids[to],ids[from],at);
 add(week,0,2,1);add(week,3,2,1);add(week-1,2,0,1);add(week-1,2,1,2);add(week-1,1,0,1);
 let b=await call(0,'beauty');
 assert.deepEqual(b.homes.map(h=>[h.name,h.n,h.level,h.given,h.me]),[['Mai',1,1,false,true],['Mây',1,2,true,false]]);
 assert.deepEqual(b.mine,{n:1,rank:1});assert.deepEqual((await call(1,'beauty')).mine,{n:1,rank:2});assert.equal((await call(2,'beauty')).mine,null);
 assert.match(beautySheet(b,false,pids[1]),/Nhà bạn hạng 1[\s\S]*Ở đây/);
 b=await call(0,'beauty',{last:true});
 assert.deepEqual(b.homes.map(h=>[h.name,h.n]),[['Ngọc',2],['Mây',1]]);assert.equal(b.mine,null);
 assert.doesNotMatch(beautySheet(b,true),/undefined|NaN/);
 // The first three of last week wear a cup, for themselves and for whoever calls.
 assert.deepEqual([await call(2,'medal'),await call(1,'medal'),await call(0,'medal')],[{medal:1},{medal:2},{}]);
 assert.equal((await call(0,'hearts',{target:pids[2]})).medal,1);assert.equal((await call(2,'hearts',{target:pids[0]})).medal,undefined)
});
