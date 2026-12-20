import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setCount,tierOfSet,outfitSet} from '../public/outfit-sets.js';
import {fashionScene,showScenery} from '../public/fashion-scenes.js';

test('Each epic or higher set has its own lightweight scenery, including mixed outfits',async()=>{
 const names=new Set(),urls=new Set();
 for(const hero of [0,1])for(let i=0;i<setCount;i++){
  const {name,look}=outfitSet({hero,look:[]},i);
  const scene=fashionScene(look);
  if(tierOfSet(i,hero)<2){assert.equal(scene,undefined,name);continue}
  assert.ok(scene,name);
  assert.equal(fashionScene({21:look[21]}),scene);
  assert.equal(names.has(scene.name)||urls.has(scene.url),false,name);
  names.add(scene.name);urls.add(scene.url);
  const data=await readFile(new URL('../public/'+scene.url,import.meta.url));
  assert.equal(data.toString('ascii',8,12),'WEBP');
  assert.ok(data.length<65000,name)
 }
 assert.equal(urls.size,64)
});

test('Late images never replace the current outfit or the default background',async t=>{
 const pending=new Map();
 t.after(()=>{delete globalThis.Image});globalThis.Image=class{
  decode(){return new Promise(resolve=>pending.set(this.src,resolve))}
 };
 const host={isConnected:true,dataset:{},style:{setProperty(){},removeProperty(){}}};
 const first=showScenery(host,{21:21}),second=showScenery(host,{21:22});
 pending.get('art/runway-22.webp')();await second;
 pending.get('art/runway-21.webp')();await first;
 assert.equal(Number(host.dataset.scenery),22);
 const next=showScenery(host,{21:27});
 await showScenery(host,[]);
 pending.get('art/runway-27.webp')();await next;
 assert.equal(host.dataset.scenery,undefined)
});
