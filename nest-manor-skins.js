// The wall papers of the grand homes in nest-manors.js: clear glass, crystal, palace
// marble, castle stone and the night sky. All are drawn for the full height of a
// wall. Those in `clear` let the eye through.
import {N,M,tau,tone,starAt} from './nest-patterns.js?v=19cf41171ecb';
const rgba=(hex,k)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+k+')'};
const fade=(c,x1,y1,x2,y2,stops)=>{const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([t,color])=>g.addColorStop(t,color));return g};
const stroke=(c,color,w,fn)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();fn();c.stroke()};
const across=(q,x,r,fn)=>{for(const s of [-N,0,N])if(x+s>-r&&x+s<N+r){q.c.save();q.c.translate(x+s,0);fn();q.c.restore()}};
// The picture is stretched to the height of a wall: round things are drawn flat.
const round=(c,x,y,fn)=>{c.save();c.translate(x,y);c.scale(1,.74);fn();c.restore()};
// Baked into the existing wall texture, with no extra meshes or render passes.
const panes=Object.fromEntries(['vista','lodge','loft','frost','reed','archpane','smoke','dawnpane','cabin','bamboopane','fanlight','diamondpane'].map(style=>[style,(q,a,b)=>{
 const {c}=q;c.clearRect(0,0,N,N);
 const veil=style==='smoke'?.56:.2;
 c.fillStyle=fade(c,0,0,0,N,[[0,rgba(style==='dawnpane'?'#a997fa':a,.65)],[.52,rgba(a,veil)],[1,rgba(style==='dawnpane'?'#ffd684':a,.54)]]);
 c.fillRect(0,0,N,N);
 for(const x of [-250,90,340]){
  c.fillStyle=fade(c,x,0,x+230,180,[[0,'#ffffff00'],[.42,'#ffffff42'],[.45,'#ffffff08'],[.5,'#ffffff33'],[1,'#ffffff00']]);c.fillRect(0,0,N,N)
 }
 const bar=(x,y,w,h)=>{q.rect(x,y,w,h,b);q.rect(x,y,w>h?w:2,w>h?2:h,tone(b,.42))};
 if(style==='cabin')for(const x of [0,M]){
  bar(x,270,M,12);
  for(const s of [0,M])stroke(c,b,12,()=>{c.moveTo(x+s,276);c.lineTo(x+M-s,N)})
 }
 if(style==='bamboopane')for(let x=0;x<N;x+=32)bar(x,0,10,Math.min(N,120+Math.abs(x%256-128)*1.3));
 if(style==='fanlight')for(const x of [128,384]){
  bar(x-128,144,M,12);
  stroke(c,b,12,()=>c.arc(x,144,128,Math.PI,tau));
  for(let i=1;i<6;i++)stroke(c,b,6,()=>{c.moveTo(x,144);c.lineTo(x+128*Math.cos(i*Math.PI/6),144-128*Math.sin(i*Math.PI/6))})
 }
 if(style==='diamondpane')for(let x=-N;x<=N;x+=128)for(const s of [0,N])stroke(c,b,5,()=>{c.moveTo(x,s);c.lineTo(x+N,N-s)});
 if(style==='frost'){q.rect(0,242,N,270,'#eafffff0');for(let y=194;y<242;y+=12)q.rect(0,y,N,6,'#eaffffbc')}
 if(style==='reed')for(let x=0;x<N;x+=16){q.rect(x,0,5,N,'#ffffff55');q.rect(x+6,0,3,N,'#70371844')}
 if(style==='archpane')for(const x of [0,M])stroke(c,b,13,()=>c.arc(x+M/2,141,M/2,Math.PI,tau));
 if(style==='loft'){for(let y=128;y<N;y+=128)bar(0,y,N,7);for(let x=128;x<N;x+=256)bar(x-4,0,8,N)}
 if(style==='lodge'){bar(0,96,N,16);for(let x=128;x<N;x+=256)bar(x-6,0,12,96)}
 if(style==='smoke'||style==='dawnpane')for(const y of [66,80,430,444])bar(0,y,N,4);
 const w=style==='lodge'?20:style==='vista'?3:10;
 for(const x of [0,M,N])bar(x-w/2,0,w,N);
 bar(0,0,N,10);bar(0,N-10,N,10)
}]));
export const manorSkins={
 ...panes,
 // Clear panes a metre wide in a slim frame, with the sky running over them.
 clearpane(q,a,b){
  const {c}=q;c.clearRect(0,0,N,N);
  c.fillStyle=fade(c,0,0,0,N,[[0,rgba(a,.56)],[.5,rgba(a,.3)],[.66,rgba(a,.32)],[1,rgba(a,.52)]]);c.fillRect(0,0,N,N);
  for(const x of [0,M]){
   c.save();c.beginPath();c.rect(x,0,M,N);c.clip();
   for(const [u,w,k] of [[30,54,.3],[104,16,.24],[190,30,.15]]){c.fillStyle=fade(c,0,0,0,N,[[0,'rgba(255,255,255,'+k+')'],[1,'rgba(255,255,255,'+k*.25+')']]);c.beginPath();c.moveTo(x+u+120,0);c.lineTo(x+u+w+120,0);c.lineTo(x+u+w-90,N);c.lineTo(x+u-90,N);c.fill()}
   c.restore()
  }
  for(const x of [0,M,N]){q.rect(x-9,0,18,N,b);q.rect(x-2,0,3,N,tone(b,.4))}
  // A rail at the height of a hand tells where the glass is.
  q.rect(0,330,N,9,b);q.rect(0,330,N,2,tone(b,.4));
  q.rect(0,0,N,15,b);q.rect(0,N-20,N,20,b);q.rect(0,13,N,2,tone(b,.4));q.rect(0,N-20,N,2,tone(b,.4))
 },
 // Large cut faces of ice blue, rose and violet between bright edges.
 facets(q,a,b){
  const {c,rnd}=q,cols=4,rows=6,at=[];c.clearRect(0,0,N,N);
  for(let j=0;j<=rows;j++){at[j]=[];for(let i=0;i<cols;i++)at[j][i]=[(i+(j%2)/2+(rnd()-.5)*.42)*N/cols,j===0?0:j===rows?N:(j+(rnd()-.5)*.4)*N/rows];for(let i=0;i<=cols;i++)at[j][cols+i]=[at[j][i][0]+N,at[j][i][1]]}
  // White on top, ice blue in the middle and violet at the foot, with one rose face here and there.
  const bands=[['#f4fbff','#bfe3f8','#dcf0fc'],['#a9d9f4','#e8f7ff','#c4e6f9'],['#d9f1fd','#8fcdf0',a],['#9ad3f2','#cfecfb','#b4cdf6'],['#7fbdec','#a8b4f2','#bfe0f8'],['#7393e2','#9a86e2',b]],tri=(p,o,r,n)=>across(q,0,N+1,()=>{
   const g=c.createLinearGradient(...p,(o[0]+r[0])/2,(o[1]+r[1])/2),ink=bands[Math.min(5,Math.max(0,Math.floor((p[1]+o[1]+r[1])/3/N*6)))][n%3];g.addColorStop(0,rgba(ink,.97));g.addColorStop(1,rgba(ink,.84));
   c.fillStyle=g;c.beginPath();c.moveTo(...p);c.lineTo(...o);c.lineTo(...r);c.closePath();c.fill();c.strokeStyle='rgba(250,253,255,.95)';c.lineWidth=2.2;c.lineJoin='round';c.stroke()});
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
  for(let i=0;i<11;i++){
   const x=(i*61+20)%N,high=130+((i*83)%230);let px=x,py=N;const pts=[];for(let t=0;t<=1;t+=.05){px=x+Math.sin(t*7+i)*20;py=N-t*high;pts.push([px,py])}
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
 },
 // Mother of pearl: waves of fine shells below, a scallop with its pearl in each
 // arch above, and a column twisted like a horn every two metres.
 nacre(q,a,b){
  const {c,rnd}=q,deep=tone(b,-.38),lit=tone(b,.5);
  c.fillStyle=fade(c,0,0,0,N,[[0,'#f3d9f2'],[.35,'#a9dcec'],[.7,'#5cb6d2'],[1,'#1f7fae']]);c.fillRect(0,0,N,N);
  for(let i=0;i<30;i++){const x=rnd()*N,y=rnd()*N*.7,r=50+rnd()*80,ink=['#ffc9e6','#b9f3ec','#d3c6ff','#fff3cf'][i%4];across(q,x,r,()=>{const g=c.createRadialGradient(0,y,0,0,y,r);g.addColorStop(0,rgba(ink,.5));g.addColorStop(1,rgba(ink,0));c.fillStyle=g;c.fillRect(-r,y-r,r*2,r*2)})}
  // Rows of waves, each made of three rings.
  for(let j=2;j<6;j++)for(let i=0;i<8;i++)across(q,i*64+(j%2?32:0),34,()=>{const y=372+j*21;for(const [r,ink] of [[32,b],[29,['#0f86a6','#1fa3bd','#5a66d0','#129484'][(i*3+j)%4]],[20,'#e9fdff'],[16,['#3fb9d0','#7c88ea','#3fc9b0','#39a2dc'][(i+j)%4]],[7,'#fff6fd']]){c.fillStyle=ink;c.beginPath();c.ellipse(0,y+26,r,r*.86,0,Math.PI,0);c.fill()}});
  for(const x0 of [128,384])across(q,x0,140,()=>{
   for(const [w,ink] of [[9,deep],[6,b],[2,lit]])stroke(c,ink,w,()=>{c.moveTo(-84,356);c.lineTo(-84,170);c.bezierCurveTo(-84,84,-34,62,0,60);c.bezierCurveTo(34,62,84,84,84,170);c.lineTo(84,356)});
   // The scallop.
   round(c,0,262,()=>{for(let i=-5;i<=5;i++){const t=i/5*1.25,u=Math.sin(t)*70,v=-Math.cos(t)*86;c.fillStyle=fade(c,0,0,u,v,[[0,'#ff9fc6'],[.6,'#ffd9ec'],[1,'#fffafd']]);c.beginPath();c.moveTo(0,8);c.lineTo(Math.sin(t-.13)*66,-Math.cos(t-.13)*82);c.arc(u,v,10,t+Math.PI,t);c.lineTo(Math.sin(t+.13)*66,-Math.cos(t+.13)*82);c.fill();stroke(c,rgba(b,.9),2.4,()=>{c.moveTo(0,8);c.lineTo(Math.sin(t+.13)*76,-Math.cos(t+.13)*92)})}
    c.fillStyle=b;c.beginPath();c.ellipse(0,12,26,11,0,0,tau);c.fill();const g=c.createRadialGradient(-6,-18,2,0,-12,19);g.addColorStop(0,'#fff');g.addColorStop(.6,'#ffe9f6');g.addColorStop(1,'#d9b8e8');c.fillStyle=g;c.beginPath();c.arc(0,-12,18,0,tau);c.fill()});
   for(const s of [-1,1])stroke(c,b,4,()=>{for(let i=0;i<=24;i++){const t=i/24*5.4,r=24*(1-i/30);c.lineTo(s*(46+Math.cos(t)*r*.9),318+Math.sin(t)*r*.74)}});
   for(let i=0;i<5;i++)round(c,(i-2)*24,128-Math.cos((i-2)*.7)*18,()=>{c.fillStyle='#fffaff';c.beginPath();c.arc(0,0,5.5,0,tau);c.fill();stroke(c,rgba(b,.8),1.4,()=>c.arc(0,0,6.5,0,tau))})
  });
  across(q,0,40,()=>{
   c.fillStyle=fade(c,-26,0,26,0,[[0,'#b9a7d8'],[.3,'#fffafd'],[.7,'#e4d8f6'],[1,'#a596cc']]);c.fillRect(-23,36,46,430);c.save();c.beginPath();c.rect(-23,36,46,430);c.clip();
   for(let y=0;y<520;y+=40){stroke(c,b,6,()=>{c.moveTo(-30,y+30);c.quadraticCurveTo(0,y+26,30,y-8)});stroke(c,lit,2,()=>{c.moveTo(-30,y+28);c.quadraticCurveTo(0,y+24,30,y-10)})}c.restore();
   for(const y of [34,452]){c.fillStyle=fade(c,0,y,0,y+18,[[0,lit],[.5,b],[1,deep]]);c.fillRect(-32,y,64,18)}
  });
  c.fillStyle=fade(c,0,0,0,34,[[0,lit],[.5,b],[1,deep]]);c.fillRect(0,0,N,30);for(let i=0;i<16;i++)round(c,i*32+16,15,()=>{c.fillStyle='#fff7ff';c.beginPath();c.arc(0,0,9,0,tau);c.fill()});
  c.fillStyle=fade(c,0,488,0,N,[[0,lit],[.4,b],[1,deep]]);c.fillRect(0,490,N,22)
 },
 // White jade between red columns: a golden phoenix in a ring, clouds below and
 // a carved beam above.
 phoenixcourt(q,a,b){
  const {c,rnd}=q,gilt='#efb740',deep='#a86d16',lit='#ffe7a0',dark=tone(b,-.32);
  c.fillStyle=fade(c,0,0,0,N,[[0,'#fff3dc'],[.6,'#ffe3bd'],[1,'#f6bf92']]);c.fillRect(0,0,N,N);
  for(let i=0;i<10;i++){const x=rnd()*N,y=rnd()*N,g=(rnd()-.5)*150;across(q,x,200,()=>{c.globalAlpha=.18;stroke(c,'#d9a06a',1+rnd()*2,()=>{c.moveTo(0,y-90);c.bezierCurveTo(g,y-30,-g,y+40,g*.6,y+110)});c.globalAlpha=1})}
  across(q,M*1.5,140,()=>{for(const [o,w,ink] of [[0,5,deep],[0,3,gilt],[12,1.6,gilt]]){c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.roundRect(-84+o,92+o*.74,168-o*2,300-o*1.5,26);c.stroke()}round(c,0,242,()=>{for(const [r,ink] of [[17,deep],[14,gilt],[7,b]]){c.fillStyle=ink;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}})});
  for(const x0 of [M/2])across(q,x0,140,()=>round(c,0,232,()=>{c.scale(.66,.66);
   for(const [r,w,ink] of [[150,12,deep],[149,8,gilt],[147,3,lit],[132,2.4,gilt]])stroke(c,ink,w,()=>c.arc(0,0,r,0,tau));
   const g=c.createRadialGradient(0,-10,10,0,0,130);g.addColorStop(0,'#fff6cf');g.addColorStop(.55,'#ffd9a0');g.addColorStop(1,'#ffb98a');c.fillStyle=g;c.beginPath();c.arc(0,0,130,0,tau);c.fill();
   c.save();c.beginPath();c.arc(0,0,130,0,tau);c.clip();
   // Three long plumes, two wings and a proud neck.
   for(const [t,l,ink] of [[-.95,150,b],[-.35,160,'#f27a3a'],[.3,150,b],[.9,140,'#f27a3a']]){const at=v=>[Math.sin(t)*l*v+Math.sin(v*5)*14,20+Math.cos(t)*l*v*.72];stroke(c,dark,15,()=>{for(let v=0;v<=1;v+=.05)c.lineTo(...at(v*.8))});stroke(c,ink,11,()=>{for(let v=0;v<=1;v+=.05)c.lineTo(...at(v*.8))});stroke(c,lit,2.5,()=>{for(let v=0;v<=1;v+=.05)c.lineTo(...at(v*.8))});const [x,y]=at(.8);for(const [r,k] of [[17,deep],[14,gilt],[9,b],[4,lit]]){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}}
   for(const s of [-1,1])for(const [n,l,ink] of [[7,112,b],[6,84,'#f6903c'],[5,54,gilt]])for(let i=0;i<n;i++){c.save();c.translate(s*14,2);c.rotate(s*(.42+i*.2));c.fillStyle=ink;c.strokeStyle=dark;c.lineWidth=1.6;c.beginPath();c.ellipse(0,-l*.56,9,l*.5,0,0,tau);c.fill();c.stroke();c.restore()}
   c.fillStyle='#f6903c';c.beginPath();c.moveTo(-20,34);c.bezierCurveTo(-26,-6,-14,-34,-8,-62);c.bezierCurveTo(-6,-84,20,-84,18,-62);c.bezierCurveTo(16,-36,30,-6,18,34);c.fill();stroke(c,dark,2,()=>{c.moveTo(-20,34);c.bezierCurveTo(-26,-6,-14,-34,-8,-62);c.bezierCurveTo(-6,-84,20,-84,18,-62);c.bezierCurveTo(16,-36,30,-6,18,34)});
   c.fillStyle=gilt;c.beginPath();c.moveTo(16,-68);c.lineTo(38,-60);c.lineTo(17,-56);c.fill();for(const t of [-.5,-.1,.3]){c.save();c.translate(2,-78);c.rotate(t);c.fillStyle=b;c.beginPath();c.ellipse(0,-13,4,14,0,0,tau);c.fill();c.restore()}c.fillStyle='#3a1510';c.beginPath();c.arc(8,-68,3.4,0,tau);c.fill();
   c.restore()
  }));
  // Clouds in the corners of the panel and along its foot.
  for(const [x,y,s,d] of [[128,418,1.1,1]])across(q,x,80,()=>round(c,0,y,()=>{for(const [w,ink] of [[8,'#fff'],[4,b]])for(const [u,v,r,e] of [[-24,4,16,1],[0,-8,20,-1],[26,4,15,-1]])stroke(c,ink,w*s,()=>{for(let i=0;i<=22;i++){const t=i/22*7.4*e*d,k=r*s*(1-i/27);c.lineTo(u*s+Math.cos(t)*k,v*s+Math.sin(t)*k)}})}));
  for(const x0 of [0,M])across(q,x0,44,()=>{c.fillStyle=fade(c,-32,0,32,0,[[0,dark],[.32,tone(b,.28)],[.6,b],[1,dark]]);c.fillRect(-22,46,44,420);for(const [y,h] of [[78,8],[92,14],[112,8],[404,8],[418,14]]){c.fillStyle=fade(c,0,y,0,y+h,[[0,lit],[.5,gilt],[1,deep]]);c.fillRect(-24,y,48,h)}round(c,0,256,()=>{c.fillStyle=gilt;starAt(c,13)})
   c.fillStyle=fade(c,-34,0,34,0,[[0,'#d8b48c'],[.4,'#fffaf0'],[1,'#c9a27a']]);c.fillRect(-28,456,56,30)});
  // The beam with its painted fields.
  q.rect(0,0,N,52,dark);q.rect(0,6,N,38,'#1f7f78');for(let i=0;i<8;i++){const x=i*64+32;if(i%2)continue;q.rect(x-25,10,50,30,b,9);round(c,x,25,()=>{c.fillStyle=i%2?b:gilt;c.beginPath();for(let m=0;m<6;m++){const t=m/6*tau;c.moveTo(0,0);c.arc(Math.cos(t)*8,Math.sin(t)*8,6,0,tau)}c.fill();c.fillStyle=lit;c.beginPath();c.arc(0,0,5,0,tau);c.fill()})}
  for(const y of [0,46]){c.fillStyle=fade(c,0,y,0,y+7,[[0,lit],[1,deep]]);c.fillRect(0,y,N,7)}
  c.fillStyle=fade(c,0,484,0,N,[[0,lit],[.3,gilt],[1,deep]]);c.fillRect(0,486,N,26);for(let i=0;i<16;i++)round(c,i*32+16,499,()=>{c.fillStyle=i%2?b:'#fff3cf';c.beginPath();c.arc(0,0,8,0,tau);c.fill()})
 },
 // Rings of waves laid in pearl and pale sand, with one thin line of the sea in each.
 tidepearl(q,a,b){
  const {c}=q,s=N/4,inks=['#e6e4d4',a,'#eee9da','#a9d8da'];q.fill('#7dbfc8');
  for(let j=9;j>=-1;j--)for(let i=-1;i<5;i++){const x=i*s+(j&1?s/2:0),y=j*s/2;for(const [r,ink] of [[s*.5,b],[s*.482,inks[((i+4)%4*3+(j+10)%4)%4]],[s*.37,'#5fb4c0'],[s*.312,inks[((i+4)%4*3+(j+10)%4)%4]]]){c.fillStyle=ink;c.beginPath();c.arc(x+s/2,y,r,0,tau);c.fill()}}
  for(let j=-1;j<9;j++)for(let i=-1;i<5;i++)if(!((j+8)%4)&&!((i+4)%4)){const x=i*s+(j&1?s/2:0)+s/2,y=j*s/2,g=c.createRadialGradient(x-6,y-6,1,x,y,s*.13);g.addColorStop(0,'#fff');g.addColorStop(.6,'#ffe3f3');g.addColorStop(1,'#c9a9e2');c.fillStyle=g;c.beginPath();c.arc(x,y,s*.11,0,tau);c.fill()}
 },
 // Marble squares, each with a burning lotus in a ring of gold.
 sunlotus(q,a,b){
  const {c,rnd}=q;q.fill(a);for(let i=0;i<22;i++){const x=rnd()*N,y=rnd()*N,g=(rnd()-.5)*160;q.wrap(x,y,200,()=>{c.globalAlpha=.2;stroke(c,'#d08a50',1+rnd()*2,()=>{c.moveTo(0,-90);c.bezierCurveTo(g,-30,-g,30,g*.5,90)});c.globalAlpha=1})}
  // Three squares in four stay plain, so that the eye and the furniture have room.
  for(const [x,y] of [[M*1.5,M/2],[M/2,M*1.5],[M*1.5,M*1.5]]){c.strokeStyle='rgba(168,109,22,.4)';c.lineWidth=2.5;c.strokeRect(x-98,y-98,196,196)}
  for(const [x,y,r] of [[M/2,M/2,88]]){
   c.save();c.translate(x,y);for(const [k,w,ink] of [[1,9,'#a86d16'],[1,6,'#efb740'],[.98,2,'#ffe7a0'],[.86,2,'#efb740']])stroke(c,ink,w,()=>c.arc(0,0,r*k,0,tau));
   for(const [n,l,w,o,ink,edge] of [[12,.8,.17,0,tone(b,.22),'#a8503c'],[12,.66,.15,.26,'#f2a878','#c07048'],[8,.44,.13,0,'#f6d08e','#c99a50']])for(let i=0;i<n;i++){c.save();c.rotate(i/n*tau+o);c.fillStyle=ink;c.strokeStyle=edge;c.lineWidth=1.8;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*w*1.5,-r*l*.4,r*w,-r*l*.8,0,-r*l);c.bezierCurveTo(-r*w,-r*l*.8,-r*w*1.5,-r*l*.4,0,0);c.fill();c.stroke();c.restore()}
   c.fillStyle='#ffe7a0';c.beginPath();c.arc(0,0,r*.15,0,tau);c.fill();stroke(c,'#c97a1c',3,()=>c.arc(0,0,r*.15,0,tau));c.restore()
  }
  for(const x of [0,M,N])for(const y of [0,M,N]){c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle='#a86d16';c.fillRect(-12,-12,24,24);c.fillStyle='#e9c987';c.fillRect(-9,-9,18,18);c.restore()}
  for(const t of [0,M]){q.rect(t-1,0,3,N,'rgba(168,109,22,.55)');q.rect(0,t-1,N,3,'rgba(168,109,22,.55)')}
 }
};
export const clear=new Set(['clearpane','facets',...Object.keys(panes)]);
export const manorTall=Object.keys(manorSkins).filter(k=>k!=='tidepearl'&&k!=='sunlotus');
export const manorGloss={...Object.fromEntries(Object.keys(panes).map(k=>[k,.1])),frost:.55,clearpane:.04,facets:.06,court:.2,keep:.9,firmament:.16,nacre:.1,phoenixcourt:.24,tidepearl:.08,sunlotus:.12};
export const manorNight={facets:[.42,.62],firmament:[.85,.42],court:[.1,.7],nacre:[.3,.5],phoenixcourt:[.24,.55],tidepearl:[.3,.45],sunlotus:[.16,.5]};
