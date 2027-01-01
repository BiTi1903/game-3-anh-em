import assert from 'node:assert/strict';
import test from 'node:test';
import {software} from '../public/render.js';
import {frameBudget,steadyMirrors} from '../public/frame-budget.js';
import {terrainWindow,terrainPadding,minIslandZoom,islandFrame,islandPicture,islandShots,wideScene,defaultIslandPitch} from '../public/terrain-view.js';
import * as T from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {swimmer} from '../public/reef-models.js';
import {species} from '../public/aquarium.js';
import {compactSurface} from '../public/mesh-lod.js';
import {picture} from '../public/picture.js';

test('the render clock carries fractional deadlines and accounts for intentional skips',()=>{
 for(const hz of [60,90,120,144]){
  const clock=frameBudget({max:30});
  let frames=0,total=0;
  for(let i=0;i<hz*5;i++){
   const dt=clock.due(100+i*1000/hz);
   if(dt){frames++;total+=dt}
  }
  assert.equal(frames,150);
  assert.ok(Math.abs(total-5)<.015);
  assert.equal(clock.scale,1)
 }
});
test('adaptive quality recovers, pauses without catch-up and respects software limits',()=>{
 const clock=frameBudget({max:90});
 let now=1;
 function run(n,gap){for(let i=0;i<n;i++)clock.due(now+=gap)}
 run(610,1000/90);
 assert.equal(clock.fps,90);
 run(150,55);
 assert.equal(clock.fps,30);assert.equal(clock.scale,.75);
 run(760,1000/60);
 assert.equal(clock.fps,60);assert.equal(clock.scale,1);
 assert.ok(clock.due(now+=30000)<.02);
 assert.equal(clock.due(now+1),0);
 assert.ok(clock.due(now+1,true)>0);
 const island=frameBudget({floor:.625,emergencyFloor:.625});
 for(let i=1;i<=120;i++)island.due(i*110);
 assert.equal(island.scale,.625);
 assert.equal(island.fps,30);
 const slow=frameBudget({software:80});
 for(let i=1;i<=700;i++)slow.due(i*10);
 assert.equal(slow.fps,12.5);assert.equal(slow.scale,1)
});

test('all fish retain their posed eyes, fins and tail in one GPU mesh at both detail levels',()=>{
 for(const small of [true,false]){
  const kit=studio({compact:small,distant:small}),scene=new T.Scene();
  for(let id=0;id<species.length;id++){
   const fish={id,key:id,form:3,rare:true,mark:id%4};
   const gpu=swimmer(kit,scene,fish,small,false),cpu=swimmer(kit,scene,fish,small,true);
   const parts=rig=>{
    const result=[];
    rig.root.traverse(node=>{if(node.isMesh)result.push(node)});
    return result
   };
   const [skin]=parts(gpu),separate=parts(cpu);
   assert.equal(parts(gpu).length,1);
   assert.equal(skin.skeleton.bones.length,7);
   assert.equal(skin.geometry.index.count,separate.reduce((n,m)=>n+(m.geometry.index||m.geometry.attributes.position).count,0));
   const {position:pos,skinWeight}=skin.geometry.attributes;
   for(let i=0;i<pos.count;i++){
    assert.equal(skinWeight.getZ(i),0);
    assert.equal(skinWeight.getW(i),0)
   }
   for(const t of [.5,1.8]){
    for(const rig of [gpu,cpu]){
     rig.root.position.set(.3,-.6,.1);rig.root.rotation.y=.35;rig.root.scale.setScalar(.7);
     rig.animate(t,.71)
    }
    scene.updateMatrixWorld(true);
    const actual=new T.Vector3(),expected=new T.Vector3();
    let index=0;
    for(const mesh of separate){
     const vertices=mesh.geometry.attributes.position;
     for(let i=0;i<vertices.count;i++,index++){
      expected.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
      skin.applyBoneTransform(index,actual.fromBufferAttribute(pos,index)).applyMatrix4(skin.matrixWorld);
      assert.ok(expected.distanceTo(actual)<.00001,'species '+id+' vertex '+index)
     }
    }
    assert.equal(index,pos.count)
   }
   gpu.dispose();cpu.dispose();assert.equal(scene.children.length,0)
  }
  kit.dispose(scene)
 }
});

test('active clocks draw at 60 from startup, including fractional refresh rates',()=>{
 for(const hz of [59.94,60,90,120,144]){
  const clock=frameBudget();
  let frames=0;
  for(let i=0;i<Math.floor(hz*10);i++){
   if(clock.due(100+i*1000/hz))frames++;
   if(i===Math.floor(hz)-1)assert.ok(frames>=59)
  }
  assert.ok(Math.abs(frames-600)<=1,hz+' Hz gave '+frames+' draws');
  assert.equal(clock.scale,1);assert.equal(clock.fps,60)
 }
});

test('motion is prioritised before resolution on overload and on recovery',()=>{
 const clock=frameBudget({floor:.625});
 let now=100;
 const run=(n,dt)=>{for(let i=0;i<n;i++)clock.due(now+=dt)};
 run(150,1000/60);
 run(1,145);
 run(30,1000/60);
 assert.equal(clock.scale,1);
 run(130,22);
 assert.equal(clock.fps,60);
 assert.equal(clock.scale,.625);
 run(90,1000/30);
 assert.equal(clock.fps,30);
 run(105,1000/60);
 assert.equal(clock.fps,60);
 assert.equal(clock.scale,.625);
 run(700,1000/60);
 assert.equal(clock.scale,1)
});

test('a phone just short of full quality settles instead of swinging between two levels',()=>{
 // Frames cost 4 ms plus 18 ms at full resolution, on a 60 Hz display.
 const vsync=1000/60,clock=frameBudget({floor:.625});
 let now=100,done=0,last=0,draws=0,slow=0,changes=0,scale=1;
 while(now<120000){
  now=Math.max(now+vsync,Math.ceil(done/vsync-1e-6)*vsync);
  if(!clock.due(now))continue;
  if(now-last>25)slow++;
  last=now;draws++;done=now+4+18*clock.scale**2;
  if(clock.scale!==scale){scale=clock.scale;changes++}
 }
 assert.ok(draws/120>58,draws/120+' FPS');
 assert.ok(slow<120&&changes<=12,slow+' slow frames, '+changes+' changes')
});

test('regularly losing one frame in four lowers the resolution, a rare hitch does not',()=>{
 const steady=frameBudget({floor:.625}),rare=frameBudget({floor:.625});
 let a=100,b=100;
 for(let i=1;i<=400;i++){
  steady.due(a+=i%4?1000/60:1000/30);
  rare.due(b+=i%60?1000/60:1000/20)
 }
 assert.ok(steady.scale<1);assert.equal(rare.scale,1)
});

test('cached island landmarks stay aligned with taps during zoom and pet care',()=>{
 const view=new T.OrthographicCamera(-3.23,3.23,7.28,-6.7,.01,80);
 view.position.set(0,30*Math.sin(.66),30*Math.cos(.66));view.lookAt(0,0,0);
 view.updateMatrixWorld();
 const land=view.clone();
 land.zoom=1/terrainPadding(1,false);land.updateProjectionMatrix();
 for(const [magnify,offset] of [[1,0],[1.16,0],[1.39,234]]){
  view.zoom=magnify;view.setViewOffset(390,844,0,offset,390,844);
  const crop=terrainWindow(view,land);
  assert.ok(crop);
  for(const point of [[0,0,0],[1,.4,1],[-2,1.7,-1]]){
   const live=new T.Vector3(...point).project(view),cached=new T.Vector3(...point).project(land);
   assert.ok(Math.abs((live.x+1)*.5*crop.w+crop.x-(cached.x+1)*.5)<1e-6);
   assert.ok(Math.abs((live.y+1)*.5*crop.h+crop.y-(cached.y+1)*.5)<1e-6)
  }
 }
 view.position.x+=4;view.updateMatrixWorld();
 assert.equal(terrainWindow(view,land),undefined)
});

test('shrinking an island can reuse the sea down to its last zoom step',()=>{
 const view=new T.OrthographicCamera(-3,3,6,-6,.01,80);
 const land=view.clone();
 land.zoom=.84/terrainPadding(.84,false);
 land.updateProjectionMatrix();
 for(const scale of [minIslandZoom,.8,.84,.99,1]){
  view.zoom=scale;view.updateProjectionMatrix();
  const crop=terrainWindow(view,land);
  assert.ok(crop&&crop.x>=-1e-6&&crop.y>=-1e-6&&crop.w<=1.000001&&crop.h<=1.000001)
 }
 view.zoom=1.55;
 land.zoom=view.zoom/terrainPadding(view.zoom,false);
 land.updateProjectionMatrix();view.updateProjectionMatrix();
 view.position.x=.14;view.updateMatrixWorld();
 assert.ok(terrainWindow(view,land));
 assert.equal(terrainPadding(1.55,true),1)
});

test('cached scenery matches full renders after camera, visibility, lighting and size changes',()=>{
 function target(){
  const ctx={createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(image){this.frame=image.data}};
  const renderer=software({getContext:()=>ctx},false);
  renderer.setSize(144,80);
  return {ctx,renderer}
 }
 const cached=target(),full=target(),scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1.8,.025,24);
 cam.position.z=4;
 const cube=color=>new T.Mesh(new T.BoxGeometry(1.6,1.6,1),new T.MeshLambertMaterial({color}));
 const fixed=cube(0xff6622),mobile=cube(0x55ffee);
 scene.add(fixed,mobile);
 cached.renderer.setStatic(fixed);
 for(let i=0;i<18;i++){
  mobile.position.set(Math.sin(i*.42),0,Math.cos(i*.53)*1.5);
  if(i===4)cam.rotation.y=.18;
  if(i===7){fixed.visible=false;cached.renderer.setStatic(fixed)}
  if(i===10){
   fixed.visible=true;fixed.rotation.y=.47;fixed.material.color.set(0x6688ff);
   cached.renderer.setStatic(fixed)
  }
  if(i===14)for(const {renderer} of [cached,full])renderer.setSize(100,60);
  for(const {renderer} of [cached,full])renderer.render(scene,cam);
  assert.ok(Buffer.from(cached.ctx.frame).equals(Buffer.from(full.ctx.frame)),`frame ${i}`)
 }
 cached.renderer.dispose();full.renderer.dispose()
});

test('scenery drawn from near to far looks as if drawn in its own order',()=>{
 const target=()=>{
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(image){this.frame=image.data}},renderer=software({getContext:()=>ctx},false);
  renderer.setSize(144,80);return {ctx,renderer}
 };
 const sorted=target(),plain=target(),scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1.8,.1,60),all=[];
 const put=(geometry,color,[x,y,z],turn=0,more={})=>{const m=new T.Mesh(geometry,new T.MeshLambertMaterial({color,...more}));m.position.set(x,y,z);m.rotation.y=turn;all.push(m);scene.add(m);return m};
 // The far ones first, a picture on a wall in the same plane, one that is quite
 // hidden, one around the eye, glass in the middle of the row and a mirrored one.
 put(new T.PlaneGeometry(30,30).rotateX(-Math.PI/2),0x66aa55,[0,-1,0]);
 put(new T.PlaneGeometry(4,3),0xddccbb,[0,.5,-6]);put(new T.PlaneGeometry(1.5,1),0xaa3322,[.4,.5,-6]);put(new T.PlaneGeometry(1,1.5),0x2233aa,[0,.5,-6]);
 put(new T.SphereGeometry(.4,12,8),0xffffff,[0,.4,-9]);put(new T.TorusGeometry(1,.3,8,20).toNonIndexed(),0xffbb22,[-1.5,0,-4],.4);
 put(new T.BoxGeometry(1,1,1),0x88ccff,[1.4,-.5,-3.5],.6,{opacity:.4});put(new T.BoxGeometry(.6,2,.6),0x775544,[1.2,0,-5]);
 put(new T.BoxGeometry(1,1,1),0xff66aa,[-.6,-.6,-3],.3).scale.x=-1;put(new T.BoxGeometry(3,.2,3),0x334455,[0,-.9,0]);
 sorted.renderer.setStatic(...all);
 for(let i=0;i<16;i++){
  cam.position.set(Math.sin(i*.7)*1.5,.4,1-i*.1);cam.rotation.y=Math.sin(i)*.3;
  if(i===8){all[7].rotation.y=.5;all[8].material.color.set(0x11ff44);sorted.renderer.setStatic(...all)}
  for(const {renderer} of [sorted,plain])renderer.render(scene,cam);
  assert.ok(Buffer.from(sorted.ctx.frame).equals(Buffer.from(plain.ctx.frame)),'frame '+i)
 }
});

test('merging duplicate vertices keeps every triangle and colour in place',()=>{
 const {position,normal}=new T.SphereGeometry(1,24,16).toNonIndexed().attributes,data=[],order=[];
 for(let i=0;i<position.count;i++){
  data.push(position.getX(i),position.getY(i),position.getZ(i),normal.getX(i),normal.getY(i),normal.getZ(i),...position.getY(i)>0?[1,.2,.1]:[.1,.3,1]);
  order.push(i)
 }
 const before=new Float32Array(data);
 const [points,faces]=compactSurface(new Float32Array(data),new Uint32Array(order),.001);
 assert.ok(points.length<before.length/3);
 // Only the slivers at the poles may collapse.
 const area=(from,at)=>{
  const [a,b,c]=at.map(i=>new T.Vector3().fromArray(from,i*9));
  return b.sub(a).cross(c.sub(a)).length()/2
 };
 const total=(from,list)=>{let sum=0;for(let i=0;i<list.length;i+=3)sum+=area(from,[...list.slice(i,i+3)]);return sum};
 assert.ok(Math.abs(total(before,order)-total(points,faces))<.01);
 for(let i=0;i<points.length;i+=9)assert.ok(Math.abs(points[i+6]-(points[i+1]>0?1:.1))<1e-5||Math.abs(points[i+1])<.01)
});

test('a picture that cannot load resolves to nothing',async t=>{
 t.mock.method(globalThis,'fetch',async()=>({ok:false}));
 assert.equal(await picture('art/missing.webp'),null);
 globalThis.fetch.mock.mockImplementation(async()=>{throw new Error('offline')});
 assert.equal(await picture('art/missing.webp'),null)
});

test('Dressing an outfit does not cost the mirror its resolution',()=>{
 const plan=frameBudget({floor:.625});
 let now=1000;
 plan.settle(now,1500);
 for(let i=0;i<8;i++)plan.due(now+=120);
 assert.equal(plan.scale,1);
 for(let i=0;i<30;i++)plan.due(now+=120);
 assert.ok(plan.scale<1)
});

test('the waiting picture lies on the same coast as the live island on every screen',()=>{
 for(const [w,h] of [[390,844],[360,640],[844,390],[568,320],[1280,760],[1024,768]])for(const rank of [1,3,5]){
  const {half,rx,rz,lift}=islandFrame(w,h,rank),view=new T.OrthographicCamera(-half*w/h,half*w/h,half+lift,lift-half,.01,80);
  view.position.set(0,30*Math.sin(defaultIslandPitch),30*Math.cos(defaultIslandPitch));view.lookAt(0,0,0);view.updateMatrixWorld();
  const p=islandPicture(0,w,h,rank),shot=islandShots[p.src.includes('wide')?'wide':'tall'];
  const baked=new T.OrthographicCamera(-shot.x,shot.x,shot.y+shot.up,shot.up-shot.y,.1,60);
  baked.position.set(0,20*Math.sin(defaultIslandPitch),20*Math.cos(defaultIslandPitch));baked.lookAt(0,0,0);baked.updateMatrixWorld();
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[.6,.7]]){
   const live=new T.Vector3(x*rx,0,z*rz).project(view),still=new T.Vector3(x*shot.rx,0,z*shot.rz).project(baked);
   assert.ok(Math.abs((1+live.x)*w/2-p.left-(1+still.x)*p.width/2)<.5);
   assert.ok(Math.abs((1-live.y)*h/2-p.top-(1-still.y)*p.height/2)<.5)
  }
 }
});

test('scenery detail follows the size of the view and the player, not its shorter side',()=>{
 assert.equal(wideScene('auto',390,844),false);assert.equal(wideScene('detail',390,844),true);
 assert.equal(wideScene('auto',1280,600),true);assert.equal(wideScene('auto',768,1024),true);
 assert.equal(wideScene(undefined,932,430),false)
});

test('A pace of 30 that was asked for is not a sign of a late device',()=>{
 const low=frameBudget({max:30}),high=frameBudget({max:60});let drawn=0;
 for(let i=0,t=1;i<240;i++,t+=1000/60)if(low.due(t))drawn++;
 assert.ok(drawn>=118&&drawn<=122,'drew '+drawn);assert.equal(low.scale,1);assert.equal(low.strained,false);
 for(let i=0,t=1;i<90;i++,t+=100)high.due(t);
 assert.equal(high.fps,30);assert.equal(high.strained,true)
});

test('Without a GPU the scene moves faster only while something moves and the device keeps up',()=>{
 const clock=frameBudget({max:60,software:90,brisk:50});
 let now=1000;
 const run=(n,ms,moving)=>{for(let i=0;i<n;i++)clock.spent(ms,moving,now+=60)};
 assert.ok(clock.fps<12);
 run(12,20,false);assert.ok(clock.fps<12,'standing still keeps the old pace');
 run(1,20,true);assert.equal(clock.fps,20);
 run(6,20,false);assert.ok(clock.fps<12,'and so does the moment after a walk');
 run(1,20,true);assert.equal(clock.fps,20);
 // Pictures a little too slow for that pace lengthen the wait, not by half at once.
 run(30,60,true);assert.ok(clock.fps>14&&clock.fps<15);
 run(30,20,true);assert.equal(clock.fps,20);
 // A device that falls behind goes back and does not flicker between the two.
 run(20,80,true);assert.ok(clock.fps<12);
 run(20,20,true);assert.ok(clock.fps<12);
 run(170,20,true);assert.equal(clock.fps,20);
 // One long picture, as when a roof is built, is no reason to slow down.
 run(1,400,true);assert.equal(clock.fps,20);run(5,20,true);assert.equal(clock.fps,20);
 const slow=frameBudget({max:60,software:90,brisk:50});
 for(let i=0;i<60;i++){slow.spent(90,true,now+=90);assert.ok(slow.fps<12)}
});

test('a picture given up halfway leaves the last one in place, and the next one is whole',()=>{
 const target=()=>{let puts=0;const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(image){puts++;this.frame=image.data}},renderer=software({getContext:()=>ctx},false);renderer.setSize(90,60);return {ctx,renderer,get puts(){return puts}}};
 const a=target(),b=target(),scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1.5,.1,60),fixed=[];
 for(let i=0;i<6;i++){const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0x334455*(i+1)&0xffffff}));m.position.set(i-3,0,-5);scene.add(m);fixed.push(m)}
 for(const {renderer} of [a,b]){renderer.setStatic(...fixed);assert.notEqual(renderer.render(scene,cam),false)}
 cam.position.x=.7;let asked=0;const puts=a.puts;
 assert.equal(a.renderer.render(scene,cam,()=>++asked>2),false);assert.equal(a.puts,puts);
 for(const {renderer} of [a,b])assert.notEqual(renderer.render(scene,cam),false);
 assert.ok(Buffer.from(a.ctx.frame).equals(Buffer.from(b.ctx.frame)))
});

test('floor mirrors fade, come back once and then stay away',()=>{
 const m=steadyMirrors(3),run=(eased,n)=>{let q;for(let i=0;i<n;i++)q=m(eased,1/60);return q};
 assert.deepEqual(run(0,5),{step:0,near:1});
 const half=run(1,15);assert.equal(half.step,0);assert.ok(half.near>.4&&half.near<.6);
 assert.deepEqual(run(1,30),{step:1,near:0});assert.equal(run(2,1).step,2);
 assert.deepEqual(run(0,40),{step:0,near:1});
 assert.deepEqual(run(1,40),{step:1,near:0});assert.deepEqual(run(0,400),{step:1,near:0});
 assert.deepEqual(steadyMirrors(2)(2,1/60),{step:2,near:1})
});
