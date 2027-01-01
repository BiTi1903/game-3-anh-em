import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player,choices} from '../public/player.js';
import {advanceTasks,missions,rank,resetDaily} from '../public/growth.js';
import {offer,cleanLook} from '../public/closet.js';
import {earned,rewards} from '../public/recipes.js';
import {missionPanel} from '../public/mission-panel.js';
import {applyNumbers} from '../public/numbers.js';

test('Both starters share base proportions and have different clothes and accessories',()=>{
 const [male,female]=choices.map(hero=>player({hero}));
 for(const u of [male,female])assert.deepEqual(u.look.slice(29,32),[0,0,0]);
 for(const slot of [7,9,21,23,24])assert.notEqual(male.look[slot],female.look[slot]);
 for(const u of [male,female]){
  assert.equal(rank(u),1);assert.equal(offer(u,32,1).owned,false);
  assert.equal(offer(u,19,4).owned,false);
  assert.equal(offer(u,28,2).owned,false)
 }
});
test('Completing objectives counts once, even before collecting coins, and growth survives a new day',()=>{
 const u=player(),day='2026-10-01';
 const tick=(delta)=>advanceTasks(u,delta,day);
 tick({cook:1});tick({cook:2});
 assert.equal(u.tasksDone,1);assert.equal(offer(u,32,1).owned,false);
 assert.ok(earned(rewards[0],u));assert.equal(earned(rewards[1],u),false);
 tick({garden:1});assert.ok(offer(u,28,2).owned);
 assert.equal(tick({upgrade:1}).grew,true);assert.equal(rank(u),2);assert.equal(u.look[50],1);assert.ok(offer(u,19,4).owned);
 tick({pizza:1,tea:1,play:1});assert.equal(rank(u),3);assert.equal(u.look[50],2);
 tick(Object.fromEntries(missions.map(([k,,n])=>[k,n])));
 assert.equal(u.tasksDone,missions.length);assert.equal(rank(u),4);assert.equal(u.look[50],3);
 assert.equal(cleanLook(u.look)[50],3);assert.ok(offer(u,19,5).owned);
 assert.equal(u.daily.claimed.length,0);
 resetDaily(u,'2026-10-02');assert.equal(u.daily.cook,0);assert.equal(u.tasksDone,missions.length);
 assert.equal(rank(u),4);assert.equal(player(JSON.parse(JSON.stringify(u))).look[50],3)
});

test('A maxed gun lets a match of Đấu súng do the daily gun task, and Bom Hoa does not',()=>{
 const u=player({hero:0,gun:[[4,4,4],[0,0,0]]}),day='2030-05-02';
 advanceTasks(u,{play:1},day);
 assert.equal(u.daily.master,true);assert.ok(!u.daily.done.includes('upgrade'));
 advanceTasks(u,{play:1,duel:1},day);assert.ok(u.daily.done.includes('upgrade'));
 // Only the gun of the character in play counts. The shop offers no other.
 const other=player({hero:1,gun:[[4,4,4],[0,0,0]]});advanceTasks(other,{play:1,duel:1},day);
 assert.ok(!other.daily.done.includes('upgrade'));
 // The last upgrade itself still counts.
 const last=player({hero:0,gun:[[4,4,4],[0,0,0]]});advanceTasks(last,{upgrade:1},day);
 assert.ok(last.daily.done.includes('upgrade'))
});
test('The page of missions quotes the EXP of the admin page and names the look, not a level',()=>{
 const act=(a,label)=>'<button>'+label+'</button>',ic=()=>'',page=u=>missionPanel(u,act,ic),u=player();
 resetDaily(u);
 try{applyNumbers({'hero.exp.mission':17});assert.match(page(u),/được thêm 17 EXP/)}finally{applyNumbers({})}
 assert.match(page(u),/được thêm 10 EXP/);
 assert.match(page(u),/Diện mạo · Nhỏ xíu/);assert.match(page(u),/Làm 3 nhiệm vụ để nhận Vương miện/);
 u.tasksDone=10;assert.match(page(u),/Diện mạo · Ngôi sao<\/b><small>10 nhiệm vụ</)
});
