// Who may use the things in a home: sit, lie, play, drive, light a lamp. The
// owner always may, and everybody may walk about. The Worker decides with the
// same rule. The keys are in the saves. A guest whom the owner let in by name
// (`allow`) may use the things whatever the choice is.
export const shares={
 friends:{name:'Bạn bè',say:'24 người gần nhất mà bạn đã sang thăm nhà hoặc vườn.',done:'Bạn bè dùng được đồ trong nhà.'},
 all:{name:'Tất cả mọi người',say:'Ai ghé nhà cũng dùng được.',done:'Ai ghé nhà cũng dùng được đồ.'},
 none:{name:'Chỉ mình tôi',say:'Khách chỉ dạo chơi, trừ người bạn cho riêng.',done:'Chỉ mình bạn dùng được đồ trong nhà.'}
};
export const isShare=k=>typeof k==='string'&&Object.hasOwn(shares,k);
export const shareOf=k=>isShare(k)?k:'friends';
// Why a guest may not use anything: '' when they may. A friend is somebody whose
// home or garden the owner has called on (known-friends.js).
export const mostAllowed=24;
export const allowed=list=>Array.isArray(list)?[...new Set(list.filter(id=>typeof id==='string'&&/^[0-9a-f]{10}$/.test(id)))].slice(0,mostAllowed):[];
export function lockOf(share,friends,guest,allow){
 const k=shareOf(share);
 return k==='all'||Array.isArray(allow)&&allow.includes(guest)||k==='friends'&&Array.isArray(friends)&&friends.includes(guest)?'':k
}
export const refusal=(why,name)=>why==='friends'?'Nhà '+name+' chỉ cho bạn bè dùng đồ. Rủ bạn ấy sang thăm nhà bạn một lần nhé.':'Nhà '+name+' chưa cho khách dùng đồ. Bạn cứ dạo chơi ngắm nhà nhé.';
