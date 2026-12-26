import {offerAssets} from './asset-panel.js?v=e7a23cc4ad7c';
import {resumeAssets} from './asset-store.js?v=e7a23cc4ad7c';
import {discoveryLevel} from './discoveries.js?v=e7a23cc4ad7c';
import {warmWardrobe} from './wardrobe-thumbs.js?v=e7a23cc4ad7c';
import {afterPaint} from './after-paint.js?v=e7a23cc4ad7c';
import {cover} from './nest-loading.js?v=e7a23cc4ad7c';
import {idleSlot,whenIdle} from './render-idle.js?v=e7a23cc4ad7c';
import {watchLife,lifeStatus} from './life-status.js?v=e7a23cc4ad7c';
import {islesPage,drawIsles} from './isles.js?v=e7a23cc4ad7c';
import {glyph} from './scene-ui.js?v=e7a23cc4ad7c';
import {kickButton,sure} from './kick.js?v=e7a23cc4ad7c';
import {bindFriends} from './known-friends.js?v=e7a23cc4ad7c';
import {site,updateMenu,showNotice} from './site.js?v=e7a23cc4ad7c';
import {setShopPrices} from './closet.js?v=e7a23cc4ad7c';
import {showScenery} from './fashion-scenes.js?v=e7a23cc4ad7c';
import {missionPanel,missionTarget} from './mission-panel.js?v=e7a23cc4ad7c';
import {emblem} from './farm-art.js?v=e7a23cc4ad7c';
import {giftIcon} from './resources.js?v=e7a23cc4ad7c';
import {farmDay,tend} from './farm.js?v=e7a23cc4ad7c';
import {giftReady,reachesEggs} from './mystery-egg.js?v=e7a23cc4ad7c';
import {gameMenu} from './game-menu.js?v=e7a23cc4ad7c';
import {preferences,controlsLayout,automaticQuality} from './preferences.js?v=e7a23cc4ad7c';
import {roomCadence} from './room-sync.js?v=e7a23cc4ad7c';
import {battleReward} from './battle-rewards.js?v=e7a23cc4ad7c';
import {arenaLink} from './live.js?v=e7a23cc4ad7c';
import {wornHands,setHandPrices} from './hand-fashion.js?v=e7a23cc4ad7c';
import {bootPlaza} from './plaza.js?v=e7a23cc4ad7c';
import {soundscape} from './sound.js?v=e7a23cc4ad7c';
import {shareRoom} from './mobile.js?v=e7a23cc4ad7c';
import {roomLink} from './room-invites.js?v=e7a23cc4ad7c';
import {steps as growthSteps,missions,resetDaily,advanceTasks,rank,progress,milestones} from './growth.js?v=e7a23cc4ad7c';
import {genders,evolution} from './player.js?v=e7a23cc4ad7c';
import {purse,guns as gunPrices} from './shop-numbers.js?v=e7a23cc4ad7c';
import {symbol} from './symbols.js?v=e7a23cc4ad7c';
import {unlocked,newItems,showPrizes} from './unlocks.js?v=e7a23cc4ad7c';
import {offline,playerCloud,roomHeaders,firstVisit,profileKey} from './profile.js?v=e7a23cc4ad7c';
import {matchReward} from './recipes.js?v=e7a23cc4ad7c';
import {places} from './places.js?v=e7a23cc4ad7c';
import {gameDate,serverNow} from './clock.js?v=e7a23cc4ad7c';
import {levelOf,levelProgress} from './experience.js?v=e7a23cc4ad7c';
import {paced,isOpen,lockText,featureOf,featureNames,opensBetween,settleGoals,waitingGifts,claimGifts,goals,doorOf,spotOf,doorNotes,journeyPanel,journeyHint,hintGoal} from './journey.js?v=e7a23cc4ad7c';
import {registerPortrait,names,defaults,ic,item,face,drawFaces,drawHero} from './art.js?v=e7a23cc4ad7c';
import {gunStats,arenaNames,arenaMaps,bloomMapIds,mazeLevels,sharedGardens,mapOpen} from './arena-config.js?v=e7a23cc4ad7c';
import {money,brief,decimal} from './format.js?v=e7a23cc4ad7c';

export async function enterIsland(user,sendRoom){
 const $=s=>document.querySelector(s),modal=$('#modal');

 const quality=automaticQuality();
 document.body.dataset.graphics=quality.resolve(user.graphics);
 controlsLayout(user);
 user.largeTouch??=true;document.body.classList.toggle('largeTouch',user.largeTouch);
 user.gunMods??={scope:true,muzzle:true,laser:true,charm:true};
 setShopPrices(site.prices);setHandPrices(site.prices);
 document.body.dataset.palette=site.theme;
 document.body.dataset.theme=site.theme==='auto'?(user.hero===1?'ocean':'peach'):site.theme;
 const closed=key=>{
  if(!site.closed.includes(key))return false;
  toast('Mục này đang tạm đóng.');return true
 };
 const cleanName=s=>String(s).trim().replace(/[<>]/g,'').slice(0,14);
 user.name=cleanName(user.name)||'Tân Binh';
 for(const i of names.keys())names[i]=cleanName(user.heroNames?.[i]||'')||defaults[i];
 user.heroNames=names;
 user.followName??=user.name==='Tân Binh';
 const playerName=()=>user.followName?names[user.hero]:user.name;
 function resetMissions(){resetDaily(user)}
 advanceTasks(user);
 let catalog=unlocked(user);
 function earn(steps){
  const {fresh,grew}=advanceTasks(user,steps);
  if(fresh.length){shownTasks=user.tasksDone;showMenu();if(grew)drawStage()}
  const after=unlocked(user),additions=newItems(catalog,after);
  catalog=after;
  if(additions.length){
   user.lastRewards=additions;
   setTimeout(()=>{tone('unlock');showPrizes(additions)},260)
  }else if(fresh.length)toast('✓ Đã hoàn thành '+fresh.length+' nhiệm vụ. Vào Nhiệm vụ để nhận vàng!')
 }
 let shownTasks=user.tasksDone,sideGame;
 // Doors for a new player. Level and goals are read from the profile on every
 // save, so EXP from any screen opens the next door right away.
 let shownLevel=levelOf(user.xp),newDoors=[];
 function trackJourney(){
  const paid=settleGoals(user),level=levelOf(user.xp);
  let news=paid.length?'✓ '+paid.at(-1).title+' · +'+paid.reduce((n,g)=>n+g.pay,0)+' EXP':'';
  if(level>shownLevel){
   const doors=paced(user)?opensBetween(shownLevel,level):[];
   newDoors.push(...doors);shownLevel=level;tone('unlock');
   news='★ Lên cấp '+level+(doors.length?' · Mở '+doors.map(k=>featureNames[k]).join(', '):waitingGifts(user).length?' · Có quà chờ nhận':'')
  }
  drawJourney();
  return news
 }
 function drawJourney(){
  const lobby=$('#lobby'),chip=$('#goal'),hint=journeyHint(user);
  lobby.dataset.hold=['ranks','cameraMenu'].filter(k=>!isOpen(user,featureOf(k))).join(' ');
  drawGreenhouse();drawNest();
  chip.hidden=!hint;
  if(chip.dataset.hint!==hint){chip.innerHTML=hint;chip.dataset.hint=hint}
 }
 // The gate of Vườn Hộ Vệ stands on the lawn once Vườn Hộ Vệ is open. Its sign needs
 // the tables of that game, so it is filled in a moment later.
 async function drawGreenhouse(){
  const door=$('#greenhouse');
  door.hidden=!isOpen(user,'guard')||site.closed.includes('guard');
  if(door.hidden)return;
  const {doorSign}=await import('./guard-door.js?v=e7a23cc4ad7c'),{title,goal,gift,lit}=doorSign(user),mark=door.querySelector('.lit');
  door.lastElementChild.innerHTML='<em>Vườn Hộ Vệ</em><b>'+title+'<i> · '+goal+'</i></b>'+(gift?'<small class="gift">'+gift+'</small>':'');
  door.setAttribute('aria-label','Vườn Hộ Vệ. '+[title,goal,gift].filter(Boolean).join('. '));
  mark.hidden=lit<0;if(lit>=0)mark.src='art/guard-mark'+lit+'.webp'
 }
 // Tổ Ấm in the dock: its badge says that a guest or a new house waits there.
 function drawNest(){
  const door=$('#nest'),home=user.nest;
  if(!door)return;
  door.hidden=!isOpen(user,'nest')||site.closed.includes('nest');
  const gift=!home?'Nhận nhà mới':home.day!==gameDate()?'Có khách ghé chơi':'';
  door.querySelector('.badge').hidden=!gift;
  door.title=door.ariaLabel='Tổ Ấm. '+(gift||'Nhà cấp '+home.level)
 }
 const locked=key=>{
  if(isOpen(user,key))return false;
  toast(lockText(key));return true
 };
 function showDoors(){
  // Skip a door the player already walked through on the way home.
  const seen=k=>goals.some(g=>g.feature===k&&user.journey.done.includes(g.id));
  const doors=newDoors.filter(k=>!seen(k));newDoors=[];
  if(!doors.length)return;
  const d=document.createElement('dialog');
  d.id='prizes';d.className='newDoors';d.setAttribute('aria-labelledby','doorTitle');
  d.innerHTML='<div class="prizeHeader"><h2 id="doorTitle">Lên cấp '+shownLevel+'!</h2><p>Vừa mở '+doors.length+' tính năng</p></div><div class="prizeList">'+
   doors.map(k=>'<div><div><b>'+featureNames[k]+'</b><small>'+doorNotes[k]+'</small></div></div>').join('')+
   '</div><button class="yellow" value="go">Đến '+featureNames[doors[0]]+' '+symbol('next')+'</button><button class="light" value="">Để sau</button>';
  document.body.append(d);
  d.onclick=e=>{const b=e.target.closest('button');if(b)d.close(b.value)};
  d.onclose=()=>{d.remove();if(d.returnValue)goDoor(doors[0])};
  tone('unlock');d.showModal();d.querySelector('button').focus({preventScroll:true})
 }
 // `goal`: the one that sent the player there. It may be done at another spot.
 function goDoor(key,goal){
  const action=doorOf(key),spot=spotOf(key,goal);
  if(closed(action))return;
  if(!spot)return handlers[action]();
  return action==='fish'?openSide(loadTank,null,true,undefined,undefined,undefined,spot):visitFarm({spot})
 }
 // `wait`: how long the server may wait for this change. See playerCloud.
 function save(wait){
  const news=trackJourney();
  if(shownTasks!==user.tasksDone){
   const grew=rank({tasksDone:shownTasks})<rank(user);
   shownTasks=user.tasksDone;
   showMenu();
   if(grew)drawStage();
   const after=unlocked(user),additions=newItems(catalog,after);
   catalog=after;
   if(additions.length){
    user.lastRewards=additions;tone('unlock')
   }
   // In a garden or a tank the result of the tap stays readable. The lobby
   // marks the prize when the player comes home.
   if(grew||additions.length){
    toast(grew?'★ Diện mạo mới: '+milestones[rank(user)-1]+' · Xem quà trong Nhiệm vụ':'✓ Xong nhiệm vụ · Quà ở sảnh',mode==='farm'||!!sideGame)
   }
  }
  if(news)toast(news,mode==='farm'||!!sideGame);
  if(shownXp!==undefined&&user.xp!==shownXp&&!$('#lobby').hidden)drawHeader();
  user.look[51]=evolution(user);return cloud.save(wait)
 }
 const fmt=money,esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const act=(a,label,cls='light',i='',off=false)=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+i+'" '+(off?'disabled':'')+'>'+label+'</button>';
 let toastTimer;
 function toast(s,compact=false,icon=''){const el=$('#toast');el.textContent=s;if(icon)el.insertAdjacentHTML('afterbegin',icon);el.classList.toggle('compact',compact);el.showPopover?.();el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.classList.remove("show");el.hidePopover?.()},3000)}
 const {tone,mix,prime,audio}=soundscape(user);
 let map=0,connection=null,running=false,mode='',paused=false,stats=null,busy=false;
 const me=()=>connection?.me??0, owner=()=>me()===0;
 const info=()=>({name:playerName(),hero:user.hero,look:user.look,gun:user.gun[user.hero],arena:map});
 const people=()=>connection?.players||[{id:0,...info()}];
 const gunNames=['Kẹo Nổ','Sấm Xanh','Tia Tím','Rồng Con'];
 const cloud=playerCloud({user,toast,panel,act,close,
  canSync:()=>!running&&!busy&&!connection&&!sideGame&&!$('#lobby').hidden&&(!modal.open||mode==='account'||mode==='isles')&&!document.querySelector('dialog[open]:not(#modal)'),
  refreshed(){
   for(const i of names.keys())names[i]=cleanName(user.heroNames?.[i]||'')||defaults[i];
   user.heroNames=names;advanceTasks(user);shownTasks=user.tasksDone;catalog=unlocked(user);shownLevel=levelOf(user.xp);
   controlsLayout(user);mix();
   refresh()
  }
 });
 user.sales??={pizza:0,tea:0};
 let kitchen,duels,arena,bloom,match;
 async function loadBloom(){return bloom??=await import('./bloom.js?v=e7a23cc4ad7c')}
 async function loadKitchen(){
  const {bootKitchen}=await import('./kitchen.js?v=e7a23cc4ad7c');
  return kitchen??=bootKitchen({cloud,offline,copy,inviteOnline:()=>plaza.pickFriends(),request:extra=>call('pantry',extra),groupPhoto,earn,me,people,playerName,roomCode:()=>connection?.code,user,save,panel,close,toast,chime:()=>tone('sold'),tone,esc,onBack:()=>{$('#lobby').hidden=false;refresh();cloud.resume?.()}});
 }
 async function loadDuels(){
  const {bootDuels}=await import('./duels.js?v=e7a23cc4ad7c');
  return duels??=bootDuels({user,save:()=>{save();if(offline)party()},panel,close,tone,toast,esc,inviteOnline:()=>plaza.pickFriends(),busy:()=>busy||running||!!connection&&!owner()});
 }
 async function loadArena(){
  return arena??=await import('./play.js?v=e7a23cc4ad7c')
 }
 let opening=0;
 async function openMode(load,show){
  const ticket=++opening,last=mode,host=modal.open?modal:$('#lobby');
  host.dataset.opening=ticket;
  try{
   // Import while the pressed frame is painted, even on a warm module cache.
   const [game]=await Promise.all([load(),new Promise(resolve=>afterPaint().run(resolve))]);
   if(ticket===opening&&!running&&last===mode&&!$('#lobby').hidden)await show(game)
  }catch(e){if(ticket===opening){console.error(e);toast('Chưa tải được trò chơi. Thử lại nhé.')}}
  finally{if(+host.dataset.opening===ticket)delete host.dataset.opening}
 }
 const openKitchen=key=>!closed('kitchen')&&openMode(loadKitchen,game=>game.menu(key));
 const openCaro=key=>!closed('caro')&&openMode(loadDuels,game=>game.room(key));
 let puzzles;
 async function playPuzzle(){
  if(running||busy)return;
  close();busy=true;
  try{
   const {bootColor}=await import('./color-game.js?v=e7a23cc4ad7c');
   puzzles??=bootColor({user,save,toast,tone,onBack:()=>{$('#lobby').hidden=false;refresh();cloud.resume?.()}});
   if(!running&&!$('#lobby').hidden)puzzles.openColor()
  }catch{toast('Chưa tải được trò chơi. Thử lại nhé.')}
  finally{busy=false}
 }
 const mazeIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(-9 40 40)"><rect x="8" y="9" width="64" height="64" rx="15" fill="#1e5971" stroke="#11214b" stroke-width="6"/><rect x="9" y="6" width="62" height="61" rx="13" fill="#136855" stroke="#a9e957" stroke-width="6"/><path d="M24 7v29h30v17M39 22h17V7M10 51h28v15M68 35h-3" stroke="#c6fc73" stroke-width="7"/><path d="M49 61V48a10 10 0 1 1 20 0v13Z" fill="#25d791" stroke="#fff39e" stroke-width="5"/></g></svg>';

 let maze=null,mazeSession=0;
 const inMaze=()=>!$('#maze').hidden;
 function closeMaze(){
  mazeSession++;maze?.stop();maze=null;$('#maze').hidden=true
 }
 let selectedGarden=1,seats=2;
 async function mapsGarden(pvp=false){
  try{
   const {gardens,previewGardens}=await import('./maze.js?v=e7a23cc4ad7c');
   const needed=Math.max(2,...people().map(p=>p.id+1));seats=Math.max(needed,seats);
   const palette=n=>'#'+n.toString(16).padStart(6,'0');
   const maps=connection?mazeLevels.filter(n=>n<=sharedGardens):mazeLevels;
   if(!maps.includes(selectedGarden))selectedGarden=maps[0];
   const tab=(k,name,on)=>act(k,name,on?'blue':'light');
   const tabs=offline?'':'<div class="mazeTabs">'+tab('maze',connection?'Chơi chung':'Tự chơi',!pvp)+tab('raceMenu','Đua PvP',pvp)+'</div>';
   const choices=()=>'<div class="gardenGrid">'+maps.map((n,i)=>{
    const [title,base,top]=gardens[n],time=user.gardenTimes?.['solo'+n],difficulty=n<3?['Dễ','Vừa'][n-1]:n<6?'Khó':n<10?'Rất khó':'Cực khó';
    return act('gardenSelect','<span class="hedge10" style="--base:'+palette(base)+';--top:'+palette(top)+'"><i></i><em>'+(i+1)+'</em></span><b>'+title+'</b><small>'+difficulty+(time?' · '+(time/1000).toFixed(1)+' s':'')+'</small>','gardenChoice '+(selectedGarden===n?'selected':''),n)
   }).join('')+'</div><div class="raceBtns">'+act('enterGarden','Vào '+gardens[selectedGarden][0],'yellow primary')+'</div>';
   const race=()=>'<div class="raceRandom">'+mazeIcon+'<b>Bản đồ ngẫu nhiên · Khó</b></div>'+
    '<div class="seatPicker" role="group" aria-label="Số người đua"><span>'+ic('users')+' Số người</span>'+[2,3,4,5].map(n=>act('setSeats',n,n===seats?'picked':'',n,n<needed)).join('')+'</div>'+
    '<div class="raceBtns">'+act('duel','Đua '+seats+' người','yellow primary','',!owner())+'</div>'+(!connection?act('join','Nhập mã phòng','gardenJoin'):'');
   panel('Mê cung Đảo Bí Ẩn','<div class="mazeMenu">'+tabs+(pvp?race():choices())+'</div>','garden',true);
   if(!pvp)previewGardens(modal)
  }catch{toast('Chưa tải được bản đồ mê cung. Thử lại nhé.')}
 }
 async function openMaze(initial){
  if(closed('maze'))return;
  if(inMaze()||running)return;
  const root=$('#maze'),session=++mazeSession;
  $('#lobby').hidden=true;root.hidden=false;root.textContent='Đang mở mê cung…';
  try{
   const {startMaze}=await import('./maze.js?v=e7a23cc4ad7c');
   if(session!==mazeSession)return;
   maze=startMaze({root,audio,earn,me,people,user,save,toast,chime:()=>tone('mazeClear'),tone,initial,live:()=>connection?.race,submit:()=>{if(!inflight)schedule()},code:()=>connection?.code,onLeave:()=>{if(connection?.race){perform('leave');return}closeMaze();$('#lobby').hidden=false;refresh()}})
  }catch(e){
   console.error(e);closeMaze();$('#lobby').hidden=false;toast('Chưa mở được mê cung. Hãy bật WebGL và tải lại trang.')
  }
 }
 let lastReadyQuests=null;
 function showMenu(){
  resetMissions();
  const gift=reachesEggs(user.farm)&&isOpen(user,'pets')&&giftReady(user,farmDay(serverNow()));
  const readyCount=missions.filter(([k,,v])=>user.daily[k]>=v&&!user.daily.claimed.includes(k)).length+Number(gift);
  if(lastReadyQuests!==null&&readyCount>lastReadyQuests){
   tone('reward');toast('Hoàn thành nhiệm vụ! Mở Nhiệm vụ để nhận thưởng.',false,giftIcon())
  }
  lastReadyQuests=readyCount;
  const item=(key,i,name,extra='')=>act(key,emblem(i)+'<span class="dockName">'+name+'</span>'+extra,'');
  $('#menu').innerHTML=item('dress',0,'Thời trang')+
   '<button id="nest" data-act="nest" hidden><img class="illustration" alt="" src="art/nest-house.webp"><span class="dockName">Tổ Ấm</span><i class="badge" hidden>1</i></button>'+
   item('quests',2,'Nhiệm vụ',readyCount?'<i class="badge questPulse">'+readyCount+'</i>':'')+item('ranks',3,'Xếp hạng');
  drawNest()
 }
 // Measure only when a visible name plate changes size, never on room ticks.
 const labels=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
   const name=target.querySelector('.fullName');
   if(name&&contentRect.width&&name.offsetWidth){
    name.style.scale=Math.min(1,contentRect.width/name.offsetWidth)+' 1'
   }
  }
 });
 let spots=[];
 $('#stage').addEventListener('lineup',e=>{spots=e.detail;placeNames()});
 function placeNames(){
  const bar=$('#heroName');
  if(spots.length<2||!bar.classList.contains('lineup'))return;
  bar.style.setProperty('--step',Math.min(...spots.slice(1).map((x,i)=>x-spots[i]))*100+'%');
  bar.querySelectorAll('.nameSlot').forEach((slot,i)=>{slot.style.left=(spots[i]??.5)*100+'%'})
 }
 function observeNames(){
  labels.disconnect();
  for(const name of document.querySelectorAll('#lobby .fullName'))labels.observe(name.parentNode)
 }
 let shownCoins,shownXp;
 function drawHeader(){
  shownCoins=user.coins;shownXp=user.xp;
  const {level,have,need}=levelProgress(user.xp);
  $('#profile').innerHTML=face(user.hero)+'<span class="profile-data"><span><span class="nameSlot"><strong class="fullName">'+esc(playerName())+'</strong></span>'+ic('edit')+'</span><small>Cấp '+level+'<progress value="'+have+'" max="'+need+'"></progress></small></span>';
  observeNames();
  for(const [action,icon,value,label] of [['wallet','coin',user.coins,'vàng'],['gems','gem',user.gems,'kim cương']]){
   const button=$('[data-act='+action+']');
   button.innerHTML=ic(icon)+brief(value);
   const plus=action==='gems'&&canTopup();button.classList.toggle('canTopup',plus);
   button.title=(plus?'Nạp kim cương · ':'Tạp hóa · ')+fmt(value)+' '+label;
   button.setAttribute('aria-label',button.title)
  }
  $('#tools [data-act=sound]').innerHTML=user.sound?emblem(13):ic('mute');
  drawFaces($('#profile'),{[user.hero]:user.look});
 }
 function lobbyLooks(){
  const members=people();
  return members.length?members.map(p=>p.id===me()?user.look:p.look).filter(Array.isArray):[user.look]
 }
 function drawStage(){
  const mastery=user.farm?.mastery?.[user.look[32]]||0;
  const look=JSON.stringify([user.hero,user.look,user.armed,mastery]);
  if(look!==stageLook){
   showScenery($('#lobby'),lobbyLooks());
   avatar.dress(user.hero,user.look,false,user.armed===true,mastery);stageLook=look
  }
 }
 function playerRows(){
  const list=people();
  if(!connection)return '';
  return '<div class="slots" style="--seats:'+list.length+'">'+list.map(p=>'<div class="player">'+face(p.hero)+'<span>'+esc(p.name)+'</span>'+(p.id===me()?'<small>(Bạn)</small>':'')+(p.id===0?ic('crown'):owner()?kickButton('data-act="kick" data-id="'+p.id+'"',esc(p.name)):ic('check'))+'</div>').join('')+'</div>'
 }
 function groupFaces(root,members){
  root.querySelectorAll('.player').forEach((row,i)=>{
   const p=members[i],key=p.hero+':'+p.look.join(',');
   if(row.dataset.appearance!==key){drawFaces(row,{[p.hero]:p.look});row.dataset.appearance=key}
  })
 }
 function updateFlag(el,count,text){
  if(!el)return;
  if(el.hidden===!!count)el.hidden=!count;
  if(count&&el.textContent!==count+text)el.textContent=count+text
 }
 function party(){
  const room=$('#party'), members=people();
  showScenery($('#lobby'),lobbyLooks());
  room.classList.toggle('solo',!offline&&!connection);
  const labelName=members.length>1?members.map(p=>p.name).join(' · '):playerName();
  const group=members.length>1;
  if($('#heroName').title!==labelName||$('#heroName').classList.contains('lineup')!==group){
   const namesBar=$('#heroName');
   namesBar.title=labelName;namesBar.classList.toggle('lineup',group);
   namesBar.setAttribute('aria-label',labelName);
   namesBar.innerHTML=(group?members:[{name:labelName}]).map(p=>'<span class="nameSlot"><strong class="fullName">'+esc(p.name.trim())+'</strong></span>').join('');
   placeNames();observeNames();
   $('#heroName').classList.toggle('longName',labelName.length>8)
  }
  const activePhotos=members.filter(p=>p.id!==me()&&p.photo).length;
  updateFlag($('#soloCamera .badge'),activePhotos,'');
  $('#soloCamera').title=activePhotos?activePhotos+' bạn đang tạo dáng':'Máy ảnh';
  if(offline){
   room.hidden=true;
  }else{
   const maxSeats=connection?.race?.seats||4;
   const label=connection?'<button data-act="invite" class="code">'+connection.code+' '+ic('copy')+'</button>':'Chơi chung';
   const body='<div class="party-title">'+label+'<b>'+members.length+'/'+maxSeats+'</b></div><div class="actions">'+(connection?
   act('invite',ic('copy')+' Mời bạn','blue')+(owner()&&members.length>1?act('members','Kick'):'')+act('leave',ic('door')+' Rời<span> phòng</span>'):
   act('join',ic('door')+' Nhập mã phòng','blue joinCode'))+'</div>';
   const looks=members.map(p=>p.id+':'+p.hero+':'+p.look).join('|')+'@'+me();
   if(room.dataset.looks!==looks){
    $('#stage').classList.toggle('groupStage',members.length>1);
    avatar.group(members,me());
    $('#hero').setAttribute('aria-label',members.length>1?'Trong phòng · '+members.map(p=>p.name).join(', '):'Mở thời trang')
   }
   if(room.dataset.body!==body||room.dataset.looks!==looks){
    room.innerHTML=body;room.dataset.body=body;room.dataset.looks=looks
   }
  }
  const create=!offline&&!connection,play=$('#play');
  if(!$('#map').children.length)$('#map').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3Q6 1 9 3L22 11Q24 12 22 14L9 22Q6 24 6 21Z" fill="currentColor"/></svg>Chọn trò';
  $('#map').hidden=!!connection&&owner();
  play.hidden=offline;
  const linked=members.find(p=>p.id===0)?.activity;
  const action=create?'create':owner()?'modes':linked?'follow':'wait';
  if(play.dataset.act!==action){
   play.dataset.act=action;play.innerHTML=ic(create?'plus':'users')+(create?'Tạo phòng':owner()?'Chọn trò':'Chờ chủ phòng')
  }
  if(action==='follow')play.textContent=({caro:'Vào Caro',pool:'Vào Bida',tienlen:'Vào bàn bài'})[linked.kind]||'Vào bếp';
  play.disabled=action==='wait'||busy;
 }
 function refresh(source){
  // Normal farm operations do not change the lobby avatar or party.
  if(source==='farm'&&user.look[51]===evolution(user)){
   if(user.coins!==shownCoins||user.xp!==shownXp)drawHeader();
   return save()
  }
  user.look[51]=evolution(user);drawHeader();drawStage();showMenu();$('#party').dataset.body='';party();save()
 }
 function close(){modal.close();mode='';if(paused){paused=false;match.pauseGame(false)}}
 // A closed window gives back its buttons and pictures. The wardrobe alone
 // leaves some 390 elements and 55 canvases, which stayed until the next window.
 let unshown=false;
 modal.addEventListener('close',()=>whenIdle(()=>{
  if(modal.open||unshown)return;
  for(const canvas of modal.querySelectorAll('canvas'))canvas.width=canvas.height=0;
  modal.replaceChildren()
 }));
 function panel(title,body,kind='',wide=false,defer=false){
  // The same panel drawn again after a tap keeps its place on the page.
  const top=modal.open&&mode===kind&&modal.querySelector('.modal-head h2')?.innerHTML===title?modal.scrollTop:0;
  mode=kind;modal.className=wide?'wide':'';unshown=defer;
  modal.innerHTML='<div class="modal-head"><h2>'+title+'</h2>'+([ 'result' ].includes(kind)?'':act('close',ic('close'),'exit').replace('<button','<button aria-label="Đóng"'))+'</div><div class="body">'+body+'</div>';
  function reveal(){
   unshown=false;
   if(!modal.open)modal.showModal();
   modal.scrollTop=top;
   drawFaces(modal,{[user.hero]:user.look})
  }
  // The clothes drawer has many cells. Mount the finished grid before
  // showModal measures focus targets and performs the first layout.
  if(defer)return reveal;
  reveal()
 }
 function characters(){
  panel('Nhân vật của bạn','<div class="myCharacter"><canvas width="360" height="370" id="myAvatar"></canvas>'+
   '<div><h3>'+esc(playerName())+' <small>· '+genders[user.hero]+'</small></h3>'+progress(user)+'</div></div>'+
   '<div class="characterActions">'+act('dress',ic('edit')+' Phối đồ','yellow primary')+act('profile','Sửa hồ sơ','light primary')+'</div>','characters');
  drawHero($('#myAvatar'),user.hero,user.look)
 }
 function openEditor(section='closet'){
  return openMode(()=>import('./doll.js?v=e7a23cc4ad7c'),({dressing})=>dressing({section,quests,user,refresh,panel,close,toast,tone}))
 }
 const gunModNames=[['scope','aim','Ngắm Holo'],['muzzle','muzzle','Nòng sáng'],['laser','laser','Tia laser'],['charm','charm','Móc pha lê']];
 function guns(){
  const h=user.hero,u=user.gun[h],g=gunStats(u),values=[decimal(g.reload,2)+' s', decimal(1/g.delay)+' viên/s',g.mag+' viên'];
  const mods=user.gunMods||{scope:true,muzzle:true,laser:true,charm:true};
  const skin=mods.skin||0;
  panel('Kho súng','<div class="skinTools">'+act('map','‹ Đấu súng','light')+'<div class="money">'+ic('coin')+fmt(user.coins)+'</div></div><section class="gunPanel"><div><div class="gunhead"><span>'+item(2)+'</span><div><h3>'+gunNames[h]+'</h3><p>'+esc(names[h])+' · Cấp '+(1+u.reduce((a,b)=>a+b,0))+'</p></div></div>'+act('skins','<canvas width="162" height="134"></canvas><span>Skin súng Pixel<small>Chọn mẫu</small></span>›','skinLink light')+'<p class="note">Bắn nhanh 2 HP · Giữ 2 giây để gây 6 HP và nổ lan.</p>'+act('toggleGun',user.armed===true?'Cất súng ở sảnh':'Cầm súng ở sảnh','blue primary')+'</div><div><div class="gunMods">'+gunModNames.map(([k,picture,label],idx)=>act('gunMod',symbol(picture)+label+(mods[k]?' ✓':''),mods[k]?'yellow':'light',idx)).join('')+'</div><div class="stack">'+['Thời gian nạp','Tốc độ bắn','Băng đạn'].map((s,i)=>'<div class="row"><div><b>'+s+' · '+values[i]+'</b><progress max="5" value="'+(1+u[i])+'"></progress></div>'+act('upgrade',u[i]===4?'Tối đa':ic('coin')+gunPrices.cost[u[i]]+' '+ic('plus'),'yellow',i,u[i]===4)+'</div>').join('')+'</div></div></section>','guns')
  const target=modal.querySelector('.skinLink');
  import('./arcade-art.js?v=e7a23cc4ad7c').then(({blasterIcon,finishes})=>{
   if(!target.isConnected)return;
   target.querySelector('small').textContent=finishes[skin]?.[0]||finishes[0][0];
   target.querySelector('canvas').getContext('2d').drawImage(blasterIcon(user,mods),0,0)
  })
 }
 async function skins(){
  const {blasterIcon,finishes}=await import('./arcade-art.js?v=e7a23cc4ad7c');
  if(mode!=='guns'||!modal.open)return;
  panel('Skin súng Pixel','<div class="skinTools">'+act('guns','‹ Kho súng','light')+'<span>Chạm để trang bị</span></div><div class="skins">'+finishes.map(([name],i)=>
   act('applySkin','<canvas width="162" height="134"></canvas><span>'+name+'</span>','light',i)).join('')+'</div>','skins',true);
  for(const button of modal.querySelectorAll('.skins button')){
   const skin=+button.dataset.id;
   button.setAttribute('aria-pressed',String(skin===(user.gunMods.skin||0)));
   button.querySelector('canvas').getContext('2d').drawImage(blasterIcon(user,{...user.gunMods,skin}),0,0)
  }
 }
 function quests(){
  resetMissions();panel('Nhiệm vụ hôm nay',missionPanel(user,act,ic),'quests')
 }
 function compareGrowth(){
  const current=rank(user),levels=current===4?[1,4]:[current,current+1];
  const figures=levels.map(n=>'<figure><canvas width="350" height="360"></canvas><figcaption>'+milestones[n-1]+(n===current?' · Hiện tại':'')+'</figcaption></figure>');
  panel('Chibi lớn lên', '<div class="growthCompare">'+figures.join('')+'</div>'+
   '<p class="note">Cùng trang phục và góc máy · '+(current===4?'Đã lớn tối đa':'Mốc tiếp theo cần '+growthSteps[current]+' nhiệm vụ')+'</p>'+
   act('quests','‹ Nhiệm vụ','yellow primary'),'growth');
  const canvas=document.createElement('canvas'),view=stage(canvas,true);
  const sample=user.look.slice();
  sample[32]=sample[38]=0;
  try{
   const outputs=modal.querySelectorAll('.growthCompare canvas');
   // Fit the taller outfit first, then keep the same lens and floor line.
   let frame=false;
   for(const i of [1,0]){
    sample[50]=levels[i]-1;
    view.dress(user.hero,sample,frame);
    frame=view.framing();
    outputs[i].getContext('2d').drawImage(canvas,0,0,outputs[i].width,outputs[i].height)
   }
  }finally{view.dispose()}
 }
 const canTopup=()=>!offline&&site.topup;
 function topup(){
  if(canTopup())openMode(()=>import('./topup-shop.js?v=e7a23cc4ad7c'),m=>m.openTopup({user,panel,modal,toast,tone,cloud,exchange:trade,close}))
 }
 // `n` times the rate of the shop, as many as the player asked for at once.
 function trade(n){
  if(!Number.isSafeInteger(n)||n<1||user.gems<purse.trade*n)return false;
  user.gems-=purse.trade*n;user.coins+=purse.tradeGold*n;refresh();tone('exchange');return true
 }
 function wallet(){panel('Tạp hóa Đảo Bí Ẩn','<div class="balance">'+ic('coin')+fmt(user.coins)+ic('gem')+fmt(user.gems)+'</div><p>Nhận vàng sau mỗi trận và kiếm thêm kim cương từ nhiệm vụ hằng ngày.</p>'+act('dress',emblem(0)+' Thời trang','yellow primary')+(isOpen(user,'pets')&&reachesEggs(user.farm)?act('hatchery','<img class="eggIcon" alt="" src="art/mystery-egg.webp"> Trứng bí ẩn','yellow primary'):'')+(canTopup()?act('topup',ic('gem')+' Nạp kim cương','yellow primary'):'')+act('exchange',ic('gem')+purse.trade+' đổi '+ic('coin')+fmt(purse.tradeGold),'yellow primary','',user.gems<purse.trade)+(user.gems>=purse.trade*20?act('exchange',ic('gem')+fmt(purse.trade*10)+' đổi '+ic('coin')+fmt(purse.tradeGold*10),'yellow primary',10):'')+act('quests','Xem nhiệm vụ','blue primary'),'wallet')}
 function profile(){
  const {level,have,need}=levelProgress(user.xp);
  panel('Hồ sơ người chơi','<div class="identity">'+face(user.hero)+'<div><h3>'+esc(names[user.hero])+'</h3>Cấp '+level+' · '+have+'/'+need+' EXP</div></div>'+act('journey','Cách nhận EXP và lên cấp','blue primary')+'<label>Tên hiển thị<input id="nickname" value="'+esc(playerName())+'" maxlength="14" autocomplete="off"></label><div class="summary"><span>Trận đấu<b>'+user.rounds+'</b></span><span>Hạ gục<b>'+user.kills+'</b></span><span>Thắng<b>'+user.wins+'</b></span></div><div class="summary"><span>Món đã bán<b>'+fmt(user.sales.pizza+user.sales.tea+(user.sales.cake||0))+'</b></span><span>Thoát mê cung<b>'+fmt(user.exits||0)+'</b></span></div>'+act('rename','Lưu tên','yellow primary')+(offline?'':act('signout','Đăng xuất','light primary')),'profile')
 }
 function settings(){
  preferences({user,offline,act,panel,modal,save,refresh,tone,toast,mix})
 }
 function help(){panel('Cách chơi','<div class="guide"><p><b>Mẹo trên điện thoại</b> · Xoay ngang để nhìn rộng hơn. Trong vườn, đảo và bể cá, chạm dấu ? để xem hướng dẫn từng khu.</p><p><b>'+places.farm+'</b> · Gieo cà rốt, hái khi chín, vào Xưởng để làm thức ăn cho cả cá và Pet. Kéo xuống để lên tầng cao.</p><p><b>'+places.fish+'</b> · Chạm nước để thả thức ăn. Chạm cá để chọn riêng. Mở Thư viện để xem loài, chọn Đàn cá để nâng bậc. Dùng ngọc mua cá và xây Đảo Pet.</p><p><b>'+places.pets+'</b> · Ấp trứng đầu miễn phí. Cho ăn để lên cấp rồi chọn Chăm vườn trong Hồ sơ.</p><p><b>Bom Hoa</b> · Di chuyển bằng cần trái hoặc WASD. Chạm bom hoặc nhấn cách rồi chạy ra khỏi đường nổ.</p><p><b>Kiếm vàng</b> · Hoàn thành trận, phục vụ khách rồi nhặt tiền hoặc thoát mê cung. Vào Nhiệm vụ để nhận thêm quà.</p><p><b>Bắn súng</b> · Kéo bên '+(user.leftHand?'phải':'trái')+' để đi, vuốt bên '+(user.leftHand?'trái':'phải')+' để ngắm. Chạm nút đỏ để bắn. Trên PC, dùng WASD, rê chuột ngắm, nhấp trái hoặc nhấn phím cách để bắn. Giữ tối đa 2 giây rồi thả để bắn đạn nổ. Esc thả chuột. Vạch đỏ báo hướng bị bắn.</p><p><b>Bếp</b> · Chạm để lấy và đặt đồ.</p><p><b>Mê cung</b> · Tìm cổng xanh.</p><p><b>Caro</b> · Chạm 2 lần cùng ô để đánh.</p></div>'+act('revisit','Xem giới thiệu','yellow primary'),'help')}
 function maps({miniMap,preparePixel}){
  const selected=map;
  if(modal.open&&mode==='map'&&modal.querySelector('.arenaGrid')){
   for(const b of modal.querySelectorAll('.arenaGrid button[data-act=arena]')){
    const i=+b.dataset.id,active=i===selected;
    b.classList.toggle('chosen',active);
    b.setAttribute('aria-pressed',String(active));
    const span=b.querySelector('span');
    if(span)span.innerHTML=arenaNames[i]+(active?ic('check'):'')
   }
   const start=modal.querySelector('button[data-act=shoot]');
   if(start)start.textContent='Bắt đầu · '+arenaNames[selected]
  }else{
   panel('Đấu súng','<div class="arenaGrid">'+arenaMaps.map(i=>act('arena',miniMap(i)+'<span>'+arenaNames[i]+(map===i?ic('check'):'')+'</span>',map===i?'chosen':'',i,!owner())).join('')+'</div>'+'<div class="mapActions">'+act('guns',emblem(1)+'Kho súng','light primary')+(!owner()?'<p class="note">Chủ phòng chọn bản đồ.</p>':(!connection?act('practice','Luyện tập','blue primary'):'')+act('shoot','Bắt đầu · '+arenaNames[map],'yellow primary'))+'</div>','map',true);
   for(const b of modal.querySelectorAll('.arenaGrid button[data-act=arena]'))b.setAttribute('aria-pressed',String(+b.dataset.id===selected))
  }
  requestAnimationFrame(()=>{
   if(modal.open&&mode==='map'&&map===selected)preparePixel(selected,user,user.gunMods)
  })
 }

 let booth=null,linkedPhoto=new URL(location.href).searchParams.get('anh')==='1',waitingDish=null;
 async function groupPhoto(dish=user.latestDish,previous){
  if(running||inMaze()||connection?.race)return;
  if(!connection){
   waitingDish=dish;
   panel('Phòng ảnh Đảo Bí Ẩn','<div class="bpWelcome"><b>Cùng tạo dáng với bạn bè</b><p>Tối đa 4 người. Ai cũng được chọn biểu cảm, tư thế và món mình làm.</p></div>'+act('makeBooth','Tạo phòng chụp ảnh','yellow primary')+act('joinBooth','Nhập mã phòng','light primary'),'photoWelcome');return
  }
  const code=connection.code;
  try{
   const {enterBooth}=await import('./booth.js?v=e7a23cc4ad7c');
   if(connection?.code!==code||running||inMaze())return;
   booth?.dispose();
   booth=enterBooth({user,room:code,info,people,me,panel,dish,previous,toast,chime:()=>tone('shutter'),tone,
    nudge:()=>{if(!inflight&&!busy)schedule()},inviteOnline:()=>plaza.pickFriends(),
    shoot:data=>call('snap',data),reopen:settings=>groupPhoto(dish,settings)})
  }catch(e){console.error(e);toast('Không mở được máy ảnh. Thử lại nhé.')}
 }
 const live=arenaLink(),syncDelay=roomCadence();
 let serverRound=false,paying=false,receiptTimer;
 function checkPayment(attempt=0){
  if(!paying)return;
  clearTimeout(receiptTimer);
  cloud.reconcile().catch(()=>null).then(()=>{
   if(paying&&attempt<4)receiptTimer=setTimeout(()=>checkPayment(attempt+1),1000*2**attempt)
  })
 }
 window.addEventListener('online',()=>checkPayment());
 window.addEventListener('battlepaid',({detail})=>{
  paying=false;clearTimeout(receiptTimer);refresh();
  if(!stats)toast('Đã nhận thưởng · +'+detail.coins+' vàng · +'+detail.xp+' EXP')
 });
 window.addEventListener('topuppaid',({detail})=>{
  refresh();tone('reward');
  toast('Đã nhận '+[detail.gems&&fmt(detail.gems)+' kim cương',detail.coins&&fmt(detail.coins)+' vàng'].filter(Boolean).join(' và '))
 });
 window.addEventListener('giftpaid',({detail})=>{
  refresh();
  toast('Bạn được tặng '+[detail.coins&&fmt(detail.coins)+' vàng',detail.gems&&fmt(detail.gems)+' kim cương',detail.xp&&fmt(detail.xp)+' EXP'].filter(Boolean).join(', '))
 });
 let pollTimer,inflight,serial=0,lastRound=-1,badSince=0,completed=false;
 async function call(op,extra={}){
  const seat={code:connection?.code,me:me(),token:connection?.token};
  let payload;
  if(op==='join')payload={...info(),op,code:extra.code.trim().toUpperCase()};
  else if(op==='leave')payload={op,...seat};
  else if(op==='sync'&&connection?.inputSync&&running)payload={op,...seat,round:connection.round,arena:map,inputsOnly:true,knownRoster:!owner(),...extra};
  else if(op==='roomChat')payload={op,...extra};
  else if(op==='plaza')payload={op,name:playerName(),hero:user.hero,...extra};
  else if(op==='pantry')payload={...info(),op,handStyle:wornHands(user),...extra};
  else{
   const photo=booth?.send();
   const active=owner()&&connection?.phase==='lobby'&&(sideGame?.roomInfo?.()||kitchen?.roomInfo()||duels?.roomInfo());
   const activity=active&&!active.full&&!active.locked?{kind:active.kind,code:active.code}:undefined;
   payload={...info(),op,photo,activity,maze:maze?.send(),...seat,...extra}
  }
  payload.payout=true;
  const body=payload.frame?.compact?JSON.stringify(payload,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v):JSON.stringify(payload);
  if(payload.inputsOnly){
   const packet=await live.exchange(payload,body);
   if(packet)return packet
  }else if(['finish','leave','reset'].includes(op))live.close();
  const res=await sendRoom({method:'POST',headers:{'Content-Type':'application/json',...roomHeaders(op)},body,signal:AbortSignal.timeout(8500),keepalive:op==='leave'||op==='pantry'&&extra.action==='leave'});
  const data=await res.json();if(!res.ok){if(res.status===401)cloud.onExpired?.();const err=new Error(data.error);err.status=res.status;throw err}
  // D1 has the last checkpoint, which can be several seconds older than the live stream.
  if(payload.inputsOnly&&live.checkpointing()&&data.phase==='playing'){
   if(payload.me)data.frame=null;
   else for(const p of data.players)p.ctrl=connection?.players.find(q=>q.id===p.id)?.ctrl||p.ctrl
  }
  return data
 }
 function prepareRoomGame(){
  closeSideGame();
  puzzles?.stop();
  if(!$('#duels').hidden)duels.leave();
  booth?.dispose();booth=null;
  kitchen?.hide();close()
 }
 function setRoom(r){
  // Creation and joining issue the seat credential once. Sync sends only the public state.
  if(r.phase!=='playing')live.close();
  if(r.code!==connection?.code)queueMicrotask(()=>plaza.refresh());
  r.receivedAt=performance.now();
  if(r.inputsOnly)r.players=r.players.map(p=>({...connection.players.find(q=>q.id===p.id),...p}));
  const wasPlaying=connection?.phase==='playing';
  connection={...r,token:r.token??connection?.token};
  if(r.race){
   if(inMaze()&&maze&&!maze.racing)closeMaze();
   r.race.received=performance.now();
   if(!inMaze()&&!running){prepareRoomGame();openMaze(r.race.map)}
  }if(!owner())map=mapOpen(r.arena)?r.arena:arenaMaps[0];if(!running&&!kitchen?.active()&&!inMaze())party();
  if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
   lastRound=r.round;
   // A host on an older version can still be playing on a removed map.
   if(mapOpen(r.arena,r.frame?.boom))launch(r.players,r.frame?.boom,r.frame?.seed);
   else toast('Trận này dùng bản đồ đã bỏ. Chờ trận sau nhé.')
  }
  if(wasPlaying&&r.phase!=='playing'&&paying)checkPayment();
  if(!owner()&&r.frame&&running){match.receiveFrame(r.frame)}
  if(r.phase==='lobby'&&running){match?.stopGame();goHome();toast('Chủ phòng đã trở về sảnh.')}
  if(mode==='members'&&r.players.length<2)close();
  if(mode==='invite'||mode==='members')updateInvite();
  if(booth?.active())booth.refresh(r.players,r.shot);
 }
 let lastInputSync=0;
 function wakeRoom(e){
  if(!running||!connection||busy||inflight||live.connected()||e.repeat||document.hidden)return;
  const now=performance.now();
  if(now-lastInputSync<syncDelay.tapGap())return;
  lastInputSync=now;schedule()
 }
 for(const event of ['pointerdown','pointerup','keydown','keyup'])window.addEventListener(event,wakeRoom);
 function schedule(delay=0){clearTimeout(pollTimer);if(connection)pollTimer=setTimeout(sync,delay)}
 async function sync(){
  if(busy||!connection)return;
  const id=serial,playing=running&&connection.phase==='playing',finish=owner()&&completed;
  const payload=playing?(owner()?{frame:match.gameFrame(connection.frameDelta===true)}:{ctrl:match.localInput()}):{};
  if(finish){payload.frame=stats;payload.round=connection.round}
  const stamp=performance.now();
  try{
   inflight=call(finish?'finish':'sync',payload);const r=await inflight;if(serial!==id)return;
   if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
    if(r.frame?.boom)await loadBloom();else await loadArena();
    if(id!==serial)return
   }
   if(finish){completed=false;if(homeRequested){homeRequested=false;queueMicrotask(home)}}
   badSince=0;setRoom(r)
  }catch(e){
   if(serial!==id)return;
   badSince||=Date.now();
   if(e.status===410){dropRoom();toast(e.message);return}
   if(e.status===404||e.status===403||Date.now()-badSince>20000){dropRoom();toast('Đã mất kết nối với phòng.');return}
   toast('Đang kết nối lại…')
  }finally{inflight=null;if(!busy&&serial===id)schedule(syncDelay({playing:running,socket:live.connected(),hidden:document.hidden,unsynced:badSince,payload,remote:connection?.frame,photo:booth?.active(),maze:inMaze(),race:connection?.race,kitchen:kitchen?.active(),table:sideGame?.roomInfo?.(),elapsed:performance.now()-stamp}))}
 }
 function releasePreviousRoom(){
  closeSideGame();
  // call() captures the old seat before we install the new one.
  if(connection)call('leave').catch(()=>toast('Phòng cũ sẽ tự đóng sau khi hết thời gian chờ.'));
  if(!$('#duels').hidden)duels.leave();
  if(!$('#colorGame').hidden)puzzles?.back();
  if(connection||running||inMaze()||kitchen?.active())dropRoom()
 }
 async function perform(op,extra={},forPhoto=false){
  if(busy)return;busy=true;clearTimeout(pollTimer);party();
  try{
   if(inflight)await inflight.catch(()=>{});
   if(!connection&&!['create','join'].includes(op))return;
   if(op==='leave'){try{await call('leave')}finally{dropRoom()}return}
   if(op==='join'&&connection?.code===extra.code){close();toast('Bạn đang ở phòng này.');return}
   if(op==='join'&&kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
   const r=await call(op,extra);
   if(op==='join')releasePreviousRoom();
   close();setRoom(r);
   if(op==='create'&&!r.race){if(forPhoto)groupPhoto(waitingDish);else if(!extra.silent)invite()}
   if(op==='join'){
    if(!r.race&&(forPhoto||linkedPhoto))groupPhoto(waitingDish||user.latestDish);
    else if(r.race||linkedMaze||!linkedKitchen&&r.players.some(p=>p.maze))openMaze();
    else if(linkedKitchen||r.players.some(p=>p.cafe))openKitchen();
    linkedKitchen=false;linkedMaze=false;linkedPhoto=false;waitingDish=null
    toast('Đã vào phòng '+r.code)
   }
   if(op==='start'){lastRound=r.round;launch(r.players,extra.boom,extra.seed)}
   if(op==='reset')goHome()
  }catch(e){if(e.status===404&&connection&&op!=='join')dropRoom();toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
  finally{busy=false;party();schedule()}
 }
 function dropRoom(){
  if(running&&paying)checkPayment();
  live.close();homeRequested=false;
  serial++;clearTimeout(pollTimer);connection=null;plaza.refresh();lastRound=-1;badSince=0;completed=false;match?.stopGame();goHome()
 }
 function goHome(){closeSideGame();closeMaze();kitchen?.hide();running=false;stats=null;close();$('#battle').hidden=true;$('#lobby').hidden=false;refresh();cloud.resume?.()}
 function join(code=''){
  panel('Vào phòng','<label>Mã phòng<input id="roomcode" maxlength="6" placeholder="Nhập 6 ký tự" autocomplete="off" value="'+esc(code)+'"></label>'+act('enter','Vào phòng','yellow primary'),'join');$('#roomcode').focus()
 }
 const invitation=()=>roomLink(location.href,{code:connection.code,kind:inMaze()?'maze':booth?.active()?'photo':'arena',linkedKitchen:kitchen?.active()});
 function invite(){
  if(!connection){perform('create');return}
  panel('Mời bạn chơi Đảo Bí Ẩn',(connection.race?'<p>Phòng đua có '+connection.race.seats+' chỗ. Mời đủ bạn rồi cùng bấm Sẵn sàng.</p>':'<p>Gửi mã hoặc liên kết đến tối đa 3 người bạn.</p>')+act('copycode',connection.code+ic('copy'),'bigcode')+'<div data-invite-list></div><div id="inviteSlots"></div><input readonly aria-label="Liên kết mời" id="inviteURL" value="'+esc(invitation())+'">'+act('shareRoom',ic('users')+' Chia sẻ lời mời','blue primary')+act('copylink',ic('copy')+' Sao chép liên kết','light primary')+(!inMaze()&&!running?act('groupPhoto','Chụp ảnh nhóm','yellow primary'):'')+act('close',kitchen?.active()?'Về bếp':inMaze()?'Về mê cung':'Về sảnh','light primary'),'invite');updateInvite();plaza.showFriends();$('#inviteURL').onclick=e=>e.target.select()
 }
 function showMembers(){
  panel('Người trong phòng','<p>Người bị kick chỉ vào lại được khi bạn mời.</p><div id="inviteSlots"></div>'+act('close','Xong','blue primary'),'members');updateInvite()
 }
 async function kick(id){
  const guest=people().find(p=>p.id===id),button=modal.querySelector('[data-act=kick][data-id="'+id+'"]');
  if(!guest||!button||!sure(button)||busy)return;
  busy=true;clearTimeout(pollTimer);
  try{
   if(inflight)await inflight.catch(()=>{});
   setRoom(await call('kick',{seat:id,who:guest.name}));toast('Đã kick '+guest.name)
  }catch(e){toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
  finally{busy=false;party();schedule()}
 }
 function updateInvite(){
  const el=$('#inviteSlots');if(!el)return;
  const body=playerRows();if(body!==el.dataset.rows){el.innerHTML=body;el.dataset.rows=body}groupFaces(el,people());
 }
 async function copy(s){
  try{await navigator.clipboard.writeText(s);toast('Đã sao chép!')}
  catch{
   const t=document.createElement('input');modal.append(t);t.value=s;t.select();
   const ok=document.execCommand('copy');t.remove();
   toast(ok?'Đã sao chép!':'Chọn và sao chép nội dung bên dưới.')
  }
 }
 function leave(){
  if(connection)panel('Rời phòng?',(owner()?'Phòng sẽ đóng với tất cả người chơi.':'Bạn có thể vào lại khi phòng đang chờ.')+act('confirmLeave','Rời phòng','yellow primary')+act('close','Ở lại','light primary'),'leave')
 }
 function launch(members,boom=0,seed,practice=false){
  closeMaze();prepareRoomGame();running=true;completed=false;$('#lobby').hidden=true;$('#battle').hidden=false;stats=null;
  clearTimeout(receiptTimer);
  paying=serverRound=!!connection?.settlement&&members.length>1&&!practice;
  match=boom?bloom.bloomGame():arena;
  if(boom){
   match.startGame({members,me:me(),map:boom-1,seed,owner:owner(),getPlayers:people,tone,end:bloomResults});return
  }
  arena.startGame({practice,audio,members,arena:map,me:me(),owner:owner(),getPlayers:people,lastSync:()=>connection?.receivedAt,user,tone,end:practice?frame=>{
   running=false;panel('Luyện tập','<p>Hạ '+frame.p.find(p=>p.id===me()).k+' mục tiêu · Không tính điểm</p>'+act('home','Về sảnh','yellow primary'),'result')
  }:results})
 }
 function bloomResults(frame){
  if(stats||!running)return;
  stats=frame;completed=owner()&&!!connection;running=false;
  const {xp,coins}=battleReward('bloom',{id:me()},frame.winner);
  resetMissions();if(!serverRound){user.rounds++;user.xp+=xp;user.coins+=coins}
  earn({play:1});save();tone(frame.winner===me()?'bloomWin':'bloomEnd');
  const won=frame.winner===me(),title=frame.winner<0?'Hòa!':won?'Bạn thắng!':'Hết trận';
  panel(title,'<p>+'+coins+' vàng · +'+xp+' EXP</p><div class="summary">'+frame.p.map(p=>'<span>'+esc(people().find(q=>q.id===p.id)?.name||'Máy '+p.id)+'<b>'+p.hp+' ♥</b></span>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
  if(connection&&!inflight)schedule()
 }
 function results(frame){
  if(stats||!running)return;stats=frame;completed=owner()&&!!connection;running=false;resetMissions();
  const sorted=[...frame.p].sort((a,b)=>b.k-a.k||a.d-b.d),self=sorted.find(p=>p.id===me());if(!self){dropRoom();return}
  const {win}=matchReward(serverRound?{...user}:user,sorted,self,!!connection&&sorted.some(p=>p.id!==me()&&!p.bot));
  const {xp,coins:reward}=battleReward('arena',self,win?self.id:-1);
  if(!serverRound){user.rounds++;user.kills+=self.k;user.xp+=xp;user.coins+=reward}
  earn({play:1,kills:self.k});save();tone(win?'arenaWin':'arenaEnd');
  panel(win?'Chiến thắng!':'Kết quả trận đấu','<div class="summary"><span>Hạ gục<b>'+self.k+'</b></span><span>Vàng<b>+'+reward+'</b></span><span>EXP<b>+'+xp+'</b></span></div><div class="stack">'+sorted.map((p,i)=>'<div class="row">'+(i+1)+'. '+face(p.hero)+'<b>'+esc(p.name)+'</b><span>'+p.k+' hạ gục · '+p.d+' lần bị hạ</span></div>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
  if(connection&&!inflight)schedule()
 }
 function pause(){
  if(!running)return;
  paused=owner()&&(!connection||people().length===1);if(paused)match.pauseGame(true);else match.resetInput?.();
  panel(paused?'Tạm dừng':'Trận đang diễn ra',(paused?'':'<p>Trận online vẫn tiếp tục khi mở bảng này.</p>')+act('close','Tiếp tục','yellow primary')+($('#bloomBoard')?act('bloomHelp','Cách chơi Bom Hoa','light primary'):'<p>Chạm bắn nhanh · Giữ tối đa 2 giây rồi thả.'+(matchMedia('(hover:hover)').matches?' Phím R nạp đạn, Shift tăng tốc.':'')+'</p>')+act('sound',(user.sound?emblem(13):ic('mute'))+(user.sound?'Tắt âm thanh':'Bật âm thanh'),'blue primary')+act('quit',connection?'Rời phòng':'Thoát trận','light primary'),'pause')
 }
 let homeRequested=false;
 function home(){if(connection&&owner()){if(completed||inflight&&connection.phase==='playing'){homeRequested=true;toast('Đang lưu kết quả…');return}perform('reset')}else goHome()}
 function spend(price,callback){if(user.coins<price){tone('error');toast('Chưa đủ vàng. Hãy chơi thêm hoặc đổi kim cương trong ví.');return}user.coins-=price;callback();save();tone('upgrade');drawHeader();showMenu()}
 let bloomSeed;
 function selectBloom(){
  panel('Bom Hoa · '+(people().length>1?people().length+' người':'Đấu với máy'),bloom.mapMenu(act)+
   '<div class="bloomTools">'+act('bloomShuffle','Đảo vị trí')+act('bloomHelp','Cách chơi')+(!connection&&!offline?act('create','Tạo phòng','blue'):'')+'</div>','bloom');
  modal.classList.add('bloomChoice');bloom.drawPreviews(modal,bloomSeed)
 }
 function closeSideGame(){
  sideGame?.stop();sideGame=null;$('#tableGames').hidden=true
 }
 function tableChanged(){
  plaza.refresh();
  if(connection&&!busy&&!inflight)schedule()
 }
 function enterTable(kind,code){
  if(closed(kind==='pool'?'pool':'cards'))return;
  return openSide(kind==='pool'?()=>import('./pool.js?v=e7a23cc4ad7c'):()=>import('./card-table.js?v=e7a23cc4ad7c'),code)
 }
 const loadFarm=()=>import('./pet-farm.js?v=e7a23cc4ad7c'),loadTank=()=>import('./fish.js?v=e7a23cc4ad7c');
 // Preload code for previously visited areas only, never a renderer.
 const connectionInfo=navigator.connection;
 const warmTank=()=>loadTank().then(lib=>lib.warmSchool(user.aquarium?.fish,
  ()=>document.hidden||modal.open||running||busy));
 const allowPreload=!connectionInfo?.saveData&&!/2g/.test(connectionInfo?.effectiveType);
 if(allowPreload)$('#lobby').addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  const action=e.target.closest('[data-act]')?.dataset.act;
  if(action==='dress')warmWardrobe(user.hero,21)
 },{passive:true});
 if(window.requestIdleCallback&&allowPreload){
  const visits=[user.farm?.harvests&&loadFarm,user.aquarium?.fish?.length&&warmTank].filter(Boolean);
  const warmArea=()=>{
   if(document.hidden||modal.open||running||busy||!visits.length)return;
   visits.shift()().catch(()=>{}).finally(()=>{if(visits.length)requestIdleCallback(warmArea)})
  };
  if(visits.length)requestIdleCallback(warmArea)
 }
 if(window.requestIdleCallback&&window.chrome)idleSlot().schedule(prime);
 // Start fetching on touch, but don't allocate a scene or change modes
 // until click confirms it wasn't a cancelled gesture.
 modal.addEventListener('pointerdown',e=>{
  const action=e.target.closest('#hobbies button[data-act]:enabled')?.dataset.act;
  if(e.button!==0||!e.isPrimary)return;
  if(action==='farm'||action==='pets')loadFarm().catch(()=>{});
  if(action==='fish')(allowPreload?warmTank:loadTank)().catch(()=>{})
 },{passive:true});
 // Đảo Kỳ Bí. An island that was entered from here leads back to it.
 function isles(){
  panel('Đảo Kỳ Bí',islesPage(),'isles');
  modal.classList.add('islesView');
  modal.querySelector('.exit').innerHTML=glyph('back')+'Về';
  updateMenu(modal);drawIsles(modal,user,lifeStatus(user,serverNow()))
 }
 function visitFarm(extra={},fromIsles=mode==='isles'){
  return openMode(loadFarm,lib=>lib.openFarm({
   ...extra,openMissions:quests,user,refresh,tone,panel,toast,esc,exit(){close();if(fromIsles)isles()},
   openTank:resumeView=>!closed('fish')&&!locked('fish')&&openSide(loadTank,null,true,resumeView,fromIsles)
  }))
 }
 // `door` is a loading screen that is already up. The game takes it over.
 function openSide(load,joinCode,direct=false,resumeView,fromIsles=mode==='isles',door,spot){
  return openMode(load,lib=>{
   close();closeSideGame();
   const root=$('#tableGames');
   root.hidden=false;$('#lobby').hidden=true;
   const onBack=to=>{closeSideGame();$('#lobby').hidden=false;party();tableChanged();if(to==='buildHome'){visitFarm({buildHome:true},fromIsles);return}
    // A goal of Tổ Ấm that is reached on another island.
    if(to?.door){const key=doorOf(to.door),feature=featureOf(key);if(!closed(feature||key)&&!(feature&&locked(feature)))handlers[key]();return}
    if(resumeView){visitFarm({resumeView},fromIsles);return}cloud.resume?.();if(fromIsles)isles();else if(!direct)modePicker()};
   try{sideGame=lib.openTable({root,user,save,refresh,name:playerName(),profile:profileKey(),offline,esc,tone,toast,copy,onBack,joinCode,direct,tableChanged,door,spot,invite:()=>plaza.pickFriends(),visit:args=>call('plaza',args)})}
   catch(e){onBack();throw e}
  })
 }
 function modePicker(){
  panel('Chọn trò',gameMenu(act,people().filter(p=>p.id!==me()),offline,user),'modes',true);updateMenu(modal)
 }
 const handlers={...cloud.actions,
  groupPhoto:()=>groupPhoto(),makeBooth:()=>perform('create',{},true),joinBooth(){join();mode='joinPhoto'},
  modes:modePicker,isles,cards:()=>openSide(()=>import('./card-table.js?v=e7a23cc4ad7c')),
  guard:()=>openSide(()=>import("./guard.js?v=e7a23cc4ad7c")),greenhouse:()=>openSide(()=>import('./guard.js?v=e7a23cc4ad7c'),undefined,true),
  nest(){
   if(document.querySelector('.nestDoor'))return;
   const door=cover({leave(){opening++}});openSide(()=>import('./nest.js?v=e7a23cc4ad7c'),undefined,true,undefined,undefined,door).finally(door.free)
  },
  pool:()=>openSide(()=>import('./pool.js?v=e7a23cc4ad7c')),fish:()=>openSide(loadTank,null,true),
  follow(){
   const link=people().find(p=>p.id===0)?.activity;
   if(link&&!owner())joinInvitation(link.code,link.kind)
  },
  bloom:()=>openMode(loadBloom,g=>{
   if(!owner()){toast('Chủ phòng chọn bản đồ để bắt đầu.');return}
   bloomSeed=g.newSeed();selectBloom()
  }),
  bloomShuffle(){bloomSeed=bloom.newSeed();bloom.drawPreviews(modal,bloomSeed)},
  bloomHelp(){panel('Cách chơi Bom Hoa',bloom.guide()+act('bloomBack','Quay lại','blue primary'), 'bloomHelp')},
  bloomBack(){if(running)pause();else selectBloom()},
  bloomStart(i){
   if(!owner()||busy||running||!bloom||!bloomMapIds.includes(i))return;
   if(connection)perform('start',{boom:i+1,seed:bloomSeed});else launch(people(),i+1,bloomSeed)
  },
  extras:()=>panel('Thêm','<div class="characterActions">'+act('guns',emblem(1)+'Kho súng','yellow primary')+act('ranks',emblem(3)+'Xếp hạng','light primary')+'</div>','extras'),
  ranks:()=>openMode(loadDuels,g=>g.rank()),caro:()=>openCaro(),colorFind:playPuzzle,kitchen(){if(!running&&!busy)openKitchen()},
  maze(){if(!running&&!busy)mapsGarden()},
  setSeats(n){seats=n;for(const b of modal.querySelectorAll('[data-act=setSeats]'))b.classList.toggle('picked',+b.dataset.id===n);modal.querySelector('[data-act=duel]').textContent='Đua '+n+' người'},
  raceMenu(){mapsGarden(true)},
  gardenSelect(i){
   selectedGarden=i;
   for(const b of modal.querySelectorAll('.gardenChoice')){
    const on=Number(b.dataset.id)===i;
    b.classList.toggle('selected',on);
    if(on)modal.querySelector('[data-act=enterGarden]').textContent='Vào '+b.querySelector('b').textContent
   }
  },
  enterGarden(){close();openMaze(selectedGarden)},
  duel(){
   if(connection&&!owner()){toast('Chủ phòng chọn màn đua nhé.');return}
   perform(connection?'duel':'create',{duel:3,seats})
  },
  visits:()=>plaza.openList(),
  farm:()=>visitFarm(),workshop:()=>visitFarm({workshop:true}),
  profile,characters,dress:()=>openEditor(),pets:()=>visitFarm({album:true}),hatchery:()=>!closed('pets')&&visitFarm({hatchery:true}),poses:()=>openEditor('poses'),guns,quests,wallet,gems:()=>canTopup()?topup():wallet(),topup,help,settings,map:()=>openMode(loadArena,maps),close,invite,leave,pause,home,
  lastPrizes(){showPrizes(user.lastRewards)},
  revisit(){close();openBook('intro')},
  discoveries:()=>openBook('quests'),
  toggleGun(){user.armed=!user.armed;refresh();guns()},
  skins,applySkin(i){
   const item=modal.querySelector('.skins button[data-id="'+i+'"]');
   if(!item||mode!=='skins')return;
   user.gunMods.skin=i;save();
   modal.querySelector('.skins [aria-pressed=true]')?.setAttribute('aria-pressed','false');
   item.setAttribute('aria-pressed','true');
   toast('Đã trang bị '+item.textContent)
  },
  cameraMenu:()=>panel('Máy ảnh','<div class="cameraTools">'+act('soloPhoto','Chụp riêng','yellow')+(offline?'':act('groupPhoto','Ảnh nhóm','blue'))+act('poses',symbol('pose')+' Tạo dáng','light')+'</div>','camera'),
  soloPhoto:()=>openMode(()=>import('./photo.js?v=e7a23cc4ad7c'),m=>m.photo({panel,user})),
  gunMod(i){const k=gunModNames[i]?.[0];if(!k)return;user.gunMods??={scope:true,muzzle:true,laser:true,charm:true};user.gunMods[k]=!user.gunMods[k];save();guns()},
  upgrade(i){const u=user.gun[user.hero];if(u[i]>=4)return;spend(gunPrices.cost[u[i]],()=>{u[i]++;earn({upgrade:1});guns()})},
  exchange(n){if(trade(n||1))wallet()},
  compareGrowth,
  journey:()=>panel('Cấp nhân vật',journeyPanel(user,act,ic('star')),'journey'),
  goalGo(i){close();goDoor(goals[i].feature,goals[i].id)},
  goalHint(){const goal=hintGoal(user);if(goal)return goDoor(goal.feature,goal.id);handlers.journey()},
  levelGift(){
   const {count,coins,gems}=claimGifts(user);if(!count)return;
   refresh();handlers.journey();tone('reward');toast('Đã nhận '+(count>1?count+' mốc quà: ':'')+fmt(coins)+' vàng, '+gems+' kim cương')
  },
  questGo(i){handlers[missionTarget(missions[i][0],user.daily,user)]()},
  reward(i){const [k,,n,c,g]=missions[i];if(user.daily[k]<n||user.daily.claimed.includes(k))return;user.coins+=c;user.gems+=g;user.daily.claimed.push(k);refresh();quests();tone('reward')},
  eggGift(){
   if(!tend(user,0,'questEgg'))return;
   refresh();quests();tone('reward');toast('Đã nhận Trứng bí ẩn. Mở trứng ở '+places.pets+'.')
  },
  rename(){let s=$('#nickname').value.trim().replace(/[<>]/g,'');if(!s){toast('Nhập tên xạ thủ của bạn.');return}user.name=s;user.followName=false;names[user.hero]=s;close();refresh()},
  sound(){user.sound=!user.sound;mix();if(user.sound)tone('soundOn');drawHeader();save();if(mode==='settings')settings();if(mode==='pause')pause()},
  showFps(){user.showFps=!user.showFps;controlsLayout(user);save();settings()},
  graphics(i){user.graphics=['auto','speed','detail'][i]||'auto';applyQuality();save();settings()},
  leftHand(){user.leftHand=!user.leftHand;controlsLayout(user);save();settings()},
  mazeGuide(){user.mazeGuide=!user.mazeGuide;save();settings()},
  largeTouch(){user.largeTouch=user.largeTouch===false;document.body.classList.toggle('largeTouch',user.largeTouch);save();settings()},
  compactLobby(){user.compactLobby=!user.compactLobby;controlsLayout(user);save();settings()},
  colorAssist(){user.colorAssist=!user.colorAssist;save();settings()},
  arena(i){if(!owner())return;map=i;maps(arena);if(connection&&!inflight)schedule()},
  create:()=>perform('create'),join:()=>join(),enter:()=>perform('join',{code:$('#roomcode').value.trim().toUpperCase()},mode==='joinPhoto'),
  shareRoom:()=>shareRoom(invitation(),copy),copycode:()=>copy(connection.code),copylink:()=>copy(invitation()),
  practice(){if(!connection&&!running&&!busy){launch(people(),0,null,true)}},
  members:showMembers,kick,confirmLeave:()=>perform('leave'),shoot:()=>openMode(loadArena,()=>{
   if(!owner()||running||busy)return;
   if(connection)perform('start');else launch(people())
  }),
  quit(){if(connection)leave();else{match?.stopGame();goHome()}}
 };
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
  if(offline&&['invite','create','join','groupPhoto','duel','joinBooth','makeBooth'].includes(b.dataset.act)){toast('Tính năng này cần bản online.');return}
  const a=b.dataset.act;
  if(closed(({shoot:'map',practice:'map',bloomStart:'bloom',enterGarden:'maze',duel:'maze',raceMenu:'maze',greenhouse:'guard'})[a]||a))return;
  // A guest follows the host, so only the player's own choices are held back.
  const feature=featureOf(a);
   if(feature&&!(connection&&!owner())&&locked(feature)){tone('error');if(!modal.open||['modes','isles'].includes(mode))handlers.journey();return}
   // sound.js gives every button its press sound.
  handlers[a]?.(Number(b.dataset.id))
 });
 modal.addEventListener('cancel',e=>{e.preventDefault();if(mode!=='result')close()});
 document.addEventListener('keydown',e=>{
  if($('#friendPicker')?.open||$('#roomNotice')?.open)return;
  if(e.key==='Enter'&&e.target.tagName==='INPUT'){if(mode==='join'||mode==='joinPhoto')handlers.enter();if(mode==='profile')handlers.rename();}
  if(e.key==='Escape'&&!modal.open&&sideGame){e.preventDefault();sideGame.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#duels').hidden){duels.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#kitchen').hidden){kitchen.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#colorGame').hidden){puzzles?.back();return}
  if(e.key==='Escape'&&running&&!modal.open){e.preventDefault();pause()}
 });
 window.addEventListener('pagehide',()=>{if(connection)call('leave').catch(()=>{})});
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=ic(el.dataset.icon));
 const [{stage,portrait3d},{petLine}]=await Promise.all([import('./doll.js?v=e7a23cc4ad7c'),import('./pets.js?v=e7a23cc4ad7c')]);
 const bubble=document.createElement('div');
 bubble.id='petTalk';bubble.hidden=true;bubble.setAttribute('role','status');
 $('#stage').append(bubble);
 function petTalk(){
  const pet=user.look[32];
  if(document.hidden||!pet||modal.open||$('#lobby').hidden||!$('#hero').clientWidth)return;
  bubble.textContent=petLine(pet);bubble.hidden=false;
  setTimeout(()=>{bubble.hidden=true},3850)
 }
 function nextTalk(){
  setTimeout(()=>{petTalk();nextTalk()},18000+Math.random()*18000)
 }
 nextTalk();
 registerPortrait(portrait3d);
 function lobbyStage(canvas){
  canvas.style.touchAction='none';canvas.style.cursor='grab';
  let startX=0,startY=0,x=0,dragged=false,justDragged=false,turn=0,dragFrame=0;
  canvas.onpointerdown=e=>{
   startX=x=e.clientX;startY=e.clientY;dragged=false;
   canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'
  };
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return;
   const dx=e.clientX-x;x=e.clientX;
   if(!dragged&&Math.hypot(e.clientX-startX,e.clientY-startY)>6)dragged=true;
   if(dragged){
    turn+=dx*.018;
    if(!dragFrame)dragFrame=requestAnimationFrame(()=>{avatar.turn(turn);turn=dragFrame=0})
   }
  };
  canvas.onpointerup=e=>{
   canvas.style.cursor='grab';
   if(dragged){justDragged=true;setTimeout(()=>{justDragged=false},120);return}
   avatar.react((e.clientY-canvas.getBoundingClientRect().top)/canvas.clientHeight)
  };
  canvas.onlostpointercapture=()=>{canvas.style.cursor='grab'};
  canvas.addEventListener('click',e=>{if(justDragged){e.preventDefault();e.stopPropagation();justDragged=false}},true);
  return stage(canvas,false,false,ms=>{
   if(document.body.dataset.graphics!=='detail'||!quality.sample(user.graphics,ms,false))return false;
   applyQuality();return true
  })
 }
 let heroCanvas=$('#hero canvas'),avatar=lobbyStage(heroCanvas);
 if(avatar.software&&quality.sample(user.graphics,0,true))document.body.dataset.graphics='speed';
 let stageLook='';
 const stageSize=new ResizeObserver(()=>{if(heroCanvas.clientWidth)avatar.resize()});
 stageSize.observe(heroCanvas);
 function applyQuality(){
  if(avatar.software)quality.sample(user.graphics,0,true);
  const mode=quality.resolve(user.graphics);
  if(mode===document.body.dataset.graphics)return;
  document.body.dataset.graphics=mode;
  // Antialiasing is fixed when a WebGL context is created.
  stageSize.disconnect();avatar.dispose();
  const fresh=heroCanvas.cloneNode(false);heroCanvas.replaceWith(fresh);
  heroCanvas=fresh;avatar=lobbyStage(fresh);stageLook='';
  delete $('#party').dataset.looks;
  drawStage();party();stageSize.observe(fresh)
 }
 $('#soloCamera').insertAdjacentHTML('afterbegin',emblem(6));
 let shownPage=discoveryLevel(user);
 function openBook(source){
  openMode(()=>import('./tour.js?v=e7a23cc4ad7c'),m=>{
   if(source!=='quests'&&document.querySelector('dialog[open]'))return;
   shownPage=discoveryLevel(user);
   m.discover(user,tone,source).then(action=>{
    if(action==='guide')return m.tour(tone,key=>isOpen(user,key));
    if((action==='pets'||action==='farm')&&!closed(action)&&!locked(action))handlers[action]()
   })
  })
 }
 // Wait until play, rewards and room invitations are out of the way.
 watchLife($('#lobby'),user,modal,()=>{
  if(running||busy||connection||sideGame||mode||document.querySelector('dialog[open],[data-opening]'))return;
  if(newDoors.length)showDoors();
  else if(!paced(user)&&discoveryLevel(user)>shownPage)openBook('level')
 });
 $('#tools [data-act=settings]').innerHTML=emblem(12);
 updateMenu(document);
 $('#lobby').hidden=false;
 refresh();
 function currentRoom(){
  const room=sideGame?.roomInfo?.()||kitchen?.roomInfo()||duels?.roomInfo();
  if(room)return room;
  if(!connection)return null;
  const kind=booth?.active()?'photo':inMaze()||connection.race?'maze':'arena';
  return {kind,code:connection.code,full:people().length>=(connection.race?.seats||4),locked:connection.phase!=='lobby'||!!connection.race?.start}
 }
 function joinInvitation(code,kind='arena'){
  if(!/^[A-Z0-9]{6}$/.test(code)||busy)return;
  const isTable=kind==='pool'||kind==='tienlen';
  if(isTable&&!$('#lobby').hidden)return enterTable(kind,code);
  if(currentRoom()?.code===code&&currentRoom()?.kind===kind){
   if(kind==='photo'&&!booth?.active())return groupPhoto();
   if(kind==='maze'&&!inMaze())return openMaze();
   toast('Bạn đang ở phòng này.');return
  }
  const switchRoom=async()=>{
   if(busy)return;
   close();
   if(isTable){
    if(kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
    releasePreviousRoom();goHome();return enterTable(kind,code)
   }
   if(kind==='caro'||kind==='kitchen'){
    if(kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
    busy=true;clearTimeout(pollTimer);
    try{
     if(inflight)await inflight.catch(()=>{});
     const enter=kind==='caro'?await (await loadDuels()).reserve(code):await (await loadKitchen()).reserve(code);
     releasePreviousRoom();
     await enter()
    }catch(e){toast(e.status?e.message:'Chưa vào được phòng. Thử lại nhé.')}
    finally{busy=false;party();schedule()}
    return
   }
   linkedMaze=kind==='maze';linkedPhoto=kind==='photo';linkedKitchen=false;
   try{await perform('join',{code},linkedPhoto)}
   finally{linkedMaze=false;linkedPhoto=false}
  };
  if(!connection&&!$('#lobby').hidden)return switchRoom();
  panel('Chuyển sang phòng '+code+'?',(connection&&owner()?'Rời phòng sẽ đóng phòng bạn đang làm chủ.':'Bạn sẽ rời trò đang chơi.')+
   '<button type="button" class="yellow primary" id="confirmSwitch">Chuyển phòng</button>'+act('close','Ở lại','light primary'),'switchRoom');
  $('#confirmSwitch').onclick=switchRoom
 }
 bindFriends(user,save);
 const plaza=bootPlaza({
  user,save,offline,call,info,currentRoom,copy,session:()=>roomHeaders("roomChat")["X-Game-Session"],
  joinRoom:joinInvitation,inviteRoom:()=>perform('create',{silent:true}),
  toast,tone,chime:()=>tone('request'),esc,canVisit:()=>isOpen(user,'visits')&&!site.closed.includes('visits'),saved:()=>refresh('farm'),
  visit:friend=>openMode(loadFarm,lib=>lib.openVisits({user,refresh,panel,esc,friend,visit:args=>call('plaza',args),exit:close}))
 });
 const query=new URL(location.href).searchParams;
 const invitationDuel=query.get('dau');
 let linkedMaze=query.get('maze')==='1';
 let linkedKitchen=query.get('bep')==='1';
 const linked=query.get('phong');
 const invitedKitchen=query.get('bep');
 for(const kind of ['pool','tienlen'])if(query.has(kind)&&!offline){
  history.replaceState(null,'',location.pathname);
  return enterTable(kind,query.get(kind))
 }
 if(invitationDuel||linked||invitedKitchen?.length===6)history.replaceState(null,'',location.pathname);
 const atLeisure=()=>!invitationDuel&&!linked&&!invitedKitchen&&!linkedMaze&&!modal.open&&!document.querySelector('dialog[open]');
 if(atLeisure())await offerAssets({panel,modal,close,free:atLeisure});
 resumeAssets();
 if(firstVisit&&!invitationDuel&&!linked&&!invitedKitchen&&!modal.open)
  openMode(()=>import('./tour.js?v=e7a23cc4ad7c'),m=>m.tour(tone,key=>isOpen(user,key)));
 if(invitationDuel&&!offline)openCaro(invitationDuel.slice(0,6));
 if(linked)join(linked.slice(0,6));
 if(invitedKitchen?.length===6&&!modal.open)openKitchen(invitedKitchen);
 if(!firstVisit&&!invitationDuel&&!linked&&!invitedKitchen&&!modal.open)showNotice(user,save);
}
