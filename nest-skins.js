import * as T from './three.module.min.js?v=1810c8986684';
import {walls,floors,grounds} from './nest-data.js?v=1810c8986684';
import {dress} from './nest-paint.js?v=1810c8986684';
import {N,M,tau,tone,petals,starAt,rare,tall as tallRare,gloss as rareGloss,night as rareNight} from './nest-patterns.js?v=1810c8986684';
import {paths} from './nest-paths.js?v=1810c8986684';
import {pathSkins,pathGloss,pathNight,pathTone} from './nest-path-art.js?v=1810c8986684';
import {manorSkins,manorTall,manorGloss,manorNight,clear} from './nest-manor-skins.js?v=1810c8986684';
const tall=new Set([...tallRare,...manorTall]),gloss={...rareGloss,...manorGloss},night={...rareNight,...manorNight};
// Wallpaper, floors and grass, drawn on a canvas. One picture covers two metres
// and repeats without a seam. Swatches in the panels use the same pictures.
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
function brush(c,size,seed){
 const rnd=dice(seed*7919+13);
 return {
  c,rnd,
  fill(color){c.fillStyle=color;c.fillRect(0,0,N,N)},
  rect(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()},
  // Anything that crosses an edge comes back on the other side.
  wrap(x,y,r,fn){for(const a of [0,-N,N])for(const b of [0,-N,N]){const u=x+a,v=y+b;if(u>-r&&u<N+r&&v>-r&&v<N+r){c.save();c.translate(u,v);fn();c.restore()}}},
  specks(n,color,a,b,alpha=.1){c.fillStyle=color;for(let i=0;i<n;i++){c.globalAlpha=alpha*rnd();const r=a+(b-a)*rnd();c.beginPath();c.arc(rnd()*N,rnd()*N,r,0,tau);c.fill()}c.globalAlpha=1}
 }
}
function boards(q,a,b,rows,gap=2){
 const {c,rnd}=q,h=N/rows;q.fill(b);
 for(let i=0;i<rows;i++){
  const cut=rnd()*N;
  for(const [from,len] of [[cut,N*(.42+rnd()*.16)]]){
   const parts=[[from,len],[from+len,N-len]];
   for(const [x,w] of parts)for(const s of [0,-N]){
    const k=(Math.floor(x*7+i*31)%7-3)*.028;q.rect(x+s+gap/2,i*h+gap/2,w-gap,h-gap,tone(a,k),2);
    c.save();c.beginPath();c.rect(x+s+gap/2,i*h+gap/2,w-gap,h-gap);c.clip();c.strokeStyle=b;c.lineWidth=1.2;
    for(let j=0;j<4;j++){c.globalAlpha=.16;const y=i*h+h*(.18+.2*j);c.beginPath();c.moveTo(x+s,y);c.bezierCurveTo(x+s+w*.3,y+4*Math.sin(j*2+i),x+s+w*.6,y-5*Math.cos(j+i),x+s+w,y+2*Math.sin(i+j));c.stroke()}
    c.restore();c.globalAlpha=1
   }
  }
 }
}
function grid(q,a,b,n,gap,vary=.03,r=3){
 q.fill(b);const s=N/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){q.rect(i*s+gap/2,j*s+gap/2,s-gap,s-gap,tone(a,(q.rnd()-.5)*vary*2),r);q.rect(i*s+gap/2+3,j*s+gap/2+3,s-gap-6,4,'rgba(255,255,255,.28)',2)}
}
function bricks(q,a,b,across,rows,gap){
 q.fill(b);const w=N/across,h=N/rows;
 for(let j=0;j<rows;j++)for(let i=-1;i<across;i++){const k=(q.rnd()-.5)*.2;for(const s of [0,N])if(!s||i<0)q.rect((i+(j%2)/2)*w+gap/2+s*(i<0),j*h+gap/2,w-gap,h-gap,tone(a,k),4)}
}
const patterns={
 plain(q,a){q.fill(a);q.specks(500,'#fff',3,14,.05);q.specks(400,'#6b5a48',2,10,.025)},
 rough(q,a,b){q.fill(a);q.specks(700,b,8,40,.14);q.specks(420,'#fff',4,26,.09);q.specks(200,'#7a5524',2,7,.07)},
 stripe(q,a,b){q.fill(a);for(let i=0;i<8;i++)q.rect(i*64+16,0,32,N,b)},
 pin(q,a,b){q.fill(a);for(let i=0;i<16;i++)q.rect(i*32+14,0,3,N,b)},
 check(q,a,b){q.fill(a);q.c.globalAlpha=.55;for(let i=0;i<8;i++){q.rect(i*64,0,32,N,b);q.rect(0,i*64,N,32,b)}q.c.globalAlpha=1},
 dots(q,a,b){q.fill(a);for(let i=0;i<8;i++)for(let j=0;j<8;j++){q.c.fillStyle=b;q.c.beginPath();q.c.arc(i*64+(j%2?48:16),j*64+32,10,0,tau);q.c.fill()}},
 floral(q,a,b){q.fill(a);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128+(j%2?96:32),y=j*128+48;q.wrap(x,y,60,()=>{q.c.strokeStyle='#8cb48a';q.c.lineWidth=4;q.c.beginPath();q.c.moveTo(0,6);q.c.quadraticCurveTo(12,34,-6,58);q.c.stroke();q.c.fillStyle='#9cc79a';q.c.beginPath();q.c.ellipse(16,40,14,6,-.6,0,tau);q.c.fill();petals(q.c,25,5,b,'#f7cf6a')});q.wrap(x+58,y+46,20,()=>petals(q.c,11,5,tone(b,.35),'#fff'))}},
 leaves(q,a,b){q.fill(a);const {c,rnd}=q;for(let i=0;i<22;i++){const x=(i*197)%N,y=(i*113+i*i*17)%N,r=rnd()*tau,s=46+rnd()*34;q.wrap(x,y,120,()=>{c.rotate(r);c.fillStyle=tone(b,(i%4-1)*.14);c.beginPath();c.moveTo(0,-s);c.bezierCurveTo(s*.62,-s*.5,s*.5,s*.6,0,s);c.bezierCurveTo(-s*.5,s*.6,-s*.62,-s*.5,0,-s);c.fill();c.strokeStyle=tone(b,.45);c.lineWidth=2.4;c.beginPath();c.moveTo(0,-s*.9);c.lineTo(0,s);for(let k=-2;k<3;k++){c.moveTo(0,k*s*.28+8);c.lineTo(s*.32,k*s*.28-10);c.moveTo(0,k*s*.28+8);c.lineTo(-s*.32,k*s*.28-10)}c.stroke()})}},
 clouds(q,a,b){q.fill(a);const {c}=q;for(let i=0;i<9;i++){const x=(i%3)*171+(Math.floor(i/3)%2?100:20),y=Math.floor(i/3)*171+70,s=.7+.35*((i*5)%3)/2;q.wrap(x,y,90,()=>{c.scale(s,s);c.fillStyle=b;c.globalAlpha=.92;for(const [u,v,r] of [[-34,6,22],[-8,-10,30],[26,0,24],[46,10,15],[0,10,26]]){c.beginPath();c.arc(u,v,r,0,tau);c.fill()}c.globalAlpha=1})}},
 stars(q,a,b){q.fill(a);const {c,rnd}=q;for(let i=0;i<34;i++){const x=(i*149+i*i*7)%N,y=(i*83+i*i*29)%N;q.wrap(x,y,20,()=>{c.rotate(rnd());c.fillStyle=i%5?b:'#fff';c.globalAlpha=.55+.45*rnd();starAt(c,i%4?5:12);c.globalAlpha=1})}},
 planks(q,a,b){boards(q,a,b,10)},
 deck(q,a,b){boards(q,a,tone(b,-.35),12,5)},
 brick(q,a,b){bricks(q,a,b,8,16,5);q.specks(300,'#000',1,4,.06)},
 tile(q,a,b){grid(q,a,b,8,5)},
 checker(q,a,b){const s=N/4;q.fill(a);for(let i=0;i<4;i++)for(let j=0;j<4;j++){if((i+j)%2)q.rect(i*s,j*s,s,s,b);q.rect(i*s,j*s,s,1.5,'rgba(90,90,90,.25)');q.rect(i*s,j*s,1.5,s,'rgba(90,90,90,.25)')}},
 herring(q,a,b){q.fill(b);const L=128,W=32;for(let k=-20;k<36;k++)for(let m=-3;m<4;m++){const x=k*W+m*2*L,y=k*W,t=((k*5+m*3)%5-2)*.035;q.rect(x+1,y+1,L-2,W-2,tone(a,t),2);q.rect(x+L+1,y+W-L+1,W-2,L-2,tone(a,-t-.05),2)}},
 moroc(q,a,b){const {c}=q,s=N/4;q.fill(a);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.save();c.translate(i*s,j*s);c.beginPath();c.rect(0,0,s,s);c.clip();c.strokeStyle=b;c.lineWidth=5;for(const [x,y] of [[0,0],[s,0],[0,s],[s,s]]){c.beginPath();c.arc(x,y,s*.46,0,tau);c.stroke();c.fillStyle=tone(b,.45);c.beginPath();c.arc(x,y,s*.22,0,tau);c.fill();c.fillStyle=a;c.beginPath();c.arc(x,y,s*.1,0,tau);c.fill()}c.translate(s/2,s/2);petals(c,s*.24,4,b,'#e8b04a');c.restore();q.rect(i*s,j*s,s,1.5,'rgba(90,80,60,.25)');q.rect(i*s,j*s,1.5,s,'rgba(90,80,60,.25)')}},
 marble(q,a,b){const {c,rnd}=q;q.fill(a);for(let i=0;i<16;i++){const x=rnd()*N,y=rnd()*N,g=(rnd()-.5)*280,h=120+rnd()*190;q.wrap(x,y,420,()=>{c.strokeStyle=b;c.globalAlpha=.1+rnd()*.3;c.lineWidth=.8+rnd()*3;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(g*.4,h*.3,-g*.2,h*.6,g,h);c.stroke();c.globalAlpha=1})}for(const s of [0,M]){q.rect(s,0,2,N,'rgba(120,110,100,.35)');q.rect(0,s,N,2,'rgba(120,110,100,.35)')}},
 carpet(q,a,b){q.fill(a);q.specks(5200,b,1.2,3.4,.55);q.specks(3600,'#fff',1,2.6,.22)},
 tatami(q,a,b){const {c}=q;q.fill(a);for(const [x,y,w,h] of [[0,0,N,M],[0,M,M,M],[M,M,M,M]]){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='rgba(120,120,50,.13)';for(let i=0;i<h;i+=5)c.fillRect(x,y+i,w,1.6);c.restore();if(w===N){q.rect(x,y,w,12,b);q.rect(x,y+h-12,w,12,b)}else{q.rect(x,y,10,h,b);q.rect(x+w-10,y,10,h,b)}}},
 stone(q,a,b){q.fill(b);const {rnd}=q;for(let j=0;j<8;j++){let x=-rnd()*20;const list=[];while(x<N-34){const w=Math.min(N-x+(list[0]?.[0]||0),56+rnd()*62);list.push([x,w]);x+=w}for(const [u,w] of list){const k=(rnd()-.5)*.18;for(const s of [0,N])q.rect(u+s+3,j*64+3,w-6,58,tone(a,k),14)}}q.specks(500,'#fff',1,5,.12)},
 gravel(q,a,b){q.fill(b);const {c,rnd}=q;for(let i=0;i<1500;i++){const x=rnd()*N,y=rnd()*N,r=4+rnd()*6,k=(rnd()-.5)*.3,t=rnd()*3;q.wrap(x,y,12,()=>{c.rotate(t);c.fillStyle=tone(a,k);c.beginPath();c.ellipse(0,0,r,r*.74,0,0,tau);c.fill()})}},
 sand(q,a,b){q.fill(a);q.specks(2600,b,1,3,.5);const {c}=q;c.strokeStyle=b;c.globalAlpha=.35;c.lineWidth=4;for(let i=0;i<8;i++){c.beginPath();for(let x=0;x<=N;x+=16)c.lineTo(x,i*64+32+9*Math.sin(x/N*tau*2+i*1.7));c.stroke()}c.globalAlpha=1},
 bamboo(q,a,b){q.fill(b);for(let i=0;i<16;i++){q.rect(i*32+1,0,30,N,tone(a,(i*5%4-1.5)*.05));q.rect(i*32+5,0,6,N,'rgba(255,255,255,.25)');for(let j=0;j<3;j++)q.rect(i*32+1,(j*171+i*61)%N,30,5,tone(b,-.12))}},
 damask(q,a,b){q.fill(a);const {c}=q;for(let i=0;i<4;i++)for(let j=0;j<3;j++)q.wrap(i*128+64,j*171+(i%2?85:0)+40,90,()=>{c.fillStyle=b;c.globalAlpha=.78;c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(34,-34,44,10,0,56);c.bezierCurveTo(-44,10,-34,-34,0,-62);c.fill();c.fillStyle=a;c.beginPath();c.moveTo(0,-44);c.bezierCurveTo(20,-22,26,8,0,38);c.bezierCurveTo(-26,8,-20,-22,0,-44);c.fill();c.fillStyle=b;petals(c,20,6,b,a);for(const s of [-1,1]){c.beginPath();c.ellipse(s*40,34,8,22,s*.7,0,tau);c.fill();c.beginPath();c.ellipse(s*36,-40,6,17,-s*.6,0,tau);c.fill()}c.globalAlpha=1})},
 // Drawn for the full height of a wall, like the others in `tall`.
 panel(q,a,b){q.fill(a);const {c}=q,line=(x,y,w,h)=>{c.lineWidth=5;c.strokeStyle=tone(b,-.12);c.strokeRect(x+2,y+2,w,h);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(x,y,w,h)};for(let i=0;i<2;i++){line(i*M+26,52,M-52,250);line(i*M+26,352,M-52,116)}q.rect(0,322,N,12,tone(b,.1));q.rect(0,322,N,3,'#fff')},
 grass(q,a,b){q.fill(a);const {c,rnd}=q;q.specks(240,b,16,58,.34);for(let i=0;i<1100;i++){const x=rnd()*N,y=rnd()*N,h=6+rnd()*9,t=(rnd()-.5)*6;c.strokeStyle=rnd()>.45?b:tone(a,.24);c.globalAlpha=.55;c.lineWidth=2.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+t,y-h);c.stroke()}c.globalAlpha=1},
 ...rare,...manorSkins
};
// A way over the lawn may share a name with a finish of the home, never its drawing.
const own=(key,ways,home,pattern)=>key[0]==='p'&&Object.hasOwn(ways,pattern)?ways[pattern]:home[pattern];
const canvases=new Map(),mats=new Map();
const look=key=>key[0]==='w'?walls[key.slice(1)]:key[0]==='f'?floors[key.slice(1)]:key[0]==='p'?paths[key.slice(1)]:key[0]==='g'?{pattern:'grass',...grounds[key.slice(1)]}:{pattern:'plain',a:'#fbf9f4',b:'#fbf9f4'};
export function skinCanvas(key){
 if(canvases.has(key))return canvases.get(key);
 const {pattern,a,b}=look(key),el=document.createElement('canvas');el.width=el.height=N;
 own(key,pathSkins,patterns,pattern)(brush(el.getContext('2d'),N,Number(key.slice(1))+(key.charCodeAt(0)%50)),a,b);
 canvases.set(key,el);return el
}
// A finish that lets the eye through casts no shadow.
export const seeThrough=key=>clear.has(look(key).pattern);
export const tallPaper=key=>tall.has(look(key).pattern);
const shiny={...gloss,tile:.24,marble:.14,checker:.22,moroc:.3,planks:.5,herring:.46,deck:.72,brick:.9,stars:.35};
export function texture(canvas){
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
// Rich floors calm down from far away, so that small pieces and steps stand out. Near the
// player the picture is whole: only its smaller copies move towards their mean colour.
const busy={sunlotus:.62,tidepearl:.45};
export function calmer(t,k){
 const mean=document.createElement('canvas').getContext('2d',{willReadFrequently:true});mean.canvas.width=mean.canvas.height=1;mean.imageSmoothingQuality='high';mean.drawImage(shrunk(t.image,8),0,0,1,1);
 const [r,g,b]=mean.getImageData(0,0,1,1).data,list=[t.image];
 for(let n=t.image.width/2,i=1;n>=1;n/=2,i++){
  const el=shrunk(list.at(-1),n),c=el.getContext('2d');list.push(el);
  // Each copy starts from the one before, which has already lost a part.
  const now=k*Math.min(1,Math.max(0,i-1)/3),was=k*Math.min(1,Math.max(0,i-2)/3);
  c.globalAlpha=(now-was)/(1-was);c.fillStyle='rgb('+r+','+g+','+b+')';c.fillRect(0,0,n,n)
 }
 t.mipmaps=list;t.generateMipmaps=false;return t
}
function shrunk(from,n){const el=document.createElement('canvas'),c=el.getContext('2d');el.width=el.height=n;c.imageSmoothingQuality='high';c.drawImage(from,0,0,n,n);return el}
// The bright parts of a picture on black, for finishes that shine after dark.
function lights(key,cut){
 const el=document.createElement('canvas'),n=el.width=el.height=M,g=el.getContext('2d',{willReadFrequently:true});g.drawImage(skinCanvas(key),0,0,n,n);
 const img=g.getImageData(0,0,n,n),d=img.data;
 for(let i=0;i<d.length;i+=4){const k=Math.min(1,Math.max(0,(Math.max(d[i],d[i+1],d[i+2])/255-cut)/(1-cut)));d[i]*=k;d[i+1]*=k;d[i+2]*=k}
 g.putImageData(img,0,0);return el
}
// `edge`: the finish fades out where its shape says so, as the sides of a way do.
export function skinMaterial(key,low,edge=false){
 const id=key+(low?'l':'')+(edge?'e':'');
 if(mats.has(id))return mats.get(id);
 const {pattern}=look(key),onFloor=key[0]==='f'||key[0]==='p',map=texture(skinCanvas(key)),shine=own(key,pathNight,night,pattern),o={map:busy[pattern]?calmer(map,busy[pattern]):map,...(clear.has(pattern)||edge?{transparent:true,depthWrite:false}:{}),...(edge?{vertexColors:true}:{})};
 if(onFloor)map.userData.fine=true;
 if(shine)Object.assign(o,{emissive:0xffffff,emissiveIntensity:shine[0],emissiveMap:texture(lights(key,shine[1]))});
 // The picture is its own relief: what is painted dark lies a little deeper.
 const relief=key[0]==='g'||clear.has(pattern)?{}:{bumpMap:o.map,bumpScale:onFloor?1.6:1.1};
 const m=dress(low?new T.MeshLambertMaterial(o):new T.MeshStandardMaterial({...o,...relief,roughness:onFloor?own(key,pathGloss,shiny,pattern)??.95:gloss[pattern]??.94,metalness:0,envMapIntensity:onFloor||gloss[pattern]?.85:.55}),{floor:key[0]!=='w',night:!!shine,pane:clear.has(pattern),air:key[0]==='g'?'ground':key[0]==='p'?'path':key[0]==='f'?'item':''});
 if(key[0]==='p'&&pathTone[pattern])m.color.setScalar(pathTone[pattern]);
 mats.set(id,m);return m
}
export function forgetSkins(){for(const m of mats.values()){m.map.dispose();m.emissiveMap?.dispose();m.dispose()}mats.clear();canvases.clear()}
