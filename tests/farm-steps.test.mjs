// The farm rules are split over several files. Every action must have one owner, and the
// files must not import each other in a circle: a live number would be read before it exists.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gardenSteps} from '../public/farm-step-garden.js';
import {storeSteps} from '../public/farm-step-store.js';
import {petSteps} from '../public/farm-step-pets.js';
import {islandSteps} from '../public/farm-step-isles.js';
import {tend,gardenState} from '../public/farm.js';

test('Every farm action has exactly one owner',()=>{
 const all=[gardenSteps,storeSteps,petSteps,islandSteps].flatMap(Object.keys);
 assert.ok(all.length>60);
 assert.equal(new Set(all).size,all.length)
});

test('An action name that is not a farm action changes nothing',()=>{
 for(const action of ['constructor','toString','__proto__','hasOwnProperty','nope','']){
  const user={farm:gardenState({harvests:9,nursery:2,hatched:[1]})},before=JSON.stringify(user);
  assert.equal(tend(user,1,action,0,0),false,action);
  assert.equal(JSON.stringify(user),before)
 }
});

test('The rule files never import each other in a circle',()=>{
 const seen=new Map();
 function visit(file,path){
  if(seen.get(file)==='open')assert.fail([...path,file].join(' > '));
  if(seen.has(file))return;
  seen.set(file,'open');
  const code=readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
  for(const [,next] of code.matchAll(/^(?:import|export)\b[^;]*? from '\.\/([\w-]+\.js)';/gm))visit(next,[...path,file]);
  seen.set(file,'done')
 }
 visit('farm.js',[]);
 assert.ok(seen.has('farm-step-isles.js'))
});
