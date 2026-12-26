// The parts of the farm screen hand each other functions through `app`. Lint cannot see
// a name that no part gives, or one that is taken before the part that gives it exists.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8').replace(/^\s*\/\/.*$/gm,'');
const names=list=>list.split(',').map(name=>name.trim()).filter(Boolean);
const main=read('pet-farm.js');
const files=new Map([...main.matchAll(/^import \{(farm\w+)\} from '\.\/(farm-[a-z]+\.js)';$/gm)].map(([,part,file])=>[part,read(file)]));
const order=names(main.match(/for\(const part of \[([^\]]+)\]\)/)[1]);
const given=names(main.match(/const app=\{([\s\S]+?)\};/)[1].replace(/:[^,]+(\([^)]*\)=>[^)]*\)|\(\))/g,'')).map(name=>name.split(':')[0]);
const gives=code=>names(code.match(/\n return \{([\s\S]*?)\};\n\}\n$/)?.[1]||'');
const takes=code=>names(code.match(/\n const \{([\s\S]*?)\}=app;/)?.[1]||'');

test('Every part of the farm takes only what earlier parts gave',()=>{
 assert.ok(order.length>10);
 const known=new Set(given);
 for(const part of [...order,'farmTaps']){
  // The full-screen switch is made between the parts and the listener.
  if(part==='farmTaps')known.add('screen');
  for(const name of takes(files.get(part)))assert.ok(known.has(name),part+' takes '+name+' before it exists');
  for(const name of gives(files.get(part))){assert.ok(!known.has(name),name+' is given twice');known.add(name)}
 }
 for(const [part,code] of [...files,['openFarm',main]])
  for(const [,name] of code.matchAll(/(?<![\w-])app\.(\w+)/g))assert.ok(known.has(name),part+' calls app.'+name+', which nothing gives')
});

test('What is on screen is declared in one place',()=>{
 const declared=new Set([...main.match(/const ui=\{([\s\S]+?)\n \};/)[1].replace(/\/\/.*$/gm,'').matchAll(/(?:^|[,{\n])\s*(\w+)(?=[:,])/g)].map(m=>m[1]));
 for(const [part,code] of [...files,['openFarm',main]])
  for(const [,name] of code.matchAll(/(?<![\w-])ui\.(\w+)/g))assert.ok(declared.has(name),part+' uses ui.'+name+', which openFarm does not declare')
});
