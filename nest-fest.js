import {numbers} from './numbers.js?v=1b5bb0da84aa';
import {serverNow} from './clock.js?v=1b5bb0da84aa';
// A party at a home of Tổ Ấm: how long it lasts, the beat everybody hears and
// dances to, and what an invitation says. The screen is in nest-party.js, the
// server side in worker/nest-live.js. A party pays nothing. Its kinds
// and their prices are in nest-galas.js.
export const fest=numbers('nest.party',{area:'nest',title:'Tổ Ấm · Tiệc',note:'Mở tiệc không tốn vàng và không có thưởng. Giá gói tiệc ở nhóm Gói tiệc.'},{
 minutes:[15,'Tiệc Nhà (miễn phí) kéo dài',{unit:'phút',min:1,max:60}],
 works:[24,'Pháo hoa tự bắn mỗi',{unit:'giây',min:8,max:600}],
 wait:[3,'Hai lần bấm pháo hoa cách nhau ít nhất',{unit:'giây',min:1,max:60}],
 pace:[112,'Nhịp nhạc tiệc',{unit:'nhịp/phút',min:70,max:160}],
 heat:[10,'Số lần khuấy động mỗi người để bung đại tiệc',{unit:'lần',min:2,max:60}]
});
// No party is longer than this on the server, whatever a page asks for.
export const festMost=3600;
// An invitation travels like one to a room. A home has no code, so every party
// carries this one and the page goes to whoever sent it.
export const festCode='TOAMTC',festInvite='Mời vào tiệc Tổ Ấm';
// Counted from the clock of the server, so that all guests are on the same beat.
export const beatNow=()=>serverNow()/60000*fest.pace;
// The same rocket for everybody: which one it is by now.
export const volleyNow=()=>Math.floor(serverNow()/1000/fest.works);
export const clockOf=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
