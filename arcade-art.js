import {hairOf,shirtOf} from './garment-colors.js?v=4099cc9392dd';
import {skinPaint,eyes} from './closet.js?v=4099cc9392dd';
import {seas} from './arena-config.js?v=4099cc9392dd';

const navy='#142045',gold='#ffb12f',cream='#fff8da',ice='#84ffff',steel='#3f6095';
export const ink=n=>'#'+n.toString(16).padStart(6,'0');
function tint(c,delta){
 const n=parseInt(c.slice(1),16);
 return ink([16,8,0].reduce((sum,k)=>sum+(Math.max(0,Math.min(255,((n>>k)&255)+delta))<<k),0))
}

// Sprites are painted once in whole texels. Scan lines keep diagonal edges
// sharp even on a browser that antialiases canvas paths.
function sprite(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 function box(c,x,y,a,b){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 function disc(c,x,y,r,s=r){
  for(let j=-s;j<=s;j++){
   const d=Math.round(r*Math.sqrt(1-(j/s)**2));box(c,x-d,y+j,2*d+1,1)
  }
 }
 function poly(c,...p){
  const ys=p.filter((_,i)=>i%2);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const cuts=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y))cuts.push(Math.round(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])))
   }
   cuts.sort((a,b)=>a-b);
   for(let i=0;i<cuts.length;i+=2)box(c,cuts[i],y,cuts[i+1]-cuts[i],1)
  }
 }
 function star(x,y,r,c=cream){
  for(let i=-r;i<=r;i++){const d=Math.round((r-Math.abs(i))**3/(r*r));box(c,x-d,y+i,2*d+1,1)}
 }
 draw(box,disc,poly,star);return canvas
}
export function oval(g,x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
}

// Panoramic tiles. The far ridge is periodic so turning through north has no seam.
function shoreline(arena,{b,d,p,s},x,y,i,night){
 const roof=[gold,'#fc6353',ice][i%3],big=i%3===1;
 if(arena===1){
  if(i%2){
   // Harbour crane with a hanging container.
   for(const u of [-13,9])b('#e8683f',x+u,y-54,4,54);
   b('#e8683f',x-13,y-34,26,3);b('#ff9159',x-34,y-60,66,6);b('#c34a31',x-34,y-55,66,2);
   p('#ff9159',x-4,y-60,x,y-78,x+4,y-60);b(navy,x-27,y-54,1,17);b('#3fb4d8',x-36,y-37,20,9);b('#bff2ff',x-35,y-36,18,2);b(navy,x+14,y-53,9,8)
  }else{
   p('#22386b',x-42,y-9,x+42,y-9,x+34,y+4,x-35,y+4);b('#e2574f',x-37,y,72,2);
   for(let k=0;k<6;k++)for(let j=0;j<2+(k+i)%2;j++)b(['#ff8a4d','#3fb4d8','#ffd15c','#6fca8b'][(k+j+i)%4],x-31+k*9,y-16-j*7,8,6);
   b(cream,x+25,y-25,11,16);b(navy,x+27,y-22,7,3)
  }
 }else if(arena===2){
  // Low farmhouses, hay and turbines.
  if(big){
   p(cream,x-3,y,x-1,y-62,x+2,y-62,x+4,y);for(const [u,v] of [[0,-31],[27,14],[-27,14]])p('#f3fbff',x-2,y-62,x+u-1,y-62+v,x+u+2,y-61+v,x+2,y-61);d(gold,x,y-62,3)
  }else{
   b('#d9583f',x-15,y-19,30,19);p('#8c3340',x-19,y-19,x-10,y-31,x+10,y-31,x+19,y-19);b(cream,x-5,y-12,10,12);b('#8c3340',x-1,y-12,1,12);
   d('#f2c04f',x+24,y-5,6);d('#d79a35',x+24,y-5,3)
  }
 }else if(arena===3){
  if(big){
   // Three-storey pagoda.
   for(let k=0;k<3;k++){const w=20-k*5,v=y-k*18;b('#fff0dd',x-w+5,v-13,2*w-10,13);b('#c9485b',x-w+7,v-9,4,9);b('#c9485b',x+w-11,v-9,4,9);p('#5b3f7d',x-w-4,v-11,x-w+3,v-18,x+w-3,v-18,x+w+4,v-11);b('#8a68b0',x-w+3,v-18,2*w-6,2)}
   b(gold,x-1,y-61,2,9)
  }else{
   for(const u of [-15,12])b('#e0474f',x+u,y-31,4,31);
   p('#e0474f',x-25,y-37,x+25,y-37,x+20,y-31,x-20,y-31);b('#7e2d46',x-25,y-39,50,2);b('#e0474f',x-17,y-25,34,3)
  }
 }else if(arena===4){
  if(big){p('#9fd2f5',x-30,y+2,x-17,y-34,x-7,y-24,x+5,y-49,x+30,y+2);p('#f8ffff',x-24,y-7,x-16,y-34,x-9,y-22,x+5,y-49,x+11,y-32,x+1,y-12);p('#c9ecff',x+5,y-49,x+30,y+2,x+12,y+2)}
  else{d('#d3eefb',x,y,20,17);d('#f8ffff',x-2,y-2,17,14);b('#d3eefb',x-14,y-6,25,1);b('#d3eefb',x-10,y-12,17,1);d('#4b78ad',x+11,y,8,9);d('#2b4c83',x+12,y,5,7);b('#ff8a4d',x-25,y-24,2,24);p('#ff6b57',x-23,y-24,x-10,y-20,x-23,y-16)}
 }else if(arena===5){
  if(big){
   // Gingerbread house with icing.
   b('#b86b42',x-16,y-24,32,24);p('#fff4fa',x-23,y-22,x,y-45,x+23,y-22);p('#ff7fb2',x-18,y-24,x,y-42,x+18,y-24);
   for(const u of [-12,-2,8])d(['#ffe06c','#7ff0dc','#fff'][(u+12)/10],x+u+2,y-26,2);
   b('#fff4fa',x-16,y-10,32,2);b('#7c3f4c',x-4,y-13,8,13);d(gold,x+9,y-16,3)
  }else{
   for(const [u,h,c] of [[-14,40,'#ff5f9c'],[10,28,'#59d3d8']]){b('#fff4fa',x+u,y-h,3,h);d(c,x+u+1,y-h,11);d('#fff4fa',x+u+1,y-h,7);d(c,x+u+1,y-h,4)}
   for(let k=0;k<5;k++)b(k%2?'#fff4fa':'#ff5f6d',x+26,y-25+k*5,4,5);b('#ff5f6d',x+28,y-29,8,4);b('#fff4fa',x+34,y-27,4,6)
  }
 }else if(arena===6){
  if(i===3){
   // A lit Ferris wheel.
   for(let k=0;k<48;k++){const a=k*Math.PI/24;b(k%2?'#ff83c9':'#8feaff',x+34*Math.cos(a),y-44+34*Math.sin(a),2,2)}
   for(let k=0;k<8;k++){const a=k*Math.PI/4;for(let q=6;q<33;q+=3)b('#8f7ce0',x+q*Math.cos(a),y-44+q*Math.sin(a),1,1);d(['#ffe572','#ff83c9','#8feaff'][k%3],x+34*Math.cos(a),y-44+34*Math.sin(a),4)}
   p('#6c58bd',x-15,y,x-2,y-44,x+2,y-44,x+15,y,x+11,y,x,y-38,x-11,y);d(cream,x,y-44,4)
  }else if(big){p('#463877',x-9,y,x-5,y-55,x+5,y-55,x+9,y);for(let j=0;j<3;j++)b('#ff83c9',x-6,y-47+15*j,13,4);b(navy,x-10,y-55,21,3);b(cream,x-6,y-66,13,11);b(gold,x-4,y-64,8,7);p('#e44562',x-11,y-66,x,y-76,x+11,y-66);s(x,y-61,5)}
  else{b('#463877',x-14,y-20,28,20);p(roof,x-19,y-20,x-6,y-31,x+6,y-31,x+20,y-20);for(const u of [-11,6])b(gold,x+u,y-14,5,6)}
 }else if(arena===7){
  if(big){p('#e9a552',x-46,y+2,x,y-52,x+46,y+2);p('#c67a41',x,y-52,x+46,y+2,x+7,y+2);for(let k=1;k<6;k++)b('#d18f49',x-k*8,y-52+k*9,k*8,1);p('#fff0b5',x-7,y-44,x,y-52,x+7,y-44,x+1,y-46)}
  else{
   b('#2f9466',x-3,y-31,7,31);b('#54bd82',x-3,y-31,2,31);b('#2f9466',x-14,y-22,4,10);b('#2f9466',x-14,y-14,12,4);b('#2f9466',x+11,y-27,4,12);b('#2f9466',x+3,y-18,12,4);d('#ff8db0',x,y-32,2);
   p('#f6d28d',x+18,y,x+18,y-14,x+30,y-19,x+42,y-14,x+42,y);b('#a55b3a',x+27,y-9,6,9);p('#e8613f',x+15,y-13,x+30,y-24,x+45,y-13)
  }
 }else if(big){
  p(cream,x-9,y,x-5,y-55,x+5,y-55,x+9,y);
  for(let j=0;j<3;j++)b(roof,x-6,y-47+15*j,13,6);
  b(navy,x-10,y-55,21,3);b(cream,x-6,y-66,13,11);b(gold,x-4,y-64,8,7);p('#e44562',x-11,y-66,x,y-76,x+11,y-66);s(x,y-61,5)
 }else{
  b(cream,x-14,y-20,28,20);p(roof,x-19,y-20,x-6,y-31,x+6,y-31,x+20,y-20);
  b(navy,x-15,y-20,30,2);b('#8b5267',x-3,y-15,6,15);for(const u of [-11,6])b(steel,x+u,y-16,5,6)
 }
}
export function skyline(theme,arena){
 const night=arena===6,city=[1,6].includes(arena),ridge=ink(theme[6]);
 let seed=arena+88;
 const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 return sprite(960,224,(b,d,p,s)=>{
  for(let i=0;i<22;i++){
   const x=56+rand(840),y=12+rand(102);
   if(night){s(x,y,1+rand(3));continue}
   const color=arena===7?'#ffebad':'#ffffff';
   for(const [dx,r] of [[-24,8],[-13,15],[4,20],[20,12],[32,6]]){
    d('#e1f6ff',x+dx,y-r/2,r,Math.ceil(r*.7));d(color,x+dx-2,y-r/2-4,r-1,Math.ceil(r*.63))
   }
   b('#ffffffbd',x-48,y+5,90,2);b('#ffffffbd',x-20,y+10,36,1)
  }
  if(night)for(let i=0;i<145;i++)b(cream,rand(960),rand(150),1,1);
  for(const x of [128]){
   d('#fff5c536',x,66,33);d('#fff5c54c',x,66,26);d(cream,x,66,21);
   if(night){d('#e4daef',x+7,60,5);d('#e4daef',x-8,72,3)}
  }
  for(let i=0;i<960;i+=2){
   const wave=Math.PI*2*i/960;
   const y=142+Math.round(16*Math.sin(5*wave)+8*Math.sin(17*wave)+3*Math.sin(31*wave));
   b(night?'#63549c':'#adcee7',i,y,2,192-y);
   b(ridge,i,y+14,2,182-y)
  }
  for(let i=0;i<30;i++){
   const x=i*32+12,y=125+rand(35);
   if(city){
    const c=i%2?ridge:ink(theme[5]);
    b(c,x-11,y,26,191-y);b(tint(c,25),x-11,y,8,191-y);
    b(c,x-6,y-6,14,7);b(c,x,y-18,2,16);b('#ff6164',x,y-18,2,2);
    for(let j=y+4;j<187;j+=6)for(let k=x-8;k<x+12;k+=6)if(rand(3))b(night?'#ffe572':ice,k,j,3,2)
   }else if(arena===4||arena===7){
    p(arena===4?'#7da2e1':'#dc8362',x-32,192,x,y-13,x+40,192);
    p(arena===4?'#f7fffe':'#ffe29c',x-14,y+18,x,y-13,x+18,y+17,x+2,y+9,x-3,y+16)
   }else{
    if(!arena&&i%3!==0)continue;
    const offset=rand(20)-9;
    b('#724565',x,160+offset,4,31-offset);
    const leaf=['#1aa483','', '#60aa47','#ec74a0','','#9b65c5'][arena];
    if(!arena){
     for(const dx of [-24,-14,12,24])p(dx<0?'#12958b':'#2abba0',x,164+offset,x+dx*.6,143+offset,x+dx,(dx%12?141:163)+offset,x+dx*.6,155+offset)
    }else{
     for(const dx of [-10,9,0]){
      d(leaf,x+dx,(dx?165:155)+offset,13);d(tint(leaf,37),x+dx-3,(dx?160:150)+offset,9)
     }
     if(arena===5){d(cream,x,151,6);d('#ff6688',x,151,3)}
    }
   }
  }
  for(const x of [48,375,808]){
   if(arena===1||arena===4&&x===375)continue;
   const y=85+rand(29);
   if(arena===2){
    p(cream,x-7,190,x-2,y,x+3,y,x+8,190);
    p(cream,x-2,y,x-40,y-5,x-38,y-10,x,y-3);
    p(cream,x,y,x+18,y-32,x+24,y-30,x+3,y);
    p(cream,x,y,x+20,y+36,x+12,y+37,x-3,y);
    d(gold,x,y,4)
   }else if(!night){
    d('#d44950',x,y,12,14);d('#ff9056',x-2,y-3,10,11);d(cream,x-2,y,4,14);
    b(navy,x-3,y+14,7,2);b('#ab594c',x-2,y+18,5,4)
   }
  }
  if(!city){
   for(let x=0;x<960;x+=32){
    const rise=rand(6);
    d(tint(ridge,-25),x+16,190,27,5+rise);
    b(arena===4?'#fff8f7':'#ffdf91',x,186+rand(2),32,4)
   }
  }
  // Each arena has its own landmarks along the shore.
  for(let i=0;i<7;i++)shoreline(arena,{b,d,p,s},65+i*134,187,i,night);
  const water=seas[arena];
  b(water,0,189,960,35);b(tint(water,34),0,189,960,2);
  if(arena===4)for(let x=20;x<960;x+=96){
   const y=199+rand(12);p('#8cc3ee',x-17,y+5,x-12,y-3,x+14,y-3,x+19,y+5);p('#f7feff',x-15,y+1,x-11,y-5,x+12,y-5,x+17,y+1)
  }else for(let x=74;x<960;x+=242){
   p(cream,x,197,x+1,172,x+13,197);p('#ff757a',x-2,197,x-3,180,x-11,197);
   p(navy,x-15,199,x+17,199,x+10,204,x-10,204);b(ice,x-17,204,35,1)
  }
  for(let j=0;j<245;j++)b(j%3?'#a2fafe9e':'#ffffffaa',rand(960),189+rand(34),rand(17)+2,1)
 })
}

export function fighterIcon({look:l=[],hero:h}){
 const hair=ink(hairOf(l));
 const cloth=ink(shirtOf(l,h));
 const skin=ink(skinPaint[l[15]]||0xffd4ad),eye=ink(eyes[l[11]]||0x302140);
 const trim=l[21]>=21?gold:cream;
 return sprite(64,64,(b,d,p,s)=>{
  if(l[28])for(const i of [-1,1]){
   const x=32+17*i;
   p(steel,x,50,x+14*i,30,x+11*i,48,x+6*i,53);
   p(ice,x,48,x+12*i,33,x+8*i,46)
  }
  for(const x of [24,40]){
   d(navy,x,57,7,5);b(cream,x-5,58,11,2);b(cloth,x-4,54,9,4);
   d(navy,x,45,11,9);d(cloth,x,45,9,7)
  }
  b(navy,21,37,23,18);b(cloth,23,39,19,14);b(trim,24,51,17,2);
  d(navy,32,23,23,19);d(hair,32,22,21,17);
  if([2,7,11].includes(l[7]))for(const x of [13,51]){d(navy,x,13,9);d(hair,x,12,7)}
  d(skin,32,27,18,12);
  for(const x of [14,20,27,34,42,48]){
   d(hair,x,16,5,5+(x+l[7]||x)%4);b(tint(hair,48),x-2,11,4,2)
  }
  for(const x of [24,40]){
   d(eye,x,28,3,5);b('#fff',x-2,25,3,3);b('#fff',x+1,30,1,1);
   b('#fc8578',x<32?16:44,32,5,2)
  }
  for(const x of [15,41]){
   b(tint(hair,52),x,12,5,1);b(tint(hair,77),x+1,13,2,1);
   b(tint(cloth,60),x+2,52,5,1)
  }
  b(navy,30,34,5,1);
  if(l[18]){b(navy,15,23,35,2);b(navy,19,33,10,1);b(navy,36,33,10,1)}
  if(l[19]||l[43]){
   p(gold,21,11,19,3,27,7,32,0,37,7,45,3,43,11);s(32,7,3,ice)
  }
  if(l[21]>=21){s(13,40,4);s(53,7,4)}
  b(navy,25,41,31,9);b(steel,28,42,25,3);b(gold,47,42,6,6);
  d(navy,55,45,5);d(ice,55,45,3);d(cream,55,45,1);d(skin,26,46,4);d(skin,43,48,3)
 })
}

// A first person ion carbine, with separate muzzle, prism, rail and crystal.
export const finishes=[
 ['Nguyên bản'],
 ['Rồng lửa','#f04439','#ffcd52','#ff7a39','#621e40','#fff0a6'],
 ['Thủy long','#137dbd','#a5faff','#28ffd8','#1c337e','#c9ffff'],
 ['Kỳ lân','#b166ec','#ff9bd8','#ffec83','#642dbc','#ffefec'],
 ['Mèo đào','#fc7f9d','#fff7cc','#ffb6dc','#92234d','#fff3fa'],
 ['Hổ sấm','#ff9c21','#1e284f','#fff256','#732440','#ffe39e'],
 ['Cáo tuyết','#76ddef','#f8ffff','#78fff7','#245191','#e0f2ff'],
 ['Tinh tú','#5234aa','#ffe663','#94aeff','#191b55','#c6ceff'],
 ['Cực quang','#00a8a7','#92ff7a','#45ffe4','#25448a','#adfff2'],
 ['Nhật thực','#353148','#ff804a','#ffd236','#141432','#ffa63e'],
 ['Sen ngọc','#059679','#ffd775','#ff96bd','#104851','#f8ffcb'],
 ['Hồng ngọc','#bc1655','#fff288','#ff5360','#561442','#ffd9bf'],
 ['Lam tinh','#3343b7','#d5a2ff','#42faff','#17134c','#b5e7ff']
];
export function blasterIcon(local,mods={}){
 const skin=finishes[mods.skin]?+mods.skin:0;
 const [,c=['#f34475','#168ee9','#ff8644','#8254de'][local.hero],gold='#ffb12f',ice='#84ffff',steel='#3f6095',cream='#fff8da']=finishes[skin];
 const dark=tint(c,-58),motif=Math.floor((skin-1)/3);
 // The stock runs past the 162px icon so it leaves through the bottom of the screen.
 return sprite(222,134,(b,d,p,s)=>{
  p(navy,5,114,34,68,48,55,71,59,103,134,9,134);
  p('#4e6097',10,116,36,77,54,71,72,104,60,134,25,134);
  p(c,12,110,23,96,68,122,72,134,38,134);p(ice,23,96,26,93,69,116,68,122);
  for(let i=0;i<4;i++){d(navy,36+i*7,73-i*3,7,10);d('#f8ab7b',36+i*7,72-i*3,5,8);d('#ffdfad',36+i*7,69-i*3,5,4)}
  p(navy,4,22,23,14,74,40,124,104,77,119,16,56);
  if(mods.muzzle!==false){
   p(gold,6,23,23,17,36,22,14,34);p('#ed6439',7,25,15,35,18,46,9,37);
   p(cream,8,23,22,18,28,20,13,27);
   for(let i=0;i<3;i++)b(navy,14+4*i,26-2*i,2,4)
  }
  p(steel,21,36,41,25,86,51,61,76);p('#273869',21,36,61,76,64,94,24,51);
  p(navy,24,44,33,31,59,24,132,71,146,78,222,134,98,134,29,67);
  p(c,28,44,60,27,125,69,79,95);p(ice,29,44,59,28,90,48,57,56);
  p(dark,28,46,76,80,82,106,32,65);p(steel,29,48,67,75,69,88,31,60);
  for(let i=0;i<4;i++){
   const x=33+i*7,y=53+i*5;
   p(navy,x,y,x+4,y+3,x+7,y+11,x+3,y+8);b(ice,x+2,y+3,2,3)
  }
  p(cream,61,70,95,51,157,90,121,119);
  p('#92bae9',63,73,116,112,123,131,71,92);
  p(navy,72,85,106,108,107,114,75,94);p(ice,77,90,100,106,101,108,78,93);
  p(c,106,103,142,79,214,134,119,134);
  p(dark,116,112,158,95,205,134,126,134);p(gold,131,114,162,99,168,104,133,120);
  p(navy,45,43,65,34,105,58,84,73);
  for(let i=0;i<4;i++){
   b(dark,81+i*5,81+i*4,5,3);b(ice,81+i*5,80+i*4,4,1)
  }
  if(skin){
   // Four silhouettes: swept horns, animal ears, orbiting stars, cut crystals.
   const crest=mods.scope===false?79:48;
   if(motif===0){
    for(let i=0;i<4;i++){
     const x=18+i*9,y=27-i*2;
     p(navy,x-3,y,x+3,y-15,x+11,y-21,x+8,y+2);
     p(gold,x,y,x+3,y-12,x+9,y-17,x+6,y+1);
     b(cream,x+3,y-9,2,5)
    }
   }else if(motif===1){
    for(const dir of [-1,1]){
     const x=86+dir*13,y=crest-15;
     p(navy,x-dir*13,y,x+dir*6,y-19,x+dir*10,y+9);
     p(c,x-dir*9,y,x+dir*5,y-14,x+dir*7,y+8);
     p(cream,x-dir*5,y,x+dir*4,y-8,x+dir*4,y+3)
    }
   }else if(motif===2){
    for(let i=0;i<5;i++)s(28+18*i,15+(i%2)*6,3+i%3,i%2?ice:gold);
    for(let i=0;i<16;i++)b(i%3?ice:cream,112+(i*17)%43,88+(i*13)%37,2,2)
   }else{
    for(let i=0;i<3;i++){
     const x=102+i*10,y=57+i*6;
     p(navy,x-6,y,x+2,y-22,x+11,y-11,x+5,y+4);
     p(ice,x-4,y,x+2,y-18,x+8,y-10,x+4,y+2);
     p(cream,x-3,y,x+2,y-18,x+2,y-6)
    }
   }
  }
  if(mods.scope!==false){
   d(navy,55,31,14,16);p(navy,57,15,92,28,81,67,46,45);
   p(steel,47,23,56,17,86,29,71,35);p(ice,52,21,56,19,83,29,77,30);
   p(gold,47,25,51,28,50,42,57,50,50,46,45,39);
   d(navy,84,49,22);d(steel,84,48,20);d(gold,84,49,18);d(navy,84,49,16);
   d(skin?dark:'#126bb0',84,49,13);d(skin?c:'#19bbdc',83,46,11);d(skin?ice:'#73fcff',80,43,7);
   b(cream,77,39,6,3);b(cream,75,42,3,3);s(88,51,5,'#ff3b48');d(cream,88,51,1);
   for(let i=0;i<3;i++)b(cream,68+i*4,31-i*2,3,2)
  }
  if(mods.laser!==false){b(navy,52,59,14,7);b('#ff305f',54,60,9,3);b(cream,54,60,5,1)}
  d(navy,116,91,16);d(gold,116,91,13);d('#b23533',116,92,10);s(116,91,9,'#fff59d');s(114,88,3);
  if(skin){
   d(steel,116,91,11);
   if(motif===0)p(ice,107,95,117,81,116,90,124,88,113,101,116,94);
   if(motif===1){
    for(const x of [110,116,122])d(cream,x,x===116?85:88,2);
    d(cream,116,94,5,4)
   }
   if(motif===2){d(gold,116,91,8);d(steel,119,88,7);s(120,89,4,ice)}
   if(motif===3){p(ice,107,90,116,82,125,90,116,101);p(cream,107,90,116,82,116,91)}
  }
  if(mods.charm!==false){
   b(navy,84,98,2,17);b(gold,85,99,1,16);
   d(gold,85,115,4);p(navy,76,122,85,114,94,122,85,134);
   p('#319fe7',78,122,85,117,92,122,85,131);p(ice,78,122,85,117,86,128);s(84,121,3)
  }
 })
}
export function flashSprite(){
 return sprite(65,65,(b,d,p,s)=>{
  s(32,32,32,'#ff8330');s(32,32,24,'#ffe035');s(32,32,14);
  for(let i=0;i<5;i++)s(8+i*12,[20,49,13,55,18][i],3,'#fff9ab')
 })
}

export function energySprite(enemy){
 return sprite(49,49,(b,d,p,s)=>{
  const edge=enemy?'#ff3046':'#0c64ff',mid=enemy?'#ffae32':'#1effff';
  d(edge+'33',24,24,24);d(edge+'66',24,24,19);
  d(edge,24,24,15);d(mid,24,24,13);d(cream,24,24,9);
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4;
   s(Math.round(24+18*Math.cos(t)),Math.round(24+18*Math.sin(t)),i%2?2:5,mid)
  }
  s(24,24,19,'#ffffff');b('#fff',19,19,10,10)
 })
}
