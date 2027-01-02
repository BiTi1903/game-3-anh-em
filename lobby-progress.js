// What the player has reached: tasks, levels, the doors that open and the save after each change.
import {discoveryLevel} from './discoveries.js?v=bed49a3d12c3';
import {site} from './site.js?v=bed49a3d12c3';
import {advanceTasks,milestones,rank,resetDaily} from './growth.js?v=bed49a3d12c3';
import {evolution} from './player.js?v=bed49a3d12c3';
import {symbol} from './symbols.js?v=bed49a3d12c3';
import {newItems,showPrizes,unlocked} from './unlocks.js?v=bed49a3d12c3';
import {gameDate} from './clock.js?v=bed49a3d12c3';
import {levelOf} from './experience.js?v=bed49a3d12c3';
import {offline,profileKey} from './profile.js?v=bed49a3d12c3';
import {mayRise} from './nest-note.js?v=bed49a3d12c3';
import {doorNeed} from './door-needs.js?v=bed49a3d12c3';
import {mapSeen,seal} from './door-marks.js?v=bed49a3d12c3';
import {doorNotes,doorOf,featureNames,featureOf,goals,isOpen,journeyHint,lockText,opensBetween,paced,settleGoals,spotOf,waitingGifts} from './journey.js?v=bed49a3d12c3';

export function lobbyProgress(app){
 const {ui,user,$,closed,toast,tone,cloud,openMode}=app;
 function resetMissions(){resetDaily(user)}
 function earn(steps){
  const {fresh,grew}=advanceTasks(user,steps);
  if(fresh.length){ui.shownTasks=user.tasksDone;app.showMenu();if(grew)app.drawStage()}
  const after=unlocked(user),additions=newItems(ui.catalog,after);
  ui.catalog=after;
  if(additions.length){
   user.lastRewards=additions;
   setTimeout(()=>{tone('unlock');showPrizes(additions)},260)
  }else if(fresh.length)toast('✓ Đã hoàn thành '+fresh.length+' nhiệm vụ. Vào Nhiệm vụ để nhận vàng!')
 }
 function trackJourney(){
  const paid=settleGoals(user),level=levelOf(user.xp);
  let news=paid.length?'✓ '+paid.at(-1).title+' · +'+paid.reduce((n,g)=>n+g.pay,0)+' EXP':'';
  if(level>ui.shownLevel){
   const doors=paced(user)?opensBetween(ui.shownLevel,level):[];
   ui.newDoors.push(...doors);ui.shownLevel=level;tone('unlock');
   news='★ Lên cấp '+level+(doors.length?' · Mở '+byReady(doors).map(k=>featureNames[k]).join(', '):waitingGifts(user).length?' · Có quà chờ nhận':'')
  }
  drawJourney();
  return news
 }
 // What can be played now comes first, a door that waits for something else last.
 const byReady=doors=>doors.toSorted((a,b)=>!!doorNeed(user,a,offline)-!!doorNeed(user,b,offline));
 function drawJourney(){
  const chip=$('#goal'),hint=journeyHint(user);
  drawGreenhouse();drawNest();drawFame();
  chip.hidden=!hint;
  if(chip.dataset.hint!==hint){chip.innerHTML=hint;chip.dataset.hint=hint}
 }
 // The gate of Vườn Hộ Vệ stands on the lawn from the start, with a lock until its level.
 // Its sign needs the tables of that game, so it is filled in a moment later.
 async function drawGreenhouse(){
  const door=$('#greenhouse');
  door.hidden=site.closed.includes('guard');
  if(door.hidden)return;
  if(seal(door,user,'guard')){
   door.querySelector('.gateSign').innerHTML='<em>Vườn Hộ Vệ</em>';door.setAttribute('aria-label',lockText('guard'));return
  }
  const {doorSign}=await import('./guard-door.js?v=bed49a3d12c3'),{title,goal,gift,lit}=doorSign(user),mark=door.querySelector('.lit');
  door.querySelector('.gateSign').innerHTML='<em>Vườn Hộ Vệ</em><b>'+title+'<i> · '+goal+'</i></b>'+(gift?'<small class="gift">'+gift+'</small>':'');
  door.setAttribute('aria-label','Vườn Hộ Vệ. '+[title,goal,gift].filter(Boolean).join('. '));
  mark.hidden=lit<0;if(lit>=0)mark.src='art/guard-mark'+lit+'.webp'
 }
 // Sảnh Danh Vọng in the dock, which is drawn again with every menu.
 // What the level has not opened stays in the dock with a lock.
 function drawFame(){
  const door=$('#fameDoor'),ranks=$('#menu [data-act=ranks]');
  if(door)door.hidden=offline||site.closed.includes('fame');
  for(const b of [door,ranks,$('#soloCamera')])if(b)seal(b,user,featureOf(b.dataset.act))
 }
 // Tổ Ấm on the lawn: its badge says that a guest or a new house waits there.
 function drawNest(){
  const door=$('#nest'),home=user.nest;
  door.hidden=site.closed.includes('nest');
  if(seal(door,user,'nest')){door.querySelector('.badge').hidden=true;door.title=door.ariaLabel=lockText('nest');return}
  const rise=!!home&&mayRise(profileKey(),home,user.coins),gift=!home?'Nhận nhà mới':rise?'Nhà lên cấp được rồi':home.day!==gameDate()?'Có khách ghé chơi':'',badge=door.querySelector('.badge');
  badge.hidden=!gift;badge.textContent=rise?'↑':'1';badge.classList.toggle('rise',rise);
  door.title=door.ariaLabel='Tổ Ấm. '+(gift||'Nhà cấp '+home.level)
 }
 const locked=key=>{
  if(isOpen(user,key))return false;
  toast(lockText(key));return true
 };
 function showDoors(){
  // Skip a door the player already walked through on the way home.
  const seen=k=>goals.some(g=>g.feature===k&&user.journey.done.includes(g.id));
  const doors=byReady(ui.newDoors.filter(k=>!seen(k)));ui.newDoors=[];
  if(!doors.length)return;
  const d=document.createElement('dialog');
  d.id='prizes';d.className='newDoors';d.setAttribute('aria-labelledby','doorTitle');
  const needs=doors.map(k=>doorNeed(user,k,offline)),ready=needs.filter(need=>!need).length,wait=doors.length-ready;
  const count=ready?'Chơi được ngay '+ready+' tính năng'+(wait?' · '+wait+' mục cần thêm một bước':''):'Thêm một bước nữa là dùng được';
  // Every door has its own button. One that still waits says what is missing.
  d.innerHTML='<div class="prizeHeader"><h2 id="doorTitle">Lên cấp '+ui.shownLevel+'!</h2><p>'+count+'</p></div><div class="prizeList">'+
   doors.map((k,i)=>'<div'+(needs[i]?' class="waiting"':'')+'><div><b>'+featureNames[k]+'</b><small>'+(needs[i]||doorNotes[k])+'</small></div>'+
    '<button class="'+(needs[i]||i?'light':'yellow')+'" value="'+k+'" aria-label="'+(needs[i]?'Xem cách mở ':'Đến ')+featureNames[k]+'">'+(needs[i]?'Cách mở':'Đến')+' '+symbol('next')+'</button></div>').join('')+
   '</div><button class="light" value="">Để sau</button>';
  document.body.append(d);
  d.onclick=e=>{const b=e.target.closest('button');if(b)d.close(b.value)};
  d.onclose=()=>{d.remove();if(d.returnValue)goDoor(d.returnValue)};
  tone('unlock');d.showModal();d.querySelector('button').focus({preventScroll:true})
 }
 // `goal`: the one that sent the player there. It may be done at another spot.
 function goDoor(key,goal){
  const action=doorOf(key),spot=spotOf(key,goal);
  if(closed(key)||closed(action))return;
  if(key==='visits'&&offline){toast('Ghé thăm bạn cần chơi online. Mở game có mạng và đăng nhập để dùng.');return}
  if(!spot)return app.handlers[action]();
  return action==='fish'?app.openSide(app.loadTank,null,true,undefined,undefined,undefined,spot):app.visitFarm({spot})
 }
 // `wait`: how long the server may wait for this change. See playerCloud.
 function save(wait){
  const news=trackJourney();
  if(ui.shownTasks!==user.tasksDone){
   const grew=rank({tasksDone:ui.shownTasks})<rank(user);
   ui.shownTasks=user.tasksDone;
   app.showMenu();
   if(grew)app.drawStage();
   const after=unlocked(user),additions=newItems(ui.catalog,after);
   ui.catalog=after;
   if(additions.length){
    user.lastRewards=additions;tone('unlock')
   }
   // In a garden or a tank the result of the tap stays readable. The lobby
   // marks the prize when the player comes home.
   if(grew||additions.length){
    toast(grew?'★ Diện mạo mới: '+milestones[rank(user)-1]+' · Xem quà trong Nhiệm vụ':'✓ Xong nhiệm vụ · Quà ở sảnh',ui.mode==='farm'||!!ui.sideGame)
   }
  }
  if(news)toast(news,ui.mode==='farm'||!!ui.sideGame);
  if(ui.shownXp!==undefined&&user.xp!==ui.shownXp&&!$('#lobby').hidden)app.drawHeader();
  user.look[51]=evolution(user);return cloud.save(wait)
 }
 function openBook(source){
  openMode(()=>import('./tour.js?v=bed49a3d12c3'),m=>{
   if(source!=='quests'&&document.querySelector('dialog[open]'))return;
   ui.shownPage=discoveryLevel(user);
   m.discover(user,tone,source).then(action=>{
    if(action==='guide')return m.tour(tone,key=>isOpen(user,key));
    if((action==='pets'||action==='farm')&&!closed(action)&&!locked(action))app.handlers[action]()
   })
  })
 }
 // The map of every door. `after`: what follows when the player just closes it.
 function openDoors({intro=false,focus,after}={}){
  openMode(()=>import('./door-map.js?v=bed49a3d12c3'),m=>{
   mapSeen(profileKey());
   m.doorMap(user,{intro,focus,offline,tone}).then(answer=>{
    if(answer==='goal')app.handlers.journey();else if(answer)goDoor(answer);else after?.()
   })
  })
 }
 return {openDoors,resetMissions,earn,drawFame,drawNest,locked,showDoors,goDoor,save,openBook};
}
