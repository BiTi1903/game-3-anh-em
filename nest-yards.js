// The sheet of ready-made garden corners: choose one, see what is missing, put it up.
import {addItem,fromStore} from './nest-rules.js?v=aaf572c89171';
import {isPrize} from './nest-ladder.js?v=aaf572c89171';
import {gardens,gardenOf,gardenLevel,gardenNeeds,gardenSpot} from './nest-gardens.js?v=aaf572c89171';
import * as view from './nest-view.js?v=aaf572c89171';
import {icon,thumb} from './nest-view.js?v=aaf572c89171';
import {amount,lacks,tag} from './nest-price.js?v=aaf572c89171';

const card=(g,state,home,user)=>{
 const level=gardenLevel(g),{price}=gardenNeeds(state,home,g),short=lacks({price},user),ids=[...new Set(g.pieces.map(p=>p[0]))].slice(0,4);
 return '<li><span class="nsYardArt">'+ids.map(thumb).join('')+'</span><p><b>'+g.name+'</b><small>'+g.say+' '+g.pieces.length+' món.</small></p>'+
  (level>state.level?'<button data-do="grow">'+icon('lock')+'Cấp nhà '+level+'</button>':short?'<button data-do="purse">Thiếu '+amount(short)+'</button>':'<button class="go" data-do="yard" data-yard="'+g.id+'">'+(price?'Dựng '+tag({price}):'Dựng, đủ đồ')+'</button>')+'</li>'
};
export const yardSheet=(state,home,user)=>view.sheet('Sân vườn','<p class="nsNote">Mẫu tự tìm chỗ trống trong sân, không đụng tới đồ đang bày. Món có sẵn trong Kho được dùng trước, bạn chỉ trả phần còn thiếu.</p><ul class="nsYards">'+[...gardens].sort((a,b)=>gardenLevel(a)-gardenLevel(b)).map(g=>card(g,state,home,user)).join('')+'</ul><h3>Cảnh sân tự nhiên</h3><p class="nsNote">Cỏ hoa, hàng rào, cổng và cây ở mép đất tự lớn theo cấp nhà. Chúng chỉ để ngắm, không chiếm đất. Lối đi bạn tự vẽ vẫn hiện khi ẩn cảnh này.</p>',
 '<button data-do="wild" aria-pressed="'+!home.bare+'">'+icon(home.bare?'eye':'check')+(home.bare?'Hiện cảnh tự nhiên':'Đang hiện cảnh tự nhiên')+'</button><button class="go" data-do="lanes">'+icon('path')+'Xây lối đi</button>');

export function nestYards(app){
 const {ui,user,mine,tone,toast,openSheet,shut,keep,done,pay,bar,drawer,setMode,room}=app;
 const show=()=>openSheet('yards',yardSheet(ui.state,ui.home,user));
 const yardTaps={
  yards(){if(!mine())return;app.drop();show();tone('homes')},
  wild(){if(!mine())return;ui.home.bare=ui.home.bare?0:1;ui.scene.refresh('ground');tone('tab',ui.home.bare?1:2);done();show()},
  yard(b){
   const g=gardenOf(b.dataset.yard);if(!mine()||!g||gardenLevel(g)>ui.state.level)return;
   if(ui.home.items.length+g.pieces.length>room()){tone('error');toast(view.fullHome(ui.level));return}
   app.putBack();const spot=gardenSpot(ui.home,ui.level,g);
   if(!spot){tone('error');toast('Sân chưa đủ chỗ trống cho '+g.name.toLowerCase()+'. Cất bớt đồ hoặc nâng cấp nhà để có thêm đất.');return}
   const {buy,price}=gardenNeeds(ui.state,ui.home,g);
   if(price&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Chạm lần nữa để mua';return}
   if(Object.keys(buy).some(isPrize)||price&&!pay({price}))return;
   shut();if(ui.mode!=='deco')setMode('deco');
   for(const [id,n] of Object.entries(buy))ui.state.own[id]=(ui.state.own[id]||0)+n;
   for(const p of spot.plan){const it=addItem(ui.home,p.id),take=fromStore(ui.home,it);Object.assign(it,{f:0,x:p.x,z:p.z,y:0,r:p.r});take?.()}
   ui.scene.refresh('items');done();keep(true);bar();drawer();tone('unlock');
   ui.scene.set({f:0});// From the side that the house does not hide.
   ui.scene.frameAll({x:spot.at.x,z:spot.at.z,yaw:spot.at.back?Math.PI+.45:.45,pitch:.62,dist:Math.max(g.w,g.d)*2.6+6});
   toast('Đã dựng '+g.name.toLowerCase()+'. Chạm từng món để dời, hoặc bấm hoàn tác để cất hết vào kho.')
  }
 };
 return {yardTaps};
}
