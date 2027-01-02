// The show when a home or an island grows: the page goes dark, rockets climb, the
// new place leaps out of a sunburst over a ribbon with its name, and paper falls.
// It lies over every window. A tap or a key ends it, and it ends by itself.
import {draws} from './tiny-shapes.js?v=4ccb618202d2';
const tau=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,any=(a,b)=>mix(a,b,Math.random()),one=list=>list[Math.floor(Math.random()*list.length)];
// colors light the rockets, `bits` fall (or rise, under water), `shells` are the
// forms a rocket opens into.
const themes={
 nest:{colors:['#ffd257','#ff8fb6','#b99bff','#7fe3d0','#ffb36b'],bits:['petal','heart','star','paper'],shells:['ball','heart','star','ring']},
 pet:{colors:['#ffb45e','#ff8fb6','#8fe07a','#6fd0ff','#ffe27a'],bits:['paw','butterfly','leaf','petal'],shells:['ball','paw','heart','ring']},
 reef:{colors:['#6ff0e4','#7fb8ff','#ffb3de','#fff0b0','#b59bff'],bits:['bubble','bubble','fish','star'],shells:['ring','ball','star'],rise:true},
 sky:{colors:['#9be87f','#ffd257','#ff9ac0','#8fd4ff','#c9a6ff'],bits:['leaf','petal','fluff','star'],shells:['ball','rose','star','ring']}
};
// Where spark i of n flies, in sizes of its burst.
const forms={
 ball(i,n){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.4,k=i%4?1:.55;return [Math.cos(a)*r*k,y*k]},
 ring(i,n){const a=i/n*tau*2,k=i<n/2?1:.62;return [Math.cos(a)*k,Math.sin(a)*k*.5+Math.cos(a)*k*.28]},
 heart(i,n){const a=i/n*tau,q=.062;return [16*Math.sin(a)**3*q,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*q]},
 star(i,n){const u=i/n*10,j=Math.floor(u),at=k=>{const a=k*tau/10,r=k%2?.45:1.06;return [Math.sin(a)*r,-Math.cos(a)*r]},a=at(j),b=at(j+1);return [mix(a[0],b[0],u-j),mix(a[1],b[1],u-j)]},
 rose(i,n){const a=i/n*tau,r=.45+.6*Math.abs(Math.sin(a*2.5));return [Math.cos(a)*r,Math.sin(a)*r]},
 paw(i,n){const [x,y,w,h]=[[0,.35,.5,.4],[-.72,-.1,.19,.28],[-.28,-.58,.19,.3],[.28,-.58,.19,.3],[.72,-.1,.19,.28]][i%5],a=Math.floor(i/5)/Math.ceil(n/5)*tau;return [x+Math.cos(a)*w,y+Math.sin(a)*h]}
};
const pictures=new Map();
function picture(key,size,draw){
 if(!pictures.has(key)){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);pictures.set(key,c)}
 return pictures.get(key)
}
const glow=color=>picture('glow'+color,64,g=>{
 const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.16,'#fff');q.addColorStop(.34,color+'d8');q.addColorStop(.62,color+'44');q.addColorStop(1,color+'00');g.fillStyle=q;g.fillRect(0,0,64,64)
});
// A white shape in a colour, lit from above.
const bit=(name,color)=>picture(name+color,64,g=>{
 g.save();g.translate(32,32);g.scale(.48,.48);g.fillStyle='#fff';draws[name](g);g.restore();
 g.globalCompositeOperation='multiply';g.fillStyle=color;g.fillRect(0,0,64,64);
 const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'#ffffff88');q.addColorStop(.45,'#ffffff00');q.addColorStop(1,'#40206033');g.globalCompositeOperation='source-over';g.fillStyle=q;g.fillRect(0,0,64,64);
 g.globalCompositeOperation='destination-in';g.translate(32,32);g.scale(.48,.48);g.fillStyle='#fff';draws[name](g)
});

// The sky of one show. Times are in seconds, lengths in parts of the shorter side.
function sky(canvas,{colors,bits,shells,rise},{few,card,long,small}){
 const g=canvas.getContext('2d');let W,H,S,scale;
 function fit(){
  W=innerWidth;H=innerHeight;S=Math.min(W,H,620);scale=Math.min(devicePixelRatio||1,2,Math.sqrt((few<1?5e5:1.5e6)/(W*H)));
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
 }
 fit();
 // Rockets open beside and above the card while it is up, later all over the sky.
 const tall=H>W,rockets=[];
 const launch=(at,x,y,size)=>rockets.push({at,x,y,size,from:x+any(-.12,.12),form:one(shells),color:one(colors),second:one(colors),n:Math.round(any(64,88)*Math.sqrt(few)),turn:any(-.25,.25)});
 const sides=tall?[[.18,.14],[.82,.12],[.5,.07],[.14,.74],[.86,.72],[.24,.24],[.78,.26]]:[[.13,.26],[.87,.24],[.24,.6],[.77,.62],[.1,.5],[.9,.5],[.3,.14]];
 (small?sides.slice(0,3):sides).forEach(([x,y],i)=>launch(.1+i*.34+any(0,.12),x+any(-.03,.03),y+any(-.03,.03),any(.24,.34)));
 for(let at=small?long:card;at<long-1.5;at+=.42/few)launch(at,any(.1,.9),any(.1,tall?.42:.5),any(.26,.4));
 // Two cannons in the lower corners throw ribbons, and the paper comes from above.
 const ribbons=[],papers=[];
 for(let i=0;i<Math.round((small?6:18)*few);i++){const s=i%2?1:-1;ribbons.push({at:.16+Math.floor(i/6)*.5,x:s<0?-.02:1.02,vx:-s*any(.35,1.05),vy:any(1.25,2.1),color:one(colors),w:any(.014,.024),turn:any(0,tau),beat:any(5,9)})}
 for(let i=0;i<Math.round((small?34:76)*few);i++)papers.push({at:any(.1,Math.max(1.4,long-3.2)),x:any(-.05,1.05),v:any(.2,.42),sway:any(.02,.07),size:any(.028,.058)*(rise?1.15:1),pic:bit(one(bits),one(colors)),turn:any(0,tau),spin:any(-2.4,2.4),flip:any(2,5)});
 function rocket(r,t){
  const x=r.x*W,y=r.y*H,up=.62,a=t-r.at;if(a<0||a>2.5)return;
  if(a<up){
   const at=k=>{const e=1-(1-k)**2.2;return [mix(r.from*W,x,e)+Math.sin(k*22)*S*.004,mix(H*1.04,y,e)]};
   for(let i=0;i<10;i++){const k=a/up-i*.028;if(k<0)break;const [px,py]=at(k),d=S*.034*(1-i/11);g.globalAlpha=1-i/10;g.drawImage(glow(i?r.color:'#fff0b0'),px-d/2,py-d/2,d,d)}
   return
  }
  const b=a-up,R=r.size*S,c=Math.cos(r.turn),s=Math.sin(r.turn),life=1.75,far=q=>1-Math.exp(-3.1*Math.max(0,q)),drop=q=>.085*S*q*q,fade=Math.min(1,(1-b/life)*1.9);if(fade<=0)return;
  if(b<.3){const d=R*(1+b*3);g.globalAlpha=(1-b/.3)*.5;g.drawImage(glow(r.color),x-d/2,y-d/2,d,d)}
  const shape=forms[r.form],near=far(b-.11),now=far(b);
  for(const half of [0,1]){
   g.beginPath();for(let i=half;i<r.n;i+=2){const [u,v]=shape(i,r.n),p=(u*c-v*s)*R,q=(u*s+v*c)*R;g.moveTo(x+p*near,y+q*near+drop(b-.11));g.lineTo(x+p*now,y+q*now+drop(b))}
   g.globalAlpha=fade*.8;g.lineCap='round';g.strokeStyle=half?r.second:r.color;g.lineWidth=Math.max(1,S*.0062*fade);g.stroke()
  }
  for(let i=0;i<r.n;i++){
   const [u,v]=shape(i,r.n),d=S*.034*(.55+.45*fade)*Math.min(1,.3+b*2)*(b>.8?.5+Math.abs(Math.sin(b*17+i*2.4))*.8:1);
   g.globalAlpha=fade;g.drawImage(glow(i%2?r.second:r.color),x+(u*c-v*s)*R*now-d/2,y+(u*s+v*c)*R*now+drop(b)-d/2,d,d)
  }
 }
 // A strip of satin that turns as it flies: the back is darker than the front.
 function ribbon(r,t){
  const a=t-r.at;if(a<0||a>3.4)return;const H0=H*.98,w=r.w*S,pull=q=>(1-Math.exp(-1.5*q))/1.5;
  const at=q=>[r.x*W+r.vx*pull(q)*W*(tall?.9:.55)+Math.sin(q*r.beat+r.turn)*S*.022,H0-r.vy*pull(q)*H*.92+q*q*H*.15];
  let was=null;g.globalAlpha=Math.min(1,(3.4-a)*1.6);
  for(let i=0;i<=15;i++){
   const q=a-i*.032;if(q<0)break;const [x,y]=at(q),k=Math.cos(q*r.beat*1.3+r.turn+i*.5),half=w*.5*(.28+.72*Math.abs(k));
   if(was){g.beginPath();g.moveTo(was[0]-was[2],was[1]);g.lineTo(was[0]+was[2],was[1]+was[2]*.5);g.lineTo(x+half,y+half*.5);g.lineTo(x-half,y);g.closePath();g.fillStyle=r.color;g.fill();if(k<0){g.fillStyle='#35156050';g.fill()}else if(k>.75){g.fillStyle='#ffffff70';g.fill()}}
   was=[x,y,half]
  }
 }
 function paper(p,t){
  const a=t-p.at;if(a<0)return;const d=p.size*S,y=rise?H*1.05-a*p.v*H:a*p.v*H-d;if(rise?y<-d:y>H+d)return;
  g.save();g.globalAlpha=Math.min(1,a*4,Math.max(0,(long-t)*1.4));g.translate(p.x*W+Math.sin(a*2.1+p.turn)*p.sway*S,y);g.rotate(rise?Math.sin(a*2+p.turn)*.3:p.turn+p.spin*a);
  if(!rise)g.scale(.25+.75*Math.abs(Math.cos(a*p.flip+p.turn)),1);g.drawImage(p.pic,-d/2,-d/2,d,d);g.restore()
 }
 return {
  draw(t){
   if(innerWidth!==W||innerHeight!==H)fit();
   g.setTransform(scale,0,0,scale,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);
   g.globalCompositeOperation='lighter';for(const r of rockets)rocket(r,t);
   g.globalCompositeOperation='source-over';for(const r of ribbons)ribbon(r,t);for(const p of papers)paper(p,t)
  }
 }
}

// The little one for a pot, an oven or a fish: a few rockets and some paper over the
// page, which stays in use.
export function cheer(theme='nest'){
 if(live||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 document.querySelector('.fanfare.small')?.remove();
 const layer=document.createElement('div'),canvas=document.createElement('canvas'),long=3.4,began=performance.now();
 layer.className='fanfare small';layer.setAttribute('aria-hidden','true');layer.append(canvas);document.body.append(layer);
 const show=sky(canvas,themes[theme],{few:document.body.dataset.graphics==='speed'?.55:1,card:0,long,small:true});lift(layer);
 const draw=now=>{if(!layer.isConnected)return;requestAnimationFrame(draw);show.draw(Math.max(0,now-began)/1000)};requestAnimationFrame(draw);
 // A window that opens now would lie over it.
 setTimeout(()=>{if(layer.isConnected)lift(layer)},90);setTimeout(()=>layer.remove(),long*1000)
}
// Windows sit in the top layer. This has to lie over them.
function lift(layer){if(!layer.showPopover)return;layer.popover='manual';if(layer.matches(':popover-open'))layer.hidePopover();layer.showPopover()}

const starShape='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3.5 30 17l14.5 1.6-10.8 9.9 3 14.4L24 35.7 11.3 42.9l3-14.4L3.5 18.6 18 17z"/></svg>';
let live=null;
export const stopFanfare=()=>live?.();
// theme: nest, pet, reef or sky · art: HTML of the new place · title, line: words ·
// rank, top: stars when there are few ranks, else a medal with the number ·
// hold: how long the card stays · after: how long the sky goes on, without the card,
// for a view of the place itself. Returns a promise that is kept when all is over.
export function fanfare({theme='nest',art='',title,line='',rank=0,top=0,hold=3000,after=0,onView}){
 live?.();document.querySelector('.fanfare.small')?.remove();
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)after=0;
 const layer=document.createElement('div'),stars=top&&top<=5;
 layer.className='fanfare';layer.dataset.theme=theme;
 layer.innerHTML='<i class="ffVeil"></i><div class="ffCard" role="status"><i class="ffRays"></i><i class="ffHalo"></i><div class="ffArt">'+art+'</div><div class="ffRibbon"><b></b></div>'+
  (stars?'<div class="ffStars" aria-hidden="true">'+Array.from({length:top},(_,i)=>'<i class="'+(i<rank?i===rank-1?'on new':'on':'')+'" style="--i:'+i+'">'+starShape+'</i>').join('')+'</div>':rank?'<div class="ffMedal" aria-hidden="true"><b>'+rank+'</b></div>':'')+
  '<p></p></div><canvas aria-hidden="true"></canvas><small class="ffSkip">Chạm để bỏ qua</small>';
 layer.querySelector('.ffRibbon b').textContent=title;const say=layer.querySelector('p');say.textContent=line;say.hidden=!line;
 // Only what lies inside the uppermost window can be tapped.
 ([...document.querySelectorAll('dialog:modal')].at(-1)||document.body).append(layer);
 lift(layer);
 return new Promise(done=>{
  const long=(hold+after)/1000,few=document.body.dataset.graphics==='speed'?.55:1,began=performance.now(),show=calm?null:sky(layer.querySelector('canvas'),themes[theme],{few,card:hold/1000,long});
  let frame=0,over=false;
  const end=()=>{
   if(over)return;over=true;live=null;clearTimeout(leave);clearTimeout(last);removeEventListener('keydown',key,true);
   layer.classList.add('left','gone');setTimeout(()=>{cancelAnimationFrame(frame);layer.remove()},calm?0:320);done()
  };
  // The first moments belong to the tap that paid for it.
  const skip=()=>{if(performance.now()-began>600)end()};
  const key=e=>{if(!['Escape','Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation();skip()};
  const leave=setTimeout(()=>{if(after){layer.classList.add('left');onView?.()}},hold),last=setTimeout(end,hold+after);
  layer.onclick=skip;addEventListener('keydown',key,true);live=end;
  if(show){const draw=now=>{frame=requestAnimationFrame(draw);show.draw(Math.max(0,now-began)/1000)};frame=requestAnimationFrame(draw)}
 })
}
