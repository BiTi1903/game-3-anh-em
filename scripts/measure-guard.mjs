// How hard each level of Vườn Hộ Vệ is for a crowd of different players, not
// for one. Every player keeps the same habits on every level, so two levels or
// two versions of a level can be compared.
//   node scripts/measure-guard.mjs [--players 200] [--first 0] [--json out.json] [--numbers draft.json] [--levels 0-79]
// --first picks other players: check a change with ones it was not tuned on.
// --numbers takes numbers by their admin ids, to try them before they are written.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {readFileSync,writeFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {applyNumbers} from '../public/numbers.js';
import {cols,rows,plants,charms,charmGoals,dice,levelCount,levelMode,levelName,perWorld,petPowers,topLevel,upgradeCost} from '../public/guard-data.js';
import {guardPay as pay} from '../public/guard-pay.js';
import {slotGoals} from '../public/guard-progress.js';
import {attempt,usualTeam} from '../admin/guard-bot.js';

// What a player owns after `wins` normal and `hards` hard levels. These shares
// are guesses: nobody has measured real players yet.
const starsPerWin=2.3;
function belongings(p,wins,hards){
 const seeds=(wins+hards)*(pay.firstSeeds+pay.starSeeds*starsPerWin)*p.saving;
 return {seeds,room:6+slotGoals.filter(n=>(wins+hards)*starsPerWin>=n).length,charms:charmGoals.filter(n=>wins>=n).length}
}
export function person(k){
 const roll=dice(k*7919+101),between=(a,b)=>a+(b-a)*roll(),kinds=Object.keys(petPowers);
 // From someone who acts every 0.7 s, the pace the levels were first tuned with, to every 2.2 s.
 return {k,pace:between(.7,2.2),tap:between(.42,.66),saving:between(.3,.8),slips:between(0,.4),swaps:Math.floor(roll()*3),pet:kinds[Math.floor(roll()*kinds.length)],
  style:{suns:Math.round(between(5,9)),crowd:between(500,1100),alarm:between(100,450)}}
}
export function play(p,level,hard){
 const roll=dice(p.k*104729+level*31+(hard?7:0)),pick=list=>list.splice(Math.floor(roll()*list.length),1)[0];
 // A hard level opens once the boss of its garden is beaten.
 const wins=hard?Math.ceil((level+1)/perWorld)*perWorld:level,own=belongings(p,wins,hard?level:0),mode=levelMode(level);
 const team=usualTeam(level,wins),rest=plants.map((_,i)=>i).filter(i=>plants[i].after<wins&&!team.includes(i)&&plants[i].kind!=='sun');
 if(mode!=='cart'){
  team.length=Math.min(team.length,own.room);
  for(let n=0;n<p.swaps&&rest.length;n++)team[team.length-1-n]=pick(rest)
 }
 // Seeds go to the plants of the team, the cheapest step first.
 const levels=Array(plants.length).fill(1);
 for(let left=own.seeds;;){
  const id=team.slice(0,own.room).filter(i=>levels[i]<topLevel).sort((a,b)=>levels[a]-levels[b])[0];
  if(id===undefined||(left-=upgradeCost[levels[id]])<0)break;
  levels[id]++
 }
 const bag=charms.flatMap((c,i)=>c.open<=wins?[i]:[]),kit=Array.from({length:Math.min(own.charms,bag.length)},()=>pick(bag));
 return attempt(level,{hard,team,levels,kit,pet:{id:1,kind:p.pet,power:1+wins/160},reflex:()=>p.pace*(.5+roll()),slip:()=>roll()<p.slips?Math.floor(roll()*rows*cols):-1,tap:()=>p.tap*(.8+.4*roll()),style:p.style})
}
// Share of players who win at the first try, and the stars of those who do.
export function measure(level,hard,players,first=0){
 const all=Array.from({length:players},(_,k)=>play(person(first+k),level,hard)),won=all.filter(r=>r.won),mean=(l,f)=>l.reduce((n,r)=>n+f(r),0)/(l.length||1);
 return {level,hard,rate:won.length/players,stars:mean(won,r=>r.stars),perfect:won.filter(r=>r.stars===3).length/players,time:mean(won,r=>r.time)}
}

if(!isMainThread&&workerData?.measureGuard){
 applyNumbers(workerData.numbers);
 parentPort.on('message',({level,hard})=>parentPort.postMessage(measure(level,hard,workerData.players,workerData.first)))
}
export async function measureAll({players=200,first=0,numbers={},levels=Array.from({length:levelCount},(_,i)=>i)}={}){
 const jobs=levels.flatMap(level=>[{level,hard:false},{level,hard:true}]),out=[];
 await Promise.all(Array.from({length:Math.min(jobs.length,availableParallelism())},()=>new Promise((done,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{measureGuard:true,players,first,numbers}}),next=()=>{const job=jobs.shift();if(job)w.postMessage(job);else{w.terminate();done()}};
  w.on('message',r=>{out.push(r);next()});w.on('error',fail);next()
 })));
 return levels.map(level=>({level,name:levelName(level),mode:levelMode(level),normal:out.find(r=>r.level===level&&!r.hard),hard:out.find(r=>r.level===level&&r.hard)}))
}
if(isMainThread&&process.argv[1]===new URL(import.meta.url).pathname){
 const {values:o}=parseArgs({options:{players:{type:'string'},first:{type:'string'},json:{type:'string'},numbers:{type:'string'},levels:{type:'string'}}});
 const numbers=o.numbers?JSON.parse(readFileSync(o.numbers,'utf8')):{},[from,to=from]=(o.levels||'0-'+(levelCount-1)).split('-').map(Number);
 applyNumbers(numbers);
 const rows=await measureAll({players:+(o.players||200),first:+(o.first||0),numbers,levels:Array.from({length:to-from+1},(_,i)=>from+i)});
 const say=r=>(Math.round(r.rate*100)+'%').padStart(5)+' '+r.stars.toFixed(1)+'★';
 for(const r of rows)console.log(r.name.padEnd(5),r.mode.padEnd(6),say(r.normal),'| Khó',say(r.hard));
 if(o.json)writeFileSync(o.json,JSON.stringify(rows))
}
