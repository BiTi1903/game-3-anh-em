import assert from 'node:assert/strict';
import {launchBrowser,localRoutes,site} from './local-pages.mjs';
const browser=await launchBrowser();
try{
const page=await browser.newPage();
await localRoutes(page);
await page.goto(site+'app/offline.html');
const res=await page.evaluate(async site=>{
 const {soundscape}=await import(site+'sound.js');
 let requests=0;
 window.fetch=async()=>{requests++;throw Error('Unexpected sample request')};
 async function render(args,opts={},blocked=false){
  const ctx=new OfflineAudioContext(1,44100*2,44100);
  const player=soundscape({sound:true,...opts},()=>ctx);
  player.prime();
  let voices=0;
  const create=ctx.createOscillator.bind(ctx);
  ctx.createOscillator=()=>{voices++;return create()};
  for(let i=0;i<(blocked?50:1);i++)player.tone(...args);
  const pcm=(await ctx.startRendering()).getChannelData(0);
  const peak=pcm.reduce((p,v)=>Math.max(p,Math.abs(v)),0),energy=Math.sqrt(pcm.reduce((sum,v)=>sum+v*v,0)/pcm.length);
  return {key:args.join(' '),voices,peak:+peak.toFixed(3),rms:+energy.toFixed(4)}
 }
 const records=[];
 for(const args of [['touch'],['tab',2],['back'],['pet:pet',2,4],['pet:greet',2,1],['pet:greet',10,1],['pet:greet',11,1],['pet:play',8,3],['pet:awaken',11,11],['pet:level',14,8],['pet:feed',1,1],['pet:play',1,1],['pan:cut'],['fire',1],['bloomBurst',.6],['setPreview'],['reward']])records.push(await render(args,{},true));
 const silent=await Promise.all([render(['pet:feed',6,2],{petVolume:0}),render(['touch'],{fxVolume:0}),render(['pet:greet',3],{sound:false})]);
 return {requests,records,silent}
},site);
console.log('Web Audio',res.records);
assert.equal(res.requests,0);
assert.ok(res.records.every(i=>i.peak>0&&i.peak<.95&&i.voices>0));
assert.ok(res.silent.every(i=>i.peak===0));
}finally{await browser.close()}
