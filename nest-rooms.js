// Rooms built for guests: taking one, handing it over and the way home.
import {gameDate} from './clock.js?v=a2fccc68a4e3';
import {jobs} from './nest-data.js?v=a2fccc68a4e3';
import {decode,encode,gainSkin,hasSkin,lotOf} from './nest-rules.js?v=a2fccc68a4e3';
import {findDraft,forgetDraft,isVip,jobOfDay,jobReady,jobRoom,judge,keepDraft,levelOf,newJobs,payOf} from './nest-orders.js?v=a2fccc68a4e3';
import {rankOpen,ranks} from './nest-vip.js?v=a2fccc68a4e3';
import * as view from './nest-view.js?v=a2fccc68a4e3';

export function nestRooms(app){
 const {ui,user,save,tone,toast,drafts,free,vip,recheck,picture,teach,setMode,enterMine,drop,openSheet,shut}=app;
 function takeJob(i,fresh){
  if(!jobReady(ui.state,i))return;
  shut();drop();app.closeReview();ui.built=false;ui.passed=[];
  const job=jobs[i],hard=isVip(i);ui.ctx={kind:'job',job,i};ui.level=levelOf(job);
  if(fresh){forgetDraft(user,i);save(900)}ui.unsaved=false;ui.ask='';
  ui.home=hard?findDraft(user,i,job)||jobRoom(job):drafts[i]?decode(drafts[i],{level:ui.level}):jobRoom(job);ui.home.level=ui.level;ui.last=picture();ui.past=[];ui.ahead=[];ui.score=null;
  ui.scene.leave();ui.scene.live(false,false);ui.onFloor=0;ui.scene.set({f:0,out:false});ui.scene.load(ui.home,ui.level);ui.scene.setAir({hour:job.hour==='mua'?'sang':job.hour||'sang',sky:job.hour==='mua'?'mua':'nang',season:null},{now:true,calm:false});ui.mode='deco';
  const k=Math.max(job.size[0]/lotOf(ui.level).w,job.size[1]/lotOf(ui.level).d)*1.25;setMode('deco','new');ui.scene.frameAll({k:Math.min(1,k),yaw:.62,pitch:.86,now:true});openSheet('brief');tone('bloom');teach('job')
 }
 function deliver(){
  drop();const mark=judge(ui.ctx.job,ui.home);if(!mark.done)return;
  const key=ui.ctx.i+1,rate=payOf(ui.ctx.job),old=ui.state.jobs[key]||0,today=gameDate(),daily=!old?false:ui.state.order!==today&&jobOfDay(ui.state,today)===ui.ctx.i,stars=mark.stars,more=Math.max(0,stars-old),pay={xp:0,gold:0};
  if(!old||daily){pay.xp+=rate.xp;pay.gold+=rate.gold}
  const paid=daily?stars:more;pay.xp+=paid*rate.starXp;pay.gold+=paid*rate.starGold;
  const {gift,skin}=ui.ctx.job,before=ranks.map((_,n)=>rankOpen(n,ui.state.level,ui.state.jobs)),waiting=newJobs(ui.state);
  if(!old){ui.state.own[gift]=(ui.state.own[gift]||0)+1;if(skin&&!hasSkin(ui.state,skin))gainSkin(ui.state,skin)}
  ui.state.jobs[key]=Math.max(old,stars);if(daily)ui.state.order=today;
  user.coins+=pay.gold;user.xp+=pay.xp;user.nest=ui.state;
  // A hard room that can still win a star waits for its builder.
  const kept=vip()&&stars<3;if(kept)keepDraft(user,ui.ctx.i,JSON.parse(ui.last));else{forgetDraft(user,ui.ctx.i);delete drafts[ui.ctx.i]}
  save();tone(stars>2?'bloomWin':'reward');ui.ctx.over=true;
  openSheet('thanks',view.thanks(ui.ctx.job,stars,pay,old?'':gift,{skin,kept,opened:ranks.map((_,n)=>n).filter(n=>!before[n]&&rankOpen(n,ui.state.level,ui.state.jobs)),next:vip()?newJobs(ui.state).find(i=>!waiting.includes(i)):undefined}))
 }
 function goHome(){
  // A room that could not be kept asks once more before it is left.
  recheck();
  if(vip()&&ui.unsaved&&!ui.ctx.over&&!ui.ctx.sure){ui.ctx.sure=true;tone('error');toast('Phòng này chưa lưu được. Bấm quay lại lần nữa để rời đi và bỏ phần chưa lưu.');return}
  if(free()&&!vip()&&!ui.ctx.over)drafts[ui.ctx.i]=encode(ui.home);
  ui.held=null;ui.ghost=false;shut();enterMine()
 }
 return {takeJob,deliver,goHome};
}
