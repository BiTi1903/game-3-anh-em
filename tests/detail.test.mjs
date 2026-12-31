import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aquarium,level,care,species} from '../public/aquarium.js';
import {preset,deviceFields,automaticQuality,frameRates,paceOf,setPicture} from '../public/preferences.js';
import {brilliantCut} from '../public/gem-cut.js';
import {studio} from '../public/models.js';
import {Group,Vector3} from '../public/three.module.min.js';
import {missionTarget} from '../public/mission-panel.js';
import {relay} from '../worker/kitchen-live.js';

test('Graphics default follows hardware with per-device overrides',()=>{
 assert.ok(deviceFields.includes('graphics'));
 const fast={hardwareConcurrency:8,deviceMemory:8};
 assert.equal(preset('auto',fast),'detail');
 for(const d of [{deviceMemory:2},{deviceMemory:4,hardwareConcurrency:4},{hardwareConcurrency:2}]){
  assert.equal(preset('auto',{...fast,...d}),'speed');
  assert.equal(preset('detail',d),'detail')
 }
 assert.equal(preset('speed',fast),'speed');
 // Chromium reports 4 for a phone with 6 GB.
 assert.equal(preset('auto',{...fast,deviceMemory:4}),'balanced');
 assert.equal(preset('auto',{...fast,connection:{saveData:true}}),'balanced');
 assert.equal(preset('balanced',{deviceMemory:2}),'balanced');
 // Safari on iPhone: 4 cores whatever the chip, and no deviceMemory.
 assert.equal(preset('auto',{hardwareConcurrency:4}),'detail');
 assert.equal(preset('auto',{hardwareConcurrency:4,deviceMemory:8}),'balanced')
});

test('Auto ignores isolated spikes and background tabs, then backs off on sustained stalls',()=>{
 const q=automaticQuality(),device={hardwareConcurrency:8,deviceMemory:8};
 for(let i=0;i<60;i++)assert.equal(q.sample('auto',i%2?120:32),false);
 for(let i=0;i<30;i++)assert.equal(q.sample('detail',110),false);
 for(let i=0;i<30;i++)assert.equal(q.sample('auto',2000),false);
 assert.equal(q.resolve('auto',device),'detail');
 for(let i=0;i<14;i++)q.sample('auto',100);
 // One level at a time, and the frames of the change itself do not count.
 assert.equal(q.resolve('auto',device),'balanced');
 for(let i=0;i<90;i++)assert.equal(q.sample('auto',100),false);
 for(let i=0;i<14;i++)q.sample('auto',100);
 assert.equal(q.resolve('auto',device),'speed');
 assert.equal(q.resolve('detail',device),'detail');
 assert.equal(automaticQuality().sample('auto',0,true),true);
 // The next visit on the same device starts low, for two weeks.
 const kept=new Map(),before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v))}});
 try{
  const first=automaticQuality();
  for(let i=0;i<14;i++)first.sample('auto',100);
  assert.equal(automaticQuality().resolve('auto',device),'balanced');
  assert.equal(automaticQuality().resolve('detail',device),'detail');
  // A device held back before there were three levels stays at the lowest.
  kept.delete('anh3.slowLevel');assert.equal(automaticQuality().resolve('auto',device),'speed');
  kept.set('anh3.slowUntil',String(Date.now()-1));
  assert.equal(automaticQuality().resolve('auto',device),'detail')
 }finally{
  if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage
 }
});

test('Each level has its pace, and shadows and edges follow it unless the player says otherwise',async()=>{
 const {highRefreshCap,shadowLevel,fineness,pictureLook}=await import('../public/render.js'),before=globalThis.document,body={dataset:{}};
 globalThis.document={body,createElement:()=>({getContext:()=>({RENDERER:1,getExtension:()=>null,getParameter:()=>'Adreno 740'})})};
 try{
  const seen=['speed','balanced','detail'].map(mode=>{setPicture({},mode);return [highRefreshCap(),shadowLevel(),fineness()]});
  assert.deepEqual(seen,[[30,1,1],[60,2,1],[90,3,1]]);assert.deepEqual(Object.values(frameRates),[30,60,90]);
  // The Unity app has a screen of 60 or 120, so 90 would stutter there.
  assert.deepEqual(['speed','balanced','detail'].map(paceOf),[30,60,90]);globalThis.anh3Unity={};try{assert.deepEqual(['speed','balanced','detail'].map(paceOf),[30,60,60])}finally{delete globalThis.anh3Unity}
  const plain=pictureLook();
  setPicture({shadows:'off',edges:'high'},'detail');assert.equal(shadowLevel(),0);assert.ok(fineness()>1);assert.notEqual(pictureLook(),plain);
  setPicture({shadows:'high',edges:'off'},'speed');assert.equal(shadowLevel(),3);assert.equal(fineness(),1);assert.equal(highRefreshCap(),30);
  setPicture({shadows:'x',edges:7},'speed');assert.deepEqual({...body.dataset},{graphics:'speed',shadows:'auto',edges:'auto'})
 }finally{globalThis.document=before}
});

test('Care, growth, water quality and adoption survive a reload without duplicate pearls',()=>{
 const tank=aquarium();
 const before=JSON.stringify(tank);
 assert.equal(care(tank,'adopt',1),false);
 assert.equal(JSON.stringify(tank),before);
 // A fry eats every five minutes. From level 2 it waits half of a pellet's hour.
 let at=300000;
 for(let n=1;n<=5;n++){
  const gap=n<3?300000:1800000;
  assert.equal(care(tank,'feed',0,at),true);
  assert.equal(care(tank,'feed',0,at+gap-1),false);
  at+=gap
 }
 assert.equal(care(tank,'feed',0,at),false);
 assert.equal(level(tank.fish[0]),2);
 assert.equal(care(tank,'clean'),true);
 assert.equal(care(tank,'adopt',1),true);
 const after=tank.pearls;
 assert.equal(care(tank,'adopt',1),false);
 assert.equal(tank.pearls,after);
 assert.deepEqual(aquarium(JSON.parse(JSON.stringify(tank))),tank);
 const fix=aquarium({pearls:-5,fish:[{id:1},{id:1},{id:species.length}]});
 assert.deepEqual(fix.fish.map(f=>f.id),[0,1]);assert.equal(fix.pearls,0)
});

test('Facets face outwards before and after baking a mirrored left-side accessory',()=>{
 const s=studio(),root=new Group();
 const gem=s.mesh(root,brilliantCut(),0x38bbff,0,0,0);
 gem.scale.x=-1;
 const check=g=>{
  const pos=g.getAttribute('position'),a=new Vector3(),b=new Vector3(),c=new Vector3();
  const read=(v,k)=>v.fromBufferAttribute(pos,g.index?g.index.getX(k):k);
  for(let i=0;i<(g.index||pos).count;i+=3){
   read(a,i);read(b,i+1);read(c,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).dot(a)>0)
  }
 };
 check(gem.geometry);s.batch(root);check(root.children[0].geometry);
 s.dispose(root)
});

test('A completed upgrade path points to combat and the other tasks open the right game',()=>{
 assert.equal(missionTarget('upgrade',{}),'guns');
 assert.equal(missionTarget('upgrade',{master:true}),'map');
 assert.equal(missionTarget('gardens',{}),'maze');
 assert.equal(missionTarget('serve',{}),'kitchen')
});

test('Kitchen sockets relay coordinates only, invalidate after an action and revoke stale seats',async()=>{
 const messages=[];
 let closed=false;
 const source={serializeAttachment(){},close(){closed=true}};
 const peer={readyState:1,send:s=>messages.push(JSON.parse(s))};
 const ctx={getWebSockets:()=>[source,peer]};
 const db={prepare:()=>({bind:()=>({first:()=>({p0:null})})})};
 const meta={id:0,visit:'old',checked:Date.now()};
 await relay(ctx,db,source,meta,'[1000,1,2]');
 await relay(ctx,db,source,meta,'[1,2,3]');
 await relay(ctx,db,source,meta,'change');
 assert.deepEqual(messages,[{id:0,at:[1,2,3]},{refresh:true}]);
 meta.checked=meta.last=0;
 await relay(ctx,db,source,meta,'[3,2,1]');
 assert.ok(closed);assert.equal(messages.length,2)
});

test('A scene with two-layer shapes is cleared to the end, so that one press leaves the home',async()=>{
 const T=await import('../public/three.module.min.js'),{twice}=await import('../public/nest-nebula.js');
 const S=studio({compact:true}),root=new T.Group(),gone=[],coat=name=>{const m=new T.MeshBasicMaterial();m.addEventListener('dispose',()=>gone.push(name));return m};
 root.add(new T.Mesh(twice(new T.BoxGeometry()),[coat('near'),coat('far')]),new T.Mesh(new T.BoxGeometry(),coat('plain')));
 S.dispose(root);assert.deepEqual(gone,['near','far','plain']);assert.equal(root.children.length,0)
});
