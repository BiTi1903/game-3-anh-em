import {softwareDriver} from './render.js?v=efd8852fa77c';
// What the first visit to Tổ Ấm waits for, fetched while the lobby is idle so that the way in
// is short. Only the files: no scene is made. Sounds are left out, nobody waits for them.
const places={
 drawn:['nest-house.webp','nest-cosmos.webp','nest-worlds.webp','nest-clouds.webp',...['ray','dolphin','whale','dragon','stag','unicorn','fox','lion'].map(name=>'beast-'+name+'.bin')],
 painted:['nest-house.webp','nest-night.webp','nest-day.webp','nest-worlds.webp','nest-signs.webp']
};
// One after the other. `stop` says that the player is busy with something else by now.
export async function warmHome(stop){
 for(const file of places[softwareDriver()?'painted':'drawn']){
  if(stop())return;
  try{const r=await fetch('art/'+file,{priority:'low'});if(!r.ok)return;await r.arrayBuffer()}catch{return}
 }
}
