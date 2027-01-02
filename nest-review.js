// Looks over what was built: shows each unfinished spot in the home and puts it right with one tap.
import {isDoor,lotOf,storey} from './nest-rules.js?v=d605212ce3fa';
import {flaws,repair} from './nest-joins.js?v=d605212ce3fa';

export function nestReview(app){
 const {ui,tone,toast,mine,remember,done,drawer,usable,floorKey}=app;
 // Only a plan that has changed is looked over again.
 let seen={key:'',list:[]};
 const fine=()=>mine()?ui.state.look.fine:ui.passed;
 function missing(){
  const key=ui.level+ui.last+fine();
  if(seen.key!==key)seen={key,list:flaws(ui.home,ui.level,fine())};
  return seen.list
 }
 function closeReview(){if(ui.flaw<0)return;ui.flaw=-1;ui.scene.clearGuide();ui.scene.zone([])}
 // Bring the spot into view and light it up.
 function show(i){
  const list=missing();closeReview();if(!list.length){drawer();return}
  ui.flaw=i%list.length;const q=list[ui.flaw],{f}=q,y=f*storey,run=q.run||(q.wall?[[q.wall.x,q.wall.z,q.wall.d]]:[]),cells=[...q.cells||[],...run.map(([x,z])=>[x,z])];
  const [x1,x2]=[Math.min(...cells.map(c=>c[0])),Math.max(...cells.map(c=>c[0]))+1],[z1,z2]=[Math.min(...cells.map(c=>c[1])),Math.max(...cells.map(c=>c[1]))+1];
  ui.scene.set({f,out:false});ui.scene.frameAll({x:(x1+x2)/2,z:(z1+z2)/2,y,pitch:1.05,dist:12+Math.max(x2-x1,z2-z1)});ui.scene.grid(true);
  if(q.cells)ui.scene.zone(q.cells,f);
  for(const [x,z,d] of run)ui.scene.slab(d?x:x+.5,y+1.05,d?z+.5:z,d?.24:1,2.1,d?1:.24,'join');
  app.side();drawer()
 }
 const review=()=>{tone('more');show(0)},nextFlaw=()=>{tone('tab',1);show(ui.flaw+1)};
 const door=()=>usable(ui.skin.o)&&isDoor({o:Number(ui.skin.o.slice(1))})?Number(ui.skin.o.slice(1)):1;
 const mend=q=>repair(ui.home,ui.level,q,{door:door(),tile:Number(floorKey().slice(1))});
 function finish(at,text){
  closeReview();ui.scene.refresh('walls','floors','items');tone('barn');done();toast(text);
  if(missing().length&&at>=0)show(Math.min(at,missing().length-1))
 }
 function fixFlaw(){
  const at=ui.flaw,q=missing()[at];if(!q)return;
  if(q.kind==='stairs'){
   if(ui.home.items.length>=app.room()){tone('error');toast('Nhà đã đầy đồ. Cất bớt một món rồi đặt cầu thang nhé.');return}
   closeReview();app.setMode('deco');ui.scene.set({f:q.f-1});ui.scene.goal.y=(q.f-1)*storey;app.bar();app.pick('stairs');return
  }
  mend(q);finish(at,{gap:'Đã xây kín chỗ hở.',floor:'Đã lát đủ gạch.',door:'Đã gắn cửa.'}[q.kind])
 }
 // One repair may show the next: a room that closes may still want a floor and a door.
 function fixAll(){
  let n=0;
  for(let q;n<lotOf(ui.level).w*4&&(q=flaws(ui.home,ui.level,fine()).find(q=>q.kind!=='stairs'))&&mend(q);)n++;
  finish(0,'Đã sửa '+n+' chỗ.')
 }
 function passFlaw(){
  const at=ui.flaw,q=missing()[at];if(!q)return;
  if(mine()){const now=new Set(flaws(ui.home,ui.level).map(o=>o.id));ui.state.look.fine=[...ui.state.look.fine.filter(id=>now.has(id)),q.id];remember()}else ui.passed=[...ui.passed,q.id];
  closeReview();tone('tab',1);if(missing().length)show(at%missing().length);else drawer()
 }
 // Said once on the way out, when something was built and is not finished.
 function leaveBuild(next){
  app.putBack();closeReview();const n=ui.built&&next!=='build'?missing().length:0;ui.built=false;
  if(n)toast('Còn '+n+' chỗ xây chưa xong. Mở Xây nhà để xem.')
 }
 return {missing,closeReview,review,nextFlaw,fixFlaw,fixAll,passFlaw,leaveBuild};
}
