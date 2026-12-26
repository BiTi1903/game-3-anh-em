import {items,jobs,walls,floors,openings,kinds,styles,rooms as roomKinds,cosy,nestPay,tintNames} from './nest-data.js?v=dd851ab2fa81';
import {draft,decode,roomsOf,sidesOf,lotOf,covers,footprint,isDoor} from './nest-rules.js?v=dd851ab2fa81';
import {everyday,ranks,orderOpen,reach} from './nest-vip.js?v=dd851ab2fa81';
import {placeOf} from './nest-ladder.js?v=dd851ab2fa81';
import {money} from './format.js?v=dd851ab2fa81';
// How a guest judges a room, and which guests are waiting. The list of orders is
// in nest-data.js and nest-vip.js. Nothing here touches the page.

export const levelOf=job=>job.level||1;
export const limitOf=job=>job.limit||(job.plan?80:60);
// Guests lend everything from the shop, and the rare pieces of the style they love.
export const lent=(job,id)=>!placeOf(id)||items[id].style===job.like;
// The home a guest hands over, before any furniture.
export function jobRoom(job){
 if(job.plan)return draft(q=>{job.plan(q);q.home.ground=job.ground;q.home.roof=[...job.roof]});
 const [w,d]=job.size,x=-Math.floor(w/2),z=-Math.floor(d/2);
 return draft(q=>{q.room(x,z,x+w,z+d,2,0,0);q.open(x+Math.floor(w/2),z+d,0,1);q.open(x+Math.floor(w/3),z,0,7);if(w>5)q.open(x+w-2,z,0,7);q.open(x,z+Math.floor(d/2),1,7)})
}

// ---- The special wishes of a hard order ---------------------------------------
const low=t=>t[0].toLowerCase()+t.slice(1);
const has=(it,kind)=>items[it.id].tags.includes(kind);
const names=(list,ids)=>[...new Set(ids.map(i=>low(list[i].name)))].join(' hoặc ');
const share=(n,of)=>of?Math.floor(n/of*100):0;
// What several rules ask about the same home is worked out once.
function survey(job,home){
 const lot=lotOf(levelOf(job)),area=[],memo={};
 for(let f=0;f<lot.floors;f++)area[f]=roomsOf(home,f,lot);
 const roomAt=it=>{const r=area[it.f]?.at(it.x,it.z);return r?.inside?r:null},once=(key,fn)=>memo[key]??(memo[key]=fn());
 return {home,lot,area,roomAt,
  count:kind=>home.items.filter(it=>has(it,kind)),
  // Every square of floor inside a closed room.
  cells:()=>once('cells',()=>area.flatMap((a,f)=>a.list.filter(r=>r.inside).flatMap(r=>r.cells.filter(([x,z])=>home.floors[f].tiles.has((x+40)*100+z+40)).map(([x,z])=>({f,x,z,room:r}))))),
  sides:()=>once('sides',()=>area.flatMap((a,f)=>a.list.filter(r=>r.inside).flatMap(r=>[...sidesOf(home,f,r)].map(([w,s])=>w[s])))),
  windows:()=>once('windows',()=>area.map((_,f)=>[...home.floors[f].walls.values()].filter(w=>w.o&&!openings[w.o].door)))
 }
}
// Rooms with a door that hold what each kind needs, one room for one kind.
function matched(s,list){
 const found=s.area.flatMap((a,f)=>a.list.filter(r=>r.inside&&[...sidesOf(s.home,f,r)].some(([w])=>isDoor(w)))),tags=new Map(found.map(r=>[r,new Set()]));
 for(const it of s.home.items){const r=s.roomAt(it);if(tags.has(r))for(const t of items[it.id].tags)tags.get(r).add(t)}
 const fits=list.map(k=>found.map((r,i)=>i).filter(i=>roomKinds[k].needs.every(t=>tags.get(found[i]).has(t)))),taken=new Map();
 const place=(k,seen)=>fits[k].some(i=>{if(seen.has(i))return false;seen.add(i);if(!taken.has(i)||place(taken.get(i),seen)){taken.set(i,k);return true}return false});
 return list.filter((_,k)=>place(k,new Set())).length
}
function openFloor(s){
 const cells=s.cells(),big=s.home.items.filter(it=>items[it.id].kind==='f'&&it.y<.3);let free=0;
 for(const c of cells){const near=big.filter(it=>it.f===c.f&&Math.abs(it.x-c.x)<4&&Math.abs(it.z-c.z)<4);for(const a of [.25,.75])for(const b of [.25,.75])if(!near.some(it=>covers(it,c.x+a,c.z+b)))free++}
 return share(free,cells.length*4)
}
function lit(s){
 const cells=s.cells(),lamps=s.home.items.filter(it=>has(it,'light')&&!it.off).map(it=>({it,room:s.roomAt(it)}));
 return share(cells.filter(c=>lamps.some(l=>l.room===c.room&&Math.hypot(l.it.x-c.x-.5,l.it.z-c.z-.5)<=reach.light)).length,cells.length)
}
// Is there a `to` on the left and on the right of this piece?
function flanked(s,it,to){
 const {w,d,a}=footprint(it),c=Math.cos(a),n=Math.sin(a),side={};
 for(const o of s.home.items)if(o!==it&&o.f===it.f&&has(o,to)&&s.roomAt(o)===s.roomAt(it)){
  const dx=o.x-it.x,dz=o.z-it.z,u=dx*c-dz*n,v=dx*n+dz*c;
  if(Math.abs(u)>w*.8&&Math.abs(u)<w+1&&Math.abs(v)<d+.4)side[Math.sign(u)]=1
 }
 return side[1]&&side[-1]
}
const kindList=list=>list.map(k=>kinds[k]).join(', ');
const roomList=list=>{const n={};for(const k of list)n[k]=(n[k]||0)+1;return Object.entries(n).map(([k,v])=>v+' '+low(roomKinds[k].name)).join(', ')};
// say: the wish in full. chip: its short name in the row above the room.
// have: what the room reaches. `under` marks a limit, `unit` what is counted.
export const wishes={
 cost:{under:1,unit:'vàng',say:r=>'Tổng giá đồ không quá '+money(r.n)+' vàng',chip:()=>'Giá',have:(r,s)=>s.home.items.reduce((n,it)=>n+items[it.id].price,0)},
 most:{under:1,say:r=>'Không đặt quá '+r.n+' món đồ',chip:()=>'Số món',have:(r,s)=>s.home.items.length},
 same:{under:1,say:r=>'Không món nào xuất hiện quá '+r.n+' lần',chip:()=>'Trùng nhau',have:(r,s)=>{const n={};let top=0;for(const it of s.home.items)top=Math.max(top,n[it.id]=(n[it.id]||0)+1);return top}},
 none:{under:1,say:r=>'Không đặt '+kindList(r.kinds)+(r.n?' quá '+r.n+' món':''),chip:r=>'Không '+kindList(r.kinds),have:(r,s)=>s.home.items.filter(it=>r.kinds.some(k=>has(it,k))).length},
 top:{say:r=>'Bày '+r.n+' '+kinds[r.kind]+' lên mặt bàn, mặt kệ',chip:r=>kinds[r.kind]+' trên bàn',have:(r,s)=>s.count(r.kind).filter(it=>items[it.id].kind==='t'&&it.y>.25).length},
 wall:{say:r=>'Treo '+r.n+' món lên tường',chip:()=>'Treo tường',have:(r,s)=>s.home.items.filter(it=>items[it.id].kind==='w').length},
 near:{say:r=>'Đặt '+r.n+' '+kinds[r.kind]+' sát bên '+kinds[r.to],chip:r=>kinds[r.kind]+' gần '+kinds[r.to],have:(r,s)=>s.count(r.kind).filter(it=>{const p=footprint(it);return s.count(r.to).some(o=>o!==it&&o.f===it.f&&s.roomAt(o)===s.roomAt(it)&&covers(o,it.x,it.z,reach.near+Math.min(p.w,p.d)))}).length},
 view:{say:r=>'Đặt '+r.n+' '+kinds[r.kind]+' cạnh cửa sổ',chip:r=>kinds[r.kind]+' cạnh cửa sổ',have:(r,s)=>s.count(r.kind).filter(it=>s.roomAt(it)&&s.windows()[it.f]?.some(w=>Math.hypot(it.x-(w.d?w.x:w.x+.5),it.z-(w.d?w.z+.5:w.z))<=reach.view)).length},
 sides:{say:r=>r.n+' '+kinds[r.kind]+' có '+kinds[r.to]+' ở cả hai bên',chip:r=>kinds[r.to]+' hai bên '+kinds[r.kind],have:(r,s)=>s.count(r.kind).filter(it=>flanked(s,it,r.to)).length},
 out:{say:r=>'Trồng '+r.n+' '+kinds[r.kind]+' ngoài sân',chip:r=>kinds[r.kind]+' ngoài sân',have:(r,s)=>s.count(r.kind).filter(it=>!it.f&&!s.roomAt(it)).length},
 up:{say:r=>'Đặt '+r.n+' '+kinds[r.kind]+' ở tầng trên, có cầu thang lên',chip:r=>kinds[r.kind]+' tầng trên',have:(r,s)=>s.home.items.some(it=>it.id==='stairs')?s.count(r.kind).filter(it=>it.f>0&&s.roomAt(it)).length:0},
 open:{unit:'%',say:r=>'Chừa trống '+r.n+'% sàn trong nhà',chip:()=>'Sàn trống',have:(r,s)=>openFloor(s)},
 bright:{unit:'%',say:r=>'Đèn chiếu tới '+r.n+'% sàn trong nhà',chip:()=>'Đủ sáng',have:(r,s)=>lit(s)},
 paper:{unit:'%',say:r=>'Dán giấy '+names(walls,r.ids)+' lên '+r.n+'% tường trong nhà',chip:r=>'Tường '+names(walls,r.ids.slice(0,1)),have:(r,s)=>{const all=s.sides();return share(all.filter(id=>r.ids.includes(id)).length,all.length)}},
 floor:{unit:'%',say:r=>'Lát '+names(floors,r.ids)+' lên '+r.n+'% sàn trong nhà',chip:r=>'Sàn '+names(floors,r.ids.slice(0,1)),have:(r,s)=>{const all=s.cells();return share(all.filter(c=>r.ids.includes(s.home.floors[c.f].tiles.get((c.x+40)*100+c.z+40).id)).length,all.length)}},
 rooms:{say:r=>'Đủ '+roomList(r.list)+', mỗi phòng có tường kín và cửa riêng',chip:()=>'Phòng riêng',have:(r,s)=>matched(s,r.list)},
 hues:{say:r=>'Sơn đồ đạc đủ '+r.n+' màu khác nhau',chip:()=>'Màu sơn',have:(r,s)=>new Set(s.home.items.map(it=>it.c%16).filter(Boolean)).size},
 tint:{say:r=>'Sơn '+r.n+' món màu '+r.name,chip:r=>'Màu '+low(tintNames[r.ids.at(-1)]),have:(r,s)=>s.home.items.filter(it=>r.ids.includes(it.c%16)).length},
 cosy:{unit:'điểm',say:r=>'Đạt '+money(r.n)+' điểm ấm cúng',chip:()=>'Ấm cúng',have:(r,s)=>{const seen={};let n=0;for(const it of s.home.items){n+=items[it.id].comfort*(seen[it.id]?cosy.repeat/100:1);seen[it.id]=1}return Math.round(n)}},
 mix:{say:r=>'Có '+r.n+' phong cách, mỗi phong cách từ '+r.each+' món',chip:()=>'Phong cách',have:(r,s)=>{const n={};for(const it of s.home.items){const k=items[it.id].style;n[k]=(n[k]||0)+1}return Object.keys(styles).filter(k=>n[k]>=r.each).length}}
};

// Where a needed piece counts. An everyday guest has one room: only what stands
// in it counts, unless they ask for a yard. A hard guest has a whole home: what
// belongs in a house counts indoors, while plants, lamps and seats may stand in
// the garden.
export const indoor=new Set(['bed','sofa','cook','sink','fridge','bath','toilet','mirror','screen','store','book','music']);
export const inRoom=(job,kind)=>job.plan?indoor.has(kind):!job.yard;
// What the guest sees: everything they need, their wishes, and two more stars.
// `away` counts pieces that would do if they stood in a room.
export function judge(job,home){
 const count={},away={},ids=new Set(),{loved,variety}=job,s=survey(job,home);let like=0;
 for(const it of home.items){
  const q=items[it.id],inside=!!s.roomAt(it);
  if(inside||job.plan||job.yard){ids.add(it.id);if(q.style===job.like)like++}
  for(const t of q.tags){const at=inside||!inRoom(job,t)?count:away;at[t]=(at[t]||0)+1}
 }
 const needs=Object.entries(job.needs).map(([kind,n])=>{const have=Math.min(n,count[kind]||0);return {kind,want:n,have,away:Math.min(n-have,away[kind]||0)}});
 const rules=(job.rules||[]).map(r=>{const q=wishes[r.is],have=q.have(r,s);return {rule:r,under:!!q.under,want:r.n,have,ok:q.under?have<=r.n:have>=r.n}});
 const out={needs,rules,like:{have:like,want:loved},many:{have:ids.size,want:variety}};
 out.done=needs.every(n=>n.have>=n.want)&&rules.every(r=>r.ok);
 out.stars=out.done?1+Number(out.like.have>=out.like.want)+Number(out.many.have>=out.many.want):0;
 return out
}

// ---- Who is waiting ------------------------------------------------------------
export const isVip=i=>i>=everyday;
// Everyday guests: three more than the player has helped.
export const openJobs=state=>Math.min(everyday,Object.keys(state.jobs).filter(k=>k<=everyday).length+3);
export const jobReady=(state,i)=>isVip(i)?orderOpen(i+1,state.level,state.jobs):i<openJobs(state);
export const newJobs=state=>jobs.map((_,i)=>i).filter(i=>!state.jobs[i+1]&&jobReady(state,i));
// One everyday guest a day comes back and pays again.
export const jobOfDay=(state,date)=>{
 const done=jobs.map((_,i)=>i).filter(i=>i<everyday&&state.jobs[i+1]);
 if(!done.length)return -1;
 return done[[...date].reduce((n,c)=>(n*31+c.charCodeAt(0))%99991,7)%done.length]
};
export function payOf(job){
 const r=ranks[job.rank];
 return r?{xp:r.xp,gold:r.gold,starXp:r.starXp,starGold:r.starGold}:{xp:nestPay.job,gold:nestPay.jobGold,starXp:nestPay.star,starGold:nestPay.starGold}
}

// ---- Rooms left half done --------------------------------------------------------
// A hard order can take days, so its room waits in the player's save, one for
// each guest and at most six.
const most=6;
const kept=user=>Array.isArray(user.nestDrafts)?user.nestDrafts:[];
export function keepDraft(user,i,plan){user.nestDrafts=[{i,plan},...kept(user).filter(d=>d.i!==i)].slice(0,most)}
export function forgetDraft(user,i){if(hasDraft(user,i))user.nestDrafts=kept(user).filter(d=>d.i!==i)}
export function findDraft(user,i,job){const d=kept(user).find(d=>d.i===i);return d?decode(d.plan,{level:levelOf(job)}):null}
export const hasDraft=(user,i)=>kept(user).some(d=>d.i===i);

// These rooms used to stay on the device, under the id of a profile or, before
// 24 December 2026, under the name its player had then. `who` is {id,name}. Those
// of this player move to the save, and leave the device once `save` took them.
const shelf='anh3.nest.orders.v1';
export function adoptDrafts(user,who,save){
 let all;
 try{all=JSON.parse(localStorage.getItem(shelf))}catch{}
 if(!Array.isArray(all))return;
 const mine=d=>d&&typeof d==='object'&&(d.id===undefined?d.who===who.name:d.id===who.id);
 const found=all.filter(mine),fresh=found.filter(d=>!hasDraft(user,d.i));
 if(!found.length)return;
 if(fresh.length)user.nestDrafts=[...kept(user),...fresh.map(({i,plan})=>({i,plan}))].slice(0,most);
 if(save()===false)return;
 try{localStorage.setItem(shelf,JSON.stringify(all.filter(d=>!mine(d))))}catch{}
}
