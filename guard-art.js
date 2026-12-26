import {cols,rows,plants,field,forms} from './guard-data.js?v=027aefe916fb';
import {icy,fogFrom,hidden,hexed,dropAt,partners} from './guard-rules.js?v=027aefe916fb';
import {lands,scenery,cottage,tree,dots,ball,oval,shape,line,star,lawn} from './guard-scene.js?v=027aefe916fb';
import {picture} from './picture.js?v=027aefe916fb';
import {reactions,juice} from './guard-react.js?v=027aefe916fb';
import {produce} from './planters.js?v=027aefe916fb';
// Drawing for Vườn Hộ Vệ. Every figure is painted once into its own small
// canvas and copied afterwards, so a crowded lawn costs little more than an
// empty one. A foe's unit is half the width of its body, feet at y=1.
const TAU=Math.PI*2;
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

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
// What a foe feels while its picture is painted: 'hurt', 'out' cold, 'shut' in
// sleep, about to 'bite' or 'chew'. The first eye painted is the left one.
let feeling='',eyes=0;
function eye(c,x,y,r,mood=0,iris='#2b1c3d'){
 const side=eyes++%2?-1:1;
 if(feeling==='hurt'){line(c,'#2b1c3d',r*.42,`M${x-side*r*.62} ${y-r*.62}L${x+side*r*.5} ${y} ${x-side*r*.62} ${y+r*.62}`);return}
 if(feeling==='out'){line(c,'#2b1c3d',r*.38,`M${x-r*.55} ${y-r*.55}l${r*1.1} ${r*1.1}M${x+r*.55} ${y-r*.55}l${-r*1.1} ${r*1.1}`);return}
 if(feeling==='shut'||feeling==='chew'){const d=feeling==='chew'?-1:1;line(c,'#2b1c3d',r*.36,`M${x-r*.8} ${y+r*.1}q${r*.8} ${d*r*.95} ${r*1.6} 0`);return}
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
 if(feeling)maw(c,x,m,r/.27);
 else if(mouth==='tooth'){
  oval(c,x,m,.2,.13,'#5b2140');shape(c,'#fff',`M${x-.13} ${m-.1}h.12l-.05 .13z`)
 }else if(mouth==='wide'){
  shape(c,'#5b2140',`M${x-.36} ${m-.1}Q${x} ${m+.02} ${x+.36} ${m-.1}Q${x+.26} ${m+.32} ${x} ${m+.32}T${x-.36} ${m-.1}Z`);
  shape(c,'#ff8d9b',`M${x-.18} ${m+.24}Q${x} ${m+.08} ${x+.18} ${m+.24}Q${x} ${m+.36} ${x-.18} ${m+.24}Z`);
  shape(c,'#fff',`M${x-.25} ${m-.07}l.07 .14.09-.12zM${x+.12} ${m-.05}l.07 .14.08-.15z`)
 }else if(mouth==='o')oval(c,x,m,.1,.12,'#5b2140');
 else line(c,'#5b2140',.06,`M${x-.13} ${m-.03}q.13 .12 .26 0`)
}
// The mouth that goes with a feeling. Foes with a face of their own have it here.
const maws={frog:[-.14,-.1,1.25],mole:[-.2,.34,.8],snail:[-.84,.46,.7],thief:[-.1,.14,.95]};
function maw(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 if(feeling==='bite'){
  shape(c,'#5b2140','M-.42-.16Q0-.34 .4-.16 .5 .5 0 .54T-.42-.16Z');shape(c,'#ff8d9b','M-.24 .36Q0 .14 .24 .36 .1 .52 0 .5T-.24 .36Z');
  shape(c,'#fff','M-.32-.18Q0-.3 .3-.18L.2-.02 .08-.16 0 .02-.1-.16-.22 0Z')
 }else if(feeling==='chew'){
  oval(c,-.34,.04,.2,.17,'#ffffff3d');oval(c,.32,.04,.2,.17,'#ffffff3d');line(c,'#5b2140',.075,'M-.2 .04q.1 .13 .2 0t.2 0');
  for(const [px,py] of [[-.4,.2],[.12,.26],[-.14,.3]])oval(c,px,py,.04,.035,'#fff3bf')
 }else if(feeling==='out'){line(c,'#5b2140',.07,'M-.2 .02q.2-.12 .4 0');shape(c,'#ff8d9b','M0-.02h.18v.16q-.09 .14-.18 0Z')}
 else if(feeling==='shut')oval(c,0,.02,.08,.1,'#5b2140');
 else{oval(c,0,.04,.17,.19,'#5b2140');oval(c,0,.13,.1,.08,'#ff8d9b')}
 c.restore()
}
const horn=(c,x,y,turn,light,dark)=>{c.save();c.translate(x,y);c.rotate(turn);shape(c,dark,'M-.17 .1Q-.1-.42 .06-.5 .2-.3 .19 .1Z');shape(c,light,'M-.1 .1Q-.06-.3 .05-.42 .05-.2 .04 .1Z');c.restore()};
const arm=(c,x,y,turn,[light,mid,dark])=>ball(c,x,y,.2,.34,light,mid,dark,turn);

const coats={
 nibble:['#d9bcff','#a57be0','#6f48b0'],pot:['#c3c4ff','#8486dd','#5353a8'],dash:['#ffc2cf','#f47f9a','#bb4668'],
 shield:['#a9ecdf','#4fb7a7','#22776f'],frog:['#d5f59a','#86c94a','#478a2b'],balloon:['#c9efff','#74bfe8','#3a7fb4'],
 slime:['#ffd3f2cc','#e384cddd','#9d4491ee'],mini:['#ffd9f4','#ee9bd8','#a9539b'],medic:['#ffffff','#d9efe4','#8dbda9'],
 mole:['#c9a487','#8f684f','#5a3c2d'],drum:['#ffe2a1','#f2b04a','#b56f1c'],giant:['#ff9f8f','#cf4f56','#7f2440'],
 mud:['#d9c79a','#a08a52','#67552b'],crab:['#d6f6ff','#79c6ee','#3a78bf'],ghost:['#ffffffe8','#d9d2ffcc','#8f83d6bb'],
 puffer:['#ffe9a3','#f6b93b','#b8741a'],snail:['#ffd9c2','#ee9c78','#a85a3c'],thief:['#e3b58a','#a8713f','#653c1d'],ember:['#ffc08a','#ee6b32','#8f2c17'],
 bear:['#d9b08a','#9c6b45','#5c3a22'],witch:['#dff3ff','#a5cdf2','#5b83bf'],kite:['#ffe0a8','#f79a4b','#b2541f']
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
  star(c,-.02,-.86,.17,'#ffe27a')},
 puffer(c,k){for(let i=0;i<15;i++){const a=i/15*TAU;c.save();c.rotate(a);shape(c,'#a85f12','M-.1-.9L0-1.2 .1-.9Z');c.restore()}
  ball(c,0,0,.98,.98,...k);c.globalAlpha=.85;oval(c,-.12,.46,.64,.44,'#fff6df');c.globalAlpha=1;
  for(const [x,y] of [[.5,-.5],[.68,-.16],[.3,-.72]])oval(c,x,y,.09,.07,'#b8741a88');
  shape(c,'#ff8a5b','M.8-.1Q1.3-.5 1.42-.32 1.26 0 1.44 .26 1.24 .44 .8 .16Z');shape(c,'#ff8a5b','M.4 .16Q.44 .56 .78 .5 .82 .24 .58 .1Z');
  face(c,k[1],{y:-.3,r:.28,mood:.12,mouth:'o'});oval(c,-.72,.08,.13,.08,'#ff8d6e99');oval(c,.42,.08,.13,.08,'#ff8d6e99')},
 snail(c,k,whole){if(whole){shape(c,k[1],'M-.96 .98Q-1.2 .5-.9 .1-.6-.2-.34 .3L.9 .7Q1.24 .9 .9 .98Z');
   ball(c,.26,0,.84,.88,'#ffd1e4','#e26f9e','#8e2f5f');line(c,'#8e2f5f',.1,'M.3 .02q.2-.14 .08-.3-.34-.18-.5 .18 .02 .52 .5 .48 .5-.2 .42-.72');
   for(const [x,y] of [[.0,-.6],[.62,-.46],[.8,.24]])oval(c,x,y,.08,.08,'#ffe7f0aa');
   line(c,k[1],.12,'M-.94 .1L-1.1-.44M-.66 .04L-.6-.5');c.lid=k[1];eye(c,-1.1,-.56,.22,.2);eye(c,-.58,-.62,.23,-.2);line(c,'#5b2140',.06,'M-.98 .42q.14 .1 .3 0')}
  else{ball(c,0,.1,.9,.86,'#ffd1e4','#e26f9e','#8e2f5f');line(c,'#8e2f5f',.1,'M.04 .12q.2-.14 .08-.3-.34-.18-.5 .18 .02 .52 .5 .48 .5-.2 .42-.72');oval(c,-.5,.62,.3,.2,'#4a1c33');oval(c,-.58,.6,.06,.08,'#fff');oval(c,-.4,.6,.06,.08,'#fff')}},
 thief(c,k){line(c,k[1],.15,'M.7 .6Q1.5 .7 1.3-.1T1.62-.5');for(const s of [-1,1]){ball(c,s*.86,-.42,.28,.3,...k);oval(c,s*.86,-.4,.16,.18,'#ffd9b8')}
  body(c,k,'#ffe0bf',.96);oval(c,-.12,-.36,.68,.48,'#ffe0bf');
  shape(c,'#2f3f5c','M-.9-.5Q-.14-.74 .72-.5L.68-.1Q-.14-.3-.84-.1Z');c.lid='#2f3f5c';eye(c,-.46,-.32,.22,.16);eye(c,.16,-.32,.23,-.16);
  line(c,'#5b2140',.07,'M-.4 .06Q-.1 .26 .2 .04');shape(c,'#2f3f5c','M-.7-.72Q-.5-1.3 .1-1.26 .6-1.2 .66-.72 .3-.86 0-.86T-.7-.72Z');
  ball(c,.86,.36,.46,.5,'#f6dfae','#cf9f57','#87602a');line(c,'#87602a',.08,'M.66-.08Q.86 0 1.06-.1');star(c,.86,.42,.24,'#ffd34d',.78,9);arm(c,-.86,.36,.8,k)},
 ember(c,k){for(let i=0;i<9;i++){const a=-2.1+i*.42;c.save();c.translate(.14,0);c.rotate(a+.55);shape(c,i%2?'#ffd34d':'#ff7a2e',`M-.2-.86Q-.1-1.3 .04-${1.5+i%3*.12} .1-1.2 .22-.86Z`);c.restore()}
  body(c,k,'#ffe3c2');face(c,k[1],{mood:.4});oval(c,-.24,-.02,.12,.09,'#5b2140');arm(c,-.84,.5,.5,k);arm(c,.84,.5,-.5,k);
  shape(c,'#ffe27a','M-.1-.98Q-.24-1.3 0-1.56 .02-1.3 .2-1.24 .24-1.06 .1-.98Z')},
 bear(c,k,awake){for(const s of [-1,1]){ball(c,s*.62,-.86,.32,.32,...k);oval(c,s*.62,-.84,.17,.17,'#f0c9a4')}
  body(c,k,'#f0d2b2',1.1);ball(c,-.2,-.06,.42,.3,'#fff0dc','#ecc9a2','#b98a5e');ball(c,-.24,-.2,.15,.11,'#7a5a4a','#3d2a22','#1f1410');
  if(awake)face(c,k[1],{y:-.44,r:.23,mood:.6,gap:.36,mouth:'wide'});
  else{for(const x of [-.54,.16])line(c,'#3d2a22',.08,`M${x-.17} -.44q.17 .16 .34 0`);line(c,'#5b2140',.06,'M-.36 .1q.16 .1 .32 0');
   shape(c,'#5f7fd0','M-.7-.86Q-.1-1.5 .7-1.12 1.24-1 1.3-.5 1.02-.86 .74-.72 0-.98-.7-.86Z');oval(c,1.3,-.44,.16,.16,'#fff');line(c,'#fff',.12,'M-.68-.84Q0-1 .72-.72')}
  arm(c,-1,.42,.5,k);arm(c,1,.42,-.5,k)},
 witch(c,k){for(const [x,y,r] of [[-.7,.62,.42],[.7,.62,.42],[-.2,.78,.44],[.3,.78,.4]])ball(c,x,y,r,r*.8,'#ffffff','#eaf3ff','#a9c2e6');
  body(c,k,'#ffffff',.92);face(c,k[1],{y:-.18,mood:.3,mouth:'smile',iris:'#4b2f9b'});
  shape(c,'#3a56a8','M-1.12-.52Q0-.86 1.12-.52 .8-.28 0-.38T-1.12-.52Z');shape(c,'#4f70cf','M-.62-.62Q-.36-1.3-.02-1.9 .3-2 .6-1.72 .26-1.66 .4-1.2 .56-.84 .6-.6 0-.8-.62-.62Z');shape(c,'#ffd34d','M-.56-.78Q0-.96 .56-.78L.6-.6Q0-.8-.62-.62Z');star(c,.6,-1.72,.17,'#ffe27a');
  arm(c,-.88,.26,.8,k);line(c,'#8a5227',.09,'M-1.06 .5L-1.32-.36');star(c,-1.36,-.5,.27,'#c9a4ff');star(c,-1.36,-.5,.13,'#fff')},
 kite(c,k){line(c,'#fff8',.05,'M0-.2Q.3-1.1 .1-1.7');
  shape(c,'#ff6f7d','M-1.4-2Q0-3.4 1.5-2.2 .8-1.96 .1-1.56-.6-2.06-1.4-2Z');shape(c,'#ffd34d','M-1.4-2Q-.5-2.9 .06-2.9L.1-1.56Q-.6-2.06-1.4-2Z');shape(c,'#5fc4e8','M-.62-2.62Q-.2-2.9 .06-2.9L.1-1.56-.3-1.86Z');line(c,'#fff',.06,'M-1.4-2Q-.6-2.06 .1-1.56 .8-1.96 1.5-2.2M.06-2.9L.1-1.56');
  body(c,k,'#fff1d6',.82);face(c,k[1],{y:-.34,mood:.2,mouth:'smile'});shape(c,'#7a4a24','M-.66-.7Q0-1.36 .66-.7 .3-.6 0-.6T-.66-.7Z');oval(c,-.3,-.72,.16,.13,'#bfe9ff');oval(c,.12,-.72,.16,.13,'#bfe9ff');
  for(const x of [-.5,.0,.5]){ball(c,x,.86,.27,.26,'#ffd9f4','#ee9bd8','#a9539b');oval(c,x-.09,.82,.05,.07,'#3d1838');oval(c,x+.07,.82,.05,.07,'#3d1838')}}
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
  face(c,'#38276f',{y:-.16,r:.28,mood:.44,mouth:'wide',iris:'#d9542b'});star(c,.02,-.7,.15,'#ffe27a')},
 c=>{const k=['#ffb8d8','#d9538f','#7d1f57'];for(const s of [-1,1])for(const [x,y,q,e] of [[.5,.7,.95,1.02],[.8,.4,1.4,.5],[.9,.1,1.55,-.35]]){line(c,k[1],.26,`M${s*x} ${y}Q${s*(q-.1)} ${y+.24} ${s*q} ${e}`);line(c,'#ffd6e8',.07,`M${s*(x+.1)} ${y+.14}Q${s*(q-.14)} ${y+.32} ${s*(q-.06)} ${e+.06}`);oval(c,s*q,e,.13,.13,k[1])}
  ball(c,0,-.24,1,1.02,...k);for(const [x,y,r] of [[.5,-.86,.12],[.3,-1.04,.08],[.68,-.6,.08]])oval(c,x,y,r,r*.9,'#ffe0ee99');
  face(c,k[1],{y:-.26,r:.3,mood:.42,mouth:'wide'});shape(c,'#26406e','M-.98-.86Q0-1.3 .98-.86L.86-1.12Q.62-1.76 0-1.76T-.86-1.12Z');shape(c,'#fff','M-.98-.86Q0-1.3 .98-.86L.94-.68Q0-1.08-.94-.68Z');
  oval(c,0,-1.36,.2,.2,'#ffd34d');line(c,'#26406e',.07,'M0-1.5V-1.22M-.1-1.3Q0-1.18 .1-1.3')},
 c=>{const k=['#ffb27a','#d4452c','#6e1522'];for(const s of [-1,1]){c.save();c.scale(s,1);shape(c,'#8f2030','M.6-.2Q1.2-1.3 1.86-1.1 1.6-.8 1.72-.5 1.4-.44 1.4-.1 1.1-.14 .8 .3Z');line(c,'#ff9a5a',.06,'M.76 0Q1.2-.8 1.8-1.08M1 .02Q1.3-.3 1.7-.5');c.restore()}
  horn(c,-.5,-.9,-.6,'#fff0cd','#e0a860');horn(c,.5,-.9,.6,'#fff0cd','#e0a860');body(c,k,null,1.08);
  for(let i=0;i<4;i++)shape(c,i%2?'#ffc24d':'#ffdf8a',`M${-.5+i*.03} ${.1+i*.22}Q0 ${.26+i*.22} ${.5-i*.03} ${.1+i*.22}V${.3+i*.2}Q0 ${.46+i*.2} ${-.5+i*.03} ${.3+i*.2}Z`);
  for(let i=0;i<5;i++)shape(c,'#ffc24d',`M${-.36+i*.18-.09}-.96L${-.36+i*.18} ${-1.28-(i===2?.16:0)} ${-.36+i*.18+.09}-.96Z`);
  face(c,k[1],{y:-.4,r:.28,mood:.5,mouth:'wide',iris:'#d4861f'});for(const x of [-.32,-.06])oval(c,x,-.06,.05,.04,'#5b1020');arm(c,-1.02,.4,.6,k);arm(c,1.02,.4,-.6,k)},
 c=>{const k=['#eef3ff','#8ea6e8','#3f4fa0'];for(const [x,y,r] of [[-.86,.5,.5],[.86,.5,.5],[-.4,.78,.5],[.4,.78,.5],[-.9,-.06,.4],[.9,-.06,.4]])ball(c,x,y,r,r*.86,...k);
  body(c,k,'#dfe8ff',1.04);face(c,k[1],{y:-.3,r:.28,mood:.46,mouth:'wide',iris:'#7a3fb5'});shape(c,'#ffffff','M-.6 .24Q-.14 .06 .34 .24 .5 .7-.12 1.1-.72 .7-.6 .24Z');
  shape(c,'#f2a81d','M-.7-.8L-.86-1.5-.4-1.16 0-1.72 .4-1.16 .86-1.5 .7-.8Q0-.6-.7-.8Z');shape(c,'#ffd95a','M-.62-.86L-.72-1.3-.36-1.04 0-1.5 .08-1.3 0-.76Q-.3-.76-.62-.86Z');
  for(const s of [-1,1])shape(c,'#ffe14d',`M${s*1.16}-.9l${s*.3} .02-${.12} .34 .3 0-.5 .66 .1-.46-.26 0Z`)}
];
const barefoot=['ghost','slime','witch','snail'];
const wide=2*1.95,tall=4.9,midY=3.7;
function foeSprite(key,u,whole=true,tint='',mood=''){
 const c=sheet(wide*u,tall*u),x=c.getContext('2d');
 x.scale(u,u);x.translate(wide/2,midY);
 feeling=mood;eyes=0;
 if(typeof key==='number')bossPaint[key](x);else paint[key](x,coats[key],whole);
 if(mood&&maws[key]&&(whole||key!=='snail'))maw(x,...maws[key]);
 feeling='';
 if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=tint==='soot'?'#1f1518e0':tint==='ice'?'#a9e2ffa8':tint;x.fillRect(-9,-9,18,18)}
 // Two round eyes blink out of the soot.
 if(tint==='soot'){const [ex,ey,gap]=sooty[key]||[-.2,-.24,.33];x.globalCompositeOperation='source-over';eye(x,ex-gap,ey,.25);eye(x,ex+gap,ey,.26)}
 return c
}
const sooty={frog:[-.14,-1,.46],snail:[-.84,-.58,.26],mole:[-.16,-.3,.34],thief:[-.15,-.32,.31]};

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
 if(mood==='hurt')for(const k of [-1,1]){line(c,'#2b1a2e',3.4,`M${k*9} -15L${k*25} -11`);shape(c,'#7fd4ff',`M${k*30} 8q6 8 0 11t0-11Z`)}
 c.restore()
}

// The flower to keep safe in "Giữ hoa quý".
function treasure(px){
 const c=sheet(px,px),x=c.getContext('2d');x.scale(px/100,px/100);
 oval(x,50,46,46,42,'#ffe27a30');line(x,'#4f9a3f',6,'M50 74Q46 56 50 40');shape(x,'#7fc24a','M49 66Q26 64 24 48 44 48 49 66ZM51 62Q72 58 76 44 56 44 51 62Z');
 for(let i=0;i<8;i++){const a=i/8*TAU;ball(x,50+Math.cos(a)*17,32+Math.sin(a)*16,12,12,'#fffbe0','#ffd34d','#f09a1f')}
 ball(x,50,32,12,12,'#fff','#ffb3cd','#e2678f');line(x,'#7a2f4b',2.4,'M44 31q2-3 4 0M53 31q2-3 4 0M47 36q3 3 6 0');
 shape(x,'#c4563f','M30 72H70L65 95H35Z');shape(x,'#e0745a','M28 68H72V77H28Z');shape(x,'#ffffff44','M34 80h6l2 12h-6z');return c
}
const burrow=(c,x,y,s,world)=>{oval(c,x,y+s*.14,s*.46,s*.24,lands[world].edge);oval(c,x,y+s*.1,s*.4,s*.19,'#5a371f');oval(c,x,y+s*.12,s*.32,s*.14,'#2b1710')};
function rabbit(c){
 const k=['#ffffff','#f4e6ea','#c9a9b4'];
 for(const s of [-1,1]){c.save();c.rotate(s*.16);ball(c,s*.34,-1.36,.2,.56,...k);oval(c,s*.34,-1.32,.1,.4,'#ffb3cd');c.restore()}
 body(c,k,'#fff',.94);face(c,k[1],{mood:0,mouth:'smile'});oval(c,-.2,-.02,.1,.07,'#ff8fb5');oval(c,-.72,0,.14,.09,'#ffb3cd');oval(c,.32,0,.14,.09,'#ffb3cd')
}

export function guardArt(){
 const pics=new Map(),sprites=new Map(),bits=[];
 let w=0,h=0,dpr=1,cw=1,ch=1,ox=0,oy=0,top=0,u=1,scene=null,sceneKey='',mist=null,wanted=Promise.resolve();
 const pic=url=>{
  if(!pics.has(url)){pics.set(url,null);wanted=Promise.all([wanted,picture(url).then(p=>{pics.set(url,p);sprites.clear()})])}
  return pics.get(url)
 };
 const get=(key,make)=>{let s=sprites.get(key);if(!s)sprites.set(key,s=make());return s};
 // The lawn takes the width. What is left above it shows the land around.
 function size(width,height,ratio,open=rows){
  dpr=ratio;w=width;h=height;
  ({ox,oy,cw,ch}=lawn(w,h,open));top=oy+(rows-open)/2*ch;
  u=Math.min(ch*.36,cw*.47);sceneKey='';Object.assign(space,{cw,ch,u});
  sprites.clear();crew.clear()
 }
 const porch=()=>Math.min(ox,ch*1.15),post=()=>ox-porch()*.52;
 const X=x=>ox+x*cw,Y=r=>oy+(r+.5)*ch;
 const plantSize=()=>Math.min(cw*1.12,ch*.98);
 // Bites are cut out of the side the foes come from, down to the flesh.
 const rims=new Map();
 const rim=(id,image)=>{
  if(!rims.has(id)){
   const c=sheet(180,180),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0,180,180);
   const {data}=x.getImageData(0,0,180,180);
   rims.set(id,Array.from({length:180},(_,y)=>{let q=179;while(q>0&&data[(y*180+q)*4+3]<140)q--;return q}))
  }
  return rims.get(id)
 };
 function gnaw(x,id,image,marks){
  const edge=rim(id,image),inner=juice(id)[1];
  for(const [at,r] of [[.5,17],[.3,15],[.68,16]].slice(0,marks)){
   const y=at*180,bx=edge[Math.round(y)]-r*.1,teeth=[[0,-.62,.62],[-.42,0,.7],[0,.62,.62]];
   const hole=grow=>{x.beginPath();for(const [dx,dy,q] of teeth){x.moveTo(bx+dx*r+q*r+grow,y+dy*r);x.arc(bx+dx*r,y+dy*r,q*r+grow,0,TAU)}x.rect(bx,y-r,60,r*2);x.fill()};
   x.globalCompositeOperation='source-atop';x.fillStyle='#4a2233a0';hole(6.5);x.fillStyle=inner;hole(4.6);
   x.globalCompositeOperation='destination-out';x.fillStyle='#000';hole(0)
  }
  x.globalCompositeOperation='source-over'
 }
 const plantSprite=(id,mood,tint,marks=0)=>get('p'+id+mood+tint+(marks||''),()=>{
  const image=pic(produce(id)),s=plantSize(),c=sheet(s,s),x=c.getContext('2d');
  if(!image)return c;
  x.scale(s/180,s/180);x.imageSmoothingQuality='high';x.drawImage(image,0,0,180,180);
  if(marks)gnaw(x,id,image,marks);
  plantFace(x,id,mood);
  if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=tint;x.fillRect(0,0,180,180)}
  return c
 });
 // Every feeling and tint is a picture of its own. The oldest make room.
 const crew=new Map();
 const foe=(key,size,whole,tint,mood='')=>{
  const id=key+size.toFixed(1)+whole+tint+mood;let q=crew.get(id);
  if(!q){
   if(crew.size>=110){const old=crew.keys().next().value;crew.get(old).width=0;crew.delete(old)}
   crew.set(id,q=foeSprite(key,size,whole,tint,mood))
  }
  return q
 };
 const bulk=e=>e.boss?2.35:e.key==='giant'?1.72:e.key==='bear'?1.24:e.key==='mini'?.66:1;
 const space={cw,ch,u,X:x=>X(x),Y:r=>Y(r),plant:()=>plantSize()};
 let jolt=0;
 const feel=reactions(space,{
  add:(...a)=>add(...a),get:(key,make)=>get(key,make),scale:bulk,rage:()=>field.rage/100,shake:n=>jolt=Math.max(jolt,n),
  // The feet stick out and kick while a foe tumbles.
  foe(c,key,size,whole,tint,mood,kind,kick){
   if(!barefoot.includes(kind))for(const k of [-1,1])oval(c,k*size*.4+kick*size,size*(.9+k*kick),size*.28,size*.2,kind==='boss'?'#2f2148':coats[kind][2]);
   c.drawImage(foe(key,size,whole,tint,mood),-wide/2*size,-midY*size)
  },
  plant:(c,id,marks,size)=>c.drawImage(plantSprite(id,'hurt','',marks),-size/2,-size*.95),
  stamp:(r,make)=>{const q=sheet(r*3.2,r*3.2),k=q.getContext('2d');k.translate(r*1.6,r*1.6);k.scale(r,r);make(k);return q}
 });

 // The land around never changes during a match, so it is painted once.
 function backdrop(g){
  const key=g.world+'/'+g.mode;
  if(sceneKey===key&&scene)return scene;
  sceneKey=key;scene=sheet(w,h);
  const c=scene.getContext('2d'),k=lands[g.world],edge=top-ch*.16,roll=dots(g.level*31+5),s=Math.min(cw,ch),home=Math.min(edge*.86,ch*1.75,w*.2);
  scenery(c,w,h,g.world,edge-ch*.12,{mark:.7});
  // A light haze pushes the view back, the lawn keeps the strong colours.
  c.fillStyle=k.sky[1];c.globalAlpha=.34;c.fillRect(0,0,w,edge);c.globalAlpha=1;
  for(let i=0;i<7;i++){const x=w*(.26+i*.12+roll()*.05);if(Math.abs(x/w-.7)>.07)tree(c,x,edge-ch*(.02+roll()*.08),Math.min(edge*.3,ch*.62)*(.8+roll()*.4),g.world,roll())}
  // The way from the door along the lanes, where the pets stand guard.
  const path=c.createLinearGradient(ox-porch(),0,ox,0);path.addColorStop(0,k.path[0]);path.addColorStop(1,k.path[1]);
  c.fillStyle=k.land;c.fillRect(0,edge-2,w,h);
  if(ox>porch()*1.3)for(let i=0;i<9;i++){const x=roll()*(ox-porch()*1.2),y=edge+(h-edge)*(i+.8)/9;tree(c,x,y,ch*.5,g.world,roll())}
  c.fillStyle=path;c.beginPath();c.roundRect(ox-porch(),edge-ch*.1,porch(),h,[porch()*.3,0,0,0]);c.fill();
  for(let i=0;i<14;i++)oval(c,ox-porch()*(.12+roll()*.76),edge+roll()*(h-edge),s*.1,s*.05,k.path[1]+'99');
  cottage(c,Math.max(home*.62,post()),edge+ch*.1,home,g.world);
  return scene
 }
 // The lawn changes when a bed does, so it lives on its own canvas.
 function ground(c,g){
  const k=lands[g.world],s=Math.min(cw,ch),r=s*.2,roll=dots(g.level*13+7),x0=ox-cw*.03,right=X(cols)+Math.max(cw*.02,0),wideOut=w-right>cw*.4;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.drawImage(backdrop(g),0,0);
  const end=wideOut?right+cw*.06:w+r,bottom=Y(g.lanes.at(-1)+.5);
  // The bed of soil under the lawn, then the hedge behind it
  c.fillStyle=k.dark;c.beginPath();c.roundRect(x0-cw*.03,top-ch*.12,end-x0+cw*.03,bottom-top+ch*.44,r*1.5);c.fill();
  c.fillStyle=k.edge;c.beginPath();c.roundRect(x0-cw*.03,top-ch*.12,end-x0+cw*.03,bottom-top+ch*.34,r*1.5);c.fill();
  for(let i=0;i<16;i++)oval(c,x0+(end-x0)*(i+roll())/16,bottom+ch*(.12+roll()*.08),s*.05,s*.03,k.dark+'88');
  for(let x=x0+cw*.1;x<end;x+=cw*.42)ball(c,x,top-ch*.1,cw*.32,ch*.19,...k.rim);
  c.save();c.beginPath();c.roundRect(x0,top-ch*.04,end-x0,bottom-top+ch*.1,r*1.2);c.clip();
  c.fillStyle=k.b;c.fillRect(0,0,w,h);
  for(const row of g.lanes){
   const y=oy+row*ch;
   for(let col=0;col<cols+2;col++){
    c.fillStyle=(row+col)%2?k.a:k.b;c.fillRect(X(col),y,cw+1,ch+1);
    c.fillStyle='#ffffff1f';c.fillRect(X(col),y,cw+1,ch*.06);c.fillStyle='#00000010';c.fillRect(X(col),y+ch*.94,cw+1,ch*.06)
   }
   if(icy(g,row)){
    const ice=c.createLinearGradient(0,y,0,y+ch);ice.addColorStop(0,'#c9effd');ice.addColorStop(.5,'#8fd0f0');ice.addColorStop(1,'#b2e3f8');
    c.fillStyle=ice;c.beginPath();c.roundRect(X(0),y+ch*.05,w,ch*.9,r);c.fill();
    c.globalAlpha=.6;for(let i=0;i<9;i++){const x=X(roll()*cols),yy=y+ch*(.2+roll()*.6);line(c,'#fff',ch*.03,`M${x} ${yy}l${cw*.3} ${-ch*.12}`)}c.globalAlpha=1
   }
   for(let i=0;i<cols*3;i++){
    const x=X(roll()*cols),yy=y+ch*(.12+roll()*.78),z=ch*.05*(.7+roll()*.6),pick=roll();
    if(icy(g,row))continue;
    if(g.world===5){if(pick<.5)oval(c,x,yy,z*.9,z*.4,'#d9bb7a77');else if(pick<.58)star(c,x,yy,z*1.7,k.deco[0]);else if(pick<.64)shape(c,'#fff',`M${x-z} ${yy}q${z} ${-z*1.8} ${z*2} 0q${-z} ${z*.7} ${-z*2} 0z`);continue}
    if(g.world===6){if(pick<.4)oval(c,x,yy,z*1.2,z*.6,'#6d4a4577');else if(pick<.52)line(c,'#ff9a4d99',z*.3,`M${x} ${yy}l${z*1.6} ${z*.7} ${z*1.2} ${-z*.6}`);continue}
    if(g.world===7){if(pick<.35)for(let q=0;q<3;q++)oval(c,x+q*z*1.1,yy+(q%2)*z*.3,z,z*.7,'#ffffffb0');else if(pick<.45)star(c,x,yy,z*1.1,k.deco[Math.floor(roll()*3)]);continue}
    if(pick<.62)line(c,g.world===3?'#ffffffa0':g.world===4?'#8d80d88c':'#5e9a3a66',z*.5,`M${x-z} ${yy}q${z*.3} ${-z*1.4} 0 ${-z*2.2}M${x+z*.3} ${yy}q${z*.2} ${-z*1.2} ${z*.7} ${-z*1.9}`);
    else if(pick<.8){const f=k.deco[Math.floor(roll()*3)];for(let p=0;p<5;p++)oval(c,x+Math.cos(p*1.256)*z*.8,yy+Math.sin(p*1.256)*z*.8,z*.55,z*.55,f);oval(c,x,yy,z*.45,z*.45,'#ffcf4a')}
   }
  }
  // The far side is in shade, foes step out of it.
  const shade=c.createLinearGradient(X(cols-.9),0,X(cols),0);shade.addColorStop(0,'#1a2a4a00');shade.addColorStop(1,'#1a2a4a44');c.fillStyle=shade;c.fillRect(X(cols-.9),0,w,h);
  if(g.mode==='roll'){c.fillStyle='#ffffff2e';c.fillRect(X(0),0,cw*2,h);line(c,'#fff',s*.06,`M${X(2)} ${oy}V${h}`)}
  if(g.mode==='whack')for(let i=0;i<g.grid.length;i++)if(i%cols)burrow(c,X(i%cols+.5),Y(Math.floor(i/cols))+ch*.12,s,g.world);
  g.marks.forEach((m,i)=>{
   if(!m)return;
   const x=X(i%cols+.5),y=Y(Math.floor(i/cols));
   if(m===1){
    c.globalAlpha=.55;oval(c,x,y+s*.08,cw*.46,ch*.4,'#ffd0e2');c.globalAlpha=1;
    for(let p=0;p<7;p++){const a=p/7*TAU+i;const px=x+Math.cos(a)*cw*.37,py=y+s*.06+Math.sin(a)*ch*.33;for(let q=0;q<5;q++)oval(c,px+Math.cos(q*1.256+a)*s*.052,py+Math.sin(q*1.256+a)*s*.052,s*.042,s*.042,'#ff86b0');oval(c,px,py,s*.026,s*.026,'#fff2b8')}
   }else if(m===2){
    oval(c,x,y+s*.3,s*.44,s*.13,'#0000002e');
    ball(c,x,y+s*.1,s*.34,s*.27,'#b98352','#8a5a34','#573419');oval(c,x,y-s*.08,s*.33,s*.17,'#e9c08a');oval(c,x,y-s*.08,s*.2,s*.1,'#cd9a5e');oval(c,x,y-s*.08,s*.08,s*.04,'#a9743d');
    shape(c,'#7fae3f',`M${x+s*.28} ${y+s*.02}q${s*.2} ${-s*.22} ${s*.24} ${s*.04}q${-s*.14} ${s*.08} ${-s*.24} ${-s*.04}z`)
   }else{
    for(let q=0;q<9;q++){const a=q/9*TAU;ball(c,x+Math.cos(a)*s*.35,y+s*.12+Math.sin(a)*s*.21,s*.13,s*.1,'#a5807a','#6b4640','#3a2024')}
    oval(c,x,y+s*.12,s*.29,s*.16,'#ff7a2e');oval(c,x,y+s*.13,s*.19,s*.1,'#ffd34d')
   }
  });
  c.restore();
  // Fence between the path and the first bed
  for(let row=g.lanes[0]*2;row<=g.lanes.at(-1)*2+1;row++){c.fillStyle=row%2?'#fffaf0':'#f3e6d2';c.beginPath();c.roundRect(ox-porch()*.17,oy+row*ch/2+ch*.06,porch()*.1,ch*.38,porch()*.04);c.fill()}
  // Flowers in front, where there is room
  const room=h-bottom-ch*.34;
  if(room>ch*.12)for(let x=ox;x<w;x+=cw*(.5+roll()*.5)){const y=bottom+ch*.36+roll()*room*.7,z=s*.07,f=k.deco[Math.floor(roll()*3)];line(c,'#4f8a3a',z*.4,`M${x} ${y+z*2}v${-z*2}`);for(let p=0;p<5;p++)oval(c,x+Math.cos(p*1.256)*z,y+Math.sin(p*1.256)*z,z*.7,z*.7,f);oval(c,x,y,z*.55,z*.55,'#ffcf4a')}
 }

 const add=(type,x,y,more={})=>{if(bits.length<190)bits.push({type,x,y,vx:0,vy:0,age:0,life:.6,size:1,...more})};
 const burst=(x,y,n,colors,speed=1,more={})=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(.4+Math.random()*.8)*speed;add('dot',x,y,{vx:Math.cos(a)*v*cw,vy:Math.sin(a)*v*ch-ch*.3,life:.35+Math.random()*.35,size:.6+Math.random()*.7,color:colors[i%colors.length],fall:2.2,...more})}};
 // Turns what the rules report into sparks, rings and floating numbers.
 function notice(e,g,calmMotion){
  const x=X(e.x),y=Y(e.row),few=calmMotion?.4:g.foes.length>14?.5:1;
  switch(e.type){
   case 'hit':burst(x,y,Math.ceil(3*few),{frost:['#c8f3ff','#fff'],corn:['#fff3b8','#ffd34d'],homing:['#e3b6ff','#fff'],bounce:['#b98bff','#fff'],roll:['#ffb35a','#fff']}[e.shot]||['#ffb05a','#fff'],.8);
    if(g.mode!=='whack')feel.strike(feel.known(e.id),e.x,e.row,e.shot);
    else{
     add('mallet',x,y,{life:.3});add('smack',x,y-ch*.2,{life:.16,size:1.2,color:'#fff0c4',turn:1});for(let i=0;i<4;i++)feel.toss('spark',e.x,e.row-.2,e.row+.4,{vx:i-1.5,size:.1,life:.7});
     const o=g.pops.find(o=>o.row===e.row&&o.col+.5===e.x);if(o?.tough&&!o.hit)feel.toss('pot',e.x,e.row-.5,e.row+.4,{vx:1.3,vy:-3.6,spin:9,turn:0,size:.3,life:1.4})
    }
    break;
   case 'boom':feel.blast(e.x,e.row);
    if(!e.small){feel.stain(e.x,e.row+.3,'',.95,3,true);for(let i=0;i<feel.some(9);i++)feel.toss(i%3?'pulp7':'rock',e.x,e.row,e.row+.2+Math.random()*.3,{vx:(Math.random()-.5)*6,vy:-2-Math.random()*3});for(let i=0;i<3;i++)add('smoke',x+(i-1)*cw*.5,y,{life:.9,size:2,vy:-ch*.6,color:'#6a5a60a0'})}
    else if(!e.spines){feel.stain(e.x,e.row+.32,'#4a63df',.55,1.8);for(let i=0;i<feel.some(4);i++)feel.toss(i%2?'pulp10':'drop10',e.x,e.row+.1,e.row+.38,{vx:(Math.random()-.5)*3.6,vy:-1.6-Math.random()*1.8})}
    add('ring',x,y,{life:.4,size:e.small?.9:1.9,color:e.small?'#8fb4ff':'#ffb347'});burst(x,y,Math.ceil((e.small?6:22)*few),e.small?['#5f86ff','#cfe0ff']:['#ff6b4a','#ffd34d','#fff'],e.small?1.3:2.6);if(!e.small)add('flash',x,y,{life:.22,size:1.7});break;
   case 'plant':burst(x,y+ch*.3,Math.ceil(6*few),['#a5743f','#d6a869','#8fcf57'],.9);break;
   case 'star':add('ring',x,y,{life:.5,size:1,color:'#ffe27a'});burst(x,y,Math.ceil(10*few),['#ffe27a','#fff'],1.3,{shape:'star'});break;
   case 'boost':add('ring',x,y,{life:.6,size:1.5,color:'#9ff5ff'});burst(x,y,Math.ceil(12*few),['#9ff5ff','#fff','#ffe27a'],1.6,{shape:'star'});break;
   case 'dig':burst(x,y+ch*.25,Math.ceil(9*few),['#8a5a34','#c79a66'],1.2);break;
   case 'eaten':feel.lose(g,e);burst(x,y,Math.ceil(9*few),['#7fbf4d','#cfe88a','#fff'],1.2);break;
   case 'bite':feel.bitten(g,e.row,e.x);break;
   case 'break':{const own=feel.known(e.id);if(own)feel.shed(own);burst(x,y-ch*.2,Math.ceil(6*few),['#fff','#ffe9b0'],1.7);break}
   case 'pop':burst(x,y-ch*.7,Math.ceil(9*few),['#f5615c','#ffd6d0'],1.6);break;
   case 'down':{
    const own=feel.known(e.id);
    burst(x,y,Math.ceil((e.boss?40:6)*few),['#fff','#e3d4ff','#ffe9b0'],e.boss?3:1.3);
    if(!own||!feel.drop(own))add('puff',x,y,{life:.42,size:e.boss?3:1});break
   }
   case 'drop':add('float',x,y-ch*.2,{life:1.1,vy:-ch*.8,kind:'star'});break;
   case 'sun':add('fly',x,y,{life:.42,to:[w*.1,-ch*.5]});break;
   case 'heal':add('float',x,y-ch*.1,{life:.7,vy:-ch*.5,kind:'heart',color:'#ff7d9c'});break;
   case 'cure':add('float',x,y-ch*.2,{life:.7,vy:-ch*.5,kind:'heart',color:'#58d08e'});break;
   case 'flame':add('flame',x+cw*.35,y,{life:.34,size:1});break;
   case 'blaze':add('blaze',0,y,{life:.65});break;
   case 'beam':add('beam',x+cw*.3,y,{life:.34});break;
   case 'wind':case 'claw':add('wind',e.type==='wind'?x:x-cw,y,{life:.5,size:e.type==='wind'&&!e.one?1:.6});break;
   case 'spikes':for(let i=0;i<cols;i++)add('spike',X(i+.5),y+ch*.2,{life:.55,age:-i*.03});break;
   case 'sleep':add('float',x,y-ch*.4,{life:1,vy:-ch*.4,kind:'z'});break;
   case 'meteor':add('meteor',x,y,{life:.34});break;
   case 'mud':burst(x,y,5,['#6d4f28','#9b7a48'],1);feel.press(g,e.row,e.x);feel.stain(e.x,e.row+.34,'#7b5a2f',.4,1.6);break;
   case 'smash':feel.press(g,e.row,e.x);{const own=feel.known(e.id);if(own)feel.swing(own)}add('ring',x,y+ch*.2,{life:.35,size:1.2,color:'#fff'});burst(x,y+ch*.2,Math.ceil(10*few),['#c79a66','#fff'],1.8);break;
   case 'frost':for(let i=0;i<cols;i++)burst(X(i+.5),y,2,['#fff','#bfe9fb'],.8);break;
   case 'portal':add('ring',x,y,{life:.7,size:1.3,color:'#c9a4ff'});break;
   case 'medic':add('ring',x,y,{life:.6,size:1.7,color:'#8ff0b8'});break;
   case 'guard':burst(x+cw*.3,y,Math.ceil(8*few),['#ffe27a','#fff'],1.4,{shape:'star'});break;
   case 'combo':add('ring',x,y,{life:.7,size:1.6,color:'#ffe27a'});burst(x,y,Math.ceil(12*few),['#ffe27a','#fff','#8fcf57'],1.4,{shape:'star'});break;
   case 'clink':burst(x,y,2,['#fff','#ffd1e4'],.9);break;
   case 'hide':add('ring',x,y,{life:.4,size:.9,color:'#ffd1e4'});break;
   case 'angry':add('ring',x,y,{life:.5,size:1.4,color:'#ff6b4a'});add('float',x,y-ch*.6,{life:.8,vy:-ch*.3,kind:'!'});break;
   case 'steal':add('fly',w*.1,y-ch*.4,{life:.5,to:[x,y]});break;
   case 'hex':case 'ink':for(let i=0;i<6;i++)add('dot',x+(Math.random()-.5)*cw*.8,y+(Math.random()-.5)*ch*.7,{life:.9,size:3+Math.random()*2,color:e.type==='ink'?'#2b2350':'#c9a4ff',vy:-ch*.1});break;
   case 'dropoff':add('puff',x,y-ch*.3,{life:.5,size:1.4});break;
   case 'bolt':add('bolt',x,y,{life:.35});burst(x,y,Math.ceil(8*few),['#fff','#ffe14d'],1.8);break;
   case 'erupt':add('erupt',x,y,{life:.8});burst(x,y,Math.ceil(10*few),['#ff7a2e','#ffd34d','#5e2f2a'],2);break;
   case 'tide':case 'ebb':for(let r=0;r<rows;r++)add('ring',x,Y(r),{life:.7,size:1.8,color:'#dffaff'});break;
   case 'snatch':add('float',x,y-ch*.2,{life:.9,vy:-ch*.6,kind:'!'});burst(x,y,6,['#ff8a3a','#6fae3f'],1.2);break;
   case 'oops':add('float',x,y-ch*.3,{life:.9,vy:-ch*.5,kind:'heart',color:'#ff5d7d'});break;
   case 'return':burst(x,y,8,['#ffe27a','#fff'],1.3,{shape:'star'});break;
   case 'shelter':add('ring',x,y,{life:.7,size:1.4,color:'#ffe27a'});burst(x,y,Math.ceil(9*few),['#ffe27a','#fff'],1.2,{shape:'star'});break;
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
  else if(b.type==='puff'){for(let i=0;i<5;i++){const a=i*1.256;oval(c,b.x+Math.cos(a)*s*.3*b.size*(.3+t*.7),b.y+Math.sin(a)*s*.24*b.size*(.3+t*.7),s*.2*b.size*(1-t*.4),s*.18*b.size*(1-t*.4),'#ffffffd0')}oval(c,b.x,b.y,s*.2*b.size*(1-t*.3),s*.18*b.size*(1-t*.3),'#ffffffd0')}
  else if(b.type==='smack'){const r=s*.3*b.size*(.55+.45*Math.min(1,t*3));c.globalAlpha=1-t*t;star(c,b.x,b.y,r*1.25,'#ffffffd8',.42,8+b.size%1);c.save();c.translate(b.x,b.y);c.rotate(b.turn);star(c,0,0,r,b.color,.46,7);c.restore();oval(c,b.x,b.y,r*.4,r*.4,'#fff')}
  else if(b.type==='streak'){const a=b.turn+Math.PI/2,d=s*.5*b.size,p=t*d,q=Math.min(d,p+d*.34);c.strokeStyle='#ffe27a';c.lineWidth=s*.035*(1.3-t);c.lineCap='round';c.beginPath();c.moveTo(b.x+Math.cos(a)*p,b.y+Math.sin(a)*p);c.lineTo(b.x+Math.cos(a)*q,b.y+Math.sin(a)*q);c.stroke()}
  else if(b.type==='smoke'){c.globalAlpha=(1-t)*.8;const r=s*.15*b.size*(.6+t);oval(c,b.x+Math.sin(b.age*5)*s*.05,b.y,r,r,b.color);oval(c,b.x+r*.7,b.y+r*.4,r*.7,r*.7,b.color)}
  else if(b.type==='mallet'){
   // It comes down fast, stays a moment and is gone.
   const k=Math.min(1,t*2.6);c.save();c.translate(b.x+cw*.42,b.y+ch*.1);c.rotate(.75*(1-k)-.12);c.scale(s,s);
   c.fillStyle='#a8642f';c.beginPath();c.roundRect(-.46,-.52,.74,.1,.05);c.fill();c.fillStyle='#d9824c';c.beginPath();c.roundRect(-.78,-.72,.36,.5,.08);c.fill();c.fillStyle='#ffe0a8';c.beginPath();c.roundRect(-.78,-.29,.36,.07,.03);c.fill();c.fillRect(-.78,-.66,.36,.05);c.restore()
  }
  else if(b.type==='float'){
   if(b.kind==='star')star(c,b.x,b.y,s*.22,'#8fefff');
   else if(b.kind==='!'){c.fillStyle='#ff4d3a';c.font='900 '+s*.5+'px Nunito,sans-serif';c.fillText('!',b.x,b.y)}
   else if(b.kind==='z'){c.fillStyle='#fff';c.font='900 '+s*.34+'px Nunito,sans-serif';c.fillText('z',b.x,b.y)}
   else{const q=s*.13;c.fillStyle=b.color;c.beginPath();c.moveTo(b.x,b.y+q);c.bezierCurveTo(b.x-q*2,b.y-q*.4,b.x-q,b.y-q*1.5,b.x,b.y-q*.5);c.bezierCurveTo(b.x+q,b.y-q*1.5,b.x+q*2,b.y-q*.4,b.x,b.y+q);c.fill()}
  }else if(b.type==='fly'){const k=t*t;sunDisc(c,b.x+(b.to[0]-b.x)*k,b.y+(b.to[1]-b.y)*k,s*.26*(1-k*.4),0)}
  else if(b.type==='flame'){for(let i=0;i<9;i++){const p=i/9,r=s*(.1+.2*p)*(1-t*.6);oval(c,b.x+cw*2.5*p*Math.min(1,.45+t*1.6),b.y+Math.sin(i*2.4+b.age*30)*ch*.12*p,r*1.3,r,['#fff2a8','#ffb13d','#ff6a3a'][i%3])}}
  else if(b.type==='blaze'){for(let i=0;i<cols*3;i++){const p=(i+.5)/(cols*3);if(p>t*2.2)break;const r=s*(.2+.12*Math.sin(i*3+b.age*24))*(1.1-t);oval(c,ox+p*cw*cols,b.y-r*.7,r*.8,r*1.5,['#ffe27a','#ff9a3a','#ff5a3a'][i%3])}}
  else if(b.type==='beam'){const wd=ch*.34*(1-t);c.fillStyle='#ff8a3a';c.fillRect(b.x,b.y-wd/2,w-b.x,wd);c.fillStyle='#fff3b8';c.fillRect(b.x,b.y-wd*.22,w-b.x,wd*.44)}
  else if(b.type==='wind'){for(let i=-1;i<2;i++){const x=b.x+cw*2.4*t,y=b.y+i*ch*.62*b.size;line(c,'#ffffffd0',s*.07,`M${x-cw*.6} ${y}q${cw*.5} ${-ch*.24} ${cw*.8} 0t${cw*.3} ${-ch*.14}`)}}
  else if(b.type==='spike'){const r=s*.42*Math.sin(t*Math.PI);shape(c,'#e9c45a',`M${b.x-s*.16} ${b.y+s*.12}L${b.x} ${b.y-r} ${b.x+s*.16} ${b.y+s*.12}Z`)}
  else if(b.type==='bolt'){const p=`M${b.x+cw*.5} ${b.y-ch*3}L${b.x-cw*.15} ${b.y-ch*1.6}L${b.x+cw*.25} ${b.y-ch*1.4}L${b.x} ${b.y}`;line(c,'#ffe14d',s*.2*(1-t),p);line(c,'#fff',s*.08*(1-t),p)}
  else if(b.type==='erupt'){for(let i=0;i<7;i++){const q=(t*1.5+i/7)%1,r=s*.24*(1-q*.6);oval(c,b.x+Math.sin(i*2.2)*cw*.14*(1+q),b.y+ch*.1-q*ch*1.25,r,r*1.25,['#ffe27a','#ff9a3a','#ff5a2a'][i%3])}}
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
  const p=get('pet'+id+Math.round(s),()=>{const q=sheet(s,s),k=q.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(image,(id-1)%7*200,Math.floor((id-1)/7)*200,200,200,0,0,s,s);return q});
  c.save();c.translate(x,y);c.scale(flip,1);c.drawImage(p,-s/2,-s/2);c.restore()
 }
 function bar(c,x,y,width,part,color){c.fillStyle='#1b254399';c.beginPath();c.roundRect(x-width/2,y,width,4*dpr/1.6,3);c.fill();c.fillStyle=color;c.beginPath();c.roundRect(x-width/2,y,Math.max(2,width*Math.max(0,Math.min(1,part))),4*dpr/1.6,3);c.fill()}
 // What tells a plant in one of its two shapes from the plain one: thorns or a
 // stone rim for the pumpkin, a warm or a cool crown for the others.
 function crest(c,s,f,front){
  const first=forms.findIndex(o=>o.plant===f.plant)===forms.indexOf(f),wall=f.plant===2;
  if(wall&&!front)for(let i=0;i<11;i++){
   const a=Math.PI*(1.04+i*.092)-.05,x=Math.cos(a)*s*.43,y=-s*.4+Math.sin(a)*s*.4,nx=Math.cos(a)*s,ny=Math.sin(a)*s;
   if(first)shape(c,'#7a4a1c',`M${x-ny*.06} ${y+nx*.06}L${x+nx*.17} ${y+ny*.17}L${x+ny*.06} ${y-nx*.06}Z`);else oval(c,x+nx*.02,y+ny*.02,s*.085,s*.08,i%2?'#8d9aa8':'#a9b5c0')
  }
  if(wall||!front)return;
  const y=-s*.9;
  if(first){shape(c,'#a34a10',`M${-s*.19} ${y+s*.08}L${-s*.25} ${y-s*.13}L${-s*.1} ${y-s*.02}L0 ${y-s*.2}L${s*.1} ${y-s*.02}L${s*.25} ${y-s*.13}L${s*.19} ${y+s*.08}Z`);shape(c,'#ffc22e',`M${-s*.15} ${y+s*.05}L${-s*.2} ${y-s*.06}L${-s*.08} ${y+s*.01}L0 ${y-s*.13}L${s*.08} ${y+s*.01}L${s*.2} ${y-s*.06}L${s*.15} ${y+s*.05}Z`)}
  else for(const [x,r] of [[-.17,.065],[0,.095],[.17,.065]]){oval(c,x*s,y-s*r*.5,s*(r+.025),s*(r+.025),'#1c5b86');oval(c,x*s,y-s*r*.5,s*r,s*r,'#7fe3ff');oval(c,x*s-s*r*.3,y-s*r*.85,s*r*.3,s*r*.3,'#fff')}
 }
 function drawPlant(c,g,p,t,dt,still){
  if(p.kind==='flower'){
   const s=plantSize()*1.05,x=X(p.col+.5),y=Y(p.row)+ch*.42;
   oval(c,x,y-ch*.03,cw*.34,ch*.09,'#1a2a1a38');c.save();c.translate(x,y);c.rotate(Math.sin(t*2+p.row)*.04+(still?0:feel.sway(p,dt).tilt));if(p.hurt>0)c.translate(Math.sin(t*60)*cw*.04,0);c.drawImage(get('treasure',()=>treasure(s)),-s/2,-s*.96);c.restore();
   bar(c,x,y+ch*.02,cw*.6,p.hp/p.max,p.hp<p.max*.35?'#ff6b5e':'#ffd34d');return
  }
  const s=plantSize(),x=X(p.col+.5),y=Y(p.row),grow=p.grow>0?1-Math.sin((1-p.grow/.5)*Math.PI*1.5)*.28*(p.grow/.5):1;
  oval(c,x,y+ch*.4,cw*.36,ch*.09,'#1a2a1a38');
  if(p.link){c.globalAlpha=.3+.12*Math.sin(t*3+p.col);oval(c,x,y+ch*.34,cw*.46,ch*.17,'#ffe27a');c.globalAlpha=1}
  const own=feel.sway(p,dt),mood=p.stun>0?'shut':p.hurt>0||own.ouch>0?'hurt':p.pulse>0&&plants[p.type].dmg?'shoot':'';
  const image=plantSprite(p.type,mood,p.stun>0?'#a9d8ff88':p.hurt>.12&&!own.ouch?'#ffffff70':'',own.marks);
  const sway=p.stun>0?0:Math.sin(t*2.3+p.col*1.7+p.row)*.035,kick=p.pulse>0?Math.sin(p.pulse/.24*Math.PI):0;
  c.save();c.translate(x-(p.kind==='sun'?0:kick*cw*.07),y+ch*.42);
  let sx=1+sway+kick*.06,sy=1-sway-kick*.06;
  if(p.kind==='bomb'){const k=1-Math.max(0,p.wait);sx=sy=1+k*.22+Math.sin(t*40)*.03*k}
  if(p.kind==='thorn')sy*=.86;
  if(!still){c.rotate(own.tilt);sx*=1+own.flat;sy*=1-own.flat}
  c.scale(sx*grow,sy*grow);c.rotate(sway*.7);
  if(p.shell){c.globalAlpha=.55;oval(c,0,-s*.42,s*.52,s*.5,'#9ff5ff');c.globalAlpha=1}
  if(p.rapid>0||g.frenzy>0){c.globalAlpha=.4+.2*Math.sin(t*12);oval(c,0,-s*.44,s*.5,s*.5,p.rapid>0?'#9ff5ff':'#ffe27a');c.globalAlpha=1}
  if(g.shapes[p.type])crest(c,s,g.shapes[p.type],false);
  c.drawImage(image,-s/2,-s*.95);
  if(g.shapes[p.type])crest(c,s,g.shapes[p.type],true);
  if(p.kind==='wall'&&p.hp<p.max*.66){line(c,'#7a3d10b0',s*.025,`M${-s*.22} ${-s*.6}l${s*.08} ${s*.12} ${-s*.05} ${s*.1}`);if(p.hp<p.max*.33)line(c,'#7a3d10b0',s*.03,`M${s*.2} ${-s*.66}l${-s*.09} ${s*.14} ${s*.07} ${s*.1} ${-s*.05} ${s*.1}`)}
  c.restore();
  if(p.safe>0){
   const r=cw*.5,my=y+ch*.06;c.globalAlpha=p.safe<1.5?.45+.35*Math.sin(t*14):.8;
   oval(c,x,my,r,Math.min(ch*.48,r*1.15),'#fff2a840');c.strokeStyle='#ffd34d';c.lineWidth=ch*.045;c.beginPath();c.ellipse(x,my,r,Math.min(ch*.48,r*1.15),0,0,TAU);c.stroke();c.globalAlpha=1
  }
  if(p.kind==='bomb')return;
  if(p.star>1)for(let i=0;i<p.star;i++)star(c,x+(i-(p.star-1)/2)*cw*.2,y+ch*.4,Math.min(cw,ch)*.12,'#ffd34d');
  if(p.hp<p.max*.98)bar(c,x,y+ch*.46,cw*.6,p.hp/p.max,p.hp<p.max*.35?'#ff6b5e':'#7fe06a')
 }
 function drawFoe(c,g,e,t){
  const boss=e.boss,size=u*bulk(e),at=feel.pose(e),{a}=at;
  const x=X(e.x+at.back),fly=e.fly?ch*.34+Math.sin(t*2.4+e.id)*ch*.05:0,jump=(e.air>0?Math.sin((1-e.air/.62)*Math.PI)*ch*.75:0)+at.lift*ch;
  const base=Y(e.row)+ch*(boss?.62:.4),walk=e.sleep>0||e.eat?0:Math.sin((e.step*3.1+e.id)*Math.PI);
  if(e.under){for(let i=0;i<4;i++)ball(c,x+(i-1.5)*cw*.17,base-ch*.05+Math.abs(Math.sin(t*9+i))*-ch*.05,cw*.13,ch*.1,'#c79a66','#8a5a34','#573419');return}
  oval(c,x,base+size*.05,size*(fly?.6:.92),size*.2,'#14203a40');
  const color=boss?null:coats[e.key][2],y=base-fly-jump;
  // Two stubby feet that really step
  if(!fly&&!barefoot.includes(e.key))for(const s of [-1,1]){const lift=Math.max(0,walk*s)*size*.2;oval(c,x+s*size*.4-lift*.6,y-size*.06-lift,size*.3,size*.19,boss?'#2f2148':color)}
  const whole=boss||(e.key==='balloon'?!!e.fly:e.key==='snail'?!(e.shell>0):e.key==='bear'?!!e.angry:e.armor>0||e.shield>0);
  const tint=e.hit>.07?'#ffffff80':e.sleep>0?'#7d6bd866':e.slow>0?'#63c8ff8c':a.burn>0?'#3a1c1440':'';
  const image=foe(boss?e.level:e.key,size,whole,tint,at.face),bob=Math.abs(walk)*size*.09;
  // A foe leans and squashes over its feet.
  c.save();c.translate(x,y);c.rotate(at.tilt+walk*.045+(boss&&e.cast>0?Math.sin(e.cast*18)*.12:0));c.scale(1+at.flat,1-at.flat);c.translate(0,-size*.94-bob);
  if(e.key==='ghost')c.globalAlpha=e.x>4.6&&!e.sleep?.42:.95;
  if(e.star){c.globalAlpha=.42+.2*Math.sin(t*6);oval(c,0,0,size*1.35,size*1.35,{swift:'#ffe27a',thick:'#ffb08a',mend:'#8ff0b8',shell:'#d3deea'}[e.elite]||'#9ff5ff');c.globalAlpha=1}
  if(e.elite==='swift'||e.angry)for(let i=0;i<3;i++)line(c,'#ffffffb0',size*.08,`M${size*(1.1+(t*3+i*.3)%.5)} ${size*(i*.5-.5)}h${size*.5}`);
  c.drawImage(image,-wide/2*size,-midY*size);
  // Pots and shields crack before they break.
  const guard=e.armorMax>0?e.armor/e.armorMax:e.shieldMax>0?e.shield/e.shieldMax:1;
  if(guard>0&&guard<.66){
   const sx=e.shieldMax>0?-size*.75:0,sy=e.shieldMax>0?0:-size*.85;
   line(c,'#2b1b12d0',size*.09,`M${sx-size*.3} ${sy-size*.35}l${size*.22} ${size*.2} ${-size*.1} ${size*.2} ${size*.2} ${size*.2}`);
   if(guard<.33)line(c,'#2b1b12d0',size*.09,`M${sx+size*.35} ${sy-size*.4}l${-size*.18} ${size*.25} ${size*.14} ${size*.2} ${-size*.16} ${size*.25}`)
  }
  if(e.elite){const top=-size*(e.key==='pot'&&whole?1.62:1.16);shape(c,'#e39a1d',`M${-size*.4} ${top}L${-size*.46} ${top-size*.5}L${-size*.18} ${top-size*.26}L0 ${top-size*.62}L${size*.18} ${top-size*.26}L${size*.46} ${top-size*.5}L${size*.4} ${top}Z`);shape(c,'#ffd95a',`M${-size*.32} ${top-size*.06}L${-size*.36} ${top-size*.36}L${-size*.12} ${top-size*.16}L0 ${top-size*.46}L${size*.05} ${top-size*.06}Z`)}
  if(e.bag)sunDisc(c,size*.85,-size*.9,size*.3,t);
  feel.dress(c,e,a,size,t);
  c.restore();
  if(e.sleep>0&&!boss){c.fillStyle='#fff';c.font='900 '+ch*.24+'px Nunito,sans-serif';c.fillText('z',x+size*.6,y-size*2+Math.sin(t*3)*3)}
  if(!boss&&(e.hp<e.max||e.armor<e.armorMax||e.shield<e.shieldMax)){
   const part=(e.hp+e.armor+e.shield)/(e.max+e.armorMax+e.shieldMax);
   bar(c,x,y-size*(e.key==='pot'&&whole?2.7:e.key==='balloon'&&fly?4.6:e.key==='kite'?4.4:e.key==='witch'||e.elite?2.95:2.35),size*1.5,part,part<.3?'#ff4d3a':'#ff9d5c')
  }
 }
 // Small things in the air that belong to the season. Their place follows
 // from the clock, so nothing has to be stored.
 function air(c,world,t){
  const s=Math.min(cw,ch),frac=v=>v-Math.floor(v);
  for(let i=0;i<14;i++){
   const a=frac(i*.618+.13),b=frac(i*.377+.4),p=frac(t*(.035+.02*b)+a),z=s*(.05+.05*b);
   if(world===0||world===4){const x=w*frac(a+Math.sin(t*.2+i)*.05),y=h*(.12+.75*b)+Math.sin(t*.9+i*2)*s*.3;if(world===4){c.globalAlpha=.35+.35*Math.sin(t*2.4+i*1.7);oval(c,x,y,z*1.5,z*1.5,'#ffe98a55');oval(c,x,y,z*.5,z*.5,'#fff6c0')}else if(i<5){const f=Math.abs(Math.sin(t*9+i));c.globalAlpha=.9;oval(c,x-z*f,y,z*f,z*1.1,['#ff9fc0','#fff','#ffd34d'][i%3],-.4);oval(c,x+z*f,y,z*f,z*1.1,['#ff9fc0','#fff','#ffd34d'][i%3],.4)}}
   else if(world===6){c.globalAlpha=(1-p)*.8;oval(c,w*frac(b+Math.sin(t*.5+i)*.03),h*(1-p),z*.6,z*.6,i%2?'#ffb347':'#ff7a3d')}
   else if(world===5){c.globalAlpha=.55*(1-p);c.strokeStyle='#fff';c.lineWidth=z*.25;c.beginPath();c.arc(w*(.6+.4*b),h*(1-p*.8),z,0,TAU);c.stroke()}
   else{c.globalAlpha=.85;const x=w*frac(b*1.3-p*.35+(world===7?p*1.2:0)),y=h*p*1.05;if(world===3||world===7)oval(c,x+Math.sin(t+i)*s*.2,y,z*.6,z*.6,'#fff');else oval(c,x+Math.sin(t*1.3+i)*s*.3,y,z,z*.5,world===1?'#ffb3cd':['#e8743a','#f3a63c','#c94a2b'][i%3],t*1.4+i)}
  }
  c.globalAlpha=1
 }
 function water(c,g,t){
  const {tide}=g;if(tide.wet)tide.seen=true;
  const part=tide.wet?Math.min(1,(field.tideWet-tide.left)*1.4):tide.seen?Math.max(0,1-(field.tideDry-tide.left)*1.4):0,warn=!tide.wet&&tide.left<3;
  if(warn){c.globalAlpha=.25+.2*Math.sin(t*8);c.fillStyle='#dffaff';c.fillRect(X(cols-3),oy,cw*.12,ch*rows);c.globalAlpha=1}
  if(part<=0)return;
  const left=X(cols)-cw*3*part,edge=k=>{let d=`M${w} ${oy-ch*.04}L${left} ${oy-ch*.04}`;for(let i=0;i<=20;i++)d+=`L${left+Math.sin(i*.9+t*2+k)*cw*.09+k*cw*.08} ${oy+ch*rows*i/20}`;return d+`L${w} ${oy+ch*rows}Z`};
  shape(c,'#ffffffb8',edge(0));shape(c,'#4fc4eaa8',edge(1));
  for(let i=0;i<9;i++){const x=left+cw*(.4+(i*.7)%2.4),y=oy+ch*(.3+i*.53%rows);line(c,'#ffffff90',ch*.04,`M${x+Math.sin(t+i)*cw*.1} ${y}q${cw*.12} ${-ch*.08} ${cw*.24} 0t${cw*.24} 0`)}
 }
 function drawPops(c,g,t){
  const s=Math.min(cw,ch);
  // The carrots still in the garden
  for(let i=0;i<g.lives;i++){const x=ox-porch()*(.32+i%2*.34),y=oy+ch*(.5+Math.floor(i/2)*1.05);c.save();c.translate(x,y);c.rotate(-1.35);c.scale(s*.24,s*.24);shots.shot(c);c.restore()}
  for(const o of g.pops){
   const x=X(o.col+.5),y=Y(o.row)+ch*.12,rise=o.hit?o.hit/.35:Math.min(1,(o.span-o.life)*6,o.life*5+.1),size=u*.98;
   c.save();c.beginPath();c.rect(x-cw,y-ch*2,cw*2,ch*2+s*.13);c.ellipse(x,y+s*.12,s*.36,s*.17,0,0,TAU);c.clip();
   const image=o.friend?get('rabbit',()=>{const q=sheet(wide*size,tall*size),k=q.getContext('2d');k.scale(size,size);k.translate(wide/2,midY);rabbit(k);return q}):foe('mole',size,true,'',o.hit?'out':'');
   c.translate(x,y+size*(.1+1.9*(1-rise)));if(o.hit)c.scale(1.15,.8);c.rotate(Math.sin(t*7+o.id)*.05);c.drawImage(image,-wide/2*size,-(midY+.55)*size);
   if(o.tough&&o.hp>1)c.drawImage(foe('pot',size,true,''),0,0,wide*size,size*3.2,-wide/2*size,-(midY+.62)*size,wide*size,size*3.2);
   c.restore();
   if(!o.hit&&!o.friend)bar(c,x,y+s*.36,s*.6,o.life/o.span,'#ff9d5c')
  }
 }
 function fog(c,g,t,dt){
  mist??=new Float32Array(rows*cols).fill(1);
  const from=fogFrom(g),blob=get('mist',()=>{const r=Math.max(cw,ch)*1.05,q=sheet(r*2,r*2),k=q.getContext('2d'),f=k.createRadialGradient(r,r,r*.2,r,r,r);f.addColorStop(0,'#e8eef6f2');f.addColorStop(.55,'#dde5f0c4');f.addColorStop(1,'#dde5f000');k.fillStyle=f;k.fillRect(0,0,r*2,r*2);return q});
  for(let r=0;r<rows;r++)for(let x=from;x<cols+1;x++){
   const i=r*cols+Math.min(x,cols-1);
   if(x<cols)mist[i]+=((hidden(g,r,x+.5)?1:.06)-mist[i])*Math.min(1,dt*3);
   c.globalAlpha=mist[i]*.9;c.drawImage(blob,X(x+.5)-blob.width/2+Math.sin(t*.7+r*2+x)*cw*.12,Y(r)-blob.height/2)
  }
  c.globalAlpha=1
 }
 // What the player should see on the lawn itself: the lane that is about to
 // break, the wind that is coming, where a card reaches and whom it helps.
 function signs(c,g,view,t){
  const s=Math.min(cw,ch);
  if(g.mode!=='whack')for(const r of g.lanes)if(g.foes.some(e=>!e.boss&&e.row===r&&e.x<2.6&&e.hp>0)){
   const y=oy+r*ch,red=c.createLinearGradient(X(0),0,X(3.4),0);red.addColorStop(0,'#ff3b2f');red.addColorStop(1,'#ff3b2f00');
   c.globalAlpha=view.still?.4:.38+.16*Math.sin(t*7);c.fillStyle=red;c.fillRect(X(0),y,cw*3.4,ch);c.globalAlpha=1
  }
  // An arrow at the end of every lane, as long as the wind is coming or blowing.
  if(g.wind&&(g.wind.way||g.wind.left<field.windWarn))for(const r of g.lanes){
   const d=(g.wind.way||g.wind.next)>0?-1:1,x=X(cols-.55)+(view.still?0:Math.sin(t*5)*cw*.06*d),y=Y(r),path=`M${x-d*s*.3} ${y}h${d*s*.6}m${-d*s*.24} ${-s*.22}l${d*s*.24} ${s*.22} ${-d*s*.24} ${s*.22}`;
   line(c,'#fff',s*.2,path);line(c,d<0?'#e2574c':'#2f8fd8',s*.11,path)
  }
  for(const e of g.foes)if(e.hp>0){
   if(e.key==='kite'&&e.fly&&e.x<cols){const x=X(dropAt),y=Y(e.row)+ch*.2;c.globalAlpha=.6+.25*Math.sin(t*5);c.strokeStyle='#ff5a4a';c.lineWidth=s*.07;c.setLineDash([s*.16,s*.11]);c.beginPath();c.ellipse(x,y,cw*.46,ch*.24,0,0,TAU);c.stroke();c.setLineDash([]);shape(c,'#ff5a4a',`M${x-s*.13} ${y-s*.1}h${s*.26}l${-s*.13} ${s*.2}z`);c.globalAlpha=1}
   if(e.key==='witch'&&e.x<cols&&e.wait<2){const p=hexed(g,e);if(p){c.globalAlpha=.75;c.strokeStyle='#a35cf0';c.lineWidth=s*.08;c.beginPath();c.ellipse(X(p.col+.5),Y(p.row)+ch*.1,cw*.46*(1+e.wait*.2),ch*.42*(1+e.wait*.2),0,0,TAU);c.stroke();c.globalAlpha=1}}
  }
  if(view.lead!==null&&view.lead!==undefined){const x=X(view.lead%cols+.5),y=Y(Math.floor(view.lead/cols)),q=view.still?1:1+.08*Math.sin(t*6);c.strokeStyle='#c96a00';c.lineWidth=s*.13;c.beginPath();c.ellipse(x,y,cw*.4*q,Math.min(ch*.42,cw*.6)*q,0,0,TAU);c.stroke();c.strokeStyle='#ffe14d';c.lineWidth=s*.07;c.stroke()}
  const id=view.ghost?.id,cell=view.cursor;
  if(id===undefined||cell===null||cell===undefined)return;
  const p=plants[id],form=g.shapes[id]||{},wide=form.lanes>1?1:0,col=cell%cols,row=Math.floor(cell/cols),x=X(col+.5),lanes=(from,to,a,b,color)=>{c.fillStyle=color;for(let r=Math.max(g.lanes[0],from);r<=Math.min(g.lanes.at(-1),to);r++){c.beginPath();c.roundRect(X(Math.max(0,a)),oy+r*ch+ch*.05,cw*(Math.min(cols,b)-Math.max(0,a)),ch*.9,s*.14);c.fill()}};
  const reach='#ffb84d59';
  if(['shot','frost','corn','lob','beam','bounce'].includes(p.kind))lanes(row-wide,row+wide,col+.5,form.range?col+.5+form.range:cols,reach);
  else if(p.kind==='homing')lanes(0,rows-1,0,cols,'#ffb84d33');
  else if(['fire','sleep'].includes(p.kind))lanes(row,row,col+.5,col+.5+p.range,reach);
  else if(p.kind==='gust')lanes(row-(form.lanes!==1),row+(form.lanes!==1),col+.2,col+.5+p.range,'#9fe0ff66');
  else if(p.kind==='heal')lanes(row-1,row+1,col-1,col+2,'#8ff0b866');
  else if(p.kind==='bomb')lanes(row-1,row+1,col-1.25,col+2.25,'#ff6b4a59');
  if(g.grid[cell])return;
  for(const q of partners(g,cell,id)){const path=`M${x} ${Y(row)}L${X(q.col+.5)} ${Y(q.row)}`;line(c,'#fff',s*.16,path);line(c,'#3fbf6d',s*.09,path)}
 }
 // Beds a boss has picked, with a ring that runs out.
 function aims(c,g,t){
  const s=Math.min(cw,ch);
  for(const o of g.omens)for(const cell of o.cells){
   const x=X(cell%cols+.5),y=Y(Math.floor(cell/cols)),part=o.span?o.left/o.span:0;
   c.globalAlpha=.3+.12*Math.sin(t*10);c.fillStyle='#ff3b2f';c.beginPath();c.roundRect(x-cw*.47,y-ch*.47,cw*.94,ch*.94,s*.14);c.fill();c.globalAlpha=1;
   c.lineCap='round';c.strokeStyle='#5a1020aa';c.lineWidth=s*.13;c.beginPath();c.arc(x,y,s*.4,0,TAU);c.stroke();
   c.strokeStyle='#ffe14d';c.lineWidth=s*.08;c.beginPath();c.arc(x,y,s*.4,-Math.PI/2,-Math.PI/2+TAU*part);c.stroke();
   if(o.trick==='storm'){const z=s*.2,bx=x+cw*.26,by=y-ch*.26,path=`M${bx+z*.3} ${by-z}L${bx-z*.6} ${by+z*.15}H${bx}L${bx-z*.3} ${by+z}L${bx+z*.6} ${by-z*.2}H${bx+z*.05}Z`;line(c,'#5a1020',s*.07,path);shape(c,'#ffe14d',path)}
  }
 }
 function draw(c,g,view){
  const t=view.time,dt=view.dt;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  feel.step(g,dt,view.still);jolt=Math.max(0,jolt-dt);
  const shake=Math.max(g.shake,jolt);
  if(shake>0&&!view.still)c.translate(Math.sin(t*70)*shake*cw*.12,Math.cos(t*61)*shake*ch*.1);
  // Beds that answer the picked card
  if(view.cells)for(const [i,ok] of view.cells){c.fillStyle=ok==='star'?'#ffe27a77':ok==='pair'?'#8ff0b8a0':'#ffffff66';c.beginPath();c.roundRect(X(i%cols)+cw*.06,oy+Math.floor(i/cols)*ch+ch*.06,cw*.88,ch*.88,cw*.14);c.fill()}
  if(view.cursor!==null&&view.cursor!==undefined){c.strokeStyle='#fff';c.lineWidth=3*dpr;c.beginPath();c.roundRect(X(view.cursor%cols)+cw*.04,oy+Math.floor(view.cursor/cols)*ch+ch*.04,cw*.92,ch*.92,cw*.14);c.stroke()}
  signs(c,g,view,t);
  if(g.vent&&g.vent<3)g.marks.forEach((m,i)=>{if(m===3){const x=X(i%cols+.5),y=Y(Math.floor(i/cols)),q=1-g.vent/3;c.globalAlpha=.35+.3*Math.sin(t*(8+q*14));oval(c,x,y+ch*.1,cw*(.3+.2*q),ch*(.22+.2*q),'#ff5a2a');c.globalAlpha=1}});
  if(g.tide)water(c,g,t);
  for(const o of g.portals){
   const y=Y(o.row),x=X(o.x),k=Math.min(1,(7-o.life)*2,o.life*2);
   for(let i=0;i<4;i++){c.globalAlpha=.75-.15*i;oval(c,x,y,cw*.44*k*(1-i*.2),ch*.46*k*(1-i*.2),['#c9a4ff','#8a5fe0','#4b2f9b','#1b1140'][i],Math.sin(t*2+i)*.2)}c.globalAlpha=1
  }
  feel.ground(c,g);
  g.guards.forEach((on,r)=>{if(on&&g.mode!=='whack'&&g.lanes.includes(r))portrait(c,view.guards[r],post(),Y(r)+Math.sin(t*2.2+r)*ch*.025,Math.min(porch()*1.02,ch*.92))});
  for(let r=0;r<rows;r++){
   feel.row(c,r,dt,t);
   for(let col=0;col<cols;col++){const p=g.grid[r*cols+col];if(p)drawPlant(c,g,p,t,dt,view.still)}
   for(const e of g.foes)if(!e.boss&&e.row===r)drawFoe(c,g,e,t);
   if(g.boss&&Math.round(g.boss.row)===r)drawFoe(c,g,g.boss,t)
  }
  if(g.mode==='whack')drawPops(c,g,t);
  if(g.mode==='fog')fog(c,g,t,dt);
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
  aims(c,g,t);feel.air(c);
  for(let i=bits.length-1;i>=0;i--)if(!drawBit(c,bits[i],dt))bits.splice(i,1);
  if(g.wind?.way&&!view.still)for(let i=0;i<9;i++){const p=(t*(.5+i%3*.12)+i*.37)%1,x=g.wind.way>0?w*(1.1-p*1.2):w*(p*1.2-.1),y=oy+ch*rows*((i*.618)%1),d=g.wind.way>0?-1:1;c.globalAlpha=Math.sin(p*Math.PI)*.75;line(c,'#fff',ch*.05,`M${x} ${y}q${d*cw*.5} ${-ch*.2} ${d*cw} 0t${d*cw*.5} ${-ch*.1}`);c.globalAlpha=1}
  if(!view.still)air(c,g.world,t);
  for(const s of g.suns){const k=Math.min(1,s.drop/.45),y=Y(s.row)+ch*.12-Math.sin(k*Math.PI)*ch*.5;c.globalAlpha=s.life<1?.6+.4*Math.sin(t*14):1;sunDisc(c,X(s.x),y,Math.min(cw,ch)*(.24+Math.min(.1,s.value/900)),t*.7);c.globalAlpha=1}
  if(view.ghost){c.globalAlpha=.8;const s=plantSize()*1.15;c.drawImage(plantSprite(view.ghost.id,'',''),view.ghost.x-s/2,view.ghost.y-s*.8,s,s);c.globalAlpha=1}
  if(g.flash>0&&!view.still){c.fillStyle='rgba(255,246,200,'+g.flash*.6+')';c.fillRect(0,0,w,h)}
 }
 return {
  size,ground,draw,notice,load:urls=>{urls.forEach(pic);return wanted},
  clear(){bits.length=0;mist=null},ending:()=>feel.ending(),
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
 const u=px/(typeof key==='number'?key===6||key===7||key===2?3.75:3.4:key==='balloon'?4.4:key==='kite'?4.6:typeof key!=='number'&&key==='witch'?3.6:key==='giant'||key==='nibble'?3.5:3.1),art=foeSprite(key,u,whole),c=sheet(px,px);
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

// A garden seen from far away, for the cards that choose it.
export function worldPicture(world,w,h){
 const c=sheet(w,h),x=c.getContext('2d'),k=lands[world],roll=dots(world*37+3);
 scenery(x,w,h,world,h*.68,{mark:.66,size:1.25});
 for(let i=0;i<4;i++)tree(x,w*(.08+i*.1+(i>2?.55:0)),h*(.82+roll()*.06),h*.2,world,roll());
 shape(x,k.a,`M0 ${h*.86}Q${w*.5} ${h*.74} ${w} ${h*.88}V${h}H0Z`);
 for(let i=0;i<8;i++)oval(x,roll()*w,h*(.88+roll()*.1),h*.018,h*.014,k.deco[i%3]);
 return c
}
// The winding road of one garden, behind the level buttons. Points run 0 to 1.
export function roadMap(canvas,world,points){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),k=lands[world],high=h>w*.8,s=Math.min(w,h)/(high?8.4:8),ground=h*(high?.24:.36),roll=dots(world*911+17);
 scenery(c,w,h,world,ground,{mark:high?.5:.9,size:high?.95:1.15});
 const land=c.createLinearGradient(0,ground,0,h);land.addColorStop(0,k.land);land.addColorStop(.25,k.a);land.addColorStop(1,k.b);c.fillStyle=land;
 c.beginPath();c.moveTo(0,h);c.lineTo(0,ground);for(let i=0;i<=12;i++)c.lineTo(w*i/12,ground+Math.sin(i*1.1+world)*s*.12);c.lineTo(w,h);c.closePath();c.fill();
 for(let i=0;i<9;i++)oval(c,roll()*w,ground+roll()*(h-ground),s*(1.5+roll()*2),s*(.4+roll()*.5),i%2?'#ffffff20':'#0000000d');
 const stops=points.map(([x,y])=>[x*w,y*h]);
 const road=(color,width,shift=0)=>{
  c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(stops[0][0],stops[0][1]+shift);
  for(let i=1;i<stops.length;i++){const [ax,ay]=stops[i-1],[bx,by]=stops[i],mx=(ax+bx)/2,my=(ay+by)/2+shift;c.quadraticCurveTo(ax+(mx-ax)*.4,ay+shift+(my-ay-shift)*.1,mx,my);c.quadraticCurveTo(bx+(mx-bx)*.4,by+shift+(my-by-shift)*.1,bx,by+shift)}
  c.stroke()
 };
 road(k.edge+'99',s*.92,s*.12);road(k.path[1],s*.92);road(k.path[0],s*.62);
 const clear=(x,y,d)=>{
  for(let i=1;i<stops.length;i++)for(let t=0;t<=1;t+=.1)if(Math.hypot(stops[i-1][0]+(stops[i][0]-stops[i-1][0])*t-x,stops[i-1][1]+(stops[i][1]-stops[i-1][1])*t-y)<d)return false;
  return true
 };
 const spots=[[w*(high?.13:.03),ground+s*.7,9]];
 for(let i=0;i<220&&spots.length<34;i++){const x=roll()*w,y=ground+s*.2+roll()*(h-ground);if(clear(x,y-s*.2,s*1.02)&&spots.every(p=>Math.hypot(p[0]-x,p[1]-y)>s*(p[2]===9?1.6:.78)))spots.push([x,y,roll()])}
 for(const [x,y,kind] of spots.sort((a,b)=>a[1]-b[1])){
  const z=s*(.5+kind*.3);
  if(kind===9)cottage(c,x+s*.4,y,s*1.15,world);
  else if(kind<.62)tree(c,x,y,z*1.05,world,kind/.62);
  else if(kind<.76){ball(c,x,y,z*.42,z*.3,'#f2f4f2','#c1c9c4','#89938e');ball(c,x+z*.35,y+z*.12,z*.24,z*.18,'#f2f4f2','#c1c9c4','#89938e')}
  else for(let q=0;q<5;q++){const fx=x+(roll()-.5)*z*1.6,fy=y+(roll()-.5)*z*.8,f=k.deco[q%3];for(let p=0;p<5;p++)oval(c,fx+Math.cos(p*1.256)*z*.12,fy+Math.sin(p*1.256)*z*.12,z*.09,z*.09,f);oval(c,fx,fy,z*.07,z*.07,'#ffcf4a')}
 }
}
