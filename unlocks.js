import {handCatalog,handTabs,handAccess} from './hand-fashion.js?v=54578ac16deb';
import {options,fits} from './closet.js?v=54578ac16deb';
import {items,access} from './wardrobe.js?v=54578ac16deb';
import {foods,rewards,earned} from './recipes.js?v=54578ac16deb';
import {milestones,rank} from './growth.js?v=54578ac16deb';
import {symbol} from './symbols.js?v=54578ac16deb';
import {slotArt} from './slot-rail.js?v=54578ac16deb';

// A prize wears the picture of its tab in the wardrobe. The other slots of a
// group share one.
const groupArt=['hair','face','skin','shirt','extra','size','pet','face','pose','extra'];
const slotSymbols={23:'pants',24:'shoes'},handArt=['glove','nail','slot44','medal','spark'];
const artOf=o=>slotSymbols[o.slot]||(slotArt(o.slot)?'slot'+o.slot:groupArt[o.group]);
const picture=key=>key.startsWith('slot')?slotArt(key.slice(4)):symbol(key);

export function unlocked(user){
 const set=new Map();
 for(let k=1;k<rank(user);k++)set.set('rank'+k,['size','Diện mạo mới',milestones[k]]);
 // A group below 0 is a slot that has been retired.
 for(const o of options.filter(o=>o.group>=0).sort((a,b)=>Number(b.slot===32)-Number(a.slot===32))){
  for(const item of items(o.slot)){
   const state=access(user,o.slot,item);
   if(!state.owned||state.price||!fits(user.hero,item.key,item.i))continue;
   const group=o.slot===32?'Pet':o.group===8?'Tạo dáng · '+o.name:'Thời trang · '+o.name;
   set.set(item.key+'-'+item.i,[artOf(o),group,item.name])
  }
 }
 for(const hero of user.hero==null?[0,1]:[user.hero]){
  handCatalog(hero).forEach((row,s)=>{
   for(const item of row)if(item.need&&handAccess(user,item).owned)set.set(item.id,[handArt[s],'Tay bếp · '+handTabs[s],item.name])
  })
 }
 for(const r of rewards)if(earned(r,user)){
  for(const k of [r.pizza,r.tea])set.set(k,['cook','Bếp Đảo Bí Ẩn',foods[k]])
 }
 return set
}
export function newItems(previous,current){
 return Array.from(current).filter(([key])=>!previous.has(key)).map(([,item])=>item)
}
export function showPrizes(list){
 // Use only trusted labels when replaying a previously saved reward list, with
 // the picture that the prize has today.
 const known=new Map(Array.from(unlocked({tasksDone:100,look:[]}).values(),row=>[row.slice(1).join('\n'),row]));
 list=list.map(row=>known.get(row.slice(1).join('\n'))).filter(Boolean);
 if(!list.length)return;
 const groups=new Map();
 for(const [icon,type,name] of list){
  if(!groups.has(type))groups.set(type,{icon,names:[]});
  groups.get(type).names.push(name)
 }
 const d=document.createElement('dialog');
 d.id='prizes';d.setAttribute('aria-labelledby','prizeTitle');
 d.innerHTML='<div class="prizeHeader">'+symbol('extra')+'<h2 id="prizeTitle">Vừa mở khóa!</h2><p>'+list.length+' phần thưởng mới</p></div><div class="prizeList">'+
  Array.from(groups,([type,{icon,names}])=>'<div>'+picture(icon)+'<div><small>'+type+'</small><b>'+names.join(' • ')+'</b></div></div>').join('')+
  '</div><button class="yellow">Tuyệt quá! '+symbol('next')+'</button>';
 document.body.append(d);
 d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();
 d.showModal();d.querySelector('button').focus({preventScroll:true})
}
