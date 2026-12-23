import test from 'node:test';
import assert from 'node:assert/strict';
import {create,place,dig,boost,callPet,collect,refuse,spawn,tick,choose,rating,hurt} from '../public/guard-rules.js';
import {cols,rows,plants,foes,levelCount,levelMode,levelFoes,upgradeCost,worlds} from '../public/guard-data.js';
import {guardState,settle,upgrade,validGuard,slots,has,dailyPlan} from '../public/guard-progress.js';
import {validEconomy} from '../worker/economy.js';
import {mergeProgress} from '../public/save-merge.js';
import {player} from '../public/player.js';
import {defend} from './fixtures/guard-bot.mjs';

const step=(g,seconds)=>{for(let i=0;i<seconds*30;i++)tick(g,1/30)};
// A quiet lawn: no wave arrives unless the test sends one.
const lawn=(more={})=>{const g=create({level:1,...more});g.state='playing';g.next=1e9;return g};
const team=(i,room=8)=>[8,2,0,7,12,10,5,1,4,3,14].filter(id=>plants[id].after<i).slice(0,room);

test('Planting, upgrades and removal respect the match budget',()=>{
 const g=create({level:1,team:[0,8]});
 assert.equal(place(g,0,0),false);
 g.state='playing';
 assert.ok(place(g,0,0));assert.equal(g.sun,50);
 assert.equal(refuse(g,1,0),'cool');assert.equal(refuse(g,0,1),'taken');
 g.cards[0].cool=0;assert.equal(refuse(g,0,0),'sun');
 g.sun=300;
 for(const star of [2,3]){g.cards[0].cool=0;assert.ok(place(g,0,0));assert.equal(g.grid[0].star,star)}
 g.cards[0].cool=0;assert.equal(refuse(g,0,0),'top');
 assert.ok(dig(g,0));assert.equal(g.sun,250);assert.equal(g.grid[0],null)
});
test('Burst has a cooldown, pause freezes the entire round',()=>{
 const g=lawn();
 assert.equal(callPet(g),false);
 g.charge=0;assert.equal(callPet(g),false);
 const e=spawn(g,'nibble',2,5);
 assert.ok(callPet(g));assert.ok(e.hp<=0);assert.equal(callPet(g),false);
 g.state='paused';
 const saved=JSON.stringify(g);
 tick(g,1/30);assert.equal(JSON.stringify(g),saved)
});
test('Every garden can be defended to its boss, and loses if left alone',()=>{
 for(const level of [0,3,9,14,19,24,29,37,39,44,49]){
  const mode=levelMode(level),pick=mode==='cart'?plants.map((_,i)=>i).filter(i=>plants[i].after<level&&i!==8&&i!==13):team(level,level<9?6:level<25?7:8);
  const g=defend(create({level,team:pick,levels:Array(15).fill(1+Math.floor(level/13)),pet:{id:1,kind:'cook',power:1+level/100}}));
  assert.equal(g.state,'won','level '+level);assert.ok(rating(g)>=1)
 }
 for(let level=0;level<levelCount;level+=7){
  const g=create({level});g.state='playing';
  for(let i=0;i<12000&&g.state==='playing';i++)tick(g,1/30);
  assert.equal(g.state,'lost','idle '+level)
 }
});
test('Sunflowers generate energy and berries slow only their own lane',()=>{
 const g=lawn({team:[1,8]});g.sun=1000;g.sky=1e9;
 place(g,0,0);place(g,cols,1);
 const near=spawn(g,'nibble',0,5),other=spawn(g,'nibble',1,5);
 step(g,2);
 assert.ok(near.slow>0);assert.equal(other.slow,0);
 step(g,3);
 assert.equal(g.suns.length,1);
 const before=g.sun;assert.ok(collect(g,g.suns[0].id));assert.equal(g.sun,before+25)
});
test('A pumpkin holds an attacker until it breaks',()=>{
 const g=lawn({team:[2]});place(g,5,0);
 const e=spawn(g,'nibble',0,6.6);
 step(g,12);
 assert.ok(g.grid[5].hp<g.grid[5].max);assert.ok(e.x>6);
 step(g,30);
 assert.equal(g.grid[5],null);assert.equal(g.lostPlants,1)
});
test('Each kind of foe keeps its own trick',()=>{
 let g=lawn({team:[2,0,10,11]});g.sun=5000;
 place(g,3,0);
 const frog=spawn(g,'frog',0,4.6);step(g,2);assert.ok(frog.jumped&&frog.x<3.4);
 const shield=spawn(g,'shield',1,6),hp=shield.hp;
 hurt(g,shield,100,'shot');assert.equal(shield.hp,hp);
 hurt(g,shield,100,'arc');assert.equal(shield.hp,hp-100);
 g=lawn({team:[2,11]});g.sun=5000;
 place(g,cols*2+3,0);place(g,cols*2+2,1);
 const balloon=spawn(g,'balloon',2,4.4);step(g,1.2);assert.equal(balloon.fly,false);
 g=lawn();const mole=spawn(g,'mole',0,5);assert.ok(mole.under);step(g,5);assert.equal(mole.under,false);
 g=lawn();const slime=spawn(g,'slime',2,5);hurt(g,slime,9999);tick(g,1/30);
 assert.deepEqual(g.foes.map(e=>e.key),['mini','mini','mini'])
});
test('A lane pet saves its lane once, the second breach ends the match',()=>{
 const g=lawn();spawn(g,'nibble',2,.2);
 step(g,4);assert.equal(g.state,'playing');assert.equal(g.guards[2],false);assert.equal(g.foes.length,0);
 spawn(g,'nibble',2,.2);step(g,6);assert.equal(g.state,'lost')
});
test('Starlight works on every plant and the shovel clears stumps',()=>{
 for(const [id,p] of plants.entries()){
  const g=lawn({team:[id]});g.sun=2000;g.stars=1;place(g,9,0);spawn(g,'pot',1,4);
  assert.equal(boost(g,9),p.kind!=='bomb',p.name)
 }
 const g=create({level:20});g.state='playing';const cell=g.marks.indexOf(2);
 assert.equal(refuse(g,cell,0),'stump');assert.ok(dig(g,cell));assert.equal(g.sun,100);assert.equal(refuse(g,cell,0),'')
});
test('Levels are repeatable, open one after another and introduce known foes',()=>{
 for(let i=0;i<levelCount;i++){
  assert.deepEqual(create({level:i}).marks,create({level:i}).marks);
  if(levelMode(i)!=='boss')assert.ok(levelFoes(i).every(k=>foes[k].from<=i),'level '+i)
 }
 assert.equal(plants.filter(p=>p.after<0).length,2);
 assert.equal(new Set(plants.map(p=>p.after)).size,plants.length-1);
 assert.equal(worlds.length*10,levelCount);assert.equal(rows,5)
});
test('Endless pauses for a gift every five waves',()=>{
 const g=defend(create({mode:'endless',team:[8,2,0,7,1,3],seed:5}),{until:g=>g.state==='choosing'});
 assert.equal(g.wave,5);assert.equal(g.picks.length,3);
 assert.ok(choose(g,1));assert.equal(g.state,'playing');assert.equal(choose(g,0),false)
});
test('Rewards are paid once and the server accepts exactly what the game pays',()=>{
 const user=player({hero:0}),won=(level,lost=0)=>({state:'won',mode:'plain',level,guards:[true],lostPlants:lost,wave:4,kills:9,time:90});
 let prev=structuredClone(user);
 const check=(ok=true)=>{assert.equal(validEconomy(user,prev,60000),ok);if(ok)prev=structuredClone(user)};
 const first=settle(user,won(0));assert.equal(first.plant,2);assert.ok(has(user.guard,2));check();
 const again=settle(user,won(0));assert.ok(again.coins<first.coins);assert.equal(again.plant,null);check();
 settle(user,won(5));assert.equal(user.guard.wins.length,1);check();
 user.guard.seeds=upgradeCost[1]-1;assert.equal(upgrade(user,0),false);
 user.guard.seeds=prev.guard.seeds;assert.ok(upgrade(user,0));assert.equal(user.guard.ranks[0],2);check();
 const daily=dailyPlan('2026-12-23');assert.deepEqual(daily,dailyPlan('2026-12-23'));assert.equal(new Set(daily.team).size,6);
 assert.ok(settle(user,{...won(0),mode:'daily'},'2026-12-23').first);assert.equal(settle(user,{...won(0),mode:'daily'},'2026-12-23').first,false);check();
 assert.ok(settle(user,{...won(0),mode:'endless',state:'lost',wave:13}).best);assert.equal(user.guardBest,12);check();
 assert.equal(settle(user,{...won(0),mode:'endless',state:'lost',wave:8}).best,false);assert.equal(user.guardBest,12);check();
 // Forged saves
 for(const forge of [u=>{u.guard.wins=Array(50).fill(3)},u=>{u.guard.seeds+=500},u=>{u.guard.ranks[14]=2},u=>{u.guard.wins=[]},u=>{delete u.guard},u=>{u.guardBest=90},u=>{u.guard.extra=1}]){
  const saved=structuredClone(user);forge(user);check(false);Object.assign(user,saved)
 }
 assert.equal(validGuard({guard:{...guardState(),seeds:5}},null,0),false)
});
test('Old saves open cleanly and progress travels with its rewards',()=>{
 assert.equal(slots(guardState()),6);
 assert.deepEqual(guardState({wins:[3,0,2],ranks:[9,-1],team:[0,0,99],pet:'x'}).wins,[3]);
 const base={hero:0,coins:0,xp:0,look:[]},local={...base,coins:200,xp:30,guard:guardState({wins:[1]})},remote={...base,name:'Mây'};
 const merged=mergeProgress(base,local,remote).data;
 assert.deepEqual([merged.name,merged.coins,merged.guard.wins],['Mây',200,[1]]);
 assert.equal(mergeProgress(base,local,{...remote,coins:50}),null)
});
