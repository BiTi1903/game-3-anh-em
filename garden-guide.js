import {serverNow} from './clock.js?v=a2fccc68a4e3';
import {span} from './farm-controls.js?v=a2fccc68a4e3';
import {orders,recipes,crops,gates} from './farm.js?v=a2fccc68a4e3';

export function petName(value){
 const s=typeof value==='string'?value.normalize('NFC').trim().replace(/ +/g,' '):'';
 return /^[\p{L}\p{N}][\p{L}\p{N} .-]{0,13}$/u.test(s)?s:''
}

export function nextFood(f,now=serverNow()){
 const i=f.plots.reduce((first,p,i)=>p&&(first<0||p.ready<f.plots[first].ready)?i:first,-1);
 if(i<0)return {label:'Gieo cà rốt cho Pet',i};
 const p=f.plots[i],name=crops[p.crop].name.toLowerCase();
 return {i,label:p.ready<=now?'Hái '+name+' cho Pet':'Xem '+name+' · '+span(p.ready-now)}
}

// Order indices rotate after delivery. Never redirect a pin to a new customer.
export function pinned(f,pin,now=serverNow()){
 if(!pin||!Number.isInteger(pin.index)||pin.index<0)return;
 const {index,kind}=pin;
 let item;
 if(kind==='recipe'){
  item=recipes[index];
  if(!item||item.need>f.harvests)return
 }else if(kind==='order'&&pin.turn===f.delivered&&f.harvests>=gates.deliver){
  const row=orders(f)[index];if(!row)return;
  item={name:row[0],uses:row[1]}
 }else return;
 const missing=item.uses.filter(([id,n])=>f.stock[id]<n);
 const ready=f.plots.findIndex(p=>p&&p.ready<=now&&missing.some(([id])=>p.crop===id));
 const grow=missing[0]?.[0];
 const hint=ready>=0?'Hái '+crops[f.plots[ready].crop].name:grow!=null?'Thiếu '+crops[grow].name:'Đã đủ';
 return {...item,ready,grow,hint,kind,index}
}
