import {sizes} from '../public/garden.js';
import {priceOf,fits,retiredKey,offer} from '../public/closet.js';
import {handCatalog} from '../public/hand-fashion.js';
import {missions} from '../public/growth.js';
import {validGuard} from '../public/guard-progress.js';
import {guardPay} from '../public/guard-pay.js';
import {validNest,nestGems} from '../public/nest-rules.js';
import {cheat,colorPay,goldPerExp,mazePay} from '../public/battle-rewards.js';
import {gameDate} from '../public/clock.js';
import {levelOf} from '../public/experience.js';
import {levelGifts} from '../public/journey.js';
import {guns,purse} from '../public/shop-numbers.js';
import {eggBill} from '../public/mystery-egg.js';

function cost(hero,key,prices){
 if(typeof key!=='string')return 0;
 if(key.startsWith('hand:'))return prices?.[key]??(handCatalog(hero).flat().find(q=>q.id===key)?.price||0);
 const [slot,index]=key.split(':').map(Number);
 return key===slot+':'+index&&fits(hero,slot,index)?prices?.[key]??priceOf(slot,index):0
}

// Kitchen payments have already been booked by the server. This checks the
// remaining client-side mini-games, inventory and debits in a versioned save.
// Local single-player scores are estimates, not server-observed events.
// XP earned on the phone fits a budget: 3,000 at first, then 5 for each second
// since the last save, up to 20,000. Every mini-game pays less than that, and
// saving more often does not raise it.
export const xpAllowance=(prev,rest=0)=>Math.min(cheat.max,(prev?.earn?.left??cheat.start)+Math.max(0,rest)*cheat.perSecond/1000);
// The best run anyone can be paid for. A forged record used to raise the gold
// limit without end.
const colorTop=60;
// Daily gifts follow the server's day. A save may keep the day it had, or move
// on to a later one, never ahead of today: setting the phone's clock forward
// and back again used to start a new day each time. A few minutes are left for
// a save that is under way at midnight. A save that already holds a future day
// from before this rule may return to today once.
const slack=5*60000;
export function validDay(next,prev,now=Date.now()){
 if(!next||next===prev)return true;
 const today=gameDate(now+slack);
 return typeof next==='string'&&/^\d{4}-\d\d-\d\d$/.test(next)&&next<=today&&(!prev||next>prev||prev>today)
}
export function validEconomy(next,prev,elapsed=0,prices,allowance=xpAllowance(prev,elapsed),now=Date.now()){
 if(!['coins','xp','gems','tasksDone'].every(k=>Number.isSafeInteger(next[k]??0)&&(next[k]??0)>=0))return false;
 // A new record must be reachable with the XP earned in this save.
 // Prior records stay valid when opening an older account.
 for(const [field,time,unit] of [['colorBest','colorBestTime',colorPay.xp],['mazeStages','mazeBestTime',mazePay.xp],['guardBest','guardBestTime',guardPay.wave]]){
  const legacyMaze=field==='mazeStages'&&prev&&!('mazeStages' in prev)?
   sizes.filter((_,i)=>prev.gardenTimes?.['solo'+(i+1)]>0).length:0;
  const score=next[field]??legacyMaze,old=prev?.[field]??legacyMaze;
  if(!Number.isSafeInteger(score)||score<old)return false;
  if(score===old&&next[time]===prev?.[time])continue;
  if(score&&(!Number.isFinite(next[time])||next[time]<=0))return false;
  if(score>old&&(!prev||score-old>Math.floor((next.xp-prev.xp)/unit)))return false;
  if(field==='mazeStages'&&score>sizes.length)return false
 }
 const items=next.purchases??[];
 if(!Array.isArray(items)||new Set(items).size!==items.length)return false;
 const owned=new Set(prev?.purchases||[]);
 let debit=0;
 for(const key of items){
  if(owned.has(key))continue;
  const price=cost(next.hero,key,prices);
  if(!price)return false;
  debit+=price
 }
 for(const key of owned)if(!retiredKey(key)&&!items.includes(key))return false;
 if(next.look[32]&&!offer(next,32,next.look[32]).owned)return false;
 for(const [slot,index] of next.look.entries()){
  if(index&&slot<50&&!fits(next.hero,slot,index)&&prev?.look?.[slot]!==index)return false;
  if(priceOf(slot,index)&&prev?.look?.[slot]!==index&&!items.includes(slot+':'+index))return false
 }
 for(const [id,gun] of next.gun.entries()){
  if(!Array.isArray(gun)||gun.length!==3)return false;
  for(const [i,level] of gun.entries()){
   const old=prev?.gun?.[id]?.[i]||0;
   if(!Number.isInteger(level)||level<old||level>4)return false;
   for(let j=old+1;j<=level;j++)debit+=guns.cost[j-1]
  }
 }
 // What the home cost: furniture, finishes, stars and land.
 const nestDebit=validNest(next,prev);
 if(nestDebit===false)return false;
 debit+=nestDebit;
 const stones=nestGems(next,prev);
 const eggDebit=eggBill(next,prev);
 if(eggDebit===null)return false;
 debit+=eggDebit;
 if([['daily','date'],['guard','day'],['nest','day'],['nest','order']].some(([part,key])=>!validDay(next[part]?.[key],prev?.[part]?.[key],now))||!validDay(next.nest?.finds?.day,prev?.nest?.finds?.day,now))return false;
 // Gifts for reaching a level are taken in order, each one once.
 const gifts=next.levelGift??0,taken=prev?.levelGift??0;
 if(!Number.isSafeInteger(gifts)||gifts<taken||gifts>Math.max(taken,levelGifts.length))return false;
 const fresh=levelGifts.slice(taken,gifts);
 if(fresh.some(g=>levelOf(next.xp)<g.level))return false;
 if(!prev)return !gifts&&!debit&&!stones&&!next.xp&&next.coins===purse.coins&&!next.tasksDone&&(next.gems??30)===purse.gems&&!(next.giftClaims??0)&&validGuard(next,null,0);
 const gain=next.xp-prev.xp;
 if(gain<0||gain>allowance)return false;
 if(!validGuard(next,prev,gain))return false;
 const giftClaims=next.giftClaims??0,prevClaims=prev.giftClaims??0;
 const codeGain=giftClaims-prevClaims;
 if(!Number.isSafeInteger(giftClaims)||giftClaims<0||codeGain<0||codeGain>100)return false;
 let gold=fresh.reduce((n,g)=>n+g.coins,0),gems=fresh.reduce((n,g)=>n+g.gems,0);
 const claimed=next.daily?.claimed||[];
 if(!Array.isArray(claimed)||new Set(claimed).size!==claimed.length||
   claimed.some(key=>!missions.some(([name])=>name===key)))return false;
 if(prev.daily?.date&&prev.daily.date===next.daily?.date&&
    prev.daily.claimed?.some(key=>!claimed.includes(key)))return false;
 const taskGain=(next.tasksDone??0)-(prev.tasksDone??0);
 if(taskGain<0||taskGain>missions.length*(2+Math.floor(Math.max(0,elapsed)/86400000)))return false;
 for(const [key,,amount,c,g] of missions){
  if(!claimed.includes(key)||next.daily.date===prev.daily?.date&&prev.daily?.claimed?.includes(key))continue;
  if(!(next.daily[key]>=amount))return false;
  gold+=c;gems+=g
 }
 // Diamonds pay for special furniture; the rest that is missing was changed into gold.
 const exchanged=(prev.gems??30)+gems-stones-(next.gems??30);
 if(exchanged<0||exchanged%purse.trade!==0)return false;
 const reward=next.coins+debit-prev.coins-gold-exchanged/purse.trade*purse.tradeGold-codeGain*purse.code;
 // The colour game pays more gold per EXP the further it goes.
 const rate=Math.max(goldPerExp(),(colorPay.gold+colorPay.goldLevel*Math.min(colorTop,next.colorBest||0))/colorPay.xp);
 return reward<=gain*rate
}
