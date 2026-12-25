import {animals} from './sticker-book.js?v=8c9e1f82ed54';
export const EMOTES={
 ...Object.fromEntries(animals.map(a=>[a.key,['',a.name]])),
 cry:['','Khóc'],sad:['','Buồn'],smirk:['','Nhếch mép'],laugh:['','Cười'],
 wave:['👋','vẫy tay chào'],heart:['❤️','thả tim cho'],sparkle:['✨','khen đồ đẹp'],
 cheer:['🔥','cổ vũ'],food:['🧋','mời trà sữa'],invite:['🎮','mời vào phòng']
};
export const chatText=value=>typeof value==='string'?value.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,80):'';
export const reactions=['cry','sad','smirk','laugh'];
// The lobby keeps its messages for twelve hours, a page at a time. An invitation
// is only good while the room behind it can still be open.
export const lobbyChatLife=12*3600000;
export const lobbyPage=50;
export const inviteLife=600000;
// A room is a relay, not a record. Its messages wait on the server just long
// enough to reach everyone inside, then live only in the pages of those people.
export const chatLimit=60;
export const chatLifetime=600000;
export const roomKeep=200;
// Join newly received messages to the ones on screen, in order and only once.
export function mergeChat(list,incoming){
 const known=new Set(list.map(m=>m.id)),added=incoming.filter(m=>!known.has(m.id));
 return added.length?[...list,...added].sort((a,b)=>a.id-b.id):list
}
