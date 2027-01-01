import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cleanLook,contrast,defaultLook,looks,lookVars,parts} from '../public/look.js';

const own={id:'custom',bar:'#0b6b4f',end:'#c9587f',soft:'#ffe9f1',go:'#ff8a3d',stars:false};

test('the first paint wears the same colours as the default look',()=>{
 const css=readFileSync(new URL('../public/theme.css',import.meta.url),'utf8');
 for(const [name,value] of Object.entries(lookVars(defaultLook())))
  assert.ok(css.includes(name+':'+value),name+' is not '+value+' in theme.css');
});

test('only a known set or four plain colours reach the players',()=>{
 assert.deepEqual(cleanLook(undefined),{id:'galaxy'});
 for(const id of Object.keys(looks))assert.deepEqual(cleanLook({id,bar:'x'}),{id});
 assert.deepEqual(cleanLook({...own,extra:1}),own);
 for(const bad of [null,'galaxy',{id:'toString'},{...own,stars:1},{...own,bar:'red'},{...own,go:'#fff'},{...own,soft:'#ffffff;}body{display:none'}])
  assert.equal(cleanLook(bad),undefined);
});

test('words stay readable on every set and on odd choices of the owner',()=>{
 const odd=['#000000','#ffffff','#ffff00','#777777','#ff00ff'].map(c=>({...own,...Object.fromEntries(Object.keys(parts).map(k=>[k,c]))}));
 for(const look of [...Object.keys(looks).map(id=>({id})),own,...odd]){
  const v=lookVars(look),name=JSON.stringify(look);
  assert.ok(contrast(v['--ui-soft'],v['--ui-soft-ink'])>=4.5,'soft button '+name);
  assert.ok(contrast(v['--ui-go'],v['--ui-go-ink'])>=4.5,'main button '+name);
  assert.ok(contrast(v['--ui-chosen'],v['--ui-text'])>=4.5,'chosen card '+name);
 }
});

test('The default palette and the saved violet preset use the original galaxy purple',()=>{
 const vars=lookVars(defaultLook());
 assert.equal(vars['--ui-bar'],'#33246b');
 assert.equal(vars['--ui-soft'],'#fbe8f3');
 assert.deepEqual(lookVars({id:'violet'}),vars);
 assert.equal(lookVars({id:'jade'})['--ui-bar'],'#11675f')
});
