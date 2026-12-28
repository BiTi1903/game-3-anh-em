import * as T from './three.module.min.js?v=ded8bd4f2f74';
import {kit} from './nest-kit.js?v=ded8bd4f2f74';
import {ray} from './nest-fit.js?v=ded8bd4f2f74';
// Cupboards that open while somebody is busy with them. The models stay as they are:
// a door or a drawer in the same colour is laid over the front, with the inside
// behind it, and taken away again afterwards.
//
// door: x and y of its foot in the middle, z of the front, width, height, the side of
// the hinge and what is inside · drawer: the same, and it slides out.
const door=(x,y,z,w,h,hinge,inside)=>({x,y,z,w,h,hinge,inside}),drawer=(x,y,z,w,h,inside='cloth')=>({x,y,z,w,h,inside,out:.17});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const openings={
 fridge:[door(0,.05,.337,.71,1.06,1,'food')],fridgeretro:[door(0,.13,.305,.6,.8,1,'food')],
 wardrobe:[door(-.3,.46,.308,.58,1.46,-1,'dress'),door(.3,.46,.308,.58,1.46,1,'dress')],wardrobe3:[door(-.61,.05,.294,.59,2.08,-1,'dress'),door(.61,.05,.294,.59,2.08,1,'dress')],
 dresser:[drawer(-.255,.59,.242,.48,.21),drawer(.255,.36,.242,.48,.21)],night:[drawer(0,.3,.216,.41,.15,'book')],
 shoebox:[drawer(-.235,.48,.186,.44,.33,'shoe')],tuche:[door(-.55,.16,.245,.5,.86,-1,'book')],microwave:[door(-.07,.04,.178,.32,.22,-1,'warm')],
 shelfcube:[drawer(0,.43,.178,.33,.3,'toy')]
};
const bright=[0xf28da2,0x7fc4e8,0xffd36b,0x8ccf9a,0xc2a2ec,0xffa86b];
const insides={
 food(k,w,h){
  k.box(0,0,0,w,h,.006,[0xeaf6ff,'glow'],.004);
  for(const [i,y] of [.05,.36,.66].entries()){
   k.box(0,h*y,.02,w*.94,.014,.05,[0xcfe3ee,'glass'],.004);
   for(let n=0;n<4;n++){const x=-w*.33+n*w*.22,c=bright[(n*2+i)%6];if((n+i)%3===0)k.cyl(x,h*y+.016,.032,.034,.15,[c,'gloss'],{top:.022,s:12});else if((n+i)%3===1)k.ball(x,h*y+.06,.03,.045,.045,.035,[c,'gloss'],10);else k.box(x,h*y+.016,.03,.09,.1,.05,[c,'gloss'],.01)}
  }
 },
 dress(k,w,h){
  k.box(0,0,0,w,h,.006,[0x6b4a32,'wood'],.004);k.rod(-w*.46,h*.9,.03,w*.46,h*.9,.03,.012,[0xd9b45c,'metal']);
  const n=5;for(let i=0;i<n;i++){const x=-w*.36+i*w*.18,c=[bright[(i*2+1)%6],'cloth'],l=h*(.42+.12*(i%3));k.rod(x,h*.9,.03,x,h*.86,.03,.005,[0xd9b45c,'metal']);k.box(x,h*.86-l,.032,w*.15,l,.05,c,.02);k.box(x,h*.86-.09,.034,w*.19,.08,.055,c,.024)}
  for(let i=0;i<3;i++)k.box(-w*.3+i*w*.3,.01,.03,w*.24,.07,.05,[bright[i+2],'cloth'],.02)
 },
 warm(k,w,h){k.box(0,0,0,w,h,.006,[0xffd78a,'glow'],.004);k.cyl(0,.03,.03,.09,.012,[0xffffff,'gloss'],{s:16});k.ball(0,.06,.03,.06,.035,.03,[0xc98a4e,'cloth'],10)},
 cloth(k,w,h,d){for(let i=0;i<4;i++)k.box(-w*.34+i*w*.227,h*.35,-d*.5,w*.2,h*.48,d*.8,[bright[i],'cloth'],.02)},
 book(k,w,h,d=0){for(let i=0;i<5;i++)k.box(-w*.34+i*w*.17,d?h*.3:h*.1,d?-d*.5:.03,w*.13,d?h*.55:h*(.3+.05*(i%3)),d?d*.6:.05,bright[(i*2)%6],.006);if(!d)k.box(0,0,0,w,h,.006,[0x5a3a28,'wood'],.004)},
 shoe(k,w,h,d){for(const s of [-1,1])for(const o of [-1,1]){const c=[bright[s>0?1:0],'cloth'];k.ball(s*w*.22+o*.045,h*.5,-d*.45,.035,.04,.07,c,9)}},
 toy(k,w,h,d){for(let i=0;i<4;i++)k.ball(-w*.28+i*w*.19,h*.85,-d*(.35+.3*(i%2)),.05,.05,.05,[bright[i],'gloss'],10)}
};
// Returns a function that takes how far everything is open, from 0 to 1, and
// clears up when it gets null. `host` has world, paint, bodies and home.
export function opening(it,host){
 const list=openings[it.id],b=host.bodies.get(it.n);if(!list||!b||it.hung)return null;
 const all=new T.Group(),leaves=[],made=[];
 const mesh=(to,draw)=>{const k=kit(11);draw(k);const g=k.finish(false);for(const key of ['solid','glass'])if(g[key]){const m=new T.Mesh(g[key],host.paint[key]);m.castShadow=key==='solid';m.receiveShadow=true;m.raycast=()=>{};to.add(m);made.push(g[key])}};
 for(const o of list){
  const seen=ray(it.id,o.x+o.w*.31,o.y+o.h*.3,o.z+.4,0,0,-1,1),tint=new T.Color(...(seen?.color||[1,1,1])).getHex(),leaf=new T.Group();
  all.add(leaf);
  if(o.out){
   const d=.2;leaf.position.set(o.x,o.y,o.z);
   mesh(leaf,k=>{k.box(0,0,.012,o.w,o.h,.026,tint,.012);k.ball(0,o.h*.55,.034,.02,.02,.02,[0xe0b04c,'metal'],9);k.box(0,.01,-d/2,o.w*.94,.012,d,tint,.004);for(const s of [-1,1])k.box(s*o.w*.46,.01,-d/2,.014,o.h*.62,d,tint,.004);insides[o.inside](k,o.w*.9,o.h,d)});
   leaves.push(u=>{leaf.position.z=o.z-.012+o.out*u})
  }else{
   const inner=new T.Group();inner.position.set(o.x,o.y,o.z);all.add(inner);mesh(inner,k=>insides[o.inside](k,o.w*.96,o.h*.98));
   leaf.position.set(o.x+o.hinge*o.w/2,o.y,o.z+.004);
   mesh(leaf,k=>{k.box(-o.hinge*o.w/2,0,.012,o.w,o.h,.028,tint,.012);k.rod(-o.hinge*(o.w-.07),o.h*.42,.045,-o.hinge*(o.w-.07),o.h*.62,.045,.01,[0xd9c08a,'metal'])});
   leaves.push(u=>{leaf.rotation.y=o.hinge*1.85*u;inner.visible=u>.02})
  }
 }
 host.world.add(all);
 const move=open=>{
  if(open===null){all.removeFromParent();for(const g of made)g.dispose();return}
  const u=open*open*(3-2*open);all.position.copy(b.position);all.rotation.copy(b.rotation);all.scale.copy(b.scale);for(const leaf of leaves)leaf(u)
 };
 // What moves, for the renderer that keeps the rest as a picture.
 move.body=all;return move
}
// How far it stands open `u` seconds after somebody came to it. For a drink the door
// opens, the cup comes out and the door shuts again.
export const openAt=(a,u)=>clamp(a.arms==='sip'?Math.min(u*1.6-.3,(2.7-u)*1.6):u*1.6-.3,0,1);
