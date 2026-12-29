import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {formerSettings,openSave,packSave,settingFields} from '../public/account-settings.js';
import {mergePartial,mergeProgress} from '../public/save-merge.js';
import {bindFriends,knownFriends,rememberFriend} from '../public/known-friends.js';
import {handleProfile} from '../worker/profiles.js';
globalThis.Image=class {};
const {choices,deviceFields}=await import('../public/preferences.js');

function store(values){
 const box=new Map(Object.entries(values)),real=globalThis.localStorage;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v)}});
 return ()=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value:real})
}

test('Every choice of the settings window travels with the account, except the picture quality',()=>{
 for(const k of choices)assert.ok(settingFields.includes(k),k);
 assert.deepEqual(deviceFields,['graphics','shadows','edges']);
 const user={name:'Mây',sound:false,musicVolume:20,leftHand:true,quietChat:true,coins:5},data=packSave(user);
 assert.deepEqual(data,{name:'Mây',coins:5,settings:{sound:false,musicVolume:20,leftHand:true,quietChat:true}});
 assert.deepEqual(openSave(data),user);
 // The same choices always read the same, so an unchanged save is not sent again.
 assert.equal(JSON.stringify(packSave({coins:1,leftHand:true,sound:true})),JSON.stringify(packSave({coins:1,sound:true,leftHand:true})));
 assert.deepEqual(packSave({coins:1}),{coins:1})
});

test('A device hands over what it kept before settings belonged to the account',()=>{
 const undo=store({'anh3.quietChat':'1','anh3.voiceSpk':'0','anh3.notice':'Bảo trì lúc 9 giờ','anh3.friends.v1':'["0123456789","lạ","abcdefabcd"]'});
 try{
  assert.deepEqual(formerSettings({sound:false,petVolume:10,graphics:'speed'}),{sound:false,petVolume:10,quietChat:true,quietVoice:true,noticeSeen:'Bảo trì lúc 9 giờ'});
  const user={};let saves=0;
  bindFriends(user,()=>saves++);
  assert.deepEqual(knownFriends(),['0123456789','abcdefabcd']);
  rememberFriend('abcdefabcd');rememberFriend('abcdefabcd');
  assert.deepEqual([user.friends,saves],[['abcdefabcd','0123456789'],1]);
  // An account with its own list does not take the one of a borrowed device.
  const other={friends:['1111111111']};bindFriends(other,()=>{});assert.deepEqual(knownFriends(),['1111111111'])
 }finally{undo()}
});

test('Two different sets of choices never count as lost progress',()=>{
 const base={hero:0,coins:5,settings:{sound:true}},local={...base,settings:{sound:false}};
 const merged=mergeProgress(base,local,{...base,coins:9,settings:{sound:true,leftHand:true}},[]);
 assert.deepEqual(merged.data,{hero:0,coins:9,settings:{sound:false}});
 assert.equal(mergePartial(base,{...base,coins:7},{...base,coins:9},[]).dropped,true,'progress still does')
});

test('The server keeps settings, friends, the best garden of the day and half-done rooms, and leaves nonsense out',async()=>{
 const db=new DatabaseSync(':memory:');
 for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
 const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:async()=>s.get(...v),run:async()=>s.run(...v),all:async()=>({results:s.all(...v)})}}}}};
 const ask=async(op,payload,session='')=>{
  const r=await handleProfile(new Request('https://example.invalid/api/profile',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify({op,...payload})}),DB,'local',true);
  const body=await r.json();assert.equal(r.status,200,JSON.stringify(body));return body
 };
 const data={hero:0,look:[],gun:[],coins:0,xp:0},account={account:'may nho',password:'112233'};
 const {session,rev}=await ask('new',{...account,data});
 const kept={settings:{sound:false,musicVolume:20},friends:['0123456789'],guardDay:{day:'2026-12-25',lost:1,time:300},nestDrafts:[{i:24,plan:{f:[],i:[]}}]};
 const saved=await ask('save',{rev,data:{...data,...kept}},session);
 const elsewhere=(await ask('load',account)).data;
 for(const k in kept)assert.deepEqual(elsewhere[k],kept[k]);
 // Repeating the same save after a lost answer is still recognised.
 assert.equal((await ask('save',{rev,data:{...data,...kept}},session)).rev,saved.rev);
 const odd={settings:{sound:'x'.repeat(99),leftHand:{},petVolume:5,admin:true},friends:'all',guardDay:{day:7},nestDrafts:[{i:1,plan:'x'.repeat(70000)},...Array.from({length:9},(_,i)=>({i,plan:{},more:1}))]};
 await ask('save',{rev:saved.rev,data:{...data,...odd}},session);
 const tidy=(await ask('load',account)).data;
 assert.deepEqual([tidy.settings,tidy.friends,tidy.guardDay],[{petVolume:5},[],undefined]);
 assert.deepEqual(tidy.nestDrafts,Array.from({length:6},(_,i)=>({i,plan:{}})))
});

test('A home notifies visitors only after a visible change commits, never twice for a retry',async t=>{
 const {nestState}=await import('../public/nest-rules.js');
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
 const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:async()=>s.get(...v),run:async()=>s.run(...v),all:async()=>({results:s.all(...v)})}}}}};
 const changes=[];
 const post=async(payload,session='')=>{
  const req=new Request('https://example.invalid/api/profile',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(payload)});
  return handleProfile(req,DB,'local',true,id=>changes.push(JSON.parse(db.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).nest.share))
 };
 const data={hero:0,look:[],gun:[],coins:0,xp:0};
 const {session,rev}=await (await post({op:'new',account:'nha sao',password:'112233',data})).json();
 const nest=nestState({start:0});nest.share='all';
 const save={op:'save',rev,data:{...data,nest}};
 const r=await post(save,session);assert.equal(r.status,200,await r.text());
 assert.deepEqual(changes,['all']);
 assert.equal((await post(save,session)).status,200);
 nest.share='none';assert.equal((await post(save,session)).status,409);
 assert.deepEqual(changes,['all']);
 save.rev++;assert.equal((await post(save,session)).status,200);
 save.rev++;save.data.settings={sound:false};assert.equal((await post(save,session)).status,200);
 assert.deepEqual(changes,['all','none'])
});
