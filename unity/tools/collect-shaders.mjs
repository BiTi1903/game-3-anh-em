// Collects every program that three.js compiles while the game is played, under the name
// that public/unity-view.js gives it: node unity/tools/collect-shaders.mjs out.json
import {readFile,writeFile} from 'node:fs/promises';
import {play} from './play.mjs';
import {homeSave} from './home.mjs';

const spy=`globalThis.anh3Chef=true;import {programOf as unityName,countLights as unityLights,words as unityWords} from './unity-view.js';
const unityPrograms=globalThis.unityPrograms=new Map(),unityMissing=globalThis.unityMissing=new Map();
function spied(r){
 const draw=r.renderBufferDirect,render=r.render,gl=r.getContext();
 r.render=function(scene,camera){unityLights(scene);
  // Now and then all that is hidden is drawn too: rain, a dragon, a firework.
  let n=0;scene.traverse(()=>n++);if(!r.getRenderTarget()&&scene.isScene&&r.unityAll!==n&&performance.now()-(r.unityAt||0)>(globalThis.unityHaste||4000)){r.unityAll=n;r.unityAt=performance.now();const back=[];scene.traverse(o=>{if(!o.visible||o.frustumCulled){back.push([o,o.visible,o.frustumCulled]);if(!o.isLight)o.visible=true;o.frustumCulled=false}});scene.traverse(o=>{for(const m of [o.material].flat())if(m)m.forceSinglePass=true});try{render.call(this,scene,camera)}finally{for(const [o,v,f] of back){o.visible=v;o.frustumCulled=f}}}
 scene.traverse(o=>{for(const m of [o.material].flat())if(m)m.forceSinglePass=true});return render.call(this,scene,camera)};
 r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
  draw.call(this,camera,scene,geometry,material,object,group);
  if(!scene?.isScene)return;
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
 await g.nest();await g.calm(count,8000);
 // Escape also leaves the house if the upgrade offer has not opened yet.
 await g.page.evaluate(()=>{
  const ui=globalThis.nestUI;
  if(!ui?.scene?.crowd)throw Error('Friends need an active home');
  if(ui.sheetName==='rise')document.querySelector('.nsVeil:not([hidden]) .nsSheet [data-do="shut"]')?.click()
 });
 await g.page.setViewportSize({width:160,height:300});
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
// Every island of the pets at every rank, with every pet at several ages, and the outing of the day.
for(const area of [0,1,2,3])scenes['isle'+area]=async g=>{
 await g.page.evaluate(async area=>{
  globalThis.unityHaste=700;
  const [{habitatScene},{studio}]=await Promise.all(['/pet-habitat.js','/models.js'].map(f=>import(f))),room=document.createElement('div');
  room.style.cssText='position:fixed;inset:0;z-index:99999';document.body.append(room);
  const world=habitatScene({graphics:document.body.dataset.graphics}),calm=async most=>{let was=-1,same=0;for(const end=Date.now()+most;Date.now()<end&&same<5;await new Promise(done=>setTimeout(done,400))){const n=unityPrograms.size;same=n===was?same+1:0;was=n}};
  for(let rank=1;rank<6;rank++){
   const host=document.createElement('div'),pets=Array.from({length:9},(_,i)=>1+(area*11+(rank-1)*9+i)%42);host.style.cssText='position:absolute;inset:0';host.dataset.land=area;host.dataset.rank=rank;
   host.innerHTML=pets.map((id,i)=>`<button class="wanderer" type="button" data-index="${id}" data-grade="${[0,3,6,8,10][(i+rank)%5]}" data-mastery="${i%4}" data-kin="${i%3}"></button>`).join('');
   globalThis.isleBusy=true;room.replaceChildren(host);world.show(host,pets[4],false,[],true);
   // The island, its spells and the joints of its pets arrive one after another.
   for(const end=Date.now()+90000;Date.now()<end&&isleBusy;)await new Promise(done=>setTimeout(done,200));await new Promise(done=>setTimeout(done,2500));await calm(25000);
   for(const id of [pets[0],pets[8]]){world.select(id,true);world.react(id,'feed');await calm(5000)}
   if(globalThis.unityPeek)await unityPeek('isle'+area+rank);if(rank===2||rank===5){const area=+host.dataset.land;world.outing({area,day:20260+rank,finished(){},cancel(){}});await calm(8000);world.outing(null)}
  }
 },area)
};
// The aquarium: every fish at every age, every region, light and ornament.
for(const part of [0,1])scenes['sea'+part]=async g=>{
 await g.page.evaluate(async part=>{
  globalThis.unityHaste=700;
  const [{reefScene},{aquarium,species,furniture},{sceneSurface}]=await Promise.all(['/reef.js','/aquarium.js','/scene-surface.js'].map(f=>import(f)));
  const calm=async most=>{let was=-1,same=0;for(const end=Date.now()+most;Date.now()<end&&same<5;await new Promise(done=>setTimeout(done,400))){const n=unityPrograms.size;same=n===was?same+1:0;was=n}};
  for(let round=part*3;round<part*3+3;round++){
   const room=document.createElement('div'),place=document.createElement('canvas');room.style.cssText='position:fixed;inset:0;z-index:99999';place.style.cssText='width:100%;height:100%';room.append(place);document.body.append(room);
   const surface=sceneSurface(place),tank=aquarium({version:2,rank:4,fish:species.map((_,id)=>id).filter(id=>id%3===round%3).map((id,key)=>({key,id,meals:[0,5,15,40][(key+round)%4],fed:Date.now(),form:(key+round)%2,mark:(key+round)%3,rare:(key+round)%2})),region:round%5,theme:round%3});
   tank.region=round%5;tank.theme=round%3;tank.decor=Array.from({length:12},(_,i)=>({type:(i+round)%furniture.length,rank:1+i%3,x:-.9+i*.16,z:i%3-1}));
   let world;try{world=reefScene(surface.canvas,tank,{graphics:document.body.dataset.graphics,readOnly:true,selected:()=>tank.fish[0].key,placing:()=>false,paused:()=>false,watching:()=>true,hud(){},select(){},zoom(){},eaten(){},blocked(){},cinema:()=>false},surface)}catch(x){console.error(x);throw x}
   await calm(25000);for(const f of tank.fish.slice(0,6)){world.select(f.key);await calm(2500)}
   if(globalThis.unityPeek)await unityPeek('sea'+round);world.stop?.();room.remove()
  }
 },part)
};
// The four halls of fame, held upright and sideways, and people with all there is to hold in a photo.
scenes.fame=async g=>{
 await g.page.evaluate(async()=>{
  const [{fameScene},{themes},{options,cleanLook,fits}]=await Promise.all(['/fame-scene.js','/fame-themes.js','/closet.js'].map(f=>import(f)));globalThis.unityHaste=700;let n=0;
  const dressed=hero=>{const look=cleanLook([]);n++;for(const [k,o] of options.entries()){const at=o.slot??k+7,v=(n*3+k)%o.list.length;look[at]=fits(hero,at,v)?v:0}return {hero,look:cleanLook(look)}};
  for(const box of ['412px;height:892px','892px;height:412px']){
   const room=document.createElement('canvas');room.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:'+box;document.body.append(room);const hall=fameScene(room);
   for(const key of Object.keys(themes)){await hall.open(key,[dressed(0),dressed(1),key==='nest'?null:dressed(0)]);await new Promise(done=>setTimeout(done,6000));if(globalThis.unityPeek)await unityPeek('fame-'+key+'-'+box.slice(0,3));hall.focus(0);await new Promise(done=>setTimeout(done,1500))}
   hall.stop();room.remove()
  }
 })
};
scenes.shots=async g=>{
 await g.page.evaluate(async()=>{
  const [{boothArt},{options,cleanLook,fits}]=await Promise.all(['/booth-art.js','/closet.js'].map(f=>import(f))),art=boothArt(),paper=document.createElement('canvas');paper.width=400;paper.height=300;paper.style.cssText='position:fixed;left:0;top:0;z-index:99999';document.body.append(paper);
  const props=[null,'flower','gift','balloon',...['pizza','cake','drink','burger','noodle','salad'].map(kind=>({kind,size:30,crust:1,sauce:1,toppings:[1,2],parts:null}))];
  for(let n=0;n<16;n++){
   const people=[0,1,2,3].map(i=>{const hero=(i+n)%2,look=cleanLook([]);for(const [k,o] of options.entries()){const at=o.slot??k+7,v=(n*4+i+k)%o.list.length;look[at]=fits(hero,at,v)?v:0}return {id:i,hero,name:'Bạn '+i,look:cleanLook(look),dish:props[(n*4+i)%props.length]}});
   try{art.render(paper,people,{bg:n%5,filter:0,pitch:5,zoom:100,yaw:0,names:true,stickers:[]},n)}catch(x){throw Error("shots "+n+" "+x.stack)}
   if(n===1&&globalThis.unityPeek)await unityPeek('shots');await new Promise(done=>setTimeout(done,300))
  }
 })
};
// The garden of Đảo Mây, which only the app draws in 3D.
scenes.garden=async g=>{
 await g.page.evaluate(async()=>{
  globalThis.unityHaste=700;const {gardenWorld}=await import('/garden-world.js'),room=document.createElement('div');room.style.cssText='position:fixed;inset:0;z-index:99999';
  room.innerHTML='<div class="grove" style="position:absolute;inset:0;overflow:auto">'+[4,3,2,1,0].map(n=>'<section class="cloudRow" style="display:flex;height:240px">'+[0,1,2].map(k=>'<button data-farm="plot" data-index="'+(n*3+k)+'" style="flex:1"></button>').join('')+'</section>').join('')+'</div>';document.body.append(room);
  const plots=Array.from({length:15},(_,i)=>({crop:i,ready:i%2?1:Date.now()+4e6,start:0})),world=gardenWorld(room,()=>({plots,pots:{},harvests:9000,expanded:[]}),()=>{});world.mount();
  let was=-1,same=0;for(const end=Date.now()+90000;Date.now()<end&&(same<5||!world.settled);await new Promise(done=>setTimeout(done,400))){const n=unityPrograms.size;same=n===was?same+1:0;was=n}
  if(globalThis.unityPeek)await unityPeek('garden');world.dispose();room.remove()
 })
};
scenes.lowGarden=scenes.garden;
// The living sea under the map of the pet islands.
scenes.map=async g=>{
 await g.page.evaluate(async()=>{
  const {mapSea}=await import('/cloud-map-sea.js'),room=document.createElement('div');room.className='skyChart';room.style.cssText='position:fixed;inset:0;z-index:99999';
  room.innerHTML=[0,1,2,3].map(i=>`<button class="isle" data-index="${i}" data-land="${i}" data-rank="${i+2}" style="position:absolute;width:160px;height:160px;left:${i%2?74:26}%;top:${i<2?28:70}%"></button>`).join('');
  document.body.append(room);const sea=mapSea();sea.show(room);await new Promise(done=>setTimeout(done,5000));if(globalThis.unityPeek)await unityPeek('map');sea.close();room.remove()
 });await g.calm(count,5000)
};
scenes.lowIsles=async g=>{await scenes.isle0(g);await scenes.isle3(g)};
scenes.lowSea=async g=>{await scenes.sea0(g)};
scenes.lowFame=async g=>{await scenes.fame(g);await scenes.shots(g)};
// The simplest graphics have shorter shaders.
scenes.low=async g=>{await scenes.nest(g);await scenes.yard1(g)};
scenes.lowFriends=scenes.friends0;
// Unity draws the ground of an island with everything else, not as a picture behind the pets.
// A machine without a graphics chip never has the time for a pet with joints, which this waits for.
const pageOpen={'/island-paint.js':[['if(!view.bakeLand&&view.scale<1)','if(false)'],['&&performance.now()-now<9',''],['if(!waiting&&!pending.length&&!interacting()){','globalThis.isleBusy=!!(waiting||pending.length||jointless||!view.effects&&+view.host.dataset.rank>1);if(!waiting&&!pending.length&&!interacting()){']],'/pet-habitat.js':[['const bake=!renderer.isUnity&&(','const bake=false&&(']],'/nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.scene=nestScene(']]};
await Promise.all(Object.entries(scenes).filter(([name])=>!process.argv[3]||process.argv.slice(3).includes(name)).map(([name,run])=>play(async g=>{
 if(process.env.PEEK)await g.page.exposeFunction('unityPeek',n=>g.page.screenshot({path:process.env.PEEK+'/'+n+'.png'}).then(()=>{}));
 await g.open();await g.calm(count);await run(g);
 const got=await g.page.evaluate(()=>[...unityPrograms]);console.log(name,got.length);for(const [k,v] of got)all.set(k,{...v,at:all.get(k)?.at||name})
},{change:{...change,...pageOpen},...name.startsWith('low')?{save:{...homeSave(14,'nganha',2),graphics:'speed'}}:name.startsWith('yard')?{save:homeSave(14,['longcung','thiencung','nganha'][+name[4]],+name[4])}:{}})));
const old=await readFile(process.argv[2],'utf8').then(JSON.parse).catch(()=>({}));
await writeFile(process.argv[2],JSON.stringify({...old,...Object.fromEntries(all)}));
console.log('programs',all.size)
process.exit();
