import {levelOf,levelProgress,exp} from './experience.js?v=e847cf0e7ca2';
import {derive,numbers,table} from './numbers.js?v=e847cf0e7ca2';
import {places} from './places.js?v=e847cf0e7ca2';
import {requests} from './farm-numbers.js?v=e847cf0e7ca2';
import {arenaXp,bloomXp,colorPay,kitchenPay,mazePay} from './battle-rewards.js?v=e847cf0e7ca2';
import {guardPay} from './guard-pay.js?v=e847cf0e7ca2';
import {nestPay,tune} from './nest-pay.js?v=e847cf0e7ca2';
import {money} from './format.js?v=e847cf0e7ca2';
import {isShut} from './site.js?v=e847cf0e7ca2';

// The order in which a new player meets the game. A profile made before this
// list has no journey and keeps every door open.
export const ladder=[
 [1,['farm','dress','bloom']],[2,['pets']],[3,['workshop']],[4,['orders','farmQuests']],
 [5,['fish','camera']],[6,['guard','visits']],[7,['kitchen','nest']],[8,['trips','maze']],
 [9,['map','guns']],[10,['ranks','caro']],[11,['dive','cards']],[12,['cargo','build']],
 [13,['pool']],[14,['decor']],[15,['breed']],[16,['press','colorFind']]
];
export const featureNames={
 farm:places.farm,dress:'Thời trang',bloom:'Bom Hoa',pets:places.pets,workshop:'Xưởng',
 orders:'Giao hàng',farmQuests:'Nhiệm vụ vườn',fish:places.fish,camera:'Máy ảnh',guard:'Vườn Hộ Vệ',visits:'Ghé thăm bạn',
 kitchen:'Bếp',trips:'Pet thám hiểm',maze:'Mê cung',map:'Đấu súng',guns:'Kho súng',ranks:'Xếp hạng',caro:'Cờ caro',
 dive:'Lặn biển',cards:'Tiến lên',cargo:'Tàu mây',build:'Xây đảo Pet',pool:'Bida',decor:'Trang trí bể cá',
 breed:'Lai tạo cá',press:'Máy ép dâu',colorFind:'Tìm màu',nest:'Tổ Ấm'
};
export const doorNotes={
 pets:'Ấp trứng, đón Pet và cho bé ăn nông sản vừa hái.',workshop:'Xay nông sản lấy thức ăn, nấu món theo công thức.',
 orders:'Giao nông sản để nhận sao, vàng và EXP.',farmQuests:'Sao và thức ăn cho từng mốc của vườn.',
 fish:'Nuôi đàn cá, cho ăn để kiếm ngọc.',camera:'Chụp một mình hoặc chụp nhóm.',guard:'Trồng cây chặn quái vào vườn.',visits:'Thăm đảo của bạn và tặng quà mỗi ngày.',
 kitchen:'Pha trà sữa, nướng pizza và mở quán.',trips:'Pet từ cấp 2 đi thám hiểm mang về hạt hiếm.',maze:'Tìm cổng xanh, một mình hoặc đua cùng bạn.',
 map:'Đấu súng Pixel trên 4 bản đồ.',guns:'Nâng súng và đổi mẫu súng.',ranks:'So điểm với mọi người.',caro:'Xếp năm quân liên tiếp để thắng.',
 dive:'Cho cá đi lặn để tìm vỏ ốc và vùng biển mới.',cards:'Đấu với ba máy hoặc bạn bè.',cargo:'Gửi hàng hai công đoạn, nhận ngọc cá.',
 build:'Dùng ngọc xây nhà, thác và đèn cho đảo.',pool:'Bida 8 bi, hai người.',decor:'Mua và sắp đặt đồ trang trí trong bể.',
 breed:'Ghép hai cá cấp 2 để có loài mới.',press:'Ép dâu nấu mật, cá ăn mật cho thêm ngọc.',colorFind:'Tìm ô khác màu trước khi hết giờ.',
 nest:'Xây nhà, trang trí từng phòng và nhận đơn của khách.'
};
const needs=numbers('hero.unlock',{area:'hero',title:'Mở tính năng theo cấp',note:'Chỉ áp dụng cho người chơi mới. Người chơi cũ đã mở hết.'},
 Object.fromEntries(ladder.flatMap(([level,keys])=>keys.map(k=>[k,[level,featureNames[k],{unit:'cấp',min:1,max:200}]]))));
const order=Object.keys(needs);
derive(()=>{
 const levels=[...new Set(Object.values(needs))].sort((a,b)=>a-b);
 ladder.splice(0,ladder.length,...levels.map(n=>[n,order.filter(k=>needs[k]===n)]))
});
export const paced=user=>!!user.journey;
export const openLevel=key=>needs[key]||1;
export const isOpen=(user,key)=>!paced(user)||levelOf(user.xp)>=openLevel(key);
export const lockText=key=>featureNames[key]+' mở ở cấp '+openLevel(key);
// A game that the owner has closed for now is neither announced nor asked for.
const shut=key=>isShut(key)||isShut(doorOf(key));
export const steps=()=>ladder.map(([n,keys])=>[n,keys.filter(k=>!shut(k))]).filter(([,keys])=>keys.length);
export const opensBetween=(from,to)=>steps().filter(([n])=>n>from&&n<=to).flatMap(([,keys])=>keys);

// Goals read the profile itself, so an action counts wherever it was done and
// a reload cannot lose it. Each one pays once.
const some=list=>!!list?.some(Boolean);
export const goals=[
 ['plant','farm','Hái cây đầu tiên',20,u=>u.farm?.harvests>0],
 ['hatch','pets','Đón Pet đầu tiên',15,u=>u.farm?.hatched?.length>0],
 ['meal','pets','Cho Pet ăn một bữa',15,u=>some(Object.values(u.farm?.fed||{}))],
 ['bloom','bloom','Chơi một trận Bom Hoa',15,u=>u.blooms>0],
 ['cook','workshop','Nấu một món ở Xưởng',25,u=>u.farm?.cooked>0],
 ['order','orders','Giao một đơn hàng',30,u=>u.farm?.delivered>0],
 ['feed','fish','Cho cá ăn một bữa',25,u=>!!u.aquarium?.fish?.some(f=>f.meals>0)],
 ['school','fish','Đón con cá thứ hai',30,u=>u.aquarium?.next>1],
 ['guard','guard','Thắng một màn Vườn Hộ Vệ',35,u=>u.guard?.wins?.length>0],
 ['kitchen','kitchen','Bán một món ở Bếp',35,u=>some(Object.values(u.sales||{}))],
 ['family','pets','Đón Pet thứ ba',40,u=>u.farm?.hatched?.length>=3],
 ['trip','trips','Đưa Pet đi thám hiểm một chuyến',40,u=>u.farm?.trips>0],
 ['maze','maze','Thoát một mê cung',30,u=>u.exits>0],
 ['aim','map','Hạ 3 đối thủ trong Đấu súng',40,u=>u.kills>=3],
 ['tier','farm','Mở tầng mây thứ hai',40,u=>u.farm?.opened>=2],
 ['dive','dive','Lặn biển một chuyến',50,u=>some(u.aquarium?.visits)],
 ['cargo','cargo','Gửi một chuyến tàu mây',50,u=>u.farm?.cargoCount>0],
 ['build','build','Xây một công trình trên '+places.pets,50,u=>!!u.farm?.builds?.some(list=>list.length)],
 ['decor','decor','Đặt một món trang trí trong bể',50,u=>u.aquarium?.decor?.length>0],
 ['breed','breed','Ghép đôi một cặp cá',60,u=>!!u.aquarium?.egg],
 ['press','press','Xây máy ép dâu',60,u=>!!u.farm?.pressBuilt],
 ['nest','nest','Nhận ngôi nhà đầu tiên ở Tổ Ấm',25,u=>!!u.nest],
 ['nestJob','nest','Trang trí xong phòng của một vị khách',35,u=>some(Object.values(u.nest?.jobs||{}))]
].map(([id,feature,title,pay,done])=>({id,feature,title,pay,done}));
table('hero.goals',{area:'hero',title:'Mục tiêu một lần',name:g=>g.title},goals,{pay:['Thưởng',{unit:'EXP'}]});
// Two goals stay out of the first steps, where they would only distract.
const later=numbers('hero.goalsLater',{area:'hero',title:'Mục tiêu hiện muộn'},{
 family:[5,'Đón Pet thứ ba, hiện từ',{unit:'cấp',min:1}],tier:[6,'Mở tầng mây thứ hai, hiện từ',{unit:'cấp',min:1}]
});
const ready=(user,goal)=>isOpen(user,goal.feature)&&levelOf(user.xp)>=(later[goal.id]||1);
// The goal the player pinned comes first.
export const openGoals=user=>paced(user)?goals.filter(g=>!user.journey.done.includes(g.id)&&!shut(g.feature)&&ready(user,g)).sort((a,b)=>(b.id===user.journey.pin)-(a.id===user.journey.pin)):[];
export function pinGoal(user,id){
 if(user.journey.pin===id)delete user.journey.pin;else user.journey.pin=id
}
export function settleGoals(user){
 const paid=[];
 for(let next;next=openGoals(user).find(g=>g.done(user));){
  user.journey.done.push(next.id);user.xp=(user.xp||0)+next.pay;paid.push(next)
 }
 return paid
}

// The doors end at level 16. From level 20 on a gift waits at every step below,
// for old players too. The profile counts the gifts taken, so their order is fixed.
const giftSteps=[20,30,40,50,60,80,100,120,150,200,250,300,400,500];
const giftNames=giftSteps.map((_,i)=>'Quà '+(i+1));
const gift=numbers('hero.levelGift',{area:'hero',title:'Quà theo cấp nhân vật',note:'Mỗi quà nhận một lần. Người chơi đã qua cấp đó nhận được ngay.'},{
 level:[giftSteps,'Cấp nhận quà',{unit:'cấp',min:2,rising:true,names:giftNames}],
 coins:[[300,400,500,600,700,900,1200,1400,1800,2400,3000,3600,4500,6000],'Vàng',{unit:'vàng',names:giftNames}],
 gems:[[5,5,8,8,10,12,15,15,20,25,30,35,40,50],'Kim cương',{unit:'kim cương',names:giftNames}]
});
export const levelGifts=[];
derive(()=>levelGifts.splice(0,levelGifts.length,...gift.level.map((level,i)=>({level,coins:gift.coins[i],gems:gift.gems[i]}))));
export const waitingGifts=user=>levelGifts.slice(user.levelGift||0).filter(g=>g.level<=levelOf(user.xp));
export function claimGifts(user){
 const list=waitingGifts(user),coins=list.reduce((n,g)=>n+g.coins,0),gems=list.reduce((n,g)=>n+g.gems,0);
 user.levelGift=(user.levelGift||0)+list.length;user.coins+=coins;user.gems+=gems;
 return {count:list.length,coins,gems}
}

// Which screen a goal, a mission or a locked button belongs to.
export const doors={
 farm:'farm',workshop:'workshop',orders:'farm',farmQuests:'farm',cargo:'farm',press:'farm',
 pets:'pets',trips:'pets',build:'pets',fish:'fish',dive:'fish',decor:'fish',breed:'fish',camera:'cameraMenu'
};
export const doorOf=key=>doors[key]||key;
// The place inside that screen where it is done, so that no tab is left to find.
// Two goals are done somewhere else than their feature starts.
const spots={orders:'orders',farmQuests:'quests',cargo:'cargo',press:'press',trips:'trips',build:'build',dive:'dive',decor:'decor',breed:'breed'};
const goalSpots={cook:'oven',school:'shop'};
export const spotOf=(key,goal)=>goalSpots[goal]||spots[key]||'';
// The lobby and the game list open these actions.
export const featureOf=action=>({cameraMenu:'camera',soloPhoto:'camera',groupPhoto:'camera',skins:'guns',extras:'guns',greenhouse:'guard',fame:'ranks'})[action]||(needs[action]?action:'');
export const missionFeature=key=>({
 harvest:'farm',mill:'workshop',petMeal:'pets',islandJob:'pets',fishMeal:'fish',upgrade:'guns',play:'bloom',kills:'map',garden:'maze',gardens:'maze'
})[key]||'kitchen';

// Everything that pays EXP, with the feature that has to be open first.
export const sources=[];
const span=(from,to)=>'+'+from+(from===to?'':' đến '+to);
const listSources=()=>{
 const stars=requests.map(r=>r[2]);
 return [
 ['mission','Xong một nhiệm vụ hôm nay','+'+exp.mission],
 ['farm','Hái nông sản, theo thời gian trồng','+1 mỗi '+(exp.harvestTime/60).toLocaleString('vi-VN',{maximumFractionDigits:1})+' phút trồng'],
 ['pets','Cho Pet ăn','+'+exp.meal],
 ['pets','Đón Pet mới, theo phẩm','+'+exp.hatch(0)+' đến '+exp.hatch(4)],
 ['pets','Nhận quà một ca làm của Pet','+'+exp.shift],
 ['trips','Pet thám hiểm về','+'+exp.trip[0]+' đến '+exp.trip[2]],
 ['workshop','Nhận một món nấu xong','+'+exp.dish],
 ['orders','Giao đơn vườn, theo số sao',span(exp.order(Math.min(...stars)),exp.order(Math.max(...stars)))],
 ['orders','Phục vụ khách ghé vườn','+'+exp.guest],
 ['cargo','Gửi kiện hàng hoặc tàu mây',span(Math.min(exp.crate,exp.cargo),Math.max(exp.crate,exp.cargo))],
 ['farmQuests','Nhận quà nhiệm vụ vườn','+'+exp.garden],
 ['fish','Cho một con cá ăn','+'+exp.fishMeal],
 ['fish','Gặp loài cá mới, theo phẩm','+'+exp.fishFound(0)+' đến '+exp.fishFound(3)],
 ['dive','Cá lặn biển về','+'+exp.dive(0)+' đến '+exp.dive(3)],
 ['bloom','Một trận Bom Hoa','+'+bloomXp.lose+' đến '+bloomXp.win],
 ['guard','Thắng một màn Vườn Hộ Vệ, lần đầu nhiều nhất','+'+guardPay.again+' đến '+(guardPay.first+3*guardPay.star)],
 ['guard','Mỗi đợt trụ được ở Vườn vô tận','+'+guardPay.wave],
 ['guard','Thắng Thử thách ngày lần đầu','+'+guardPay.daily],
 ['guard','Thắng một chặng Viễn chinh','+'+guardPay.trek],
 ['guard','Nhận một thành tựu Vườn Hộ Vệ','+'+guardPay.goal],
 ['nest','Nâng cấp nhà ở Tổ Ấm','+'+nestPay.up],
 ['nest','Đạt 3 sao lần đầu ở mỗi bài đàn','+'+Math.min(...tune.xp)+' đến '+Math.max(...tune.xp)],
 ['nest','Xong đơn thiết kế ở Tổ Ấm, theo số sao','+'+(nestPay.job+nestPay.star)+' đến '+(nestPay.job+3*nestPay.star)],
 ['nest','Khách ghé nhà mỗi ngày, theo điểm ấm cúng','+'+nestPay.guest+' đến '+nestPay.guestMost],
 ['map','Một trận Đấu súng, thêm '+arenaXp.xpKill+' mỗi lần hạ','+'+arenaXp.xp+', thắng +'+arenaXp.xpWin],
 ['kitchen','Bán một món ở Bếp, theo số sao','+'+kitchenPay.xp+' đến '+(5*kitchenPay.xp+kitchenPay.streakXp)],
 ['maze','Thoát mê cung','+'+mazePay.xp+', về sau +'+mazePay.xpLose],
 ...[['caro','Một ván Cờ caro online'],['cards','Một ván Tiến lên, với máy hoặc online'],['pool','Một ván Bida online']].map(([k,text])=>[k,text,'+'+exp.table(false)+', thắng +'+exp.table(true)]),
 ['colorFind','Qua một màn Tìm màu','+'+colorPay.xpAgain+', màn mới +'+colorPay.xp]
]};
derive(()=>sources.splice(0,sources.length,...listSources()));

export function journeyPanel(user,act,icon){
 const {level,have,need}=levelProgress(user.xp),on=paced(user),todo=openGoals(user);
 const bar='<div class="expHead"><b>Cấp '+level+'</b><span>'+have+'/'+need+' EXP</span><progress aria-label="EXP tới cấp tiếp theo" value="'+have+'" max="'+need+'"></progress></div>';
 const goalRow=(g,i)=>'<div class="row"><div>'+g.title+'<small>+'+g.pay+' EXP</small></div>'+
  (todo.length>1?act('goalPin',g.id===user.journey.pin?'Bỏ ghim':'Ghim','light',goals.indexOf(g)):'')+act('goalGo','Đi ›',i?'blue':'yellow',goals.indexOf(g))+'</div>';
 const list=todo.slice(0,3).map(goalRow).join('')+(todo.length>3?'<details class="moreGoals"><summary>Xem tất cả '+todo.length+' mục tiêu</summary><div class="stack">'+todo.slice(3).map(g=>goalRow(g,1)).join('')+'</div></details>':'');
 const next=on?steps().filter(([n])=>n>level):[];
 const soon=next.slice(0,3).map(([n,keys])=>'<li><b>Cấp '+n+'</b><span>'+keys.map(k=>featureNames[k]).join(', ')+'</span></li>').join('');
 const rest=next.slice(3).reduce((n,[,keys])=>n+keys.length,0);
 const path=soon?'<section><h3>Sắp mở</h3><ol class="ladder">'+soon+'</ol>'+(rest?'<p class="note">Còn '+rest+' tính năng nữa ở các cấp sau.</p>':'')+act('doorMap','Xem lộ trình mở khóa','light primary')+'</section>':'';
 const waiting=waitingGifts(user),ahead=levelGifts.find(g=>g.level>level);
 const sum=list=>money(list.reduce((n,g)=>n+g.coins,0))+' vàng, '+list.reduce((n,g)=>n+g.gems,0)+' kim cương';
 const gifts=waiting.length?'<section><h3>Quà theo cấp</h3><div class="row"><div>'+(waiting.length>1?waiting.length+' mốc quà · Cấp ':'Quà cấp ')+waiting.map(g=>g.level).join(', ')+'<small>'+(waiting.length>1?'Tổng ':'')+'+'+sum(waiting)+'</small></div>'+act('levelGift','Nhận','yellow')+'</div></section>':
  ahead&&(!on||!path)?'<section><h3>Quà theo cấp</h3><p class="note">Lên cấp '+ahead.level+' nhận '+sum([ahead])+'.</p></section>':
  !ahead?'<section><h3>Quà theo cấp</h3><details><summary>✓ Đã nhận đủ '+levelGifts.length+'/'+levelGifts.length+' mốc quà, mốc cuối ở cấp '+levelGifts.at(-1).level+'</summary><ul class="ladder">'+levelGifts.map(g=>'<li><b>Cấp '+g.level+'</b><span>'+sum([g])+'</span></li>').join('')+'</ul></details></section>':'';
 const rows=sources.filter(([k])=>k==='mission'||isOpen(user,k)&&!shut(k)).map(([,text,pay])=>'<li><span>'+text+'</span><b>'+pay+'</b></li>').join('');
 return '<div class="journeyPanel">'+bar+(waiting.length?gifts:'')+(list?'<section><h3>Mục tiêu</h3><div class="stack">'+list+'</div></section>':'')+path+(waiting.length?'':gifts)+
  '<details class="expList"'+(on&&(list||soon)?'':' open')+'><summary>'+icon+'EXP nhận từ đâu</summary><ul>'+rows+'</ul></details></div>'
}
// The goal in that line, which a tap goes straight to. Anything else in it opens
// the page of the character level.
export const hintGoal=user=>waitingGifts(user).length?null:openGoals(user)[0]||null;
// One line for the lobby: a gift to take, the goal at hand, or the next door.
export function journeyHint(user){
 const waiting=waitingGifts(user);
 if(waiting.length)return '<span>Quà cấp '+waiting.at(-1).level+(waiting.length>1?' và '+(waiting.length-1)+' mốc trước':'')+'</span><b>Nhận</b>';
 if(!paced(user))return '';
 const [goal]=openGoals(user);
 if(goal)return '<span>'+goal.title+'</span><b>+'+goal.pay+' EXP ›</b>';
 const {level,have,need}=levelProgress(user.xp),next=steps().find(([n])=>n>level);
 const names=next?.[1].map(k=>featureNames[k]).join(', ');
 return next?'<span aria-label="Cấp '+next[0]+' mở '+names+'"><i class="allNames">Cấp '+next[0]+' mở '+names+'</i><i class="fewWords">Cấp '+next[0]+' mở '+(next[1].length>1?next[1].length+' mục mới':names)+'</i></span><b>'+(next[0]===level+1?have+'/'+need+' EXP':'Cấp '+level)+'</b>':''
}
// Locked doors far ahead stay out of sight. The nearest ones show their level.
const nearLevels=3;
export const isNear=(user,key)=>openLevel(key)<=levelOf(user.xp)+nearLevels;
