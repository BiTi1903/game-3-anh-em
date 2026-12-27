import * as T from './three.module.min.js?v=160d67ce0a0f';
import {kit} from './nest-kit.js?v=160d67ce0a0f';
// What a player holds while they are busy: a book, a cup, a watering can. Every
// model stands upright and points forward. It hangs on the forearm, so it follows
// the gesture by itself, on this screen and on everybody else's.
const W=0xfffcf3,steel=[0xc9d2da,'metal'],wood=[0xb9804a,'wood'];
const draw={
 cup(k){k.lathe(0,-.06,0,[[0,0],[.045,0],[.062,.05],[.066,.12],[.056,.12],[.05,.03],[0,.03]],[0x4fa8e8,'gloss'],16);k.cyl(0,.03,0,.054,.012,0x7a4a2c,{s:14});k.tube([[.055,.03,0],[.105,.02,0],[.1,-.03,0],[.05,-.03,0]],.011,[0x4fa8e8,'gloss'],{steps:8,s:6})},
 can(k){const c=[0x58b8a6,'gloss'];k.cyl(0,-.1,.02,.09,.17,c,{s:16});k.tube([[0,-.04,.1],[0,.0,.2],[0,.09,.29]],.022,c,{steps:8,s:7});k.at(0,.09,.29,{rx:.7},()=>k.cyl(0,0,0,.03,.03,[0xf4c95d,'gloss'],{top:.05,s:12}));k.tube([[0,.06,-.06],[0,.15,-.05],[0,.15,.06],[0,.07,.09]],.013,c,{steps:9,s:6})},
 comb(k){k.box(0,-.05,0,.03,.12,.024,[0xff9cc0,'gloss'],.01);k.box(0,.06,0,.036,.15,.05,[0xff9cc0,'gloss'],.014);for(let i=0;i<5;i++)k.box(0,.075+i*.027,.035,.026,.008,.04,W,.002)},
 spoon(k){k.rod(0,-.05,0,0,.14,.02,.009,steel);k.ball(0,.17,.03,.03,.042,.014,steel,10)},
 knife(k){k.box(0,-.03,-.02,.026,.05,.12,wood,.01);k.box(0,-.035,.13,.008,.065,.2,steel,.002)},
 brush(k){k.rod(0,-.08,-.03,0,.13,.05,.012,wood);k.at(0,.12,.046,{rx:.36},()=>{k.cyl(0,0,0,.016,.03,steel,{s:9});k.cyl(0,.028,0,.018,.06,0x4f8fe0,{top:.006,s:9})})},
 book(k){for(const s of [-1,1])k.at(0,0,0,{ry:-s*.32},()=>{k.box(s*.105,-.13,-.008,.21,.26,.012,0xd9574a,.004);k.box(s*.1,-.12,.006,.19,.24,.02,W,.004);for(let i=0;i<5;i++)k.box(s*.1,-.07+i*.035,.026,.13,.006,.002,0xb9b4a8,0)})}
};
const drawn=new Map(),shape=name=>{if(!drawn.has(name)){const k=kit(5);draw[name](k);drawn.set(name,k.finish(false).solid)}return drawn.get(name)};
export const propNames=Object.keys(draw);
// Give somebody one of these, or take it away again with no name.
export function handOver(actor,name='',paint){
 if((actor.held?.name||'')===name)return false;
 actor.held?.removeFromParent();actor.held=null;
 const hand=name==='book'?actor.a:actor.wrists?.[1];if(!name||!hand)return true;
 const m=actor.held=new T.Mesh(shape(name),paint.solid);m.name=name;m.castShadow=true;m.raycast=()=>{};
 if(name==='book'){m.position.set(0,.76,.4);m.rotation.set(-.62,Math.PI,0)}else{m.position.set(.022,-.18,.07);m.rotation.x=Math.PI/2;m.scale.setScalar(name==='can'?1.15:1.45)}
 hand.add(m);return true
}
