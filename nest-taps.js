// Every button of Tổ Ấm by its data attribute.
import {items,levels,portals,bridges,roofs} from './nest-data.js?v=0d1ad2426ba9';
import {galas} from './nest-galas.js?v=0d1ad2426ba9';
import {bySquare,gainSkin,hasSkin,nestState,packs,saveName,shineCost} from './nest-rules.js?v=0d1ad2426ba9';
import {judge} from './nest-orders.js?v=0d1ad2426ba9';
import * as view from './nest-view.js?v=0d1ad2426ba9';
import {kindOf,lacks} from './nest-price.js?v=0d1ad2426ba9';
import {site} from './site.js?v=0d1ad2426ba9';
import {cover} from './nest-loading.js?v=0d1ad2426ba9';
import {isShare,mostAllowed,shares} from './nest-share.js?v=0d1ad2426ba9';
import {knownFriends} from './known-friends.js?v=0d1ad2426ba9';
import {modes,views} from './nest-page.js?v=0d1ad2426ba9';

export function nestTaps(app){
 const {
  ui,user,save,tone,toast,onBack,offline,box,find,scope,paints,mine,free,usable,keep,remember,done,jump,adopt,count,spend,pay,spots,bar,side,
  hint,easy,teach,drawer,shelve,openTab,setMode,pack,camera,walkView,arrive,gatherPets,setFloor,untry,moveIn,facade,rescope,tryOn,wearTrial,hold,drop,
  pick,buyHeld,handTool,openSheet,shut,levelUp,showSet,takeRare,pursue,placeRare,takeJob,deliver,goBack,seek,takeGift,findFriends,callOn,shoot,
  snapNow,wear
 }=app;
 let chosen;
 function shop(key=ui.state.portal){
  const top=find('.nsChoices')?.scrollTop||0;
  chosen=key;openSheet('portals',view.portalShop(ui.state,user,key));
  const list=find('.nsChoices'),active=list.querySelector('[aria-pressed=true]');
  list.scrollTop=top;
  active.scrollIntoView({block:'nearest',inline:'nearest'});
  app.preview(find('.nsSample canvas'),key)
 }
 const here=()=>ui.scene.crowd.list.filter(q=>q.at==='').map(({id,name})=>({id,name:app.esc(name)}));
 const shares_=()=>openSheet('shares',view.shareSheet(ui.state,knownFriends().length,here()));
 // The name of a saved plan, typed in its row.
 const nameField=()=>find('.nsSaves input');
 function rename(i){
  const field=nameField(),plan=ui.state.saves[i];
  if(ui.naming===i&&field){
   const name=field.value.trim().replace(/\s+/g,' ').slice(0,saveName);
   ui.naming=null;if(name&&name!==plan.name){plan.name=name;keep(true)}tone('apply');openSheet('extras');return
  }
  ui.naming=i;tone('tab',1);openSheet('extras');nameField().focus({preventScroll:true});nameField().select()
 }
 box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===nameField()){e.preventDefault();rename(ui.naming)}});
 // With the roof on, one button shows the whole house, then its lot. The view from before
 // comes back once the roof is off, unless the player has walked away from there.
 function fit(){
  const {scene}=ui;if(!ui.before){const near=scene.close,back=scene.keepView();ui.before=()=>{back();if(near&&!scene.close)scene.locate()}}
  ui.fitted=!ui.fitted;ui.fitted?scene.frameWhole({near:true,pitch:.3}):scene.frameWhole({pitch:.62});if(ui.fitted)find('.nsEyes').hidden=true
 }
 function unfit(){ui.before?.();ui.before=null;ui.fitted=false}
 const actions={
  gaze(){app.gaze()},ungaze(){app.ungaze()},gazeEnd(){app.gazeEnd()},signs(){app.signs()},signNext(){app.signStep(1)},signBack(){app.signStep(-1)},
  bridges(){openSheet('bridges',view.bridgeShop(ui.state));tone('more')},
  party:app.party,openParty:app.openParty,closeParty:app.closeParty,dance:app.dance,partyWorks:app.partyWorks,buyGala:app.buyGala,tryGala:app.tryGala,toStage:app.toStage,tray:app.toggleTray,trayTurn:app.swapTray,invite(b){app.invite(b.dataset.id)},
  shares(){shares_();tone('more')},allowNone(){ui.state.allow=[];remember();app.tellShare();tone('apply');shares_()},
  portals(){shop();tone('more')},
  equipPortal(){
   const state=ui.state,q=portals[chosen];if(!q||chosen===state.portal)return;
   const buy=chosen!=='mist'&&!state.portals.includes(chosen);
   if(buy){if(!pay(q))return;state.portals.push(chosen)}
   state.portal=chosen;user.nest=state;app.warmTele(chosen);
   ui.unsaved=save(0)===false;
   bar();tone(buy?'buy':'apply');shop();
   toast(ui.unsaved?'Chưa lưu được hiệu ứng.':'Đã trang bị '+q.name+'.')
  },
  back:app.back,shut(){shut();tone('close')},undo:()=>jump(ui.past,ui.ahead),redo:()=>jump(ui.ahead,ui.past),
  clear(){drop();drawer();app.hint('clear');tone('back')},
  grow(){drop();openSheet('grow');tone('homes')},fresh(){openSheet('fresh');tone('more')},jobs(){drop();openSheet('orders');tone('mail')},vip(){drop();ui.guests='vip';openSheet('orders');tone('mail')},
  restart(b){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Xóa phòng này?';return}takeJob(ui.ctx.i,true)},extras(){ui.naming=null;openSheet('extras');tone('more')},help(){openSheet('help');tone('guide')},brief(){openSheet('brief')},
  more(b){shut();setMode(b.dataset.to)},floor:()=>setFloor(ui.scene.street+1),
  walls(){const list=['cut','full','low'],v=ui.scene.view,open=v.out&&ui.mode==='walk';if(open)unfit();const next=open?'cut':list[(list.indexOf(v.walls)+1)%3];ui.scene.set({walls:next,out:open?false:v.out});if(mine()){ui.state.look.walls=next;keep()}tone('tab',2);side()},
  out(){drop();if(ui.scene.view.out)unfit();else{ui.fitted=false;ui.before=null}ui.scene.set({out:!ui.scene.view.out});if(ui.mode!=='walk')ui.scene.grid(ui.mode==='build'&&!ui.scene.view.out);tone('tab',3);side()},
  swing(){ui.scene.goal.yaw+=Math.PI/2;tone('zoom')},top(){const up=ui.scene.goal.pitch>1.4;ui.scene.goal.pitch=up?.86:1.5;tone('zoom');setTimeout(side,30)},
  locate(){const {scene}=ui;if(scene.view.out)fit();else if(scene.close)scene.frameAll({k:1,pitch:.75});else scene.locate();ui.close=scene.close;side();tone('zoom')},
  peek(){find('.nsEyes').hidden=true;actions.cam(null,'first')},
  unpeek(){find('.nsEyes').hidden=true;ui.unpeeked=true;tone('close')},
  cam(_,next=views[camera()].next){
   ui.cams++;ui.before=null;
   ui.state.look.cam=next;remember();
   if(next==='free')ui.scene.goal.yaw=ui.scene.near(.62);
   walkView();tone('zoom');side();
   if(!ui.guide.on)toast(views[next].name+' · '+views[next].hint)
  },
  pets(){
   const on=ui.state.look.pets=!ui.state.look.pets;remember();ui.scene.pets(pack());app.tellPets();
   if(on&&ui.scene.hero)gatherPets()
   tone(on?'pan:take':'pan:place');side();toast(on?'Pet ra chơi cùng bạn.':'Pet ở nhà nghỉ, không đi theo nữa.')
  },
  follow(){ui.follow=true;ui.samples=false;tone('tab',1);drawer()},
  review:app.review,endReview(){app.closeReview();tone('close');drawer()},nextFlaw:app.nextFlaw,fixFlaw:app.fixFlaw,fixAll:app.fixAll,passFlaw:app.passFlaw,
  samples(){ui.samples=!ui.samples;tone('more');drawer()},
  clearFind(){ui.query=ui.sieve='';find('.nsFind input').value='';app.refind();find('.nsFind input').focus({preventScroll:true})},
  views(){ui.open=!ui.open;tone('more');side()},endErase(){ui.tool='room';tone('back');drawer()},shelves(){ui.query=ui.sieve='';openSheet('catalogue');tone('more')},
  replay(b){shut();ui.guide.start(free()?'job':'home',true,b.dataset.part);easy()},
  lack(){
   ui.asked++;
   const lack=view.lackOf(judge(ui.ctx.job,ui.home));if(!lack.kind){openSheet('brief');return}
   drop();if(ui.mode!=='deco')setMode('deco');
   // A piece that stands in the wrong place is picked up, one that is missing is shown.
   const it=lack.away&&ui.home.items.find(o=>items[o.id].tags.includes(lack.kind)&&!ui.scene.rooms(o.f).at(o.x,o.z)?.inside);
   if(it){if(ui.scene.view.f!==it.f)ui.scene.set({f:it.f});hold(it);tone('pan:take');return}
   ui.tab='can';ui.ask=lack.kind;spots.delete('deco:can');tone('tab',1);drawer()
  },
  purse(b){
   const q=galas[b?.dataset.for]||(ui.held&&ui.ghost?items[ui.held.id]:ui.shift?{price:app.moveCost(),name:'Dời nhà'}:app.laneCost()?{price:app.laneCost(),name:'Lát lối đi'}:null),n=q?lacks(q,user):0;tone('more');
   openSheet('purse',view.purseSheet({coins:user.coins,gems:user.gems||0,want:n?{n,kind:kindOf(q),name:q.name.toLowerCase()}:null,topup:site.topup&&!offline,away:!mine()}))
  },
  buy:buyHeld,buySkin(){
   const key=ui.want||ui.skin[ui.mode==='paint'?ui.tab==='f'?'f':'w':'o'],q=view.skinOf(key),had=hasSkin(ui.state,key),n=q&&app.short(key);
   // Paper and tiles are bought for the places that show them.
   if(!n||bySquare(key)&&ui.trial?.key!==key||(q.only||q.manor)&&!had||q.level>ui.state.level||!pay(view.priceFor(key,n)))return;
   gainSkin(ui.state,key,n);if(key[0]==='f')ui.laid=key;tone('buy');const worn=ui.trial?.key===key;if(worn)wearTrial();else if(ui.want)wear(key);ui.want='';keep(true);count();bar();drawer();
   if(key[0]==='o'&&worn)toast('Đã gắn '+q.name.toLowerCase()+'. Muốn gắn chỗ khác thì mua thêm một cái.')
  },
  useSkin(){if(!ui.trial||app.short(ui.trial.key))return;tone('apply');wearTrial();drawer()},untry(){untry();ui.want='';tone('back');drawer()},
  // Both looks side by side first, the gold after that.
  shine(){
   const it=ui.held;if(!it||ui.ghost||(ui.state.shine[it.id]||0)>1)return;
   openSheet('shine',view.starSheet(it,{state:ui.state,coins:user.coins,many:ui.home.items.filter(o=>o.id===it.id).length}));tone('more');
   for(const c of box.querySelectorAll('.nsSheet [data-stars]'))ui.scene.portrait(c,it,Number(c.dataset.stars))
  },
  shineNow(){
   const it=ui.held,id=it.id,to=(ui.state.shine[id]||0)+1;if(to>2||!spend(shineCost(id,to)))return;
   ui.state.shine[id]=to;ui.told=0;tone('improve');shut();drop();ui.scene.cheer(it,'star');ui.scene.refresh('items');keep(true);count();bar();drawer();toast(items[id].name+' đã lên '+(to+1)+' sao!')
  },
  levelUp,deliver,lights:app.lights,...app.manorTaps,...app.moveTaps,...app.yardTaps,...app.pathTaps,leaveJob:goBack,gift:takeGift,seek,visit:findFriends,love:app.love,beauty(){app.openBeauty();tone('friends')},snap:()=>shoot(true),unshoot:()=>shoot(false),skyView:app.skyView,snapNow
 };
 const spendOps=new Set(['buy','buySkin','shineNow','levelUp','buyGala','movePay','equipPortal','takeRare']);
 const spentAt=new Map();
 function spendTarget(op,b){
  if(op==='buy'||op==='shineNow')return ui.held?.id||'';
  if(op==='buySkin')return ui.want||ui.skin[ui.mode==='paint'?ui.tab==='f'?'f':'w':'o']||'';
  if(op==='levelUp')return String(ui.state?.level||0);
  if(op==='yard')return b.dataset.yard;
  if(op==='buyManor'||op==='tryBuy'||op==='raiseManor'||op==='tryRaise')return find('.nsSheet')?.dataset.manor||b.dataset.manor||'';
  return b.dataset.id||b.dataset.take||''
 }
 function guardSpend(key,b,fn){
  const now=performance.now();
  if(spentAt.has(key)&&now-spentAt.get(key)<380)return;
  spentAt.set(key,now);b.setAttribute('aria-busy','true');
  try{fn()}finally{setTimeout(()=>{if(b.isConnected)b.removeAttribute('aria-busy')},360)}
 }
 box.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target.classList.contains('nsVeil')&&ui.sheetName!=='thanks')shut();return}
  if(b.disabled||b.getAttribute('aria-busy')==='true')return;
  ui.scene?.answer?.();
  const d=b.dataset;
  if(d.pack!==undefined){
   ui.chosen=Number(d.pack);for(const q of box.querySelectorAll('[data-pack]'))q.setAttribute('aria-pressed',q===b);
   const go=find('[data-do=choose]');go.disabled=false;go.textContent='Chọn '+packs[ui.chosen].name;tone('tab',ui.chosen);return
  }
  if(d.do==='choose'){ui.state=nestState({start:ui.chosen});user.nest=ui.state;save();tone('unlock');moveIn(cover({say:'Đang dựng ngôi nhà đầu tiên…'}),()=>{if(!app.spot?.tele)teach('home')});return}
  if(d.do){
   // An accidental tap must not start the cooldown for a deliberate confirmation.
   const confirming=d.sure==='1'&&['buyManor','tryBuy','raiseManor','tryRaise','yard'].includes(d.do);
   if(confirming){
    const now=performance.now(),at=e.timeStamp>0&&e.timeStamp<now?e.timeStamp:now;
    if(!d.sureAt||at-Number(d.sureAt)<350)return
   }
   const ownedPortal=d.do==='equipPortal'&&(chosen==='mist'||ui.state.portals.includes(chosen));
   const risky=spendOps.has(d.do)&&!ownedPortal||confirming;
   if(risky){guardSpend(d.do+':'+spendTarget(d.do,b),b,()=>actions[d.do]?.(b));return}
   actions[d.do]?.(b);return
  }
  if(d.mode&&b.closest('.nsDock')){if(d.mode!==ui.mode){setMode(d.mode);tone('tab',modes.findIndex(m=>m[0]===d.mode))}return}
  if(d.guests!==undefined){ui.guests=d.guests;tone('tab',ui.guests?1:0);openSheet('orders');return}
  if(d.beauty!==undefined){tone('tab',d.beauty?1:0);app.openBeauty(!!d.beauty);return}
  if(d.sieve!==undefined){if(d.sieve===(ui.sieve||''))return;ui.sieve=d.sieve;tone('tab',1);app.refind();return}
  if(d.goal){pursue(d.goal,find('.nsSheet').dataset.set);return}
  if(d.tab){
   if(ui.sheetName==='catalogue'){shut();openTab(d.tab);shelve();if(ui.mode==='deco'){tone('tab',1);drop();drawer()}else setMode('deco','same');app.visitShelf(d.tab);return}
   untry();
   if(ui.mode==='build'){app.closeReview();app.putBack();ui.tool=d.tab;ui.want='';ui.samples=false;ui.open=false;ui.scene.set({out:['roof','ground'].includes(ui.tool)});ui.scene.grid(!ui.scene.view.out);if(ui.scene.view.out)ui.scene.frameAll({pitch:.52,k:.95});hint(ui.tool);side();if(ui.tool==='path')app.front();if(ui.tool==='roof')ui.scene.warmRoofs([15,17,14,16].filter(r=>r!==ui.home.roof[0]&&(!roofs[r]||roofs[r].level<=ui.level)).slice(0,3))}
   else if(ui.mode==='paint'){ui.tab=d.tab;facade();hint(paints()+':'+scope[paints()])}
   else openTab(d.tab);
   tone('tab',1);drawer();if(ui.mode==='deco')app.visitShelf(d.tab);return
  }
  if(d.scope){rescope(d.scope);return}
  if(app.pathTap(d))return;
  if(d.rail){ui.home.rail=Number(d.rail);ui.scene.refresh('floors');tone('tab',ui.home.rail);done();drawer();return}
  if(d.coin){ui.coin=d.coin;spots.delete('deco:'+ui.tab);tone('tab',ui.coin==='gem'?2:1);drawer();return}
  if(d.away){shut();onBack({door:d.away});return}
  if(d.item){if(ui.sheetName){shut();if(ui.mode!=='deco')setMode('deco')}pick(d.item);return}
  if(d.manor){app.endTry();app.showManor(d.manor);tone('tab',2);return}
  if(d.fresh){app.tryNew(d.fresh);return}
  if(d.set){drop();tone('tab',2);showSet(d.set);return}
  if(d.try){placeRare(d.try);return}
  if(d.take){guardSpend('take:'+d.take,b,()=>takeRare(d.take));return}
  if(d.place){placeRare(d.place);return}
  if(d.tool){handTool(d.tool);return}
  if(d.roof!==undefined){const shown=ui.trial?.key;untry();ui.home.roof=[ui.home.roof[0],Number(d.roof)];ui.scene.refresh('roof');tone('mix');done();if(shown)tryOn(shown);drawer();return}
  if(d.skin){
   const k=d.skin[0],off=ui.trial?.key===d.skin;tone('tab',1);
   if(d.skin==='o0'){untry();ui.skin.o='o0';drawer();toast('Chạm cửa hoặc cửa sổ muốn gỡ.');return}
   if(k==='f'&&ui.mode==='build'){ui.laid=d.skin;ui.follow=false;ui.samples=false}
   else if((k==='r'||k==='g')&&usable(d.skin)){ui.want='';wear(d.skin)}
   else{
    if(k==='r'||k==='g')ui.want=off?'':d.skin;else{ui.skin[k]=d.skin;if(k==='f'&&usable(d.skin))ui.laid=d.skin}
    // Touching what is on show takes it off again. A door that is already theirs
    // waits for the wall it goes on.
    if(off||k==='o'&&usable(d.skin))untry();else{tryOn(d.skin);if(!ui.trial&&ui.mode==='paint'&&usable(d.skin))toast(k==='f'?'Sàn ở đây đang là mẫu này rồi. Chạm chỗ khác để lát.':'Tường ở đây đang là mẫu này rồi. Chạm chỗ khác để dán.')}
   }
   drawer();return
  }
  if(d.keep!==undefined){
   const i=Number(d.keep),old=ui.state.saves[i];if(old&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Chắc chưa?';return}
   ui.state.saves[i]={name:levels[ui.level-1].name+' · '+view.money(ui.score.total)+' điểm',plan:JSON.parse(ui.last)};keep(true);tone('handSave');openSheet('extras');toast('Đã lưu bản thiết kế '+(i+1)+'.');return
  }
  if(d.rename!==undefined){rename(Number(d.rename));return}
  if(d.scrap!==undefined){
   if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Xóa?';return}
   ui.state.saves[d.scrap]=null;ui.naming=null;keep(true);tone('close');openSheet('extras');toast('Đã xóa bản thiết kế '+(Number(d.scrap)+1)+'. Ngôi nhà đang ở không đổi.');return
  }
  if(d.load!==undefined){drop();adopt(ui.state.saves[d.load].plan);done();shut();tone('homes');toast('Đã đổi sang bản thiết kế '+(Number(d.load)+1)+'. Bấm hoàn tác nếu muốn quay lại.');if(ui.mode==='walk'){ui.scene.leave();arrive()}return}
  if(d.job){takeJob(Number(d.job));return}
  if(d.bridge&&mine()&&Object.hasOwn(bridges,d.bridge)){
   ui.state.bridge=d.bridge;remember();shut();tone('apply');app.nextDoor();toast('Đã chọn '+bridges[d.bridge].name+' cho nửa cầu nhà mình.');return
  }
  if(d.share&&mine()&&isShare(d.share)){
   ui.state.share=d.share;remember();app.tellShare();shut();tone('apply');toast(shares[d.share].done);return
  }
  if(d.allow&&mine()){
   const list=ui.state.allow,on=list.includes(d.allow);
   if(!on&&list.length>=mostAllowed){tone('error');toast('Đã cho riêng '+mostAllowed+' người, nhiều nhất rồi.');return}
   ui.state.allow=on?list.filter(id=>id!==d.allow):[...list,d.allow];remember();app.tellShare();tone(on?'tab':'apply');shares_();return
  }
  if(d.gala){app.pickGala(d.gala);return}
  if(d.cheer){app.cheer(Number(d.cheer));return}
  if(d.cue){app.cue(d.cue,Number(d.form)||0);return}
  if(d.portal){shop(d.portal);tone('tab',1);return}
  if(d.tele){app.teleport(d.tele);return}
  if(d.link){app.linkTo(d.link,d.who,b);return}
  if(d.friend)callOn(d.friend,!!b.closest('.nsBeauty'))
 });
 return {};
}
