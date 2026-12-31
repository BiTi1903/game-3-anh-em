import test from 'node:test';
import assert from 'node:assert/strict';
import {items} from '../public/nest-data.js';
import {nestState,decode} from '../public/nest-rules.js';
import {newItem,newSkin,newSkins,newSet,newManor} from '../public/nest-new.js';
import {manors} from '../public/nest-manors.js';
import {sets} from '../public/nest-treasure.js';
import {placeOf} from '../public/nest-ladder.js';
import * as view from '../public/nest-view.js';

const at=(level,more={})=>({...nestState({start:0}),level,...more}),s=state=>({state,placed:{},free:false,user:{coins:9e6,gems:9e6}});
const ofLevel=n=>Object.keys(items).filter(id=>items[id].level===n&&!placeOf(id)&&items[id].cat==='khach'&&!view.card(id,s(at(n))).includes('nsFlight'));

test('What a home level opens is new until it is bought or the next level comes',()=>{
 const [id]=ofLevel(2),[later]=ofLevel(3),skin=newSkins(at(2),'w')[0];
 assert.ok(newItem(at(2),id));assert.match(view.card(id,s(at(2))),/nsNew[^>]*mới mở/);
 // Bought: this one alone loses the word, also when it has all been put away or used up.
 const mine=at(2,{own:{[id]:1},skins:[skin]});assert.ok(!newItem(mine,id));assert.doesNotMatch(view.card(id,s(mine)),/nsNew/);
 assert.ok(!newSkin(mine,skin));assert.equal(newSkins(mine,'w').length,newSkins(at(2),'w').length-1);
 // The next level hands the word on.
 assert.ok(!newItem(at(3),id)&&newItem(at(3),later)&&!newItem(at(2),later));assert.ok(!newSkin(at(3),skin)&&newSkins(at(3),'w').length);
 // A first home has everything still to discover, so nothing stands out. A guest's room lends.
 assert.ok(!Object.keys(items).some(k=>newItem(at(1),k)));assert.doesNotMatch(view.card(id,{...s(at(2)),free:true}),/nsNew/);
 const m=Object.values(manors)[0];assert.ok(newManor(at(m.level),m)&&!newManor(at(m.level,{manors:[m.id]}),m));
 const q=sets.find(q=>q.level>1);assert.ok(newSet(at(q.level),q)&&!newSet(at(q.level,{own:{[q.ids[0]]:1}}),q));
});

test('A shelf points at its new things, and the list of the level leaves out what is bought',()=>{
 const tabs=view.tabsOf('mine',null,[]),state=at(2),marked=view.newTabs(tabs,s(state));
 assert.ok(marked.includes('khach')&&!marked.includes('kho'));
 const all=Object.fromEntries(Object.keys(items).filter(id=>items[id].level===2||sets.some(q=>q.level===2&&q.ids.includes(id))).map(id=>[id,1])),done=at(2,{own:all});
 assert.deepEqual(view.newTabs(tabs,s(done)),[]);assert.match(view.tabRow(tabs,'khach','x','',marked),/nsDotNew/);
 const home=decode(state.plan);assert.match(view.freshSheet(state,home),/data-fresh="goods"/);assert.doesNotMatch(view.freshSheet(done,home),/data-fresh="goods"/);
});

test('Cached shelf membership keeps the live new marks at every level',()=>{
 const tabs=Object.keys(view.shelves).concat('kho','@moc','@viet','@le').map(k=>[k]);
 for(let level=1;level<=15;level++){
  const state=at(level),o=s(state);
  const expected=()=>tabs.map(([k])=>k).filter(k=>view.listOf(k,o).some(id=>newItem(state,id)));
  assert.deepEqual(view.newTabs(tabs,o),expected());
  for(const id of Object.keys(items))if(newItem(state,id))state.own[id]=1;
  assert.deepEqual(view.newTabs(tabs,o),[])
 }
});

test('Party and Tele purchase controls carry the selected product key',()=>{
 const state=at(15),{user}=s(state);
 for(const key of ['neon','galaxy'])assert.ok(view.galaShop(state,user,key).includes('data-do="buyGala" data-id="'+key+'"'));
 for(const key of ['lotus','prism'])assert.ok(view.portalShop(state,user,key).includes('data-do="equipPortal" data-id="'+key+'"'))
});
