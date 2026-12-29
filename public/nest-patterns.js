// The rare papers, floors and grounds of Tổ Ấm. nest-skins.js draws the plain
// ones and calls these the same way: q is a brush on a canvas of N by N that
// covers two metres, a and b are the two colours of the finish.
export const N=512,M=N/2,tau=Math.PI*2;
export const tone=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=s=>{const c=n>>s&255;return Math.round(k>0?c+(255-c)*k:c*(1+k))};return 'rgb('+f(16)+','+f(8)+','+f(0)+')'};
export const petals=(c,r,n,color,heart)=>{c.fillStyle=color;for(let i=0;i<n;i++){const a=i/n*tau;c.beginPath();c.ellipse(Math.sin(a)*r*.55,Math.cos(a)*r*.55,r*.36,r*.48,-a,0,tau);c.fill()}c.fillStyle=heart;c.beginPath();c.arc(0,0,r*.26,0,tau);c.fill()};
export const starAt=(c,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,k=i%2?r*.45:r;c.lineTo(Math.sin(a)*k,-Math.cos(a)*k)}c.closePath();c.fill()};
const disc=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
const fade=(c,x1,y1,x2,y2,stops)=>{const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([t,color])=>g.addColorStop(t,color));return g};
const glow=(c,x,y,r,color,k=1)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.replace(/[\d.]+\)$/,'0)'));c.globalAlpha=k;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
const rgba=(hex,k)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+k+')'};
const line=(c,color,w,fn)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();fn();c.stroke()};
// A tall picture comes back at its sides only.
const across=(q,x,r,fn)=>{for(const s of [-N,0,N])if(x+s>-r&&x+s<N+r){q.c.save();q.c.translate(x+s,0);fn();q.c.restore()}};
// A tall picture is stretched to the height of a wall. Round things are drawn a
// little flat, so that they stand there as circles.
const still=(c,y,k=1)=>{c.translate(0,y);c.scale(k,k*.74)};
// Soft spots that cross the edges, unlike the small specks of the brush.
const spots=(q,n,color,a,b,k)=>{for(let i=0;i<n;i++){const r=a+(b-a)*q.rnd(),t=k*q.rnd();q.wrap(q.rnd()*N,q.rnd()*N,r,()=>{q.c.globalAlpha=t;disc(q.c,0,0,r,color);q.c.globalAlpha=1})}};
// A flower with five notched petals, light at the tips.
function blossom(c,r,color,heart='#ffe08a'){
 for(let i=0;i<5;i++){c.save();c.rotate(i/5*tau);const g=c.createLinearGradient(0,0,0,-r);g.addColorStop(0,tone(color,-.12));g.addColorStop(.45,color);g.addColorStop(1,tone(color,.62));c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.62,-r*.3,-r*.5,-r,-r*.12,-r*.98);c.lineTo(0,-r*.82);c.lineTo(r*.12,-r*.98);c.bezierCurveTo(r*.5,-r,r*.62,-r*.3,0,0);c.fill();c.restore()}
 line(c,tone(color,-.35),Math.max(1,r*.05),()=>{for(let i=0;i<10;i++){const a=i/10*tau;c.moveTo(0,0);c.lineTo(Math.sin(a)*r*.4,Math.cos(a)*r*.4)}});
 for(let i=0;i<10;i++){const a=i/10*tau;disc(c,Math.sin(a)*r*.42,Math.cos(a)*r*.42,r*.055,heart)}disc(c,0,0,r*.13,heart)
}
const cloudAt=(c,s,shade)=>{for(const [u,v,r] of [[-46,6,22],[46,6,22],[-20,-10,28],[16,-8,32],[0,12,28]]){const g=c.createRadialGradient(u*s-r*s*.3,v*s-r*s*.45,r*s*.1,u*s,v*s,r*s);g.addColorStop(0,'#ffffff');g.addColorStop(.62,'#ffffff');g.addColorStop(1,shade);disc(c,u*s,v*s,r*s,g)}};
// The curl of an old court cloud, drawn with one line.
function curl(c,r,turns=1.6,dir=1){c.beginPath();for(let i=0;i<=40;i++){const t=i/40,a=t*turns*tau*dir,k=r*(1-t*.86);c.lineTo(Math.cos(a)*k,Math.sin(a)*k)}c.stroke()}
// Cells that repeat at every edge: for each point the distance to the nearest
// seed, to the second nearest, and which seed it was.
export function cells(rnd,n,size,each){
 const seeds=Array.from({length:n},()=>[rnd()*size,rnd()*size]);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let a=1e9,b=1e9,id=0;
  for(let i=0;i<n;i++){let dx=Math.abs(seeds[i][0]-x),dy=Math.abs(seeds[i][1]-y);if(dx>size/2)dx=size-dx;if(dy>size/2)dy=size-dy;const d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=i}else if(d<b)b=d}
  each(x,y,Math.sqrt(a),Math.sqrt(b),id)
 }
}
// Paint point by point on a quarter of the size, then spread it smoothly.
function pixels(q,size,fn){
 const el=document.createElement('canvas');el.width=el.height=size;const g=el.getContext('2d'),img=g.createImageData(size,size),d=img.data;
 fn((x,y,r,gr,b)=>{const k=(y*size+x)*4;d[k]=r;d[k+1]=gr;d[k+2]=b;d[k+3]=255});g.putImageData(img,0,0);
 q.c.imageSmoothingEnabled=true;q.c.imageSmoothingQuality='high';
 // One row from the far side at each edge keeps the seam soft.
 const s=N/size;for(const x of [-N,0,N])for(const y of [-N,0,N])q.c.drawImage(el,x,y,size*s,size*s)
}
const parts=hex=>{const n=parseInt(hex.slice(1),16);return [n>>16,n>>8&255,n&255]};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*Math.min(1,Math.max(0,k)));
const runes=['M0-9V9M0-9L7-3M0 0L7 5','M-5-9V9M5-9V9M-5-2L5 3','M0-9V9M-7-3L0-9L7-3','M-5 9V-9L6-3L-5 1','M-6-9L6 9M6-9L-6 9','M0-9L6 0L0 9L-6 0Z','M-5-9V9L6 0Z','M0-9V9M-6-5L6 1M-6 1L6 7'];
const rune=(c,i,s,color)=>{c.save();c.scale(s,s);c.strokeStyle=color;c.lineWidth=2.2;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(runes[i%runes.length]));c.restore()};
function sigil(c,r,color,w=2){
 const ring=k=>{c.beginPath();c.arc(0,0,r*k,0,tau);c.stroke()};c.strokeStyle=color;c.lineWidth=w;ring(1);ring(.95);ring(.76);ring(.3);
 for(const s of [0,1]){c.beginPath();for(let i=0;i<=3;i++){const a=i/3*tau+s*Math.PI;c.lineTo(Math.sin(a)*r*.76,-Math.cos(a)*r*.76)}c.stroke()}
 for(let i=0;i<12;i++){c.save();c.rotate(i/12*tau);c.translate(0,-r*.855);rune(c,i,r*.0068,color);c.restore()}
 for(let i=0;i<6;i++){const a=i/6*tau;c.beginPath();c.arc(Math.sin(a)*r*.76,-Math.cos(a)*r*.76,r*.06,0,tau);c.stroke()}
}
const maple=(c,r,color)=>{c.fillStyle=color;c.beginPath();const pts=[[0,-1],[.18,-.55],[.5,-.72],[.42,-.3],[.98,-.3],[.6,.08],[.72,.34],[.12,.3],[.05,.95],[-.05,.95],[-.12,.3],[-.72,.34],[-.6,.08],[-.98,-.3],[-.42,-.3],[-.5,-.72],[-.18,-.55]];pts.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*r,y*r));c.closePath();c.fill();line(c,'rgba(90,30,10,.35)',Math.max(1,r*.06),()=>{for(const [x,y] of [[0,-.7],[.6,-.2],[-.6,-.2]]){c.moveTo(0,.3*r);c.lineTo(x*r,y*r)}})};

// Patterns that are drawn once for the whole height of a wall.
export const tall=new Set(['panel','reef','circus','galaxy','heaven','forest']);
// How much a surface shines: 1 is dull, 0 is a mirror.
export const gloss={jelly:.16,antique:.32,parquet:.36,water:.05,ballroom:.12,lava:.62,sigil:.3,pressed:.08,frost:.08,jade:.1,goldtile:.2,cloudbed:.9,jadecourt:.3,terrazzo:.24,hexgold:.14,cubes:.2,porcelain:.12,pearlscale:.14,zellige:.2,aurora:.08,
 ice:.14,lacquer:.18,tufted:.5,palace:.5,scales:.34,galaxy:.5,moon:.7};

export const rare={
 sakura(q,a,b){
  const {c,rnd}=q;q.fill(a);spots(q,34,'#fff',30,90,.34);
  const spray=(x,y,flip)=>q.wrap(x,y,330,()=>{
   c.scale(flip,1);line(c,'#7b5146',11,()=>{c.moveTo(-250,70);c.bezierCurveTo(-150,60,-90,-20,10,-14)});line(c,'#8a5c4f',7,()=>{c.moveTo(-10,-14);c.bezierCurveTo(60,-12,110,-70,210,-60)});
   line(c,'#8a5c4f',5,()=>{c.moveTo(-90,6);c.bezierCurveTo(-60,-50,-70,-90,-30,-130);c.moveTo(60,-26);c.bezierCurveTo(90,10,130,14,160,50);c.moveTo(-170,56);c.bezierCurveTo(-140,90,-110,96,-90,130)});
   line(c,'rgba(255,255,255,.28)',2,()=>{c.moveTo(-250,66);c.bezierCurveTo(-150,56,-90,-24,10,-18)});
   for(const [u,v,r] of [[-30,-130,30],[-62,-92,22],[-4,-96,20],[10,-14,32],[-34,8,22],[58,-40,25],[130,-62,28],[208,-60,24],[172,-84,18],[160,50,28],[126,22,20],[-90,130,28],[-128,96,20],[-178,54,24],[-120,30,19]]){c.save();c.translate(u,v);c.rotate(u+v);blossom(c,r,b);c.restore()}
   for(const [u,v] of [[36,-60],[96,-76],[-48,-140],[184,30],[-66,150],[-200,40]]){c.save();c.translate(u,v);disc(c,0,0,8,tone(b,-.08));disc(c,-2,-2,4,tone(b,.5));c.restore()}
  });
  spray(270,150,1);spray(240,410,-1);
  for(let i=0;i<26;i++){const x=rnd()*N,y=rnd()*N,r=5+rnd()*6,t=rnd()*tau;q.wrap(x,y,16,()=>{c.rotate(t);c.globalAlpha=.8;c.fillStyle=tone(b,.25);c.beginPath();c.ellipse(0,0,r,r*.6,0,0,tau);c.fill();c.globalAlpha=1})}
 },
 reef(q,a,b){
  const {c,rnd}=q;c.fillStyle=fade(c,0,0,0,N,[[0,tone(a,.45)],[.3,a],[.72,b],[1,tone(b,-.35)]]);c.fillRect(0,0,N,N);
  c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=i*76+rnd()*30,w=20+rnd()*34;across(q,x,240,()=>{c.fillStyle=fade(c,0,0,0,360,[[0,'rgba(255,255,255,.26)'],[1,'rgba(255,255,255,0)']]);c.beginPath();c.moveTo(-w/2,0);c.lineTo(w/2,0);c.lineTo(w+90,360);c.lineTo(20,360);c.fill()})}c.globalCompositeOperation='source-over';
  // Hills of coral, the far ones paler.
  for(const [y,color,k] of [[392,tone(b,.16),0],[430,tone(b,-.12),2],[470,tone(b,-.42),4]]){c.fillStyle=color;c.beginPath();c.moveTo(0,N);for(let x=0;x<=N;x+=8)c.lineTo(x,y+14*Math.sin(x/N*tau*2+k)+9*Math.sin(x/N*tau*5+k*2));c.lineTo(N,N);c.fill()}
  const fan=(x,y,s,color)=>across(q,x,90,()=>{still(c,y,1.12);const grow=(l,w,t,n)=>{line(c,color,w,()=>{c.moveTo(0,0);c.lineTo(0,-l)});if(!n){disc(c,0,-l,w*.8,tone(color[0]==='#'?color:'#ff8f8f',.35));return}c.save();c.translate(0,-l);for(const r of t){c.save();c.rotate(r);grow(l*.74,w*.72,t,n-1);c.restore()}c.restore()};grow(26*s,10*s,[-.62,0,.6],3)});
  fan(66,476,1.15,'#ff7f8a');fan(236,494,.9,'#ffb04f');fan(392,480,1.2,'#c77dff');fan(480,500,.7,'#ff9ec0');
  for(const [x,h,color] of [[128,150,'#2fa88a'],[150,110,'#3fc29a'],[306,170,'#2b9a7c'],[330,120,'#46c7a2'],[452,130,'#33ab88']])across(q,x,40,()=>line(c,color,9,()=>{c.moveTo(0,N);for(let t=0;t<=1;t+=.1)c.lineTo(Math.sin(t*7+x)*13*t,N-h*t)}));
  for(const [x,y,s,color] of [[92,236,1,'#ffd166'],[128,262,.8,'#ffd166'],[66,268,.7,'#ffe29a'],[372,196,1.15,'#ff8a5c'],[420,216,.8,'#ffa37e'],[256,330,.95,'#8ef0e0']])across(q,x,40,()=>{still(c,y,s*1.1);c.fillStyle=color;c.beginPath();c.ellipse(0,0,20,12,0,0,tau);c.fill();c.beginPath();c.moveTo(-16,0);c.lineTo(-33,-12);c.lineTo(-28,0);c.lineTo(-33,12);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.fillRect(2,-10,4,20);disc(c,11,-3,3,'#23324a')});
  for(const [x,y,s] of [[214,120,1],[470,104,.72]])across(q,x,60,()=>{still(c,y,s*1.1);c.globalAlpha=.86;line(c,'#ffd9ef',3,()=>{for(let i=-2;i<3;i++){c.moveTo(i*11,8);c.bezierCurveTo(i*11-9,34,i*11+10,56,i*11-4,86)}});c.fillStyle=fade(c,0,-34,0,14,[[0,'#ffe9f7'],[1,'#ff9fd2']]);c.beginPath();c.arc(0,4,34,Math.PI,0);c.quadraticCurveTo(24,14,16,6);c.quadraticCurveTo(8,14,0,6);c.quadraticCurveTo(-8,14,-16,6);c.quadraticCurveTo(-24,14,-34,4);c.fill();c.globalAlpha=1});
  for(let i=0;i<34;i++){const x=rnd()*N,y=90+rnd()*330,r=2+rnd()*6;across(q,x,10,()=>{still(c,y);line(c,'rgba(255,255,255,.7)',1.6,()=>c.arc(0,0,r,0,tau));disc(c,-r*.3,-r*.3,r*.25,'rgba(255,255,255,.9)')})}
 },
 moon(q,a,b){
  const {c,rnd}=q;q.fill(a);
  for(let i=0;i<60;i++){const x=rnd()*N,y=rnd()*N,r=1.2+rnd()*2.4;q.wrap(x,y,8,()=>{c.globalAlpha=.5+.5*rnd();i%6?disc(c,0,0,r,b):(c.fillStyle=b,starAt(c,r*3));c.globalAlpha=1})}
  for(const [x,y] of [[128,130],[384,386]])q.wrap(x,y,170,()=>{
   glow(c,0,0,150,rgba(b,.5));disc(c,0,0,82,b);for(const [u,v,r] of [[-34,-36,15],[42,-44,9],[52,8,12],[-54,14,9]])disc(c,u,v,r,tone(b,-.1));
   // A jade rabbit looks up from a cloud.
   c.fillStyle=tone(a,.04);c.beginPath();c.ellipse(4,34,30,24,0,0,tau);c.fill();disc(c,-20,8,17,tone(a,.04));for(const [u,t] of [[-26,-.25],[-14,.12]]){c.save();c.translate(u,-4);c.rotate(t);c.beginPath();c.ellipse(0,-20,6,20,0,0,tau);c.fill();c.restore()}disc(c,33,32,8,tone(a,.04));disc(c,-26,5,2.4,b)
  });
  for(const [x,y,s] of [[128,216,1.15],[384,472,1.15],[330,96,.9],[60,366,.9]])q.wrap(x,y,130,()=>{for(const [u,v,r,d] of [[-60,6,22,1],[-16,-8,32,1],[36,2,26,-1],[76,10,15,-1]]){c.save();c.translate(u*s,v*s);disc(c,0,0,r*s,tone(a,.2));c.strokeStyle=b;c.lineWidth=3;curl(c,r*s,1.5,d);c.restore()}line(c,b,3,()=>{c.moveTo(-96*s,30*s);c.lineTo(98*s,30*s);c.moveTo(-60*s,40*s);c.lineTo(50*s,40*s)})})
 },
 runes(q,a,b){
  const {c,rnd}=q;q.fill(a);for(let i=0;i<9;i++)q.wrap(rnd()*N,rnd()*N,150,()=>glow(c,0,0,150,rgba(b,.16)));
  for(const [x,y,r] of [[128,128,104],[384,384,104],[384,128,62],[128,384,62]])q.wrap(x,y,r+20,()=>{glow(c,0,0,r*1.15,rgba(b,.22));sigil(c,r,rgba(b,.85),r>80?2.6:2)});
  for(let i=0;i<46;i++){const x=(i*139)%N,y=(i*89+i*i*11)%N;q.wrap(x,y,16,()=>{c.globalAlpha=.35+.4*rnd();i%3?rune(c,i,.75,b):(c.fillStyle='#ffe9a8',starAt(c,4+rnd()*4));c.globalAlpha=1})}
 },
 tet(q,a,b){
  const {c,rnd}=q;q.fill(a);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)q.wrap(i*128+(j%2?64:0),j*128+20,60,()=>{c.globalAlpha=.32;c.strokeStyle=tone(a,.3);c.lineWidth=3;for(const r of [52,38,24,10]){c.beginPath();c.arc(0,44,r,Math.PI,0);c.stroke()}c.globalAlpha=1});
  const branch=(x,y,flip,color,heart)=>q.wrap(x,y,220,()=>{c.scale(flip,1);line(c,'#5b2a1e',9,()=>{c.moveTo(-120,130);c.bezierCurveTo(-80,60,-20,70,10,0);c.bezierCurveTo(24,-40,70,-60,90,-120)});line(c,'#5b2a1e',5,()=>{c.moveTo(-54,64);c.bezierCurveTo(-90,30,-80,-10,-108,-40);c.moveTo(14,-10);c.bezierCurveTo(50,0,80,20,120,14)});
   for(const [u,v,r] of [[90,-120,30],[62,-76,24],[10,0,33],[-24,48,24],[-108,-40,28],[-84,10,20],[120,14,28],[70,8,20],[-70,86,22]]){c.save();c.translate(u,v);c.rotate(u);blossom(c,r,color,heart);c.restore()}
   for(const [u,v] of [[38,-54],[96,-88],[-100,-8],[100,34],[-10,18]]){c.save();c.translate(u,v);c.rotate(u);c.fillStyle='#8fc46a';c.beginPath();c.ellipse(0,0,5,13,.4,0,tau);c.fill();c.restore()}});
  branch(140,150,1,b,'#e2543c');branch(390,380,-1,'#ffb7cb','#fff2b0');
  for(const [x,y] of [[384,110],[120,386]])q.wrap(x,y,60,()=>{disc(c,0,0,34,tone(b,-.28));disc(c,0,0,30,b);c.fillStyle=a;c.fillRect(-9,-9,18,18);line(c,tone(b,-.3),3,()=>{c.arc(0,0,24,0,tau)})});
  for(let i=0;i<24;i++){const x=rnd()*N,y=rnd()*N;q.wrap(x,y,10,()=>{c.rotate(rnd()*3);c.fillStyle=i%2?b:'#ffd0dc';c.globalAlpha=.85;c.beginPath();c.ellipse(0,0,6,3.6,0,0,tau);c.fill();c.globalAlpha=1})}
 },
 circus(q,a,b){
  const {c}=q,gold='#f5bd4a';for(let i=0;i<8;i++){c.fillStyle=fade(c,i*64,0,i*64+64,0,i%2?[[0,tone(b,-.1)],[.5,tone(b,.1)],[1,tone(b,-.1)]]:[[0,tone(a,-.06)],[.5,tone(a,.3)],[1,tone(a,-.06)]]);c.fillRect(i*64,0,64,N)}
  // The edge of the big top: scallops with gold trim.
  for(let i=0;i<4;i++){const x=i*128;c.fillStyle='#3a6fb0';c.beginPath();c.moveTo(x,0);c.lineTo(x+128,0);c.lineTo(x+128,54);c.quadraticCurveTo(x+64,122,x,54);c.fill();line(c,gold,7,()=>{c.moveTo(x,54);c.quadraticCurveTo(x+64,122,x+128,54)});c.save();c.translate(x+64,40);c.scale(1,.74);c.fillStyle=gold;starAt(c,24);c.restore();c.save();c.translate(x,56);c.scale(1,.74);disc(c,0,0,10,gold);if(!i)disc(c,N,0,10,gold);c.restore()}
  q.rect(0,0,N,12,gold);
  line(c,'#7a5a3a',2.5,()=>{for(let i=0;i<2;i++){c.moveTo(i*M,150);c.quadraticCurveTo(i*M+128,206,i*M+M,150)}});
  const flags=['#f5bd4a','#4fb0a5','#f38fae','#5d8ad0','#f07f4f'];for(let i=0;i<2;i++)for(let k=0;k<7;k++){const t=(k+.5)/7,x=i*M+M*t,y=150+4*t*(1-t)*28;c.fillStyle=flags[(k+i*2)%5];c.beginPath();c.moveTo(x-15,y);c.lineTo(x+15,y);c.lineTo(x,y+34);c.fill()}
  q.rect(0,372,N,N-372,'#3a6fb0');q.rect(0,366,N,10,gold);q.rect(0,498,N,14,gold);for(let i=0;i<8;i++){c.save();c.translate(i*64+32,437);c.scale(1,.74);if(i%2){disc(c,0,0,17,'#fff2d8');disc(c,0,0,10,b)}else{c.fillStyle='#ffe08a';starAt(c,26)}c.restore()}
 },
 palace(q,a,b){
  const {c}=q;q.fill(a);spots(q,200,'#000',10,40,.07);
  const cloud=s=>{c.strokeStyle=b;c.lineWidth=4.5*s;c.lineCap='round';for(const [u,v,r,d] of [[-34,0,22,1],[0,-20,27,1],[34,0,22,-1]]){c.save();c.translate(u*s,v*s);disc(c,0,0,r*s,tone(a,.07));curl(c,r*s,1.6,d);c.restore()}c.beginPath();c.moveTo(-56*s,8*s);c.bezierCurveTo(-46*s,34*s,-14*s,16*s,0,40*s);c.bezierCurveTo(14*s,16*s,46*s,34*s,56*s,8*s);c.stroke();c.beginPath();c.moveTo(0,40*s);c.bezierCurveTo(-10*s,60*s,-50*s,50*s,-70*s,66*s);c.moveTo(0,40*s);c.bezierCurveTo(10*s,60*s,50*s,50*s,70*s,66*s);c.stroke()};
  // Round seals with the sign for a long life between rows of clouds.
  for(const [x,y] of [[128,128],[384,384]])q.wrap(x,y,90,()=>{c.strokeStyle=b;c.lineWidth=5;c.beginPath();c.arc(0,0,66,0,tau);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,57,0,tau);c.stroke();disc(c,0,0,54,tone(a,-.18));c.lineWidth=5;c.lineCap='square';c.beginPath();for(const s of [-1,1]){c.moveTo(0,-40);c.lineTo(0,40);c.moveTo(-26,s*30);c.lineTo(26,s*30);c.moveTo(-38,s*16);c.lineTo(38,s*16);c.moveTo(s*38,-16);c.lineTo(s*38,16);c.moveTo(s*22,-6);c.lineTo(s*22,6);c.moveTo(-14,s*4);c.lineTo(14,s*4)}c.stroke();for(let i=0;i<16;i++){const t=i/16*tau;disc(c,Math.sin(t)*78,Math.cos(t)*78,3.4,b)}});
  for(const [x,y] of [[384,106],[128,362]])q.wrap(x,y,120,()=>cloud(1.12));
  for(const [x,y] of [[256,246],[0,246],[256,502],[0,502]])q.wrap(x,y,70,()=>cloud(.52))
 },
 galaxy(q,a,b){
  const {c,rnd}=q;c.fillStyle=fade(c,0,0,0,N,[[0,tone(a,-.4)],[.5,a],[1,tone(a,.1)]]);c.fillRect(0,0,N,N);
  c.globalCompositeOperation='lighter';
  const mist=['rgba(138,107,255,1)','rgba(255,96,190,1)','rgba(70,150,255,1)','rgba(255,170,110,1)'];
  for(let i=0;i<46;i++){const x=rnd()*N,y=250+90*Math.sin(x/N*tau)+(rnd()-.5)*150,r=40+rnd()*74;across(q,x,r,()=>glow(c,0,y,r,mist[i%4],.11+.07*rnd()))}
  for(let i=0;i<360;i++){const x=rnd()*N,near=rnd()<.55,y=near?250+90*Math.sin(x/N*tau)+(rnd()+rnd()-1)*110:rnd()*N;disc(c,x,y,.5+rnd()*rnd()*1.9,['#ffffff','#cfe0ff','#ffe3c2'][i%3])}
  for(let i=0;i<13;i++){const x=rnd()*N,y=rnd()*N,r=9+rnd()*12;across(q,x,30,()=>{still(c,y);glow(c,0,0,r,'rgba(220,230,255,1)',.7);line(c,'rgba(255,255,255,.85)',1.3,()=>{c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r)})})}
  // A galaxy seen from the side of its arms.
  across(q,372,110,()=>{still(c,112);c.rotate(-.5);c.scale(1,.46);glow(c,0,0,92,'rgba(190,160,255,1)',.55);for(let i=0;i<420;i++){const t=i/420,arm=i%2*Math.PI,ang=t*8+arm,r=10+t*82;disc(c,Math.cos(ang)*r+(rnd()-.5)*15,Math.sin(ang)*r+(rnd()-.5)*15,.8+rnd()*1.7,i%3?'rgba(206,190,255,.8)':'rgba(255,190,220,.8)')}glow(c,0,0,30,'rgba(255,240,210,1)')});
  c.globalCompositeOperation='source-over';
  across(q,118,90,()=>{still(c,398);c.rotate(-.28);line(c,'#f0cf9a',7,()=>c.ellipse(0,0,72,17,0,Math.PI,tau));c.fillStyle=fade(c,-36,-36,36,36,[[0,'#ffd7a0'],[.5,'#f09a6b'],[1,'#8b3f78']]);c.beginPath();c.arc(0,0,42,0,tau);c.fill();c.save();c.clip();c.fillStyle='rgba(255,240,214,.35)';for(const y of [-24,-6,14])c.fillRect(-50,y,100,6);c.restore();line(c,'#ffe3b5',7,()=>c.ellipse(0,0,72,17,0,0,Math.PI))});
  across(q,300,40,()=>{still(c,408);disc(c,0,0,18,fade(c,-14,-18,16,18,[[0,'#b7f3ff'],[1,'#3b58c9']]))})
 },
 heaven(q,a,b){
  const {c,rnd}=q;c.fillStyle=fade(c,0,0,0,N,[[0,tone(a,-.16)],[.45,a],[.8,'#fff3e2'],[1,'#ffffff']]);c.fillRect(0,0,N,N);
  // One arch for each metre, open to a bright sky.
  for(let i=0;i<2;i++){
   const x=i*M+M/2;c.save();c.beginPath();c.moveTo(x-92,N);c.lineTo(x-92,190);c.arc(x,190,92,Math.PI,0);c.lineTo(x+92,N);c.clip();
   c.fillStyle=fade(c,0,90,0,N,[[0,'#7fbdf0'],[.55,'#d5ecfb'],[1,'#fff6e3']]);c.fillRect(x-92,90,184,N);c.globalCompositeOperation='lighter';for(let k=0;k<9;k++){const t=k/9*Math.PI-Math.PI/2;c.save();c.translate(x,430);c.rotate(t);c.fillStyle=fade(c,0,0,0,-360,[[0,'rgba(255,226,150,.34)'],[1,'rgba(255,226,150,0)']]);c.beginPath();c.moveTo(-6,0);c.lineTo(-26,-360);c.lineTo(26,-360);c.lineTo(6,0);c.fill();c.restore()}c.globalCompositeOperation='source-over';
   for(const [u,v,s,k] of [[-44,300,.62,.85],[50,250,.48,.8],[14,368,.8,.95],[-60,420,1,1],[66,414,.95,1]]){c.save();c.translate(x+u,v);c.scale(1,.74);c.globalAlpha=k;cloudAt(c,s*1.1,'#c3dcf4');c.restore()}c.globalAlpha=1;c.restore();
   line(c,'#fffaf0',24,()=>{c.moveTo(x-102,N);c.lineTo(x-102,190);c.arc(x,190,102,Math.PI,0);c.lineTo(x+102,N)});line(c,b,5,()=>{c.moveTo(x-90,N);c.lineTo(x-90,190);c.arc(x,190,90,Math.PI,0);c.lineTo(x+90,N)});line(c,b,3,()=>{c.moveTo(x-114,N);c.lineTo(x-114,190);c.arc(x,190,114,Math.PI,0);c.lineTo(x+114,N)});
   c.save();c.translate(x,80);c.scale(1,.74);c.fillStyle=b;starAt(c,22);c.restore()
  }
  // Wings and a gold cornice above, a bed of cloud below.
  for(const x of [0,M,N]){c.save();c.translate(x,118);c.scale(1,.74);for(const s of [-1,1]){c.fillStyle='#fffdf6';for(let k=0;k<5;k++){c.beginPath();c.ellipse(s*(10+k*6),-4+k*3,19-k*2,5.5,s*(-.9+k*.34),0,tau);c.fill();line(c,rgba(b,.6),1.2,()=>c.ellipse(s*(10+k*6),-4+k*3,19-k*2,5.5,s*(-.9+k*.34),0,tau))}}disc(c,0,2,8,b);c.restore()}
  q.rect(0,0,N,30,'#fffaf0');q.rect(0,30,N,7,b);q.rect(0,6,N,4,b);for(let i=0;i<16;i++){c.save();c.translate(i*32+16,20);c.fillStyle=b;c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore()}
  for(let i=0;i<9;i++){const x=i*57;across(q,x,80,()=>{still(c,478+10*(i%2));cloudAt(c,1.05+.3*rnd(),i%3?'#cfe2f6':'#ffe0c4')})}
 },
 candy(q,a,b){
  const {c}=q,inks=[b,'#7fd3c4','#ffc65c','#b79bf0'];q.fill(a);for(let i=0;i<16;i++)q.rect(i*32,0,12,N,tone(b,.82));
  const pop=(x,y,r,color,t)=>q.wrap(x,y,r*3,()=>{c.rotate(t);line(c,'#fff',9,()=>{c.moveTo(0,r*.8);c.lineTo(0,r*2.5)});line(c,tone('#e8d8d8',0),2,()=>{c.moveTo(4,r*.9);c.lineTo(4,r*2.5)});disc(c,0,0,r+4,'#fff');for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff':color;c.beginPath();c.moveTo(0,0);for(let k=0;k<=8;k++){const s=k/8,ang=i/8*tau+s*1.5;c.lineTo(Math.cos(ang)*r*s,Math.sin(ang)*r*s)}for(let k=8;k>=0;k--){const s=k/8,ang=(i+1)/8*tau+s*1.5;c.lineTo(Math.cos(ang)*r*s,Math.sin(ang)*r*s)}c.fill()}c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-r*.35,-r*.42,r*.26,r*.13,-.7,0,tau);c.fill()});
  pop(110,96,50,inks[0],-.2);pop(372,70,42,inks[1],.25);pop(250,250,54,inks[2],.12);pop(440,300,46,inks[3],-.24);pop(80,356,46,inks[1],.2);pop(300,440,40,inks[0],-.3);
  for(let i=0;i<20;i++){const x=(i*181)%N,y=(i*107+i*i*13)%N;q.wrap(x,y,20,()=>{c.rotate(i);c.fillStyle=inks[i%4];c.beginPath();c.roundRect(-9,-3.5,18,7,3.5);c.fill()})}
 },
 forest(q,a,b){
  const {c,rnd}=q;c.fillStyle=fade(c,0,0,0,N,[[0,tone(a,-.45)],[.5,a],[1,'#2f6a5b']]);c.fillRect(0,0,N,N);
  across(q,356,170,()=>{still(c,108);glow(c,0,0,160,'rgba(255,244,200,.55)');disc(c,0,0,42,'#fff3c8');disc(c,-12,-11,8,'#f3e2ae');disc(c,14,13,6,'#f3e2ae')});
  const pine=(x,y,h,color)=>across(q,x,h*.4,()=>{c.fillStyle=color;c.fillRect(-h*.025,y-h*.2,h*.05,h*.25);for(let i=0;i<4;i++){const w=h*(.34-.065*i),t=y-h*(.12+.2*i);c.beginPath();c.moveTo(0,t-h*.34);c.quadraticCurveTo(w*.35,t-h*.1,w,t);c.quadraticCurveTo(0,t-h*.045,-w,t);c.quadraticCurveTo(-w*.35,t-h*.1,0,t-h*.34);c.fill()}});
  for(let i=0;i<9;i++)pine(i*57+10,400,190+rnd()*70,tone('#3a7a70',-.05));for(let i=0;i<7;i++)pine(i*73+30,450,220+rnd()*80,'#235850');for(let i=0;i<5;i++)pine(i*103+60,506,210+rnd()*110,'#143b3a');
  c.fillStyle='#0f2f30';c.beginPath();c.moveTo(0,N);for(let x=0;x<=N;x+=8)c.lineTo(x,486+8*Math.sin(x/N*tau*3)+5*Math.sin(x/N*tau*7));c.lineTo(N,N);c.fill();
  for(const [x,s] of [[84,1],[108,.65],[300,.9],[442,1.1],[418,.6]])across(q,x,40,()=>{still(c,494,s*1.15);c.fillStyle='#ffe9d0';c.fillRect(-5,-18,10,22);c.fillStyle='#ff7f6b';c.beginPath();c.arc(0,-16,20,Math.PI,0);c.fill();for(const [u,v] of [[-9,-23],[3,-29],[11,-21]])disc(c,u,v,3,'#fff')});
  for(let i=0;i<44;i++){const x=rnd()*N,y=180+rnd()*300,r=5+rnd()*9;across(q,x,14,()=>{still(c,y);glow(c,0,0,r,rgba(b,.9),.8);disc(c,0,0,1.9,'#fffbe0')})}
 },
 ice(q,a,b){
  const {c,rnd}=q,n=5,s=N/n,p=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)p.push([(rnd()-.5)*s*.8,(rnd()-.5)*s*.8]);
  const at=(i,j)=>{const o=p[(j+n)%n*n+(i+n)%n];return [i*s+o[0],j*s+o[1]]};q.fill(a);
  for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++)for(const [k,tri] of [[0,[at(i,j),at(i+1,j),at(i,j+1)]],[1,[at(i+1,j),at(i+1,j+1),at(i,j+1)]]]){const t=((i+n)%n*7+(j+n)%n*11+k*5)%9/9;c.fillStyle=fade(c,...tri[0],...tri[2],[[0,tone(a,.75-t*.7)],[1,tone(a,.1-t*.3)]]);c.beginPath();tri.forEach(([x,y],m)=>c[m?'lineTo':'moveTo'](x,y));c.closePath();c.fill();line(c,rgba(b,.75),2,()=>{tri.forEach(([x,y],m)=>c[m?'lineTo':'moveTo'](x,y));c.closePath()})}
  for(let i=0;i<18;i++){const x=rnd()*N,y=rnd()*N,r=7+rnd()*11;q.wrap(x,y,24,()=>{glow(c,0,0,r,'rgba(255,255,255,.9)');line(c,'#fff',1.4,()=>{c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r)})})}
 },
 lacquer(q,a,b){
  const {c}=q;q.fill(a);spots(q,420,'#7a2a1c',4,26,.24);q.specks(900,b,.6,1.8,.7);
  const lotus=(x,y,s)=>q.wrap(x,y,130*s,()=>{c.scale(s,s);const leaf=(t,l,w,k)=>{c.save();c.rotate(t);c.fillStyle=fade(c,0,0,0,-l,[[0,tone(b,-.45)],[.6,tone(b,k)],[1,tone(b,.55)]]);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.35,-w*.6,-l*.85,0,-l);c.bezierCurveTo(w*.6,-l*.85,w,-l*.35,0,0);c.fill();line(c,rgba('#2b1210',.55),1.6,()=>{c.moveTo(0,-6);c.lineTo(0,-l*.86)});c.restore()};for(const t of [-1.35,1.35,-1,1])leaf(t,78,24,-.18);for(const t of [-.62,.62])leaf(t,86,26,0);for(const t of [-.28,.28])leaf(t,92,25,.1);leaf(0,96,26,.2);line(c,b,3,()=>{c.moveTo(0,4);c.bezierCurveTo(8,40,-16,70,-4,112)})});
  const pad=(x,y,r,t)=>q.wrap(x,y,r*1.2,()=>{c.rotate(t);c.scale(1,.62);c.fillStyle='#4a5a34';c.beginPath();c.moveTo(0,0);c.arc(0,0,r,.35,tau-.1);c.closePath();c.fill();line(c,rgba(b,.85),2.6,()=>{for(let i=0;i<9;i++){const g=.5+i*.66;c.moveTo(0,0);c.lineTo(Math.cos(g)*r*.92,Math.sin(g)*r*.92)}});line(c,b,3,()=>c.arc(0,0,r,.35,tau-.1))});
  pad(250,196,66,.3);pad(20,300,54,-.4);pad(430,440,68,.2);pad(150,470,46,-.2);lotus(130,150,1.1);lotus(382,330,1.25);lotus(404,84,.62);lotus(110,392,.66);
  for(let i=0;i<5;i++){const y=(i*103+44)%N;q.wrap((i*197)%N,y,150,()=>line(c,rgba(b,.5),2.2,()=>{c.moveTo(-60,0);c.quadraticCurveTo(-30,-9,0,0);c.quadraticCurveTo(30,9,60,0)}))}
 },
 scales(q,a,b){
  const {c}=q,r=64;q.fill(a);for(let j=-1;j<18;j++)for(let i=-1;i<5;i++){const x=i*128+(j%2?64:0),y=j*32;c.save();c.beginPath();c.arc(x,y+32,r,Math.PI,0);c.closePath();const k=((i+5)%4*3+(j+18)%16*5)%7;c.fillStyle=fade(c,0,y-32,0,y+32,[[0,tone(a,.16+k*.02)],[1,tone(a,-.3)]]);c.fill();for(const [m,w] of [[1,5],[.8,2.4],[.6,2.4],[.4,2.4],[.2,2.4]])line(c,m===1?b:rgba(b,.72),w,()=>c.arc(x,y+32,r*m-2,Math.PI,0));c.restore()}
 },
 tufted(q,a,b){
  const {c}=q,s=128;q.fill(a);
  for(let j=-1;j<9;j++)for(let i=-1;i<5;i++){const x=i*s+(j%2?s/2:0),y=j*64;const g=c.createRadialGradient(x-12,y-18,4,x,y,s*.55);g.addColorStop(0,tone(a,.4));g.addColorStop(.55,a);g.addColorStop(1,tone(a,-.55));c.fillStyle=g;c.beginPath();c.moveTo(x,y-64);c.quadraticCurveTo(x+40,y-24,x+64,y);c.quadraticCurveTo(x+40,y+24,x,y+64);c.quadraticCurveTo(x-40,y+24,x-64,y);c.quadraticCurveTo(x-40,y-24,x,y-64);c.fill()}
  for(let j=0;j<9;j++)for(let i=0;i<5;i++){const x=i*s+(j%2?0:s/2),y=j*64;disc(c,x,y+2,12,tone(a,-.65));disc(c,x,y,9.5,'#e9b64f');disc(c,x,y,7,b);disc(c,x-2.4,y-2.6,2.6,'#fff')}
 },
 // ---- Floors
 jelly(q,a,b){
  const {c}=q,s=64,inks=['#ff9dbd','#ffc48a','#ffe58c','#a8e6b4','#9fd8fb','#c8b2ff'];q.fill(b);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const color=inks[(i*5+j*7+Math.floor(i*j/3))%6],x=i*s,y=j*s;c.fillStyle=fade(c,x,y,x+s,y+s,[[0,tone(color,.42)],[.5,color],[1,tone(color,-.12)]]);c.beginPath();c.roundRect(x+3,y+3,s-6,s-6,17);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.roundRect(x+12,y+9,s-34,8,4);c.fill();disc(c,x+s-14,y+13,4,'rgba(255,255,255,.7)');line(c,'rgba(255,255,255,.35)',2,()=>{c.arc(x+s-22,y+s-22,12,.1,1.5)})}
 },
 antique(q,a,b){
  const {c}=q,s=128,rust='#b3523a',gold='#d9a441';q.fill(a);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   c.save();c.beginPath();c.rect(i*s,j*s,s,s);c.clip();c.translate(i*s+s/2,j*s+s/2);
   if((i+j)%2){for(let k=0;k<4;k++){c.save();c.rotate(k*Math.PI/2);c.fillStyle=b;c.beginPath();c.moveTo(-64,-64);c.quadraticCurveTo(-8,-56,-22,-22);c.quadraticCurveTo(-56,-8,-64,-64);c.fill();c.fillStyle=gold;c.beginPath();c.ellipse(0,-42,8,18,0,0,tau);c.fill();c.restore()}c.save();c.rotate(Math.PI/4);petals(c,34,4,rust,a);c.restore();disc(c,0,0,7,gold)}
   else{c.fillStyle=b;c.beginPath();for(let k=0;k<16;k++){const t=k/16*tau,r=k%2?30:58;c.lineTo(Math.sin(t)*r,Math.cos(t)*r)}c.closePath();c.fill();c.fillStyle=a;c.beginPath();for(let k=0;k<16;k++){const t=k/16*tau,r=k%2?22:44;c.lineTo(Math.sin(t)*r,Math.cos(t)*r)}c.closePath();c.fill();petals(c,30,8,rust,gold);for(const [u,v] of [[-64,-64],[64,-64],[-64,64],[64,64]])disc(c,u,v,26,rust),disc(c,u,v,17,a),disc(c,u,v,9,b)}
   c.restore()
  }
  c.fillStyle='rgba(90,70,40,.28)';for(let i=0;i<4;i++){c.fillRect(i*s,0,1.6,N);c.fillRect(0,i*s,N,1.6)}q.specks(260,'#6b5a48',1,5,.09)
 },
 parquet(q,a,b){
  const {c}=q,s=M;q.fill(b);
  const board=(x,y,w,h,k)=>{c.fillStyle=tone(a,k);c.fillRect(x+1,y+1,w-2,h-2);c.save();c.beginPath();c.rect(x+1,y+1,w-2,h-2);c.clip();line(c,rgba(b,.22),1.1,()=>{for(let i=1;i<4;i++){if(w>h){c.moveTo(x,y+h*i/4);c.bezierCurveTo(x+w*.3,y+h*i/4+3,x+w*.6,y+h*i/4-3,x+w,y+h*i/4)}else{c.moveTo(x+w*i/4,y);c.bezierCurveTo(x+w*i/4+3,y+h*.3,x+w*i/4-3,y+h*.6,x+w*i/4,y+h)}}});c.restore()};
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const x=i*s,y=j*s;c.save();c.beginPath();c.rect(x+20,y+20,s-40,s-40);c.clip();c.translate(x+s/2,y+s/2);c.rotate(Math.PI/4);for(let u=-4;u<4;u++)for(let v=-4;v<4;v++){const f=(u+v)%2,k=((u*3+v*5+32)%5-2)*.05;f?board(u*48,v*48,48,48,k-.03):[0,1,2].forEach(m=>board(u*48,v*48+m*16,48,16,k+m*.03))}c.restore();
   board(x,y,s-20,20,.06);board(x+s-20,y,20,s-20,-.05);board(x+20,y+s-20,s-20,20,.02);board(x,y+20,20,s-20,-.08);
   // A flower of pale and dark wood sits in the middle.
   c.save();c.translate(x+s/2,y+s/2);disc(c,0,0,47,tone(b,-.25));disc(c,0,0,43,tone(a,.35));for(let k=0;k<8;k++){c.save();c.rotate(k/8*tau);c.fillStyle=k%2?tone(b,-.1):'#b8643f';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-13,-14,-9,-33,0,-39);c.bezierCurveTo(9,-33,13,-14,0,0);c.fill();c.restore()}disc(c,0,0,8,'#f4dba8');c.restore()
  }
 },
 water(q,a,b){
  // Light at the bottom of a pool. Every wave is a whole turn, so it repeats.
  const low=parts(tone(a,-.2).replace(/rgb\((\d+),(\d+),(\d+)\)/,(m,x,y,z)=>'#'+[x,y,z].map(v=>(+v).toString(16).padStart(2,'0')).join(''))),mid=parts(a),high=parts(b),size=256;
  pixels(q,size,set=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size*tau-250,v=y/size*tau-250;let i=u,j=v,k=1;
   for(let n=0;n<5;n++){const t=1.7*(1-3.5/(n+1)),p=u+Math.cos(t-i)+Math.sin(t+j),r=v+Math.sin(t-j)+Math.cos(t+i);i=p;j=r;k+=1/Math.hypot(u/(Math.sin(i+t)/.005),v/(Math.cos(j+t)/.005))}
   const w=Math.min(1,Math.abs(1.17-(k/5)**1.4)**8),deep=.5+.5*Math.sin(x/size*tau+Math.sin(y/size*tau));set(x,y,...mix(mix(low,mid,deep),high,w*1.1))
  }})
 },
 ballroom(q,a,b){
  const {c}=q,s=M,gold='#cfa257';q.fill(a);rareMarble(q,'#cdbfb0',18);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){c.save();c.translate(i*s+s/2,j*s+s/2);
   for(let k=0;k<4;k++){c.save();c.rotate(k*Math.PI/2);c.fillStyle='#2f3444';c.beginPath();c.moveTo(-128,-128);c.lineTo(-74,-128);c.quadraticCurveTo(-82,-82,-128,-74);c.fill();line(c,gold,3,()=>{c.moveTo(-68,-128);c.quadraticCurveTo(-77,-77,-128,-68)});c.restore()}
   disc(c,0,0,92,'#2f3444');disc(c,0,0,86,gold);disc(c,0,0,82,a);
   for(const [n,r,w,x,y] of [[8,78,13,b,tone(b,-.35)],[8,58,12,'#2f3444','#4a5168']])for(let k=0;k<n;k++){c.save();c.rotate((k+(r<70?.5:0))/n*tau);c.fillStyle=x;c.beginPath();c.moveTo(0,0);c.lineTo(-w,-r*.36);c.lineTo(0,-r);c.fill();c.fillStyle=y;c.beginPath();c.moveTo(0,0);c.lineTo(w,-r*.36);c.lineTo(0,-r);c.fill();c.restore()}
   disc(c,0,0,17,gold);disc(c,0,0,12,a);c.fillStyle=b;starAt(c,9);c.restore()}
  c.fillStyle='rgba(90,80,70,.3)';for(const t of [0,M]){c.fillRect(t,0,1.6,N);c.fillRect(0,t,N,1.6)}
 },
 lava(q,a,b){const rock=parts(a),fire=parts(b);pixels(q,256,set=>cells(dice(5),20,256,(x,y,d,e,id)=>{const crack=1-Math.min(1,(e-d)/9),k=.8+.5*((id*37%10)/10)-d*.006;set(x,y,...mix(mix([rock[0]*k,rock[1]*k,rock[2]*k],fire,crack**1.3),[255,236,150],(crack-.72)*3.2))}));q.specks(700,'#000',1,4,.3)},
 sigil(q,a,b){
  const {c,rnd}=q;q.fill(a);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=(rnd()-.5)*.09;c.fillStyle=tone(a,k);c.beginPath();c.roundRect(i*128+2,j*128+2,124,124,6);c.fill()}q.specks(300,'#fff',1,6,.07);
  c.save();c.translate(M,M);glow(c,0,0,250,rgba(b,.3));sigil(c,226,b,4);for(let i=0;i<8;i++){c.save();c.rotate(i/8*tau);c.translate(0,-226*.52);c.fillStyle='#ffe9a8';starAt(c,11);c.restore()}c.strokeStyle='#ffe9a8';c.lineWidth=5;c.beginPath();c.arc(0,0,44,.7,tau-.7);c.stroke();c.restore();
  for(const x of [0,N])for(const y of [0,N]){c.save();c.translate(x,y);sigil(c,74,rgba(b,.8),2.4);c.restore()}
 },
 pressed(q,a,b){
  const {c}=q,s=128,inks=[b,'#8fb4f0','#ffc65c','#c39af0'];q.fill('#cfe3d8');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*s,y=j*s,t=(i*3+j*5)%4;c.save();c.beginPath();c.roundRect(x+3,y+3,s-6,s-6,9);c.clip();c.fillStyle=fade(c,x,y,x+s,y+s,[[0,'#ffffff'],[1,tone(a,-.05)]]);c.fillRect(x,y,s,s);c.translate(x+s/2,y+s/2);c.rotate((i*7+j*3)%6);
   line(c,'#7fae7c',3,()=>{c.moveTo(-6,58);c.quadraticCurveTo(10,20,0,0);c.moveTo(4,30);c.quadraticCurveTo(24,22,34,34);c.moveTo(4,38);c.quadraticCurveTo(-18,30,-28,42)});c.fillStyle='#9cc79a';for(const [u,v,r] of [[35,35,.9],[-29,43,-.9],[14,16,.5]]){c.beginPath();c.ellipse(u,v,6,14,r+1.2,0,tau);c.fill()}
   c.globalAlpha=.93;t%2?petals(c,36,8,inks[t],'#fff0b8'):blossom(c,34,inks[t]);c.save();c.translate(-34,-30);blossom(c,14,inks[(t+1)%4]);c.restore();c.save();c.translate(36,-26);petals(c,12,6,inks[(t+2)%4],'#fff');c.restore();c.globalAlpha=1;c.restore();
   c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(x+12,y+70);c.lineTo(x+70,y+12);c.lineTo(x+94,y+12);c.lineTo(x+12,y+94);c.fill()}
 },
 meadow(q,a,b){
  const {c,rnd}=q;turf(q,a,b,1300);for(let i=0;i<46;i++){const x=(i*199)%N,y=(i%7)*73+rnd()*60,r=6+rnd()*6;q.wrap(x,y,16,()=>{c.rotate(rnd()*6);c.fillStyle='rgba(40,80,30,.22)';c.beginPath();c.ellipse(2,4,r,r*.7,0,0,tau);c.fill();i%3?petals(c,r*1.15,i%2?5:8,['#ffffff','#ffd1e0','#fff0a0','#cbb8ff'][i%4],'#ffc53a'):blossom(c,r,['#ff8fae','#ffb45c'][i%2])})}
 },
 frost(q,a,b){
  const base=parts(a);pixels(q,256,set=>cells(dice(9),15,256,(x,y,d,e,id)=>{const crack=1-Math.min(1,(e-d)/2.6),k=(id*29%10)/10*.3+.12*Math.sin(d*.13);set(x,y,...mix(mix(base,[255,255,255],.1+k),[255,255,255],crack*.95))}));
  const {c,rnd}=q;for(let i=0;i<10;i++){const x=rnd()*N,y=rnd()*N,r=16+rnd()*20,t=rnd()*3;q.wrap(x,y,40,()=>{c.rotate(t);line(c,rgba(b,.8),2,()=>{for(let k=0;k<6;k++){const g=k/6*tau,s=Math.sin(g),o=Math.cos(g);c.moveTo(0,0);c.lineTo(s*r,o*r);for(const m of [.5,.75])for(const w of [-.5,.5]){c.moveTo(s*r*m,o*r*m);c.lineTo(s*r*m+Math.sin(g+w)*r*.24,o*r*m+Math.cos(g+w)*r*.24)}}})})}
  q.specks(120,'#fff',1,4,.7)
 },
 goldtile(q,a,b){
  const {c}=q,s=128;q.fill(b);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*s,y=j*s,k=((i*3+j*7)%5-2)*.05;c.fillStyle=fade(c,x,y,x+s,y+s,[[0,tone(a,.34+k)],[.45,tone(a,k)],[.6,tone(a,.18+k)],[1,tone(a,-.2+k)]]);c.beginPath();c.roundRect(x+3,y+3,s-6,s-6,5);c.fill();
   for(const [dx,dy,color] of [[1.5,1.5,'rgba(255,248,214,.85)'],[0,0,b]]){c.save();c.translate(x+s/2+dx,y+s/2+dy);line(c,color,2.6,()=>{c.rect(-50,-50,100,100)});for(let t=0;t<4;t++){c.save();c.rotate(t*Math.PI/2);c.strokeStyle=color;c.lineWidth=2.6;c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(-24,-18,-18,-44,0,-46);c.bezierCurveTo(18,-44,24,-18,0,-8);c.stroke();c.save();c.translate(-34,-34);curl(c,12,1.2,1);c.restore();c.restore()}c.restore()}}
 },
 cloudbed(q,a,b){
  const {c,rnd}=q;q.fill(a);for(let i=0;i<6;i++)q.wrap(rnd()*N,rnd()*N,160,()=>glow(c,0,0,150,i%2?'rgba(255,206,228,.8)':'rgba(176,206,250,.9)'));
  for(let i=0;i<46;i++){const x=(i*193+i*i*3)%N,y=(i*61+rnd()*40)%N,k=.62+rnd()*.7;q.wrap(x,y,80,()=>{c.globalAlpha=.94;c.scale(k,k);cloudAt(c,.8,i%4?'#d5e3fb':'#ffe0ea');c.globalAlpha=1})}
 },
 jade(q,a,b){
  const {c,rnd}=q;q.fill(a);for(let i=0;i<60;i++){const r=50+rnd()*90;q.wrap(rnd()*N,rnd()*N,r,()=>glow(c,0,0,r,i%2?rgba(b,.8):'rgba(28,104,78,.7)',.55))}
  for(const [n,color,w] of [[15,b,3.4],[10,tone(a,-.4),2.4],[5,'#e2bd62',1.8]])for(let i=0;i<n;i++){const x=rnd()*N,y=rnd()*N,g=(rnd()-.5)*300,h=120+rnd()*180;q.wrap(x,y,430,()=>{c.globalAlpha=.3+rnd()*.45;line(c,color,.8+rnd()*w,()=>{c.moveTo(0,0);c.bezierCurveTo(g*.5,h*.25,-g*.3,h*.6,g,h)});c.globalAlpha=1})}
  for(const t of [0,M]){c.fillStyle='rgba(40,90,70,.45)';c.fillRect(t,0,2,N);c.fillRect(0,t,N,2)}
 },
 // Small stones in pastel plaster, polished flat.
 terrazzo(q,a,b){
  const {c,rnd}=q,inks=[b,'#e8836c','#3f9d88','#eab03c','#4a6fb8','#ffffff','#96604c'];q.fill(a);q.specks(700,'#8a7f78',.8,2.2,.35);
  for(let i=0;i<330;i++){const x=rnd()*N,y=rnd()*N,r=i<90?15+rnd()*13:4+rnd()*9,n=5+Math.floor(rnd()*3),t=rnd()*tau,p=Array.from({length:n},(_,k)=>[(k+rnd()*.7)/n*tau,r*(.65+rnd()*.45)]),ink=inks[i%7],k=(rnd()-.5)*.24;q.wrap(x,y,34,()=>{c.rotate(t);c.fillStyle=tone(ink,k);c.beginPath();p.forEach(([g,d],m)=>c[m?'lineTo':'moveTo'](Math.cos(g)*d,Math.sin(g)*d*.8));c.closePath();c.fill()})}
 },
 // White marble hexagons in gold joints. Seven across and eight rows repeat.
 hexgold(q,a,b){
  const {c,rnd}=q,w=N/7,h=N/8,hex=(x,y,r)=>{c.beginPath();for(let k=0;k<6;k++){const t=(k+.5)/6*tau;c.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}c.closePath()};q.fill(b);
  for(let j=0;j<8;j++)for(let i=0;i<7;i++){const k=rnd(),dark=(i*3+j*5)%11===0,g=(rnd()-.5)*40,u=(rnd()-.5)*30,ink=dark?'#2f5d5a':a;q.wrap((i+(j%2)/2)*w+w/2,j*h+h/2,w,()=>{hex(0,0,w*.545);c.fillStyle=fade(c,-w/2,-w/2,w/2,w/2,[[0,tone(ink,.2)],[.6,tone(ink,-k*.06)],[1,tone(ink,-.1)]]);c.fill();c.save();c.clip();c.globalAlpha=.4;line(c,dark?'#9fd0c4':'#a7a2a6',1.1,()=>{c.moveTo(u,-w);c.bezierCurveTo(u+g,-w*.3,u-g,w*.3,u+g,w)});c.restore()})}
 },
 // Three shades of stone that look like steps of cubes.
 cubes(q,a,b){
  const {c,rnd}=q,w=N/5,h=N/6,r=N/9;q.fill(tone(b,-.3));
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){const k=(rnd()-.5)*.08;q.wrap((i+(j%2)/2)*w,j*h+h/2,w,()=>{for(const [ink,t,p] of [[a,.12,[[0,-r],[w/2,-r/2],[0,0],[-w/2,-r/2]]],[b,.1,[[-w/2,-r/2],[0,0],[0,r],[-w/2,r/2]]],[b,-.3,[[w/2,-r/2],[0,0],[0,r],[w/2,r/2]]]]){c.fillStyle=fade(c,p[0][0],p[0][1],p[2][0],p[2][1],[[0,tone(ink,t+k+.08)],[1,tone(ink,t+k-.06)]]);c.beginPath();p.forEach(([x,y],m)=>c[m?'lineTo':'moveTo'](x,y));c.closePath();c.fill();line(c,'#e3c07a',1.8,()=>{p.forEach(([x,y],m)=>c[m?'lineTo':'moveTo'](x,y));c.closePath()})}})}
 },
 // Porcelain painted in cobalt blue: a lotus in a ring, waves in the corners.
 porcelain(q,a,b){
  const {c}=q,s=M;q.fill(a);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*s,y=j*s;c.fillStyle=fade(c,x,y,x+s,y+s,[[0,'#ffffff'],[1,tone(a,-.05)]]);c.fillRect(x,y,s,s);c.save();c.beginPath();c.rect(x,y,s,s);c.clip();c.translate(x+s/2,y+s/2);
   for(let k=0;k<4;k++){c.save();c.rotate(k*Math.PI/2);for(const [r,w,ink] of [[70,9,b],[56,3,tone(b,.35)],[44,3,tone(b,.35)],[30,3,tone(b,.35)]])line(c,ink,w,()=>c.arc(-128,-128,r,0,Math.PI/2));disc(c,-128,-128,16,b);c.strokeStyle=tone(b,.15);c.lineWidth=3.4;c.lineCap='round';for(const d of [-1,1]){c.save();c.translate(d*22,-104);curl(c,15,1.4,d);c.restore()}disc(c,0,-112,4.5,b);c.restore()}
   line(c,b,5,()=>c.arc(0,0,84,0,tau));line(c,tone(b,.45),2,()=>c.arc(0,0,76,0,tau));
   for(const [n,l,w,t,o] of [[8,70,19,.42,0],[8,56,16,.1,.5],[8,36,11,.55,0]])for(let k=0;k<n;k++){c.save();c.rotate((k+o)/n*tau);c.fillStyle=fade(c,0,0,0,-l,[[0,tone(b,.75)],[1,tone(b,t)]]);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.35,-w*.8,-l*.8,0,-l);c.bezierCurveTo(w*.8,-l*.8,w,-l*.35,0,0);c.fill();line(c,b,1.5,()=>{c.moveTo(0,0);c.bezierCurveTo(-w,-l*.35,-w*.8,-l*.8,0,-l);c.bezierCurveTo(w*.8,-l*.8,w,-l*.35,0,0)});c.restore()}
   disc(c,0,0,11,b);disc(c,0,0,7,'#f4d27a');c.restore()}
  c.fillStyle='rgba(60,80,120,.3)';for(const t of [0,M]){c.fillRect(t,0,2,N);c.fillRect(0,t,N,2)}
 },
 // Scales of mother-of-pearl, each in a colour of its own.
 pearlscale(q,a,b){
  const {c,rnd}=q,r=32,inks=[a,'#6fbfe6','#a58df0','#f08dbd','#7fdcb0','#f5c777'];q.fill(b);
  const ink=Array.from({length:128},(_,i)=>[inks[Math.floor(rnd()*6)],rnd()*.3-.08]);
  // From the bottom up, so that every scale lies over the one below.
  for(let j=17;j>=-1;j--)for(let i=-1;i<9;i++){const x=i*64+(j%2?32:0),y=j*32,[p,k]=ink[(j+16)%16*8+(i+8)%8];c.fillStyle=b;c.beginPath();c.arc(x,y,r,0,Math.PI);c.lineTo(x-r,y-r);c.lineTo(x+r,y-r);c.fill();c.fillStyle=fade(c,x-r,y-r,x+r,y+r,[[0,tone(p,.45)],[.5,tone(p,k)],[1,tone(p,-.16)]]);c.beginPath();c.arc(x,y,r-1.8,0,Math.PI);c.lineTo(x-r+1.8,y-r);c.lineTo(x+r-1.8,y-r);c.fill();line(c,'rgba(255,255,255,.6)',2,()=>c.arc(x,y,r-8,.5,1.5))}
 },
 // Stars and crosses of glazed clay, cut by hand.
 zellige(q,a,b){
  const {c,rnd}=q,s=128,gold='#e3b04e',star=r=>{c.beginPath();for(let k=0;k<16;k++){const t=k/16*tau,d=k%2?r*.765:r;c.lineTo(Math.sin(t)*d,Math.cos(t)*d)}c.closePath();c.fill()};q.fill(a);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=rnd()*.24-.1;q.wrap(i*s+s/2,j*s+s/2,s,()=>{const ink=(i+j)%2?b:'#c4552f';c.fillStyle=gold;star(66);c.fillStyle=fade(c,-50,-50,50,50,[[0,tone(ink,k+.24)],[1,tone(ink,k-.16)]]);star(61);c.fillStyle='#fbf1da';star(41);c.fillStyle=(i+j)%2?'#1d4f8f':b;star(35);c.fillStyle=gold;star(19);disc(c,0,0,7,'#fbf1da')});
   q.wrap(i*s,j*s,s,()=>{c.rotate(Math.PI/4);c.fillStyle=gold;c.fillRect(-17,-17,34,34);c.fillStyle=tone('#1d4f8f',k+.1);c.fillRect(-13,-13,26,26);disc(c,0,0,5.5,'#fbf1da')})}
 },
 // Dark glass with northern lights inside. It shines after dark.
 aurora(q,a,b){
  const {c,rnd}=q,s=M;q.fill(a);
  c.globalCompositeOperation='lighter';for(let i=0;i<42;i++){const x=rnd()*N,y=(M+110*Math.sin(x/N*tau)+(rnd()-.5)*190+N)%N,r=40+rnd()*70,ink=[rgba(b,1),'rgba(80,160,255,1)','rgba(180,110,255,1)','rgba(70,240,220,1)'][i%4],k=.16+.12*rnd();q.wrap(x,y,r,()=>glow(c,0,0,r,ink,k))}
  for(let i=0;i<120;i++){const x=rnd()*N,y=rnd()*N,r=.6+rnd()*1.5;disc(c,x,y,r,'rgba(235,250,255,.85)')}c.globalCompositeOperation='source-over';
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){c.save();c.beginPath();c.rect(i*s,j*s,s,s);c.clip();c.translate(i*s+s/2,j*s+s/2);
   for(let k=0;k<8;k++){const t=k/8*tau,u=(k+1)/8*tau;c.fillStyle=k%2?'rgba(255,255,255,.09)':'rgba(4,8,40,.16)';c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(t)*200,Math.cos(t)*200);c.lineTo(Math.sin(u)*200,Math.cos(u)*200);c.fill()}
   line(c,'rgba(200,255,244,.75)',2,()=>{for(let k=0;k<8;k++){const t=k/8*tau;c.moveTo(Math.sin(t)*70,Math.cos(t)*70);c.lineTo(Math.sin(t+tau/8)*70,Math.cos(t+tau/8)*70)}});
   c.fillStyle='rgba(225,255,250,.92)';c.beginPath();for(let k=0;k<16;k++){const t=k/16*tau,r=k%2?9:k%4?24:50;c.lineTo(Math.sin(t)*r,Math.cos(t)*r)}c.fill();glow(c,0,0,60,rgba(b,.8),.7);c.restore()}
  for(const t of [0,M,N]){q.rect(t-2,0,4,N,'#cfe9ee');q.rect(0,t-2,N,4,'#cfe9ee')}
 },
 // ---- Grounds
 fairy(q,a,b){
  const {c,rnd}=q;turf(q,a,b,1000);
  for(let i=0;i<30;i++){const x=(i*167+i*i*5)%N,y=(i*83+i*i*19)%N,r=6+rnd()*5;q.wrap(x,y,22,()=>{c.rotate(rnd()*6);c.fillStyle=tone(b,-.16);for(let k=0;k<3;k++){const g=k/3*tau;c.beginPath();c.ellipse(Math.sin(g)*r*.7,Math.cos(g)*r*.7,r*.6,r*.66,-g,0,tau);c.fill()}})}
  for(let i=0;i<9;i++){const x=(i*211+40)%N,y=(i*137+70)%N,s=.7+rnd()*.7;q.wrap(x,y,34,()=>{c.scale(s,s);c.fillStyle='rgba(20,60,50,.28)';c.beginPath();c.ellipse(4,6,18,15,0,0,tau);c.fill();disc(c,0,0,16,['#ff8f7a','#f7b7d0','#b9a2f5'][i%3]);for(const [u,v,r] of [[-6,-5,3.6],[6,-3,2.8],[0,7,3.2],[-9,5,2],[9,6,2]])disc(c,u,v,r,'#fff')})}
  for(let i=0;i<40;i++){const x=rnd()*N,y=rnd()*N;q.wrap(x,y,10,()=>{glow(c,0,0,9,'rgba(255,248,190,.9)',.8);disc(c,0,0,1.4,'#fff')})}
 },
 maple(q,a,b){const {c,rnd}=q;q.fill(b);spots(q,180,a,10,46,.5);const inks=['#e2572e','#f0883c','#f7b548','#c93b2a','#d96f2c'];for(let i=0;i<190;i++){const x=rnd()*N,y=rnd()*N,r=13+rnd()*13,t=rnd()*tau;q.wrap(x,y,30,()=>{c.rotate(t);c.translate(2,3);c.globalAlpha=.24;maple(c,r,'#3a1a0a');c.globalAlpha=1;c.translate(-2,-3);maple(c,r,inks[i%5])})}},
 // Dark teal grass where star flowers shine after sunset.
 starmeadow(q,a,b){
  const {c,rnd}=q;turf(q,a,b,1300);
  for(let i=0;i<7;i++)q.wrap(rnd()*N,rnd()*N,110,()=>glow(c,0,0,110,i%2?'rgba(120,236,226,.3)':'rgba(150,150,255,.28)'));
  for(let i=0;i<17;i++){const x=(i*167+i*i*5)%N,y=(i*83+i*i*19)%N,r=9+rnd()*12,t=rnd()*tau,ink=['#bff4ff','#ffe9a3','#d9ccff'][i%3];q.wrap(x,y,r*2.4,()=>{
   glow(c,0,0,r*2,rgba(ink,.5),.8);c.rotate(t);for(let k=0;k<5;k++){c.save();c.rotate(k/5*tau);c.fillStyle=fade(c,0,0,0,-r,[[0,tone(ink,-.18)],[1,'#ffffff']]);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r*.5,-r*.5,0,-r);c.quadraticCurveTo(r*.5,-r*.5,0,0);c.fill();c.restore()}disc(c,0,0,r*.2,'#ffc94d')})}
  for(let i=0;i<34;i++){const x=rnd()*N,y=rnd()*N,r=.9+rnd()*1.3;q.wrap(x,y,8,()=>{glow(c,0,0,7,'rgba(220,255,250,.9)',.6);disc(c,0,0,r,'#fff')})}
 },
 // Cherry petals blown together on soft grass, with a few whole flowers.
 petalfall(q,a,b){
  const {c,rnd}=q;turf(q,a,tone(a,-.16),900);
  for(const [x,y,r] of [[120,120,190],[330,60,150],[390,300,200],[180,400,170],[60,270,130]])q.wrap(x,y,r,()=>{glow(c,0,0,r,rgba(b,.95));glow(c,0,0,r*.8,rgba(b,.6))})
  for(let i=0;i<760;i++){const x=rnd()*N,y=rnd()*N,r=5+rnd()*6,t=rnd()*tau,k=[-.06,.12,.34,.62][i%4];q.wrap(x,y,14,()=>{c.rotate(t);c.fillStyle='rgba(110,60,70,.2)';c.beginPath();c.ellipse(1.5,2,r,r*.62,0,0,tau);c.fill();c.fillStyle=tone(b,k);c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.2,-r*.95,r,-r*.22);c.lineTo(r*.72,0);c.lineTo(r,r*.22);c.quadraticCurveTo(-r*.2,r*.95,-r,0);c.fill()})}
  for(let i=0;i<15;i++){const x=(i*211+40)%N,y=(i*137+i*i*23)%N,r=17+rnd()*10,t=rnd()*tau;q.wrap(x,y,34,()=>{disc(c,2,3,r*.8,'rgba(110,60,70,.2)');c.rotate(t);blossom(c,r,i%3?b:'#ffe3ec')})}
 },
 // Rows of lavender in full bloom.
 lavender(q,a,b){
  const {c,rnd}=q,row=M/2;q.fill(b);spots(q,160,tone(b,-.25),8,30,.4);
  for(let j=0;j<4;j++){
   for(let i=0;i<120;i++){const x=rnd()*N,y=j*row+row/2+(rnd()-.5)*84,h=12+rnd()*12,t=(rnd()-.5)*12,k=.1+rnd()*.3;q.wrap(x,y,30,()=>line(c,tone(b,k),2.4,()=>{c.moveTo(0,0);c.lineTo(t,-h)}))}
   for(let i=0;i<190;i++){const x=(i*199%190+rnd())/190*N,y=j*row+18+i/190*92,h=20+rnd()*14,t=(rnd()-.5)*.7,k=-.22+rnd()*.5;q.wrap(x,y,44,()=>{c.rotate(t);for(let m=0;m<5;m++){const w=5.4-m*.8;disc(c,m%2?1.6:-1.6,-m*h*.2,w,tone(a,k+m*.07))}})}
  }
  for(let i=0;i<9;i++){const x=(i*193+30)%N,y=(i*127+i*i*31)%N,t=rnd()*tau;q.wrap(x,y,16,()=>{c.rotate(t);const ink=i%2?'#fff3b8':'#ffffff';c.fillStyle=ink;for(const s of [-1,1]){c.beginPath();c.ellipse(s*5,-2,5.4,4,s*.6,0,tau);c.ellipse(s*4,4,3.6,3,s*-.5,0,tau);c.fill()}line(c,'#5b4a6b',1.8,()=>{c.moveTo(0,-6);c.lineTo(0,6)})})}
 },
 // A palace yard: jade slabs with gold in the joints and a lotus on every other one.
 jadecourt(q,a,b){
  const {c,rnd}=q,s=M,cut=44;q.fill(a);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const x=i*s,y=j*s,lotus=(i+j)%2===0,k=lotus?-.12:.12;c.save();c.beginPath();c.rect(x,y,s,s);c.clip();c.fillStyle=fade(c,x,y,x+s,y+s,[[0,tone(a,k+.2)],[.5,tone(a,k)],[1,tone(a,k-.14)]]);c.fillRect(x,y,s,s);
   for(let m=0;m<16;m++){const u=x+rnd()*s,v=y+rnd()*s,r=24+rnd()*56;glow(c,u,v,r,m%2?'rgba(236,255,244,.6)':'rgba(20,92,72,.5)',.5)}
   for(let m=0;m<7;m++){const u=x+rnd()*s,g=(rnd()-.5)*150;c.globalAlpha=.4;line(c,'#effff6',.8+rnd()*1.6,()=>{c.moveTo(u,y);c.bezierCurveTo(u+g,y+s*.3,u-g,y+s*.7,u+g*.6,y+s)});c.globalAlpha=1}
   c.restore();c.save();c.translate(x+s/2,y+s/2);
   if(lotus){line(c,b,3,()=>c.arc(0,0,72,0,tau));for(const [n,l,w,t] of [[8,62,17,-.1],[8,42,12,.3]])for(let m=0;m<n;m++){c.save();c.rotate((m+(l<50?.5:0))/n*tau);c.fillStyle=fade(c,0,0,0,-l,[[0,tone(b,t-.1)],[1,tone(b,t+.35)]]);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.35,-w*.7,-l*.8,0,-l);c.bezierCurveTo(w*.7,-l*.8,w,-l*.35,0,0);c.fill();line(c,tone(b,-.4),1.2,()=>{c.moveTo(0,-8);c.lineTo(0,-l*.8)});c.restore()}disc(c,0,0,11,tone(b,.45))}
   else for(let m=0;m<4;m++){c.save();c.rotate(m*Math.PI/2);c.strokeStyle=b;c.lineWidth=3;c.lineCap='round';c.save();c.translate(-58,-58);curl(c,20,1.5,1);c.restore();c.beginPath();c.moveTo(-38,-62);c.lineTo(38,-62);c.stroke();c.restore()}
   c.restore()
  }
  // Gold runs along the joints and around the small stones where four slabs meet.
  for(const t of [0,M,N]){q.rect(t-3,0,6,N,b);q.rect(0,t-3,N,6,b)}
  for(const x of [0,M,N])for(const y of [0,M,N]){c.save();c.translate(x,y);c.rotate(Math.PI/4);for(const [r,ink] of [[cut*.72,b],[cut*.6,'#17604f'],[cut*.34,b],[cut*.22,'#f6fff9']]){c.fillStyle=ink;c.fillRect(-r,-r,r*2,r*2)}c.restore()}
 }
};
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
function turf(q,a,b,n){const {c,rnd}=q;q.fill(a);spots(q,130,b,16,58,.34);for(let i=0;i<n;i++){const x=rnd()*N,y=rnd()*N,h=6+rnd()*9,t=(rnd()-.5)*6;line(c,rnd()>.45?b:tone(a,.24),2.2,()=>{c.moveTo(x,y);c.lineTo(x+t,y-h)})}}
function rareMarble(q,color,n){const {c,rnd}=q;for(let i=0;i<n;i++){const x=rnd()*N,y=rnd()*N,g=(rnd()-.5)*260,h=120+rnd()*180;q.wrap(x,y,420,()=>{c.globalAlpha=.2+rnd()*.3;line(c,color,.8+rnd()*2.6,()=>{c.moveTo(0,0);c.bezierCurveTo(g*.4,h*.3,-g*.2,h*.6,g,h)});c.globalAlpha=1})}}
// The parts that keep shining after dark: how strongly, and which colours pass.
export const night={lava:[1.1,.42],sigil:[.75,.5],galaxy:[.7,.24],forest:[.6,.5],runes:[.55,.45],reef:[.28,.5],moon:[.5,.5],water:[.25,.6],fairy:[.4,.75],starmeadow:[.9,.6],aurora:[.8,.4]};
