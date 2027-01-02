import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {items,levels,rideSpeed,openings,flight} from '../public/nest-data.js';
import {models} from '../public/nest-models.js';
import {addItem,emptyHome,groundAt,lotOf,setWall} from '../public/nest-rules.js';
import {walkways} from '../public/nest-walk.js';
import {rides,acts,canRide,canAct,verbOf,playground} from '../public/nest-play.js';
import {trouble} from '../public/nest-hands.js';
import {applyNumbers} from '../public/numbers.js';

// A player made of empty joints, enough to be posed.
function doll(){
 const a=new T.Group(),limb=()=>{const g=new T.Group();a.add(g);return g};
 return {a,limbs:[limb(),limb(),limb(),limb()],top:limb()}
}
function yard(change,level=6){
 const home=emptyHome(),bodies=new Map(),said=[],hero={x:0,z:3,y:0,f:0,yaw:0,path:[],actor:doll()};change(home);
 for(const it of home.items){const b=new T.Group();b.userData={it,moves:[],stars:[],lively:canRide(it.id)};b.position.set(it.x,0,it.z);bodies.set(it.n,b)}
 const host={home,bodies,hero,herd:[],world:new T.Group(),paint:{solid:new T.MeshBasicMaterial()},ground:(f,x,z)=>groundAt(home,f,x,z),lot:()=>lotOf(level),tall:()=>3,
  ways:it=>walkways({...home,items:home.items.filter(o=>o!==it)},level),roomy:()=>false,say:w=>said.push(w),shaken(){}};
 return {home,hero,said,host,play:playground(host)}
}
const run=(play,s)=>{for(let t=0;t<s;t+=.04)play.frame(.04,t)};

test('Every vehicle can be driven at a speed the owner may change, and every toy can be used',()=>{
 for(const [id,r] of Object.entries(rides)){
  assert.ok(items[id]&&models[id],id);assert.ok(rideSpeed[id]>0,id);assert.equal(r.at.length,3,id);assert.ok(verbOf(id),id)
 }
 assert.deepEqual(Object.keys(rideSpeed).sort(),Object.keys(rides).sort());
 for(const [id,a] of Object.entries(acts)){assert.ok(items[id],id);assert.ok(a.say,id);assert.ok(!canRide(id),id)}
 for(const q of Object.values(items))if(q.cat==='xe')assert.ok(canRide(q.id),q.name);
 assert.ok(Object.values(items).filter(q=>q.cat==='xe').length>=30);assert.ok(!canAct('sofa2')&&!canRide('sofa2'))
});

test('A vehicle drives where the stick points, stops at a wall and is parked where it was left',()=>{
 const {home,hero,play}=yard(h=>{addItem(h,'scooter',{x:0,z:3,r:0});for(let x=-6;x<6;x++)setWall(h,0,x,6,0,{o:0})}),it=home.items[0];
 assert.ok(play.start(it));play.stick(1,0);run(play,1.2);
 assert.ok(hero.x>1.5&&Math.abs(hero.z-3)<1.2,'drove to '+hero.x+' '+hero.z);
 play.stick(0,1);run(play,3);assert.ok(hero.z>4&&hero.z<6,'the wall holds it at '+hero.z);
 play.stick(0,0);run(play,1);let old=null;play.park(()=>{old=play.stop()});
 assert.ok(old.moved&&old.was.x===0);assert.ok(Math.abs(it.x-hero.x)<.1&&it.r>=0&&it.r<360);assert.equal(hero.rest,null)
});

test('What flies crosses the wall and comes down in a clearing',()=>{
 const {home,hero,play}=yard(h=>{addItem(h,'helicopter',{x:0,z:3,r:0});for(let x=-6;x<6;x++)setWall(h,0,x,6,0,{o:0});for(let i=0;i<4;i++)addItem(h,'tree',{x:-3+i*2,z:-3})}),it=home.items[0];
 play.start(it);play.stick(0,-1);run(play,3);assert.ok(hero.y>3,'flies at '+hero.y);play.stick(0,-1);run(play,2);play.stick(0,0);
 let old=null;play.park(()=>{old=play.stop()});run(play,20);assert.ok(old,'has landed');
 const lot=lotOf(6);assert.ok(Math.abs(it.x)<lot.w/2&&Math.abs(it.z)<lot.d/2&&it.y===0);
 for(const o of home.items)if(o!==it)assert.ok(Math.hypot(o.x-it.x,o.z-it.z)>1,'stands clear of the trees')
});

test('A cloud never passes through a house: it climbs above the roof first, and leaves a room by the door',()=>{
 const top=6,roofed=(x,z)=>x>-4&&x<4&&z>-4&&z<2;
 const cottage=(x,z)=>yard(h=>{
  addItem(h,'gcloud',{x,z,r:180});
  for(let i=-4;i<4;i++){setWall(h,0,i,-4,0,{o:0});setWall(h,0,i,2,0,{o:i===0?1:0})}
  for(let i=-4;i<2;i++){setWall(h,0,-4,i,1,{o:0});setWall(h,0,4,i,1,{o:0})}
 });
 const fly=(q,s,look)=>{for(let t=0;t<s;t+=.04){q.play.frame(.04,t);look()}};
 for(const [x,z,stick] of [[0,4,[0,-1]],[6.2,0,[-1,0]]]){
  const q=cottage(x,z);Object.assign(q.host,{roofed,tall:()=>top});let over=0;q.play.start(q.home.items[0]);q.play.stick(...stick);
  fly(q,5,()=>{if(roofed(q.hero.x,q.hero.z)){over++;assert.ok(q.hero.y>top,'over the house at '+q.hero.y)}});assert.ok(over>5,'it still crosses the house');
  // Stopped above the house, it comes down beside it.
  q.play.stick(0,0);let old=null;q.play.park(()=>{old=q.play.stop()});
  fly(q,20,()=>{if(roofed(q.hero.x,q.hero.z))assert.ok(old||q.hero.y>top,'comes down through the roof')});assert.ok(old);assert.ok(!roofed(q.home.items[0].x,q.home.items[0].z))
 }
 const q=cottage(.5,-1);Object.assign(q.host,{roofed,tall:()=>top});q.play.start(q.home.items[0]);let left=false;
 fly(q,2,()=>assert.ok(q.hero.y<.5,'stays under the ceiling'));assert.ok(q.play.driveTo(.5,5));
 fly(q,12,()=>{if(roofed(q.hero.x,q.hero.z))assert.ok(q.hero.y<.5);else left=true});assert.ok(left&&q.hero.y>top,'rises in the open')
});

test('Every toy moves the player without a broken pose, and lets go again',()=>{
 for(const id of Object.keys(acts)){
  const {home,hero,play}=yard(h=>addItem(h,id,{x:0,z:0,r:90})),it=home.items[0];assert.ok(play.start(it),id);
  for(const part of [.1,.9,1.7,2.4]){run(play,part);const p=hero.actor.a.position;assert.ok([p.x,p.y,p.z,...hero.actor.limbs.flatMap(l=>[l.rotation.x,l.rotation.z])].every(Number.isFinite),id);assert.ok(Math.hypot(p.x,p.z)<4&&p.y>-1&&p.y<5,id+' '+p.toArray())}
  play.stop();assert.equal(hero.rest,null,id);assert.equal(play.now,null)
 }
});

test('Every plot is at least a fifth larger than it began, grows with each level, and follows the admin page',()=>{
 const began=[[12,10],[14,12],[16,14],[18,14],[18,16],[20,16],[20,18],[22,18],[24,20],[26,20],[28,22],[30,24],[32,26],[34,28],[36,30]],areas=()=>levels.map(l=>l.w*l.d);
 assert.deepEqual([levels[0].w,levels[0].d],[12,12]);
 const check=extra=>levels.forEach((l,i)=>{const [w,d]=began[i];assert.ok(l.w>=w&&l.d>=d&&l.w%2===0&&l.d%2===0,l.name);assert.ok(l.w*l.d>=w*d*(1+extra/100),l.name);if(i)assert.ok(l.w*l.d>levels[i-1].w*levels[i-1].d&&l.w>=levels[i-1].w&&l.d>=levels[i-1].d,l.name)});
 check(20);const usual=areas();
 try{for(const [extra,step] of [[0,0],[60,4],[35,0]]){applyNumbers({'nest.land.extra':extra,'nest.land.step':step});check(extra)}}finally{applyNumbers({})}
 assert.deepEqual(areas(),usual)
});

test('Each level opens more land, and the last ones open the largest garden',()=>{
 for(let i=1;i<levels.length;i++){const a=lotOf(i),b=lotOf(i+1);assert.ok(b.w*b.d>a.w*a.d||b.floors>a.floors,'level '+(i+1));assert.ok(b.w>=a.w&&b.d>=a.d)}
 assert.equal(levels.length,15);assert.ok(lotOf(15).w>=36&&openings.length)
});

test('Every fine car makes a complete crossing and keeps its driver and original plan',()=>{
 for(const id of ['coralgt','tide','auroragt','panthergt','neptunegt','royallimo','diamondgt','dragongt','novagt','moonufo','starshuttle','mantaship','starsail','galaxyacht']){
  const {home,hero,play}=yard(h=>addItem(h,id,{x:6,z:7,r:90})),it=home.items[0],bridge={ax:11.5,az:7.8,bx:19.5,bz:7.8,ux:1,uz:0};
  const original={...it};let landed=0,landingX;
  assert.ok(play.start(it));assert.ok(play.cross(bridge,n=>{assert.equal(n,bridge);landingX=hero.x;landed++}));
  play.stick(-1,0);assert.equal(play.driveTo(0,0),false);
  run(play,8);assert.equal(landed,1);assert.ok(landingX>21,id);assert.equal(hero.rest.it,it);assert.deepEqual(it,original);
  assert.equal(hero.y>1,!!rides[id].fly);assert.ok(hero.actor.a.scale.y<.7);
  play.stop();assert.equal(hero.actor.a.scale.y,1)
 }
});

test('Shared furniture and toys fit the model, release the rider and never duplicate the driver',async()=>{
 const {capacity,passengers,restSpots}=await import('../public/nest-seats.js');
 const {driverFit}=await import('../public/nest-play.js');
 for(const item of Object.values(items)){
  const id=item.id;
  if(!item.lie&&!item.seat&&!canAct(id)&&!canRide(id))continue;
  assert.ok(driverFit(id,100)>0&&driverFit(id,100)<=1,id);
  assert.equal(driverFit(id,50),driverFit(id,100)/(acts[id]?.do==='use'&&!acts[id].at?1:2),id);
  if(canRide(id))assert.equal(capacity(id),1+(passengers[id]?.length||0),id);
  if((item.lie||item.seat)&&!canAct(id)&&!canRide(id))assert.equal(restSpots(id).length,capacity(id),id)
 }
 assert.equal(restSpots('bunk')[1][2],.95);
 for(const id of ['swing','tswing','seesaw','roundabout','jacuzzi','pool','slide','tandem']){
  const {play,hero,home,host}=yard(h=>addItem(h,id,{x:0,z:0})),it=home.items[0],a=hero.actor.a;
  const b=host.bodies.get(it.n);b.userData.trip={run:0,gait:0,rev:0,steer:0};
  host.occupied=()=>0;assert.ok(play.start(it));run(play,.2);
  const first=a.position.clone();assert.ok(a.scale.x<1,id);play.stop();assert.equal(a.scale.x,1);
  host.occupied=()=>1;host.lift=()=>b;
  if(id!=='slide'){
   assert.ok(play.start(it),id);run(play,.2);
   assert.ok(first.distanceTo(a.position)>.41,id);
   if(id==='tandem'){assert.equal(play.now.kind,'passenger');b.position.x=2;run(play,.2);assert.equal(a.position.x,2)}
   play.stop()
  }
  host.occupied=()=>2**capacity(id)-1;assert.equal(play.start(it),false);assert.equal(play.now,null)
 }
});

test('A vehicle stays parked upstairs and a simultaneous driver takes the assigned passenger seat',()=>{
 for(const id of ['jeep','scooter','bicycle','helicopter']){
  const {home,hero,play}=yard(h=>addItem(h,id,{x:1,z:2,f:1})),it=home.items[0];
  hero.f=1;assert.match(trouble(home,it,6),/tầng trệt/);assert.equal(play.start(it),false);
  run(play,.2);assert.equal(hero.f,1);assert.equal(it.f,1)
 }
 const {home,hero,play,host}=yard(h=>addItem(h,'jeep',{x:1,z:2})),it=home.items[0];
 assert.ok(play.start(it));run(play,.12);assert.ok(play.share(1));
 assert.equal(play.now.kind,'passenger');assert.equal(play.now.seat,1);
 const car=new T.Group();car.position.set(3,0,4);car.userData.trip={rev:1,gait:1,run:1,steer:0};
 host.lift=()=>car;run(play,.12);assert.equal(hero.x,3);assert.equal(hero.z,4);
 play.stop();assert.deepEqual([it.x,it.z],[1,2]);assert.equal(hero.actor.a.scale.x,1)
});

test('Doors open for whoever gets in and out, exhaust fire dies when the car stands, and diamonds buy the finest',async()=>{
 const {pose}=await import('../public/nest-motion.js'),{model}=await import('../public/nest-models.js'),{validNest,nestGems,nestState}=await import('../public/nest-rules.js');
 for(const id of ['panthergt','neptunegt','royallimo','diamondgt','dragongt']){
  const lids=model(id).parts.filter(p=>p.move.lid);assert.equal(lids.length,2,id);
  // Both doors swing up or away from the seats, never through them.
  for(const p of lids){
   const box=(p.solid.computeBoundingBox(),p.solid.boundingBox),middle=box.getCenter(new T.Vector3()),shut=middle.clone().applyMatrix4(pose(new T.Matrix4(),p,0,{run:0,rev:0,gait:0,open:0})),open=middle.applyMatrix4(pose(new T.Matrix4(),p,0,{run:0,rev:0,gait:0,open:1}));
   assert.ok(open.y>shut.y+.2||Math.abs(open.x)>Math.abs(shut.x)+.2,id)
  }
  const {home,play,host}=yard(h=>addItem(h,id,{x:0,z:3,r:0})),it=home.items[0],g=()=>host.bodies.get(it.n).userData.trip;
  assert.ok(play.start(it));run(play,.5);assert.ok(g().open>.8,id+' opens');run(play,1.5);assert.equal(g().open,0,id+' shuts');
  play.stick(0,1);run(play,1);assert.ok(g().gait>.4);play.stop();assert.equal(g().gait,0);
  let widest=0;for(let t=0;t<3&&play.settle(.04);t+=.04)widest=Math.max(widest,g().open||0);
  assert.ok(widest>.8,id+' lets the player out');assert.equal(g().open,0);assert.equal(play.busy,false)
 }
 const was=nestState({start:0,level:15,day:'x'}),now={...was,own:{...was.own,novagt:1}};
 assert.equal(nestGems({nest:now},{nest:was}),items.novagt.gems);assert.equal(validNest({nest:now},{nest:was}),0);assert.ok(items.novagt.price>items.royallimo.price/2);
 try{applyNumbers({'nest.gems.novagt.gems':1500,'nest.items.panthergt.price':30000});assert.equal(items.novagt.gems,1500);assert.equal(items.panthergt.price,30000)}finally{applyNumbers({})}
})

test('Flying cars wait for passengers until the driver steers',()=>{
 for(const id of ['auroragt','dragongt','novagt','moonufo','starshuttle','mantaship','starsail','galaxyacht']){
  const {home,play}=yard(h=>addItem(h,id,{x:0,z:3,r:0}));
  assert.ok(play.start(home.items[0]),id);run(play,5);
  assert.equal(play.now.alt,0);assert.equal(play.now.spool,0);
  let left=false;play.park(()=>{play.stop();left=true});assert.ok(left);
  play.start(home.items[0]);play.stick(0,-1);run(play,.4);play.stick(0,0);run(play,3);
  assert.ok(play.now.alt>1,id)
 }
});

// Two homes side by side, as the scene names them: this one first.
const street=it=>{const q=yard(h=>addItem(h,it,{x:0,z:3,r:90}),12),lot=lotOf(12),next={x:lot.w+12,z:0,w:lot.w,d:lot.d};q.host.lands=()=>[{x:0,z:0,...lot},next];return {...q,lot,next}};
test('Whatever flies crosses to the home beside it, and only a ship leaves the islands far behind',()=>{
 for(const id of ['helicopter','gcloud','auroragt','starshuttle']){
  const {home,hero,play,lot,next}=street(id);assert.ok(play.start(home.items[0]),id);play.stick(1,0);
  let over=false;for(let t=0;t<90;t+=.04){play.frame(.04,t);if(Math.abs(hero.x-next.x)<2){over=true;assert.ok(hero.y>3,id+' crosses a home at '+hero.y)}}
  assert.ok(over,id+' came to '+hero.x);const out=hero.x-next.x-lot.w/2,most=rides[id].far?flight.far:flight.near;
  assert.ok(out>most-2&&out<most+.5,id+' is '+out+' m out')
 }
 // A car on wheels stays on its own land.
 const {home,hero,play,lot}=street('car');play.start(home.items[0]);play.stick(1,0);run(play,30);assert.ok(hero.x<lot.w/2+1,'drove to '+hero.x+' of '+lot.w/2)
});
test('A ship sinks to the animals out there, flies along with one of them and leaves it when steered',()=>{
 const {home,hero,play,host}=street('galaxyacht');host.shoal=()=>1;play.start(home.items[0]);play.stick(0,1);run(play,12);
 assert.ok(hero.y<2,'swims at '+hero.y);play.stick(0,0);
 let t=0,left=null;const beast=()=>({x:20+t*2,z:60,y:3,yaw:Math.PI/2}),where=q=>!!Object.assign(q,beast());
 assert.ok(play.join(where,v=>{left=v}));for(;t<25;t+=.04)play.frame(.04,t);
 const q=beast();assert.ok(Math.hypot(hero.x-q.x,hero.z-q.z)<2,'swims beside it');assert.ok(Math.abs(hero.y-3)<1);assert.equal(left,null);
 play.stick(-1,0);run(play,.2);assert.equal(left,false);assert.equal(play.now.beside,undefined===play.now.beside?undefined:null);
 // Nothing else can do this.
 const other=street('helicopter');other.play.start(other.home.items[0]);assert.equal(other.play.join(where),false)
});
test('A ship lands as surely on a phone that draws few pictures a second',()=>{
 for(const id of ['starsail','galaxyacht'])for(const dt of [.04,.12,.2])for(let n=0;n<8;n++){
  const {home,play}=street(id);play.start(home.items[0]);play.stick(Math.sin(n*.8),Math.cos(n*.8));let t=0,down=false;
  for(;t<2+n;t+=dt)play.frame(dt,t);play.stick(0,0);play.park(()=>{play.stop();down=true});
  for(const end=t+25;t<end&&!down;t+=dt)play.frame(dt,t);assert.ok(down,id+' at '+Math.round(1/dt)+' a second, way '+n)
 }
});
test('A ship at the edge of the sky is still a place the server passes on',async()=>{
 const {validPose}=await import('../worker/nest-live.js');const wide=lotOf(Object.keys(levels).length).w;
 const edge=160+wide*3;assert.ok(validPose([0,0,edge,30,-edge,0]));assert.ok(!validPose([0,0,4000,30,0,0]))
});
