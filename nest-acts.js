import {items,styles,rooms,cosy} from './nest-data.js?v=5027aef10d0d';
import {money} from './format.js?v=5027aef10d0d';
import {capacity} from './nest-seats.js?v=5027aef10d0d';
import {canRide,canAct,rides,verbOf} from './nest-play.js?v=5027aef10d0d';
import {canCast} from './nest-spells.js?v=5027aef10d0d';
// What a piece of Tổ Ấm does when somebody uses it, and how that is shown to a
// player who is still thinking about buying it.
const sounds={piano:'t.piano',grand:'t.grand',guitar:'t.guitar',drums:'t.drums',recorder:'t.flute',radio:'t.radio',arcade:'t.arcade',swing:'t.swing',fountain:'t.fountain'};
export const soundOf=id=>items[id].live||items[id].tags.includes('music')?sounds[id]||'soundOn':'';
// How a vehicle sounds when it sets off and when its horn is pressed.
const setsOff={auroragt:'fx:dash',panthergt:'o.hyper',neptunegt:'o.hyper',diamondgt:'o.hyper',dragongt:'o.wyrm',royallimo:'o.limo',novagt:'o.nova',helicopter:'o.heli',biplane:'o.plane',airballoon:'o.burner',gcloud:'fx:dash',sleigh:'o.sleigh',carriage:'o.whinny',moonufo:'o.nova',starshuttle:'o.hyper',mantaship:'o.nova',starsail:'fx:dash',galaxyacht:'o.nova',buffalo:'o.moo',ebike:'o.bike',foodcart:'fx:serve'};
// Every vehicle has a horn of its own, richer the rarer it is: see scripts/sound/horns.py.
// Animals answer with their voice, and the police with its siren.
const voices={pony:'o.whinny',buffalo:'o.moo',police:'o.siren'};
const heldBy={saddle:'o.whinny',bike:'o.bike',kick:'o.skate',board:'o.skate',moto:'o.motor'};
export const startOf=id=>setsOff[id]||heldBy[rides[id].sit]||'o.car';
export const hornOf=id=>voices[id]||'h.'+id;
// [icon, words] for each effect. `now` and `then` are the score of the home
// without and with the piece.
export function effectsOf(it,{now,then,moves}){
 const q=items[it.id],out=[];
 for(const i of then.rooms)if(!now.rooms.includes(i))out.push(['gift','Đủ đồ '+rooms[i].name.toLowerCase()+' <b>+'+money(cosy.room)+'</b>',true]);
 const left=[...now.sets];for(const k of then.sets){const at=left.indexOf(k);if(at<0)out.push(['star','Đủ 5 món '+styles[k]+' <b>+'+money(cosy.set)+'</b>',true]);else left.splice(at,1)}
 if(canRide(it.id))out.push(['wheel',rides[it.id].fly?'Lái bay trên mái nhà':verbOf(it.id)+' quanh sân']);
 else if(canAct(it.id))out.push(['play',verbOf(it.id)]);
 else if(canCast(it.id))out.push(['star','Chạm để '+verbOf(it.id).replace(/^./,c=>c.toLowerCase())]);
 const n=capacity(it.id);
 if(n>1)out.push(['sofa',it.id==='bunk'?'2 tầng · 1 người mỗi tầng':n+' chỗ'+(canRide(it.id)?' gồm cả người lái':'')]);
 if(q.lamp)out.push(['sang','Sáng khi trời tối']);
 if(q.lie&&!canAct(it.id))out.push(['sofa','Nằm nghỉ được']);else if(q.seat&&!canAct(it.id)&&!canRide(it.id)&&!canCast(it.id))out.push(['sofa','Ngồi được']);
 if(q.tags.includes('music'))out.push(['music','Phát nhạc']);
 if(moves)out.push(['swing','Tự chuyển động']);
 if(q.top)out.push(['layers','Đặt đồ nhỏ lên trên']);
 return out
}
