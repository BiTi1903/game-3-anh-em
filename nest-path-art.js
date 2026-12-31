// Surfaces that only the ways over the lawn wear. nest-skins.js calls these like its own:
// q is a brush on a canvas that covers two metres, a and b are the two colours.
import {N,tau,tone,cells} from './nest-patterns.js?v=237cbc6f3fae';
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
const rgb=h=>{const v=parseInt(h.slice(1),16);return [v>>16,v>>8&255,v&255]},frac=v=>v-Math.floor(v),hash=(a,b=0,s=0)=>frac(Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// Soft noise that repeats after two metres. `f` waves fit into them.
const noise=rnd=>{const g=Float32Array.from({length:4096},rnd);return (x,y,f)=>{x=x/N*f;y=y/N*f;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,U=u*u*(3-2*u),V=v*v*(3-2*v),at=(a,b)=>g[((b%f+f)%f)*64+(a%f+f)%f],p=at(i,j),q=at(i,j+1);return p+(at(i+1,j)-p)*U+(q+(at(i+1,j+1)-q)*U-p-(at(i+1,j)-p)*U)*V}};
// Tiles with rounded edges that catch the light: `at` says how far a point lies from the
// edge of its tile and which tile that is, `paint` its colour. What is left is the joint.
function tiles(q,at,paint,joint,{gap=2.5,round=7,lit=.5,rough=.05}={}){
 const {c,rnd}=q,n=noise(rnd),img=c.createImageData(N,N),d=img.data,far=new Float32Array(N*N),who=new Array(N*N),J=rgb(joint);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=at(x+.5,y+.5,n);far[y*N+x]=t[0];who[y*N+x]=t}
 const high=(x,y)=>{const t=Math.min(1,Math.max(0,(far[(y+N)%N*N+(x+N)%N]-gap)/round));return 1-(1-t)*(1-t)};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=y*N+x,t=who[k],on=Math.min(1,Math.max(0,(far[k]-gap)/1.6+.5)),light=1+(high(x+1,y+1)-high(x-1,y-1))*round*.5*lit*.5+(rnd()-.5)*rough,p=on?paint(t,x,y,n):J,j=.72+n(x,y,48)*.4;
  for(let i=0;i<3;i++)d[k*4+i]=p[i]*light*on+J[i]*j*(1-on);d[k*4+3]=255
 }
 c.putImageData(img,0,0)
}
const box=(x,y,X,Y,w,h,a,b)=>[Math.min(x-X,X+w-x,y-Y,Y+h-y),a,b,x-X,y-Y,w,h];
const turned=(v,k)=>v.map(c=>c*k);
// Bricks in rows, each half a brick further.
const bond=(w,h)=>(x,y)=>{const j=Math.floor(y/h),X=x-(j%2)*w/2,i=Math.floor(X/w);return box(X,y,i*w,j*h,w,h,(i+N/w)%(N/w),j)};
// Long stones that lock into each other at right angles.
const zigzag=(w,n)=>(x,y)=>{const i=Math.floor(x/w),j=Math.floor(y/w),m=N/w,r=((i-j)%(2*n)+2*n)%(2*n);return r<n?box(x,y,(i-r)*w,j*w,w*n,w,((i-r)%m+m)%m,j):box(x,y,i*w,(j-(2*n-1-r))*w,w,w*n,i+50,((j-(2*n-1-r))%m+m)%m)};
const quilt=[[0,0,2,2],[2,0,1,1],[3,0,1,2],[2,1,1,1],[0,2,1,1],[0,3,1,1],[1,2,1,2],[2,2,2,1],[2,3,1,1],[3,3,1,1]];
const patch=u=>(x,y)=>{const i=Math.floor(x/u/4),j=Math.floor(y/u/4),X=x/u-i*4,Y=y/u-j*4,[a,b,w,h]=quilt.find(([a,b,w,h])=>X>=a&&X<a+w&&Y>=b&&Y<b+h);return box(x,y,(i*4+a)*u,(j*4+b)*u,w*u,h*u,i*4+a,j*4+b)};
const square=u=>(x,y)=>{const i=Math.floor(x/u),j=Math.floor(y/u);return box(x,y,i*u,j*u,u,u,i,j)};
const hex=(x,y)=>{const w=N/5,h=N/6;let best=[1e9],next=1e9;for(let j=Math.floor(y/h)-1;j<Math.floor(y/h)+2;j++)for(let i=Math.floor(x/w)-1;i<Math.floor(x/w)+3;i++){const X=(i+(j&1?.5:0))*w,Y=(j+.5)*h,d=Math.hypot(x-X,(y-Y)*1.04);if(d<best[0]){next=best[0];best=[d,X,Y,(i+5)%5,(j+6)%6]}else if(d<next)next=d}return [(next-best[0])/2,best[3],best[4],x-best[1],y-best[2]]};
const veins=(t,x,y,n,s)=>{const o=hash(t[1],t[2],s)*400,v=Math.abs(frac((x*.004+y*.006+o)+n(x+o,y,5)*1.5+n(x,y+o,13)*.4)-.5);return Math.max(0,1-v*13)**2};
const over=(q,list,fn)=>{for(const [x,y,r] of list)q.wrap(x,y,r,()=>fn(q.c,r))};
const spread=(q,n,r)=>Array.from({length:n},()=>[q.rnd()*N,q.rnd()*N,r]);
const halo=(c,r,color,k)=>{const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=k;c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.globalAlpha=1};
export const pathSkins={
 soil(q,a,b){q.fill(a);spots(q,90,b,18,60,.26);spots(q,70,tone(a,.25),14,46,.22);spots(q,420,b,1.5,5,.5);spots(q,260,tone(a,.42),1.5,4.5,.5);for(let i=0;i<46;i++){const r=4+q.rnd()*7,t=q.rnd()*3,hue=['#9a8f80','#7f756a','#b1a38f'][i%3];q.wrap(q.rnd()*N,q.rnd()*N,14,()=>{const {c}=q;c.rotate(t);c.fillStyle='rgba(50,30,15,.4)';c.beginPath();c.ellipse(1.5,2.5,r,r*.75,0,0,tau);c.fill();c.fillStyle=hue;c.beginPath();c.ellipse(0,0,r,r*.72,0,0,tau);c.fill();c.fillStyle='rgba(255,250,235,.35)';c.beginPath();c.ellipse(-r*.25,-r*.25,r*.45,r*.28,0,0,tau);c.fill()})}},
 flags(q,a,b){stones(q,a,b,17,4)},
 cobble(q,a,b){stones(q,a,b,86,2.4)},
 pebbles(q,a,b){stones(q,a,b,330,1.1,384);const {c}=q;c.globalCompositeOperation='multiply';spots(q,60,'#d8c3a4',12,34,.5);spots(q,40,'#aebccb',10,28,.5);c.globalCompositeOperation='source-over'},
 planks(q,a,b){
  const A=rgb(a),w=N/2,h=N/8;tiles(q,bond(w,h),(t,x,y,n)=>{const o=hash(t[1],t[2])*300,g=n(x*.5+o,y*4+o,16)*.6+n(x+o,y*8,32)*.4,knot=Math.max(0,1-Math.hypot((t[3]-w*(.2+.6*hash(t[1],t[2],4)))*.45,t[4]-h/2)/11);return turned(A,.74+hash(t[1],t[2],2)*.26+g*.26-knot*.3)},b,{gap:2.5,round:6,lit:.6,rough:.04});
  const {c}=q;for(let j=0;j<8;j++)for(let i=0;i<2;i++)for(const [u,v] of [[9,14],[9,50],[w-9,14],[w-9,50]])q.wrap(i*w+(j%2)*w/2+u,j*h+v,5,()=>{c.fillStyle='rgba(45,28,14,.75)';c.beginPath();c.arc(0,0,3,0,tau);c.fill();c.fillStyle='rgba(255,235,200,.5)';c.beginPath();c.arc(-1,-1,1.1,0,tau);c.fill()})
 },
 bricks(q,a,b){const A=rgb(a),B=rgb('#8d3f2b'),C=rgb('#d98a62');tiles(q,bond(N/4,N/8),(t,x,y,n)=>{const k=hash(t[1],t[2]),v=k<.28?mix(A,B,.8):k>.78?mix(A,C,.7):A;return turned(v,.84+hash(t[1],t[2],3)*.16+n(x,y,40)*.18)},b,{gap:3,round:7,lit:.55,rough:.09})},
 slabs(q,a,b){const A=rgb(a),B=rgb('#b9a88c'),C=rgb('#9aa4a6');tiles(q,patch(N/8),(t,x,y,n)=>{const k=hash(t[1],t[2]),v=mix(A,k<.5?B:C,Math.abs(k-.5)*1.3);return turned(v,.82+n(x,y,9)*.16+n(x,y,44)*.12)},b,{gap:3.5,round:7,lit:.6,rough:.07});spots(q,60,'#6f9a4e',3,9,.45)},
 shore(q,a,b){
  const A=rgb(a),B=rgb(b),n=noise(q.rnd),{c}=q,img=c.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=Math.sin((y/N*7+n(x,y,4)*1.4)*tau),v=mix(B,A,.62+u*.2+n(x,y,30)*.22),k=(y*N+x)*4,g=.93+q.rnd()*.12;for(let i=0;i<3;i++)img.data[k+i]=v[i]*g;img.data[k+3]=255}c.putImageData(img,0,0);
  over(q,spread(q,9,26),(c,r)=>{c.rotate(q.rnd()*tau);const hue=['#f7a58a','#fff1e6','#f6c7d2','#ffd98a'][Math.floor(q.rnd()*4)];c.fillStyle='rgba(120,80,30,.35)';c.beginPath();c.ellipse(2,4,r*.6,r*.5,0,0,tau);c.fill();if(q.rnd()<.4){c.fillStyle=hue;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,k=i%2?r*.28:r*.72;c.lineTo(Math.sin(a)*k,-Math.cos(a)*k)}c.closePath();c.fill()}else{for(let i=-3;i<4;i++){c.fillStyle=i%2?tone(hue,-.12):hue;c.beginPath();c.moveTo(0,r*.5);c.arc(0,r*.5,r,-Math.PI/2+i*.23-.12,-Math.PI/2+i*.23+.12);c.closePath();c.fill()}}})
 },
 chevron(q,a,b){const A=rgb(a),B=rgb('#e0b48f'),C=rgb('#8c4a36');tiles(q,zigzag(N/16,4),(t,x,y,n)=>{const k=hash(t[1],t[2]);return turned(t[1]>=50?mix(A,C,.15+k*.35):mix(A,B,.15+k*.45),.88+n(x,y,34)*.22)},b,{gap:2,round:5,lit:.6})},
 // Only petals: the grass shows between them.
 petalfall(q,a,b){const {c,rnd}=q;for(let i=0;i<560;i++){const s=8+rnd()*10,t=rnd()*tau,k=rnd();q.wrap(rnd()*N,rnd()*N,24,()=>{c.rotate(t);c.fillStyle='rgba(60,40,50,.2)';c.beginPath();c.ellipse(1.5,3,s*.6,s,0,0,tau);c.fill();const g=c.createLinearGradient(0,s,0,-s);g.addColorStop(0,k<.8?tone(b,-.08):'#ffd3e2');g.addColorStop(1,k<.45?a:k<.8?tone(b,.45):'#fffafc');c.fillStyle=g;c.beginPath();c.moveTo(0,s);c.bezierCurveTo(-s*.95,s*.2,-s*.6,-s,0,-s*.72);c.bezierCurveTo(s*.6,-s,s*.95,s*.2,0,s);c.fill()})}},
 nephrite(q,a,b){
  const A=rgb(a),B=rgb(b),D=rgb('#2f7d62');tiles(q,square(N/4),(t,x,y,n)=>{const o=hash(t[1],t[2])*200,v=n(x+o,y+o,6)*.7+n(x,y+o,17)*.3;return mix(mix(D,A,Math.min(1,.25+v*1.3)),B,veins(t,x,y,n,1)*.45)},'#d8b45a',{gap:3.5,round:9,lit:.5,rough:.02});
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)q.wrap(i*128+64,j*128+64,60,()=>{const {c}=q;c.strokeStyle=(i+j)%2?'rgba(232,255,240,.6)':'rgba(232,197,106,.95)';c.lineWidth=2.6;for(let n=0;n<8;n++){c.save();c.rotate(n*Math.PI/4);c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(-15,-22,-8,-38,0,-44);c.bezierCurveTo(8,-38,15,-22,0,-8);c.stroke();c.restore()}c.beginPath();c.arc(0,0,7,0,tau);c.stroke()})
 },
 carrara(q,a,b){
  const A=rgb(a),B=rgb(b),D=rgb('#4a4652');tiles(q,square(N/4),(t,x,y,n)=>{const dark=(t[1]+t[2])%2,base=dark?D:A,v=veins(t,x,y,n,2);return turned(mix(base,dark?rgb('#d9b978'):B,v*(dark?.75:.6)),.9+n(x,y,7)*.14)},'#c99f45',{gap:2.5,round:5,lit:.35,rough:.015});
  const {c}=q;for(let i=0;i<4;i++)for(let j=0;j<4;j++)q.wrap(i*128,j*128,26,()=>{c.rotate(Math.PI/4);c.fillStyle='#8a6424';c.fillRect(-15,-15,30,30);c.fillStyle='#e6c066';c.fillRect(-13,-13,26,26);c.fillStyle='#fff0c0';c.fillRect(-13,-13,26,3)})
 },
 redcarpet(q,a,b){
  const {c}=q;q.fill(a);q.specks(5200,tone(a,-.35),1.2,3.2,.6);q.specks(2600,tone(a,.3),1,2.6,.3);
  const swirl=()=>{for(let k=0;k<4;k++){c.save();c.rotate(k*Math.PI/2);c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(-34,-24,-34,-62,0,-78);c.bezierCurveTo(34,-62,34,-24,0,-16);c.stroke();c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(-14,-36,-12,-52,0,-60);c.bezierCurveTo(12,-52,14,-36,0,-26);c.fill();c.beginPath();c.moveTo(18,-18);c.bezierCurveTo(44,-34,58,-20,48,-8);c.stroke();c.beginPath();c.moveTo(-18,-18);c.bezierCurveTo(-44,-34,-58,-20,-48,-8);c.stroke();c.restore()}star(c,17)};
  for(let i=0;i<2;i++)for(let j=0;j<4;j++)q.wrap(i*256+(j%2?192:64),j*128+64,90,()=>{c.scale(.86,.86);c.translate(1.5,2.5);c.strokeStyle=c.fillStyle='rgba(70,0,10,.55)';c.lineWidth=4;swirl();c.translate(-1.5,-2.5);c.strokeStyle=c.fillStyle=b;c.lineWidth=3;swirl()})
 },
 starpath(q,a,b){
  const A=rgb(a),n0=N/4,{c,rnd}=q;tiles(q,square(n0),(t,x,y,n)=>{const v=n(x,y,3)*.6+n(x,y,9)*.4;return mix(turned(A,.6),rgb('#5a4fae'),Math.max(0,v-.42)*1.5)},'#0f1536',{gap:3,round:8,lit:.6,rough:.03});
  for(let i=0;i<70;i++){const k=rnd();q.wrap(rnd()*N,rnd()*N,24,()=>{halo(c,k>.8?22:9,b,.5);c.fillStyle=k<.5?'#ffffff':k<.8?b:'#ffe9a6';star(c,2+k*13)})}
  // A few of them make a figure.
  const f=[[70,90],[150,60],[215,120],[300,95],[352,170],[290,235]];q.wrap(0,0,N,()=>{c.strokeStyle='rgba(159,212,255,.6)';c.lineWidth=2;c.beginPath();f.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke();for(const [x,y] of f){c.save();c.translate(x,y);halo(c,18,'#ffffff',.6);c.fillStyle='#fff';star(c,11);c.restore()}})
 },
 // Painted cement tiles of old Vietnamese houses.
 encaustic(q,a,b){
  const n=N/4,A=rgb(a),B=rgb(b),E=rgb('#d9a441');tiles(q,square(n),(t,x,y)=>{const u=t[3]-n/2,v=t[4]-n/2,r=Math.hypot(u,v),f=Math.atan2(u,v),leaf=22+22*Math.abs(Math.cos(f*2)),corner=Math.min(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>Math.hypot(u-i*n/2,v-j*n/2)));return r<8?E:r<leaf-5?B:r<leaf?A:corner<16?E:corner<33?B:corner<38?A:Math.abs(corner-46)<3?rgb('#7c3f34'):A},'#8f8674',{gap:1.4,round:3,lit:.4,rough:.05});
  spots(q,40,'#5b4c3c',8,30,.08)
 },
 maples(q,a,b){const {c,rnd}=q;for(let i=0;i<230;i++){const s=17+rnd()*17,t=rnd()*tau,hue=[a,b,'#f0b23c','#c33a1f','#8f5a24'][Math.floor(rnd()*5)];q.wrap(rnd()*N,rnd()*N,40,()=>{c.rotate(t);const leaf=(dx,dy,k)=>{c.fillStyle=k;c.beginPath();[[0,-1],[.2,-.5],[.55,-.7],[.45,-.25],[1,-.2],[.62,.12],[.7,.4],[.1,.32],[0,1],[-.1,.32],[-.7,.4],[-.62,.12],[-1,-.2],[-.45,-.25],[-.55,-.7],[-.2,-.5]].forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*s+dx,y*s+dy));c.closePath();c.fill()};leaf(2,4,'rgba(60,30,10,.28)');leaf(0,0,hue);c.strokeStyle='rgba(110,40,10,.5)';c.lineWidth=1.4;c.beginPath();c.moveTo(0,s*.8);c.lineTo(0,-s*.8);c.moveTo(0,0);c.lineTo(s*.7,-s*.14);c.moveTo(0,0);c.lineTo(-s*.7,-s*.14);c.stroke()})}},
 // A shallow brook over pebbles, with light on its waves.
 brook(q,a,b){
  stones(q,'#8fb0a6','#3f7f86',120,1.4,256);const {c,rnd}=q;c.globalAlpha=.5;q.fill(a);c.globalAlpha=1;
  const n=noise(rnd),img=c.getImageData(0,0,N,N),d=img.data,B=rgb(b);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=Math.abs(n(x,y,7)-.5)*2,v=Math.abs(n(x+91,y+37,11)-.5)*2,k=Math.max(0,1-Math.min(u,v)*8)**2*.75,i=(y*N+x)*4;for(let j=0;j<3;j++)d[i+j]+=(B[j]-d[i+j])*k}c.putImageData(img,0,0);
  over(q,spread(q,5,34),(c,r)=>{c.rotate(rnd()*tau);const hue=rnd()<.5?'#f2703a':'#fff3ea';c.fillStyle='rgba(10,60,70,.3)';c.beginPath();c.ellipse(5,9,r*.26,r*.68,0,0,tau);c.fill();c.fillStyle=hue;c.beginPath();c.moveTo(0,-r*.75);c.bezierCurveTo(r*.42,-r*.5,r*.24,r*.2,0,r*.42);c.bezierCurveTo(-r*.24,r*.2,-r*.42,-r*.5,0,-r*.75);c.fill();c.beginPath();c.moveTo(0,r*.3);c.lineTo(r*.28,r*.85);c.lineTo(0,r*.66);c.lineTo(-r*.28,r*.85);c.closePath();c.fill();c.fillStyle='#d9421f';c.beginPath();c.ellipse(0,-r*.2,r*.14,r*.2,0,0,tau);c.fill()})
 },
 dragon(q,a,b){
  const A=rgb(a),B=rgb(b),G=rgb('#f3d27c'),w=N/6,h=N/12;
  tiles(q,(x,y)=>{for(let j=Math.floor(y/h)+1;j>=Math.floor(y/h)-2;j--){const X=(Math.floor((x-(j&1)*w/2)/w)+.5)*w+(j&1)*w/2,r=Math.hypot(x-X,y-j*h);if(r<w*.56&&y>=j*h-2)return [w*.56-r,(Math.round(X/w*2)+12)%12,(j+12)%12,x-X,y-j*h]}return [0,0,0,0,0]},(t,x,y,n)=>{const r=Math.hypot(t[3],t[4])/(w*.56);return r>.83?G:mix(A,B,Math.min(1,r*r*1.15+hash(t[1],t[2])*.2-.1+Math.max(0,1-Math.abs(t[3])/3)*.25))},'#5b3a10',{gap:1.5,round:9,lit:.7,rough:.02})
 },
 gems(q,a,b){
  const hues=[a,b,'#ff9fdc','#8ff0d0','#ffe08a'].map(rgb),W=rgb('#ffffff');tiles(q,hex,(t,x,y)=>{const f=Math.floor((Math.atan2(t[3],t[4])+Math.PI)/(Math.PI/3)),r=Math.hypot(t[3],t[4]),v=hues[Math.floor(hash(t[1],t[2])*5)];return r<21?mix(v,W,.4):turned(mix(v,W,[.42,.2,.02,0,.1,.3][f%6]),[1,.98,.86,.72,.8,.96][f%6])},'#f4eaff',{gap:2.4,round:4,lit:.45,rough:.01});
  for(let i=0;i<20;i++){const r=5+q.rnd()*9;q.wrap(q.rnd()*N,q.rnd()*N,24,()=>{q.c.fillStyle='rgba(255,255,255,.95)';star(q.c,r)})}
 },
 clouds(q,a,b){const {c,rnd}=q;q.fill(b);for(let i=0;i<120;i++){const r=30+rnd()*46,hue=i%5===0?'#ffc4df':i%4===0?'#c3b6f7':i%3===0?'#a9cdf5':a;q.wrap(rnd()*N,rnd()*N,r*1.1,()=>{const g=c.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.45,tone(hue,.35));g.addColorStop(.85,hue);g.addColorStop(1,'rgba(120,140,205,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)})}for(let i=0;i<26;i++)q.wrap(rnd()*N,rnd()*N,18,()=>{halo(c,16,'#fff3b8',.7);c.fillStyle='#ffc93f';star(c,7+rnd()*8)})},
 galaxy(q,a,b){
  const {c,rnd}=q,n=noise(rnd),img=c.createImageData(N,N),A=rgb(a),B=rgb(b),C=rgb('#ff6fc4'),D=rgb('#4fe0ff');for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=n(x,y,3),u=n(x+w*150,y-w*110,5),v=n(x-w*90+200,y+w*170,7),f=n(x,y,24),k=(y*N+x)*4;let p=mix(turned(A,.45),B,Math.max(0,u-.3)*1.35);p=mix(p,C,Math.max(0,v-.55)*1.6);p=mix(p,D,Math.max(0,.36-v)*1.7);for(let i=0;i<3;i++)img.data[k+i]=p[i]*(.8+f*.4);img.data[k+3]=255}c.putImageData(img,0,0);
  for(const [x,y,r] of [[150,170,96],[400,390,74]])q.wrap(x,y,r,()=>{halo(c,r,'rgba(255,220,250,.9)',.75);c.rotate(.5);c.scale(1,.62);for(let i=0;i<220;i++){const t=i/220,a=t*9+(i%2)*Math.PI,k=t*r*.92;c.fillStyle=i%3?'rgba(255,255,255,.85)':'rgba(255,205,240,.9)';c.beginPath();c.arc(Math.cos(a)*k+(rnd()-.5)*9,Math.sin(a)*k+(rnd()-.5)*9,1+rnd()*1.7,0,tau);c.fill()}halo(c,r*.3,'#fff6d8',1)});
  for(let i=0;i<150;i++){const k=rnd();q.wrap(rnd()*N,rnd()*N,16,()=>{if(k>.86)halo(c,14,'#ffffff',.55);c.fillStyle=k<.7?'#ffffff':'#ffe9a6';k>.8?star(c,4+k*7):(c.beginPath(),c.arc(0,0,.7+k*1.4,0,tau),c.fill())})}
 }
};
export const pathGloss={soil:1,flags:.85,cobble:.7,pebbles:.8,planks:.7,bricks:.88,slabs:.82,shore:.95,chevron:.82,petalfall:.8,nephrite:.2,carrara:.16,redcarpet:.9,starpath:.3,encaustic:.45,maples:.9,brook:.12,dragon:.24,gems:.14,clouds:.95,galaxy:.22};
export const pathNight={starpath:[1.15,.5],gems:[.55,.62],galaxy:[1.05,.42]};
// Pale surfaces take in some of the sun, so that their drawing stays clear at noon.
export const pathTone={shore:.66,gems:.62,clouds:.66,encaustic:.68,flags:.7,slabs:.8,pebbles:.8,nephrite:.7,petalfall:.8,maples:.85,brook:.8,dragon:.8};
