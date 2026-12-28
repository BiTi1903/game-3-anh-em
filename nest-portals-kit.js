// What the grand Tele effects are made of: small pictures that are baked once, sparks,
// the circle on the ground, night, shafts and waves of light. Units are those of
// nest-portals.js: 200 for the circle on the ground, the feet at (0,0).
export const tau=Math.PI*2,pi=Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
export const step=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)},out=k=>1-(1-clamp(k))**3;
// A steady number from 0 to 1 for each spark.
export const chance=n=>{const q=Math.sin(n*127.1+11.7)*43758.5453;return q-Math.floor(q)};
const baked=new Map();
export function bake(name,w,h,draw){
 let el=baked.get(name);if(el)return el;
 el=document.createElement('canvas');el.width=w;el.height=h;
 const c=el.getContext('2d');c.lineCap=c.lineJoin='round';draw(c,w,h);baked.set(name,el);return el
}
export const glowOf=color=>bake('glow'+color,96,96,c=>{
 const g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,color+'ff');g.addColorStop(.18,color+'b0');g.addColorStop(.45,color+'42');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(0,0,96,96)
});
// A star with four long rays, as a lens draws it.
export const flareOf=color=>bake('flare'+color,128,128,c=>{
 c.drawImage(glowOf(color),34,34,60,60);c.translate(64,64);
 for(const [r,w] of [[62,3.2],[30,2.6]]){
  c.beginPath();for(let i=0;i<8;i++){const a=i*tau/8+(r<40?pi/4:0),d=i%2?w:r;c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}
  c.closePath();c.fillStyle=r<40?color+'b0':'#ffffff';c.fill()
 }
});
export function star(c,x,y,r,color='#ffffff'){c.drawImage(flareOf(color),x-r,y-r,r*2,r*2)}
export function glow(c,x,y,rx,color,ry=rx){c.drawImage(glowOf(color),x-rx,y-ry,rx*2,ry*2)}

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
export function tools(c,t,{tilt,reach,left,right,low,own,hero,air}){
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
 // where they are, on the ground or in the air. What is drawn after this passes in front of them.
 function reveal(){
  if(!hero||air?.there===0)return;
  const up=Math.sqrt(1-tilt*tilt),h=108*up+16;c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=air?.there??1;c.translate(0,-h*.46-(air?.y||0)*71*up);c.scale(1,(h*.5+14)/40);
  const g=c.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'#000000e0');g.addColorStop(.62,'#000000d0');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(-40,-40,80,80);c.restore()
 }
 return {alpha,add,night,ground,shock,shaft,sparks,reveal}
}
