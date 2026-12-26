// Large screens are built from parts that hand each other functions through `app` and share
// one object of what is on screen. Lint cannot see a name that no part gives, one that is
// taken before the part that gives it exists, or a shared value nobody declared.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// `late` parts are added by hand after the loop, together with the names listed beside them.
const screens=[
 {file:'pet-farm.js',state:'ui',prefix:'farm',late:{farmTaps:['screen']}},
 {file:'pet-habitat.js',state:'view',prefix:'island',late:{}},
 {file:'fish.js',state:'ui',prefix:'fish',late:{fishTank:[]}},
 {file:'island.js',state:'ui',prefix:'lobby',late:{lobbyHero:['stage','portrait3d','petLine','plaza']}},
 {file:'nest.js',state:'ui',prefix:'nest',late:{}}
];
const read=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8').replace(/^\s*\/\/.*$/gm,'');
const names=list=>list.split(',').map(name=>name.trim()).filter(Boolean);
const gives=code=>names(code.match(/\n return \{([\s\S]*?)\};\n\}\n$/)?.[1]||'');
const takes=code=>names(code.match(/\n const \{([\s\S]*?)\}=app;/)?.[1]||'');
const declared=list=>new Set([...list.replace(/\/\/.*$/gm,'').trim().matchAll(/(?:^|[,{\n])\s*([\w$]+)(?=[:,]|$)/g)].map(m=>m[1]));

for(const {file,state,prefix,late} of screens){
 const main=read(file);
 const order=names(main.match(/for\(const part of \[([^\]]+)\]\)/)[1]);
 const parts=[...order,...Object.keys(late)];
 const files=new Map([...main.matchAll(/^import \{([^}]+)\} from '\.\/([\w-]+\.js)';$/gm)]
  .flatMap(([,list,from])=>names(list).filter(name=>parts.includes(name)).map(name=>[name,read(from)])));
 const everyone=[...files,[file,main]];

 test(file+': every part takes only what earlier parts gave',()=>{
  assert.ok(order.length>=5);
  assert.equal(files.size,parts.length);
  for(const part of parts)assert.ok(part.startsWith(prefix),part);
  const known=declared(main.match(/const app=\{([\s\S]+?)\};/)[1]);
  for(const part of parts){
   for(const name of late[part]||[])known.add(name);
   for(const name of takes(files.get(part)))assert.ok(known.has(name),part+' takes '+name+' before it exists');
   for(const name of gives(files.get(part))){assert.ok(!known.has(name),name+' is given twice');known.add(name)}
  }
  for(const [part,code] of everyone)
   for(const [,name] of code.matchAll(/(?<![\w-])app\.(\w+)/g))assert.ok(known.has(name),part+' calls app.'+name+', which nothing gives')
 });

 test(file+': what is on screen is declared in one place',()=>{
  const known=declared(main.match(new RegExp('const '+state+'=\\{([\\s\\S]+?)\\n \\};'))[1]);
  for(const [part,code] of everyone)
   for(const [,name] of code.matchAll(new RegExp('(?<![\\w-])'+state+'\\.(\\w+)','g')))assert.ok(known.has(name),part+' uses '+state+'.'+name+', which '+file+' does not declare')
 })
}
