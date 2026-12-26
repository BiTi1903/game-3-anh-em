// The panel for work in the home: the shelves of the shop, the tools of the builder and the paints.
import {items,levels} from './nest-data.js?v=390bff94b0d8';
import {ladders} from './nest-ladder.js?v=390bff94b0d8';
import * as view from './nest-view.js?v=390bff94b0d8';
import {icon,money} from './nest-view.js?v=390bff94b0d8';
import {demoOf} from './nest-acts.js?v=390bff94b0d8';
import {kindOf,units} from './nest-price.js?v=390bff94b0d8';

const tools=[['room','Phòng'],['wall','Tường'],['door','Cửa'],['tile','Nền'],['erase','Xóa'],['roof','Mái'],['ground','Đất']];
export function nestDrawer(app){
 const {ui,user,box,find,scope,mine,free,room,seen,loose,isShelf,floorKey,gain,effects,rareNow,fill,layout}=app;
 let recent=[];
 const kit=()=>free()?tools.slice(0,5):tools;
 function drawer(){
  const el=find('.nsDrawer');if(!el||!ui.home)return;
  let html='',kind='';const list=(key,inner)=>'<div class="nsList" data-row="'+key+'">'+inner+'</div>';
  const s=seen();
  if(ui.ctx.kind==='guest'||ui.mode==='walk')html='';
  else if(ui.mode==='deco'&&ui.held){kind='held';const plus=gain(),next=mine()&&levels[ui.level];html=view.inspector(ui.held,{...s,ghost:ui.ghost,shut:ui.ghost?app.shutBy(ui.held.id):null,effects:ui.ghost?effects():[],demo:ui.ghost?demoOf(ui.held.id):'',showing:!!ui.demo,part:ui.panel,knob:ui.knob,room:room()-ui.home.items.length+1,gain:plus,short:next?Math.max(0,next.need-ui.score.total-plus):-1,stock:(ui.state.own[ui.held.id]||0)-(s.placed[ui.held.id]||0),told:ui.told===ui.held.n?icon('check')+'Đã mua · còn '+money(items[ui.held.id].gems?user.gems:user.coins)+' '+units[kindOf(items[ui.held.id])]:'',loose:loose()})}
  else if(ui.mode==='deco'){
   kind='deco:'+ui.tab;const all=view.listOf(ui.tab,{...s,job:ui.ctx.job,ask:ui.ask});
   html=view.tabRow(ui.tabs,ui.tab,'Loại đồ',rareNow()?'bau':'')+list(kind,ui.tab==='bau'?view.treasury(ladders(ui.state,user)):isShelf(ui.tab)?view.fineShelf(all,{...s,coin:ui.coin}):all.length?'<div class="nsCards">'+all.map(id=>view.card(id,s)).join('')+'</div>':'<p class="nsNote">'+(ui.tab==='kho'?'Kho đang trống. Đồ mua thêm, đồ được tặng và đồ bạn cất đi sẽ nằm ở đây.':'Chưa có món nào.')+'</p>')
  }else if(ui.mode==='build'){
   kind='build:'+ui.tool;const key={door:ui.skin.o,roof:'r'+ui.home.roof[0],ground:'g'+ui.home.ground,}[ui.tool]||'',chosen=ui.want||key,say='<p class="nsNote">'+view.hintOf(ui.tool,ui.mouse)+'</p>';
   html=view.toolGrid(kit(),ui.tool)+(ui.tool==='erase'?view.eraser(view.hintOf(ui.tool,ui.mouse),ui.past.length):list(kind,say+
    (ui.tool==='door'?view.parts('o',{...s,chosen}):ui.tool==='roof'?view.roofRow(ui.home.roof[1])+view.parts('r',{...s,chosen}):ui.tool==='ground'?view.swatches('g',{...s,chosen}):
     ui.tool==='wall'?'':view.swatches('f',{...s,chosen:floorKey(),owned:true}))))+
    (['door','roof','ground'].includes(ui.tool)?view.buyBar(ui.state,chosen,user,free(),ui.trial):'')
  }else if(ui.mode==='paint'){
   const k=ui.tab==='f'?'f':'w';kind='paint:'+k;
   html=view.paintTabs(k,scope[k])+list(kind,view.swatches(k,{...s,chosen:ui.skin[k]}))+view.buyBar(ui.state,ui.skin[k],user,free(),ui.trial)
  }
  el.hidden=!html;fill(el,html);box.dataset.open=kind.split(':')[0];layout()
 }
 // The shelves of the shop, with the last two used right behind Kho báu.
 const shelve=()=>{ui.tabs=view.tabsOf(ui.ctx.kind,ui.ctx.job,recent)};
 function openTab(k){ui.tab=k;ui.ask='';if(!['kho','bau','can'].includes(k)&&!(isShelf(k)&&mine()))recent=[k,...recent.filter(q=>q!==k)].slice(0,2)}
 return {kit,drawer,shelve,openTab};
}
