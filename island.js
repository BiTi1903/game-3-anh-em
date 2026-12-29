import {mountMailbox} from './mailbox.js?v=7f56da0e51dd';
import {offerAssets} from './asset-panel.js?v=7f56da0e51dd';
import {resumeAssets} from './asset-store.js?v=7f56da0e51dd';
import {discoveryLevel} from './discoveries.js?v=7f56da0e51dd';
import {idleSlot} from './render-idle.js?v=7f56da0e51dd';
import {watchLife} from './life-status.js?v=7f56da0e51dd';
import {bindFriends} from './known-friends.js?v=7f56da0e51dd';
import {showNotice,site,updateMenu} from './site.js?v=7f56da0e51dd';
import {setShopPrices} from './closet.js?v=7f56da0e51dd';
import {emblem} from './farm-art.js?v=7f56da0e51dd';
import {automaticQuality,controlsLayout} from './preferences.js?v=7f56da0e51dd';
import {setHandPrices} from './hand-fashion.js?v=7f56da0e51dd';
import {bootPlaza} from './plaza.js?v=7f56da0e51dd';
import {soundscape} from './sound.js?v=7f56da0e51dd';
import {advanceTasks} from './growth.js?v=7f56da0e51dd';
import {unlocked} from './unlocks.js?v=7f56da0e51dd';
import {firstVisit,offline,playerCloud,profileKey,roomHeaders} from './profile.js?v=7f56da0e51dd';
import {levelOf} from './experience.js?v=7f56da0e51dd';
import {isOpen,paced} from './journey.js?v=7f56da0e51dd';
import {mapDue} from './door-marks.js?v=7f56da0e51dd';
import {defaults,ic,names} from './art.js?v=7f56da0e51dd';
import {lobbyWindow} from './lobby-window.js?v=7f56da0e51dd';
import {lobbyProgress} from './lobby-progress.js?v=7f56da0e51dd';
import {lobbyFront} from './lobby-front.js?v=7f56da0e51dd';
import {lobbyPanels} from './lobby-panels.js?v=7f56da0e51dd';
import {lobbyArms} from './lobby-arms.js?v=7f56da0e51dd';
import {lobbyMaze} from './lobby-maze.js?v=7f56da0e51dd';
import {lobbyGames} from './lobby-games.js?v=7f56da0e51dd';
import {lobbyIsles} from './lobby-isles.js?v=7f56da0e51dd';
import {lobbyMatch} from './lobby-match.js?v=7f56da0e51dd';
import {lobbyRoom} from './lobby-room.js?v=7f56da0e51dd';
import {lobbyInvites} from './lobby-invites.js?v=7f56da0e51dd';
import {lobbyActions} from './lobby-actions.js?v=7f56da0e51dd';
import {lobbyHero} from './lobby-hero.js?v=7f56da0e51dd';
import {picturesShown} from './lobby-pictures.js?v=7f56da0e51dd';

// The lobby. This file wakes the profile and joins the parts; each part has a file of its own.
// `shown` takes the loading screen away.
export async function enterIsland(user,sendRoom,shown=()=>{}){
 const $=s=>document.querySelector(s);
 const modal=$('#modal');
 const quality=automaticQuality();
 document.body.dataset.graphics=quality.resolve(user.graphics);
 controlsLayout(user);
 user.largeTouch??=true;
 document.body.classList.toggle('largeTouch',user.largeTouch);
 user.gunMods??={scope:true,muzzle:true,laser:true,charm:true};
 setShopPrices(site.prices);
 setHandPrices(site.prices);
 document.body.dataset.palette=site.theme;
 document.body.dataset.theme=site.theme==='auto'?(user.hero===1?'ocean':'peach'):site.theme;
 const cleanName=s=>String(s).trim().replace(/[<>]/g,'').slice(0,14);
 user.name=cleanName(user.name)||'Tân Binh';
 for(const i of names.keys())names[i]=cleanName(user.heroNames?.[i]||'')||defaults[i];
 user.heroNames=names;
 user.followName??=user.name==='Tân Binh';
 const playerName=()=>user.followName?names[user.hero]:user.name;
 advanceTasks(user);
 const {tone,mix,prime,audio,keys}=soundscape(user);
 user.sales??={pizza:0,tea:0};
 // What the lobby shows now. Every part reads and writes the same object.
 const ui={
  // The room and the match.
  connection:null,running:false,busy:false,paused:false,stats:null,map:0,match:undefined,
  paying:false,completed:false,afterSave:null,pollTimer:undefined,inflight:undefined,
  // The window: which one is open, and the count of games that were asked for.
  mode:'',opening:0,
  // What was last drawn, to see what is new after a save.
  catalog:unlocked(user),shownTasks:user.tasksDone,shownLevel:levelOf(user.xp),newDoors:[],shownXp:undefined,shownPage:0,pictured:false,
  // Games stay here once they were opened.
  kitchen:undefined,duels:undefined,arena:undefined,bloom:undefined,puzzles:undefined,sideGame:undefined,bloomSeed:undefined,
  maze:null,selectedGarden:1,seats:2,
  // The group photo and what an invitation link asked for.
  booth:null,waitingDish:null,linkedPhoto:new URL(location.href).searchParams.get('anh')==='1',linkedMaze:false,linkedKitchen:false,
  // The character on the lawn.
  avatar:undefined,stageLook:''
 };
 const me=()=>ui.connection?.me??0;
 const owner=()=>me()===0;
 const info=()=>({name:playerName(),hero:user.hero,look:user.look,gun:user.gun[user.hero],arena:ui.map});
 const people=()=>ui.connection?.players||[{id:0,...info()}];
 // The save is made before the window that shows its messages.
 const later=Object.fromEntries(['toast','panel','act','close'].map(name=>[name,(...args)=>app[name](...args)]));
 const cloud=playerCloud({user,...later,
  canSync:()=>!ui.running&&!ui.busy&&!ui.connection&&!ui.sideGame&&!$('#lobby').hidden&&(!modal.open||ui.mode==='account'||ui.mode==='isles')&&!document.querySelector('dialog[open]:not(#modal)'),
  refreshed(){
   for(const i of names.keys())names[i]=cleanName(user.heroNames?.[i]||'')||defaults[i];
   user.heroNames=names;advanceTasks(user);ui.shownTasks=user.tasksDone;ui.catalog=unlocked(user);ui.shownLevel=levelOf(user.xp);
   controlsLayout(user);mix();
   app.refresh()
  }
 });
 const app={user,ui,$,modal,quality,sendRoom,cloud,playerName,me,owner,info,people,tone,mix,audio,keys};
 for(const part of [lobbyWindow,lobbyProgress,lobbyFront,lobbyPanels,lobbyArms,lobbyMaze,lobbyGames,lobbyIsles,lobbyMatch,lobbyRoom,lobbyInvites,lobbyActions])Object.assign(app,part(app));
 if(window.requestIdleCallback&&window.chrome)idleSlot().schedule(prime);
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=ic(el.dataset.icon));
 const [{stage,portrait3d},{petLine}]=await Promise.all([import('./doll.js?v=7f56da0e51dd'),import('./pets.js?v=7f56da0e51dd')]);
 Object.assign(app,{stage,portrait3d,petLine});
 Object.assign(app,lobbyHero(app));
 $('#soloCamera').insertAdjacentHTML('afterbegin',emblem(6));
 ui.shownPage=discoveryLevel(user);
 // Wait until play, rewards and room invitations are out of the way.
 watchLife($('#lobby'),user,modal,()=>{
  if(ui.running||ui.busy||ui.connection||ui.sideGame||ui.mode||document.querySelector('dialog[open],[data-opening]'))return;
  if(ui.newDoors.length)app.showDoors();
  else if(!paced(user)&&discoveryLevel(user)>ui.shownPage)app.openBook('level')
 });
 $('#tools [data-act=settings]').innerHTML=emblem(12);
 updateMenu(document);
 $('#lobby').hidden=false;
 app.refresh();
 // The lobby opens whole. On a weak signal the loading screen waits for its
 // pictures, and nothing else is asked for until they are here.
 await picturesShown($('#lobby'),6000);
 shown();app.warmNext();
 bindFriends(user,app.save);
 let refreshMail;
 app.plaza=bootPlaza({
  onMail:stamp=>refreshMail?.(stamp),
  canTele:()=>isOpen(user,'nest')&&!site.closed.includes('nest'),
  teleport:id=>app.handlers.nest(id),
  user,save:app.save,offline,call:app.call,info,currentRoom:app.currentRoom,copy:app.copy,session:()=>roomHeaders("roomChat")["X-Game-Session"],
  joinRoom:app.joinInvitation,inviteRoom:()=>app.perform('create',{silent:true}),
  toast:app.toast,tone,chime:()=>tone('request'),esc:app.esc,canVisit:()=>isOpen(user,'visits')&&!site.closed.includes('visits'),saved:()=>app.refresh('farm'),
  visit:friend=>app.openMode(app.loadFarm,lib=>lib.openVisits({user,refresh:app.refresh,panel:app.panel,esc:app.esc,friend,visit:args=>app.call('plaza',args),exit:app.close}))
 });
 if(!offline){refreshMail=mountMailbox(app);refreshMail()}
 const query=new URL(location.href).searchParams;
 const invitationDuel=query.get('dau');
 ui.linkedMaze=query.get('maze')==='1';
 ui.linkedKitchen=query.get('bep')==='1';
 const linked=query.get('phong');
 const invitedKitchen=query.get('bep');
 for(const kind of ['pool','tienlen'])if(query.has(kind)&&!offline){
  history.replaceState(null,'',location.pathname);
  return app.enterTable(kind,query.get(kind))
 }
 if(invitationDuel||linked||invitedKitchen?.length===6)history.replaceState(null,'',location.pathname);
 const atLeisure=()=>!invitationDuel&&!linked&&!invitedKitchen&&!ui.linkedMaze&&!modal.open&&!document.querySelector('dialog[open]');
 if(atLeisure())await offerAssets({panel:app.panel,modal,close:app.close,free:atLeisure});
 resumeAssets();
 // A new player first sees what opens at which level, then the short guide. A player
 // from before that map sees it once.
 const quiet=!invitationDuel&&!linked&&!invitedKitchen&&!modal.open;
 if(firstVisit&&quiet)
  app.openDoors({intro:true,after:()=>app.openMode(()=>import('./tour.js?v=7f56da0e51dd'),m=>m.tour(tone,key=>isOpen(user,key)))});
 const map=!firstVisit&&atLeisure()&&mapDue(user,profileKey());
 if(map)app.openDoors({intro:true,after:()=>showNotice(user,app.save)});
 if(invitationDuel&&!offline)app.openCaro(invitationDuel.slice(0,6));
 if(linked)app.join(linked.slice(0,6));
 if(invitedKitchen?.length===6&&!modal.open)app.openKitchen(invitedKitchen);
 if(!firstVisit&&!map&&quiet)showNotice(user,app.save);
}
