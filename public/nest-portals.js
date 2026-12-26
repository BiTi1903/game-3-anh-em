// The same effect plays on the shop card and over the spot where a player lands.
// Coordinates are in a 200-unit circle, with the feet at (0,0).
const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
const light={
 mist:['#a9eaff','#eaffff'],lotus:['#22efc2','#ffa2e8'],solar:['#ff763d','#ffe672'],
 prism:['#57eeff','#d89aff'],nova:['#9370ff','#62f4ff']
};
function paint(c,key,t){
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
 c.lineCap='round';c.scale(.45+.55*open,.45+.55*open);
 c.shadowColor=base;c.shadowBlur=5;
 c.save();c.scale(1,.26);
 glow(0,0,93,base);ring(0,0,75,base,4);ring(0,0,68,'#ffffff',1.6);
 for(let i=0;i<8;i++){
  const a=turn+i*tau/8;ring(0,0,83,high,3,83,a,.54);
  if(key!=='mist')facet(Math.cos(a)*59,Math.sin(a)*59,3,7,a+Math.PI/2,high)
 }
 c.restore();c.shadowBlur=0;
 if(key==='lotus'){
  for(const side of [-1,1])for(let i=3;i>=0;i--){
   c.save();c.rotate(side*(.2+i*.44)*open);
   const g=c.createLinearGradient(0,0,0,-84);
   g.addColorStop(0,base+'33');g.addColorStop(1,i===3?base:high);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-23,-21,-13,-53,0,-77);c.bezierCurveTo(15,-50,19,-22,0,0);
   c.fillStyle=g;c.fill();c.lineWidth=1.6;c.strokeStyle='#fff5ec';c.stroke();c.restore()
  }
 }else if(key==='solar'){
  c.save();c.translate(0,-68);c.rotate(turn*.65);glow(0,0,85,base);
  for(let i=0;i<24;i++){c.rotate(tau/24);facet(0,-46,3,i%3?6:20,0,i%3?base:high)}
  c.beginPath();c.arc(0,0,37,0,tau);c.fillStyle='#241335b0';c.fill();
  c.shadowColor=base;c.shadowBlur=10;ring(0,0,37,high,4);ring(1,-1,36,'#fffbea',3,36,-.7,2);
  star(36,0,17,'#fff');c.restore()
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
  c.save();c.translate(0,-53);c.rotate(-.36);c.scale(1,.52);
  glow(0,0,118,base);glow(0,0,62,high);
  for(let arm=0;arm<3;arm++)for(let i=0;i<65;i++){
   const r=9+i*1.48,a=turn+arm*tau/3+i*.065+Math.sin(19*i)*.1,x=r*Math.cos(a),y=r*Math.sin(a);
   const color=i%4?arm===1?'#ff94ed':high:'#ffffff';
   if(i%11===0){glow(x,y,16,color);star(x,y,10,'#fff')}
   else{c.fillStyle=color;c.fillRect(x,y,1+i%3,3)}
  }
  c.restore();
  for(let i=0;i<3;i++){const a=tau*i/3-turn;star(77*Math.cos(a),-58+52*Math.sin(a),12,high)}
 }else{
  for(let i=0;i<7;i++)glow(51*Math.sin(i*4+turn),-12-20*Math.cos(i*5+turn),34,base)
 }
 // A column of light dissolves into rising sparks.
 const beam=c.createLinearGradient(0,-130,0,0);beam.addColorStop(0,base+'00');beam.addColorStop(1,high+'aa');
 c.fillStyle=beam;
 for(let i=-2;i<=2;i++)c.fillRect(i*16,-130,i===0?7:2,130);
 glow(0,-4,52,'#ffffff');
 for(let i=0;i<(key==='mist'?12:30);i++){
  const h=(i*.618+t)%1,x=Math.sin(i*3.79+turn*.4)*(42+i%6*8);
  star(x,-h*126,(2+i%6)*Math.sin(h*Math.PI),i%3?'#fff':high)
 }
}

export function nestPortals({ui,box}){
 function play(canvas,key,point,local){
  const c=canvas.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,start=performance.now();
  if(!c||!Object.hasOwn(light,key)){canvas.remove();return}
  const frame=now=>{
   if(!canvas.isConnected||!ui.alive)return;
   const scene=ui.scene,age=Math.max(0,(now-start)/1900);
   if(point&&(age>=1||scene!==point.scene||scene.view.f!==point.f)){canvas.remove();return}
   const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,pixel=Math.min(devicePixelRatio,1.5);
   if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){
    canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)
   }
   c.setTransform(pixel,0,0,pixel,0,0);c.clearRect(0,0,w,h);
   let x=w/2,y=h*.76,size=Math.min(w/230,h/185);
   if(point){
    if(local&&scene.cam==='first'){y=h*.8;size=Math.min(w/210,h/170)}
    else{
     const foot=scene.screen(point.x,point.y,point.z),head=scene.screen(point.x,point.y+1.5,point.z);
     x=foot.x-r.left;y=foot.y-r.top;size=foot.front?Math.min(2.4,Math.max(.55,Math.hypot(head.x-foot.x,head.y-foot.y)/78)):0
    }
   }
   const t=calm?.46:point?age:age%1;
   c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha=calm?(point?clamp((1-age)*2):1):Math.min(clamp(t*10),clamp((1-t)*3.5));
   if(size)paint(c,key,t);c.restore();
   if(point||!calm)requestAnimationFrame(frame)
  };
  requestAnimationFrame(frame)
 }
 function flash(key,{f=ui.scene.view.f,x,y,z},local=true){
  // Bound the number of canvases even if a whole group arrives together.
  const active=box.querySelectorAll('.nsFlash');
  if(active.length>=3)active[0].remove();
  const canvas=document.createElement('canvas');canvas.className='nsFlash';canvas.setAttribute('aria-hidden','true');box.append(canvas);
  play(canvas,key,{scene:ui.scene,f,x,y,z},local)
 }
 const preview=(canvas,key)=>play(canvas,key);
 return {flash,preview};
}
