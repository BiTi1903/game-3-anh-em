import {numbers} from './numbers.js?v=ac896599f3a0';
// Hàng xóm: two owners agree to join their islands. A home has four places for one:
// 0 right, 1 left, 2 behind to the right, 3 in front to the left. Whoever stands on
// my right has me on the left, and whoever stands behind me has me in front, so a
// link takes a place at one end and its opposite, `slot^1`, at the other.
export const links=numbers('nest.links',{area:'nest',title:'Tổ Ấm · Hàng xóm',note:'Hai nhà đồng ý thì có cầu nối. Giảm số nhà thì liên kết đang có vẫn giữ, chỉ không nối thêm được.'},{
 max:[4,'Số nhà nối quanh một nhà',{unit:'nhà',min:1,max:4}],
 asks:[8,'Lời mời đang chờ của một người',{unit:'lời mời',min:1,max:30}],
 days:[7,'Lời mời hết hạn sau',{unit:'ngày',min:1,max:60}],
 wait:[24,'Bị từ chối hoặc bị hủy thì chờ mới mời lại được người đó',{unit:'giờ',min:0,max:720}]
});
export const slotNames=['Bên phải','Bên trái','Phía sau','Phía trước'];
// An invitation that reaches a player outside of Tổ Ấm travels like one to a room.
export const linkCode='HANGXM',linkInvite='Mời vào xóm Tổ Ấm';
// Where a new link between a and b goes. list: every link that hangs together with
// either home, one entry each as {from,to,way}: `to` stands on the right of `from`
// (way 0) or behind it (way 1). Returns the entries to write, the new one last, and
// null when a home has no place left. Others move only when nothing else fits.
export function placeLink(list,a,b){
 const all=list.map(q=>({...q})),out=v=>all.filter(q=>q.from===v),into=v=>all.filter(q=>q.to===v),count=v=>out(v).length+into(v).length;
 if(a===b||count(a)>3||count(b)>3)return null;
 const free=(edges,way)=>!edges.some(q=>q.way===way);
 const direct=()=>{for(const way of [0,1])for(const [from,to] of [[a,b],[b,a]])if(free(out(from),way)&&free(into(to),way))return {from,to,way};return null};
 let fresh=direct();
 if(!fresh){
  // Each home leads to at most two others and is led to by at most two. Turn round a
  // chain of links until one of these ends has room for the new one.
  if(!(out(a).length<2&&into(b).length<2||out(b).length<2&&into(a).length<2)){
   const full=out(a).length>1,next=v=>full?out(v):into(v),end=q=>full?q.to:q.from,came=new Map([[a,null]]),queue=[a];let last=null;
   while(queue.length&&last===null){
    const v=queue.shift();
    for(const q of next(v)){const w=end(q);if(came.has(w))continue;came.set(w,q);if(next(w).length<2){last=w;break}queue.push(w)}
   }
   if(last===null)return null;
   for(let v=last;came.get(v);){const q=came.get(v),was=full?q.from:q.to;[q.from,q.to]=[q.to,q.from];q.way=-1;v=was}
  }
  fresh=out(a).length<2&&into(b).length<2?{from:a,to:b,way:-1}:{from:b,to:a,way:-1};
  all.push(fresh);
  // Give every turned link a way again. When both ends miss a different one, swap
  // the ways along the chain that starts at the far end.
  for(const q of all.filter(q=>q.way<0)){
   const ways=[0,1].filter(w=>free(out(q.from),w)),there=[0,1].filter(w=>free(into(q.to),w)),both=ways.find(w=>there.includes(w));
   if(both!==undefined){q.way=both;continue}
   const way=ways[0];let v=q.to,arrives=true,w=way;const chain=[];
   for(;;){const e=(arrives?into(v):out(v)).find(o=>o.way===w);if(!e)break;chain.push(e);v=arrives?e.from:e.to;arrives=!arrives;w=1-w}
   for(const e of chain)e.way=1-e.way;q.way=way
  }
 }
 const was=new Map(list.map(q=>[[q.from,q.to].sort().join(),q]));
 return [...all.filter(q=>q!==fresh&&(o=>o.from!==q.from||o.way!==q.way)(was.get([q.from,q.to].sort().join()))),fresh]
}
