import {numbers} from './numbers.js?v=9f576b73d460';
import {score} from './nest-songs.js?v=9f576b73d460';
// Playing a song on an instrument of Tổ Ấm: which instrument sounds how, how a
// melody becomes the notes that are tapped, and how well they were tapped.
export const tune=numbers('nest.tune',{area:'nest',title:'Tổ Ấm · Đánh đàn',note:'Cách chấm nốt khi người chơi tự đánh theo nhịp. Đánh đàn không có thưởng.'},{
 perfect:[90,'Tuyệt khi lệch không quá',{unit:'phần nghìn giây',min:20,max:400}],
 good:[210,'Được khi lệch không quá',{unit:'phần nghìn giây',min:40,max:600}],
 gap:[240,'Hai lần chạm cách nhau ít nhất',{unit:'phần nghìn giây',min:80,max:1000,note:'Nốt dày hơn thì một lần chạm đánh cả cụm.'}],
 fall:[1900,'Nốt rơi từ trên xuống mất',{unit:'phần nghìn giây',min:600,max:6000}],
 stars:[[50,75,92],'Điểm cần có',{unit:'%',min:1,max:100,rising:true,names:['1 sao','2 sao','3 sao']}]
});
// The recordings and the look of each instrument. An item that is not here has no songs.
export const voices={
 piano:'upright',grand:'grand',ipiano:'crystal',hharp:'harp',guitar:'guitar',
 mroyal:'grand',mrose:'grand',mgalaxy:'crystal',maqua:'crystal',mneon:'neon',mtranh:'tranh',mswan:'harp',mxylo:'marimba'
};
export const canPlay=id=>Object.hasOwn(voices,id||'');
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
