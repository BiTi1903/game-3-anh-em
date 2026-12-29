// A long build is written as a generator. finish() runs it in one go. spread()
// gives it a few milliseconds of every frame, so that the page keeps answering
// while a scene opens. A step that yields true waits for the next frame.
export function finish(steps){
 let step;
 while(!(step=steps.next()).done);
 return step.value
}
// The steps of a part of a longer build, with `pause` after each of them.
export function* paced(steps,pause){
 let step;
 while(!(step=steps.next()).done)yield* pause();
 return step.value
}
export function spread(steps,done,failed,budget=11){
 let frame=requestAnimationFrame(run),over=false;
 function cancel(){over=true;cancelAnimationFrame(frame)}
 function run(){
  frame=requestAnimationFrame(run);
  let step;
  try{
   for(const until=performance.now()+budget;performance.now()<until;){
    step=steps.next();
    if(step.done||step.value)break
   }
  }catch(e){cancel();failed(e);return}
  if(step?.done){cancel();done(step.value)}
 }
 return {cancel,hurry(){if(!over){cancel();done(finish(steps))}}}
}
// Link every shader and send one texture per step. Left to the first drawn
// frame, both land in it and freeze the door for a third of a second. A driver
// that never reports back must not keep the player outside.
export function* prepareGpu(renderer,scene,camera,patience=()=>true){
 if(renderer.cpu)return;
 const latest=performance.now()+3000;
 let linked=!renderer.compileAsync;
 if(!linked)renderer.compileAsync(scene,camera).catch(()=>{}).then(()=>{linked=true});
 const maps=new Set();
 scene.traverse(({material})=>{if(material?.map)maps.add(material.map)});
 for(const map of maps){yield;renderer.initTexture(map)}
 while(!linked&&patience()&&performance.now()<latest)yield true
}
