import {numbers,derive} from './numbers.js?v=5cec4f74cb7c';
const turn=numbers('games.turn',{area:'games',title:'Cờ Caro, đánh bài, bi-a'},{seconds:[20,'Thời gian mỗi lượt',{time:'s',min:5,max:600}]});
export let turnMs;
derive(()=>{turnMs=turn.seconds*1000});
export function showClock(clock,until){
 const ms=until-Date.now(),left=Math.max(0,Math.ceil(ms/1000));
 if(clock&&clock.textContent!==left+' giây'){
  clock.textContent=left+' giây';
  clock.style.setProperty('--turn',Math.min(360,360*left*1000/turnMs)+'deg');
  clock.classList.toggle('urgent',left<=5)
 }
 return ms<=0
}
