import {glassWall,isStair,levelForFloor,levelForStorey,items,openings,rideSpeed} from './nest-data.js?v=19cf41171ecb';
import {isRow,join} from './nest-rows.js?v=19cf41171ecb';
import {beyond,holds,inside,isDrape,keepOn,outside,placesOf,under} from './nest-tops.js?v=19cf41171ecb';
import {kindAt,storePieces,sidesOf,addItem,setWall,setTile,cell,edge,inLot,footprint,covers,carried,groundAt,holesOf,roomsOf,lotOf,between,thick,wallHigh,storey,stairCells,stairStep,shortFloor} from './nest-rules.js?v=19cf41171ecb';
import {walkways} from './nest-walk.js?v=19cf41171ecb';
import {canSwim,seamless} from './nest-basins.js?v=19cf41171ecb';
import {overgrown} from './nest-ways.js?v=19cf41171ecb';
import {fits,frontAt,frontSeat} from './nest-fronts.js?v=19cf41171ecb';
// The hands of the builder: where a piece settles when it is let go, and what a
// drag over the ground builds or takes away. No drawing here.
export const step=.25;
const snap=(v,s=step)=>Math.round(v/s)*s,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const headOf=it=>items[it.id].h*it.s/100;
// What stands on a piece travels with it, and so does what stands on that.
export function ridersOf(home,it){
 const out=[],next=[it],on=(o,p)=>{const kind=kindAt(o);return (!p.hung||items[p.id].top)&&kind!=='w'&&kind!=='c'&&o.f===p.f&&o.y>p.y+.04&&o.y<p.y+headOf(p)+.12&&covers(p,o.x,o.z,.05)};
 while(next.length){const under=next.pop();for(const o of home.items)if(o!==it&&!out.includes(o)&&on(o,under)){out.push(o);next.push(o)}}
 return out
}
const place=it=>({x:it.x,z:it.z,y:it.y,r:it.r,s:it.s,...(items[it.id].hang?{hung:it.hung}:{})});
export const spotOf=place;
// Move the riders from where the piece was to where it is now.
export function carry(riders,was,it){
 const turn=(it.r-was.r)*Math.PI/180,c=Math.cos(turn),n=Math.sin(turn),k=it.s/was.s;
 for(const o of riders){
  const dx=(o.x-was.x)*k,dz=(o.z-was.z)*k;
  o.x=it.x+dx*c+dz*n;o.z=it.z-dx*n+dz*c;o.r=(o.r+it.r-was.r+720)%360;o.y=it.y+(o.y-was.y)*k
 }
}
// What lines up with a piece on one axis: its middle, or one of its two edges,
// level with the same of another. `mine` and `its` are half of their sizes.
const levels=(at,its,mine)=>[at,at-its+mine,at+its-mine];
// Finds the line that a piece is closest to. `list` holds [other piece, how close
// it must be]; the one it already touches may pull from further away.
function lineUp(axis,want,mine,list){
 let best=null;
 for(const [o,near] of list){
  const n=footprint(o),its=axis==='x'?n.half:n.deep,square=o.r%90===0;
  for(const [i,to] of levels(o[axis],its,mine).entries()){
   if(i&&(!square||mine===null))continue;
   const off=Math.abs(to-want);if(off<near&&(!best||off<best.off-1e-6))best={off,to,o,line:i?to+(i===1?-mine:mine):to}
  }
 }
 return best
}
// Which pieces a piece lines up with: rugs with rugs, lamps with the tables below
// them, and what stands on a table with the rest of that table.
// A thing with a top that is there to put something on, not to sit or sleep.
export const isTable=id=>!!items[id].top&&(items[id].tags.includes('table')||!items[id].seat&&!items[id].lie);
const mates=(home,it,skip)=>home.items.filter(o=>{
 if(o===it||o.f!==it.f||skip?.has(o.n))return false;
 const a=kindAt(it),b=kindAt(o);
 if(a==='t'&&b==='f'&&items[o.id].top&&it.y>.04)return !!under(o,it);
 return a==='c'?b==='c'||b==='f'&&isTable(o.id):a==='t'?(b==='t'||b==='f')&&Math.abs(o.y-it.y)<.06:a===b
});
// A piece on the floor: a quarter-metre grid, flush with a wall or with the piece
// beside it, in line with what stands near, and post to post in a row of fences.
// `free` takes the grid away and leaves a light pull. `exact` takes all help away.
// `marks` collects the lines that it was caught by, for the picture.
// Where a pool stands when its open front ends with the floor: the way it looks and that place.
function brink(home,it,x,z,p){
 const q=Math.round(it.r/90)%4,axis=q%2?'x':'z',way=q<2?1:-1,at=home.floors[it.f].tiles,has=n=>at.has(axis==='x'?cell(n,Math.floor(z)):cell(Math.floor(x),n));
 let n=Math.floor(axis==='x'?x:z);if(!has(n))return null;
 while(has(n+way))n+=way;
 return {axis,to:(way>0?n+1:n)-way*(axis==='x'?p.half:p.deep)}
}
export function settle(home,it,x,z,{free=false,exact=false,lot,skip,marks,around}={}){
 const q=items[it.id],row=isRow(it);
 if(isStair(it.id)){it.r=Math.round(it.r/90)%4*90;it.x=Math.floor(x)+.5;it.z=Math.floor(z)+.5}
 else if(exact){it.x=Math.round(x*100)/100;it.z=Math.round(z*100)/100}
 else{
  const joined=row&&join(home,it,x,z,{reach:free?.36:.5,lot});
  if(joined){const {post,...at}=joined;marks?.push({post});return Object.assign(it,at)}
  // The first fence of a row keeps its posts on half metres, so that two rows can meet.
  const grid=free||q.kind==='t'&&it.y>.04?.05:row&&it.r%90===0&&it.s===100?.5:step;it.x=snap(x,grid);it.z=snap(z,grid);
  if(grid===.5&&lot&&!frontAt(lot,it.x,it.z)){if(Math.abs(it.x)>lot.w/2-.1)it.x-=Math.sign(it.x)*.5;if(Math.abs(it.z)>lot.d/2-.1)it.z-=Math.sign(it.z)*.5}
  const square=it.r%90===0,p=footprint(it),list=around?around(x,z,p):mates(home,it,skip),beside=new Map();let bx=free?.1:.32,bz=bx,nx=null,nz=null;
  if((q.kind==='f'||q.kind==='r')&&square){
   for(const w of home.floors[it.f].walls.values())for(const side of [-1,1]){
    if(w.d){
     if(z+p.deep<=w.z+.05||z-p.deep>=w.z+.95)continue;
     const to=w.x+side*(thick/2+p.half),off=Math.abs(to-x);if(off<bx){bx=off;nx=to}
    }else{
     if(x+p.half<=w.x+.05||x-p.half>=w.x+.95)continue;
     const to=w.z+side*(thick/2+p.deep),off=Math.abs(to-z);if(off<bz){bz=off;nz=to}
    }
   }
   // A pool without a rim comes up to the edge of its terrace.
   const rim=it.f&&seamless(it.id)&&brink(home,it,x,z,p);
   if(rim){const {axis,to}=rim;if(Math.abs(to-(axis==='x'?x:z))<.75){if(axis==='x'){bx=0;nx=to}else{bz=0;nz=to}}}
   const reach=free?.1:.2;
   for(const o of list){
    if(o.r%90)continue;
    const n=footprint(o),dx=Math.abs(o.x-x),dz=Math.abs(o.z-z);
    if(dz<Math.max(n.deep,p.deep)*.8)for(const side of [-1,1]){const to=o.x+side*(n.half+p.half),off=Math.abs(to-x);if(off<Math.min(bx,reach)){bx=off;nx=to;beside.set('x',o)}}
    if(dx<Math.max(n.half,p.half)*.8)for(const side of [-1,1]){const to=o.z+side*(n.deep+p.deep),off=Math.abs(to-z);if(off<Math.min(bz,reach)){bz=off;nz=to;beside.set('z',o)}}
   }
  }
  // What is not held by a wall or a neighbour looks for a line: first with the
  // piece it touches, then with those up to four metres away, its own kind first.
  const lines=(axis,want,touch)=>lineUp(axis,want,square&&q.kind!=='c'?axis==='x'?p.half:p.deep:null,list.flatMap(o=>{
   const n=footprint(o),gap=axis==='x'?Math.abs(o.z-z)-n.deep-p.deep:Math.abs(o.x-x)-n.half-p.half,on=Math.abs(o[axis]-want)<=(axis==='x'?n.half+p.half:n.deep+p.deep)+.2;
   if(o===touch)return [[o,free?.16:.3]];
   return on&&gap<4?[[o,(q.kind==='t'?.035:free?.06:.13)+(o.id===it.id&&q.kind!=='t'&&!free?.05:0)]]:[]
  }));
  const lx=nx===null&&lines('x',x,beside.get('z')),lz=nz===null&&lines('z',z,beside.get('x'));
  if(nx!==null)it.x=nx;else if(lx){it.x=lx.to;marks?.push({x:lx.line,z:[lx.o.z,z]})}
  if(nz!==null)it.z=nz;else if(lz){it.z=lz.to;marks?.push({z:lz.line,x:[lz.o.x,x]})}
 }
 const front=lot&&!it.f&&['f','r','t'].includes(q.kind)&&!isStair(it.id)&&!Object.hasOwn(rideSpeed,it.id)&&frontSeat(lot,it.x,it.z,q.kind==='f'?footprint(it):{half:0,deep:0});
 if(front){it.x=Math.round(front.x*100)/100;it.z=Math.round(front.z*100)/100;return it}
 if(lot){const edgeX=lot.w/2-.1,edgeZ=lot.d/2-.1;it.x=clamp(it.x,-edgeX,edgeX);it.z=clamp(it.z,-edgeZ,edgeZ)}
 return it
}
// Whether two things hang on the same side of the same line of wall.
const sameWall=(a,b)=>a.f===b.f&&a.r===b.r&&kindAt(a)==='w'&&kindAt(b)==='w'&&(a.r%180?Math.round(a.x)===Math.round(b.x):Math.round(a.z)===Math.round(b.z));
// A piece on a wall. `hit` names the wall, its side, a point along it and a height.
export function hang(it,{w,side,at,y},free=false,near=[]){
 const q=items[it.id],tall=headOf(it),out=(side==='b'?1:-1)*(thick/2+(it.hung?q.hang[1]*it.s/200:0)),up=it.hung?q.hang[0]:q.up;
 it.r=w.d?side==='b'?90:270:side==='b'?0:180;
 const along=snap(at,free?.05:step);
 if(w.d){it.x=w.x+out;it.z=along}else{it.z=w.z+out;it.x=along}
 let high=y-tall/2;if(!free&&up&&Math.abs(high-up)<.14)high=up;
 it.y=clamp(snap(high,.05),0,Math.max(0,wallHigh-tall));
 // Pictures on one wall hang level with each other, or under each other.
 const long=w.d?'z':'x',pull=free?.05:.1,wide=q.w*it.s/200;let by=pull,bl=pull,ny=it.y,nl=it[long];
 for(const o of near){
  if(o===it||!sameWall(o,it)||Math.abs(o[long]-along)>4)continue;
  const its=headOf(o),half=items[o.id].w*o.s/200;
  for(const to of [o.y+(its-tall)/2,o.y,o.y+its-tall]){const off=Math.abs(to-(y-tall/2));if(off<by&&to>=0&&to+tall<=wallHigh){by=off;ny=to}}
  for(const to of [o[long],o[long]-half+wide,o[long]+half-wide]){const off=Math.abs(to-at);if(off<bl){bl=off;nl=to}}
 }
 it.y=ny;it[long]=nl;return it
}
export const onCeiling=it=>{it.y=Math.max(0,wallHigh-headOf(it));return it};
// The wall square that holds a piece.
function wallBehind(home,it){
 const d=Math.round(it.r/90)%2,at=home.floors[it.f].walls;
 return at.get(d?edge(Math.round(it.x),Math.floor(it.z),1):edge(Math.floor(it.x),Math.round(it.z),0))
}
// The part of a wall that a door or a window takes: from, to and half its width.
const holes={window:[.92,2.12,.38],shutter:[.92,2.12,.49],wide:[.62,2.22,.47],round:[1.17,1.93,.38],archwin:[.72,2.1,.34],stained:[.5,2.2,.38],porthole:[1.14,1.86,.36],heartwin:[1,2,.42]};
// Whether a thing on this square of wall would hide its opening `o`.
function hides(it,w,o){
 const [low,high,half]=holes[openings[o].form]||[0,2.15,.43],mid=(w.d?w.z:w.x)+.5,at=it.r%180?it.z:it.x;
 return Math.abs(at-mid)<half+items[it.id].w*it.s/200-.06&&it.y<high-.08&&it.y+headOf(it)>low+.08
}
// The door or window that a thing on the wall hangs in front of. A curtain may.
export function covered(home,it){
 if(kindAt(it)!=='w'||isDrape(it.id))return null;
 const d=it.r%180?1:0,line=Math.round(d?it.x:it.z),at=d?it.z:it.x,wide=items[it.id].w*it.s/200;
 for(let k=Math.floor(at-wide)-1;k<=at+wide+1;k++){const w=home.floors[it.f].walls.get(d?edge(line,k,1):edge(k,line,0));if(w?.o&&hides(it,w,w.o))return openings[w.o]}
 return null
}
// What already hangs where a door or a window should go.
export const inWay=(home,f,w,o)=>home.items.find(it=>it.f===f&&kindAt(it)==='w'&&!isDrape(it.id)&&(it.r%180?1:0)===w.d&&Math.round(w.d?it.x:it.z)===(w.d?w.x:w.z)&&hides(it,w,o));
// A staircase is placed on the floor it starts from.
export function stairFloor(level,f){
 if(f+1<lotOf(level).floors)return '';
 const next=levelForFloor(f+1);
 if(next&&next<levelForStorey(f+1)||next&&!levelForStorey(f+1))return 'Cần nhà cấp '+next+' để làm sân thượng trên tầng '+(f+1)+'.';
 return !next?'Đây là tầng cao nhất. Đặt cầu thang ở T'+f+' để lên '+shortFloor(level,f)+'.':
  'Cần nhà cấp '+next+' để xây tầng '+(f+2)+'.'+(f?' Muốn lên '+shortFloor(level,f)+' thì đặt thang ở T'+f+'.':'')
}
// Why a piece can't stand here, or '' when it can.
export const vehicleFloor=(id,f)=>f&&Object.hasOwn(rideSpeed,id)?'Đặt xe ở tầng trệt để lái.':'';
export function trouble(home,it,level,existing=false){
 if(!existing&&vehicleFloor(it.id,it.f))return vehicleFloor(it.id,it.f);
 const lot=lotOf(level),wall=kindAt(it)==='w',x=Math.floor(it.x),z=Math.floor(it.z);
 const front=!it.f&&!wall&&frontAt(lot,it.x,it.z);
 if(!inLot(lot,x,z)&&!wall){
  if(!front)return 'Chỗ này nằm ngoài khu đất.';
  if(isStair(it.id)||Object.hasOwn(rideSpeed,it.id))return 'Đảo vườn chỉ để đồ trang trí. Đặt '+(isStair(it.id)?'cầu thang trong nhà':'xe trong sân')+' nhé.';
  return !existing&&kindAt(it)==='f'&&!fits(front,it.x,it.z,footprint(it))?'Món này to hơn chỗ trống ở đây. Dời vào giữa đảo vườn hoặc chọn món nhỏ hơn.':''
 }
 if(isStair(it.id)&&it.f+1>=lot.floors)return stairFloor(level,it.f);
 if(wall){
  if(!wallBehind(home,it))return 'Món này cần một bức tường.';
  const hole=!existing&&covered(home,it);
  return hole?'Chỗ này che mất '+(hole.door?'cửa ra vào':'cửa sổ')+'. Dời sang mảng tường trống nhé.':''
 }
 if(it.f&&!home.floors[it.f].tiles.size)return 'Tầng '+(it.f+1)+' còn trống. Vào Xây nhà vẽ phòng trước nhé.';
 if(it.f&&isStair(it.id)&&!existing){
  const holes=holesOf(home,it.f);
  if(stairCells(it).some(([a,b])=>holes.has(cell(a,b))))return 'Đặt thang lệch sang bên để chừa lối từ tầng dưới.';
 }
 if(it.f&&(!home.floors[it.f].tiles.has(cell(x,z))||holesOf(home,it.f).has(cell(x,z))))return 'Tầng này chưa có sàn ở đây.';
 // Water needs a floor under all of it.
 if(it.f&&!existing&&canSwim(it.id)){
  const p=footprint(it,-.35),holes=holesOf(home,it.f);
  for(let a=it.x-p.half;;a=Math.min(a+.9,it.x+p.half)){
   for(let b=it.z-p.deep;;b=Math.min(b+.9,it.z+p.deep)){
    const k=cell(Math.floor(a),Math.floor(b));if(covers(it,a,b,-.3)&&(!home.floors[it.f].tiles.has(k)||holes.has(k)))return 'Hồ cần nằm trọn trên sàn. Vẽ sân rộng thêm nhé.';
    if(b>=it.z+p.deep)break
   }
   if(a>=it.x+p.half)break
  }
 }
 return ''
}
// Before cutting the new opening, look for clear landings on both floors.
// Keep the exit of any flight below free, even when both rooms have the same centre.
function stairSite(home,it,level){
 const {f}=it,others=home.items.filter(o=>o!==it),ways=walkways({...home,items:others},level);
 const exits=new Set();
 for(const o of others)if(isStair(o.id)&&o.f===f-1){
  const [x,z]=stairStep(o);exits.add(cell(Math.floor(o.x-2*x),Math.floor(o.z-2*z)))
 }
 return trial=>{
  const [dx,dz]=stairStep(trial),at=(f,d)=>({f,x:trial.x+d*dx,z:trial.z+d*dz});
  const bottom=at(f,1.7),top=at(f+1,-1.7);
  if(!ways.free(f,bottom.x,bottom.z)||!ways.free(f+1,top.x,top.z))return false;
  for(const [x,z] of stairCells(trial)){
   if(exits.has(cell(x,z))||!ways.free(f,x+.5,z+.5)||!ways.free(f+1,x+.5,z+.5))return false
  }
  return ways.direct(bottom,at(f,-1))&&ways.direct(top,at(f+1,1))
 }
}
// The nearest open spot around a point, so that a new piece never lands in
// another. It looks in the room of that point first, then in any room, then in
// the garden. Only a full home puts a piece through a wall.
// `front` points at the camera, so that a piece for the garden lands in sight.
export function openSpot(home,it,x,z,level,front){
 const lot=lotOf(level),others=home.items.filter(o=>o!==it&&o.f===it.f&&kindAt(o)==='f'),rooms=roomsOf(home,it.f,lot),here=rooms.at(x,z),tried={...it};
 const turns=isStair(it.id)?[0,90,180,270].map(n=>(it.r+n)%360):[it.r];
 // What is taller than a storey belongs under the sky.
 const garden=c=>c.every(q=>q&&!q.inside),yard={x,z};if(front)for(let n=0;n<24&&rooms.at(yard.x,yard.z)?.inside;n++){yard.x+=front.x*.5;yard.z+=front.z*.5}
 const passes=[...items[it.id].h*it.s/100>storey+.1?[garden]:[],c=>c.every(q=>q===here),c=>c[0]?.inside&&c.every(q=>q===c[0]),garden,()=>true],from={x,z};
 // In front of the gate first where nothing grows, so that a garden stays whole.
 if(!here)passes.unshift(c=>c.every(q=>!q)&&!c.wild);
 if(isStair(it.id)&&home.floors[it.f+1]?.tiles.size){
  const fits=stairSite(home,it,level);
  passes.unshift(c=>c.every(q=>q===c[0])&&fits(tried))
 }
 // Where the piece ends up near a point and the rooms under its corners, or null.
 // The passes ask for the same points again: a full garden and a large pool would
 // otherwise hold up the picture.
 const known=new Map(),span=footprint(it),far0=Math.min(span.half,span.deep)-1.5;
 // Most of a full garden is taken so clearly that settling there cannot help: it moves
 // a piece by less than `slip`, and further only at the edge of the land, on the brink
 // of a terrace. A fence, which looks for a post, and stairs are always tried.
 const solid=items[it.id].kind==='f',firm=solid&&!isRow(it)&&!isStair(it.id),far1=it.f&&seamless(it.id),shapes=new Map(turns.map(r=>[r,footprint({...it,r},-.02)]));
 const boxOf=o=>{const q=footprint(o,-.02);return [o.x,o.z,q.half,q.deep,o]},blocks=solid?others.map(boxOf):[],pals=mates(home,tried).map(boxOf);
 function hopeless(X,Z,r){
  if(!firm)return false;
  const slip=far1||Math.abs(X)>lot.w/2-1||Math.abs(Z)>lot.d/2-1?.8:.36,p=shapes.get(r),w=p.half-slip,d=p.deep-slip;
  if(Z+slip<lot.d/2+1&&(Math.abs(X)+w>lot.w/2+.01||Math.abs(Z)+d>lot.d/2+.01))return true;
  for(const [x,z,half,deep] of blocks)if(Math.abs(x-X)<half+w&&Math.abs(z-Z)<deep+d)return true;
  return false
 }
 // Only what stands within four metres can pull a piece into line.
 const around=(x,z,p)=>{const near=[];for(const [a,b,half,deep,o] of pals)if(Math.abs(a-x)<half+p.half+4.1&&Math.abs(b-z)<deep+p.deep+4.1)near.push(o);return near};
 const taken=(at,p)=>{for(const [x,z,half,deep] of blocks)if(Math.abs(at.x-x)<p.half+half&&Math.abs(at.z-z)<p.deep+deep)return true;return false};
 function look(X,Z,r){
  if((Math.abs(X)>lot.w/2-far0||Math.abs(Z)>lot.d/2-far0)&&!frontAt(lot,X,Z))return null;
  const key=X+','+Z+','+r;if(known.has(key))return known.get(key);
  if(hopeless(X,Z,r)){known.set(key,null);return null}
  settle(home,Object.assign(tried,{r}),X,Z,{lot,around});
  const p=footprint(tried,-.02),corners=[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].map(([i,j])=>[tried.x+p.half*i,tried.z+p.deep*j]);
  const ok=(!!frontAt(lot,tried.x,tried.z)||!corners.some(c=>!inLot(lot,Math.floor(c[0]),Math.floor(c[1]))))&&!taken(tried,p)&&!trouble(home,tried,level);
  const found=ok?{x:tried.x,z:tried.z,r:tried.r,rooms:corners.map(c=>rooms.at(...c))}:null;if(found&&!here)found.rooms.wild=overgrown(home,level,tried);
  known.set(key,found);return found
 }
 for(const fits of passes)for(let ring=0;ring<30;ring++){
  if(!ring)({x,z}=fits===garden?yard:from);
  let best=null,far=1e9;
  for(let a=-ring;a<=ring;a++)for(let b=-ring;b<=ring;b++)for(const r of turns){
   if(Math.max(Math.abs(a),Math.abs(b))!==ring)continue;
   const at=look(x+a*.5,z+b*.5,r);if(!at)continue;
   Object.assign(tried,{x:at.x,z:at.z,r:at.r});if(!fits(at.rooms))continue;
   const d=Math.hypot(at.x-x,at.z-z);if(d<far){far=d;best={x:at.x,z:at.z,r:at.r}}
  }
  if(best)return Object.assign(it,best)
 }
 return settle(home,it,x,z,{lot})
}
// The table or the shelf that takes up this spot, for a thing lowered onto it.
export function topOver(home,it,x,z,skip){
 let best=null;
 for(const o of home.items)if(o.f===it.f&&!skip.has(o.n)&&isTable(o.id))for(const p of placesOf(o.id)){
  const {u,v}=inside(o,x,z),y=o.y+p.y*o.s/100;if(y<1.3&&beyond(p,u,v)<.15&&(!best||y>best.y))best={it:o,p,x,z,y}
 }
 return best
}
// A free place on the nearest table or shelf. A seat, a bed or the top of a high
// cupboard takes a new thing only when no table is near.
export function openTop(home,it,x,z){
 const small=footprint(it),size=items[it.id],list=[];
 for(const o of home.items){
  if(o.f!==it.f||o===it||o.hung&&!items[o.id].top)continue;
  const table=isTable(o.id);
  for(const p of placesOf(o.id)){
   if(!table&&!holds(o,p,it,size))continue;
   const y=o.y+p.y*o.s/100,last=table&&(y<1.5||kindAt(o)==='w')?0:4,on=home.items.filter(t=>t!==it&&t!==o&&kindAt(t)==='t'&&t.f===o.f&&Math.abs(t.y-y)<.08&&covers(o,t.x,t.z,.05));
   for(let a=-3;a<=3;a++)for(let b=-1;b<=1;b++){
    const at=keepOn(o,p,{...outside(o,p.x+a/3*p.w,p.z+b*p.d),r:it.r,s:it.s},size);
    if(on.some(t=>{const n=footprint(t,-.01);return Math.abs(t.x-at.x)<n.half+small.half&&Math.abs(t.z-at.z)<n.deep+small.deep}))continue;
    const far=Math.hypot(at.x-x,at.z-z);if(far<7)list.push({x:at.x,z:at.z,y,far:far+last+Math.abs(a)*.02})
   }
  }
 }
 const best=list.sort((a,b)=>a.far-b.far)[0];
 if(best){it.x=best.x;it.z=best.z;it.y=best.y;return true}
 return false
}
// A free stretch of wall. `tall` says which walls stand in full view.
export function openWall(home,it,x,z,tall){
 const p=footprint(it),hung=home.items.filter(o=>o!==it&&o.f===it.f&&kindAt(o)==='w'),list=[],drape=isDrape(it.id);
 for(const w of home.floors[it.f].walls.values()){
  if(!tall(w))continue;
  for(const side of ['a','b']){
   const trial=hang({...it},{w,side,at:(w.d?w.z:w.x)+.5,y:(it.hung?items[it.id].hang[0]:items[it.id].up)+headOf(it)/2});
   // It must face the point the player looks at.
   if((w.d?x-w.x:z-w.z)*(side==='b'?1:-1)<=0||covered(home,trial))continue;
   const hits=hung.some(o=>sameWall(o,trial)&&Math.abs(w.d?o.z-trial.z:o.x-trial.x)<p.w+footprint(o).w&&o.y<trial.y+headOf(trial)&&trial.y<o.y+headOf(o));
   // A curtain looks for a window. Everything else leaves the squares with a door alone.
   list.push({trial,far:Math.hypot(trial.x-x,trial.z-z)+(hits?20:0)+(!w.o?0:drape&&!openings[w.o].door?-3:6)})
  }
 }
 const best=list.sort((a,b)=>a.far-b.far)[0]?.trial;
 if(best){for(const k of ['x','y','z','r'])it[k]=best[k];return true}
 return false
}
// From a table or the floor to the wall and back.
export function hangUp(home,it,tall){
 const was={...it};it.hung=1;
 if(openWall(home,it,was.x,was.z,tall)||openWall(home,it,was.x,was.z,()=>true))return true;
 delete it.hung;Object.assign(it,was);return false
}
export function takeDown(home,it,level){
 delete it.hung;it.y=0;
 if(items[it.id].kind!=='t'||!openTop(home,it,it.x,it.z))openSpot(home,it,it.x,it.z,level);
 return it
}

// ---- Building ---------------------------------------------------------------
export const span=(a,b)=>({x1:Math.min(a.x,b.x),z1:Math.min(a.z,b.z),x2:Math.max(a.x,b.x)+1,z2:Math.max(a.z,b.z)+1});
export const canCarry=(home,f,{x1,z1,x2,z2})=>{for(let x=x1;x<x2;x++)for(let z=z1;z<z2;z++)if(!carried(home,f,x,z))return false;return true};
export function layFloor(home,f,{x1,z1,x2,z2},tile){for(let x=x1;x<x2;x++)for(let z=z1;z<z2;z++)setTile(home,f,x,z,tile)}
// Walls right round a rectangle and a floor inside. Walls that are there stay.
export function layRoom(home,f,box,{tile=0,paper=0,face=0}={}){
 const {x1,z1,x2,z2}=box,at=home.floors[f].walls;layFloor(home,f,box,tile);
 const side=(x,z,d,key)=>{const old=at.get(edge(x,z,d));old?old[key]=paper:setWall(home,f,x,z,d,{a:face,b:face,[key]:paper})};
 for(let x=x1;x<x2;x++){side(x,z1,0,'b');side(x,z2,0,'a')}
 for(let z=z1;z<z2;z++){side(x1,z,1,'b');side(x2,z,1,'a')}
}
// The straight run of wall between two corners of the grid.
export function wallRun(a,b){
 const flat=Math.abs(b.x-a.x)>=Math.abs(b.z-a.z),out=[];
 if(flat)for(let x=Math.min(a.x,b.x);x<Math.max(a.x,b.x);x++)out.push([x,a.z,0]);
 else for(let z=Math.min(a.z,b.z);z<Math.max(a.z,b.z);z++)out.push([a.x,z,1]);
 return out
}
export function layWall(home,f,run,paper=0){let n=0;for(const [x,z,d] of run)if(!home.floors[f].walls.has(edge(x,z,d))){setWall(home,f,x,z,d,{a:paper,b:paper});n++}return n}
export function wipe(home,f,{x1,z1,x2,z2},{tiles=true}={}){
 const at=home.floors[f];let n=0;
 for(const [k,w] of at.walls)if(w.d?w.x>=x1&&w.x<=x2&&w.z>=z1&&w.z<z2:w.z>=z1&&w.z<=z2&&w.x>=x1&&w.x<x2)at.walls.delete(k)&&n++;
 if(tiles)for(let x=x1;x<x2;x++)for(let z=z1;z<z2;z++)if(at.tiles.delete(cell(x,z)))n++;
 return n
}
export const upstairsFalls=(home,level)=>home.floors.slice(1,lotOf(level).floors).some((q,i)=>[...q.tiles.values()].some(t=>!carried(home,i+1,t.x,t.z)));
// ---- Papers and floors ------------------------------------------------------
// How much one touch changes, from a single square of wall to every room.
export const scopes={w:['one','line','room','out','all'],f:['one','room','all']};
// The room that a wall side looks into. Nothing means the open air.
const beside=(area,w,s)=>{const [x,z]=s==='b'?[w.x,w.z]:w.d?[w.x-1,w.z]:[w.x,w.z-1],room=area.at(x+.5,z+.5);return room?.inside?room:null};
// What a touch at `spot` ({f, o: a wall or a square of floor, n: 'a', 'b' or 'id'})
// changes, as pairs of a thing and the name of its side.
// Apply glass as a single structural panel. Switching back to paint restores
// a plain opposite face, without destroying wallpaper on unrelated walls.
export function finishChanges(targets,k,id){
 const changes=[],seen=new Set(),both=new Map();
 if(k==='w'&&!glassWall(id))for(const [o,n] of targets)both.set(o,(both.get(o)||0)|(n==='a'?1:2));
 for(const [o,n] of targets){
  if(k==='w'&&glassWall(id)){
   if(seen.has(o))continue;
   seen.add(o);
   if(o.a!==id||o.b!==id)changes.push([o,'a',id,'b',id]);
  }else{
   const other=n==='a'?'b':'a',replace=k==='w'&&both.get(o)!==3&&glassWall(o[other]);
   if(o[n]!==id||replace)changes.push(replace?[o,n,id,other,0]:[o,n,id])
  }
 }
 return changes
}
export function reach(home,level,kind,scope,spot){
 const lot=lotOf(level),floors=home.floors.slice(0,lot.floors).map((q,f)=>({q,f})),area=f=>roomsOf(home,f,lot);
 if(scope==='one')return [[spot.o,spot.n]];
 if(kind==='f'){
  const squares=(f,keep)=>{const rooms=area(f);return [...home.floors[f].tiles.values()].filter(t=>keep(rooms.at(t.x+.5,t.z+.5),rooms)).map(t=>[t,'id'])};
  if(scope==='all')return floors.flatMap(({f})=>squares(f,r=>r?.inside));
  return squares(spot.f,(r,rooms)=>{const room=rooms.at(spot.o.x+.5,spot.o.z+.5);return r===room||!r?.inside&&!room?.inside})
 }
 const outside=({q,f})=>{const rooms=area(f);return [...q.walls.values()].flatMap(w=>['a','b'].filter(s=>!beside(rooms,w,s)).map(s=>[w,s]))};
 if(scope==='out')return floors.flatMap(outside);
 if(scope==='all')return floors.flatMap(({f})=>area(f).list.filter(r=>r.inside).flatMap(r=>[...sidesOf(home,f,r)]));
 const rooms=area(spot.f),room=beside(rooms,spot.o,spot.n);
 if(scope==='room')return room?[...sidesOf(home,spot.f,room)]:outside(floors[spot.f]);
 // Along the wall until it ends, turns, or another wall meets it on this side.
 const {o:w,n:s}=spot,walls=home.floors[spot.f].walls,out=[[w,s]];
 for(const way of [-1,1])for(let k=way;;k+=way){
  const next=walls.get(w.d?edge(w.x,w.z+k,1):edge(w.x+k,w.z,0)),joint=k+(way<0?1:0),
   meets=w.d?walls.get(edge(s==='b'?w.x:w.x-1,w.z+joint,0)):walls.get(edge(w.x+joint,s==='b'?w.z:w.z-1,1));
  if(!next||meets||beside(rooms,next,s)!==room)break;
  out.push([next,s])
 }
 return out
}
// Pieces whose wall or floor is gone go back to the store room.
export function sweep(home,level){
 const lost=home.items.filter(it=>trouble(home,it,level,true));
 if(lost.length)storePieces(home,lost);
 return lost
}
export {addItem,between,groundAt};
