// Laying the way from the jetty to the door with a finger: brush, surface and the three
// kinds of way (one that finds itself, one drawn by the player, none). A drawing that
// needs more square metres than the player has is on show as a trial until it is paid.
import {growLanes,lanesOf,lotOf} from './nest-rules.js?v=290123f9e3ab';
import {areaOf,encodePath,most,openPaths,pathAt,paths,pens,refit,runsOf,spotAt,stretchPath,stroke} from './nest-paths.js?v=290123f9e3ab';
import {squaresOf,yardMap} from './nest-ways.js?v=290123f9e3ab';
import * as view from './nest-view.js?v=290123f9e3ab';

export function nestPathway(app){
 const {ui,user,mine,tone,toast,shut,setMode,done,drawer}=app;
 // `pen` is the brush or 'off' for the eraser, `ink` the surface, `kept` a drawing that was put aside.
 const lane={pen:'mid',ink:0,kept:null};
 const rooms=()=>ui.scene.rooms(0),kind=()=>ui.home.path?ui.home.path.size?'own':'none':ui.home.bare&&!ui.home.way?'none':'auto';
 const ink=()=>paths[lane.ink]?.level<=ui.level?lane.ink:pathAt(ui.level);
 const found=id=>squaresOf(ui.home,ui.level,rooms(),id||ui.home.way||pathAt(ui.level));
 const drawn=()=>ui.home.path||(kind()==='none'?new Map():found());
 const area=()=>ui.home.path?areaOf(encodePath(ui.home.path)):{};
 const isLane=()=>ui.trial?.key==='lane';
 // What the drawing on show still needs, surface by surface, and its price.
 const bill=(now=area())=>Object.entries(now).map(([id,n])=>({id:Number(id),n:n-lanesOf(ui.state,id)})).filter(q=>q.n>0);
 const cost=list=>list.reduce((n,q)=>n+q.n*paths[q.id].price,0);
 const laneCost=()=>isLane()?cost(bill()):0;
 function pathPanel(list){
  const now=area(),open=isLane()?bill(now):[];
  return view.pathPanel({kind:kind(),pen:lane.pen,chosen:kind()==='auto'?ui.home.way:ink(),level:ui.level,left:id=>lanesOf(ui.state,id)-(now[id]||0)},list)+
   (open.length?view.laneBar(open,cost(open),user):'')
 }
 // The finger draws at once and the lawn follows when it is lifted.
 let soon=0;
 const show=()=>{soon||=requestAnimationFrame(()=>{soon=0;if(ui.alive)ui.scene.lay()})};
 const settle=sound=>{cancelAnimationFrame(soon);soon=0;ui.scene.refresh('path');tone(sound);done()};
 // Shows the drawing. It stays at once when the squares are there, or waits for the gold.
 function offer(was,sound){
  if(!bill().length){ui.trial=null;settle(sound);return true}
  ui.trial={key:'lane',shows:['path'],undo:[()=>Object.assign(ui.home,was)],spots:[],count:0,gain:0};
  cancelAnimationFrame(soon);soon=0;ui.scene.refresh('path');tone('tab',1);drawer();return false
 }
 // What the home wears without the drawing that is still on trial.
 const before=()=>{if(isLane()){const {undo}=ui.trial,now={path:ui.home.path,way:ui.home.way};undo[0]();const was={path:ui.home.path,way:ui.home.way};Object.assign(ui.home,now);return was}return {path:ui.home.path,way:ui.home.way}};
 function lay(e){
  const at=e=>{const p=ui.scene.onFloor(e.x,e.y,0);return p&&{x:p.x,z:p.z}},first=at(e),lot=lotOf(ui.level),was=ui.home.path,base=before();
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
    offer(base,off?'pan:trash':'pan:apply')&&(lane.kept=null)
   }
  }
 }
 const front=()=>{if(ui.scene.view.f)app.setFloor(0);const lot=lotOf(ui.level);ui.scene.frameAll({x:0,z:lot.d*.27,y:0,pitch:.95,k:.72})};
 const pathTaps={
  lanes(){if(!mine())return;shut();ui.tool='path';ui.want='';ui.samples=false;setMode('build');front();tone('homes')},
  payLane(){
   if(!isLane())return;const list=bill();if(!app.pay({price:cost(list)}))return;
   for(const {id,n} of list)ui.state.lanes[id]=lanesOf(ui.state,id)+n;
   ui.trial=null;lane.kept=null;settle('buy');app.keep(true);app.bar();toast('Đã lát '+list.reduce((n,q)=>n+q.n,0)+' ô lối đi.')
  }
 };
 // The buttons of the panel: which way, which brush, which surface. True when it was one of them.
 function pathTap(d){
  if(d.lane){
   if(d.lane===kind())return true;
   app.untry();const now=kind(),was=before();if(d.lane===now){tone('tab',1);drawer();return true}
   if(now==='own')lane.kept=ui.home.path;
   if(d.lane==='auto'){ui.home.path=null;if(ui.home.bare)ui.home.way||=pathAt(ui.level);if(now==='own')toast('Lối đi tự nối từ cổng tới cửa. Lối bạn vẽ vẫn giữ ở Tự vẽ tới khi bạn rời Tổ Ấm.')}
   else if(d.lane==='own'){ui.home.path=lane.kept||found();if(!ui.home.path.size)toast('Kéo trên sân để vẽ lối đi.');offer(was,'tab');return true}
   else ui.home.path=new Map();
   settle('tab');return true
  }
  if(d.pen){lane.pen=d.pen;tone('tab',1);drawer();return true}
  if(d.path!==undefined){
   const id=Number(d.path);if(id&&!openPaths(ui.level).includes(id)){tone('error');toast(paths[id].name+' mở ở nhà cấp '+paths[id].level+'.');return true}
   if(id){lane.ink=id;if(lane.pen==='off')lane.pen='mid'}
   // The surface of the level is given along the way that finds itself. Any other is laid
   // there square by square, for gold.
   if(kind()==='auto'||isLane()&&ui.trial.follow){
    const free=!id||id===pathAt(ui.level);if(!free&&id===ui.home.way&&!ui.home.path){drawer();return true}
    app.untry();const was=before();
    if(free){ui.home.path=null;ui.home.way=id&&ui.home.bare?id:0;settle('mix')}
    else{ui.home.path=found(id);if(!offer(was,'mix'))ui.trial.follow=true}
   }else{tone('tab',1);drawer()}
   return true
  }
  return false
 }
 // More land: the way that reached the old gate goes on to the new one.
 const grownPath=(plan,old)=>{if(plan.q){plan.q=stretchPath(plan.q,old,lotOf(ui.level));growLanes(ui.state,plan)}return plan};
 return {lay,front,laneCost,pathPanel,pathTap,pathTaps,grownPath};
}
