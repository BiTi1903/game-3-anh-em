import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {discoveryLevel,discoveryPage} from '../public/discoveries.js';
import {canBreed,eggs,gardenState,habitats,homeFor} from '../public/farm.js';

const player=state=>({islandSeason:1,farm:gardenState({nursery:2,...state})});
test('Opening the first preview does not initialize, migrate or pay rewards',()=>{
 for(const user of [{},{farm:{harvests:340},xp:0}]){
  const before=structuredClone(user);
  const {cards,next,page}=discoveryPage(user);
  assert.equal(page,1);
  assert.match(next,/10 điểm vườn/);
  assert.deepEqual(cards.map(c=>c.name),['Rồng sương','Dâu tinh tú','Đài Sao']);
  assert.match(cards[0].goal,/25 điểm vườn/);
  assert.match(cards[1].goal,/80 điểm vườn/);
  assert.match(cards[2].goal,/Rồng sương/);
  assert.deepEqual(user,before)
 }
});
test('Account, Chibi and garden progress independently reveal pages, capped at four',()=>{
 for(const [i,h] of [0,6,25,75].entries()){
  const user=player({harvests:h});
  assert.equal(discoveryLevel(user),i+1);
  assert.equal(discoveryLevel({xp:i*100}),i+1);
  assert.equal(discoveryLevel({tasksDone:[0,3,6,10][i]}),i+1);
  const {cards}=discoveryPage(user);
  assert.equal(cards[2].name,habitats[homeFor(cards[0].pet)].name);
  for(const c of cards.slice(1))assert.ok(existsSync(new URL('../public/art/'+c.src+'.webp',import.meta.url)))
 }
 assert.equal(discoveryLevel({...player({harvests:24}),xp:99,tasksDone:5}),2);
 assert.match(discoveryPage({xp:99000}).next,/Đã mở đủ/)
});
test('Preview reflects missing parents, trials, active egg, opened island and actual seed cost',()=>{
 const user=player({harvests:240,hatched:[1,2],fed:{1:2,2:2},stars:60});
 const page=n=>discoveryPage(user,n).cards;
 assert.equal(canBreed(user.farm,eggs[5]),true);
 assert.match(page(1)[0].goal,/Đủ điều kiện/);
 assert.match(page(4)[0].goal,/Thám hiểm 0\/27/);
 assert.match(page(4)[1].goal,/3 hạt hiếm/);
 user.farm.nest={index:5,ready:1};
 assert.match(page(1)[0].goal,/Đang ấp/);
 assert.match(page(2)[0].goal,/Đón trứng/);
 const owned=player({harvests:75,hatched:[6],seeds:3});
 assert.match(discoveryPage(owned,1).cards[0].goal,/Đã đón/);
 assert.match(discoveryPage(owned,1).cards[2].goal,/Đã mở đảo/);
 assert.match(discoveryPage(owned,4).cards[1].goal,/Có thể gieo/)
});
