// The wall papers of the grand homes in nest-manors.js: clear glass, crystal, palace
// marble, castle stone and the night sky. All are drawn for the full height of a
// wall. Those in `clear` let the eye through.
import {N,M,tau,tone,starAt} from './nest-patterns.js?v=5cec4f74cb7c';
const rgba=(hex,k)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+k+')'};
const fade=(c,x1,y1,x2,y2,stops)=>{const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([t,color])=>g.addColorStop(t,color));return g};
const stroke=(c,color,w,fn)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();fn();c.stroke()};
const across=(q,x,r,fn)=>{for(const s of [-N,0,N])if(x+s>-r&&x+s<N+r){q.c.save();q.c.translate(x+s,0);fn();q.c.restore()}};
// The picture is stretched to the height of a wall: round things are drawn flat.
const round=(c,x,y,fn)=>{c.save();c.translate(x,y);c.scale(1,.74);fn();c.restore()};
export const manorSkins={
 // Clear panes a metre wide in a slim frame, with the sky running over them.
 clearpane(q,a,b){
  const {c}=q;c.clearRect(0,0,N,N);
  c.fillStyle=fade(c,0,0,0,N,[[0,rgba(a,.34)],[.55,rgba(a,.15)],[1,rgba(a,.26)]]);c.fillRect(0,0,N,N);
  for(const x of [0,M]){
   c.save();c.beginPath();c.rect(x,0,M,N);c.clip();
   for(const [u,w,k] of [[30,54,.3],[104,16,.24],[190,30,.15]]){c.fillStyle=fade(c,0,0,0,N,[[0,'rgba(255,255,255,'+k+')'],[1,'rgba(255,255,255,'+k*.25+')']]);c.beginPath();c.moveTo(x+u+120,0);c.lineTo(x+u+w+120,0);c.lineTo(x+u+w-90,N);c.lineTo(x+u-90,N);c.fill()}
   c.restore()
  }
  for(const x of [0,M,N]){q.rect(x-7,0,14,N,b);q.rect(x-2,0,3,N,tone(b,.4))}
  q.rect(0,0,N,15,b);q.rect(0,N-20,N,20,b);q.rect(0,13,N,2,tone(b,.4));q.rect(0,N-20,N,2,tone(b,.4))
 },
 // Large cut faces of ice blue, rose and violet between bright edges.
 facets(q,a,b){
  const {c,rnd}=q,cols=4,rows=6,at=[];c.clearRect(0,0,N,N);
  for(let j=0;j<=rows;j++){at[j]=[];for(let i=0;i<cols;i++)at[j][i]=[(i+(j%2)/2+(rnd()-.5)*.42)*N/cols,j===0?0:j===rows?N:(j+(rnd()-.5)*.4)*N/rows];for(let i=0;i<=cols;i++)at[j][cols+i]=[at[j][i][0]+N,at[j][i][1]]}
  const inks=[a,'#9adcff','#5f86ee',b,'#8a68e6','#58c8e0','#f09ad8'],tri=(p,o,r,n)=>across(q,0,N,()=>{
   const g=c.createLinearGradient(...p,(o[0]+r[0])/2,(o[1]+r[1])/2),ink=inks[n%inks.length];g.addColorStop(0,rgba(ink,.94));g.addColorStop(1,rgba(ink,.62));
   c.fillStyle=g;c.beginPath();c.moveTo(...p);c.lineTo(...o);c.lineTo(...r);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=2.6;c.lineJoin='round';c.stroke()});
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const p=at[j],o=at[j+1],n=j*5+i*3;
   if(j%2){tri(p[i],p[i+1],o[i+1],n);tri(p[i],o[i+1],o[i],n+4)}else{tri(p[i],p[i+1],o[i],n);tri(p[i+1],o[i+1],o[i],n+2)}
  }
  for(let j=1;j<rows;j++)for(let i=0;i<cols;i++)if((i+j)%2){const [x,y]=at[j][i];across(q,x,30,()=>{const g=c.createRadialGradient(0,y,0,0,y,20);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-20,y-20,40,40)})}
 },
 // Palace marble: a fluted column every two metres, gold frames between them.
 court(q,a,b){
  const {c,rnd}=q,deep=tone(b,-.38),lit=tone(b,.5);q.fill(a);
  for(let i=0;i<14;i++){const x=rnd()*N,g=(rnd()-.5)*170,y=rnd()*N;across(q,x,200,()=>{c.globalAlpha=.16+rnd()*.16;stroke(c,'#a9a39b',1+rnd()*2,()=>{c.moveTo(0,y-90);c.bezierCurveTo(g,y-30,-g,y+40,g*.6,y+120)});c.globalAlpha=1})}
  const gilt=(x,y,w,h,r=0,t=6)=>{for(const [o,k,ink] of [[2.4,t,deep],[0,t,b],[-1.4,t*.35,lit]]){c.strokeStyle=ink;c.lineWidth=k;c.beginPath();c.roundRect(x+o,y+o,w,h,r);c.stroke()}};
  // A tall panel with an arched head and a low one below it.
  q.rect(74,92,N-148,268,tone(a,-.05),4);gilt(74,92,N-148,268,4);gilt(92,106,N-184,240,3,2.6);
  q.rect(74,388,N-148,72,tone(a,-.05),4);gilt(74,388,N-148,72,4,4.5);
  // A sun with laurels in the middle of the panel.
  round(c,M,214,()=>{
   for(let i=0;i<24;i++){c.save();c.rotate(i/24*tau);c.fillStyle=i%2?b:lit;c.beginPath();c.moveTo(-6,-34);c.lineTo(0,i%2?-62:-78);c.lineTo(6,-34);c.fill();c.restore()}
   c.fillStyle=deep;c.beginPath();c.arc(0,0,37,0,tau);c.fill();c.fillStyle=b;c.beginPath();c.arc(-1,-2,34,0,tau);c.fill();c.fillStyle=lit;c.beginPath();c.arc(-6,-8,20,0,tau);c.fill();c.fillStyle=b;starAt(c,20);
   for(const s of [-1,1])for(let i=0;i<9;i++){const t=-.5+i*.3;c.save();c.translate(s*Math.cos(t-.6)*104,Math.sin(t-.2)*96);c.rotate(s*(t+.4));c.fillStyle=i%2?b:deep;c.beginPath();c.ellipse(0,0,7,19,0,0,tau);c.fill();c.restore()}
  });
  for(const [x,y] of [[M,424]])for(let i=-3;i<=3;i++){c.fillStyle=i%2?b:deep;c.save();c.translate(x+i*34,y);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore()}
  across(q,0,60,()=>{
   q.c.fillStyle=fade(c,-38,0,38,0,[[0,tone(a,-.24)],[.25,tone(a,.3)],[.75,tone(a,-.02)],[1,tone(a,-.3)]]);c.fillRect(-34,56,68,404);
   for(let i=-2;i<=2;i++){c.fillStyle=fade(c,i*13-5,0,i*13+5,0,[[0,'rgba(120,105,88,.42)'],[1,'rgba(255,255,255,.75)']]);c.beginPath();c.roundRect(i*13-4,84,8,352,4);c.fill()}
   for(const [y,h,w] of [[52,12,46],[64,9,40],[440,10,40],[450,14,46]]){c.fillStyle=fade(c,0,y,0,y+h,[[0,lit],[.5,b],[1,deep]]);c.fillRect(-w,y,w*2,h)}
   for(const s of [-1,1])stroke(c,b,5,()=>{for(let i=0;i<=20;i++){const t=i/20*4.4,r=14*(1-i/26);c.lineTo(s*(26+Math.cos(t)*r),62+Math.sin(t)*r*.74)}})
  });
  q.rect(0,0,N,40,tone(a,.2));c.fillStyle=fade(c,0,28,0,46,[[0,lit],[.5,b],[1,deep]]);c.fillRect(0,28,N,16);for(let i=0;i<16;i++)q.rect(i*32+6,8,20,14,i%2?b:tone(b,.25),3);
  q.rect(0,466,N,46,tone(a,-.1));c.fillStyle=fade(c,0,464,0,476,[[0,lit],[1,deep]]);c.fillRect(0,464,N,9)
 },
 // Castle stone with roses climbing from below.
 keep(q,a,b){
  const {c,rnd}=q,h=N/12;q.fill(tone(a,-.3));
  for(let j=0;j<12;j++){let x=-(j%2)*42;const list=[];while(x<N-(j%2)*42-30){const w=Math.min(N-(j%2)*42-x,66+rnd()*52);list.push([x,w]);x+=w}
   for(const [u,w] of list){const k=(rnd()-.4)*.2,ink=rnd()>.86?tone(b,.5):tone(a,k);for(const s of [0,N]){c.fillStyle=ink;c.beginPath();c.roundRect(u+s+2,j*h+2,w-4,h-4,8);c.fill();q.rect(u+s+6,j*h+4,w-14,4,'rgba(255,255,255,.45)',2);q.rect(u+s+6,j*h+h-8,w-12,4,'rgba(110,70,80,.14)',2)}}}
  for(let i=0;i<8;i++){c.fillStyle=tone(a,.35);c.beginPath();c.moveTo(i*64+3,0);c.lineTo(i*64+3,20);c.arc(i*64+32,20,29,Math.PI,0,true);c.lineTo(i*64+61,0);c.fill();stroke(c,tone(a,-.22),2.5,()=>c.arc(i*64+32,20,29,0,Math.PI))}
  for(let i=0;i<9;i++){
   const x=(i*61+20)%N,high=110+((i*83)%170);let px=x,py=N;const pts=[];for(let t=0;t<=1;t+=.05){px=x+Math.sin(t*7+i)*20;py=N-t*high;pts.push([px,py])}
   across(q,0,N,()=>stroke(c,'#5f8a55',4,()=>pts.forEach(p=>c.lineTo(...p))));
   pts.forEach(([u,v],n)=>{for(const s of [-1,1])across(q,u+s*9,20,()=>{c.save();c.translate(0,v);c.rotate(s*(.7+rnd()*.6));c.fillStyle=['#6fa765','#8cc07c','#548a55'][(n+i)%3];c.beginPath();c.ellipse(0,0,6,10,0,0,tau);c.fill();c.restore()});
    if(n%4===2)across(q,u+(n%8===2?-7:8),26,()=>round(c,0,v,()=>{for(const [r,k] of [[14,-.12],[10,.14],[6,-.2]]){c.fillStyle=tone(b,k);c.beginPath();for(let m=0;m<5;m++){const t=m/5*tau+r;c.moveTo(0,0);c.arc(Math.cos(t)*r*.45,Math.sin(t)*r*.45,r*.62,0,tau)}c.fill()}}))})
  }
 },
 // A clear night in dark stone: a stream of stars, golden figures and slim arches.
 firmament(q,a,b){
  const {c,rnd}=q;c.fillStyle=fade(c,0,0,0,N,[[0,tone(a,-.25)],[.5,a],[1,tone(a,-.45)]]);c.fillRect(0,0,N,N);
  for(let i=0;i<34;i++){const t=i/34,x=t*N,y=N*(.36+.13*Math.sin(t*tau)),r=50+rnd()*66,ink=['#5a49c8','#8a4fd0','#2f7fd6','#c65bb8'][i%4];across(q,x,r,()=>{const g=c.createRadialGradient(0,y,0,0,y,r);g.addColorStop(0,rgba(ink,.34));g.addColorStop(1,rgba(ink,0));c.fillStyle=g;c.fillRect(-r,y-r,r*2,r*2)})}
  for(let i=0;i<330;i++){const x=rnd()*N,y=rnd()*N,near=Math.abs(y-N*(.36+.13*Math.sin(x/N*tau)))<70;if(!near&&i%2)continue;c.globalAlpha=.35+rnd()*.65;c.fillStyle=['#fff','#cfe2ff','#ffe9c4'][i%3];c.beginPath();c.arc(x,y,.7+rnd()*1.7,0,tau);c.fill()}c.globalAlpha=1;
  for(const [u,v,list] of [[70,120,[[0,0],[34,-26],[70,-14],[104,-40],[96,20],[60,34]]],[300,240,[[0,0],[28,34],[70,30],[98,60],[130,40],[70,-6]]],[120,300,[[0,0],[40,14],[62,-18],[98,-10]]]]){
   c.globalAlpha=.85;stroke(c,b,1.8,()=>list.forEach(([x,y])=>c.lineTo(u+x,v+y*.8)));c.globalAlpha=1;
   list.forEach(([x,y],i)=>round(c,u+x,v+y*.8,()=>{c.fillStyle=i%2?'#fff7dd':b;starAt(c,i%3?7:11)}))
  }
  // Slim gold arches, one a metre.
  for(const x of [0,M]){stroke(c,tone(b,-.35),7,()=>{c.moveTo(x+14,N-54);c.lineTo(x+14,150);c.bezierCurveTo(x+14,70,x+90,60,x+M/2,22);c.bezierCurveTo(x+M-90,60,x+M-14,70,x+M-14,150);c.lineTo(x+M-14,N-54)});stroke(c,b,3.4,()=>{c.moveTo(x+14,N-54);c.lineTo(x+14,150);c.bezierCurveTo(x+14,70,x+90,60,x+M/2,22);c.bezierCurveTo(x+M-90,60,x+M-14,70,x+M-14,150);c.lineTo(x+M-14,N-54)})}
  q.rect(0,N-52,N,52,tone(a,-.4));q.rect(0,N-54,N,6,b);q.rect(0,0,N,8,b);
  for(let i=0;i<8;i++)round(c,i*64+32,N-24,()=>{const phase=(i%4)/4;c.fillStyle='#fff1c4';c.beginPath();c.arc(0,0,13,0,tau);c.fill();c.fillStyle=tone(a,-.4);c.beginPath();c.arc(phase*26,0,13,0,tau);if(phase)c.fill()})
 }
};
export const clear=new Set(['clearpane','facets']);
export const manorTall=Object.keys(manorSkins);
export const manorGloss={clearpane:.04,facets:.06,court:.2,keep:.9,firmament:.16};
export const manorNight={facets:[.42,.62],firmament:[.85,.42],court:[.1,.7]};
