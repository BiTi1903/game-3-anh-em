// Every button of the lobby by its data-act, and the keys.
import {cover} from './nest-loading.js?v=55fca94b1718';
import {fameTips} from './fame-tips.js?v=55fca94b1718';
import {kitchenWish,missionTarget} from './mission-panel.js?v=55fca94b1718';
import {emblem} from './farm-art.js?v=55fca94b1718';
import {tend} from './farm.js?v=55fca94b1718';
import {controlsLayout,edgeChoices,levels,shadowChoices} from './preferences.js?v=55fca94b1718';
import {shareRoom} from './mobile.js?v=55fca94b1718';
import {missions} from './growth.js?v=55fca94b1718';
import {guns as gunPrices} from './shop-numbers.js?v=55fca94b1718';
import {symbol} from './symbols.js?v=55fca94b1718';
import {showPrizes} from './unlocks.js?v=55fca94b1718';
import {offline} from './profile.js?v=55fca94b1718';
import {unityBuild} from './site.js?v=55fca94b1718';
import {places} from './places.js?v=55fca94b1718';
import {claimGifts,featureOf,goals,hintGoal,journeyPanel,pinGoal} from './journey.js?v=55fca94b1718';
import {ic,names} from './art.js?v=55fca94b1718';
import {bloomMapIds} from './arena-config.js?v=55fca94b1718';

export function lobbyActions(app){
 const {
  ui,user,$,modal,closed,earn,locked,goDoor,save,fmt,act,toast,tone,mix,owner,people,cloud,loadBloom,loadDuels,loadArena,openMode,openKitchen,openCaro,
  playPuzzle,mapsGarden,openMaze,drawHeader,refresh,close,panel,characters,openEditor,gunModNames,guns,skins,quests,compareGrowth,canTopup,topup,trade,
  wallet,profile,settings,help,maps,groupPhoto,schedule,perform,goHome,join,invitation,invite,showMembers,kick,copy,leave,launch,pause,home,again,spend,
  selectBloom,loadTank,isles,visitFarm,openSide,modePicker,openBook,openDoors,joinInvitation
 }=app;
 const handlers={...cloud.actions,
  groupPhoto:()=>groupPhoto(),makeBooth:()=>perform('create',{},true),joinBooth(){join();ui.mode='joinPhoto'},
  modes:modePicker,isles,cards:()=>openSide(()=>import('./card-table.js?v=55fca94b1718')),
  guard:()=>openSide(()=>import("./guard.js?v=55fca94b1718")),greenhouse:()=>openSide(()=>import('./guard.js?v=55fca94b1718'),undefined,true),
  nest(target){
   if(document.querySelector('.nestDoor,.nsWarp'))return;
   const door=cover({leave(){ui.opening++}});openSide(()=>import('./nest.js?v=55fca94b1718'),undefined,true,undefined,undefined,door,typeof target==='string'?{tele:target}:target?.links===true?{links:true}:undefined).finally(door.free)
  },
  fame(){
   if(document.querySelector('.nestDoor,.nsWarp'))return;
   const door=cover({title:'Sảnh Danh Vọng',say:'Đang trải thảm đỏ…',ready:'Mời vào!',slowly:'Sảnh đang thắp đèn, chờ thêm chút nữa.',picture:'app/laurels.webp',hints:fameTips,leave(){ui.opening++}});openSide(()=>import('./fame.js?v=55fca94b1718'),undefined,true,undefined,undefined,door).finally(door.free)
  },
  pool:()=>openSide(()=>import('./pool.js?v=55fca94b1718')),fish:()=>openSide(loadTank,null,true),
  follow(){
   const link=people().find(p=>p.id===0)?.activity;
   if(link&&!owner())joinInvitation(link.code,link.kind)
  },
  bloom:()=>openMode(loadBloom,g=>{
   if(!owner()){toast('Chủ phòng chọn bản đồ để bắt đầu.');return}
   ui.bloomSeed=g.newSeed();selectBloom()
  }),
  bloomShuffle(){ui.bloomSeed=ui.bloom.newSeed();ui.bloom.drawPreviews(modal,ui.bloomSeed)},
  bloomHelp(){panel('Cách chơi Bom Hoa',ui.bloom.guide()+act('bloomBack','Quay lại','blue primary'), 'bloomHelp')},
  bloomBack(){if(ui.running)pause();else selectBloom()},
  bloomStart(i){
   if(!owner()||ui.busy||ui.running||!ui.bloom||!bloomMapIds.includes(i))return;
   if(ui.connection)perform('start',{boom:i+1,seed:ui.bloomSeed});else launch(people(),i+1,ui.bloomSeed)
  },
  extras:()=>panel('Thêm','<div class="characterActions">'+act('guns',emblem(1)+'Kho súng','yellow primary')+act('ranks',emblem(3)+'Xếp hạng','light primary')+'</div>','extras'),
  ranks:()=>unityBuild&&!offline?handlers.fame():openMode(loadDuels,g=>g.rank()),caro:()=>openCaro(),colorFind:playPuzzle,kitchen(){if(!ui.running&&!ui.busy)openKitchen()},
  maze(){if(!ui.running&&!ui.busy)mapsGarden()},
  setSeats(n){ui.seats=n;for(const b of modal.querySelectorAll('[data-act=setSeats]'))b.classList.toggle('picked',+b.dataset.id===n);modal.querySelector('[data-act=duel]').textContent='Đua '+n+' người'},
  raceMenu(){mapsGarden(true)},
  gardenSelect(i){
   ui.selectedGarden=i;
   for(const b of modal.querySelectorAll('.gardenChoice')){
    const on=Number(b.dataset.id)===i;
    b.classList.toggle('selected',on);
    if(on)modal.querySelector('[data-act=enterGarden]').textContent='Vào '+b.querySelector('b').textContent
   }
  },
  enterGarden(){close();openMaze(ui.selectedGarden)},
  duel(){
   if(ui.connection&&!owner()){toast('Chủ phòng chọn màn đua nhé.');return}
   perform(ui.connection?'duel':'create',{duel:3,seats:ui.seats})
  },
  visits:()=>app.plaza.openList(),
  farm:()=>visitFarm(),workshop:()=>visitFarm({spot:'mill'}),
  profile,characters,dress:()=>openEditor(),pets:()=>visitFarm({album:true}),hatchery:()=>!closed('pets')&&visitFarm({hatchery:true}),poses:()=>openEditor('poses'),guns,quests,wallet,gems:()=>canTopup()?topup():wallet(),topup,help,settings,map:()=>openMode(loadArena,maps),close,invite,leave,pause,home,again,
  lastPrizes(){showPrizes(user.lastRewards)},
  revisit(){close();openBook('intro')},
  discoveries:()=>openBook('quests'),
  toggleGun(){user.armed=!user.armed;refresh();guns()},
  skins,applySkin(i){
   const item=modal.querySelector('.skins button[data-id="'+i+'"]');
   if(!item||ui.mode!=='skins')return;
   user.gunMods.skin=i;save();
   modal.querySelector('.skins [aria-pressed=true]')?.setAttribute('aria-pressed','false');
   item.setAttribute('aria-pressed','true');
   toast('Đã trang bị '+item.textContent)
  },
  cameraMenu:()=>panel('Máy ảnh','<div class="cameraTools">'+act('soloPhoto','Chụp một mình','yellow')+(offline?'':act('groupPhoto','Chụp nhóm','blue'))+act('poses',symbol('pose')+' Tạo dáng','light')+'</div>','camera'),
  soloPhoto:()=>openMode(()=>import('./photo.js?v=55fca94b1718'),m=>m.photo({panel,user})),
  gunMod(i){const k=gunModNames[i]?.[0];if(!k)return;user.gunMods??={scope:true,muzzle:true,laser:true,charm:true};user.gunMods[k]=!user.gunMods[k];save();guns()},
  upgrade(i){const u=user.gun[user.hero];if(u[i]>=4)return;spend(gunPrices.cost[u[i]],()=>{u[i]++;earn({upgrade:1});guns()})},
  exchange(n){if(trade(n||1))wallet()},
  compareGrowth,
  journey:()=>panel('Cấp nhân vật',journeyPanel(user,act,ic('star')),'journey'),
  doorMap(){close();openDoors()},
  goalGo(i){close();goDoor(goals[i].feature,goals[i].id)},
  goalPin(i){pinGoal(user,goals[i].id);save();tone('guide');handlers.journey()},
  goalHint(){const goal=hintGoal(user);if(goal)return goDoor(goal.feature,goal.id);handlers.journey()},
  levelGift(){
   const {count,coins,gems}=claimGifts(user);if(!count)return;
   refresh();handlers.journey();tone('reward');toast('Đã nhận '+(count>1?count+' mốc quà: ':'')+fmt(coins)+' vàng, '+gems+' kim cương')
  },
  questGo(i){
   const key=missions[i][0],to=missionTarget(key,user.daily,user),feature=featureOf(to);
   if(closed(to)||feature&&!(ui.connection&&!owner())&&locked(feature))return;
   if(to==='kitchen'){if(!ui.running&&!ui.busy)openKitchen('',kitchenWish(key));return}
   handlers[to]()
  },
  reward(i){const [k,,n,c,g]=missions[i];if(user.daily[k]<n||user.daily.claimed.includes(k))return;user.coins+=c;user.gems+=g;user.daily.claimed.push(k);refresh();quests();tone('reward')},
  eggGift(){
   if(!tend(user,0,'questEgg'))return;
   refresh();quests();tone('reward');toast('Đã nhận Trứng bí ẩn. Mở trứng ở '+places.pets+'.')
  },
  rename(){let s=$('#nickname').value.trim().replace(/[<>]/g,'');if(!s){toast('Nhập tên xạ thủ của bạn.');return}user.name=s;user.followName=false;names[user.hero]=s;close();refresh()},
  sound(){user.sound=!user.sound;mix();if(user.sound)tone('soundOn');drawHeader();save();if(ui.mode==='settings')settings();if(ui.mode==='pause')pause()},
  showFps(){user.showFps=!user.showFps;controlsLayout(user);save();settings()},
  graphics(i){user.graphics=levels[i]||'auto';app.applyQuality();save();settings()},
  shadows(i){user.shadows=shadowChoices[i]||'auto';app.applyQuality();save();settings()},
  edges(i){user.edges=edgeChoices[i]||'auto';app.applyQuality();save();settings()},
  leftHand(){user.leftHand=!user.leftHand;controlsLayout(user);save();settings()},
  mazeGuide(){user.mazeGuide=!user.mazeGuide;save();settings()},
  largeTouch(){user.largeTouch=user.largeTouch===false;document.body.classList.toggle('largeTouch',user.largeTouch);save();settings()},
  compactLobby(){user.compactLobby=!user.compactLobby;controlsLayout(user);save();settings()},
  colorAssist(){user.colorAssist=!user.colorAssist;save();settings()},
  arena(i){if(!owner())return;ui.map=i;maps(ui.arena);if(ui.connection&&!ui.inflight)schedule()},
  create:()=>perform('create'),join:()=>join(),enter:()=>perform('join',{code:$('#roomcode').value.trim().toUpperCase()},ui.mode==='joinPhoto'),
  shareRoom:()=>shareRoom(invitation(),copy),copycode:()=>copy(ui.connection.code),copylink:()=>copy(invitation()),
  practice(){if(!ui.connection&&!ui.running&&!ui.busy){launch(people(),0,null,true)}},
  members:showMembers,kick,confirmLeave:()=>perform('leave'),shoot:()=>openMode(loadArena,()=>{
   if(!owner()||ui.running||ui.busy)return;
   if(ui.connection)perform('start');else launch(people())
  }),
  quit(){if(ui.connection)leave();else{ui.match?.stopGame();goHome()}}
 };
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
  if(offline&&['invite','create','join','groupPhoto','duel','joinBooth','makeBooth'].includes(b.dataset.act)){toast('Tính năng này cần bản online.');return}
  const a=b.dataset.act;
  if(closed(({shoot:'map',practice:'map',bloomStart:'bloom',enterGarden:'maze',duel:'maze',raceMenu:'maze',greenhouse:'guard'})[a]||a))return;
  // A guest follows the host, so only the player's own choices are held back.
  const feature=featureOf(a);
   if(feature&&!(ui.connection&&!owner())&&locked(feature)){
    tone('error');
    if(!modal.open||['modes','isles'].includes(ui.mode)){
     if(feature==='nest'){close();openDoors({focus:feature})}else handlers.journey()
    }
    return
   }
   // sound.js gives every button its press sound.
  handlers[a]?.(Number(b.dataset.id))
 });
 modal.addEventListener('cancel',e=>{e.preventDefault();if(ui.mode!=='result')close()});
 document.addEventListener('keydown',e=>{
  if($('#friendPicker')?.open||$('#roomNotice')?.open)return;
  if(e.key==='Enter'&&e.target.tagName==='INPUT'){if(ui.mode==='join'||ui.mode==='joinPhoto')handlers.enter();if(ui.mode==='profile')handlers.rename();}
  if(e.key==='Escape'&&!modal.open&&ui.sideGame){e.preventDefault();ui.sideGame.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#duels').hidden){ui.duels.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#kitchen').hidden){ui.kitchen.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#colorGame').hidden){ui.puzzles?.back();return}
  if(e.key==='Escape'&&ui.running&&!modal.open){e.preventDefault();pause()}
 });
 return {handlers};
}
