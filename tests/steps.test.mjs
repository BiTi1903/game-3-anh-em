import test from 'node:test';
import assert from 'node:assert/strict';

let now=0,frames=[];
globalThis.performance={now:()=>now};
globalThis.requestAnimationFrame=run=>{frames.push(run);return run};
globalThis.cancelAnimationFrame=run=>{frames=frames.filter(other=>other!==run)};
const frame=()=>{const due=frames;frames=[];for(const run of due)run(now)};
const {finish,spread,prepareGpu}=await import('../public/steps.js');

test('a build is spread over frames and stops when it is dropped',()=>{
 const built=[];
 function* build(){for(let i=0;i<6;i++){built.push(i);now+=5;yield}return 'ready'}
 let result;
 spread(build(),value=>{result=value},assert.fail);
 frame();assert.equal(built.length,3,'eleven milliseconds, then the page gets its turn');
 frame();frame();assert.equal(result,'ready');assert.equal(frames.length,0);
 const dropped=spread(build(),assert.fail,assert.fail);
 frame();dropped.cancel();frame();assert.equal(built.length,9);
 assert.equal(finish(build()),'ready')
});

test('waiting, failing and hurrying',()=>{
 let turns=0,failure;
 function* waits(){while(turns<3){turns++;yield true}}
 let done=false;
 spread(waits(),()=>{done=true},assert.fail);
 frame();assert.equal(turns,1,'one look per frame');
 frame();frame();frame();assert.ok(done);
 spread((function*(){yield;throw Error('no')})(),assert.fail,e=>{failure=e});
 frame();assert.equal(failure.message,'no');assert.equal(frames.length,0);
 let count=0;
 const job=spread((function*(){yield true;yield true;return 1})(),()=>count++,assert.fail);
 job.hurry();job.hurry();frame();assert.equal(count,1)
});

test('a driver that never links its shaders does not keep the door shut',()=>{
 const sent=[],maps=[{},{}];
 const scene={traverse:visit=>[{material:{map:maps[0]}},{material:{map:maps[1]}},{material:{map:maps[0]}},{}].forEach(visit)};
 const renderer={compileAsync:()=>new Promise(()=>{}),initTexture:map=>sent.push(map)};
 let opened=false;
 spread(prepareGpu(renderer,scene,{}),()=>{opened=true},assert.fail);
 frame();assert.deepEqual(sent,maps);
 for(let i=0;i<20;i++){now+=100;frame()}
 assert.ok(!opened);
 for(let i=0;i<12;i++){now+=100;frame()}
 assert.ok(opened)
});
