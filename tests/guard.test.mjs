import test from 'node:test';
import assert from 'node:assert/strict';
import {create,place,dig,boost,callPet,collect,refuse,spawn,tick,choose,rating,shelter,partners,progress,flags,hurt,whack,hidden,wet,pack} from '../public/guard-rules.js';
import {cols,rows,plants,foes,foeKeys,field,combos,charms,modeKeys,perWorld,levels,levelCount,levelMode,levelFoes,upgradeCost,worlds,forms,chapters,trek,petPowers} from '../public/guard-data.js';
import {guardState,settle,upgrade,validGuard,slots,has,dailyPlan,hardOpen,charmRoom,worn,goals,claimGoal,shape,shaped,loan,trekPlan,trekGifts} from '../public/guard-progress.js';
import {validEconomy} from '../worker/economy.js';
import {mergeProgress} from '../public/save-merge.js';
import {player} from '../public/player.js';
import {doorSign} from '../public/guard-door.js';
import {defend,attempt,usualRank,journey,today} from './fixtures/guard-bot.mjs';
import {withNumbers} from '../public/numbers.js';
import {reactions} from '../public/guard-react.js';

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
test('The three newest gardens and the new ways to play can be won',()=>{
 for(const level of [12,22,32,50,57,59,62,64,69,72,77,79]){
  const r=attempt(level,{rank:usualRank(level)});
  assert.ok(r.won,'level '+level+' '+levelMode(level)+' wave '+r.wave)
 }
 assert.deepEqual(new Set(levels.map((_,i)=>levelMode(i))),new Set(modeKeys))
});
test('Tide, vents, fog and flowers follow their garden',()=>{
 let g=lawn({level:50,mode:'plain'});g.next=1e9;
 step(g,field.tideDry+1);assert.ok(wet(g,cols-1)&&!wet(g,1));step(g,field.tideWet);assert.equal(wet(g,cols-1),false);
 g=create({level:60,mode:'plain'});g.state='playing';g.next=1e9;
 const cell=g.marks.indexOf(3),e=spawn(g,'pot',Math.floor(cell/cols),cell%cols+.5);e.sleep=99;const hp=e.hp+e.armor;
 step(g,field.ventEvery+.2);assert.ok(e.hp+e.armor<hp);
 g=lawn({level:32,team:[8]});g.sun=500;assert.ok(hidden(g,2,6.5));place(g,2*cols+5,0);assert.equal(hidden(g,2,6.5),false);
 g=lawn({level:22});assert.equal(g.grid.filter(p=>p?.kind==='flower').length,3);assert.equal(dig(g,1),false);
 spawn(g,'nibble',0,2.6);step(g,120);assert.equal(g.state,'lost');assert.ok(g.flowerLost)
});
test('The mole hunt counts carrots, spares the rabbit and ends on time',()=>{
 const g=create({level:12});g.state='playing';step(g,3);
 const mole=g.pops.find(o=>!o.friend);assert.ok(whack(g,mole.cell));
 g.pops.push({id:99,cell:9,row:1,col:1,life:1,span:1,friend:true,hp:1,hit:0});const {lives}=g;assert.ok(whack(g,9));assert.equal(g.lives,lives-1);
 step(g,40);assert.equal(g.state,'lost')
});
test('Neighbours, charms and elites change the numbers they name',()=>{
 const {pair:[a,b],value}=combos[0],g=lawn({team:[a,b],kit:[0,1]});
 assert.equal(g.stars,1);assert.equal(g.sun,field.sun+charms[0].value);g.sun=900;
 place(g,0,0);place(g,1,1);assert.equal(g.grid[0].link.rate,value);assert.deepEqual(g.found,[0]);
 dig(g,1);assert.equal(g.grid[0].link,null);
 const plain=spawn(g,'nibble',4,7),tough=spawn(g,'nibble',4,7,{elite:'thick'});assert.ok(tough.hp>plain.hp*2);
 hurt(g,tough,99999);tick(g,1/30);assert.equal(g.stars,2);
 const calm=create({level:60}),hard=create({level:60,hard:true});calm.state=hard.state='playing';
 assert.ok(spawn(hard,'pot',1).hp>spawn(calm,'pot',1).hp)
});
test('Hard levels, charms and achievements are saved, paid once and checked by the server',()=>{
 const user=player({hero:0});user.guard=guardState({wins:Array(30).fill(3),seeds:0});
 let prev=structuredClone(user);
 const check=(ok=true)=>{assert.equal(validEconomy(user,prev,60000),ok);if(ok)prev=structuredClone(user)};
 const won=(level,more={})=>({state:'won',mode:'plain',level,guards:[true],lostPlants:0,wave:4,kills:9,time:90,...more});
 assert.ok(hardOpen(user.guard,0));assert.equal(hardOpen(user.guard,1),false);assert.equal(charmRoom(user.guard),2);
 assert.ok(settle(user,won(0,{hard:true})).first);assert.equal(user.guard.hard.length,1);assert.equal(user.guard.wins.length,30);check();
 user.guard.kit=[0,1,2,charms.length-1];assert.deepEqual(worn(user.guard),[0,1]);user.guard=guardState(user.guard);check();
 assert.ok(claimGoal(user,0));assert.equal(claimGoal(user,0),null);assert.equal(claimGoal(user,goals.length-1),null);check();
 for(const forge of [u=>{u.guard.goals.push(goals.length-1)},u=>{u.guard.hard=[]},u=>{u.guard.goals=[]},u=>{u.guard.hard=Array(40).fill(3)}]){
  const saved=structuredClone(user);forge(user);check(false);Object.assign(user,saved)
 }
 // A page opened before this release does not know the new fields.
 const old=player({hero:0}),before=structuredClone(old),{hard,kit,goals:none,...known}=guardState({wins:[2],seeds:8});
 old.xp=(old.xp||0)+42;old.coins=(old.coins||0)+280;old.guard=known;assert.ok(validEconomy(old,before,60000))
});
test('The owner can rebuild any level from the admin page',()=>{
 const id=k=>'games.guardLevels.3.'+k,bit=k=>2**foeKeys.indexOf(k);
 withNumbers({[id('mode')]:modeKeys.indexOf('fog'),[id('waves')]:2,[id('foes')]:bit('kite')+bit('nibble'),[id('sun')]:777},()=>{
  assert.equal(levelMode(3),'fog');assert.deepEqual(levelFoes(3),['nibble','kite']);
  const g=create({level:3});assert.equal(g.waves,2);assert.equal(g.sun,777)
 });
 // How much hard mode adds is set level by level.
 const health=(hard,share)=>withNumbers({[id('hard')]:share},()=>{const g=create({level:3,hard});g.state='playing';return spawn(g,'pot',1).hp});
 assert.equal(health(true,0),health(false,100));
 assert.ok(Math.abs(health(true,50)/health(false,100)-1-field.hardHealth/200)<1e-9);assert.ok(health(true,100)>health(true,50));
 assert.equal(levelMode(3),'plain');assert.equal(perWorld*worlds.length,levels.length)
});
test('A rare flower is a bed of its own: no planting, no digging, no starlight',()=>{
 for(const level of [22,42,52,77]){
  const g=create({level,team:[11]});g.state='playing';g.sun=2000;g.stars=1;
  const cell=2*cols+1,before=JSON.stringify([g.sun,g.stars,g.grid[cell],g.cards]);
  assert.equal(g.grid[cell].max,field.flower);assert.equal(refuse(g,cell,0),'flower');
  assert.equal(place(g,cell,0),false);assert.equal(dig(g,cell),false);assert.equal(boost(g,cell),false);
  assert.equal(JSON.stringify([g.sun,g.stars,g.grid[cell],g.cards]),before)
 }
});
test('A stock level never pays new sun, but a thief gives back what it took',()=>{
 for(const level of [17,37,67]){
  const g=lawn({level,team:[8,13,0],pet:{id:1,kind:'order',power:1}});
  assert.deepEqual(g.cards.map(c=>c.id),[13,0]);
  place(g,0,0);const sun=g.sun;spawn(g,'nibble',4,7.9).sleep=99;step(g,20);
  g.charge=0;g.cards[0].cool=9;assert.ok(callPet(g));assert.equal(g.cards[0].cool,0);
  assert.equal(g.sun,sun);assert.equal(g.suns.length,0);
  const thief=spawn(g,'thief',0,5);thief.bag=30;hurt(g,thief,9999);step(g,6);assert.equal(g.sun,sun+30)
 }
});
test('A lane pet that ran out costs its star even when the whistle brings it back',()=>{
 const whistle=charms.findIndex(c=>c.key==='guard'),g=lawn({kit:[whistle]});
 g.state='won';assert.equal(rating(g),3);g.state='playing';
 spawn(g,'nibble',2,.2);step(g,charms[whistle].value+5);
 assert.ok(g.guards.every(Boolean));assert.equal(g.rescues,1);g.state='won';assert.equal(rating(g),2)
});
test('A boss shows the beds it aims at, and a sheltered pair is not hurt',()=>{
 const g=create({level:79,team:[0,1,12],levels:Array(15).fill(8)});g.state='playing';g.sun=9000;g.next=0;
 const [a,b]=combos[0].pair;for(const [cell,id] of [[17,a],[18,b],[35,12]]){const slot=g.cards.findIndex(c=>c.id===id);g.cards[slot].cool=0;assert.ok(place(g,cell,slot))}
 assert.equal(partners(g,17,a).length,1);step(g,1);assert.ok(g.boss);assert.equal(progress(g),1);assert.deepEqual(flags(g),[field.rage/100]);
 g.queue=[];g.boss.call=1e9;g.boss.trick=0;tick(g,1/30);
 assert.deepEqual(g.omens[0].cells.toSorted((x,y)=>x-y),[17,18,35]);
 const health=g.grid.map(p=>p?.hp);g.charge=0;assert.equal(shelter(g,35),false);assert.ok(shelter(g,17));assert.ok(g.charge>0);
 step(g,field.warn-.2);assert.equal(g.grid[35].hp,health[35]);
 step(g,.4);assert.ok(g.grid[35].hp<health[35]);assert.equal(g.grid[17].hp,health[17]);assert.equal(g.grid[18].hp,health[18])
});
test('The cloud castle announces its wind and stages its two scenes',()=>{
 const g=create({level:70});g.state='playing';g.next=1e9;g.wave=1;assert.equal(g.wind.next,1);
 step(g,field.windEvery*.7+1.5);assert.equal(g.wind.way,1);assert.equal(g.foes.filter(e=>e.key==='dash').length,field.runners);
 step(g,field.windLast);assert.equal(g.wind.way,0);assert.equal(g.wind.next,-1);
 const s=create({level:73});s.state='playing';s.wave=6;s.next=0;tick(s,1/30);
 const kite=s.current.units.findLast(u=>u.key==='kite'),witch=s.current.units.findLast(u=>u.key==='witch');assert.ok(Math.abs(kite.row-witch.row)>1)
});
test('Each shape of a plant has a match it is good at and a price for it',()=>{
 const field=(type,shapes,foes,seconds,{col=1,rowsUsed=[2]}={})=>{
  const g=lawn({level:51,team:[type],shapes,mode:'plain'});g.tide=null;
  for(const r of rowsUsed){g.sun=9999;g.cards[0].cool=0;assert.ok(place(g,r*cols+col,0))}
  const sent=foes.map(([key,row,x])=>spawn(g,key,row,x));step(g,seconds);
  return {g,sent,left:sent.reduce((n,e)=>n+Math.max(0,e.hp)+e.armor+e.shield,0)}
 };
 const best=(type,foes,seconds,more)=>{
  const all=[[],...forms.flatMap((f,i)=>f.plant===type?[[i]]:[])].map(s=>field(type,s,foes,seconds,more).left);
  return all.indexOf(Math.min(...all))
 };
 // Carrot: two in a file, one close by, one far away.
 assert.equal(best(0,[['bear',2,7.4],['bear',2,7.9]],8),1);assert.equal(best(0,[['bear',2,5]],8),2);assert.equal(field(0,[3],[['bear',2,8]],4).left,field(0,[],[],0).left+field(8,[],[['bear',2,8]],0).left);
 // Phoenix: a wide beam for three lanes, a strong one for a giant.
 assert.equal(best(14,[1,2,3].map(r=>['bear',r,7]),9),1);assert.equal(best(14,[['giant',2,8]],6),2);
 // Lotus: one lane is pushed much further, the other shape reaches three and slows.
 const x=(shapes,row)=>field(11,shapes,[['bear',2,3],['bear',row===2?0:row,3]],1.6).sent;
 assert.ok(x([0],2)[0].x>x([],2)[0].x+.4);assert.ok(x([0],1)[1].x<3);assert.ok(x([1],1)[1].x>3);assert.ok(x([1],1)[1].slow>0);assert.equal(x([],1)[1].slow,0);
 // Pumpkin: thorns hurt what bites, stone lasts longer and comes back later.
 const wall=s=>field(2,s,[['nibble',2,2.2]],3);
 assert.ok(wall([4]).left<wall([]).left);assert.ok(wall([4]).g.grid[2*cols+1].max<wall([]).g.grid[2*cols+1].max);
 assert.ok(wall([5]).g.grid[2*cols+1].max>wall([]).g.grid[2*cols+1].max);assert.ok(wall([5]).g.cards[0].max>wall([]).g.cards[0].max)
});
test('Shapes are free to change once a boss is beaten, and saves from older pages pass',()=>{
 const user=player({hero:0});user.guard=guardState({wins:Array(49).fill(1)});
 assert.equal(shape(user,11,0),false);user.guard.wins.push(1);
 assert.ok(shape(user,11,0));assert.ok(shape(user,11,1));assert.deepEqual(user.guard.forms,[1]);assert.equal(shape(user,0,2),false);assert.equal(shape(user,11,4),false);
 assert.deepEqual(shaped(user.guard),[1]);assert.deepEqual(guardState({forms:[3,0,2,1,77]}).forms,[0,3]);
 const prev=structuredClone(user),old=structuredClone(user);
 assert.ok(validGuard(user,prev,0));delete old.guard.forms;delete old.guard.trek;assert.ok(validGuard(old,prev,0));
 old.guard.forms=[1,0];assert.equal(validGuard(old,prev,0),false);
 assert.ok(shape(user,11,null));assert.deepEqual(user.guard.forms,[])
});
test('A new plant is lent at the usual rank of the team, for its first level only',()=>{
 const s=guardState({wins:[1,1,1],ranks:[4,1,3,1,1,1,1,3,4]});
 assert.deepEqual(loan(s,3,[8,0,2,1]),{id:1,rank:4});assert.equal(loan(s,2,[8,0,2]),null);
 s.wins.push(1);assert.equal(loan(s,3,[8,0,2,1]),null);
 assert.equal(loan(guardState({wins:[1,1,1]}),3,[8,0,2]),null)
});
test('The challenge of the day is the same for everyone and the plain player can win most of them',()=>{
 const plan=dailyPlan('2026-12-24');assert.equal(new Set(plan.ranks).size,1);assert.ok(petPowers[plan.kind]);
 let won=0;for(let d=10;d<20;d++)won+=today('2027-02-'+d).state==='won';
 assert.ok(won>=7,won+' of 10')
});
test('An expedition carries pets, stars and gifts along and pays what the server accepts',()=>{
 const user=player({hero:0});user.guard=guardState({wins:Array(20).fill(1)});let prev=structuredClone(user);
 for(let leg=0;leg<trek.legs;leg++){
  const plan=trekPlan(7,leg,2),g=create({...plan,team:[0,8]});assert.equal(g.waves,trek.waves);
  g.state='won';g.chest=leg>0;
  const gift=settle(user,g);assert.equal(gift.leg,leg+1);assert.equal(!!gift.end,leg===trek.legs-1);
  assert.ok(validEconomy(user,prev,60000),'leg '+leg);prev=structuredClone(user)
 }
 assert.equal(user.guard.trek,trek.legs);assert.equal(new Set(Array.from({length:trek.legs},(_,i)=>trekPlan(7,i).level)).size,trek.legs);
 const g=create({...trekPlan(7),team:[0]});g.guards[1]=false;g.stars=2;g.picks=['dmg'];choose(g,0);
 const next=create({...trekPlan(7,1),team:[0],carry:pack(g)});assert.equal(next.guards[1],false);assert.equal(next.stars,2);assert.equal(next.mods.dmg,g.mods.dmg);
 const gifts=trekGifts(g);assert.equal(new Set(gifts).size,3);assert.equal(gifts[2],'chest');
 // Better plants get further.
 const far=(rank,wins)=>[3,1000,1997,2994].reduce((n,s)=>n+journey(s,{rank,wins}),0);
 assert.ok(far(1,20)>=4);assert.ok(far(8,80)>far(1,80))
});
test('The greenhouse names the next level, its aim and the next prize',()=>{
 const at=n=>doorSign({guard:{wins:Array(n).fill(1)}});
 assert.deepEqual(at(42),{title:'5-3',goal:'Cứu ba bông hoa',gift:'Thắng 5-10 · Nhận Còi cứu hộ, 2 dạng Sen trắng',lit:3});
 // The last levels give no new plant, but the last boss still opens two shapes.
 for(let i=70;i<79;i++)assert.equal(at(i).gift,'Thắng 8-10 · Mở 2 dạng Quả phượng');
 assert.deepEqual([at(79).title,at(79).goal,at(79).gift],['8-10','Hạ Vua Giông','Mở 2 dạng Quả phượng']);
 assert.equal(doorSign({}).title,'Màn 1-1');assert.equal(at(80).gift,'');assert.equal(chapters.length,worlds.length);
 for(let i=0;i<80;i++)assert.ok(at(i).goal)
});
// Records what is drawn without a screen.
const easel=()=>{const seen=[];return {seen,add:(type,x,y,more)=>seen.push({type,...more}),get:(k,make)=>make(),scale:()=>1,rage:()=>.45,shake(){},foe:(c,key,size,whole,tint,face)=>seen.push({type:'foe',key,tint,face}),plant:(c,id,marks)=>seen.push({type:'plant',id,marks}),stamp:()=>({width:1,height:1})}};
const paper=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
test('Foes flinch, lose their gear and fall, bitten plants keep the marks, and none of it changes a match',()=>{
 globalThis.Path2D??=class{};
 const g=lawn({team:[0,2]}),art=easel(),feel=reactions({cw:80,ch:80,u:30,X:x=>x*80,Y:r=>r*80,plant:()=>70},art);
 const frame=()=>{feel.step(g,1/60,false);for(let r=0;r<rows;r++)feel.row(paper,r,1/60,0);feel.ground(paper,g);feel.air(paper)};
 const read=()=>{for(const e of g.events){
  const own=feel.known(e.id);
  if(e.type==='hit')feel.strike(own,e.x,e.row,e.shot);else if(e.type==='bite')feel.bitten(g,e.row,e.x);else if(e.type==='eaten')feel.lose(g,e);
  else if(e.type==='break')feel.shed(own);else if(e.type==='down')feel.drop(own)
 }g.events.length=0};
 const pot=spawn(g,'pot',2,5);frame();
 // The pot takes the first blows, so the face under it stays calm.
 hurt(g,pot,50,'shot');frame();assert.equal(feel.pose(pot).face,'');
 hurt(g,pot,pot.armor,'shot');assert.equal(g.events.find(e=>e.type==='break').id,pot.id);
 read();hurt(g,pot,30,'shot');frame();
 const leaning=feel.pose(pot);assert.equal(leaning.face,'hurt');assert.ok(leaning.tilt>0);
 const still=JSON.stringify(g);for(let i=0;i<30;i++)frame();assert.equal(JSON.stringify(g),still);
 // Bites stay visible until the plant is healed.
 g.sun=500;place(g,1*cols+2,0);const p=g.grid[cols+2];p.wait=1e9;p.hp=p.max*.5;
 feel.bitten(g,1,2.6);assert.equal(feel.sway(p,.01).marks,2);p.hp=p.max;assert.equal(feel.sway(p,.01).marks,0);
 const eater=spawn(g,'nibble',1,3);p.hp=1;
 for(let i=0;i<40&&g.grid[cols+2];i++)tick(g,1/30);
 assert.deepEqual(g.events.filter(e=>e.type==='eaten').map(e=>[e.plant,e.by]),[[0,'nibble']]);
 frame();read();art.seen.length=0;frame();
 assert.ok(art.seen.some(s=>s.type==='plant'&&s.marks===3));assert.equal(feel.pose(eater).face,'chew');
 // Fire leaves soot, frost leaves ice, and the last fall is waited for.
 for(const [how,tint] of [['fire','soot'],['cold','ice']]){
  const e=spawn(g,'dash',3,5);frame();hurt(g,e,1e4,how);g.next=1e9;tick(g,1/30);read();art.seen.length=0;frame();
  assert.ok(art.seen.some(s=>s.type==='foe'&&s.key==='dash'&&s.tint===tint),how)
 }
 assert.ok(feel.ending()>0&&feel.ending()<=2.2);
 for(let i=0;i<120;i++)frame();assert.equal(feel.ending(),0)
});
