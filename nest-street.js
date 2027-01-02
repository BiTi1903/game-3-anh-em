import * as T from './three.module.min.js?v=0c5c727eaeac';
import {bridges,items,isStair,rideSpeed} from './nest-data.js?v=0c5c727eaeac';
import {vehicleAt} from './nest-seats.js?v=0c5c727eaeac';
import {kit} from './nest-kit.js?v=0c5c727eaeac';
import {model} from './nest-models.js?v=0c5c727eaeac';
import {bodyOf} from './nest-motion.js?v=0c5c727eaeac';
import {islandSteps,buildFloor,buildWalls,buildRoof,lampPicture,dayPicture,tallRule,wallSides,freeGroup} from './nest-build.js?v=0c5c727eaeac';
import {roomsOf,lotOf,risen,builtFloors,groundAt,cell,edge,kindAt,lean} from './nest-rules.js?v=0c5c727eaeac';
import {leafy,roofPicture} from './nest-sky.js?v=0c5c727eaeac';
import {loadClay} from './nest-sculpt.js?v=0c5c727eaeac';
import {dimmed,flood,isDark} from './nest-dusk.js?v=0c5c727eaeac';
import {buildMeadow,yardGlow} from './nest-meadow.js?v=0c5c727eaeac';
import {deeper} from './nest-fronts.js?v=0c5c727eaeac';
import {cornerMesh} from './nest-season.js?v=0c5c727eaeac';
import {stageOf} from './nest-finds.js?v=0c5c727eaeac';
import {sips} from './nest-loading.js?v=0c5c727eaeac';
// The islands beside a home and the bridges that lead to them. A home stands in
// the middle of its own world, so a player who crosses is moved, together with
// the camera, by the distance between the two homes and never notices.
const gap=8,lap=.35;
// Where the bridge starts and where the other home stands. side: 1 right, -1 left.
export function crossing(level,other,side,near='wood',farStyle='wood'){
 const a=lotOf(level),b=lotOf(other),from=a.w/2+1.5,z=a.d/2-2.2;
 const arch=[near,farStyle].some(key=>key==='rainbow'||key==='city')?0:.5;
 return {side,z,near,farStyle,arch,from:side*from,to:side*(from+gap),x:side*(from+gap+b.w/2+1.5),dz:z-(b.d/2-2.2),ax:side*from,az:z,bx:side*(from+gap),bz:z,ux:side,uz:0,lap,len:gap+lap*2}
}
// The third and the fourth neighbour stand behind the home, to the right, and in front
// of it, to the left: there they never hide each other, the front door or the jetty
// from the usual view. The bridge leaves the back edge of one home for the front edge
// of the other, at a spring that gives way to it. It slants where the home behind it
// is much smaller, so that the one in front does not stand before its door.
export const springAt={front:-.62,back:.5};
export function slant(level,other,slot,near='wood',farStyle='wood',wide=gap){
 const [a,b]=[level,other].map(v=>{const q=lotOf(v);return {X:q.w/2+1.5,Z:q.d/2+1.5}}),behind=slot===2,side=behind?1:-1;
 const [front,back]=behind?[a,b]:[b,a],over=side*Math.max(0,springAt.back*front.X+springAt.front*back.X+1),here=behind?springAt.back:springAt.front,there=behind?springAt.front:springAt.back;
 const ax=here*a.X,az=-side*a.Z,bx=ax+over,bz=az-side*wide,far=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/far,uz=(bz-az)/far;
 const half=Math.max(bridges[near].half,bridges[farStyle].half),more=lap+half*Math.abs(ux/uz),arch=[near,farStyle].some(key=>key==='rainbow'||key==='city')?0:.5;
 return {side,near,farStyle,arch,ax,az,bx,bz,ux,uz,lap:more,len:far+more*2,x:bx-there*b.X,dz:bz-side*b.Z}
}
// Where every neighbour stands. list: [{slot,level,near,farStyle}]. The home behind
// moves back as far as the one on the right is deep.
export function layout(level,list){
 const right=list.find(n=>n.slot===0),deep=v=>lotOf(v).d+3;
 return list.map(n=>n.slot<2?crossing(level,n.level,n.slot?-1:1,n.near,n.farStyle):
  slant(level,n.level,n.slot,n.near,n.farStyle,n.slot===2&&right?Math.max(gap,deep(right.level)-deep(level)+5.5):gap))
}
// Ease two different widths into the same seam. Each side supplies half the deck.
const height=(c,u)=>Math.sin(u*Math.PI)*c.arch;
function width(c,u){
 const a=bridges[c.near].half,b=bridges[c.farStyle].half;
 return a+(b-a)*(.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,(u-.3)/.4))))
}
export function planks(c,x,z){
 const dx=x-c.ax,dz=z-c.az,u=(dx*c.ux+dz*c.uz+c.lap)/c.len;
 return u>=0&&u<=1&&Math.abs(dz*c.ux-dx*c.uz)<=width(c,u)?height(c,u):null
}
export function bridge(where,paint){
 // Shaped along x. One that leads another way is turned at the end.
 const c=where.uz?{...where,side:1,from:0,z:0}:where,{len}=c,k=kit(17),out=new T.Group(),gold=[0xf6c358,'metal'],glow=color=>[color,'glow'];
 const at=u=>c.from+c.side*(u*len-c.lap),point=(u,s,dy=0)=>[at(u),height(c,u)+dy,c.z+s*width(c,u)];
 // Mirror each owner's design around the shared midpoint.
 for(const [far,key] of [[false,c.near],[true,c.farStyle]]){
  const u=t=>far?1-t/2:t/2,spot=(t,s,h)=>point(u(t),s,h);
  const wood=key==='wood',city=key==='city',cloud=key==='cloud',rainbow=key==='rainbow',royal=key==='royal';
  const deck=wood?[0xc58e54,'wood']:city?0x24335e:cloud?0xc2eaff:royal?0x6d468f:[0x65dec0,'pearl'];
  const edge=wood?[0x945734,'wood']:city?glow(0x4cf3ff):cloud?0xffffff:royal?gold:[0x17666d,'gloss'];
  const road=(left,right,dy,color)=>k.weave((a,b)=>point(u(a),left+b*(right-left),dy),14,3,color,(far?-1:1)*c.side>0);
  if(wood){
   const boards=Math.round(len*1.6);
   for(let i=0;i<boards;i++){
    const v=u((i+.5)/boards);
    k.at(at(v),height(c,v),c.z,{rz:c.side*Math.cos(v*Math.PI)*c.arch*Math.PI/len},()=>k.box(0,-.075,0,len/boards/2-.017,.075,width(c,v)*2,i%3?deck:[0xb47946,'wood'],.008))
   }
  }else if(rainbow){
   const colors=[0xff4f84,0xff9355,0xffdf4a,0x40e892,0x40d9ff,0x5372ff,0xbb61fd];
   colors.forEach((color,i)=>road(-1+i*2/7,-1+(i+1)*2/7,0,[color,'soft']))
  }else road(-1,1,0,deck);
  for(const s of [-1,1]){
   const rail=(a,b,h,sag,r,color)=>k.tube(Array.from({length:9},(_,i)=>spot(a+(b-a)*i/8,s,h-sag*Math.sin(i/8*Math.PI))),r,color,{steps:14,s:6});
   rail(0,1,-.07,0,.082,edge);
   if(cloud||rainbow){
    for(let i=0;i<9;i++){
     const t=(i+.5)/9,[x,y,z]=spot(t,s,0),r=cloud?.34+.16*Math.cos(i*2)**2:.22;
     k.ball(x,y-.115,z,r,r*.79,r,[i%2?0xf2f8ff:0xcdeaff,'pearl'],12);
     if(i%3===1)k.at(x,y+.53,z,{ry:Math.PI/2},()=>k.slab(0,0,0,'star',.27,.27,.075,glow(0xffdd6b)))
    }
    if(cloud)for(let i=0;i<6;i++)k.ball(...spot((i+.5)/6,s*.52,-.24),.59,.26,.86,0xe4f4ff,12)
   }else if(city){
    road(s*.84,s*.88,.012,edge);
    if(s===1)for(let i=0;i<4;i++)k.box(...spot((i+.5)/4,0,.005),.58,.012,.076,0xffedb5,.003);
    const [x,y,z]=spot(.3,s,0);k.box(x,y-.2,z,.21,2.62,.18,0x202955);k.box(x,y+2.42,z,.23,.12,.21,edge);
    for(let i=0;i<=6;i++)k.rod(x,y+2.24,z,...spot(i/6,s,.15),.017,i%2?0xce9bff:edge);
    rail(0,1,.28,0,.045,edge)
   }else{
    for(let i=0;i<=4;i++){
     if(i===4&&far)continue;
     const [x,y,z]=spot(i/4,s,0),h=royal?1.12:.78;
     k.rod(x,y-.12,z,x,y+h,z,i%2?.036:.065,edge);
     if(i%2===0){
      k.cyl(x,y+h-.09,z,.111,.075,gold,{s:8});k.ball(x,y+h+.043,z,.105,.13,.105,glow(royal?0xffb6fa:0xffdf84),10);
      if(royal)k.cyl(x,y+h+.14,z,.165,.29,gold,{top:.005,s:8})
     }
    }
    for(let i=0;i<4;i++){
     rail(i/4,(i+1)/4,royal?.98:.68,wood?.16:royal?.29:0,.029,wood?0xffdd98:gold);
     rail(i/4,(i+1)/4,.31,wood?.09:0,.018,edge)
    }
    if(!wood)road(.83*s,.89*s,.012,gold)
   }
  }
 }
 for(const [key,g] of Object.entries(k.finish(false))){const m=new T.Mesh(g,paint[key]);m.receiveShadow=true;out.add(m)}
 if(where.uz){out.position.set(where.ax,0,where.az);out.rotation.y=Math.atan2(-where.uz,where.ux)}
 return out
}
function plate(text){
 const el=document.createElement('canvas');el.width=512;el.height=132;const g=el.getContext('2d');
 g.fillStyle='#fffcf3';g.strokeStyle='#c08d58';g.lineWidth=9;g.beginPath();g.roundRect(8,8,496,110,38);g.fill();g.stroke();
 let size=54;do{g.font='800 '+size+'px Nunito,sans-serif';size-=4}while(size>24&&g.measureText(text).width>440);
 g.fillStyle='#2f2461';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,65);
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(3.1,.8,1);s.raycast=()=>{};return s
}
// Everything in a yard as one piece for each material: nobody moves it, and a
// phone draws two or three things instead of a hundred.
function gather(yard){
 yard.updateMatrixWorld(true);const sets=new Map(),v=new T.Vector3(),turned=new T.Matrix3();
 yard.traverse(m=>{if(m.isMesh){if(!sets.has(m.material))sets.set(m.material,[]);sets.get(m.material).push(m)}});
 return [...sets].map(([mat,all])=>()=>{
  const names=Object.keys(all[0].geometry.attributes),size=all.reduce((n,m)=>n+m.geometry.attributes.position.count,0),out=new T.BufferGeometry(),index=[];
  for(const key of names){const k=all[0].geometry.attributes[key].itemSize;out.setAttribute(key,new T.Float32BufferAttribute(new Float32Array(size*k),k))}
  let from=0;
  for(const {geometry:g,matrixWorld} of all){
   const n=g.attributes.position.count;turned.getNormalMatrix(matrixWorld);
   for(const key of names){
    const q=g.attributes[key],to=out.attributes[key].array,k=out.attributes[key].itemSize;if(!q)continue;
    for(let i=0,at=from*k;i<n;i++,at+=k){v.fromBufferAttribute(q,i);if(key==='position')v.applyMatrix4(matrixWorld);else if(key==='normal')v.applyNormalMatrix(turned);v.toArray(to,at)}
   }
   if(g.index)for(const i of g.index.array)index.push(i+from);else for(let i=0;i<n;i++)index.push(i+from);
   from+=n
  }
  out.setIndex(index);return new T.Mesh(out,mat)
 })
}
// The lamps of a home and its roofs, each painted into a small map from above.
// It reaches over the terraces in front once something stands there.
export const mapBox=(lot,home)=>({x:-lot.w/2-1,z:-lot.d/2-1,w:lot.w+2,d:lot.d+2+(home.items.some(i=>!i.f&&i.z>lot.d/2+1)?Math.ceil(deeper(lot))+1:0)});
// Joins the maps of homes that stand side by side. Where no home stands there is
// no lamp, no shadow and open sky; above its last floor a home repeats that one.
// tiles: [{map,box,rows}], the first one is always the home in the middle.
export function joined(tiles){
 if(tiles.length<2)return tiles[0];
 const x=Math.min(...tiles.map(t=>t.box.x)),z=Math.min(...tiles.map(t=>t.box.z)),w=Math.max(...tiles.map(t=>t.box.x+t.box.w))-x,d=Math.max(...tiles.map(t=>t.box.z+t.box.d))-z,rows=Math.max(...tiles.map(t=>t.rows)),
  // Homes behind and in front of each other may ask for more than a phone can hold in one
  // picture: then every second point is enough.
  first=tiles[0].map,full=first.image.width/tiles[0].box.w,skip=Math.round(d*full)*rows>4096?2:1,per=full/skip,W=Math.round(w*per),D=Math.round(d*per),data=new Uint8Array(W*D*rows*4);
 for(let i=3;i<data.length;i+=4)data[i]=255;
 for(const {map:{image},box,rows:own} of tiles){
  const long=image.width*4,deep=image.height/own,i=Math.round((box.x-x)*per),j=Math.round((box.z-z)*per);
  if(skip<2)for(let f=0;f<rows;f++)for(let n=0;n<deep;n++){const at=(Math.min(f,own-1)*deep+n)*long;data.set(image.data.subarray(at,at+long),((f*D+j+n)*W+i)*4)}
  else for(let f=0;f<rows;f++)for(let n=0;n*skip<deep&&j+n<D;n++)for(let m=0;m*skip<image.width&&i+m<W;m++){
   const at=((Math.min(f,own-1)*deep+n*skip)*image.width+m*skip)*4,to=((f*D+j+n)*W+i+m)*4;for(let c=0;c<4;c++)data[to+c]=image.data[at+c]
  }
 }
 const map=new T.DataTexture(data,W,D*rows);map.magFilter=first.magFilter;map.minFilter=first.minFilter;map.needsUpdate=true;return {map,box:{x,z,w,d},rows}
}
// A neighbour's home. It is looked at in the same way as the home in the middle:
// with its roof, or without it down to one floor, and with the same walls cut
// away. Each piece is made when a view first needs it, a little at a time, so
// that the player who is walking here never stops.
function house(out,{home,level,finds,shine},at,{low,cpu,paint}){
 const lot=lotOf(level),options={low,paint},made=new Map(),groups=new Map(),rooms=home.floors.slice(0,lot.floors).map((_,f)=>roomsOf(home,f,lot)),
  top=rooms.reduce((n,_,f)=>home.floors[f].walls.size||home.floors[f].tiles.size?f:n,0);
 // Furniture by what hides it: a roof, a floor above, or the wall that it hangs on.
 const most=rooms.map(()=>cpu?{in:12,out:6}:low?{in:18,out:14}:{in:90,out:46}),size=it=>{const q=items[it.id];return q.w*q.d*q.h};
 for(const it of home.items.filter(it=>it.f<lot.floors).sort((a,b)=>size(b)-size(a))){
  const q=items[it.id],where=rooms[it.f].at(it.x,it.z)?.inside?'in':'out';if(where==='out'&&!'fr'.includes(q.kind)||!most[it.f][where])continue;most[it.f][where]--;
  let lid=isStair(it.id)?it.f+2:it.f+1,key='';while(lid<lot.floors&&!home.floors[lid].tiles.has(cell(Math.floor(it.x),Math.floor(it.z))))lid++;
  const wall=kindAt(it)==='w'?wallOf(home,it):null;
  if(wall)key=[wall.d,wall.d?wall.x:wall.z,...sides(rooms[it.f],wall).map(r=>r?.inside?1:0)].join('');
  // The four quarters of a yard apart, so that a phone skips those out of the picture.
  key=[where,it.f,lid,key,where==='out'?+(it.x>0)+2*(it.z>0):0,
   // A vehicle by itself: it is out of sight while somebody drives it.
   Object.hasOwn(rideSpeed,it.id)?it.n:''].join();if(!groups.has(key))groups.set(key,{where,f:it.f,lid:lid<lot.floors?lid:99,wall,list:[]});groups.get(key).list.push(it)
 }
 // Where the camera stands, for the walls of the floor in view.
 const lines=home.floors.map(q=>wallSides(q.walls)),floorOf=v=>v.out?lot.floors-1:Math.min(v.f,top);
 const sideOf=v=>v.cam?lines[floorOf(v)]({...v.cam,x:v.cam.x-at.x,z:v.cam.z-at.dz}):{key:v.face.join(),side:w=>v.face[w.d?0:1]};
 async function furnish(list,rest,gone){
  const yard=new T.Group(),all=new T.Group();
  for(const it of list){
   const g=model(it.id,it.c,.75,it.hung,shine?.[it.id]||0);await rest();if(gone())return null;if(g.wait)continue;
   const b=bodyOf(g,key=>key==='glass'?paint.glass:it.off?paint.off:leafy(it.id)?paint.leaf:paint.solid,{plain:true});
   const {t,x,y,z}=lean(it);b.position.set(it.x+x,it.y+y+groundAt(home,it.f,it.x,it.z)+(items[it.id].kind==='r'?.006:0),it.z+z);b.rotation.set(0,it.r*Math.PI/180,t);b.scale.setScalar(it.s/100);yard.add(b)
  }
  for(const piece of gather(yard)){all.add(piece());await rest();if(gone()){freeGroup(all);return null}}
  return all
 }
 // What this view shows: the building first, then what stands in it.
 function wanted(v){
  const f=floorOf(v),build=[['island',()=>islandSteps(home,level,{...options,thin:true})],['meadow',()=>buildMeadow(home,level,{...options,cpu,thin:true,rooms:rooms[0]})]],rule=tallRule(rooms[f],v.walls,v.walls==='cut'?sideOf(v).side:null),cut=v.walls==='cut'&&!v.out?[...home.floors[f].walls.values()].map(w=>+!!rule(w)).join(''):'';
  for(let g=0;g<=f;g++){
   const {walls,tiles}=home.floors[g],how=v.out||g<f?'full':v.walls==='cut'?'cut'+cut:v.walls;
   if(g?tiles.size:!v.out)build.push(['floor'+g,()=>buildFloor(home,g,{...options,area:rooms[g]})]);
   if(walls.size)build.push(['walls'+g+how,()=>buildWalls(home,g,rooms[g],{tall:how==='full'?()=>true:rule,...options})]);
   if(v.out)build.push(['roof'+g,()=>buildRoof(home,g,rooms,options)])
  }
  if(v.season)build.push(['corner'+v.season,()=>cornerMesh(home,level,v.season,stageOf(finds,v.season),options)||new T.Group()]);
  return {build,fill:[...groups].filter(([,q])=>!missing.has(q.list[0])&&(v.out?q.where==='out':q.f<=f&&f<q.lid&&(!q.wall||q.f<f||rule(q.wall))))}
 }
 const dark=isDark(home),put=(key,o,on)=>{if(dark&&!groups.has(key))dimmed(o,paint,true);o.traverse(q=>{q.castShadow=false;q.raycast=()=>{}});o.visible=on;o.name=key;made.set(key,o);out.add(o);still(o)};
 let whole=false,missing=new Set(),told='';
 return {
  // Which vehicles are not in their places. True when that has changed.
  miss(list){const key=list.join('|');if(key===told)return false;told=key;missing=new Set(list.map(q=>vehicleAt(home.items,...q)));return true},
  maps:null,sides:v=>sideOf(v).key,
  paintMaps(){const box=mapBox(lot,home);const rows=risen(home,level);this.maps={rows,box,lamp:lampPicture({...home,items:[...home.items,...yardGlow(home,level,rooms[0])]},rows,box,0),roof:roofPicture(home,rows,box,rooms),day:flood(dayPicture(home,rows,box,rooms),!isDark(home))}},
  // Until the new pieces are ready the old ones stay. False when nobody waits any more.
  async show(v,{rest,gone,seen}){
   const {build,fill}=wanted(v),names=new Set([...build,...fill].map(q=>q[0]));
   for(const [key,make] of build)if(!made.has(key)){
    let o=make();
    // The island comes in steps, see islandSteps().
    if(o.next){let step;while(!(step=o.next()).done){await rest();if(gone())return false}o=step.value}
    // A roof with a sculpted animal on it is made again when the animals are here.
    if(o.userData.wait){freeGroup(o);await loadClay(low).catch(()=>{});if(gone())return false;o=make()}
    put(key,o,!whole);await rest();if(gone())return false
   }
   whole=true;for(const [key,o] of made)o.visible=names.has(key);
   // A few cut walls are kept for a camera that turns back.
   const spare=[...made.keys()].filter(key=>key.startsWith('walls')&&!names.has(key));for(const key of spare.slice(0,-(low?3:9))){freeGroup(made.get(key));made.delete(key)}
   seen();
   for(const [key,{list}] of fill)if(!made.has(key)){const o=await furnish(list,rest,gone);if(!o)return false;put(key,o,true);seen()}
   return true
  },
  end(){this.maps?.lamp.dispose();this.maps?.roof.dispose();this.maps?.day.dispose();this.maps=null}
 }
}
const wallOf=(home,it)=>{const d=Math.round(it.r/90)%2,at=home.floors[it.f].walls;return at.get(d?edge(Math.round(it.x),Math.floor(it.z),1):edge(Math.floor(it.x),Math.round(it.z),0))};
const sides=(area,w)=>[area.where.get(w.d?cell(w.x-1,w.z):cell(w.x,w.z-1)),area.where.get(cell(w.x,w.z))];
// Nothing next door moves: its places are worked out once.
const still=o=>{o.updateWorldMatrix(true,true);o.traverse(q=>{q.matrixAutoUpdate=false})};
export function street({world,extras,low,cpu,paint,level,changed,redraw}){
 const tip=new T.Box3();let list=[],seen='',round=0,shown=true,sight=null,looked='';
 // Brings every home to the current view. A newer call takes over.
 async function work(){
  const turn=++round,rest=sips(7),gone=()=>turn!==round;if(!sight)return;
  for(const n of [...list]){
   if(!cpu&&!n.house.maps){n.house.paintMaps();changed(shown?list:[]);await rest();if(gone())return}
   if(!await n.house.show(sight,{rest,gone,seen:redraw}))return
  }
 }
 function clear(){for(const n of list){freeGroup(n.group);n.house.end();if(n.sign){n.sign.material.map.dispose();n.sign.material.dispose();n.sign.removeFromParent()}}list=[];seen='';round++}
 return {
  // next: [{slot,key,name,home,level}]
  async set(next){
   const key=next.map(n=>[n.slot,n.key,n.name,n.level,n.near,n.farStyle]).join('|')+level();if(key===seen)return;clear();seen=key;
   // The bridges first: they are what the player looks for.
   const places=layout(level(),next);
   for(const [i,n] of next.entries()){
    const c=places[i],group=new T.Group(),far=new T.Group();far.position.set(c.x,0,c.dz);group.add(far,bridge(c,paint));group.visible=shown;world.add(group);still(group);
    let sign=null;if(!cpu){sign=plate(n.name);sign.position.set(c.ax+c.ux*.5,2.15,c.az+c.uz*.5);sign.visible=shown;extras.add(sign)}
    list.push({...n,...c,levels:builtFloors(n.home,n.level),group,far,sign,house:house(far,n,c,{low,cpu,paint})})
   }
   changed(list);
   await work()
  },
  // How the home in the middle is looked at: {out,walls,f,season} with the place of
  // the camera from above, `cam`, or its turn behind the player, `face`.
  view(v){const key=(v.season||'')+(v.out?'out':v.f+v.walls+(v.walls==='cut'?this.sides(v):''));if(key===looked)return;looked=key;sight=v;if(list.length)work()},
  miss(listOf){let was=false;for(const n of list)was=n.house.miss(listOf(n.id||''))||was;if(was)work()},
  sides:v=>shown?list.map(n=>n.house.sides(v)).join('|'):'',
  // The maps of the homes in sight, in the world of the home in the middle.
  maps:()=>shown?list.filter(n=>n.house.maps).map(n=>{const {box,...rest}=n.house.maps;return {...rest,box:{...box,x:box.x+n.x,z:box.z+n.dz}}}):[],
  show(on){let was=false;shown=on;for(const n of list){was||=n.group.visible!==on;n.group.visible=on;if(n.sign)n.sign.visible=on}if(was)changed(on?list:[])},
  clear(){if(list.length){clear();changed(list)}},
  get list(){return list},
  // The highest roof or tree next door.
  top(){let y=0;if(shown)for(const n of list)y=Math.max(y,tip.setFromObject(n.far).max.y);return y},
  ground(x,z){for(const c of list){const y=planks(c,x,z);if(y!==null)return y}return null},
  // The bridge or the home that a finger points at.
  at(x,z){return list.find(n=>planks(n,x,z)!==null||Math.abs(x-n.x)<lotOf(n.level).w/2+2.5&&Math.abs(z-n.dz)<lotOf(n.level).d/2+2)||null},
  // The home below somebody in the air.
  over(x,z){return shown&&list.find(n=>Math.abs(x-n.x)<lotOf(n.level).w/2+1&&Math.abs(z-n.dz)<lotOf(n.level).d/2+1)||null},
  // The bridge whose first planks are close to somebody.
  near(x,z,far=2.6){return list.find(n=>Math.hypot(Math.max(0,Math.abs((x-n.ax)*n.ux+(z-n.az)*n.uz)-.4),(z-n.az)*n.ux-(x-n.ax)*n.uz)<far)||null}
 }
}
