// The same effect plays on the shop card and over the spot where a player lands.
// Coordinates are in a 200-unit circle, with the feet at (0,0). Everything lies level
// around the player and is the same on every side, because a Tele is seen from straight above.
import {grand,paintGrand,warmGrand} from './nest-portals-grand.js?v=bbbba097ffe5';
import {drop,showing,space} from './nest-portals-kit.js?v=bbbba097ffe5';
const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
const light={
 mist:['#a9eaff','#eaffff'],lotus:['#22efc2','#ffa2e8'],solar:['#ff763d','#ffe672'],
 prism:['#57eeff','#d89aff'],nova:['#9370ff','#62f4ff'],
 ray:['#49bdff','#ffe79b'],sakura:['#ff73b6','#ffddbd'],frost:['#4c92ff','#99fcff'],
 rune:['#ffa23b','#fff197'],aurora:['#936bff','#49ffd6']
};
// Light comes down first. The seal and the landing burst follow when it touches the ground.
const columns=new Set(['ray','sakura','frost','rune','aurora']);
// tilt: how round a circle on the ground looks from here, 0 from the side, 1 from above.
function paint(c,key,t,{reach,tilt=1,far=660,hero=false,air=null}){
 const [base,high]=light[key],open=1-(1-clamp(t*3))**3,turn=t*tau,place=space(c,tilt,far),{up,at,level,post}=place;
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'df');g.addColorStop(.3,color+'65');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 // Lines on the ground and above it. A line is as thick at the sides as in front.
 function ring(r,color,width=1,a=0,span=tau,h=0){
  const q=at(0,0,h);c.beginPath();c.ellipse(0,q.y,r*q.k,r*q.k*tilt,0,a,a+span);c.lineWidth=width*q.k**.5;c.strokeStyle=color;c.stroke()
 }
 // A cut stone, its foot at (0,0), pointing up.
 function facet(w,h,color){
  c.beginPath();c.moveTo(0,-h);c.lineTo(w,-h*.38);c.lineTo(0,0);c.lineTo(-w,-h*.38);c.closePath();
  c.fillStyle=color;c.fill();c.lineWidth=.8;c.strokeStyle='#ffffffd0';c.stroke();
  c.beginPath();c.moveTo(0,-h);c.lineTo(w,-h*.38);c.lineTo(0,0);c.fillStyle='#ffffff60';c.fill()
 }
 function petal(w,h,from,to){
  const g=c.createLinearGradient(0,0,0,-h);g.addColorStop(0,from);g.addColorStop(1,to);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w*1.1,-h*.28,-w*.75,-h*.72,0,-h);c.bezierCurveTo(w*.75,-h*.72,w*1.1,-h*.28,0,0);
  c.fillStyle=g;c.fill();c.lineWidth=1.3;c.strokeStyle='#fff5ec';c.stroke()
 }
 function star(x,y,r,color){
  c.save();c.translate(x,y);c.beginPath();
  for(let i=0;i<8;i++){const a=i*tau/8,d=i%2?r*.23:r;c.lineTo(Math.cos(a)*d*.78,Math.sin(a)*d)}
  c.closePath();c.fillStyle=color;c.fill();c.restore()
 }
 // The same thing n times around the player, pointing outwards. draw(i) has its foot at (0,0).
 const around=(n,r,draw,a=0,h=0)=>level(h,()=>{for(let i=0;i<n;i++){c.save();c.rotate(a+i*tau/n);c.translate(0,-r);draw(i);c.restore()}});
 const dust=(n,wide,rise)=>{for(let i=0;i<n;i++){
  const f=(t*1.25+i*.618)%1,a=i*2.4+turn*.25,r=22+(i*37)%wide,q=at(Math.cos(a)*r,Math.sin(a)*r,(rise?f:1-f)*170);star(q.x,q.y,(3+i%6)*Math.sin(f*Math.PI)*q.k,i%3?'#fff':high)
 }};
 const pool=(r,a=1)=>{c.save();c.globalAlpha*=a*Math.min(1,.5/tilt);c.scale(1,tilt);glow(0,0,r,base);c.restore()};
 // Seen from the side the light is a column that stands on the seal.
 function beam(w,end,a){
  if(up<.1||a<=0)return;c.save();c.globalAlpha*=a*Math.min(1,up*1.5);
  const g=c.createLinearGradient(-w,0,w,0);
  for(const [pos,color] of [[0,base+'00'],[.21,base+'44'],[.42,high+'9a'],[.5,'#ffffffed'],[.58,high+'9a'],[.79,base+'44'],[1,base+'00']])g.addColorStop(pos,color);
  c.fillStyle=g;c.beginPath();c.moveTo(-w,-reach);c.lineTo(-w,end);c.ellipse(0,end,w,w*tilt,0,Math.PI,0,true);c.lineTo(w,-reach);c.fill();c.restore()
 }
 // Hoops of light come down out of the sky and close around the player.
 function hoops(n,r,speed,a=1){
  for(let i=0;i<n;i++){const f=(t*speed+i/n)%1;c.save();c.globalAlpha*=a*Math.sin(f*Math.PI);ring(r,base,4,0,tau,drop(f,far));ring(r-2,'#ffffffd8',1.4,0,tau,drop(f,far));c.restore()}
 }
 c.lineCap='round';
 if(columns.has(key)){
  const come=clamp(t/.23),pulse=clamp((t-.18)*9)*clamp((1-t)*2.4),h=drop(come,far),q=at(0,0,h);
  beam((14+22*pulse)*1.6,Math.max(-reach,q.y),1);
  if(come<1){c.save();c.globalAlpha*=Math.min(1,come*2);for(const [r,w,color] of [[70,5,base],[58,2,'#ffffff'],[34,3,high]])ring(r,color,w,0,tau,h);c.restore();star(0,q.y,26*q.k**.5,'#fff')}
  hoops(4,64,1.9,clamp((t-.1)*6)*clamp((1-t)*2.4)*.8);
  c.save();c.scale(1,tilt);glow(0,0,58,high);c.restore();
  if(!pulse)return;
  c.save();c.scale(pulse,pulse);
  pool(112,.8);
  ring(92,base,4);ring(90,'#fff',1.4);ring(83,high,1.6);ring(44,'#ffffffcf',1.6);
  for(let i=0;i<12;i++)ring(98,high,1.8,turn*.46+i*tau/12,.36);
  if(key==='ray'){
   // A compass of light: long and short points by turns.
   around(16,30,i=>{const l=i%4===0?66:i%2?26:44;facet(i%4===0?7:4,l,(i%4===0?high:base)+'d8')});
   around(16,102,i=>facet(2.4,i%2?7:13,'#ffffff'),turn*.2)
  }else if(key==='rune'){
   around(24,86,i=>{c.beginPath();if(i%3===0){c.arc(0,7,4,0,tau)}else if(i%3===1){c.moveTo(-4,12);c.lineTo(0,2);c.lineTo(4,12)}else{c.moveTo(0,2);c.lineTo(0,12);c.moveTo(-4,7);c.lineTo(4,7)}c.lineWidth=1.8;c.strokeStyle='#fffbe2';c.stroke()},turn*.3);
   for(const way of [0,.5]){level(0,()=>{c.beginPath();for(let i=0;i<3;i++){const a=way*tau+tau/4+i*tau/3;c.lineTo(80*Math.cos(a),80*Math.sin(a))}c.closePath();c.strokeStyle='#fffbe2';c.lineWidth=1.9;c.stroke()})}
   for(let i=0;i<3;i++){
    const y=16+i*42+Math.sin(turn+i)*7,r=50+i*7;ring(r,high,1.6,0,tau,y);ring(r-4,base,1.1,0,tau,y);
    around(8,r-3,()=>facet(2.6,9,'#fff6cd'),i===1?-turn:turn,y)
   }
  }else if(key==='frost'){
   // A flake of ice as large as the seal, and crystals that have grown along its edge.
   around(6,18,()=>{c.strokeStyle='#ffffff';c.lineWidth=2.4;c.beginPath();c.moveTo(0,0);c.lineTo(0,-64);for(const [y,l] of [[-24,13],[-40,17],[-55,10]])for(const s of [-1,1]){c.moveTo(0,y);c.lineTo(s*l*.8,y-l*.62)}c.stroke()});
   around(18,62,i=>facet(6.5,i%3===0?56:i%3===1?34:42,(i%2?base:high)+'d4'),tau/36);
   around(6,120,()=>star(0,0,9,'#ffffff'),tau/36)
  }else if(key==='sakura'){
   // One large blossom open under the player.
   for(const [n,r,w,l,a] of [[10,24,21,82,tau/20],[5,18,30,72,0]])around(n,r,()=>petal(w,l*(.35+.65*open),'#ffffffb0',a?base+'c8':'#ff9fcce0'),a);
   around(20,26,()=>{c.strokeStyle='#fff3c0';c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-20);c.stroke();c.fillStyle='#ffd35a';c.beginPath();c.arc(0,-21,2.1,0,tau);c.fill()});
  }else if(key==='aurora'){
   // Curtains of light that hang around the player: from above, bands that wave.
   for(const [n,r,w,h,color] of [[5,96,34,0,base],[7,78,26,34,high],[6,58,18,70,'#d8fff4']])level(h,()=>{
    c.beginPath();for(let i=0;i<=120;i++){const a=i*tau/120;c.lineTo((r+9*Math.sin(a*n+turn*1.5))*Math.cos(a),(r+9*Math.sin(a*n+turn*1.5))*Math.sin(a))}
    c.closePath();for(const [k,l] of [['22',w],['44',w*.55],['a0',w*.2],['ff',1.6]]){c.lineWidth=l;c.strokeStyle=color+k;c.stroke()}
   })
  }
  if(hero)showing(c,place,air);
  if(key==='sakura')for(let i=0;i<30;i++){
   const f=(t*1.1+i*.618)%1,a=i*2.4+f*1.6,r=26+(i*41)%92,q=at(Math.cos(a)*r,Math.sin(a)*r,(1-f)*230),s=(7+i%5)*Math.sin(f*Math.PI)*q.k;
   c.save();c.translate(q.x,q.y);c.rotate(turn+i);c.scale(1,.6+.4*Math.sin(turn*2+i));c.fillStyle=i%2?high:'#ff99ca';c.beginPath();c.moveTo(0,s*.7);c.bezierCurveTo(-s,0,-s*.5,-s,0,-s*.55);c.bezierCurveTo(s*.5,-s,s,0,0,s*.7);c.fill();c.restore()
  }
  else dust(22,84,true);
  c.restore();return
 }
 c.scale(.45+.55*open,.45+.55*open);
 c.shadowColor=base;c.shadowBlur=5;
 pool(100);
 ring(84,base,3.4);ring(76,'#ffffff',1.4);
 for(let i=0;i<8;i++)ring(92,high,2.2,turn+i*tau/8,.54);
 if(key!=='mist')around(8,95,()=>facet(3.4,12,high),turn);
 c.shadowBlur=0;
 hoops(3,70,1.4,.75);
 if(key==='lotus'){
  // From the outside in, three rounds of petals open one after another.
  for(const [n,r,w,l,a,from,to] of [[12,24,17,88,0,base+'60',base],[12,20,16,70,tau/24,'#e8fff8c0',base+'d8'],[8,16,17,52,0,'#ffffffd8',high]])around(n,r,()=>petal(w,l*(.3+.7*open),from,to),a+(1-open)*.8)
 }else if(key==='solar'){
  // An eclipse: the player stands in the dark disc, fire all around it.
  around(32,42,i=>{const l=(i%4===0?58:i%2?26:40)+4*Math.sin(turn*2+i*tau/4);petal(i%4===0?6:4.5,l,high+'f0',base+'30')},turn*.12);
  level(0,()=>glow(0,0,60,base));ring(43,high,5);ring(41,'#fffbea',2);ring(50,base,1.4);
  for(let i=0;i<4;i++){const a=i*tau/4+turn*.12-tau/4,q=at(Math.cos(a)*43,Math.sin(a)*43);star(q.x,q.y,15,'#fff')}
 }else if(key==='prism'){
  level(0,()=>glow(0,0,96,high));
  for(const [n,r,w,l,a] of [[12,40,10,62,0],[12,28,7,36,tau/24]])around(n,r,i=>facet(w,l*(.3+.7*open),(i%2?high:base)+'c4'),a+(1-open)*1.4+Math.sin(turn)*.12);
  around(12,104,()=>star(0,0,7,'#fff'),Math.sin(turn)*.12)
 }else if(key==='nova'){
  level(0,()=>{
   glow(0,0,118,base);glow(0,0,62,high);
   for(let arm=0;arm<4;arm++)for(let i=0;i<65;i++){
    const r=16+i*1.42,a=turn*.6+arm*tau/4+i*.05+Math.sin(19*i)*.1,x=r*Math.cos(a),y=r*Math.sin(a);
    const color=i%4?arm%2?'#ff94ed':high:'#ffffff';
    if(i%11===0){glow(x,y,16,color);star(x,y,10,'#fff')}
    else{c.beginPath();c.arc(x,y,.8+i%3*.7,0,tau);c.fillStyle=color;c.fill()}
   }
  });
  around(3,86,()=>star(0,0,12,high),-turn*.5,20)
 }else{
  for(let i=0;i<10;i++){const a=i*tau/10+turn*.35,r=62+12*Math.sin(i*5+turn),q=at(Math.cos(a)*r,Math.sin(a)*r,8);glow(q.x,q.y,38,base)}
  ring(60,'#ffffffb0',1.6);ring(50,high,3,-turn,tau*.7)
 }
 if(hero)showing(c,place,air);
 // From the side, short beams that dissolve into rising sparks.
 for(let i=0;i<8;i++)post((i+.5)*tau/8,44,130,.12,l=>{const g=c.createLinearGradient(0,0,0,-l);g.addColorStop(0,high+'aa');g.addColorStop(1,base+'00');c.fillStyle=g;c.fillRect(-1.2,-l,2.4,l)});
 c.save();c.globalAlpha*=hero?.3+.5*up:.55;level(0,()=>glow(0,0,44,'#ffffff'));c.restore();
 dust(key==='mist'?14:28,74,true)
}

const span=(list,k)=>{const n=list.map(q=>q[k]);return Math.max(...n)-Math.min(...n)};

export function nestPortals({ui,box}){
 function play(canvas,key,point,local){
  // Drawn anew in every picture: the app lets the graphics chip do that.
  canvas.live=true;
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
   let x=w/2,y=h*.45,size=Math.min(w,h*.88)/(big?330:228),tilt=1,far;
   if(point){
    // Whoever is about to leave may still be walking or driving.
    const now=point.follow&&scene.pose()?.p;if(now)[,,point.x,point.y,point.z]=now;
    if(local&&scene.cam==='first'&&!scene.overhead){y=h*.8;size=Math.min(w/210,h/170);tilt=.3}
    else{
     // The seal is as wide and as round as a circle on this ground, seen from here.
     const foot=scene.screen(point.x,point.y,point.z),rim=Array.from({length:12},(_,i)=>scene.screen(point.x+1.15*Math.cos(i*tau/12),point.y,point.z+1.15*Math.sin(i*tau/12)));
     const wide=span(rim,'x'),deep=span(rim,'y');
     x=foot.x-r.left;y=foot.y-r.top;tilt=Math.max(.2,deep/wide||0);if(tilt>.994)tilt=1;if(local&&scene.overhead)far=scene.overhead.dist/1.15*82;
     size=foot.front&&rim.every(q=>q.front)?Math.min(2.4,Math.max(.55,wide/164)):0
    }
   }
   const t=calm?big?.56:.46:point?age:age%1;
   c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha=calm?(point?clamp((1-age)*2):1):Math.min(clamp(t*10),clamp((1-t)*(big?9:3.5)));
   // Whoever stands in the middle stays in sight.
   const hero=!!point&&!(local&&scene.cam==='first'&&!scene.overhead),air=local&&point?scene.aloft:null;
   if(size&&big)paintGrand(c,key,t,{reach:y/size+1,low:(h-y)/size+1,left:x/size+1,right:(w-x)/size+1,tilt,far,own:local!==false,air,hero});
   else if(size)paint(c,key,t,{reach:Math.max(160,y/size+1),tilt,far,hero,air});c.restore();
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
 const leaveTime=key=>grand[key]?.leave||1050,flashTime=key=>grand[key]?.long||1900;
 // Once unseen: its small pictures are made, and the graphics chip has learned how to draw it.
 const warmed=new Set(),warmFlash=key=>{
  const big=Object.hasOwn(grand,key);if(warmed.has(key)||!big&&!Object.hasOwn(light,key))return;warmed.add(key);
  const canvas=document.createElement('canvas');canvas.live=true;const c=canvas.getContext('2d');if(!c)return;
  if(big){warmGrand(key,c);return}
  for(const t of [.1,.5]){c.save();c.translate(150,75);c.scale(.6,.6);paint(c,key,t,{reach:160,hero:true});c.restore()}
 };
 // When and from how high somebody drops out of the effect: see nest-lift.js.
 const landing=key=>({time:(grand[key]?.land||560)/1000,from:grand[key]?.from});
 return {flash,unflash,preview,leaveTime,flashTime,landing,warmFlash};
}
