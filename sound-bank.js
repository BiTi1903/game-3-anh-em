import {packs} from './sound-list.js?v=dab400c51a51';
// Every clip is a recording kept in a small pack. A pack is downloaded the first
// time one of its clips is needed and sw.js then keeps it on the device. A clip
// is decoded when it is first heard. scripts/sound/ builds the packs.
const home=new Map(),takes=new Map();
for(const [pack,line] of Object.entries(packs))for(const word of line.split(' ')){
 const [name,count]=word.split(':');home.set(name,pack);takes.set(name,Number(count)||1)
}
export const known=name=>home.has(name);
export const takesOf=name=>takes.get(name)||1;
// 'pet-7/call' names its pack. Other clips are found through the list.
export const packOf=clip=>clip.includes('/')?clip.split('/')[0]:home.get(clip.replace(/~\d$/,''));
const entry=clip=>clip.includes('/')?clip.split('/')[1]:clip.replace('~','');

async function download(pack){
 // Only the button sounds are wanted at once. The large packs let the game go first.
 const response=await fetch('art/sound/'+pack+'.bin',{priority:pack==='ui'?'auto':'low'});
 if(!response.ok)throw Error('Chưa tải được âm thanh '+pack);
 return response.arrayBuffer()
}
// Four bytes with the length of the index, the index, then the clips.
export function openPack(data){
 const size=new DataView(data).getUint32(0,true),index=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)));
 return name=>{const row=index[name];if(!row)throw Error('Không có tiếng '+name);return data.slice(4+size+row[0],4+size+row[0]+row[1])}
}
// The encoder leaves some silence at the front and each browser keeps a
// different amount of it. Find where the sound really begins.
export function firstSound(samples,rate){
 const reach=Math.min(samples.length,Math.floor(rate*.12));let peak=0;
 for(let i=0;i<samples.length;i+=3)peak=Math.max(peak,Math.abs(samples[i]));
 for(let i=0;i<reach;i++)if(Math.abs(samples[i])>peak*.012)return Math.max(0,i/rate-.002);
 return 0
}
export function soundBank(load=download,limit=90){
 const files=new Map(),clips=new Map();let held=0;
 function file(pack){
  let promise=files.get(pack);
  if(!promise){
   promise=load(pack).then(openPack);files.set(pack,promise);
   // Offline or a weak signal: forget the attempt so a later tap tries again.
   promise.catch(()=>setTimeout(()=>files.delete(pack),4000))
  }
  return promise
 }
 const decode=(ctx,data)=>new Promise((done,fail)=>{ctx.decodeAudioData(data,done,fail)?.catch?.(fail)});
 // Buttons stay decoded. Of the rest, the clips heard longest ago are dropped.
 function tidy(){
  for(const [key,clip] of clips){
   if(held<=limit)return;
   if(!clip.buffer||packOf(key)==='ui')continue;
   clips.delete(key);held-=clip.buffer.duration
  }
 }
 // Returns {buffer,from} when the clip is ready, or a promise of it. A long
 // clip that is heard once in a while is not kept: `once` leaves it to the caller.
 function clip(ctx,key,once=false){
  let hit=clips.get(key);
  if(hit&&hit.ctx===ctx){
   clips.delete(key);clips.set(key,hit);return hit.buffer?hit:hit.wait
  }
  hit={ctx};clips.set(key,hit);
  hit.wait=(async()=>{
   const read=await file(packOf(key)),buffer=await decode(ctx,read(entry(key)));
   hit.from=firstSound(buffer.getChannelData(0),buffer.sampleRate);hit.buffer=buffer;hit.wait=null;
   if(once)clips.delete(key);
   else{held+=buffer.duration;tidy()}
   return hit
  })();
  hit.wait.catch(()=>{if(clips.get(key)===hit)clips.delete(key)});
  return hit.wait
 }
 return {clip,warm:pack=>file(pack).then(()=>{},()=>{})}
}
