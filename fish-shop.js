// The shop: fish, ornaments, the next tank and selling.
import {amount,withIcons} from './resources.js?v=f4e8484fd767';
import {versus} from './versus.js?v=f4e8484fd767';
import {money} from './format.js?v=f4e8484fd767';
import {rationCapacity} from './fish-food.js?v=f4e8484fd767';
import {reefHints} from './play-guide.js?v=f4e8484fd767';
import {gradeName} from './grade-name.js?v=f4e8484fd767';
import {byRarity,discovered,mystery,portrait} from './fish-guide.js?v=f4e8484fd767';
import {
 biomes,canSell,decorCost,decorRefund,filtration,fishGrade,fishLimit,formName,furniture,level,neededRank,needShells,nextTank,sellPrice,species,
 tankLimits
} from './aquarium.js?v=f4e8484fd767';
import {glyph} from './scene-ui.js?v=f4e8484fd767';
import {btn,closeBook,fishTitle} from './fish-words.js?v=f4e8484fd767';

export function fishShop(app){
 const {ui,user,tone,tank,book,images,busy,paint,say,free}=app;
 // One small fish for every place the biggest tank has: taken, free, then the
 // places that the next rank adds.
 function tankUpgrade(limit,later){
  const top=tank.rank===4,next={rank:tank.rank+1,cap:tank.cap},room=top?limit:fishLimit(next),cost=nextTank(tank);
  const places=Array.from({length:Math.max(room,tankLimits.at(-1))},(_,i)=>
   '<i class="'+(i<tank.fish.length?'taken':i<limit?'free':i<room?'added':'')+'">'+glyph('book')+'</i>').join('');
  const change=(icon,label,now,then)=>'<li>'+glyph(icon)+'<span>'+label+'</span><b>'+now+(top?'':'<em>'+then+'</em>')+'</b></li>';
  return '<section class="tankUp"><div class="tankHead"><h4>Bể cấp '+(tank.rank+1)+' · '+biomes[tank.region]+'</h4><span>'+(top?'Cấp cao nhất':'Cấp sau là cấp '+(tank.rank+2)+' trên 5')+'</span></div>'+
   '<div class="tankPlaces" role="img" aria-label="Đang nuôi '+tank.fish.length+' trên '+limit+' cá">'+places+'</div>'+
   '<ul>'+change('book','Số cá nuôi được',limit,room)+change('clean','Số bữa trước khi bể đục',filtration(tank),filtration(next))+
   change('feed','Cám tự hồi tối đa',rationCapacity(tank.rank),rationCapacity(tank.rank+1))+
   (later?change('shop','Loài mới ở cửa hàng',0,later):'')+'</ul>'+
   (top?'':'<div class="tankPay"><span>'+(tank.pearls<cost?'Có '+money(tank.pearls)+', còn thiếu '+money(cost-tank.pearls)+' ngọc':'Đã đủ ngọc')+
    '<progress value="'+Math.min(tank.pearls,cost)+'" max="'+cost+'" aria-label="Ngọc để nâng bể"></progress></span>'+
    btn('upgrade','Nâng bể '+amount('pearl',cost),0,tank.pearls<cost)+'</div>')+'</section>'
 }
 const shelves=()=>'<div class="reefShelves">'+['Cá cảnh','Trang trí','Nâng bể','Bán cá'].map((label,j)=>
  '<button data-reef="shelf" data-id="'+j+'" aria-pressed="'+(ui.shelf===j)+'">'+label+'</button>').join('')+'</div>';
 // A phone held sideways folds the main tabs away while the shop is open, so
 // the shelves take that row and the fish start one row higher.
 const lowSide=matchMedia('(orientation:landscape) and (max-height:430px)');
 lowSide.onchange=()=>{if(book.open&&ui.tab===1&&book.querySelector('.reefShelves'))app.panel(1)};
 function store(){
  const limit=fishLimit(tank),full=tank.fish.length+Number(!!tank.egg)>=limit;
  const status=ui.shelf===2?'':'<div class="fishStock">Bể cấp '+(tank.rank+1)+' đang nuôi '+tank.fish.length+'/'+limit+' cá'+(tank.egg?' và 1 trứng':'')+'</div>';
  let items;
  // The shop only lists what this tank can hold. The library keeps every species.
  const forSale=species.slice(0,ui.access&4?species.length:3).map((_,id)=>id).filter(id=>neededRank(id)<=tank.rank).sort(byRarity);
  // Choosing the second fish: what the pearls buy now, and how to earn the rest.
  const first=!(ui.access&4)&&!full,priceOf=id=>species[id][1]||5;
  const next=first?Math.min(...forSale.map(id=>priceOf(id)-tank.pearls).filter(n=>n>0)):Infinity;
  const later=ui.access&4?species.filter((_,id)=>neededRank(id)===tank.rank+1).length:0;
  if(ui.shelf<2){
   const ids=ui.shelf?furniture.map((_,id)=>id):forSale;
   if(!ids.includes(picked[ui.shelf]))picked[ui.shelf]=first&&!ui.shelf&&ids.includes(1)&&!wares(1).block?1:ids.find(id=>!wares(id).block)??ids[0];
   items=ids.map(id=>{
    const {name,seen,price,picture,block}=wares(id);
    return '<button class="reefItem'+(seen?'':' unseen')+'" data-reef="pick" data-id="'+id+'" aria-pressed="'+(id===picked[ui.shelf])+'">'+picture+'<b>'+(ui.shelf?name:gradeName(fishGrade(id),name))+'</b>'+
     '<small>'+price+'</small>'+(first&&!ui.shelf&&!block?'<em class="canBuy">Đủ mua</em>':'')+'</button>'
   }).join('')+(!ui.shelf&&next<Infinity?'<p class="shopTip">Thiếu '+next+' ngọc? Cho cá ăn, rồi chạm con sò trong bể để nhận.</p>':'')+
    (!ui.shelf&&later?'<div class="shopLater"><b>Bể cấp '+(tank.rank+2)+' bán thêm '+later+' loài</b>'+btn('shelf','Nâng bể ›',2)+'</div>':'')
  }else if(ui.shelf===3)items=[...tank.fish,...tank.reserve].sort((a,b)=>sellPrice(b)-sellPrice(a)||a.key-b.key).map(f=>{
   const stored=tank.reserve.includes(f),ok=canSell(tank,f)&&(stored||free(f));
   return '<div class="reefItem">'+portrait(f.id,f.form,f.rare,f.mark)+'<b>'+fishTitle(f)+'</b><small>'+(busy(f)?'Đang đi lặn':!ok?'Cần giữ lại một cá':'Cấp '+level(f)+(stored?' · Bể phụ':''))+'</small>'+btn('sell','Bán '+amount('pearl',sellPrice(f)),f.key,!ok)+'</div>'
  }).join('');
  else items=tankUpgrade(limit,later);
  return '<div class="shopTop">'+(lowSide.matches?'':shelves())+status+'</div>'+(ui.shelf<2?'<div class="shopWrap">'+shopFront()+'<div class="reefShop" role="group" aria-label="'+(ui.shelf?'Chọn đồ trang trí':'Chọn cá')+'">'+items+'</div></div>':'<div class="reefShop">'+items+'</div>')
 }
 // What one species or ornament costs and why it cannot be bought yet.
 function wares(id){
  const full=tank.fish.length+Number(!!tank.egg)>=fishLimit(tank),shells=ui.shelf?0:needShells(id);
  const cost=ui.shelf?furniture[id][1]:species[id][1]||5,seen=!!ui.shelf||discovered(tank,id);
  const price=amount('pearl',cost)+(shells?' '+amount('shell',shells):'');
  const block=ui.shelf?tank.decor.length>=12?'Bể đã đủ 12 món':'':full?'Bể đã đầy':tank.shells<shells?'Còn thiếu '+(shells-tank.shells)+' vỏ ốc':'';
  return {seen,price,name:ui.shelf?furniture[id][0]:seen?species[id][0]:'Bí ẩn',
   picture:ui.shelf?'<span class="reefOrnament" style="background-position:'+id%4*100/3+'% '+Math.floor(id/4)*100+'%"></span>':seen?portrait(id):mystery(id),
   block:block||(tank.pearls<cost?'Còn thiếu '+money(cost-tank.pearls)+' ngọc':'')}
 }
 // The choice is looked at first, large. Pearls leave the purse only through
 // the one button under the list, which names the fish and its price.
 const picked=[-1,-1];
 function shopFront(){
  const id=picked[ui.shelf],{name,seen,price,picture,block}=wares(id);
  return '<div class="shopPick"><div class="shopStage'+(seen?'':' unseen')+'">'+picture+'</div><div class="shopBuy"><p role="status"><b>'+(ui.shelf||seen?name:'Loài mới')+'</b>'+(block?'<span class="lack">'+block+'</span>':'')+'</p>'+
   btn(ui.shelf?'place':'buy',(ui.shelf?'Chọn chỗ đặt':'Mua '+(seen?name.toLowerCase():'loài bí ẩn'))+' · '+price,id,!!block)+'</div></div>'
 }
 function pickWare(id){
  picked[ui.shelf]=id;
  for(const b of book.querySelectorAll('[data-reef=pick]'))b.setAttribute('aria-pressed',String(+b.dataset.id===id));
  book.querySelector('.shopPick').outerHTML=withIcons(shopFront());
  guideOffer();images.draw();tone('guide')
 }
 // A new keeper is shown the button that brings the second fish home.
 function guideOffer(){
  const offer=!ui.shelf&&!(ui.access&4)&&!user.hideFishGuide&&book.querySelector('[data-reef=buy]:enabled');
  if(offer)offer.dataset.guided=''
 }
 function showOffer(id){
  if(!(ui.access&2)){book.close();say(reefHints[2]);return}
  if(!(ui.access&4)&&id>=3){book.close();say('Đón cá thứ hai để mở thêm loài.');return}
  ui.shelf=neededRank(id)>tank.rank?2:0;picked[0]=id;app.panel(1);
  const offer=book.querySelector('[data-reef=pick][data-id="'+id+'"]');
  if(offer){
   offer.style.scrollMarginTop=book.querySelector('.reefNav').offsetHeight+'px';
   offer.scrollIntoView({block:'center'})
  }
 }
 function askSale(id){
  const f=[...tank.fish,...tank.reserve].find(f=>f.key===id);
  if(!f||!canSell(tank,f)){app.panel();return}
  paint('<div class="sellFish"><h3>Bán '+fishTitle(f)+'?</h3>'+portrait(f.id,f.form,f.rare,f.mark)+'<p>Cấp '+level(f)+' · '+formName(f.id,f.form)+'. Bán rồi không lấy lại được.</p>'+
   '<div class="farewell">'+btn('close','Giữ lại')+btn('confirm','Bán '+amount('pearl',sellPrice(f),true),id)+'</div></div>');
  images.draw()
 }
 function askPolish(id){
  // The piece as it stands and as it will stand, before any pearl is paid.
  const d=tank.decor[id],price=decorCost(d),look=rank=>({name:'Cấp '+rank,picture:'<canvas class="specimen" width="280" height="176" aria-hidden="true" data-specimen="d-'+d.type+'-'+rank+'"></canvas>'});
  app.trail.push({tab:4,entry:ui.entry,target:ui.target,shelf:ui.shelf,schoolFilter:ui.schoolFilter,preview:ui.preview,key:ui.active.key,top:book.scrollTop});
  paint('<div class="reefHead"><h3>Nâng '+furniture[d.type][0].toLowerCase()+'</h3>'+closeBook+'</div>'+
   versus(look(d.rank),look(d.rank+1),[['Trang trí thêm',d.rank===1?'Chưa có':'Đế bạc, ngọc trai',d.rank===1?'Đế bạc, ngọc trai':'Bệ vàng, pha lê, vòm sáng'],['Thu hồi được',amount('pearl',decorRefund(d)),amount('pearl',decorRefund({...d,rank:d.rank+1}))]])+
   '<div class="farewell">'+btn('close','Để sau')+btn('polishNow',tank.pearls<price?'Thiếu '+amount('pearl',price-tank.pearls):'Nâng · '+amount('pearl',price),id,tank.pearls<price)+'</div>');
  images.draw();book.scrollTop=0
 }
 return {shelves,lowSide,store,pickWare,guideOffer,showOffer,askSale,askPolish};
}
