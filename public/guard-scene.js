// The land around a garden in Vườn Hộ Vệ: sky, hills, one landmark and trees.
// The match, the map and the small garden cards all paint the same view, each
// at its own size, so a garden is recognised everywhere.
const TAU=Math.PI*2;
export const oval=(c,x,y,rx,ry,fill,turn=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU);c.fill()};
export function shape(c,fill,path){c.fillStyle=fill;c.fill(new Path2D(path))}
export function line(c,color,width,path){c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(path))}
export function ball(c,x,y,rx,ry,light,mid,dark,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(rx,ry);
 const g=c.createRadialGradient(-.35,-.45,.05,0,0,1.05);
 g.addColorStop(0,light);g.addColorStop(.55,mid);g.addColorStop(1,dark);
 c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()
}
export function star(c,x,y,r,fill,inner=.5,points=5){
 c.fillStyle=fill;c.beginPath();
 for(let i=0;i<points*2;i++){
  const a=-Math.PI/2+i*Math.PI/points,d=i%2?r*inner:r;
  c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
 }
 c.closePath();c.fill()
}
export const dots=seed=>{let n=seed%2147483646+1;return ()=>(n=n*16807%2147483647)/2147483647};

// a, b: beds. edge: soil under the lawn. rim: hedge. path: the way to the door.
export const lands=[
 {a:'#a6dc68',b:'#93cd57',edge:'#8a5a34',dark:'#6b4226',rim:['#b9ec7c','#72bf45','#3f8a2d'],path:['#ecd09c','#d8b377'],deco:['#ffffff','#ffd34d','#ff9fc0'],
  sky:['#74c9fb','#e4f8ff'],hills:['#a9dcc0','#8ccf8a','#7cc257'],land:'#83c653',roof:['#ff8a6b','#d9553f'],tree:['#c5ee86','#7fc24a','#4b8a2e']},
 {a:'#bfe187',b:'#acd373',edge:'#96636a',dark:'#74474f',rim:['#ffe1ec','#ffa6c6','#dd6f98'],path:['#f7dcd0','#e8bfae'],deco:['#ffb3cd','#ff8fb5','#ffffff'],
  sky:['#ffb9d4','#fff3f6'],hills:['#f7c3d8','#e6b9c9','#c7dc92'],land:'#b5d97c',roof:['#9a7bdc','#6d4fb5'],tree:['#ffe0ea','#ff9dc0','#d4668f']},
 {a:'#ecc56d',b:'#dfb157',edge:'#7d4a2a',dark:'#5c331c',rim:['#ffd07a','#ef8f3a','#b5531d'],path:['#e9cfa6','#cfa873'],deco:['#e8743a','#c94a2b','#ffd34d'],
  sky:['#ffc27a','#fff3d8'],hills:['#f1b98a','#e39a5a','#d88a3f'],land:'#dca54c',roof:['#a8643a','#7a4326'],tree:['#ffd07a','#ef8f3a','#b5531d']},
 {a:'#e6f5fa',b:'#d2eaf4',edge:'#7ba2bf',dark:'#54789a',rim:['#ffffff','#cfe9f6','#86b9d6'],path:['#dcebf2','#bdd6e3'],deco:['#ffffff','#a9dcf5','#8cc4e8'],
  sky:['#86caf3','#f1fbff'],hills:['#b8d8ee','#cfe6f3','#e4f2f9'],land:'#dceef6',roof:['#5fa8dc','#3a78b0'],tree:['#ffffff','#cfe9f6','#86b9d6']},
 {a:'#7d6fca',b:'#6c5eb8',edge:'#3d2f70',dark:'#291d52',rim:['#c4b5ff','#8f7be0','#5542a3'],path:['#9184cc','#6f61b0'],deco:['#ffe27a','#c9bbff','#8ff0e0'],
  sky:['#1a1648','#6a57b4'],hills:['#4b3f94','#574aa4','#6457b2'],land:'#5f52ae',roof:['#4b8fd0','#2f5f9e'],tree:['#c4b5ff','#8f7be0','#5542a3']},
 {a:'#f5e2ae',b:'#ead095',edge:'#c49a5a',dark:'#94703c',rim:['#c9f08c','#6cc26a','#2f8a5a'],path:['#fff1cc','#e6cd98'],deco:['#ff9d8a','#ffffff','#7fd6e8'],
  sky:['#4fc4ee','#dcfaff'],hills:['#6fd0ea','#4bbcdf','#38a9d2'],land:'#f0d99c',roof:['#ffb03d','#e07f1f'],tree:['#b8ef8a','#57bd5a','#2a7d49']},
 {a:'#a37d72',b:'#916b62',edge:'#4d2c2c',dark:'#321a1d',rim:['#c9a08e','#8a5c52','#4b2c2c'],path:['#b89487','#8f6b60'],deco:['#ffb347','#ff7a3d','#ffe08a'],
  sky:['#4d2348','#ff9a5a'],hills:['#7a3a4d','#6a3440','#7d4a44'],land:'#80574f',roof:['#ff7a4d','#c2412c'],tree:['#d98a5a','#a0563c','#5e2f2a']},
 {a:'#e9eeff',b:'#d5dffc',edge:'#9fb0ec',dark:'#7486cf',rim:['#ffffff','#e3e9ff','#aebdf3'],path:['#fff6e6','#f0dfc4'],deco:['#ffd34d','#ffb3e0','#9fe0ff'],
  sky:['#7d9bff','#ffe6f6'],hills:['#c6d2ff','#dbe3ff','#f1f4ff'],land:'#e4eaff',roof:['#ffc94a','#e39a1d'],tree:['#ffffff','#ffd6ef','#e29ad0']}
];

function cloud(c,x,y,s,color){
 for(const [dx,dy,r] of [[-.9,.1,.5],[-.3,-.2,.7],[.45,-.08,.6],[1,.14,.42]])oval(c,x+dx*s,y+dy*s,r*s,r*s*.72,color);
 c.fillStyle=color;c.beginPath();c.roundRect(x-s*1.35,y,s*2.7,s*.5,s*.25);c.fill()
}
export function tree(c,x,y,z,world,kind=0){
 const k=lands[world].tree;
 oval(c,x,y+z*.02,z*.62,z*.15,'#10203026');
 if(world===5&&kind<.75){
  // A palm leaning to the sea
  line(c,'#a9743f',z*.17,`M${x} ${y}Q${x+z*.1} ${y-z*.7} ${x+z*.32} ${y-z*1.25}`);
  for(const [a,b] of [[-.95,-.1],[-.75,-.6],[-.1,-.85],[.6,-.65],[.9,-.05],[.6,.35]])shape(c,a<0?k[1]:k[2],`M${x+z*.32} ${y-z*1.25}q${a*z*.5} ${b*z*.9-z*.2} ${a*z} ${b*z+z*.2}q${-a*z*.35} ${-z*.16} ${-a*z} ${-b*z-z*.2}z`);
  for(const s of [-1,1])ball(c,x+z*.32+s*z*.1,y-z*1.13,z*.1,z*.1,'#c98b52','#8a5428','#54300f');
  return
 }
 if(world===6){
  shape(c,k[2],`M${x-z*.1} ${y}L${x-z*.06} ${y-z*.6}L${x-z*.42} ${y-z*1}L${x-z*.02} ${y-z*.78}L${x+z*.12} ${y-z*1.25}L${x+z*.12} ${y-z*.7}L${x+z*.46} ${y-z*.92}L${x+z*.14} ${y-z*.45}L${x+z*.14} ${y}Z`);
  for(const [dx,dy] of [[-.4,-1],[.12,-1.25],[.45,-.92]])ball(c,x+dx*z,y+dy*z,z*.12,z*.12,'#fff0b0','#ff9a3d','#d4481f');
  return
 }
 if(world===4&&kind>.55){
  // Glowing mushrooms
  for(const [dx,s] of [[-.22,.8],[.24,.55]]){
   shape(c,'#efe6ff',`M${x+dx*z-z*.08*s} ${y}q${z*.02} ${-z*.4*s} 0 ${-z*.55*s}h${z*.16*s}q${-z*.02} ${z*.3*s} 0 ${z*.55*s}z`);
   oval(c,x+dx*z,y-z*.52*s,z*.52*s,z*.42*s,'#8ff0e02a');
   shape(c,dx<0?'#6fe0d2':'#ff9fe0',`M${x+dx*z-z*.36*s} ${y-z*.46*s}q${z*.04*s} ${-z*.42*s} ${z*.36*s} ${-z*.42*s}t${z*.36*s} ${z*.42*s}q${-z*.36*s} ${z*.14*s} ${-z*.72*s} 0z`);
   oval(c,x+dx*z-z*.1*s,y-z*.66*s,z*.06*s,z*.05*s,'#ffffffcc');oval(c,x+dx*z+z*.13*s,y-z*.58*s,z*.05*s,z*.04*s,'#ffffffcc')
  }
  return
 }
 c.fillStyle=world===4?'#3a2c6b':'#8a5a34';c.beginPath();c.roundRect(x-z*.09,y-z*.55,z*.18,z*.58,z*.05);c.fill();
 if(world===3||world===2&&kind>.6)for(let i=0;i<3;i++){
  const W=z*(.6-i*.13),Y=y-z*(.28+i*.36);
  shape(c,world===3?'#4d8fae':k[2],`M${x-W} ${Y}Q${x} ${Y+z*.1} ${x+W} ${Y}L${x} ${Y-z*.55}Z`);
  shape(c,world===3?'#ffffff':k[1],`M${x-W*.72} ${Y-z*.12}Q${x-W*.2} ${Y-z*.02} ${x+W*.35} ${Y-z*.17}L${x} ${Y-z*.55}Z`)
 }
 else{
  ball(c,x-z*.32,y-z*.72,z*.4,z*.38,...k);ball(c,x+z*.34,y-z*.7,z*.4,z*.38,...k);ball(c,x,y-z*1.02,z*.5,z*.46,...k);
  if(world===1)for(const [dx,dy] of [[-.4,-.75],[.1,-1.15],[.38,-.62],[-.05,-.8]])oval(c,x+dx*z,y+dy*z,z*.06,z*.06,'#fff6fa')
 }
}
// The home at the end of every lawn.
export function cottage(c,x,y,s,world){
 const [light,dark]=lands[world].roof,night=world===4,wall=night?['#8a7fd0','#6a5eb4']:world===6?['#d9b7a4','#b08672']:['#fff6e2','#f0d9b4'];
 oval(c,x,y,s*.8,s*.13,'#10203030');
 const g=c.createLinearGradient(x-s*.5,0,x+s*.5,0);g.addColorStop(0,wall[0]);g.addColorStop(1,wall[1]);
 c.fillStyle=g;c.beginPath();c.roundRect(x-s*.5,y-s*.66,s,s*.68,s*.05);c.fill();
 c.fillStyle='#a5633c';c.beginPath();c.roundRect(x+s*.22,y-s*1.22,s*.16,s*.4,s*.03);c.fill();
 shape(c,dark,`M${x-s*.68} ${y-s*.6}Q${x-s*.3} ${y-s*1.02} ${x} ${y-s*1.26}Q${x+s*.3} ${y-s*1.02} ${x+s*.68} ${y-s*.6}Q${x} ${y-s*.5} ${x-s*.68} ${y-s*.6}Z`);
 shape(c,light,`M${x-s*.68} ${y-s*.6}Q${x-s*.3} ${y-s*1.02} ${x} ${y-s*1.26}Q${x+s*.02} ${y-s*.92} ${x+s*.2} ${y-s*.57}Q${x-s*.3} ${y-s*.52} ${x-s*.68} ${y-s*.6}Z`);
 for(let i=0;i<3;i++)line(c,dark+'88',s*.025,`M${x-s*(.5-i*.14)} ${y-s*(.68+i*.13)}Q${x-s*(.2-i*.04)} ${y-s*(.62+i*.13)} ${x+s*(.1-i*.02)} ${y-s*(.63+i*.13)}`);
 c.fillStyle='#8a5227';c.beginPath();c.roundRect(x-s*.36,y-s*.42,s*.27,s*.43,[s*.13,s*.13,0,0]);c.fill();
 c.fillStyle='#b0713a';c.beginPath();c.roundRect(x-s*.325,y-s*.38,s*.2,s*.39,[s*.1,s*.1,0,0]);c.fill();oval(c,x-s*.16,y-s*.17,s*.022,s*.022,'#ffe27a');
 c.fillStyle='#8a5227';c.beginPath();c.roundRect(x+s*.06,y-s*.43,s*.32,s*.25,s*.04);c.fill();
 c.fillStyle=night||world===6?'#ffe28a':'#a9e2fa';c.beginPath();c.roundRect(x+s*.09,y-s*.4,s*.26,s*.19,s*.03);c.fill();
 line(c,'#8a5227',s*.025,`M${x+s*.22} ${y-s*.4}v${s*.19}`);
 c.fillStyle='#8a5227';c.fillRect(x+s*.04,y-s*.18,s*.36,s*.06);
 for(let i=0;i<4;i++)oval(c,x+s*(.09+i*.09),y-s*.2,s*.045,s*.045,i%2?'#ff8fb5':'#ffd34d');
 if(world===3)shape(c,'#ffffff',`M${x-s*.68} ${y-s*.63}Q${x-s*.3} ${y-s*1.06} ${x} ${y-s*1.3}Q${x+s*.3} ${y-s*1.06} ${x+s*.5} ${y-s*.8}Q${x+s*.2} ${y-s*.92} ${x} ${y-s*1.06}Q${x-s*.3} ${y-s*.86} ${x-s*.68} ${y-s*.63}Z`)
}

const marks=[
 // Windmill
 (c,x,y,s)=>{shape(c,'#fff4dc',`M${x-s*.2} ${y}L${x-s*.13} ${y-s*.9}H${x+s*.13}L${x+s*.2} ${y}Z`);shape(c,'#efd8b0',`M${x+s*.02} ${y}L${x+s*.02} ${y-s*.9}H${x+s*.13}L${x+s*.2} ${y}Z`);shape(c,'#d9553f',`M${x-s*.18} ${y-s*.88}Q${x} ${y-s*1.25} ${x+s*.18} ${y-s*.88}Z`);
  for(let i=0;i<4;i++){c.save();c.translate(x,y-s*.88);c.rotate(.5+i*TAU/4);line(c,'#8a5a34',s*.035,`M0 0V${-s*.68}`);c.fillStyle='#fffaf0';c.beginPath();c.roundRect(s*.02,-s*.68,s*.16,s*.5,s*.02);c.fill();c.restore()}oval(c,x,y-s*.88,s*.06,s*.06,'#8a5a34');c.fillStyle='#8a5a34';c.beginPath();c.roundRect(x-s*.07,y-s*.24,s*.14,s*.24,[s*.07,s*.07,0,0]);c.fill()},
 // Pagoda among the blossoms
 (c,x,y,s)=>{for(let i=0;i<3;i++){const w=s*(.42-i*.09),Y=y-s*i*.36;c.fillStyle='#fff3ec';c.fillRect(x-w*.62,Y-s*.24,w*1.24,s*.24);c.fillStyle='#d4668f';for(const d of [-.4,0,.4])c.fillRect(x+d*w-s*.015,Y-s*.24,s*.03,s*.24);shape(c,'#b0456f',`M${x-w*1.25} ${Y-s*.2}Q${x-w*.7} ${Y-s*.28} ${x-w*.5} ${Y-s*.4}H${x+w*.5}Q${x+w*.7} ${Y-s*.28} ${x+w*1.25} ${Y-s*.2}Q${x} ${Y-s*.27} ${x-w*1.25} ${Y-s*.2}Z`)}line(c,'#b0456f',s*.04,`M${x} ${y-s*1.1}V${y-s*1.3}`)},
 // Big pumpkin house
 (c,x,y,s)=>{for(const d of [-.34,.34,-.17,.17,0])ball(c,x+d*s,y-s*.36,s*.24,s*.38,'#ffc06a','#f08a2c','#b8541a');line(c,'#5f8a35',s*.09,`M${x} ${y-s*.7}q${s*.02} ${-s*.16} ${s*.14} ${-s*.2}`);c.fillStyle='#7a3d1a';c.beginPath();c.roundRect(x-s*.09,y-s*.3,s*.18,s*.3,[s*.09,s*.09,0,0]);c.fill();for(const d of [-.28,.28])oval(c,x+d*s,y-s*.38,s*.075,s*.085,'#ffe9a0')},
 // Snow peak
 (c,x,y,s)=>{shape(c,'#8fbcd9',`M${x-s*.95} ${y}L${x-s*.12} ${y-s*1.15}L${x+s*.95} ${y}Z`);shape(c,'#a9cfe6',`M${x-s*.95} ${y}L${x-s*.12} ${y-s*1.15}L${x+s*.05} ${y-s*.5}L${x-s*.08} ${y}Z`);shape(c,'#ffffff',`M${x-s*.5} ${y-s*.62}L${x-s*.12} ${y-s*1.15}L${x+s*.36} ${y-s*.63}L${x+s*.18} ${y-s*.7}L${x+s*.04} ${y-s*.54}L${x-s*.12} ${y-s*.7}L${x-s*.3} ${y-s*.52}Z`)},
 // Moon tower
 (c,x,y,s)=>{shape(c,'#3b2f7c',`M${x-s*.16} ${y}L${x-s*.12} ${y-s*.8}H${x+s*.12}L${x+s*.16} ${y}Z`);shape(c,'#5a4bb0',`M${x-s*.24} ${y-s*.78}L${x} ${y-s*1.2}L${x+s*.24} ${y-s*.78}Z`);for(const Y of [.62,.36])oval(c,x,y-s*Y,s*.05,s*.075,'#ffe28a');star(c,x,y-s*1.27,s*.09,'#ffe27a')},
 // Lighthouse
 (c,x,y,s)=>{oval(c,x,y,s*.5,s*.12,'#a58a68');for(let i=0;i<5;i++){const w0=s*(.2-i*.016),w1=s*(.184-i*.016);shape(c,i%2?'#ff6f5a':'#ffffff',`M${x-w0} ${y-s*i*.17}H${x+w0}L${x+w1} ${y-s*(i+1)*.17}H${x-w1}Z`)}c.fillStyle='#ffe28a';c.fillRect(x-s*.1,y-s*1.02,s*.2,s*.17);shape(c,'#d94c3a',`M${x-s*.16} ${y-s*1.01}Q${x} ${y-s*1.28} ${x+s*.16} ${y-s*1.01}Z`)},
 // Volcano
 (c,x,y,s)=>{for(const [d,h,r] of [[0,1.35,.2],[.2,1.6,.26],[-.05,1.85,.3]])oval(c,x+d*s,y-s*h,s*r,s*r*.7,'#c98a8a55');shape(c,'#5a2f3a',`M${x-s*1.05} ${y}Q${x-s*.4} ${y-s*.4} ${x-s*.22} ${y-s*1.05}H${x+s*.22}Q${x+s*.4} ${y-s*.4} ${x+s*1.05} ${y}Z`);oval(c,x,y-s*1.05,s*.22,s*.055,'#ffd34d');shape(c,'#ff7a3d',`M${x-s*.2} ${y-s*1.05}Q${x-s*.22} ${y-s*.7} ${x-s*.34} ${y-s*.5}Q${x-s*.16} ${y-s*.6} ${x-s*.08} ${y-s*.8}Q${x} ${y-s*.2} ${x+s*.1} ${y-s*.1}Q${x+s*.12} ${y-s*.6} ${x+s*.1} ${y-s*.84}Q${x+s*.22} ${y-s*.7} ${x+s*.3} ${y-s*.62}Q${x+s*.2} ${y-s*.86} ${x+s*.2} ${y-s*1.05}Z`)},
 // Cloud castle
 (c,x,y,s)=>{for(const [d,h,w] of [[-.4,.75,.13],[.4,.75,.13],[0,1.02,.16]]){c.fillStyle=d>0?'#e9dcf7':'#fff8ff';c.fillRect(x+d*s-w*s,y-s*h,w*2*s,s*h);shape(c,'#ff9fce',`M${x+d*s-w*s*1.25} ${y-s*h}L${x+d*s} ${y-s*(h+.36)}L${x+d*s+w*s*1.25} ${y-s*h}Z`);oval(c,x+d*s,y-s*(h-.16),s*.045,s*.07,'#9a86d8')}c.fillStyle='#f6edff';c.fillRect(x-s*.4,y-s*.46,s*.8,s*.46);for(let i=0;i<5;i++)c.fillRect(x-s*.4+i*s*.17,y-s*.54,s*.1,s*.1);c.fillStyle='#b48ad8';c.beginPath();c.roundRect(x-s*.1,y-s*.28,s*.2,s*.28,[s*.1,s*.1,0,0]);c.fill();cloud(c,x-s*.4,y,s*.26,'#ffffff');cloud(c,x+s*.42,y+s*.02,s*.24,'#ffffff')}
];
export const landmark=(c,x,y,s,world)=>marks[world](c,x,y,s);

// Paints a whole view. The hills end and flat land begins at `ground`. A view may
// go without its landmark (`mark` null) and without the trees on the hills.
export function scenery(c,w,h,world,ground,{mark=.72,size=1,grove=true}={}){
 const k=lands[world],roll=dots(world*911+77),s=Math.min(w*.5,ground)*size;
 const sky=c.createLinearGradient(0,0,0,ground);sky.addColorStop(0,k.sky[0]);sky.addColorStop(1,k.sky[1]);
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 if(world===4){
  for(let i=0;i<46;i++)oval(c,roll()*w,roll()*ground*.8,s*.007*(1+roll()),s*.007*(1+roll()),'#fff8d8');
  oval(c,w*.32,ground*.32,s*.26,s*.26,'#fff4c81c');ball(c,w*.32,ground*.32,s*.16,s*.16,'#fffdf0','#ffefb8','#f0cf7e');oval(c,w*.3,ground*.3,s*.03,s*.028,'#e9cf8c88');oval(c,w*.35,ground*.36,s*.022,s*.02,'#e9cf8c88')
 }else{
  if(world!==6){oval(c,w*.34,ground*.26,s*.24,s*.24,'#ffffff2e');oval(c,w*.34,ground*.26,s*.12,s*.12,world===2?'#fff0b8':'#fffbe0')}
  for(let i=0;i<4;i++)cloud(c,w*(.08+i*.29+roll()*.08),ground*(.16+roll()*.34),s*(.07+roll()*.06),world===6?'#ffffff1c':'#ffffffb8')
 }
 for(let i=0;i<3;i++){
  const base=ground*(.72+i*.12),amp=ground*(.2-i*.045);
  if(world===5){c.fillStyle=k.hills[i];c.fillRect(0,ground*(.66+i*.12),w,h);for(let q=0;q<7;q++){const x=roll()*w,y=ground*(.7+i*.12);line(c,'#ffffff88',s*.012,`M${x} ${y}q${s*.05} ${-s*.03} ${s*.1} 0t${s*.1} 0`)}continue}
  if(world===7){for(let q=-1;q<8;q++)cloud(c,w*q/6+roll()*s*.1,base+roll()*amp*.5,s*(.2-i*.03),k.hills[i]);c.fillStyle=k.hills[i];c.fillRect(0,base+s*.06,w,h);continue}
  c.fillStyle=k.hills[i];c.beginPath();c.moveTo(0,h);c.lineTo(0,base);
  for(let x=0;x<=20;x++)c.lineTo(w*x/20,base-amp*(.5+.5*Math.sin(x*.55+i*2.1+world)));
  c.lineTo(w,h);c.closePath();c.fill();
  if(grove&&i===1&&world!==3)for(let q=0;q<7;q++){const x=w*(q+roll()*.8)/7;tree(c,x,base-amp*(.3+.5*(.5+.5*Math.sin(x/w*11+2.1+world)))+ground*.03,s*.11,world,roll())}
 }
 if(mark!==null)landmark(c,w*mark,ground*1.02,s*.62,world);
 c.fillStyle=k.land;c.fillRect(0,ground,w,h-ground)
}
// Where the beds lie on a picture of this size: 8 columns, 5 rows. The first
// level opens only the middle lanes, so those get the whole height. oy stays the
// top of row 0, which then lies above the lawn.
export function lawn(w,h,open=5){
 const band=h*.17,low=h*.045;
 let ox=w*.1,cw=(w-ox-w*.015)/8;
 const ch=Math.min((h-band-low)/open,cw*(open<5?2.4:1.85)),spare=h-ch*open;
 if(cw>ch*1.62){cw=ch*1.62;ox=(w-cw*8)*.62}
 return {ox,oy:spare-Math.max(low,Math.min(ch*.55,(spare-band)*.35))-(5-open)/2*ch,cw,ch}
}
