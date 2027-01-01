// The face of the characters in the Unity app: one smooth head, and eyes, brows and cheeks painted on it.
import * as T from './three.module.min.js';
import {eyes} from './closet.js';

const {sin,cos,PI,sqrt,max,min}=Math;
// Across the head from the chin up: height, how far forward, half width, half depth.
const rows=[[-.418,.085,0,0],[-.412,.085,.085,.075],[-.385,.087,.190,.180],[-.335,.089,.285,.270],[-.265,.090,.362,.335],[-.180,.088,.408,.380],[-.085,.084,.425,.395],[.020,.078,.421,.390],[.130,.068,.395,.365],[.230,.050,.340,.318],[.305,.032,.240,.225],[.345,.015,.120,.110],[.355,.010,0,0]];
const spline=(k,y)=>{let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)],h=c[0]-b[0],t=max(0,min(1,(y-b[0])/h)),m0=(c[k]-a[k])/(c[0]-a[0])*h,m1=(d[k]-b[k])/(d[0]-b[0])*h;
 return max(0,(2*t**3-3*t*t+1)*b[k]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*c[k]+(t**3-t*t)*m1)};
// How far forward the skin is at a place of the face.
export const skinAt=(x,y)=>{const w=spline(2,y),q=min(.995,Math.abs(x)/max(.001,w));return spline(1,y)+spline(3,y)*sqrt(1-q*q)};

function head(){
 const place=[],order=[],around=44,up=26;
 for(let j=0;j<=up;j++){
  // Closer together where the chin and the crown turn.
  const y=-.418+.773*(.5-.5*cos(j/up*PI)),f=spline(1,y),w=j&&j<up?max(.004,spline(2,y)):0,d=j&&j<up?max(.004,spline(3,y)):0;
  for(let i=0;i<around;i++){const a=i/around*2*PI;place.push(sin(a)*w,y,f+cos(a)*d)}
 }
 for(let j=0;j<up;j++)for(let i=0;i<around;i++){const a=j*around+i,b=j*around+(i+1)%around;order.push(a,b,a+around,b,b+around,a+around)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(place,3));g.setIndex(order);g.computeVertexNormals();return g
}
// A sheet that lies on the skin, from the middle outwards. `low` is where its own zero is.
function sheet(w,y0,y1,off,low=0){
 const nx=28,ny=14,place=[],uv=[],order=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,x=(u*2-1)*w,y=y0+(y1-y0)*v;place.push(x,y-low,skinAt(x,y)+off);uv.push(u,v)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;order.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(place,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(order);g.computeVertexNormals();return g
}

const css=(c,k=1)=>{const q=new T.Color(c);if(k<1)q.lerp(new T.Color(0x1d0f2c),1-k);else if(k>1)q.lerp(new T.Color(0xffffff),k-1);return '#'+q.getHexString()};
// One eye around (0, 0), `h` high, looking at us. s: 1 is the one on the right of the picture.
function eye(g,s,h,color,girl,sharp){
 const w=h*.80;g.save();
 // The white, with the shade of the lid on it.
 const white=()=>{g.beginPath();g.moveTo(-w*.56*s,h*.10);g.bezierCurveTo(-w*.56*s,-h*.44,-w*.22*s,-h*.56,w*.06*s,-h*.55);g.bezierCurveTo(w*.42*s,-h*.53,w*.62*s,-h*.28,w*.60*s,-h*.02);g.bezierCurveTo(w*.58*s,h*.34,w*.30*s,h*.50,0,h*.50);g.bezierCurveTo(-w*.32*s,h*.50,-w*.54*s,h*.34,-w*.56*s,h*.10);g.closePath()};
 white();g.save();g.clip();
 let a=g.createLinearGradient(0,-h*.56,0,h*.5);a.addColorStop(0,'#b9a5cf');a.addColorStop(.32,'#f1e8f6');a.addColorStop(1,'#ffffff');g.fillStyle=a;g.fillRect(-w,-h,2*w,2*h);
 // The iris: dark above, lit below.
 const rx=w*.455,ry=h*.485,y=-h*.02;g.save();g.beginPath();g.ellipse(0,y,rx,ry,0,0,2*PI);g.clip();
 a=g.createLinearGradient(0,y-ry,0,y+ry);a.addColorStop(0,css(color,.28));a.addColorStop(.42,css(color,.72));a.addColorStop(.72,css(color,1.18));a.addColorStop(1,css(color,1.62));g.fillStyle=a;g.fillRect(-w,-h,2*w,2*h);
 a=g.createRadialGradient(0,y+ry*.62,0,0,y+ry*.62,rx*.95);a.addColorStop(0,'#fff6dccc');a.addColorStop(.5,'#ffd9a055');a.addColorStop(1,'#ffd9a000');g.fillStyle=a;g.fillRect(-w,-h,2*w,2*h);
 g.strokeStyle='#ffffff38';g.lineWidth=h*.012;for(let i=0;i<15;i++){const t=PI*(.08+.84*i/14);g.beginPath();g.moveTo(cos(t)*rx*.5,y+sin(t)*ry*.5);g.lineTo(cos(t)*rx*.9,y+sin(t)*ry*.9);g.stroke()}
 g.fillStyle=css(color,.12);g.beginPath();g.ellipse(0,y-h*.02,rx*.48,ry*.50,0,0,2*PI);g.fill();
 a=g.createLinearGradient(0,y-ry,0,y);a.addColorStop(0,'#150a24b0');a.addColorStop(1,'#150a2400');g.fillStyle=a;g.fillRect(-w,-h,2*w,h);g.restore();
 g.strokeStyle=css(color,.22);g.lineWidth=h*.035;g.beginPath();g.ellipse(0,y,rx,ry,0,0,2*PI);g.stroke();g.restore();
 // The lights lie on the same side of both eyes.
 g.fillStyle='#fff';g.beginPath();g.ellipse(-rx*.38,y-ry*.42,rx*.34,ry*.27,-.35,0,2*PI);g.fill();g.beginPath();g.ellipse(rx*.42,y+ry*.34,rx*.17,ry*.13,0,0,2*PI);g.fill();g.globalAlpha=.8;g.beginPath();g.ellipse(-rx*.5,y+ry*.02,rx*.09,ry*.07,0,0,2*PI);g.fill();g.globalAlpha=1;
 // Lashes: a thick line above that ends in a wing, a fine one below.
 const ink='#3a1b33';g.fillStyle=ink;g.beginPath();g.moveTo(-w*.62*s,h*.02);g.bezierCurveTo(-w*.60*s,-h*.48,-w*.24*s,-h*.66,w*.07*s,-h*.655);g.bezierCurveTo(w*.46*s,-h*.64,w*.68*s,-h*.40,w*.74*s,-h*.16);
 if(girl)g.lineTo(w*.98*s,-h*.34);g.lineTo(w*(girl?.84:.74)*s,-h*.02);g.lineTo(w*.64*s,h*.10);g.bezierCurveTo(w*.60*s,-h*.26,w*.40*s,-h*.49,w*.06*s,-h*.505);g.bezierCurveTo(-w*.24*s,-h*.51,-w*.50*s,-h*.40,-w*.62*s,h*.02);g.closePath();g.fill();
 if(girl)for(const [x,y0,dx,dy] of [[.66,-.38,.22,-.17],[.48,-.53,.15,-.17]]){g.beginPath();g.moveTo(w*(x-.09)*s,h*(y0-.03));g.quadraticCurveTo(w*(x+dx*.5)*s,h*(y0+dy*.3),w*(x+dx)*s,h*(y0+dy));g.quadraticCurveTo(w*(x+dx*.6)*s,h*(y0+dy*.1),w*(x+.07)*s,h*(y0+.06));g.fill()}
 g.strokeStyle='#7a4450';g.lineCap='round';g.lineWidth=h*.03;g.beginPath();g.moveTo(w*.50*s,h*.33);g.quadraticCurveTo(w*.26*s,h*.53,-w*.16*s,h*.53);g.stroke();
 if(!sharp){g.globalAlpha=.55;g.lineWidth=h*.026;g.beginPath();g.moveTo(-w*.40*s,-h*.70);g.quadraticCurveTo(w*.12*s,-h*.90,w*.60*s,-h*.62);g.stroke()}
 g.restore()
}

const W=1024,H=512,span=.34,foot=-.235,peak=.165,across=x=>(x/span+1)*W/2,down=y=>(peak-y)/(peak-foot)*H,wide=W/2/span;
// What is usual: the eyes are open and both look at us.
export const plainEyes=who=>who.eyesKind!==3&&![2,4,6,14,15,17,18].includes(who.expression);

export function fineHead(kit,who){
 const {geo,mesh}=kit,{top,skin}=who;return mesh(top,geo('fine-head',head),skin,0,0,0)
}
// Cheeks, brows and the small smile lie on the skin. The eyes lie over them on a sheet of their own, which blinks.
export function fineFace(kit,who){
 const {geo,tex,cached,materials,mesh}=kit,{top,lids,eyesKind,iris,hero,expression,brow,blush,color,mouth,lip}=who;
 const paint=(key,draw)=>{const t=tex('face:'+key,W,H,(g,w,h)=>{g.clearRect(0,0,w,h);draw(g)});return cached(materials,t.uuid+'face',()=>new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))};
 const small=plainEyes(who),hair=new T.Color(color),ink=css(hair.lerp(new T.Color(0x4a2436),.55).getHex());
 const smile=!mouth&&!expression&&!lip,tilt=expression===13?.5:expression===12?-.45:[-.10,0,.36,-.36][brow]||0;
 const skinSheet=mesh(top,geo('fine-cheeks',()=>sheet(span,foot,peak,.0035)),paint(['skin',ink,tilt,blush,smile,hero].join(),g=>{
  for(const s of [-1,1]){
   const x=across(s*.243),y=down(-.128);
   if(blush<2){const a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,blush===1?'#ff9a5caa':'#ff7f8fa8');a.addColorStop(.55,blush===1?'#ff9a5c55':'#ff7f8f50');a.addColorStop(1,'#ff7f8f00');g.save();g.translate(x,y);g.scale(118,66);g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();g.strokeStyle='#fff3ea90';g.lineWidth=7;g.lineCap='round';for(const d of [-1,1]){g.beginPath();g.moveTo(x+d*16+7,y-15);g.lineTo(x+d*16-7,y+11);g.stroke()}}
   g.save();g.translate(across(s*.158),down(.103));g.rotate(-s*tilt);g.fillStyle=ink;g.beginPath();g.moveTo(-s*78,9);g.quadraticCurveTo(-s*10,-30,s*84,-2);g.quadraticCurveTo(-s*4,-8,-s*78,9);g.closePath();g.lineJoin='round';g.lineWidth=hero?13:8;g.strokeStyle=ink;g.stroke();g.fill();g.restore()
  }
  if(smile){const y=down(-.172);g.strokeStyle='#8c3540';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(W/2-47,y-8);g.quadraticCurveTo(W/2,y+33,W/2+47,y-8);g.stroke();g.fillStyle='#ff9aa055';g.beginPath();g.ellipse(W/2,y+33,20,7,0,0,2*PI);g.fill()}
 }),0,0,0);skinSheet.renderOrder=1;
 if(!small)return smile;
 const h=[.215,.222,.168,.2,.118,.246][eyesKind]||.215;
 const look=mesh(lids,geo('fine-eyes',()=>sheet(span,foot,peak,.007,-.044)),paint(['eyes',h,iris,hero].join(),g=>{for(const s of [-1,1]){g.save();g.translate(across(s*.162),down(-.045));eye(g,s,h*wide,iris?eyes[iris]:0x8a4a32,hero===0||hero===2,eyesKind===4);g.restore()}}),0,0,0);
 look.renderOrder=2;return smile
}
