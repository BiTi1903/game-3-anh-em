// Plays the game as the Unity app would see it and keeps all that the page says, so that
// Unity can draw the same scenes while the app is built: node unity/tools/record.mjs folder
// A record is a run of [length u32][message]; a length of 0xffffffff is followed by
// [length u32][name] and asks for a picture.
import {createWriteStream} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {play} from './play.mjs';

const to=process.argv[2]||'unity/Record',wanted=process.argv.slice(3);await mkdir(to,{recursive:true});
const inject=()=>{
 window.unityBack=[];
 const queue=[],t=window.told={n:0,shapes:0,frames:0,left:0};let busy=false;
 async function go(){if(busy)return;busy=true;// All that waits goes at once: one by one a slow machine would never be done.
  while(queue.length){const some=queue.splice(0,200);await fetch('/__unity',{method:'POST',body:new Blob(some.flatMap(m=>[new Uint32Array([m.byteLength]),m]))});t.left=queue.length}
 busy=false}
 window.anh3Unity={postMessage(m){t.n++;const u=new Uint32Array(m);for(let i=0;i<u.length;i+=2+u[i+1]/4){if(u[i]===1||u[i]===4)t.shapes++;if(u[i]===10)t.frames++}queue.push(m);t.left=queue.length;go()}}
};
const nestOpen={'/nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.scene=nestScene(']]};
const steps={
 async dress(g,shot){await shot('sanh');await g.dress();await g.calm(()=>told.shapes);await shot('thoitrang')},
 async nest(g,shot){
  await g.nest();await g.calm(()=>told.shapes);await shot('nha');
  for(const [name,hour,sky,season] of [['nha-toi','toi','nang','ha'],['nha-tuyet','sang','tuyet','dong']]){
   await g.page.evaluate(a=>{const s=nestUI.scene;s.setAir(a,{now:true});s.flush()},{hour,sky,season});await g.page.waitForTimeout(4000);await shot(name)
  }
  // The whole home on a clear day, and a party in the evening.
  await g.page.evaluate(()=>{const s=nestUI.scene;s.setAir({hour:'sang',sky:'nang',season:'xuan'},{now:true});s.set({out:true});s.frameWhole();s.flush()});await g.page.waitForTimeout(6000);await shot('nha-ngoai');
  await g.page.evaluate(()=>{const s=nestUI.scene,gala=s.gala;s.gala=()=>{};s.setAir({hour:'toi',sky:'nang',season:'ha'},{now:true});gala([{here:true,kind:'phoenix',tint:1}]);s.viewStage();s.flush()});await g.page.waitForTimeout(5000);await shot('tiec');
  await g.page.evaluate(()=>nestUI.scene.gaze('whale',()=>{}));await g.page.waitForTimeout(7000);await shot('ca-voi')
 }
};
for(const [name,run] of Object.entries(steps)){
 if(wanted.length&&!wanted.includes(name))continue;
 const file=createWriteStream(`${to}/${name}.rec`),size=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};let bytes=0;
 await play(async g=>{
  await g.page.route('**/__unity',r=>{const b=r.request().postDataBuffer();bytes+=b.length;file.write(b);return r.fulfill({status:204})});
  const shot=async n=>{await g.page.waitForFunction(()=>!told.left,null,{timeout:120000});file.write(size(0xffffffff));file.write(size(Buffer.byteLength(n)));file.write(n);await g.page.screenshot({path:`${to}/${n}.page.png`,omitBackground:true})};
  await g.open();await g.calm(()=>told.shapes);await run(g,shot)
 },{inject,change:nestOpen});
 await new Promise(done=>file.end(done));console.log(name,(bytes/1e6).toFixed(1)+' MB')
}
process.exit();
