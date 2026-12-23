import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {petVoice} from '../public/pet-voices.js';
import {traits} from '../public/pet-traits.js';
import {effect} from '../public/effects.js';

function capture(){
 const events=[];
 const log=name=>(...args)=>events.push([name,...args]);
 return {events,kit:{call:log('call'),note:log('note'),noise:log('noise')}}
}
test('Original Web Audio engine needs no sample downloads',async()=>{
 const source=await readFile(new URL('../public/sound.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/fetch\(|decodeAudioData|clips\.js/)
});
function voice(id,key,level){
 const {kit,events}=capture();
 petVoice(kit,id,key,level);
 assert.ok(events.some(([kind])=>kind==='call'));
 return JSON.stringify(events)
}
test('All pet stages retain a distinct voice and care gestures',()=>{
 for(let id=1;id<traits.length;id++){
  const {start,peak}=traits[id];
  const actions=['hatch','pet','play','level','feed','awaken','trip','home'];
  assert.equal(new Set(actions.map(k=>voice(id,k,1))).size,actions.length);
  assert.equal(new Set([1,start,peak,10,11].map(level=>voice(id,'greet',level))).size,5)
 }
});
test('Taps, actions, impacts, clothing and purchases use synthesis',()=>{
 for(const key of ['touch','tryClothes','tryJewel','setPreview','buy','water','sow','harvest','pan:pour','pan:cut','pan:bake','fire','blast','bloomBurst','punch','cardDrop','pickup','hurt','arenaEnd','arenaWin']){
  const {kit,events}=capture();
  effect(kit,key,.7);
  assert.ok(events.length,key)
 }
});
test('Each species has its own original greeting',()=>{
 const calls=traits.slice(1).map((_,i)=>voice(i+1,'greet',1));
 assert.equal(new Set(calls).size,calls.length)
});
test('Buttons keep their original contours across repeated taps',()=>{
 const cue=key=>{const {kit,events}=capture();effect(kit,key,1);return events};
 assert.deepEqual(cue('tab'),cue('tab'));
 assert.notDeepEqual(cue('settings'),cue('back'));
 assert.notDeepEqual(cue('switch'),cue('touch'))
});
