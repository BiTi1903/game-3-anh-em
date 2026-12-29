import {table} from './numbers.js?v=69e0afd8ecc5';
import {items} from './nest-data.js?v=69e0afd8ecc5';
import {addItem,lotOf,placed,roomsOf} from './nest-rules.js?v=69e0afd8ecc5';
import {trouble} from './nest-hands.js?v=69e0afd8ecc5';
import {yardMap,yardWays,onWay} from './nest-ways.js?v=69e0afd8ecc5';
// Corners of a garden that come as one: which pieces, how they stand to each other and
// a free place in the yard for them. Nothing that is there is ever moved.
// Pieces: [id, x, z, turn]. The front looks at +z. `side`: before or behind the house.
export const gardens=[
 {id:'cong',name:'Lối vào nở hoa',say:'Thùng thư, luống hoa và bụi cây tròn đón khách.',level:2,side:1,w:4.6,d:1.7,pieces:[['flowerbed',-1.3,-.2,0],['flowerbed',1.3,-.2,0],['bush',-1.6,.4,0],['bush',1.6,.4,0],['mailbox',0,.1,0]]},
 {id:'cau',name:'Hàng cau, chum nước',say:'Ba cây cau, chõng tre và hai lu nước như ở quê.',level:3,side:1,w:5.2,d:3,pieces:[['caumay',-1.9,-.8,0],['caumay',0,-.8,0],['caumay',1.9,-.8,0],['chong',-.4,.75,0],['lu',1.2,.8,0],['lu',2.05,.75,30]]},
 {id:'rau',name:'Vườn rau nhà mình',say:'Ba luống rau, vòi tưới và chú lùn trông vườn.',level:4,side:-1,w:4.4,d:3.2,pieces:[['bed_veg',-1.1,-1,0],['bed_veg',1.1,-1,0],['bed_veg',-1.1,.2,0],['sprinkler',.5,.2,0],['gnome',1.6,.25,0],['fence',-1.5,1.35,0],['fence',-.5,1.35,0],['fence',.5,1.35,0],['fence',1.5,1.35,0]]},
 {id:'xichdu',name:'Góc xích đu',say:'Xích đu dưới bóng anh đào, có đèn cho buổi tối.',level:5,side:-1,w:4.6,d:3.2,pieces:[['swing',.5,-.2,0],['sakura',-1.3,-.6,0],['flowerbed',-1.2,1.05,0],['postlamp',2,.5,0],['gardenlamp',1.2,1.2,0]]},
 {id:'nuong',name:'Bữa tối ngoài trời',say:'Bếp nướng, bàn dã ngoại và lửa trại.',level:7,side:-1,w:5,d:3.4,pieces:[['bbq',-1.8,-1.1,0],['picnic',0,-.4,0],['campfire',1.8,-.7,0],['benchout',1.6,1.1,180],['postlamp',-1.9,.9,0],['bush',0,1.2,0]]},
 {id:'sen',name:'Hồ sen, cầu nhỏ',say:'Ao sen, cầu gỗ, non bộ và hai đèn đá.',level:8,side:-1,w:5.2,d:3,pieces:[['pond',-1.1,-.1,0],['bridge',1.1,-.1,0],['rock',2.05,-.8,0],['gardenlamp',2.2,.7,0],['gardenlamp',-2.35,1.1,0]]},
 {id:'doixung',name:'Vườn đối xứng',say:'Đài phun nước giữa bốn hàng rào cây và bốn cây cắt tỉa.',level:9,side:1,w:5.4,d:4.4,pieces:[['fountain',0,0,0],['hedge',-1.5,-1.8,0],['hedge',1.5,-1.8,0],['hedge',-1.5,1.8,0],['hedge',1.5,1.8,0],['topiary',-2.25,-1.5,0],['topiary',2.25,-1.5,0],['topiary',-2.25,1.5,0],['topiary',2.25,1.5,0]]},
 {id:'choi',name:'Chòi nghỉ giữa vườn',say:'Chòi mát, hai bồn hoa tròn và cây cắt tỉa.',level:10,side:-1,w:6.4,d:4,pieces:[['gazebo',0,-.3,0],['flowerround',-2.4,-.2,0],['flowerround',2.4,-.2,0],['topiary',-1.9,1.4,0],['topiary',1.9,1.4,0]]},
 {id:'hoa',name:'Vườn hoa lớn',say:'Đồi tulip, oải hương, hướng dương và vườn bướm.',level:12,side:1,w:6,d:4.2,pieces:[['ytulip',0,-1.3,0],['ylav',-1.9,-.1,0],['ylav',1.9,-.1,0],['ybutter',0,.4,0],['ysun',-1.9,1.5,0],['ysun',1.9,1.5,0],['ystreet',0,1.7,0]]},
 {id:'quangtruong',name:'Quảng trường nhỏ',say:'Đài phun nước, bốn ghế, bốn đèn và bốn bồn hoa.',level:14,side:1,w:7,d:6.4,pieces:[['fountain',0,0,0],['benchout',0,-2.4,0],['benchout',0,2.4,180],['benchout',-2.6,0,90],['benchout',2.6,0,270],['postlamp',-1.6,-1.6,0],['postlamp',1.6,-1.6,0],['postlamp',-1.6,1.6,0],['postlamp',1.6,1.6,0],['flowerround',-2.6,-2.3,0],['flowerround',2.6,-2.3,0],['flowerround',-2.6,2.3,0],['flowerround',2.6,2.3,0]]}
];
table('nest.gardens',{area:'nest',title:'Tổ Ấm · Mẫu sân vườn',note:'Người chơi chỉ trả tiền cho món chưa có trong kho. Giá từng món sửa ở nhóm đồ đạc. Mẫu mở khi nhà đủ cấp này và đủ cấp của mọi món trong mẫu.',name:g=>g.name},gardens,{level:['Mở ở cấp nhà',{step:1,min:1}]});
export const gardenOf=id=>gardens.find(g=>g.id===id);
export const gardenLevel=g=>Math.max(g.level,...g.pieces.map(([id])=>items[id].level));
// What is still to be bought, and for how much. What lies in the store is used first.
export function gardenNeeds(state,home,g){
 const out=placed(home),want={},buy={};let price=0;
 for(const [id] of g.pieces)want[id]=(want[id]||0)+1;
 for(const [id,n] of Object.entries(want)){const more=Math.max(0,n-Math.max(0,(state.own[id]||0)-(out[id]||0)));if(more){buy[id]=more;price+=items[id].free?0:items[id].price*more}}
 return {buy,price}
}
const turned=(g,q)=>{const a=q*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));return g.pieces.map(([id,x,z,r])=>({id,x:x*c+z*s,z:-x*s+z*c,r:(r+q*90)%360}))};
// A free place for the whole set: near the house, on its side of it, off the way to the
// door. Answers where every piece goes, or null when the yard has no room.
export function gardenSpot(home,level,g){
 const lot=lotOf(level),rooms=roomsOf(home,0,lot),yard=yardMap(home,level,rooms),ways=yardWays(home,level,rooms,yard),inside=rooms.list.filter(r=>r.inside).flatMap(r=>r.cells);
 const mx=inside.length?inside.reduce((n,c)=>n+c[0]+.5,0)/inside.length:0,mz=inside.length?inside.reduce((n,c)=>n+c[1]+.5,0)/inside.length:0,X=lot.w/2,Z=lot.d/2,step=.5,busy=new Map();
 const shut=(x,z)=>{const k=Math.round(x*2)*1000+Math.round(z*2);if(!busy.has(k))busy.set(k,yard.at(x,z)>0||onWay(ways,x,z,.15));return busy.get(k)},spots=[];
 for(let q=0;q<4;q++){
  const w=(q%2?g.d:g.w)/2,d=(q%2?g.w:g.d)/2;
  for(let x=-X+w;x<=X-w+.01;x+=step)for(let z=-Z+d;z<=Z-d+.01;z+=step)spots.push({q,x,z,w,d,far:Math.hypot(x-mx,(z-mz)*.9)+(g.side*(z-mz)<0?9:0)+(q===0?0:q===2?.8:1.6)})
 }
 spots.sort((a,b)=>a.far-b.far);
 for(const s of spots){
  let ok=true;for(let x=s.x-s.w;ok&&x<=s.x+s.w+.01;x+=.5)for(let z=s.z-s.d;z<=s.z+s.d+.01;z+=.5)if(shut(x,z)){ok=false;break}
  if(!ok)continue;
  const plan=turned(g,s.q).map(p=>({...p,x:Math.round((p.x+s.x)*100)/100,z:Math.round((p.z+s.z)*100)/100})),trial={...home,items:[...home.items]},put=plan.map(p=>addItem(trial,p.id,{x:p.x,z:p.z,r:p.r}));
  if(put.every(it=>!trouble(trial,it,level)))return {at:{...s,back:s.z<mz},plan}
 }
 return null
}
