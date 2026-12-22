import assert from 'node:assert/strict';
import {launchBrowser,localRoutes,site} from './local-pages.mjs';
const browser=await launchBrowser();
try{
const page=await browser.newPage();
await localRoutes(page);
await page.goto(site+'app/offline.html');
const res=await page.evaluate(async site=>{
 const {soundscape}=await import(site+'sound.js');
 const {clips,bankFile}=await import(site+'clips.js');
 const response=await fetch(site+bankFile);
 if(!response.ok)throw Error('Missing '+bankFile);
 const data=await response.arrayBuffer();
 const master=await new OfflineAudioContext(1,44100,44100).decodeAudioData(data);
 const missing=[];
 for(const [name,[at,len]] of Object.entries(clips)){
  const samples=master.getChannelData(0).slice(Math.floor(at*44100),Math.floor((at+len)*44100));
  const peak=samples.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
  if(peak<.08)missing.push(name)
 }

 window.fetch=async()=>new Response(data);
 async function render(args,opts={},blocked=false){
  const ctx=new OfflineAudioContext(1,44100*2,44100);
  let resolve;
  const ready=new Promise(r=>{resolve=r});
  ctx.decodeAudioData=async()=>{resolve();return master};
  const user={sound:true,...opts};
  const player=soundscape(user,()=>ctx);
  player.prime();if(user.sound){await ready;await new Promise(r=>setTimeout(r,0))}
  let samples=0;
  const src=ctx.createBufferSource.bind(ctx);
  ctx.createBufferSource=()=>{const n=src(),start=n.start.bind(n);n.start=(...args)=>{if(n.buffer===master)samples++;start(...args)};return n};
  for(let i=0;i<(blocked?50:1);i++)player.tone(...args);
  const pcm=(await ctx.startRendering()).getChannelData(0);
  const peak=pcm.reduce((p,v)=>Math.max(p,Math.abs(v)),0),energy=Math.sqrt(pcm.reduce((sum,v)=>sum+v*v,0)/pcm.length);
  return {key:args.join(' '),samples,peak:+peak.toFixed(3),rms:+energy.toFixed(4)}
 }
 const records=[];
 for(const args of [['touch'],['tab',2],['back'],['pet:pet',2,4],['pet:greet',2,1],['pet:greet',10,1],['pet:greet',11,1],['pet:play',8,3],['pet:awaken',11,11],['pet:evolve',14,8],['pet:bath',1,1],['pet:brush',1,1],['pan:pour'],['fire',1],['bloomBurst',.6],['setPreview'],['reward']])records.push(await render(args,{},true));
 const silent=await Promise.all([render(['pet:feed',6,2],{petVolume:0}),render(['touch'],{fxVolume:0}),render(['pet:greet',3],{sound:false})]);
 return {missing,records,silent}
},site);
console.log('Web Audio',res.records);
assert.deepEqual(res.missing,[]);
assert.ok(res.records.every(i=>i.peak>0&&i.peak<.95&&i.samples>0));
for(const click of res.records.slice(0,3)){
 assert.equal(click.samples,1);
 assert.ok(click.peak<.22)
}
assert.ok(res.silent.every(i=>i.peak===0));
}finally{await browser.close()}
