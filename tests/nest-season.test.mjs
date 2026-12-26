import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cornerIds,corners,finds,findsOf,foundToday,pickUp,stageOf,stages,validFinds} from '../public/nest-finds.js';
import {decode,nestState,validNest} from '../public/nest-rules.js';
import {cornerShape,cornerSpot,thingShape} from '../public/nest-season.js';
import {emblem} from '../public/nest-emblem.js';
import {seasonNames} from '../public/nest-weather.js';
import {applyNumbers} from '../public/numbers.js';

const today='2026-12-26',next='2026-12-27';

test('Five things lie in the yard each day, each is taken once, and the last one pays more',()=>{
 const f=findsOf();let xp=0;
 for(let i=0;i<finds.most;i++){
  const q=pickUp(f,'dong',i,today);assert.equal(q.n,i+1);assert.equal(q.gold,q.xp*finds.gold);assert.equal(q.done,i===finds.most-1);xp+=q.xp;
  assert.equal(pickUp(f,'dong',i,today),null)
 }
 assert.equal(xp,finds.most*finds.xp+finds.all);assert.equal(f.dong,finds.most);assert.equal(foundToday(f,today),finds.most);
 for(const [season,i] of [['dong',finds.most],['dong',-1],['x',0]])assert.equal(pickUp(f,season,i,today),null);
 // Tomorrow there are new ones, of the season that has come by then.
 assert.equal(foundToday(f,next),0);assert.equal(pickUp(f,'xuan',0,next).n,1);assert.deepEqual(f,{day:next,got:1,xuan:1,ha:0,thu:0,dong:finds.most})
});

test('Every season has a corner that grows in steps and stops at the finest',()=>{
 assert.deepEqual(cornerIds,Object.keys(seasonNames).filter(k=>k!=='auto'));
 for(const k of cornerIds){
  const f=findsOf(),seen=[];assert.equal(corners[k].steps.length,stages+1);assert.match(emblem(k),/<svg/);
  for(let i=0;i<finds.grow*stages+3;i++){const q=pickUp(f,k,i%finds.most,i<finds.most?today:'2027-01-'+String(Math.floor(i/finds.most)).padStart(2,'0'));if(q.grown)seen.push(q.stage)}
  assert.deepEqual(seen,[1,2,3,4]);assert.equal(stageOf(f,k),stages);
  // The picture of each step differs from the one before.
  const sizes=corners[k].steps.map((_,i)=>{const g=cornerShape(k,i);return (g.solid?.attributes.position.count||0)+(g.glass?.attributes.position.count||0)});
  for(let i=1;i<sizes.length;i++)assert.notEqual(sizes[i],sizes[i-1],k+i);assert.ok(sizes.every(n=>n>0&&n<40000),k+' '+sizes);assert.ok(thingShape(k).solid.attributes.position.count)
 }
});

test('The corner stands on the ground of every size of home and off the rooms',()=>{
 for(let level=1;level<=6;level++){const state=nestState({start:0}),home=decode(state.plan,{level,own:state.own}),at=cornerSpot(home,level);if(at)assert.ok(at.every(Number.isFinite),String(level))}
});

test('A save cannot lose finds or bring more than the days allow, and an old one has none',()=>{
 const f=(day,got,more={})=>({day,got,xuan:0,ha:0,thu:0,dong:0,...more}),was=f(today,3,{dong:2});
 assert.ok(validFinds(undefined,was));assert.ok(validFinds(was,was));assert.ok(validFinds(f(today,31,{dong:5}),was));assert.ok(validFinds(f(next,1,{dong:2,xuan:1}),was));
 for(const bad of [f(today,3,{dong:1}),f(today,3,{dong:40}),f('',0,{dong:3}),f(today,-1,{dong:2}),f(today,5000,{dong:2}),f('hôm nay',1,{dong:2}),{...was,x:1},[],7,null])assert.equal(validFinds(bad,was),false,JSON.stringify(bad));
 const home=nestState({start:0}),old={...home};delete old.finds;
 assert.notEqual(validNest({nest:{...home,finds:f(today,1,{dong:1})},coins:0},{nest:old,coins:0}),false);assert.deepEqual(nestState({start:0,finds:{day:5,got:-2,dong:1.5,x:3}}).finds,f('',0))
});

test('The admin page sets how many there are and what they pay, and the server knows them',()=>{
 const was={...finds};
 try{applyNumbers({'nest.finds.most':2,'nest.finds.xp':10,'nest.finds.all':0,'nest.finds.gold':3,'nest.finds.grow':1});
  const f=findsOf();assert.deepEqual(pickUp(f,'ha',0,today),{n:1,done:false,xp:10,gold:30,stage:1,grown:true});assert.equal(pickUp(f,'ha',1,today).done,true)
 }finally{applyNumbers({})}
 assert.deepEqual({...finds},was);assert.match(readFileSync(new URL('../worker/numbers.js',import.meta.url),'utf8'),/nest-finds\.js/)
});
