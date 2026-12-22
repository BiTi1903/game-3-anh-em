import test from 'node:test';
import assert from 'node:assert/strict';

// A page with only what calm.js and frame-budget.js listen to.
const heard=new Map();
globalThis.document={hidden:false,addEventListener:(type,run)=>heard.set(type,run),querySelector:()=>null};
let now=10000;
globalThis.performance={now:()=>now};
const timers=[];
globalThis.setTimeout=(run,ms=0)=>{const job={run,at:now+ms};timers.push(job);return job};
globalThis.clearTimeout=job=>{const n=timers.indexOf(job);if(n>=0)timers.splice(n,1)};
const pass=(ms,each=()=>{})=>{
 for(const end=now+ms;now<end;){
  now+=50;each();
  for(const job of timers.filter(job=>job.at<=now)){clearTimeout(job);job.run()}
 }
};
const fire=(type,pointerId=1)=>heard.get(type)({type,pointerId});
const {calm,arrive,stumble,interacting,whenCalm}=await import('../public/calm.js');
const {frameBudget}=await import('../public/frame-budget.js');

test('background work waits for fingers, new scenes and late frames',()=>{
 pass(3000);assert.ok(calm());
 fire('pointerdown');assert.ok(interacting());
 pass(5000);assert.ok(!calm(),'a finger that rests on the stick still plays');
 fire('pointerup');assert.ok(!calm());pass(700);assert.ok(calm());
 arrive();assert.ok(!calm());pass(1400);assert.ok(!calm());pass(200);assert.ok(calm());
 stumble();assert.ok(!calm());pass(1100);assert.ok(calm())
});

test('a job runs once, can be dropped, and a slow phone still gets its turn',()=>{
 let runs=0;
 whenCalm(()=>runs++);pass(2000);assert.equal(runs,1);
 const drop=whenCalm(()=>runs++);drop();pass(2000);assert.equal(runs,1);
 whenCalm(()=>runs++);
 pass(11000,stumble);assert.equal(runs,1);
 pass(3000,stumble);assert.equal(runs,2);
 whenCalm(()=>runs++);
 pass(20000,()=>fire('keydown'));assert.equal(runs,2,'never while the player is busy')
});

test('coming back to the lobby starts smooth, whatever the closed screen did',()=>{
 const pace=frameBudget({floor:.625});
 const run=(n,dt)=>{for(let i=0;i<n;i++)pace.due(now+=dt)};
 run(400,1000/60);
 assert.equal(pace.scale,1);
 run(60,120);
 assert.equal(pace.fps,30);assert.ok(pace.scale<=.625);
 pace.restart(now);
 assert.equal(pace.fps,60);assert.equal(pace.scale,1);
 run(9,120);
 assert.equal(pace.fps,60,'frames lost while the other screen closes are not judged');
 assert.equal(pace.scale,1);
 run(60,1000/30);
 assert.ok(pace.scale<1,'a device that is really slow still steps down')
});
