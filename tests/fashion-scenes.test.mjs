import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {setCount,tierOfSet,outfitSet} from '../public/outfit-sets.js';
import {fashionScene,showScenery} from '../public/fashion-scenes.js';
import {looks} from '../public/hall-looks.js';

test('Every complete outfit has a theme, signature art is unique, and no unused scenes ship',async()=>{
 const names=new Set(),urls=new Set();
 for(const hero of [0,1])for(let i=0;i<setCount;i++){
  const {name,look}=outfitSet({hero,look:[]},i);
  const scene=fashionScene(look);
  const signature=[0,5,41,42,43,44,45].includes(i);
  if(signature)assert.equal(tierOfSet(i,hero),i>=43?5:4);
  assert.ok(scene,name);
  assert.equal(fashionScene({21:look[21]}),undefined);
  const altHair=look.slice();altHair[7]=0;
  assert.equal(fashionScene(altHair)?.id,scene.id);
  for(const part of [23,24,28,43]){
   const partial=look.slice();partial[part]=0;
   assert.equal(fashionScene(partial),undefined)
  }
  if(signature)assert.equal(names.has(scene.name)||urls.has(scene.url),false,name);
  else assert.equal(scene.rank,0);
  names.add(scene.name);urls.add(scene.url);
  const data=await readFile(new URL('../public/'+scene.url,import.meta.url));
  assert.equal(data.subarray(0,4).toString(),'RIFF',name);
  assert.ok(data.length<250000,name)
 }
 const files=await readdir(new URL('../public/art/',import.meta.url));
 assert.deepEqual(files.filter(f=>f.startsWith('runway-')).map(f=>'art/'+f).sort(),[...urls].sort());
 assert.equal(urls.size,21);
 // Behind every picture stands the same hall in 3D, with its light and its sky.
 const ids=[...urls].map(url=>url.slice(11,-5)).sort();
 assert.deepEqual(files.filter(f=>f.startsWith('hall-')).map(f=>f.slice(5,-4)).sort(),ids);
 assert.deepEqual(Object.keys(looks).sort(),ids)
});

test('Late images never replace the current outfit or the default background',async t=>{
 const pending=new Map();
 t.after(()=>{delete globalThis.Image});globalThis.Image=class{
  decode(){return new Promise(resolve=>pending.set(this.src,resolve))}
 };
 const host={isConnected:true,dataset:{},style:{setProperty(){},removeProperty(){}}};
 const look=(hero,id)=>outfitSet({hero,look:[]},id).look;
 const first=showScenery(host,look(0,0)),second=showScenery(host,look(1,0));
 pending.get('art/runway-22.webp')();await second;
 pending.get('art/runway-21.webp')();await first;
 assert.equal(Number(host.dataset.scenery),22);
 const next=showScenery(host,look(0,5));
 await showScenery(host,[]);
 pending.get('art/runway-39.webp')();await next;
 assert.equal(host.dataset.scenery,undefined)
});
