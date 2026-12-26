import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {issueSession,siteKey} from '../worker/access.js';
import {duelApi} from '../worker/ranked.js';
import {publicId} from '../worker/kick.js';
import {beautyOf,boards,closetOf,crown,fame} from '../public/fame-rules.js';
import {lookFor} from '../public/closet.js';
import {outfitSet} from '../public/outfit-sets.js';
import {applyNumbers} from '../public/numbers.js';

const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:()=>s.get(...v),run:()=>s.run(...v),all:()=>({results:s.all(...v)})}}}}};
const plain=hero=>lookFor(hero,[]),dressed=(hero,i)=>outfitSet({hero,purchases:[]},i,plain(hero));
const queen=dressed(0,5),prince=dressed(1,3);
const saves=[
 {hero:0,name:'Mây',xp:900,look:queen.look,purchases:queen.missing,sales:{pizza:4,tea:3},guardBest:12,guardBestTime:80},
 {hero:1,name:'Thiện',xp:9000,look:plain(1),purchases:[...prince.missing,'7:9','bad','21:13','21:13'],guardBest:12,guardBestTime:60,nest:{level:3,jobs:{1:3,2:2}}},
 {hero:1,name:'Khóa',xp:99999,look:plain(1)},
 {hero:0,name:'Mới',xp:0,look:plain(0),islandSeason:1,farm:{hatched:[1,2],fed:{1:0}}}
];
const ids=saves.map((_,i)=>String(i+1).repeat(64)),tokens=[],pids=[];
for(const [i,data] of saves.entries()){
 db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(ids[i],JSON.stringify(data),Date.now());
 tokens.push(await issueSession(await siteKey(DB),ids[i]));pids.push(await publicId(ids[i]))
}
db.prepare("INSERT INTO game_settings(key_name,secret) VALUES(?,'locked')").run('block:'+ids[2]);
db.prepare('INSERT INTO match_points(match_id,player,kind,points) VALUES(?,?,?,?),(?,?,?,?)').run('m',ids[0],'caro',3,'m',ids[1],'caro',0);
async function call(i,op,payload={},status=200){
 const r=await duelApi(new Request('https://example.org/api/duel',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':tokens[i]||''},body:JSON.stringify({op,...payload})}),DB);
 const body=await r.json();
 assert.equal(r.status,status,JSON.stringify(body).slice(0,200));
 for(const id of ids)assert.ok(!JSON.stringify(body).includes(id),'an account id left the server');
 return body
}
const stale=()=>db.exec('UPDATE fame_board SET made=0');

test('Clothes count once and only when the shop sells them',()=>{
 assert.deepEqual(closetOf(undefined),[0,0]);
 assert.equal(closetOf(queen.missing)[0],queen.missing.length);
 assert.equal(closetOf(['21:13','21:13','23:22','nope','999:1','8:0',7])[0],1);
 assert.ok(beautyOf(0,queen.look)>beautyOf(0,plain(0)));
 const half=queen.look.slice();half[28]=0;
 assert.ok(beautyOf(0,queen.look)-beautyOf(0,half)>Math.min(...fame.setPoints),'a whole set is worth more than its pieces')
});
test('Every board names its leader, ties are broken and locked accounts stay out',async()=>{
 await call(-1,'fame',{},401);
 const hall=await call(3,'fame');
 assert.deepEqual(new Set(Object.keys(hall.boards)),new Set([...boards,crown].map(b=>b.key)));
 const first=key=>hall.people[hall.boards[key][0]?.[0]]?.name;
 assert.equal(first('beauty'),'Mây');assert.equal(first('closet'),'Thiện');assert.equal(first('level'),'Thiện');
 assert.equal(first('pvp'),'Mây');assert.equal(first('kitchen'),'Mây');assert.equal(first('nest'),'Thiện');assert.equal(first('pets'),'Mới');
 assert.equal(first('guard'),'Thiện','the faster of two equal runs');assert.equal(first('fish'),undefined);
 assert.deepEqual(hall.boards.kitchen,[[pids[0],7,0]]);assert.deepEqual(hall.boards.nest,[[pids[1],5,3]]);
 assert.ok(!JSON.stringify(hall).includes('Khóa'));
 assert.deepEqual(hall.boards.fame,[[pids[0],54,3],[pids[1],40,4],[pids[3],10,1]]);
 assert.equal(hall.me,pids[3]);assert.deepEqual(hall.mine.pets,[2,2,1]);assert.equal(hall.mine.level,undefined);
 for(const b of [...boards,crown])for(const row of hall.boards[b.key]){assert.doesNotMatch(b.value(row)+b.more(row)+b.how(),/undefined|NaN/)}
});
test('A board is kept for a while, but the viewer always sees their own progress',async()=>{
 db.prepare("UPDATE player_saves SET data=json_set(data,'$.xp',5000) WHERE id=?").run(ids[3]);
 let hall=await call(3,'fame');
 assert.ok(!hall.boards.level.some(r=>r[0]===pids[3]));assert.deepEqual(hall.mine.level.slice(-1),[2]);
 stale();hall=await call(3,'fame');
 assert.equal(hall.boards.level[1][0],pids[3])
});
test('Hearts: one a day for each person, none for yourself, up to the daily number',async()=>{
 applyNumbers({'hero.fame.hearts':1});
 try{
  await call(3,'heart',{to:pids[3]},409);await call(3,'heart',{to:ids[0]},409);await call(3,'heart',{to:'constructor'},409);
  assert.deepEqual(await call(3,'heart',{to:pids[1]}),{to:pids[1],hearts:1,left:0});
  assert.equal((await call(3,'heart',{to:pids[1]})).hearts,1);
  await call(3,'heart',{to:pids[0]},409)
 }finally{applyNumbers({})}
 stale();
 const hall=await call(3,'fame'),row=hall.boards.beauty.find(r=>r[0]===pids[1]);
 assert.deepEqual(row.slice(1),[fame.heartPoints,1]);assert.equal(hall.people[pids[1]].given,true);assert.equal(hall.left,fame.hearts-1);
 assert.equal((await call(1,'fame')).people[pids[1]].given,false)
});
