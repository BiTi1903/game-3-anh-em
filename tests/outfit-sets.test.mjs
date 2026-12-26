import test from 'node:test';
import assert from 'node:assert/strict';
import {setShopPrices} from '../public/closet.js';
import {buySet,wearingSet,setCount,outfitSet,tierOfSet,hasCoreLook} from '../public/outfit-sets.js';
import {validEconomy} from '../worker/economy.js';
import {player} from '../public/player.js';
import {priceOf,lookFor} from '../public/closet.js';

test('All complete sets fit the avatar, preserve pet and pose, and debit only missing items',()=>{
 for(const hero of [0,1])for(let i=0;i<setCount;i++){
  const before=player({hero,coins:40000,farm:{nursery:2,hatched:[3]}});
  before.look[32]=3;before.look[38]=2;
  const offer=outfitSet(before,i);
  assert.equal(offer.missing.length,6);
  before.purchases=offer.missing.slice(0,1);
  const next=structuredClone(before);
  buySet(next,i);
  assert.ok(wearingSet(next.look));
  assert.deepEqual(lookFor(hero,next.look),next.look);
  assert.equal(next.look[32],3);assert.equal(next.look[38],2);
  assert.equal(next.coins,before.coins-offer.price+priceOf(7,next.look[7]));
  assert.ok(validEconomy(next,before));
  const paid=structuredClone(next);buySet(next,i);assert.deepEqual(next,paid);
  const poor=player({hero}),initial=structuredClone(poor);
  assert.equal(buySet(poor,i),null);assert.deepEqual(poor,initial)
 }
});

test('A locked preview can suggest a paid set without lending any piece to a free look',async()=>{
 const {suggestions}=await import('../public/collection.js');
 const {offer,options}=await import('../public/closet.js');
 for(const hero of [0,1]){
  const user=player({hero}),before=structuredClone(user);
  const preview=outfitSet(user,setCount-1);
  const looks=suggestions(user,user.look,21,preview.look);
  assert.equal(looks[0].price,preview.price);
  assert.deepEqual(looks[0].look,preview.look);
  const free=looks.filter(item=>!item.price);
  assert.ok(free.length>=3);
  assert.equal(new Set(free.map(item=>item.look.join())).size,free.length);
  for(const {look} of free){
   assert.equal(look[21],user.look[21]);
   for(const {slot} of options)assert.ok(offer(user,slot,look[slot]).owned,'unowned slot '+slot)
  }
  assert.deepEqual(user,before)
 }
});

test('Previewing the other avatar cannot equip its starter or premium clothing in a save',()=>{
 assert.equal(setCount,46);
 for(const hero of [0,1]){
  const u=player({hero}),other=player({hero:1-hero});
  const names=new Set(Array.from({length:setCount},(_,i)=>outfitSet(u,i).name));
  assert.equal(names.size,setCount);
  for(const look of [other.look,outfitSet(other,setCount-1).look]){
   const next=structuredClone(u);
   next.look[21]=look[21];
   assert.notEqual(lookFor(hero,next.look)[21],look[21]);
   assert.equal(validEconomy(next,u),false)
  }
 }
});

test('Embroidered fabric closes its UV seam and keeps the same normals at the back',async()=>{
 const {surface}=await import('../public/tailoring.js');
 const g=surface([[.15,.48,.44,0,.019],[.3,.34],[.55,.27]],40,8,true);
 const {position,normal,uv}=g.attributes;
 for(let i=0;i<position.count;i+=41){
  for(const a of [position,normal])for(const read of ['getX','getY','getZ'])assert.equal(a[read](i),a[read](i+40));
  assert.equal(uv.getX(i),0);assert.equal(uv.getX(i+40),3)
 }
 assert.equal(g.index.count,2*40*6);
 assert.ok(uv.array.every(Number.isFinite));g.dispose()
});

test('Every outfit builds in both render modes with finite animation transforms',async t=>{
 const {document,Image}=globalThis;
 t.after(()=>Object.assign(globalThis,{document,Image}));
 const ctx=new Proxy({},{get:()=>()=>ctx});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 globalThis.Image=class{};
 const {studio}=await import('../public/models.js');
 const {Scene,RepeatWrapping}=await import('../public/three.module.min.js');
 for(const compact of [true,false]){
  const s=studio({compact,redraw:compact?undefined:()=>{}}),scene=new Scene();
  for(const hero of [0,1])for(let i=0;i<setCount;i++){
   const {look,name}=outfitSet(player({hero}),i);
   const model=s.chef(scene,hero,look,'',true);
   model.animate?.(.7);scene.updateMatrixWorld(true);
   let meshes=0,woven=0;
   scene.traverseVisible(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
    if(o.isMesh)meshes++;
    if(o.material?.map?.wrapS===RepeatWrapping){
     const {uv}=o.geometry.attributes;
     assert.ok(uv&&uv.count===o.geometry.attributes.position.count);
     assert.ok(uv.array.every(Number.isFinite));woven++
    }
   });
   if(i>=16)assert.equal(woven>0,!compact);
   const ceiling=i>=16?59:compact?64:70;
   assert.ok(meshes>0&&meshes<=ceiling,name+' batched meshes '+meshes);
   if(i===0&&!hero&&compact)assert.ok(meshes<60,'Ngọc Lan should batch fixed highlights');
   s.clear(model.a);model.a.removeFromParent()
  }
  s.dispose(scene)
 }
});
test('An old set never costs more than a Hào Quang set, and Dạ Hội keeps its first wings',()=>{
 for(const hero of [0,1]){
  const price=i=>outfitSet(player({hero}),i).price,tier=i=>tierOfSet(i,hero);
  const top=Array.from({length:setCount},(_,i)=>i).filter(i=>tier(i)===5).map(price);
  for(let i=0;i<setCount;i++)if(tier(i)<5)assert.ok(price(i)<Math.min(...top),i+' '+price(i));
  // Bought while the wings were shared with Ngọc Lan: still complete.
  const user=player({hero}),first=outfitSet(user,1),wings='28:'+(13+hero);
  assert.equal(first.missing.length,6);assert.ok(!first.missing.includes(wings));
  user.purchases=first.missing.map(k=>k.startsWith('28:')?wings:k);
  const pack=outfitSet(user,1);
  assert.deepEqual(pack.missing,[]);assert.equal(pack.look[28],13+hero);
  assert.ok(wearingSet(pack.look)&&hasCoreLook(pack.look));assert.ok(wearingSet(first.look))
 }
});
test('A sale changes what a set costs and never its rarity',()=>{
 const tiers=()=>[0,1].map(hero=>Array.from({length:setCount},(_,i)=>tierOfSet(i,hero))),before=tiers(),user=player({hero:0}),price=outfitSet(user,1).price;
 try{setShopPrices({'21:27':1125,'21:28':1125});assert.equal(outfitSet(user,1).price,price-375);assert.deepEqual(tiers(),before)}finally{setShopPrices({})}
});
