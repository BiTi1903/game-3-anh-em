import {seamless} from './nest-basins.js?v=8acb9f0976c7';
import {companionMotion,steerCompanion,walkingLook} from './nest-companions.js?v=8acb9f0976c7';
import * as T from './three.module.min.js?v=8acb9f0976c7';
import {printer} from './unity-view.js?v=8acb9f0976c7';
import {gameSurface,highRefreshCap,lowPower,shadowLevel,shadowSize,software} from './render.js?v=8acb9f0976c7';
import {frameBudget} from './frame-budget.js?v=8acb9f0976c7';
import {interacting} from './calm.js?v=8acb9f0976c7';
import {idleSlot} from './render-idle.js?v=8acb9f0976c7';
import {animatePet,petAction,petBounds} from './pets.js?v=8acb9f0976c7';
import {studio} from './models.js?v=8acb9f0976c7';
import {gait} from './locomotion.js?v=8acb9f0976c7';
import {isStair,items,openings,roofs} from './nest-data.js?v=8acb9f0976c7';
import {model,forget} from './nest-models.js?v=8acb9f0976c7';
import {paints,lamps,outside,around,surround,person,sunlit} from './nest-paint.js?v=8acb9f0976c7';
import {bodyOf,boundsOf,stir,eachMesh,dimAll} from './nest-motion.js?v=8acb9f0976c7';
import {heavens,roofPicture,leafy} from './nest-sky.js?v=8acb9f0976c7';
import {magic} from './nest-magic.js?v=8acb9f0976c7';
import {lightField,adorn} from './nest-lights.js?v=8acb9f0976c7';
import {canPack,furniture,kept} from './nest-batch.js?v=8acb9f0976c7';
import {shadeLayers} from './nest-shade.js?v=8acb9f0976c7';
import {spells,cheers,splashes,shell} from './nest-spells.js?v=8acb9f0976c7';
import {jubilee} from './jubilee.js?v=8acb9f0976c7';
import {forgetStages,stageOf} from './nest-stage.js?v=8acb9f0976c7';
import {front as stageFront,podium,ring} from './nest-galas.js?v=8acb9f0976c7';
import {loadClay} from './nest-sculpt.js?v=8acb9f0976c7';
import {forgetSkins,texture} from './nest-skins.js?v=8acb9f0976c7';
import {finish,paced} from './steps.js?v=8acb9f0976c7';
import {buildWalls,buildFloor,buildCeiling,buildRoof,islandSteps,lampPicture,dayPicture,gardenShade,tallRule,wallSides,freeGroup,forgetRoofs,recolour} from './nest-build.js?v=8acb9f0976c7';
import {birds} from './nest-birds.js?v=8acb9f0976c7';
import {dimmed,flood,isDark} from './nest-dusk.js?v=8acb9f0976c7';
import {buildMeadow,buildPath,meadowOf,yardGlow} from './nest-meadow.js?v=8acb9f0976c7';
import {themeOf} from './nest-ways.js?v=8acb9f0976c7';
import {roomsOf,lotOf,risen,storey,wallHigh,cell,edge,footprint,groundAt,isDoor,kindAt,stairStep,isDeck,lean as leanOf} from './nest-rules.js?v=8acb9f0976c7';
import {isTable} from './nest-hands.js?v=8acb9f0976c7';
import {beyond,holds,inside,laden,placesOf} from './nest-tops.js?v=8acb9f0976c7';
import {gateYaw,walkways} from './nest-walk.js?v=8acb9f0976c7';
import {bulky,nestCamera,room,slope} from './nest-camera.js?v=8acb9f0976c7';
import {isRow} from './nest-rows.js?v=8acb9f0976c7';
import {restSpots,available} from './nest-seats.js?v=8acb9f0976c7';
import {dance} from './nest-dance.js?v=8acb9f0976c7';
import {beatNow} from './nest-fest.js?v=8acb9f0976c7';
import {playground,gesture,driverFit,grounded,limbs} from './nest-play.js?v=8acb9f0976c7';
import {carry,liftAt} from './nest-lift.js?v=8acb9f0976c7';
import {restFit} from './nest-fit.js?v=8acb9f0976c7';
import {breathe,doze,easer,repose,rock,rocked,rocks,tuckIn} from './nest-body.js?v=8acb9f0976c7';
import {street,mapBox,joined} from './nest-street.js?v=8acb9f0976c7';
import {company,poseOf} from './nest-company.js?v=8acb9f0976c7';
import {cornerLamp,cornerMesh,cornerSpot,yardThings} from './nest-season.js?v=8acb9f0976c7';
// Draws a home and answers where a finger points. It never changes the plan:
// nest.js does, and then says which parts to draw again with refresh().
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),size=.72;
// `behind`: nothing is drawn until prepare() has made the first picture.
export function nestScene(canvas,{onCamera,onPlay,onSky,behind=false}={}){
 const {renderer,size:fit}=gameSurface(canvas,{smooth:true,unity:true,budget:1500000,dpr:2,pixelLimit:150000}),cpu=!!renderer.cpu,low=cpu||lowPower(),shadows=cpu?0:shadowLevel();
 // Fuller colours than the other games have, see nest-paint.js.
 if(!cpu)renderer.toneMapping=T.CustomToneMapping;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.3,190),paint=paints(low),pacing=frameBudget({max:cpu?60:highRefreshCap(),floor:.7,software:cpu?50:0,brisk:cpu?33:0,slow:90});
 if(!cpu){renderer.shadowMap.enabled=shadows>0;renderer.shadowMap.type=shadows<2?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false}
 const sun=new T.DirectionalLight(0xffffff,2),sky=new T.HemisphereLight(0xffffff,0xffffff,1),world=new T.Group(),extras=new T.Group();
 sun.castShadow=shadows>0;sun.shadow.mapSize.setScalar(shadowSize(shadows));sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=[1,1,2,3][shadows];
 scene.add(sun,sun.target,sky,world,extras);
 // These two never move, and what stands in them need not be placed anew each time.
 scene.matrixAutoUpdate=world.matrixAutoUpdate=false;
 let home,level=1,view={f:0,street:null,walls:'cut',out:false},alive=true,frame=0,dirty=3,shade=true,stirred=false,lampMap=null,roofMap=null,dayMap=null,dayOf='',W=1,H=1,inset={top:0,right:0,bottom:0,left:0};
 const parts={island:null,meadow:null,roofs:[],floors:[]},bodies=new Map();let rooms=[],shape='',stale=new Set(['all']),heldId=0,heldBad=false,waiting=behind,preparing=0,walk=null,loose=new Set(),fixed=false,hushed=0;
 const S={kit:null};

 // ---- Camera ---------------------------------------------------------------
 // 'free' looks at the home from above, 'back' follows the walk and 'first' looks out from the eyes.
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');
 let streetBox=null;
 const rig=nestCamera({camera,ahead:()=>home?.gala?stageFront:0,street:()=>follow&&streetBox,afield:()=>follow&&out.now?.r?.fly&&!out.now.show?hero:null,lot:()=>lotOf(level),open:()=>view.out,still:()=>!!quiet?.matches,
  back:(p,yaw,pitch,dist)=>hero?room({home,f:hero.f,tall:w=>!!flat.floors[hero.f]?.(w),big:tallOnes()},p,yaw,pitch,dist):dist}),{eye,goal}=rig;
 let cam='free',bigs=null;
 const tallOnes=()=>bigs??=bulky(home).filter(it=>it!==out.now?.it);
 const shift={x:0,y:0};let shifted='';
 // The view slides over when a panel opens. k is how much of the way to go now.
 function lean(k){
  const x=(inset.right-inset.left)/2,y=(inset.bottom-inset.top)/2;
  if(quiet?.matches||Math.abs(x-shift.x)+Math.abs(y-shift.y)<.6)k=1;
  shift.x+=(x-shift.x)*k;shift.y+=(y-shift.y)*k;if(k<1)dirty=Math.max(dirty,2)
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight,key=shift.x+','+shift.y;if(!w||!h)return;
  if(w!==W||h!==H||shifted!==key){
   W=w;H=h;shifted=key;rig.resize(w,h,shift.x,shift.y,inset);dirty=2
  }
 }

 // ---- Which walls are cut away ---------------------------------------------
 const flat={floors:[]},eyed=()=>live&&hero&&hero.f===view.f?hero:goal;
 // view.f is the floor seen in this home, view.street the one chosen for the whole
 // street when this home is not that tall. Everybody shows that floor, or their last.
 const storeyOn=()=>view.street??view.f;
 // From above, a walk cuts every room of every home in the same way, wherever the player stands.
 const roomSeen=f=>{if(live&&!rig.chase)return null;const {x,z}=eyed();return rooms[f]?.at(x,z)};
 // Walls between the camera and a room are cut. From above every wall is asked where
 // the camera stands. Behind the player, who never stops moving, only the turn of the
 // view counts, and a little more of it is needed to change a wall back.
 let sides=[1,1],wallLines=[];
 // From the eyes nothing is cut or left out: every wall, every floor and the roof stand.
 const eyes=()=>rig.mode==='first'&&!rig.high,whole=()=>view.out||eyes();
 function facing(){const side=(v,was)=>Math.abs(v)<(was?.08:.16)?0:Math.sign(v);return sides=[side(Math.sin(goal.yaw),sides[0]),side(Math.cos(goal.yaw),sides[1])]}
 const spotOf=()=>{const flat=Math.cos(goal.pitch)*goal.dist;return {x:goal.x+Math.sin(goal.yaw)*flat,z:goal.z+Math.cos(goal.yaw)*flat,far:goal.dist}};
 const lookAt=()=>rig.chase?{face:facing()}:{cam:spotOf()};
 function sideNow(f){
  if(!rig.chase)return wallLines[f](spotOf());
  const [x,z]=facing();return {key:x+','+z,side:w=>w.d?x:z}
 }
 function tallFor(f){
  if(whole()||f<view.f)return ()=>true;
  return tallRule(rooms[f],view.walls,sideNow(f).side,roomSeen(f))
 }
 const cutKey=()=>{const here=roomSeen(view.f);return whole()+view.walls+view.f+(view.walls==='cut'&&!whole()?sideNow(view.f).key+lane.sides({walls:'cut',f:storeyOn(),...lookAt()})+(here?.inside?here.id:'-'):'')};
 function wallOf(it){
  const q=Math.round(it.r/90)%4,d=q%2,at=home.floors[it.f].walls;
  return at.get(d?edge(Math.round(it.x),Math.floor(it.z),1):edge(Math.floor(it.x),Math.round(it.z),0))
 }

 // ---- Drawing the plan -----------------------------------------------------
 // Walls cut in another way are kept for a while, because the view swings back
 // and forth behind the player.
 // They are known by the walls themselves, so undo and the way back from another home
 // find them again.
 // Walls at full height have a place of their own, so that a turn of the view, which cuts
 // them in one way after the other, never puts them out.
 const cuts=new Map(),full=new Map();let built=[];
 const wallsNow=()=>home.floors.map((q,f)=>JSON.stringify([f,level,[...q.walls.values()].map(Object.values)]));
 // Everything in the plan that shapes roofs and ceilings. While it stays the same,
 // those that were made are shown and hidden, not made again.
 const planOf=(h=home,lv=level)=>JSON.stringify([lv,h.rail,h.floors.map(q=>[[...q.walls.values()].map(Object.values),[...q.tiles.values()].map(Object.values)]),
  h.items.filter(it=>isStair(it.id)||items[it.id].tags.includes('fire')).map(it=>[it.id,it.f,it.x,it.z,it.r,it.s])]);
 // The same plan counted from its own corner: a house that is moved over the land as a
 // whole keeps its roof, which only has to go along.
 function cornerOf(h=home,lv=level){
  let x=Infinity,z=Infinity;for(const q of h.floors)for(const at of [q.walls,q.tiles])for(const v of at.values()){x=Math.min(x,v.x);z=Math.min(z,v.z)}
  if(x===Infinity)return {x:0,z:0,key:''};
  let inside=null;
  const under=it=>h.floors[it.f]?.tiles.has(cell(Math.floor(it.x),Math.floor(it.z)))||!!(inside??=h.floors.map((_,f)=>roomsOf(h,f,lotOf(lv))))[it.f]?.at(it.x,it.z)?.inside;
  const near=v=>Math.round(v*1e3)/1e3,from=v=>Object.values({...v,x:v.x-x,z:v.z-z});
  return {x,z,key:JSON.stringify([lv,h.roof,h.rail,h.floors.map(q=>[[...q.walls.values()].map(from),[...q.tiles.values()].map(from)]),
   // A campfire out in the yard has no chimney.
   h.items.filter(it=>isStair(it.id)||items[it.id].tags.includes('fire')&&under(it)).map(it=>[it.id,it.f,near(it.x-x),near(it.z-z),it.r,it.s])])}
 }
 let planned='',shaped='',corner={x:0,z:0,key:''};
 // Roofs of the plans before this one, for undo and for a look at another roof.
 const attic=new Map();
 function stow(g){
  g.removeFromParent();if(g.userData.wait||!g.userData.plan){freeGroup(g);return}
  attic.set(g.userData.at+g.userData.plan,g);while(attic.size>12){const [k,old]=attic.entries().next().value;attic.delete(k);freeGroup(old)}
 }
 function roofAt(f){
  const [style,color]=home.roof,key=f+planned;let kept=attic.get(key);attic.delete(key);
  // The same roof in another colour, when only its tiles show it.
  if(!kept)for(const [k,g] of attic)if(g.userData.at===f&&g.userData.shape===shaped&&g.userData.style===style&&recolour(g,style,color,low)){kept=g;attic.delete(k);break}
  if(!kept&&corner.key)for(const [k,g] of attic){const was=g.userData.corner;if(g.userData.at===f&&was?.key===corner.key){kept=g;attic.delete(k);g.position.x+=corner.x-was.x;g.position.z+=corner.z-was.z;break}}
  const g=kept||buildRoof(home,f,rooms,{low,paint});Object.assign(g.userData,{plan:planned,shape:shaped,style,at:f,corner});world.add(g);return g
 }
 const cutOf=(f,tall)=>built[f]+[...home.floors[f].walls.values()].map(w=>+!!tall(w)).join('');
 const shelfOf=key=>key.includes('0',key.lastIndexOf(']'))?cuts:full;
 function stash(key,g){const at=shelfOf(key);g.userData.cut=key;at.set(key,g);if(at.size>(at===full?8:12)){const [k,old]=at.entries().next().value;at.delete(k);freeGroup(old)}}
 const putAway=at=>{if(at.walls){at.walls.removeFromParent();stash(at.walls.userData.cut,at.walls);at.walls=null}};
 // A roof of an unchanged plan can stay, unless its animals were still on the way.
 const keeps=g=>g?.userData.plan===planned&&!g.userData.wait;
 // The roofs, before anybody asks for them: one at a time, while nothing else happens.
 const spare=idleSlot();
 function readyRoofs(){
  spare.schedule(()=>{
   if(!alive||!home||waiting||job||stale.size||whole())return;
   if(interacting()||rig.moving()){readyRoofs();return}
   const lot=lotOf(level),f=!live?-1:home.floors.findIndex((_,n)=>n<lot.floors&&!keeps(parts.roofs[n])&&!parts.roofs[n]?.userData.wait);
   // Then the walls at full height, as they stand under a roof, and where feet can go.
   if(f<0){
    const n=!live?-1:home.floors.findIndex((q,n)=>n<lot.floors&&q.walls.size&&!full.has(cutOf(n,()=>true))&&parts.floors[n]?.walls?.userData.cut!==cutOf(n,()=>true));
    if(n<0){ways();return}
    const g=buildWalls(home,n,rooms[n],{tall:()=>true,low,paint});stash(cutOf(n,()=>true),g);readyRoofs();return
   }
   if(parts.roofs[f])stow(parts.roofs[f]);
   const g=parts.roofs[f]=roofAt(f);g.visible=false;
   if(g.userData.wait)sculptures('roof');readyRoofs()
  })
 }
 function raise(f,at,options){
  const tall=flat.floors[f]=tallFor(f),key=cutOf(f,tall);if(at.walls?.userData.cut===key)return;
  putAway(at);
  at.walls=shelfOf(key).get(key)||buildWalls(home,f,rooms[f],{tall,...options});shelfOf(key).delete(key);at.walls.userData.cut=key;world.add(at.walls)
 }
 // The view of the whole home, as long as nobody has moved it: when more of the roof
 // arrives or the screen turns, it is worked out once more.
 let aimedAt=null;const aimNow=()=>[goal.x,goal.y,goal.z,goal.dist,goal.pitch].map(v=>v.toFixed(3)).join();
 // While the roof is on its way the ground under the player may lift the view a little.
 const spotNow=()=>aimNow().split(',').filter((v,i)=>i!==1).join();
 function refit(){const a=aimedAt;if(!a)return;if(a.at!==aimNow()||!view.out){aimedAt=null;return}api.frameWhole({...a.o,yaw:goal.yaw,now:false})}
 // `job` is a rebuilding that prepare() has begun and shares with the loading
 // screen. Whoever needs the home at once has the rest of it done first.
 // `lands`: the islands before this one, for undo and the way home.
 const lands=new Map();let aside=null,job=null,soilOf='',meadow=[],overview=null;
 function rebuild(){
  if(job){const mine=job;job=null;finish(mine)}
  if(stale.size)finish(rebuilding());
  if(overview){const {o,at}=overview;overview=null;if(at===spotNow())api.frameWhole(o)}
 }
 const soilFor=(h,lv)=>[lv,laid<0?h.ground:laid,h.bare,h.cleared,themeOf(h)].join();
 // The land and the roofs of another home, made in quiet moments before anybody asks to
 // see it. They wait where those of the plans before this one do.
 function* readyHome(h,lv){
  const soil=soilFor(h,lv),options={low,paint},lot=lotOf(lv);
  if(soil!==soilOf&&!lands.has(soil)){
   const land=yield* islandSteps(laid<0?h:{...h,ground:laid},lv,options);land.userData.soil=soil;
   if(lands.has(soil)||soil===soilOf||!alive)freeGroup(land);else{lands.set(soil,land);if(lands.size>2){const [k,old]=lands.entries().next().value;lands.delete(k);freeGroup(old)}}
   yield
  }
  const shape=planOf(h,lv),plan=h.roof+shape;if(plan===planned)return;
  const inside=h.floors.slice(0,lot.floors).map((_,f)=>roomsOf(h,f,lot)),at=cornerOf(h,lv);
  for(let f=0;f<inside.length;f++){
   yield;if(!alive)return;if(attic.has(f+plan)||planned===plan)continue;
   const g=buildRoof(h,f,inside,options);Object.assign(g.userData,{plan,shape,style:h.roof[0],at:f,corner:at});stow(g)
  }
 }
 // Retain one previous surface per storey for cancelling a paint preview.
 // Edge rails also depend on wall positions, stair openings and rimless pools.
 function floorAt(at,f,lot,options){
  if(f>=lot.floors){
   if(at.floor)freeGroup(at.floor);if(at.previous)freeGroup(at.previous);
   at.floor=at.previous=null;return
  }
  const q=home.floors[f],rail=f&&home.rail;
  const key=JSON.stringify([level,rail,[...q.tiles.values()].map(t=>[t.x,t.z,t.id]),
   rail&&[...q.walls.keys()],f&&home.items.filter(it=>it.f===f-1&&isStair(it.id)||rail&&it.f===f&&seamless(it.id))]);
  if(at.floor?.userData.surface===key)return;
  const kept=at.previous?.userData.surface===key?at.previous:null;
  if(at.previous&&!kept)freeGroup(at.previous);
  at.previous=at.floor;at.previous?.removeFromParent();
  at.floor=kept||buildFloor(home,f,{...options,area:rooms[f]});
  at.floor.userData.surface=key;world.add(at.floor)
 }
 function* rebuilding(){
  // What gets out of date while the page draws in between waits for the next time.
  const todo=stale,late=stale=new Set(),pause=function*(){stale=late;yield;stale=new Set()};stale=new Set();
  const grown=aimedAt&&todo.has('roof')&&!todo.has('view');
  swinging.clear();
  const all=todo.has('all'),lot=lotOf(level),options={low,paint};
  // A camera cut only changes visibility. Keep geometry keys and dressed meshes.
  const cameraOnly=planned!==''&&[...todo].every(k=>k==='view'||k==='cut');
  let other=false;
  if(!cameraOnly){
   shaped=planOf();const plan=home.roof+shaped;other=all||plan!==planned;
   if(plan!==planned)corner=cornerOf();
   planned=plan;built=wallsNow()
  }
  if(all||todo.has('walls'))rooms=home.floors.slice(0,lot.floors).map((_,f)=>roomsOf(home,f,lot));
  if(all||todo.has('walls'))wallLines=home.floors.map(q=>wallSides(q.walls));
  const soil=soilFor(home,level);
  // Another roof changes the gardens only when it brings another style.
  if((all||todo.has('ground')||todo.has('roof'))&&soil!==soilOf){soilOf=soil;const kept=lands.get(soil);lands.delete(soil);
   const land=kept||(yield* paced(islandSteps(laid<0?home:{...home,ground:laid},level,options),pause));land.userData.soil=soil;
   if(parts.island){parts.island.removeFromParent();lands.set(parts.island.userData.soil,parts.island);if(lands.size>2){const [k,old]=lands.entries().next().value;lands.delete(k);freeGroup(old)}}
   world.add(parts.island=land);flock?.lay(home,level,parts.island.userData.seats)}
  for(let f=0;f<home.floors.length;f++){
   const at=parts.floors[f]??={walls:null,floor:null,shown:null};
   if(all||todo.has('walls')||todo.has('floors'))floorAt(at,f,lot,options);
   yield* pause();
   const anew=other||todo.has('walls')||todo.has('view');
   if(anew&&!(f<lot.floors&&(whole()||f<=view.f)))putAway(at);
   if((anew||todo.has('cut')&&f===view.f)&&f<lot.floors&&(whole()||f<=view.f))raise(f,at,options);
   yield* pause();
   if(all||todo.has('walls')||todo.has('floors')||todo.has('roof')||todo.has('view')&&whole()){
    if(parts.roofs[f]&&(f>=lot.floors||!keeps(parts.roofs[f]))){stow(parts.roofs[f]);parts.roofs[f]=null}
    if(f<lot.floors&&whole()&&!parts.roofs[f]){parts.roofs[f]=roofAt(f);if(parts.roofs[f].userData.wait)sculptures('roof')}
   }
   if(all||todo.has('walls')||todo.has('floors')||todo.has('roof')||todo.has('view')&&eyes()){
    if(at.lid&&(f>=lot.floors||!keeps(at.lid))){freeGroup(at.lid);at.lid=null}
    if(f<lot.floors&&eyes()&&!at.lid){world.add(at.lid=buildCeiling(home,f,rooms,options));at.lid.userData.plan=planned}
   }
   if(at.lid)at.lid.visible=eyes();
   if(at.floor)at.floor.visible=whole()||f<=view.f;
   if(parts.roofs[f])parts.roofs[f].visible=whole()
  }
  yield* pause();
  syncItems(cameraOnly);yield* pause();
  if(all||['ground','walls','floors','items','lamps','roof','path'].some(k=>todo.has(k))){
   const o={...options,cpu,rooms:rooms[0],ground:laid<0?home.ground:laid},made=meadowOf(home,level,o);
   if(all||made.length!==meadow.length||made.some((v,i)=>v!==meadow[i])){meadow=made;if(parts.meadow)freeGroup(parts.meadow);world.add(parts.meadow=buildMeadow(home,level,o))}
  }
  yield* pause();
  if(all||['ground','walls','floors','items','lamps','season','path'].some(k=>todo.has(k))){walk=null;light(lot)}else if(todo.has('beside'))spread();
  if(all||['walls','floors','items','season'].some(k=>todo.has(k)))placeCorner();
  dusk();
  lane.view({out:whole(),walls:view.walls,f:storeyOn(),...lookAt(),season:outdoors()});
  lamps.deep.value=eyes()?.14:.3;lamps.indoors=eyes()?.45:1;
  showPatches();shape=cutKey();bigs=null;stale=late;shade=true;fixed=false;air.stir();
  const r=Math.hypot(lot.w,lot.d)/2+2.2,cam=sun.shadow.camera;cam.left=cam.bottom=-r;cam.right=cam.top=r;cam.near=.5;cam.far=r*2+34;cam.updateProjectionMatrix();around.past.value=.5/(cam.far-cam.near);air.sunPlace();
  if(grown)refit();
  if(!whole())readyRoofs()
 }
 // With every lamp off, the lights that belong to the building and the yard go out too.
 const dusk=()=>{const dark=isDark(home);for(const g of [parts.island,parts.meadow,parts.corner,...parts.roofs,...parts.floors.flatMap(p=>[p.walls,p.floor,p.lid])])if(g)dimmed(g,paint,dark)};
 const closeUp=()=>out.now?.r?out.now.r.far?26:out.now.r.fly?22:14:W<H?10:8;
 // The soft dark below furniture is seen where the furniture is: not under a roof, and not
 // on a floor above the one in view.
 const showPatches=()=>{for(const m of patches?.children||[]){const {f}=m.userData;m.visible=f<0||(eyes()?f===view.f:!view.out&&f<=view.f)}};
 let patches=null;const flock=cpu?null:birds({extras,low});
 function light(lot){
  if(cpu){if(patches)freeGroup(patches);patches=gardenShade(home,out.now?.kind==='ride'?out.now.it.n:heldId);if(patches)extras.add(patches);return showPatches()}
  const box=mapBox(lot,home);
  const rows=risen(home,level);lampMap?.dispose();lampMap=lampPicture({...home,items:[...home.items,...yardGlow(home,level,rooms[0]),...(isDark(home)?[]:cornerLamp(home,level,outdoors(),bloom.stage(outdoors())))]},rows,box,out.now?.kind==='ride'?out.now.it.n:heldId);
  roofMap?.dispose();roofMap=roofPicture(home,rows,box,rooms);
  // The day comes in through the walls alone, so furniture does not ask for a new map.
  const built=JSON.stringify([box,rows,home.floors.map(f=>[...f.walls.values()].map(w=>[w.x,w.z,w.d,w.o,w.a,w.b]))]);
  if(built!==dayOf){dayOf=built;dayMap?.dispose();dayMap=dayPicture(home,rows,box,rooms)}
  flood(dayMap,!isDark(home));mine={box,rows,lamp:lampMap,roof:roofMap,day:dayMap};spread()
 }
 // The maps of this home, with those of the homes beside it while they are in sight.
 let mine=null,shared=[];
 function spread(){
  if(!mine)return;for(const map of shared)map.dispose();
  const all=[mine,...lane.maps()],lamp=joined(all.map(({box,rows,lamp})=>({box,rows,map:lamp}))),roof=joined(all.map(({box,rows,roof})=>({box,rows,map:roof}))),day=joined(all.map(({box,rows,day})=>({box,rows,map:day}))),{box}=lamp;
  shared=all.length>1?[lamp.map,roof.map,day.map]:[];
  lamps.map.value=lamp.map;outside.map.value=roof.map;lamps.day.value=day.map;lamps.box.value.set(box.x,box.z,1/box.w,1/box.d);lamps.rows.value=lamp.rows;lamps.storey.value=storey
 }
 // Everybody and everything that moves by itself or in a hand.
 const movers=()=>[hero?.actor.a,...crowd.loose(),...out.loose(),...charm.loose(),...herd.map(p=>p.rig),...swinging,...[...loose].map(n=>bodies.get(n))].filter(Boolean),swinging=new Set();
 // The renderer without a GPU keeps what stands still, with its depth, and draws
 // only what moves on top: the piece in hand, people, pets and doors. Anything
 // that changes the rest sets `fixed` to false, and it is gathered again.
 function gather(){
  if(!cpu||fixed)return;fixed=true;
  const still=[],moving=new Set([...movers(),rocker,...yard.moving(),...[...stages.values()].flatMap(q=>q.set.loose),...parts.floors.flatMap(p=>p.walls?.userData.doors||[]),...(live?[...bodies.values()].flatMap(b=>b.userData.lively?b.userData.moves:[]):[])]);
  const take=o=>{if(moving.has(o)||!o.visible)return;if(o.isMesh)still.push(o);else o.children.forEach(take)};take(world);
  renderer.setStatic(...still)
 }
 // How many stars the owner has given a kind of piece: they show on every one of it.
 let shineOf=()=>0;
 const field=cpu?null:lightField();if(field)extras.add(field.group);
 // Every piece of furniture in a few draws. An old chip draws each by itself.
 const crate=!cpu&&canPack(renderer)?furniture({scene,renderer,paint,lively:!low,coarse:low?1.6:1}):null,shades=cpu?null:shadeLayers({renderer,sun,movers,crate});
 const matOf=(it,key)=>key==='glass'?paint.glass:it.n===heldId?(heldBad?paint.bad:paint.held):it.off?paint.off:leafy(it.id)?paint.leaf:paint.solid;
 function dress(it){
  let b=bodies.get(it.n);
  const stars=shineOf(it.id),look=it.id+':'+it.c+':'+stars+(it.hung?'w':'');
  if(b&&out.now?.b===b&&out.now.kind==='ride')return b;
  if(b&&b.userData.look!==look){b.removeFromParent();b=null}
  if(!b){
   const g=model(it.id,it.c,low?.75:1,it.hung,stars);b=bodyOf(g,key=>matOf(it,key),{plain:cpu,loose:true});if(!cpu)adorn(b,it,stars);
   Object.assign(b.userData,{look:g.wait?'':look,it,star:stars});if(b.userData.lively)stir(b,clock);
   bodies.set(it.n,b);world.add(b);if(g.wait)sculptures()
  }
  const {t,x,y,z}=leanOf(it);b.position.set(it.x+x,it.y+y+groundAt(home,it.f,it.x,it.z)+(items[it.id].kind==='r'?.004+(it.n%7)*.0022:0),it.z+z);b.rotation.set(0,it.r*Math.PI/180,t);b.scale.setScalar(it.s/100);
  eachMesh(b,(m,key)=>{m.material=matOf(it,key)});for(const s of b.userData.lights)s.visible=!it.off;
  return b
 }
 // The animals come in a file of their own. Draw their owners again after it.
 let asked=null;
 function sculptures(who='items'){if(asked)return void asked.add(who);asked=new Set([who]);loadClay(low).then(()=>{if(alive){for(const k of asked)stale.add(k);dirty=3}},()=>{asked=null})}
 // What moves around the roofs of a palace while they are on show.
 const lives=()=>parts.roofs.flatMap(r=>r?.visible&&r.userData.life||[]);
 const lively=()=>{if(lives().length)return true;for(const b of bodies.values())if(b.visible&&b.userData.lively)return true;return false};
 function syncItems(visibilityOnly=false){
  const seen=new Set(),lot=lotOf(level);
  for(const it of home.items){
   seen.add(it.n);const cached=visibilityOnly&&bodies.get(it.n);
   const b=cached&&cached.userData.it===it&&cached.userData.look?cached:dress(it),q=items[it.id];
   let show=it.f<lot.floors&&(whole()||it.f<=view.f);
   // An upper slab blocks the view from above, but not through glass below.
   if(show&&kindAt(it)==='w'&&it.n!==heldId&&it.f===view.f&&!whole()){const w=wallOf(it);if(w&&!flat.floors[it.f]?.(w))show=false}
   // Under a roof only the big pieces can be seen through a window.
   if(show&&(view.out&&!eyes()||eyes()&&it.f!==view.f)&&(cpu||'trc'.includes(q.kind)&&roofs[home.roof[0]].look!=='glass')&&it.n!==heldId&&rooms[it.f]?.at(it.x,it.z)?.inside)show=false;
   if(crowd.takes(b)||crowd.gone(it))show=false;
   b.visible=b.userData.show=show
  }
  for(const [n,b] of bodies)if(!seen.has(n)){b.removeFromParent();bodies.delete(n)}
 }

 // ---- Sky, clouds and weather ----------------------------------------------
 // Small shifts of the sun wait for the next picture; the renderer without a
 // GPU keeps its picture, because its light never changes.
 const air=heavens({scene,extras,renderer,paint,low,cpu,canvas,camera,sun,sky,goal,view,touring:()=>rig.touring,
  // Is the camera itself under a ceiling?
  sheltered(){const {x,y,z}=camera.position,f=Math.floor(y/storey);return !rig.touring&&(eyes()||!view.out)&&f>=0&&f<=view.f&&!!rooms[f]?.at(x,z)?.inside},
  rooms:()=>!home||whole()?[]:rooms.slice(0,view.f+1).flatMap(q=>q.list.filter(r=>r.inside)),
  lit:()=>!home?[]:[...home.items.filter(it=>items[it.id].lamp&&!it.off&&bodies.get(it.n)?.visible),...yardGlow(home,level,rooms[0])],indoors:()=>{const {x,z}=eyed();return cam!=='free'&&(eyes()||!view.out)&&!!rooms[view.f]?.at(x,z)?.inside},lot:()=>lotOf(level),home:()=>home,people:()=>me?[{id:crowd.here||me,x:0},...lane.list.map(n=>({id:n.id||me,x:n.x,busy:crowd.list.some(q=>q.at===n.id)}))]:[{id:'',x:0}],say(at){if(home&&typeof at!=='string')stale.add('season');onSky?.(at)},
  changed(light,moved){if(!light){if(grid.visible)inkGrid();if(!cpu&&moved)shade=true;const g=groundNow();if(g!==laid){laid=g;stale.add('ground')}}dirty=Math.max(dirty,2)}});
 // The name that the others know the player's own home by.
 let me='';
 // Without shaders the lawn itself changes: it turns gold, or white under snow.
 let laid=-1;
 const groundNow=()=>!cpu||!home||!air.now?-1:air.now.cover>.6?2:air.now.autumn>.5&&!home.ground?1:-1;

 // ---- Pointing -------------------------------------------------------------
 const caster=new T.Raycaster();caster.layers.enable(kept);const ndc=new T.Vector2(),flatPlane=new T.Plane(new T.Vector3(0,1,0),0),spot=new T.Vector3();
 function aim(px,py){const r=canvas.getBoundingClientRect();ndc.set((px-r.left)/r.width*2-1,1-(py-r.top)/r.height*2);rig.pose();camera.updateMatrixWorld();caster.setFromCamera(ndc,camera);return caster.ray}
 // Where the ray meets a level height above floor f.
 function onFloor(px,py,f=view.f,y=0){const ray=aim(px,py);flatPlane.constant=-(f*storey+y);return ray.intersectPlane(flatPlane,spot)?{x:spot.x,z:spot.z,far:ray.origin.distanceTo(spot)}:null}
 // A home seen from outside has walls on every floor: `on` null looks at all of them.
 function wallAt(px,py,on=view.f){
  const ray=aim(px,py);let best=null;
  for(const [f,q] of on===null?[...home.floors.entries()]:[[on,home.floors[on]]])for(const w of q.walls.values()){
   const axis=w.d?'x':'z',other=w.d?'z':'x',line=w.d?w.x:w.z,start=w.d?w.z:w.x,dir=ray.direction[axis];if(Math.abs(dir)<1e-4)continue;
   const t=(line-ray.origin[axis])/dir,u=ray.origin[other]+ray.direction[other]*t-start,y=ray.origin.y+ray.direction.y*t-f*storey,high=flat.floors[f]?.(w)?wallHigh:.45;
   if(t>0&&u>=0&&u<=1&&y>=0&&y<=high&&(!best||t<best.far))best={w,f,far:t,u,y,side:dir<0?'b':'a',at:start+u}
  }
  return best
 }
 const ball=new T.Sphere(),boxOf=new T.Box3(),inv=new T.Matrix4(),local=new T.Ray(),hitPoint=new T.Vector3();
 function itemsAt(px,py,filter=()=>true){
  const ray=aim(px,py),list=[];
  for(const [,parked] of bodies){
   const it=parked.userData.it,b=parked.visible?parked:live&&crowd.lift(it);
   if(!b?.visible||!filter(it))continue;
   const q=items[it.id];b.updateMatrixWorld();ball.center.setFromMatrixPosition(b.matrixWorld);
   inv.copy(b.matrixWorld).invert();local.copy(ray).applyMatrix4(inv);
   // Small things get a wider target, so that a thumb can take them.
   const g=Math.max(0,.13-Math.min(q.w,q.d,q.h)/2);boxOf.min.set(-q.w/2-g,-.02,q.kind==='w'?-.02:-q.d/2-g);boxOf.max.set(q.w/2+g,q.h+g,q.kind==='w'?q.d+g:q.d/2+g);
   if(!local.intersectBox(boxOf,hitPoint))continue;
   const far=hitPoint.applyMatrix4(b.matrixWorld).distanceTo(ray.origin);
   const exact=caster.intersectObject(b,true)[0];
   list.push({it,far:exact?exact.distance:far+.35+(q.kind==='r'?.2:0),exact:!!exact})
  }
  return list.sort((a,b)=>a.far-b.far)
 }
 function itemAt(px,py,filter){
  const list=itemsAt(px,py,filter),best=list.find(q=>q.exact)||list[0];if(!best)return null;
  const wall=wallAt(px,py);
  return wall&&wall.far<best.far-.3&&flat.floors[view.f]?.(wall.w)&&kindAt(best.it)!=='w'?null:best.it
 }
 // The table, shelf, seat or bed under the finger, for the small thing `o`.
 function topAt(px,py,skip,o){
  const ray=aim(px,py);let best=null;
  for(const it of home.items){
   if(!items[it.id].top||it.f!==view.f||skip?.has(it.n)||bodies.get(it.n)?.visible===false)continue;
   const table=isTable(it.id);
   for(const p of placesOf(it.id)){
    const y=it.y+p.y*it.s/100;flatPlane.constant=-groundAt(home,it.f,it.x,it.z)-y;
    if(!table&&o&&!holds(it,p,o,items[o.id])||!ray.intersectPlane(flatPlane,spot))continue;
    const {u,v}=inside(it,spot.x,spot.z),far=ray.origin.distanceTo(spot);
    if(beyond(p,u,v)<(table?.03:.06)&&(!best||far<best.far))best={it,p,x:spot.x,z:spot.z,y,far}
   }
  }
  return best
 }
 function screen(x,y,z){rig.pose();camera.updateMatrixWorld();const v=new T.Vector3(x,y,z).project(camera),r=canvas.getBoundingClientRect();return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height,front:v.z<1}}

 // ---- Helpers drawn over the home -------------------------------------------
 const guide=new T.Group();extras.add(guide);
 const grid=(()=>{
  // White lines on grass, dark blue ones on snow and pale ground.
  const lines=(wide,line,inner)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle=line;g.lineWidth=wide;g.strokeRect(0,0,64,64);g.strokeStyle=inner;g.lineWidth=1;g.strokeRect(2,2,60,60);return texture(c)},maps=[lines(3,'rgba(255,255,255,.92)','rgba(40,90,110,.4)'),lines(4,'rgba(52,78,140,.95)','rgba(255,255,255,.5)')];
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:maps[0],transparent:true,opacity:.62,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=2;m.userData.maps=maps;extras.add(m);return m
 })();
 // Snow may also begin to fall while somebody builds.
 const inkGrid=()=>{grid.material.map=grid.userData.maps[!view.f&&(air.now?.cover>.5||[2,3,6].includes(home?.ground))?1:0]};
 function showGrid(on){
  const lot=lotOf(level);inkGrid();grid.visible=on;grid.scale.set(lot.w,lot.d,1);grid.material.map.repeat.set(lot.w,lot.d);grid.position.y=view.f*storey+.014;
  if(cpu)grid.material.map.repeat.set(lot.w,lot.d);dirty=2
 }
 const mint=new T.MeshBasicMaterial({color:0x35c79a,transparent:true,opacity:.42,depthWrite:false,toneMapped:false,side:T.DoubleSide}),rose=new T.MeshBasicMaterial({color:0xe5533f,transparent:true,opacity:.45,depthWrite:false,toneMapped:false,side:T.DoubleSide}),
  // Where something new meets what stands already.
  honey=new T.MeshBasicMaterial({color:0xffb21f,transparent:true,opacity:.72,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const unit=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),box=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(.09,.2,4).rotateX(Math.PI/2);
 function clearGuide(){for(const m of [...guide.children])m.removeFromParent();dirty=2}
 function patch(x1,z1,x2,z2,y,bad){const m=new T.Mesh(unit,bad?rose:mint);m.position.set((x1+x2)/2,y,(z1+z2)/2);m.scale.set(Math.max(.02,Math.abs(x2-x1)),1,Math.max(.02,Math.abs(z2-z1)));m.renderOrder=3;guide.add(m);return m}
 function slab(x,y,z,w,h,d,bad){const m=new T.Mesh(box,bad==='join'?honey:bad?rose:mint);m.position.set(x,y,z);m.scale.set(w,h,d);m.renderOrder=3;guide.add(m)}
 // The lines and posts that caught the piece in hand, see `settle`.
 const thread=new T.MeshBasicMaterial({color:0xff4f9a,transparent:true,opacity:.95,depthWrite:false,depthTest:false,toneMapped:false,side:T.DoubleSide}),knot=new T.RingGeometry(.09,.15,24).rotateX(-Math.PI/2),threads=new T.Group();extras.add(threads);
 function lines(list,it){
  if(!list.length&&!threads.children.length)return;
  for(const m of [...threads.children])m.removeFromParent();dirty=Math.max(dirty,2);
  const y=groundAt(home,it.f,it.x,it.z)+('wc'.includes(kindAt(it))?0:it.y)+.04;
  for(const {post,x,z} of list){
   const m=new T.Mesh(post?knot:unit,thread);m.renderOrder=6;m.raycast=()=>{};
   if(post)m.position.set(post.x,y,post.z);
   else{const along=Array.isArray(x)?x:z,a=Math.min(...along)-.35,b=Math.max(...along)+.35;if(along===x){m.position.set((a+b)/2,y,z);m.scale.set(b-a,1,.035)}else{m.position.set(x,y,(a+b)/2);m.scale.set(.035,1,b-a)}}
   threads.add(m)
  }
 }
 // Light up squares of a floor, joined into as few strips as they need.
 const zoned=new T.Group();let zoneKey='';extras.add(zoned);
 function zone(cells=[],f=0){
  const key=cells.length?f+':'+cells.join(';'):'';if(key===zoneKey)return;zoneKey=key;
  for(const m of [...zoned.children])m.removeFromParent();dirty=Math.max(dirty,2);
  const rows=new Map();for(const [x,z] of cells)(rows.get(z)||rows.set(z,[]).get(z)).push(x);
  for(const [z,list] of rows){
   list.sort((a,b)=>a-b);
   for(let i=0;i<list.length;){let n=i;while(list[n+1]===list[n]+1)n++;const m=new T.Mesh(unit,mint);m.position.set((list[i]+list[n]+1)/2,f*storey+.024,z+.5);m.scale.set(list[n]-list[i]+1,1,1);m.renderOrder=2;zoned.add(m);i=n+1}
  }
 }
 // A soft plate and an arrow show where a piece stands and which way it looks.
 function plate(it){
  const q=items[it.id],p=footprint(it,.05);clearGuide();
  if(kindAt(it)!=='w'){
   const y=groundAt(home,it.f,it.x,it.z)+(q.kind==='c'?0:it.y)+.022,g=new T.Group(),m=new T.Mesh(unit,heldBad?rose:mint);m.scale.set(p.w*2,1,p.d*2);m.renderOrder=3;
   const a=new T.Mesh(cone,heldBad?rose:mint);a.position.set(0,.02,p.d+.16);a.renderOrder=3;g.add(m,a);g.position.set(it.x,y,it.z);g.rotation.y=p.a;guide.add(g)
  }
  dirty=2
 }

 // ---- People and pets -------------------------------------------------------
 let hero=null;const herd=[];
 function hold(){return S.kit??=studio({compact:low,skinned:!cpu})}
 function enter(who,pet=null,guest){
  leave();const kitS=hold(),actor=kitS.chef(world,who.hero,walkingLook(who.look),'',true,false,null,'kitchen'),stride=gait();
  actor.a.scale.multiplyScalar(size);
  fixed=false;tele=null;hero={actor,scale:actor.a.scale.clone(),ease:easer(actor),stride,f:0,x:0,z:lotOf(level).d/2+.6,y:0,yaw:Math.PI,path:[],then:null,rest:null,guest};actor.a.position.set(hero.x,0,hero.z);
  person(actor.a);bring(pet);shade=true;dirty=3
 }
 function bring(p){
  if(!p)return;
  const rig=hold().petModel(world,p.id,p.grade||0,p.mastery||0),b=petBounds(rig),tall=b.max.y-b.min.y||1,s=.62/Math.max(.4,tall);
  person(rig);if(shadows>1)sunlit(rig);rig.scale.multiplyScalar(s);
  herd.push({rig,id:p.id,foot:b.min.y*s,check:0,f:0,y:0,x:hero.x-.8,z:hero.z-.4,yaw:Math.PI,path:[]})
 }
 function dismiss(){for(const p of herd){S.kit.clear(p.rig);p.rig.removeFromParent()}herd.length=0}
 function leave(){
  if(!S.kit)return;fixed=false;shade=true;out.end();
  if(hero){tuckIn(hero.actor,null);S.kit.clear(hero.actor.a);hero.actor.a.removeFromParent();hero=null}
  dismiss()
 }
 const ways=()=>walk??=walkways(home,level);
 ways.fresh=()=>{walk=null;return ways()};
 // The same ground without the vehicle that is driven over it.
 let open=null;const waysPast=it=>{if(open?.n!==it.n||open.walk!==walk)open={n:it.n,walk:ways(),free:walkways({...home,gala:null,items:home.items.filter(o=>o!==it)},level)};return open.free};
 // Measured on what stands there, twice a second. A roof that is still being built
 // counts with the height of a steep one.
 const span=new T.Box3();let crest=0,crestAt=-1;
 function summit(){
  if(crestAt>=0&&clock-crestAt<.5&&clock>=crestAt)return crest;
  crestAt=clock;const n=home.floors.filter(q=>q.tiles.size).length,ridden=out.now?.b;
  let top=n?storey*n+(roofs[home.roof[0]].form==='flat'?.6:4):1.4;
  const built=parts.roofs.filter(r=>r?.children.length);
  if(built.length){top=1.4;for(const r of built)top=Math.max(top,span.setFromObject(r).max.y)}
  for(const [,b] of bodies){const {it}=b.userData;if(b!==ridden&&!it.f&&!rooms[0]?.at(it.x,it.z)?.inside)top=Math.max(top,it.y+items[it.id].h*it.s/100)}
  return crest=Math.max(top,lane.top())
 }
 const out=playground({world,get home(){return home},bodies,herd,occupied:it=>crowd.occupied(it),lift:it=>crowd.lift(it),ground:(f,x,z)=>out.now?.span?footing(f,x,z):groundAt(home,f,x,z),ways:waysPast,roomy:(x,z)=>!!rooms[0]?.at(x,z)?.inside,lot:()=>lotOf(level),
  // The highest thing around, roofs next door included: flying across begins there.
  tall:summit,lands:()=>[{x:0,z:0,...lotOf(level)},...lane.list.map(n=>{const {w,d}=lotOf(n.level);return {x:n.x,z:n.dz,w,d}})],shoal,roofed:(x,z)=>home.floors.some(q=>q.tiles.has(cell(Math.floor(x),Math.floor(z)))),
  splash(at,big){charm.burst(splashes[big?1:0],at,{w:.5,d:.4,h:big?1.6:.6},{})},
  say(what){const it=out.now?.it;if(it)charm.round(it);onPlay?.(what)},shaken(){walk=null;fixed=false;shade=true;dirty=3;stale.add('lamps')},
  get hero(){return hero},get paint(){return paint}});
 function go(f,x,z,then){
  if(!hero)return false;
  const from=hero.rest?ways().reach(hero.f,hero.x,hero.z)||hero:hero,p=ways().path(from,{f,x,z});if(!p||f!==from.f&&!p.arrived)return false;
  if(hero.rest)stand(from);
  hero.path=p.points;hero.then=then||null;hero.gesture=hero.later=null;return true
 }
 // ---- A stick ---------------------------------------------------------------
 // It pulls the player straight along: around corners, through doors, up stairs.
 let pull=null,round=1,climbAt=0;
 function stroll(dt){
  if(!pull||out.now||hero.path.length&&(hero.path.some(p=>p.f!==hero.f)||lane.ground(hero.x,hero.z)!==null))return false;
  if(hero.rest&&!rise())return false;
  hero.path=[];hero.then=hero.gesture=hero.later=null;
  const w=ways(),l=Math.min(1,Math.hypot(pull.x,pull.z)),to=Math.atan2(pull.x,pull.z),{f}=hero;
  if(!w.free(f,hero.x,hero.z)){const at=w.reach(f,hero.x,hero.z);if(at){hero.x+=(at.x-hero.x)*Math.min(1,dt*9);hero.z+=(at.z-hero.z)*Math.min(1,dt*9)}}
  if(clock>climbAt)for(const it of home.items)if(isStair(it.id)&&(it.f===f||it.f+1===f)){
   const [dx,dz]=stairStep(it),k=it.f===f?1:-1;
   if(Math.hypot(it.x+dx*1.7*k-hero.x,it.z+dz*1.7*k-hero.z)<.6&&-(Math.sin(to)*dx+Math.cos(to)*dz)*k>.55){
    // Some stairs lead nowhere yet: walk past those.
    const p=w.path(hero,{f:it.f===f?f+1:it.f,x:it.x-dx*1.9*k,z:it.z-dz*1.9*k});if(p?.arrived){hero.path=p.points;return false}climbAt=clock+1.5
   }
  }
  const far=2.6*Math.max(.3,l)*dt,open=(a,d,x=hero.x,z=hero.z)=>w.free(f,x+Math.sin(a)*d,z+Math.cos(a)*d);let by=null,k=1;
  if(open(to,far+.1))by=to;
  else{
   // A door a step to the side is meant. Otherwise slide along what is in the way.
   for(const o of [.25,.5])for(const s of [round,-round]){const a=to+s*Math.PI/2;if(by===null&&open(a,o)&&open(to,.45,hero.x+Math.sin(a)*o,hero.z+Math.cos(a)*o)&&open(a,far+.1)){by=a;round=s;k=.8}}
   for(const o of [.4,.8,1.15])for(const s of [round,-round])if(by===null&&open(to+s*o,far+.1)){by=to+s*o;round=s;k=Math.cos(o)}
  }
  if(by!==null){hero.x+=Math.sin(by)*far*k;hero.z+=Math.cos(by)*far*k;hero.y=footing(f,hero.x,hero.z)}
  hero.yaw+=turn((by===null||k===.8?to:by)-hero.yaw)*Math.min(1,dt*11);return by!==null
 }
 // ---- A touch ---------------------------------------------------------------
 // Lids that open and what flies up. nest-spells.js says which piece does what.
 const feast=jubilee(world,{low});let swing=0;
 const charm=magic({world,camera,cpu,low,baseOf:it=>({x:it.x,y:it.y+groundAt(home,it.f,it.x,it.z),z:it.z}),bodyOf:it=>bodies.get(it.n),say:it=>onPlay?.('cast',it),
  changed(){fixed=false;dirty=Math.max(dirty,2)}});
 // The player walks up to a piece, reaches out, and it answers. `then` hears
 // whether it is open now. Without a player, or a way to it, it answers at once.
 function cast(it,then){
  const p=spells[it.id];if(!p)return false;
  const answer=()=>{
   if(hero){hero.yaw=Math.atan2(it.x-hero.x,it.z-hero.z);hero.gesture={arms:p.arms,till:clock+1.5}}
   if(p.sit&&charm.isOpen(it)){if(hero)rest(it);return}
   const now=charm.cast(it);then?.(now);if(p.sit&&hero)hero.later={at:clock+1.15,run:()=>rest(it)}
  };
  if(!hero){answer();return true}
  const f=footprint(it),dx=hero.x-it.x,dz=hero.z-it.z,far=Math.hypot(dx,dz)||1,edge=Math.min(f.half/Math.max(.01,Math.abs(dx/far)),f.deep/Math.max(.01,Math.abs(dz/far))),near=edge+.4;
  if(hero.f===it.f&&!hero.rest&&far<edge+1){hero.path=[];hero.then=null;answer();return true}
  if(!go(it.f,it.x+dx/far*near,it.z+dz/far*near,answer))answer();return true
 }
 function stand(at){if(out.now)out.stop();const q=hero.rest;hero.rest=null;hero.actor.a.scale.copy(hero.scale);if(q?.it&&spells[q.it.id]?.sit)charm.shut(q.it);if(at){hero.x=at.x;hero.z=at.z}hero.y=groundAt(home,hero.f,hero.x,hero.z);hero.actor.a.rotation.set(0,hero.yaw,0);return q}
 // Get up from a seat or a bed, to the nearest free spot.
 function rise(){const at=ways().reach(hero.f,hero.x,hero.z);if(at){stand(at);dirty=2}return !!at}
 // Sit on or lie in a piece of furniture.
 function restPoint(it,slot){
  const s=it.s/100,a=it.r*Math.PI/180,fit=driverFit(it.id,it.s);
  // `f` is measured on the model: the cushion, the back behind it, the pillow.
  const f=restFit(it.id,slot,size*driverFit(it.id,100)),lean=leanOf(it),up=f.y,side=f.x*Math.cos(lean.t)-up*Math.sin(lean.t);
  const y=it.y+groundAt(home,it.f,it.x,it.z)+lean.y+(up*Math.cos(lean.t)+f.x*Math.sin(lean.t))*s;
  return {x:it.x+lean.x+(side*Math.cos(a)+f.z*Math.sin(a))*s,z:it.z+lean.z+(f.z*Math.cos(a)-side*Math.sin(a))*s,y,yaw:a+f.face,fit,pose:f}
 }
 function rest(it,prefer=0,assigned=false){
  const q=items[it.id],busy=live&&!assigned?crowd.occupied(it):0,seat=available(it.id,assigned?busy:busy|laden(it,home.items,restSpots(it.id),q.lie||q.seat,!!q.lie),prefer);
  if(seat<0){onPlay?.(available(it.id,busy)<0?'taken':'laden');return false}
  const {x,y,z,yaw,fit,pose}=restPoint(it,seat);
  Object.assign(hero,{path:[],rest:{it,lie:!!q.lie,seat,pose,fit,since:clock},f:it.f,yaw,x,y,z});dirty=2;return true
 }
 // Screen distance also distinguishes two beds directly above one another.
 function nearestSeat(it,px,py){
  let near=Infinity,seat=0;
  for(const i of restSpots(it.id).keys()){
   const {x,y,z}=restPoint(it,i),back=items[it.id].lie?.62*it.s/100:0,a=it.r*Math.PI/180;
   const p=screen(x-back*Math.sin(a),y,z-back*Math.cos(a)),d=Math.hypot(px-p.x,py-p.y);
   if(d<near){near=d;seat=i}
  }
  return seat
 }
 function step(p,speed,dt){
  if(!p.path.length)return false;
  let left=speed*dt;
  while(left>0&&p.path.length){
   const n=p.path[0],dx=n.x-p.x,dz=n.z-p.z,dy=n.y-p.y,d=Math.hypot(dx,dz,Math.abs(dy)>.5?dy:0);
   if(d<=left){p.x=n.x;p.z=n.z;p.y=n.y;p.f=n.f;left-=d;p.path.shift()}
   else{const k=left/d;p.x+=dx*k;p.z+=dz*k;p.y=Math.abs(dy)>.5?p.y+dy*k:footing(p.f,p.x,p.z);const yaw=Math.atan2(dx,dz);p.yaw+=turn(yaw-p.yaw)*Math.min(1,dt*11);left=0}
  }
  return true
 }
 const shown=(f,id=null)=>whole()||f<=(id===null?view.f:storeyOn());
 // ---- Next door --------------------------------------------------------------------
 // ---- The corner of the season and the things in the yard ---------------------
 // `stage` tells how far a corner has grown. `hunt` is there in the player's own
 // home: {day,gone(i),found(i)}.
 const yard=yardThings({world,paint,low,cpu}),outdoors=()=>air.look.season?air.at?.season||'':'';let bloom={stage:()=>0,hunt:null},laidOut='',cornerKey='';
 function placeCorner(){
  const season=outdoors(),at=season&&cornerSpot(home,level),key=season&&at?season+bloom.stage(season)+at:'';
  if(key!==cornerKey||!parts.corner&&key){if(parts.corner)freeGroup(parts.corner);cornerKey=key;parts.corner=key?cornerMesh(home,level,season,bloom.stage(season),{paint,low}):null;if(parts.corner)world.add(parts.corner);redraw()}
  layOut()
 }
 function layOut(){
  const season=outdoors(),hunt=live&&bloom.hunt,key=hunt&&season?season+hunt.day+level+home.items.length:'';if(key===laidOut)return;laidOut=key;
  if(!key){yard.clear();return}
  const gate={f:0,x:0,z:lotOf(level).d/2+.6};
  yard.lay({home,level,rooms:rooms[0],season,day:hunt.day,gone:hunt.gone,reach(x,z){const p=ways().reach(0,x,z);return p&&ways().path(gate,{f:0,x:p.x,z:p.z})?.arrived?p:null}})
 }
 function lookAround(dt){
  yard.tick(clock,dt,quiet?.matches);if(!live||!hero||hero.f||!bloom.hunt)return;
  const t=yard.touched(hero.x,hero.z);if(t){yard.take(t.i);bloom.hunt.found(t.i)}
 }
 const redraw=()=>{fixed=false;dirty=Math.max(dirty,3)};
 const lane=street({world,extras,low,cpu,paint,level:()=>level,changed(list){
  const l=lotOf(level);
  streetBox=list.length?{x:[-l.w/2,l.w/2],z:[-l.d/2,l.d/2]}:null;
  for(const n of list){
   const {w,d}=lotOf(n.level),{x,z}=streetBox;
   x[0]=Math.min(x[0],n.x-w/2);x[1]=Math.max(x[1],n.x+w/2);
   z[0]=Math.min(z[0],n.dz-d/2);z[1]=Math.max(z[1],n.dz+d/2)
  }
  // deep, fore: how far a home reaches behind and before the line of the front edges.
  air.beside(list.map(n=>{const {w,d}=lotOf(n.level),ahead=n.dz+d/2-l.d/2;return {x:n.x,z:n.dz,w,d,r:w*.7+7,deep:Math.max(0,d-ahead),fore:Math.max(0,ahead),dry:n.slot===2?'front':n.slot===3?'back':''}}),list.map(n=>n.slot===3?'front':n.slot===2?'back':''));if(!cpu)stale.add('beside');redraw()},redraw});
 // The other players here and next door. nest-meet.js brings them.
 const crowd=company({world,extras,low,cpu,paint,bodies,lane,kit:hold,eye:()=>cam==='free'?goal:hero,lens:()=>camera.position,active:()=>hero?.rest?.it,home:()=>home,shown,ridden:()=>out.now?.b,changed:redraw,stirred(){stirred=true;if(cpu)dirty=2},parked(){stale.add('items');redraw()}});
 const footing=(f,x,z)=>(f?null:lane.ground(x,z))??groundAt(home,f,x,z);
 // Walk to a bridge and over it. `then` runs on the far side, where the next
 // home is loaded with walkOn(); the pets trot behind.
 function cross(slot,then){
  const n=lane.list.find(q=>q.slot===slot);if(!hero||!n)return false;
  if(out.now?.kind==='ride')return out.cross(n,then);
  const along=(x,z,far)=>({f:0,x:x+n.ux*far,z:z+n.uz*far,y:0}),start=along(n.ax,n.az,-.5),ok=go(0,start.x,start.z,()=>then(n));if(!ok)return false;
  hero.over=hero.then;
  hero.path.push(along(n.ax,n.az,0),along((n.ax+n.bx)/2,(n.az+n.bz)/2,0),along(n.bx,n.bz,.9));
  for(const p of herd){const q=ways().path(p,{f:0,x:start.x,z:start.z});if(!q)continue;p.path=[...q.points,...[[n.ax,n.az],[n.bx,n.bz]].map(([x,z])=>along(x+n.uz*n.side*.4,z-n.ux*n.side*.4,0))]}
  return true
 }
 // The player steps off the bridge into the next home. Everything that is on
 // screen keeps its place, only the names of the places change.
 function walkOn(n,next,lv){
  const ride=out.now?.kind==='ride'?out.now:null;
  if(!ride)out.end();
  const dx=n.x,dz=n.dz,line=dz+(lotOf(lv).d-lotOf(level).d)/2;lane.clear();crowd.walkOn(n.id||'',dx,dz);
  for(const o of [hero,goal,eye,...herd]){o.x-=dx;o.z-=dz}
  hero.ease.shift(-dx,-dz);
  hero.path=[];hero.then=null;home=next;level=lv;
  // Behind a home the player stops at the bridge: further on the wall hides them.
  const on=n.uz>0?.1:1.6,into=ways.fresh().reach(0,hero.x+n.ux*on,hero.z+n.uz*on);if(into)hero.path=[{...into,y:groundAt(home,0,into.x,into.z)}];
  const flown=ride?.r.fly&&into;
  for(const p of herd){p.f=0;p.y=0;p.check=clock+.55;p.x=flown?into.x:hero.x-n.ux*.9;p.z=flown?into.z:hero.z-n.uz*.9-.35;p.path=flown?[]:into?[{f:0,x:hero.x+n.ux*.9,z:hero.z+n.uz*.9-.5,y:0}]:[]}
  view.f=0;api.load(next,lv);air.moved(dx,Math.abs(line)<.01?0:line);
  if(ride){
   // Carry the mesh, never insert a guest's vehicle into the new floor plan.
   // Rejoin the original parked piece only on returning to its actual home.
   const original=n.id===ride.origin&&next.items.find(it=>it.id===ride.it.id&&it.c===ride.it.c&&it.s===ride.it.s&&Math.abs(it.x-ride.was.x)<.01&&Math.abs(it.z-ride.was.z)<.01);
   ride.foreign=!original;ride.it=original||{...ride.it,n:-1};ride.b.userData.it=ride.it;
   if(original)bodies.set(original.n,ride.b);
   world.add(ride.b);hero.path=[];hero.rest.it=ride.it;
   ride.x-=dx;ride.z-=dz;ride.path=[];ride.b.position.x-=dx;ride.b.position.z-=dz;
   hero.actor.a.position.x-=dx;hero.actor.a.position.z-=dz
  }
 }
 // ---- A ship among the animals ------------------------------------------------
 // How high the nearest of them swim, looked up now and then. Without any, over the clouds.
 let shoalAt=-1,level0=6;
 function shoal(x,z){
  if(clock-shoalAt>.6||clock<shoalAt){shoalAt=clock;const near=air.herds({x,z}).sort((a,b)=>a.far-b.far)[0];level0=near&&near.far<45?near.y+1:6}
  return level0
 }
 // How far beside each kind the ship flies, and how much above it.
 const beside={river:[9,1.8],dragon:[10,.6],whale:[13,1.2],dolphins:[7,.4],rays:[8,1.1],jellies:[6,.5]};
 // spin, rise, zoom: what the fingers did to the view.
 let voyage=null;
 // Fly along with one kind, the camera on the ship and the animals behind it. done() runs
 // when they are gone or the player takes the stick.
 function sail(kind,done){
  const seen=new T.Vector3(),from=new T.Vector3(),last=new T.Vector3(),[off,up]=beside[kind];let at=-1;
  const where=q=>{
   const left=air.view(kind,seen,from,false,{x:hero.x,z:hero.z,hold:true});if(left===null||left<1.2)return false;
   const x=from.x-seen.x,z=from.z-seen.z,l=Math.hypot(x,z)||1,dt=clock-at;
   if(at>=0&&dt>0&&dt<.5){const X=seen.x-last.x,Z=seen.z-last.z,v=Math.hypot(X,Z)/dt;if(v>.3&&v<30)q.yaw+=turn(Math.atan2(X,Z)-q.yaw)*Math.min(1,dt*3)}
   at=clock;last.copy(seen);q.x=seen.x+x/l*off;q.z=seen.z+z/l*off;q.y=seen.y+up;return true
  };
  if(!out.join(where,next=>{if(next)return;voyage=null;rig.watch(null);done?.()}))return false;
  const was=voyage;voyage={kind,seen,spin:0,rise:0,zoom:was?.zoom||1,yaw:was?.yaw??null,at:clock};
  if(!was)rig.watch(alongside,()=>{if(voyage)out.apart()});
  return true
 }
 // From behind the ship over to the animals. Both calls of one picture see the same.
 function alongside(look,on,tall){
  const q=voyage,s=hero;if(!q||!s)return null;
  const dx=s.x-q.seen.x,dz=s.z-q.seen.z,far=Math.hypot(dx,dz)||1,to=Math.atan2(dx,dz)+.42,dt=clock-q.at;q.at=clock;
  q.yaw=q.yaw===null?to:q.yaw+turn(to-q.yaw)*Math.min(1,dt*1.8);
  const a=q.yaw+q.spin,d=(tall?15:10.5)*q.zoom,p=clamp(.3+q.rise,-.35,1.2),c=Math.cos(p)*d,aim=Math.min(far*.5,tall?4:5.5);
  on.set(s.x+Math.sin(a)*c,s.y+1+Math.sin(p)*d,s.z+Math.cos(a)*c);
  look.set(s.x-dx/far*aim,s.y+.5+(q.seen.y-s.y)*aim/far,s.z-dz/far*aim);return 60
 }
 // ---- Tele -------------------------------------------------------------------
 // {way,time,from,low,at}: see nest-lift.js. It runs on the clock of the browser, so
 // that a slow picture does not fall behind the effect around it.
 let tele=null;
 // ---- The stage of a party ---------------------------------------------------
 // nest-party.js says a few times a second which homes have one: this one ('here')
 // or one next door. What it says again and again costs nothing.
 const stages=new Map();
 function gala(list){
  const want=new Map();
  for(const {here,id,kind,tint=0} of list){
   const n=here?null:lane.list.find(q=>q.id===id);if(!here&&!n)continue;
   const x=n?.x||0,z=(n?.dz||0)+lotOf(n?n.level:level).d/2;want.set([kind,x,z,here?1:0].join(),{kind,tint,x,z,mine:!!here})
  }
  let other=false;
  for(const [key,q] of stages)if(!want.has(key)){q.set.end();stages.delete(key);other=true}
  for(const [key,q] of want){
   const old=stages.get(key);if(old){old.tint=q.tint;continue}
   const set=stageOf(q.kind,{paint,low,cpu});set.body.position.set(q.x+ring.x,0,q.z);world.add(set.body);stages.set(key,{...q,set});other=true;
   if(q.mine&&hero)charm.burst(cheers.buy,{x:ring.x,y:podium.high,z:q.z+ring.z},{w:7,d:6,h:2.4},{})
  }
  if(!other)return;
  const own=[...stages.values()].find(q=>q.mine),off=hero&&!own&&!hero.f&&hero.z>lotOf(level).d/2+1.4&&!out.now&&lane.ground(hero.x,hero.z)===null;
  home.gala=own?{kind:own.kind,z:own.z}:null;walk=null;rig.limit();redraw();
  // The floor is gone: whoever still stands there is set down at the gate.
  if(off&&!ways().free(0,hero.x,hero.z)){
   const at=ways().reach(0,0,lotOf(level).d/2+.6);if(!at)return;
   charm.burst(cheers.light,{x:at.x,y:0,z:at.z},{w:1,d:1,h:1.4},{});hero.path=[];hero.then=null;hero.f=0;stand(at);
   for(const p of herd)Object.assign(p,{f:0,x:at.x-.7,z:at.z-.2,path:[]})
  }
 }
 function strike(){for(const q of stages.values())q.set.end();stages.clear()}
 const aloft=(late=0)=>tele&&liftAt({...tele,age:Math.max(0,(performance.now()-tele.at)/1000-late)});
 function lift(way,o={}){
  const low=way==='up'&&aloft()?.y||0;
  tele=way?{way,...o,low,at:performance.now()}:null;fixed=false;shade=true;dirty=3
 }
 let rocker=null;
 function people(dt,t){
  if(tele&&!aloft())lift(null);
  const chair=hero?.rest&&!hero.rest.play&&rocks(hero.rest.it.id)&&bodies.get(hero.rest.it.n)||null;
  if(chair!==rocker){if(rocker)rocked(rocker);rocker=chair;fixed=false}
  if(hero){
   const {actor}=hero,a=actor.a,going=stroll(dt)||step(hero,2.6,dt);
   if(going&&!hero.path.length&&hero.then){const fn=hero.then;hero.then=null;fn()}
   a.scale.copy(hero.scale).multiplyScalar(out.now?.fit??hero.rest?.fit??1);
   if(out.frame(dt,t));
   else if(!hero.rest){
    a.position.set(hero.x,hero.y,hero.z);a.rotation.set(0,hero.yaw,0);
    if(actor.ride)actor.ride(hero.x,hero.z,hero.yaw,dt,0);else actor.move(going?Math.sin(t*9)*.5:null,false,t);
    if(actor.ride&&!going)actor.animated&&actor.animate(t);
    if(going)hero.dance=null;else if(hero.dance)dance(actor,a,hero.dance-1,beatNow());
    if(hero.gesture&&!going&&!actor.ride){if(t>hero.gesture.till)hero.gesture=null;else gesture(actor,hero.gesture.arms,t)}
    if(hero.later&&t>hero.later.at){const {run}=hero.later;hero.later=null;run()}
   }else{
    const {pose,since}=hero.rest;a.position.set(hero.x,hero.y,hero.z);a.rotation.set(pose.kind==='lie'?pose.tilt-Math.PI/2:0,hero.yaw,0,'YXZ');
    repose(actor,pose,t);actor.animated&&actor.animate(t);if(pose.kind==='lie')doze(actor,t-since);if(rocker)rock(rocker,a,t-since)
   }
   const {rest}=hero,now=out.now;if(rest||now)hero.dance=null;
   if(tuckIn(actor,rest?.pose,paint))dirty=2;breathe(actor,t);
   if(actor.disc)actor.disc.visible=!rest||!!now&&(now.pool?now.dry:grounded(now.it.id))&&!actor.step;
   if(hero.ease.step(now?'use'+now.it.n+now.kind+(now.seat||0):rest?'rest'+rest.it.n+':'+rest.seat:hero.dance?'dance'+hero.dance:'walk',dt,rest?.pose?.kind==='lie')&&cpu)dirty=2;
   a.visible=!eyes()&&shown(hero.f);
   const q=aloft();if(q){carry(a,q,pose=>limbs(actor,pose));if(actor.disc&&q.y>.05)actor.disc.visible=false;if(cpu)dirty=2;stirred=true}
  }
  for(const p of herd){
   if(p.seat){animatePet(p.rig,t*1000);continue}
   const speed=steerCompanion(p,hero,ways,t),moving=step(p,speed,dt);
   if(!moving){
    p.y=footing(p.f,p.x,p.z);
    p.yaw+=turn(Math.atan2(hero.x-p.x,hero.z-p.z)-p.yaw)*Math.min(1,dt*4)
   }
   companionMotion(p,moving,dt,t);animatePet(p.rig,t*1000);p.rig.visible=shown(p.f)&&!(eyes()&&Math.hypot(p.x-hero.x,p.z-hero.z)<1);
   // The pet goes along, a moment later on the way up.
   const q=aloft(tele?.way==='up'?.12:0);p.whole??=p.rig.scale.clone();p.rig.scale.copy(p.whole);if(q)carry(p.rig,q)
  }
  crowd.frame(dt,t);
  // Next door as well a vehicle that is on the road is not in its place.
  lane.miss(id=>{const {foreign,it,was}=out.now||{};return [...crowd.outOf(id),...!id&&foreign?[[it.id,was.x,was.z]]:[]]});
  // Doors swing out of the way.
  for(const at of parts.floors)for(const d of at.walls?.userData.doors||[]){
   const w=d.userData.wall,x=w.d?w.x:w.x+.5,z=w.d?w.z+.5:w.z,near=[hero,...herd,...crowd.guests()].some(p=>p&&Math.abs(p.y-d.parent.position.y)<1&&Math.hypot(p.x-x,p.z-z)<1.15),want=near?1.5:0;
   if(Math.abs(want-d.userData.swing)>.01){swinging.add(d);d.userData.swing+=(want-d.userData.swing)*Math.min(1,dt*8);d.rotation.y=d.userData.rest-d.userData.swing}else swinging.delete(d)
  }
 }

 // ---- The camera on a walk -------------------------------------------------------
 // The point a little way ahead on the path, so that corners do not shake the view.
 function ahead(p,far){
  let at=p;for(const q of p.path){const d=Math.hypot(q.x-at.x,q.z-at.z);if(d>=far){const k=far/d;return {x:at.x+(q.x-at.x)*k,z:at.z+(q.z-at.z)*k}}far-=d;at=q}
  return at
 }
 // A house with its roof or all its walls on hides whoever is behind it.
 let veiled=false,peeked=0;
 function hidden(now){
  if(now-peeked<180)return veiled;
  peeked=now;veiled=false;if(rig.chase||hero.f||out.now?.r?.fly||!view.out&&view.walls!=='full')return false;
  const area=rooms[0],here=area?.at(hero.x,hero.z),c=Math.cos(goal.pitch)*goal.dist,rich=Math.tan(goal.pitch);
  for(let d=.7;d<c&&d*rich<wallHigh+1&&!veiled;d+=.5){const q=area?.at(hero.x+Math.sin(goal.yaw)*d,hero.z+Math.cos(goal.yaw)*d);veiled=!!q?.inside&&q!==here}
  return veiled
 }
 // A lamp that hangs between the camera and the player is left out for now.
 let hung=new Set();
 function clearView(){
  const next=new Set(),focus=heldId&&bodies.get(heldId)?.userData.it;
  // Only for a close-up, clear a line from the lens to the selected object.
  // Reuse the back camera's temporary visibility mask. Never hide the surface
  // it rests on, the objects it carries, or the neighbours along a fence.
  if(focus&&Math.hypot(goal.x-focus.x,goal.z-focus.z)<.5&&!isRow(focus)){
   const cam=camera.position,dx=cam.x-goal.x,dz=cam.z-goal.z,len=dx*dx+dz*dz;
   const width=Math.min(.48,items[focus.id].w*focus.s/350);
   if(len>.01)for(const b of bodies.values()){
    const {it,show}=b.userData;
    if(!show||it.f!==focus.f||loose.has(it.n))continue;
    const q=items[it.id],k=it.s/100,top=b.position.y+q.h*k;
    if(top<goal.y-.12||q.kind==='r')continue;
    const x=b.position.x-goal.x,z=b.position.z-goal.z,t=(x*dx+z*dz)/len;
    if(t<=0||t>=1)continue;
    const height=goal.y+t*(cam.y-goal.y),r=Math.max(q.w,q.d)*k*.46;
    if(b.position.y>height+width||top<height-width||Math.hypot(x-t*dx,z-t*dz)>r+width)continue;
    next.add(b)
   }
  }
  // A lamp or a plant under the ceiling never hangs in front of the player's own head,
  // behind them as well as from above. While the home is being furnished all of them stay.
  const from=!hero?null:rig.mode==='back'?eye:live&&follow&&!rig.high&&!view.out?{x:hero.x,y:hero.y+.75,z:hero.z}:null;
  if(from&&!eyes())for(const b of bodies.values()){
   const {it,show}=b.userData,q=items[it.id];if(!show||q.kind!=='c'||it.n===heldId||it.f!==hero.f)continue;
   const c=camera.position,s=it.s/100,dx=from.x-c.x,dy=from.y-c.y,dz=from.z-c.z,x=b.position.x-c.x,y=b.position.y+q.h*s/2-c.y,z=b.position.z-c.z,k=clamp((x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz),0,.9);
   if(Math.hypot(x-dx*k,y-dy*k,z-dz*k)<Math.max(q.w,q.h)*s/2+.35)next.add(b)
  }
  // A windmill, a tree or a tower of the yard steps aside while it stands in front of the
  // player. One that is aside comes back a little later, so that the edge does not flicker.
  const seen=live&&hero&&!hero.f&&!out.now?.r?.fly&&(rig.mode==='back'&&!eyes()?eye:from)&&!rooms[0]?.at(hero.x,hero.z)?.inside;
  if(seen)for(const b of bodies.values()){
   const {it,show}=b.userData,q=items[it.id],s=it.s/100;if(!show||it.f||it.n===heldId||it.n===out.now?.it?.n||q.kind==='r'||b.position.y+q.h*s<1.5)continue;
   const c=camera.position,dx=c.x-hero.x,dz=c.z-hero.z,x=b.position.x-hero.x,z=b.position.z-hero.z,len=dx*dx+dz*dz,t=(x*dx+z*dz)/len,was=hung.has(b)?.25:0;
   if(t<=0||t>=1||rooms[0]?.at(it.x,it.z)?.inside)continue;
   const r=Math.max(q.w,q.d)*s*.42+was,rise=hero.y+.55+t*(c.y-hero.y-.55);
   if(Math.hypot(x-t*dx,z-t*dz)<r&&Math.sqrt(len)*t>r*.6&&rise>b.position.y&&rise<b.position.y+q.h*s+was)next.add(b)
  }
  for(const b of [...hung,...next]){const on=!next.has(b)&&b.userData.show;if(b.visible!==on){b.visible=on;fixed=false}}
  hung=next
 }
 // The shadow of the player goes along. A weak phone keeps the soft spot under the
 // feet only, or the shadow would stay behind where the walk began.
 let shadow=null,trod={x:0,z:0};
 function shadeHero(){
  const on=shadows>1||shadows&&out.now?.kind==='ride',a=hero.actor.a;
  if(shadow?.a!==a||shadow.on!==on){shadow={a,on};a.traverse(o=>{if(o.isMesh)o.castShadow=on&&!o.material.transparent});shade=true}
  // Somebody who only breathes needs a new shadow less often.
  const walks=Math.hypot(a.position.x-trod.x,a.position.z-trod.z)>.002;if(walks)trod={x:a.position.x,z:a.position.z};
  if(on&&(walks||++turnover%3===0))stirred=true
 }
 // Where the player is and where they go, for the camera.
 function strolling(){
  const drive=out.now?.r?out.now:null,swims=out.now?.pool&&!out.now.way&&out.now.stick,fast=drive?drive.kind==='passenger'?1:drive.v:swims?1.4:pull?2.6:hero.path.length?2.6:0;let head=null;
  if(drive){if(fast>.35)head=drive.yaw??hero.yaw}
  else if(swims)head=Math.atan2(swims.x,swims.z);
  else if(pull)head=Math.atan2(pull.x,pull.z);
  else if(fast){const q=ahead(hero,1.6);if(Math.hypot(q.x-hero.x,q.z-hero.z)>.5)head=Math.atan2(q.x-hero.x,q.z-hero.z)}
  // The eyes go all the way up, the camera behind the player looks after them.
  const q=aloft(),climb=q?rig.mode==='first'?q.y:rig.chase?Math.min(tele.way==='down'?.4:1.1,q.y*.4):0:0;
  if(rig.mode==='first'&&drive?.fit){
   const a=hero.actor.a.position;
   return {x:a.x,eyes:a.y+drive.fit*1.08,z:a.z,head,fast,yaw:drive.yaw??hero.yaw}
  }
  return {x:hero.x,y:hero.y+climb,z:hero.z,head,fast,yaw:drive?.yaw??hero.yaw,stick:!!(drive?.stick||swims||pull),wide:!!drive,up:(drive?.r?.fly?hero.y*.8:hero.rest?Math.max(hero.f*storey,hero.y):hero.f*storey)+.6}
 }

 function syncCamera(){
  const mode=follow?cam:'free';
  if(mode!==rig.mode){rig.set(mode);if(saw!==eyes()&&home){saw=eyes();stale.add('view')}fixed=false;shade=true}
  dirty=3
 }
 // ---- Loop ------------------------------------------------------------------
 let live=false,follow=false,airAt=0,clock=0,cutAt=0,drawn=0,turnover=0,urgent=false,tapped=false,gave=0,wasX=0,wasZ=0,saw=false;
 // Somebody walks, a finger turns the view, or the player looks at the sky, where all that
 // is to be seen drifts and a picture costs little. Only then is a quicker pace worth it.
 const onTheMove=gliding=>{if(!cpu)return false;let went=false;if(live&&hero){went=Math.hypot(hero.x-wasX,hero.z-wasZ)>.002;wasX=hero.x;wasZ=hero.z}return went||gliding||interacting()||api.skyward};
 // Browsers put the next picture before a tap that waits, for several pictures on end. After
 // one that took long they get a moment for it first.
 const breath=()=>{cancelAnimationFrame(frame);clearTimeout(gap);gap=setTimeout(()=>{if(alive)frame=requestAnimationFrame(draw)},0)};let gap=0;
 const tapWaits=()=>!!navigator.scheduling?.isInputPending?.();let left=0,heldTill=0;
 // Pictures drawn one after the other leave no room for the click that ends a tap, so none
 // is begun from the moment a finger touches a button until the button has answered. A
 // finger on the picture itself wants to see it move at once.
 const pressed=e=>{const on=e.target.closest?.('button');heldTill=e.type!=='click'&&on&&!on.disabled?performance.now()+(e.type==='pointerdown'?160:70):0},presses=['pointerdown','pointerup','click'];
 if(cpu)for(const type of presses)document.addEventListener(type,pressed,{capture:true,passive:true});
 function draw(now){
  frame=requestAnimationFrame(draw);if(!alive||!home||waiting||document.hidden)return;
  // A tap shows on its button and its panel first. The page is painted, and the
  // home follows with the next picture, never more than one behind.
  if(tapped)heldTill=0;gave=tapped&&gave<2?gave+1:0;tapped=false;if(gave||now<heldTill)return;
  if(now>airAt){airAt=now+1000;air.tick(now,0)}
  const gliding=rig.moving(),calm=hushed&&now>hushed,show=!calm&&(live||!cpu&&lively()),busy=show||charm.busy||feast.busy||gliding||!calm&&air.busy||dirty>0;
  if(!busy){pacing.reset();return}
  // Over a kept picture a frame costs next to nothing, so the piece in hand need
  // not wait for the slow pace of a whole one.
  const dt=pacing.due(now,urgent||cpu&&fixed&&!live&&!gliding&&now-drawn>30,gliding);if(!dt)return;
  urgent=false;const began=performance.now();
  clock+=dt;drawn=now;
  if(live&&!calm){people(dt,clock);out.settle(dt);if(out.now?.kind==='ride'&&!cpu&&(shadows>1||++turnover%3===0))stirred=true}
  for(const q of stages.values())q.set.frame(beatNow(),clock,(.34+.5*(air.now?.night||0))*(q.mine?1:.75),q.tint);
  lamps.tick.value=clock;if(charm.busy){charm.frame(dt,clock);if(charm.opening&&shadows>1)stirred=true}
  if(feast.frame(dt)&&swing)goal.yaw+=dt*swing;
  if(show){for(const b of bodies.values())if(b.visible&&b.userData.lively)stir(b,clock);if(!cpu)for(const b of lives())stir(b,clock)}
  if(live&&!calm)lookAround(dt);
  // A Tele looks down from above, also on somebody who sees through their own eyes.
  if(saw!==eyes()){saw=eyes();stale.add('view');fixed=false;shade=true}
  if(!cpu){if(air.now)surround(air.now,low);if(hero)shadeHero()}
  if(overview&&!cpu)rebuild();
  const who=follow&&hero?strolling():null;
  if(who&&!rig.chase&&!who.fast&&storeyOn()!==hero.f)who.up=goal.y;
  rig.step(dt,now,who,!!who&&hidden(now));lean(1-Math.exp(-dt*14));
  if(!stale.size&&now>cutAt&&cutKey()!==shape){cutAt=now+120;stale.add('cut')}
  // The light of a lamp in hand follows it, a few times a second.
  // Without a graphics chip the last picture stays for as long as walls and roofs are made,
  // and a tap that comes in between is answered first.
  if(cpu&&(job||stale.size)){
   job||=rebuilding();
   while(job){
    if(job.next().done){job=null;if(overview&&!stale.size){const {o,at}=overview;overview=null;if(at===spotNow())api.frameWhole(o)}break}
    if(performance.now()-began>14||tapWaits()){urgent=true;dirty=Math.max(dirty,2);breath();return}
   }
  }else if(job||stale.size)rebuild();
  clearView();
  air.tick(now,dt);air.drift(clock,dt,camera,rig.after);flock?.update(air.now,{t:clock,dt,hero,still:quiet?.matches,light:air.look.season!==null});
  // A whole home takes long to paint without a graphics chip. A tap that arrives meanwhile
  // is answered first, and the picture, already out of date, is begun again.
  if(!paintNow(dt,cpu&&left<2?tapWaits:null)){left++;urgent=true;breath();return}
  left=0;if(dirty>0)dirty--;
  onCamera?.();if(cpu){const ms=performance.now()-began;pacing.spent(ms,onTheMove(gliding),now);if(ms>16)breath()}
 }
 function paintNow(dt=0,halt=null){
  resize();fit(W,H,dt*pacing.fps/60,pacing.scale);
  gather();field?.update([...bodies.values(),...lives(),...[...stages.values()].map(q=>q.set.body)]);crate?.update(bodies.values(),camera,H);
  if(!cpu){
   if(shade||crate?.shifted){shades.anew();renderer.shadowMap.needsUpdate=true}
   else if(stirred||shadows>1&&++turnover%2===0&&crate?.stirs)renderer.shadowMap.needsUpdate=true;
   shade=stirred=false
  }
  if(renderer.render(scene,camera,halt)===false)return false;
  if(cpu)air.shade(canvas.getContext('2d'),dt);return true
 }
 // A photo without a graphics chip: larger than the picture on the screen, with the night
 // and the weather that lie over it there.
 function still(scale){
  resize();gather();const usual=Math.min(1.4,Math.sqrt(150000/(W*H))),k=Math.min(scale,Math.sqrt(1.1e6/(W*H)));
  renderer.setSize(W,H,false,k/usual);renderer.render(scene,camera);
  const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;const pen=out.getContext('2d');pen.drawImage(canvas,0,0);air.print(pen,out.width,out.height);
  fit(2,2);W=0;dirty=3;return out
 }
 // Until the graphics chip has done all it was given. Asking it for anything sooner
 // would hold the page for just as long.
 async function chipIdle(most=6000){
  const gl=renderer.getContext();if(!gl.fenceSync)return;
  const mark=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!mark)return;
  gl.flush();const began=performance.now();
  do await new Promise(done=>setTimeout(done,16));
  while(alive&&!gl.isContextLost()&&performance.now()-began<most&&gl.getSyncParameter(mark,gl.SYNC_STATUS)!==gl.SIGNALED);
  gl.deleteSync(mark)
 }
 // The programs of the whole scene. A chip that can link them aside gets all at once.
 // Any other would stop for a second or more, the moving house of the loading screen with
 // it, so it gets a few at a time. Then each is taken up alone: the first use waits.
 async function programs(rest,on,gentle){
  const until=performance.now()+(gentle?60000:7000);
  if(!gentle&&renderer.extensions.has('KHR_parallel_shader_compile'))await Promise.race([renderer.compileAsync(scene,camera).catch(()=>{}),new Promise(done=>setTimeout(done,7000))]);
  else{
   const all=[];scene.traverse(o=>{if(o.material)all.push(o)});let made=renderer.info.programs.length;
   for(const o of all){
    renderer.compile({traverse:f=>f(o),traverseVisible(){}},camera,scene);
    if(renderer.info.programs.length>made+(gentle?0:2)){await chipIdle();made=renderer.info.programs.length}else await rest();
    if(!on())return;if(performance.now()>until)break
   }
  }
  await chipIdle();
  for(const q of [...renderer.info.programs]){if(!on())return;q.getUniforms?.();await rest()}
 }
 // A chip stops when it uses a program for the first time, longest in the first whole picture.
 // Here each material is drawn by itself on a few pixels, with a pause after it.
 async function breakIn(rest,on){
  const eye=camera.clone(),seen=new Map(),lone=31;eye.layers.set(lone);
  scene.traverse(o=>{if(o.isLight)o.layers.enable(lone);if(o.visible&&o.material)for(const m of [o.material].flat()){const key=m.uuid+!!o.isInstancedMesh;if(!seen.has(key))seen.set(key,o)}});
  for(const o of new Set(seen.values())){
   const culled=o.frustumCulled,size=renderer.getDrawingBufferSize(new T.Vector2());
   o.layers.enable(lone);o.frustumCulled=false;renderer.setViewport(0,0,8,8);renderer.setScissor(0,0,8,8);renderer.setScissorTest(true);
   try{renderer.render(scene,eye)}finally{o.layers.disable(lone);o.frustumCulled=culled;renderer.setScissorTest(false);renderer.setViewport(0,0,size.x,size.y)}
   await chipIdle();await rest();if(!on())return
  }
 }
 const lost=e=>e.preventDefault(),restored=()=>{shade=true;soilOf='';stale.add('all');crate?.lost();shades.lost();air.restore()};
 canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
 frame=requestAnimationFrame(draw);
 // Draw a small scene of its own on canvas `to`, on a corner of the big picture.
 function picture(to,stage,cam){
  const pen=to.getContext('2d');
  if(cpu){
   const board=document.createElement('canvas'),r=software(board,false,to.width*to.height);r.setSize(to.width,to.height);r.render(stage,cam);pen.drawImage(board,0,0,to.width,to.height);r.dispose();return
  }
  if(renderer.isUnity){
   const board=document.createElement('canvas'),r=printer(renderer,board,to.width,to.height),{cover,wet}=outside,was=[cover.value,wet.value];
   cover.value=wet.value=0;r.render(stage,cam);pen.drawImage(board,0,0);r.dispose();[cover.value,wet.value]=was;return
  }
  const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio(),k=Math.min(1,size.x/to.width,size.y/to.height),w=Math.floor(to.width*k),h=Math.floor(to.height*k),{cover,wet}=outside,was=[cover.value,wet.value];
  // No snow or rain on it, whatever the weather of the home.
  cover.value=wet.value=0;renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.setScissorTest(true);renderer.render(stage,cam);
  pen.drawImage(renderer.domElement,0,Math.round((size.y-h)*ratio),Math.round(w*ratio),Math.round(h*ratio),0,0,to.width,to.height);
  renderer.setScissorTest(false);renderer.setViewport(0,0,size.x,size.y);[cover.value,wet.value]=was;paintNow()
 }
 // The smallest box around every wall, or nothing on an empty lot.
 function wallsBox(){
  const walls=home.floors.slice(0,lotOf(level).floors).flatMap(q=>[...q.walls.values()]);if(!walls.length)return null;
  const xs=walls.flatMap(w=>[w.x,w.x+1-w.d]),zs=walls.flatMap(w=>[w.z,w.z+w.d]);
  return {x1:Math.min(...xs),x2:Math.max(...xs),z1:Math.min(...zs),z2:Math.max(...zs)}
 }
 // The middle and the size of what is built on one floor, here or at the home `n`.
 function floorBox(f,n=null){
  const at=(n?.home||home).floors[f],tiles=[...at.tiles.values()],cells=tiles.length?tiles:[...at.walls.values()];
  if(!cells.length)cells.push({x:0,z:0});
  const xs=cells.map(p=>p.x),zs=cells.map(p=>p.z),x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)+1-x,d=Math.max(...zs)+1-z;
  return {x:x+w/2+(n?.x||0),z:z+d/2+(n?.dz||0),w,d}
 }
 const api={
  cpu,low,camera,goal,eye,view,
  // Shape one piece ahead of time. True when it still waits for the animals' file.
  readyHome,
  warm:(it,n=shineOf(it.id))=>!!model(it.id,it.c,low?.75:1,it.hung,n).wait,clay:()=>loadClay(low),
  // One piece alone on a small canvas, as it looks with `n` more stars than none.
  // Every `n` is seen from the same place. The corner of the big picture serves as
  // the drawing board and gets its own picture back before anybody sees it.
  portrait(to,it,n){
   const q=items[it.id],g=n=>model(it.id,it.c,low?.75:1,it.hung,n),stage=new T.Scene(),b=bodyOf(g(n),key=>key==='glass'?paint.glass:paint.solid,{plain:cpu}),box=boundsOf(g(2)),c=box.getCenter(new T.Vector3()),cam=new T.PerspectiveCamera(24,to.width/to.height,.02,90),
    wall=kindAt(it)==='w',yaw=wall?.35:.6,pitch=q.kind==='r'?.9:wall?.2:.46,far=box.getSize(new T.Vector3()).length()*2.15*Math.max(1,to.height/to.width),day=new T.DirectionalLight(0xfff1d8,2.2);
   stage.background=new T.Color(n?n>1?0xffeec2:0xdcecfb:0xe9e4da);stage.environment=scene.environment;day.position.set(3,8,6);stage.add(day,new T.HemisphereLight(0xdff1ff,0xe7d8bd,1.1),b);stir(b,1.3);
   cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(far).add(c);cam.lookAt(c);picture(to,stage,cam)
  },
  // A stage of a party with nobody on it, for its card.
  galaPicture(to,kind){
   const stage=new T.Scene(),set=stageOf(kind,{paint,low,cpu}),cam=new T.PerspectiveCamera(30,to.width/to.height,.1,90),moon=new T.DirectionalLight(0xc4ceff,1.5),{glow}=lamps,was=glow.value;
   stage.background=new T.Color(0x232250);stage.environment=scene.environment;moon.position.set(-4,9,8);stage.add(moon,new T.HemisphereLight(0xa0a4f0,0x5a4a76,1.3),set.body);
   set.frame(4.12,2.4,.9);cam.position.set(4.6,6.2,Math.max(23,23*1.28*to.height/to.width));cam.lookAt(0,1.9,8.2);glow.value=1.15;picture(to,stage,cam);glow.value=was;set.end()
  },
  // Everything the first picture needs, while a loading screen is up. The
  // graphics chip gets its programs without holding the page.
  // gentle: nobody waits for it, so the chip is given one small thing at a time.
  async prepare(rest,gentle=false){
   const turn=++preparing,on=()=>alive&&turn===preparing;
   waiting=true;air.tick(performance.now(),0);
   // The pieces first, a few at a time: rebuild() then finds them made.
   for(const it of [...home.items]){dress(it);await rest();if(!on())return}
   while(job||stale.size){
    job||=rebuilding();const mine=job;job=null;if(!mine.next().done)job=mine;
    await rest();if(!on())return
   }
   await rest(true);await air.ready();await rest(true);if(!on())return;
   rig.settle(Infinity);lean(1);resize();fit(W,H);crate?.update(bodies.values(),camera,H);
   if(!cpu&&!renderer.isUnity&&renderer.compile){await programs(rest,on,gentle);if(gentle&&on())await breakIn(rest,on);renderer.capabilities.getMaxAnisotropy();await chipIdle()}
   if(!on())return;
   shade=true;dirty=3;
   if(gentle){paintNow();await chipIdle();return}
   waiting=false;paintNow();await rest(true);readyRoofs()
  },
  load(next,lv,keep=null){
   rig.drop();
   const was=home;view.street=null;lane.clear();charm.clear();feast.end();home=next;level=lv;walk=null;
   for(const b of bodies.values())if(b!==keep?.b)b.removeFromParent();
   // A look at another house ends where it began: the furniture waits for that.
   const back=aside?.home===next?aside.bodies:null;aside=was&&was!==next&&!back?{home:was,bodies:new Map(bodies)}:null;
   bodies.clear();if(back)for(const [n,b] of back){bodies.set(n,b);world.add(b)}
   job=null;strike();next.gala=null;
   if(keep&&!keep.foreign&&keep.kind!=='passenger')bodies.set(keep.it.n,keep.b);
   heldId=0;stale.add('all');air.layClouds();rig.limit();dirty=3
  },
  // A button was tapped: it and its panel are painted before the home is.
  answer(){tapped=urgent=true},
  // The next picture answers a tap, so it does not wait for its turn.
  soon(){urgent=tapped=true;dirty=Math.max(dirty,2)},
  // Only the way over the lawn, while a finger is still drawing it.
  lay(){const o=parts.meadow;if(!o)return;freeGroup(o.userData.path);o.add(o.userData.path=buildPath(home,level,{low,paint,cpu,rooms:rooms[0]}));dusk();dirty=Math.max(dirty,2)},
  refresh(...what){for(const w of what)stale.add(w);dirty=Math.max(dirty,2)},
  // Move one piece without rebuilding anything else.
  touch(it){if(!loose.has(it.n))fixed=false;dress(it);if(it.n===heldId){plate(it)}if(loose.has(it.n))stirred=true;else shade=!cpu;dirty=Math.max(dirty,2)},
  // `riders` stand on the piece and move with it.
  hold(it,bad=false,riders=[]){const old=heldId,was=[...loose].join();heldId=it?.n||0;heldBad=bad;loose=new Set(it?[it.n,...riders.map(o=>o.n)]:[]);if(was!==[...loose].join())fixed=false;if(!it)clearGuide();else{dress(it);plate(it)}if(old!==heldId){tapped=true;for(const q of home.items)if(q.n===old)dress(q);stale.add('lamps')}dirty=Math.max(dirty,2)},
  // `lit` lets the lamp in hand shine, so that a buyer sees its light.
  moves:it=>!!bodies.get(it.n)?.userData.lively&&items[it.id].tags.every(t=>t!=='ride'),
  set(o){const before=JSON.stringify(view);if(o.f!==undefined)view.street=null;Object.assign(view,o);if(before!==JSON.stringify(view)){tapped=true;stale.add('view')}if(grid.visible)showGrid(true);rig.limit();dirty=3},
  // The sky: {hour,sky,season}, each 'auto' or fixed. `calm` is the light for lessons.
  setAir:(look,o)=>air.set(look,o),calm:on=>air.calm(on),fly:(kind,o)=>{air.fly(kind,o);dirty=3},get air(){return air.look},get sky(){return air.at},get rare(){return live?air.rare:[]},
  // Go and see it from near, or come back. See watch() in nest-camera.js.
  get signsOut(){return air.signsOut},signAt:(px,py)=>live?air.signOn(aim(px,py)):-1,seeSign(id){air.seeSign(id);dirty=Math.max(dirty,3)},
  gaze(kind,done){return rig.watch(kind?(look,on,tall)=>air.view(kind,look,on,tall):null,done)},get gazing(){return rig.touring},rooms:f=>rooms[f]??roomsOf(home,f,lotOf(level)),
  inset(o){const was=JSON.stringify(inset);inset={...inset,...o};if(was!==JSON.stringify(inset)){tapped=true;resize();rig.resize(W,H,shift.x,shift.y,inset);refit();dirty=Math.max(dirty,2)}},
  // The house without the rest of the lot: on a large lot its walls are small.
  frameHome(o={}){
   const q=wallsBox();if(!q){api.frameAll(o);return}
   const {x1,x2,z1,z2}=q,c=Math.abs(Math.cos(goal.yaw)),s=Math.abs(Math.sin(goal.yaw)),w=x2-x1,d=z2-z1;
   api.frameAll({x:(x1+x2)/2,z:(z1+z2)/2,...o});goal.dist=Math.min(rig.overview(.95),Math.max(9,rig.fits(w*c+d*s+1,(w*s+d*c)*.85+(o.high||3.5))));rig.limit()
  },
  // Centre the selected storey, which may be far from the door or across a bridge.
  frameFloor(f,n=null){
   const {x,z,w,d}=floorBox(f,n),c=Math.abs(Math.cos(goal.yaw)),s=Math.abs(Math.sin(goal.yaw));
   resize();
   api.frameAll({x,z,y:f*storey+.6,pitch:.93,dist:Math.max(10,rig.fits(w*c+d*s+2,(w*s+d*c)*.84+3.5))})
  },
  framePiece(it,keepAngle){
   resize();rig.framePiece(it,groundAt(home,it.f,it.x,it.z),W,H,inset,keepAngle);dirty=3
  },
  frameAll(o={}){overview=null;rig.stopGlide();goal.x=o.x??0;goal.z=o.z??0;goal.y=o.y??view.f*storey;goal.yaw=o.yaw??goal.yaw;goal.pitch=o.pitch??goal.pitch;if(o.now)lean(1);resize();rig.ordinary();goal.dist=o.dist??rig.overview(o.k);rig.limit();if(o.now)Object.assign(eye,goal);dirty=2},
  // The whole home on its lot, up to the tip of the roof.
  // A phoenix or a dragon on it may arrive a moment later: see `refit`.
  frameWhole(o={}){
   // The house on its way shows how far to stand back: the next picture knows.
   api.frameAll(o);if(job||stale.size){overview={o,at:spotNow()};tapped=true;return}
   // `near` leaves the rest of the lot out and keeps two squares around the walls. On a tall
   // screen the width is what is short: there the house itself fills it.
   const {w,d}=lotOf(level),q=o.near&&wallsBox(),edge=W<H?.7:2,points=[];
   if(q){goal.x=(q.x1+q.x2)/2;goal.z=(q.z1+q.z2)/2}
   for(const x of q?[q.x1-edge,q.x2+edge]:[-w/2,w/2])for(const z of q?[q.z1-edge,q.z2+edge]:[-d/2,d/2])points.push([x,0,z]);
   for(const r of parts.roofs){if(!r?.children.length)continue;const b=new T.Box3().setFromObject(r);if(!b.isEmpty())for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z])points.push([x*.5+(b.min.x+b.max.x)*.25,b.max.y*1.03+.35,z*.5+(b.min.z+b.max.z)*.25])}
   rig.embrace(points);rig.limit();if(o.now)Object.assign(eye,goal);dirty=2;aimedAt={o,W,H,at:aimNow()}
  },
  // Remember where the camera is. Returns the way back.
  keepView(){const {x,y,z,dist,pitch,yaw}=goal;return ()=>{if(rig.chase)return;rig.stopGlide();rig.ordinary();Object.assign(goal,{x,y,z,dist,pitch,yaw});rig.limit();dirty=3}},
  // A finger or the mouse is on the picture, or has let go of it.
  // Come close to somebody who plays music, and go back to where the view was.
  // Returns the way back, or null for a camera that is already with the player.
  concert(it,yaw,high=.9){
   if(rig.chase)return null;const back=api.keepView();
   const near=hero||it,wide=Math.max(items[it.id].w,items[it.id].d)*it.s/100;
   api.frameAll({x:(it.x+near.x)/2,z:(it.z+near.z)/2,y:groundAt(home,it.f,it.x,it.z)+high,yaw:goal.yaw+turn(it.r*Math.PI/180+yaw-goal.yaw),pitch:.5,dist:(W<H?6:4.6)+wide*1.2});
   return back
  },
  grip:on=>{rig.hold(on);dirty=2},
  orbit(dx,dy){if(voyage){voyage.spin-=dx*.006;voyage.rise+=dy*.004}else rig.orbit(dx,dy);dirty=2},
  // The land goes along with the fingers. Behind the player only the distance counts.
  drag(from,to,how){if(voyage){voyage.zoom=clamp(voyage.zoom*(how?.scale||1),.6,2.6);voyage.spin-=(to.x-from.x)*.006;voyage.rise+=(to.y-from.y)*.004;dirty=2;return}const r=canvas.getBoundingClientRect(),at=p=>({x:p.x-r.left,y:p.y-r.top});rig.drag(at(from),at(to),how);dirty=2},
  pan(dx,dy){const x=W/2,y=H/2;rig.drag({x,y},{x:x+dx,y:y+dy});dirty=2},
  // How a walk looks from above: the house in the middle, as far as the player
  // stays in the picture.
  // Does the view still rest on the player, as `locate` left it?
  get close(){if(!hero||rig.chase)return false;const who=strolling();return goal.dist<=closeUp()+.5&&Math.hypot(goal.x-who.x,goal.z-who.z)<1.5},
  locate(){
   if(!hero||rig.chase)return;
   if(storeyOn()!==hero.f)api.set({f:hero.f});
   const who=strolling(),dist=closeUp();
   api.frameAll({x:who.x,z:who.z,y:who.up,dist,pitch:slope(dist)})
  },
  // Somebody has come in from outside: the camera is with them at once, whichever is in
  // use. From above a little of the way ahead is in the picture as well.
  meet(){
   if(!hero)return;
   if(rig.chase){Object.assign(goal,{x:hero.x,y:hero.y+1.3,z:hero.z});Object.assign(eye,goal);dirty=2;return}
   // On a wide screen words and the guest of the day stand low: the player stays above them.
   resize();const dist=closeUp()+.4,yaw=gateYaw,far=W<H?1.2:-.35;
   api.frameAll({x:hero.x-Math.sin(yaw)*far,z:hero.z-Math.cos(yaw)*far,y:hero.y+.65,dist,pitch:slope(dist),yaw,now:true})
  },
  // The loading screen opens on the home, and the camera comes down to whoever is at the gate.
  comeDown(){const q=wallsBox();if(hero)rig.swoop(q?{x:(q.x1+q.x2)/2,z:(q.z1+q.z2)/2}:{x:0,z:0},cpu?.9:1.5);dirty=Math.max(dirty,2)},
  frameWalk(){
   resize();const tall=W<H,most=tall?26:20;api.frameHome();goal.dist=clamp(goal.dist,tall?14:11,most);goal.pitch=slope(goal.dist);
   if(hero)rig.show(hero);rig.limit();dirty=2
  },
  onFloor,wallAt,itemAt,itemsAt,topAt,screen,wallOf:it=>wallOf(it),ground:(f,x,z)=>groundAt(home,f,x,z),
  get crest(){return summit()},grid:showGrid,clearGuide,patch,slab,zone,lines,
  // One touch of a piece, see `cast`, and light around it: 'buy', 'star' or 'light'.
  cast,cheer(it,name){charm.flash(it,cheers[name])},
  // The same over the whole house. Fireworks climb from its floor in view.
  cheerHome(name){const q=wallsBox();if(q)charm.burst(cheers[name],{x:(q.x1+q.x2)/2,y:view.f*storey,z:(q.z1+q.z2)/2},{w:q.x2-q.x1,d:q.z2-q.z1,h:storey})},shines(fn){shineOf=fn;stale.add('items');dirty=Math.max(dirty,3)},
  // One of the dances of nest-dance.js, counted from 1. A step ends it, 0 as well.
  dance(i){if(hero)hero.dance=i},
  // The home has grown: light climbs its walls, rockets open over the roof and the view
  // goes round it, `spin` in radians a second. Without a graphics chip stars fly up.
  fete({spin=0,wait=0}={}){
   const q=wallsBox();if(!q)return;if(cpu){api.cheerHome('grown');return}
   const n=Math.max(1,home.floors.filter(o=>o.tiles.size).length),w=(q.x2-q.x1)/2+1.2,d=(q.z2-q.z1)/2+1.2,h=Math.max(storey*n+2.6,summit()*.9);swing=spin;
   feast.start({x:(q.x1+q.x2)/2,z:(q.z1+q.z2)/2,w,d,h,wide:clamp((w+d)*.24,2.6,5.4),bit:clamp((w+d)*.011,.1,.24),wait})
  },
  feteOver(){feast.end()},
  // Fireworks of a party over this home or over the one of a neighbour. The same
  // number is the same picture on every screen.
  works(seed,home,form=-1){
   const n=lane.list.find(q=>q.id===home),{w,d}=lotOf(n?n.level:level),part=k=>(seed*k%97)/97-.5;
   const at={x:(n?.x||0)+part(31)*w*.6,y:n?0:view.f*storey,z:(n?.dz||0)+part(53)*d*.6};
   at.a=form<0?0:Math.atan2(camera.position.x-at.x,camera.position.z-at.z);
   // A shape faces the camera, so that a heart is a heart.
   charm.burst(form<0?cheers.party[seed%cheers.party.length]:shell(form,seed),at,{w:3,d:3,h:1},{seed:1+seed%99991})
  },
  // A movement of the arms, unless the player is busy with something.
  express(arms){if(hero&&!hero.rest&&!out.now&&!hero.path.length)hero.gesture={arms,till:clock+1.7}},
  // What a guest of the party throws, over the head of the one who does.
  throwUp(i,at){charm.burst(cheers['cheer'+i],{x:at.x,y:at.y+.3,z:at.z},{w:.9,d:.9,h:1.5},{})},
  // Flames beside the podium, or paper over the whole dance floor: 'jets', 'rain'...
  onStage(name){
   const own=[...stages.values()].find(q=>q.mine),n=lotOf(level).d/2-3.2;
   charm.burst(cheers[name],{x:own?ring.x:0,y:own?podium.high:0,z:own?own.z+(name==='jets'?8:ring.z):n},{w:name==='jets'?own?7.4:4:7.5,d:name==='jets'?1:6.5,h:name==='jets'?1:4.6},{})
  },
  // Where the floor of the stage begins, for a walk up to it.
  gala,get stageAt(){return {x:ring.x,z:lotOf(level).d/2+ring.z}},
  // All of the stage, from its front. Not for a camera that is already with the player.
  viewStage(){if(!home.gala||rig.chase)return;api.frameAll({x:ring.x-.6,z:home.gala.z+8.6,y:1.7,yaw:.42,pitch:.4,dist:rig.fits(12.5,9.5)});dirty=3},
  // A sheet covers the home: let it settle, then stop drawing what only moves by itself.
  hush(on){hushed=on?performance.now()+350:0;dirty=Math.max(dirty,2)},
  // Drawn up by a Tele, or dropped by it. aloft: how that looks at the moment, or null.
  above(spot,o){rig.above(spot,o);fixed=false;shade=true;dirty=3},get overhead(){return rig.high},
  lift,get aloft(){return aloft()},get lifting(){return tele?.way||''},
  enter,leave,go,rest,rise,face:it=>{if(hero&&!hero.rest)hero.yaw=Math.atan2(it.x-hero.x,it.z-hero.z)},nearestSeat,stand,ways,get hero(){return hero},herd,
  // Which way the player is pulled by a stick or a key, or nothing.
  get pulled(){return !!pull},
  walkBy(x,z){pull=hero&&!out.now&&Math.hypot(x,z)>.12?{x,z}:null},
  pets(pet){dismiss();if(hero)bring(pet);fixed=false;shade=true;dirty=3},
  near:yaw=>goal.yaw+turn(yaw-goal.yaw),get chase(){return rig.chase},get cam(){return cam},set cam(kind){cam=kind;tapped=true;syncCamera()},reach(near,far){rig.set(rig.mode,near,far)},pet(p){petAction(p.rig)},
  // Walk to a vehicle, a swing or a pool and use it.
  use(it,then){
   if(crowd.gone(it)){onPlay?.('away');return true}
   const lift=crowd.lift(it),g=lift?.position||out.gate(it);
   return go(it.f,g.x,g.z,()=>{
    if(crowd.gone(it)){onPlay?.('away');return}
    const current=crowd.lift(it);
    if(lift&&(!current||Math.hypot(hero.x-current.position.x,hero.z-current.position.z)>3)){onPlay?.('gone');return}
    if(out.start(it))then?.()
   })
  },
  try:it=>out.start(it,{show:true}),steer:(x,z)=>out.stick(x,z),driveTo:(x,z)=>out.driveTo(x,z),leap:()=>out.leap(),
  // A finger on the water of the pool somebody is in: they swim there.
  swimTo(px,py){const {it,q,pool}=out.now||{};if(!pool)return false;const p=onFloor(px,py,0,groundAt(home,it.f,it.x,it.z)+it.y+q.y*it.s/100);return !!p&&out.driveTo(p.x,p.z)},
  // Get off. `then` gets the vehicle once it stands on the ground, `after` runs
  // when the player stands beside it.
  park(then,after){out.park(()=>{const old=out.stop();if(!hero)return;
   const f=old?.kind==='ride'?0:hero.f;hero.f=f;then?.(old);walk=null;
   const at=ways().beside(f,hero.x,hero.z,[{x:hero.x,z:hero.z}])||ways().reach(f,hero.x,hero.z)||ways().reach(0,0,lotOf(level).d/2-2);if(at)stand(at);after?.()})},
  // The homes on both sides: what to show, where a finger or the player is, and crossing.
  get street(){return storeyOn()},get levelsBeside(){return lane.list.flatMap(n=>n.levels)},
  // Whether floor f is a terrace in every home beside this one that has it.
  deckBeside(f){const homes=lane.list.filter(n=>n.levels.includes(f));return homes.length>0&&homes.every(n=>isDeck(n.home,n.level,f))},
  neighbours(list,who){
   me=who||me;const built=lane.set(list);
   if(view.street!==null&&!lane.list.some(n=>n.levels.includes(view.street)))api.set({f:view.f});
   return built
  },
  // The home below a flying vehicle that may go on there.
  homeAt:(x,z)=>lane.over(x,z),get overHome(){const q=out.now;return hero&&q?.kind==='ride'&&q.r.fly&&q.launched&&!q.show&&!q.under&&!q.span&&!q.land&&!q.beside?lane.over(hero.x,hero.z):null},
  // For a ship: what swims out there now, which it is with, and going there or leaving.
  get herds(){return hero&&live&&out.now?.r?.far?air.herds(hero):[]},get voyage(){return voyage?.kind||''},sail,unsail(){out.apart()},
  sideBy(on){if(!on&&view.street!==null)api.set({f:view.f});lane.show(on)},bridgeAt:(x,z)=>lane.at(x,z),bridgeNear:()=>hero&&!hero.f&&!out.now?.span&&!out.now?.land&&(!hero.rest||out.now?.kind==='ride')&&(!hero.then||hero.then!==hero.over)?lane.near(hero.x,hero.z,out.now?.r?.fly?6:out.now?4:2.6):null,
  get crossing(){return !!out.now?.span||!!hero&&!hero.f&&hero.path.length>0&&lane.ground(hero.x,hero.z)!==null},cross,walkOn,
  share:out.share,cut:()=>out.stop(),get playing(){return out.now},
  live(on,track=on){if(live!==on){fixed=false;stale.add('season')}live=on;follow=track;crowd.show(on);syncCamera()},
  // Which corner stands here and what lies in the yard. The next thing to find
  // is where the player is led to.
  season(o){bloom={stage:()=>0,hunt:null,...o};laidOut='';stale.add('season');dirty=3},
  toFind(){const t=hero&&!hero.f?yard.nearest(hero.x,hero.z):yard.list[0];return t?go(0,t.x,t.z):false},get finds(){return yard.list.length},
  petAt(px,py){const ray=aim(px,py);for(const p of herd){const v=new T.Vector3(p.x,p.rig.position.y+p.foot+.3,p.z);if(p.rig.visible&&ray.distanceToPoint(v)<.42)return p}return null},
  // Other players, and how this one stands for them to see.
  crowd,get beside(){return lane.list.map(n=>n.id||'')},pose:()=>hero&&poseOf(hero,out.now),
  // True while the camera looks up at the sky for a photo.
  skyward:false,
  // One still picture, without helpers, at the size of the screen or larger.
  photo(scale=1){const g=guide.visible;guide.visible=grid.visible=false;if(job||stale.size)rebuild();rig.settle(Infinity);if(cpu){const out=still(scale);guide.visible=g;return out}else{const w=canvas.width,h=canvas.height,k=Math.min(scale,2400/Math.max(w,h));if(renderer.isUnity){field.update([...bodies.values(),...lives(),...[...stages.values()].map(q=>q.set.body)]);const out=document.createElement('canvas'),r=printer(renderer,out,Math.round(w*k),Math.round(h*k));r.render(scene,camera);const flat=Object.assign(document.createElement('canvas'),{width:out.width,height:out.height});flat.getContext('2d').drawImage(out,0,0);r.dispose();guide.visible=g;return flat}renderer.setSize(Math.round(w*k),Math.round(h*k),false);shades.anew();renderer.shadowMap.needsUpdate=true;field.update([...bodies.values(),...lives(),...[...stages.values()].map(q=>q.set.body)]);crate?.update(bodies.values(),camera,H);renderer.render(scene,camera)}guide.visible=g;return canvas},
  afterPhoto(){fit(2,2);W=0;dirty=3},
  tall:w=>!!flat.floors[view.f]?.(w),
  // Hidden by the roof that is on: a thing nobody sees does not offer itself.
  covers:it=>!!view.out&&!!home?.floors[it.f]?.tiles.has(cell(Math.floor(it.x),Math.floor(it.z))),
  flush(){if(job||stale.size)rebuild();rig.settle(Infinity);lean(1);paintNow()},
  // The player has left. All that is made stays, nobody is in it and nothing is drawn, see nest-kept.js.
  sleep(){
   preparing++;cancelAnimationFrame(frame);clearTimeout(gap);waiting=true;onCamera=onPlay=onSky=null;
   rig.drop();api.live(false);lane.clear();leave();crowd.clear();strike();charm.clear();feast.end();api.hold(null);api.grid(false);
   overview=null;aimedAt=null;hushed=0;api.skyward=false;swing=0;cam='free';Object.assign(view,{f:0,street:null,out:false});syncCamera()
  },
  awake(hear){({onCamera,onPlay,onSky}=hear);preparing++;waiting=true;W=0;shade=true;dirty=3;stale.add('all');cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)},
  get gone(){return !alive||!cpu&&renderer.getContext().isContextLost()},ported:!!renderer.isUnity,
  stop(){
   alive=false;strike();forgetStages();cancelAnimationFrame(frame);clearTimeout(gap);for(const type of presses)document.removeEventListener(type,pressed,{capture:true});canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);leave();crowd.clear();S.kit?.dispose(scene);
   for(const at of parts.floors)for(const key of ['walls','floor','previous'])if(at[key])freeGroup(at[key]);for(const r of [...parts.roofs,...attic.values(),...cuts.values(),...full.values(),...lands.values()])if(r)freeGroup(r);if(parts.island)freeGroup(parts.island);if(parts.meadow)freeGroup(parts.meadow);flock?.end();
   spare.cancel();forget();forgetSkins();forgetRoofs();patches?.geometry.dispose();lampMap?.dispose();roofMap?.dispose();dayMap?.dispose();for(const map of shared)map.dispose();lane.clear();charm.end();feast.end();field?.dispose();crate?.end();shades?.end();if(parts.corner)freeGroup(parts.corner);yard.end();air.end();sun.shadow.map?.dispose();for(const m of Object.values(paint))if(m.isMaterial)m.dispose();
   // What all homes share stays, but lets go of this one.
   dimAll();bodies.clear();aside=null;parts.floors.length=parts.roofs.length=0;attic.clear();cuts.clear();full.clear();lands.clear();
   renderer.dispose();renderer.forceContextLoss()
  }
 };
 air.set({});api.isDoor=isDoor;api.openings=openings;return api
}
