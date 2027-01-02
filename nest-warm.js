import {softwareDriver} from './render.js?v=8acb9f0976c7';
import {readyHome} from './nest-kept.js?v=8acb9f0976c7';
// What the first visit to Tổ Ấm waits for, fetched while the lobby is idle so that the way in
// is short. Then the home itself is made, see readyHome(). Sounds are left out, nobody waits for them.
const places={
 drawn:['nest-house.webp','nest-cosmos.webp','nest-worlds.webp','nest-clouds.webp',...['ray','dolphin','whale','dragon','stag','unicorn','fox','lion'].map(name=>'beast-'+name+'.bin')],
 painted:['nest-house.webp','nest-night.webp','nest-day.webp','nest-worlds.webp','nest-signs.webp']
};
let fetched=false;
// One after the other, once. `stop` says that the player is busy with something else by now,
// `busy` also that a finger was on the lobby a moment ago: the home waits for that as well.
export async function warmHome(stop,user,busy=stop){
 if(!fetched)for(const file of places[softwareDriver()?'painted':'drawn']){
  if(stop())return;
  try{const r=await fetch('art/'+file,{priority:'low'});if(!r.ok)return;await r.arrayBuffer()}catch{return}
 }
 fetched=true;
 if(user&&!busy())await readyHome(user,busy)
}
