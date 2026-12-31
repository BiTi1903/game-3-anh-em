import * as T from './three.module.min.js?v=c8cc55aee686';
import {kit} from './nest-kit.js?v=c8cc55aee686';
import {items} from './nest-data.js?v=c8cc55aee686';
import {model} from './nest-models.js?v=c8cc55aee686';
// What a player holds while they are busy: a book, a cup, a watering can, and the
// stool under somebody who plays the piano. Every model stands upright and points
// forward. It hangs on the forearm, so it follows
// the gesture by itself, on this screen and on everybody else's.
const W=0xfffcf3,steel=[0xc9d2da,'metal'],wood=[0xb9804a,'wood'];
const draw={
 cup(k){k.lathe(0,-.06,0,[[0,0],[.045,0],[.062,.05],[.066,.12],[.056,.12],[.05,.03],[0,.03]],[0x4fa8e8,'gloss'],16);k.cyl(0,.03,0,.054,.012,0x7a4a2c,{s:14});k.tube([[.055,.03,0],[.105,.02,0],[.1,-.03,0],[.05,-.03,0]],.011,[0x4fa8e8,'gloss'],{steps:8,s:6})},
 can(k){const c=[0x58b8a6,'gloss'];k.cyl(0,-.1,.02,.09,.17,c,{s:16});k.tube([[0,-.04,.1],[0,.0,.2],[0,.09,.29]],.022,c,{steps:8,s:7});k.at(0,.09,.29,{rx:.7},()=>k.cyl(0,0,0,.03,.03,[0xf4c95d,'gloss'],{top:.05,s:12}));k.tube([[0,.06,-.06],[0,.15,-.05],[0,.15,.06],[0,.07,.09]],.013,c,{steps:9,s:6})},
 comb(k){k.box(0,-.05,0,.03,.12,.024,[0xff9cc0,'gloss'],.01);k.box(0,.06,0,.036,.15,.05,[0xff9cc0,'gloss'],.014);for(let i=0;i<5;i++)k.box(0,.075+i*.027,.035,.026,.008,.04,W,.002)},
 spoon(k){k.rod(0,-.05,0,0,.14,.02,.009,steel);k.ball(0,.17,.03,.03,.042,.014,steel,10)},
 knife(k){k.box(0,-.03,-.02,.026,.05,.12,wood,.01);k.box(0,-.035,.13,.008,.065,.2,steel,.002)},
 cue(k){k.rod(.2,.98,-.5,-.03,.99,.72,.02,wood,{top:.009});k.rod(-.03,.99,.72,-.033,.99,.74,.01,W)},
 brush(k){k.rod(0,-.08,-.03,0,.13,.05,.012,wood);k.at(0,.12,.046,{rx:.36},()=>{k.cyl(0,0,0,.016,.03,steel,{s:9});k.cyl(0,.028,0,.018,.06,0x4f8fe0,{top:.006,s:9})})},
 book(k){for(const s of [-1,1])k.at(0,0,0,{ry:-s*.32},()=>{k.box(s*.105,-.13,-.008,.21,.26,.012,0xd9574a,.004);k.box(s*.1,-.12,.006,.19,.24,.02,W,.004);for(let i=0;i<5;i++)k.box(s*.1,-.07+i*.035,.026,.13,.006,.002,0xb9b4a8,0)})},
 mallet(k){k.rod(0,-.1,0,0,.2,0,.008,[0xf0d8b2,'wood']);k.ball(0,.22,0,.032,.032,.032,[0xff5f8f,'cloth'],10)},
 sticks(k){k.rod(0,-.09,0,0,.27,0,.014,[0xe0b070,'wood'],{top:.009});k.ball(0,.278,0,.015,.02,.015,W,8)},
 // The seat is at zero, the feet a stool's height below it.
 stool(k){const gold=[0xe8bf5a,'metal'];k.pad(0,-.075,0,.4,.09,.32,[0xc4476a,'cloth'],.4,18);k.box(0,-.1,0,.38,.035,.3,[0xfff4e2,'gloss'],.012);k.tube([[-.19,-.035,.15],[.19,-.035,.15]],.006,gold,{steps:3,s:5});for(const x of [-1,1])for(const z of [-1,1]){k.lathe(x*.155,-.42,z*.115,[[.014,0],[.02,.02],[.014,.06],[.024,.2],[.018,.24],[.03,.33]],[0xfff4e2,'gloss'],10);k.ball(x*.155,-.41,z*.115,.02,.014,.02,gold,8)}},
 guitar(k){
  const body=[[-.2,0],[-.17,-.12],[-.08,-.17],[.08,-.17],[.17,-.12],[.2,0],[.17,.1],[.12,.16],[.15,.24],[.12,.32],[.05,.35],[-.05,.35],[-.12,.32],[-.15,.24],[-.12,.16],[-.17,.1]];
  k.slab(0,0,-.045,body,1,1,.09,[0xe0934a,'wood'],.018);k.dot(0,.1,.047,.055,0x4a2f22,16);k.box(0,-.05,.047,.15,.02,.015,[0x6b4128,'wood'],.004);k.box(0,.15,.04,.05,.55,.025,[0x6b4128,'wood'],.008);k.box(0,.69,.03,.08,.13,.025,[0x4a2f22,'wood'],.01);
  for(let i=0;i<4;i++)k.rod(-.015+i*.01,-.04,.066,-.015+i*.01,.72,.062,.0016,steel,{s:4});for(const s of [-1,1])for(let i=0;i<3;i++)k.ball(s*.05,.71+i*.04,.04,.012,.009,.009,steel,6)
 }
};
// The hip of a sitting player and the size of a player at home: nest-play.js bends
// them to a stool of .42, drawn for somebody of four fifths.
const hip=.26,home=.72,fit=.8;
const drawn=new Map(),shape=name=>{if(!drawn.has(name)){const k=kit(5);draw[name](k);drawn.set(name,k.finish(false).solid)}return drawn.get(name)};
export const propNames=Object.keys(draw);
// Give somebody one of these, or take it away again with no name. With `thing`, a
// piece of the home, they hold that very piece at the size it has on the table.
export function handOver(actor,name='',paint,thing=null){
 const key=thing?thing.id+':'+(thing.c||0)+':'+(thing.s||100):name;
 if((actor.held?.name||'')===key)return false;
 actor.held?.userData.twin?.removeFromParent();actor.held?.removeFromParent();actor.held=null;
 const chest=!!thing&&name!=='cup',hand=['book','cue','stool','guitar'].includes(name)||chest?actor.a:actor.wrists?.[1];if(!key||!hand)return true;
 const m=actor.held=new T.Mesh(thing?model(thing.id,thing.c||0).solid:shape(name),paint.solid);m.name=key;m.castShadow=true;m.raycast=()=>{};
 const own=thing?(thing.s||100)/72:1;
 if(chest){m.scale.setScalar(own);m.position.set(0,.71-items[thing.id].h*own*.42,.33)}
 else if(name==='cue');
 else if(name==='stool'){m.position.set(0,hip/home,-.02);m.scale.setScalar(1/(home*fit))}
 else if(name==='guitar'){m.position.set(.06,.62,.27);m.rotation.z=1.15;m.scale.setScalar(.95)}
 else if(name==='book'){m.position.set(0,.76,.4);m.rotation.set(-.62,Math.PI,0)}
 // A handle lies in the palm: what is held stands upright while the forearm points ahead.
 else{m.position.set(.022,-.18,.07);m.rotation.x=Math.PI/2;m.scale.setScalar(thing?own:name==='can'?1.15:1.45);if(thing)m.position.z+=.03}
 // The other stick is in the other hand.
 if(name==='sticks'){const twin=m.userData.twin=m.clone(false);twin.userData={};twin.raycast=()=>{};twin.position.x*=-1;actor.wrists[0].add(twin)}
 hand.add(m);return true
}
