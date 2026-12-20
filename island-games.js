// Pure puzzle rules, shared by the island screen and save replay.
export const outings=['Bắt bướm','Mò ngọc','Tìm mật','Nối sao'];
export const characters=[
 ['Nhút nhát','Vuốt đầu mình nhẹ thôi nha.'],
 ['Ham ăn','Có món gì ngon trong vườn không?'],
 ['Tinh nghịch','Đố bạn đuổi kịp mình!'],
 ['Mê ngủ','Cho mình ngủ thêm chút nữa nha…']
];
export const personality=id=>[0,0,2,3,1,0,2,3,2,3,2,1,0,2,1,0,3,3,1,0,1,2,3,0,3,2,0,1,2,1][id]||0;
export function outing(area,day){
 const n=(day+area*11)%9;
 if(area===0)return {path:[n,(n+5)%9,(n+1)%9],hint:'Chạm vào bướm mỗi khi bướm đổi chỗ.'};
 if(area===1)return {path:[n],hint:'Mở từng vỏ ốc để tìm viên ngọc.'};
 if(area===2)return {path:[n,(n+4)%9,(n+2)%9],hint:'Tìm đường đến tổ ong. Chọn lá xanh, lá vàng rồi lá đỏ.'};
 return {path:[n,(n+2)%9,(n+7)%9,(n+5)%9],hint:'Thắp sáng chòm sao theo thứ tự 1 đến 4.'}
}
export function adventure({area,day,dialog,button,finished,won}){
 const {path,hint}=outing(area,day),picked=new Set();
 let step=0,done=false;
 const tile=i=>{
  const order=path.indexOf(i);
  if(area===0)return path[step]===i?'🦋':['🌼','🌿','🌷'][i%3];
  if(area===1)return picked.has(i)?'🌊':'🐚';
  if(area===2)return order<0?'🌾':['🌿','🍂','🍁'][order];
  return order<0?'·':'★ '+(order+1)
 };
 function paint(text){
  const tiles=Array.from({length:9},(_,i)=>button('tile',tile(i),i,picked.has(i),picked.has(i)?'lit':'')).join('');
  dialog(outings[area]+' · '+(step+1)+'/'+path.length,
   '<p role="status">'+text+'</p><div class="outing board'+area+'">'+tiles+'</div>'+
   '<small>'+(won?'Đã nhận quà hôm nay · Chơi lại tự do':'Mỗi đảo mỗi ngày · +2 sao và +3 thân thiết')+'</small>',
   '',button('dismiss','Về đảo'))
 }
 paint(hint);
 return i=>{
  if(done||picked.has(i))return;
  if(i!==path[step]){
   if(area===1)picked.add(i);
   paint(area===1?'Vỏ ốc trống. Thử chiếc khác nhé!':hint);return
  }
  picked.add(i);
  if(++step===path.length){done=true;finished(area,path.join(''));return}
  paint(hint)
 }
}
