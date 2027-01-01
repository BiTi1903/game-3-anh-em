import {items} from './nest-data.js?v=0d1ad2426ba9';
import {groundAt,storey} from './nest-rules.js?v=0d1ad2426ba9';
import {lampOf} from './nest-build.js?v=0d1ad2426ba9';
// Night, mist, rain and snow for the renderer without a graphics chip. The dark goes on
// the picture itself, which costs far less than one more layer of the page, and lamps
// clear pools in it. Mist and what falls are sheets over the picture. Nothing falls into
// a room whose roof is off, and print() lays all of it over a photo.
const tau=Math.PI*2,band=4,tall=2.6,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// Which way a sheet of flakes hangs, as in nest.css: the second one is for a storm.
const second=[70,90,.8];

// Rectangles that cover the cells of a room, so that a bent room keeps its bend.
export function blocks(cells){
 const left=new Set(cells.map(([x,z])=>x+','+z)),out=[];
 for(const [x,z] of [...cells].sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
  if(!left.has(x+','+z))continue;
  let w=1,d=1;while(left.has(x+w+','+z))w++;
  const row=n=>{for(let i=0;i<w;i++)if(!left.has(x+i+','+(z+n)))return false;return true};
  while(row(d))d++;
  for(let j=0;j<d;j++)for(let i=0;i<w;i++)left.delete(x+i+','+(z+j));
  out.push({x,z,w,d})
 }
 return out
}
// What is left of a picture of w by h outside of the shapes, each given by its corners:
// a path of low bands, because a path cannot subtract shapes that overlap.
export function around(shapes,w,h){
 if(!shapes.length)return '';
 let path='',from=0,last='';
 const close=(key,to)=>{if(last)for(const span of last.split(' ')){const [a,b]=span.split(',');path+='M'+a+' '+from+'H'+b+'V'+to+'H'+a+'Z'}last=key;from=to};
 for(let y=0;y<h;y+=band){
  const gone=[],at=y+band/2;
  for(const p of shapes){
   let a=1e9,b=-1e9;
   for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const [x0,y0]=p[i],[x1,y1]=p[j];if(y0>at===y1>at)continue;const x=x0+(x1-x0)*(at-y0)/(y1-y0);if(x<a)a=x;if(x>b)b=x}
   if(b>0&&a<w)gone.push([Math.round(a),Math.round(b)])
  }
  gone.sort((p,q)=>p[0]-q[0]);let x=0;const keep=[];
  for(const [a,b] of gone){if(a>x)keep.push(x+','+a);x=Math.max(x,b)}
  if(x<w)keep.push(x+','+w);
  const key=keep.join(' ');if(key!==last)close(key,y)
 }
 close('',h);return path||'M0 0Z'
}

// rooms(): what lies open to the sky, by floor. lit(): the lamps that burn in sight.
// sheltered(): is the camera itself in a room?
// Does the home stand between the camera, whose matrix is `m`, and a lamp behind it?
export function hides(b,m,q){
 let from=0,to=1;
 for(const [eye,at,low,high] of [[m[12],q.x,b.x1,b.x2],[m[13],q.y,0,b.y2],[m[14],q.z,b.z1,b.z2]]){
  const way=at-eye;if(Math.abs(way)<1e-6){if(eye<low||eye>high)return false;continue}
  const u=(low-eye)/way,v=(high-eye)/way;from=Math.max(from,Math.min(u,v));to=Math.min(to,Math.max(u,v));if(from>to)return false
 }
 return true
}
// roofed(): the box that the walls of the home fill, while its roof is on.
export function veil({canvas,camera,rnd,home,rooms,lit,sheltered,isDark,roofed=()=>null}){
 const sheet=document.createElement('div'),tile=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c};
 sheet.className='nsAir';sheet.setAttribute('aria-hidden','true');sheet.innerHTML='<b><i></i><i></i></b>';canvas.after(sheet);
 const board=document.createElement('canvas'),pen=board.getContext('2d'),fall=sheet.lastChild,tiles={
  rain:tile(160,240,g=>{g.strokeStyle='#e6f2fb99';g.lineWidth=1.4;for(let i=0;i<20;i++){const x=rnd()*156,y=rnd()*210;g.beginPath();g.moveTo(x+3,y);g.lineTo(x,y+24);g.stroke()}}),
  snow:tile(200,240,g=>{g.fillStyle='#fff';for(let i=0;i<24;i++){g.globalAlpha=.5+.5*rnd();g.beginPath();g.arc(6+rnd()*188,6+rnd()*228,1.2+rnd()*2.2,0,tau);g.fill()}})
 };
 for(const [k,c] of Object.entries(tiles))sheet.style.setProperty('--'+k,'url('+c.toDataURL()+')');
 let sky={night:0,storm:0,fog:0},kind='',hard=false,light=1,key='',path='';
 const seen=new Float64Array(32);let stale=true;
 // Kept until something in the home changes: a camera on the move asks for them every time.
 let lamps=null,spans=null,moon=null;
 // One soft round picture for every colour: far cheaper to stretch than a new gradient.
 const dabs=new Map();
 function dab(colour,stops){
  const id=colour+stops;let c=dabs.get(id);
  if(!c)dabs.set(id,c=tile(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);for(const [at,a] of stops)q.addColorStop(at,'rgb('+colour+'/'+a+')');g.fillStyle=q;g.fillRect(0,0,64,64)}));
  return c
 }
 // Where a point falls on the sheet: [x, y, pixels in a metre], or null behind the eye.
 function spot(x,y,z,w,h){
  const v=camera.matrixWorldInverse.elements,p=camera.projectionMatrix.elements,X=v[0]*x+v[4]*y+v[8]*z+v[12],Y=v[1]*x+v[5]*y+v[9]*z+v[13],Z=v[2]*x+v[6]*y+v[10]*z+v[14];
  if(Z>-.4)return null;
  return [(1-(p[0]*X+p[8]*Z)/Z)*w/2,(1+(p[5]*Y+p[9]*Z)/Z)*h/2,-p[5]*h/2/Z]
 }
 // The dark over the picture, with a pool of light below every lamp that burns.
 function night(g,w,h){
  const much=clamp(((isDark()?.5:.42)*sky.night+sky.storm*.16)*light);g.clearRect(0,0,w,h);if(much<.01)return;
  const all=g.createLinearGradient(0,0,0,h);all.addColorStop(0,'rgb(20 30 74/'+much+')');all.addColorStop(1,'rgb(28 40 92/'+much+')');g.fillStyle=all;g.fillRect(0,0,w,h);
  if(sky.night<.1)return;
  const flat=clamp(Math.abs(camera.matrixWorld.elements[9]),.3,1),pools=[];
  if(!lamps)moon=roofed();
  lamps??=lit(!!moon).map(it=>{const q=lampOf(it),y=groundAt(home(),it.f,it.x,it.z)+(it.y||0);return {x:q.x,z:q.z,y,reach:q.reach*.8,top:[it.x,y+(items[it.id]?.h||1)*(it.s||100)/100*.8,it.z],colour:q.color.map(c=>Math.round(255*clamp(c))).join(' ')}});
  for(const q of lamps){
   if(moon&&hides(moon,camera.matrixWorld.elements,q))continue;
   const a=spot(q.x,q.y,q.z,w,h);if(!a)continue;
   const r=Math.min(q.reach*a[2],h);if(a[0]<-r||a[0]>w+r||a[1]<-r||a[1]>h+r)continue;
   pools.push([a,spot(...q.top,w,h),r,q.colour])
  }
  const lay=(c,x,y,r,k)=>g.drawImage(c,x-r,y-r*k,r*2,r*2*k),gone=dab('0 0 0',[[0,.95],[.4,.62],[1,0]]),bulb=dab('255 236 190',[[0,.5],[1,0]]);
  g.globalAlpha=clamp(sky.night);g.globalCompositeOperation='destination-out';
  // The moon rests on a home with its roof on, which stands out from a sky as dark as its tiles.
  const mid=moon&&spot((moon.x1+moon.x2)/2,moon.y2*.55,(moon.z1+moon.z2)/2,w,h);
  if(mid)lay(dab('0 0 0',[[0,.42],[.55,.36],[1,0]]),mid[0],mid[1],(Math.hypot(moon.x2-moon.x1,moon.z2-moon.z1)+moon.y2)*.5*mid[2],1);
  for(const [a,,r] of pools)lay(gone,a[0],a[1],r,flat);
  g.globalCompositeOperation='source-over';
  for(const [a,b,r,c] of pools){lay(dab(c,[[0,.2],[1,0]]),a[0],a[1],r*.8,flat);if(b)lay(bulb,b[0],b[1],Math.max(2,.5*b[2]),1)}
  g.globalAlpha=1
 }
 function mask(w,h){
  if(!kind)return '';if(sheltered())return 'M0 0Z';
  const shapes=[];
  const cut=(q,y)=>{
   const p=[];for(const Y of [y,y+tall])for(const X of [q.x,q.x+q.w])for(const Z of [q.z,q.z+q.d]){const at=spot(X,Y,Z,w,h);if(at)p.push(at)}
   if(p.length===8)shapes.push(p);
   // It reaches behind the eye: take it cell by cell.
   else if(p.length&&q.w*q.d>1)for(let i=0;i<q.w;i++)for(let j=0;j<q.d;j++)cut({x:q.x+i,z:q.z+j,w:1,d:1},y)
  };
  spans??=rooms().flatMap(({f,cells})=>blocks(cells).map(q=>[q,f*storey]));for(const q of spans)cut(...q);
  return around(shapes,w,h)
 }
 return {
  // Something in the home has changed.
  stir(){stale=true;lamps=spans=null},
  set(now,flash){
   sky=now;kind=now.rain>.05?'rain':now.snow>.2?'snow':'';hard=now.rain>.8||now.snow>.8;stale=true;
   sheet.style.setProperty('--mist',(now.fog*.5).toFixed(2));sheet.style.setProperty('--lit',flash.toFixed(2));sheet.dataset.fall=kind;sheet.dataset.hard=hard?'1':''
  },
  // On every new picture g of w by h. far: the camera is out watching animals, which are made of
  // light, so the night over them is thinner.
  shade(g,dt,far){
   const to=far?.5:1;if(light!==to){light+=(to-light)*Math.min(1,dt*3);if(Math.abs(to-light)<.02)light=to;stale=true}
   const a=camera.matrixWorldInverse.elements,b=camera.projectionMatrix.elements;
   for(let i=0;i<16;i++){if(seen[i]!==a[i]){seen[i]=a[i];stale=true}if(seen[i+16]!==b[i]){seen[i+16]=b[i];stale=true}}
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;
   if(stale||key!==w+','+h){
    stale=false;key=w+','+h;
   const W=Math.ceil(w/5),H=Math.ceil(h/5);if(board.width!==W||board.height!==H){board.width=W;board.height=H}
   night(pen,W,H);const next=mask(w,h);if(next!==path){path=next;fall.style.clipPath=path?'path("'+path+'")':''}
   }
   if(sky.night||sky.storm)g.drawImage(board,0,0,canvas.width,canvas.height)
  },
  // The same over a photo that is k times as large as the canvas on the page.
  print(g,w,h){
   const cw=canvas.clientWidth,ch=canvas.clientHeight,k=w/cw,dark=tile(Math.ceil(w/2),Math.ceil(h/2),()=>{});night(dark.getContext('2d'),dark.width,dark.height);g.imageSmoothingEnabled=true;g.drawImage(dark,0,0,w,h);
   if(sky.fog>.01){const c=g.createLinearGradient(0,0,0,h);c.addColorStop(0,'rgb(226 233 238/'+sky.fog*.55+')');c.addColorStop(1,'rgb(226 233 238/'+sky.fog*.3+')');g.fillStyle=c;g.fillRect(0,0,w,h)}
   if(!kind)return;
   g.save();g.scale(k,k);const cut=mask(cw,ch);if(cut)g.clip(new Path2D(cut));g.fillStyle=g.createPattern(tiles[kind],'repeat');g.fillRect(0,0,cw,ch);
   if(hard){const [x,y,alpha]=second;g.globalAlpha=alpha;g.translate(x,y);g.fillRect(-x,-y,cw,ch)}g.restore()
  },
  end(){sheet.remove()}
 }
}
