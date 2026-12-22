import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {places} from '../public/places.js';
import {photoBook,packProp,unpackProp} from '../public/dish-reward.js';
import {skyline,fighterIcon,blasterIcon,flashSprite} from '../public/arcade-art.js';
import {themes} from '../public/arena-config.js';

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

test('The lobby page shows the same three island names as places.js',()=>{
 const page=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const lobby=page.match(/<nav id="hobbies"[\s\S]*?<\/nav>/)[0];
 const shown=[...lobby.matchAll(/<button data-act="(\w+)">.*?class="placeName">([^<]+)</g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(Object.fromEntries(shown),places);
});
