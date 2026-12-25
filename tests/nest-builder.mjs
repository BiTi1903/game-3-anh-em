import {items,openings} from '../public/nest-data.js';
import {addItem,roomsOf,lotOf,setWall,footprint} from '../public/nest-rules.js';
import {openSpot,openTop,openWall,onCeiling,trouble,layRoom,headOf} from '../public/nest-hands.js';
import {hasTint} from '../public/nest-models.js';
import {jobRoom,judge,lent,levelOf,limitOf} from '../public/nest-orders.js';
// A builder for the tests. It furnishes a guest's home the way a player does:
// one piece at a time, only where the game lets it stand, and it keeps what
// brings the room closer to three stars. The dice are fixed, so a run repeats.

// Rooms that a guest leaves to the builder: floor, x1, z1, x2, z2, then doors.
const layouts={
 'Nhà gỗ đỉnh tuyết':[[0,-5,-4,-1,-1,[-3,-1,0]],[0,2,-4,5,-1,[3,-1,0]]],
 'Nhà vườn của ông':[[0,-7,-6,-4,-2,[-5,-2,0]],[0,-4,-6,-1,-3,[-3,-3,0]],[0,-1,-6,2,-3,[0,-3,0]]],
 'Nhà cổ hai tầng':[[0,-5,-5,-1,-2,[-3,-2,0]],[0,-1,-5,4,-2,[1,-2,0]],[1,-5,-5,-1,-1,[-3,-1,0]],[1,0,-5,4,-1,[2,-1,0]]],
 'Học viện phép thuật':[[0,-5,-5,0,-1,[-3,-1,0]],[0,0,-5,5,-1,[2,-1,0]],[1,-5,-5,0,-1,[-3,-1,0]],[1,0,-5,5,-1,[2,-1,0]]],
 'Trạm nghỉ ngân hà':[[0,-6,-5,-2,-1,[-4,-1,0]],[0,-2,-5,2,-1,[0,-1,0]],[1,-6,-5,-2,-1,[-4,-1,0]],[1,-2,-5,2,-1,[0,-1,0]]],
 'Nhà trên chín tầng mây':[[0,-7,-5,7,5,[0,5,0]],[0,-7,-5,-2,-1,[-4,-1,0]],[0,-2,-5,2,-1,[0,-1,0]],[0,2,-5,7,-1,[4,-1,0]],[0,3,0,7,5,[3,2,1]],[1,-7,-5,7,5],[1,-7,-5,-2,0,[-4,0,0]],[1,-2,-5,3,0,[0,0,0]],[1,3,-5,7,0,[5,0,0]],[1,3,1,7,5,[3,3,1]]]
};
const indoors=new Set(['Nhà trên chín tầng mây']);
export function dice(seed){let n=seed*7919+17;return ()=>(n=n*16807%2147483647)/2147483647}
export function furnish(job,{seed=1,tries=6000,limit=limitOf(job)}={}){
 const rnd=dice(seed),some=list=>list[Math.floor(rnd()*list.length)],level=levelOf(job),lot=lotOf(level),home=jobRoom(job),rules=job.rules||[],rule=k=>rules.find(r=>r.is===k);
 for(const [f,x1,z1,x2,z2,...doors] of layouts[job.name]||[]){layRoom(home,f,{x1,z1,x2,z2},{tile:2});for(const [x,z,d] of doors)setWall(home,f,x,z,d,{o:4})}
 if(indoors.has(job.name))for(const f of [0,1]){for(const x of [-6,-4,-1,1,4,6])for(const z of [-5,5])if(f||z<0||x)setWall(home,f,x,z,0,{o:7});for(const z of [-4,-2,1,3])for(const x of [-7,7])setWall(home,f,x,z,1,{o:7})}
 const areas=home.floors.slice(0,lot.floors).map((_,f)=>roomsOf(home,f,lot)),inside=areas.flatMap((a,f)=>a.list.filter(r=>r.inside).map(r=>({f,cells:r.cells,r})));
 for(const r of rules){
  if(r.is==='paper')for(const {f,r:room} of inside)for(const w of home.floors[f].walls.values())for(const [s,x,z] of [['a',w.d?w.x-1:w.x,w.d?w.z:w.z-1],['b',w.x,w.z]])if(areas[f].at(x+.5,z+.5)===room)w[s]=r.ids[0];
  if(r.is==='floor')for(const q of home.floors)for(const t of q.tiles.values())t.id=r.ids[0]
 }
 const windows=home.floors.flatMap((q,f)=>[...q.walls.values()].filter(w=>w.o&&!openings[w.o].door).map(w=>({f,x:w.d?w.x:w.x+.5,z:w.d?w.z+.5:w.z,d:w.d})));
 const banned=rule('none')?.n===0?rule('none').kinds:[];
 const stock=Object.keys(items).filter(id=>lent(job,id)&&!items[id].tags.some(t=>banned.includes(t))&&id!=='stairs'),fits=(test)=>stock.filter(id=>test(items[id]));
 const tight=rule('open')||rule('cost')||rule('most');
 const size=q=>q.w*q.d,taste=q=>(q.style===job.like?2:0)+(rule('cost')?-q.price/90:0)+(tight&&q.kind==='f'?-size(q)*.9:0)+(rule('cosy')?q.comfort/30:0);
 // Of a few pieces at random, the one that suits the guest best.
 const choose=list=>{let best=null,top=-1e9;const used=new Set(home.items.map(i=>i.id));for(let i=0;i<7;i++){const id=some(list);if(!id)continue;const v=taste(items[id])+(used.has(id)?-1.6:0)+rnd();if(v>top){top=v;best=id}}return best};
 const cellIn=room=>{const c=some((room||some(inside)).cells);return {f:(room||{f:0}).f,x:c[0]+.5,z:c[1]+.5}};
 const anywhere=()=>{const room=some(inside);return cellIn(room)};
 const yard=()=>{for(let i=0;i<60;i++){const x=Math.floor(rnd()*lot.w)-lot.w/2+.5,z=Math.floor(rnd()*lot.d)-lot.d/2+.5;if(!areas[0].at(x,z)?.inside)return {f:0,x,z}}return anywhere()};
 const flat=it=>['f'].includes(items[it.id].kind);
 function put(id,{f,x,z,y},exact){
  if(!id)return null;
  const q=items[id],it=addItem(home,id,{f,x,z}),lost=()=>{home.items=home.items.filter(o=>o!==it);return null};
  if(q.kind==='w'){if(!openWall(home,it,x,z,()=>true))return lost()}
  else if(q.kind==='t'){if(y!==undefined)it.y=y;else if(!openTop(home,it,x,z))return lost()}
  else if(exact){it.x=x;it.z=z}
  else openSpot(home,it,x,z,level);
  if(q.kind==='c')onCeiling(it);
  if(trouble(home,it,level)||headOf(it)>2.7&&areas[f].at(it.x,it.z)?.inside)return lost();
  if(flat(it)){const p=footprint(it,-.02),me=areas[f].at(it.x,it.z);if(home.items.some(o=>{if(o===it||o.f!==f||!flat(o))return false;const n=footprint(o,-.02);return Math.abs(o.x-it.x)<n.half+p.half&&Math.abs(o.z-it.z)<n.deep+p.deep})||[[-1,-1],[1,-1],[-1,1],[1,1]].some(([a,b])=>areas[f].at(it.x+a*p.half*.98,it.z+b*p.deep*.98)!==me))return lost()}
  return it
 }
 // Small things need a table or a shelf nearby.
 const small=(id,at)=>items[id]?.kind!=='t'?put(id,at):put(id,at)||(put(choose(fits(q=>q.top&&q.kind==='f'&&size(q)<1.6)),at),put(id,at));
 const score=mark=>mark.needs.reduce((n,q)=>n+q.want-q.have,0)+Math.max(0,mark.like.want-mark.like.have)*.8+Math.max(0,mark.many.want-mark.many.have)*.8+Math.max(0,home.items.length-limit)*3+
  mark.rules.reduce((n,q)=>n+(q.ok?0:Math.abs(q.want-q.have)/({cost:150,cosy:45,open:3,bright:5,paper:5,floor:5}[q.rule.is]||1)*(q.rule.is==='rooms'?1.5:1)),0);
 const roomNeeds={0:['bed','store','light'],1:['sofa','table','light'],2:['cook','sink','fridge'],3:['table','seat','food'],4:['bath','toilet','sink'],5:['table','seat','book'],6:['music','seat','rug'],7:['play','screen','rug']};
 const plan=new Map();
 if(rule('rooms')){
  // Bedrooms go upstairs when the guest asks for it.
  const up=rule('up'),free=inside.filter(q=>q.cells.length>5).sort((a,b)=>a.cells.length-b.cells.length),list=[...rule('rooms').list].sort((a,b)=>(a===0)-(b===0)?(a===0?-1:1):0);
  for(const k of list){const i=free.findIndex(q=>k===0&&up?q.f>0:up?q.f===0||!free.some(p=>p.f===0):true);plan.set(free.splice(Math.max(0,i),1)[0],k)}
 }
 const moves={
  need(q){
   const list=fits(i=>i.tags.includes(q.kind));if(!list.length)return;
   const outside=rule('out')?.kind===q.kind,home1=[...plan].filter(([,k])=>roomNeeds[k].includes(q.kind)).map(([r])=>r),up=rule('up')?.kind===q.kind;
   small(choose(list),outside&&rnd()<.7?yard():up?cellIn(some(inside.filter(r=>r.f))):home1.length&&rnd()<.6?cellIn(some(home1)):anywhere())
  },
  like(){small(choose(fits(i=>i.style===job.like)),rnd()<.12?yard():anywhere())},
  many(){const used=new Set(home.items.map(i=>i.id));small(choose(fits(i=>!used.has(i.id)&&(!tight||i.kind!=='f'||size(i)<.6))),rnd()<.15?yard():anywhere())},
  top(r){const t=home.items.filter(o=>items[o.id].top),at=some(t);if(at&&rnd()<.8)put(choose(fits(i=>i.kind==='t'&&i.tags.includes(r.kind))),{f:at.f,x:at.x,z:at.z});else put(choose(fits(i=>i.top&&i.kind==='f')),anywhere())},
  wall(){put(choose(fits(i=>i.kind==='w')),anywhere())},
  near(r){const t=some(home.items.filter(o=>items[o.id].tags.includes(r.to)));if(!t){put(choose(fits(i=>i.tags.includes(r.to)&&i.kind==='f')),anywhere());return}const a=rnd()*6.3,p=footprint(t);put(choose(fits(i=>i.tags.includes(r.kind)&&size(i)<1.2)),{f:t.f,x:t.x+Math.sin(a)*(p.half+.5),z:t.z+Math.cos(a)*(p.deep+.5)})},
  view(r){const w=some(windows),s=rnd()<.5?-.7:.7;put(choose(fits(i=>i.tags.includes(r.kind)&&size(i)<1.3)),{f:w.f,x:w.x+(w.d?s:0),z:w.z+(w.d?0:s)})},
  sides(r){
   const t=some(home.items.filter(o=>items[o.id].tags.includes(r.kind)&&items[o.id].kind==='f'));if(!t)return;
   const p=footprint(t),lamps=fits(i=>i.tags.includes(r.to)&&i.kind==='f'&&i.w<.6&&i.h<2.4);for(const s of [-1,1]){const l=choose(lamps),off=p.w+items[l].w/2+.08,x=t.x+Math.cos(p.a)*off*s,z=t.z-Math.sin(p.a)*off*s;put(l,{f:t.f,x,z},true)}
  },
  out(r){put(choose(fits(i=>i.tags.includes(r.kind)&&i.kind==='f')),yard())},
  // The hole of new stairs takes away the floor under what stood there.
  up(r){if(!home.items.some(i=>i.id==='stairs')){put('stairs',cellIn(some(inside.filter(q=>!q.f&&!plan.has(q))||inside)));home.items=home.items.filter(o=>!trouble(home,o,level))}put(choose(fits(i=>i.tags.includes(r.kind))),cellIn(some(inside.filter(q=>q.f))))},
  bright(){const at=anywhere();put(choose(fits(i=>i.tags.includes('light')&&(i.kind==='c'||i.kind==='f'&&size(i)<.4))),at)},
  rooms(){const [room,k]=some([...plan]),has=new Set(home.items.filter(o=>o.f===room.f&&areas[o.f].at(o.x,o.z)===room.r).flatMap(o=>items[o.id].tags)),want=roomNeeds[k].find(t=>!has.has(t));if(want)small(choose(fits(i=>i.tags.includes(want)&&(size(i)<3||want==='bed'))),cellIn(room))},
  hues(){const it=some(home.items.filter(i=>hasTint(i.id)));if(it)it.c=Math.floor(rnd()*15)+1},
  tint(r){const it=some(home.items.filter(i=>hasTint(i.id)&&!r.ids.includes(i.c%16)));if(it)it.c=some(r.ids);else moves.many()},
  cosy(){const used=new Set(home.items.map(i=>i.id));small(choose(fits(i=>!used.has(i.id)&&i.comfort>16)),rnd()<.35?yard():anywhere())},
  mix(r){const n={};for(const it of home.items)n[items[it.id].style]=(n[items[it.id].style]||0)+1;const s=some(Object.keys(n).filter(k=>n[k]<r.each).sort((a,b)=>n[b]-n[a]).slice(0,3)),used=new Set(home.items.map(i=>i.id));put(choose(fits(i=>i.style===s&&!used.has(i.id)&&(i.kind!=='f'||size(i)<1))),anywhere())},
  same(){const n={};for(const i of home.items)n[i.id]=(n[i.id]||0)+1;const it=some(home.items.filter(i=>n[i.id]===Math.max(...Object.values(n))));home.items=home.items.filter(o=>o!==it)},
  drop(){const it=some(home.items);home.items=home.items.filter(o=>o!==it&&!(items[it.id].top&&o.y>.2&&items[o.id].kind==='t'&&Math.hypot(o.x-it.x,o.z-it.z)<1.4))}
 };
 let mark=judge(job,home),now=score(mark),n=0;
 for(;n<tries&&(mark.stars<3||home.items.length>limit);n++){
  const open=[...mark.needs.filter(q=>q.have<q.want).map(q=>()=>moves.need(q)),...mark.rules.filter(q=>!q.ok).map(q=>()=>(q.under&&q.rule.is!=='same'||q.rule.is==='open'?moves.drop:moves[q.rule.is])(q.rule)),...mark.like.have<mark.like.want?[moves.like]:[],...mark.many.have<mark.many.want?[moves.many]:[]];
  if(home.items.length>=limit||rnd()<.07)open.push(moves.drop);
  const before=home.items.map(i=>({...i}));some(open)();if(home.items.length>=limit&&rnd()<.6)moves.drop();
  const next=judge(job,home),value=score(next);
  if(value<=now+(rnd()<.12?.9:0)){mark=next;now=value}else home.items=before
 }
 return {home,mark,tries:n}
}
