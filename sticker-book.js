import {gardenScore} from './farm-catalog.js?v=9f576b73d460';
import {money} from './format.js?v=9f576b73d460';
// Stable chat keys and photo IDs. All goals are lifetime counters, never balances.
export const firstAnimal=12;
export const animals=[
 ['chick','Gà con','Điểm vườn','harvests',3],
 ['cow','Bò sữa','Giao đơn','delivered',2],
 ['puppy','Cún mừng','Ấp Pet','hatched',2],
 ['piglet','Heo đào','Nấu món','cooked',3],
 ['duck','Vịt thủy thủ','Sưu tầm cá','seen',4],
 ['bunny','Thỏ hoa','Điểm vườn','harvests',1400],
 ['panda','Gấu trúc','Pet làm việc','jobs',6],
 ['fox','Cáo lửa','Đi thám hiểm','trips',5],
 ['orca','Cá voi sao','Sưu tầm cá','seen',10],
 ['unicorn','Kỳ lân','Ấp Pet','hatched',12],
 ['drake','Rồng ngọc','Thức tỉnh Pet','awakened',2],
 ['firebird','Phượng vàng','Điểm vườn','harvests',58000]
].map(([key,name,task,field,goal],i)=>({key,name,task,field,goal,id:firstAnimal+i}));
const byKey=new Map(animals.map(a=>[a.key,a]));
export const animalFor=key=>byKey.get(key);
export function stickerProgress(user,a){
 const tank=user?.aquarium;
 const raw=a.field==='seen'?[...(tank?.seen||[]),...(tank?.fish||[]).map(f=>f.id),...(tank?.reserve||[]).map(f=>f.id)]:a.field==='harvests'?gardenScore(user?.farm):user?.farm?.[a.field];
 const count=Array.isArray(raw)?new Set(raw).size:Number.isSafeInteger(raw)?Math.max(0,raw):0;
 const value=Math.min(count,a.goal);
 // A long goal reads as a share on the narrow card. The full count is in `detail`.
 return {open:value>=a.goal,value,goal:a.goal,label:a.task+' · '+(a.goal>999?Math.floor(100*value/a.goal)+'%':value+'/'+a.goal),
  detail:a.task+' '+money(value)+'/'+money(a.goal)}
}
