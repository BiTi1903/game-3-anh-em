import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {player} from '../public/player.js';
import {tend,orderGold,requests} from '../public/farm.js';
import {goldPerExp,colorPay,colorReward} from '../public/battle-rewards.js';
import {mergeProgress} from '../public/save-merge.js';
import {expFor,levelOf,levelProgress,exp,gainExp} from '../public/experience.js';
import {ladder,featureNames,doorNotes,isOpen,openLevel,opensBetween,goals,openGoals,settleGoals,waitingGifts,claimGifts,doorOf,featureOf,sources,spotOf,hintGoal,journeyPanel,journeyHint,pinGoal} from '../public/journey.js';
import {doorNeed,doorPoints} from '../public/door-needs.js';
import {site,isShut} from '../public/site.js';
import {doorMapBody,houseSteps} from '../public/door-map.js';
import {validEconomy} from '../worker/economy.js';

const fresh=(extra={})=>player({hero:1,name:'Mây',journey:{done:[]},...extra});
const reload=u=>player(JSON.parse(JSON.stringify(u)));

test('No level costs more than the old 100 EXP and progress adds up',()=>{
 for(let xp=0;xp<4000;xp++){
  const level=levelOf(xp),{have,need}=levelProgress(xp);
  assert.ok(level>=1+Math.floor(xp/100));
  assert.ok(have>=0&&have<need);assert.equal(expFor(level)+have,xp)
 }
});
test('Every feature has one door, a name, a note and a place to go',()=>{
 const keys=ladder.flatMap(([,list])=>list);
 assert.equal(new Set(keys).size,keys.length);
 assert.deepEqual(new Set(keys),new Set(Object.keys(featureNames)));
 for(const k of keys){assert.ok(doorOf(k));if(openLevel(k)>1)assert.ok(doorNotes[k],k)}
 // Two or three doors a level at most, so a level never floods the player.
 for(const [level,list] of ladder)assert.ok(list.length<=(level===1?3:2),'level '+level);
 for(const g of goals)assert.ok(featureNames[g.feature]);
 for(const [k] of sources)assert.ok(k==='mission'||featureNames[k]);
 const handlers=readFileSync(new URL('../public/lobby-actions.js',import.meta.url),'utf8');
 for(const k of keys)assert.ok(new RegExp('[{,\\s]'+doorOf(k)+'[:(,}]').test(handlers),doorOf(k))
});
test('Doors open by level and never by the day; older profiles keep everything',()=>{
 const u=fresh();
 assert.deepEqual(['farm','bloom','pets','fish'].map(k=>isOpen(u,k)),[true,true,false,false]);
 u.xp=expFor(5);assert.ok(isOpen(u,'fish')&&!isOpen(u,'dive'));
 assert.deepEqual(opensBetween(1,3),['pets','workshop']);
 const old=player({hero:1,name:'Cũ',xp:0});
 for(const [,keys] of ladder)for(const k of keys)assert.ok(isOpen(old,k));
 assert.equal(journeyHint(old),'');assert.deepEqual(openGoals(old),[]);
 assert.equal(featureOf('soloPhoto'),'camera');assert.equal(featureOf('settings'),'');
 assert.equal(featureOf('fame'),'ranks')
});
test('A game that the owner has closed is neither announced nor asked for',()=>{
 const u=fresh({xp:expFor(8)}),ladderText=()=>journeyPanel(u,(a,label)=>label,'').split('Sắp mở')[1].split('</ol>')[0];
 assert.match(ladderText(),/Cờ caro/);assert.ok(openGoals(u).some(g=>g.id==='maze'));
 site.closed.push('caro','maze','fish');
 try{
  assert.doesNotMatch(ladderText(),/Cờ caro|Lặn biển/);
  assert.ok(!openGoals(u).some(g=>['maze','feed'].includes(g.id)));
  assert.deepEqual(opensBetween(9,11),['ranks','cards'])
 }finally{site.closed.length=0}
});
test('An open door still says what is missing',()=>{
 const fresh=player();
 assert.match(doorNeed(fresh,'press'),/điểm vườn/);
 assert.match(doorNeed({...fresh,farm:{harvests:5000,hatched:[1],fed:{}}},'trips'),/Pet cấp 2/);
 assert.match(doorNeed(fresh,'breed'),/0\/2/);
 assert.equal(doorNeed(fresh,'colorFind'),'');
 assert.equal(doorNeed({...fresh,farm:{harvests:5000,hatched:[],fed:{}}},'press'),'');
 assert.equal(doorPoints({harvests:0,pressBuilt:true},'press')<=doorPoints({harvests:0},'press'),true);
 assert.match(doorNeed({...fresh,farm:{harvests:5000,hatched:[],fed:{}}},'build'),/Pet đầu tiên/)
});
test('Each goal pays once, survives a reload and waits for its door',()=>{
 let u=fresh();const now=1000;
 assert.ok(tend(u,0,'plot',0,0,now));assert.ok(tend(u,0,'plot',0,0,now+60000));
 assert.equal(u.farm.harvests,1);
 const before=u.xp;
 assert.deepEqual(settleGoals(u).map(g=>g.id),['plant']);
 assert.equal(u.xp,before+20);assert.equal(levelOf(u.xp),2);
 u=reload(u);assert.deepEqual(u.journey.done,['plant']);assert.deepEqual(settleGoals(u),[]);
 const early=fresh();early.kills=5;
 assert.ok(!settleGoals(early).some(g=>g.id==='aim'));
 early.xp=expFor(9);assert.ok(settleGoals(early).some(g=>g.id==='aim'))
});
test('Goals plus a little play always reach the next door',()=>{
 // The goals already open must cover at least a third of every level.
 let xp=0;const u=fresh();
 for(const [level] of ladder.slice(1)){
  u.xp=expFor(level-1);
  xp=goals.filter(g=>isOpen(u,g.feature)).reduce((n,g)=>n+g.pay,0);
  assert.ok(xp*3>=expFor(level),'level '+level+' '+xp+'/'+expFor(level))
 }
});
test('The server replays steps without EXP and accepts what a session earns',()=>{
 const actor={farm:fresh().farm};gainExp(actor,50);assert.equal(actor.xp,undefined);
 const prev=fresh(),next=fresh({xp:exp.harvest(18*40,18*40,40)+goals.reduce((n,g)=>n+g.pay,0)});
 assert.ok(validEconomy(next,prev,60000))
});
test('An hour of growing pays the same EXP for a short and a long crop, big orders pay more',()=>{
 let total=0,points=7;
 for(let i=0;i<60;i++){points++;total+=exp.harvest(points,1,1)}
 assert.equal(total,30);assert.equal(exp.harvest(67,60,1),30);
 assert.ok(exp.order(30)>exp.order(3));assert.ok(orderGold(30)>orderGold(3));
 const most=Math.max(...requests.map(([,,stars])=>orderGold(stars)/exp.order(stars)));
 assert.ok(most<=goldPerExp(),'an order pays '+most)
});
test('A gift waits from level 20 on, once each, for old players too',()=>{
 const old=player({hero:1,name:'Cũ',xp:expFor(41)});
 assert.deepEqual(waitingGifts(old).map(g=>g.level),[20,30,40]);
 assert.match(journeyHint(old),/3 phần quà lên cấp đang chờ/);
 const next=structuredClone(old),{count,coins,gems}=claimGifts(next);
 assert.equal(count,3);assert.equal(next.coins,old.coins+coins);assert.equal(next.gems,old.gems+gems);
 assert.ok(validEconomy(next,old,1000));assert.equal(claimGifts(next).count,0);assert.equal(journeyHint(next),'');
 assert.ok(!validEconomy({...next,coins:next.coins+1},old,1000));
 assert.ok(!validEconomy({...next,levelGift:4},old,1000));
 assert.ok(!validEconomy({...next,levelGift:2},next,1000));
 // Two devices that take the same gift do not add it up.
 assert.equal(mergeProgress(old,next,{...structuredClone(next),rounds:1},[]),null)
});
test('The panel shows three goals, the next levels and only the EXP sources in reach',()=>{
 const act=(a,label,c,id)=>'<button data-act="'+a+'" data-id="'+(id??'')+'">'+label+'</button>';
 const u=fresh({xp:60}),html=journeyPanel(u,act,'');
 const [near,all]=html.split('<details class="moreGoals">');
 assert.equal((near.match(/data-act="goalGo"/g)||[]).length,3);
 assert.equal((html.match(/data-act="goalGo"/g)||[]).length,openGoals(u).length);assert.match(all,/Xem tất cả/);
 const last=openGoals(u).at(-1);pinGoal(u,last.id);assert.equal(openGoals(u)[0],last);
 pinGoal(u,last.id);assert.notEqual(openGoals(u)[0],last);
 assert.match(html,/Cấp 4/);assert.doesNotMatch(html,/Cá lặn biển về/);
 assert.match(journeyPanel(player({hero:1,name:'Cũ'}),act,''),/Cá lặn biển về/)
});
test('The line in the lobby leads to its goal, and several gifts are counted',()=>{
 const u=fresh({xp:60});
 assert.equal(hintGoal(u),openGoals(u)[0]);assert.ok(journeyHint(u).includes(hintGoal(u).title));
 // Every goal behind a tab of a larger screen names that tab.
 for(const id of ['order','cargo','trip','build','press','dive','decor','breed','cook','school']){const g=goals.find(g=>g.id===id);assert.ok(spotOf(g.feature,g.id),id)}
 assert.equal(spotOf('farm','plant'),'');assert.equal(spotOf('orders'),'orders');
 const old=player({hero:1,name:'Cũ',xp:4000}),many=waitingGifts(old),act=(a,label)=>'<button>'+label+'</button>';
 assert.ok(many.length>1);assert.equal(hintGoal(old),null);
 assert.ok(journeyHint(old).includes(many.length+' phần quà lên cấp đang chờ'));
 const html=journeyPanel(old,act,'');
 assert.ok(html.includes(many.length+' mốc quà · Cấp '+many.map(g=>g.level).join(', ')));
 assert.ok(html.includes('Tổng +'+many.reduce((n,g)=>n+g.coins,0).toLocaleString('vi-VN')+' vàng'))
});
test('Tìm màu pays in full only beyond the record',()=>{
 assert.deepEqual(colorReward(6,5),{xp:colorPay.xp,coins:colorPay.gold+6*colorPay.goldLevel});
 assert.deepEqual(colorReward(5,5),{xp:colorPay.xpAgain,coins:colorPay.goldAgain});
 // Twenty known levels take under three minutes. They must not beat a battle.
 const run=Array.from({length:20},(_,i)=>colorReward(i+1,20)).reduce((n,r)=>n+r.coins,0);
 assert.ok(run<=200,'a repeated run pays '+run);
 // A forged record no longer lifts the gold limit without end.
 const old=player({hero:1,name:'Cũ',colorBest:9000,colorBestTime:5});
 assert.ok(!validEconomy({...structuredClone(old),xp:8,coins:old.coins+8000},old,60000))
});
test('Closing a game closes what is inside it, and only that',()=>{
 try{
  site.closed=['farm'];
  for(const key of ['farm','workshop','orders','farmQuests','cargo','press'])assert.ok(isShut(key),key);
  for(const key of ['pets','trips','fish','dive','guard'])assert.ok(!isShut(key),key);
  site.closed=['cargo'];assert.ok(isShut('cargo'));assert.ok(!isShut('farm'))
 }finally{site.closed=[]}
});
test('Only a match of Bom Hoa reaches its goal',()=>{
 const goal=goals.find(g=>g.id==='bloom');
 assert.ok(!goal.done(fresh({rounds:3})));assert.ok(goal.done(fresh({rounds:3,blooms:1})))
});
test('The map of doors puts Tổ Ấm first, locks what is ahead and follows closed games',()=>{
 const u=fresh(),html=doorMapBody(u);
 assert.ok(html.indexOf('nestPromise')<html.indexOf('doorIsles'));
 for(const [level,keys] of ladder)for(const k of keys){
  const at=html.indexOf('data-door="'+k+'"');assert.ok(at>0,k);
  if(k!=='nest')assert.equal(html.slice(html.lastIndexOf('<button',at),at).includes(' locked'),level>1,k)
 }
 assert.match(html,/Mở ở cấp 7/);assert.ok(html.includes('Còn '+expFor(7)+' EXP'));
 assert.doesNotMatch(doorMapBody(player({hero:1,name:'Cũ'})),/ locked/);
 site.closed.push('nest','fish');
 try{assert.doesNotMatch(doorMapBody(u),/nestPromise|data-door="(fish|dive|breed)"/)}finally{site.closed.length=0}
 const levels=houseSteps().map(([level])=>level);
 assert.equal(levels[0],1);assert.deepEqual(levels,levels.toSorted((a,b)=>a-b))
});
