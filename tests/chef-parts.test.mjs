// The studio and a dressed character are built from parts. Each part takes tools from `kit`
// and facts from `who`, and lint cannot see a name that nothing has given yet.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8').replace(/^\s*\/\/.*$/gm,'');
const names=list=>list.split(',').map(name=>name.trim().split(/[:=]/)[0]).filter(Boolean);
const functions=file=>new Map([...read(file).matchAll(/\nexport function (\w+)\(kit[^\n]*\)\{\n([\s\S]*?)\n\}\n/g)].map(m=>[m[1],m[2]]));
const takes=(code,from)=>[...code.matchAll(new RegExp('const \\{([^}]*)\\}='+from+';','g'))].flatMap(m=>names(m[1]));
const partsOf=main=>new Map([...main.matchAll(/^import \{[^}]+\} from '\.\/((?:model|chef)-[\w-]+\.js|chef\.js)';$/gm)].flatMap(m=>[...functions(m[1])]));

const studio=read('models.js'),chef=read('chef.js');
const kit=new Set(names(studio.match(/const kit=\{([^}]+)\}/)[1]));

test('The studio hands each part only tools that exist',()=>{
 const parts=partsOf(studio);
 const order=names(studio.match(/for\(const part of \[([^\]]+)\]\)/)[1]);
 assert.ok(order.length>=5);
 for(const name of order){
  const code=name==='meshBatch'?read('mesh-batch.js').match(/export function meshBatch\([\s\S]*?\n\}\n/)[0]:parts.get(name);
  assert.ok(code,name);
  const needs=name==='meshBatch'?names(code.match(/meshBatch\(\{([^}]*)\}\)/)[1]):takes(code,'kit');
  for(const tool of needs)assert.ok(kit.has(tool),name+' takes '+tool+' before it exists');
  for(const tool of names(code.match(/\n return \{([\s\S]*?)\};?(?:\n\})?\n?$/)[1]))kit.add(tool)
 }
 for(const [,tool] of studio.matchAll(/\n kit\.(\w+)=/g))kit.add(tool);
 for(const tool of takes(studio,'kit'))assert.ok(kit.has(tool),'studio takes '+tool)
});

test('A character is dressed from facts that earlier parts gave',()=>{
 const parts=partsOf(chef);
 const who=new Set(names(chef.match(/const who=\{([^}]+)\}/)[1]));
 for(const tool of takes(chef,'kit'))assert.ok(kit.has(tool),'chef takes '+tool);
 const steps=[...chef.matchAll(/((?:chef|fine)[A-Z]\w+)\(kit,who|const \{([^}]*)\}=who;|who\.(\w+)=/g)].filter(m=>m[1]!=='chefSteps');
 const called=new Set();
 for(const [,part,taken,given] of steps){
  if(given)who.add(given);
  for(const fact of taken?names(taken):[])assert.ok(who.has(fact),'chef takes '+fact+' before it exists');
  if(!part)continue;
  const code=parts.get(part);
  assert.ok(code,part);called.add(part);
  for(const tool of takes(code,'kit'))assert.ok(kit.has(tool),part+' takes '+tool);
  for(const fact of takes(code,'who'))assert.ok(who.has(fact),part+' takes '+fact+' before it exists');
  // A part may leave its work to the one the Unity app has instead.
  for(const [,inner] of code.matchAll(/(fine[A-Z]\w+)\(kit,who/g)){
   called.add(inner);
   for(const tool of takes(parts.get(inner),'kit'))assert.ok(kit.has(tool),inner+' takes '+tool);
   for(const fact of takes(parts.get(inner),'who'))assert.ok(who.has(fact),inner+' takes '+fact+' before it exists')
  }
  for(const [,list] of code.matchAll(/Object\.assign\(who,\{([^}]+)\}/g))for(const fact of names(list))who.add(fact)
 }
 assert.deepEqual([...called].sort(),[...parts.keys()].sort())
});

test('Both heroes have a distinct Unity atlas for every browser wardrobe sheet',async()=>{
 const {sheets,wardrobeSheet}=await import('../public/wardrobe-thumbs.js');
 for(const hero of [0,1])for(const n of sheets.keys()){
  const key=hero+'-'+n;
  assert.equal(wardrobeSheet(key),'art/fitting-'+key+'.webp');
  assert.equal(wardrobeSheet(key,true),'art/fitting-app-'+key+'.webp')
 }
});
