// The gardens and homes this device has visited. The server only lists whoever
// played last, so the page names these too and they never drop off the list.
const key='anh3.friends.v1',most=24;
export function knownFriends(){
 try{
  const list=JSON.parse(localStorage.getItem(key));
  return Array.isArray(list)?list.filter(id=>/^[0-9a-f]{10}$/.test(id)).slice(0,most):[]
 }catch{return []}
}
export function rememberFriend(id){
 try{localStorage.setItem(key,JSON.stringify([id,...knownFriends().filter(v=>v!==id)].slice(0,most)))}catch{}
}
