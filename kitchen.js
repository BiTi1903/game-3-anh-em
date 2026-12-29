import {photoLink} from './photo-export.js?v=66e2159e4019';
import {kitchenActions,actionDuration} from './kitchen-actions.js?v=66e2159e4019';
import {reservation,kitchenLink} from './kitchen-link.js?v=66e2159e4019';
import {ic,wayOut} from './art.js?v=66e2159e4019';
import {kickButton,sure} from './kick.js?v=66e2159e4019';
import {stock,counters,rackKeys as stockKeys,rackStock,ingredient,vessels,specials,stepParts,judge,pizzaStatus,addShelves,center,facing,defaultLayout,furniture,carried,operate,startRoom,drinks} from './pantry.js?v=66e2159e4019';
import {applyDish} from './dish-reward.js?v=66e2159e4019';
import {money} from './format.js?v=66e2159e4019';

// The last argument is true for the choice that is on, or 'go' for the main button of a window.
const btn=(key,name,v='',active=false)=>'<button type="button" data-pan="'+key+'" data-value="'+v+'" class="'+(active===true?'on':active||'')+'">'+name+'</button>';
const isLiquid=k=>drinks.includes(k);
const portion=p=>ingredient[p.id]+' · '+p.amount+(isLiquid(p.id)?' ml':' g');
const title=o=>o?.kind==='part'?portion(o.parts[0]):o?.kind==='spill'?'Vết đổ':o?.kind==='cup'?'Ly '+o.parts.reduce((n,p)=>n+p.amount,0)+'/'+o.size+' ml':o?vessels[o.kind][0]+' '+o.size+' cm':'';
const chips=o=>o.parts.map(portion).join(' · ');
const image=n=>'<canvas class="sample3" data-meal="'+n+'" width="172" height="150"></canvas>';
const recentKey='anh3.d1.lastkitchen';
const stored=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const persist=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));return true}catch{return false}};
const palette=[0x42bcb2,0xff82a2,0x793fa6,0xffb448,0x427be5,0xffeed2,0x874224];

export function bootKitchen({cloud,earn,offline,copy,inviteOnline,request,user,save,toast,panel,close,tone,chime,onBack,esc}){
 const root=document.querySelector('#kitchen'),modal=document.querySelector('#modal');
 const $=q=>root.querySelector(q),m=q=>modal.querySelector(q);
 user.served??=[0,0,0,0];
 let mode='free',view=null,state,code='',me=0,host=-1,players=[],rev,delta=0,visible=false,timer,busy=false,loading=false,epoch=0;
 let wished=null,rackOnly=false,pin=-1,step=0,reached=-1,tab=0,kind='cup',style=0,color=palette[0],size=500,draft,selected,tool='',latest,aimed,aimTag='',paint,art,heldStart=0;
 const icons={tea:'🥛',sweet:'🍓',cold:'🧊',dairy:'🧀',savory:'🥬',oven:'🔥',cake:'🍰',bench:'🗄️',bar:'🧋',bakery:'🧁',dough:'🍕',serve:'🛎️',table:'🍽️',plant:'🪴',seat:'🪑','.':'✕'};
 let zoomGrid=false;
 const undo=[];
 function remember(){
  if(undo.length===20)undo.shift();
  undo.push(draft.slice())
 }
 const queue=[],clock=()=>Date.now()+delta;
 let pose,pendingPose,pouringPointer,pourItem,link,visit,urgent=false;
 const read=()=>({state,me,players,now:clock(),pose});
 const held=()=>carried(state,me);
 function cooking(){
  const dish=held();
  return dish&&Object.hasOwn(vessels,dish.kind)?dish:null
 }
 const remaining=(dish,key)=>Math.max(0,(specials[pin]?.[4]?.[key]||0)-(dish?.parts||[]).reduce((q,p)=>q+(p.id===key?p.amount:0),0));
 const msg=t=>{const e=$('.info3');if(e){e.textContent=t;e.hidden=false;clearTimeout(e.timer);e.timer=setTimeout(()=>e.hidden=true,2900)}};
 function show(name,html,wide=true){
  panel(name,'<section class="pan3">'+html+'</section>','pantry',wide);
  const footer=m('.pan3>:last-child:is(.panTabs,[data-pan=make])');
  if(footer?.querySelector('[data-pan=arrange],[data-pan=pin],[data-pan=get],[data-pan=add],[data-pan=finish]')||footer?.matches('[data-pan=make]')){
   footer.classList.add('panFooter');
   modal.classList.add('panSheet')
  }
  if(paint)for(const el of modal.querySelectorAll('[data-meal]'))paint(el,+el.dataset.meal)
 }
 // `wish`: what a mission asks for. Without one the last wish stays.
 function menu(invite='',wish){
  if(wish!==undefined){wished=wish;if(wish?.mode)mode=wish.mode}
  const recent=offline?stored(recentKey):user.lastKitchen;
  show('Bếp Đảo Bí Ẩn','<div class="chooseShop">'+btn('mode','<b>Làm tự do</b><small>Thử công thức</small>','free',mode==='free')+btn('mode','<b>Mở quán</b><small>Đón khách, thu vàng</small>','serve',mode==='serve')+'</div>'+
   btn('create','Vào bếp','','go')+
   '<div class="joinPan"><input aria-label="Mã bếp" placeholder="Nhập mã bếp" maxlength="6" id="panCode" value="'+esc(invite)+'">'+btn('join','Vào phòng')+'</div>'+
   (/^B[A-Z0-9]{5}$/.test(recent)?btn('resume','Mở lại bếp '+recent,recent):'')+
   (wished?'<p class="panNote">'+(wished.mode?'Nhiệm vụ này cần khách, nên đã chọn sẵn Mở quán.':'Vào bếp là có sẵn công thức '+specials[wished.recipe][0]+'.')+'</p>':'')+
   '<p class="panNote">'+(offline?'Chỉ lưu trên máy':'Vào bếp rồi gửi mã cho bạn để nấu chung, tối đa 4 người')+'</p>',false);
  m('#panCode').onkeydown=e=>{if(e.key==='Enter')m('[data-pan=join]').click()}
 }
 function schedule(ms){clearTimeout(timer);if(visible&&!offline)timer=setTimeout(sync,ms)}
 function receive(r){
  if(r.state)state=r.state;code=r.code;rev=r.rev;me=r.me;host=r.host;players=r.players;delta=r.now-Date.now();
  if(m('.code3'))m('.code3').textContent=code+' · '+players.length+'/4';
  drawGuests()
 }
 async function enter(key,reserved){
  if(loading)return;
  if(key&&!/^B[A-Z0-9]{5}$/.test(key)){toast('Nhập mã bếp gồm 6 ký tự, bắt đầu bằng B.');return}
  loading=true;const id=++epoch,accept=reservation(modal,request);
  try{
   const lib=await import('./restaurant.js?v=66e2159e4019');
   if(!accept(reserved)||id!==epoch)return;
   const r=offline?null:reserved||await request({action:key?'join':'create',code:key,mode});
   if(!accept(r)||id!==epoch)return;
   if(offline){
    code=key||'B'+Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
    state=key?stored('anh3.d1.kitchen.'+key):startRoom(mode,Date.now());
    if(!state){toast('Chưa có mã bếp này trên máy.');return}
    players=[{id:0,hero:user.hero,name:user.name,look:user.look}];me=0;delta=0;
    persist('anh3.d1.kitchen.'+code,state);persist(recentKey,code)
   }else{visit=r.visit;receive(r);user.lastKitchen=code;save()}
   pose=pendingPose=null;
   rackOnly=false;tool='';pin=-1;mode=state.mode;aimTag='';tab=0;kind='cup';size=500;style=0;
   close();visible=true;root.hidden=false;document.querySelector('#lobby').hidden=true;
   root.innerHTML='<canvas class="panorama" aria-label="Bếp 3D"></canvas><div class="people3"></div>'+
    '<div class="panTop">'+btn('back',wayOut('Về sảnh'))+btn('book','Sổ món')+btn('help','Gợi ý')+btn('more','Thêm')+'</div>'+
    '<div class="panOrders"></div><div class="panTip" hidden></div><div class="pad3d"><i></i></div><div class="panDot"></div><span class="aimName" hidden></span><output class="info3" hidden></output>'+
    '<output class="purse3" aria-label="Vàng"></output><div class="carry3"></div><div class="panKeys"></div><div class="panBar">'+btn('base','Ly & bánh')+btn('stock','Nguyên liệu')+btn('tools','Dụng cụ')+'</div>';
   for(const [key,label] of Object.entries({back:'Về sảnh',help:'Gợi ý và thoát kẹt'})){
    const b=$('.panTop [data-pan='+key+']');b.title=label;b.setAttribute('aria-label',label)
   }
   root.className=mode==='serve'?'serving3':'';
   paint=lib.paintMeal;art=lib;
   view=lib.restaurant({root,user,read,aim,tap,head,blocked:()=>msg('Vướng quầy? Bấm Gợi ý → Về lối đi. Món trên tay vẫn được giữ.'),
    ready:()=>msg(key?'Đã vào bếp '+code:mode==='serve'?'Chạm đơn để xem cách làm · Tự chọn cách nấu':'Kéo để nhìn · Chạm để lấy hoặc đặt đồ'),
    failed:e=>{console.error(e);if(visible)back();toast('Chưa mở được bếp. Hãy thử lại.')}});
   busy=false;urgent=false;queue.length=0;
   if(!offline)link=kitchenLink({code,me,visit,position:()=>view.at,
    refresh(){if(visible){if(busy)urgent=true;else schedule(90)}},
    move(id,[x,z,yaw]){
     const guest=players.find(p=>p.id===id);
     if(guest&&id!==me)Object.assign(guest,{x,z,yaw})
    }
   });
   schedule(200);orders();
   if(wished?.recipe>=0){pin=wished.recipe;step=0;reached=-1;tip()}wished=null;
   msg('Đang mở bếp…');
  }catch(e){console.error(e);if(visible)back();toast(e.status?e.message:'Chưa mở được bếp. Hãy thử lại.')}
  finally{loading=false}
 }
 // The host sees who else is in the kitchen, and the list follows who comes and goes.
 function drawGuests(){
  const list=m('.roomGuests');if(!list)return;
  const rows=host!==me?'':players.filter(p=>p.id!==me).map(p=>
   '<div><span>'+esc(p.name)+'</span>'+kickButton('data-pan="kick" data-value="'+p.id+'"',esc(p.name))+'</div>').join('');
  if(rows!==list.dataset.rows)list.innerHTML=list.dataset.rows=rows
 }
 async function kick(b){
  const guest=players.find(p=>p.id===+b.dataset.value),id=epoch;
  if(!guest||!sure(b))return;
  try{
   const r=await request({action:'kick',code,visit,rev,at:view.at,seat:guest.id,who:guest.name});
   if(id!==epoch)return;
   receive(r);link.changed();toast('Đã mời '+guest.name+' ra.')
  }catch(e){if(id===epoch)toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
 }
 function hide(){
  if(!visible)return;
  visible=false;clearTimeout(timer);link?.stop();link=null;
  if(!offline)request({action:'leave',code,visit}).catch(()=>{});
  else{
   const obj=held();if(obj)Object.assign(obj,{by:null,x:view?.at.x||0,z:view?.at.z||0});
   persist('anh3.d1.kitchen.'+code,state)
  }
  epoch++;view?.stop();view=null;root.hidden=true;root.replaceChildren();heldStart=0
 }
 function back(){
  if(queue.length){
   schedule(0);
   show('Đang lưu bếp','<p>Còn '+queue.length+' thao tác chưa xác nhận. Nếu rời ngay, một số thay đổi có thể chưa được lưu.</p>'+btn('retrySave','Thử lại','','go')+btn('discard','Rời bếp ngay'));
   return
  }
  hide();onBack()
 }
 async function sync(){
  if(!visible||busy||offline)return;
  busy=true;const id=epoch,entry=queue[0];let delay=link.delay(players.length);urgent=false;
  try{
   if(entry?.cmd.type==='collect'&&entry.profileRev==null){
    entry.profileRev=await cloud.beforePayment();
    if(id!==epoch)return;
   }
   const gesture=pendingPose;
   const r=await request({action:'sync',code,visit,rev,at:view.at,pose:gesture&&clock()-gesture.at<actionDuration?gesture.kind:undefined,...entry});
   if(gesture===pendingPose)pendingPose=null;
   if(id!==epoch)return;
   if(r.paidRev)cloud.confirmPayment(r.paidRev);
   if(!r.receiptOnly){
    const changed=rev!==r.rev||gesture;
    receive(r);link.reapply(players);delay=link.delay(players.length);
    if(changed&&(entry||gesture))link.changed()
   }
   if(entry){queue.shift();soundFor(entry.cmd);reward(r.result)}
   if(r.receiptOnly){hide();onBack();toast('Đã nhận thưởng. Mở lại bếp để tiếp tục.');return}
   orders();
   if(!queue.length&&m('[data-pan=discard]')){close();back()}
  }catch(e){
   if(id!==epoch)return;
   if([401,403,404,412].includes(e.status)){hide();onBack();toast(e.message);return}
   if(e.status===400&&entry){queue.shift();tone('error');msg(e.message)}
   else{msg('Đang kết nối lại…');delay=1400}
  }finally{if(id===epoch){busy=false;schedule((queue.length||pendingPose||urgent)&&delay!==1400?10:delay)}}
 }
 function soundFor(cmd){
  if(cmd.type!=='collect')tone('pan:'+cmd.type);
  const cursor=$('.panDot');
  if(cursor&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   cursor.animate([{boxShadow:'0 0 0 2px #fff'},{boxShadow:'0 0 0 13px #76ffe000'}],{duration:330});
  const feedback={place:'Đã đặt món',take:'Đã cầm món',pour:'Đã rót',discard:'Đã dọn',serve:'Đã phục vụ'};
  if(feedback[cmd.type])msg(feedback[cmd.type])
 }
 function send(cmd){
  if(!visible)return;
  if(!offline){
   if(queue.length>=3){msg('Đang lưu thao tác…');return}
   queue.push({cmd,nonce:crypto.randomUUID()});schedule(0);return
  }
  const next=JSON.parse(JSON.stringify(state)),result=operate(next,me,cmd,clock());
  if(result.error){tone('error');msg(result.error);return}
  soundFor(cmd);state=next;
  if(!persist('anh3.d1.kitchen.'+code,state))toast('Bộ nhớ máy đã đầy.');
  reward(result);orders()
 }
 let serveStreak=0;
 function reward(result){
  if(!result)return;
  if(result.note)msg(result.note);
  const dish=result.finished;if(!dish)return;
  const earned=applyDish(user,result,result.streakBefore??serveStreak);
  const {stars,totalCoins,bonus,tasks}=earned;
  serveStreak=earned.serveStreak;
  if(totalCoins)chime();
  earn(tasks);
  save();msg(stars?'★ '+stars+'/5 · '+result.note+' · +'+totalCoins+' vàng'+(bonus?' (🔥 Chuỗi x'+serveStreak+' +'+bonus+')':''):'Đã lưu công thức vào Sổ món.')
 }
 function head(n,t,el,status){
  if(!el){
   el=document.createElement('button');el.dataset.pan='guest';$('.people3').append(el);return el
  }
  el.dataset.value=t.i;
  el.innerHTML=status==='waiting'?image(t.order)+'<b>Bàn '+(n+1)+'</b>':status==='eating'?'Đang ăn…':'★ '+t.rating.stars+' <b>+'+t.rating.coins+' vàng</b>';
  if(status==='waiting')paint(el.querySelector('canvas'),t.order)
 }
 function orders(now=clock()){
  if(mode!=='serve')return;
  const el=$('.panOrders');
  const key=state.tables.map(t=>[t.i,t.order,t.rating?now>=t.until?2:1:0,t.arrive<=now]).join();
  if(key===el.dataset.key)return;
  el.dataset.key=key;
  el.innerHTML=state.tables.map((t,n)=>t.arrive>now?'':btn('guest','<b>'+(n+1)+'</b>'+(t.rating?now<t.until?'…':ic('coin')+' Thu':image(t.order)),t.i)).join('');
  for(const c of el.querySelectorAll('canvas'))paint(c,+c.dataset.meal)
 }
 function guest(i){
  const t=state.tables.find(t=>t.i===i);if(!t)return;
  const near=Math.hypot(center(i).x-view.at.x,center(i).z-view.at.z)<2.7;
  if(t.rating){
   if(clock()<t.until){msg('Khách đang ăn…');return}
   if(near)send({type:'collect',i});else msg('Lại gần bàn để nhận '+t.rating.coins+' vàng và xem đánh giá.');
   return
  }
  const dish=held();
  if(dish&&vessels[dish.kind]){
   if(!near){msg('Lại gần bàn '+(state.tables.indexOf(t)+1)+' để giao món.');return}
   const check=judge(dish,t.order);
   if(!check.coins){
    show('Kiểm tra món','<p>'+esc(check.note)+'</p><div class="panTabs">'+btn('ok','Làm tiếp','','go')+btn('serveAnyway','Vẫn giao',i)+'</div>',false);return
   }
   send({type:'serve',i});return
  }
  recipe(t.order,'Bàn '+(state.tables.indexOf(t)+1)+' · ')
 }
 function aim(p,h,now){
  aimed=p;
  if(mode==='serve'&&Math.floor(now/500)!==latest){latest=Math.floor(now/500);orders(now)}
  const o=p?.obj,key=[h?.id,h?.parts[0]?.amount,h?.parts.length,o?.id,o?.parts.length,p?.k,p?.i,h?.baked,queue.length,user.coins].join();
  if(aimTag===key)return;aimTag=key;
  const liquid=h?.kind==='part'&&isLiquid(h.parts[0].id);
  $('.carry3').textContent=[queue.length?'Đang lưu':'',h?title(h):o?title(o):''].filter(Boolean).join(' · ');
  if(mode==='serve')$('.purse3').innerHTML=ic('coin')+money(user.coins);
  $('.panBar [data-pan=tools]').hidden=!(h||o)||!vessels[(h||o).kind];
  $('.panBar [data-pan=base]').hidden=!!h;
  const service=p?.k==='table'&&mode==='serve'&&!o&&(!h||vessels[h.kind]);
  const take=!o&&stockKeys.includes(p?.k)&&h?.kind!=='part'?'Lấy đồ':h?.kind==='pizza'&&p?.k==='oven'?'Nướng':service?h?'Giao món':'Bàn':h?liquid?'Rót':h.kind==='part'?h.parts[0].id==='icing'?'Bắt kem':'Rải':'Đặt':o?o.kind==='spill'?'Lau':'Cầm':p?.k==='table'?'Bàn':counters[p?.k]?furniture[p.k]:'Chọn';
  const label=$('.aimName');
  label.textContent=o?title(o):furniture[p?.k]||'';
  // The button already says it when both would read the same.
  label.hidden=!label.textContent||label.textContent===take;
  follow(h||o);
  $('.panKeys').innerHTML=(liquid?btn('place','Đặt chai'):'')+(h?btn('trash','Bỏ'):'')+btn(liquid?'pour':'use',take,'',true)
 }
 function apply(p,amount){
  if(!p){msg('Nhìn xuống mặt bàn hoặc sàn.');return}
  const h=held();
  if(!h)return;
  send({type:h.kind==='part'?'apply':'place',id:p.id,x:p.x,z:p.z,amount})
 }
 function tap(p){
  if(!p){msg('Nhìn xuống mặt kệ trống hoặc tiến gần hơn. Bấm Gợi ý nếu bị kẹt.');return}
  const h=held();
  if(p.k==='table'&&mode==='serve'&&!p.obj&&(!h||vessels[h.kind])){guest(p.i);return}
  if(!p.obj&&stockKeys.includes(p.k)&&h?.kind!=='part'){
   if(queue.length){msg('Đang lưu món…');return}
   rackOnly=true;tool='';tab=stockKeys.indexOf(p.k);pantry();return
  }
  if(h?.kind==='pizza'&&p.k==='oven'){tools();return}
  if(h){apply(p);return}
  if(p.obj){send({type:'take',id:p.id});return}
  if(Object.hasOwn(counters,p.k)){
   selectBase(counters[p.k]);return
  }
  if(p.k==='oven'){tools();return}
  if(p.k==='bench'||p.k==='serve')base();else msg('Chọn Ly & bánh hoặc Nguyên liệu để bắt đầu.')
 }
 function selectBase(next){
  kind=next;size=kind==='cup'?500:kind==='cake'?22:30;style=0;base()
 }
 function base(){
  if(held()){msg('Chạm mặt bàn để đặt đồ trước.');return}
  const cup=kind==='cup',label=vessels[kind];
  show('Chọn ly hoặc cốt bánh','<div class="panTabs">'+Object.keys(vessels).map(k=>btn('vessel',vessels[k][0],k,k===kind)).join('')+'</div><div class="customDish"><canvas width="300" height="250"></canvas><div><h3>'+label[style+1]+'</h3><div class="panTabs">'+label.slice(1).map((n,i)=>btn('style',n,i,i===style)).join('')+'</div><label>Kích cỡ · <output>'+size+(cup?' ml':' cm')+'</output><input type="range" id="sizePan" min="'+(cup?350:18)+'" max="'+(cup?900:42)+'" step="'+(cup?25:1)+'" value="'+size+'"></label>'+(kind==='pizza'?'<p>Đế từ bột đã ủ. Có thể thêm sốt, rắc nhân hoặc nướng trước.</p>':'<div class="dyes3">'+palette.map(c=>btn('color','<i style="background:#'+c.toString(16)+'"></i>',c,c===color)).join('')+'</div>')+'</div></div>'+btn('make','Cầm '+label[0].toLowerCase(),'','go'));
  const draw=()=>art.preview(m('.customDish canvas'),{kind,size,style,color,parts:[],baked:0});
  m('#sizePan').oninput=e=>{size=+e.target.value;m('.customDish output').textContent=size+(cup?' ml':' cm');draw()};draw()
 }
 function pantry(){
  const dish=cooking();
  if(held()&&!dish){msg('Đặt đồ hoặc rót hết trước khi lấy thêm.');return}
  if(dish?.lid){msg('Vào Dụng cụ để mở nắp ly trước.');return}
  const all=rackStock(tab,user.stockOrder);
  const needed=pin>=0&&dish?.kind===specials[pin][1]?Object.keys(specials[pin][4]).filter(k=>(!rackOnly||all.includes(k))&&remaining(dish,k)>0):[];
  const quick=needed.length?'<div class="panTabs quickParts">'+needed.map(k=>btn('quick',ingredient[k]+' · '+remaining(dish,k)+(isLiquid(k)?' ml':' g'),k,true)).join('')+'</div>':'';
  const tabs=rackOnly?'':'<div class="panTabs pantryTabs">'+stock.map(([n],i)=>btn('tab',n,i,tab===i)).join('')+'</div>';
  show(rackOnly?'Kệ '+stock[tab][0]:'Kệ nguyên liệu',quick+tabs+
   '<div class="shelf3 bins3">'+all.map(k=>btn('portion','<canvas width="120" height="96"></canvas><span>'+ingredient[k]+'</span>',k)).join('')+'</div>'+btn('sort','Đổi vị trí trên kệ'));
  for(const node of modal.querySelectorAll('[data-pan=portion]'))art.paintStock(node.querySelector('canvas'),node.dataset.value);
  if(tool==='sort')m('[data-pan=sort]').textContent='Chọn 2 ô để đổi · Xong'
 }
 function quantity(key){
  const dish=cooking(),wet=isLiquid(key),unit=wet?' ml':' g',max=wet?900:120,n=remaining(dish,key);
  const value=n||(wet?100:20);
  show(ingredient[key],'<div class="customDish"><canvas width="300" height="250"></canvas><div><label>Lượng lấy · <output>'+value+unit+'</output><input id="qty3" type="range" min="1" max="'+max+'" value="'+value+'"></label><div class="panTabs">'+(wet?[5,15,30,50,100,150,200,300]:[5,10,20,30,50,60,80,100]).map(i=>btn('preset',i+unit,i)).join('')+'</div></div></div><p>'+(dish?'Thêm vào '+title(dish):wet?'Chạm để rót hết, giữ nút Rót để đong từng phần. Có thể đổ ra ngoài ly.':'Chạm đúng vị trí trên bánh, vào miệng ly hoặc đặt thẳng lên bàn.')+'</p><div class="panTabs">'+btn('returnShelf','Về kệ')+btn(dish?'add':'get',dish?'Thêm vào món':'Cầm lên',key,true)+'</div>');
  const canvas=m('.customDish canvas');
  const draw=amount=>art.preview(canvas,{kind:'part',parts:[{id:key,amount,x:0,z:0}]});
  let frame;draw(value);
  m('#qty3').oninput=e=>{
   const amount=+e.target.value;m('.customDish output').textContent=amount+unit;
   cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(canvas.isConnected)draw(amount)})
  }
 }
 function tools(){
  const h=held()||aimed?.obj;
  if(!h||!vessels[h.kind]){msg('Cầm ly hoặc bánh, hay nhìn vào món cần chỉnh.');return}
  const cup=h.kind==='cup';
  const bake=h.kind==='pizza'?pizzaStatus(h.baked):null;
  const heat=bake==='burnt'?'Đã cháy':bake==='ready'?'Đã chín':'Còn sống';
  show(title(h),'<div class="customDish"><canvas width="300" height="250"></canvas><div><p>'+esc(chips(h))+'</p><p>'+(cup?h.parts.reduce((a,b)=>a+b.amount,0)+' / '+h.size+' ml':h.kind==='pizza'?heat+' · '+Math.round(h.baked*100)+'% · Chín ở 75–125%':'Cốt '+vessels.cake[h.style+1])+'</p><div class="panTabs">'+(cup?btn('op',h.mixed?'Phân lớp':'Khuấy','mix')+btn('op',h.lid?'Mở nắp':'Đậy nắp','lid'):(bake&&bake!=='burnt'?btn('op',h.baked===1.25?'Nướng nữa sẽ cháy':'Nướng thêm 25%','bake'):'')+btn('op',h.cut?'Ghép miếng':'Cắt bánh','cut'))+'</div></div></div>'+(held()&&mode==='free'?btn('finish','Hoàn thành & lưu công thức','','on'):btn('ok','Tiếp tục','','go')));
  art.preview(m('.customDish canvas'),h)
 }
 function book(){
  show('Sổ món','<div class="shelf3 meals3">'+specials.map(([name],n)=>btn('recipe',image(n)+name,n)).join('')+'</div><h3>Món bạn làm</h3>'+(user.notebook||[]).map(o=>'<details><summary>'+esc(title(o))+'</summary><p>'+esc(chips(o))+'</p></details>').join('')+(user.notebook?.length?'':'<p>Lưu món ở Dụng cụ hoặc hoàn thành đơn để xem lại.</p>'))
 }
 function recipe(n,prefix=''){
  const [name,k,s,v,need,steps]=specials[n];
  show(prefix+name,'<div class="customDish">'+image(n)+'<div><h3>'+vessels[k][v+1]+' · '+s+(k==='cup'?' ml':' cm')+'</h3><p>'+Object.entries(need).map(([id,amount])=>portion({id,amount})).join(' · ')+'</p></div></div><ol>'+steps.map(t=>'<li>'+t+'</li>').join('')+'</ol><div class="panTabs">'+btn('book','Sổ món')+btn('pin','Ghim',n)+(!held()?btn('prep','Chuẩn bị',n,'go'):'')+'</div>')
 }
 // The pinned recipe turns to the step the dish has reached. The arrows still page
 // through all of them.
 function follow(dish){
  if(pin<0||dish?.kind!==specials[pin][1])return;
  const next=stepParts[pin].findIndex(keys=>keys.some(key=>remaining(dish,key)>0)),now=next<0?stepParts[pin].length-1:next;
  if(now===reached)return;
  reached=now;step=now;tip()
 }
 function tip(){
  const el=$('.panTip');el.hidden=pin<0;if(pin<0)return;
  const [name,,,,,steps]=specials[pin];
  el.innerHTML=btn('recipe',name,pin)+btn('unpin','×')+'<div>'+steps[step]+'</div>'+btn('hint','‹',-1)+' '+(step+1)+' / '+steps.length+' '+btn('hint','›',1)
 }
 function grid(){
  const scroll=m('.body')?.scrollTop||0;
  const prev=m('.boardWindow'),x=prev?.scrollLeft||0,y=prev?.scrollTop||0;
  const cells=draft.map((k,i)=>{
   const label=i===40?'Lối vào':furniture[k]||'Trống';
   const icon=i===40?'☆':k==='.'?'':icons[k];
   const arrow=['.','plant','seat','bench','serve'].includes(k)?'':'<i>'+'↓→↑←'[facing(draft,i).turn]+'</i>';
   return btn('cell',icon+arrow,i,i===selected).replace('<button','<button title="'+label+'" aria-label="Ô '+(i+1)+' · '+label+'" data-kind="'+k+'"')
  }).join('');
  const hint=tool?(tool==='.'?'Chọn ô cần xóa':'Đặt '+furniture[tool]+' vào ô trống'):selected!=null?(furniture[draft[selected]]||'Ô trống')+' · Chọn ô để đổi':'Chọn hai ô để đổi chỗ. ☆ Lối vào';
  show('Xếp quán','<div class="design3"><div class="boardWindow"><div class="board3'+(zoomGrid?' zoomGrid':'')+'">'+cells+'</div></div><div><div class="boardHint">'+btn('zoomGrid',zoomGrid?'− Thu':'+ Phóng')+(undo.length?btn('undo','Hoàn tác'):'')+'<span role="status">'+hint+'</span>'+(tool?btn('piece','Hủy',tool):'')+'</div><div class="panTabs"'+(tool?' hidden':'')+'>'+Object.entries({...furniture,'.':'Xóa'}).map(([k,v])=>btn('piece',icons[k]+' '+v,k,k===tool)).join('')+'</div></div></div><div class="panTabs">'+btn('shelves','+ Kệ trống')+btn('reset','Mẫu có sẵn')+btn('arrange','Lưu bố trí','','go')+'</div>');
  const board=m('.boardWindow');
  board.scrollTo(prev?x:(board.scrollWidth-board.clientWidth)/2,prev?y:(board.scrollHeight-board.clientHeight)/2);
  if(prev&&!tool)m('.body').scrollTop=scroll
 }
 function help(){
  const dish=held(),order=specials[pin];
  let next=mode==='serve'?'Chạm hình món trên đơn, chọn Chuẩn bị để xem từng bước.':'Chọn Ly & bánh để bắt đầu, hoặc chọn một mẫu trong Sổ món.';
  if(order)next='Chọn Ly & bánh → '+vessels[order[1]][order[3]+1]+' · '+order[2]+(order[1]==='cup'?' ml':' cm');
  if(dish?.kind==='part')next='Nhìn xuống món trên kệ, chạm Rải hoặc giữ Rót. Đặt chai nếu muốn đổi nguyên liệu.';
  else if(dish){
   const key=order&&dish.kind===order[1]&&Object.keys(order[4]).find(id=>remaining(dish,id)>0);
   const bake=dish.kind==='pizza'?pizzaStatus(dish.baked):null;
   if(order&&dish.kind!==order[1])next='Đơn ghim cần '+vessels[order[1]][0]+'. Đặt món đang cầm lên kệ để làm món khác.';
   else if(bake==='burnt')next='Pizza đã cháy. Làm đế mới và dừng nướng ở 75–125%.';
   else if(key&&dish.lid)next='Chọn Dụng cụ → Mở nắp trước khi thêm '+ingredient[key]+'.';
   else if(key)next='Nguyên liệu → '+stock.find(([,o])=>o[key])[0]+' → '+portion({id:key,amount:remaining(dish,key)});
   else if(bake==='raw')next='Pizza còn sống. Mở Dụng cụ → Nướng thêm 25% đến khi đạt 75–125%.';
   else if(!dish.parts.length)next='Mở Nguyên liệu để thêm vào món hoặc chạm vào một kệ.';
   else next=mode==='serve'?'Kiểm tra món rồi đến bàn khách để giao.':'Mở Dụng cụ để hoàn thiện và lưu món.'
  }
  show('Gợi ý trong bếp','<p class="panNote">'+esc(next)+'</p>'+btn('unstick','Kẹt chỗ? Về lối đi')+'<ol><li>Kéo trái để đi, vuốt để nhìn.</li><li>Ghim đơn bằng Chuẩn bị. Cầm ly hoặc bánh rồi mở Nguyên liệu để thêm trực tiếp.</li><li>Muốn tự trang trí, đặt món lên bàn rồi lấy từng nguyên liệu. Giữ Rót để đong.</li><li>Mở Dụng cụ để chế biến.</li><li>Giao món cho khách rồi nhặt vàng trên bàn.</li></ol>'+btn('ok','Đã hiểu','','go'),false)
 }
 function action(e){
  const b=e.target.closest('[data-pan]');if(!b)return;
  const k=b.dataset.pan,v=b.dataset.value,n=+v;
  if(k==='snap')tone('shutter');else if(['camera','more','help','back','ok','poses'].includes(k))tone(k);
  if(k==='mode'){mode=v;menu(m('#panCode').value);return}
  if(k==='create'){enter();return}
  if(k==='resume'){enter(v);return}
  if(k==='join'){const value=m('#panCode').value.trim().toUpperCase();if(value)enter(value);else toast('Nhập mã phòng bếp.');return}
  if(!visible)return;
  if(k==='back'){back();return}
  if(k==='retrySave'){close();schedule(0);return}
  if(k==='discard'){close();queue.length=0;back();return}
  if(k==='ok'){close();return}
  if(k==='kick'){kick(b);return}
  if(k==='more'){
   show('Bếp của bạn','<h3 class="code3">'+code+' · '+players.length+'/4</h3><div class="roomGuests"></div><div class="panTabs">'+(offline?'':btn('copy','Mời bạn'))+btn('copyCode','Sao chép mã')+btn('snap','Chụp ảnh')+btn('poses','Động tác')+btn('camera',user.thirdKitchen?'Đổi sang góc 1':'Đổi sang góc 3')+btn('hands','Tay bếp')+btn('map','Xếp quán')+(user.thirdKitchen?btn('distance','Góc 3 · '+(user.cameraDistance===2.18?'Gần':user.cameraDistance===3.3?'Xa':'Vừa')):'')+'</div>',false);drawGuests();return
  }
  if(k==='poses'){
   const icons={kiss:'😘',jump:'🤸',dance:'💃',laugh:'😂',lie:'😴',cry:'😭'};
   show('Động tác','<div class="kitchenPoses">'+Object.entries(kitchenActions).map(([key,label])=>btn('pose',icons[key],key).replace('<button','<button aria-label="'+label+'" title="'+label+'"')).join('')+'</div>',false);return
  }
  if(k==='unstick'){
   close();view.recenter();msg('Đã về lối đi giữa bếp.');return
  }
  if(k==='pose'&&Object.hasOwn(kitchenActions,v)){
   close();pose={kind:v,at:clock()};
   if(!offline){pendingPose=pose;schedule(0)}
   return
  }
  if(k==='snap'){
   close();
   const photo=view.snapshot();
   show('Ảnh trong bếp','<img class="kitchenPhoto" alt="Ảnh trong bếp"><div class="panTabs">'+btn('ok','Về bếp')+'<a class="savePhoto" download="dao-bi-an-bep.png">Lưu ảnh</a></div>');
   photoLink(modal,photo,m('.savePhoto'),m('.kitchenPhoto'));return
  }
  if(k==='help'){help();return}
  if(k==='copy'){
   if(!offline){close();return inviteOnline()}
   show('Phòng '+code,'<p>Bếp này chỉ lưu trên thiết bị.</p>'+btn('copyCode','Sao chép mã'),false);return
  }
  if(k==='copyCode'){copy(code);return}
  if(k==='camera'){user.thirdKitchen=view.toggle();close();save();return}
  if(k==='use'){tap(view.pick());return}
  if(k==='place'){const p=view.pick();if(p)send({type:'place',x:p.x,z:p.z});else msg('Nhìn xuống chỗ cần đặt.');return}
  if(k==='trash'&&cooking()?.parts.length){
   show('Bỏ món đang làm?',btn('ok','Giữ lại','','go')+btn('discardDish','Bỏ món'),false);return
  }
  if(k==='trash'||k==='discardDish'){if(k==='discardDish')close();send({type:'trash'});return}
  if(k==='base'){base();return}
  if(k==='vessel'){selectBase(v);return}
  if(k==='style'||k==='color'){if(k==='style')style=n;else color=n;base();return}
  if(k==='make'){close();send({type:'create',kind,size,style,color,...view.at});return}
  if(k==='stock'&&queue.length){msg('Đang lưu món…');return}
  if(k==='stock'||k==='returnShelf'){if(k==='stock')rackOnly=false;tool='';pantry();return}
  if(k==='tab'&&!rackOnly){tool='';tab=n;pantry();return}
  if(k==='sort'){tool=tool==='sort'?'':'sort';selected=null;pantry();return}
  if(k==='portion'&&rackStock(tab).includes(v)){
   if(tool!=='sort'){quantity(v);return}
   if(!selected){selected=v;b.classList.add('on');return}
   const ids=[...modal.querySelectorAll('[data-pan=portion]')].map(b=>b.dataset.value),x=ids.indexOf(selected),y=ids.indexOf(v);
   [ids[x],ids[y]]=[ids[y],ids[x]];user.stockOrder={...user.stockOrder,[tab]:ids};save();selected=null;pantry();return
  }
  if(k==='preset'){const q=m('#qty3');q.value=n;q.dispatchEvent(new Event('input'));return}
  if(k==='quick'){quantity(v);return}
  if(k==='add'){
   const amount=+m('#qty3').value,dish=cooking();
   if(!dish)return;
   if(dish.kind==='cup'){
    const left=dish.size-dish.parts.reduce((t,p)=>t+p.amount,0);
    if(amount>left){toast('Ly chỉ còn chỗ cho '+Math.max(0,left)+' ml.');return}
   }
   close();send({type:'add',id:dish.id,key:v,amount});return
  }
  if(k==='prep'){
   pin=n;step=0;reached=-1;tip();[,kind,size,style]=specials[n];base();return
  }
  if(k==='serveAnyway'){close();send({type:'serve',i:n});return}
  if(k==='get'){const amount=+m('#qty3').value;close();send({type:'create',kind:'part',key:v,amount,...view.at});return}
  if(k==='hands'){
   if(modal.open)close();
   const id=epoch;
   import('./hand-room.js?v=66e2159e4019').then(({handRoom})=>{
    if(visible&&epoch===id&&!modal.open)handRoom({user,panel,close,save,toast,tone})
   });return
  }
  if(k==='tools'){tools();return}
  if(k==='op'){close();view.action(v==='mix'?'spoon':v==='cut'?'knife':'');send({type:v,id:aimed?.id});return}
  if(k==='finish'){close();send({type:'serve'});return}
  if(k==='guest'){guest(n);return}
  if(k==='book'){book();return}
  if(k==='recipe'){recipe(n);return}
  if(k==='pin'){pin=n;step=0;reached=-1;close();tip();follow(held());msg('Đã ghim đơn. Chạm Gợi ý để xem nguyên liệu còn thiếu.');return}
  if(k==='unpin'){pin=-1;tip();return}
  if(k==='hint'){step=Math.max(0,Math.min(specials[pin][5].length-1,step+n));tip();return}
  if(k==='distance'){
   user.cameraDistance=user.cameraDistance===2.18?3.3:user.cameraDistance===3.3?2.58:2.18;
   save();close();return
  }
  if(k==='undo'&&undo.length){draft=undo.pop();tool='';selected=null;grid();return}
  if(k==='zoomGrid'){zoomGrid=!zoomGrid;grid();return}
  if(k==='shelves'){
   const next=addShelves(draft,state.items),count=next.filter((k,i)=>k!==draft[i]).length;
   if(!count){toast('Chọn Kệ đặt món rồi chọn một ô trống phù hợp.');return}
   remember();draft=next;tool='';selected=null;grid();toast('Đã thêm '+count+' kệ. Bấm Lưu bố trí để áp dụng.');return
  }
  if(k==='map'){undo.length=0;zoomGrid=Math.min(innerWidth,innerHeight)<430;draft=state.layout.slice();tool='';selected=null;grid();return}
  if(k==='reset'){remember();tool='';selected=null;draft=defaultLayout();grid();return}
  if(k==='piece'){tool=tool===v?'':v;selected=null;grid();return}
  if(k==='cell'){
   if(n===40)return;
   if(tool){
    if(tool!=='.'&&draft[n]!=='.'&&draft[n]!==tool){toast('Chọn ô trống hoặc xóa đồ cũ.');return}
    if(draft[n]!==tool)remember();
    draft[n]=tool;tool=''
   }
   else if(selected==null)selected=n;
   else{if(draft[n]!==draft[selected])remember();[draft[n],draft[selected]]=[draft[selected],draft[n]];selected=null}
   grid();return
  }
  if(k==='arrange'){close();send({type:'layout',layout:draft})}
 }
 root.addEventListener('click',action);modal.addEventListener('click',action);
 root.addEventListener('pointerdown',e=>{
  if(heldStart||!e.target.closest('[data-pan=pour]'))return;
  pouringPointer=e.pointerId;pourItem=held()?.id;
  root.setPointerCapture(e.pointerId);heldStart=performance.now();view.pouring(true)
 });
 function endPour(e){
  if(!heldStart||!view||e.pointerId!==pouringPointer)return;
  const t=performance.now()-heldStart;heldStart=0;view.pouring(false);
  if(e.type==='pointerup'&&held()?.id===pourItem&&held()?.kind==='part')apply(view.pick(),t<220?undefined:Math.round(t*.1))
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,endPour);
 window.addEventListener('pagehide',()=>{if(visible&&!offline)request({action:'leave',code,visit}).catch(()=>{})});
 return {menu,pending:()=>loading||queue.length>0,
  async reserve(key){
   await import('./restaurant.js?v=66e2159e4019');
   const room=await request({action:'join',code:key,mode});
   return ()=>{menu(key,null);return enter(key,room)}
  },
  roomInfo:()=>visible&&!offline?{kind:'kitchen',code,full:players.length>=4,members:players.filter(p=>p.id!==me).map(p=>p.name)}:null,
  active:()=>visible,back,hide}
}
