// Colours, gradients, pictures and shadows on boxes, in the words of the brush.
import {len,parts,pack,mul,matrix} from './values.js';
import {bits} from './ink.js';

const clear=c=>c>>>24===0;
export const pictures={get:()=>null};   // the page says which files are here: {id,w,h} or {words,w,h}
export const round=(o,x,y,w,h,r)=>{o.need(12);o.num(x,y,w,h,...r);return o;};
// Corner sizes of a box: never more than the sides can hold.
export function corners(s,w,h){
  if(!s.rtl&&!s.rtr&&!s.rbr&&!s.rbl)return null;
  const one=v=>typeof v==='object'&&Array.isArray(v)?[len(v[0],w),len(v[1],h)]:[len(v,w),len(v,h)],r=[...one(s.rtl),...one(s.rtr),...one(s.rbr),...one(s.rbl)].map(v=>Math.max(0,v||0));
  const k=Math.min(1,w/(r[0]+r[2]||1),w/(r[4]+r[6]||1),h/(r[1]+r[7]||1),h/(r[3]+r[5]||1));if(k<1)for(let i=0;i<8;i++)r[i]*=k;
  return r.some(v=>v>0)?r:null;
}
export const shrink=(r,t,rt,b,l)=>r&&[r[0]-l,r[1]-t,r[2]-rt,r[3]-t,r[4]-rt,r[5]-b,r[6]-l,r[7]-b].map((v,i,a)=>a[i]<=0||a[i^1]<=0?0:v);
export const none=[0,0,0,0,0,0,0,0];

// Stops of a gradient with a place for each, as part of its length.
function stops(g,size){
  const l=g.stops.map(s=>({...s,at:s.at===null||s.at===undefined?null:s.hint!==undefined?0:len(s.at,size)/(typeof s.at==='object'&&!size?1:size||1)}));
  for(const s of l)if(s.hint!==undefined)s.at=len(s.hint,size)/(size||1);
  if(!l.length)return [];if(l[0].at===null)l[0].at=0;if(l.at(-1).at===null)l.at(-1).at=Math.max(1,...l.filter(x=>x.at!==null).map(x=>x.at));
  let most=-Infinity;for(const s of l)if(s.at!==null){s.at=Math.max(s.at,most);most=s.at;}
  for(let i=1;i<l.length;i++)if(l[i].at===null){let j=i;while(l[j].at===null)j++;const a=l[i-1].at,d=(l[j].at-a)/(j-i+1);for(let k=i;k<j;k++)l[k].at=a+d*(k-i+1);}
  // a hint bends the change between its neighbours
  const out=[];for(let i=0;i<l.length;i++){const s=l[i];if(s.hint===undefined){out.push(s);continue;}const a=l[i-1],b=l[i+1];if(!a||!b)continue;const h=(s.at-a.at)/((b.at-a.at)||1),p=parts(a.c),q=parts(b.c);for(let k=1;k<9;k++){const x=k/9,t=h<=0?1:h>=1?0:x**(Math.log(.5)/Math.log(h)),al=p[3]+(q[3]-p[3])*t,m=n=>al?(p[n]*p[3]*(1-t)+q[n]*q[3]*t)/al:0;out.push({c:pack(m(0),m(1),m(2),al),at:a.at+(b.at-a.at)*x});}}
  return out;
}
// A mask that only fades towards an edge, for things that move under it: where along x or y, and how much shows there.
export function edgeFade(s,w,h){
  const g=s.maskImage?.length===1&&s.maskImage[0];if(!g||g.t!=='linear'||g.corner||g.again)return null;const a=((g.angle%360)+360)%360;if(a%90)return null;
  const side=a%180===90,back=a===270||a===0,L=side?w:h,l=stops(g,L).map(q=>[(back?1-q.at:q.at)*L,(q.c>>>24)/255]);if(back)l.reverse();if(!l.length)return null;
  while(l.length<4)l.push(l.at(-1).slice());return {side,l:l.slice(0,4)};
}
const lay=(o,l,scale=1,shift=0)=>{o.ints(l.length);for(const s of l)o.ints(s.c|0,bits(s.at*scale+shift));};
// Sets the ink (slot 0 fill, 1 line) to a gradient that spans a box at x,y.
export function gradient(o,slot,g,x,y,w,h){
  o.need(40+g.stops.length*20);
  if(g.t==='linear'){
    let a=g.angle;if(g.corner){const [cx,cy]=g.corner;a=Math.atan2(cy*w*1,0)&&0;const k=Math.atan2(h*Math.abs(cx),w*Math.abs(cy))*180/Math.PI;a=cx>0?(cy<0?k:180-k):(cy<0?360-k:180+k);}
    const R=a*Math.PI/180,sx=Math.sin(R),sy=-Math.cos(R),L=Math.abs(w*sx)+Math.abs(h*sy),mx=x+w/2,my=y+h/2,l=stops(g,L);
    let [p,q]=[0,1];if(g.again&&l.length>1){p=l[0].at;q=l.at(-1).at;}const span=q-p||1;
    const X=t=>mx+sx*L*(t-.5),Y=t=>my+sy*L*(t-.5);
    o.ints(31,slot,0,g.again?1:0,0);o.num(X(p),Y(p),X(q),Y(q),0,0);o.ints(0);lay(o,g.again?l.map(s=>({...s,at:(s.at-p)/span})):l);return;
  }
  const cx=x+len(g.pos[0],w),cy=y+len(g.pos[1],h);
  if(g.t==='radial'){
    let rx,ry;const L=cx-x,R=x+w-cx,T=cy-y,B=y+h-cy,dx=[Math.abs(L),Math.abs(R)],dy=[Math.abs(T),Math.abs(B)];
    if(Array.isArray(g.size)){rx=len(g.size[0],w);ry=g.size.length>1?len(g.size[1],h):rx;}
    else{
      const near=g.size.startsWith('closest'),mm=near?Math.min:Math.max;
      if(g.size.endsWith('side')){rx=mm(...dx);ry=mm(...dy);if(g.circle)rx=ry=mm(rx,ry);}
      else if(g.circle){const c=[Math.hypot(dx[0],dy[0]),Math.hypot(dx[1],dy[0]),Math.hypot(dx[0],dy[1]),Math.hypot(dx[1],dy[1])];rx=ry=mm(...c);}
      else{const sx=mm(...dx),sy=mm(...dy);rx=sx*Math.SQRT2;ry=sy*Math.SQRT2;}
    }
    rx=Math.max(rx,.001);ry=Math.max(ry,.001);const l=stops(g,rx);let p=0,q=1;if(g.again&&l.length>1){p=l[0].at;q=l.at(-1).at;}else q=Math.max(1e-4,l.at(-1)?.at??1);const span=q-p||1;
    o.ints(31,slot,1,g.again?1:0,0);o.num(cx,cy,rx*p,cx,cy,rx*q);
    if(Math.abs(rx-ry)>1e-4){const k=ry/rx;o.ints(1);o.num(1,0,0,k,0,cy-cy*k);}else o.ints(0);
    lay(o,l.map(s=>({...s,at:(s.at-p)/span})));return;
  }
  const l=stops(g,1),last=g.again&&l.length?l.at(-1).at:1;
  o.ints(31,slot,2,g.again?1:0,0);o.num(cx,cy,360*last,(g.from||0)-90,0,0);o.ints(0);lay(o,l.map(s=>({...s,at:s.at/last})));
}

// Draws a loaded picture into a place; a part of it when `from` is given (x,y,w,h in its own dots).
export function picture(o,p,x,y,w,h,from){
  if(!p||!(w>0)&&!(w<0)||!h)return;
  if(p.words){const f=from||[0,0,p.w,p.h],sx=w/f[2],sy=h/f[3];o.ints(3);if(from){o.op(23,x,y,w,h);}o.op(6,sx,0,0,sy,x-f[0]*sx,y-f[1]*sy);o.add(p.words);o.ints(4);return;}
  const f=from||[0,0,p.w,p.h];o.ints(60,0,p.id);o.num(f[0],f[1],f[2],f[3],x,y,w,h);
}
const at=(l,i)=>l?l[i%l.length]:null;
// One layer of a background or a mask. area: where places are counted from; paint: what is covered.
function layer(o,im,k,s,pre,area,paint,r,snap){
  const [ax,ay,aw,ah]=area;let w,h;const size=at(s[pre+'Size'],k),rep=at(s[pre+'Repeat'],k)||['repeat','repeat'];let pic=null;
  if(im.t==='url'){pic=pictures.get(im.url);if(!pic||!pic.w)return;}
  const nw=pic?pic.w/(pic.dense||1):null,nh=pic?pic.h/(pic.dense||1):null;
  if(size==='cover'||size==='contain'){if(pic){const c=size==='cover'?Math.max(aw/nw,ah/nh):Math.min(aw/nw,ah/nh);w=nw*c;h=nh*c;}else{w=aw;h=ah;}}
  else{const a=size?size[0]:'auto',b=size?size[1]:'auto';w=a==='auto'?null:len(a,aw);h=b==='auto'?null:len(b,ah);if(pic){if(w===null&&h===null){w=nw;h=nh;}else if(w===null)w=h*nw/nh;else if(h===null)h=w*nh/nw;}else{w??=aw;h??=ah;}}
  if(!(w>0)||!(h>0))return;
  if(rep[0]==='round')w=aw/Math.max(1,Math.round(aw/w));if(rep[1]==='round')h=ah/Math.max(1,Math.round(ah/h));
  const px=at(s[pre+'X'],k)??0,py=at(s[pre+'Y'],k)??0,off=(v,room)=>typeof v==='number'?v:len(v,room);
  let x=ax+off(px,aw-w),y=ay+off(py,ah-h);const [bx,by,bw,bh]=paint;
  const rx=rep[0]!=='no-repeat',ry=rep[1]!=='no-repeat';
  // one tile that covers everything needs no cutting
  const whole=x<=bx+.01&&y<=by+.01&&x+w>=bx+bw-.01&&y+h>=by+bh-.01;
  if(whole){
    if(pic){if(pic.words||r){o.ints(3);r?round(o.ints(24),bx,by,bw,bh,r).ints(0):o.op(23,bx,by,bw,bh);picture(o,pic,x,y,w,h);o.ints(4);}else picture(o,pic,bx,by,bw,bh,[(bx-x)*pic.w/w,(by-y)*pic.h/h,bw*pic.w/w,bh*pic.h/h]);}
    else{gradient(o,0,im,x,y,w,h);r?round(o.ints(74),bx,by,bw,bh,r):o.op(62,bx,by,bw,bh);}
    return;
  }
  o.ints(3);r?round(o.ints(24),bx,by,bw,bh,r).ints(0):o.op(23,bx,by,bw,bh);
  const x0=rx?x-Math.ceil((x-bx)/w)*w:x,y0=ry?y-Math.ceil((y-by)/h)*h:y,x1=rx?bx+bw:x0+w-.001,y1=ry?by+bh:y0+h-.001;
  if((rx||ry)&&pic&&!pic.words&&(x1-x0)/w*((y1-y0)/h)>6){o.ints(32,0,0,pic.id,rx?1:3,ry?1:3);o.num(w/pic.w,0,0,h/pic.h,x,y);o.op(62,rx?bx:x,ry?by:y,rx?bw:w,ry?bh:h);}
  else{let n=0;for(let yy=y0;yy<y1&&n<4000;yy+=h)for(let xx=x0;xx<x1&&n<4000;xx+=w){n++;if(xx+w<bx||yy+h<by)continue;if(pic)picture(o,pic,xx,yy,w,h);else{gradient(o,0,im,xx,yy,w,h);o.op(62,xx,yy,w,h);}}}
  o.ints(4);
}
const BLENDS={normal:3,multiply:24,screen:14,overlay:15,darken:16,lighten:17,'color-dodge':18,'color-burn':19,'hard-light':20,'soft-light':21,difference:22,exclusion:23,hue:25,saturation:26,color:27,luminosity:28,'plus-lighter':12};
export const blendOf=n=>BLENDS[n]??3;
export function background(o,s,g,textPass){
  // g: box edges after snapping {x,y,w,h, bt,br,bb,bl, pt,pr,pb,pl, r}
  const box=n=>n==='content-box'?[g.x+g.bl+g.pl,g.y+g.bt+g.pt,g.w-g.bl-g.br-g.pl-g.pr,g.h-g.bt-g.bb-g.pt-g.pb]:n==='padding-box'?[g.x+g.bl,g.y+g.bt,g.w-g.bl-g.br,g.h-g.bt-g.bb]:[g.x,g.y,g.w,g.h];
  const rad=n=>n==='content-box'?shrink(g.r,g.bt+g.pt,g.br+g.pr,g.bb+g.pb,g.bl+g.pl):n==='padding-box'?shrink(g.r,g.bt,g.br,g.bb,g.bl):g.r;
  const n=s.bgImage?s.bgImage.length:1,clip=k=>{const c=at(s.bgClip,k)||'border-box';return c==='text'?'border-box':c;};
  // Under a solid rounded edge the colour stops half way below it, or it would shine through along the outside.
  const tuck=g.r&&g.bt>0&&g.br>0&&g.bb>0&&g.bl>0&&[s.btc,s.brc,s.bbc,s.blc].every(c=>c>>>24===255)&&[s.bts,s.brs,s.bbs,s.bls].every(l=>l==='solid');
  if(!clear(s.bg)&&s.bg){const c=clip(n-1);let [x,y,w,h]=box(c),r=rad(c);if(tuck&&c==='border-box'){const t=g.bt/2,q=g.br/2,b=g.bb/2,l=g.bl/2;x+=l;y+=t;w-=l+q;h-=t+b;r=shrink(g.r,t,q,b,l);}if(w>0&&h>0){o.ints(30,0,s.bg|0);r?round(o.ints(74),x,y,w,h,r):o.op(62,x,y,w,h);}}
  if(s.bgImage)for(let k=n-1;k>=0;k--){const im=s.bgImage[k];if(!im)continue;const c=clip(k),p=box(c);if(p[2]<=0||p[3]<=0)continue;const b=at(s.bgBlend,k);if(b&&b!=='normal')o.ints(37,blendOf(b));layer(o,im,k,s,'bg',box(at(s.bgOrigin,k)||'padding-box'),p,rad(c));if(b&&b!=='normal')o.ints(37,3);}
}
export function mask(o,s,g){for(let k=s.maskImage.length-1;k>=0;k--){const im=s.maskImage[k];if(im)layer(o,im,k,s,'mask',[g.x,g.y,g.w,g.h],[g.x,g.y,g.w,g.h],null);}}
export function shadowsOut(o,s,g){for(let k=s.shadow.length-1;k>=0;k--){const q=s.shadow[k];if(q.inset||clear(q.c))continue;round(o.ints(72),g.x,g.y,g.w,g.h,g.r||none).ints(q.c|0);o.num(q.blur,q.x,q.y,q.spread).ints(0);}}
export function shadowsIn(o,s,g){const r=shrink(g.r,g.bt,g.br,g.bb,g.bl)||none;for(let k=s.shadow.length-1;k>=0;k--){const q=s.shadow[k];if(!q.inset||clear(q.c))continue;round(o.ints(72),g.x+g.bl,g.y+g.bt,g.w-g.bl-g.br,g.h-g.bt-g.bb,r).ints(q.c|0);o.num(q.blur,q.x,q.y,q.spread).ints(1);}}
const ring=(o,x,y,w,h,r,x2,y2,w2,h2,r2)=>{o.ints(73);round(o,x,y,w,h,r||none);round(o,x2,y2,Math.max(0,w2),Math.max(0,h2),r2||none);};
export function border(o,s,g){
  const w=[g.bt,g.br,g.bb,g.bl],c=[s.btc,s.brc,s.bbc,s.blc],l=[s.bts,s.brs,s.bbs,s.bls];if(!w.some((v,i)=>v>0&&!clear(c[i])))return;
  const inner=shrink(g.r,...w),edge=()=>ring(o,g.x,g.y,g.w,g.h,g.r,g.x+w[3],g.y+w[0],g.w-w[1]-w[3],g.h-w[0]-w[2],inner),plain=k=>k==='solid'||k==='outset'||k==='inset'||k==='groove'||k==='ridge'||k==='double';
  const on=[0,1,2,3].filter(i=>w[i]>0);
  if(on.length===4&&on.every(i=>c[i]===c[0]&&l[i]===l[0])||on.length&&on.every(i=>c[i]===c[on[0]]&&plain(l[i]))&&!g.r&&on.every(i=>plain(l[i]))){
    const k=on[0];if(plain(l[k])){o.ints(30,0,c[k]|0);edge();return;}
    dashes(o,g,w[k],c[k],l[k],g.r);return;
  }
  // each side on its own, cut where two sides meet
  const X=g.x,Y=g.y,R=g.x+g.w,B=g.y+g.h,x=X+w[3],y=Y+w[0],r=R-w[1],b=B-w[2],cut=[[X,Y,R,Y,r,y,x,y],[R,Y,R,B,r,b,r,y],[R,B,X,B,x,b,r,b],[X,B,X,Y,x,y,x,b]];
  // round corners reach further in than the plain edges do
  const deep=g.r?Math.max(...g.r):0;
  for(const i of on){if(clear(c[i]))continue;o.ints(3);if(on.length>1||g.r){let q=cut[i].slice();if(deep){const mx=X+g.w/2,my=Y+g.h/2,d=Math.min(deep,g.w/2,g.h/2);
        // follow the line from the outer corner through the inner one
        const far=(ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,n=Math.hypot(dx,dy)||1,k=Math.max(1,(d*1.6)/n);return [ax+dx*k,ay+dy*k];};const [a1,a2]=far(q[2],q[3],q[4],q[5]),[b1,b2]=far(q[0],q[1],q[6],q[7]);q=[q[0],q[1],q[2],q[3],a1,a2,b1,b2];}
      o.ints(10);o.op(11,q[0],q[1]);o.op(12,q[2],q[3]);o.op(12,q[4],q[5]);o.op(12,q[6],q[7]);o.ints(18,20,0);}
    if(plain(l[i])){o.ints(30,0,c[i]|0);if(g.r)edge();else o.op(62,...(i===0?[X,Y,g.w,w[0]]:i===1?[r,Y,w[1],g.h]:i===2?[X,b,g.w,w[2]]:[X,Y,w[3],g.h]));}
    else{dashSide(o,i,X,Y,R,B,w,c[i],l[i]);}
    o.ints(4);}
}
const dash=(o,w,style,L)=>{const dot=style==='dotted',on=dot?0:w*(w>2?2:3),n=Math.max(1,Math.round(L/(dot?2*w:on+w*(w>2?1:2)))),step=L/n;o.ints(40);o.num(w);o.ints(dot?1:0,0);o.num(4);if(dot){o.ints(41);o.num(0);o.ints(2);o.num(.001,step-.001);}else{o.ints(41);o.num(0);o.ints(2);o.num(on,Math.max(.01,step-on));}};
function dashes(o,g,w,c,style,r){const x=g.x+w/2,y=g.y+w/2,W=g.w-w,H=g.h-w,q=(r||none).map(v=>Math.max(0,v-w/2));const L=2*(W+H)-(8-2*Math.PI)*((q[0]+q[2]+q[4]+q[6])/4);o.ints(30,1,c|0);dash(o,w,style,L);o.ints(10);round(o.ints(17),x,y,W,H,q);o.ints(22,41);o.num(0);o.ints(0);}
function dashSide(o,i,X,Y,R,B,w,c,style){const h=w[i]/2,p=[[X,Y+h,R,Y+h],[R-h,Y,R-h,B],[X,B-h,R,B-h],[X+h,Y,X+h,B]][i],L=Math.hypot(p[2]-p[0],p[3]-p[1]);o.ints(30,1,c|0);
  const v=w[i],dot=style==='dotted';if(dot){dash(o,v,style,L-v);if(i%2)o.ints(10).op(11,p[0],p[1]+h).op(12,p[2],p[3]-h);else o.ints(10).op(11,p[0]+h,p[1]).op(12,p[2]-h,p[3]);}
  else{const on=v*(v>2?2:3),gap=v*(v>2?1:2),n=Math.max(1,Math.floor((L-on)/(on+gap)+.5)),space=n>0?(L-on*(n+1))/n:gap;o.ints(40);o.num(v);o.ints(0,0);o.num(4);o.ints(41);o.num(0);o.ints(2);o.num(on,Math.max(.01,space));o.ints(10).op(11,p[0],p[1]).op(12,p[2],p[3]);}
  o.ints(22,41);o.num(0);o.ints(0);}
export function outline(o,s,g){const w=s.outlineWidth,d=s.outlineOffset,e=d+w;if(!(w>0)||clear(s.outlineColor))return;const grow=(r,v)=>r&&r.map(q=>q>0?Math.max(0,q+v):0);o.ints(30,0,s.outlineColor|0);ring(o,g.x-e,g.y-e,g.w+2*e,g.h+2*e,grow(g.r,e),g.x-d,g.y-d,g.w+2*d,g.h+2*d,grow(g.r,d));}

// Filters as the brush wants them.
const LUM=[.2126,.7152,.0722];
export function filterWords(o,list){
  o.ints(list.length);
  for(const q of list){
    if(q.f==='blur'){o.ints(0).num(len(q.v,0));continue;}
    if(q.f==='drop-shadow'){o.ints(1).num(q.x,q.y,q.blur).ints(q.c|0);continue;}
    const v=q.v,m=[1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0];const mix=(k)=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++)m[r*5+c]=(1-k)*LUM[c]+(r===c?k:0);};
    if(q.f==='saturate')mix(v);else if(q.f==='grayscale')mix(1-Math.min(1,v));
    else if(q.f==='brightness'){m[0]=m[6]=m[12]=v;}else if(q.f==='contrast'){m[0]=m[6]=m[12]=v;m[4]=m[9]=m[14]=.5-.5*v;}else if(q.f==='opacity')m[18]=v;
    else if(q.f==='invert'){m[0]=m[6]=m[12]=1-2*v;m[4]=m[9]=m[14]=v;}
    else if(q.f==='sepia'){const a=1-Math.min(1,v),S=[.393,.769,.189,.349,.686,.168,.272,.534,.131];for(let r=0;r<3;r++)for(let c=0;c<3;c++)m[r*5+c]=S[r*3+c]*(1-a)+(r===c?a:0);}
    else if(q.f==='hue-rotate'){const R=v*Math.PI/180,c=Math.cos(R),n=Math.sin(R),H=[.213+c*.787-n*.213,.715-c*.715-n*.715,.072-c*.072+n*.928,.213-c*.213+n*.143,.715+c*.285+n*.14,.072-c*.072-n*.283,.213-c*.213-n*.787,.715-c*.715+n*.715,.072+c*.928+n*.072];for(let r=0;r<3;r++)for(let k=0;k<3;k++)m[r*5+k]=H[r*3+k];}
    o.ints(2).num(...m);
  }
}
// How far a filter spreads beyond what it is put on.
export const spreadOf=list=>{let n=0;for(const q of list)n+=q.f==='blur'?len(q.v,0)*3:q.f==='drop-shadow'?q.blur*3+Math.max(Math.abs(q.x),Math.abs(q.y)):0;return n;};
// The outline of a clip-path as a path.
export function shapeWords(o,q,w,h){
  o.ints(10);
  if(q.t==='polygon')q.pts.forEach((p,i)=>o.op(i?12:11,len(p[0],w),len(p[1],h)));
  else if(q.t==='inset'){const a=q.in,t=len(a[0],h),r=len(a[1],w),b=len(a[2],h),l=len(a[3],w),v=q.round,k=v?[v[0],v[1]??v[0],v[2]??v[0],v[3]??v[1]??v[0]].map(x=>len(x,Math.min(w,h))):[0,0,0,0];const W=Math.max(0,w-l-r),H=Math.max(0,h-t-b),m=Math.min(1,W/(k[0]+k[1]||1),H/(k[0]+k[3]||1),W/(k[2]+k[3]||1),H/(k[1]+k[2]||1));round(o.ints(17),l,t,W,H,[k[0],k[0],k[1],k[1],k[2],k[2],k[3],k[3]].map(x=>x*m));}
  else if(q.t==='path'){o.ints(19).text(q.d);}
  else{const cx=len(q.pos[0],w),cy=len(q.pos[1],h),R=v=>v==='farthest-side'?Math.max(cx,w-cx,cy,h-cy):v===undefined||v==='closest-side'?Math.min(cx,w-cx,cy,h-cy):len(v,Math.hypot(w,h)/Math.SQRT2);const rx=q.t==='circle'?R(q.r[0]):len(q.r[0]??w/2,w),ry=q.t==='circle'?rx:len(q.r[1]??q.r[0]??h/2,h);o.op(15,cx,cy,rx,ry,0,0,Math.PI*2);o.ints(0);}
  o.ints(18,20,q.rule==='evenodd'?1:0);
}
export const plainBox=q=>q.t==='inset'&&!q.round;
