import {openSky} from './nest-weather.js?v=4ccb618202d2';
import {allowed,isShare,mostAllowed,shareOf} from './nest-share.js?v=4ccb618202d2';
import {galas,paidGala,standAt} from './nest-galas.js?v=4ccb618202d2';
import {glassWall,isStair,bridges,portals,items,walls,floors,roofs,roofColors,openings,grounds,skins,squares,levels,jobs,shine,moving,cosy,rooms as roomKinds,rails} from './nest-data.js?v=4ccb618202d2';
import {vipAllowed} from './nest-vip.js?v=4ccb618202d2';
import {fairLadder,isPrize} from './nest-ladder.js?v=4ccb618202d2';
import {findsOf,validFinds} from './nest-finds.js?v=4ccb618202d2';
import {manors,isManor,renewals,laterFor} from './nest-manors.js?v=4ccb618202d2';
import {isSong} from './nest-songs.js?v=4ccb618202d2';
import {areasOf,decodePath,laneGift,pathAt,paths} from './nest-paths.js?v=4ccb618202d2';
import {cell,edge,int,lotOf,emptyHome,addItem,setWall,setTile,encode,draft,placed,freeSkin,usedIn,bySquare,counted,frontOf} from './nest-plan.js?v=4ccb618202d2';
export {cell,edge,lotOf,emptyHome,addItem,setWall,setTile,encode,draft,placed,freeSkin,usedIn,bySquare,counted} from './nest-plan.js?v=4ccb618202d2';
// The rules of Tổ Ấm without any drawing: the plan of a home, what the player
// owns and how cosy a home is. The server uses validNest, so nothing here may
// touch the page. How a guest judges a room is in nest-orders.js.
//
// A plan is measured in metres from the middle of the land, so buying more land
// never moves what already stands there. A wall fills one side of a square:
// d 0 runs along x, d 1 along z. Side a looks towards the smaller coordinate.
export const storey=2.8,wallHigh=2.7,thick=.12;
// How far a player may go who places things freely: sizes in percent, metres above
// the floor, and degrees to either side.
export const most={small:30,big:300,high:8,lean:90};
const num=(v,a,b,other=0)=>typeof v==='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):other;
// A visit shows what is built, independent of what the visitor has unlocked.
export const builtFloors=(home,level)=>home.floors.slice(0,lotOf(level).floors).flatMap((q,f)=>!f||q.tiles.size||q.walls.size?[f]:[]);
// How many floors stand, from the ground to the highest one with anything on it.
export const risen=(home,level)=>(builtFloors(home,level).at(-1)??0)+1;
// The level above the last storey takes a terrace and no rooms.
export const deckOnly=(level,f)=>f>=lotOf(level).full;
export const shortFloor=(level,f)=>deckOnly(level,f)?'sân thượng':'T'+(f+1);
// A floor under the open sky: squares to stand on and no wall around them.
export const isDeck=(home,level,f)=>f>0&&(deckOnly(level,f)||home.floors[f].tiles.size>0&&!home.floors[f].walls.size&&!home.floors[f+1]?.tiles.size);
export const inLot=(lot,x,z)=>x>=-lot.w/2&&x<lot.w/2&&z>=-lot.d/2&&z<lot.d/2;

// A stored finish belongs to one physical copy. Ownership and prices still
// come exclusively from own. The most recently stored copy comes out first.
export function storePieces(home,list){
 const lost=new Set(list);
 for(const it of list){
  if(it.c||it.s!==100||it.t||it.r||it.off)home.stored.push({id:it.id,c:it.c,s:it.s,t:it.t||0,r:it.r,off:it.off||0})
 }
 home.items=home.items.filter(it=>!lost.has(it))
}
export function fromStore(home,it){
 const i=home.stored.findLastIndex(o=>o.id===it.id);
 if(i<0)return;
 const saved=home.stored[i];Object.assign(it,saved);
 // Only consume after placement succeeds.
 return ()=>home.stored.splice(i,1)
}
// Read any stored plan, however old or damaged. Things outside the land, on a
// floor that is not there yet, or that nobody owns are left out. With `paid`, the
// finishes a player owns, a floor that was never bought becomes plain wood. With
// `counts`, how many doors, tiles and papers of a kind they own, one too many
// becomes a plain one.
export function decode(plan,{level=levels.length,own,paid,counts}={}){
 const home=emptyHome(),lot=lotOf(level),left=own&&{...own},laid=id=>!paid||hasSkin({skins:paid},'f'+id)?within('f',id):0,spare={...counts},within=(k,id)=>spare[k+id]===undefined||spare[k+id]-->0?id:0,
  fitted=o=>!counts||!counted('o'+o)||spare['o'+o]-->0?o:openings.findIndex(q=>q&&!q.price&&!q.door===!openings[o].door);
 home.level=level;
 for(const [f,q] of (Array.isArray(plan?.f)?plan.f:[]).entries()){
  if(f>=lot.floors)break;
  const w=Array.isArray(q?.w)?q.w:[],t=Array.isArray(q?.t)?q.t:[];
  for(let i=0;i+5<w.length;i+=6){
   const [x,z,d,a,b,o]=w.slice(i,i+6);
   if(![x,z].every(Number.isInteger)||d!==0&&d!==1||Math.abs(x)>lot.w/2||Math.abs(z)>lot.d/2||(d?z>=lot.d/2:x>=lot.w/2))continue;
   const front=within('w',int(a,0,walls.length-1));
   setWall(home,f,x,z,d,{a:front,b:a===b&&glassWall(a)?front:within('w',int(b,0,walls.length-1)),o:fitted(int(o,0,openings.length-1))})
  }
  for(let i=0;i+2<t.length;i+=3){const [x,z,id]=t.slice(i,i+3);if([x,z].every(Number.isInteger)&&inLot(lot,x,z))setTile(home,f,x,z,laid(int(id,0,floors.length-1)))}
 }
 for(const row of (Array.isArray(plan?.i)?plan.i:[]).slice(0,lot.room)){
  if(!Array.isArray(row)||!Object.hasOwn(items,row[0]))continue;
  const [id,at,X,Z,y,r,c,s,off,t]=row,t0=frontOf(level,at),f=t0?0:at,x=t0?num(X,-t0.a*100,t0.a*100)+t0.x*100:num(X,-lot.w*50,lot.w*50),z=t0?num(Z,0,t0.b*100)+t0.z*100:num(Z,-lot.d*50,lot.d*50);
  if(left){if(!(left[id]>0))continue;left[id]--}
  if(int(f,0,lot.floors-1,-1)<0)continue;
  addItem(home,id,{f,x:x/100,z:z/100,y:num(y,-20,most.high*100)/100,r:int(r,0,359),c:int(c,0,111),s:int(s,most.small,most.big,100),off:off&1,...(off&2&&items[id].hang?{hung:1}:{}),...(int(t,-most.lean,most.lean,0)?{t}:{})})
 }
 for(const row of Array.isArray(plan?.stored)?plan.stored:[]){
  if(!Array.isArray(row)||!Object.hasOwn(items,row[0]))continue;
  const [id,c,s,t,r,off]=row;
  if(left){if(!(left[id]>0))continue;left[id]--}
  home.stored.push({id,c:int(c,0,111),s:int(s,most.small,most.big,100),t:int(t,-most.lean,most.lean,0),r:int(r,0,359),off:off?1:0})
 }
 home.roof=[int(plan?.r?.[0],0,roofs.length-1),int(plan?.r?.[1],0,roofColors.length-1)];home.ground=int(plan?.g,0,grounds.length-1);home.rail=int(plan?.k,0,rails.length-1);home.bare=int(plan?.b,0,1);home.cleared=int(plan?.e,0,3);
 // The way to the gate: how the one that finds itself looks, or the squares the player has drawn.
 home.way=int(plan?.p,0,paths.length-1);home.path=decodePath(plan?.q,lot);
 return home
}

// ---- Rooms -----------------------------------------------------------------
const steps=[[1,0],[-1,0],[0,1],[0,-1]];
// The wall between a square and its neighbour.
export const between=(at,x,z,dx,dz)=>at.get(dx?edge(dx>0?x+1:x,z,1):edge(x,dz>0?z+1:z,0));
export function roomsOf(home,f,lot){
 const at=home.floors[f].walls,where=new Map(),list=[],X=lot.w/2,Z=lot.d/2;
 for(let sx=-X;sx<X;sx++)for(let sz=-Z;sz<Z;sz++){
  if(where.has(cell(sx,sz)))continue;
  const room={id:list.length,f,cells:[],inside:true},queue=[[sx,sz]];list.push(room);where.set(cell(sx,sz),room);
  while(queue.length){
   const [x,z]=queue.pop();room.cells.push([x,z]);
   for(const [dx,dz] of steps){
    if(between(at,x,z,dx,dz))continue;
    const a=x+dx,b=z+dz;
    if(!inLot(lot,a,b)){room.inside=false;continue}
    if(!where.has(cell(a,b))){where.set(cell(a,b),room);queue.push([a,b])}
   }
  }
 }
 return {where,list,at:(x,z)=>where.get(cell(Math.floor(x),Math.floor(z)))}
}
// Every wall side that looks into one room.
export function* sidesOf(home,f,room){
 const at=home.floors[f].walls;
 for(const [x,z] of room.cells)for(const [dx,dz] of steps){const w=between(at,x,z,dx,dz);if(w)yield [w,dx+dz>0?'a':'b']}
}
export const isDoor=w=>!!openings[w?.o]?.door;

// ---- Furniture -------------------------------------------------------------
export function footprint(it,grow=0){
 const q=items[it.id],s=it.s/100,a=it.r*Math.PI/180,w=q.w*s/2+grow,d=q.d*s/2+grow,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a));
 return {w,d,a,half:w*c+d*n,deep:w*n+d*c}
}
export function covers(it,x,z,grow=0){
 const {w,d,a}=footprint(it,grow),dx=x-it.x,dz=z-it.z,c=Math.cos(a),s=Math.sin(a);
 return Math.abs(dx*c-dz*s)<=w&&Math.abs(dx*s+dz*c)<=d
}
// Where a piece belongs now: a television on a wall counts as a thing for walls.
export const kindAt=it=>it.hung?'w':items[it.id].kind;
// A piece that leans (`t` degrees to its side) keeps touching what it stands on.
// A picture turns about its middle and a lamp about its hook. Where to draw it.
export function lean(it){
 const t=(it.t||0)*Math.PI/180;if(!t)return {t:0,x:0,y:0,z:0};
 const {w,h}=items[it.id],s=it.s/100,a=it.r*Math.PI/180,arm=h*s*({w:.5,c:1}[kindAt(it)]||0),off=arm*Math.sin(t);
 return {t,x:off*Math.cos(a),y:arm?arm*(1-Math.cos(t)):Math.abs(Math.sin(t))*w*s/2,z:-off*Math.sin(a)}
}
// The three squares above a staircase stay open.
export function stairCells(it){
 const out=[],[dx,dz]=stairStep(it);
 for(const t of [-1,0,1])out.push([Math.floor(it.x+dx*t),Math.floor(it.z+dz*t)]);
 return out
}
export const stairStep=it=>[[0,1],[1,0],[0,-1],[-1,0]][Math.round(it.r/90)%4];
export function holesOf(home,f){
 const out=new Set();
 if(f>0)for(const it of home.items)if(isStair(it.id)&&it.f===f-1)for(const [x,z] of stairCells(it))out.add(cell(x,z));
 return out
}
// An upper floor may reach one square beyond the floor below it.
export function carried(home,f,x,z){
 if(!f)return true;
 const below=home.floors[f-1].tiles;
 for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(below.has(cell(x+a,z+b)))return true;
 return false
}
// Whether the next floor already covers a square: with its own floor, with a closed
// room that has a hole there, or with the opening for the stairs.
export function lidded(home,f,rooms){
 const up=home.floors[f+1],holes=up?.tiles.size?holesOf(home,f+1):new Set(),above=rooms[f+1];
 return (x,z)=>!!above&&(up.tiles.has(cell(x,z))||holes.has(cell(x,z))||!!above.where.get(cell(x,z))?.inside)
}
// Squares that need a roof: indoors with a floor, here or further down, and open above.
export function roofCells(home,f,rooms){
 const lid=lidded(home,f,rooms),out=[];
 for(const r of rooms[f]?.list||[])if(r.inside)for(const [x,z] of r.cells)if(!lid(x,z)&&home.floors.slice(0,f+1).some(q=>q.tiles.has(cell(x,z))))out.push([x,z]);
 return out
}
// The stage of a party in front of the jetty (`home.gala`) has a height of its own.
export const groundAt=(home,f,x,z)=>(!f&&home.gala?standAt(x,z-home.gala.z):null)??f*storey-(!f&&!home.floors[0].tiles.has(cell(Math.floor(x),Math.floor(z)))?.05:0);

// ---- What a profile holds --------------------------------------------------
// A finish that only a guest gives. Its price is there for the cosy points.
export const hasSkin=(state,key)=>freeSkin(key)||state.skins.includes(key);
export const shineCost=(id,to)=>Math.round(items[id].price*shine.cost[to-1]);
export const comfortOf=(state,id)=>items[id].comfort*(1+(state?.shine?.[id]||0)*shine.bonus/100);
// The hearts of all pieces, `there` of each kind: a second one of the same counts less.
// Only the whole sum is rounded, so what one more piece brings is asked with nextComfort.
const goodsOf=(state,there)=>{let n=0;for(const id in there)if(there[id]>0)n+=comfortOf(state,id)*(1+(there[id]-1)*cosy.repeat/100);return Math.round(Math.round(n*1000)/1000)};
export const nextComfort=(state,id,there)=>goodsOf(state,{...there,[id]:(there[id]||0)+1})-goodsOf(state,there);
// What one door or one square costs.
export const unitOf=key=>{const {price}=skins[key[0]][key.slice(1)];return bySquare(key)?Math.max(1,Math.round(price/squares.room)):price};
// A grand home comes with its papers and floors for good.
const withHome=(state,key)=>(Array.isArray(state.manors)?state.manors:[]).some(id=>isManor(id)&&manors[id].skins.includes(key));
const endless=(state,key)=>hasSkin(state,key)&&(!counted(key)||bySquare(key)&&(state.counts?.[key]===undefined||withHome(state,key)));
// A home from the time when one purchase of a door was enough for every wall keeps all that hang in it.
export function countsOf(raw){
 const old=raw.counts?[]:[raw.plan??packs[raw.start]?.plan,...(Array.isArray(raw.saves)?raw.saves:[]).map(s=>s?.plan)].map(usedIn),out={};
 for(const k of raw.skins){
  if(!counted(k)||bySquare(k)&&withHome(raw,k))continue;
  const n=count(raw.counts?.[k],mostSquares);
  if(k[0]==='o')out[k]=Math.max(1,n,...old.map(q=>count(q[k])));else if(n)out[k]=n
 }
 return out
}
// The places in a home that wear this finish: [wall or square, name of its field].
export function wearing(home,key){
 const id=Number(key.slice(1)),out=[];
 for(const q of home?.floors||[]){
  if(key[0]==='f'){for(const t of q.tiles.values())if(t.id===id)out.push([t,'id'])}
  else for(const w of q.walls.values())for(const n of key[0]==='o'?['o']:['a','b'])if(w[n]===id&&!(n==='b'&&w.a===id&&glassWall(id)))out.push([w,n])
 }
 return out
}
// How many more times a finish can be used, below zero when more is used than was bought.
export const leftOf=(state,home,key)=>endless(state,key)?Infinity:counted(key)?(state.counts?.[key]||0)-wearing(home,key).length:0;
// A finish that was bought or given: `n` more of it.
export function gainSkin(state,key,n=1){
 if(endless(state,key))return;
 if(!hasSkin(state,key))state.skins.push(key);
 if(counted(key))state.counts[key]=(state.counts[key]||0)+n
}
// Building can use more of a finish than there is, when a room grows. Then what is
// new since the plan `was` becomes plain: the newest places first, or with `whole`
// everything new, so that no room is half papered. Returns what ran out.
export function trimToStock(state,home,was,whole=false){
 const over=Object.keys(state.counts).filter(k=>leftOf(state,home,k)<0);if(!over.length)return over;
 const before=decode(was),placeOf=(h,k,f,o)=>k[0]==='f'?h.floors[f].tiles.get(cell(o.x,o.z)):h.floors[f].walls.get(edge(o.x,o.z,o.d));
 for(const k of over){
  const id=Number(k.slice(1)),plain=k[0]==='o'?openings.findIndex(q=>q&&!q.price&&!q.door===!openings[id].door):0;
  const fresh=wearing(home,k).filter(([o,n])=>placeOf(before,k,home.floors.findIndex((q,f)=>placeOf(home,k,f,o)===o),o)?.[n]!==id);
  const remove=(o,n)=>{if(k[0]==='w'&&glassWall(id)&&o.a===o.b)o.a=o.b=plain;else o[n]=plain};
  if(whole)for(const [o,n] of fresh)remove(o,n);
  for(const [o,n] of [...wearing(home,k).filter(p=>!fresh.some(q=>q[0]===p[0]&&q[1]===p[1])),...fresh].reverse()){if(leftOf(state,home,k)>=0)break;if(o[n]===id)remove(o,n)}
 }
 return over
}
const mostSquares=20000,mostMoved=999999,count=(v,most=999)=>Number.isInteger(v)&&v>0&&v<=most?v:0;
export const lessons=['home','job'],cams=['free','back','first'];
export const paidGalas=raw=>[...new Set((Array.isArray(raw)?raw:[]).filter(paidGala))];
const paidPortal=k=>typeof k==='string'&&k!=='mist'&&Object.hasOwn(portals,k);
// The longest name of a saved plan.
export const saveName=40;
// How many square metres of a way a home may show: the surface that belongs to a level
// is given with it, everything else is bought. What lay there before it cost gold stays.
export function lanesGiven(id,level){let n=0;for(let i=1;i<=level;i++)if(pathAt(i)===Number(id))n=Math.round(lotOf(i).d*laneGift.each);return n}
export const lanesOf=(state,id)=>Math.max(state.lanes?.[id]||0,lanesGiven(id,state.level));
const plansOf=raw=>[raw?.plan,...(Array.isArray(raw?.saves)?raw.saves:[]).map(s=>s?.plan)];
// More land carries a way on to the new gate for nothing: this many metres at most.
const lanesGrown=(from,to)=>to>from?Math.ceil(1.5*(lotOf(to).d-lotOf(from).d))+1:0;
export function growLanes(state,plan){for(const [id,n] of Object.entries(areasOf([plan])))if(n>lanesOf(state,id))state.lanes[id]=n}
export function nestState(raw){
 if(!raw||typeof raw!=='object'||!packs[raw.start])return null;
 const pack=packs[raw.start],own={},pick=(list,test)=>[...new Set((Array.isArray(list)?list:[]).filter(test))];
 for(const id in items){const n=Math.max(count(raw.own?.[id]),pack.own[id]||0);if(n)own[id]=n}
 const table=(from,test,top)=>Object.fromEntries(Object.entries(from&&typeof from==='object'?from:{}).filter(([k,v])=>test(k)&&int(v,1,top,0)));
 const level=int(raw.level,1,levels.length,1);
 const collection=pick(raw.portals,paidPortal),grand=pick(raw.manors,isManor);
 const paid=pick([...pack.skins,...grand.flatMap(id=>manors[id].skins),...Object.keys(raw.jobs||{}).map(k=>jobs[k-1]?.skin),...(Array.isArray(raw.skins)?raw.skins:[])],k=>typeof k==='string'&&/^[a-z]\d+$/.test(k)&&!!skins[k[0]]?.[k.slice(1)]);
 return {
  bridge:typeof raw.bridge==='string'&&Object.hasOwn(bridges,raw.bridge)?raw.bridge:'wood',
  share:shareOf(raw.share),allow:allowed(raw.allow),
  // Songs that were played with three stars. Each pays once.
  tunes:pick(raw.tunes,isSong),
  portals:collection,portal:collection.includes(raw.portal)?raw.portal:'mist',
  // The kinds of party that were bought, and the one given last.
  galas:paidGalas(raw.galas),gala:paidGalas(raw.galas).includes(raw.gala)?raw.gala:'home',
  // The grand homes that were bought. Their finishes always come with them.
  manors:grand,
  // Those among them whose later piece this player has.
  renewed:pick(raw.renewed,k=>Object.hasOwn(renewals,k)&&grand.includes(renewals[k].home)),
  // How many squares the house was moved in all: the server takes the price from it.
  moved:count(raw.moved,mostMoved),
  lanes:raw.lanes&&typeof raw.lanes==='object'?table(raw.lanes,k=>Number(k)>0&&!!paths[k],mostSquares):areasOf(plansOf(raw)),
  v:1,start:raw.start,level,own,skins:paid,counts:countsOf({...raw,skins:paid}),
  shine:table(raw.shine,k=>Object.hasOwn(items,k),2),jobs:table(raw.jobs,k=>Number(k)>0&&!!jobs[k-1],3),
  plan:raw.plan??pack.plan,saves:[0,1,2].map(i=>raw.saves?.[i]?.plan?{name:String(raw.saves[i].name||'').slice(0,saveName),plan:raw.saves[i].plan}:null),
  day:typeof raw.day==='string'?raw.day.slice(0,10):'',order:typeof raw.order==='string'?raw.order.slice(0,10):'',
  look:{...openSky(),walls:String(raw.look?.walls||'cut').slice(0,8),cam:cams.includes(raw.look?.cam)?raw.look.cam:'free',pets:raw.look?.pets!==false,loose:raw.look?.loose===true,rows:raw.look?.rows===true,
   // What nest-joins.js found and the player wants to keep as it is.
   fine:pick(raw.look?.fine,k=>typeof k==='string'&&/^[a-z]+:\d(:\d{1,5})?$/.test(k)).slice(-60)},
  // The lessons of nest-guide.js this player has finished.
  guide:pick(raw.guide,k=>lessons.includes(k)),
  // What was found in the yard, season by season.
  finds:findsOf(raw.finds)
 }
}

// ---- How cosy a home is ----------------------------------------------------
export function tally(home,level,state){
 const lot=lotOf(level),parts={goods:goodsOf(state,placed(home)),sets:[],rooms:[],skins:0},areas=[];
 for(let f=0;f<lot.floors;f++){const r=roomsOf(home,f,lot);areas[f]=r;for(const q of r.list)Object.assign(q,{styles:{},tags:{},count:0})}
 for(const it of home.items){
  const q=items[it.id];
  const room=areas[it.f]?.at(it.x,it.z);if(!room)continue;
  room.count++;room.styles[q.style]=(room.styles[q.style]||0)+1;for(const t of q.tags)room.tags[t]=(room.tags[t]||0)+1
 }
 for(const area of areas)for(const room of area.list){
  for(const style in room.styles)if(room.styles[style]>=5)parts.sets.push(style);
  if(room.inside)roomKinds.forEach((k,i)=>{if(!parts.rooms.includes(i)&&k.needs.every(t=>room.tags[t]))parts.rooms.push(i)})
 }
 const used={},wears=k=>{used[k]=(used[k]||0)+1};
 for(const q of home.floors){for(const w of q.walls.values()){wears('w'+w.a);wears('w'+w.b);if(w.o)wears('o'+w.o)}for(const t of q.tiles.values())wears('f'+t.id)}
 wears('r'+home.roof[0]);wears('g'+home.ground);
 // One tile alone does not make a floor: what is paid by the square covers a few of them.
 for(const k in used)if(!freeSkin(k)&&(!state||!bySquare(k)||endless(state,k)||used[k]>=squares.fill))parts.skins+=cosy.skin;
 parts.total=parts.goods+parts.sets.length*cosy.set+parts.rooms.length*cosy.room+parts.skins;
 return parts
}

// ---- Homes to start from ---------------------------------------------------
const plans=[
 {name:'Nhà gỗ ấm',say:'Gỗ sồi, sofa xanh và một góc bếp nhỏ.',look:draft(({room,open,put,home})=>{
  room(-5,-4,1,1,0,0,7);room(1,-4,5,-1,0,4,7);room(1,-1,5,1,3,3,7);
  open(-2,1,0,1);open(-4,1,0,7);open(-4,-4,0,7);open(3,-4,0,7);open(2,1,0,10);open(4,1,0,10);open(-5,-2,1,7);open(-5,-3,1,7);open(1,-3,1,4);open(1,-1,1,1);open(5,-3,1,7);
  put('sofa2',-4.46,-1.6,90);put('rugr',-3,-1.6);put('coffeer',-3,-1.6);put('traytea',-3,-1.6,0,{y:.42});put('curtain',-4.94,-2,90,{y:.3});put('booklow',-4.28,-3.75);put('radio',-4.55,-3.75,0,{y:.85});put('monstera',-3.32,-3.6);
  put('counter',-2.34,-3.64);put('countersink',-1.34,-3.64);put('stove',-.46,-3.64);put('fridge',.42,-3.6);put('wallcab',-1.85,-3.94,0,{y:1.5});put('toaster',-2.4,-3.68,0,{y:.88});
  put('table2',-.7,-.9);put('chair',-1.45,-.9,90);put('chair',.05,-.9,270);put('fruit',-.7,-.9,0,{y:.75});put('pendant',-.7,-.9,0,{y:1.9});put('hanging',-4.3,-3.3,0,{y:1.75});put('lampfloor',-4.6,.45);put('paint1',-4.94,-.5,90,{y:1.55});
  put('bed1',4.4,-2.9);put('night',3.55,-3.7);put('lamptable',3.55,-3.7,0,{y:.52});put('wardrobe',1.74,-3.64);put('rugs',2.9,-2,0,{s:80});put('bear',4.35,-3.45,0,{y:.6,s:80});put('curtain',3.5,-3.94,0,{y:.3});put('clock',4.94,-1.55,270,{y:1.6});
  put('toilet',4.5,-.6);put('basin',3.5,-.7);put('mirrorbath',3.5,-.94,0,{y:1.15});put('sconce',2.85,-.94,0,{y:1.5});put('bathtub',3.3,.52,180);put('towel',4.94,.35,270,{y:.9});put('duck',2.6,.55,40,{y:.5});
  put('stones',-1.5,1.9);put('stones',-1.45,2.95,90);put('stones',-1.5,4.05);put('mat',-1.5,1.42);put('mailbox',-.6,4.5);put('tree',-4.6,3.4);put('bush',-3.4,4.2,0,{s:80});put('flowerbed',3.4,1.75);put('benchout',3.2,3.3,200);put('postlamp',.6,2.2);put('sakura',5,3.9);
  for(const x of [-5.5,-4.5,-3.5,-2.5])put('fence',x,4.85);for(const x of [.4,1.4,2.4,3.4,4.4,5.4])put('fence',x,4.85);home.roof=[0,0]
 }),extra:{succulent:2,books:1,rugstripe:1,paint2:1,stool:2},skins:['w7','o10']},
 {name:'Nhà kẹo ngọt',say:'Hồng phấn, bạc hà và thật nhiều gối mềm.',look:draft(({room,open,put,home})=>{
  room(-5,-4,1,1,0,2,5);room(1,-4,5,1,0,3,5);
  open(-2,1,0,5);open(0,1,0,7);open(-4,1,0,7);open(-4,-4,0,7);open(-1,-4,0,7);open(2,-4,0,7);open(-5,-2,1,7);open(1,-2,1,4);open(5,-2,1,7);open(3,1,0,7);
  put('sofa2',-3.4,-3.5,0,{c:2});put('rugheart',-3.3,-1.9);put('coffeer',-3.3,-2.1,0,{c:5});put('cake',-3.3,-2.1,0,{y:.42});put('beanbag',-4.4,-1.3,70);put('beanbag',-2.2,-1.1,320,{c:7});put('shelfcube',-4.78,.2,90);put('bunny',-4.8,.45,90,{y:1.2,s:70});
  put('counter',-.42,-3.64,0,{c:5});put('stove',.52,-3.64);put('fridgeretro',-1.32,-3.6);put('table2',-.5,-.8,0,{c:16});put('chairpad',-1.25,-.8,90);put('chairpad',.25,-.8,270);put('teaset',-.5,-.8,0,{y:.75});put('paperlamp',-.5,-.8,0,{y:1.95});put('paint4',-2.5,-3.94,0,{y:1.6});put('flags',-1.6,-3.94,0,{y:2.05});put('curtain',-4.94,-1.5,90,{y:.3,c:2});put('ricecook',-.42,-3.64,0,{y:.88});
  put('bed1',4.4,-2.9,0,{c:2});put('night',3.55,-3.7,0,{c:80});put('lampmush',3.55,-3.7,0,{y:.52});put('vanity',4.68,-.2,270);put('stool',4,-.2,0,{c:2});put('rugcloud',2.9,-1.5,0,{s:90,c:7});put('toybox',1.75,-3.68);put('bear',2.6,-1.5,20);put('tent',1.95,.05,120);put('neon',4.94,-2.9,270,{y:1.55});put('curtain',2.5,-3.94,0,{y:.3,c:2});put('slippers',3.6,-2.4,90);put('cushions',4.4,-2.35,0,{y:.5});
  put('stones',-1.5,1.9);put('stones',-1.45,2.95,90);put('stones',-1.5,4.05);put('mat',-1.5,1.42);put('mailbox',-.6,4.5,0,{c:2});put('sakura',-4.5,3.2);put('sakura',4.9,3.6);put('flowerbed',-3.6,1.6);put('trampoline',2.4,3);put('postlamp',.6,2.2);
  for(const x of [-5.5,-4.5,-3.5,-2.5])put('fence',x,4.85);for(const x of [.4,1.4,2.4,3.4,4.4,5.4])put('fence',x,4.85);home.roof=[0,2]
 }),extra:{succulent:2,blocks:1,rugstripe:1,tulips:1,fairy:1},skins:['o5']},
 {name:'Nhà quê Việt',say:'Tường vàng, chõng tre, hàng cau và chén trà đá.',look:draft(({room,open,put,home})=>{
  room(-5,-4,1,0,10,0,30);room(1,-4,5,0,10,0,30);
  for(let x=-5;x<5;x++)setTile(home,0,x,0,20);
  open(-2,0,0,1);open(-4,0,0,12);open(-1,0,0,12);open(-4,-4,0,12);open(3,-4,0,12);open(-5,-2,1,12);open(1,-2,1,4);open(3,0,0,12);open(5,-3,1,12);
  put('chong',-3.9,-3.4);put('mamcom',-3.9,-3.4,0,{y:.42});put('phich',-4.55,-3.5,0,{y:.42});put('rugstripe',-3.8,-1.2,90,{c:1});put('gachbong',-4.35,-1.7,90);put('gachbong',-4.35,-.7,90);put('stool',-3.45,-1.2);put('quatcoc',-3.45,-1.2,90,{y:.42});put('dongho',-2.4,-3.94,0,{y:1.4});put('nonla',-1.55,-3.94,0,{y:1.5});put('longden',-3.2,-1.6,0,{y:1.9});
  put('counter',-.42,-3.64);put('stovewood',.44,-3.6);put('table2',-.6,-1.5);put('chair',-1.35,-1.5,90);put('chair',.15,-1.5,270);put('sencup',-.6,-1.5,0,{y:.75,s:80});put('pot',-.45,-3.66,0,{y:.88});put('ceilfan',-.9,-2.4,0,{y:2.24});put('wallcab',-.42,-3.94,0,{y:1.5});put('basket',-1.3,-3.6);put('shoebox',-.35,-.28,180);
  put('bed1',4.4,-2.9,0,{c:15});put('night',3.55,-3.7);put('lamptable',3.55,-3.7,0,{y:.52});put('wardrobe',1.74,-3.64);put('desk',1.75,-.45,180);put('chair',1.75,-1.05);put('books',1.5,-.4,170,{y:.74});put('deskkit',2.05,-.45,180,{y:.755});put('backpack',2.75,-.35,200);put('curtain',3.5,-3.94,0,{y:.3,c:15});put('cushions',4.4,-2.35,0,{y:.5});put('slippers',3.62,-2.1,90);put('rugrun',3.6,-1.2,0,{s:80});
  put('trada',2.6,1.9);put('lu',-4.6,.55);put('xemay',4.35,2.2,215);put('chuoi',-4.9,3.4);put('caumay',5.2,4.2);put('caumay',-2.9,4.2);put('caumay',.3,4.2);put('stones',-1.5,1.6);put('stones',-1.45,2.6,90);put('stones',-1.5,3.6);put('stones',-.4,3.45,60);put('stones',.7,3.2,20);put('stones',1.8,3.25,70);put('stones',2.9,3.3,10);put('sencup',4.7,.5,0,{s:120});put('longdenday',-1.5,.07,0,{y:2.05});put('gardenlamp',-.4,2.6);
  home.roof=[1,1]
 }),extra:{succulent:2,phao:1,longden:1,rugs:1,books:1},skins:['w30','f10','f20','o12']}
];
export const packs=plans.map(({name,say,look,extra,skins:paid})=>{
 const own=placed(look);for(const id in extra)own[id]=(own[id]||0)+extra[id];
 return {name,say,plan:encode(look),own,skins:paid}
});

// ---- The server's check ----------------------------------------------------
const keys=['galas','gala','lanes','allow','tunes','moved','manors','renewed','bridge','share','portals','portal','v','start','level','own','skins','counts','shine','jobs','plan','saves','day','order','look','guide','finds'];
// The gold a save spent on the home, or false when something was not paid for.
// The layout itself earns nothing on the server, so it is only kept small.
export function validNest(next,prev){
 const now=next.nest,old=prev?.nest;
 if(now===undefined)return old===undefined?0:false;
 if(!now||typeof now!=='object'||Array.isArray(now)||Object.keys(now).some(k=>!keys.includes(k)))return false;
 const pack=packs[old?old.start:now.start];
 if(!pack||old&&now.start!==old.start||!Number.isInteger(now.start))return false;
 if(JSON.stringify([now.plan,now.saves,now.look]).length>400000)return false;
 if(now.guide!==undefined&&!(Array.isArray(now.guide)&&now.guide.length<=lessons.length&&now.guide.every(k=>lessons.includes(k))))return false;
 if(now.bridge!==undefined&&(typeof now.bridge!=='string'||!Object.hasOwn(bridges,now.bridge)))return false;
 if(now.share!==undefined&&!isShare(now.share))return false;
 if(now.allow!==undefined&&!(Array.isArray(now.allow)&&now.allow.length<=mostAllowed&&allowed(now.allow).length===now.allow.length))return false;
 const played=now.tunes??[];
 if(!Array.isArray(played)||!played.every(isSong)||new Set(played).size!==played.length||(old?.tunes||[]).some(k=>!played.includes(k)))return false;
 if(!validFinds(now.finds,old?.finds))return false;
 const was=old||{level:1,own:pack.own,skins:pack.skins,shine:{},jobs:{}},plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(!plain(now.own)||!plain(now.shine)||!plain(now.jobs)||!Array.isArray(now.skins))return false;
 let debit=0;
 const owned=now.portals===undefined?[]:now.portals,previous=was.portals||[];
 if(!Array.isArray(owned)||owned.length>=Object.keys(portals).length||!owned.every(paidPortal)||new Set(owned).size!==owned.length||
    previous.some(k=>!owned.includes(k))||now.portal!==undefined&&now.portal!=='mist'&&!owned.includes(now.portal))return false;
 for(const k of owned)if(!previous.includes(k))debit+=portals[k].price||0;
 const feasts=now.galas??[],held0=was.galas||[];
 if(!Array.isArray(feasts)||paidGalas(feasts).length!==feasts.length||held0.some(k=>!feasts.includes(k))||now.gala!==undefined&&now.gala!=='home'&&!feasts.includes(now.gala))return false;
 for(const k of feasts)if(!held0.includes(k))debit+=galas[k].price||0;
 const far=was.moved||0,moved=now.moved??far;
 if(!Number.isInteger(moved)||moved<far||moved>mostMoved)return false;
 debit+=(moved-far)*moving.price;
 // What this save was given, pieces and finishes alike, by id or key.
 const gifts={},given=new Set(),fitted={};
 for(const [k,v] of Object.entries(now.jobs)){
  if(!jobs[k-1]||String(Number(k))!==k||!Number.isInteger(v)||v<1||v>3||v<(was.jobs?.[k]||0))return false;
  const {gift,skin}=jobs[k-1];
  if(!was.jobs?.[k])gifts[gift]=(gifts[gift]||0)+1;
  if(skin)gifts[skin]=(gifts[skin]||0)+1
 }
 for(const k in was.jobs)if(!now.jobs[k])return false;
 // A grand home is paid for once and brings its furniture and finishes.
 const grand=now.manors===undefined?[]:now.manors,held=was.manors||[];
 if(!Array.isArray(grand)||!grand.every(isManor)||new Set(grand).size!==grand.length||held.some(k=>!grand.includes(k)))return false;
 for(const k of grand){
  const m=manors[k];for(const key of m.skins)given.add(key);
  if(held.includes(k))continue;
  if(!(now.level>=m.level))return false;
  debit+=m.price||0;for(const id in m.own)gifts[id]=(gifts[id]||0)+m.own[id];for(const key in m.counts)fitted[key]=(fitted[key]||0)+m.counts[key]
 }
 // A piece that a home got later comes once: with the home, or afterwards to
 // whoever had it already. A page from before that still brings the old one.
 const fresh=now.renewed===undefined?[]:now.renewed,had0=was.renewed||[];
 if(!Array.isArray(fresh)||new Set(fresh).size!==fresh.length||!fresh.every(k=>typeof k==='string'&&Object.hasOwn(renewals,k)&&grand.includes(renewals[k].home))||had0.some(k=>!fresh.includes(k)))return false;
 for(const home of grand)for(const k of laterFor(home)){
  const {old,gives}=renewals[k],bought=!held.includes(home);
  if(fresh.includes(k)){if(!bought&&!had0.includes(k))for(const id in gives)gifts[id]=(gifts[id]||0)+gives[id]}
  else if(bought){for(const id in gives)gifts[id]-=gives[id];if(old)gifts[old[0]]=(gifts[old[0]]||0)+1}
 }
 if(!Number.isInteger(now.level)||!vipAllowed(now,was))return false;
 for(const [id,n] of Object.entries(now.own)){
  if(!Object.hasOwn(items,id)||!Number.isInteger(n)||n<0||n>999||n<(was.own?.[id]||0))return false;
  // The last piece of a collection is a gift.
  // What a starter home brings now is free for those who chose it earlier, too.
  if(!isPrize(id)&&!items[id].gems&&!items[id].free)debit+=Math.max(0,n-Math.max(was.own?.[id]||0,pack.own[id]||0)-(gifts[id]||0))*items[id].price
 }
 for(const id in was.own)if(!(now.own[id]>=was.own[id]))return false;
 const had=new Set(was.skins);
 if(new Set(now.skins).size!==now.skins.length)return false;
 for(const k of now.skins){
  const q=typeof k==='string'&&skins[k[0]]?.[k.slice(1)];
  if(!q||k!==k[0]+Number(k.slice(1)))return false;
  if(had.has(k)||gifts[k]||given.has(k))continue;
  if(q.only||q.manor&&now.level<q.level)return false;
  // A page from before the counting pays for the whole pattern at once.
  if(!q.gems&&!(bySquare(k)&&now.counts?.[k]))debit+=q.price
 }
 for(const k of had)if(!now.skins.includes(k))return false;
 // Doors and windows one by one: the first came with its look, and those that
 // already hung when the counting began stay for nothing. Papers and floors by the
 // square, and what is there without a count stays without one. A grand home
 // brings its own doors, and its papers and floors never run out.
 if(now.counts!==undefined){
  if(!plain(now.counts))return false;
  const before=countsOf({...was,start:now.start}),kept=was.counts?{}:usedIn(now.plan);
  for(const [k,n] of Object.entries(now.counts)){
   if(!now.skins.includes(k)||!counted(k)||!Number.isInteger(n)||n<1||n>(k[0]==='o'?999:mostSquares))return false;
   if(given.has(k)&&bySquare(k))continue;
   if(bySquare(k)){if(had.has(k)&&!before[k])return false;debit+=Math.max(0,n-(before[k]||0)-(gifts[k]||0))*unitOf(k)}
   else debit+=Math.max(0,n-Math.max((before[k]||0)+(fitted[k]||0)+(had.has(k)?0:gifts[k]||(fitted[k]?0:1)),kept[k]||0))*unitOf(k)
  }
  for(const k in was.counts)if(!(now.counts[k]>=was.counts[k])&&!(given.has(k)&&bySquare(k)))return false
 }
 if(now.lanes!==undefined){
  if(!plain(now.lanes))return false;
  const before=was.lanes||{},used=areasOf(plansOf(now)),first=was.lanes?null:areasOf([...plansOf(was),...plansOf(now)]),more=lanesGrown(was.level,now.level);
  for(const [id,n] of Object.entries(now.lanes)){
   if(!paths[id]||String(Number(id))!==id||!Number.isInteger(n)||n<1||n>mostSquares)return false;
   const had=Math.max(before[id]||0,first?.[id]||0,lanesGiven(id,now.level));
   debit+=Math.max(0,n-Math.max(had,more?Math.min(used[id]||0,had+more):0))*paths[id].price
  }
  for(const id in before)if(!(now.lanes[id]>=before[id]))return false
 }else if(was.lanes&&Object.keys(was.lanes).length)return false;
 for(const [id,n] of Object.entries(now.shine)){
  const from=was.shine?.[id]||0;
  if(!Object.hasOwn(items,id)||!Number.isInteger(n)||n<1||n>2||n<from)return false;
  for(let i=from+1;i<=n;i++)debit+=shineCost(id,i)
 }
 for(const id in was.shine)if(!now.shine[id])return false;
 if(!Number.isInteger(now.level)||now.level<was.level||now.level>levels.length)return false;
 for(let i=was.level;i<now.level;i++)debit+=levels[i].cost;
 if(!fairLadder(now,was,next,prev))return false;
 return debit
}
// The diamonds the same save spent on the home. Ask only after validNest agreed.
export function nestGems(next,prev){
 const now=next.nest,was=prev?.nest||{own:packs[now?.start]?.own,skins:[]};let gems=0;
 if(!now)return 0;
 for(const k of now.portals||[])if(!was.portals?.includes(k))gems+=portals[k].gems||0;
 for(const k of now.galas||[])if(!was.galas?.includes(k))gems+=galas[k].gems||0;
 for(const k of now.manors||[])if(!was.manors?.includes(k))gems+=manors[k].gems||0;
 // What a grand home or a guest brings along is paid already.
 const gifts={},given=new Set();
 for(const k of now.manors||[]){
  for(const key of manors[k].skins)given.add(key);
  if(!was.manors?.includes(k))for(const [id,n] of Object.entries(manors[k].own))gifts[id]=(gifts[id]||0)+n
 }
 for(const k in now.jobs||{}){
  const {gift,skin}=jobs[k-1]||{};if(skin)given.add(skin);
  if(gift&&!was.jobs?.[k])gifts[gift]=(gifts[gift]||0)+1
 }
 for(const [id,n] of Object.entries(now.own))gems+=Math.max(0,n-(was.own?.[id]||0)-(gifts[id]||0))*items[id].gems;
 for(const k of now.skins)if(!was.skins?.includes(k)&&!given.has(k))gems+=skins[k[0]][k.slice(1)].gems||0;
 return gems
}
