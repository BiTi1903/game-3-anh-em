import * as T from './three.module.min.js?v=bbb9f09dd6e0';
import {items} from './nest-data.js?v=bbb9f09dd6e0';
import {kit} from './nest-kit.js?v=bbb9f09dd6e0';
import {model} from './nest-models.js?v=bbb9f09dd6e0';
import {bodyOf} from './nest-motion.js?v=bbb9f09dd6e0';
import {buildIsland,buildFloor,buildWalls,buildRoof,lampPicture,tallRule,freeGroup} from './nest-build.js?v=bbb9f09dd6e0';
import {roomsOf,lotOf,groundAt,cell,edge,lean} from './nest-rules.js?v=bbb9f09dd6e0';
import {leafy,roofPicture} from './nest-sky.js?v=bbb9f09dd6e0';
import {cornerMesh} from './nest-season.js?v=bbb9f09dd6e0';
import {stageOf} from './nest-finds.js?v=bbb9f09dd6e0';
import {sips} from './nest-loading.js?v=bbb9f09dd6e0';
// The islands beside a home and the bridges that lead to them. A home stands in
// the middle of its own world, so a player who crosses is moved, together with
// the camera, by the distance between the two homes and never notices.
const gap=8,half=.85,arch=.5;
// Where the bridge starts and where the other home stands. side: 1 right, -1 left.
export function crossing(level,other,side){
 const a=lotOf(level),b=lotOf(other),from=a.w/2+1.5,z=a.d/2-2.2;
 return {side,z,from:side*from,to:side*(from+gap),x:side*(from+gap+b.w/2+1.5),dz:z-(b.d/2-2.2)}
}
// How high the planks are there, or null beside the bridge.
export function planks(c,x,z){
 const u=(x*c.side-c.from*c.side+.35)/(gap+.7);return u>=0&&u<=1&&Math.abs(z-c.z)<=half?Math.sin(u*Math.PI)*arch:null
}
function bridge(c,paint){
 const k=kit(17),wood=[0xc08d58,'wood'],dark=[0x9a6b45,'wood'],n=26,len=gap+.7,y=u=>Math.sin(u*Math.PI)*arch,at=u=>c.from+c.side*(u*len-.35),out=new T.Group();
 for(let i=0;i<n;i++){const u=(i+.5)/n;k.at(at(u),y(u)-.045,c.z,{rz:c.side*Math.cos(u*Math.PI)*arch*Math.PI/len},()=>k.box(0,-.03,0,len/n-.035,.07,half*2,i%4?wood:[0xb07f4d,'wood'],.012))}
 for(const s of [-1,1]){
  const z=c.z+s*(half-.04);
  k.tube(Array.from({length:9},(_,i)=>[at(i/8),y(i/8)-.13,z]),.06,dark[0],{steps:24});
  for(let i=0;i<=6;i++){
   const u=.02+i/6*.96;k.rod(at(u),y(u)-.2,z,at(u),y(u)+.74,z,i%6?.032:.055,dark);
   if(i<6){const v=.02+(i+1)/6*.96,m=(u+v)/2;k.tube([[at(u),y(u)+.7,z],[at(m),y(m)+.56,z],[at(v),y(v)+.7,z]],.018,0xf0dfb8,{steps:6});k.tube([[at(u),y(u)+.38,z],[at(m),y(m)+.27,z],[at(v),y(v)+.38,z]],.012,0xf0dfb8,{steps:6})}
   if(!(i%3))k.ball(at(u),y(u)+.8,z,.085,.085,.085,[0xffdf8a,'glow'],10)
  }
 }
 // Lanterns and flowers say where it begins.
 for(const [u,s] of [[0,1],[0,-1],[1,1],[1,-1]]){const x=at(u)-(u?-1:1)*c.side*.3,z=c.z+s*(half+.16);k.crown(x,-.02,z,[[0,.1,0,.17],[.13,.07,.06,.12],[-.12,.06,.05,.11]],[0xf58fb0,0xffd166,0xb48be8][(s+3+u)%3],8)}
 for(const [key,g] of Object.entries(k.finish(false))){const m=new T.Mesh(g,paint[key]);m.receiveShadow=true;out.add(m)}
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
export const mapBox=lot=>({x:-lot.w/2-1,z:-lot.d/2-1,w:lot.w+2,d:lot.d+2});
// Joins the maps of homes that stand side by side. Where no home stands there is
// no lamp, no shadow and open sky; above its last floor a home repeats that one.
// tiles: [{map,box,rows}], the first one is always the home in the middle.
export function joined(tiles){
 if(tiles.length<2)return tiles[0];
 const x=Math.min(...tiles.map(t=>t.box.x)),z=Math.min(...tiles.map(t=>t.box.z)),w=Math.max(...tiles.map(t=>t.box.x+t.box.w))-x,d=Math.max(...tiles.map(t=>t.box.z+t.box.d))-z,rows=Math.max(...tiles.map(t=>t.rows)),
  first=tiles[0].map,per=first.image.width/tiles[0].box.w,W=Math.round(w*per),D=Math.round(d*per),data=new Uint8Array(W*D*rows*4);
 for(let i=3;i<data.length;i+=4)data[i]=255;
 for(const {map:{image},box,rows:own} of tiles){
  const long=image.width*4,deep=image.height/own,i=Math.round((box.x-x)*per),j=Math.round((box.z-z)*per);
  for(let f=0;f<rows;f++)for(let n=0;n<deep;n++){const at=(Math.min(f,own-1)*deep+n)*long;data.set(image.data.subarray(at,at+long),((f*D+j+n)*W+i)*4)}
 }
 const map=new T.DataTexture(data,W,D*rows);map.magFilter=first.magFilter;map.minFilter=first.minFilter;map.needsUpdate=true;return {map,box:{x,z,w,d},rows}
}
// A neighbour's home. It is looked at in the same way as the home in the middle:
// with its roof, or without it down to one floor, and with the same walls cut
// away. Each piece is made when a view first needs it, a little at a time, so
// that the player who is walking here never stops.
function house(out,{home,level,finds},{low,cpu,paint}){
 const lot=lotOf(level),options={low,paint},made=new Map(),groups=new Map(),rooms=home.floors.slice(0,lot.floors).map((_,f)=>roomsOf(home,f,lot)),
  top=rooms.reduce((n,_,f)=>home.floors[f].walls.size||home.floors[f].tiles.size?f:n,0);
 // Furniture by what hides it: a roof, a floor above, or the wall that it hangs on.
 const most=cpu?{in:12,out:6}:low?{in:18,out:14}:{in:90,out:46},size=it=>{const q=items[it.id];return q.w*q.d*q.h};
 for(const it of home.items.filter(it=>it.f<lot.floors).sort((a,b)=>size(b)-size(a))){
  const q=items[it.id],where=rooms[it.f].at(it.x,it.z)?.inside?'in':'out';if(where==='out'&&!'fr'.includes(q.kind)||!most[where])continue;most[where]--;
  let lid=it.f+1,key='';while(lid<lot.floors&&!home.floors[lid].tiles.has(cell(Math.floor(it.x),Math.floor(it.z))))lid++;
  const wall=q.kind==='w'?wallOf(home,it):null;
  if(wall)key=[wall.d,...sides(rooms[it.f],wall).map(r=>r?.inside?1:0)].join('');
  key=[where,it.f,lid,key].join();if(!groups.has(key))groups.set(key,{where,f:it.f,lid:lid<lot.floors?lid:99,wall,list:[]});groups.get(key).list.push(it)
 }
 async function furnish(list,rest,gone){
  const yard=new T.Group(),all=new T.Group();
  for(const it of list){
   const g=model(it.id,it.c,.75);await rest();if(gone())return null;if(g.wait)continue;
   const b=bodyOf(g,key=>key==='glass'?paint.glass:leafy(it.id)?paint.leaf:paint.solid,{plain:true});
   const {t,x,y,z}=lean(it);b.position.set(it.x+x,it.y+y+groundAt(home,it.f,it.x,it.z)+(items[it.id].kind==='r'?.006:0),it.z+z);b.rotation.set(0,it.r*Math.PI/180,t);b.scale.setScalar(it.s/100);yard.add(b)
  }
  for(const piece of gather(yard)){all.add(piece());await rest();if(gone()){freeGroup(all);return null}}
  return all
 }
 // What this view shows: the building first, then what stands in it.
 function wanted(v){
  const f=v.out?lot.floors-1:Math.min(v.f,top),build=[['island',()=>buildIsland(home,level,options)]],rule=tallRule(rooms[f],v.walls,v.face);
  for(let g=0;g<=f;g++){
   const {walls,tiles}=home.floors[g],how=v.out||g<f?'full':v.walls==='cut'?'cut'+v.face:v.walls;
   if(g?tiles.size:!v.out)build.push(['floor'+g,()=>buildFloor(home,g,options)]);
   if(walls.size)build.push(['walls'+g+how,()=>buildWalls(home,g,rooms[g],{tall:how==='full'?()=>true:rule,...options})]);
   if(v.out)build.push(['roof'+g,()=>buildRoof(home,g,rooms[g],options)])
  }
  if(v.season)build.push(['corner'+v.season,()=>cornerMesh(home,level,v.season,stageOf(finds,v.season),options)||new T.Group()]);
  return {build,fill:[...groups].filter(([,q])=>v.out?q.where==='out':q.f<=f&&f<q.lid&&(!q.wall||q.f<f||rule(q.wall)))}
 }
 const put=(key,o,on)=>{o.traverse(q=>{q.castShadow=false;q.raycast=()=>{}});o.visible=on;o.name=key;made.set(key,o);out.add(o)};
 let whole=false;
 return {
  maps:null,
  paintMaps(){const box=mapBox(lot);this.maps={rows:lot.floors,box,lamp:lampPicture(home,lot.floors,box,0),roof:roofPicture(home,lot.floors,box,rooms)}},
  // Until the new pieces are ready the old ones stay. False when nobody waits any more.
  async show(v,{rest,gone,seen}){
   const {build,fill}=wanted(v),names=new Set([...build,...fill].map(q=>q[0]));
   for(const [key,make] of build)if(!made.has(key)){put(key,make(),!whole);await rest();if(gone())return false}
   whole=true;for(const [key,o] of made)o.visible=names.has(key);
   // A few cut walls are kept for a camera that turns back.
   const spare=[...made.keys()].filter(key=>key.startsWith('walls')&&!names.has(key));for(const key of spare.slice(0,-(low?3:9))){freeGroup(made.get(key));made.delete(key)}
   seen();
   for(const [key,{list}] of fill)if(!made.has(key)){const o=await furnish(list,rest,gone);if(!o)return false;put(key,o,true);seen()}
   return true
  },
  end(){this.maps?.lamp.dispose();this.maps?.roof.dispose();this.maps=null}
 }
}
const wallOf=(home,it)=>{const d=Math.round(it.r/90)%2,at=home.floors[it.f].walls;return at.get(d?edge(Math.round(it.x),Math.floor(it.z),1):edge(Math.floor(it.x),Math.round(it.z),0))};
const sides=(area,w)=>[area.where.get(w.d?cell(w.x-1,w.z):cell(w.x,w.z-1)),area.where.get(cell(w.x,w.z))];
export function street({world,extras,low,cpu,paint,level,changed,redraw}){
 let list=[],seen='',round=0,shown=true,sight=null,looked='';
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
  // next: [{side,key,name,home,level}]
  async set(next){
   const key=next.map(n=>[n.side,n.key,n.name,n.level]).join('|')+level();if(key===seen)return;clear();seen=key;
   // The bridges first: they are what the player looks for.
   for(const n of next){
    const c=crossing(level(),n.level,n.side),group=new T.Group(),far=new T.Group();far.position.set(c.x,0,c.dz);group.add(far,bridge(c,paint));group.visible=shown;world.add(group);
    let sign=null;if(!cpu){sign=plate(n.name);sign.position.set(c.from+c.side*.5,2.15,c.z);sign.visible=shown;extras.add(sign)}
    list.push({...n,...c,group,far,sign,house:house(far,n,{low,cpu,paint})})
   }
   changed(list);
   await work()
  },
  // How the home in the middle is looked at: {out,walls,f,face,season}.
  view(v){const key=(v.season||'')+(v.out?'out':v.f+v.walls+(v.walls==='cut'?v.face:''));if(key===looked)return;looked=key;sight=v;if(list.length)work()},
  // The maps of the homes in sight, in the world of the home in the middle.
  maps:()=>shown?list.filter(n=>n.house.maps).map(n=>{const {rows,box,lamp,roof}=n.house.maps;return {rows,box:{...box,x:box.x+n.x,z:box.z+n.dz},lamp,roof}}):[],
  show(on){let was=false;shown=on;for(const n of list){was||=n.group.visible!==on;n.group.visible=on;if(n.sign)n.sign.visible=on}if(was)changed(on?list:[])},
  clear(){if(list.length){clear();changed(list)}},
  get list(){return list},
  ground(x,z){for(const c of list){const y=planks(c,x,z);if(y!==null)return y}return null},
  // The bridge or the home that a finger points at.
  at(x,z){return list.find(n=>planks(n,x,z)!==null||(x-n.to)*n.side>-1&&Math.abs(z-n.dz)<lotOf(n.level).d/2+2)||null},
  // The bridge whose first planks are close to somebody.
  near(x,z,far=2.6){return list.find(n=>Math.hypot(Math.max(0,Math.abs(x-n.from)-.4),z-n.z)<far)||null}
 }
}
