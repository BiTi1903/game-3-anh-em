// The worker that keeps game files on the device, run against a fake network.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {mkdtemp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {packAssets} from '../scripts/pack-assets.mjs';

const origin='https://game.example';
const code=await readFile(new URL('../public/sw.js',import.meta.url),'utf8');
const hash=text=>createHash('sha256').update(text).digest('hex').slice(0,12);
// Cache Storage outlives the worker, so `stores` is shared between restarts.
function worker(stores,site,search=''){
 const handlers={},asked=[];
 const name=request=>new URL(request.url||request,origin).href;
 const open=async key=>{
  if(!stores.has(key))stores.set(key,new Map());
  const map=stores.get(key);
  return {match:async r=>map.get(name(r))?.clone(),put:async(r,response)=>{map.set(name(r),response)},
   delete:async r=>map.delete(name(r)),keys:async()=>[...map.keys()].map(url=>({url}))}
 };
 const caches={open,keys:async()=>[...stores.keys()],delete:async key=>stores.delete(key),match:async()=>undefined};
 const fetch=async request=>{
  const u=new URL(request.url||request,origin),path=u.pathname.slice(1);
  asked.push(path);
  if(!(path in site.files))throw new TypeError('offline');
  const response=new Response(site.files[path],{headers:{'Content-Type':'image/webp'}});
  Object.defineProperty(response,'type',{value:'basic'});
  return response
 };
 runInNewContext(code,{URL,Response,Uint8Array,Map,Set,Object,crypto:webcrypto,caches,fetch,location:{origin,search},
  self:{addEventListener:(type,run)=>{handlers[type]=run},registration:{scope:origin+'/'}}});
 return {asked,
  async get(path,{headers={},mode='no-cors'}={}){
   const waits=[];let reply;
   handlers.fetch({request:{method:'GET',url:origin+'/'+path,mode,headers:new Headers(headers)},respondWith:p=>{reply=p},waitUntil:p=>waits.push(p)});
   const response=reply&&await reply;
   await Promise.all(waits);
   return response
  },
  ask:data=>new Promise(resolve=>handlers.message({data,ports:[{postMessage:resolve}],waitUntil(){}}))
 }
}
function release(revision,files){
 const list={revision,groups:{basic:Object.entries(files).map(([path,text])=>[path,hash(text),text.length])}};
 return {files:{...files,'asset-list.json':JSON.stringify(list)}}
}
const first={'main.js':'one','art/pet.webp':'cat','art/fish.webp':'fish'};

test('A file in the list is stored once and then served without the network, also after a restart',async()=>{
 const stores=new Map(),site=release('r1',first);
 let sw=worker(stores,site);
 await sw.get('main.js?v=r1');
 assert.equal(await (await sw.get('art/pet.webp')).text(),'cat');
 sw=worker(stores,site);
 assert.equal(await (await sw.get('art/pet.webp')).text(),'cat');
 assert.equal(await (await sw.get('main.js?v=r1')).text(),'one');
 assert.deepEqual(sw.asked,[])
});

test('An update downloads only the changed file and drops the old copy',async()=>{
 const stores=new Map();
 let sw=worker(stores,release('r1',first));
 for(const path of ['main.js?v=r1','art/pet.webp','art/fish.webp'])await sw.get(path);
 sw=worker(stores,release('r2',{...first,'art/pet.webp':'new cat'}));
 assert.equal(await (await sw.get('main.js?v=r2')).text(),'one');
 assert.equal(await (await sw.get('art/pet.webp')).text(),'new cat');
 assert.equal(await (await sw.get('art/fish.webp')).text(),'fish');
 assert.deepEqual(sw.asked,['asset-list.json','art/pet.webp']);
 assert.equal(stores.get('anh3-files').size,4)
});

test('Content that does not match the list is shown but never stored',async()=>{
 const stores=new Map(),site=release('r1',first);
 site.files['art/pet.webp']='stale copy';
 const sw=worker(stores,site);
 await sw.get('main.js?v=r1');
 assert.equal(await (await sw.get('art/pet.webp')).text(),'stale copy');
 const {paths}=await sw.ask({task:'saved',version:'r1'});
 assert.deepEqual([...paths],['main.js']);
 assert.equal((await sw.ask({task:'keep',path:'art/pet.webp',version:'r1'})).ok,false)
});

test('An older page that is still open gets its code from the network, not from a newer release',async()=>{
 const stores=new Map(),site=release('r2',first);
 const sw=worker(stores,site);
 await sw.get('main.js?v=r2');sw.asked.length=0;
 await sw.get('main.js?v=r1');
 assert.equal(sw.asked.at(-1),'main.js');
 assert.equal((await sw.ask({task:'saved',version:'r2'})).revision,'r2')
});

test('A damaged file is found, dropped and replaced, and clearing keeps only the list',async()=>{
 const stores=new Map(),sw=worker(stores,release('r1',first));
 for(const path of Object.keys(first))assert.equal((await sw.ask({task:'keep',path,version:'r1'})).ok,true);
 const kept=stores.get('anh3-files'),key=[...kept.keys()].find(url=>url.includes('pet'));
 kept.set(key,new Response('damaged'));
 assert.equal((await sw.ask({task:'check',path:'art/fish.webp'})).ok,true);
 assert.equal((await sw.ask({task:'check',path:'art/pet.webp'})).ok,false);
 assert.equal((await sw.ask({task:'keep',path:'art/pet.webp',version:'r1'})).ok,true);
 assert.equal(await (await sw.get('art/pet.webp')).text(),'cat');
 await sw.ask({task:'clear'});
 // Clearing detaches the old cache. Check the new one and the worker's view.
 assert.deepEqual([...stores.get('anh3-files').keys()],[origin+'/asset-list.json']);
 assert.equal((await sw.ask({task:'saved',version:'r1'})).paths.length,0)
});

test('A stored clip answers byte ranges, and accounts, rooms and the entry page are left alone',async()=>{
 const stores=new Map(),sw=worker(stores,release('r1',{...first,'clips/lobby.mp4':'0123456789'}));
 await sw.ask({task:'keep',path:'clips/lobby.mp4',version:'r1'});
 const part=await sw.get('clips/lobby.mp4',{headers:{Range:'bytes=2-4'}});
 assert.equal(part.status,206);
 assert.equal(part.headers.get('Content-Range'),'bytes 2-4/10');
 assert.equal(await part.text(),'234');
 for(const path of ['api/profile','api/room','launch.js','art/pet.webp?x=1','dao-bi-an-3.5.1.apk'])assert.equal(await sw.get(path),undefined);
 const app=worker(stores,release('r1',first),'?app=1');
 assert.equal(await app.get('',{mode:'navigate'}),undefined)
});

test('The build lists art the game loads, sorts it into groups and leaves unused files out',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'assets-'))+'/';
 await mkdir(dir+'art/model',{recursive:true});
 await writeFile(dir+'main.js',"import './fish.js?v=r1';const cook='art/cook.webp',n=1,fruit='art/fruit-'+n+'.webp'");
 await writeFile(dir+'fish.js',"export const old=1");
 await writeFile(dir+'spare.js','');await writeFile(dir+'launch.js','');
 await writeFile(dir+'game.css','a{background:url(art/lagoon.webp)}');
 for(const name of ['cook.webp','fruit-1.webp','lagoon.webp','forgotten.webp','model/isle-0-1-full-0123456789.bin'])await writeFile(dir+'art/'+name,name);
 const {groups}=await packAssets(dir,'r1');
 const names=Object.fromEntries(Object.entries(groups).map(([id,files])=>[id,files.map(([path])=>path)]));
 assert.deepEqual(names,{basic:['game.css','main.js'],kitchen:['art/cook.webp'],garden:['art/fruit-1.webp'],reef:['art/lagoon.webp','fish.js'],pets:['art/model/isle-0-1-full-0123456789.bin']});
 assert.equal(groups.pets[0][3],1);
 assert.equal(groups.kitchen[0][1],hash('cook.webp'));
 assert.equal(JSON.parse(await readFile(dir+'asset-list.json','utf8')).revision,'r1')
});

test('A cold install gets a group in one trip, checks its content and stores each file at its usual URL',async()=>{
 const a='art/model/a.bin',b='art/model/b.bin',body='catdragon',key=hash(body),pack='bundles/'+key+'.bin';
 const site=release('r1',{[a]:'cat',[b]:'dragon'});
 const list=JSON.parse(site.files['asset-list.json']);
 list.bundles=[[key,'basic',[0,1]]];
 site.files['asset-list.json']=JSON.stringify(list);
 const stores=new Map(),sw=worker(stores,site);
 site.files[pack]='catbroken';
 const ask=()=>sw.ask({task:'bundle',version:'r1',index:0});
 assert.equal((await ask()).ok,false);
 assert.equal((await sw.ask({task:'saved',version:'r1'})).paths.length,0);
 site.files[pack]=body;
 sw.asked.length=0;
 assert.equal((await ask()).ok,true);
 assert.equal(await (await sw.get(a)).text(),'cat');
 assert.equal(await (await sw.get(b)).text(),'dragon');
 assert.deepEqual(sw.asked,[pack]);
 assert.equal((await sw.ask({task:'bundle',version:'r1',index:22})).ok,false)
});

test('Bundled Android media follows the release hash, falling back on updates and damaged files',async()=>{
 const site=release('r1',first),pet='art/pet.webp',fish='art/fish.webp',stores=new Map();
 site.files['apkdata/index.json']=JSON.stringify([[pet,hash('cat')],[fish,hash('fish')]]);
 site.files['apkdata/'+hash('cat')+'.webp']='cat';
 site.files['apkdata/'+hash('fish')+'.webp']='broken';
 const sw=worker(stores,site,'?app=1&packed=1');
 await sw.get('main.js?v=r1');
 assert.equal(await (await sw.get(pet)).text(),'cat');
 assert.ok(!sw.asked.includes(pet));
 assert.equal(await (await sw.get(fish)).text(),'fish');
 assert.ok(sw.asked.includes(fish));
 Object.assign(site.files,release('r2',{...first,[pet]:'dog'}).files);
 await sw.get('main.js?v=r2');
 assert.equal(await (await sw.get(pet)).text(),'dog');
 assert.ok(sw.asked.includes(pet))
});
