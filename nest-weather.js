import {numbers} from './numbers.js?v=7f1d1e8618df';
// The sky over every home of Tổ Ấm. Time, weather and season come from the
// clock alone, so friends who visit each other stand under the same sky. `look`
// is what a scene asks for: hour, sky and season, each 'auto' or fixed.
export const hourNames={auto:'Tự động',sang:'Ban ngày',chieu:'Hoàng hôn',toi:'Buổi tối'};
export const skyNames={auto:'Tự động',nang:'Trời nắng',may:'Nhiều mây',mua:'Trời mưa',giong:'Mưa giông',suong:'Sương mù',tuyet:'Tuyết rơi',bao:'Bão tuyết'};
export const seasonNames={auto:'Tự động',xuan:'Mùa xuân',ha:'Mùa hạ',thu:'Mùa thu',dong:'Mùa đông'};
const weathers=Object.keys(skyNames).slice(1),seasons=Object.keys(seasonNames).slice(1);
const odds={names:weathers.map(k=>skyNames[k]),unit:'phần',max:1000};
export const climate=numbers('nest.weather',{area:'nest',title:'Tổ Ấm · Ngày đêm, mùa và thời tiết',note:'Số phần càng lớn thì kiểu trời đó càng hay gặp. Chỉ đổi cảnh vật, không đổi điểm hay thưởng.'},{
 day:[48,'Một ngày đêm dài',{time:'m',min:4,max:1440}],
 spell:[10,'Mỗi kiểu trời kéo dài',{time:'m',min:2,max:720}],
 season:[24,'Mỗi mùa dài',{time:'h',min:1,max:2160}],
 xuan:[[36,24,20,4,16,0,0],'Mùa xuân',odds],
 ha:[[48,14,16,22,0,0,0],'Mùa hạ',odds],
 thu:[[34,30,18,4,14,0,0],'Mùa thu',odds],
 dong:[[24,18,0,0,12,30,16],'Mùa đông',odds]
});
const minute=60000;
// Nobody chooses the sky over a home: it changes by itself, for everybody at
// once. Homes that kept a sky of their own from before follow the clock, too.
// Only the rooms of guests and a lamp on trial ask for a certain light.
export const openSky=()=>({hour:'auto',sky:'auto',season:'auto'});
// A number from 0 to 1 that is the same on every device.
function chance(n){let h=Math.imul(n^0x5bf03635,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return ((h^h>>>16)>>>0)/4294967296}
export const seasonAt=now=>seasons[Math.floor(now/(climate.season*60*minute))%4];
export function weatherAt(now){
 const long=climate.spell*minute,n=Math.floor(now/long),list=climate[seasonAt(n*long)],all=list.reduce((a,b)=>a+b,0);let at=chance(n)*all;
 const i=list.findIndex(v=>(at-=v)<0);return weathers[Math.max(0,i)]
}
// Hours from 0 to 24. The night takes under a third of the day.
export function hourAt(now){const u=now/(climate.day*minute)%1;return u<.7?5.5+u/.7*13.5:(19+(u-.7)/.3*10.5)%24}
const fixed={sang:14,chieu:17.5,toi:22};
// What to draw now. `calm` is the bright, dry light for building and decorating.
export function airNow(look,{now=Date.now(),calm=false}={}){
 const {hour,sky,season}=look;
 const t=hour!=='auto'?fixed[hour]:calm?14:hourAt(now);
 const current=sky!=='auto'?sky:calm?'nang':weatherAt(now),part=season==='auto'?seasonAt(now):season;
 // The first part of a sunny spell after rain. The window is shared with visitors.
 const spell=climate.spell*minute;
 const after=!calm&&sky==='auto'&&part!=='dong'&&t>=6.4&&t<18&&current==='nang'&&
  now%spell<Math.min(3*minute,spell/3)&&['mua','giong'].includes(weatherAt(now-spell));
 return {t,sky:current,season:part,after}
}
export const nextSky=(now=Date.now())=>climate.spell*minute-now%(climate.spell*minute);
export const partOf=t=>t<5||t>=19?'toi':t<16.6?'sang':'chieu';
const parts=t=>t<4.8||t>=19?'Buổi tối':t<7?'Bình minh':t<11?'Buổi sáng':t<13.5?'Buổi trưa':t<16.6?'Buổi chiều':'Hoàng hôn';
export const airWords=({t,sky,season})=>seasonNames[season]+', '+parts(t).toLowerCase()+', '+skyNames[sky].toLowerCase()+'.';
