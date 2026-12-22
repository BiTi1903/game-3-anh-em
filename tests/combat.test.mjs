import test from 'node:test';
import assert from 'node:assert/strict';
let now=0, tick;
const handlers={};
const g=new Proxy({},{get:(_,k)=>()=>{}});
const el={getContext:()=>g,firstElementChild:{style:{}}};
globalThis.document={addEventListener(){},querySelector:()=>el,createElement:()=>el};
globalThis.window={addEventListener:(k,fn)=>handlers[k]=fn};
globalThis.Path2D=class{};
globalThis.Image=class{async decode(){}};
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};
globalThis.setInterval=f=>{tick=f;return 1};
globalThis.clearInterval=()=>{};
globalThis.performance={now:()=>now};
const {startGame,stopGame,gameFrame,gunStats,pauseGame,boost,advanceShot,bulletSpeed}=await import('../public/play.js');
const {arenaMaps}=await import('../public/arena-config.js');
const people=[0,1,2,3].map(id=>({id,name:'Pilot '+id,look:[0,0,0,0,0,0,0],hero:id,gun:[0,0,0],ctrl:[0,0,0,0,0,0]}));
const options={me:0,owner:true,user:{assist:true},tone(){},getPlayers:()=>people};
function advance(ms,step=25){while(ms>0){const d=Math.min(ms,step);now+=d;ms-=d;tick();if(!gameFrame())return}}
test('Timer, pause and full solo battle with manual fire on all four maps',()=>{
 for(const arena of arenaMaps){
  let result;startGame({...options,arena,members:people.slice(0,1),end:f=>result=f});
  pauseGame(true);advance(3000);assert.equal(gameFrame().time,93);pauseGame(false);
  advance(3250,250);handlers.keydown({code:'Space',preventDefault(){}});
  advance(1500,250);handlers.keyup({code:"Space"});advance(250,250);assert.equal(gameFrame().time,88);
  assert.equal(gameFrame().p.length,4);assert.ok(gameFrame().p[0].ammo<16);
  advance(89000,300);assert.equal(result.time,0);
  const kills=result.p.reduce((s,p)=>s+p.k,0),deaths=result.p.reduce((s,p)=>s+p.d,0);
  assert.equal(kills,deaths);assert.ok(kills>0);
  assert.ok(result.p.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))
 }
});
test('Four real slots, fire, damage, reloading, movement and upgrade effects',()=>{
 startGame({...options,arena:0,members:people,end:()=>{}});
 assert.equal(gameFrame().p.some(p=>p.bot),false);
 const gun=gunStats([4,4,4]);assert.ok(gun.damage===2&&gun.reload<1.2&&gun.delay<.2&&gun.mag>16);
 people[1].ctrl=[-1,0,-1,0,1,0];advance(4200);
 const player=gameFrame().p[1];assert.ok(player.x<1222&&player.ammo<16);
 assert.equal(gameFrame().p[2].ammo,16);stopGame()
})
test('Shots reflect once on cover, boundary and corner, then stop on second contact',()=>{
 assert.ok(bulletSpeed<795);assert.deepEqual(arenaMaps,[0,3,4,6]);
 const shot={x:36,y:120,dx:bulletSpeed,dy:0,life:3};
 const walls=[[100,90,40,100]],b={...shot};
 advanceShot(b,.11,walls);
 assert.ok(b.life>0&&b.bounced&&b.dx<0&&b.x<97);
 // A guest predicting from a serialized host frame must not bounce again.
 const guest=JSON.parse(JSON.stringify(b));
 for(const bullet of [b,guest])advanceShot(bullet,.14,walls);
 assert.equal(b.life,0);assert.deepEqual(guest,b);
 for(const [dx,dy] of [[-bulletSpeed,0],[0,-bulletSpeed],[-bulletSpeed,-bulletSpeed]]){
  const edge={x:40,y:46,dx,dy,life:3};
  advanceShot(edge,.06,[]);
  assert.ok(edge.bounced&&edge.life>0);
  assert.equal(edge.dx,Math.abs(dx));assert.equal(edge.dy,Math.abs(dy))
 }
 const target={x:68,y:120,id:2},returning={...shot,x:88,from:1};
 advanceShot(returning,.014,walls);
 assert.equal(advanceShot(returning,.05,walls,[target]),target);
 assert.equal(returning.life,0)
});
test('Each player has 10 HP, a two-charge speed boost and cannot spend charges twice from one tap',()=>{
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 startGame({...options,arena:0,members:people,end(){}});
 assert.ok(gameFrame().p.every(p=>p.health===10&&p.boosts===2));
 advance(3050);boost();advance(250);const boosted=gameFrame().p[0];
 assert.equal(boosted.boosts,1);assert.ok(boosted.sprint>1.5);advance(2010);
 boost();advance(250);assert.equal(gameFrame().p[0].boosts,0);advance(2050);boost();advance(100);
 assert.equal(gameFrame().p[0].sprint,0);stopGame()
});
test('A hit costs exactly 2 HP and respawn restores the two speed charges',()=>{
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 startGame({...options,arena:0,members:people,end(){}});
 people[3].ctrl=[0,0,0,-1,1,0];
 advance(3050);boost();advance(665);assert.equal(gameFrame().p[0].health,8);
 advance(900);assert.ok(gameFrame().p[0].dead>0);people[3].ctrl=[0,0,0,0,0,0];
 advance(2600);assert.equal(gameFrame().p[0].health,10);assert.equal(gameFrame().p[0].boosts,2);stopGame()
})

test('Vertical aim affects shots, cover, ground impacts and hits on other players',()=>{
 const shot={x:36,y:120,dx:bulletSpeed,dy:0,life:3,height:1.63};
 const down={...shot,rise:-10},up={...shot,rise:10};
 advanceShot(up,.2,[[100,90,40,100]]);
 advanceShot(down,.11,[[100,90,40,100]]);
 assert.ok(down.bounced&&down.dx<0&&down.height>0&&down.x<100);
 advanceShot(down,.1,[]);assert.equal(down.life,0);assert.equal(down.height,0);
 const floor={...shot,rise:-10};advanceShot(floor,.2,[]);
 assert.equal(floor.life,0);assert.equal(floor.height,0);
 assert.ok(up.height>3&&up.x>100);assert.ok(up.life>0);
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 people[3].ctrl=[0,0,0,-1,1,0,0,.35];
 startGame({...options,arena:0,members:people,end(){}});
 advance(4500);
 assert.equal(gameFrame().p[0].health,10);assert.ok(gameFrame().b.some(b=>b.height>3));
 people[3].ctrl[7]=0;advance(1550);
 assert.ok(gameFrame().p[0].health<10);
 stopGame()
});

test('Host releases remote fire after an interruption and sends compact motion only on request',()=>{
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 let last=now;
 startGame({...options,arena:0,members:people,lastSync:()=>last,end(){}});
 advance(3100);last=now;
 people[1].ctrl=[0,0,1,0,1,0,0,.28];
 advance(500);
 const fired=gameFrame().p[1].ammo;
 assert.ok(fired<16&&fired>0);
 advance(5000);assert.equal(gameFrame().p[1].ammo,fired);
 const compact=gameFrame(true);
 assert.ok(compact.compact);assert.equal(compact.p[1].look,undefined);
 assert.equal(compact.p[1].pitch,.28);
 assert.deepEqual(gameFrame().p[1].look,people[1].look);
 last=now;advance(260);assert.ok(gameFrame().p[1].ammo<fired);
 stopGame()
});

test('Press, cap, release, tap and pause are distinct actions, with no automatic shot',async()=>{
 const {chargedShot,chargeLimit,localInput}=await import('../public/play.js');
 const tap=chargedShot(0),full=chargedShot(2000);
 assert.equal(chargeLimit,2000);assert.equal(tap.radius,0);assert.equal(tap.damage,2);
 assert.ok(full.speed>tap.speed&&full.radius>chargedShot(500).radius);
 assert.deepEqual(full,chargedShot(4500));
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 startGame({...options,arena:0,members:people,end(){}});
 advance(3150);
 const down=()=>handlers.keydown({code:'Space',preventDefault(){}}),up=()=>handlers.keyup({code:'Space'});
 down();advance(2400);assert.equal(gameFrame().p[0].ammo,16);
 up();assert.deepEqual(localInput().slice(8),[1,2000,0,0]);advance(25);
 assert.equal(gameFrame().b[0].power,1);
 advance(760);assert.equal(gameFrame().p[0].ammo,15);
 down();up();advance(25);
 assert.equal(gameFrame().b[0].power,0);
 advance(500);down();pauseGame(true);up();pauseGame(false);advance(500);
 assert.equal(gameFrame().p[0].ammo,14);stopGame()
});

test('A repeated remote release explodes once and reports the direction of the hit',async()=>{
 const {damageDirection}=await import('../public/play.js');
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 startGame({...options,arena:0,members:people,end(){}});
 advance(5200);
 people[3].ctrl=[0,0,1,0,0,0,0,0,1,2000,-.5,0];
 advance(430);const f=gameFrame();
 assert.equal(f.p[0].health,4);assert.equal(f.bursts.length,1);assert.equal(f.bursts[0].power,1);
 assert.ok(damageDirection(f.p[0].hitAngle,0)[0]>.99);
 assert.ok(damageDirection(f.p[0].hitAngle,Math.PI/2)[1]<-.99);
 advance(1000);assert.equal(gameFrame().p[3].ammo,15);
 assert.equal(gameFrame().p[0].health,4);stopGame()
});
