// The three grand Tele effects: a phoenix, two dragons around the moon and a gate to the
// stars. All of it lies level around the player and comes down on them out of the sky,
// because a Tele is seen from straight above. The three mythical ones are
// in nest-portals-myth.js, what they share in nest-portals-kit.js.
import {bake,chance,clamp,drop,glow,glowOf,mix,out,pi,star,step,tau,tools} from './nest-portals-kit.js?v=d1e28a738c6e';
import {mythActs,myths} from './nest-portals-myth.js?v=d1e28a738c6e';
// long: how many milliseconds · leave: how much of it plays before the player is gone ·
// land: when somebody who arrives touches the ground · from: how many metres they fall
export const grand={phoenix:{long:4200,leave:1900,land:960},dragons:{long:4800,leave:2350,land:1250},astral:{long:4600,leave:2150,land:1380,from:3.1},...myths};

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
 // Back, neck and head from above: it looks ahead, to the top of the picture.
 const g=c.createLinearGradient(0,-62,0,34);g.addColorStop(0,'#fff0a8');g.addColorStop(.45,'#ffa52e');g.addColorStop(1,'#c21f2a');
 c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(9,-48,8,-32,18,-14);c.bezierCurveTo(26,8,9,30,0,40);c.bezierCurveTo(-9,30,-26,8,-18,-14);c.bezierCurveTo(-8,-32,-9,-48,0,-62);c.fillStyle=g;c.fill();
 const scale=featherOf('short');
 for(let r=0;r<8;r++)for(let i=0;i<=r%2+3;i++){const n=r%2+3,x=(i/n-.5)*(22-Math.abs(r-2)*2.6),y=22-r*8;c.save();c.translate(x,y);c.rotate(pi+x*-.02);c.drawImage(scale,-4,-13,8,14);c.restore()}
 // The beak, the skull, and a crest that lies back over the neck.
 c.beginPath();c.moveTo(-5,-68);c.quadraticCurveTo(-3.6,-79,0,-87);c.quadraticCurveTo(3.6,-79,5,-68);c.closePath();c.fillStyle='#fff2b8';c.fill();c.lineWidth=.9;c.strokeStyle='#c2571b';c.stroke();c.beginPath();c.moveTo(0,-85);c.lineTo(0,-70);c.stroke();
 c.beginPath();c.ellipse(0,-62,9.4,11.5,0,0,tau);c.fillStyle='#ffc046';c.fill();c.lineWidth=1.2;c.strokeStyle='#fff3bd';c.stroke();
 for(const s of [-1,1]){c.beginPath();c.ellipse(s*7.4,-65,1.9,3.2,s*.4,0,tau);c.fillStyle='#ffffff';c.fill();c.beginPath();c.ellipse(s*7.9,-65.6,1,1.9,s*.4,0,tau);c.fillStyle='#8e1030';c.fill()}
 for(let i=-3;i<=3;i++){const l=34-Math.abs(i)*4;c.save();c.translate(i*1.8,-64);c.rotate(pi-i*.24+Math.sin(t*16+i)*.03*i);c.drawImage(featherOf(i%2?'mid':'long'),-4.5,-l,9,l);c.restore()}
}
function phoenix(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal,level,at,post,up,far}=tools(c,t,view),{fit}=view;
 const dive=step(.03,.24,t),land=clamp((t-.23)*5),wide=out((t-.2)*4.2),gone=step(.74,.96,t);
 night(step(0,.12,t)*(1-step(.78,1,t)),'#3a0d2c','#12041c');
 const flames=(front,a)=>alpha(a,()=>add(()=>{for(let i=0;i<34;i++){
  const q=i*tau/34;if(Math.sin(q)>0!==front)continue;
  const l=(34+24*chance(i))*(.7+.3*Math.sin(t*46+i*2.4))*land*(1-gone*.7);post(q,100,l,.75,h=>c.drawImage(tongueOf(),-l*.24,-h,l*.48,h+3))
 }}));
 ground('phoenix','#ff5a22','#ffd35a',8,out((t-.15)*5),t*1.5);flames(false,.9);
 shaft(58,'#ff5a1e','#ffc84a',step(.17,.25,t)*(1-step(.3,.62,t)));
 // It dives out of the sky with folded wings, opens them on the ground around the
 // player, and at the end flies on, up past the one who looks down.
 const h=drop(dive,far)+gone**2*far*.62+4;
 add(()=>{
  if(t<.3)for(let i=0;i<16;i++){const q=at(0,0,Math.min(far*.84,h+i*24));glow(c,q.x,q.y,(46-i*2.3)*(1-land*.8)*q.k,i%2?'#ff8a2a':'#ffd86a')}
  alpha(wide*(1-gone),()=>level(0,()=>{glow(c,0,0,190*fit,'#ff5a1e');glow(c,0,0,110*fit,'#ffc04a');c.rotate(t*.9);const r=196*fit*(.86+.14*wide);c.drawImage(sunOf(),-r,-r,r*2,r*2)}))
 });
 const fly=()=>alpha(step(.02,.12,t)*(1-gone),()=>level(h,()=>{
  c.translate(0,-10*fit);const k=fit*mix(.7,1.02,wide);c.scale(k,k);
  bird(c,{t,open:mix(.12,1,wide),flap:Math.sin(t*24)*.1*wide-.5*(1-wide)*dive});
 }));
 fly();reveal();
 add(()=>{for(const s of [-1,1])for(let i=0;i<9;i++){const k=i/8,q=at(s*fit*(28+k*140)*mix(.3,1,wide),(-70+k*50+Math.sin(t*30+i*2)*7)*fit,h);glow(c,q.x,q.y,(10+7*chance(i))*wide*(1-gone)*q.k,i%2?'#ffb040':'#ff6a24')}});
 flames(true,1);shock((t-.23)*3.1,'#ffb03a');shock((t-.36)*3,'#ff5a2a',250);
 alpha((1-Math.abs(t-.25)/.05)*.8,()=>add(()=>level(0,()=>glow(c,0,0,260,'#fff0c0'))));
 sparks(46,{colors:['#ffb23c','#ff6a2a','#ffe894'],wide:160*fit,high:240,speed:1.3,size:7});
 // Feathers of fire float down all around, and at the end the bird is embers.
 for(let i=0;i<16;i++){const f=clamp((t-.3-.02*(i>>1))/.62);if(!f||f===1)continue;const a=i*tau/16+f*.7,r=(56+chance(i)*92)*fit,q=at(Math.cos(a)*r,Math.sin(a)*r,(1-f)*230);c.save();c.globalAlpha*=Math.sin(f*pi);c.translate(q.x,q.y);c.rotate(a+pi/2+Math.sin(f*11+i)*.6);c.scale(q.k,q.k*mix(1,.7,up));c.drawImage(featherOf(i%4<2?'mid':'short'),-5,-17,10,34);c.restore()}
 if(gone)add(()=>{for(let i=0;i<64;i++){const a=chance(i)*tau,q=out(gone),r=(30+chance(i+40)*130+q*50)*fit,p=at(Math.cos(a)*r,Math.sin(a)*r*.8,q*120*chance(i+20));glow(c,p.x,p.y,7*(1-gone)*(.6+chance(i+9))*p.k,i%3?'#ff8a2c':'#ffe08a')}})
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
// The road of a dragon: down out of the sky in rings that close around the moon, then around
// it for as long as the effect lasts, and in the end up again past the one who looks down.
// n turns it half around, so that the two never touch. z is towards the viewer.
function road(k,n,{t,fit,far},at){
 const up=clamp(k),over=Math.max(0,k-1),a=(k-1)*tau*1.5+t*tau*.8+n*pi,r=(mix(84,112,out(up))+5*Math.sin(a*3+n))*fit*(1-.3*clamp(over)),h=drop(up,far)+over**2*far*.8+8;
 const x=Math.cos(a)*r,z=Math.sin(a)*r,p=at(x,z,Math.min(h,far*.84)),mid=at(0,0,Math.min(h,far*.84));return {x:p.x,y:p.y,k:p.k,z,ox:p.x-mid.x,oy:p.y-mid.y,h}
}
function serpent(c,n,head,view,t,front,all,at){
 const q=hides[n],{fit}=view,count=72,list=[];
 for(let i=0;i<=count;i++){const s=i/count,k=head-.3*(1-s);if(k<0)continue;const p=road(k,n,view,at);p.s=s;list.push(p)}
 if(list.length<3)return;
 // Half the width: thin at the tail, full in the middle, slimmer at the neck. The back is outside.
 list.forEach((p,i)=>{
  const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,side=dy*p.ox-dx*p.oy>0?1:-1;
  p.w=fit*12.5*Math.min(1,p.s*2.4)**.8*(1-.26*step(.82,1,p.s))*p.k*(1+.05*Math.sin(p.s*30-t*40));p.dx=dx/d;p.dy=dy/d;p.nx=dy/d*side;p.ny=-dx/d*side;p.side=side
 });
 // At a slant the far half passes behind the player and fades where they stand.
 const tint=(color,a=1)=>{
  if(front||all)return color+Math.round(a*255).toString(16).padStart(2,'0');
  const g=c.createLinearGradient(-60,0,60,0);for(const [x,k] of [[0,.9],[.14,.86],[.36,.16],[.64,.16],[.86,.86],[1,.9]])g.addColorStop(x,color+Math.round(a*k*255).toString(16).padStart(2,'0'));return g
 };
 const deep=tint(q.deep),base=tint(q.base),high=tint(q.high),pale=tint(q.pale),soft=tint(q.pale,.62),mane=tint(q.mane),white=tint('#ffffff',.9);
 const runs=[];let run=null;
 list.forEach((p,i)=>{const here=all||p.z>=0===front;if(here){if(!run){run=i?[list[i-1]]:[];runs.push(run)}run.push(p)}else if(run){run.push(p);run=null}});
 for(const line of runs){
  // A ribbon between two heights over the middle of the body, from -1 (belly) to 1 (back).
  const ribbon=(low,up,fill)=>{c.beginPath();for(const p of line)c.lineTo(p.x+p.nx*p.w*up,p.y+p.ny*p.w*up);for(const p of [...line].reverse())c.lineTo(p.x+p.nx*p.w*low,p.y+p.ny*p.w*low);c.closePath();c.fillStyle=fill;c.fill()};
  // Flames along the back lean towards the tail.
  for(let i=2;i<line.length;i+=2){
   const a=line[i-2],b=line[i],l=b.w*(i%4?.9:1.25);if(b.w<2)continue;
   const x=a.x-b.dx*l*.9+a.nx*(a.w+l),y=a.y-b.dy*l*.9+a.ny*(a.w+l);
   c.beginPath();c.moveTo(a.x+a.nx*a.w*.7,a.y+a.ny*a.w*.7);c.quadraticCurveTo(a.x+a.nx*(a.w+l*.45),a.y+a.ny*(a.w+l*.45),x,y);c.quadraticCurveTo(b.x+b.nx*(b.w+l*.5),b.y+b.ny*(b.w+l*.5),b.x+b.nx*b.w*.7,b.y+b.ny*b.w*.7);c.closePath();c.fillStyle=mane;c.fill();c.lineWidth=.7;c.strokeStyle=pale;c.stroke()
  }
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
 const {alpha,add,night,ground,shock,shaft,sparks,heaven,reveal,level,at,up,far}=tools(c,t,view),{fit}=view,all=up<.55,way={...view,t,far};
 const head=mix(-.02,1,1-(1-clamp((t-.05)/.42))**1.7)+step(.78,1,t),moon=out((t-.05)*4)*(1-step(.86,1,t)),meet=step(.45,.54,t),gone=step(.84,.98,t);
 night(step(0,.12,t)*(1-step(.8,1,t)),'#141a56','#060722');
 heaven(70,moon,['#cfe4ff','#bfe0ff']);
 ground('dragons','#4a7dff','#9ff6ff',12,out((t-.03)*5),-t*1.4,150*fit);
 // The moon lies under the player, and shines when the two have closed the ring.
 const r=(58+6*meet)*fit*moon;
 add(()=>level(0,()=>{glow(c,0,0,r*3.4,'#6f7cff');glow(c,0,0,r*2,'#ffe9b0');alpha(meet*(1-gone),()=>{for(let i=0;i<24;i++){c.rotate(tau/24);const l=r*(i%2?1.5:1.85)*(.94+.06*Math.sin(t*34+i%4));c.beginPath();c.moveTo(-2.4,-r*1.1);c.lineTo(0,-l);c.lineTo(2.4,-r*1.1);c.fillStyle='#fff0bcb0';c.fill()}})}));
 if(r>1)level(0,()=>c.drawImage(moonOf(),-r*1.48,-r*1.48,r*2.96,r*2.96));
 add(()=>{for(const n of [0,1])for(let i=0;i<=10;i++){const k=head-i*.03;if(k<0)continue;const p=road(k,n,way,at);glow(c,p.x,p.y,(36-i*1.6)*fit*(1-gone)*p.k,hides[n].glow)}});
 const both=front=>{for(const n of [0,1])alpha((1-gone)*step(0,.12,head),()=>serpent(c,n,head,way,t,front,all,at))};
 if(!all)both(false);
 shaft(40,'#5a7dff','#c8f2ff',(meet*.2+.3*step(.02,.1,t)*(1-step(.4,.5,t)))*(1-step(.78,.94,t)));
 reveal();both(true);
 for(const n of [0,1]){
  if(head<=.02)continue;
  // The head from its side, as on a medal: the nose ahead, the horns outside.
  const p=road(head,n,way,at),b=road(head-.012,n,way,at),dx=p.x-b.x,dy=p.y-b.y,flip=dy*p.ox-dx*p.oy>0?1:-1;
  alpha((1-gone)*step(0,.12,head),()=>{
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(dy,dx)+flip*.2);const size=1.02*fit*p.k;c.scale(size,size*flip);c.rotate(Math.sin(t*22+n*2)*.04);
   for(const s of [-1,1]){c.beginPath();c.moveTo(34,-7+s);c.bezierCurveTo(48,-20*s-6+Math.sin(t*26+s)*5,30,-32*s,6+Math.sin(t*20)*4,-34*s+Math.sin(t*24+s)*6);c.lineWidth=1.9;c.strokeStyle=hides[n].pale;c.stroke()}
   c.drawImage(headOf(n),-56,-52,112,96);c.restore()
  });
  add(()=>glow(c,p.x,p.y,34*fit*(1-gone)*p.k,hides[n].glow))
 }
 shock((t-.07)*3,'#5fd8ff',240);shock((t-.49)*3.2,'#ffe9a8');shock((t-.56)*3.2,'#a58bff',260);
 alpha((1-Math.abs(t-.5)/.045)*.75,()=>add(()=>level(0,()=>glow(c,0,0,240,'#fff6d6'))));
 // Pearls of light fall from high above onto the moon.
 add(()=>{for(let i=0;i<30;i++){const f=((t-.45)*2.1+chance(i))%1;if(t<.45||f<0)continue;const a=chance(i+3)*tau,q=at(Math.cos(a)*(16+chance(i+6)*70)*fit,Math.sin(a)*(16+chance(i+6)*70)*fit,(1-f)*far*.55);star(c,q.x,q.y,8*Math.sin(f*pi)*(1-gone)*q.k,i%3?'#bfeaff':'#ffe9a8')}});
 sparks(34,{colors:['#7ae6ff','#ff9ae4','#fff2b8'],wide:150*fit,high:220,size:6})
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
 const {alpha,add,night,ground,shock,shaft,sparks,heaven,reveal,level,at,post,far}=tools(c,t,view),{fit}=view;
 const open=out((t-.12)*3.6),close=step(.8,.95,t),wide=open*(1-close),R=122*fit*(.06+.94*wide);
 night(step(0,.12,t)*(1-step(.82,1,t)),'#1d0f52','#05031c');
 heaven(96,step(.02,.16,t)*(1-close),['#d8c8ff','#bfe8ff','#d8d0ff']);
 ground('astral','#8a5cff','#ffd978',8,out((t-.04)*5)*(1-close*.4),t*1.2);
 // The gate opens in the ground: the player stands over the middle of a galaxy. Its
 // wheels come down out of the sky, one after the other, and close around it.
 add(()=>level(0,()=>{glow(c,0,0,R*2.1,'#6a3cff');glow(c,0,0,R*1.5,'#3a8cff')}));
 if(R>3){
  level(0,()=>{
   c.beginPath();c.arc(0,0,R*.9,0,tau);c.clip();c.fillStyle='#0a0634';c.fillRect(-R,-R,R*2,R*2);
   add(()=>{for(const [k,turn,a] of [[1.12,-t*5,1],[.66,-t*8,.5]]){c.save();c.rotate(turn);c.globalAlpha*=a;const r=R*k;c.drawImage(spiralOf(),-r,-r,r*2,r*2);c.restore()}})
  });
  for(const [big,k,turn,from] of [[true,1.12,t*1.1,.1],[false,1.3,-t*1.6,.16]]){const come=clamp((t-from)/.16);alpha(come*2,()=>level(drop(come,far),()=>{c.rotate(turn);const r=122*fit*(1-close)*k;c.drawImage(wheelOf(big),-r,-r,r*2,r*2)}))}
 }
 // Light stands on the rim, and stars come straight down onto it.
 alpha(step(.2,.34,t)*(1-close),()=>add(()=>{for(let i=0;i<16;i++){
  const a=(i+.5)*tau/16,l=(i%2?58:84)+14*Math.sin(t*20+i*tau/4);
  post(a,R*1.02,l,.25,h=>{const g=c.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#ffffffe0');g.addColorStop(.4,'#a07cffa0');g.addColorStop(1,'#8a6bff00');c.fillStyle=g;c.fillRect(-3,-h,6,h)});
  const p=at(Math.cos(a)*R*1.02,Math.sin(a)*R*1.02);star(c,p.x,p.y,9,'#ffe6a0')
 }}));
 add(()=>{if(t>.14&&t<.84)for(let i=0;i<18;i++){const f=(t*1.7+chance(i)*1.3)%1,a=i*tau/18,q=at(Math.cos(a)*R*1.12,Math.sin(a)*R*1.12,(1-f)*far*.7);star(c,q.x,q.y,13*Math.sin(f*pi)*q.k,i%2?'#bfe0ff':'#ffe6a0')}});
 shaft(mix(20,48,open),'#7a5cff','#d8ccff',.85*step(.1,.17,t)*(1-step(.22,.42,t)*.74)*(1-step(.8,.94,t)));
 reveal();
 // Worlds go around the gate on two roads.
 for(const far2 of [1,0])alpha(.6*wide,()=>level(12,()=>{c.beginPath();c.arc(0,0,R*(far2?1.36:.72),0,tau);c.lineWidth=1.3;c.strokeStyle='#cbbcff';c.stroke()}));
 for(let n=0;n<6;n++){const out2=n%2,a=n*tau/6+t*(out2?3.2:-4.4),r=R*(out2?1.36:.72),p=at(Math.cos(a)*r,Math.sin(a)*r,12),s=(out2?19:13)*(1+.14*(n%3))*fit*wide*p.k;if(s>1){add(()=>glow(c,p.x,p.y,s*1.8,worlds[n][1]));c.drawImage(worldOf(n),p.x-s*1.25,p.y-s,s*2.5,s*2)}}
 shock((t-.17)*3,'#a98bff');shock((t-.25)*3,'#ffd978',260);shock((t-.86)*7,'#ffffff',300);
 alpha((1-Math.abs(t-.17)/.045)*.7,()=>add(()=>level(0,()=>glow(c,0,0,250,'#e8deff'))));
 alpha(1-Math.abs(t-.88)/.07,()=>add(()=>level(0,()=>{star(c,0,0,170*fit,'#cdbdff');glow(c,0,0,120,'#ffffff')})));
 sparks(44,{colors:['#c0a4ff','#8fe8ff','#ffe6a0'],wide:160*fit,high:230,fall:true,size:7})
}

const acts={phoenix,dragons,astral,...mythActs};
// view: reach, low, left, right: how far the picture goes from the feet · tilt: how
// round the ground looks · far: how high the camera is · hero: somebody stands there and stays in sight · air: how high a Tele holds them · own: the player's own arrival takes the whole screen.
export function paintGrand(c,key,t,view){
 // The whole of it fits into the picture of the one who arrives. A friend's is as large as life.
 const fit=view.own?clamp(Math.min(view.left,view.right,Math.max(view.reach,view.low)/view.tilt)/178,.6,1):1;
 c.save();c.lineCap=c.lineJoin='round';acts[key](c,t,{...view,fit});c.restore()
}
// Draws the small pictures ahead of time, while a loading screen is still up.
export function warmGrand(key){
 if(!Object.hasOwn(acts,key))return;
 const c=document.createElement('canvas').getContext('2d');
 for(const t of [.2,.6])paintGrand(c,key,t,{reach:300,low:60,left:200,right:200,tilt:1,own:true})
}
