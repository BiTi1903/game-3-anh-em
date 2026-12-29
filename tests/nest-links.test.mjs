import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {issueSession,siteKey} from '../worker/access.js';
import {room} from '../worker/index.js';
import {publicId} from '../worker/kick.js';
import {NestStreet} from '../worker/nest-live.js';
import {links,placeLink} from '../public/nest-links.js';
import {nestState} from '../public/nest-rules.js';
import {applyNumbers} from '../public/numbers.js';

const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:async()=>s.get(...v),run:async()=>s.run(...v),all:async()=>({results:s.all(...v)}),now:()=>s.run(...v)}}}},
 async batch(list){db.exec('BEGIN');try{for(const q of list)q.now();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}};
const ids=[],tokens=[],pids=[];
for(let i=0;i<9;i++){
 const id=(i+1).toString(16).repeat(64);ids.push(id);
 db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify({hero:i%2,name:'Bạn '+i,...i<8&&{nest:nestState({start:0})}}),Date.now());
 tokens.push(await issueSession(await siteKey(DB),id));pids.push(await publicId(id))
}
async function call(who,garden,to,status=200){
 const r=await room(new Request('https://example.invalid/api/room',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':tokens[who]||''},body:JSON.stringify({op:'plaza',garden,target:to===undefined?undefined:pids[to]??to})}),DB);
 const body=await r.json();assert.equal(r.status,status,JSON.stringify(body));
 for(const id of ids)assert.ok(!JSON.stringify(body).includes(id),'an account id left the server');
 return body
}
const join=async(a,b)=>{await call(a,'link-ask',b);return call(b,'link-yes',a)};
const near=async i=>Object.fromEntries((await call(i,'links')).homes.map(q=>[q.slot,pids.indexOf(q.id)]));
const reset=()=>db.exec('DELETE FROM nest_links;DELETE FROM nest_invites');

test('Links always find a place, at opposite ends, however homes were joined before',()=>{
 for(let seed=1;seed<120;seed++){
  let roll=seed*7919,list=[];const rnd=()=>(roll=roll*16807%2147483647)/2147483647,count=5+seed%9,key=q=>[q.from,q.to].sort().join(),degree=v=>list.filter(q=>q.from===v||q.to===v).length;
  for(let i=0;i<120;i++){
   const a='h'+Math.floor(rnd()*count),b='h'+Math.floor(rnd()*count),old=list.findIndex(q=>key(q)===[a,b].sort().join());
   if(old>=0){if(rnd()<.3)list.splice(old,1);continue}
   const next=placeLink(list,a,b);
   if(a===b||degree(a)>3||degree(b)>3){assert.equal(next,null);continue}
   assert.ok(next,'no place, seed '+seed);assert.equal(key(next.at(-1)),[a,b].sort().join());
   list=[...list.filter(q=>!next.some(o=>key(o)===key(q))),...next];
   const ends=list.flatMap(q=>[q.from+q.way*2,q.to+(q.way*2+1)]);assert.equal(new Set(ends).size,ends.length,'one place for two homes, seed '+seed)
  }
 }
});
test('An invitation joins two homes only once the other owner agrees',async()=>{
 assert.equal((await call(0,'links')).near,null);
 const sent=await call(0,'link-ask',1);assert.deepEqual(sent.sent.map(q=>q.name),['Bạn 1']);assert.deepEqual(sent.homes,[]);
 assert.equal(db.prepare("SELECT count(*) AS n FROM lobby_chat WHERE emote='invite' AND target=?").get(pids[1]).n,1,'outside of Tổ Ấm it pops up');
 await call(0,'link-ask',1);assert.deepEqual((await call(1,'links')).asks.map(q=>q.id),[pids[0]]);
 await call(0,'link-yes',1,409);
 const done=await call(1,'link-yes',0);assert.deepEqual(done.asks,[]);assert.deepEqual(await near(1),{1:0});assert.deepEqual(await near(0),{0:1});
 // Guests of either home see the same.
 assert.deepEqual((await call(2,'home',0)).near,[{id:pids[1],slot:0}]);
 // Whoever chose is no longer on the street of those who did not.
 assert.ok(!(await call(2,'homes')).homes.some(q=>[pids[0],pids[1]].includes(q.id)));
 for(const [who,to,status] of [[0,0,404],[0,8,404],[0,'0000000000',404],[8,0,409],[-1,0,401]])await call(who,'link-ask',to,status)
});
test('Both asking at once is a yes, and an own invitation can be taken back',async()=>{
 reset();await call(0,'link-ask',1);assert.equal((await call(1,'link-ask',0)).homes.length,1);
 await call(0,'link-ask',2);assert.deepEqual((await call(0,'link-no',2)).sent,[]);await call(2,'link-yes',0,409);
 assert.equal((await call(0,'link-ask',2)).sent.length,1,'taking it back costs no wait')
});
test('Four homes at most, and a fifth is refused on both sides',async()=>{
 reset();for(const i of [1,2,3,4])await join(i,0);
 assert.deepEqual(Object.keys(await near(0)),['0','1','2','3']);
 await call(0,'link-ask',5,409);await call(5,'link-ask',0,409);
 // Room was there when it was asked, and is gone when it is answered.
 await call(0,'link-end',1);await call(5,'link-ask',0);await call(6,'link-ask',0);await call(0,'link-yes',5);await call(0,'link-yes',6,409);
 assert.equal((await call(0,'links')).homes.length,4)
});
test('Everybody joined with everybody still has one home in each place',async()=>{
 reset();for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)await join(a,b);
 for(let i=0;i<5;i++){const q=await near(i);assert.equal(Object.keys(q).length,4);for(const [slot,other] of Object.entries(q))assert.equal((await near(other))[slot^1],i)}
});
test('Parting frees the place at both ends and the one who was left waits a day',async()=>{
 reset();await join(0,1);await join(0,2);const kept=await near(0);
 assert.equal((await call(0,'link-end',1)).homes.length,1);assert.deepEqual((await call(1,'links')).homes,[]);assert.deepEqual((await call(1,'links')).near,[],'still nobody by chance');
 assert.equal((await near(0))[Object.keys(kept).find(k=>kept[k]===2)],2,'the others stay where they are');
 await call(1,'link-ask',0,409);await call(0,'link-ask',1);await call(1,'link-no',0);await call(0,'link-ask',1,409);
 applyNumbers({'nest.links.wait':0});try{await call(0,'link-ask',1)}finally{applyNumbers({})}
 await call(0,'link-end',1)
});
test('Old invitations run out and nobody can send too many',async()=>{
 reset();await call(0,'link-ask',1);db.prepare('UPDATE nest_invites SET at=at-?').run((links.days+1)*86400000);
 assert.deepEqual((await call(1,'links')).asks,[]);await call(1,'link-yes',0,409);
 applyNumbers({'nest.links.asks':2});
 try{await call(0,'link-ask',1);await call(0,'link-ask',2);await call(0,'link-ask',3,409)}finally{applyNumbers({})}
});
test('Two answers at the same moment never put two homes in one place',async()=>{
 reset();for(const i of [1,2,3,4,5])await call(i,'link-ask',0);
 const results=await Promise.all([1,2,3,4,5].map(i=>room(new Request('https://example.invalid/api/room',{method:'POST',headers:{'content-type':'application/json','X-Game-Session':tokens[0]},body:JSON.stringify({op:'plaza',garden:'link-yes',target:pids[i]})}),DB).then(r=>r.status)));
 const {homes}=await call(0,'links');assert.ok(homes.length<=4&&homes.length===results.filter(s=>s===200).length,results.join());
 assert.equal(db.prepare('SELECT count(*) AS n FROM nest_links WHERE slot IS NOT NULL').get().n,homes.length*2)
});
test('Whoever is in Tổ Ấm hears of it at once',()=>{
 const said=[],ws=n=>({n,readyState:1,send(t){said.push([n,JSON.parse(t)])},serializeAttachment(){}}),people=['a','b','c'].map(id=>[ws(id),{id:id.repeat(10),at:id.repeat(10),by:[]}]);
 const street=new NestStreet({getWebSockets:()=>people.map(q=>q[0]),blockConcurrencyWhile(){}});for(const [k,who] of people)street.known.set(k,who);
 people[2][1].by=['a'.repeat(10)];
 assert.equal(street.linked({to:'b'.repeat(10),news:'yes',id:'a'.repeat(10),name:'An',homes:['a'.repeat(10),'b'.repeat(10)]}),true);
 assert.deepEqual(said,[['b',{link:'yes',id:'a'.repeat(10),name:'An'}],['c',{changed:'a'.repeat(10)}]]);
 assert.equal(street.linked({to:'d'.repeat(10),news:'ask',id:'a'.repeat(10),name:'An',homes:[]}),false)
});
