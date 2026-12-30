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
