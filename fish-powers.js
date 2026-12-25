import {table} from './numbers.js?v=3e38f317e5d8';
// Final evolutions are personal. These values are also used in the guide,
// in the shop previews and by the server when it replays a trip or meal.
// Name, pearls per meal, extra dive pearls, trip time discount, extra shells.
const powers=[
 ['Vành nắng',4,8,0,0],['Bướm gió',1,12,15,0],['Thiên vũ',3,6,10,0],
 ['Đào tiên',5,0,0,0],['Lụa nguyệt',0,16,15,0],['Biển ngọc',2,20,0,0],
 ['Nhật hoa',4,0,10,0],['Cực quang',2,6,20,0],['Chanh mật',2,5,5,1],
 ['Đêm sao',0,10,20,1],['Đèn sâu',1,25,5,0],['Long châu',3,10,0,1],
 ['Triều bạc',0,35,10,0],['Thất sắc',4,15,10,0],['Phượng vũ',3,15,15,1],
 ['Ngọc tuyết',2,25,10,1],['Lửa ngầm',6,20,0,0],['Lưỡi nguyệt',3,0,25,1],
 ['Vương miện biển',2,20,5,2],['Tinh vân',5,30,15,1],
 ['Lướt sóng',2,8,15,0],['Bọt tuyết',1,15,10,1],['Sóng đào',4,12,10,0],
 ['Vây bạc',2,24,20,0],['Khúc hát biển',3,18,0,1],['Đại dương',2,30,10,1],
 ['Ánh ngũ sắc',3,6,5,0],['Mật vàng',4,5,0,0],['Trời phương Bắc',1,16,15,1],
 ['Mưa sao',3,10,10,0],
 ['Lụa vương giả',5,25,10,1],['Mắt ngọc lưu ly',4,35,10,1],['Vũ điệu hồ điệp',3,20,25,1],
 ['Vòi rồng cầu vồng',4,40,5,2],['Vượt vũ môn',6,30,15,2]
];
table('reef.powers',{area:'reef',title:'Sức mạnh thức tỉnh của cá',name:p=>p[0]},powers,{
 1:['Ngọc mỗi bữa',{unit:'ngọc'}],2:['Ngọc khi lặn',{unit:'ngọc'}],3:['Giảm thời gian lặn',{unit:'%',max:50}],4:['Vỏ khi lặn',{unit:'vỏ'}]
});
export function fishPower(id){
 const [name,meal,treasure,speed,shells]=powers[id];
 const label=[meal?'+'+meal+' ngọc/bữa':'',treasure?'+'+treasure+' ngọc/lặn':'',speed?'−'+speed+'% thời gian lặn':'',shells?'+'+shells+' vỏ/lặn':''].filter(Boolean).join(' · ');
 return {name,meal,treasure,speed,shells,label}
}
export const activePower=f=>f.form===4?fishPower(f.id):null;
