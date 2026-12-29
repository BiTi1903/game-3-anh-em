// Laying the way from the jetty to the door with a finger: brush, surface and the three
// kinds of way (one that finds itself, one drawn by the player, none).
import {lotOf} from './nest-rules.js?v=807f7f670ecd';
import {most,openPaths,pathAt,paths,pens,refit,runsOf,spotAt,stretchPath,stroke} from './nest-paths.js?v=807f7f670ecd';
import {squaresOf,yardMap} from './nest-ways.js?v=807f7f670ecd';
import * as view from './nest-view.js?v=807f7f670ecd';

export function nestPathway(app){
 const {ui,mine,tone,toast,shut,setMode,done,drawer}=app;
 // `pen` is the brush or 'off' for the eraser, `ink` the surface, `kept` a drawing that was put aside.
 const lane={pen:'mid',ink:0,kept:null};
 const rooms=()=>ui.scene.rooms(0),kind=()=>ui.home.path?ui.home.path.size?'own':'none':ui.home.bare&&!ui.home.way?'none':'auto';
 const ink=()=>paths[lane.ink]?.level<=ui.level?lane.ink:pathAt(ui.level);
 const drawn=()=>ui.home.path||(kind()==='none'?new Map():squaresOf(ui.home,ui.level,rooms(),ui.home.way||pathAt(ui.level)));
 const pathPanel=list=>view.pathPanel({kind:kind(),pen:lane.pen,chosen:kind()==='auto'?ui.home.way:ink(),level:ui.level},list);
 // The finger draws at once and the lawn follows when it is lifted.
 let soon=0;
 const show=()=>{soon||=requestAnimationFrame(()=>{soon=0;if(ui.alive)ui.scene.lay()})};
 const settle=sound=>{cancelAnimationFrame(soon);soon=0;ui.scene.refresh('path');tone(sound);done()};
 function lay(e){
  const at=e=>{const p=ui.scene.onFloor(e.x,e.y,0);return p&&{x:p.x,z:p.z}},first=at(e),lot=lotOf(ui.level),was=ui.home.path;
  if(!first||Math.abs(first.x)>lot.w/2+1||Math.abs(first.z)>lot.d/2+2)return null;
  const off=lane.pen==='off',id=off?0:ink(),wide=pens[off?'mid':lane.pen],yard=yardMap(ui.home,ui.level,rooms()),clear=(x,z)=>{const q=yard.at(x,z);return q!==1&&q!==3};
  let path=null,last=first,on=false;app.closeReview();
  const to=(a,b)=>{path??=new Map(drawn());if(stroke(path,lot,a,b,wide,id,clear)){on=true;ui.home.path=path;show()}};
  return {
   move(e){const p=at(e);if(!p)return;to(last,p);last=p},
   cancel(){if(!on)return;ui.home.path=was;ui.scene.lay()},
   end(moved){
    if(!moved){
     // A touch on a way gives all of that stretch the chosen surface, on the grass it sets one spot.
     path=new Map(drawn());const k=spotAt(first.x,first.z);
     if(!off&&path.has(k)&&path.get(k)!==id){refit(path,k,id);on=true;ui.home.path=path}else to(first,first)
    }
    if(!on)return;
    if(runsOf(path)>most){ui.home.path=was;ui.scene.lay();tone('error');toast('Lối đi đã quá nhiều mảnh nhỏ. Xóa bớt chỗ vụn rồi vẽ tiếp nhé.');return}
    lane.kept=null;settle(off?'pan:trash':'pan:apply')
   }
  }
 }
 const front=()=>{if(ui.scene.view.f)app.setFloor(0);const lot=lotOf(ui.level);ui.scene.frameAll({x:0,z:lot.d*.27,y:0,pitch:.95,k:.72})};
 const pathTaps={
  lanes(){if(!mine())return;shut();ui.tool='path';ui.want='';ui.samples=false;setMode('build');front();tone('homes')}
 };
 // The buttons of the panel: which way, which brush, which surface. True when it was one of them.
 function pathTap(d){
  if(d.lane){
   const now=kind();if(d.lane===now)return true;
   if(now==='own')lane.kept=ui.home.path;
   if(d.lane==='auto'){ui.home.path=null;if(ui.home.bare)ui.home.way||=ink();if(now==='own')toast('Lối đi tự nối từ cổng tới cửa. Lối bạn vẽ vẫn giữ ở Tự vẽ tới khi bạn rời Tổ Ấm.')}
   else if(d.lane==='own'){ui.home.path=lane.kept||squaresOf(ui.home,ui.level,rooms(),ui.home.way||ink());if(!ui.home.path.size)toast('Kéo trên sân để vẽ lối đi.')}
   else ui.home.path=new Map();
   settle('tab');return true
  }
  if(d.pen){lane.pen=d.pen;tone('tab',1);drawer();return true}
  if(d.path!==undefined){
   const id=Number(d.path);if(id&&!openPaths(ui.level).includes(id)){tone('error');toast(paths[id].name+' mở ở nhà cấp '+paths[id].level+'.');return true}
   if(id){lane.ink=id;if(lane.pen==='off')lane.pen='mid'}
   if(kind()==='auto'){ui.home.way=id;settle('mix')}else{tone('tab',1);drawer()}
   return true
  }
  return false
 }
 // More land: the way that reached the old gate goes on to the new one.
 const grownPath=(plan,old)=>{if(plan.q)plan.q=stretchPath(plan.q,old,lotOf(ui.level));return plan};
 return {lay,front,pathPanel,pathTap,pathTaps,grownPath};
}
