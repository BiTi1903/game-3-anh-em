// Who may use the things in a home: sit, lie, play, drive, light a lamp. The
// owner always may, and everybody may walk about. The Worker decides with the
// same rule. The keys are in the saves.
export const shares={
 friends:{name:'Bạn bè',say:'Người mà bạn đã sang thăm nhà hoặc vườn.',done:'Bạn bè dùng được đồ trong nhà.'},
 all:{name:'Tất cả mọi người',say:'Ai ghé nhà cũng dùng được.',done:'Ai ghé nhà cũng dùng được đồ.'},
 none:{name:'Chỉ mình tôi',say:'Bạn bè và khách chỉ dạo chơi, ngắm nhà.',done:'Chỉ mình bạn dùng được đồ trong nhà.'}
};
export const isShare=k=>typeof k==='string'&&Object.hasOwn(shares,k);
export const shareOf=k=>isShare(k)?k:'friends';
// Why a guest may not use anything: '' when they may. A friend is somebody whose
// home or garden the owner has called on (known-friends.js).
export function lockOf(share,friends,guest){
 const k=shareOf(share);
 return k==='all'||k==='friends'&&Array.isArray(friends)&&friends.includes(guest)?'':k
}
export const refusal=(why,name)=>why==='friends'?'Nhà '+name+' chỉ cho bạn bè dùng đồ. Rủ bạn ấy sang thăm nhà bạn một lần nhé.':'Nhà '+name+' chưa cho khách dùng đồ. Bạn cứ dạo chơi ngắm nhà nhé.';
