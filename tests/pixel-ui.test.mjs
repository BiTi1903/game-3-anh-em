import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {places} from '../public/places.js';
import {islesPage} from '../public/isles.js';
import {photoBook,packProp,unpackProp} from '../public/dish-reward.js';
import {skyline,fighterIcon,blasterIcon,flashSprite} from '../public/arcade-art.js';
import {themes} from '../public/arena-config.js';
import {brief,span,time} from '../public/farm-controls.js';

test('Both photo rooms work before the first kitchen visit and accept old and new recipes',()=>{
 assert.deepEqual(photoBook({}),[]);
 const rec={name:'Pizza',d:{kind:'pizza',pieces:[]}};
 const notebook=[{kind:'cup',parts:[{id:'jelly'},{id:'milk'}]},{kind:'cake',parts:[]},{kind:'pizza',size:30,parts:[{id:'ham',x:1,z:2}]}];
 const props=photoBook({notebook,book:[rec]});
 assert.equal(props.length,4);
 assert.deepEqual(props[0].d.parts.map(p=>p.id),['jelly','milk']);
 assert.equal(props[1].d.kind,'cake');
 assert.equal(props[2].d.parts[0].id,'ham');
 for(const {d} of props.slice(0,3))assert.deepEqual(unpackProp(packProp({...d,by:2,private:true})),d);
 const raw=JSON.stringify({kind:'cake',size:800,parts:Array(70).fill({id:'icing',x:300})});
 const cake=unpackProp(raw);
 assert.equal(cake.parts.length,48);assert.equal(cake.size,42);assert.equal(cake.parts[0].x,.42);
 assert.deepEqual(props[3],rec)
});

test('Pixel assets use whole texels across all biomes, fixed garments and weapon options',t=>{
 const doc=globalThis.document;
 t.after(()=>{globalThis.document=doc});
 globalThis.document={createElement(){
  const paints=new Set();
  const context={fillRect(...rect){
   assert.ok(rect.every(Number.isInteger));paints.add(this.fillStyle)
  }};
  return {paints,getContext:()=>context}
 }};
 const biomes=Object.entries(themes).map(([arena,theme])=>skyline(theme,Number(arena)));
 assert.ok(biomes.every(canvas=>canvas.width===960&&canvas.paints.size>8));
 const look=[];look[7]=2;look[21]=1;look[8]=7;look[22]=1;look[28]=1;
 const fighter=fighterIcon({hero:0,look});
 assert.ok(fighter.paints.has('#98513f')&&fighter.paints.has('#fff0e8'));
 look[8]=0;look[22]=0;
 assert.deepEqual(fighterIcon({hero:0,look}).paints,fighter.paints);
 assert.equal(flashSprite().width,65);
 const hero={hero:1};
 const bare=blasterIcon(hero,{charm:false,scope:false,muzzle:false,laser:false});
 assert.ok(blasterIcon(hero).paints.size>bare.paints.size)
});

test('Đảo Kỳ Bí shows the same three island names as places.js',()=>{
 const shown=[...islesPage().matchAll(/<button data-act="(\w+)".*?class="placeName">([^<]+)</g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(Object.fromEntries(shown),places);
});

// The two Nunito files hold every weight, so a rule that names none falls back
// to a thin or a synthetic one. Below 12 px Vietnamese marks run together.
test('Every text rule names its weight and keeps at least 12 px',()=>{
 const folder=new URL('../public/',import.meta.url),wrong=[];
 for(const file of readdirSync(folder).filter(f=>f.endsWith('.css'))){
  const css=readFileSync(new URL(file,folder),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/@font-face\{[^}]*\}/g,'');
  for(const [,value] of css.matchAll(/[{;\s]font:([^;}]*)/g)){
   if(/Nunito/.test(value)&&!/Titan/.test(value)&&!/\b[5-9]\d\d\b/.test(value))wrong.push(file+' '+value);
   const size=value.match(/(?:^|\s)([\d.]+)px/);
   if(size&&+size[1]<12&&+size[1]>0)wrong.push(file+' '+value)
  }
  for(const [,size] of css.matchAll(/font-size:([\d.]+)px/g))if(+size<12&&+size>0)wrong.push(file+' font-size '+size);
  // A comma with nothing after it swallows the next rule.
  if(/,\s*(\n\s*\n|\})/.test(css.replace(/\([^)]*\)/g,'')))wrong.push(file+' has an open list of selectors')
 }
 assert.deepEqual(wrong,[])
});

test('A clock is spoken in words and only shortened where the words do not fit',()=>{
 assert.equal(time(398e3),'6 phút 38 giây');assert.equal(time(28740e3),'7 giờ 59 phút');assert.equal(time(9e3),'9 giây');
 assert.equal(brief(398e3),'6:38');assert.equal(brief(9e3),'9 giây');assert.equal(brief(28740e3),'7 giờ 59');assert.equal(time(120e3),'2 phút');assert.equal(time(63e3),'1 phút 3 giây');assert.equal(span(1440e3),'24 phút');assert.equal(span(144e3),'2 phút 24 giây')
});
