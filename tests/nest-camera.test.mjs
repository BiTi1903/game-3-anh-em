import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {bulky,damp,nestCamera,room,slope,under} from '../public/nest-camera.js';
import {deeper,frontsOf} from '../public/nest-fronts.js';
import {addItem,decode,edge,groundAt,packs} from '../public/nest-rules.js';

const none={top:0,right:0,bottom:0,left:0};
function rig(o={}){
 const at={now:1000},camera=new T.PerspectiveCamera(32,1,.3,190),cam=nestCamera({camera,lot:()=>({w:20,d:16}),open:()=>false,back:(p,yaw,pitch,dist)=>dist,time:()=>at.now,...o});
 cam.resize(o.w||390,o.h||844,0,0,none);
 const run=(seconds,who,fn)=>{for(let i=0;i<seconds*60;i++){at.now+=1000/60;who?.move?.(1/60);cam.step(1/60,at.now,who||null,false);fn?.(i)}};
 // Where a place in the home is on the screen, as three.js itself draws it.
 const seen=(x,y,z)=>{camera.updateMatrixWorld();const v=new T.Vector3(x,y,z).project(camera);return {x:(v.x+1)/2*(o.w||390),y:(1-v.y)/2*(o.h||844)}};
 return {cam,camera,run,seen,at}
}
const near=(a,b,by,what)=>assert.ok(Math.abs(a-b)<=by,(what||'')+' '+a+' is not '+b);

test('The place under a finger is the one three.js draws there',()=>{
 for(const [w,h] of [[390,844],[844,390]]){
  const {cam,seen}=rig({w,h});Object.assign(cam.goal,{x:2,y:0,z:-1,yaw:.9,pitch:.8,dist:17});cam.settle(Infinity);
  const see={w,h,ox:0,oy:0,half:Math.tan((w<h?40:32)*Math.PI/360)};
  for(const [px,py] of [[w/2,h/2],[w*.2,h*.7],[w*.9,h*.4]]){const p=under(cam.goal,see,px,py),q=seen(p.x,0,p.z);near(q.x,px,.01);near(q.y,py,.01)}
  // Close to the horizon it stays within reach.
  const far=under({...cam.goal,pitch:.3},see,w/2,0);assert.ok(Math.hypot(far.x-2,far.z+1)<17*4)
 }
});

test('The way in shows the whole home first and ends on the player at the gate',()=>{
 for(const [w,h] of [[390,844],[844,390]])for(const mode of ['free','back','first']){
  const {cam,camera,run,seen}=rig({w,h}),who={x:0,y:0,z:9.2,eyes:1.3,head:null,yaw:Math.PI,fast:0,up:.6};cam.set(mode);
  Object.assign(cam.goal,{x:0,y:mode==='free'?.6:1.3,z:mode==='free'?8:9.2,yaw:0,pitch:mode==='first'?.14:.7,dist:mode==='first'?0:mode==='back'?5:9});cam.settle(Infinity);
  const end=camera.position.clone();cam.swoop({x:0,z:0});
  assert.ok(camera.position.distanceTo(end)>5,mode);for(const z of [0,9.2]){const p=seen(0,0,z);assert.ok(p.x>0&&p.x<w&&p.y>0&&p.y<h,mode+' '+z+' '+JSON.stringify(p))}
  let last=Infinity;run(1.6,who,()=>{const d=camera.position.distanceTo(end);assert.ok(d<=last+.05,mode+' goes straight there');last=d});
  assert.ok(camera.position.distanceTo(end)<.05,mode+' '+camera.position.distanceTo(end));assert.equal(cam.moving(),false)
 }
 // A finger makes it hurry, and nothing moves for somebody who wants no movement.
 const {cam,run,camera}=rig();Object.assign(cam.goal,{x:0,y:0,z:8,yaw:0,pitch:.7,dist:9});cam.settle(Infinity);const end=camera.position.clone();
 cam.swoop({x:0,z:0});cam.hold(true);run(.5);assert.ok(camera.position.distanceTo(end)<.05);
 const calm=rig({still:()=>true});Object.assign(calm.cam.goal,{x:0,y:0,z:8,yaw:0,pitch:.7,dist:9});calm.cam.settle(Infinity);const stays=calm.camera.position.clone();calm.cam.swoop({x:0,z:0});assert.equal(calm.camera.position.distanceTo(stays),0)
});

test('From above the land follows one finger and glides on after a flick',()=>{
 const {cam,run,seen,at}=rig();Object.assign(cam.goal,{x:0,y:0,z:0,yaw:.62,pitch:.8,dist:16});cam.settle(Infinity);
 const see={w:390,h:844,ox:0,oy:0,half:Math.tan(Math.PI/9)},a={x:250,y:500},b={x:150,y:430},land=under(cam.goal,see,a.x,a.y);
 cam.hold(true);let p=a;for(let i=1;i<=10;i++){const q={x:a.x+(b.x-a.x)*i/10,y:a.y+(b.y-a.y)*i/10};cam.drag(p,q);p=q;run(1/60)}
 run(.3);const q=seen(land.x,0,land.z);near(q.x,b.x,1.5);near(q.y,b.y,1.5);
 assert.equal(cam.goal.yaw,.62);
 // Resting before letting go means stay here.
 cam.hold(false);const {x}=cam.goal;run(.5);assert.equal(cam.goal.x,x);
 cam.hold(true);for(let i=0;i<6;i++){cam.drag({x:200,y:500},{x:186,y:500});run(1/60)}
 const left=cam.goal.x;cam.hold(false);run(.25);const mid=cam.goal.x-left;assert.ok(mid>.3,'it glides: '+mid);run(2);const end=cam.goal.x;run(1);near(cam.goal.x,end,1e-6);assert.equal(cam.moving(),false);
 // Somebody who wants no movement of its own gets none.
 const calm=rig({still:()=>true});calm.cam.hold(true);for(let i=0;i<6;i++){calm.cam.drag({x:200,y:500},{x:186,y:500});calm.run(1/60)}calm.cam.hold(false);const at0=calm.cam.goal.x;calm.run(1);assert.equal(calm.cam.goal.x,at0);assert.ok(at.now)
});

test('Two fingers zoom and turn about the place between them, and the land never gets lost',()=>{
 const {cam,run,seen}=rig();Object.assign(cam.goal,{x:0,y:0,z:0,yaw:.62,pitch:slope(18),dist:18});cam.settle(Infinity);
 const see={w:390,h:844,ox:0,oy:0,half:Math.tan(Math.PI/9)},m={x:260,y:520},land=under(cam.goal,see,m.x,m.y);
 cam.hold(true);for(let i=0;i<10;i++){cam.drag(m,m,{scale:.95,twist:.04});run(1/60)}run(.3);
 const q=seen(land.x,0,land.z);near(q.x,m.x,1);near(q.y,m.y,1);near(cam.goal.yaw,1.02,1e-9);near(cam.goal.dist,18*.95**10,1e-9);assert.ok(cam.goal.pitch<slope(18),'the view gets lower from close by');
 cam.hold(false);run(1);
 // However far somebody pulls, the home stays in the picture and comes back to the edge.
 for(let i=0;i<60;i++){cam.hold(true);cam.drag({x:300,y:500},{x:80,y:300},{scale:1.2});run(1/60);cam.hold(false)}run(3);
 assert.ok(Math.abs(cam.goal.x)<=17.001&&cam.goal.z<=8+deeper({w:20,d:16})+4.901&&cam.goal.z>=-12.201);assert.ok(cam.goal.dist<=cam.overview(1.3)+1e-9);assert.equal(cam.moving(),false);
 for(let i=0;i<60;i++)cam.drag(m,m,{scale:.8});assert.ok(cam.goal.dist>=4&&cam.goal.pitch>=.3)
});

test('From above the view comes along only when the player is about to leave it',()=>{
 const {cam,run,seen}=rig();Object.assign(cam.goal,{x:0,y:.6,z:0,yaw:.62,pitch:.8,dist:18});cam.settle(Infinity);
 const who={x:0,y:0,z:0,head:Math.PI/2,yaw:Math.PI/2,fast:2.6,up:.6,move(dt){this.x+=2.6*dt}};
 run(.3,who);assert.equal(cam.goal.x,0);run(3,who);assert.ok(cam.goal.x>3);assert.equal(cam.goal.yaw,.62);
 const p=seen(who.x,.6,who.z);assert.ok(p.x>20&&p.x<370&&p.y>80&&p.y<760,JSON.stringify(p));
 // Who stands still can look elsewhere for as long as they like.
 Object.assign(who,{fast:0,head:null,move(){}});cam.hold(true);cam.drag({x:300,y:400},{x:100,y:400});cam.hold(false);run(1,who);const {x}=cam.goal;run(3,who);assert.equal(cam.goal.x,x)
});

test('A view from above comes to a full rest soon, so that the picture can be kept',()=>{
 const {cam,camera,run}=rig();Object.assign(cam.goal,{x:0,y:1.3,z:0,yaw:.62,pitch:.8,dist:18});cam.settle(Infinity);
 const who={x:0,y:0,z:0,head:null,yaw:0,fast:0,up:.6};run(2.5,who);
 camera.updateMatrixWorld();const was=camera.matrixWorld.toArray();run(1,who,()=>{camera.updateMatrixWorld();assert.deepEqual(camera.matrixWorld.toArray(),was)});near(cam.goal.y,.6,1e-9)
});

test('Behind the player the camera turns after them smoothly, and fingers only zoom',()=>{
 const {cam,camera,run}=rig();cam.set('back');Object.assign(cam.goal,{x:0,z:0,yaw:0,pitch:.34,dist:5.8});
 const who={x:0,y:0,z:0,head:null,yaw:Math.PI,fast:0,move(){}};run(1,who);near(camera.position.z,5.8*Math.cos(.34),.05);
 // Off to the right: the camera ends up at their back, without a jolt.
 Object.assign(who,{head:Math.PI/2,yaw:Math.PI/2,fast:2.6,move(dt){this.x+=2.6*dt}});let was=cam.eye.yaw,speed=0,jolt=0,most=0;
 run(3,who,()=>{const v=(cam.eye.yaw-was)*60;was=cam.eye.yaw;jolt=Math.max(jolt,Math.abs(v-speed));speed=v;most=Math.max(most,Math.abs(v))});
 near(Math.abs(Math.cos((cam.goal.yaw-(Math.PI*1.5))/2)),1,.001,'behind');assert.ok(jolt<.35,'jolt '+jolt);assert.ok(most<2.2&&most>.8,'speed '+most);
 near(Math.hypot(camera.position.x-who.x,camera.position.z-who.z),5.8*Math.cos(.34),.4);
 const back=cam.goal.yaw;
 cam.hold(true);for(let i=0;i<8;i++){cam.orbit(-15,10);run(1/60,who)}cam.hold(false);
 near(cam.goal.yaw,back,.01);near(cam.goal.pitch,.34,.001);
 // A stick pulled straight towards the player does not spin the world.
 Object.assign(who,{head:cam.goal.yaw,stick:true,move(){}});const {yaw}=cam.goal;run(1.5,who);near(cam.goal.yaw,yaw,.05);const kept=cam.goal.yaw;
 // Two fingers change nothing but the distance, and that has limits.
 const {x,z}=cam.goal;cam.drag({x:100,y:400},{x:120,y:420},{scale:1.2,twist:.5});near(cam.goal.dist,5.8*1.2,1e-9);assert.deepEqual([cam.goal.x,cam.goal.z,cam.goal.yaw],[x,z,kept]);
 for(let i=0;i<20;i++)cam.drag({x:0,y:0},{x:0,y:0},{scale:2});assert.equal(cam.goal.dist,9);for(let i=0;i<40;i++)cam.orbit(0,-60);assert.ok(cam.goal.pitch>=-.1);run(1,who);assert.ok(camera.position.y>who.y+.25,'never under the ground')
});

test('First person stands at eye height, turns in place and keeps the player at the lens',()=>{
 const {cam,camera,run}=rig({back(){assert.fail('no boom in first person')}});
 const who={x:2,y:2.8,z:4,head:null,yaw:Math.PI,fast:0};
 cam.set('first');Object.assign(cam.goal,{yaw:0,pitch:0});run(1,who);
 near(camera.position.y,4.1,.01);near(camera.position.z,4,.01);
 cam.orbit(-80,30);run(1,who);const dir=camera.getWorldDirection(new T.Vector3());
 assert.ok(dir.x<-.4&&dir.y<-.05&&dir.z<0);
 who.x=4;who.z=-3;run(1/60,who);near(camera.position.x,4,.001);near(camera.position.z,-3,.001);
 cam.set('free');assert.equal(camera.near,.3);assert.equal(cam.chase,false)
});

test('No wall, wardrobe or tree comes between the camera and the player',()=>{
 const home=decode(packs[0].plan,{level:8}),[w]=[...home.floors[0].walls.values()].filter(q=>!q.d&&!q.o).sort((a,b)=>b.z-a.z),x=w.x+.5,p={x,y:1.3+groundAt(home,0,x,w.z-1),z:w.z-1};
 assert.ok(home.floors[0].walls.get(edge(w.x,w.z,0)));
 near(room({home,f:0,tall:()=>true},p,0,.2,5),1/Math.cos(.2)-.42,.12,'in front of the wall');
 assert.equal(room({home,f:0,tall:()=>false},p,0,.2,5),5);assert.equal(room({home,f:0,tall:()=>true},p,0,1.1,5),5);
 const yard=decode({f:[{w:[],t:[]}],i:[]},{level:8});addItem(yard,'tree',{x:0,z:3});addItem(yard,'mailbox',{x:4,z:3});const big=bulky(yard);assert.deepEqual(big.map(it=>it.id),['tree']);
 const q={x:0,y:1.3,z:0};assert.ok(room({home:yard,f:0,tall:()=>true,big},q,0,.3,6)<3);assert.equal(room({home:yard,f:0,tall:()=>true,big},q,Math.PI,.3,6),6);
 // It comes close at once, goes back slowly, and looks down where there is little room.
 let space=9;const {cam,camera,run}=rig({back:(p,yaw,pitch,dist)=>Math.min(dist,space)});cam.set('back');Object.assign(cam.goal,{yaw:0,pitch:.3,dist:6});const who={x:0,y:0,z:0,head:null,yaw:Math.PI,fast:0},far=()=>camera.position.distanceTo(new T.Vector3(cam.eye.x,cam.eye.y,cam.eye.z));
 run(1,who);near(far(),6,.05);space=1.6;const flat=()=>Math.hypot(camera.position.x-cam.eye.x,camera.position.z-cam.eye.z);run(.25,who);assert.ok(flat()<1.65,'close '+flat());run(1.2,who,()=>assert.ok(flat()<1.65));near(far(),2.5,.1);assert.ok(cam.eye.pitch>.8);space=9;run(.25,who);assert.ok(far()<4.5,'slowly '+far());run(3,who);near(far(),6,.1);near(cam.eye.pitch,.3,.01)
});

test('A value comes to rest without going too far',()=>{
 for(const dt of [1/120,1/30,1/12]){let v=0,s=0,top=0;for(let t=0;t<4;t+=dt){[v,s]=damp(v,1,s,.42,2,dt);top=Math.max(top,v)}near(v,1,.002);assert.ok(top<1.01,dt+' '+top)}
});

test('A decoration is centred above the drawer and the street fits at maximum zoom out',()=>{
 for(const [w,h] of [[390,844],[844,390]]){
  const lots={x:[-74,62],z:[-23,28]},inset={top:58,right:w>h?298:0,bottom:w>h?0:182,left:w>h?84:0};
  let wide=false;
  const {cam,seen,camera}=rig({w,h,street:()=>wide?lots:null});
  const ox=(inset.right-inset.left)/2,oy=(inset.bottom-inset.top)/2;
  cam.resize(w,h,ox,oy,inset);
  const check=(x,y,z)=>{
   const p=seen(x,y,z);
   assert.ok(p.x>inset.left&&p.y>inset.top&&p.x<w-inset.right&&p.y<h-inset.bottom,JSON.stringify(p));
   assert.ok(new T.Vector3(x,y,z).project(camera).z<1)
  };
  for(const [id,height,r] of [['zxtemple',4.45,90],['mirrorbath',.8,180]]){
   const it={id,r,x:-3,y:id==='mirrorbath'?1.15:0,z:2,s:100};
   cam.framePiece(it,3,w,h,inset);cam.settle(Infinity);
   const mid=seen(-3,3+it.y+height/2,2);
   near(mid.x,w/2-ox,.1);near(mid.y,h/2-oy,.1);
   if(id==='zxtemple')for(const dx of [-2.1,2.1])for(const dz of [-2.1,2.1])for(const dy of [0,4.45])check(-3+dx,3+dy,2+dz);
   else near(Math.cos(cam.goal.yaw),-1,.001)
  }
  wide=true;
  for(const yaw of [0,.62,Math.PI/2]){
   Object.assign(cam.goal,{x:4,y:.6,z:2,pitch:.89,dist:12,yaw});
   const m={x:w/2,y:h/2};cam.drag(m,m,{scale:100});cam.settle(Infinity);
   for(const x of lots.x)for(const z of lots.z)for(const y of [0,11])check(x,y,z)
  }
 }
});

test('A palace that is taller than its lot is seen whole, up to its tip',()=>{
 const points=[];for(const x of [-10,10])for(const z of [-8,8])points.push([x,0,z]);points.push([-2,20,0],[2,20,0]);
 for(const [w,h] of [[320,568],[390,844],[844,390],[1272,605]]){
  const {cam,seen}=rig({w,h,open:()=>true});
  cam.goal.pitch=.3;cam.goal.yaw=.5;cam.embrace(points);cam.limit();Object.assign(cam.eye,cam.goal);cam.settle(Infinity);cam.step(1/60,2000,null,false);
  for(const p of points){const q=seen(...p);assert.ok(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h,w+'x'+h+' '+p+' '+JSON.stringify(q))}
  // The next ordinary view keeps to its usual limit.
  const far=cam.goal.dist;cam.ordinary();cam.limit();assert.ok(cam.goal.dist<=far)
 }
});

test('The view reaches past both garden islands before the gate, with neighbours too',()=>{
 const lot={w:20,d:16};
 for(const street of [()=>null,()=>({x:[-10,40],z:[-8,8]})]){
  const {cam,run}=rig({street});
  for(const t of frontsOf(lot))for(const by of [-1,1]){Object.assign(cam.goal,{x:t.x+by*t.a,z:lot.d/2+t.b+2,dist:18});cam.hold(true);cam.drag({x:200,y:400},{x:200,y:400});cam.hold(false);run(1);assert.ok(Math.abs(cam.goal.x-t.x-by*t.a)<.01&&Math.abs(cam.goal.z-lot.d/2-t.b-2)<.01,JSON.stringify(cam.goal))}
 }
});

for(const mode of ['free','first','back'])test('Entering a drawer preserves the displayed pose from '+mode,()=>{
 const {cam,camera,run}=rig({back:()=>1.5});
 cam.set(mode);Object.assign(cam.goal,{yaw:.4,x:1,y:1.6,z:3,pitch:.28,dist:mode==='first'?0:6});
 cam.settle(Infinity);
 const was=camera.position.clone(),rotation=camera.quaternion.clone(),lens=camera.fov;
 cam.set('free');cam.stay();run(1);
 assert.ok(camera.position.distanceTo(was)<1e-6);
 assert.ok(camera.quaternion.angleTo(rotation)<1e-6);
 assert.equal(camera.fov,lens);
 cam.orbit(40,10);run(1);assert.ok(camera.quaternion.angleTo(rotation)>.01)
});
