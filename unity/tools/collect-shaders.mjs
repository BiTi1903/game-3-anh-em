// Collects every program that three.js compiles while the game is played, under the name
// that public/unity-view.js gives it: node unity/tools/collect-shaders.mjs out.json
import {readFile,writeFile} from 'node:fs/promises';
import {play} from './play.mjs';

const spy=`import {programOf as unityName,countLights as unityLights} from './unity-view.js';
const unityPrograms=globalThis.unityPrograms=new Map(),unityMissing=globalThis.unityMissing=new Map();
function spied(r){
 const draw=r.renderBufferDirect,render=r.render,gl=r.getContext();
 r.render=function(scene,camera){unityLights(scene);scene.traverse(o=>{for(const m of [o.material].flat())if(m)m.forceSinglePass=true});return render.call(this,scene,camera)};
 r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
  draw.call(this,camera,scene,geometry,material,object,group);
  if(!scene?.isScene||object.isBatchedMesh)return;
  const p=r.properties.get(material).currentProgram,key=unityName(material,object,scene);if(!p||unityPrograms.has(key))return;
  const source=[p.vertexShader,p.fragmentShader].map(s=>gl.getShaderSource(s));
  unityPrograms.set(key,{type:material.type,name:material.name||object.name||'',copies:Object.keys(geometry.attributes).filter(k=>geometry.attributes[k].isInstancedBufferAttribute),source})
 };
 return r
}
`;
const change={'/render.js':[["import {timed}",spy+"import {timed}"],['return timed(r)','return timed(spied(r))']]};
const count=()=>globalThis.unityPrograms?.size||0,all=new Map();
const scenes={
 async dress(g){await g.dress();await g.calm(count)},
 async nest(g){
  await g.nest();await g.calm(count);
  for(const [hour,sky,season] of [['toi','nang','xuan'],['chieu','mua','thu'],['sang','tuyet','dong'],['toi','dong','ha']]){
   await g.page.evaluate(a=>{const s=nestUI.scene;s.setAir(a,{now:true});s.flush()},{hour,sky,season});await g.calm(count,8000)
  }
 }
};
const nestOpen={'/nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.scene=nestScene(']],
 // Furniture goes piece by piece to Unity, so that is how it must be drawn here.
 '/nest-batch.js':[["renderer.capabilities.isWebGL2&&","false&&renderer.capabilities.isWebGL2&&"]]};
await Promise.all(Object.entries(scenes).filter(([name])=>!process.argv[3]||process.argv.slice(3).includes(name)).map(([name,run])=>play(async g=>{
 await g.open();await g.calm(count);await run(g);
 const got=await g.page.evaluate(()=>[...unityPrograms]);console.log(name,got.length);for(const [k,v] of got)all.set(k,{...v,at:all.get(k)?.at||name})
},{change:{...change,...nestOpen}})));
const old=await readFile(process.argv[2],'utf8').then(JSON.parse).catch(()=>({}));
await writeFile(process.argv[2],JSON.stringify({...old,...Object.fromEntries(all)}));
console.log('programs',all.size)
process.exit();
