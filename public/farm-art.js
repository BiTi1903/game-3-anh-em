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
// The outing of each island as a small flat mark: butterfly, shell, honey, star.
const outingShapes=[
 '<path fill="#ff8fb4" d="M11 12C8 4 2 4 2 9q0 4 6 4-4 1-4 4 0 4 7-3zM13 12c3-8 9-8 9-3q0 4-6 4 4 1 4 4 0 4-7-3z"/><path stroke="#6b3a2a" stroke-width="2" stroke-linecap="round" d="M12 8v10"/>',
 '<path fill="#ffb37a" d="M12 4c7 0 10 6 9 9l-6 7H9l-6-7C2 10 5 4 12 4z"/><path fill="none" stroke="#c9652c" stroke-width="1.6" stroke-linecap="round" d="M12 7v10M7.500 9l2.500 8M16.500 9 14 17"/>',
 '<path fill="#ffbf2e" d="M12 2s7 8 7 13a7 7 0 1 1-14 0C5 10 12 2 12 2z"/><path fill="none" stroke="#fff3c4" stroke-width="2" stroke-linecap="round" d="M9 14q0 4 3 4"/>',
 '<path fill="#8f7bff" d="m12 2 3 6.500 7 .9-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.9z"/>'
];
export const outingMark=i=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+outingShapes[i]+'</svg>';
