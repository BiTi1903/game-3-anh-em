// What the lobby shows around the character: header, dock, name plates and the room.
import {kickButton} from './kick.js?v=462153df536e';
import {showScenery} from './fashion-scenes.js?v=462153df536e';
import {emblem} from './farm-art.js?v=462153df536e';
import {giftIcon} from './resources.js?v=462153df536e';
import {farmDay} from './farm.js?v=462153df536e';
import {giftReady,reachesEggs} from './mystery-egg.js?v=462153df536e';
import {missions} from './growth.js?v=462153df536e';
import {evolution} from './player.js?v=462153df536e';
import {offline} from './profile.js?v=462153df536e';
import {serverNow} from './clock.js?v=462153df536e';
import {levelProgress} from './experience.js?v=462153df536e';
import {isOpen} from './journey.js?v=462153df536e';
import {drawFaces,face,ic} from './art.js?v=462153df536e';

export function lobbyFront(app){
 const {ui,user,$,playerName,resetMissions,drawFame,drawNest,save,fmt,esc,act,toast,tone,me,owner,people}=app;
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
   '<button id="fameDoor" data-act="fame" hidden><img class="illustration" alt="" src="app/laurels.webp"><span class="dockName">Danh Vọng</span></button>'+
   item('quests',2,'Nhiệm vụ',readyCount?'<i class="badge questPulse">'+readyCount+'</i>':'')+item('ranks',3,'Xếp hạng');
  drawFame();drawNest()
 }
 // Measure only when a visible name plate changes size, never on room ticks.
 const labels=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
   const name=target.querySelector('.fullName');
   if(name&&contentRect.width&&name.offsetWidth){
    // Letters squeezed any further cannot be read: a longer name ends in dots.
    const least=.78,fits=contentRect.width/name.scrollWidth;
    name.style.maxWidth=fits<least?contentRect.width/least+'px':'';
    name.style.scale=Math.min(1,Math.max(least,fits))+' 1'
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
 let shownCoins,shownGems;
 // A side game can save purchases and rewards while the lobby is hidden.
 // Repaint the changed counters on return without starting another save.
 function syncHeader(){
  if(user.xp!==ui.shownXp)drawHeader();
  else if(user.coins!==shownCoins||user.gems!==shownGems)drawBalances()
 }
 function drawHeader(){
  ui.shownXp=user.xp;
  const {level,have,need}=levelProgress(user.xp);
  $('#profile').innerHTML=face(user.hero)+'<span class="profile-data"><span><span class="nameSlot"><strong class="fullName">'+esc(playerName())+'</strong></span>'+ic('edit')+'</span><small>Cấp '+level+'<progress value="'+have+'" max="'+need+'"></progress></small></span>';
  observeNames();
  drawBalances();
  $('#tools [data-act=sound]').innerHTML=user.sound?emblem(13):ic('mute');
  drawFaces($('#profile'),{[user.hero]:user.look});
 }
 function drawBalances(){
  shownCoins=user.coins;shownGems=user.gems;drawNest();
  $('#tools').classList.toggle('longBalance',user.coins>=100000||user.gems>=100000);
  for(const [action,icon,value,label] of [['wallet','coin',user.coins,'vàng'],['gems','gem',user.gems,'kim cương']]){
   const button=$('[data-act='+action+']'),text=fmt(value);
   button.innerHTML=ic(icon)+text;
   const plus=action==='gems'&&app.canTopup();button.classList.toggle('canTopup',plus);
   button.title=(plus?'Nạp kim cương · ':'Tạp hóa · ')+text+' '+label;
   button.setAttribute('aria-label',button.title)
  }
 }
 function lobbyLooks(){
  const members=people();
  return members.length?members.map(p=>p.id===me()?user.look:p.look).filter(Array.isArray):[user.look]
 }
 function drawStage(){
  const mastery=user.farm?.mastery?.[user.look[32]]||0;
  const look=JSON.stringify([user.hero,user.look,user.armed,mastery]);
  if(look!==ui.stageLook){
   showScenery($('#lobby'),lobbyLooks());
   ui.avatar.dress(user.hero,user.look,false,user.armed===true,mastery);ui.stageLook=look
  }
 }
 function playerRows(){
  const list=people();
  if(!ui.connection)return '';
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
  room.classList.toggle('solo',!offline&&!ui.connection);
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
  const posing=members.filter(p=>p.id!==me()&&p.photo),activePhotos=posing.length;
  updateFlag($('#soloCamera .badge'),activePhotos,'');
  $('#soloCamera').title=activePhotos?activePhotos+' bạn đang tạo dáng':'Máy ảnh';
  if(offline){
   room.hidden=true;
  }else{
   const maxSeats=ui.connection?.race?.seats||4;
   const label=ui.connection?'<button data-act="invite" class="code">'+ui.connection.code+' '+ic('copy')+'</button>':'Chơi chung';
   const body='<div class="party-title">'+label+'<b>'+members.length+'/'+maxSeats+'</b></div><div class="actions">'+(ui.connection?
   act('invite',ic('copy')+' Mời bạn','blue')+(owner()&&members.length>1?act('members','Thành viên'):'')+act('leave',ic('door')+' Rời<span> phòng</span>'):
   act('join',ic('door')+' Nhập mã phòng','blue joinCode'))+'</div>';
   const looks=members.map(p=>p.id+':'+p.hero+':'+p.look).join('|')+'@'+me();
   if(room.dataset.looks!==looks){
    $('#stage').classList.toggle('groupStage',members.length>1);
    ui.avatar.group(members,me());
    $('#hero').setAttribute('aria-label',members.length>1?'Trong phòng · '+members.map(p=>p.name).join(', '):'Mở thời trang')
   }
   if(room.dataset.body!==body||room.dataset.looks!==looks){
    room.innerHTML=body;room.dataset.body=body;room.dataset.looks=looks
   }
  }
  const create=!offline&&!ui.connection,play=$('#play');
  if(!$('#map').children.length)$('#map').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3Q6 1 9 3L22 11Q24 12 22 14L9 22Q6 24 6 21Z" fill="currentColor"/></svg>Chọn trò';
  $('#map').hidden=!!ui.connection&&owner();
  play.hidden=offline;
  const linked=members.find(p=>p.id===0)?.activity;
  // A friend in the photo room is waiting for the others, which a number on the camera hardly says.
  const pictured=activePhotos>0&&!ui.booth?.active();
  if(pictured&&!ui.pictured)toast(posing[0].name+' đang chờ bạn trong phòng ảnh.');
  ui.pictured=activePhotos>0;
  const action=create?'create':owner()?'modes':linked?'follow':pictured?'groupPhoto':'wait';
  if(play.dataset.act!==action){
   play.dataset.act=action;
   play.innerHTML=ic(create?'plus':action==='groupPhoto'?'camera':'users')+(create?'Tạo phòng':owner()?'Chọn trò':action==='groupPhoto'?'Vào chụp ảnh':'Chờ chủ phòng')
  }
  if(action==='follow')play.textContent=({caro:'Vào Caro',pool:'Vào Bida',tienlen:'Vào bàn bài'})[linked.kind]||'Vào bếp';
  play.disabled=action==='wait'||ui.busy;
 }
 function refresh(source){
  // Normal farm operations do not change the lobby avatar or party.
  if(source==='farm'&&user.look[51]===evolution(user)){
   syncHeader();
   return save()
  }
  user.look[51]=evolution(user);drawHeader();drawStage();showMenu();$('#party').dataset.body='';party();save()
 }
 return {showMenu,drawHeader,syncHeader,drawStage,playerRows,groupFaces,party,refresh};
}
