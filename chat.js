import {animals} from './sticker-book.js?v=d81bba9c6991';
export const EMOTES={
 ...Object.fromEntries(animals.map(a=>[a.key,['',a.name]])),
 cry:['','Khóc'],sad:['','Buồn'],smirk:['','Nhếch mép'],laugh:['','Cười'],
 wave:['👋','vẫy tay chào'],heart:['❤️','thả tim cho'],sparkle:['✨','khen đồ đẹp'],
 cheer:['🔥','cổ vũ'],food:['🧋','mời trà sữa'],invite:['🎮','mời vào phòng']
};
export const chatText=value=>typeof value==='string'?value.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,80):'';
export const reactions=['cry','sad','smirk','laugh'];
export const chatLimit=24;
export const chatLifetime=600000;
