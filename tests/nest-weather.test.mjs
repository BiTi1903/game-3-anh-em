import test from 'node:test';
import assert from 'node:assert/strict';
import {climate,openSky,seasonAt,weatherAt,hourAt,airNow,courseOf,trailAt,passAt,flightAt,airWords,skyNames,seasonNames,hourNames,partOf,nextSky} from '../public/nest-weather.js';
import * as T from '../public/three.module.min.js';
import {orbs} from '../public/nest-orbs.js';
import {airMix} from '../public/nest-sky.js';
import {beasts} from '../public/nest-beasts.js';
import {dragonParts,long} from '../public/nest-dragon.js';
import {aside,between,flyway,halfTime,steady,timedBy} from '../public/nest-flyway.js';
import {bone,flesh} from '../public/nest-flesh.js';
import {river} from '../public/nest-river.js';
import {marvels} from '../public/nest-marvels.js';
import {lap,pace} from '../public/nest-dolphins.js';
import {lap as angelLap,pace as angelPace} from '../public/nest-angels.js';
import {wordsOf} from '../public/nest-gaze.js';
import {aurora,grounded} from '../public/nest-aurora.js';
import {levels} from '../public/nest-data.js';
import {nestState} from '../public/nest-rules.js';
import {jobs} from '../public/nest-data.js';
import {applyNumbers} from '../public/numbers.js';

const minute=60000,hour=60*minute,start=Date.UTC(2026,0,1);

test('The clock alone decides the sky, so friends stand under the same one',()=>{
 const auto={hour:'auto',sky:'auto',season:'auto'};
 for(let i=0;i<40;i++){const now=start+i*977*minute;assert.deepEqual(airNow(auto,{now}),airNow({...auto},{now}))}
 // Every season comes, each brings its own weather, and winter alone has snow.
 const met={};for(let now=start;now<start+4*climate.season*hour;now+=climate.spell*minute)(met[seasonAt(now)]??=new Set()).add(weatherAt(now));
 assert.deepEqual(Object.keys(met).sort(),['dong','ha','thu','xuan']);
 for(const [s,list] of Object.entries(met)){assert.ok(list.size>=3,s);assert.equal(['tuyet','bao'].some(k=>list.has(k)),s==='dong',s)}
 assert.ok(met.ha.has('giong')&&met.dong.has('bao'));assert.ok(nextSky(start+minute)<=climate.spell*minute)
});

test('Rainbows are shared for a short time in daylight after rain, never during winter or at night',()=>{
 let seen=0;
 for(let now=start;now<start+96*hour;now+=minute){
  const air=airNow(openSky(),{now});
  if(!air.after)continue;
  seen++;assert.ok(air.t>=6.4&&air.t<18);assert.notEqual(air.season,'dong');assert.equal(air.sky,'nang');
  assert.ok(['mua','giong'].includes(weatherAt(now-climate.spell*minute)));
  assert.equal(airNow(openSky(),{now,calm:true}).after,false);
  assert.equal(airNow(openSky(),{now:now+3*minute}).after,false)
 }
 assert.ok(seen)
});

test('The sun and moon stay in world space when the camera turns or zooms',()=>{
 const group=new T.Group(),camera=new T.PerspectiveCamera(),sky=orbs({group,low:true,cpu:true});
 const [sun,moon]=group.children;
 for(const night of [0,1]){
  const light={x:2,y:4,z:-5,night,hot:1,grey:0};
  sky.update(light,{camera});assert.equal(sun.visible,!night);assert.equal(moon.visible,!!night);
  const body=night?moon:sun,at=body.position.clone(),size=body.scale.clone();
  camera.rotation.y+=1.1;camera.position.x+=7;camera.fov+=15;camera.updateProjectionMatrix();
  sky.update(light,{camera});assert.deepEqual(body.position,at);assert.deepEqual(body.scale,size);
  sky.update({...light,grey:1},{camera});assert.ok(!sun.visible&&!moon.visible)
 }
 sky.end()
});

test('A day runs from morning through night, and the night is the shorter part',()=>{
 const seen={sang:0,chieu:0,toi:0};for(let i=0;i<480;i++){const t=hourAt(start+i/480*climate.day*minute);assert.ok(t>=0&&t<24);seen[partOf(t)]++}
 assert.ok(seen.sang>seen.toi&&seen.toi>60&&seen.chieu>30,JSON.stringify(seen))
});

test('Nobody chooses the sky over a home, not even one that did before, and work has clear light',()=>{
 const open={hour:'auto',sky:'auto',season:'auto'};assert.deepEqual(openSky(),open);
 for(const old of [{hour:'sang'},{hour:'mua'},{hour:'toi'},{hour:'sang',sky:'bao',season:'dong'},{hour:'x',sky:'<b>',season:5},null]){const {hour,sky,season}=nestState({start:0,look:old}).look;assert.deepEqual({hour,sky,season},open)}
 const look=nestState({start:0,look:{hour:'chieu',sky:'suong',season:'thu',walls:'low'}}).look;assert.deepEqual(look,{...open,walls:'low',cam:'free',pets:true,loose:false,rows:false,fine:[]});assert.deepEqual(nestState({start:0,look}).look,look);
 for(let i=0;i<60;i++){const air=airNow({hour:'auto',sky:'auto',season:'auto'},{now:start+i*37*minute,calm:true});assert.equal(air.sky,'nang');assert.equal(partOf(air.t),'sang')}
 assert.equal(airNow({hour:'toi',sky:'giong',season:'ha'},{calm:true}).sky,'giong');
 for(const sky of Object.keys(skyNames).slice(1))for(const season of Object.keys(seasonNames).slice(1))assert.match(airWords({t:9,sky,season}),/^Mùa .+, buổi sáng, .+\.$/);
 for(const j of jobs)assert.ok(!j.hour||j.hour==='mua'||hourNames[j.hour],j.name)
});

test('The owner can change how long and how often from the admin page',()=>{
 const id='nest.weather.dong.6',was=climate.dong[6];
 try{applyNumbers({[id]:1000,...Object.fromEntries([0,1,2,3,4,5].map(i=>['nest.weather.dong.'+i,0])),'nest.weather.spell':20});assert.equal(climate.dong[6],1000);assert.equal(climate.spell,20);
  let now=start;while(seasonAt(now)!=='dong')now+=hour;assert.equal(weatherAt(now+hour),'bao')
 }finally{applyNumbers({})}
 assert.equal(climate.dong[6],was);assert.equal(climate.spell,10)
});

test('One kind of weather turns into the next little by little, clouds first and rain after them',()=>{
 const step=2000,keys=['grey','cloud','rain','snow','fog','storm','cover','power','fill','night','petal','leaf','fly','aurora'],met=new Set();
 for(let day=0;day<8;day++){
  let was=null;const from=start+day*(climate.season*hour)-20*minute;
  for(let now=from;now<from+60*minute;now+=step){
   const air=airNow(openSky(),{now}),n=airMix(air);
   for(const k of keys){assert.ok(Number.isFinite(n[k]),k);if(was)assert.ok(Math.abs(n[k]-was[k])<.075,k+' jumps from '+was[k]+' to '+n[k]+' at '+now)}
   if(air.from&&['nang','may'].includes(air.from.sky)&&['mua','giong'].includes(air.to.sky)&&air.fading.sky<.36){met.add('rain');assert.equal(n.rain,0);if(air.fading.sky>.3)assert.ok(n.grey>airMix({...air,from:null,sky:air.from.sky}).grey)}
   if(air.from&&['mua','giong'].includes(air.from.sky)&&air.to.sky==='nang'&&air.fading.sky>.62){met.add('dry');assert.equal(n.rain,0);assert.ok(n.grey>0)}
   was=n
  }
 }
 assert.ok(met.has('rain')&&met.has('dry'),[...met].join());
 // The name of the weather changes once, while it turns.
 const spell=climate.spell*minute;for(let i=0;i<60;i++){const at=start+i*spell,names=[...Array(120)].map((_,j)=>airNow(openSky(),{now:at+j*step}).sky);assert.ok(names.filter((n,j)=>j&&n!==names[j-1]).length<=1)}
});

test('The dragon and the whale come every few minutes, at the same moment for all friends',()=>{
 let last=0;const gaps=[];
 for(let now=start;now<start+6*hour;now+=climate.beast*minute){const {n,at}=passAt(now);assert.deepEqual(passAt(now+1000),{n,at});assert.ok(at>last);if(last)gaps.push((at-last)/minute);last=at}
 assert.ok(Math.min(...gaps)>=climate.beast*.29&&Math.max(...gaps)<=climate.beast*1.71&&new Set(gaps).size>50)
});

// Two players with cameras of their own look at one flight. `homes` is what each sees.
function flight(kind,homes,{at=0,turned=false,low=true,view=[17,28,24],aspect=.46,course=null}={}){
 const group=new T.Group(),camera=new T.PerspectiveCamera(40,aspect,.3,190),heard=[],time={now:0};camera.position.set(...view);camera.lookAt(0,1,0);
 const sky=beasts({group,low,cpu:true,camera,homes:()=>homes,say:what=>heard.push(what),clock:()=>time.now});sky.start(kind,{at,turned,time:0,course});
 return {sky,group,heard,camera,draw(s,dt=1/30){time.now=s*1000;sky.tick();if(sky.now)sky.update(dt,s);return group.children.filter(m=>m.visible).map(m=>m.geometry.attributes.position)}}
}

test('They fly outside: no part of them ever comes over the land of a home',()=>{
 const sizes=[...new Map(levels.map(l=>[l.w+'x'+l.d,{w:l.w,d:l.d}])).values()],ends=[sizes[0],sizes[Math.floor(sizes.length/2)],sizes.at(-1)];
 for(const kind of ['dragon','whale'])for(const own of ends)for(const left of ends)for(const right of ends){
  const homes=[{x:0,...own},{x:-(own.w+left.w)/2-11,...left},{x:(own.w+right.w)/2+11,...right}],f=flight(kind,homes,{turned:left===right,at:homes[1].x}),front=own.d/2;
  for(let s=-halfTime[kind];s<halfTime[kind];s+=.55)for(const p of f.draw(s))for(let i=0;i<p.count;i+=5){
   const x=p.getX(i),z=p.getZ(i);assert.ok(Number.isFinite(x+z));for(const h of homes)if(Math.abs(x-h.x)<h.w/2+.5&&z<front+.5&&z>front-h.d-.5)assert.fail([kind,own.w,left.w,right.w,s.toFixed(1),x-h.x,z].join())
  }
  f.sky.end();assert.equal(f.group.children.length,0)
 }
});

test('Each pass takes another way: behind the homes, in front or past an end, never over them',()=>{
 const count={},homes=[{x:0,w:24,d:20},{x:40,w:34,d:28},{x:-34,w:22,d:18}];
 for(let n=9000;n<9120;n++){const c=courseOf(n);assert.deepEqual(courseOf(n),c);count[c.side]=(count[c.side]||0)+1}
 assert.deepEqual(count,{back:40,front:40,left:20,right:20});
 for(const kind of ['dragon','whale'])for(let n=0;n<12;n++){
  const course=courseOf(n,311),f=flight(kind,homes,{course,turned:n%2>0}),to=new T.Vector3(),from=new T.Vector3();let near=0;
  for(let s=-halfTime[kind];s<halfTime[kind];s+=.8){
   for(const p of f.draw(s))for(let i=0;i<p.count;i+=7){const x=p.getX(i),z=p.getZ(i);for(const h of homes)if(Math.abs(x-h.x)<h.w/2+.5&&z<10.5&&z>10-h.d-.5)assert.fail([kind,n,course.side,s,x,z].join())}
   // The camera that is sent there stands outside too, close enough to see it well.
   const left=f.sky.view(to,from,true);if(left!==null){near++;const far=from.distanceTo(to);assert.ok(far>12&&far<48,kind+far);for(const h of homes)assert.ok(Math.abs(from.x-h.x)>h.w/2||from.z>10||from.z<10-h.d)}
  }
  assert.ok(near>5);f.sky.end()
 }
});

test('Friends in one home and next door see the same one in the same place, wherever they look',()=>{
 const a={w:24,d:20},b={w:34,d:28},gap=(a.w+b.w)/2+11;
 for(const kind of ['dragon','whale']){
  const here=flight(kind,[{x:0,...a},{x:gap,...b}]),same=flight(kind,[{x:0,...a},{x:gap,...b}],{view:[-9,3,-14],aspect:2}),next=flight(kind,[{x:0,...b},{x:-gap,...a}],{at:-gap,view:[3,40,5]});
  for(let s=-14;s<14;s+=1.7){
   const [p,q,r]=[here,same,next].map(f=>f.draw(s)[0]);
   for(let i=0;i<p.count;i+=97){assert.equal(p.getX(i),q.getX(i));assert.equal(p.getZ(i),q.getZ(i));assert.ok(Math.hypot(p.getX(i)-gap-r.getX(i),p.getY(i)-r.getY(i),p.getZ(i)+(b.d-a.d)/2-r.getZ(i))<.05,kind+' '+s)}
  }
  // Whoever walks over the bridge meanwhile keeps seeing it where it was.
  const homes=[{x:0,...a},{x:gap,...b}],walk=flight(kind,homes),was=[...walk.draw(3)[0].array];homes.splice(0,2,{x:0,...b});walk.sky.moved(gap);walk.sky.relay();
  const now=walk.draw(3,0)[0];for(let i=0;i<now.count;i+=97)assert.ok(Math.hypot(was[i*3]-gap-now.getX(i),was[i*3+2]+(b.d-a.d)/2-now.getZ(i))<.05)
 }
 // With somebody in both homes each side picks the same one to time it by.
 assert.equal(timedBy([{id:'b',x:0},{id:'a',x:gap,busy:true}]).x,gap);assert.equal(timedBy([{id:'a',x:0},{id:'b',x:-gap,busy:true}]).x,0);assert.equal(timedBy([{id:'b',x:0},{id:'a',x:gap,busy:false}]).x,0)
});

test('They come out of the distance, are heard as they come and as they pass, and leave nothing behind',()=>{
 for(const [kind,times] of [['dragon',2],['whale',2]])for(const aspect of [.46,2.16])for(const low of [true,false]){
  const f=flight(kind,[{x:0,w:24,d:20}],{aspect,low}),end=halfTime[kind];let inView=0;
  for(let s=-end-.5;s<=end+.5;s+=1/12){const [p]=f.draw(s);if(!p)continue;assert.ok(Number.isFinite(p.getX(0)));if(Math.abs(s)<end&&f.sky.busy)inView+=1/12}
  // Seen from above the home it is in the picture for some seconds, and the game rests for the others.
  assert.ok(inView>4&&inView<end*2,kind+' '+inView);assert.deepEqual(f.heard,Array(times).fill(kind));assert.equal(f.sky.busy,false);assert.equal(f.sky.now,null);assert.ok(f.group.children.every(o=>!o.visible));f.sky.end()
 }
 // Whoever comes in the middle sees the rest of it, and hears no roar that is over.
 const late=flight('dragon',[{x:0,w:24,d:20}]);assert.equal(late.draw(6).length,1);assert.deepEqual(late.heard,[]);late.sky.end()
});

test('At any moment one flight at most is in the air, for the whole time it takes',()=>{
 const half=Math.max(...Object.values(halfTime));
 for(let now=start;now<start+2*hour;now+=climate.beast*minute){const {n,at}=passAt(now);for(const s of [-half+.1,0,half-.1]){const q=flightAt(at+s*1000,half);assert.equal(q.n,n);assert.equal(q.at,at)}assert.equal(flightAt(at+half*1000+100,half)?.n===n,false)}
});

// Everything that stands or runs around the homes, as boxes in the world.
async function behind(homes,{at=0,cpu=false,low=true}={}){
 const group=new T.Group(),camera=new T.PerspectiveCamera(58,2,.3,190),time={now:start},o={group,low,cpu,camera,homes:()=>homes,anchor:()=>at,clock:()=>time.now},list=[marvels({...o,sees:()=>true}),river(o)];
 for(const q of list)await q.ready();
 return {group,list,draw(s,{dark=1,light=0,mist=0,open=true}={}){
  time.now=start+s*1000;camera.position.set(0,3,8);camera.lookAt(0,4,-30);
  list[0].update(9,{dark,light,mist,dim:dark});list[1]?.update(s,9,{amount:open?1:0,light,scale:600});group.updateMatrixWorld(true);
  const boxes=[],M=new T.Matrix4();for(const q of list)if(q.root.visible)q.root.traverseVisible(m=>{
   if(!m.geometry)return;m.geometry.computeBoundingBox();const n=m.isInstancedMesh?m.count:1;
   // The river is one long band: a box for each piece of it.
   if(m.isPoints)return;const p=m.geometry.attributes.position;if(m.geometry.attributes.run){for(let i=0;i+3<p.count;i+=2)boxes.push(new T.Box3().setFromPoints([0,1,2,3].map(j=>new T.Vector3().fromBufferAttribute(p,i+j))));return}
   for(let i=0;i<n;i++){if(m.isInstancedMesh)m.getMatrixAt(i,M);else M.identity();boxes.push(m.geometry.boundingBox.clone().applyMatrix4(M.premultiply(m.matrixWorld)))}
  });
  return boxes
 },end(){for(const q of list)q.end()}}
}
test('The river, its herd and all the marvels stay well outside of every home, by day and by night',async()=>{
 const sizes=[levels[0],levels.at(-1)];
 for(const own of sizes)for(const next of sizes)for(const cpu of [true,false]){
  const homes=[{x:0,w:own.w,d:own.d},{x:(own.w+next.w)/2+11,w:next.w,d:next.d}],view=await behind(homes,{cpu}),front=own.d/2;
  for(let s=0;s<9000;s+=s<200?23:997)for(const sky of [{dark:1,light:0},{dark:0,light:1},{dark:.4,light:.4}]){
   const boxes=view.draw(s,sky);assert.ok(boxes.length>=3);
   for(const b of boxes){assert.ok(Number.isFinite(b.min.x+b.max.z));for(const h of homes)assert.ok(b.min.x>h.x+h.w/2||b.max.x<h.x-h.w/2||b.max.z<front-h.d-4||b.min.z>front+4,[cpu,own.w,next.w,s,b.min.x,b.max.x,b.max.z].join())}
  }
  // Whoever is sent there flies along between the homes and the river.
  // Fog hides distant marvels but the scheduled herd shines through.
  let t=0;while(t<600&&trailAt(start+t*1000)?.alpha!==1)t++;
  view.draw(t,{dark:0,light:0,mist:1});
  assert.ok(!view.list[0].root.visible&&view.list[1].root.visible);
  const to=new T.Vector3(),from=new T.Vector3();assert.ok(view.list[1].view(to,from,false)>40);for(const h of homes)assert.ok(Math.abs(from.x-h.x)>h.w/2||from.z>front||from.z<front-h.d);assert.ok(from.distanceTo(to)<22);
  view.draw(t,{dark:0,light:0,mist:1,open:false});assert.ok(view.list.every(q=>!q.root.visible&&!q.busy));
  view.end();assert.equal(view.group.children.length,0)
 }
});
test('Neighbours see the same animals and the same marvels in the same place',async()=>{
 const a={w:24,d:20},b={w:34,d:28},gap=(a.w+b.w)/2+11,here=await behind([{x:0,...a},{x:gap,...b}]),next=await behind([{x:0,...b},{x:-gap,...a}],{at:-gap});
 for(const s of [0,40,111]){
  const mid=q=>q.list[0].root.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.userData.lens).map(o=>o.position);here.draw(s,{dark:.5,light:.5});next.draw(s,{dark:.5,light:.5});
  const p=mid(here),q=mid(next);assert.ok(p.length>5);p.forEach((v,i)=>assert.ok(Math.hypot(v.x-gap-q[i].x,v.y-q[i].y,v.z+(b.d-a.d)/2-q[i].z)<.05))
 }
 // Whoever crosses the bridge sees nothing jump.
 const homes=[{x:0,...a},{x:gap,...b}],walk=await behind(homes);walk.draw(5);const old=walk.list[0].root.children[0].position.clone();homes.splice(0,2,{x:0,...b},{x:-gap,...a});for(const q of walk.list)q.moved(gap);
 walk.list[0].update(0,{dark:1,light:0,mist:0,dim:1});const now=walk.list[0].root.children[0].position;assert.ok(Math.abs(old.x-gap-now.x)<.05,old.x-gap+' '+now.x);assert.ok(Math.abs(old.z+(b.d-a.d)/2-now.z)<.05)
});

test('The pink dolphins leap past at the same moment for all, with an invitation once in nine passes',async()=>{
 const a={w:24,d:20},b={w:34,d:28},gap=(a.w+b.w)/2+11,round=lap/pace,first=Math.ceil(start/1000/round/9)*9*round-start/1000;
 for(const cpu of [false,true]){
  const here=await behind([{x:0,...a},{x:gap,...b}],{cpu}),next=await behind([{x:0,...b},{x:-gap,...a}],{at:-gap,cpu}),M=new T.Matrix4(),to=new T.Vector3(),from=new T.Vector3();
  const pod=q=>{const list=[];for(const o of q.list[0].root.children)if(o.visible&&o.isInstancedMesh&&o.geometry.attributes.beast.count<=4&&!o.userData.aura&&o.geometry.attributes.skin)for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);list.push(new T.Vector3().setFromMatrixPosition(M))}return list};
  let low=99,high=-99;
  for(const s of [12,14,16,18,20,22]){
   for(const q of [here,next])q.draw(first+s);
   const p=pod(here),r=pod(next);if(!cpu){assert.equal(p.length,4);p.forEach((v,i)=>assert.ok(Math.hypot(v.x-gap-r[i].x,v.y-r[i].y,v.z+(b.d-a.d)/2-r[i].z)<.05));low=Math.min(low,p[0].y);high=Math.max(high,p[0].y);for(let i=0;i<4;i++)for(let j=0;j<i;j++)assert.ok(p[i].distanceTo(p[j])>1.8)}
   assert.ok(here.list[0].podBusy);assert.ok(here.list[0].view(to,from,false)>5);assert.ok(from.distanceTo(to)<30)
  }
  if(!cpu)assert.ok(high-low>2);
  here.draw(first+18+round);assert.equal(here.list[0].view(to,from,false),null);assert.equal(here.list[0].podBusy,!cpu);
  here.end();next.end()
 }
 assert.ok(wordsOf('dolphins',true)[0].includes('cá heo hồng')&&wordsOf('dolphins',false))
});
test('Whoever goes to look at an animal is carried along evenly, also with neighbours on every side',async()=>{
 const homes=[{x:0,w:24,d:20},{x:35,w:24,d:20},{x:-35,w:24,d:20},{x:14,w:24,d:20,deep:51,fore:0},{x:-14,w:24,d:20,deep:0,fore:31}],to=new T.Vector3(),from=new T.Vector3(),side=new T.Vector3();
 for(const kind of ['dragon','whale','dolphins','river'])for(let n=0;n<12;n++){
  const way=flyway(homes,{front:10,kind,turned:n%2>0,course:courseOf(n)});let old=null,turned=0,ahead=null;
  for(let d=-80;d<80;d+=.1){
   aside(way,d,from,side).addScaledVector(side,31);way.place(d,to);
   if(old){const step=from.distanceTo(old);assert.ok(step<.32,kind+n+' '+step)}
   const a=Math.atan2(to.x-from.x,to.z-from.z);if(ahead!==null)turned=Math.max(turned,Math.abs(Math.atan2(Math.sin(a-ahead),Math.cos(a-ahead))));ahead=a;old=from.clone();
   for(const h of homes)if(Math.abs(to.x-h.x)<h.w/2)assert.ok(to.z<10-(h.deep??h.d)-4||to.z>10+(h.fore||0)+4,kind+n)
  }
  assert.ok(turned<.012,kind+n+' '+turned)
 }
});
test('Clouds hide no more than the dolphins that come and go: under an open or a grey sky they are solid',async()=>{
 const view=await behind([{x:0,w:24,d:20}]),middle=Math.ceil(start/1000/(lap/pace))*(lap/pace)-start/1000+lap/pace*.5;
 for(const [dark,light,solid] of [[1,0,true],[0,1,true],[0,.5,true],[.19,.19,true],[0,.06,false]]){
  view.draw(middle,{dark,light});let whole=0,pale=0;
  for(const o of view.list[0].root.children)if(o.isInstancedMesh&&o.visible&&!o.userData.aura&&o.geometry.attributes.beast.count<=4&&o.geometry.attributes.skin)Array.isArray(o.material)?pale+=o.count:whole+=o.count;
  assert.deepEqual([whole,pale],solid?[4,0]:[0,0],[dark,light,whole,pale].join())
 }
 view.end()
});
test('Animals outside of the picture are not drawn, and those in it all are',async()=>{
 const homes=[{x:0,w:24,d:20}],camera=new T.PerspectiveCamera(32,2,.3,190),make=async sees=>{const q=marvels({group:new T.Group(),low:false,cpu:false,camera,homes:()=>homes,anchor:()=>0,clock:()=>start+3e5,sees});await q.ready();return q};
 const all=await make(()=>true),some=await make(),sight=new T.Frustum(),M=new T.Matrix4(),v=new T.Vector3();let drawn=0,every=0;
 const spots=q=>{const list=[];q.root.traverseVisible(o=>{if(!o.isMesh||o.userData.lens)return;if(!o.isInstancedMesh)list.push(o.position.toArray());else if(o.geometry.attributes.what)for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);list.push(v.setFromMatrixPosition(M).toArray())}});return list.filter(p=>p.some(Boolean)).map(p=>p.map(n=>n.toFixed(2)).join())};
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;camera.position.set(Math.sin(a)*24,i%3*9+4,Math.cos(a)*24);camera.lookAt(0,0,0);
  for(const q of [all,some])q.update(1,{dark:1,light:0,mist:0,dim:1});
  sight.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const now=new Set(spots(some)),full=spots(all);drawn+=now.size;every+=full.length;
  // Whatever has its middle in the picture is there, in the same place.
  for(const p of full)if(sight.containsPoint(v.set(...p.split(',').map(Number))))assert.ok(now.has(p),i+' '+p);
  for(const p of now)assert.ok(full.includes(p))
 }
 assert.ok(drawn>0&&drawn<every*.6,drawn+' of '+every);all.end();some.end()
});
test('The curtains of light are painted thirty times a second, and at once when the view turns',()=>{
 let folds=0,rays=0,target=null;const renderer={shadowMap:{needsUpdate:false},getDrawingBufferSize:v=>v.set(900,600),getRenderTarget:()=>null,setRenderTarget(t){target=t},render(){target.width===256?folds++:rays++}};
 const q=aurora({add:o=>o,low:true,renderer,noise:null}),camera=new T.PerspectiveCamera(32,1.5,.3,190),run=(from,turning)=>{folds=rays=0;for(let i=0;i<60;i++){if(turning)camera.rotation.y+=.01;q.update({t:from+i/60,dt:1/60,camera,night:1,day:0,season:'ha',still:false})}return [folds,rays]};
 camera.position.set(0,6,20);const [f,r]=run(100,false);assert.ok(f>=28&&f<=31&&r===f,f+' '+r);const [g,h]=run(200,true);assert.ok(g<=31&&h===60,g+' '+h);q.end()
});
test('The sky rests only while the ground of a home fills the whole picture',()=>{
 const camera=new T.PerspectiveCamera(32,2,.3,190),lots=[{x:0,z:0,w:36,d:30},{x:60,z:2,w:20,d:20}],look=(from,to)=>{camera.position.set(...from);camera.lookAt(...to);camera.updateMatrixWorld();return grounded(camera,lots)};
 assert.ok(look([0,14,6],[0,0,0]));assert.ok(look([60,8,5],[60,0,2]));
 assert.ok(!look([0,14,40],[0,0,0]),'past the edge');assert.ok(!look([0,2,0],[0,2,-9]),'at the horizon');assert.ok(!look([0,60,1],[0,0,0]),'from high above');assert.ok(!look([0,-6,0],[0,0,3]),'from below');assert.ok(!look([32,14,6],[32,0,0]),'between two homes');assert.ok(!grounded(camera))
});
test('The angel birds fly past in the same place for all, by day and by night, and never through each other',async()=>{
 const a={w:24,d:20},b={w:34,d:28},gap=(a.w+b.w)/2+11,M=new T.Matrix4(),to=new T.Vector3(),from=new T.Vector3(),round=angelLap/angelPace,first=(Math.ceil((start/1000/round+1)/9)*9)*round-20/angelPace-start/1000;
 for(const low of [false,true]){
  const here=await behind([{x:0,...a},{x:gap,...b}],{low}),next=await behind([{x:0,...b},{x:-gap,...a}],{at:-gap,low});
  const flock=q=>{const m=q.list[0].root.children.find(o=>o.visible&&o.geometry?.attributes.quill);return m?Array.from({length:m.count},(_,i)=>{m.getMatrixAt(i,M);return new T.Vector3().setFromMatrixPosition(M)}):[]};
  for(const sky of [{dark:1,light:0},{dark:0,light:1}])for(const s of [20,26,31]){
   for(const q of [here,next])q.draw(first+s,sky);const p=flock(here),r=flock(next);assert.equal(p.length,low?5:7);
   p.forEach((v,i)=>{assert.ok(Math.hypot(v.x-gap-r[i].x,v.y-r[i].y,v.z+(b.d-a.d)/2-r[i].z)<.05);for(let j=0;j<i;j++)assert.ok(v.distanceTo(p[j])>3)});
   assert.ok(here.list[0].flock(to,from,false)>9);assert.ok(from.distanceTo(to)<30)
  }
  here.draw(first+26+round);assert.equal(here.list[0].flock(to,from,false),null);here.draw(first+26,{dark:0,light:0});assert.equal(flock(here).length,0);
  here.end();next.end()
 }
 assert.ok(wordsOf('angels',true)[0].includes('chim thiên thần')&&wordsOf('angels',false))
});
test('The gate in the sky keeps its place whoever comes and whatever time it is, also over a bridge',async()=>{
 const homes=[{x:0,w:24,d:20}],view=await behind(homes),gate=()=>view.list[0].root.children.find(q=>q.userData.lens);
 view.draw(5);const at=gate().position.clone(),turned=gate().rotation.clone();
 for(const s of [60,900,7200]){if(s===900)homes.push({x:42,w:34,d:28});view.draw(s,s===7200?{dark:0,light:1}:{});assert.ok(gate().visible&&gate().position.distanceTo(at)<1e-9&&gate().rotation.equals(turned),s+'')}
 homes.splice(0,2,{x:0,w:24,d:20},{x:-30,w:24,d:20});for(const q of view.list)q.moved(30);view.draw(7201);assert.ok(Math.abs(gate().position.x-at.x+30)<1e-9&&gate().scale.x===1);
 // Left far behind it closes, and opens again beside the home the player has reached.
 for(const q of view.list)q.moved(40);for(let i=0;i<4;i++)view.draw(7210+i);assert.ok(gate().visible&&Math.abs(gate().position.x-at.x)<1e-9);view.end()
});

test('A shared one-minute trail fades out, rests five minutes and picks a new course',()=>{
 let at=start;while(!trailAt(at)&&at<start+6*minute)at+=1000;
 at-=Math.round(trailAt(at).age*1000);
 const turns=new Set();
 for(let i=0;i<16;i++,at+=6*minute){
  const event=trailAt(at);
  assert.equal(event.alpha,0);assert.equal(trailAt(at+5000).alpha,1);
  assert.equal(trailAt(at+minute-1).n,event.n);
  assert.ok(trailAt(at+minute-1).alpha<.001);
  for(let j=60;j<360;j++)assert.equal(trailAt(at+j*1000),null);
  const next=trailAt(at+6*minute);
  assert.equal(next.n,event.n+1);assert.notEqual(next.phase,event.phase);turns.add(event.turned)
 }
 assert.equal(turns.size,2)
});

test('Whoever runs along a way turns without a jerk, and a home that comes into sight moves nobody at once',()=>{
 const homes=[{x:0,w:24,d:20},{x:40,w:34,d:28},{x:-34,w:22,d:18}],p=new T.Vector3(),q=new T.Vector3(),side=new T.Vector3();
 for(let n=0;n<12;n++){
  const way=flyway(homes,{front:10,kind:'river',turned:n%2>0,course:courseOf(n)}),other=flyway(homes.slice(0,1),{front:10,kind:'river',turned:n%2>0,course:courseOf(n)}),over=between(other,way);
  for(let s=-100,first=true;s<100;s+=.12,first=false){way.place(s,p,side);p.addScaledVector(side,3.1);if(!first)assert.ok(Math.abs(p.distanceTo(q)-.12)<.06,n+' '+s);q.copy(p)}
  over.k=0;over.place(20,p);other.place(20,q);assert.ok(p.distanceTo(q)<1e-9);over.k=1;over.place(20,p);way.place(20,q);assert.ok(p.distanceTo(q)<1e-9)
 }
 // Uneven answers of the clock do not show, a jump of the day does.
 let now=5000;const tick=steady(()=>now);tick(0);let last=5000;
 for(let i=1;i<200;i++){now=5000+i*16.7+(i%3-1)*6;const at=tick(.0167);assert.ok(at-last>14&&at-last<19);last=at}
 now+=60000;assert.equal(tick(.0167),now)
});

test('Bodies of the herd are closed: nobody sees into them',()=>{
 const ball=flesh([bone(0,[0,1,0],[0,1.4,.6],.3,.2),bone(1,[.2,.9,0],[.2,.2,.1],.1,.06)],[.05,.06,.05]),edges=new Map();
 for(let i=0;i<ball.idx.length;i+=3)for(const [a,b] of [[0,1],[1,2],[2,0]]){const u=ball.idx[i+a],v=ball.idx[i+b],k=Math.min(u,v)*1e6+Math.max(u,v);edges.set(k,(edges.get(k)||0)+1)}
 assert.ok(ball.ao.length>500);assert.ok([...edges.values()].every(n=>n%2===0));assert.ok(ball.pos.every(Number.isFinite)&&ball.nor.every(Number.isFinite))
});

test('The dragon is whole on every device, and light enough for the weak ones',()=>{
 for(const [level,most] of [[0,95000],[1,50000],[2,15000]]){
  let faces=0;const parts=dragonParts(level);assert.equal(parts.length,2);
  for(const g of parts){
   const {position:p,normal:n,color:c,coat}=g.attributes;faces+=g.index.count/3;assert.ok(g.index.array.every(i=>i<p.count));
   for(const a of [p,n,c,coat])assert.ok(a.count===p.count&&a.array.every(Number.isFinite));
   for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getX(i))<3.2&&p.getZ(i)<3.4&&p.getZ(i)>-long-6&&coat.getZ(i)>=0&&coat.getZ(i)<=5)
  }
  assert.ok(faces<most,level+': '+faces)
 }
});

test('Even in winter the ground dries or thaws after precipitation stops',()=>{
 for(const [sky,fall,ground] of [['mua','rain','wet'],['bao','snow','cover']]){
  const at=u=>airMix({t:12,from:{sky,season:'dong'},to:{sky:'nang',season:'dong'},fading:{sky:u,season:1}});
  assert.equal(at(.6)[fall],0);assert.equal(at(.6)[ground],1);
  assert.ok(at(.8)[ground]>0&&at(.8)[ground]<1);assert.equal(at(1)[ground],0)
 }
});
