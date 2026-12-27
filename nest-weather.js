import {numbers} from './numbers.js?v=74445d3fbd6d';
import {serverNow} from './clock.js?v=74445d3fbd6d';
// The sky over every home of Tổ Ấm. Time, weather and season come from the
// clock alone, the one of the server, so friends who visit each other stand under the same sky. `look`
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
 dong:[[24,18,0,0,12,30,16],'Mùa đông',odds],
 turn:[120,'Trời chuyển dần từ kiểu này sang kiểu khác trong',{time:'s',min:10,max:900}],
 beast:[3,'Rồng hoặc cá voi ngân hà bay qua, trung bình mỗi',{time:'m',min:1,max:240}],
 trail:[60,'Dải thú chạy hiện trong',{time:'s',min:10,max:300}],
 rest:[5,'Nghỉ giữa hai dải thú chạy',{time:'m',min:1,max:60}]
});
const minute=60000;
// Nobody chooses the sky over a home: it changes by itself, for everybody at
// once. Homes that kept a sky of their own from before follow the clock, too.
// Only the rooms of guests and a lamp on trial ask for a certain light.
export const openSky=()=>({hour:'auto',sky:'auto',season:'auto'});
// A number from 0 to 1 that is the same on every device.
export function chance(n){let h=Math.imul(n^0x5bf03635,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return ((h^h>>>16)>>>0)/4294967296}
export const seasonAt=now=>seasons[Math.floor(now/(climate.season*60*minute))%4];
export function weatherAt(now){
 const long=climate.spell*minute,n=Math.floor(now/long),list=climate[seasonAt(n*long)],all=list.reduce((a,b)=>a+b,0);let at=chance(n)*all;
 const i=list.findIndex(v=>(at-=v)<0);return weathers[Math.max(0,i)]
}
// Hours from 0 to 24. The night takes under a third of the day.
export function hourAt(now){const u=now/(climate.day*minute)%1;return u<.7?5.5+u/.7*13.5:(19+(u-.7)/.3*10.5)%24}
const fixed={sang:14,chieu:17.5,toi:22};
// A random phase shared by the whole street. New route and herd offset per
// pass, never a local timer that starts over on entry or at nightfall.
export function trailAt(now){
 const duration=climate.trail*1000,period=duration+climate.rest*minute;
 const elapsed=now+Math.floor(chance(8351)*period),n=Math.floor(elapsed/period),age=elapsed-n*period;
 if(age>=duration)return null;
 const fade=Math.min(1,age/3200,(duration-age)/4200);
 return {n,age:age/1000,alpha:fade*fade*(3-2*fade),turned:chance(n+341)<.5,phase:chance(n+127)*Math.PI*2}
}
// The dragon of the day and the galaxy whale of the night cross the sky once in
// each stretch of time, never at the same moment of it and for all friends at once.
// Which side of the homes a pass takes and how it bends, for all players alike. In six
// passes it comes twice behind them, twice in front and once past each end of the street.
const sides=['back','front','right','back','front','left'];
export function courseOf(n,salt=0){
 const from=n-((n%6)+6)%6,order=sides.map((side,i)=>[side,chance(from+i+5201+salt)]).sort((a,b)=>a[1]-b[1]),roll=k=>chance(n*7+k+salt);
 return {side:order[n-from][0],out:roll(1),up:roll(2),slant:roll(3)*2-1,wave:roll(4),phase:roll(5)*Math.PI*2}
}
export function passAt(now){const long=climate.beast*minute,n=Math.floor(now/long);return {n,at:Math.round((n+.3+.4*chance(n+7919))*long)}}
// The flight that is in the air now, if any. half: how many seconds it takes to come
// and again to go. When they come very often each one flies faster.
export function flightAt(now,half){
 const long=climate.beast*minute,pace=Math.max(1,half*1000/(long*.28));
 for(const k of [0,-1,1]){const q=passAt(now+k*long);if(Math.abs(now-q.at)*pace<half*1000)return {...q,pace}}
 return null
}
// What to draw now. `calm` is the bright, dry light for lessons. While one kind of
// weather or one season turns into the next, `from`, `to` and `fading` say what is on
// its way out, what comes and how far the change is, from 0 to 1.
export function airNow(look,{now=serverNow(),calm=false}={}){
 const {hour,sky,season}=look;
 const t=hour!=='auto'?fixed[hour]:calm?14:hourAt(now);
 const current=sky!=='auto'?sky:calm?'nang':weatherAt(now),part=season==='auto'?seasonAt(now):season;
 // The first part of a sunny spell after rain. The window is shared with visitors.
 const spell=climate.spell*minute,into=now%spell,turn=Math.min(climate.turn*1000,spell/2);
 const after=!calm&&sky==='auto'&&part!=='dong'&&t>=6.4&&t<18&&current==='nang'&&
  into>=turn*.6&&into<turn*.6+Math.min(3*minute,spell/3)&&['mua','giong'].includes(weatherAt(now-spell));
 const air={t,sky:current,season:part,after};
 if(calm)return air;
 // A new season comes in slowly, over five times as long.
 const year=climate.season*60*minute,grow=Math.min(turn*5,year/4),old={sky:sky==='auto'&&into<turn?weatherAt(now-into-1):current,season:season==='auto'&&now%year<grow?seasonAt(now-year):part};
 if(old.sky!==current||old.season!==part){
  air.from=old;air.to={sky:current,season:part};air.fading={sky:old.sky===current?1:into/turn,season:old.season===part?1:now%year/grow};
  // What people call the weather changes when they can see it.
  if(air.fading.sky<.42)air.sky=old.sky
 }
 return air
}
export const nextSky=(now=serverNow())=>climate.spell*minute-now%(climate.spell*minute);
export const partOf=t=>t<5||t>=19?'toi':t<16.6?'sang':'chieu';
const parts=t=>t<4.8||t>=19?'Buổi tối':t<7?'Bình minh':t<11?'Buổi sáng':t<13.5?'Buổi trưa':t<16.6?'Buổi chiều':'Hoàng hôn';
// No sun shines at night: a clear sky is called clear then.
const skyWord=(sky,t)=>sky==='nang'&&partOf(t)==='toi'?'trời quang':skyNames[sky].toLowerCase();
export const airWords=({t,sky,season})=>seasonNames[season]+', '+parts(t).toLowerCase()+', '+skyWord(sky,t)+'.';
