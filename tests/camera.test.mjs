import {test} from 'node:test';
import assert from 'node:assert/strict';

// Run the same projections and mesh transforms as browsers without WebGL.
// Blank image data replaces only canvas texture painting.
const stub=new Proxy({},{get:(_,key)=>key==='getImageData'?()=>({width:1,height:1,data:new Uint8Array(4)}):()=>stub});
const el={getContext:()=>stub,firstElementChild:{style:{}}};
globalThis.document={addEventListener(){},querySelector:()=>el,createElement:()=>el};
globalThis.window={addEventListener(){}};
globalThis.Image=class{async decode(){}};
globalThis.Path2D=class{constructor(){return stub}};
const {relativeMove}=await import('../public/play.js');
const {resolutionScale,followPose}=await import('../public/render.js');


test('Turning the camera rotates movement and strafing without changing analog strength',()=>{
 for(const yaw of [0,.52,Math.PI/2,Math.PI,-1.43]){
  const [x,z]=relativeMove(.3,-.4,yaw);
  assert.ok(Math.abs(Math.hypot(x,z)-.5)<1e-9);
  assert.ok(Math.abs(x*Math.cos(yaw)+z*Math.sin(yaw)-.4)<1e-9);
  assert.ok(Math.abs(z*Math.cos(yaw)-x*Math.sin(yaw)-.3)<1e-9)
 }
});

test('World resolution drops under sustained load and recovers only after stable frames',()=>{
 const sample=resolutionScale();
 assert.equal(sample(.1),1);
 assert.equal(sample(.016),1);
 for(let i=0;i<40;i++)sample(.05);
 assert.equal(sample(.05),.55);
 for(let i=0;i<119;i++)assert.equal(sample(.016),.55);
 assert.ok(sample(.016)>.55)
});

test('Remote movement takes the short turn across pi and converges at the same rate on slower screens',()=>{
 function step(n){
  const body={position:{x:0,z:0},rotation:{y:Math.PI-.2}};
  for(let i=0;i<n;i++)followPose(body,1,-2,-Math.PI+.2,.1/n);
  return body
 }
 const a=step(3),b=step(6);
 assert.ok(a.rotation.y>Math.PI&&a.rotation.y<Math.PI+.2);
 assert.ok(a.position.x>0&&a.position.x<1);
 assert.ok(Math.abs(a.position.x-b.position.x)<1e-8);
 assert.ok(Math.abs(a.rotation.y-b.rotation.y)<1e-8)
});

test('A modest isolated spike does not trap the renderer at minimum quality',()=>{
 const q=resolutionScale();
 for(let i=0;i<24;i++)q(.04);
 assert.equal(q(0),.55);
 for(let i=1;i<=600;i++)q(i%60?.0167:.022);
 assert.ok(q(0)>.7)
});

test('Gait is driven by travelled distance, not refresh rate, and excludes teleports',async()=>{
 const {gait}=await import('../public/locomotion.js');
 function walk(rate){
  const sample=gait();
  for(let i=0;i<rate;i++)sample(0,2*i/rate,0,1/rate,1,false);
  return sample(0,2,0,1/rate,1,false)
 }
 assert.ok(Math.abs(walk(30).swing-walk(120).swing)<.001);
 const sample=gait();sample(0,0,0,.016,1,false);
 const dash=sample(.1,0,0,.033,1,false);
 assert.ok(dash.strafe>0);assert.equal(dash.swing,0);
 const spawn=sample(22,21,0,.016,1,false);
 assert.equal(spawn.rise,0)
});
