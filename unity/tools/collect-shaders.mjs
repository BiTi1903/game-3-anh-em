// Collects every program that three.js compiles while the game is played, under the name
// that public/unity-view.js gives it: node unity/tools/collect-shaders.mjs out.json
import {readFile,writeFile} from 'node:fs/promises';
import {play} from './play.mjs';
import {homeSave} from './home.mjs';

const spy=`import {programOf as unityName,countLights as unityLights,words as unityWords} from './unity-view.js';
const unityPrograms=globalThis.unityPrograms=new Map(),unityMissing=globalThis.unityMissing=new Map();
function spied(r){
 const draw=r.renderBufferDirect,render=r.render,gl=r.getContext();
 r.render=function(scene,camera){unityLights(scene);
  // Now and then all that is hidden is drawn too: rain, a dragon, a firework.
  let n=0;scene.traverse(()=>n++);if(!r.getRenderTarget()&&scene.isScene&&r.unityAll!==n&&performance.now()-(r.unityAt||0)>(globalThis.unityHaste||4000)){r.unityAll=n;r.unityAt=performance.now();const back=[];scene.traverse(o=>{if(!o.visible||o.frustumCulled){back.push([o,o.visible,o.frustumCulled]);if(!o.isLight)o.visible=true;o.frustumCulled=false}});scene.traverse(o=>{for(const m of [o.material].flat())if(m)m.forceSinglePass=true});try{render.call(this,scene,camera)}finally{for(const [o,v,f] of back){o.visible=v;o.frustumCulled=f}}}
 scene.traverse(o=>{for(const m of [o.material].flat())if(m)m.forceSinglePass=true});return render.call(this,scene,camera)};
 r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
  draw.call(this,camera,scene,geometry,material,object,group);
  if(!scene?.isScene||object.isBatchedMesh)return;
  const p=r.properties.get(material).currentProgram,key=unityName(material,object,scene);if(!p||unityPrograms.has(key))return;
  const source=[p.vertexShader,p.fragmentShader].map(s=>gl.getShaderSource(s));
  unityPrograms.set(key,{words:unityWords.get(key),type:material.type,name:material.name||object.name||'',copies:Object.keys(geometry.attributes).filter(k=>geometry.attributes[k].isInstancedBufferAttribute),source})
 };
 return r
}
`;
const change={'/render.js':[["import {timed}",spy+"import {timed}"],['return timed(r)','return timed(spied(r))']]};
const count=()=>globalThis.unityPrograms?.size||0,all=new Map();
const scenes={
 async dress(g){await g.dress();await g.calm(count)},
 // Every piece of clothing there is, on both characters.
 async clothes(g){
  await g.dress();await g.calm(count,8000);
  await g.page.evaluate(async()=>{
   const {stage}=await import('/avatar-stage.js'),{options,cleanLook,fits}=await import('/closet.js'),canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;width:120px;height:160px';document.querySelector('.mirror').append(canvas);
   const v=stage(canvas),most=Math.max(...options.map(o=>o.list.length));
   for(let i=0;i<most;i++)for(const hero of [0,1]){
    const look=cleanLook([]);for(const [s,o] of options.entries()){const n=i%o.list.length;look[o.slot??s+7]=fits(hero,o.slot??s+7,n)?n:0}
    v.dress(hero,cleanLook(look));await new Promise(done=>setTimeout(done,150))
   }
  });await g.calm(count,8000)
 },
 async nest(g){
  await g.nest();await g.calm(count);
  for(const [hour,sky,season] of [['toi','nang','xuan'],['chieu','mua','thu'],['sang','tuyet','dong'],['toi','dong','ha']]){
   await g.page.evaluate(a=>{const s=nestUI.scene;s.setAir(a,{now:true});s.flush()},{hour,sky,season});await g.calm(count,8000)
  }
 }
};
// The three thirds of all that can stand in a yard, on homes of other kinds, with a party.
for(const [i,plan] of ['longcung','thiencung','nganha'].entries())scenes['yard'+i]=async g=>{
 await g.nest();await g.calm(count,20000);
 await g.page.evaluate(async i=>{const s=nestUI.scene,{kinds}=await import('/nest-galas.js').then(m=>({kinds:Object.keys(m.galas).filter(m.paidGala)})).catch(()=>({kinds:[]}));const gala=s.gala;s.gala=()=>{};globalThis.unityHaste=600;for(const kind of kinds.filter((k,j)=>j%3===i)){gala([{here:true,kind,tint:1}]);const n=unityPrograms.size;for(let j=0;j<25&&(j<5||unityPrograms.size===n);j++)await new Promise(done=>setTimeout(done,400))}},i);await g.calm(count,8000)
};
// Friends in a home, each with a Pet and half of them in a vehicle, and every Pet of one's own.
for(const half of [0,1])scenes['friends'+half]=async g=>{
 await g.nest();await g.calm(count,8000);await g.page.keyboard.press('Escape');await g.page.setViewportSize({width:160,height:300});
 for(let round=half*4;round<half*4+4;round++)await g.page.evaluate(async round=>{
  globalThis.unityHaste=15000;
  const s=nestUI.scene,c=s.crowd,[{poseOf},{options,cleanLook,fits},{items},{canRide}]=await Promise.all(['/nest-company.js','/closet.js','/nest-data.js','/nest-play.js'].map(f=>import(f)));
  const cars=Object.keys(items).filter(canRide),was=poseOf(s.hero).p;c.settle('t');
  for(let i=0;i<4;i++){
   const n=round*4+i,hero=i%2,look=cleanLook([]),x=was[2]+(i-1.5)*1.6,z=was[4]+1.5;
   for(const [k,o] of options.entries()){const v=(n*3+k)%o.list.length,at=o.slot??k+7;look[at]=fits(hero,at,v)?v:0}
   const p=was.slice(0,6);p[2]=x;p[4]=z;c.enter({id:'f'+i,name:'Bạn '+i,hero,look:cleanLook(look),pet:[Math.floor(n*42/32),3],at:'t',p,it:null});
   if(i%2)c.move('f'+i,[3,0,x,was[3],z,0,0,0,0,1,...Array(16).fill(0),x,was[3],z+3,0,0,0,1,0,1,0],[cars[(n>>1)%cars.length],0,100,999,999,0,round%3])
  }
  s.pets([round*5+1,3]);for(const end=Date.now()+70000;Date.now()<end&&!c.list.every(q=>q.dressed&&q.shown);await new Promise(done=>setTimeout(done,200)))c.settle('t');
  await new Promise(done=>setTimeout(done,2500));if(!c.list.some(q=>q.dressed))throw Error('No friend came '+JSON.stringify(c.list))
 },round)
};
// The simplest graphics have shorter shaders.
scenes.low=async g=>{await scenes.nest(g);await scenes.yard1(g)};
scenes.lowFriends=scenes.friends0;
const nestOpen={'/nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.scene=nestScene(']],
 // Furniture goes piece by piece to Unity, so that is how it must be drawn here.
 '/nest-batch.js':[["renderer.capabilities.isWebGL2&&","false&&renderer.capabilities.isWebGL2&&"]]};
await Promise.all(Object.entries(scenes).filter(([name])=>!process.argv[3]||process.argv.slice(3).includes(name)).map(([name,run])=>play(async g=>{
 await g.open();await g.calm(count);await run(g);
 const got=await g.page.evaluate(()=>[...unityPrograms]);console.log(name,got.length);for(const [k,v] of got)all.set(k,{...v,at:all.get(k)?.at||name})
},{change:{...change,...nestOpen},...name.startsWith('low')?{save:{...homeSave(14,'nganha',2),graphics:'speed'}}:name.startsWith('yard')?{save:homeSave(14,['longcung','thiencung','nganha'][+name[4]],+name[4])}:{}})));
const old=await readFile(process.argv[2],'utf8').then(JSON.parse).catch(()=>({}));
await writeFile(process.argv[2],JSON.stringify({...old,...Object.fromEntries(all)}));
console.log('programs',all.size)
process.exit();
