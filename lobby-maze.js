// The maze as seen from the lobby: choosing a garden or a race, going in and coming out.
import {offline} from './profile.js?v=69e0afd8ecc5';
import {ic} from './art.js?v=69e0afd8ecc5';
import {seconds} from './format.js?v=69e0afd8ecc5';
import {mazeLevels,sharedGardens} from './arena-config.js?v=69e0afd8ecc5';

export function lobbyMaze(app){
 const {ui,user,$,modal,closed,earn,save,act,toast,tone,audio,me,owner,people,refresh,panel}=app;
 const mazeIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(-9 40 40)"><rect x="8" y="9" width="64" height="64" rx="15" fill="#1e5971" stroke="#11214b" stroke-width="6"/><rect x="9" y="6" width="62" height="61" rx="13" fill="#136855" stroke="#a9e957" stroke-width="6"/><path d="M24 7v29h30v17M39 22h17V7M10 51h28v15M68 35h-3" stroke="#c6fc73" stroke-width="7"/><path d="M49 61V48a10 10 0 1 1 20 0v13Z" fill="#25d791" stroke="#fff39e" stroke-width="5"/></g></svg>';
 let mazeSession=0;
 const inMaze=()=>!$('#maze').hidden;
 function closeMaze(){
  mazeSession++;ui.maze?.stop();ui.maze=null;$('#maze').hidden=true
 }
 async function mapsGarden(pvp=false){
  try{
   const {gardens,previewGardens}=await import('./maze.js?v=69e0afd8ecc5');
   const needed=Math.max(2,...people().map(p=>p.id+1));ui.seats=Math.max(needed,ui.seats);
   const palette=n=>'#'+n.toString(16).padStart(6,'0');
   const maps=ui.connection?mazeLevels.filter(n=>n<=sharedGardens):mazeLevels;
   if(!maps.includes(ui.selectedGarden))ui.selectedGarden=maps[0];
   const tab=(k,name,on)=>act(k,name,on?'blue':'light');
   const tabs=offline?'':'<div class="mazeTabs">'+tab('maze',ui.connection?'Chơi chung':'Một mình',!pvp)+tab('raceMenu','Đua PvP',pvp)+'</div>';
   const choices=()=>'<div class="gardenGrid">'+maps.map((n,i)=>{
    const [title,base,top]=gardens[n],time=user.gardenTimes?.['solo'+n],difficulty=n<3?['Dễ','Vừa'][n-1]:n<6?'Khó':n<10?'Rất khó':'Cực khó';
    return act('gardenSelect','<span class="hedge10" style="--base:'+palette(base)+';--top:'+palette(top)+'"><i></i><em>'+(i+1)+'</em></span><b>'+title+'</b><small>'+difficulty+(time?' · '+seconds(time/1000,0):'')+'</small>','gardenChoice '+(ui.selectedGarden===n?'selected':''),n)
   }).join('')+'</div><div class="raceBtns">'+act('enterGarden','Vào '+gardens[ui.selectedGarden][0],'yellow primary')+'</div>';
   const race=()=>'<div class="raceRandom">'+mazeIcon+'<b>Bản đồ ngẫu nhiên · Khó</b></div>'+
    '<div class="seatPicker" role="group" aria-label="Số người đua"><span>'+ic('users')+' Số người</span>'+[2,3,4,5].map(n=>act('setSeats',n,n===ui.seats?'picked':'',n,n<needed)).join('')+'</div>'+
    '<div class="raceBtns">'+act('duel','Đua '+ui.seats+' người','yellow primary','',!owner())+'</div>'+(!ui.connection?act('join','Nhập mã phòng','gardenJoin'):'');
   panel('Mê cung Đảo Bí Ẩn','<div class="mazeMenu">'+tabs+(pvp?race():choices())+'</div>','garden',true);
   if(!pvp)previewGardens(modal)
  }catch{toast('Chưa tải được bản đồ mê cung. Thử lại nhé.')}
 }
 async function openMaze(initial){
  if(closed('maze'))return;
  if(inMaze()||ui.running)return;
  const root=$('#maze'),session=++mazeSession;
  $('#lobby').hidden=true;root.hidden=false;root.textContent='Đang mở mê cung…';
  try{
   const {startMaze}=await import('./maze.js?v=69e0afd8ecc5');
   if(session!==mazeSession)return;
   ui.maze=startMaze({root,audio,earn,me,people,user,save,toast,chime:()=>tone('mazeClear'),tone,initial,live:()=>ui.connection?.race,submit:()=>{if(!ui.inflight)app.schedule()},code:()=>ui.connection?.code,onLeave:()=>{if(ui.connection?.race){app.perform('leave');return}closeMaze();$('#lobby').hidden=false;refresh()}})
  }catch(e){
   console.error(e);closeMaze();$('#lobby').hidden=false;toast('Chưa mở được mê cung. Hãy bật WebGL và tải lại trang.')
  }
 }
 return {inMaze,closeMaze,mapsGarden,openMaze};
}
