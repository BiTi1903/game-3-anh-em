// Surfaces that only the ways over the lawn wear. nest-skins.js calls these like its own:
// q is a brush on a canvas that covers two metres, a and b are the two colours.
import {N,tau,tone,cells} from './nest-patterns.js?v=516e6c66f00f';
const spots=(q,n,color,a,b,k)=>{const {c,rnd}=q;c.fillStyle=color;for(let i=0;i<n;i++){const r=a+(b-a)*rnd(),t=k*(.35+.65*rnd());q.wrap(rnd()*N,rnd()*N,r,()=>{c.globalAlpha=t;c.beginPath();c.ellipse(0,0,r,r*.7,0,0,tau);c.fill()})}c.globalAlpha=1};
// Stones that fit into each other, each with a lit and a shaded side.
function stones(q,a,b,n,joint,size=256){
 const {c,rnd}=q,near=new Float32Array(size*size),edge=new Float32Array(size*size),who=new Uint8Array(size*size),part=h=>{const v=parseInt(h.slice(1),16);return [v>>16,v>>8&255,v&255]},A=part(a),B=part(b),hue=Array.from({length:n},()=>(rnd()-.5)*.26);
 cells(rnd,n,size,(x,y,d,e,id)=>{const k=y*size+x;near[k]=d;edge[k]=e-d;who[k]=id});
 const el=document.createElement('canvas');el.width=el.height=size;const g=el.getContext('2d'),img=g.createImageData(size,size),at=(x,y)=>edge[(y+size)%size*size+(x+size)%size],high=v=>Math.min(1,Math.max(0,(v-joint)/5));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=y*size+x,on=high(edge[k]),lit=(high(at(x+1,y+1))-high(at(x-1,y-1)))*.3,s=1+hue[who[k]]+lit+(rnd()-.5)*.07,m=.82+rnd()*.3;
  for(let i=0;i<3;i++)img.data[k*4+i]=B[i]*m*(1-on)+A[i]*s*on;img.data[k*4+3]=255
 }
 g.putImageData(img,0,0);c.imageSmoothingQuality='high';c.drawImage(el,0,0,N,N)
}
const star=(c,r)=>{c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?r*.3:r;c.lineTo(Math.sin(a)*k,-Math.cos(a)*k)}c.closePath();c.fill()};
export const pathSkins={
 soil(q,a,b){q.fill(a);spots(q,90,b,18,60,.22);spots(q,70,tone(a,.3),14,46,.2);spots(q,420,b,1.5,5,.5);spots(q,260,tone(a,.5),1.5,4.5,.55);spots(q,26,'#8d8478',5,10,.8)},
 flags(q,a,b){stones(q,a,b,17,4)},
 cobble(q,a,b){stones(q,a,b,86,2.4)},
 // Only petals: the grass shows between them.
 petalfall(q,a,b){const {c,rnd}=q;for(let i=0;i<430;i++){const s=8+rnd()*9,t=rnd()*tau,k=rnd();q.wrap(rnd()*N,rnd()*N,22,()=>{c.rotate(t);c.fillStyle='rgba(60,40,50,.16)';c.beginPath();c.ellipse(1.5,2.5,s*.6,s,0,0,tau);c.fill();c.fillStyle=k<.45?a:k<.8?b:'#fff4f8';c.beginPath();c.moveTo(0,s);c.bezierCurveTo(-s*.95,s*.2,-s*.6,-s,0,-s*.72);c.bezierCurveTo(s*.6,-s,s*.95,s*.2,0,s);c.fill()})}},
 redcarpet(q,a,b){const {c}=q;q.fill(a);q.specks(4600,tone(a,-.25),1.2,3.2,.5);q.specks(2600,tone(a,.3),1,2.6,.3);for(let i=0;i<4;i++)for(let j=0;j<4;j++)q.wrap(i*128+(j%2?96:32),j*128+64,40,()=>{c.strokeStyle=b;c.lineWidth=3.4;c.beginPath();c.moveTo(0,-34);c.lineTo(22,0);c.lineTo(0,34);c.lineTo(-22,0);c.closePath();c.stroke();c.fillStyle=b;star(c,13)})},
 starpath(q,a,b){
  const {c,rnd}=q,s=N/4;q.fill(tone(a,-.35));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){q.rect(i*s+4,j*s+4,s-8,s-8,tone(a,(rnd()-.5)*.16),10);c.globalAlpha=.35;q.rect(i*s+7,j*s+7,s-14,3,b,2);c.globalAlpha=1}
  for(let i=0;i<46;i++){const k=rnd();q.wrap(rnd()*N,rnd()*N,16,()=>{c.fillStyle=k<.5?'#ffffff':k<.8?b:'#ffe9a6';star(c,3+k*11)})}
 }
};
export const pathGloss={soil:1,flags:.85,cobble:.7,petalfall:.8,redcarpet:.9,starpath:.3};
export const pathNight={starpath:[1.15,.5]};
