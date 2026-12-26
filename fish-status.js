// What the keeper can do now: which fish is free, which food is left, which page is still locked.
// Questions and small writers only. Nothing here opens or draws a page.
import {amount,withIcons,writeLine} from './resources.js?v=84ef87604b26';
import {dishes,stockOf} from './fish-food.js?v=84ef87604b26';
import {isOpen,lockText} from './journey.js?v=84ef87604b26';
import {hungerStage} from './aquarium.js?v=84ef87604b26';

export function fishStatus(app){
 const {ui,user,$,save,tank,book}=app;
 function remember(){
  if(user.reefFocus===ui.active.key)return;
  user.reefFocus=ui.active.key;save()
 }
 const busy=f=>f.key===tank.dive?.key;
 const tired=f=>!busy(f)&&hungerStage(f)===2;
 const gardenFood=()=>user.farm?.food||0;
 const canServe=(i=ui.dish)=>stockOf(tank,i)>0;
 const anyFood=()=>dishes.some((_,i)=>canServe(i));
 function writeAmount(q,type,value,label=false,prefix=''){
  const el=$(q),key=[type,value,label,prefix].join('/');
  if(el.dataset.amount!==key){el.innerHTML=prefix+amount(type,value,label);el.dataset.amount=key}
 }
 const write=(q,text)=>writeLine($(q),text);
 const paint=html=>{book.innerHTML=withIcons(html)};
 const tools=[1,2,16,4,8,2];
 // The character level opens three of the tools for a new player. The tank's own
 // steps still come first in the list of reasons once that level is reached.
 const levelLock=tab=>{
  const key=[,,'breed','dive','decor'][tab];
  return key&&!isOpen(user,key)?lockText(key):''
 };
 function free(f){return !ui.feeding&&!busy(f)}
 return {remember,busy,tired,gardenFood,canServe,anyFood,writeAmount,write,paint,tools,levelLock,free};
}
