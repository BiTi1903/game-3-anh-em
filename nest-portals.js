// The same effect plays on the shop card and over the spot where a player lands.
// Coordinates are in a 200-unit circle, with the feet at (0,0). Everything stands
// upright on the screen and is even on its left and right.
import {grand,paintGrand,warmGrand} from './nest-portals-grand.js?v=529a18f37c04';
const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
const light={
 mist:['#a9eaff','#eaffff'],lotus:['#22efc2','#ffa2e8'],solar:['#ff763d','#ffe672'],
 prism:['#57eeff','#d89aff'],nova:['#9370ff','#62f4ff'],
 ray:['#49bdff','#ffe79b'],sakura:['#ff73b6','#ffddbd'],frost:['#4c92ff','#99fcff'],
 rune:['#ffa23b','#fff197'],aurora:['#936bff','#49ffd6']
};
// A straight shaft descends first. The seal and the landing burst follow the leading edge.
const columns=new Set(['ray','sakura','frost','rune','aurora']);
// tilt: how round a circle on the ground looks from here, 0 from the side, 1 from above.
function paint(c,key,t,reach,tilt=.29){
 const [base,high]=light[key],open=1-(1-clamp(t*3))**3,turn=t*tau;
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'df');g.addColorStop(.3,color+'65');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function ring(x,y,r,color,width=1,height=r,angle=0,span=tau){
  c.beginPath();c.ellipse(x,y,r,height,0,angle,angle+span);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function facet(x,y,w,h,a,color){
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();c.moveTo(0,-h);c.lineTo(w,0);c.lineTo(0,h*.65);c.lineTo(-w,0);c.closePath();
  c.fillStyle=color;c.fill();c.lineWidth=.7;c.strokeStyle='#ffffffc0';c.stroke();
  c.beginPath();c.moveTo(0,-h);c.lineTo(w,0);c.lineTo(0,h*.65);c.fillStyle='#ffffff60';c.fill();c.restore()
 }
 function star(x,y,r,color){
  c.save();c.translate(x,y);c.beginPath();
  for(let i=0;i<8;i++){const a=i*tau/8,d=i%2?r*.23:r;c.lineTo(Math.cos(a)*d*.78,Math.sin(a)*d)}
  c.closePath();c.fillStyle=color;c.fill();c.restore()
 }
 // A circle on the ground. Its line is as thick at the sides as in front.
 const lie=(r,color,width,a=0,span=tau)=>ring(0,0,r,color,width,r*tilt,a,span);
 const near=(x,r)=>tilt*Math.sqrt(Math.max(0,r*r-x*x));
 // From above the pool of light is larger, so it is thinner: the player stays in sight.
 const pool=r=>{c.save();c.globalAlpha*=Math.min(1,.42/tilt);c.scale(1,tilt);glow(0,0,r,base);c.restore()};
 c.lineCap='round';
 if(columns.has(key)){
  const end=-reach*(1-clamp(t/.23))**2,pulse=clamp((t-.18)*9)*clamp((1-t)*2.4),w=14+22*pulse;
  // All gradients share x=0, even when the camera is orbiting the player.
  const beam=c.createLinearGradient(-w*1.6,0,w*1.6,0);
  for(const [pos,color] of [[0,base+'00'],[.21,base+'44'],[.42,high+'9a'],[.5,'#ffffffed'],[.58,high+'9a'],[.79,base+'44'],[1,base+'00']])beam.addColorStop(pos,color);
  c.fillStyle=beam;c.beginPath();c.moveTo(-w*1.6,-reach);c.lineTo(-w*1.6,end);c.ellipse(0,end,w*1.6,w*1.6*tilt,0,Math.PI,0,true);c.lineTo(w*1.6,-reach);c.fill();
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    const x=side*(w+i*5),top=-reach-i*9;
    c.fillStyle=i===0?high+'aa':base+'80';c.fillRect(x-.7,top,1.4,end+near(x,w+16)-top)
   }
   if(key==='aurora'){
    for(let j=0;j<2;j++){
     c.beginPath();c.moveTo(0,end);
     c.bezierCurveTo(side*(117-j*26),end-76,side*(-54+j*24),-reach*.57,side*72,-reach);
     c.bezierCurveTo(side*(2+j*19),-reach*.49,side*(134-j*19),end-50,0,end);
     c.fillStyle=(j?base:high)+'aa';c.fill()
    }
   }
  }
  glow(0,end,56,high);star(0,end,24,'#fff');
  if(!pulse)return;
  c.save();c.scale(pulse,pulse);
  pool(103);
  lie(82,base,4);lie(80,'#fff',1.4);lie(74,high,1.6);
  lie(48,'#ffffffcf',1.6);
  for(let i=0;i<12;i++){
   const a=turn*.46+i*tau/12;
   lie(88,high,1.6,a,.36);
   c.save();c.scale(1,tilt);facet(63*Math.cos(a),63*Math.sin(a),4,9,a+Math.PI/2,high);c.restore()
  }
  if(key==='rune'||key==='ray'){
   // The star does not turn: seen at a slant, a turning one looks crooked.
   for(const way of [-1,1]){
    c.beginPath();
    for(let i=0;i<3;i++){
     const a=way*tau/4+i*tau/3;
     c.lineTo(71*Math.cos(a),71*Math.sin(a)*tilt)
    }
    c.closePath();c.strokeStyle='#fffbe2';c.lineWidth=1.7;c.stroke()
   }
  }
  if(key==='rune'){
   for(let i=0;i<3;i++){
    const y=-22-i*49+Math.sin(turn+i)*7,r=49+i*5;
    ring(0,y,r,high,1.5,9);ring(0,y-6,r,base,1,9);
    for(let j=0;j<8;j++){
     const a=(i===1?-turn:turn)+tau*j/8;
     facet(r*Math.cos(a),y-3+9*Math.sin(a),2.5,6,0,'#fff6cd')
    }
   }
  }else if(key==='frost'){
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const x=side*(36+11*i),h=29+37*Math.sin((i+1)*2.2)**2;
    facet(x,-h*.37,10,h*.72,side*(.1+.12*i),i%2?base:high);
    star(x,-h,6,'#ffffff')
   }
  }
  for(let i=0;i<22;i++){
   const f=(t*1.25+i*.618)%1,x=(i%2?-1:1)*(21+(i*41)%51+Math.sin(turn+i)*9);
   const y=(key==='sakura'?f-1:-f)*Math.min(170,reach),r=(3+i%6)*Math.sin(f*Math.PI);
   if(key==='sakura'&&i%3){
    c.save();c.translate(x,y);c.rotate(turn+i);
    for(let j=0;j<5;j++){
     c.rotate(tau/5);c.fillStyle=j%2?high:'#ff99ca';
     c.beginPath();c.ellipse(0,-r*.55,r*.34,r*.56,0,0,tau);c.fill()
    }
    c.restore()
   }else star(x,y,r,i%3?'#fff':high)
  }
  c.restore();return
 }
 c.scale(.45+.55*open,.45+.55*open);
 c.shadowColor=base;c.shadowBlur=5;
 pool(93);
 lie(75,base,3.4);lie(68,'#ffffff',1.4);
 for(let i=0;i<8;i++){
  const a=turn+i*tau/8;lie(83,high,2.2,a,.54);
  if(key!=='mist'){c.save();c.scale(1,tilt);facet(Math.cos(a)*59,Math.sin(a)*59,3,7,a+Math.PI/2,high);c.restore()}
 }
 c.shadowBlur=0;
 if(key==='lotus'){
  // From the outside in, with one petal upright in front.
  for(const [side,i] of [3,2,1,0].flatMap(i=>i?[[-1,i],[1,i]]:[[0,0]])){
   c.save();c.rotate(side*i*.45*open);
   const g=c.createLinearGradient(0,0,0,-84);
   g.addColorStop(0,base+'33');g.addColorStop(1,i===3?base:high);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-23,-21,-13,-53,0,-77);c.bezierCurveTo(15,-50,19,-22,0,0);
   c.fillStyle=g;c.fill();c.lineWidth=1.6;c.strokeStyle='#fff5ec';c.stroke();c.restore()
  }
 }else if(key==='solar'){
  c.save();c.translate(0,-68);glow(0,0,85,base);
  for(let i=0;i<24;i++){facet(0,-46,3,(i%3?6:18)+3*Math.sin(turn*2+i*tau/3),0,i%3?base:high);c.rotate(tau/24)}
  c.beginPath();c.arc(0,0,37,0,tau);c.fillStyle='#241335b0';c.fill();
  c.shadowColor=base;c.shadowBlur=10;ring(0,0,37,high,4);ring(0,-1,36,'#fffbea',3,36,-tau/4-1,2);
  star(0,-36,17,'#fff');c.restore()
 }else if(key==='prism'){
  for(const side of [-1,1]){
   c.save();c.translate(side*11,-41);c.scale(side*(.85+.15*Math.cos(turn*2)),1);c.rotate((1-open)*.88);
   for(let i=0;i<6;i++){
    const a=.7+i*.32,h=57-i*6,x=h*Math.sin(a),y=-h*Math.cos(a);
    glow(x,y,h*.7,i%2?high:base);facet(x,y,11,h,a,(i%2?high:base)+'ae');
    star(2*x,2*y,5,'#fff')
   }
   c.restore()
  }
 }else if(key==='nova'){
  c.save();c.translate(0,-62);c.scale(1,.52);
  glow(0,0,118,base);glow(0,0,62,high);
  // Four arms, so that the galaxy weighs the same on both sides.
  for(let arm=0;arm<4;arm++)for(let i=0;i<65;i++){
   const r=9+i*1.48,a=turn+arm*tau/4+i*.065+Math.sin(19*i)*.1,x=r*Math.cos(a),y=r*Math.sin(a);
   const color=i%4?arm%2?'#ff94ed':high:'#ffffff';
   if(i%11===0){glow(x,y,16,color);star(x,y,10,'#fff')}
   else{c.fillStyle=color;c.fillRect(x,y,1+i%3,3)}
  }
  c.restore();
  for(let i=0;i<3;i++){const a=tau*i/3-turn;star(77*Math.cos(a),-58+52*Math.sin(a),12,high)}
 }else{
  for(let i=0;i<4;i++)for(const side of [-1,1])glow(side*(14+i*15+4*Math.sin(turn+i)),-12-14*Math.cos(i*5+turn),34,base)
 }
 // A column of light dissolves into rising sparks.
 const beam=c.createLinearGradient(0,-130,0,0);beam.addColorStop(0,base+'00');beam.addColorStop(1,high+'aa');
 c.fillStyle=beam;
 for(let i=-2;i<=2;i++)c.fillRect(i*16-(i===0?3.5:1),-130,i===0?7:2,130+near(i*16,38));
 glow(0,-4,52,'#ffffff');
 for(let i=0;i<(key==='mist'?12:30);i++){
  const h=(i*.618+t)%1,x=(i%2?-1:1)*(8+(i*37)%68+Math.sin(turn+i)*6);
  star(x,-h*126,(2+i%6)*Math.sin(h*Math.PI),i%3?'#fff':high)
 }
}

const span=(list,k)=>{const n=list.map(q=>q[k]);return Math.max(...n)-Math.min(...n)};

export function nestPortals({ui,box}){
 function play(canvas,key,point,local){
  const c=canvas.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,start=performance.now();
  const big=Object.hasOwn(grand,key)?grand[key]:null,long=big?.long||1900;
  if(!c||!big&&!Object.hasOwn(light,key)){canvas.remove();return}
  // A device that falls behind draws the large ones with fewer dots.
  let observer,last=0,slow=0,fine=1;
  const frame=now=>{
   if(!canvas.isConnected||!ui.alive){observer?.disconnect();return}
   const scene=ui.scene,age=Math.max(0,(now-start)/long);
   if(point&&(age>=1||scene!==point.scene||scene.view.f!==point.f)){canvas.remove();return}
   const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,pixel=Math.min(devicePixelRatio,1.5)*fine;
   if(big&&last&&now-last>30&&++slow>5&&fine>.5){fine-=.25;slow=0}
   last=now;
   if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){
    canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)
   }
   c.setTransform(pixel,0,0,pixel,0,0);c.clearRect(0,0,w,h);
   let x=w/2,y=h*.79,size=big?Math.min(w/300,h/330):Math.min(w/244,h/196),tilt;
   if(big&&!point)y=h*.86;
   if(point){
    // Whoever is about to leave may still be walking or driving.
    const now=point.follow&&scene.pose()?.p;if(now)[,,point.x,point.y,point.z]=now;
    if(local&&scene.cam==='first'){y=h*.8;size=Math.min(w/210,h/170)}
    else{
     // The seal is as wide and as round as a circle on this ground, seen from here.
     const foot=scene.screen(point.x,point.y,point.z),rim=Array.from({length:12},(_,i)=>scene.screen(point.x+1.15*Math.cos(i*tau/12),point.y,point.z+1.15*Math.sin(i*tau/12)));
     const wide=span(rim,'x'),deep=span(rim,'y');
     x=foot.x-r.left;y=foot.y-r.top;tilt=Math.min(.85,Math.max(.2,deep/wide||0));
     size=foot.front&&rim.every(q=>q.front)?Math.min(2.4,Math.max(.55,wide/164)):0
    }
   }
   const t=calm?big?.56:.46:point?age:age%1;
   c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha=calm?(point?clamp((1-age)*2):1):Math.min(clamp(t*10),clamp((1-t)*(big?9:3.5)));
   if(size&&big)paintGrand(c,key,t,{reach:y/size+1,low:(h-y)/size+1,left:x/size+1,right:(w-x)/size+1,tilt:tilt??.29,own:local!==false,air:local&&point?scene.aloft:null,hero:!!point&&!(local&&scene.cam==='first')});
   else if(size)paint(c,key,t,Math.max(160,y/size+1),tilt);c.restore();
   if(point||!calm)requestAnimationFrame(frame)
  };
  if(calm&&!point){
   observer=new ResizeObserver(()=>frame(performance.now()));observer.observe(canvas)
  }else requestAnimationFrame(frame)
 }
 function flash(key,{f=ui.scene.view.f,x,y,z,follow=false},local=true){
  // Bound the number of canvases even if a whole group arrives together.
  const active=box.querySelectorAll('.nsFlash');
  if(active.length>=3)active[0].remove();
  const canvas=document.createElement('canvas');canvas.className=Object.hasOwn(grand,key)&&local?'nsFlash grand':'nsFlash';canvas.setAttribute('aria-hidden','true');box.append(canvas);
  play(canvas,key,{scene:ui.scene,f,x,y,z,follow},local)
 }
 const unflash=()=>{for(const el of box.querySelectorAll('.nsFlash'))el.remove()};
 const preview=(canvas,key)=>play(canvas,key);
 // How long the effect is worth watching before the player is gone, and its pictures made early.
 const leaveTime=key=>grand[key]?.leave||1050,flashTime=key=>grand[key]?.long||1900,warmFlash=warmGrand;
 // When and from how high somebody drops out of the effect: see nest-lift.js.
 const landing=key=>({time:(grand[key]?.land||560)/1000,from:grand[key]?.from});
 return {flash,unflash,preview,leaveTime,flashTime,landing,warmFlash};
}
