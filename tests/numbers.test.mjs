import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../worker/index.js';
import {applyNumbers,cleanNumbers,groups,numberError,numberList,numbersProblem,withNumbers} from '../public/numbers.js';
import {exp,expFor,levelOf} from '../public/experience.js';

test('Published numbers replace the ones in the code and give them back',()=>{
 const before=exp.meal;
 applyNumbers({'hero.exp.meal':before+6,'gone.id':3});
 assert.equal(exp.meal,before+6);
 withNumbers({},()=>assert.equal(exp.meal,before));
 assert.equal(exp.meal,before+6);
 applyNumbers({});
 assert.equal(exp.meal,before)
});

test('Numbers out of range, lists out of order and unknown ids never reach the game',()=>{
 for(const bad of [-1,1.5,NaN,'5',1e9])assert.equal(cleanNumbers({'hero.exp.meal':bad}),null);
 assert.equal(cleanNumbers({'hero.levels.early.3':5}),null);
 assert.ok(numbersProblem({'hero.levels.early.3':5}));
 assert.deepEqual(cleanNumbers({'hero.exp.meal':exp.meal,'gone.id':3}),{});
 assert.deepEqual(cleanNumbers({'hero.exp.meal':9}),{'hero.exp.meal':9})
});

test('Every declared number is within its own limits and carries a name',()=>{
 for(const group of groups)for(const f of group.fields){
  assert.equal(numberError(f,f.base),'',f.id);
  assert.ok(f.label&&!/undefined|NaN/.test(f.label+(f.row??'')),f.id)
 }
 assert.equal(numbersProblem({}),'');
 assert.ok(JSON.stringify(numberList()).length<900000)
});

test('Character levels keep their old thresholds',()=>{
 assert.deepEqual([1,2,5,14,15,16,40].map(expFor),[0,20,170,1230,1400,1500,3900]);
 assert.deepEqual([0,19,20,1229,1230,1399,1400,3899,3900].map(levelOf),[1,1,2,13,14,14,15,39,40]);
 // The step from 15 to 16 follows from two numbers of the admin page.
 try{
  applyNumbers({'hero.levels.fifteen':1390,'hero.levels.later':120});
  assert.deepEqual([14,15,16,17].map(expFor),[1230,1390,1510,1630]);
  for(let n=1;n<60;n++)assert.equal(levelOf(expFor(n)),n)
 }finally{applyNumbers({})}
});
