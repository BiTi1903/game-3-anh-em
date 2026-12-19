// Art atlases use a 4 × 4 grid. Keep labels in HTML for accessibility.
const cells={leaves:12,food:14,star:15};
function sprite(sheet,id){
 return '<i aria-hidden="true" class="illustration '+sheet+'" style="background-position:'+((id%4)*100/3)+'% '+(Math.floor(id/4)*100/3)+'%"></i>'
}
export const art=id=>id==='egg'
 ?'<img class="illustration" src="art/pet-egg.webp" alt="Trứng pet">'
 :sprite('produce',cells[id]??id);
export const emblem=id=>sprite('badgeArt',id);
