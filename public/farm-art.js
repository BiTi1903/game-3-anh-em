// Art atlases use a 4 × 4 grid. Keep labels in HTML for accessibility.
const cells={leaves:12};
const tile=(sheet,id)=>'<i aria-hidden="true" class="'+sheet+'" style="background-position:'+((id%3)*50)+'% '+(Math.floor(id/3)*50)+'%"></i>';
export const farmIcon=id=>tile('illustration farmIcon',id);
export const gleam=id=>tile('gleam',id);
export function aura(id,level){
 if(!id)return '';
 const kind=[0,2,4,1,4,3,3,7,3,1,5,0,7,5,5,1,8,3,2,7,3,0,4,8,3,4,5,0,1,7,4,3,2][id]??0;
 return gleam(kind)+(level>=3?gleam(0):'')+(level>=6?gleam(kind):'')+(level>=9?gleam(7):'')+(level===10?gleam(6):'')
}
function sprite(sheet,id){
 return '<i aria-hidden="true" class="illustration '+sheet+'" style="background-position:'+((id%4)*100/3)+'% '+(Math.floor(id/4)*100/3)+'%"></i>'
}
export const art=id=>id==='food'?farmIcon(7):id==='star'?farmIcon(6):id==='egg'
 ?'<img class="illustration" src="art/pet-egg.webp" alt="Trứng pet">'
 :typeof id==='number'&&id>=12?sprite('produce rareCrop rare'+id,[1,11,5][id-12])
 :sprite('produce',cells[id]??id);
export const emblem=id=>sprite('badgeArt',id);
