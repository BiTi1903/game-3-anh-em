import {create,pack,tick,place,boost,callPet,refuse,choose,whack,rating} from '../public/guard-rules.js';
import {plants,starPower,perWorld,levelMode,trek} from '../public/guard-data.js';
import {dailyPlan,trekPlan,trekGifts} from '../public/guard-progress.js';
// A plain player: sunflowers first, then shooters where the danger is, walls in
// front and an apple for a crowd. It proves that a level can be won, was used to
// balance all of them, and answers "Cho máy chơi thử" on the admin page. It is
// far from the best way to play.
// `reflex` and `tap` are the seconds between two moves, a number or a function
// that gives the next pause. `style` moves the marks this player goes by, and
// `slip` returns a bed for the moves this player makes without looking.
export function defend(g,{reflex=.7,tap=.42,style,slip=()=>-1,until=()=>false}={}){
 g.state='playing';let t=0;const next=v=>typeof v==='function'?v():v;
 while(['playing','choosing'].includes(g.state)&&g.time<1500&&!until(g)){
  if(g.state==='choosing'){choose(g,0);continue}
  tick(g,1/30);g.events.length=0;
  if((t-=1/30)>0)continue;
  t=next(g.mode==='whack'?tap:reflex);
  const cell=g.mode==='whack'?-1:slip();
  if(cell<0)think(g,style);else place(g,cell,cell%(g.cards.length||1))
 }
 return g
}
const order=[8,2,0,7,12,10,5,1,4,3,14,6,11,9,13],early=[8,0,2,7,10,1,12,5,4,3,14,6,11,9,13];
// The team a player has by then. A hard level opens later than its number says,
// so `known` is how many levels were won.
export function usualTeam(level,known=level){
 const open=(known>26?order:early).filter(id=>plants[id].after<known),mode=levelMode(level);
 return mode==='cart'?open.filter(id=>id!==8&&id!==13):open.filter(id=>mode!=='stock'||plants[id].kind!=='sun').slice(0,known<9?6:known<25?7:8)
}
// One match, with plants improved as far as `rank` unless `levels` says more.
export function attempt(level,{rank=1,hard=false,kit=[],shapes=[],team=usualTeam(level),levels=Array(plants.length).fill(rank),pet={id:1,kind:'cook',power:1+level/100},...player}={}){
 const g=defend(create({level,team,hard,kit,shapes,levels,pet}),player);
 return {won:g.state==='won',stars:rating(g),time:g.time,wave:g.wave,waves:g.waves,lost:g.lostPlants,guards:g.guards.filter(Boolean).length,boss:g.boss?g.boss.hp/g.boss.max:0}
}
// A whole expedition. Returns how many legs were won.
export function journey(seed,{rank=1,wins=80}={}){
 const team=order.filter(id=>plants[id].after<wins).slice(0,7),levels=Array(plants.length).fill(rank);let carry,gift;
 for(let leg=0;leg<trek.legs;leg++){
  const g=create({...trekPlan(seed,leg,Math.floor(wins/perWorld)),team,levels,pet:{id:1,kind:'cook',power:1.3},carry});
  if(gift){g.picks=[gift];choose(g,0)}
  defend(g);
  if(g.state!=='won')return leg;
  carry=pack(g);[gift]=trekGifts(g)
 }
 return trek.legs
}
export function today(date){
 const {ranks,kind,...plan}=dailyPlan(date);
 return defend(create({...plan,levels:ranks,pet:{id:1,kind,power:1}}))
}
// Ranks a player has usually bought when they reach a level.
export const usualRank=level=>1+Math.floor(level/perWorld*.75);
function think(g,{suns:most=9,crowd=650,alarm=200}={}){
 if(g.mode==='whack'){const o=g.pops.filter(o=>!o.friend&&!o.hit&&o.span-o.life>.35).sort((a,b)=>a.life-b.life)[0];if(o)whack(g,o.cell);return}
 if(!g.charge)callPet(g);
 const threat=Array.from({length:5},(_,r)=>g.foes.filter(e=>(e.boss?Math.abs(e.row-r)<2:e.row===r)).reduce((n,e)=>n+(e.boss?150:(e.hp+e.armor+e.shield)*(9-e.x)/6),0));
 const pow=Array.from({length:5},(_,r)=>g.grid.filter(p=>p&&p.row===r&&plants[p.type]?.dmg&&p.kind!=='heal').reduce((n,p)=>n+plants[p.type].cost*starPower[p.star],0));
 const has=k=>g.cards.findIndex(c=>plants[c.id].kind===k&&c.cool<=0&&(g.cart||g.sun>=plants[c.id].cost));
 const lanes=g.lanes.toSorted((a,b)=>(threat[b]+200)/(pow[b]+50)-(threat[a]+200)/(pow[a]+50));
 if(g.mode==='roll'){const r=lanes.find(r=>g.foes.some(e=>e.row===r))??lanes[0];if(g.foes.length)place(g,r*8,0);return}
 if(g.stars){const p=g.grid.filter(p=>p&&p.rapid<=0&&['shot','frost','corn','homing','bounce','fire','beam','lob'].includes(p.kind)&&threat[p.row]>500).sort((a,b)=>b.star-a.star)[0];if(p)boost(g,p.row*8+p.col)}
 const b=has('bomb');
 if(b>=0){const e=g.foes.filter(e=>e.x<4.5||g.cart).map(e=>({e,n:g.foes.filter(q=>Math.abs(q.row-e.row)<=1&&Math.abs(q.x-e.x)<1.5).reduce((n,q)=>n+q.hp+q.armor+q.shield,0)})).sort((a,b)=>b.n-a.n)[0];
  if(e&&e.n>crowd){for(const d of [0,-1,1]){if(place(g,Math.round(e.e.row)*8+Math.max(0,Math.min(7,Math.floor(e.e.x)+d)),b))return}}}
 const suns=g.grid.filter(p=>p?.kind==='sun').reduce((n,p)=>n+p.star,0);
 const s=has('sun');
 const danger=lanes.some(r=>threat[r]>150&&pow[r]<100);
 if(s>=0&&suns<most&&!danger&&g.mode!=='stock'){for(const c of [0,1])for(const r of [2,1,3,0,4])if(g.lanes.includes(r)&&place(g,r*8+c,s))return;}
 const w=has('wall');
 if(w>=0)for(const r of lanes)if(pow[r]>=100&&threat[r]>alarm){for(const c of [5,4,6])if(!refuse(g,r*8+c,w)){const p=g.grid[r*8+c];if((!p&&!g.grid.some(q=>q?.kind==='wall'&&q.row===r))||p&&p.hp<p.max*.4){place(g,r*8+c,w);return}}}
 const ready=g.cards.map((c,i)=>({c,i})).filter(({c})=>['shot','frost','corn','homing','bounce','fire','beam','lob','thorn','gust','sleep','heal'].includes(plants[c.id].kind));
 if(!ready.length)return;
 const count=t=>g.grid.filter(p=>p?.type===t).length;
 ready.sort((a,b)=>plants[b.c.id].cost-count(b.c.id)*45-(plants[a.c.id].cost-count(a.c.id)*45));
 for(const r of lanes)for(const {c,i} of ready){
  if(c.cool>0||!g.cart&&g.sun<plants[c.id].cost)continue;
  const k=plants[c.id].kind;
  if(!(g.cart||pow[r]<1400))continue;
  if(['heal','gust','sleep'].includes(k)&&count(c.id)>=2&&!g.cart)continue;
  const cs=k==='fire'?[4,3,5]:k==='thorn'?[6,5]:k==='heal'||k==='gust'?[3,4]:[2,1,3,4,0];
  for(const col of cs)if(place(g,r*8+col,i))return
 }
}
