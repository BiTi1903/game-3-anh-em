// What lives around the player: sounds, the sky, the corner of the season, the guest of the day and parked vehicles.
import {gameDate} from './clock.js?v=1b5bb0da84aa';
import {petNames} from './pet-names.js?v=1b5bb0da84aa';
import {items,nestPay} from './nest-data.js?v=1b5bb0da84aa';
import {trouble} from './nest-hands.js?v=1b5bb0da84aa';
import * as view from './nest-view.js?v=1b5bb0da84aa';
import {money} from './nest-view.js?v=1b5bb0da84aa';
import {plays,spells} from './nest-spells.js?v=1b5bb0da84aa';
import {acts} from './nest-play.js?v=1b5bb0da84aa';
import {partOf} from './nest-weather.js?v=1b5bb0da84aa';
import {corners,finds,foundToday,pickUp,stageOf} from './nest-finds.js?v=1b5bb0da84aa';

export function nestYard(app){
 const {ui,user,tone,toast,box,find,mine,keep,done,bar,side}=app;
 const sounds={score:'reward',bounce:'o.boing',slide:'o.slide',swim:'fx:splash',stroke:'fx:bubble',bump:'fx:bump',cook:'fx:sizzle',pour:'water',drum:'o.tom',toss:'fx:bubble',pull:'cue',dig:'fx:dig',well:'water',arcade:'t.arcade',hoop:'o.basket',goalpost:'fx:bump'};
 const played=(what,it=ui.scene.playing?.it)=>{if(what==='landed'){ui.outing.off();toast('Bạn đã xuống xe.');return}
  if(what==='away'){toast('Chủ nhà đang lái xe này đi chơi. Chờ xe về nhé!');return}
  if(what==='gone'){toast('Xe đã đi xa. Hãy đến gần xe nhé!');return}
  if(what==='ground'){toast('Cất xe vào kho rồi đặt lại ở tầng trệt để lái.');return}
  if(what==='laden'){toast('Chỗ này đang để đồ. Dời món đó để ngồi nhé.');return}
  if(what==='taken'){toast('Đã có bạn chơi. Chờ một lượt nhé!');return}const sound=what==='cast'?(spells[it.id].sound==='nest:box'?'nest:tune':spells[it.id].sound):what==='bump'?sounds.bump:acts[it?.id]?.sound??plays[it?.id]?.sound??(sounds[it?.id]||sounds[what]);if(sound&&!ui.sheetName&&!ui.recital)tone(sound)};
 // One touch of a special piece: the player goes there, reaches out, and it answers.
 const castOn=it=>{ui.outing.cut();ui.scene.cast(it,open=>tone(open===false?'pan:lid':spells[it.id].sound))};
 // The sky has changed by itself, or thunder follows its light.
 function skied(at){
  if(at==='thunder'){if(!ui.sheetName)setTimeout(()=>{if(ui.alive&&!document.hidden)tone('nest:thunder')},500+Math.random()*1000);return}
  if(at==='dragon'||at==='whale'){if(!ui.sheetName&&!document.hidden)tone('nest:'+at);return}
  if(ui.alive&&ui.home){skyline();side();seasons();visitor()}
 }
 // The corner of the season, and in the player's own yard the things of today.
 function seasons(){
  const day=gameDate(),f=mine()?ui.state.finds:ui.ctx.finds;
  ui.scene.season({stage:k=>stageOf(f,k),hunt:mine()&&ui.guide?.on!=='home'?{day,gone:i=>ui.state.finds.day===day&&!!(ui.state.finds.got>>i&1),found}:null})
 }
 function found(i){
  const season=ui.scene.sky.season,q=pickUp(ui.state.finds,season,i,gameDate());if(!q)return;
  user.coins+=q.gold;user.xp+=q.xp;keep(q.done);tone(q.done||q.grown?'reward':'coin');bar();visitor();
  const {name,thing,steps}=corners[season],pay='+'+money(q.gold)+' vàng, +'+q.xp+' EXP';
  if(q.grown)seasons();
  toast(q.grown?name+' lớn thêm: '+steps[q.stage]+'! '+pay+'.':q.done?'Nhặt đủ '+thing+' hôm nay! '+pay+'.':'Nhặt được '+thing+' '+q.n+'/'+finds.most+'. '+pay+'.')
 }
 // Birds, rain, wind and crickets come from sound-scene.js, which reads these marks.
 const skyline=()=>{const {sky,t,season}=ui.scene.sky;box.dataset.season=season;box.dataset.sky={mua:'mua',giong:'giong',bao:'bao',tuyet:'tuyet'}[sky]||partOf(t)};
 // A vehicle stays where its owner leaves it, as long as that is on their land, and
 // the true that comes back asks them where it should go. A guest never moves anything.
 function parked({kind,it,was,moved,foreign}){
  if(foreign){visitor();toast('Xe đã về chỗ đậu ở nhà xuất phát.');return false}
  visitor();if(kind!=='ride'||!moved)return false;
  if(ui.ctx.kind==='guest'){settle(it,was);return false}
  if(trouble(ui.home,it,ui.level)){settle(it,was,'Chỗ đó nằm ngoài khu đất. ');if(mine())done();return false}
  ui.scene.refresh('items');if(mine()){app.tellParked(was,it);done()}return true
 }
 // Back to where it stood before the ride. Whoever is in the way steps aside.
 function settle(it,was,why=''){
  const {scene}=ui,h=scene.hero;Object.assign(it,was);scene.refresh('items');scene.cheer(it,'light');
  if(h&&!h.f){const ways=scene.ways.fresh(),at=!ways.free(0,h.x,h.z)&&ways.reach(0,h.x,h.z);if(at)scene.stand(at)}
  tone('nest:spark');toast(why+items[it.id].name+' đã về chỗ cũ.')
 }
 // The owner sends it back. It stays when a friend has got in meanwhile.
 function returned({it,was}){
  if(ui.scene.crowd.occupied(it)){tone('error');toast('Có bạn đang ngồi trên '+items[it.id].name.toLowerCase()+', nên để tại đây nhé.');return}
  const from={x:it.x,z:it.z};settle(it,was);if(mine()){app.tellParked(from,it);done()}
 }
 // Once a day a pet from the island drops in and leaves something for a cosy home.
 const visitorPay=()=>{const xp=Math.min(nestPay.guestMost,nestPay.guest+Math.floor(ui.score.total/nestPay.guestPer));return {xp,gold:xp*nestPay.guestGold}};
 // What is left of the words while the button is small.
 const tag=text=>'<em class="nsTag" aria-hidden="true">'+text+'</em>';
 function visitor(){
  const el=find('.nsVisitor'),day=gameDate(),here=mine()&&!ui.outing.on()&&!ui.scene.hero?.rest&&ui.mode==='walk'&&!ui.shooting,gift=here&&ui.state.day!==day,n=foundToday(ui.state.finds,day),seek=here&&!gift&&n<finds.most&&!ui.guide?.on;
  const love=ui.ctx.kind==='guest'&&ui.love?.id===ui.ctx.id&&!ui.love.given&&ui.love.left>0&&ui.mode==='walk'&&!ui.outing.on()&&!ui.scene.hero?.rest&&!ui.shooting;
  if(love){
   el.hidden=false;el.dataset.do='love';
   el.innerHTML='<i class="nsLove">'+view.icon('heart')+'</i><span><b>Thả tim cho nhà đẹp</b><small>'+(ui.love.n?money(ui.love.n)+' tim tuần này':'Chưa có tim tuần này')+'</small></span>'+tag(money(ui.love.n));return
  }
  el.hidden=!gift&&!seek;el.dataset.do=seek?'seek':'gift';if(el.hidden)return;
  if(seek){el.innerHTML=view.findChip(ui.scene.sky.season,n)+tag(n+'/'+finds.most);return}
  const who=1+[...day].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,3)%(petNames.length-1),pay=visitorPay();
  el.innerHTML=view.petFace(who)+'<span><b>'+petNames[who]+' ghé chơi</b><small>Nhận quà '+money(pay.gold)+' vàng, '+pay.xp+' EXP</small></span>'+tag(view.icon('gift'))
 }
 function seek(){if(!ui.scene.toFind()){tone('error');toast(ui.scene.finds?'Chưa có lối đi tới đó.':'Sân đang chật, dọn bớt đồ rồi quay lại nhé.')}else tone('tab',2)}
 function takeGift(){
  const day=gameDate();if(ui.state.day===day)return;
  const pay=visitorPay();ui.state.day=day;user.coins+=pay.gold;user.xp+=pay.xp;keep(true);tone('reward');toast('Khách khen nhà ấm cúng! Bạn nhận '+money(pay.gold)+' vàng và '+pay.xp+' EXP.');visitor();bar()
 }
 return {played,castOn,skied,seasons,skyline,parked,returned,visitor,seek,takeGift};
}
