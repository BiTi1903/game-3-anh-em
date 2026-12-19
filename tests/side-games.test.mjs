import test from 'node:test';
import assert from 'node:assert/strict';
import {deal,playCards,combination,beats,suggest} from '../public/tien-len.js';
import {rack,physics,strike} from '../public/pool.js';
import {missionOrder} from '../public/growth.js';
import {offlineTime} from '../public/plaza.js';

test('Tiến lên ranks suits, excludes twos from runs and supports cutting a two',()=>{
 const c=combination;
 assert.equal(c([2,2]),null);assert.equal(c([40,44,48]),null);
 assert.equal(c([0,1,4,5,8,11]).type,'Đôi thông');
 assert.ok(beats(c([3]),c([2])));
 assert.ok(beats(c([0,1,4,5,8,11]),c([51])));
 assert.ok(!beats(c([0,1,4,5,8,11]),c([50,51])));
 assert.ok(beats(c([0,1,2,3]),c([50,51])));
 assert.ok(beats(c([0,1,4,5,8,11,12,15]),c([28,29,30,31])));
 assert.ok(!beats(c([4,8,12,16]),c([1,5,9])))
});

test('Hints using only the acting hand can finish a round for every table size',()=>{
 let seed=38;
 for(const n of [2,3,4]){
  const g=deal(Array.from({length:n},(_,i)=>i),()=>((seed=seed*48271%2147483647)/2147483647));
  assert.equal(new Set(g.hands.flat()).size,13*n);
  for(let i=0;g.winner==null&&i<208;i++){
   const hand=g.hands[g.turn];
   const play=suggest({table:g.table,first:g.first},hand);
   assert.ok(playCards(g,g.turn,play))
  }
  assert.notEqual(g.winner,null);assert.deepEqual(g.hands[g.winner],[])
 }
});

test('Eight or six pockets, one strike while rolling, a legal break and a foul on the black',()=>{
 const g=rack();
 assert.equal(g.holes.length,8);assert.equal(rack(6).holes.length,6);
 assert.ok(strike(g,160,0));assert.ok(!strike(g,20,20));
 for(let i=0;i<1200&&g.rolling;i++)physics(g);
 assert.ok(!g.rolling);assert.equal(g.first,1);
 assert.ok(g.balls.every(b=>[b.x,b.y,b.vx,b.vy].every(Number.isFinite)));
 const b=rack();Object.assign(b.balls.find(x=>x.id===8),{x:9,y:9});
 b.rolling=true;b.first=8;physics(b);assert.equal(b.winner,1)
});

test('Completed missions keep their original action IDs. Offline text uses the last known heartbeat.',()=>{
 const list=missionOrder({claimed:['cook'],pizza:1,tea:1});
 assert.deepEqual(list.slice(0,2).map(([,i])=>i),[6,7]);assert.equal(list.at(-1)[1],0);
 const t=1e12;
 assert.equal(offlineTime(t,t+5000),'Vừa offline');assert.match(offlineTime(t,t+600000),/10 phút/);
 assert.match(offlineTime(t,t+7200000),/2 giờ/);assert.match(offlineTime(t,t+86400000),/1 ngày/);
 assert.equal(offlineTime(null,t),'Offline')
});
