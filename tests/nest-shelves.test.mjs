import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cosy,items,skins} from '../public/nest-data.js';
import {gradeNames,listed} from '../public/nest-grades.js';
import {costOf} from '../public/nest-price.js';
import * as view from '../public/nest-view.js';

const state=own=>({level:15,own,shine:{},skins:[],manors:[]}),seen=(own={},placed={})=>({state:state(own),placed,user:{coins:9000,gems:90}});
const rising=list=>list.every((n,i)=>!i||n>=list[i-1]);
const shown=html=>[...html.matchAll(/data-(?:item|skin)="(\w+)"/g)].map(m=>m[1]);

test('Every piece has a grade, and the lists name only pieces that exist, once',()=>{
 for(const q of Object.values(items))assert.ok(gradeNames[q.tier],q.id);
 assert.deepEqual(listed.filter(id=>!items[id]),[])
});

test('Special shelves and vehicles go by price, the others by grade and then price',()=>{
 for(const tab of ['ngoc','canh','nhac','ho','xe'])for(const coin of ['coin','gem'])
  assert.ok(rising(shown(view.fineShelf(view.listOf(tab,seen()),{...seen(),coin})).map(id=>costOf(items[id]))),tab+' '+coin);
 for(const tab of ['ngu','bep','den','vuon','viet','@sang']){
  const list=view.listOf(tab,seen()).map(id=>items[id]);
  assert.ok(rising(list.map(q=>q.tier)),tab);
  for(const t of gradeNames.keys())assert.ok(rising(list.filter(q=>q.tier===t&&!q.gems).map(costOf)),tab+t)
 }
 // The level that opens a piece is not its grade.
 assert.ok(items.chandelier.level<items.racecar.level&&items.chandelier.tier>items.racecar.tier);
 const kho=view.listOf('kho',seen({mug:1,grand:1,sofa3:1}));assert.deepEqual(kho,['grand','sofa3','mug'])
});

test('A shelf keeps every piece under the name of its grade, stairs in front',()=>{
 const ids=view.listOf('khach',seen()),html=view.shelf('khach',ids,seen());
 assert.deepEqual(shown(html),ids);
 assert.deepEqual([...html.matchAll(/data-tier="(\w+)"/g)].map(m=>m[1]),['thang','0','1','2','3'])
});

test('A card says how many are owned and what the next one adds',()=>{
 const none=view.card('sofa2',seen()),some=view.card('sofa2',seen({sofa2:3},{sofa2:2})),{comfort}=items.sofa2;
 assert.doesNotMatch(none,/nsOwn/);assert.match(none,new RegExp('\\+'+comfort+'<'));
 assert.match(some,/Có 3</);assert.match(some,/Kho 1</);assert.match(some,new RegExp('\\+'+Math.round(comfort*cosy.repeat/100)+'<'));
 assert.doesNotMatch(view.card('sofa2',{...seen({sofa2:3}),free:true}),/nsOwn|nsPlus/)
});

test('Finishes of the shop go by price, gifts and those of grand homes come after',()=>{
 for(const k of ['w','f','g']){
  const list=shown(view.swatches(k,seen())).map(key=>skins[k][key.slice(1)]),shop=list.filter(p=>!p.only&&!p.manor);
  assert.deepEqual(list.slice(0,shop.length),shop);assert.ok(rising(shop.map(costOf)),k)
 }
});
