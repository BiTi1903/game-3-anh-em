import {cols,rows,plants} from './guard-data.js?v=046799bbb8cd';
import {icy} from './guard-rules.js?v=046799bbb8cd';
import {picture} from './picture.js?v=046799bbb8cd';
import {produce} from './planters.js?v=046799bbb8cd';
// Drawing for Vườn Hộ Vệ. Every figure is painted once into its own small
// canvas and copied afterwards, so a crowded lawn costs little more than an
// empty one. A foe's unit is half the width of its body, feet at y=1.
const TAU=Math.PI*2;
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

function ball(c,x,y,rx,ry,light,mid,dark,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(rx,ry);
 const g=c.createRadialGradient(-.35,-.45,.05,0,0,1.05);
 g.addColorStop(0,light);g.addColorStop(.55,mid);g.addColorStop(1,dark);
 c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()
}
const oval=(c,x,y,rx,ry,fill,turn=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU);c.fill()};
function shape(c,fill,path){c.fillStyle=fill;c.fill(new Path2D(path))}
function line(c,color,width,path){c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(path))}
function star(c,x,y,r,fill,inner=.5,points=5){
 c.fillStyle=fill;c.beginPath();
 for(let i=0;i<points*2;i++){
  const a=-Math.PI/2+i*Math.PI/points,d=i%2?r*inner:r;
  c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
 }
 c.closePath();c.lineJoin='round';c.fill()
}
// A pear-shaped plush body that looks to the left.
function body(c,[light,mid,dark],belly,squeeze=1){
 const g=c.createRadialGradient(-.35,-.45,.1,0,0,1.25);
 g.addColorStop(0,light);g.addColorStop(.6,mid);g.addColorStop(1,dark);
 c.fillStyle=g;c.beginPath();
 c.moveTo(0,-1.02);
 c.bezierCurveTo(.62*squeeze,-1.02,.86*squeeze,-.45,.94*squeeze,.2);
 c.bezierCurveTo(1.02*squeeze,.78,.6,.98,0,.98);
 c.bezierCurveTo(-.6,.98,-1.02*squeeze,.78,-.94*squeeze,.2);
 c.bezierCurveTo(-.86*squeeze,-.45,-.62*squeeze,-1.02,0,-1.02);
 c.fill();
 if(belly){c.globalAlpha=.85;oval(c,-.14,.46,.58*squeeze,.42,belly);c.globalAlpha=1}
 c.globalAlpha=.35;oval(c,-.38*squeeze,-.62,.2,.11,'#fff',-.6);c.globalAlpha=1
}
function eye(c,x,y,r,mood=0,iris='#2b1c3d'){
 oval(c,x,y,r,r*1.12,'#fffdf5');
 oval(c,x-r*.24,y+r*.08,r*.6,r*.72,iris);
 oval(c,x-r*.45,y-r*.22,r*.24,r*.26,'#fff');
 oval(c,x-r*.02,y+r*.38,r*.11,r*.11,'#ffffffb0');
 if(mood){
  // A soft lid gives each kind its temper without an angry outline.
  c.save();c.beginPath();c.ellipse(x,y,r*1.06,r*1.18,0,0,TAU);c.clip();
  c.translate(x,y-r*1.15);c.rotate(mood);c.fillStyle=c.lid||'#0003';c.fillRect(-r*2,-r*1.4,r*4,r*1.9);c.restore()
 }
}
function face(c,lid,{y=-.24,r=.27,gap=.33,x=-.2,mood=.34,mouth='tooth',iris}={}){
 c.lid=lid;
 eye(c,x-gap,y,r,mood,iris);eye(c,x+gap,y,r*1.06,-mood,iris);
 const m=y+r*1.75;
 if(mouth==='tooth'){
  oval(c,x,m,.2,.13,'#5b2140');shape(c,'#fff',`M${x-.13} ${m-.1}h.12l-.05 .13z`)
 }else if(mouth==='wide'){
  shape(c,'#5b2140',`M${x-.36} ${m-.1}Q${x} ${m+.02} ${x+.36} ${m-.1}Q${x+.26} ${m+.32} ${x} ${m+.32}T${x-.36} ${m-.1}Z`);
  shape(c,'#ff8d9b',`M${x-.18} ${m+.24}Q${x} ${m+.08} ${x+.18} ${m+.24}Q${x} ${m+.36} ${x-.18} ${m+.24}Z`);
  shape(c,'#fff',`M${x-.25} ${m-.07}l.07 .14.09-.12zM${x+.12} ${m-.05}l.07 .14.08-.15z`)
 }else if(mouth==='o')oval(c,x,m,.1,.12,'#5b2140');
 else line(c,'#5b2140',.06,`M${x-.13} ${m-.03}q.13 .12 .26 0`)
}
const horn=(c,x,y,turn,light,dark)=>{c.save();c.translate(x,y);c.rotate(turn);shape(c,dark,'M-.17 .1Q-.1-.42 .06-.5 .2-.3 .19 .1Z');shape(c,light,'M-.1 .1Q-.06-.3 .05-.42 .05-.2 .04 .1Z');c.restore()};
const arm=(c,x,y,turn,[light,mid,dark])=>ball(c,x,y,.2,.34,light,mid,dark,turn);

const coats={
 nibble:['#d9bcff','#a57be0','#6f48b0'],pot:['#c3c4ff','#8486dd','#5353a8'],dash:['#ffc2cf','#f47f9a','#bb4668'],
 shield:['#a9ecdf','#4fb7a7','#22776f'],frog:['#d5f59a','#86c94a','#478a2b'],balloon:['#c9efff','#74bfe8','#3a7fb4'],
 slime:['#ffd3f2cc','#e384cddd','#9d4491ee'],mini:['#ffd9f4','#ee9bd8','#a9539b'],medic:['#ffffff','#d9efe4','#8dbda9'],
 mole:['#c9a487','#8f684f','#5a3c2d'],drum:['#ffe2a1','#f2b04a','#b56f1c'],giant:['#ff9f8f','#cf4f56','#7f2440'],
 mud:['#d9c79a','#a08a52','#67552b'],crab:['#d6f6ff','#79c6ee','#3a78bf'],ghost:['#ffffffe8','#d9d2ffcc','#8f83d6bb']
};
const paint={
 nibble(c,k){horn(c,-.42,-.86,-.35,'#fff3cf','#e9c98a');horn(c,.42,-.86,.4,'#fff3cf','#e9c98a');body(c,k,'#efe0ff');face(c,k[1]);
  // A napkin and a spoon: it came for dinner.
  shape(c,'#fff8ec','M-.62 .34Q-.14 .56 .36 .34L.3 .74Q-.1 .9-.56 .72Z');for(let i=0;i<3;i++)oval(c,-.4+i*.27,.6,.06,.06,'#f2738c');
  arm(c,-.92,.3,.7,k);line(c,'#e8edf2',.09,'M-1.06 .36L-1.28-.2');ball(c,-1.32,-.38,.15,.22,'#fff','#dfe6ec','#9fb0be',-.3)},
 pot(c,k,whole){if(!whole){horn(c,-.42,-.86,-.35,'#fff3cf','#e9c98a');horn(c,.42,-.86,.4,'#fff3cf','#e9c98a')}
  body(c,k,'#e0e2ff');face(c,k[1],{y:-.12});arm(c,.92,.34,-.6,k);
  if(whole){
   ball(c,-1.02,-.72,.17,.1,'#7b8794','#55606d','#333c47');ball(c,1.02,-.72,.17,.1,'#7b8794','#55606d','#333c47');
   const g=c.createLinearGradient(-.9,0,.9,0);g.addColorStop(0,'#9fb0bf');g.addColorStop(.3,'#e3ebf1');g.addColorStop(.6,'#8d9dac');g.addColorStop(1,'#56636f');
   shape(c,g,'M-.92-.56V-1.12Q-.86-1.56 0-1.58T.92-1.12V-.56Q0-.32-.92-.56Z');
   line(c,'#4b5763',.09,'M-.95-.56Q0-.3 .95-.56');line(c,'#ffffff88',.07,'M-.62-1.2v.42')}},
 dash(c,k){c.save();c.rotate(-.13);body(c,k,'#ffe3ea',.86);face(c,k[1],{mood:.5,mouth:'smile'});
  shape(c,'#ffe066','M-.72-.78Q0-.56 .72-.78L.78-.54Q0-.32-.78-.54Z');shape(c,'#f7bd2e','M.7-.76L1.3-.98 1.1-.66 1.36-.44 .74-.54Z');c.restore();
  arm(c,-.8,.42,1.2,k);arm(c,.8,.28,-1.1,k)},
 shield(c,k,whole){body(c,k,'#d8fbf3');face(c,k[1],{x:-.06});arm(c,.9,.3,-.6,k);
  if(whole){
   c.save();c.translate(-.86,.12);c.rotate(-.05);
   const g=c.createLinearGradient(-.4,0,.45,0);g.addColorStop(0,'#e4ab68');g.addColorStop(1,'#a86a35');
   c.fillStyle=g;c.beginPath();c.roundRect(-.42,-1.05,.8,1.95,.2);c.fill();
   line(c,'#8a5227',.055,'M-.14-1V.84M.13-1V.84');shape(c,'#c9d3da','M-.44-.62H.4V-.42H-.44ZM-.44 .4H.4V.6H-.44Z');
   for(const y of [-.52,.5])for(const x of [-.3,.26])oval(c,x,y,.05,.05,'#6d7b86');
   c.restore();ball(c,-.5,.36,.17,.17,...k)}},
 frog(c,k){for(const s of [-1,1])ball(c,-.12+s*.46,-.96,.38,.38,...k);body(c,k,'#f5ffd9',1.06);
  c.lid=k[1];eye(c,-.6,-1,.27,.2);eye(c,.32,-1,.28,-.2);
  line(c,'#33661d',.07,'M-.68-.3Q-.14 .08 .42-.3');oval(c,-.68,-.16,.11,.07,'#ff9d9d99');oval(c,.44,-.16,.11,.07,'#ff9d9d99');
  arm(c,-.84,.56,.4,k);arm(c,.84,.56,-.4,k)},
 balloon(c,k,flying){
  if(flying){line(c,'#fff6',.05,'M0-1Q.2-1.5 .1-1.7');ball(c,.1,-2.5,.86,.98,'#ffd6d0','#f5615c','#b32a42');shape(c,'#b32a42','M.02-1.56h.18l.08 .18h-.34z');oval(c,-.22,-2.86,.16,.26,'#ffffff90',.5)}
  body(c,k,'#e7f8ff',.9);face(c,k[1],{mood:0,mouth:flying?'smile':'o'});arm(c,-.66,flying?-.72:.36,flying?.4:.7,k);arm(c,.66,flying?-.72:.36,flying?-.4:-.7,k)},
 slime(c,k){body(c,k,null,1.12);
  c.globalAlpha=.8;for(const [x,y] of [[-.5,.46],[.4,.5],[-.04,.6]]){ball(c,x,y,.27,.25,'#fff0fb','#f9bfe9','#c56bb4');oval(c,x-.11,y-.03,.045,.06,'#4c1f47');oval(c,x+.07,y-.03,.045,.06,'#4c1f47')}c.globalAlpha=1;
  face(c,k[1],{y:-.5,r:.24,mood:.1,mouth:'wide'})},
 mini(c,k){body(c,k,'#fff',.98);face(c,k[1],{r:.32,gap:.36,mood:0,mouth:'o'})},
 medic(c,k){body(c,k,'#fff');face(c,'#c7e3d6',{y:-.1,mood:0,mouth:'smile'});
  shape(c,'#fffef8','M-.74-.62Q-.86-1.3 0-1.34T.74-.62Q0-.4-.74-.62Z');shape(c,'#7fd1a4','M-.76-.68Q0-.46 .76-.68L.74-.5Q0-.28-.74-.5Z');
  shape(c,'#45b97c','M-.02-.72Q-.34-.9-.2-1.14 .02-1.2 .04-.98 .1-1.2 .3-1.12 .4-.88-.02-.72Z');
  arm(c,-.9,.34,.7,k);c.save();c.translate(-1.1,.62);c.fillStyle='#d9824c';c.beginPath();c.roundRect(-.3,-.22,.6,.46,.1);c.fill();line(c,'#a75c2e',.07,'M-.12-.24q.12-.2 .24 0');shape(c,'#fff6e2','M0 .16Q-.24 0-.12-.12 0-.14 0-.02 0-.14 .12-.12 .24 0 0 .16Z');c.restore()},
 mole(c,k){body(c,k,'#e8cfb8',1.04);
  shape(c,'#4d5b69','M-.86-.44Q-.1-.66 .72-.44V-.2Q-.1-.4-.86-.2Z');
  for(const x of [-.5,.18]){oval(c,x,-.3,.31,.31,'#6d7d8b');oval(c,x,-.3,.24,.24,'#ffe9a8');oval(c,x-.06,-.28,.12,.15,'#2b1c3d');oval(c,x-.1,-.35,.05,.05,'#fff')}
  ball(c,-.22,.1,.2,.15,'#ffd0d6','#f0808f','#b84a5e');line(c,'#5a3c2d',.05,'M-.6 .1L-1 .02M-.6 .2L-1 .26M.16 .1L.54 .02M.16 .2L.54 .26');
  shape(c,'#fff','M-.32 .27h.2v.18h-.2z');
  for(const s of [-1,1]){ball(c,s*.88,.5,.28,.24,...k);for(let i=0;i<3;i++)shape(c,'#fff1da',`M${s*.88-.2+i*.15} .6l.06 .24.07-.24z`)}},
 drum(c,k){body(c,k,'#fff1cd');face(c,k[1],{y:-.42,mood:.2,mouth:'smile'});
  c.save();c.translate(-.2,.42);
  const g=c.createLinearGradient(-.6,0,.6,0);g.addColorStop(0,'#f0626b');g.addColorStop(.5,'#d43b4d');g.addColorStop(1,'#8e2039');
  c.fillStyle=g;c.beginPath();c.roundRect(-.6,-.22,1.2,.66,.16);c.fill();line(c,'#ffe19a',.05,'M-.56-.14L-.3 .4-.04-.14 .22 .4 .5-.14');
  oval(c,0,-.24,.62,.19,'#fff7e2');oval(c,0,-.24,.5,.13,'#f3dcb2');c.restore();
  for(const s of [-1,1]){arm(c,-.2+s*.74,.02,s*-.5,k);line(c,'#8a5227',.08,`M${-.2+s*.74}-.02L${-.2+s*.26} .1`);oval(c,-.2+s*.24,.1,.1,.09,'#fff3d6')}},
 giant(c,k){horn(c,-.5,-.86,-.5,'#fff0cd','#d9b377');horn(c,.5,-.86,.55,'#fff0cd','#d9b377');body(c,k,'#ffc7b4',1.1);
  shape(c,'#5a7f3b','M-1 .46Q0 .7 1 .46L.86 .86Q0 1.06-.86 .86Z');for(let i=0;i<6;i++)shape(c,i%2?'#7ea650':'#4b6d31',`M${-.92+i*.33} .56l.18 .42.16-.44z`);
  face(c,k[1],{y:-.42,r:.22,mood:.5,mouth:'wide'});
  c.save();c.translate(1.12,-.1);c.rotate(.35);c.fillStyle='#8f5c34';c.beginPath();c.roundRect(-.2,-1.25,.42,1.6,.2);c.fill();oval(c,.01,-1.2,.22,.1,'#e0b27a');oval(c,.01,-1.2,.12,.05,'#b98147');shape(c,'#6fa33f','M.18-.7q.36-.2 .4 .08-.24 .12-.4-.08z');c.restore();
  ball(c,1.02,.22,.28,.3,...k);ball(c,-.98,.3,.28,.36,...k)},
 mud(c,k){body(c,k,'#efe3bd');face(c,k[1],{mood:.3});arm(c,.84,.4,-.5,k);
  shape(c,'#7a6432','M-.7-.72Q0-1.34 .7-.72 .3-.86 0-.8-.34-.86-.7-.72Z');
  c.save();c.translate(-.98,.42);shape(c,'#7b8c99','M-.36-.26H.36L.26 .36H-.26Z');oval(c,0,-.26,.37,.13,'#5d6d79');ball(c,0,-.32,.3,.2,'#9b7a48','#6d4f28','#463116');c.restore()},
 crab(c,k,whole){for(const s of [-1,1]){line(c,k[1],.12,`M${s*.7} .5l${s*.42} .3M${s*.74} .24l${s*.5} .16`);
   c.save();c.translate(s*1.12,-.42);c.scale(s,1);ball(c,0,0,.36,.32,...k,-.4);shape(c,'#f3fcff','M.02-.36L.3-.14 .02-.06Z');c.restore();line(c,k[1],.16,`M${s*.78} .06L${s*1.02}-.2`)}
  body(c,k,'#f2fdff',1.12);face(c,k[1],{mood:.2,mouth:'smile'});
  if(whole)for(const [x,h,t] of [[-.55,.5,-.35],[-.16,.75,-.08],[.26,.68,.14],[.62,.44,.4]]){c.save();c.translate(x,-.82);c.rotate(t);shape(c,'#a7e4ff',`M-.2 .16L0 ${-h} .2 .16Z`);shape(c,'#eafaff',`M-.12 .12L0 ${-h} .02 .12Z`);c.restore()}},
 ghost(c,k){const g=c.createLinearGradient(0,-1.1,0,1.1);g.addColorStop(0,k[0]);g.addColorStop(.65,k[1]);g.addColorStop(1,'#8f83d622');
  shape(c,g,'M0-1.1C.7-1.1 .92-.5 .92 .1V.96Q.7 .7 .5 .92T.1 .92-.3 .92-.62 .9-.92 .96V.1C-.92-.5-.7-1.1 0-1.1Z');
  face(c,'#cfc6ff',{mood:.1,mouth:'o',iris:'#4b2f9b'});oval(c,-.66,.1,.13,.08,'#ff9ddb88');oval(c,.3,.1,.13,.08,'#ff9ddb88');
  star(c,-.02,-.86,.17,'#ffe27a')}
};
const bossPaint=[
 c=>{const k=['#e6c5ff','#9a62d8','#542a94'];body(c,k,'#f2dcff',1.1);face(c,k[1],{y:-.36,r:.27,mood:.4,mouth:'wide'});
  shape(c,'#d7263d','M-1.02 .2Q0 .6 1.02 .2L1.2 .98Q0 1.24-1.2 .98Z');shape(c,'#fff','M-1.2 .9Q0 1.16 1.2 .9V1.06Q0 1.3-1.2 1.06Z');
  shape(c,'#f2a81d','M-.66-.86L-.78-1.56-.34-1.2 0-1.72 .34-1.2 .78-1.56 .66-.86Q0-.66-.66-.86Z');shape(c,'#ffd95a','M-.6-.92L-.68-1.36-.34-1.08 0-1.52 .1-1.36 0-.82Q-.3-.82-.6-.92Z');
  for(const [x,f] of [[-.4,'#4fd0ff'],[0,'#ff5d7d'],[.4,'#4fd0ff']])oval(c,x,-.94,.09,.09,f);
  arm(c,-1.04,.34,.8,k);line(c,'#dfe7ee',.13,'M-1.16 .5L-1.46-.6');line(c,'#dfe7ee',.08,'M-1.62-.62v-.42M-1.46-.6v-.5M-1.3-.62v-.42M-1.62-.62h.32')},
 c=>{const k=['#ffeeb0','#f8bf37','#c37a12'];for(const s of [-1,1]){c.globalAlpha=.72;ball(c,s*1.05,-.7,.7,.42,'#ffffff','#d6f1ff','#9ccdea',s*-.5);ball(c,s*.96,-.14,.46,.28,'#ffffff','#d6f1ff','#9ccdea',s*.3);c.globalAlpha=1}
  body(c,k,null,1);c.save();c.beginPath();c.ellipse(0,.1,.93,.88,0,0,TAU);c.clip();shape(c,'#4a2c1a','M-1.1 .12Q0 .34 1.1 .12V.36Q0 .58-1.1 .36ZM-1.1 .6Q0 .82 1.1 .6V.84Q0 1.06-1.1 .84Z');c.restore();
  face(c,k[1],{y:-.36,mood:.34,mouth:'tooth'});line(c,'#4a2c1a',.07,'M-.3-.96Q-.5-1.5-.76-1.46M.3-.96Q.5-1.5 .76-1.46');oval(c,-.78,-1.46,.11,.11,'#ff8bb0');oval(c,.78,-1.46,.11,.11,'#ff8bb0');
  shape(c,'#ff6f91','M-.42-.94L-.48-1.34-.2-1.14 0-1.44 .2-1.14 .48-1.34 .42-.94Q0-.82-.42-.94Z');oval(c,0,-1.04,.08,.08,'#fff')},
 c=>{const g=c.createLinearGradient(-1,0,1,0);g.addColorStop(0,'#c08a55');g.addColorStop(.45,'#935f36');g.addColorStop(1,'#5a351e');
  for(const s of [-1,1]){line(c,'#7a4d2b',.24,`M${s*.7}-.1Q${s*1.2}-.2 ${s*1.3}-.7`);for(const [x,y] of [[1.3,-.8],[1.12,-.98],[1.46,-1.02]])ball(c,s*x,y,.24,.2,'#ffcf7a','#ef8a35','#b34d1c')}
  shape(c,g,'M-.72-1Q0-1.16 .72-1L.8 .4Q.86 .84 1.24 1.06 .5 .92 .3 1.08 0 .92-.34 1.08-.6 .9-1.24 1.06-.86 .84-.8 .4Z');
  line(c,'#5a351e88',.05,'M-.5-.8V-.6M.52-.7V-.2M-.56 .5V.8M.3 .6V.86');
  for(const [x,y,r,i] of [[-.6,-1.1,.42,0],[0,-1.3,.52,1],[.6,-1.1,.42,2],[-.3,-1,.3,1],[.34,-1,.3,0]])ball(c,x,y,r,r*.74,...[['#ffd98a','#f0a03c','#bc6120'],['#ffb98f','#e4663a','#9c2f1d'],['#ffe79a','#e9bd3f','#a87a18']][i]);
  face(c,'#935f36',{y:-.34,r:.27,mood:.42,mouth:'wide',iris:'#3d6b20'});shape(c,'#fff4dc','M-.6 .42Q-.2 .24 .24 .42 .3 .9-.18 1.02-.66 .9-.6 .42Z')},
 c=>{const k=['#ffffff','#dcefff','#8db6dd'];for(let i=0;i<14;i++){const a=i/14*TAU;ball(c,Math.cos(a)*.88,.02+Math.sin(a)*.86,.3,.3,...k)}body(c,k,null,1.02);
  oval(c,-.18,-.16,.62,.46,'#bcd9f2');face(c,'#a9cdeb',{y:-.26,mood:.4,mouth:'wide',iris:'#1f4f8f'});
  for(const [x,h,t] of [[-.56,.6,-.4],[-.2,.86,-.12],[.2,.86,.12],[.56,.6,.4]]){c.save();c.translate(x,-.8);c.rotate(t);shape(c,'#6fc8f5',`M-.2 .1L0 ${-h} .2 .1Z`);shape(c,'#d9f5ff',`M-.12 .08L0 ${-h} .02 .08Z`);c.restore()}
  shape(c,'#e65262','M-.94 .3Q0 .64 .94 .3L.9 .56Q0 .92-.92 .56Z');shape(c,'#c63a4d','M.4 .5L.72 1.1 .98 .98 .7 .4Z')},
 c=>{for(let i=0;i<16;i++){const a=i/16*TAU;c.save();c.rotate(a);shape(c,i%2?'#ffb84d':'#ff8a5b','M-.18-.95L0-1.5 .18-.95Z');c.restore()}
  ball(c,0,0,1.06,1.06,'#ffe9a0','#ffc35a','#ff8a4d');ball(c,.1,0,.96,.98,'#6b56b8','#38276f','#170f38');
  for(const [x,y,r] of [[.5,-.4,.12],[.62,.2,.17],[.2,.66,.11],[-.1,-.72,.09]])oval(c,x,y,r,r*.9,'#ffffff14');
  face(c,'#38276f',{y:-.16,r:.28,mood:.44,mouth:'wide',iris:'#d9542b'});star(c,.02,-.7,.15,'#ffe27a')}
];
const wide=2*1.95,tall=4.9,midY=3.7;
export function foeSprite(key,u,whole=true,tint=''){
 const c=sheet(wide*u,tall*u),x=c.getContext('2d');
 x.scale(u,u);x.translate(wide/2,midY);
 if(typeof key==='number')bossPaint[key](x);else paint[key](x,coats[key],whole);
 if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=tint;x.fillRect(-9,-9,18,18)}
 return c
}

// Where a crop wears its face: centre and size on its 180 px picture.
const faces=[[102,80,.74],[91,84,1],[90,98,1.15],[91,64,.72],[90,66,.9],[90,108,1],[90,66,.6],[97,98,1.12],[90,90,.78],[97,98,1.12],[90,66,.9],[90,110,.86],[91,84,1],[90,110,.86],[90,112,1]];
function plantFace(c,id,mood){
 const [x,y,s]=faces[id];
 c.save();c.translate(x,y);c.scale(s,s);
 for(const k of [-1,1]){
  if(mood==='shut'){line(c,'#2b1a2e',4.5,`M${k*17-8} 1q8 8 16 0`);continue}
  oval(c,k*17,0,11.5,13.5,'#fffaf0');oval(c,k*17+1.5,1,8.5,11,'#2b1a2e');oval(c,k*17+4.5,-4,3.6,4,'#fff');oval(c,k*17-1,5,1.8,1.8,'#ffffffb0')
 }
 for(const k of [-1,1])oval(c,k*30,13,6.5,4.2,'#ff7f8fa8');
 if(mood==='shoot')oval(c,0,16,6,7,'#5b2140');
 else line(c,'#4a2233',4,mood==='hurt'?'M-6 18q6-6 12 0':'M-6 13q6 7 12 0');
 c.restore()
}

const grounds=[
 {a:'#a9dc6c',b:'#98cf5c',edge:'#7a5232',rim:'#c8f08a',deco:['#fff','#ffd34d','#ff9fc0']},
 {a:'#b9dd7e',b:'#a9d06f',edge:'#8a5a5e',rim:'#ffd6e4',deco:['#ffb3cd','#ff8fb5','#fff']},
 {a:'#e6bd63',b:'#dbae52',edge:'#7a4a2a',rim:'#ffdf8f',deco:['#e8743a','#c94a2b','#ffd34d']},
 {a:'#dff1f7',b:'#cde6f0',edge:'#5f86a6',rim:'#ffffff',deco:['#fff','#a9dcf5','#8cc4e8']},
 {a:'#7a6cc4',b:'#6c5fb6',edge:'#372a63',rim:'#a99cf0',deco:['#ffe27a','#c9bbff','#8ff0e0']}
];

export function guardArt(){
 const pics=new Map(),sprites=new Map(),bits=[];
 let w=0,h=0,dpr=1,cw=1,ch=1,ox=0,oy=0,u=1,wanted=Promise.resolve();
 const pic=url=>{
  if(!pics.has(url)){pics.set(url,null);wanted=Promise.all([wanted,picture(url).then(p=>{pics.set(url,p);sprites.clear()})])}
  return pics.get(url)
 };
 const get=(key,make)=>{let s=sprites.get(key);if(!s)sprites.set(key,s=make());return s};
 function size(width,height,ratio){
  dpr=ratio;w=width;h=height;
  ox=w*.082;cw=(w-ox-w*.012)/cols;
  oy=h*.07;ch=(h-oy-h*.035)/rows;
  u=Math.min(ch*.36,cw*.47);
  sprites.clear()
 }
 const X=x=>ox+x*cw,Y=r=>oy+(r+.5)*ch;
 const plantSize=()=>Math.min(cw*1.12,ch*.98);
 const plantSprite=(id,mood,tint)=>get('p'+id+mood+tint,()=>{
  const image=pic(produce(id)),s=plantSize(),c=sheet(s,s),x=c.getContext('2d');
  if(!image)return c;
  x.scale(s/180,s/180);x.imageSmoothingQuality='high';x.drawImage(image,0,0,180,180);
  plantFace(x,id,mood);
  if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=tint;x.fillRect(0,0,180,180)}
  return c
 });
 const foe=(key,size,whole,tint)=>get('f'+key+size.toFixed(1)+whole+tint,()=>foeSprite(key,size,whole,tint));

 // The lawn only changes when a bed does, so it lives on its own canvas.
 function ground(c,g){
  const k=grounds[g.world],r=Math.min(cw,ch)*.22;
  let n=7;const roll=()=>(n=n*16807%2147483647)/2147483647;
  c.clearRect(0,0,w,h);
  c.fillStyle=k.edge;c.beginPath();c.roundRect(0,oy-ch*.1,w,h-oy+ch*.1,r*1.6);c.fill();
  c.save();c.beginPath();c.roundRect(0,oy-ch*.1,w,h-oy-h*.012+ch*.02,r*1.6);c.clip();
  c.fillStyle=k.a;c.fillRect(0,0,w,h);
  // The path in front of the house, where the pets wait.
  const path=c.createLinearGradient(0,0,ox,0);path.addColorStop(0,g.world===4?'#4b3f86':g.world===3?'#b7d6e6':'#e9c993');path.addColorStop(1,g.world===4?'#5c4f9c':g.world===3?'#c9e2ee':'#d9b57a');
  c.fillStyle=path;c.fillRect(0,0,ox*.97,h);
  for(let row=0;row<rows;row++){
   const y=oy+row*ch,open=g.lanes.includes(row);
   for(let col=0;col<cols;col++){
    c.fillStyle=(row+col)%2?k.a:k.b;c.beginPath();c.roundRect(X(col)+cw*.02,y+ch*.02,cw*.96,ch*.96,r*.7);c.fill()
   }
   if(icy(g,row)){
    const ice=c.createLinearGradient(0,y,0,y+ch);ice.addColorStop(0,'#bfe9fb');ice.addColorStop(.5,'#8fd0f0');ice.addColorStop(1,'#a9def6');
    c.fillStyle=ice;c.beginPath();c.roundRect(X(0),y+ch*.05,cw*cols+20,ch*.9,r);c.fill();
    c.globalAlpha=.6;for(let i=0;i<9;i++){const x=X(roll()*cols),yy=y+ch*(.2+roll()*.6);line(c,'#fff',ch*.03,`M${x} ${yy}l${cw*.3} ${-ch*.12}`)}c.globalAlpha=1
   }
   for(let i=0;i<cols*3;i++){
    const x=X(roll()*cols),yy=y+ch*(.12+roll()*.78),s=ch*.05*(.7+roll()*.6),pick=roll();
    if(icy(g,row))continue;
    if(pick<.62)line(c,g.world===3?'#ffffffa0':g.world===4?'#8d80d88c':'#5e9a3a66',s*.5,`M${x-s} ${yy}q${s*.3} ${-s*1.4} 0 ${-s*2.2}M${x+s*.3} ${yy}q${s*.2} ${-s*1.2} ${s*.7} ${-s*1.9}`);
    else if(pick<.8){const f=k.deco[Math.floor(roll()*3)];for(let p=0;p<5;p++)oval(c,x+Math.cos(p*1.256)*s*.8,yy+Math.sin(p*1.256)*s*.8,s*.55,s*.55,f);oval(c,x,yy,s*.45,s*.45,'#ffcf4a')}
   }
   if(!open){
    c.globalAlpha=.82;c.fillStyle=k.edge;c.beginPath();c.roundRect(X(0),y+ch*.06,cw*cols-w*.004,ch*.88,r);c.fill();c.globalAlpha=1;
    for(let i=0;i<cols*2;i++)ball(c,X(.25+i*.5),y+ch*(.35+roll()*.35),cw*.3,ch*.26,k.rim,k.b,'#5f9440')
   }
  }
  // Fence between the house and the first bed
  for(let row=0;row<rows*2;row++){c.fillStyle=row%2?'#fffaf0':'#f3e6d2';c.beginPath();c.roundRect(ox*.86,oy+row*ch/2+ch*.06,ox*.1,ch*.38,ox*.04);c.fill()}
  // The far side is in shade, foes step out of it.
  const shade=c.createLinearGradient(X(cols-.9),0,w,0);shade.addColorStop(0,'#1a2a4a00');shade.addColorStop(1,'#1a2a4a55');c.fillStyle=shade;c.fillRect(X(cols-.9),0,w,h);
  g.marks.forEach((m,i)=>{
   if(!m)return;
   const x=X(i%cols+.5),y=Y(Math.floor(i/cols)),s=Math.min(cw,ch);
   if(m===1){
    c.globalAlpha=.55;oval(c,x,y+s*.08,cw*.46,ch*.4,'#ffd0e2');c.globalAlpha=1;
    for(let p=0;p<7;p++){const a=p/7*TAU+i;const px=x+Math.cos(a)*cw*.37,py=y+s*.06+Math.sin(a)*ch*.33;for(let q=0;q<5;q++)oval(c,px+Math.cos(q*1.256+a)*s*.052,py+Math.sin(q*1.256+a)*s*.052,s*.042,s*.042,'#ff86b0');oval(c,px,py,s*.026,s*.026,'#fff2b8')}
   }else{
    oval(c,x,y+s*.3,s*.44,s*.13,'#0000002e');
    ball(c,x,y+s*.1,s*.34,s*.27,'#b98352','#8a5a34','#573419');oval(c,x,y-s*.08,s*.33,s*.17,'#e9c08a');oval(c,x,y-s*.08,s*.2,s*.1,'#cd9a5e');oval(c,x,y-s*.08,s*.08,s*.04,'#a9743d');
    shape(c,'#7fae3f',`M${x+s*.28} ${y+s*.02}q${s*.2} ${-s*.22} ${s*.24} ${s*.04}q${-s*.14} ${s*.08} ${-s*.24} ${-s*.04}z`)
   }
  });
  c.restore()
 }

 const add=(type,x,y,more={})=>{if(bits.length<150)bits.push({type,x,y,vx:0,vy:0,age:0,life:.6,size:1,...more})};
 const burst=(x,y,n,colors,speed=1,more={})=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(.4+Math.random()*.8)*speed;add('dot',x,y,{vx:Math.cos(a)*v*cw,vy:Math.sin(a)*v*ch-ch*.3,life:.35+Math.random()*.35,size:.6+Math.random()*.7,color:colors[i%colors.length],fall:2.2,...more})}};
 // Turns what the rules report into sparks, rings and floating numbers.
 function notice(e,g,calmMotion){
  const x=X(e.x),y=Y(e.row),few=calmMotion?.4:1;
  switch(e.type){
   case 'hit':burst(x,y,Math.ceil(3*few),{frost:['#c8f3ff','#fff'],corn:['#fff3b8','#ffd34d'],homing:['#e3b6ff','#fff'],bounce:['#b98bff','#fff'],roll:['#ffb35a','#fff']}[e.shot]||['#ffb05a','#fff'],.8);break;
   case 'boom':add('ring',x,y,{life:.4,size:e.small?.9:1.9,color:e.small?'#8fb4ff':'#ffb347'});burst(x,y,Math.ceil((e.small?6:22)*few),e.small?['#5f86ff','#cfe0ff']:['#ff6b4a','#ffd34d','#fff'],e.small?1.3:2.6);if(!e.small)add('flash',x,y,{life:.22,size:1.7});break;
   case 'plant':burst(x,y+ch*.3,Math.ceil(6*few),['#a5743f','#d6a869','#8fcf57'],.9);break;
   case 'star':add('ring',x,y,{life:.5,size:1,color:'#ffe27a'});burst(x,y,Math.ceil(10*few),['#ffe27a','#fff'],1.3,{shape:'star'});break;
   case 'boost':add('ring',x,y,{life:.6,size:1.5,color:'#9ff5ff'});burst(x,y,Math.ceil(12*few),['#9ff5ff','#fff','#ffe27a'],1.6,{shape:'star'});break;
   case 'dig':burst(x,y+ch*.25,Math.ceil(9*few),['#8a5a34','#c79a66'],1.2);break;
   case 'eaten':burst(x,y,Math.ceil(9*few),['#7fbf4d','#cfe88a','#fff'],1.2);break;
   case 'bite':burst(x,y,2,['#b9e07a','#fff'],.7);break;
   case 'break':burst(x,y-ch*.2,Math.ceil(10*few),['#c9d3da','#e4ab68','#8d9dac'],1.7);break;
   case 'pop':burst(x,y-ch*.7,Math.ceil(9*few),['#f5615c','#ffd6d0'],1.6);break;
   case 'down':burst(x,y,Math.ceil((e.boss?40:9)*few),['#fff','#e3d4ff','#ffe9b0'],e.boss?3:1.3);add('puff',x,y,{life:.42,size:e.boss?3:1});break;
   case 'drop':add('float',x,y-ch*.2,{life:1.1,vy:-ch*.8,kind:'star'});break;
   case 'sun':add('fly',x,y,{life:.42,to:[w*.1,-ch*.5]});break;
   case 'heal':add('float',x,y-ch*.1,{life:.7,vy:-ch*.5,kind:'heart',color:'#ff7d9c'});break;
   case 'cure':add('float',x,y-ch*.2,{life:.7,vy:-ch*.5,kind:'heart',color:'#58d08e'});break;
   case 'flame':add('flame',x+cw*.35,y,{life:.34,size:1});break;
   case 'blaze':add('blaze',0,y,{life:.65});break;
   case 'beam':add('beam',x+cw*.3,y,{life:.34});break;
   case 'wind':case 'claw':add('wind',e.type==='wind'?x:x-cw,y,{life:.5,size:e.type==='wind'?1:.6});break;
   case 'spikes':for(let i=0;i<cols;i++)add('spike',X(i+.5),y+ch*.2,{life:.55,age:-i*.03});break;
   case 'sleep':add('float',x,y-ch*.4,{life:1,vy:-ch*.4,kind:'z'});break;
   case 'meteor':add('meteor',x,y,{life:.34});break;
   case 'mud':burst(x,y,5,['#6d4f28','#9b7a48'],1);break;
   case 'smash':add('ring',x,y+ch*.2,{life:.35,size:1.2,color:'#fff'});burst(x,y+ch*.2,Math.ceil(10*few),['#c79a66','#fff'],1.8);break;
   case 'frost':for(let i=0;i<cols;i++)burst(X(i+.5),y,2,['#fff','#bfe9fb'],.8);break;
   case 'portal':add('ring',x,y,{life:.7,size:1.3,color:'#c9a4ff'});break;
   case 'medic':add('ring',x,y,{life:.6,size:1.7,color:'#8ff0b8'});break;
   case 'guard':burst(x+cw*.3,y,Math.ceil(8*few),['#ffe27a','#fff'],1.4,{shape:'star'});break;
   case 'trick':add('ring',x,y,{life:.6,size:2.2,color:'#ffd6d0'})
  }
 }
 function drawBit(c,b,dt){
  b.age+=dt;
  if(b.age<0)return true;
  const t=b.age/b.life;if(t>=1)return false;
  b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.fall)b.vy+=b.fall*ch*dt*2;
  const s=Math.min(cw,ch);c.globalAlpha=Math.min(1,2.4*(1-t));
  if(b.type==='dot'){const r=s*.055*b.size*(1-t*.5);if(b.shape)star(c,b.x,b.y,r*1.9,b.color);else oval(c,b.x,b.y,r,r,b.color)}
  else if(b.type==='ring'){c.globalAlpha=(1-t)*.85;c.strokeStyle=b.color;c.lineWidth=s*.12*(1-t)+1;c.beginPath();c.ellipse(b.x,b.y,cw*b.size*(.25+.75*t),ch*b.size*(.2+.62*t),0,0,TAU);c.stroke()}
  else if(b.type==='flash'){c.globalAlpha=(1-t)*.8;oval(c,b.x,b.y,cw*b.size*(.6+t*.5),ch*b.size*(.5+t*.4),'#fff6cf')}
  else if(b.type==='puff'){for(let i=0;i<5;i++){const a=i*1.256;oval(c,b.x+Math.cos(a)*s*.3*b.size*(.3+t),b.y+Math.sin(a)*s*.24*b.size*(.3+t),s*.19*b.size*(1-t*.6),s*.17*b.size*(1-t*.6),'#ffffffd0')}}
  else if(b.type==='float'){
   if(b.kind==='star')star(c,b.x,b.y,s*.22,'#8fefff');
   else if(b.kind==='z'){c.fillStyle='#fff';c.font='900 '+s*.34+'px Nunito,sans-serif';c.fillText('z',b.x,b.y)}
   else{const q=s*.13;c.fillStyle=b.color;c.beginPath();c.moveTo(b.x,b.y+q);c.bezierCurveTo(b.x-q*2,b.y-q*.4,b.x-q,b.y-q*1.5,b.x,b.y-q*.5);c.bezierCurveTo(b.x+q,b.y-q*1.5,b.x+q*2,b.y-q*.4,b.x,b.y+q);c.fill()}
  }else if(b.type==='fly'){const k=t*t;sunDisc(c,b.x+(b.to[0]-b.x)*k,b.y+(b.to[1]-b.y)*k,s*.26*(1-k*.4),0)}
  else if(b.type==='flame'){for(let i=0;i<9;i++){const p=i/9,r=s*(.1+.2*p)*(1-t*.6);oval(c,b.x+cw*2.5*p*Math.min(1,.45+t*1.6),b.y+Math.sin(i*2.4+b.age*30)*ch*.12*p,r*1.3,r,['#fff2a8','#ffb13d','#ff6a3a'][i%3])}}
  else if(b.type==='blaze'){for(let i=0;i<cols*3;i++){const p=(i+.5)/(cols*3);if(p>t*2.2)break;const r=s*(.2+.12*Math.sin(i*3+b.age*24))*(1.1-t);oval(c,ox+p*cw*cols,b.y-r*.7,r*.8,r*1.5,['#ffe27a','#ff9a3a','#ff5a3a'][i%3])}}
  else if(b.type==='beam'){const wd=ch*.34*(1-t);c.fillStyle='#ff8a3a';c.fillRect(b.x,b.y-wd/2,w-b.x,wd);c.fillStyle='#fff3b8';c.fillRect(b.x,b.y-wd*.22,w-b.x,wd*.44)}
  else if(b.type==='wind'){for(let i=-1;i<2;i++){const x=b.x+cw*2.4*t,y=b.y+i*ch*.62*b.size;line(c,'#ffffffd0',s*.07,`M${x-cw*.6} ${y}q${cw*.5} ${-ch*.24} ${cw*.8} 0t${cw*.3} ${-ch*.14}`)}}
  else if(b.type==='spike'){const r=s*.42*Math.sin(t*Math.PI);shape(c,'#e9c45a',`M${b.x-s*.16} ${b.y+s*.12}L${b.x} ${b.y-r} ${b.x+s*.16} ${b.y+s*.12}Z`)}
  else if(b.type==='meteor'){const k=1-t;star(c,b.x+cw*1.4*k,b.y-ch*2.2*k,s*.26,'#ffe27a');star(c,b.x+cw*1.4*k,b.y-ch*2.2*k,s*.14,'#fff')}
  c.globalAlpha=1;return true
 }
 function sunDisc(c,x,y,r,spin){
  const s=get('sun'+Math.round(r),()=>{const q=sheet(r*3.2,r*3.2),k=q.getContext('2d');k.translate(r*1.6,r*1.6);
   const glow=k.createRadialGradient(0,0,r*.5,0,0,r*1.6);glow.addColorStop(0,'#fff2a8dd');glow.addColorStop(1,'#ffd34d00');k.fillStyle=glow;k.fillRect(-r*2,-r*2,r*4,r*4);
   star(k,0,0,r*1.25,'#ffc02e',.78,9);ball(k,0,0,r*.86,r*.86,'#fffbd6','#ffdf57','#ffae1f');return q});
  c.save();c.translate(x,y);c.rotate(spin);c.drawImage(s,-s.width/2,-s.height/2);c.restore()
 }
 const seed=(key,r,make)=>get('s'+key+Math.round(r),()=>{const q=sheet(r*3,r*3),k=q.getContext('2d');k.translate(r*1.5,r*1.5);k.scale(r,r);make(k);return q});
 const shots={
  shot:k=>{shape(k,'#5fae3f','M-1.1-.1Q-1.5-.6-1.2-.6-.9-.4-.8-.1ZM-1.1 .1Q-1.5 .6-1.2 .6-.9 .4-.8 .1Z');shape(k,'#e8731e','M-1-.5Q.4-.6 1.35 0 .4 .6-1 .5-1.2 0-1-.5Z');shape(k,'#ffab5e','M-.9-.36Q.2-.42 .9-.06-.2-.1-.95-.04Z')},
  frost:k=>{star(k,0,0,1.15,'#e6fbff',.5,6);ball(k,0,0,.62,.62,'#fff','#8fdcff','#3c9fe0')},
  corn:k=>{for(const [x,y] of [[-.4,-.2],[.4,-.25],[0,.35],[0,-.1]])ball(k,x,y,.55,.5,'#fffdf0','#fff0b5','#f0bf4a')},
  bounce:k=>ball(k,0,0,.85,.85,'#e0c2ff','#8b4ad6','#4b1c8c'),
  lob:k=>{ball(k,0,0,.95,.95,'#b9ccff','#4766e0','#1e2f92');star(k,0,-.35,.4,'#2a3da8',.45)},
  homing:k=>{star(k,0,0,1.25,'#ffd1fb');star(k,0,0,.9,'#c45cf0')},
  mud:k=>{ball(k,0,0,.9,.75,'#b08a55','#7b5a2f','#4a3318');ball(k,.7,-.3,.3,.25,'#b08a55','#7b5a2f','#4a3318')}
 };
 function portrait(c,id,x,y,s,flip=1){
  const image=pic('art/portraits.webp');if(!image)return;
  const p=get('pet'+id+Math.round(s),()=>{const q=sheet(s,s),k=q.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(image,(id-1)%6*200,Math.floor((id-1)/6)*200,200,200,0,0,s,s);return q});
  c.save();c.translate(x,y);c.scale(flip,1);c.drawImage(p,-s/2,-s/2);c.restore()
 }
 function bar(c,x,y,width,part,color){c.fillStyle='#1b254399';c.beginPath();c.roundRect(x-width/2,y,width,4*dpr/1.6,3);c.fill();c.fillStyle=color;c.beginPath();c.roundRect(x-width/2,y,Math.max(2,width*Math.max(0,Math.min(1,part))),4*dpr/1.6,3);c.fill()}
 function drawPlant(c,g,p,t){
  const s=plantSize(),x=X(p.col+.5),y=Y(p.row),grow=p.grow>0?1-Math.sin((1-p.grow/.5)*Math.PI*1.5)*.28*(p.grow/.5):1;
  oval(c,x,y+ch*.4,cw*.36,ch*.09,'#1a2a1a38');
  const mood=p.stun>0?'shut':p.hurt>0?'hurt':p.pulse>0&&plants[p.type].dmg?'shoot':'';
  const image=plantSprite(p.type,mood,p.stun>0?'#a9d8ff88':p.hurt>.12?'#ffffff70':'');
  const sway=p.stun>0?0:Math.sin(t*2.3+p.col*1.7+p.row)*.035,kick=p.pulse>0?Math.sin(p.pulse/.24*Math.PI):0;
  c.save();c.translate(x-(p.kind==='sun'?0:kick*cw*.07),y+ch*.42);
  let sx=1+sway+kick*.06,sy=1-sway-kick*.06;
  if(p.kind==='bomb'){const k=1-Math.max(0,p.wait);sx=sy=1+k*.22+Math.sin(t*40)*.03*k}
  if(p.kind==='thorn')sy*=.86;
  c.scale(sx*grow,sy*grow);c.rotate(sway*.7);
  if(p.shell){c.globalAlpha=.55;oval(c,0,-s*.42,s*.52,s*.5,'#9ff5ff');c.globalAlpha=1}
  if(p.rapid>0||g.frenzy>0){c.globalAlpha=.4+.2*Math.sin(t*12);oval(c,0,-s*.44,s*.5,s*.5,p.rapid>0?'#9ff5ff':'#ffe27a');c.globalAlpha=1}
  c.drawImage(image,-s/2,-s*.95);
  if(p.kind==='wall'&&p.hp<p.max*.66){line(c,'#7a3d10b0',s*.025,`M${-s*.22} ${-s*.6}l${s*.08} ${s*.12} ${-s*.05} ${s*.1}`);if(p.hp<p.max*.33)line(c,'#7a3d10b0',s*.03,`M${s*.2} ${-s*.66}l${-s*.09} ${s*.14} ${s*.07} ${s*.1} ${-s*.05} ${s*.1}`)}
  c.restore();
  if(p.kind==='bomb')return;
  if(p.star>1)for(let i=0;i<p.star;i++)star(c,x+(i-(p.star-1)/2)*cw*.2,y+ch*.4,Math.min(cw,ch)*.12,'#ffd34d');
  if(p.hp<p.max*.98)bar(c,x,y+ch*.46,cw*.6,p.hp/p.max,p.hp<p.max*.35?'#ff6b5e':'#7fe06a')
 }
 function drawFoe(c,g,e,t){
  const boss=e.boss,scale=boss?2.35:e.key==='giant'?1.72:e.key==='mini'?.66:1,size=u*scale;
  const x=X(e.x),fly=e.fly?ch*.34+Math.sin(t*2.4+e.id)*ch*.05:0,jump=e.air>0?Math.sin((1-e.air/.62)*Math.PI)*ch*.75:0;
  const base=Y(e.row)+ch*(boss?.62:.4),walk=e.sleep>0||e.eat?0:Math.sin((e.step*3.1+e.id)*Math.PI);
  if(e.under){for(let i=0;i<4;i++)ball(c,x+(i-1.5)*cw*.17,base-ch*.05+Math.abs(Math.sin(t*9+i))*-ch*.05,cw*.13,ch*.1,'#c79a66','#8a5a34','#573419');return}
  oval(c,x,base+size*.05,size*(fly?.6:.92),size*.2,'#14203a40');
  const color=boss?null:coats[e.key][2],y=base-fly-jump;
  // Two stubby feet that really step
  if(!fly&&e.key!=='ghost'&&e.key!=='slime')for(const s of [-1,1]){const lift=Math.max(0,walk*s)*size*.2;oval(c,x+s*size*.4-lift*.6,y-size*.06-lift,size*.3,size*.19,boss?'#2f2148':color)}
  const whole=boss||(e.key==='balloon'?!!e.fly:e.armor>0||e.shield>0);
  const tint=e.hit>.05?'#ffffff96':e.sleep>0?'#7d6bd866':e.slow>0?'#6fd0ff70':'';
  const image=foe(boss?e.level:e.key,size,whole,tint);
  const chew=e.eat?Math.sin(t*16)*.06:0,bob=Math.abs(walk)*size*.09;
  c.save();c.translate(x,y-size*.94-bob);
  c.rotate((e.eat?-.1:0)+walk*.045+(boss&&e.cast>0?Math.sin(e.cast*18)*.12:0));c.scale(1+chew,1-chew);
  if(e.key==='ghost')c.globalAlpha=e.x>4.6&&!e.sleep?.42:.95;
  if(e.star){c.globalAlpha=.42+.2*Math.sin(t*6);oval(c,0,0,size*1.35,size*1.35,'#9ff5ff');c.globalAlpha=1}
  c.drawImage(image,-wide/2*size,-midY*size);c.restore();
  if(e.sleep>0&&!boss){c.fillStyle='#fff';c.font='900 '+ch*.24+'px Nunito,sans-serif';c.fillText('z',x+size*.6,y-size*2+Math.sin(t*3)*3)}
  if(!boss&&(e.hp<e.max||e.armor<e.armorMax||e.shield<e.shieldMax)){
   const part=(e.hp+e.armor+e.shield)/(e.max+e.armorMax+e.shieldMax);
   bar(c,x,y-size*(e.key==='pot'&&whole?2.7:e.key==='balloon'&&fly?4.6:2.35),size*1.5,part,'#ff9d5c')
  }
 }
 function draw(c,g,view){
  const t=view.time,dt=view.dt;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  if(g.shake>0&&!view.still)c.translate(Math.sin(t*70)*g.shake*cw*.12,Math.cos(t*61)*g.shake*ch*.1);
  // Beds that answer the picked card
  if(view.cells)for(const [i,ok] of view.cells){c.fillStyle=ok==='star'?'#ffe27a77':'#ffffff66';c.beginPath();c.roundRect(X(i%cols)+cw*.06,oy+Math.floor(i/cols)*ch+ch*.06,cw*.88,ch*.88,cw*.14);c.fill()}
  if(view.cursor!==null&&view.cursor!==undefined){c.strokeStyle='#fff';c.lineWidth=3*dpr;c.beginPath();c.roundRect(X(view.cursor%cols)+cw*.04,oy+Math.floor(view.cursor/cols)*ch+ch*.04,cw*.92,ch*.92,cw*.14);c.stroke()}
  for(const o of g.portals){
   const y=Y(o.row),x=X(o.x),k=Math.min(1,(7-o.life)*2,o.life*2);
   for(let i=0;i<4;i++){c.globalAlpha=.75-.15*i;oval(c,x,y,cw*.44*k*(1-i*.2),ch*.46*k*(1-i*.2),['#c9a4ff','#8a5fe0','#4b2f9b','#1b1140'][i],Math.sin(t*2+i)*.2)}c.globalAlpha=1
  }
  g.guards.forEach((on,r)=>{if(on&&g.lanes.includes(r))portrait(c,view.guards[r],ox*.45,Y(r)+Math.sin(t*2.2+r)*ch*.025,Math.min(ox*1.05,ch*.8))});
  for(let r=0;r<rows;r++){
   for(let col=0;col<cols;col++){const p=g.grid[r*cols+col];if(p)drawPlant(c,g,p,t)}
   for(const e of g.foes)if(!e.boss&&e.row===r)drawFoe(c,g,e,t);
   if(g.boss&&Math.round(g.boss.row)===r)drawFoe(c,g,g.boss,t)
  }
  for(const b of g.rolls){
   const s=plantSize()*(b.big?1.35:1),x=X(b.x),y=Y(b.row);
   oval(c,x,y+ch*.36,cw*.36,ch*.09,'#1a2a1a38');c.save();c.translate(x,y);c.rotate(b.x*2.6);c.drawImage(plantSprite(2,'',b.big?'#ff5a3a55':''),-s/2,-s/2,s,s);c.restore()
  }
  for(const b of g.shots){
   const r=Math.min(cw,ch)*({corn:.12,homing:.17,lob:.19}[b.kind]||.155)*(b.kind==='bounce'?.95:1),q=seed(b.kind,r,shots[b.kind]);
   let y=Y(b.row)-ch*.06;
   if(b.kind==='lob')y-=Math.sin(Math.max(0,Math.min(1,(b.x-b.from)/Math.max(.1,b.goal-b.from)))*Math.PI)*ch*1.1;
   c.save();c.translate(X(b.x),y);if(['homing','frost','mud','corn'].includes(b.kind))c.rotate(t*9);c.drawImage(q,-q.width/2,-q.height/2);c.restore()
  }
  for(const d of g.dashes){const x=X(d.x),y=Y(d.row);for(let i=1;i<4;i++){c.globalAlpha=.3/i;portrait(c,view.guards[d.row],x-cw*.4*i,y,ch)}c.globalAlpha=1;portrait(c,view.guards[d.row],x,y-Math.abs(Math.sin(d.x*4))*ch*.2,ch*1.05)}
  for(let i=bits.length-1;i>=0;i--)if(!drawBit(c,bits[i],dt))bits.splice(i,1);
  for(const s of g.suns){const k=Math.min(1,s.drop/.45),y=Y(s.row)+ch*.12-Math.sin(k*Math.PI)*ch*.5;c.globalAlpha=s.life<1?.6+.4*Math.sin(t*14):1;sunDisc(c,X(s.x),y,Math.min(cw,ch)*(.24+Math.min(.1,s.value/900)),t*.7);c.globalAlpha=1}
  if(view.ghost){c.globalAlpha=.8;const s=plantSize()*1.15;c.drawImage(plantSprite(view.ghost.id,'',''),view.ghost.x-s/2,view.ghost.y-s*.8,s,s);c.globalAlpha=1}
  if(g.flash>0&&!view.still){c.fillStyle='rgba(255,246,200,'+g.flash*.6+')';c.fillRect(0,0,w,h)}
 }
 return {
  size,ground,draw,notice,load:urls=>{urls.forEach(pic);return wanted},
  clear(){bits.length=0},
  cell(x,y){
   const col=Math.floor((x-ox)/cw),row=Math.floor((y-oy)/ch);
   return col>=0&&col<cols&&row>=0&&row<rows?row*cols+col:-1
  },
  sunAt(g,x,y){
   const near=g.suns.map(s=>({id:s.id,d:Math.hypot(X(s.x)-x,Y(s.row)+ch*.12-y)})).sort((a,b)=>a.d-b.d)[0];
   return near&&near.d<Math.max(cw*.42,20*dpr)?near.id:0
  }
 }
}
// A still picture of one foe for the menus.
export function foePicture(key,px,whole=true){
 const u=px/(typeof key==='number'?3.4:key==='balloon'?4.4:key==='giant'||key==='nibble'?3.5:3.1),art=foeSprite(key,u,whole),c=sheet(px,px);
 c.getContext('2d').drawImage(art,px/2-art.width/2,px*.97-(midY+1.02)*u);
 return c
}
// Baked pictures of the crops with their faces, for cards and the album.
export async function plantPictures(px){
 return Promise.all(plants.map(async(_,id)=>{
  const image=await picture(produce(id)),c=sheet(px,px),x=c.getContext('2d');
  x.scale(px/180,px/180);x.imageSmoothingQuality='high';
  if(image)x.drawImage(image,0,0,180,180);
  plantFace(x,id,'');return c
 }))
}

// The winding road of one garden, behind the level buttons. Points run 0 to 1.
export function roadMap(canvas,world,points){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),k=grounds[world],s=Math.min(w,h)/10;
 let n=world*911+17;const roll=()=>(n=n*16807%2147483647)/2147483647;
 const back=c.createLinearGradient(0,0,0,h);back.addColorStop(0,k.a);back.addColorStop(1,k.b);c.fillStyle=back;c.fillRect(0,0,w,h);
 for(let i=0;i<9;i++)oval(c,roll()*w,roll()*h,s*(1.5+roll()*2),s*(.7+roll()),i%2?'#ffffff1c':'#00000010');
 const dots=points.map(([x,y])=>[x*w,y*h]);
 const road=(color,width,dash=[])=>{
  c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.setLineDash(dash);c.beginPath();c.moveTo(...dots[0]);
  for(let i=1;i<dots.length;i++){const [ax,ay]=dots[i-1],[bx,by]=dots[i],mx=(ax+bx)/2,my=(ay+by)/2;c.quadraticCurveTo(ax+(mx-ax)*.4,ay+(my-ay)*.1,mx,my);c.quadraticCurveTo(bx+(mx-bx)*.4,by+(my-by)*.1,bx,by)}
  c.stroke();c.setLineDash([])
 };
 road('#00000022',s*1.12);road(world===4?'#4b3f86':world===3?'#b3d9ea':'#e8c78d',s*.96);road(world===4?'#6d60b8':world===3?'#d3edf7':'#f6e0b0',s*.5);
 const clear=(x,y,d)=>{
  for(let i=1;i<dots.length;i++)for(let t=0;t<=1;t+=.2)if(Math.hypot(dots[i-1][0]+(dots[i][0]-dots[i-1][0])*t-x,dots[i-1][1]+(dots[i][1]-dots[i-1][1])*t-y)<d)return false;
  return true
 };
 const trees=[['#c5ee86','#7fc24a','#4b8a2e'],['#ffd9e6','#ff9dc0','#d4668f'],['#ffd07a','#ef8f3a','#b5531d'],['#ffffff','#cfe9f6','#86b9d6'],['#c4b5ff','#8f7be0','#5542a3']][world];
 const spots=[];
 for(let i=0;i<150&&spots.length<26;i++){const x=roll()*w,y=roll()*h;if(clear(x,y,s*1.35)&&spots.every(p=>Math.hypot(p[0]-x,p[1]-y)>s*.95))spots.push([x,y,roll()])}
 for(const [x,y,kind] of spots.sort((a,b)=>a[1]-b[1])){
  const z=s*(.55+kind*.35);oval(c,x,y+z*.55,z*.72,z*.2,'#1a2a1a2a');
  if(kind<.45){
   c.fillStyle='#8a5a34';c.fillRect(x-z*.1,y-z*.1,z*.2,z*.65);
   if(world===3)for(let i=0;i<3;i++)shape(c,i%2?trees[1]:trees[2],`M${x-z*(.62-i*.14)} ${y+z*(.2-i*.36)}L${x} ${y-z*(.5+i*.38)} ${x+z*(.62-i*.14)} ${y+z*(.2-i*.36)}Z`);
   else{ball(c,x-z*.32,y-z*.3,z*.42,z*.4,...trees);ball(c,x+z*.32,y-z*.3,z*.42,z*.4,...trees);ball(c,x,y-z*.62,z*.5,z*.48,...trees)}
  }else if(kind<.62){ball(c,x,y+z*.3,z*.42,z*.3,'#f2f4f2','#c1c9c4','#89938e');ball(c,x+z*.35,y+z*.42,z*.24,z*.18,'#f2f4f2','#c1c9c4','#89938e')}
  else for(let q=0;q<4;q++){const fx=x+(roll()-.5)*z*1.5,fy=y+(roll()-.5)*z,f=k.deco[q%3];for(let p=0;p<5;p++)oval(c,fx+Math.cos(p*1.256)*z*.12,fy+Math.sin(p*1.256)*z*.12,z*.09,z*.09,f);oval(c,fx,fy,z*.07,z*.07,'#ffcf4a')}
 }
}
