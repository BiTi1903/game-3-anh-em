// Saving, undo and score. Every finished change goes through done().
import {items} from './nest-data.js?v=a2fccc68a4e3';
import {decode,encode,placed,tally,trimToStock} from './nest-rules.js?v=a2fccc68a4e3';
import {keepDraft} from './nest-orders.js?v=a2fccc68a4e3';
import {isPrize,openNow} from './nest-ladder.js?v=a2fccc68a4e3';
import {icon,money,skinOf} from './nest-view.js?v=a2fccc68a4e3';
import {effectsOf} from './nest-acts.js?v=a2fccc68a4e3';
import {canPay,lacks} from './nest-price.js?v=a2fccc68a4e3';

export function nestKeep(app){
 const {ui,user,save,tone,toast,find,mine,vip}=app;
 function keep(now){
  if(!ui.state||!mine()&&!vip())return;
  // Every finished change is on this device before the next one. Only the server
  // waits, until the hands rest.
  if(vip())keepDraft(user,ui.ctx.i,JSON.parse(ui.last));
  else{ui.state.plan=JSON.parse(ui.last);user.nest=ui.state}
  const ok=save(now?undefined:900)!==false;
  ui.unsaved=!ok;stamp()
 }
 // A warning goes away once the server or this device has the change after all.
 const recheck=()=>{if(ui.unsaved){ui.unsaved=save()===false;stamp()}};
 window.addEventListener('progresskept',recheck);
 // How the player likes to see things is theirs in every home.
 const remember=()=>{user.nest=ui.state;save(900)};
 function stamp(){
  const el=find('.nsSaved');if(!el)return;
  clearTimeout(ui.stamped);el.classList.toggle('bad',ui.unsaved);el.innerHTML=ui.unsaved?'Chưa lưu được':icon('check')+'Đã lưu';el.hidden=ui.mode==='walk'&&!ui.unsaved;
  if(!ui.unsaved)ui.stamped=setTimeout(()=>{el.hidden=true},1600)
 }
 const picture=()=>JSON.stringify(encode(ui.home));
 // Building never uses more tiles, paper or doors than were bought. `whole` keeps a
 // new room in one pattern.
 function stock(whole){
  const out=mine()?trimToStock(ui.state,ui.home,JSON.parse(ui.last),whole):[];if(!out.length)return;
  ui.scene.refresh('walls','floors','items');
  toast(skinOf(out[0]).name+(out.length>1?' và '+(out.length-1)+' mẫu khác':'')+' không đủ, nên chỗ mới dùng mẫu thường. Mua thêm trong Sơn sửa.')
 }
 // Call this once a change is complete.
 function done(){
  app.untry();stock();
  const now=picture();
  if(now!==ui.last){ui.past.push(ui.last);if(ui.past.length>80)ui.past.shift();ui.ahead=[];ui.last=now;keep()}
  count();app.bar();if(ui.mode==='build')app.drawer()
 }
 function jump(from,to){
  // A way that is not paid yet is what undo takes away first.
  if(from===ui.past&&ui.trial?.key==='lane'){app.untry();tone('undo');app.drawer();return}
  if(!from.length)return;
  // A house that is only on show at another place goes back first.
  if(app.putBack()){tone('undo');app.drawer();return}
  app.closeReview();app.drop();const was=mine()&&placed(ui.home);const left=ui.last;to.push(left);ui.last=from.pop();adopt(JSON.parse(ui.last));keep();tone('undo');count();app.bar();app.drawer();
  const back=from===ui.past,haul=ui.hauls?.find(q=>back?q.to===left&&q.from===ui.last:q.from===left&&q.to===ui.last);
  if(haul){
   ui.moveCredit=Math.max(0,(ui.moveCredit||0)+(back?haul.far:-haul.far));app.drawer();
   if(back)toast('Nhà về chỗ cũ. '+haul.far+' ô đã trả được giữ lại cho lần dời tới trong lượt chơi này.');return
  }
  // Taking back a purchase moves the piece, not the gold.
  if(!was)return;
  const now=placed(ui.home),id=Object.keys(was).find(id=>was[id]>(now[id]||0));if(id)toast('Đã cất '+items[id].name.toLowerCase()+' vào kho. Bạn vẫn sở hữu món này.')
 }
 function adopt(plan){ui.outing?.cut();ui.trial=ui.shift=null;ui.scene.zone([]);ui.home=decode(plan,mine()?{level:ui.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts}:{level:ui.level});ui.scene.load(ui.home,ui.level)}
 // A piece that is only being tried on adds nothing: every score on the page and
 // the price of the next level come from here.
 const settled=()=>ui.ghost&&ui.held?{...ui.home,items:ui.home.items.filter(it=>it!==ui.held)}:ui.home;
 function count(){ui.score=mine()?tally(settled(),ui.level,ui.state):null;if(mine())news()}
 const gain=()=>ui.ghost&&ui.score?tally(ui.home,ui.level,ui.state).total-ui.score.total:0;
 // What the piece in hand does for the home and in it.
 const effects=()=>effectsOf(ui.held,{now:ui.score,then:tally(ui.home,ui.level,ui.state),moves:ui.scene.moves(ui.held)});
 // Say it once when a goal is met and a rare piece can be had.
 function news(){
  const open=openNow(ui.state,user),fresh=ui.known&&open.find(id=>!ui.known.includes(id));ui.known=open;
  if(fresh)setTimeout(()=>{if(!ui.alive||!mine())return;tone('unlock');toast('Kho báu vừa mở: '+items[fresh].name+'!');app.dock();if(ui.tab==='bau')app.drawer()},900)
 }
 const rareNow=()=>mine()&&ui.known?.some(id=>isPrize(id)||canPay(items[id],user));
 function spend(price){
  if(user.coins<price){tone('error');toast('Còn thiếu '+money(price-user.coins)+' vàng. Đơn khách trả nhiều vàng lắm!');return false}
  user.coins-=price;return true
 }
 // Pay for a piece or a finish, in gold or in diamonds.
 function pay(q){
  if(q.free)return true;
  if(!q.gems)return spend(q.price);
  if(lacks(q,user)){tone('error');toast('Còn thiếu '+money(lacks(q,user))+' kim cương. Làm nhiệm vụ hằng ngày để có thêm.');return false}
  user.gems-=q.gems;return true
 }
 return {stock,keep,recheck,remember,picture,done,jump,adopt,count,gain,effects,rareNow,spend,pay};
}
