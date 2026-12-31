import {tune} from './nest-pay.js?v=f5b8d2bf8700';
import {score} from './nest-songs.js?v=f5b8d2bf8700';
import {payRate} from './battle-rewards.js?v=f5b8d2bf8700';
// Playing a song on an instrument of Tổ Ấm: which instrument sounds how, how a
// melody becomes the notes that are tapped, and how well they were tapped.
export {tune};
export const tunePay=song=>({xp:tune.xp[song.level-1],gold:tune.gold[song.level-1]});
payRate(()=>Math.max(...tune.gold.map((g,i)=>g/tune.xp[i])));
// The recordings and the look of each instrument. An item that is not here cannot be played.
export const voices={
 piano:'upright',grand:'grand',ipiano:'crystal',hharp:'harp',guitar:'guitar',
 mroyal:'grand',mrose:'grand',mgalaxy:'crystal',maqua:'crystal',mneon:'neon',mtranh:'tranh',mswan:'harp',mxylo:'marimba',
 drums:'kit'
};
export const canPlay=id=>Object.hasOwn(voices,id||'');
// The drums have no tune to follow. They are only played freely.
export const freeOnly=id=>canPlay(id)&&voices[id]==='kit';
export const lanes=4;
// Higher notes lie further right, seen against the notes around them. A new
// note never stays in the lane of the one before, a repeated one always does.
function placeLanes(tiles){
 let last=null;
 tiles.forEach((tile,i)=>{
  const near=tiles.slice(Math.max(0,i-5),i+6).map(q=>q.m),low=Math.min(...near),high=Math.max(...near);
  let lane=high===low?1:Math.min(lanes-1,Math.floor((tile.m-low)/(high-low+.01)*lanes));
  if(last){
   if(tile.m===last.m)lane=last.lane;
   else if(lane===last.lane){const up=tile.m>last.m;lane+=up?1:-1;if(lane<0)lane=1;if(lane>=lanes)lane=lanes-2}
  }
  tile.lane=lane;last=tile
 });
 return tiles
}
// Notes that follow each other faster than a finger can go are one touch.
export function tilesOf(song,gap=tune.gap/1000){
 const {right}=score(song),tiles=[];
 for(const n of right){
  const last=tiles.at(-1);
  if(last&&n.t-last.t<gap-.001)last.notes.push(n);else tiles.push({t:n.t,m:n.m,notes:[n]})
 }
 tiles.forEach((q,i)=>{const end=q.notes.at(-1);q.long=Math.max(.12,Math.min((tiles[i+1]?.t??Infinity)-q.t,end.t+end.d-q.t))});
 return placeLanes(tiles)
}
// 2 is right on time, 1 is good enough, 0 is neither. `off` in seconds.
export const judgeTap=off=>{const ms=Math.abs(off)*1000;return ms<=tune.perfect?2:ms<=Math.max(tune.good,tune.perfect)?1:0};
export const percentOf=({perfect,good,total})=>total?Math.round((perfect+good*.6)/total*100):0;
export const starsFor=percent=>tune.stars.filter(n=>percent>=n).length;
// Notes on their way to the others at home: [milliseconds after the parcel began,
// key, tenths of a second, loudness out of ten]. The server lets nothing else through.
export const parcel={every:350,most:24};
const whole=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
export const packNote=(after,key,long,loud)=>[whole(after,0,1500),key,whole(long*10,1,80),whole(loud*10,1,10)];
export const unpackNote=([after,key,long,loud])=>({after,key,long:long/10,loud:loud/10});
const within=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
export const validNotes=list=>Array.isArray(list)&&list.length<=parcel.most&&list.every(n=>Array.isArray(n)&&n.length===4&&within(n[0],0,1500)&&within(n[1],21,108)&&within(n[2],1,80)&&within(n[3],1,10));
export const validTune=d=>validNotes(d.notes)&&within(d.t,0,1e10)&&(d.song===undefined||typeof d.song==='string'&&/^\w{0,20}$/.test(d.song));
// How loud a player sounds from where somebody stands: {f, x, z} of each.
export function near(from,to){
 if(!from||!to)return .5;
 const away=Math.hypot(from.x-to.x,from.z-to.z);return Math.max(.25,1/(1+(away/7)**2))*(from.f===to.f?.85:.4)
}
