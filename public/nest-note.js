// The lobby has no furniture and no rules of Tổ Ấm, so it cannot tell how cosy the home
// is. Tổ Ấm leaves a note on this device when only gold is missing for the next level.
const key=who=>'anh3.nest.rise.'+who;
export function leaveNote(who,note){
 try{note?localStorage.setItem(key(who),JSON.stringify(note)):localStorage.removeItem(key(who))}catch{/* The lobby then says nothing. */}
}
export function mayRise(who,home,coins){
 try{const note=JSON.parse(localStorage.getItem(key(who)));return !!note&&note.level===home?.level&&coins>=note.cost}catch{return false}
}
