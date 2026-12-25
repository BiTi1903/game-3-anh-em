// The gardens and homes this player has visited. The server only lists whoever
// played last, so the page names these too and they never drop off the list.
const former='anh3.friends.v1',most=24;
let user={},save=()=>{};
const real=list=>Array.isArray(list)?list.filter(id=>/^[0-9a-f]{10}$/.test(id)).slice(0,most):[];
export function bindFriends(player,store){
 user=player;save=store;
 if(user.friends)return;
 // The list used to stay on the device.
 try{const old=real(JSON.parse(localStorage.getItem(former)));if(old.length)user.friends=old}catch{}
}
export const knownFriends=()=>real(user.friends);
export function rememberFriend(id){
 const old=knownFriends();
 if(old[0]===id)return;
 user.friends=[id,...old.filter(v=>v!==id)].slice(0,most);save()
}
