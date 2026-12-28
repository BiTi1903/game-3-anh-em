import test from 'node:test';
import assert from 'node:assert/strict';
import {groups,score,songOf,songs} from '../public/nest-songs.js';
import {nestEnsemble} from '../public/nest-ensemble.js';
import {canPlay,judgeTap,lanes,near,packNote,percentOf,starsFor,tilesOf,tune,tunePay,validNotes,voices} from '../public/nest-music.js';
import {recorded} from '../public/sound-keys-list.js';
import {acts} from '../public/nest-play.js';
import {items} from '../public/nest-data.js';
import {nestState,validNest} from '../public/nest-rules.js';
import {goldPerExp} from '../public/battle-rewards.js';

test('The save keeps which songs were paid and whom the owner let in, and nothing else gets in',()=>{
 const nest=nestState({start:0,tunes:['jingle','x','jingle'],allow:['a'.repeat(10),'<b>',3]});assert.deepEqual([nest.tunes,nest.allow],[['jingle'],['a'.repeat(10)]]);
 const may=(now,old=nest)=>validNest({nest:{...nest,...now}},{nest:old});
 assert.equal(may({}),0);assert.equal(may({tunes:[songs[0].id,'jingle']}),0);
 for(const tunes of [[],['x','jingle'],['jingle','jingle'],'jingle',[3]])assert.equal(may({tunes}),false,JSON.stringify(tunes));
 assert.equal(may({allow:[]}),0);for(const allow of ['a',['b'],Array.from({length:25},(_,i)=>String(i).padStart(10,'0')),['a'.repeat(10),'a'.repeat(10)]])assert.equal(may({allow}),false);
 for(const s of songs){const {xp,gold}=tunePay(s);assert.ok(xp>0&&gold/xp<=goldPerExp(),s.id)}
});

test('In every song both hands end together, and every note is one an instrument can sound',()=>{
 assert.ok(songs.length>=20);assert.equal(new Set(songs.map(s=>s.id)).size,songs.length);assert.equal(songOf('none'),undefined);
 for(const [k] of groups)assert.ok(songs.some(s=>s.group===k),k);
 for(const s of songs){
  const {right,left,units,length}=score(s);assert.equal(units[0],units[1],s.id);assert.ok(length>=15&&length<=60,s.id+' '+length);
  assert.ok(s.name&&s.by&&s.level>=1&&s.level<=3&&groups.some(([k])=>k===s.group),s.id);
  for(const hand of [right,left])for(const [i,n] of hand.entries()){assert.ok(n.d>0&&n.t>=0&&n.t+n.d<=length+.01&&n.m>=33&&n.m<=96,s.id+' '+JSON.stringify(n));assert.ok(!i||n.t>=hand[i-1].t,s.id)}
 }
});
test('A melody becomes touches that a finger can follow',()=>{
 for(const s of songs){
  const tiles=tilesOf(s);assert.equal(tiles.flatMap(q=>q.notes).length,score(s).right.length,s.id);
  tiles.forEach((q,i)=>{
   const old=tiles[i-1];assert.ok(Number.isInteger(q.lane)&&q.lane>=0&&q.lane<lanes&&q.long>0,s.id);
   if(old){assert.ok(q.t-old.t>=tune.gap/1000-.002,s.id+' '+q.t);assert.equal(q.lane===old.lane,q.m===old.m,s.id+' '+q.t)}
  });
  assert.equal(new Set(tiles.map(q=>q.lane)).size,lanes,s.id)
 }
});
test('A touch is judged by how far it is from its note, and stars follow',()=>{
 assert.equal(judgeTap(0),2);assert.equal(judgeTap(-(tune.perfect+1)/1000),1);assert.equal(judgeTap((tune.good+1)/1000),0);
 assert.equal(percentOf({perfect:0,good:0,total:0}),0);assert.equal(percentOf({perfect:10,good:0,total:10}),100);assert.ok(percentOf({perfect:0,good:10,total:10})<tune.stars[1]);
 assert.deepEqual([0,...tune.stars].map(starsFor),[0,1,2,3])
});
test('Every instrument with songs is a piece the player sits or stands at, with a voice of its own',()=>{
 for(const [id,voice] of Object.entries(voices)){assert.ok(items[id]&&acts[id]&&recorded[voice],id);assert.ok(['keys','strum','mallets','drum'].includes(acts[id].arms),id);assert.ok(canPlay(id))}
 assert.ok(!canPlay('rdrum')&&!canPlay('toString')&&!canPlay())
});
test('Notes arrive in time at the page of a friend, on their instrument, softer from further away',async t=>{
 let now=1000;t.mock.timers.enable({apis:['setTimeout']});t.mock.method(performance,'now',()=>now);
 globalThis.document??={hidden:false};t.after(()=>{delete globalThis.document});
 const sent=[],struck=[],asked=[],words=[];let dropped=0;
 const other=()=>({ready:async k=>{asked.push(k)},strike:(key,o)=>struck.push([key,o]),drop:()=>dropped++});
 const spot={name:'Bo',f:0,x:0,z:0},ui={scene:{crowd:{spot:()=>spot},hero:{f:0,x:0,z:0}},recital:null};
 const band=nestEnsemble({ui,user:{sound:true},keys:{another:other},toast:m=>words.push(m),sendNotes:d=>sent.push(d)});
 band.opening('elise');band.share(64,{at:.05,loud:.9,long:.4});now+=100;band.share(62,{loud:.5,long:.4});assert.equal(sent.length,1);t.mock.timers.tick(350);
 assert.deepEqual(sent,[{t:1000,notes:[],song:'elise'},{t:1000,notes:[[50,64,4,9],[100,62,4,5]]}]);assert.ok(validNotes(sent[1].notes));
 // On the other page the clock shows another time.
 const hear=d=>band.overhear({by:'b',on:'mroyal',t:d.t,tune:d.notes,song:d.song});
 now=90000;hear(sent[0]);await null;assert.deepEqual(asked,['grand']);assert.deepEqual(words,['Bo đang đàn Für Elise.']);
 now=90400;hear(sent[1]);assert.deepEqual(struck.map(([k,o])=>[k,Math.round(o.at*1000)]),[[64,200],[62,250]],'the gap between two notes stays');
 now=90700;hear({t:1350,notes:[[0,60,4,9]]});assert.equal(Math.round(struck[2][1].at*1000),200,'the next parcel follows on the same clock');
 assert.ok(near(spot,{f:0,x:9,z:0})<near(spot,{f:0,x:1,z:0})&&near(spot,{f:1,x:1,z:0})<near(spot,{f:0,x:1,z:0})&&near(null,null)>0);
 t.mock.timers.tick(30000);assert.equal(dropped,1);assert.ok(validNotes([packNote(9999,60,99,9)])&&!validNotes([[0,20,1,1]]))
 band.overhear({by:'c',on:'drums',t:1000,tune:[],song:''});await null;assert.equal(asked.pop(),'kit');assert.equal(words.pop(),'Bo đang đánh trống.');
});
