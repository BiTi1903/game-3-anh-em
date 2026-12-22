import test from 'node:test';
import assert from 'node:assert/strict';
import {match,play,burst,tick,cols,rows,gardens} from '../public/guard-rules.js';

test('Planting, upgrades and removal respect the match budget',()=>{
 const g=match();
 assert.equal(play(g,0,0),false);
 g.state='playing';
 assert.ok(play(g,0,0));
 assert.equal(play(g,0,1),false);
 assert.ok(play(g,0,0));
 assert.equal(play(g,0,0),false);
 assert.equal(play(g,1,4),false);
 assert.equal(g.energy,70);
 assert.ok(play(g,0,-1));
 assert.equal(g.energy,110);
 assert.equal(g.grid[0],null)
});
test('Burst has a cooldown, pause freezes the entire round',()=>{
 const g=match();g.state='playing';
 assert.equal(burst(g),false);
 tick(g,1/30);
 assert.ok(burst(g));assert.equal(burst(g),false);
 g.state='paused';
 const saved=structuredClone(g);
 tick(g,1/30);assert.deepEqual(g,saved)
});
test('Every garden can be defended through three waves and loses if left alone',()=>{
 for(const stage of gardens.keys())for(const defend of [false,true]){
  const g=match(stage);g.state='playing';
  for(let i=0;i<3600&&g.state==='playing';i++){
   if(defend){
    for(let col=0;col<2;col++)for(let row=0;row<rows;row++){
     const index=row*cols+col;
     if(!g.grid[index])play(g,index,0)
    }
    if(g.enemies.some(e=>e.boss))burst(g)
   }
   tick(g,1/30)
  }
  assert.equal(g.state,defend?'won':'lost');
  if(defend)assert.equal(g.plan[g.next-1].wave,3)
 }
});
test('Sunflowers generate energy and berries slow only their own lane',()=>{
 const g=match();g.state='playing';
 play(g,0,3);play(g,cols,1);
 for(let i=0;i<60;i++)tick(g,1/30);
 assert.ok(g.enemies[0].slow>0);
 for(let i=0;i<121;i++)tick(g,1/30);
 assert.equal(Math.floor(g.energy),104);
 assert.equal(g.enemies[1].slow,0)
});
test('A pumpkin holds an attacker until it breaks',()=>{
 const g=match();g.state='playing';play(g,5,2);
 for(let i=0;i<150;i++)tick(g,1/30);
 assert.ok(g.grid[5].hp<340);
 assert.ok(g.enemies[0].x>5.5);
 for(let i=0;i<510;i++)tick(g,1/30);
 assert.equal(g.grid[5],null)
});
