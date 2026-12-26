import * as T from './three.module.min.js?v=4442ab9e092c';
import {items} from './nest-data.js?v=4442ab9e092c';
import {kit} from './nest-kit.js?v=4442ab9e092c';
import {model} from './nest-models.js?v=4442ab9e092c';
import {bodyOf} from './nest-motion.js?v=4442ab9e092c';
import {buildIsland,buildFloor,buildWalls,buildRoof,freeGroup} from './nest-build.js?v=4442ab9e092c';
import {roomsOf,lotOf,groundAt} from './nest-rules.js?v=4442ab9e092c';
import {leafy} from './nest-sky.js?v=4442ab9e092c';
import {sips} from './nest-loading.js?v=4442ab9e092c';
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
// A neighbour's home from outside: walls, roofs and what stands in the yard. It
// grows inside `out` piece by piece, so that the player who is walking here
// never stops. `gone` says that nobody needs it any more.
async function house(out,{home,level},{low,cpu,paint,rest,gone}){
 const lot=lotOf(level),options={low,paint},put=o=>{o.traverse(q=>{q.castShadow=false;q.raycast=()=>{}});out.add(o);return rest()},rooms=home.floors.slice(0,lot.floors).map((_,f)=>roomsOf(home,f,lot));
 await put(buildIsland(home,level,options));
 for(let f=0;f<lot.floors&&!gone();f++){
  if(f&&home.floors[f].tiles.size)await put(buildFloor(home,f,options));if(gone())return;
  if(home.floors[f].walls.size)await put(buildWalls(home,f,rooms[f],{tall:()=>true,...options}));if(gone())return;
  await put(buildRoof(home,f,rooms[f],options))
 }
 if(cpu||gone())return;
 const yard=new T.Group(),list=home.items.filter(it=>it.f<lot.floors&&'fr'.includes(items[it.id].kind)&&!rooms[it.f]?.at(it.x,it.z)?.inside).sort((a,b)=>{const p=items[a.id],q=items[b.id];return q.w*q.d*q.h-p.w*p.d*p.h}).slice(0,low?14:46);
 for(const it of list){
  const g=model(it.id,it.c,.75);await rest();if(gone())return;if(g.wait)continue;
  const b=bodyOf(g,key=>key==='glass'?paint.glass:leafy(it.id)?paint.leaf:paint.solid,{plain:true});
  b.position.set(it.x,it.y+groundAt(home,it.f,it.x,it.z)+(items[it.id].kind==='r'?.006:0),it.z);b.rotation.y=it.r*Math.PI/180;b.scale.setScalar(it.s/100);yard.add(b)
 }
 for(const piece of gather(yard)){const mesh=piece();await put(mesh);if(gone())return}
}
export function street({world,extras,low,cpu,paint,level,changed}){
 let list=[],seen='',round=0,shown=true;
 function clear(){for(const n of list){freeGroup(n.group);if(n.sign){n.sign.material.map.dispose();n.sign.material.dispose();n.sign.removeFromParent()}}list=[];seen='';round++}
 return {
  // next: [{side,key,name,home,level}]
  async set(next){
   const key=next.map(n=>[n.side,n.key,n.name,n.level]).join('|')+level();if(key===seen)return;clear();seen=key;
   const turn=round,rest=sips(7),gone=()=>turn!==round;
   // The bridges first: they are what the player looks for.
   for(const n of next){
    const c=crossing(level(),n.level,n.side),group=new T.Group(),far=new T.Group();far.position.set(c.x,0,c.dz);group.add(far,bridge(c,paint));group.visible=shown;world.add(group);
    let sign=null;if(!cpu){sign=plate(n.name);sign.position.set(c.from+c.side*.5,2.15,c.z);sign.visible=shown;extras.add(sign)}
    list.push({...n,...c,group,far,sign})
   }
   changed(list);
   for(const n of [...list]){await house(n.far,n,{low,cpu,paint,rest,gone});if(gone())return;changed(list)}
  },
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
