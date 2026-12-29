import {skins,levels,maxFloors} from './nest-data.js?v=2259bd1afa50';
import {encodePath} from './nest-paths.js?v=2259bd1afa50';
import {frontAt,frontsOf} from './nest-fronts.js?v=2259bd1afa50';
// How a plan of Tổ Ấm is written down: walls, floors and pieces, and how often each
// finish is used. nest-rules.js and nest-manors.js both stand on this file, and it
// needs neither of them.
export const cell=(x,z)=>(x+40)*100+z+40;
export const edge=(x,z,d)=>cell(x,z)*2+d;
export const int=(v,a,b,other=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:other;
export const lotOf=level=>levels[int(level,1,levels.length,1)-1];
let serial=1;
export const emptyHome=()=>({floors:Array.from({length:maxFloors},()=>({walls:new Map(),tiles:new Map()})),items:[],stored:[],roof:[0,0],ground:0,rail:0,bare:0,cleared:0,way:0,path:null});
export function addItem(home,id,o={}){
 const it={n:serial++,id,f:0,x:0,z:0,y:0,r:0,c:0,s:100,off:0,...o};home.items.push(it);return it
}
export function setWall(home,f,x,z,d,o={}){
 const at=home.floors[f].walls,k=edge(x,z,d),old=at.get(k);
 const w={x,z,d,a:0,b:0,o:0,...old,...o};at.set(k,w);return w
}
export const setTile=(home,f,x,z,id)=>home.floors[f].tiles.set(cell(x,z),{x,z,id});

// A piece on a terrace in front of the gate is measured from there, because the next
// level moves the terrace: floor -1 is the left one, -2 the right one.
const spotIn=(home,i)=>{const t=home.level&&!i.f&&frontAt(lotOf(home.level),i.x,i.z);return [t?t.side<0?-1:-2:i.f,Math.round((i.x-(t?t.x:0))*100),Math.round((i.z-(t?t.z:0))*100)]};
export const frontOf=(level,f)=>frontsOf(lotOf(level)).find(t=>t.side===(f===-1?-1:f===-2?1:0));
// Compact and plain: this is what a profile stores.
export function encode(home){
 const lights=home.items.flatMap((it,i)=>it.off&&it.relight?[i]:[]);
 return {
  ...(lights.length?{lights}:{}),
  ...(home.stored?.length?{stored:home.stored.map(o=>[o.id,o.c,o.s,o.t,o.r,o.off,o.relight?1:0])}:{}),
  f:home.floors.map(q=>({w:[...q.walls.values()].flatMap(w=>[w.x,w.z,w.d,w.a,w.b,w.o]),t:[...q.tiles.values()].flatMap(t=>[t.x,t.z,t.id])})),
  i:home.items.map(i=>[i.id,...spotIn(home,i),Math.round(i.y*100),i.r,i.c,i.s,(i.off?1:0)+(i.hung?2:0),...(i.t?[i.t]:[])]),r:home.roof,g:home.ground,...(home.rail?{k:home.rail}:{}),...(home.bare?{b:1}:{}),...(home.cleared?{e:home.cleared}:{}),...(home.way?{p:home.way}:{}),...(home.path?{q:encodePath(home.path)}:{})
 }
}
// A room, a wall line and a list of furniture in one short script.
export function draft(write){
 const home=emptyHome();
 const line=(x1,z1,x2,z2,a=0,b=0,f=0)=>{if(x1===x2)for(let z=Math.min(z1,z2);z<Math.max(z1,z2);z++)setWall(home,f,x1,z,1,{a,b});else for(let x=Math.min(x1,x2);x<Math.max(x1,x2);x++)setWall(home,f,x,z1,0,{a,b})};
 // `inner` papers the inside of the room and `outer` the sides that face out.
 const room=(x1,z1,x2,z2,tile,inner=0,outer=0,f=0)=>{
  for(let x=x1;x<x2;x++)for(let z=z1;z<z2;z++)setTile(home,f,x,z,tile);
  const side=(x,z,d,key)=>{const old=home.floors[f].walls.get(edge(x,z,d)),o={...(old?{}:{a:outer,b:outer})};o[key]=inner;setWall(home,f,x,z,d,o)};
  for(let x=x1;x<x2;x++){side(x,z1,0,'b');side(x,z2,0,'a')}
  for(let z=z1;z<z2;z++){side(x1,z,1,'b');side(x2,z,1,'a')}
 };
 const open=(x,z,d,o,f=0)=>setWall(home,f,x,z,d,{o});
 const put=(id,x,z,r=0,o={})=>addItem(home,id,{x,z,r,...o});
 write({home,line,room,open,put,tile:(x1,z1,x2,z2,id,f=0)=>{for(let x=x1;x<x2;x++)for(let z=z1;z<z2;z++)setTile(home,f,x,z,id)}});
 return home
}

export function placed(home){const out={};for(const it of home.items)out[it.id]=(out[it.id]||0)+1;return out}
export const freeSkin=key=>!skins[key[0]]?.[key.slice(1)]?.price;
// How often a stored plan uses each finish: 'o8' on so many walls, 'f3' on so many squares.
export function usedIn(plan){
 const n={},add=(k,id)=>{if(Number.isInteger(id))n[k+id]=(n[k+id]||0)+1},rows=v=>Array.isArray(v)?v:[];
 for(const q of rows(plan?.f)){
  const w=rows(q?.w),t=rows(q?.t);
  for(let i=0;i+5<w.length;i+=6){add('w',w[i+3]);add('w',w[i+4]);if(w[i+5])add('o',w[i+5])}
  for(let i=0;i+2<t.length;i+=3)add('f',t[i+2])
 }
 return n
}
// Doors and windows are bought one by one, papers and floors square by square, a
// wall has two of them. `counts` holds how many of each a player owns, under the key
// of the finish. Roofs and lawns are one for the whole home, and what a guest gives
// or what was bought before the counting is there for good: without a count.
export const bySquare=key=>{const q=skins[key[0]]?.[key.slice(1)];return (key[0]==='f'||key[0]==='w')&&!!q?.price&&!q.only&&!q.manor};
export const counted=key=>key[0]==='o'&&!freeSkin(key)||bySquare(key);
