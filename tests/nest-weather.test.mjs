import test from 'node:test';
import assert from 'node:assert/strict';
import {climate,skyOf,seasonAt,weatherAt,hourAt,airNow,airWords,skyNames,seasonNames,hourNames,partOf,nextSky} from '../public/nest-weather.js';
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

test('A day runs from morning through night, and the night is the shorter part',()=>{
 const seen={sang:0,chieu:0,toi:0};for(let i=0;i<480;i++){const t=hourAt(start+i/480*climate.day*minute);assert.ok(t>=0&&t<24);seen[partOf(t)]++}
 assert.ok(seen.sang>seen.toi&&seen.toi>60&&seen.chieu>30,JSON.stringify(seen))
});

test('A choice stays, a home from before the weather keeps its rain, and work has clear light',()=>{
 assert.deepEqual(skyOf({hour:'sang'}),{hour:'auto',sky:'auto',season:'auto'});assert.deepEqual(skyOf({hour:'mua'}),{hour:'auto',sky:'mua',season:'auto'});
 assert.deepEqual(skyOf({hour:'toi'}),{hour:'toi',sky:'auto',season:'auto'});assert.deepEqual(skyOf({hour:'sang',sky:'bao',season:'dong'}),{hour:'sang',sky:'bao',season:'dong'});
 assert.deepEqual(skyOf({hour:'x',sky:'<b>',season:5}),{hour:'auto',sky:'auto',season:'auto'});assert.deepEqual(skyOf(null),{hour:'auto',sky:'auto',season:'auto'});
 const look=nestState({start:0,look:{hour:'chieu',sky:'suong',season:'thu',walls:'low'}}).look;assert.deepEqual(look,{hour:'chieu',sky:'suong',season:'thu',walls:'low',cam:'free',pets:true});assert.deepEqual(nestState({start:0,look}).look,look);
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
