// Lessons. nest-guide.js leads the player by the hand. It asks what they are doing and
// has the right part of the home opened.
import {items} from './nest-data.js?v=585445aeb814';
import {placed,storey} from './nest-rules.js?v=585445aeb814';
import {judge} from './nest-orders.js?v=585445aeb814';

export function nestLessons(app){
 const {ui,user,save,tone,box,find,free,spots,side,drawer,openTab}=app;
 // nest-guide.js leads the player by the hand. It asks what they are doing and
 // has the right part of the home opened.
 const doing=()=>({mode:ui.mode,sheet:ui.sheetName,held:!!ui.held,ghost:ui.ghost,drags:ui.drags,asked:ui.asked,cams:ui.cams,mouse:ui.mouse,trial:!!ui.trial,placed:ui.home.items.length,changes:ui.past.length,using:!!ui.scene.hero?.rest||!!ui.outing.on(),lack:free()&&!judge(ui.ctx.job,ui.home).done,talk:!!find('.nsTalk button'),
  // The cheapest thing in the open list that stands on the floor: it is easy to move and to keep.
  card:ui.mode==='deco'&&!ui.held&&[...box.querySelectorAll('.nsCards [data-item]')].filter(e=>items[e.dataset.item].kind==='f'&&!items[e.dataset.item].gems&&!items[e.dataset.item].free&&items[e.dataset.item].level<=ui.level&&!stockOf(e.dataset.item)).map(e=>e.dataset.item).sort((a,b)=>items[a].price-items[b].price).map(id=>'[data-item="'+id+'"]')[0]||'.nsDrawer',
  x:ui.scene.hero?.x||0,z:ui.scene.hero?.z||0,yaw:ui.scene.goal.yaw,pitch:ui.scene.goal.pitch,dist:ui.scene.goal.dist,gx:ui.scene.goal.x,gz:ui.scene.goal.z,behind:ui.scene.chase,cam:ui.scene.cam});
 const stockOf=id=>(ui.state.own[id]||0)-(placed(ui.home)[id]||0);
 function goTo(place){
  if(!place)return;
  if(place!=='orders'||ui.sheetName!=='orders')app.shut();
  if(place==='room')return;
  if(place==='orders'){app.drop();if(!ui.sheetName)app.openSheet('orders');return}
  const to=['shelf','shop'].includes(place)?'deco':place;if(place!=='deco')app.drop();
  if(ui.mode!==to)app.setMode(to);
  if(place==='shop'||place==='shelf'&&ui.tab==='bau'){openTab('khach');spots.delete('deco:khach');drawer()}
 }
 // Where the hand of a lesson points: a free spot to walk to, something to sit
 // on, to light or to lift, or the piece in hand. `anew` looks for another one.
 let mark=null;
 function pointAt(what,anew){
  if(ui.held)return ui.scene.screen(ui.held.x,ui.held.f*storey+ui.held.y+.3,ui.held.z);
  const h=ui.scene.hero,f=ui.scene.view.f;if(what==='drag'||!h&&what!=='lift')return null;
  const view3=find('.nsView').getBoundingClientRect(),panel=find('.nsDrawer'),side3=!panel.hidden&&panel.getBoundingClientRect(),beside=side3&&side3.left>view3.left+view3.width*.4,wall={x:beside?side3.left:Infinity,y:side3&&!beside?side3.top:Infinity},clear=(x,y,z,it)=>{const p=ui.scene.screen(x,y,z),q=ui.scene.itemAt(p.x,p.y,o=>items[o.id].kind!=='r');return p.front&&p.x>view3.left+60&&p.x<Math.min(view3.right,wall.x)-60&&p.y>view3.top+110&&p.y<Math.min(view3.bottom-190,wall.y-20)&&(it?q===it:!q)};
  if(anew){
   mark=null;const near=[];
   if(what==='walk')for(const far of [2,1.4,3])for(let k=0;k<8;k++){const a=ui.scene.goal.yaw+k*2.4,q=ui.scene.ways().reach(f,h.x+Math.sin(a)*far,h.z+Math.cos(a)*far);if(q&&Math.hypot(q.x-h.x,q.z-h.z)>1.1)near.push({x:q.x,y:f*storey,z:q.z})}
   else if(what==='lift')for(const it of ui.home.items.filter(o=>o.f===f&&items[o.id].kind==='f').sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)))near.push({it,x:it.x,y:f*storey+it.y+items[it.id].h*.6*it.s/100,z:it.z});
   else for(const it of ui.home.items.filter(o=>o.f===f&&(items[o.id].seat||items[o.id].lie||items[o.id].lamp)).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z)))near.push({it,x:it.x,y:f*storey+it.y+(items[it.id].seat||items[it.id].h*.8)*it.s/100,z:it.z});
   mark=near.find(q=>clear(q.x,q.y,q.z,q.it))||null
  }
  return mark&&ui.scene.screen(mark.x,mark.y,mark.z)
 }
 // Keep the same clock and weather across all tools in the home.
 const easy=()=>{ui.scene.calm(ui.ctx.kind==='job'||ui.guide.on==='home');app.skyline()};
 const teach=chapter=>{if(!ui.state.guide.includes(chapter)){ui.guide.start(chapter);easy();side()}};
 function taught(chapter){
  easy();side();tone('bloomWin');if(!ui.state.guide.includes(chapter)){ui.state.guide.push(chapter);user.nest=ui.state;save()}
  if(chapter==='home')app.nextDoor()
 }
 return {doing,goTo,pointAt,easy,teach,taught};
}
