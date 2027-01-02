// The panel for work in the home: the shelves of the shop, the tools of the builder and the paints.
import {deeper} from './nest-fronts.js?v=9befcf8629e4';
import {items,levels,levelForFloor} from './nest-data.js?v=9befcf8629e4';
import {lotOf,storey} from './nest-rules.js?v=9befcf8629e4';
import {ladders} from './nest-ladder.js?v=9befcf8629e4';
import * as view from './nest-view.js?v=9befcf8629e4';
import {icon,money} from './nest-view.js?v=9befcf8629e4';
import {kindOf,units} from './nest-price.js?v=9befcf8629e4';

const tools=[['room','Phòng'],['deck','Sân thượng'],['join','Nối'],['wall','Tường'],['door','Cửa'],['tile','Nền'],['roof','Mái'],['ground','Đất'],['path','Lối đi'],['erase','Xóa']];
export function nestDrawer(app){
 const {ui,user,box,find,scope,mine,free,room,seen,isShelf,floorKey,gain,effects,rareNow,fill,layout}=app;
 let recent=[];
 const kit=()=>free()?tools.filter(([k])=>k!=='roof'&&k!=='ground'&&k!=='deck'&&k!=='path'):lotOf(ui.level).floors>1?tools:tools.filter(([k])=>k!=='deck');
 function drawer(){
  const el=find('.nsDrawer');if(!el||!ui.home)return;
  let html='',kind='';const list=(key,inner)=>'<div class="nsList" data-row="'+key+'">'+inner+'</div>';
  const s=seen();if(ui.tab==='thang')s.compact=true;
  if(ui.ctx.kind==='guest'||ui.mode==='walk')html='';
  else if(ui.mode==='deco'&&ui.held){kind='held';const plus=gain(),next=mine()&&levels[ui.level];html=view.inspector(ui.held,{...s,ghost:ui.ghost,shut:ui.ghost?app.shutBy(ui.held.id):null,effects:ui.ghost?effects():[],part:ui.panel,room:room()-ui.home.items.length+1,gain:plus,short:next?Math.max(0,next.need-ui.score.total-plus):-1,stock:(ui.state.own[ui.held.id]||0)-(s.placed[ui.held.id]||0),told:ui.told===ui.held.n?icon('check')+'Đã mua · còn '+money(items[ui.held.id].gems?user.gems:user.coins)+' '+units[kindOf(items[ui.held.id])]:''})}
  else if(ui.mode==='deco'){
   kind='deco:'+ui.tab;const all=view.listOf(ui.tab,{...s,job:ui.ctx.job,ask:ui.ask});
   html=view.tabRow(ui.tabs,ui.tab,'Loại đồ',rareNow()?'bau':'',mine()?view.newTabs(ui.tabs,s):[])+list(kind,ui.tab==='bau'?view.treasury(ladders(ui.state,user),ui.state):isShelf(ui.tab)||ui.tab==='xe'?view.fineShelf(all,{...s,coin:ui.coin}):all.length?view.shelf(ui.tab,all,s):'<p class="nsNote">'+(ui.tab==='kho'?'Kho đang trống. Đồ mua thêm, đồ được tặng và đồ bạn cất đi sẽ nằm ở đây.':'Chưa có món nào.')+'</p>')
  }else if(ui.mode==='build'){
   const tool=ui.tool,chosen=ui.want||{door:ui.skin.o,roof:'r'+ui.home.roof[0],ground:'g'+ui.home.ground}[tool];
   kind='build:'+tool;
   const missing=app.missing(),on=missing[ui.flaw],row=missing.length?view.flawRow(missing.length):'';
   html=(mine()&&!ui.want&&!on&&['room','roof'].includes(tool)&&!ui.samples?view.doors(ui.state):'')+(tool==='move'?'':view.toolGrid(kit(),tool,mine()&&ui.state));
   if(on)html+=view.flawPanel(on,ui.flaw,missing,ui.level);
   else if(tool==='move')html+=app.movePanel();
   else if(tool==='erase')html+=view.eraser(view.hintOf(tool,ui.mouse),ui.past.length);
   else if(tool==='room'||tool==='tile'){
    const floor=floorKey();
    const f=ui.scene.view.f,tip=f&&tool==='room'?'Kéo trên sàn T'+f+' để vẽ phòng T'+(f+1)+'.':view.hintOf(tool,ui.mouse);
    html+=view.floorPicker(floor,ui.samples,row||'<p>'+tip+'</p>',ui.follow);
    if(ui.samples)html+=list(kind,view.followRow(ui.follow)+view.swatches('f',{...s,left:app.left,chosen:ui.follow?'':floor,owned:true}))
   }else if(tool==='path')html+=app.pathPanel(inner=>list(kind,inner));
   else if(tool==='deck'){
    const f=ui.scene.view.f;
    html+='<p class="nsBuildTip">'+(f?'Kéo trên nóc T'+f+' để lát sân thượng.':'Bấm nút T1 bên trái để lên tầng trên trước.')+'</p>'+view.railRow(ui.home.rail)+(row&&'<div class="nsMissing">'+row+'</div>')
   }else if(tool==='wall'){
    const pane=view.wallPicker(ui.wallKey||'w0',{...s,left:app.left});
    html+=list(kind,pane.choices)+pane.bar+(row&&'<div class="nsMissing">'+row+'</div>')
   }
   else if(tool==='join')html+='<p class="nsBuildTip">'+view.hintOf(tool,ui.mouse)+'</p>'+(row&&'<div class="nsMissing">'+row+'</div>');
   else{
    const options={...s,chosen,left:app.left};
    const choices=tool==='door'?view.parts('o',options):tool==='roof'?view.roofRow(ui.home.roof[1])+view.parts('r',options):view.swatches('g',options);
    const buy=view.buyBar(ui.state,chosen,user,free(),ui.trial,app.short(chosen));
    html+=list(kind,(tool==='door'&&!buy?'<p class="nsNote">'+view.hintOf(tool,ui.mouse)+'</p>':'')+choices)+buy
   }
  }else if(ui.mode==='paint'){
   const k=ui.tab==='f'?'f':'w';kind='paint:'+k;
   html=view.paintTabs(k,scope[k],mine()&&ui.state)+list(kind,view.swatches(k,{...s,left:app.left,chosen:ui.skin[k]}))+view.buyBar(ui.state,ui.skin[k],user,free(),ui.trial,app.short(ui.skin[k]))
  }
  el.hidden=!html;fill(el,html);box.dataset.open=kind.split(':')[0];layout()
 }
 // Keep the staircase tab visible on a phone once the house has an upper floor.
 const shelve=()=>{
  const tabs=view.tabsOf(ui.ctx.kind,ui.ctx.job,recent);
  if(mine()&&ui.level>=levelForFloor(1))tabs.splice(1,0,...tabs.splice(tabs.findIndex(([k])=>k==='thang'),1));
  ui.tabs=tabs
 };
 function openTab(k){ui.tab=k;ui.ask='';if(!['kho','bau','can'].includes(k)&&!(isShelf(k)&&mine()))recent=[k,...recent.filter(q=>q!==k)].slice(0,2)}
 // Look at the room the player has actually furnished. Never change floors
 // or move a piece to make the category match.
 function visitShelf(tab){
  const scene=ui.scene,{f}=scene.view,area=scene.rooms(f),g=scene.goal;
  if(['kho','bau','can'].includes(tab))return;
  // Whoever decorates the terraces in front of the gate stays there while choosing.
  if(!f&&tab!=='xe'&&deeper(lotOf(ui.level))&&g.z>lotOf(ui.level).d/2+.8){scene.set({out:false});return}
  const outdoor=['canh','ho','xe','vuon'].includes(tab),match=ui.home.items.filter(it=>it.f===f&&
   view.onShelf(tab,it.id));
  const distance=it=>Math.hypot(it.x-g.x,it.z-g.z);
  let spot=match.sort((a,b)=>distance(a)-distance(b))[0];
  if(!spot&&outdoor&&!f){
   const lot=lotOf(ui.level);
   spot={x:0,z:lot.d*.31};
   while(spot.z<lot.d/2-1&&area.at(spot.x,spot.z)?.inside)spot.z++
  }
  if(!spot){
   const room=area.list.filter(r=>r.inside).sort((a,b)=>b.cells.length-a.cells.length)[0];
   if(!room)return;
   const cells=room.cells,mid=i=>cells.reduce((n,c)=>n+c[i]+.5,0)/cells.length;
   const x=mid(0),z=mid(1),d=c=>Math.hypot(c[0]+.5-x,c[1]+.5-z);
   const [a,b]=cells.reduce((m,c)=>d(c)<d(m)?c:m);spot={x:a+.5,z:b+.5}
  }
  scene.set({out:false});
  scene.frameAll({x:spot.x,z:spot.z,y:f*storey+.65,pitch:.88,dist:outdoor?14:11})
 }
 return {kit,drawer,shelve,openTab,visitShelf};
}
