// What the account layer answers when this device has no room left to save on.
import {after,test} from 'node:test';
import assert from 'node:assert/strict';

const store=new Map(),sent=[],told=[];
let full=false,writes=0,online=false,rev=0;
const badge={dataset:{},textContent:''};
const heard=new Map(),listen=(type,run)=>heard.set(type,[...heard.get(type)||[],run]);
Object.assign(globalThis,{
 location:{hostname:'example.invalid',href:'https://example.invalid/',pathname:'/',search:'',reload(){}},
 localStorage:{getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k),setItem(k,v){
  if(k.startsWith('anh3.d1')||!k)writes++;
  if(full)throw new DOMException('full','QuotaExceededError');
  store.set(k,String(v))
 }},
 document:{hidden:false,documentElement:{classList:{toggle(){}},dataset:{}},body:{classList:{add(){}},dataset:{}},addEventListener:listen,querySelector:q=>q==='#cardLink'?badge:null,querySelectorAll:()=>[]},
 window:{addEventListener:listen,dispatchEvent:e=>{for(const run of heard.get(e.type)||[])run(e)}},
 matchMedia:()=>({matches:false,addEventListener(){}}),
 // Nothing here may wait for real time to pass.
 setInterval:()=>0,
 fetch:async(url,{body})=>{
  if(!online)throw new TypeError('offline');
  const {data,steps}=JSON.parse(body);sent.push({coins:data.coins,steps:steps?.length||0});
  return Response.json({rev:++rev,now:Date.now()})
 }
});
const {playerCloud}=await import('../public/profile.js');
const {player}=await import('../public/player.js');
// A save that is still waiting goes out at its next try, so that the file can end.
after(()=>{full=false;online=true});
const until=async check=>{for(let i=0;i<400&&!check();i++)await new Promise(done=>setTimeout(done,10));assert.ok(check())};
const kept=()=>[...store.values()].some(text=>text.includes('"coins":130'));

test('A save that found no room stays unsaved until a copy of it exists, and goes to the server once',async()=>{
 const user=player({name:'Bé Mây',coins:100});
 const cloud=playerCloud({user,toast:text=>told.push(text),panel(){},act:()=>''});
 assert.equal(cloud.save(),true);
 user.coins=130;full=true;
 // The second answer used to be yes, with the change nowhere but in memory.
 assert.equal(cloud.save(),false);
 const tries=writes;
 assert.equal(cloud.save(),false);assert.ok(writes>tries,'the same progress must be written again');
 assert.equal(told.filter(text=>/lưu tạm/.test(text)).length,1,'one warning for one change');
 assert.ok(!kept());
 let settled=0;listen('progresskept',()=>settled++);
 full=false;
 assert.equal(cloud.save(),true);assert.ok(kept());assert.equal(settled,1);
 // Written once, the copy is not written over and over.
 const quiet=writes;assert.equal(cloud.save(),true);assert.equal(writes,quiet);
 // Full again, this time with a network: the server's answer makes it safe.
 full=true;user.coins=145;assert.equal(cloud.save(0),false);
 online=true;for(const run of heard.get('online'))run();
 await until(()=>sent.some(s=>s.coins===145));await until(()=>settled===2);
 assert.equal(cloud.save(),true);
 await new Promise(done=>setTimeout(done,400));
 assert.equal(sent.filter(s=>s.coins===145).length,1)
});
