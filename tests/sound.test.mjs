import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {clips,bankFile} from '../public/clips.js';
import {petVoice} from '../public/pet-voices.js';
import {traits} from '../public/pet-traits.js';
import {effect} from '../public/effects.js';

function capture(useBank){
 const events=[];
 const log=name=>(...args)=>{events.push([name,...args])};
 return {events,kit:{
  call:log('call'),note:log('note'),noise:log('noise'),
  sample:(id,...args)=>{
   assert.ok(clips[id],id);
   if(useBank)log(id)(...args);
   return useBank
  }
 }}
}
test('Shipped sound clips have non-overlapping ranges, space between cuts and a versioned path',async()=>{
 const bank=await readFile(new URL('../public/'+bankFile,import.meta.url));
 assert.ok(bankFile.includes(createHash('sha256').update(bank).digest('hex').slice(0,10)));
 assert.ok(bank.length<300000);
 let end=-1;
 for(const [start,duration] of Object.values(clips)){
  assert.ok(start-end>.09&&duration>0);
  end=start+duration
 }
 // 80 kbps, including padding between excerpts
 assert.ok(Math.abs(bank.length/10000-end)<.25)
});
test('All pet stages retain a distinct voice and care/evolution gestures without the bank',()=>{
 for(const bank of [false,true])for(let id=1;id<traits.length;id++){
  const {start,peak}=traits[id];
  const render=(key,level)=>{
   const {kit,events}=capture(bank);petVoice(kit,id,key,level);
   assert.ok(events.some(([kind])=>kind==='call'||bank&&clips[kind]));
   return JSON.stringify(events)
  };
  const actions=['hatch','pet','bath','brush','play','level','feed','evolve','awaken','trip','home'];
  assert.equal(new Set(actions.map(k=>render(k,1))).size,actions.length);
  assert.equal(new Set([1,start,peak,10,11].map(level=>render('greet',level))).size,5)
 }
});
test('Taps, actions, impacts, clothing and purchases work during loading and after decode',()=>{
 for(const key of ['touch','tryClothes','tryJewel','setPreview','buy','water','sow','harvest','pan:pour','pan:cut','pan:bake','fire','blast','bloomBurst','punch','cardDrop','cue','stone','fishFeed','fishEvolve']){
  for(const bank of [false,true]){
   const {kit,events}=capture(bank);
   effect(kit,key,.7);
   assert.ok(events.length,key);
   if(bank)assert.ok(events.some(([name])=>clips[name]),key)
  }
 }
});

test('Real calls play once without an oscillator doubling the recording',()=>{
 for(const [id,clip] of [[2,'meow'],[3,'bunny'],[7,'fox'],[10,'tiger'],[11,'lion'],[16,'deer'],[17,'whale'],[19,'horse'],[27,'peacock']]){
  const {events,kit}=capture(true);
  petVoice(kit,id,'greet',1);
  assert.deepEqual(events.map(e=>e[0]),[clip])
 }
 const {events,kit}=capture(true);
 petVoice(kit,2,'pet',4);
 assert.equal(events[0][0],'purr')
});
test('Button pitch and clip are stable across tabs, indices and loading states',()=>{
 for(const bank of [true,false]){
  const cue=(key,value)=>{const {kit,events}=capture(bank);effect(kit,key,value);return events};
  assert.deepEqual(cue('tab',1),cue('category',12));
  assert.deepEqual(cue('back'),cue('cancel'));
  assert.deepEqual(cue('soundOn'),cue('switch'));
  assert.notDeepEqual(cue('tab'),cue('back'));
  assert.notDeepEqual(cue('switch'),cue('touch'))
 }
});
