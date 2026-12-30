// The other games of the lobby. Each one is loaded when it is first opened.
import {updateMenu} from './site.js?v=fb3bcb738bcf';
import {gameMenu,shelfNav} from './game-menu.js?v=fb3bcb738bcf';
import {offline} from './profile.js?v=fb3bcb738bcf';

export function lobbyGames(app){
 const {ui,user,$,modal,closed,playerName,earn,save,esc,act,toast,tone,me,owner,people,cloud,openMode,party,refresh,close,panel,copy}=app;
 async function loadBloom(){return ui.bloom??=await import('./bloom.js?v=fb3bcb738bcf')}
 async function loadKitchen(){
  const {bootKitchen}=await import('./kitchen.js?v=fb3bcb738bcf');
  return ui.kitchen??=bootKitchen({cloud,offline,copy,inviteOnline:()=>app.plaza.pickFriends(),request:extra=>app.call('pantry',extra),groupPhoto:app.groupPhoto,earn,me,people,playerName,roomCode:()=>ui.connection?.code,user,save,panel,close,toast,chime:()=>tone('sold'),tone,esc,onBack:()=>{$('#lobby').hidden=false;refresh();cloud.resume?.()}});
 }
 async function loadDuels(){
  const {bootDuels}=await import('./duels.js?v=fb3bcb738bcf');
  return ui.duels??=bootDuels({user,save:()=>{save();if(offline)party()},panel,close,tone,toast,esc,inviteOnline:()=>app.plaza.pickFriends(),busy:()=>ui.busy||ui.running||!!ui.connection&&!owner()});
 }
 async function loadArena(){
  return ui.arena??=await import('./play.js?v=fb3bcb738bcf')
 }
 const openKitchen=(key,wish=null)=>!closed('kitchen')&&openMode(loadKitchen,game=>game.menu(key,wish));
 const openCaro=key=>!closed('caro')&&openMode(loadDuels,game=>game.room(key));
 async function playPuzzle(){
  if(ui.running||ui.busy)return;
  close();ui.busy=true;
  try{
   const {bootColor}=await import('./color-game.js?v=fb3bcb738bcf');
   ui.puzzles??=bootColor({user,save,toast,tone,onBack:()=>{$('#lobby').hidden=false;refresh();cloud.resume?.()}});
   if(!ui.running&&!$('#lobby').hidden)ui.puzzles.openColor()
  }catch{toast('Chưa tải được trò chơi. Thử lại nhé.')}
  finally{ui.busy=false}
 }
 function selectBloom(){
  panel('Bom Hoa · '+(people().length>1?people().length+' người':'Chơi với máy'),ui.bloom.mapMenu(act)+
   '<div class="bloomTools">'+act('bloomShuffle','Đổi bố cục')+act('bloomHelp','Cách chơi')+(!ui.connection&&!offline?act('create','Tạo phòng','blue'):'')+'</div>','bloom');
  modal.classList.add('bloomChoice');ui.bloom.drawPreviews(modal,ui.bloomSeed)
 }
 function modePicker(){
  panel('Chọn trò',gameMenu(act,people().filter(p=>p.id!==me()),offline,user),'modes',true);updateMenu(modal);shelfNav(modal)
 }
 return {loadBloom,loadKitchen,loadDuels,loadArena,openKitchen,openCaro,playPuzzle,selectBloom,modePicker};
}
