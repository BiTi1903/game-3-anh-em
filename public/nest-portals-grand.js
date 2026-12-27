// The three grand Tele effects: a phoenix, two dragons under the moon and a gate
// to the stars. Units are those of nest-portals.js: 200 for the circle on the
// ground, the feet at (0,0), everything even on its left and right.
// Fine drawing is baked once into small pictures, so a frame only places them.
const tau=Math.PI*2,pi=Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const step=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)},out=k=>1-(1-clamp(k))**3;
// A steady number from 0 to 1 for each spark.
const chance=n=>{const q=Math.sin(n*127.1+11.7)*43758.5453;return q-Math.floor(q)};
// long: how many milliseconds · leave: how much of it plays before the player is gone
export const grand={phoenix:{long:4200,leave:1900},dragons:{long:4800,leave:2350},astral:{long:4600,leave:2150}};

const baked=new Map();
function bake(name,w,h,draw){
 let el=baked.get(name);if(el)return el;
 el=document.createElement('canvas');el.width=w;el.height=h;
 const c=el.getContext('2d');c.lineCap=c.lineJoin='round';draw(c,w,h);baked.set(name,el);return el
}
const glowOf=color=>bake('glow'+color,96,96,c=>{
 const g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,color+'ff');g.addColorStop(.18,color+'b0');g.addColorStop(.45,color+'42');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(0,0,96,96)
});
// A star with four long rays, as a lens draws it.
const flareOf=color=>bake('flare'+color,128,128,c=>{
 c.drawImage(glowOf(color),34,34,60,60);c.translate(64,64);
 for(const [r,w] of [[62,3.2],[30,2.6]]){
  c.beginPath();for(let i=0;i<8;i++){const a=i*tau/8+(r<40?pi/4:0),d=i%2?w:r;c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}
  c.closePath();c.fillStyle=r<40?color+'b0':'#ffffff';c.fill()
 }
});
function star(c,x,y,r,color='#ffffff'){c.drawImage(flareOf(color),x-r,y-r,r*2,r*2)}
function glow(c,x,y,rx,color,ry=rx){c.drawImage(glowOf(color),x-rx,y-ry,rx*2,ry*2)}

// ---- The circle on the ground ------------------------------------------------
// Two layers: a band of signs that may turn, because it looks the same all around,
// and a star that stands still, because a turning one looks crooked from the side.
const bandOf=(key,base,high)=>bake('band'+key,640,640,c=>{
 c.translate(320,320);c.shadowColor=base;c.shadowBlur=9;
 const ring=(r,w,color)=>{c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
 ring(306,3,high);ring(294,7,base);ring(288,2,'#ffffff');ring(246,2.4,high);ring(238,1.2,base);
 for(let i=0;i<96;i++){c.save();c.rotate(i*tau/96);c.fillStyle=i%8?base:'#fff';c.fillRect(-1,-(i%8?284:285),2,i%8?6:12);c.restore()}
 for(let i=0;i<24;i++){
  c.save();c.rotate(i*tau/24);c.translate(0,-262);c.strokeStyle=i%3?high:'#fff';c.lineWidth=2.6;c.beginPath();
  // Signs of a few strokes, each one even in itself.
  const k=i%6;
  if(k===0){c.moveTo(0,-9);c.lineTo(7,0);c.lineTo(0,9);c.lineTo(-7,0);c.closePath()}
  else if(k===1){c.moveTo(-7,9);c.lineTo(0,-9);c.lineTo(7,9);c.moveTo(-4,2);c.lineTo(4,2)}
  else if(k===2){c.arc(0,0,7,0,tau);c.moveTo(0,-10);c.lineTo(0,10)}
  else if(k===3){c.moveTo(-7,-9);c.lineTo(7,-9);c.moveTo(0,-9);c.lineTo(0,9);c.moveTo(-6,2);c.lineTo(0,9);c.lineTo(6,2)}
  else if(k===4){c.arc(0,-3,6,pi,tau);c.moveTo(-6,-3);c.lineTo(-6,9);c.moveTo(6,-3);c.lineTo(6,9)}
  else{c.moveTo(-8,0);c.lineTo(8,0);c.moveTo(-5,-7);c.lineTo(5,-7);c.moveTo(-5,7);c.lineTo(5,7)}
  c.stroke();c.restore()
 }
});
const heartOf=(key,base,high,points)=>bake('heart'+key,640,640,c=>{
 c.translate(320,320);c.shadowColor=base;c.shadowBlur=8;
 // Two woven stars with as many points, and a flower of light in the middle.
 for(const [r,w,color,skip] of [[232,2.6,high,points/2-1],[232,1.5,'#ffffff',points/2-2],[150,2,base,points/2-1]]){
  if(skip<1)continue;
  for(let i=0;i<points;i++){
   const a=i*tau/points-pi/2,b=a+skip*tau/points;
   c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));c.lineTo(r*Math.cos(b),r*Math.sin(b));c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
 }
 for(const [r,w,color] of [[150,3,high],[92,2,'#ffffff'],[84,5,base]]){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 for(let i=0;i<points*2;i++){
  c.save();c.rotate(i*tau/points/2);const long=i%2?52:78;
  const g=c.createLinearGradient(0,-long,0,0);g.addColorStop(0,'#ffffff');g.addColorStop(.5,high+'c0');g.addColorStop(1,base+'20');
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-13,-long*.5,0,-long);c.quadraticCurveTo(13,-long*.5,0,0);c.fillStyle=g;c.fill();c.restore()
 }
 for(let i=0;i<points;i++){const a=i*tau/points-pi/2;c.drawImage(flareOf(high),232*Math.cos(a)-24,232*Math.sin(a)-24,48,48)}
});

// ---- What the three have in common -------------------------------------------
function tools(c,t,{tilt,reach,left,right,low,own,hero}){
 const alpha=(a,draw)=>{if(a<=.004)return;c.save();c.globalAlpha*=Math.min(1,a);draw();c.restore()};
 const add=draw=>{c.save();c.globalCompositeOperation='lighter';draw();c.restore()};
 // Night falls around the player, so that the light has something to shine in.
 // It leaves the player in sight. Around somebody else only their own corner darkens.
 function night(a,near,far){
  alpha(a,()=>{
   const r=own?Math.max(300,Math.hypot(Math.max(left,right),reach)*.86):300,g=c.createRadialGradient(0,-52,0,0,-52,r),at=d=>Math.min(.4,d/r);
   g.addColorStop(0,near+'1c');g.addColorStop(at(34),near+'30');
   if(own){g.addColorStop(at(92),near+'a6');g.addColorStop(.46,near+'c4');g.addColorStop(1,far+'f2')}
   else{g.addColorStop(at(92),near+'98');g.addColorStop(.55,near+'7c');g.addColorStop(1,far+'00')}
   c.fillStyle=g;c.fillRect(-left,-reach,left+right,reach+low)
  })
 }
 function ground(key,base,high,points,open,turn){
  if(open<=0)return;
  const r=96*open;
  c.save();c.scale(1,tilt);add(()=>glow(c,0,0,r*1.55,base));
  c.drawImage(heartOf(key,base,high,points),-r,-r,r*2,r*2);
  c.save();c.rotate(turn);c.drawImage(bandOf(key,base,high),-r,-r,r*2,r*2);c.restore();c.restore()
 }
 function shock(k,color,wide=330){
  if(k<=0||k>=1)return;
  add(()=>{for(const [d,w] of [[0,15],[.1,7],[.2,3]]){
   const q=out(k-d);if(k<=d)continue;
   const r=mix(50,wide,q);c.globalAlpha*=1-k;c.beginPath();c.ellipse(0,0,r,r*tilt,0,0,tau);c.lineWidth=w*(1-q)+.8;c.strokeStyle=d?'#ffffff':color;c.stroke()
  }})
 }
 function shaft(w,color,core,from,a){
  alpha(a,()=>add(()=>{
   const g=c.createLinearGradient(-w,0,w,0);for(const [p,q] of [[0,color+'00'],[.25,color+'3c'],[.42,core+'96'],[.5,'#ffffffe6'],[.58,core+'96'],[.75,color+'3c'],[1,color+'00']])g.addColorStop(p,q);
   c.fillStyle=g;c.beginPath();c.moveTo(-w,-reach);c.lineTo(-w,from);c.ellipse(0,from,w,w*tilt,0,pi,0,true);c.lineTo(w,-reach);c.fill()
  }))
 }
 // Sparks that climb or fall in a tube around the player.
 function sparks(n,{colors,wide=120,high=250,fall=false,speed=1,size=6}){
  add(()=>{for(let i=0;i<n;i++){
   const f=(t*speed*(1.1+chance(i))+chance(i+90))%1,side=i%2?-1:1,x=side*(10+chance(i+30)*wide)+Math.sin(t*9+i)*5;
   const y=-(fall?1-f:f)*high*(.5+chance(i+60)*.5),r=size*(.45+chance(i+7))*Math.sin(f*pi);
   if(i%3)glow(c,x,y,r*.8,colors[i%colors.length]);else star(c,x,y,r*1.5,colors[i%colors.length])
  }})
 }
 // The picture lies over the home, so what should be behind the player is opened
 // where they stand. What is drawn after this passes in front of them.
 function reveal(){
  if(!hero)return;
  const h=108*Math.sqrt(1-tilt*tilt)+16;c.save();c.globalCompositeOperation='destination-out';c.translate(0,-h*.46);c.scale(1,(h*.5+14)/40);
  const g=c.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'#000000e0');g.addColorStop(.62,'#000000d0');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(-40,-40,80,80);c.restore()
 }
 return {alpha,add,night,ground,shock,shaft,sparks,reveal}
}

// ---- Phượng Hoàng Lửa --------------------------------------------------------
const plumes={
 long:['#5a0c2c','#d81f2a','#ff7a1e','#ffd35c'],mid:['#8f1526','#f2501f','#ffa52c','#ffe98c'],short:['#d4471b','#ff9226','#ffd050','#fff8cf']
};
// One feather, its foot at the bottom in the middle.
const featherOf=kind=>bake('feather'+kind,72,256,(c,w,h)=>{
 const [deep,base,warm,tip]=plumes[kind],vane=()=>{c.beginPath();c.moveTo(36,h-2);c.bezierCurveTo(12,h*.76,4,h*.32,36,4);c.bezierCurveTo(68,h*.32,60,h*.76,36,h-2);c.closePath()};
 const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,deep);g.addColorStop(.34,base);g.addColorStop(.7,warm);g.addColorStop(1,tip);
 vane();c.fillStyle=g;c.fill();c.save();c.clip();
 for(let i=0;i<34;i++)for(const s of [-1,1]){const y=h-6-i*7.4;c.beginPath();c.moveTo(36,y);c.quadraticCurveTo(36+s*17,y-9,36+s*36,y-31);c.lineWidth=i%3?1:1.8;c.strokeStyle=i%3?tip+'50':deep+'66';c.stroke()}
 const e=c.createLinearGradient(0,0,w,0);e.addColorStop(0,tip+'d0');e.addColorStop(.24,tip+'00');e.addColorStop(.76,tip+'00');e.addColorStop(1,tip+'d0');c.fillStyle=e;c.fillRect(0,0,w,h);
 c.restore();vane();c.lineWidth=1.4;c.strokeStyle=tip+'c0';c.stroke();
 c.beginPath();c.moveTo(36,h-2);c.lineTo(36,14);c.lineWidth=2.4;c.strokeStyle='#fff6d2';c.stroke()
});
// The long tail feather ends in an eye, as a peacock's does.
const eyeOf=()=>bake('eye',96,120,c=>{
 const drop=(k,fill)=>{c.save();c.translate(48,66);c.scale(k,k);c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(20,-34,42,-14,42,10);c.arc(0,10,42,0,pi);c.bezierCurveTo(-42,-14,-20,-34,0,-62);c.fillStyle=fill;c.fill();c.restore()};
 drop(1,'#c51f2b');drop(.86,'#ff8a24');drop(.66,'#ffe07a');drop(.46,'#b3164a');drop(.27,'#5cf2ff');drop(.12,'#ffffff')
});
const tongueOf=()=>bake('tongue',64,128,c=>{
 for(const [k,color] of [[1,'#e2321c'],[.74,'#ff8b22'],[.48,'#ffe06a'],[.24,'#ffffff']]){
  c.save();c.translate(32,124);c.scale(k,k);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-34,-8,-26,-48,-8,-68);c.quadraticCurveTo(-6,-92,0,-118);c.quadraticCurveTo(6,-92,8,-68);c.bezierCurveTo(26,-48,34,-8,0,0);
  c.globalAlpha=.78;c.fillStyle=color;c.fill();c.restore()
 }
});
const sunOf=()=>bake('sun',512,512,c=>{
 c.translate(256,256);
 for(let i=0;i<48;i++){
  c.save();c.rotate(i*tau/48);const r=i%4===0?250:i%2?168:206,g=c.createLinearGradient(0,-100,0,-r);g.addColorStop(0,'#ffe28ac8');g.addColorStop(1,'#ff5a1e00');
  c.beginPath();c.moveTo(-(i%4?3:6),-98);c.lineTo(0,-r);c.lineTo(i%4?3:6,-98);c.fillStyle=g;c.fill();c.restore()
 }
 for(const [r,w,color] of [[104,2,'#ffd76a'],[96,5,'#ff9430'],[88,1.5,'#fff4c4']]){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
});
function wing(c,open,flap){
 // The bone runs from the shoulder over the wrist to the tip.
 const bone=k=>{const b=2*k*(1-k),d=k*k;return [b*50+d*104,b*(-66)+d*(-40)]};
 const row=(kind,n,from,to,long,wide,lag)=>{
  const art=featherOf(kind);
  for(let i=0;i<n;i++){
   const k=mix(from,to,i/(n-1)),[x,y]=bone(k),spread=mix(3.02,1.02,k**.82),a=mix(2.9,spread,open)+flap*lag*(.25+k);
   const l=long*(.68+.46*Math.sin(clamp(k*.9+.1)*pi*.62)),w=wide*(1+.12*k);
   c.save();c.translate(x*mix(.5,1,open),y);c.rotate(a);c.drawImage(art,-w/2,-l,w,l+3);c.restore()
  }
 };
 row('long',13,.1,1,102,25,1);row('mid',12,.06,.96,66,21,.75);row('short',11,.02,.92,37,16,.45);
 // Down along the bone itself.
 c.beginPath();for(let i=0;i<=12;i++){const [x,y]=bone(i/12);c.lineTo(x*mix(.5,1,open),y)}
 c.lineWidth=7;c.strokeStyle='#ffb53a';c.stroke();c.lineWidth=2.6;c.strokeStyle='#fff3c0';c.stroke()
}
function bird(c,{t,open,flap}){
 // Tail: two long plumes on each side sweep around the player, short ones between.
 for(const side of [-1,1])for(const [j,end,wide,long] of [[0,40,30,152],[1,78,58,132],[2,16,12,118]]){
  const at=k=>[side*(4+wide*Math.sin(k*pi*.72)*1.1+(end-wide*.85)*k*k+Math.sin(k*5-t*13+j)*4*k),22+long*k-18*Math.sin(k*pi)*(j===1)];
  for(const [w,color] of [[7,'#c5202a'],[4.4,'#ff8a26'],[1.6,'#fff0b0']]){
   c.beginPath();c.moveTo(0,18);for(let i=1;i<=16;i++)c.lineTo(...at(i/16));c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  const art=featherOf('short');
  for(let i=3;i<13;i++){const k=i/14,[x,y]=at(k),[a,b]=at(k+.04),turn=Math.atan2(a-x,y-b);for(const s of [-1,1]){c.save();c.translate(x,y);c.rotate(turn+s*.62);c.drawImage(art,-3,-15,6,16);c.restore()}}
  const [x,y]=at(1),[a,b]=at(.94);c.save();c.translate(x,y);c.rotate(Math.atan2(x-a,b-y)+pi);c.drawImage(eyeOf(),-10,-19,20,27);c.restore()
 }
 for(const side of [-1,1]){c.save();c.scale(side,1);c.translate(7,-14);wing(c,open,flap);c.restore()}
 // Breast, neck and head look straight at the player.
 const g=c.createLinearGradient(0,-52,0,34);g.addColorStop(0,'#fff0a8');g.addColorStop(.45,'#ffa52e');g.addColorStop(1,'#c21f2a');
 c.beginPath();c.moveTo(0,-52);c.bezierCurveTo(9,-40,8,-30,17,-14);c.bezierCurveTo(25,8,9,30,0,38);c.bezierCurveTo(-9,30,-25,8,-17,-14);c.bezierCurveTo(-8,-30,-9,-40,0,-52);c.fillStyle=g;c.fill();
 const scale=featherOf('short');
 for(let r=0;r<6;r++)for(let i=0;i<=r%2+3;i++){const n=r%2+3,x=(i/n-.5)*(20-Math.abs(r-2)*3.4),y=20-r*8;c.save();c.translate(x,y);c.rotate(pi+x*-.02);c.drawImage(scale,-4,-13,8,14);c.restore()}
 for(let i=-3;i<=3;i++){const l=30-Math.abs(i)*4;c.save();c.translate(i*1.6,-55);c.rotate(i*.27+Math.sin(t*16+i)*.03*i);c.drawImage(featherOf(i%2?'mid':'long'),-4.5,-l,9,l);c.restore()}
 c.beginPath();c.ellipse(0,-50,9,10.5,0,0,tau);c.fillStyle='#ffc046';c.fill();c.lineWidth=1.2;c.strokeStyle='#fff3bd';c.stroke();
 for(const s of [-1,1]){
  c.beginPath();c.moveTo(s*1.8,-49);c.quadraticCurveTo(s*5,-55.5,s*8.6,-55);c.quadraticCurveTo(s*7,-48.6,s*1.8,-49);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(s*5,-52,1.4,0,tau);c.fillStyle='#8e1030';c.fill();
 }
 c.beginPath();c.moveTo(-3.6,-48);c.quadraticCurveTo(0,-51.5,3.6,-48);c.quadraticCurveTo(2,-41,0,-37.5);c.quadraticCurveTo(-2,-41,-3.6,-48);c.fillStyle='#fff2b8';c.fill();c.lineWidth=.8;c.strokeStyle='#c2571b';c.stroke()
}
function phoenix(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal}=tools(c,t,view),{tilt,reach,fit,tall}=view;
 const dive=step(.03,.24,t),land=clamp((t-.23)*5),wide=out((t-.2)*4.2),gone=step(.74,.96,t),lift=step(.5,.95,t);
 night(step(0,.12,t)*(1-step(.78,1,t)),'#3a0d2c','#12041c');
 const flames=(front,a)=>alpha(a,()=>add(()=>{for(let i=0;i<30;i++){
  const q=i*tau/30,z=Math.sin(q);if(z>0!==front)continue;
  const l=(30+22*chance(i))*(.7+.3*Math.sin(t*46+i*2.4))*land*(1-gone*.7),w=l*.42;c.drawImage(tongueOf(),Math.cos(q)*94-w/2,z*94*tilt-l,w,l+3)
 }}));
 ground('phoenix','#ff5a22','#ffd35a',8,out((t-.15)*5),t*1.5);flames(false,.9);
 shaft(58,'#ff5a1e','#ffc84a',0,step(.17,.25,t)*(1-step(.3,.62,t)));
 const h=mix(-reach-150,-190*tall,dive)-lift*26*tall+Math.sin(t*24)*2.4*wide;
 add(()=>{
  // A comet's trail while it falls, the sun behind it once it is there.
  if(t<.3)for(let i=0;i<16;i++)glow(c,Math.sin(i*2+t*40)*5,h-i*17,(46-i*2.3)*(1-land*.8),i%2?'#ff8a2a':'#ffd86a');
  alpha(wide*(1-gone),()=>{glow(c,0,h,178*fit,'#ff5a1e');glow(c,0,h,96*fit,'#ffc04a');c.save();c.translate(0,h-6);c.rotate(t*.9);const r=178*fit*(.86+.14*wide);c.drawImage(sunOf(),-r,-r,r*2,r*2);c.restore()})
 });
 reveal();
 alpha(step(.02,.08,t)*(1-gone),()=>{
  c.save();c.translate(0,h);const k=fit*mix(.62,1,wide)*(1+gone*.35);c.scale(k,k);
  bird(c,{t,open:mix(.12,1,wide),flap:Math.sin(t*24)*.13*wide-.5*(1-wide)*dive});c.restore()
 });
 add(()=>{for(const s of [-1,1])for(let i=0;i<9;i++){const k=i/8;glow(c,s*fit*(20+k*150)*mix(.3,1,wide),h+(-70+k*60+Math.sin(t*30+i*2)*7)*fit,(10+7*chance(i))*wide*(1-gone),i%2?'#ffb040':'#ff6a24')}});
 flames(true,1);shock((t-.23)*3.1,'#ffb03a');shock((t-.36)*3,'#ff5a2a',250);
 alpha((1-Math.abs(t-.25)/.05)*.8,()=>add(()=>glow(c,0,-60,250,'#fff0c0')));
 sparks(46,{colors:['#ffb23c','#ff6a2a','#ffe894'],wide:140*fit,high:Math.min(reach,330),speed:1.3,size:7});
 // Feathers of fire drift down on both sides, and at the end the bird is embers.
 for(let i=0;i<14;i++){const f=clamp((t-.3-.02*(i>>1))/.62);if(!f||f===1)continue;const s=i%2?-1:1,x=s*(26+chance(i>>1)*115+Math.sin(f*9+i)*9)*fit,y=mix(h-30,-4,f);c.save();c.globalAlpha*=Math.sin(f*pi);c.translate(x,y);c.rotate(s*(1.9+Math.sin(f*11+(i>>1))*.6));c.drawImage(featherOf(i%4<2?'mid':'short'),-5,-17,10,34);c.restore()}
 if(gone)add(()=>{for(let i=0;i<60;i++){const s=i%2?-1:1,q=out(gone),x=s*(chance(i)*150+q*50)*fit,y=h+(chance(i+40)-.55)*120*fit-q*90;glow(c,x,y,7*(1-gone)*(.6+chance(i+9)),i%3?'#ff8a2c':'#ffe08a')}})
}

// ---- Song Long Chầu Nguyệt ---------------------------------------------------
const hides=[
 {deep:'#08345c',base:'#1493c4',high:'#6ff5ff',pale:'#e6ffff',mane:'#3f6bff',glow:'#25c8ff'},
 {deep:'#5a1250',base:'#c93ba8',high:'#ffb45e',pale:'#fff3cc',mane:'#ffcf4a',glow:'#ff5fd0'}
];
// A head from the side, looking to the right. The throat is at (0,0).
const headOf=n=>bake('head'+n,448,384,c=>{
 const q=hides[n];c.scale(4,4);c.translate(56,52);
 const shape=(points,fill,line=q.pale,w=1)=>{c.beginPath();points.forEach((p,i)=>{if(!i)c.moveTo(...p);else if(p.length===2)c.lineTo(...p);else c.quadraticCurveTo(...p)});c.closePath();c.fillStyle=fill;c.fill();if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke()}};
 const fade=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g};
 // Mane: flames that blow back from the cheek, long ones behind.
 for(const [x,y,a,l,w] of [[-4,-13,-2.62,40,11],[-7,-8,-2.86,47,12],[-9,-2,3.08,50,12],[-9,5,2.8,44,12],[-6,10,2.7,34,10],[1,12,2.5,24,8],[-3,-10,-2.8,28,8],[-6,0,3.02,32,9],[-5,7,2.66,27,8]]){
  c.save();c.translate(x,y);c.rotate(a);shape([[0,-w/2],[l*.55,-w*.95,l,w*.12],[l*.5,w*.35,0,w/2]],fade(0,0,l,0,q.base,q.mane,q.pale),q.pale,.6);c.restore()
 }
 // Two horns with a branch each.
 for(const [x,y,k] of [[3,-14,.84],[-2,-13,1]]){
  c.save();c.translate(x,y);c.scale(k,k);
  shape([[-3,3],[-10,-14,-34,-22],[-40,-24,-45,-33],[-34,-31,-26,-26],[-8,-22,4,0]],fade(0,0,-42,-30,'#9b6a2a','#ffe08a','#ffffff'),'#fff6d0',.7);
  shape([[-17,-17],[-17,-28,-26,-37],[-12,-32,-9,-15]],fade(-14,-16,-24,-36,'#d8a23f','#fff6cf'),'#fff6d0',.6);c.restore()
 }
 // Lower jaw, tongue, then the skull over it.
 shape([[-7,6],[8,15,28,13.5],[33,12,34,7.5],[30,9.5,25,9],[12,9,2,3]],fade(0,4,6,16,q.base,q.deep),q.high,.9);
 shape([[4,6.5],[16,10,27,6.6],[31,5,34,6.5],[28,10,16,10.4]],'#ff5a78','#ffc0c8',.5);
 shape([[-13,-3],[-12,-15,0,-17],[7,-18.5,12,-12.5],[20,-9.5,27,-12],[34,-14.5,37.5,-8.5],[40,-3,35,-.6],[27,1.6,18,1.4],[9,1.6,3,5.4],[-4,13,-11,9]],fade(6,-18,2,9,q.pale,q.high,q.base,q.deep),q.pale,1.1);
 // Fangs above and below.
 for(const [x,l] of [[33,7.5],[28,4.6],[23.5,4],[19,3.6]])shape([[x-1.8,.2],[x+1.7,-.2],[x-.4,l]],'#ffffff','#d8e8ff',.3);
 for(const x of [30,24.5])shape([[x-1.5,9.6],[x+1.3,9.6],[x+.3,5]],'#ffffff','#d8e8ff',.3);
 // Scales on the cheek, a nostril, the brow and an eye that shines.
 c.lineWidth=.8;c.strokeStyle=q.pale+'a8';for(const [x,y] of [[-7,-4],[-2,-1],[-7,2],[-3,5],[3,-3],[-8,7],[9,-5],[14,-5]]){c.beginPath();c.arc(x,y,3.2,-1.1,1.6);c.stroke()}
 c.beginPath();c.ellipse(33.5,-8.4,1.9,1.2,-.5,0,tau);c.fillStyle=q.deep;c.fill();
 shape([[1,-9],[6,-15.5,14.5,-10.6],[9,-6.4,1,-9]],q.deep,q.pale,.5);
 c.drawImage(glowOf('#fff2a0'),1.5,-16.5,13,13);shape([[3.4,-9.6],[7.6,-13.4,12.8,-10.6],[8.4,-7.6,3.4,-9.6]],'#fffbd0','#ffd24a',.5);c.beginPath();c.ellipse(8.4,-10.4,.8,2,0,0,tau);c.fillStyle='#4a1020';c.fill();
 shape([[-3,-13],[5,-21,16,-12],[8,-14.6,-3,-13]],fade(0,-19,0,-12,q.pale,q.mane),q.pale,.5);
 // Beard.
 for(const [x,a,l] of [[8,2.1,17],[14,1.9,14],[20,1.75,11]]){c.save();c.translate(x,12.5);c.rotate(a);shape([[0,-2.6],[l*.5,-3.4,l,.6],[l*.5,2,0,2.6]],fade(0,0,l,0,q.mane,q.pale),q.pale,.4);c.restore()}
});
const moonOf=()=>bake('moon',320,320,c=>{
 c.translate(160,160);const g=c.createRadialGradient(-34,-40,10,0,0,112);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#fff4cf');g.addColorStop(1,'#e8c98a');
 c.shadowColor='#fff0b8';c.shadowBlur=40;c.beginPath();c.arc(0,0,108,0,tau);c.fillStyle=g;c.fill();c.shadowBlur=0;c.save();c.clip();
 for(const [x,y,r] of [[-42,-22,26],[30,-48,17],[44,18,30],[-20,44,20],[-66,30,13],[8,2,11],[4,78,16],[72,-30,10]]){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle='#d9b67c55';c.fill();c.beginPath();c.arc(x+2,y+2,r*.86,0,tau);c.fillStyle='#fff3d066';c.fill()}
 c.restore();c.beginPath();c.arc(0,0,122,0,tau);c.lineWidth=1.6;c.strokeStyle='#fff3cc90';c.stroke()
});
// The road of a dragon: up in rings around the player, then in towards the moon.
// n turns it half around, so that the two never touch. z is towards the viewer.
function road(k,n,{tilt,fit,tall}){
 const sign=n?-1:1,up=clamp(k),over=Math.max(0,k-1),a=(1-k)*tau*1.75,r=mix(108,84,up**1.6)*(1-.72*clamp(over));
 return {x:Math.cos(a)*r*sign*fit,y:(-8-176*up**1.1-215*over)*tall+Math.sin(a)*r*sign*mix(tilt*.6,.17,up),z:Math.sin(a)*r*sign}
}
function serpent(c,n,head,view,t,front){
 const q=hides[n],{fit}=view,count=96,list=[];
 for(let i=0;i<=count;i++){const s=i/count,k=head-1.04*(1-s);if(k<0)continue;const p=road(k,n,view);p.s=s;p.y+=Math.sin(s*19-t*30)*1.6;list.push(p)}
 if(list.length<3)return;
 // Half the width: thin at the tail, full in the middle, slimmer at the neck. The back is up.
 list.forEach((p,i)=>{
  const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,side=dx>0?1:-1;
  p.w=fit*8.8*Math.min(1,p.s*2.4)**.8*(1-.26*step(.82,1,p.s));p.dx=dx/d;p.dy=dy/d;p.nx=dy/d*side;p.ny=-dx/d*side;p.side=side
 });
 // Behind the player it fades where they stand.
 const tint=(color,a=1)=>{
  if(front)return color+Math.round(a*255).toString(16).padStart(2,'0');
  const g=c.createLinearGradient(-60,0,60,0);for(const [x,k] of [[0,.9],[.14,.86],[.36,.16],[.64,.16],[.86,.86],[1,.9]])g.addColorStop(x,color+Math.round(a*k*255).toString(16).padStart(2,'0'));return g
 };
 const deep=tint(q.deep),base=tint(q.base),high=tint(q.high),pale=tint(q.pale),soft=tint(q.pale,.62),mane=tint(q.mane),white=tint('#ffffff',.9);
 const runs=[];let run=null;
 list.forEach((p,i)=>{const here=p.z>=0===front;if(here){if(!run){run=i?[list[i-1]]:[];runs.push(run)}run.push(p)}else if(run){run.push(p);run=null}});
 for(const line of runs){
  // A ribbon between two heights over the middle of the body, from -1 (belly) to 1 (back).
  const ribbon=(low,up,fill)=>{c.beginPath();for(const p of line)c.lineTo(p.x+p.nx*p.w*up,p.y+p.ny*p.w*up);for(const p of [...line].reverse())c.lineTo(p.x+p.nx*p.w*low,p.y+p.ny*p.w*low);c.closePath();c.fillStyle=fill;c.fill()};
  // Flames along the back lean towards the tail.
  for(let i=2;i<line.length;i+=2){
   const a=line[i-2],b=line[i],l=b.w*(i%4?1.05:1.5);if(b.w<2||Math.abs(b.dx)<.4)continue;
   const x=a.x-b.dx*l*.9+a.nx*(a.w+l),y=a.y-b.dy*l*.9+a.ny*(a.w+l);
   c.beginPath();c.moveTo(a.x+a.nx*a.w*.7,a.y+a.ny*a.w*.7);c.quadraticCurveTo(a.x+a.nx*(a.w+l*.45),a.y+a.ny*(a.w+l*.45),x,y);c.quadraticCurveTo(b.x+b.nx*(b.w+l*.5),b.y+b.ny*(b.w+l*.5),b.x+b.nx*b.w*.7,b.y+b.ny*b.w*.7);c.closePath();c.fillStyle=mane;c.fill();c.lineWidth=.7;c.strokeStyle=pale;c.stroke()
  }
  // Round where the body turns to go behind.
  for(const p of [line[1],line.at(-2)])if(p){c.beginPath();c.arc(p.x,p.y,p.w*1.08,0,tau);c.fillStyle=base;c.fill()}
  ribbon(-1.12,1.12,deep);ribbon(-.98,.98,base);ribbon(-.98,-.5,pale);ribbon(.1,.62,high);
  c.lineWidth=.8;
  for(let i=1;i<line.length;i++){
   const p=line[i],w=p.w,turn=Math.atan2(p.dy,p.dx);if(w<3)continue;
   // Plates on the belly, and two rows of scales above them.
   c.beginPath();c.moveTo(p.x-p.nx*w*.5,p.y-p.ny*w*.5);c.lineTo(p.x-p.nx*w*.98,p.y-p.ny*w*.98);c.strokeStyle=base;c.stroke();
   for(const row of [.02,.5]){const m=i%2?0:.12;c.beginPath();c.arc(p.x+p.nx*w*(row+m),p.y+p.ny*w*(row+m),w*.36,turn-1.35,turn+1.35);c.strokeStyle=row>.2?white:soft;c.stroke()}
  }
  c.beginPath();for(const p of line)c.lineTo(p.x+p.nx*p.w*.84,p.y+p.ny*p.w*.84);c.lineWidth=1.3;c.strokeStyle=white;c.stroke()
 }
}
function dragons(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal}=tools(c,t,view),{reach,fit,tall}=view;
 const head=mix(-.05,1,1-(1-clamp((t-.06)/.44))**1.7)+step(.76,1,t)*1.05,moon=out((t-.05)*4)*(1-step(.86,1,t)),meet=step(.45,.54,t),gone=step(.82,.98,t),top=-268*tall;
 night(step(0,.12,t)*(1-step(.8,1,t)),'#141a56','#060722');
 add(()=>{for(let i=0;i<70;i++){const s=i%2?-1:1,x=s*chance(i)*Math.min(view.own?600:220,Math.max(view.left,view.right)),y=-chance(i+50)*reach;const r=(1.5+3.4*chance(i+9))*moon*(.6+.4*Math.sin(t*30+i));if(i%7)glow(c,x,y,r,'#cfe4ff');else star(c,x,y,r*3.2,'#bfe0ff')}});
 const r=(38+5*meet)*fit*moon;
 add(()=>{glow(c,0,top,r*5.2,'#6f7cff');glow(c,0,top,r*2.7,'#ffe9b0');alpha(meet*(1-gone),()=>{c.save();c.translate(0,top);for(let i=0;i<24;i++){c.rotate(tau/24);const l=r*(i%2?2.1:3)*(.92+.08*Math.sin(t*34+i%4));c.beginPath();c.moveTo(-1.8,-r*1.2);c.lineTo(0,-l);c.lineTo(1.8,-r*1.2);c.fillStyle='#fff0bca0';c.fill()}c.restore()})});
 ground('dragons','#4a7dff','#9ff6ff',12,out((t-.03)*5),-t*1.4);
 const both=front=>{for(const n of [0,1])alpha(1-gone,()=>serpent(c,n,head,view,t,front))};
 add(()=>{for(const n of [0,1])for(let i=0;i<=16;i++){const k=head-i*.062;if(k<0)continue;const p=road(k,n,view);glow(c,p.x,p.y,(30-i*.8)*fit*(1-gone),hides[n].glow)}});
 both(false);
 shaft(40,'#5a7dff','#c8f2ff',0,(meet*.42+.2*step(.1,.2,t))*(1-step(.78,.94,t)));
 if(r>1)c.drawImage(moonOf(),-r*1.48,top-r*1.48,r*2.96,r*2.96);
 reveal();both(true);
 for(const n of [0,1]){
  if(head<=.02)continue;
  const p=road(head,n,view),b=road(head-.03,n,view),sign=n?-1:1,dx=p.x-b.x,dy=p.y-b.y;
  // It looks where it swims, and at the moon in the end. Turning shows it from the front for a moment.
  const swim=clamp(dx/(Math.hypot(dx,dy)+.01)*1.7,-1,1),face=mix(swim,-sign,step(.84,.98,head)*(1-step(1.04,1.2,head))),k=Math.max(.34,Math.abs(face))*(face<0?-1:1),rise=-.42*step(.86,1,head)-.7*step(1,1.2,head)+clamp(dy/9,-.3,.3)*(1-step(.8,.95,head));
  alpha((1-gone)*(p.z<0&&head<.9?mix(.3,.9,step(16,46,Math.abs(p.x))):1),()=>{
   c.save();c.translate(p.x,p.y);const size=1.06*fit;c.scale(k*size,size);c.rotate(rise+Math.sin(t*22+n*2)*.04);
   // Whiskers wave in front of the nose.
   for(const s of [-1,1]){c.beginPath();c.moveTo(34,-7+s);c.bezierCurveTo(48,-20*s-6+Math.sin(t*26+s)*5,30,-32*s,6+Math.sin(t*20)*4,-34*s+Math.sin(t*24+s)*6);c.lineWidth=1.9;c.strokeStyle=hides[n].pale;c.stroke()}
   c.drawImage(headOf(n),-56,-52,112,96);c.restore()
  });
  add(()=>glow(c,p.x,p.y-6,34*fit*(1-gone),hides[n].glow))
 }
 shock((t-.07)*3,'#5fd8ff',240);shock((t-.49)*3.2,'#ffe9a8');shock((t-.56)*3.2,'#a58bff',260);
 alpha((1-Math.abs(t-.5)/.045)*.75,()=>add(()=>glow(c,0,top,230,'#fff6d6')));
 // Pearls of light fall from the moon onto the player.
 add(()=>{for(let i=0;i<26;i++){const f=((t-.5)*2.1+chance(i))%1;if(t<.5||f<0)continue;const s=i%2?-1:1;star(c,s*(6+chance(i+3)*74)*fit,mix(top,0,f),8*Math.sin(f*pi)*(1-gone),i%3?'#bfeaff':'#ffe9a8')}});
 sparks(34,{colors:['#7ae6ff','#ff9ae4','#fff2b8'],wide:120*fit,high:Math.min(reach,280),size:6})
}

// ---- Cổng Thần Vũ Trụ --------------------------------------------------------
const spiralOf=()=>bake('spiral',512,512,c=>{
 c.translate(256,256);c.globalCompositeOperation='lighter';
 const deep=c.createRadialGradient(0,0,0,0,0,250);deep.addColorStop(0,'#ffffff');deep.addColorStop(.05,'#ffd9f6');deep.addColorStop(.16,'#a45ae8');deep.addColorStop(.36,'#5a35b8');deep.addColorStop(.68,'#2a49c8b0');deep.addColorStop(1,'#0a0a4000');c.fillStyle=deep;c.fillRect(-256,-256,512,512);
 for(let arm=0;arm<4;arm++)for(let i=0;i<360;i++){
  const k=i/360,n=arm*1000+i,r=14+k*226,a=arm*tau/4+k*4.4+(chance(n)-.5)*.62*(1-k*.4),x=r*Math.cos(a),y=r*Math.sin(a),s=(1.4+chance(n+5)**4*9)*(1-k*.45);
  if(i%5===0&&i>60)c.drawImage(glowOf(i%2?'#ff7ae0':'#5fd0ff'),x-s*4,y-s*4,s*8,s*8);
  c.beginPath();c.arc(x,y,s*.42,0,tau);c.fillStyle=['#ffffff','#bfe4ff','#ffc6f4','#fff0b8'][n%4];c.fill()
 }
});
// The frame of the gate: gold wheels, with as many teeth and gems all around.
const wheelOf=big=>bake('wheel'+big,640,640,c=>{
 c.translate(320,320);const gold=c.createLinearGradient(0,-320,0,320);['#fffbe0','#ffd566','#b9742a','#ffe08c','#fff6cc'].forEach((k,i)=>gold.addColorStop(i/4,k));
 const ring=(r,w,color=gold)=>{c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
 c.shadowColor='#ffb84a';c.shadowBlur=10;
 if(big){
  ring(276,17);c.shadowBlur=0;ring(276,8,'#3a1f6e');ring(290,1.8,'#fff8d8');ring(262,1.8,'#fff8d8');ring(244,2.4);
  for(let i=0;i<48;i++){c.save();c.rotate(i*tau/48);c.fillStyle=i%4?'#ffd97a':'#9ff4ff';c.fillRect(-1.5,-279,3,6);c.restore()}
  for(let i=0;i<16;i++){
   c.save();c.rotate(i*tau/16);const l=i%4===0?38:i%2?14:24;
   c.beginPath();c.moveTo(-l*.26,-284);c.lineTo(0,-284-l);c.lineTo(l*.26,-284);c.closePath();c.fillStyle=gold;c.fill();c.lineWidth=1;c.strokeStyle='#fff9dd';c.stroke();
   if(i%4===0){c.beginPath();c.moveTo(0,-300);c.lineTo(7,-287);c.lineTo(0,-272);c.lineTo(-7,-287);c.closePath();c.fillStyle='#5ff0ff';c.fill();c.strokeStyle='#fff';c.stroke();c.beginPath();c.moveTo(0,-300);c.lineTo(7,-287);c.lineTo(0,-272);c.fillStyle='#ffffff80';c.fill()}
   c.restore()
  }
 }else{
  ring(296,5);ring(282,1.6,'#fff8d8');c.shadowBlur=0;
  for(let i=0;i<36;i++){c.save();c.rotate(i*tau/36);c.strokeStyle=i%3?'#ffd97a':'#ffffff';c.lineWidth=i%3?2:3.4;c.beginPath();c.moveTo(0,-292);c.lineTo(0,i%3?-300:-312);c.stroke();c.restore()}
  for(let i=0;i<12;i++){c.save();c.rotate(i*tau/12);c.translate(0,-296);c.beginPath();c.arc(0,0,7,0,tau);c.fillStyle=['#7af0ff','#ff9ae6','#fff0a0'][i%3];c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.restore()}
 }
});
const worlds=[
 ['#ffd9a0','#d8743c','#5a1f3c',1],['#a8f4ff','#2f8fe0','#142a78',0],['#ffc2f0','#b04ad8','#3a1468',0],['#fff2c0','#e8b04a','#6a3418',0],['#c8ffd8','#35b890','#0e3f58',1],['#ffffff','#9ab4e8','#38427c',0]
];
const worldOf=n=>bake('world'+n,160,128,c=>{
 const [light,base,deep,rings]=worlds[n];c.translate(80,64);
 const band=back=>{if(!rings)return;for(const [r,w,a] of [[62,5,'d0'],[70,2.4,'90'],[54,2.4,'a0']]){c.beginPath();c.ellipse(0,0,r,r*.24,0,back?pi:0,back?tau:pi);c.lineWidth=w;c.strokeStyle=light+a;c.stroke()}};
 band(true);const g=c.createRadialGradient(-12,-14,2,0,0,36);g.addColorStop(0,'#ffffff');g.addColorStop(.25,light);g.addColorStop(.62,base);g.addColorStop(1,deep);
 c.beginPath();c.arc(0,0,34,0,tau);c.fillStyle=g;c.fill();c.save();c.clip();for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,-24+i*12,38,2.4+i%2*2,0,0,tau);c.fillStyle=i%2?light+'50':deep+'48';c.fill()}c.restore();
 c.beginPath();c.arc(0,0,34,0,tau);c.lineWidth=1.4;c.strokeStyle=light+'c0';c.stroke();band(false)
});
function astral(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal}=tools(c,t,view),{tilt,reach,left,right,fit,own}=view,tall=clamp((reach-10)/336,.5,1);
 const open=out((t-.12)*3.6),close=step(.8,.95,t),wide=open*(1-close),y=-206*tall,R=98*Math.min(fit,tall)*(.06+.94*wide),side=Math.max(left,right);
 night(step(0,.12,t)*(1-step(.82,1,t)),'#1d0f52','#05031c');
 // The sky opens: far stars, and meteors that fall straight down on both sides.
 add(()=>{
  for(let i=0;i<90;i++){const s=i%2?-1:1,r=(1.4+3.6*chance(i+9))*step(.02,.16,t)*(1-close)*(.62+.38*Math.sin(t*34+i));const x=s*chance(i)*Math.min(own?620:230,side),h=-chance(i+50)*reach;if(i%6)glow(c,x,h,r,i%2?'#d8c8ff':'#bfe8ff');else star(c,x,h,r*3.2,'#d8d0ff')}
  for(let i=0;i<14;i++){
   const f=((t*1.7+chance(i>>1)*1.3)%1)*1.25,s=i%2?-1:1,x=s*(mix(.42,1,chance((i>>1)+20))*Math.min(own?420:170,side)),h=mix(-reach-60,0,f),l=60+50*chance(i>>1);if(f>1||t<.14||t>.84)continue;
   const g=c.createLinearGradient(0,h-l,0,h);g.addColorStop(0,'#8a7bff00');g.addColorStop(1,'#e8f4ff');c.fillStyle=g;c.globalAlpha=.9*(1-f*.6);c.fillRect(x-1.1,h-l,2.2,l);star(c,x,h,9,'#bfe0ff')
  }
  c.globalAlpha=1
 });
 ground('astral','#8a5cff','#ffd978',8,out((t-.04)*5)*(1-close*.4),t*1.2);
 // Eight pillars around the circle: the far ones first, the near ones after the gate.
 const pillars=front=>alpha(step(.16,.3,t)*(1-close),()=>add(()=>{for(let i=0;i<8;i++){
  const a=(i+.5)*tau/8,z=Math.sin(a);if(z>0!==front)continue;
  const x=Math.cos(a)*96,b=z*96*tilt,l=(84+22*Math.sin(t*20+Math.abs(Math.cos(a))*9))*tall*out((t-.16)*6),g=c.createLinearGradient(0,b-l,0,b);g.addColorStop(0,'#8a6bff00');g.addColorStop(.6,'#a07cffa0');g.addColorStop(1,'#ffffffe0');
  c.fillStyle=g;c.fillRect(x-3.4,b-l,6.8,l);c.fillStyle='#ffffffb0';c.fillRect(x-.8,b-l*.8,1.6,l*.8);star(c,x,b-l*.82,9,'#ffe6a0');glow(c,x,b,15,'#b08aff',15*tilt)
 }}));
 pillars(false);
 add(()=>{glow(c,0,y,R*2.5,'#6a3cff');glow(c,0,y,R*1.7,'#3a8cff')});
 if(R>3){
  c.save();c.translate(0,y);
  c.save();c.beginPath();c.arc(0,0,R*.9,0,tau);c.clip();c.fillStyle='#0a0634';c.fillRect(-R,-R,R*2,R*2);
  add(()=>{for(const [k,turn,a] of [[1.12,-t*5,1],[.66,-t*8,.5]]){c.save();c.rotate(turn);c.globalAlpha=a;const r=R*k;c.drawImage(spiralOf(),-r,-r,r*2,r*2);c.restore()}});c.restore();
  for(const [big,k,turn] of [[true,1.12,t*1.1],[false,1.3,-t*1.6]]){c.save();c.rotate(turn);const r=R*k;c.drawImage(wheelOf(big),-r,-r,r*2,r*2);c.restore()}
  c.restore()
 }
 shaft(mix(20,52,open),'#7a5cff','#d8ccff',0,.85*step(.1,.17,t)*(1-step(.22,.42,t)*.74)*(1-step(.8,.94,t)));
 reveal();
 // Worlds go around the gate on two level roads, half of them behind it at any time.
 const list=worlds.map((_,n)=>{const far=n%2,a=n*tau/6+t*(far?5.2:6.6),r=R*(far?1.72:1.36);return {n,x:Math.cos(a)*r,z:Math.sin(a),y:y+Math.sin(a)*r*.2,s:(13+5*(n%3))*fit*(1+.24*Math.sin(a))*wide}}).sort((a,b)=>a.z-b.z);
 for(const far of [1,0])alpha(.55*wide,()=>{c.beginPath();c.ellipse(0,y,R*(far?1.72:1.36),R*(far?1.72:1.36)*.2,0,0,pi);c.lineWidth=1.2;c.strokeStyle='#cbbcff';c.stroke()});
 for(const p of list)if(p.s>1){const hide=p.z<0&&Math.abs(p.x)<R*1.1;if(!hide)alpha(1,()=>{add(()=>glow(c,p.x,p.y,p.s*1.7,worlds[p.n][1]));c.drawImage(worldOf(p.n),-p.s*1.25+p.x,p.y-p.s,p.s*2.5,p.s*2)})}
 pillars(true);
 shock((t-.17)*3,'#a98bff');shock((t-.25)*3,'#ffd978',260);shock((t-.86)*7,'#ffffff',300);
 alpha((1-Math.abs(t-.17)/.045)*.7,()=>add(()=>glow(c,0,y,250,'#e8deff')));
 alpha(1-Math.abs(t-.88)/.07,()=>add(()=>{star(c,0,y,150*fit,'#cdbdff');glow(c,0,y,120,'#ffffff')}));
 sparks(44,{colors:['#c0a4ff','#8fe8ff','#ffe6a0'],wide:135*fit,high:Math.min(reach,300),fall:true,size:7})
}

const acts={phoenix,dragons,astral};
// view: reach, low, left, right: how far the picture goes from the feet · tilt: how
// round the ground looks · hero: somebody stands there and stays in sight · own: the player's own arrival takes the whole screen.
export function paintGrand(c,key,t,view){
 const fit=clamp(Math.min(view.left,view.right)/172,.62,1),tall=clamp((view.reach-14)/290,.55,1);
 c.save();c.lineCap=c.lineJoin='round';acts[key](c,t,{...view,fit,tall});c.restore()
}
// Draws the small pictures ahead of time, while a loading screen is still up.
export function warmGrand(key){
 if(!Object.hasOwn(acts,key))return;
 const c=document.createElement('canvas').getContext('2d');
 for(const t of [.2,.6])paintGrand(c,key,t,{reach:300,low:60,left:200,right:200,tilt:.5,own:true})
}
