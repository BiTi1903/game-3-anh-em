import {petLevel,gardenState} from './farm.js?v=2c96d578964c';
import {cleanLook,lookFor,retiredKey,offer} from './closet.js?v=2c96d578964c';
export const petMilestones=[1,2,4,6,9,10];
export function evolution(user,id=user.look[32]){
 if(!id||!offer(user,32,id).owned)return 0;
 return user.farm.awakened?.includes(id)?10:petLevel(user,id)-1
}
export const genders=['Nữ','Nam'];
export const choices=[1,0];
export function initialLook(hero){
 const look=cleanLook();
 look[29]=1;look[30]=2;look[31]=2;
 // Basic outfits only. The third person on the welcome banner is decorative.
 if(hero===1){
  look[15]=8;look[21]=2;look[48]=2
 }else{
  look[7]=2;look[9]=1;look[21]=1;look[23]=1;look[24]=2;
  look[48]=1
 }
 return look
}
export function player(data={}){
 const u={name:'Tân Binh',hero:0,xp:0,coins:0,gems:30,gun:Array.from({length:4},()=>[0,0,0]),
  owned:Array(7).fill(0),sound:true,rounds:0,kills:0,wins:0,...data};
 delete u.assist;delete u.gunView;
 const old=u.hero;
 u.hero=old===1||old===3?1:0;
 if(old===2||old===3){
  u.gun[u.hero]=u.gun[u.hero].map((n,i)=>Math.max(n,u.gun[old]?.[i]||0));
  if(u.heroNames?.[old])u.heroNames[u.hero]=u.heroNames[old]
 }
 u.look=Array.isArray(u.look)?lookFor(u.hero,u.look):initialLook(u.hero);
 if(u.farm)u.farm=gardenState(u.farm);
 if(!offer(u,32,u.look[32]).owned)u.look[32]=0;
 if(Array.isArray(u.purchases))u.purchases=u.purchases.filter(k=>!retiredKey(k));
 if(Array.isArray(u.favorites))u.favorites=u.favorites.map(l=>lookFor(u.hero,l));
 u.look[51]=evolution(u);
 u.looks={[u.hero]:u.look};
 return u
}
