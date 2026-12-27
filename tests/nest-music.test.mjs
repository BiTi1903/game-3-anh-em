import test from 'node:test';
import assert from 'node:assert/strict';
import {groups,score,songOf,songs} from '../public/nest-songs.js';
import {canPlay,judgeTap,lanes,percentOf,starsFor,tilesOf,tune,voices} from '../public/nest-music.js';
import {recorded} from '../public/sound-keys-list.js';
import {chores as acts} from '../public/nest-chores.js';
import {items} from '../public/nest-data.js';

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
 for(const [id,voice] of Object.entries(voices)){assert.ok(items[id]&&acts[id]&&recorded[voice],id);assert.ok(['keys','strum','mallets'].includes(acts[id].arms),id);assert.ok(canPlay(id))}
 assert.ok(!canPlay('rdrum')&&!canPlay('toString')&&!canPlay())
});
