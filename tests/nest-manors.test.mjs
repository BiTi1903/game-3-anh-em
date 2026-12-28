import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {isManor,manors} from '../public/nest-manors.js';
import {items,levels,skins} from '../public/nest-data.js';
import {cell,decode,encode,hasSkin,isDoor,lotOf,nestGems,nestState,roomsOf,validNest} from '../public/nest-rules.js';
import {cornersOf,footOf,hasSkyline} from '../public/nest-towers.js';
import {placeOf} from '../public/nest-ladder.js';
import {trouble} from '../public/nest-hands.js';
import {flaws} from '../public/nest-joins.js';
import {walkways} from '../public/nest-walk.js';

const all=Object.values(manors),before=level=>({coins:0,nest:nestState({start:0,level})});
const bought=(prev,...ids)=>{const nest=structuredClone(prev.nest);for(const id of ids){const m=manors[id];nest.manors.push(id);for(const [k,n] of Object.entries(m.own))nest.own[k]=(nest.own[k]||0)+n;for(const k of m.skins)if(!nest.skins.includes(k))nest.skins.push(k);for(const [k,n] of Object.entries(m.counts))nest.counts[k]=(nest.counts[k]||0)+n}return {...prev,nest}};

test('Every grand home stands whole on the land of its level, and each room can be reached',()=>{
 assert.equal(all.length,7);assert.ok(!isManor('toString')&&!isManor(3));
 for(const m of all){
  const level=m.level,lot=lotOf(level),home=decode(m.plan,{level,own:m.own,paid:m.skins,counts:m.counts});
  assert.deepEqual(encode(home),JSON.parse(JSON.stringify(m.plan)),m.name);
  assert.ok(home.items.length===m.count&&m.count<=lot.room&&m.floors<=lot.floors,m.name);
  for(const it of home.items){assert.equal(trouble(home,it,level),'',m.name+' '+it.id);assert.ok(!items[it.id].gems&&!placeOf(it.id),'only gold pieces come along: '+it.id)}
  const ways=walkways(home,level),gate={f:0,x:0,z:lot.d/2-.6};
  for(let f=0;f<m.floors;f++)for(const r of roomsOf(home,f,lot).list.filter(r=>r.inside)){
   const cells=r.cells.filter(([x,z])=>home.floors[f].tiles.has(cell(x,z))),there=cells.filter(([x,z])=>{const end=ways.path(gate,{f,x:x+.5,z:z+.5})?.points.at(-1);return end&&Math.hypot(end.x-x-.5,end.z-z-.5)<.8});
   assert.ok(there.length>cells.length*.8,m.name+' '+f+' '+there.length+'/'+cells.length)
  }
  assert.deepEqual(flaws(home,level),[],m.name+' has nothing left to finish');
  assert.ok([...home.floors[0].walls.values()].filter(isDoor).length>1,m.name);
  assert.ok(hasSkyline(skins.r[home.roof[0]].look),m.name);
  assert.ok(m.gems>0!==m.price>0&&m.skins.every(k=>skins[k[0]][k.slice(1)].manor===m.id||!skins[k[0]][k.slice(1)].manor),m.name);
  for(const end of ['','-toi'])assert.ok(existsSync(new URL('../public/art/nest-manor-'+m.id+end+'.webp',import.meta.url)),m.id)
 }
 // Each finish that is marked comes with the home it names.
 for(const [k,list] of Object.entries(skins))list.forEach((q,i)=>{if(q?.manor)assert.ok(manors[q.manor].skins.includes(k+i),q.name)})
});

test('The server charges for a grand home once and gives nothing away',()=>{
 for(const m of all){
  const prev=before(m.level),next=bought(prev,m.id);
  assert.equal(validNest(next,prev),m.price||0,m.name);assert.equal(nestGems(next,prev),m.gems||0,m.name);
  assert.equal(validNest(next,next),0);assert.equal(nestGems(next,next),0);
  // One piece more than the home holds is paid for.
  const more=structuredClone(next),id=Object.keys(m.own).find(k=>!items[k].free);more.nest.own[id]++;assert.equal(validNest(more,prev),(m.price||0)+items[id].price);
  // The same for its doors and windows, also when some of them were bought before.
  const door=Object.keys(m.counts)[0],wide=structuredClone(next);wide.nest.counts[door]++;assert.equal(validNest(wide,prev),(m.price||0)+skins.o[door.slice(1)].price);
  const some=structuredClone(prev);some.nest.skins.push(door);some.nest.counts[door]=2;const both=bought(some,m.id);assert.equal(both.nest.counts[door],2+m.counts[door]);assert.equal(validNest(both,some),m.price||0);
  if(m.level>1){const low=before(m.level-1);assert.equal(validNest(bought(low,m.id),low),false,'too early')}
  assert.equal(validNest(prev,next),false,'a home is never taken back');
  const own=nestState(next.nest);assert.deepEqual(own.manors,[m.id]);assert.ok(m.skins.every(k=>hasSkin(own,k)))
 }
 const prev=before(levels.length),bad=change=>{const n=structuredClone(prev);change(n.nest);return validNest(n,prev)};
 assert.equal(bad(n=>n.manors=['kinh','kinh']),false);assert.equal(bad(n=>n.manors=['xyz']),false);assert.equal(bad(n=>n.manors='kinh'),false);
 // A finish of a grand home is not for sale by itself.
 for(const m of all)assert.equal(bad(n=>n.skins.push(m.skins.find(k=>skins[k[0]][k.slice(1)].manor))),false);
 // A save from before this feature is still good.
 const old=structuredClone(prev);delete old.nest.manors;assert.equal(validNest(prev,old),0);assert.equal(validNest(old,old),0)
});

test('Diamonds are asked for a grand home, not again for what it brings',()=>{
 const m=manors.nganha,prev=before(m.level),id=Object.keys(items).find(k=>items[k].gems&&!m.own[k]);m.own[id]=1;
 try{const next=bought(prev,m.id);assert.equal(nestGems(next,prev),m.gems);next.nest.own[id]++;assert.equal(nestGems(next,prev),m.gems+items[id].gems)}finally{delete m.own[id]}
});

test('Towers stand at the outer corners and never come down through a room',()=>{
 const home=decode(manors.hoanggia.plan,{level:15}),cells=[...home.floors[1].tiles.values()].map(t=>[t.x,t.z]),corners=cornersOf(cells);
 assert.equal(corners.length,4);
 for(const q of corners)assert.ok(!cells.some(([x,z])=>x===Math.floor(q.x+q.dx*.4)&&z===Math.floor(q.z+q.dz*.4)));
 // Over the wings a tower ends on their roof, in front of them it reaches the lawn.
 assert.ok(footOf(home,1,-4.36,-3,.7)>-3);assert.ok(footOf(home,1,-3.6,4.8,.3)<-5)
});
