import test from 'node:test';
import assert from 'node:assert/strict';
import {climate,openSky,seasonAt,weatherAt,hourAt,airNow,airWords,skyNames,seasonNames,hourNames,partOf,nextSky} from '../public/nest-weather.js';
import * as T from '../public/three.module.min.js';
import {orbs} from '../public/nest-orbs.js';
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
 const look=nestState({start:0,look:{hour:'chieu',sky:'suong',season:'thu',walls:'low'}}).look;assert.deepEqual(look,{...open,walls:'low',cam:'free',pets:true,loose:false,rows:false});assert.deepEqual(nestState({start:0,look}).look,look);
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
