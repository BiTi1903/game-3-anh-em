import {releasePhoto} from './photo-export.js?v=8acb9f0976c7';
import {counted,decode,leftOf,lotOf,nestState,packs,placed,tally} from './nest-rules.js?v=8acb9f0976c7';
import {adoptDrafts,isVip,limitOf} from './nest-orders.js?v=8acb9f0976c7';
import {ladders} from './nest-ladder.js?v=8acb9f0976c7';
import {shelfIds} from './nest-special.js?v=8acb9f0976c7';
import * as view from './nest-view.js?v=8acb9f0976c7';
import {icon} from './nest-view.js?v=8acb9f0976c7';
import {cover,painted} from './nest-loading.js?v=8acb9f0976c7';
import {nestKeep} from './nest-keep.js?v=8acb9f0976c7';
import {nestPage} from './nest-page.js?v=8acb9f0976c7';
import {keepScene} from './nest-kept.js?v=8acb9f0976c7';
import {nestDrawer} from './nest-drawer.js?v=8acb9f0976c7';
import {nestLessons} from './nest-lessons.js?v=8acb9f0976c7';
import {nestModes} from './nest-modes.js?v=8acb9f0976c7';
import {nestYard} from './nest-yard.js?v=8acb9f0976c7';
import {nestTrial} from './nest-trial.js?v=8acb9f0976c7';
import {nestHeld} from './nest-held.js?v=8acb9f0976c7';
import {nestDraft} from './nest-draft.js?v=8acb9f0976c7';
import {nestReview} from './nest-review.js?v=8acb9f0976c7';
import {nestMoving} from './nest-moving.js?v=8acb9f0976c7';
import {nestYards} from './nest-yards.js?v=8acb9f0976c7';
import {nestPathway} from './nest-pathway.js?v=8acb9f0976c7';
import {nestTouch} from './nest-touch.js?v=8acb9f0976c7';
import {nestUse} from './nest-use.js?v=8acb9f0976c7';
import {nestSheets} from './nest-sheets.js?v=8acb9f0976c7';
import {nestGaze} from './nest-gaze.js?v=8acb9f0976c7';
import {nestRise} from './nest-rise.js?v=8acb9f0976c7';
import {nestRooms} from './nest-rooms.js?v=8acb9f0976c7';
import {nestVisits} from './nest-visits.js?v=8acb9f0976c7';
import {nestLinking} from './nest-linking.js?v=8acb9f0976c7';
import {nestBeauty} from './nest-beauty.js?v=8acb9f0976c7';
import {nestGrand} from './nest-grand.js?v=8acb9f0976c7';
import {nestPortals} from './nest-portals.js?v=8acb9f0976c7';
import {nestMeet} from './nest-meet.js?v=8acb9f0976c7';
import {nestEnsemble} from './nest-ensemble.js?v=8acb9f0976c7';
import {nestRecital} from './nest-recital.js?v=8acb9f0976c7';
import {nestParty} from './nest-party.js?v=8acb9f0976c7';
import {nestTaps} from './nest-taps.js?v=8acb9f0976c7';
import {renewHomes} from './nest-renewal.js?v=8acb9f0976c7';
export {warmHome} from './nest-warm.js?v=8acb9f0976c7';
// Tổ Ấm: a home to build, furnish and walk through. This file joins the parts of the
// screen; the rules live in nest-rules.js, the words in nest-view.js.

// The collection a player was looking at when they left for another island.
let comeBack='';
export function openTable({root,user,save,name,profile,tone,keys,audio,toast,esc,onBack,offline,visit,session,door,spot}){
 const box=document.createElement('div');
 box.className='nest';
 root.replaceChildren(box);
 const find=q=>box.querySelector(q);
 const wide=()=>box.clientWidth>box.clientHeight;
 // What is open, in hand and on show now. Every part reads and writes the same object.
 const ui={
  // The home on screen: whose it is, its plan and its picture.
  state:nestState(user.nest),scene:null,home:null,level:1,ctx:{kind:'mine'},mode:'walk',alive:true,arriving:null,homing:false,onFloor:0,chosen:-1,
  // The piece in hand, and where the camera stood before it came closer.
  held:null,ghost:false,wasAt:null,panel:'',told:0,
  // The drawer: its tab, the tool, the finishes that are picked and the one on trial.
  tab:'kho',tabs:[],tool:'room',skin:{w:'w0',f:'f0',o:'o1'},laid:'f0',follow:true,samples:false,want:'',trial:null,coin:'coin',ask:'',open:false,tall:false,astray:false,wallKey:'',
  // What is still unfinished: the one on show, what a guest's room may keep, and whether anything was built.
  flaw:-1,passed:[],built:false,
  // The house on show at another place, before the move is paid.
  shift:null,hauls:null,moveCredit:0,medal:undefined,naming:null,
  // Saving, undo and score.
  last:'',past:[],ahead:[],unsaved:false,stamped:0,score:null,known:null,
  // Sheets, photos and the rows a player was looking at.
  sheetName:'',query:'',sieve:'',guests:null,photoUrl:'',love:null,links:null,friends:null,shooting:false,hush:0,unpeeked:false,close:false,fitted:false,before:null,
  // The walk, the lessons and what a lesson counts.
  outing:null,guide:null,recital:null,drags:0,asked:0,cams:0,mouse:matchMedia('(hover:hover) and (pointer:fine)').matches
 };
 // How much one touch of paper or floor changes, and what was touched last.
 const scope={w:'room',f:'room'};
 const touched={w:null,f:null};
 const paints=()=>ui.tab==='f'?'f':'w';
 const drafts={};
 adoptDrafts(user,{id:profile??name,name},save);
 function comeBackTo(id){comeBack=id}
 const mine=()=>ui.ctx.kind==='mine';
 const free=()=>ui.ctx.kind==='job';
 const room=()=>free()?limitOf(ui.ctx.job):lotOf(ui.level).room;
 const vip=()=>free()&&isVip(ui.ctx.i);
 const seen=()=>({state:ui.state,f:ui.scene.view.f,placed:placed(ui.home),free:free(),coins:user.coins,gems:user.gems||0,user});
 // Placing freely: no grid, no walls that pull, pieces on top of each other.
 const isShelf=k=>shelfIds.includes(k);
 const left=key=>free()?Infinity:leftOf(ui.state,ui.home,key),usable=key=>left(key)>0;
 // How many of a finish are missing: for what is on show, or for the next place.
 const short=key=>{const n=left(key);return counted(key)&&ui.trial?.key===key?Math.max(0,-n):n>0?0:1};
 // What a new room is laid with. A floor that is only being looked at never counts.
 const floorKey=()=>usable(ui.laid)?ui.laid:'f0';
 // The picture can outlive this page, see nest-kept.js. What the page listens to on it cannot.
 const gone=new AbortController();
 const app={
  gone:gone.signal,  user,ui,box,save,name,profile,tone,keys,audio,toast,esc,onBack,offline,visit,session,find,wide,spot,scope,touched,paints,drafts,comeBackTo,
  mine,free,room,vip,seen,isShelf,left,short,usable,floorKey,back
 };
 for(const part of [nestKeep,nestPage,nestDrawer,nestLessons,nestModes,nestYard,nestUse,nestTrial,nestHeld,nestDraft,nestReview,nestTouch,nestSheets,nestGaze,nestRise,nestRooms,nestVisits,nestLinking,nestBeauty,nestPortals,nestMeet,nestGrand,nestMoving,nestYards,nestPathway,nestEnsemble,nestRecital,nestParty,nestTaps])Object.assign(app,part(app));
 const watch=new ResizeObserver(()=>{if(ui.scene)app.layout()});
 watch.observe(box);
 function back(){
  if(ui.homing)return true;
  if(ui.arriving){ui.arriving.close();onBack();return}
  // Lessons go on where they were left the next time. Seen again, they just end.
  if(ui.guide?.on){
   const {on}=ui.guide,again=ui.state.guide.includes(on),busy=ui.sheetName||ui.mode!=='walk'||ui.held;ui.guide.stop();app.shut();tone('back');
   if(again){app.easy();app.side();return true}
   if(on==='job'){app.goHome();return true}
   // With something open the first tap only closes it. The lessons wait in Cách chơi.
   if(busy){app.drop();if(ui.mode!=='walk')app.setMode('walk');app.easy();app.side();toast('Hướng dẫn tạm dừng. Mở lại trong nút ba chấm, Cách chơi.');return true}
   onBack();return
  }
  if(app.shut()){if(ui.ctx.over)app.goHome();return true}
  if(ui.recital){app.endRecital();return true}
  if(app.endTry()||app.gazeEnd())return true;
  if(ui.shooting){app.shoot(false);return true}
  if(!ui.state){onBack();return}
  if(ui.held&&!mine()){app.drop();tone('back');return true}
  if(!mine()){app.goBack();return true}
  // One press ends decorating, building or painting, also with a piece in hand. What
  // was only on show goes back. From the walk one press leaves the home.
  if(ui.mode!=='walk'){app.setMode('walk');tone('back');return true}
  onBack()
 }
 if(ui.state){
  const gifts=renewHomes(ui.state);if(gifts.length){user.nest=ui.state;save()}
  const id=comeBack;comeBack='';
  app.moveIn(door||cover(),()=>{
   if(spot?.tele)return;
   if(spot?.links){app.findFriends();return}
   app.teach('home');
   // Back from another island: open the collection the player came from.
   if(id&&!ui.guide.on&&ladders(ui.state,user).some(l=>l.set.id===id)){app.setMode('deco');ui.tab='bau';app.drawer();app.showSet(id)}
  }).then(()=>{
   // Said once the picture that covers the way in is gone.
   for(const q of gifts)if(ui.alive&&q.piece)toast('Tặng bạn '+q.piece+(q.stands?', đã thay bể vầy của '+q.name+'.':' cho '+q.name+', nằm trong Kho.'));
   const small=gifts.filter(q=>!q.piece);if(small.length&&ui.alive)toast('Tặng '+small.reduce((n,q)=>n+q.count,0)+' món mới cho '+(small.length>1?small.length+' mẫu nhà của bạn':small[0].name)+', nằm trong Kho.')
  })
 }else{
  if(spot?.tele)toast('Chọn nhà đầu tiên để mở Tele.');
  box.innerHTML='<header class="nsHead"><button data-do="back" aria-label="Quay lại">'+icon('back')+'</button><div class="nsHome"><b>Tổ Ấm</b></div></header>'+view.start(packs.map(p=>{const q=decode(p.plan,{level:1,own:p.own});return {score:tally(q,1,{shine:{},skins:[]}).total,count:q.items.length}}));
  if(door)painted().then(()=>door.take(null).done())
 }
 return {
  back,
  stop(){
   if(!ui.alive)return;
   const settled=!ui.arriving;app.stopRecital();app.partBand();app.endFest();app.endLinks();app.partWays();ui.arriving?.close();ui.guide?.stop();app.drop();ui.outing?.cut();ui.outing?.stop();ui.alive=false;window.removeEventListener('progresskept',app.recheck);clearTimeout(ui.hush);clearTimeout(ui.stamped);app.restRise();watch.disconnect();if(ui.photoUrl)releasePhoto(ui.photoUrl);gone.abort();
   const {scene}=ui,canvas=find('.nsView');ui.scene=null;try{if(scene)settled?keepScene(scene,canvas):scene.stop()}finally{box.remove()}
  }
 }
}
