import test from 'node:test';
import assert from 'node:assert/strict';
import {crops,floors} from '../public/farm.js';
import {finish} from '../public/steps.js';
import {potShape,cropShape} from '../public/garden-plants.js';
import {isle,pillow,potAt} from '../public/garden-isles.js';

const sound=(g,name)=>{
 assert.ok(g.index.count>0,name+' is empty');const p=g.attributes.position;
 for(const key of Object.keys(g.attributes)){const a=g.attributes[key];for(const x of a.isInterleavedBufferAttribute?a.data.array:a.array)if(!Number.isFinite(x))assert.fail(name+' has a broken '+key)}
 for(const i of g.index.array)if(i>=p.count)assert.fail(name+' points past its corners');
 return g.index.count/3
};
test('Every crop of the 3D garden has a shape for each age',()=>{
 for(const fine of [1,.45])for(let crop=0;crop<crops.length;crop++){
  let most=0;for(const age of ['shoot','leaves','bloom','fruit','ripe'])most=Math.max(most,sound(cropShape(crop,age,fine),crops[crop].name+' '+age));
  assert.ok(most<10000,crops[crop].name+' '+most)
 }
});
test('Every floor of the 3D garden has an island and pots that a phone can draw',()=>{
 for(let n=0;n<floors.length;n++){
  let most=0;for(const fine of [1,.45]){const {solid,water}=finish(isle(n,fine)),k=sound(solid,'island '+n)+sound(pillow(n,fine*.7),'cloud '+n);sound(water,'water '+n);if(fine===1)most=k;else assert.ok(k<most*.75,'The simple island '+n+' is as heavy as the best one')}
  assert.ok(most<75000,'island '+n+' '+most);
  const asleep=finish(isle(n,.45,true));sound(asleep.solid,'sleeping '+n);assert.equal(asleep.water,null);
  for(let rank=0;rank<4;rank++)sound(potShape(n,{style:rank,rank},rank%2>0,1),'pot '+n+' '+rank)
 }
});

test('Nothing of an island stands inside a pot',()=>{
 for(const fine of [1,.45])for(let n=0;n<floors.length;n++){
  const p=finish(isle(n,fine)).solid.attributes.position;
  for(const at of potAt)for(let i=0;i<p.count;i++)if(p.getY(i)>-.2&&p.getY(i)<.9&&Math.hypot(p.getX(i)-at,p.getZ(i))<.5)assert.fail('Island '+n+' reaches into the pot at '+at)
 }
});
