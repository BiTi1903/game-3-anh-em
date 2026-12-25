import test from 'node:test';
import assert from 'node:assert/strict';
import {habits,nextLeg,wish,FOLLOW} from '../public/reef-swim.js';
import {nature} from '../public/aquarium.js';

// The steering of reef.js without its walls, meals and models.
function tank(fish,seconds=90,hunger=0){
 let seed=5;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const school=fish.map((f,i)=>({f,habit:habits(f,nature(f)),hunger,root:{scale:{x:.5}},x:(i%5-2)*.8,y:(i%3-1)*.6,z:0,dx:.2,dy:0,dz:0,turn:0,until:0,seen:new Set(),path:[]}));
 const sea={limit:3,low:-1.4,high:1.7,reach:3,decor:[{x:.3,z:0},{x:-.5,z:.4}],friend:a=>school.find(b=>b!==a&&b.f.id===a.f.id&&b.mate!==a)};
 const dt=1/20;
 for(let t=0;t<seconds;t+=dt)for(const a of school){
  if(t>=a.until||a.leg===undefined){nextLeg(a,sea,t,random);a.seen.add(a.leg)}
  const w=wish(a,t),d=Math.max(.01,Math.hypot(w.x,w.y,w.z)),mix=dt*a.habit.turn;
  if(w.near)a.until=0;
  for(const k of ['x','y','z']){a['d'+k]+=(w[k]/d*w.speed-a['d'+k])*mix;a[k]+=a['d'+k]*dt}
  if(Math.hypot(a.dx,a.dz)>.08)a.turn=Math.atan2(-a.dz,a.dx);
  a.path.push([a.x,a.y,a.z,a.dx,a.dy,a.dz])
 }
 return school
}
const alike=(a,b)=>a.path.reduce((n,p,i)=>{
 const q=b.path[i];
 return n+(p[3]*q[3]+p[4]*q[4]+p[5]*q[5])/Math.max(.0001,Math.hypot(p[3],p[4],p[5])*Math.hypot(q[3],q[4],q[5]))
},0)/a.path.length;

test('Fish of one kind go their own way, at their own pace, and stay in the water',()=>{
 for(const list of [Array.from({length:12},(_,key)=>({key,id:4})),Array.from({length:20},(_,key)=>({key,id:key%15}))]){
  const school=tank(list);let same=0,pairs=0;
  for(const a of school){
   assert.ok(a.path.flat().every(Number.isFinite));
   assert.ok(a.path.every(([x,y,z])=>Math.abs(x)<3.9&&y>-2.2&&y<2.5&&Math.abs(z)<2.4));
   assert.ok(a.seen.size>2,'fish '+a.f.key+' only knows '+[...a.seen]);
   for(const b of school)if(b.f.key<a.f.key){same+=alike(a,b);pairs++}
  }
  // 1 would be a school that turns as one body, 0 is no order at all.
  assert.ok(Math.abs(same/pairs)<.12,'too alike: '+same/pairs);
  const pace=school.map(a=>a.path.reduce((n,p)=>n+Math.hypot(p[3],p[4],p[5]),0)/a.path.length);
  assert.ok(Math.max(...pace)>1.7*Math.min(...pace));
  // Calm on the whole: a dash is short.
  assert.ok(pace.every(n=>n>.05&&n<.75),pace.join(' '))
 }
});
test('A hungry fish keeps to slow legs, and one without a friend never follows',()=>{
 for(const a of tank(Array.from({length:6},(_,key)=>({key,id:key})),60,1))assert.ok([...a.seen].every(leg=>leg===0||leg===4));
 const [lone]=tank([{key:3,id:2}],120);
 assert.ok(!lone.seen.has(FOLLOW))
});
