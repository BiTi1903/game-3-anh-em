import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,chapterNames,guideHTML,keepStop,parts,partsOf,stopOf} from '../public/nest-guide.js';
import {pictured,picture} from '../public/nest-guide-art.js';
import {lessons,nestState,validNest,packs} from '../public/nest-rules.js';
import {nestPay} from '../public/nest-data.js';

const now={mouse:false,ghost:true,held:true,x:0,z:0,yaw:0,gx:0,gz:0,pitch:1,dist:10,drags:0,asked:0,cams:0,placed:3,trial:false,changes:0,mode:'walk',sheet:'',card:'.nsDrawer'};

test('What a player has finished is kept with the home, and nothing else gets in',()=>{
 assert.deepEqual(chapterNames,lessons);
 assert.deepEqual(nestState({start:0}).guide,[]);assert.deepEqual(nestState({start:0,guide:['home','home','x',3]}).guide,['home']);
 const home=nestState({start:0}),save=(nest,old)=>validNest({nest,coins:0},{nest:old,coins:0});
 assert.notEqual(save({...home,guide:['home','job']},home),false);
 // A save from before there were lessons is as good as any.
 const old={...home};delete old.guide;assert.notEqual(save(old,old),false);assert.notEqual(save({...home,guide:['home']},old),false);
 for(const guide of ['home',{},['home','home','job'],['x'],[1]])assert.equal(save({...home,guide},home),false,JSON.stringify(guide));
 assert.equal(packs.length,3)
});

test('Every step says what to do in a few plain words and can be left',()=>{
 for(const name of chapterNames){
  const all=chapters[name],titles=all.map(s=>s.title);assert.equal(new Set(titles).size,titles.length);
  // A part is a handful of steps in a row, and every step has its picture.
  for(const p of partsOf(name)){const at=all.map((s,i)=>s.of===p?i:-1).filter(i=>i>=0);assert.ok(parts[p].name&&at.length>1&&at.length<7&&at.at(-1)-at[0]===at.length-1,p);assert.ok(pictured.includes(parts[p].cover),p)}
  for(const s of all){assert.ok(pictured.includes(s.id),s.id);assert.doesNotMatch(picture(s.id),/undefined|NaN/);assert.equal(!s.of,!!s.big,s.id)}
  for(const s of all){
   for(const mouse of [true,false])for(const ghost of [true,false]){
    const text=s.say({...now,mouse,ghost});assert.ok(text.length>20&&text.length<125,s.title+' '+text.length);assert.doesNotMatch(text,/[—–]|undefined|NaN/);
    if(!mouse)assert.doesNotMatch(text,/chuột|phím/i,s.title)
   }
   // The light has a place to fall on, or the home itself is open.
   assert.ok(s.done?s.at||s.free:true,s.title);
   // Nothing is done yet when the step begins.
   const idle={...now,held:s.place==='deco'};if(s.done&&!s.skip)assert.ok(!s.done(idle,idle),s.title)
  }
 }
 assert.match(guideHTML,/role="dialog"/)
});

test('A player goes on where they stopped, with nothing in hand, for each account and across versions',()=>{
 const at=(who,chapter='home')=>chapters[chapter][stopOf(who,chapter)].id;
 for(const all of Object.values(chapters)){
  assert.equal(new Set(all.map(s=>s.id)).size,all.length);
  // A step that needs the piece in hand names an earlier one that does not.
  for(const [i,s] of all.entries())if(s.keep||s.back)assert.ok(all.findIndex(q=>q.id===s.back&&!q.back)<i&&all.some(q=>q.id===s.back),s.id)
 }
 assert.equal(at('a'),'hello');keepStop('a','home','yard');assert.equal(at('a'),'yard');assert.equal(at('b'),'hello');assert.equal(at('a','job'),'read');
 for(const id of ['drag','buy']){keepStop('a','home',id);assert.equal(at('a'),'pick')}
 // A step that a later version no longer has.
 keepStop('a','home','gone');assert.equal(at('a'),'hello');
 keepStop('a','home','yard');keepStop('a','home');assert.equal(at('a'),'hello')
});

test('A step ends when the player has done it',()=>{
 const step=t=>chapters.home.find(s=>s.title===t);
 assert.ok(step('Đi lại').done({...now,x:1.5},now));assert.ok(!step('Đi lại').done({...now,x:.4},now));
 for(const o of [{yaw:.5},{pitch:.6},{dist:12},{gx:2}])assert.ok(step('Kéo và phóng to').done({...now,...o},now));
 assert.ok(step('Dùng đồ trong nhà').done({...now,using:true},now));assert.ok(step('Dùng đồ trong nhà').done({...now,changes:1},now));
 const cam=step('Đổi góc nhìn');assert.ok(!cam.done({...now,cams:1},now));assert.ok(!cam.done({...now,cams:2},now));assert.ok(cam.done({...now,cams:3},now));assert.notEqual(cam.say({...now,cams:1},now),cam.say(now,now));
 assert.ok(step('Dời đồ đã có').done({...now,ghost:false},now));assert.ok(!step('Dời đồ đã có').done(now,now));assert.ok(step('Xem thử màu').done({...now,trial:true},now));
 const buy=step('Xoay, đổi màu, mua');assert.ok(!buy.done(now,now));assert.ok(buy.done({...now,ghost:false},now));assert.ok(buy.done({...now,held:false},now));
 // A piece from the store room is not for sale: only putting it down counts.
 const own={...now,ghost:false};assert.ok(!buy.done(own,own));
 // The pay in the words is the pay of the game.
 assert.ok(step('Cách làm nhiệm vụ').say(now).includes(String(nestPay.job)+' EXP'))
});
