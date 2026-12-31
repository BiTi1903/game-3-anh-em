// A home of level nine with a full yard, made by the rules of the game.
import {items} from '../../public/nest-data.js';
import {decode,encode,addItem,lotOf,lessons,placed} from '../../public/nest-rules.js';
import {manors} from '../../public/nest-manors.js';
import {openSpot,trouble} from '../../public/nest-hands.js';
let seed=700;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const near=(h,it)=>{const m=Math.max(it.w||0,items[it.id].w,items[it.id].d)*.5;for(const t of h.floors[0].tiles.values())if(Math.abs(t.x+.5-it.x)<m+.6&&Math.abs(t.z+.5-it.z)<m+.6)return true;return false};
// `every`: instead of a nice yard, each third (0, 1 or 2) of all that stands on the ground, once.
export function homeSave(level,plan='hoanggia',every=null){
 const h=decode(manors[plan].plan,{level}),lot=lotOf(level),want=Math.floor(lot.room*.75);h.level=level;
 const pool=Object.values(items).filter(q=>q.kind==='f'&&q.level<=level&&['vuon','cay','ho','canh','xe'].includes(q.cat));
 if(every!==null)for(const q of Object.values(items).filter(q=>q.kind==='f'&&q.cat!=='thang').filter((q,i)=>i%3===every))for(let k=0;k<40;k++){
  const it=addItem(h,q.id,{x:(rnd()-.5)*lot.w,z:(rnd()-.5)*lot.d,r:0});openSpot(h,it,it.x,it.z,level);if(!trouble(h,it,level))break;h.items.pop()
 }
 else for(let i=0;i<900&&h.items.length<want;i++){
  const q=pool[Math.floor(rnd()*pool.length)],it=addItem(h,q.id,{x:(rnd()-.5)*lot.w,z:(rnd()-.5)*lot.d,r:0});
  openSpot(h,it,it.x,it.z,level);if(trouble(h,it,level)||near(h,it))h.items.pop()
 }
 return {hero:0,name:'Bé Mây',xp:9000,coins:900000,gems:9000,graphics:'detail',nest:{start:0,level,plan:encode(h),own:placed(h),guide:[...lessons]}}
}
// The same player with the three islands far along: `nursery` holds the pets, an island each has a rank of its own.
export function islesSave(level=9){
 const now=Date.parse('2026-06-10T03:00:00Z'),pets=Array.from({length:42},(_,i)=>i+1),growing=crop=>({crop,ready:now+4e5,start:now-6e4}),ripe=crop=>({crop,ready:now-1e3,start:now-6e5});
 const farm={nursery:2,hatched:pets,helper:1,fed:Object.fromEntries(pets.map(i=>[i,26+i%3*20])),tutorial:true,harvests:400,opened:3,stars:210,food:150,foodRule:1,barn:5,stock:[16,16,16,16,16,16],seeds:3,plots:[growing(2),ripe(3),null,ripe(1),null,null,growing(2),null,null],
  lodges:[2,3,4,5].map(rank=>({rank,start:now-6e5}))};
 const aquarium={version:2,fish:[0,1,2,3,4,20,28,30,33].map((id,key)=>({key,id,meals:15,fed:0})),rank:4,pearls:1460,shells:60,decor:[0,1,3,4,6,7].map((type,i)=>({type,rank:1+i%3,x:-.8+i*.32,z:i%3-1})),
  rations:{rule:2,free:5,stock:[3,3,3,3],at:now,day:Math.floor((now+7*3600000)/86400000),claimed:1,done:[3,2,0]}};
 return {...homeSave(level),islandSeason:1,xp:20000,farm,aquarium}
}
