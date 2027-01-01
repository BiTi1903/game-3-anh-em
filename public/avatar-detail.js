// Spend segments on the silhouette and face. Earrings and seams are often
// only a few pixels wide. Stages outside the lobby and mirror keep their own geometry settings.
function profile(head,body,trim,bead,edge,smallEdge,lightCloth,lightSculpt=lightCloth){
 return {edge,smallEdge,lightCloth,lightSculpt,segments(radius){
  return radius>.3?head:radius>.13?body:radius>.047?trim:bead
 }}
}
const portrait=profile(24,16,10,8,20,12,false,true);
const player=profile(20,13,9,7,18,12,true);
const mobile=profile(16,10,8,6,16,10,true);
const guest=profile(14,9,7,5,14,8,true);
// The player in the Unity app, seen large in the lobby and in the fitting room.
const close={...profile(34,22,14,8,28,16,false,false),fine:true};
export function avatarDetail(mode,compact,app){
 if(app&&!compact&&(mode==='portrait'||mode==='player'))return close;
 if(mode==='guest')return guest;
 if(mode==='portrait')return compact?mobile:portrait;
 if(mode==='player')return compact?mobile:player;
 return null
}
