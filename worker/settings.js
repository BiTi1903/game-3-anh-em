import {handTabs,handCatalog} from '../public/hand-fashion.js';
import {options,priceOf,fits} from '../public/closet.js';
import {places} from '../public/places.js';
import {cleanNumbers} from '../public/numbers.js';
import {cleanLook,defaultLook} from '../public/look.js';
import {answer,error} from './responses.js';

export const features={
 map:'Đấu súng',bloom:'Bom Hoa',maze:'Mê cung',cards:'Tiến lên',pool:'Bida',caro:'Cờ caro',
 kitchen:'Bếp',colorFind:'Tìm màu',guard:'Vườn Hộ Vệ',nest:'Tổ Ấm',fame:'Sảnh Danh Vọng',...places,store:'Mua bằng vàng'
};
export const textLimits={welcome:32,enter:22,signup:22,notice:180,help:120};
export const themes=['auto','ocean','peach'];
export const settingKey='public-settings-v1';
export const plain=(s,n)=>typeof s==='string'&&s.length<=n&&!/[<>\u0000-\u001f\u007f]/.test(s);
export const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function catalog(){
 const result=[];
 for(const item of options){
  item.list.forEach((name,i)=>{
   const price=priceOf(item.slot,i);
   const heroes=[0,1].filter(h=>fits(h,item.slot,i));
   if(name&&price&&heroes.length)result.push({key:item.slot+':'+i,name,group:item.name,price,heroes})
  })
 }
 for(const hero of [0,1]){
  handCatalog(hero).forEach((row,index)=>{
   for(const item of row)if(item.price)result.push({key:item.id,name:item.name,group:'Tay bếp · '+handTabs[index],price:item.price,heroes:[hero]})
  })
 }
 return result
}
export function cleanSettings(v){
 if(!record(v)||!themes.includes(v.theme)||typeof v.registration!=='boolean'||!Array.isArray(v.closed)||
    !record(v.labels)||!record(v.prices)||!record(v.text))return;
 const closed=[...new Set(v.closed)];
 if(!closed.every(k=>typeof k==='string'&&Object.hasOwn(features,k)))return;
 const text={},labels={},prices={};
 for(const [k,s] of Object.entries(v.text)){
  if(!Object.hasOwn(textLimits,k)||!plain(s,textLimits[k]))return;
  if(s.trim())text[k]=s.trim()
 }
 for(const [k,s] of Object.entries(v.labels)){
  if(!Object.hasOwn(features,k)||!plain(s,['farm','fish','pets','store'].includes(k)?12:22))return;
  if(s.trim()&&s.trim()!==features[k])labels[k]=s.trim()
 }
 const goods=new Map(catalog().map(o=>[o.key,o.price]));
 for(const [k,n] of Object.entries(v.prices)){
  if(!goods.has(k)||!Number.isSafeInteger(n)||n<1||n>1000000)return;
  if(n!==goods.get(k))prices[k]=n
 }
 // A page opened before the numbers or the colours existed sends none.
 const numbers=cleanNumbers(v.numbers??{}),colors=cleanLook(v.colors);
 if(!numbers||!colors)return;
 return {text,theme:v.theme,colors,registration:v.registration,closed,labels,prices,numbers}
}
export function defaults(){
 return {theme:'auto',colors:defaultLook(),registration:true,closed:[],text:{},labels:{},prices:{},numbers:{}}
}
export async function settings(db){
 const row=await db.prepare('SELECT secret FROM game_settings WHERE key_name=?').bind(settingKey).first();
 if(!row)return {rev:0,settings:defaults()};
 const {rev,settings:saved}=JSON.parse(row.secret);
 return {rev,settings:{...defaults(),...saved}}
}
export async function publicSettings(req,db,topup=false){
 if(req.method!=='POST')return error('Yêu cầu không hợp lệ.',405);
 const {rev,settings:config}=await settings(db);
 return answer({rev,settings:config,topup})
}
