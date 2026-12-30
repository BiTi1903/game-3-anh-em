// Moving the whole house on the page: arrows and a finger show it at its new place
// first, and only the button pays. Until then the plan knows nothing of it.
import {levels,moving} from './nest-data.js?v=fb3bcb738bcf';
import {cell,storePieces,storey} from './nest-rules.js?v=fb3bcb738bcf';
import {canShift,farOf,holdShift,houseOf,shiftFine,shiftHouse} from './nest-shift.js?v=fb3bcb738bcf';
import * as view from './nest-view.js?v=fb3bcb738bcf';

export function nestMoving(app){
 const {ui,user,mine,tone,toast,shut,setMode,drawer,side,keep,done,spend}=app;
 // `ui.shift` is the house on show: how far it went, the home it makes and what is in the way.
 let known=null;
 const house=()=>{if(known?.home!==ui.home||known.last!==ui.last)known={home:ui.home,last:ui.last,...houseOf(ui.home,ui.level)};return known};
 // Undoing a move that was paid gives its squares back for the next one, not the gold.
 const free=()=>Math.min(ui.moveCredit||0,ui.shift?farOf(ui.shift.dx,ui.shift.dz):0);
 const moveCost=()=>ui.shift?(farOf(ui.shift.dx,ui.shift.dz)-free())*moving.price:0;
 function openMove(){
  if(!mine())return;
  if(!canShift(house())){tone('error');toast(house().cells.length?'Nhà đang kín khu đất nên chưa dời được.'+(levels[ui.level]?' Nâng cấp nhà để có thêm đất.':''):'Vẽ phòng trước rồi mới dời nhà được.');return}
  shut();if(ui.mode!=='build')setMode('build');
  app.closeReview();ui.tool='move';ui.want='';ui.samples=false;ui.open=false;tone('homes');
  ui.scene.set({f:0,out:true});ui.scene.grid(true);side();drawer();ui.scene.frameAll({pitch:.72,k:.95})
 }
 // Show the house so many squares from where it really stands.
 function show(x,z){
  const {dx,dz}=holdShift(house(),x,z);if(dx===(ui.shift?.dx||0)&&dz===(ui.shift?.dz||0))return false;
  if(!dx&&!dz)putBack();
  else{ui.shift={dx,dz,...shiftHouse(ui.home,house(),dx,dz)};ui.scene.load(ui.shift.home,ui.level);ui.scene.zone(house().cells.map(([a,b])=>[a+dx,b+dz]),0)}
  drawer();return true
 }
 // The house on show goes back to where it really stands.
 function putBack(){
  if(!ui.shift)return false;
  ui.shift=null;ui.scene.zone([]);ui.scene.load(ui.home,ui.level);return true
 }
 // The arrows follow the screen, whichever way the camera looks.
 function nudge(way){
  const [a,b]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[way],c=Math.cos(ui.scene.goal.yaw),s=Math.sin(ui.scene.goal.yaw),x=a*c+b*s,z=-a*s+b*c,flat=Math.abs(x)>Math.abs(z)+1e-6;
  if(show((ui.shift?.dx||0)+(flat?Math.sign(x):0),(ui.shift?.dz||0)+(flat?0:Math.sign(z))))tone('tab',1);
  else{tone('error');toast('Nhà đã sát mép đất phía này.')}
 }
 // A finger on the house pulls it along, anywhere else it moves the view.
 function haul(e){
  const at={dx:ui.shift?.dx||0,dz:ui.shift?.dz||0},hit=ui.scene.wallAt(e.x,e.y,null),y=hit?hit.f*storey+hit.y:0,from=ui.scene.onFloor(e.x,e.y,0,y);
  if(!from||!hit&&!house().cells.some(([x,z])=>cell(x+at.dx,z+at.dz)===cell(Math.floor(from.x),Math.floor(from.z))))return null;
  const back=()=>show(at.dx,at.dz);
  return {move(e){const p=ui.scene.onFloor(e.x,e.y,0,y);if(p&&show(at.dx+Math.round(p.x-from.x),at.dz+Math.round(p.z-from.z)))tone('tab',1)},cancel:back}
 }
 function leaveMove(){
  putBack();ui.tool='room';ui.scene.set({out:false});ui.scene.grid(true);tone('back');side();drawer()
 }
 function payMove(){
  const q=ui.shift;if(!q||!mine())return;
  const far=farOf(q.dx,q.dz),kept=free(),from=ui.last;
  if(!spend(moveCost()))return;
  ui.state.moved+=far-kept;ui.moveCredit=(ui.moveCredit||0)-kept;ui.state.look.fine=shiftFine(ui.state.look.fine,q.dx,q.dz);
  ui.shift=null;ui.scene.zone([]);ui.home=q.home;storePieces(ui.home,q.away);ui.scene.load(ui.home,ui.level);
  tone('upgrade');done();(ui.hauls??=[]).push({from,to:ui.last,far});keep(true);
  toast('Đã dời nhà sang chỗ mới.'+(q.away.length?' '+q.away.length+' món ngoài sân đã được cất vào kho.':''))
 }
 const movePanel=()=>view.movePanel({far:ui.shift?farOf(ui.shift.dx,ui.shift.dz):0,cost:moveCost(),each:moving.price,kept:ui.moveCredit||0,away:ui.shift?.away||[],coins:user.coins,mouse:ui.mouse});
 const moveTaps={move:openMove,moveTo:b=>nudge(b.dataset.way),moveEnd:leaveMove,movePay:payMove};
 return {putBack,nudge,haul,moveCost,movePanel,moveTaps};
}
