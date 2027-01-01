import {shade} from './nest-kit.js?v=1810c8986684';
import {openings,roofs} from './nest-data.js?v=1810c8986684';
import {cell,thick,wallHigh,isDoor} from './nest-rules.js?v=1810c8986684';
import {themeOf} from './nest-ways.js?v=1810c8986684';
import {runs} from './nest-tower-parts.js?v=1810c8986684';
// What makes a plain house look built by hand: boards and rafters at the eaves, ridge
// tiles, a lit window in the gable, dormers and a small roof over every front door, stones
// at the foot of the walls, posts at the corners and flowers below the windows. Only for
// the eye: nothing here can be walked into, so it stays close to the wall. The roofs of
// the grand homes bring their own edge (nest-towers.js) and take only the stones.
const half=thick/2;
// beam: posts and frames, board: the edge of the roof, pale: ridge and sills, stone: the
// foot, ink: the one accent, leaf and bloom: flower boxes.
const woods={
 wood:{beam:[0x8a5a33,'wood'],board:[0xc98a4b,'wood'],pale:[0xf6e7cb,'satin'],stone:0xb9b0b4,ink:[0x11675f,'satin'],leaf:0x6fae55,bloom:[0xff8f6e,0xfff1c4,0xff9fbf]},
 viet:{beam:[0x6f3a26,'wood'],board:[0x9c5230,'wood'],pale:[0xefe0c6,'satin'],stone:0xa89a8c,ink:[0xb7423a,'satin'],leaf:0x5f9f4c,bloom:[0xf26a52,0xffd05e,0xffa3bd]},
 fairy:{beam:[0xd99a8f,'wood'],board:[0xfff1e0,'satin'],pale:[0xfff7ec,'satin'],stone:0xd9cbd6,ink:[0xf08fb0,'satin'],leaf:0x7dbb7c,bloom:[0xff8fbe,0xc7a4ff,0xffffff]},
 modern:{beam:[0x59616c,'satin'],board:[0xe8ecef,'satin'],pale:[0xe8ecef,'satin'],stone:0xb4bac0,ink:[0x39424e,'satin'],leaf:0x4b8f4f,bloom:[0xffffff,0xf7d7e0]},
 royal:{beam:[0xf7f2e6,'satin'],stone:0xe5dcc8,leaf:0x4d9350,bloom:[0xe8415a,0xffffff]},
 crystal:{beam:[0xeaf6ff,'satin'],stone:0xc4d3e2,leaf:0x6fb9a4,bloom:[0x9fe3ff,0xffffff]},
 astral:{beam:[0x4a4f92,'satin'],stone:0x8084b4,leaf:0x3f8f8c,bloom:[0xb9a2ff,0xffe39c]},
 sea:{beam:[0xe8f7f3,'pearl'],stone:0xa9d3cf,leaf:0x4faf98,bloom:[0xff8f86,0xffffff]},
 phoenix:{beam:[0xa83a2b,'satin'],stone:0xcfc0ab,leaf:0x5f9f4c,bloom:[0xff6a3c,0xffcf57]}
};
const gilt=[0xe2b45c,'gilt'],lamp=[0xffcf8a,'glow'],lit=[0xffd2a0,'soft'],iron=[0x3a3350,'metal'];
// The star of the islands has four points.
const star4=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,r=i%2?.17:.5;return [Math.sin(a)*r,Math.cos(a)*r]});
// The homes with towers have a front of their own.
const grand=home=>['sky','fairy','royal','crystal','astral','sea','phoenix'].includes(roofs[home.roof[0]].look);
const star=(k,x,y,z,s,c)=>k.slab(x,y,z,star4,s,s,.035,c,.008);
export function lantern(k,x,y,z,s,cap=iron){
 k.rod(x,y-.1*s,z,x,y,z,.01*s,cap,{s:4});k.lathe(x,y-.17*s,z,[[.13*s,0],[.07*s,.06*s],[0,.09*s]],cap,8);
 k.lathe(x,y-.39*s,z,[[.05*s,0],[.095*s,.04*s],[.1*s,.16*s],[.075*s,.22*s]],lamp,8);k.cyl(x,y-.42*s,z,.055*s,.035*s,cap,{s:8})
}
function flowers(k,x,y,z,w,t,low){
 const n=low?3:5;for(let i=0;i<n;i++){const u=x-w/2+w*(i+.5)/n,h=.02*((i*7)%3);k.ball(u,y+.04+h,z,w/n*.62,.075,.085,shade(t.leaf,(i%3-1)*.09),7)}
 for(let i=0;i<(low?4:7);i++){const u=x-w/2+w*(i+.5)/(low?4:7);k.ball(u,y+.1+.03*((i*5)%3),z+.045*((i%2)*2-1)+.02,.036,.03,.036,t.bloom[i%t.bloom.length],6)}
}
// One small gabled roof that faces the front: two slopes in the tiles of the house (or in
// boards), its edges, a star where they meet. x: its middle, y: its eaves, z: its front.
function hood(k,t,{x,y,z,a,up,back,tiles,low}){
 const s=Math.atan(up/a),long=Math.hypot(a,up);
 for(const q of [-1,1]){
  if(tiles)tiles([x+q*a,y,z],[x,y+up,z],[x,y+up,z-back],[x+q*a,y,z-back],q);
  else k.at(x+q*a/2,y+up/2,z-back/2,{rz:-q*s},()=>k.box(0,-.03,0,long+.04,.06,back,t.board,.014));
  k.at(x+q*a/2,y+up/2,z,{rz:-q*s},()=>{k.box(0,-.15,.0,long+.05,.15,.06,t.board,.016);k.box(0,-.005,.005,long+.07,.035,.1,t.pale,.01)});
  if(!low)k.ball(x+q*(a+.01),y-.08,z+.01,.055,.055,.055,t.ink,8)
 }
 k.rod(x,y+up+.015,z-back,x,y+up+.015,z+.05,.055,t.pale,{s:7});star(k,x,y+up-.13,z+.035,.24,[0xffdf9e,'soft'])
}
// ---- The roof ----------------------------------------------------------------------
export function dressRoof({k,home,f,level,form,cells,rects,rim,H,X,Z,Q,over,low,tiles,lid}){
 const t=woods[themeOf(home)],has=new Set(cells.map(([x,z])=>cell(x,z))),at=(x,z)=>H(Math.round((x-X)*Q),Math.round((z-Z)*Q)),open=(x,z)=>{const c=[Math.floor(x),Math.floor(z)];return !has.has(cell(...c))&&!lid(...c)};
 // The edge of the roof.
 for(const {dx,dz,at:p,u1,u2,y1,y2,g} of runs(rim)){
  const mid=(u1+u2)/2,y=(y1+y2)/2,long=Math.hypot(u2-u1,y2-y1),tilt=Math.atan(g)*(dx?-1:1),x=dx?p+dx*.02:mid,z=dx?mid:p+dz*.02;
  k.at(x,y,z,{ry:dx?Math.PI/2:0,rz:tilt},()=>{k.box(0,-.19,0,long+.05,.18,.07,t.board,.016);k.box(0,-.03,0,long+.07,.05,.13,t.pale,.014)});
  // Rafters look out from below.
  if(!g&&!low&&u2-u1>.9)for(let u=u1+.3;u<u2-.15;u+=.55)k.box(dx?p-dx*.13:u,y-.2,dx?u:p-dz*.13,dx?.26:.075,.085,dx?.075:.26,t.beam,.012)
 }
 const ridge=(pts,r)=>{ // only where the roof has an edge there, not across a slope
  let line=[];const flush=()=>{if(line.length>1)k.tube(line,r,t.pale,{steps:Math.max(2,line.length*(form==='curve'?2:1)),s:low?5:7});line=[]};
  for(const [x,z] of pts){const y=at(x,z),c=at(x+.5,z)+at(x-.5,z),d=at(x,z+.5)+at(x,z-.5),e=at(x+.5,z+.5)+at(x-.5,z-.5),q=at(x+.5,z-.5)+at(x-.5,z+.5);if(Math.min(c,d,e,q)<y*2-.12&&Math.max(c,d,e,q)<y*2+.06)line.push([x,y+.03,z]);else flush()}flush()
 };
 const walk=(x1,z1,x2,z2)=>{const n=Math.max(1,Math.round(Math.max(Math.abs(x2-x1),Math.abs(z2-z1))*2));return Array.from({length:n+1},(_,i)=>[x1+(x2-x1)*i/n,z1+(z2-z1)*i/n])};
 const main=rects.filter((r,i)=>!i||Math.min(r.w,r.d)>=2).slice(0,5);
 for(const r of main){
  const alongX=r.w>=r.d,cx=r.x+r.w/2,cz=r.z+r.d/2,hw=(alongX?r.d:r.w)/2,y=at(cx,cz);
  if(form==='gable'){
   const ends=alongX?[[r.x,cz,-1,0],[r.x+r.w,cz,1,0]]:[[cx,r.z,0,-1],[cx,r.z+r.d,0,1]],out=.27;
   const [a,b]=ends.map(([x,z,dx,dz])=>{const free=open(x+(dx>0?.5:-.5)*Math.abs(dx),z+(dz>0?.5:-.5)*Math.abs(dz));return {x,z,dx,dz,free}}),o=q=>q.free?out:0;
   const p=[a.x+a.dx*o(a),a.z+a.dz*o(a)],q=[b.x+b.dx*o(b),b.z+b.dz*o(b)],long=Math.hypot(q[0]-p[0],q[1]-p[1]);
   // Round ridge tiles, one over the next.
   const n=Math.max(2,Math.round(long/(low?.9:.45)));
   for(let i=0;i<n;i++){const u=i/n,v=(i+1.12)/n;k.rod(p[0]+(q[0]-p[0])*u,y+.02,p[1]+(q[1]-p[1])*u,p[0]+(q[0]-p[0])*Math.min(1,v),y+.02,p[1]+(q[1]-p[1])*Math.min(1,v),.085,t.pale,{top:.105,s:low?5:7})}
   for(const e of [a,b])if(e.free){
    const ex=e.x+e.dx*.3,ez=e.z+e.dz*.3,ry=e.dx?e.dx*Math.PI/2:e.dz<0?Math.PI:0;
    if(t===woods.viet)k.tube([[ex-e.dx*.3,y+.05,ez-e.dz*.3],[ex,y+.1,ez],[ex+e.dx*.16,y+.28,ez+e.dz*.16]],.075,t.pale,{steps:6,s:7,end:.03});else k.ball(ex,y+.05,ez,.13,.13,.13,t.pale,9);
    // The triangle below: a frame of beams and a window with light in it.
    const top=y-.12;if(top<.9)continue;
    k.at(e.x+e.dx*half,0,e.z+e.dz*half,{ry},()=>{
     const r0=Math.min(.44,top*.24),wy=top*.43,bar=(x1,y1,x2,y2,w=.1)=>{const l=Math.hypot(x2-x1,y2-y1);k.at((x1+x2)/2,(y1+y2)/2,.02,{rz:Math.atan2(y2-y1,x2-x1)},()=>k.box(0,-w/2,0,l,w,.07,t.beam,.014))},wide=v=>(top-v)/.72;
     bar(-wide(.04)+.02,.03,wide(.04)-.02,.03,.13);bar(-wide(top*.72),top*.72,wide(top*.72),top*.72);bar(0,top*.72,0,top-.02);
     if(!low)for(const s of [-1,1])bar(s*wide(.1)*.62,.08,s*(r0+.12),top*.68,.085);
     k.dot(0,wy,.03,r0,lit,low?12:20);k.hoop(0,wy,.05,r0,.05,t.pale,{s:low?12:22});k.box(0,wy-r0,.045,.04,r0*2,.03,t.pale,.008);k.box(0,wy-.02,.045,r0*2,.04,.03,t.pale,.008);
     k.box(0,wy-r0-.14,.08,r0*1.9,.1,.16,t.board,.016);flowers(k,0,wy-r0-.04,.09,r0*1.7,t,low)
    });
    star(k,ex+e.dx*.0-(e.dx?0:0),y-.16,ez,.3,[0xffdf9e,'soft'])
   }
  }else if(form!=='dome'&&form!=='onion'){
   const l=(alongX?r.w:r.d)/2-hw,e=over-.05,flat=form==='mansard'?.85:0;
   const A=alongX?[cx-l,cz]:[cx,cz-l],B=alongX?[cx+l,cz]:[cx,cz+l];if(l>.3)ridge(walk(...A,...B),.085);
   for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const end=alongX?(sx<0?A:B):(sz<0?A:B),from=[cx+sx*(r.w/2+e),cz+sz*(r.d/2+e)];ridge(walk(...from,...end),flat?.06:.07)}
  }
 }
 // ---- Dormers on the slope that faces the front, and a roof over the front door -------
 const sink=(x,y0,y1,zf,a)=>{let d=0;while(d<6&&at(x,zf-d)<y1)d+=.25;return d};
 const taken=[];
 if(['gable','hip','steep','curve'].includes(form)&&!f)for(const d of doorsOf(home,f,(x,z)=>has.has(cell(x,z)),open)){
  const a=d.n/2+.5,x=d.x,z=d.z+1.02,y=form==='curve'?-.16:-.2,up=a*.74,back=1.0+sink(x,0,y+up,d.z-.02,a);if(a>1.6)continue;
  hood(k,t,{x,y,z,a,up,back,tiles,low});taken.push([x,a+.5]);
  // Plaster and a beam close its front, two braces carry it.
  k.at(x,y,z-.16,()=>{k.slab(0,0,-.05,[[-a+.12,-.04],[a-.12,-.04],[0,up-.12]],1,1,.05,t.pale,.006);k.box(0,-.15,0,a*2-.12,.13,.12,t.beam,.018)});
  for(const s of [-1,1]){const q=x+s*(a-.16);k.box(q,y-.13,d.z+.42,.1,.1,.9,t.beam,.014);k.rod(q,y-.95,d.z+half,q,y-.1,d.z+.72,.045,t.beam,{s:6});lantern(k,q,y-.14,z-.14,1);
   if(level>1){const bx=x+s*(a-.02),by=y-.62,bz=d.z+.3;k.rod(bx,by+.1,bz,bx,y-.1,bz,.012,iron,{s:4});k.lathe(bx,by-.14,bz,[[.04,0],[.13,.07],[.17,.16],[.15,.17]],t.board,8);flowers(k,bx,by,bz,.3,t,low)}}
 }
 const r=rects[0],front=r&&r.z+r.d;
 if(r&&(form==='gable'&&r.w>=r.d&&r.d>=4||form==='hip'&&r.d>=5||form==='steep'&&r.d>=4)&&r.w>=5){
  const n=Math.min(level>5?4:3,Math.max(1,Math.round(r.w/4.2))),a=.56,wall=.5,up=.44;
  for(let i=0;i<n;i++){
   const x=r.x+r.w*(i+.5)/n;if(taken.some(([q,w])=>Math.abs(q-x)<w+a)||!open(x,front+.5)||form==='hip'&&(x<r.x+r.d/2-1.2||x>r.x+r.w-r.d/2+1.2))continue;
   const zf=front-(form==='steep'?.12:.62),y=at(x,zf)-.02,deep=sink(x,0,y+wall+up,zf,a),body=sink(x,0,y+wall+.1,zf,a);
   if(deep>5)continue;
   k.slab(x,y,zf-body,[[-a,-.3],[a,-.3],[a,wall],[0,wall+up-.06],[-a,wall]],1,1,body,[t.pale[0],'matte'],.01);
   hood(k,t,{x,y:y+wall-.05,z:zf+.16,a:a+.17,up:up+.09,back:deep+.2,tiles,low});
   k.slab(x,y+.3,zf,'arch',.46,.5,.03,lit,.004);k.at(x,y+.05,zf+.005,()=>{for(const s of [-1,1])k.box(s*.255,0,.02,.06,.3,.05,t.board,.01);k.hoop(0,.27,.03,.255,.032,t.board,{s:low?8:14,from:-Math.PI/2,arc:Math.PI});k.box(0,0,.03,.035,.5,.025,t.board,.006)});
   k.box(x,y-.07,zf+.1,.72,.11,.2,t.board,.02);flowers(k,x,y+.05,zf+.11,.66,t,low)
  }
 }
}
// The front doors of a floor: neighbours are one wide door. { x: middle, z: the wall, n }
function doorsOf(home,f,inside,open,shown=()=>true){
 const list=[...home.floors[f].walls.values()].filter(w=>shown(w)&&!w.d&&isDoor(w)&&inside(w.x,w.z-1)&&open(w.x+.5,w.z+.5)).sort((a,b)=>a.z-b.z||a.x-b.x),out=[];
 for(const w of list){const q=out.at(-1);if(q&&q.z===w.z&&q.x+q.n/2===w.x){q.n++;q.x+=.5}else out.push({x:w.x+.5,z:w.z,n:1,o:w.o})}
 return out
}
// ---- The porch of a grand home -------------------------------------------------------
// A roof on two curved arms, in the shape of its house, with its sign above the door. It
// hangs high enough to walk below and never touches the ground, where things may stand.
// body: the roof, edge: its front, sign: the field behind the sign.
const porches={
 royal:{body:[0x3f6fc4,'satin'],edge:[0xfbf3e4,'satin'],sign:[0x2f58a8,'satin'],up:.78,form:'peak'},
 crystal:{body:[0x8fb4f2,'gloss'],edge:[0xeaf6ff,'satin'],sign:[0xb9a2ff,'soft'],up:1.05,form:'point'},
 astral:{body:[0x2f3486,'gloss'],edge:[0xaeb9ee,'satin'],sign:[0x1d2058,'satin'],up:.9,form:'round'},
 sea:{body:[0x37b3ad,'pearl'],edge:[0xf4ecff,'pearl'],sign:[0xffd3df,'pearl'],up:.86,form:'shell'},
 phoenix:{body:[0xd9532c,'satin'],edge:[0xe2b45c,'gilt'],sign:[0xb8322a,'satin'],up:.5,form:'wing'},
 fairy:{body:[0xff9fc0,'satin'],edge:[0xfff1e0,'satin'],sign:[0xffd6e6,'satin'],up:.84,form:'round'},
 sky:{body:[0xc98a4b,'wood'],edge:[0xf6e7cb,'satin'],sign:[0xbfe6ff,'soft'],up:.42,form:'wing'}
};
const rise={
 peak:u=>1-Math.abs(u),point:u=>1-Math.abs(u)**1.45,round:u=>Math.sqrt(Math.max(0,1-u*u)),
 shell:u=>Math.sqrt(Math.max(0,1-u*u))*(1+.07*Math.abs(Math.cos(u*Math.PI*3.5))),
 wing:u=>1-.95*Math.sin(Math.min(1,Math.abs(u)*1.15)*Math.PI/2)+.5*Math.max(0,Math.abs(u)-.72)
};
function porch(k,look,a,low){
 const t=porches[look],n=t.form==='peak'?2:low?10:18,y=2.3,deep=1.02,up=t.up*Math.min(1.15,.72+a*.3);
 const line=(w,h,lift)=>Array.from({length:n+1},(_,i)=>{const u=i/n*2-1;return [u*w,lift+rise[t.form](u)*h]});
 const band=(w,h,thick,z,d,c,r)=>k.slab(0,y,z,[...line(w,h+thick,0),...line(w-thick*1.15,h,-.03).reverse()],1,1,d,c,r);
 band(a+.1,up,.13,0,deep,t.body,0);band(a+.16,up+.02,.17,deep,.1,t.edge,.02);
 // The field behind the sign closes the front, a light line follows its foot.
 k.slab(0,y,deep-.1,line(a-.04,up-.01,-.02),1,1,.05,t.sign,0);k.box(0,y-.14,deep-.06,a*2+.1,.15,.16,t.edge,.025);k.box(0,y-.1,deep+.025,a*2-.06,.03,.02,lamp,.004);
 const mid=y+up*.44,r=up*.27;
 if(look==='astral'){k.hoop(0,mid,deep,r*1.25,.03,gilt,{s:low?12:24});k.hoop(0,mid,deep+.01,r*.82,.016,gilt,{s:low?12:20})}
 if(look==='royal'||look==='sky'){k.hoop(0,mid,deep,r*1.15,.035,gilt,{s:low?12:22});if(!low)for(const s of [-1,1])for(let i=0;i<3;i++)k.ball(s*(r*1.5+i*.15),mid-.06-i*.045,deep,.07-i*.012,.045,.03,gilt,7)}
 if(look==='crystal')for(const [q,h] of [[0,.62],[-.2,.4],[.2,.4]])k.lathe(q,y+up*(1-Math.abs(q)*.5)+.06,deep+.05,[[.05,0],[.085,h*.3],[.07,h*.68],[0,h]],[q?0xd9c2ff:0xbfe9ff,'gem'],6);
 if(look==='sea'){for(let i=0;i<(low?5:9);i++){const v=(i+.5)/(low?5:9)*Math.PI;k.rod(0,y+.04,deep,Math.cos(v)*(a-.16),y+Math.sin(v)*(up-.1),deep,.02,t.edge,{s:5})}k.ball(0,y+.14,deep+.08,.17,.17,.17,[0xfff4ee,'pearl'],14)}
 else if(look==='fairy')k.slab(0,mid-.03,deep-.03,[[0,-.5],[.46,.02],[.44,.34],[.22,.44],[0,.26],[-.22,.44],[-.44,.34],[-.46,.02]],r*1.9,r*1.9,.06,[0xff7fae,'satin'],.015);
 else star(k,0,mid,deep-.02,r*1.7,[0xffdf9e,'glow']);
 if(look==='phoenix'||look==='royal'||look==='astral')k.ball(0,y+up+.24,deep+.04,.09,.12,.09,gilt,low?8:12);
 for(const s of [-1,1]){
  const x=s*(a-.05);
  k.tube([[x,1.32,.02],[x,1.5,.26],[x,1.86,.62],[x,2.17,deep-.12]],.05,t.edge,{steps:low?5:10,s:low?5:8});k.ball(x,1.3,.05,.085,.085,.07,gilt,9);k.ball(s*(a+.1),y-.06,deep+.05,.085,.085,.085,gilt,9);
  lantern(k,x,y-.15,deep-.04,1.25,gilt);
  // A banner of silk with the star of the islands, for the two houses of a court.
  if(look==='phoenix'||look==='royal'){const bx=s*(a+.2),c=look==='royal'?[0x2f58a8,'satin']:[0xc4372c,'satin'];k.rod(bx-.19,2.16,.1,bx+.19,2.16,.1,.022,gilt,{s:6});k.slab(bx,.86,.06,[[-.16,1.3],[.16,1.3],[.16,.12],[0,0],[-.16,.12]],1,1,.03,c,.006);k.box(bx,2.02,.098,.33,.05,.012,gilt,.003);star(k,bx,1.56,.085,.24,gilt)}
 }
}
// ---- The walls ---------------------------------------------------------------------
const sills={window:.92,shutter:.92,wide:.62,archwin:.72};
export function dressWalls({k,home,f,level,inside,tall,low}){
 const t=woods[themeOf(home)],at=home.floors[f].walls,corners=new Map(),next=home.floors[f+1],above=(x,z)=>!!next?.tiles.has(cell(x,z)),plain=!!t.board&&!grand(home),look=grand(home)?roofs[home.roof[0]].look:'';
 // The front doors of a grand home open under a porch of their own.
 const proud=new Set(),free=(x,z)=>!inside(Math.floor(x),Math.floor(z))&&!above(Math.floor(x),Math.floor(z));
 if(look&&!f)for(const q of doorsOf(home,f,inside,free,tall)){if(q.n>3)continue;for(let i=0;i<q.n;i++)proud.add((q.x-q.n/2+i)+' '+q.z+' 0');k.at(q.x,0,q.z+half,{},()=>porch(k,look,q.n/2+.42,low))}
 const meet=(x,z,d,o)=>{const key=x+' '+z,q=corners.get(key)||{x,z,d:0,dx:0,dz:0};q.d|=d?2:1;d?q.dx=o:q.dz=o;corners.set(key,q)};
 for(const w of at.values()){
  const {x,z,d,o}=w,a=inside(d?x-1:x,d?z:z-1),b=inside(x,z);if(a===b||!tall(w))continue;
  const out=a?1:-1,q=d?-out:out,form=openings[o]?.form,door=form&&isDoor(w),arch=form==='arch'||form==='moongate';
  meet(x,z,d,out);meet(d?x:x+1,d?z+1:z,d,out);
  const mid=[d?x:x+.5,d?z+.5:z],home2=d?[out>0?x-1:x,z]:[x,out>0?z-1:z];
  k.at(mid[0],0,mid[1],{ry:(d?-Math.PI/2:0)+(q<0?Math.PI:0)},()=>{
   if(!f){
    // Stones at the foot of the wall, two to a metre and no two the same.
    if(!door&&!arch&&look==='sea')for(const s of low?[0]:[-.3,0,.3]){const c=s?0xbff0ea:0xffffff;k.ball(s*1.1,.02,half+.05,low?.5:.2,s?.13:.17,.1,[c,'pearl'],8)}
    else if(!door&&!arch)for(const s of low?[0]:[-.25,.25]){const n=(x*7+z*13+(s>0?5:0)+300)%5;k.box(s,-.04,half+.045,low?1:.485,.27+.025*(n%3),.1,[shade(t.stone,(n-2)*.045)],.03)}
    else{k.box(0,-.05,half+.24,1.14,.085,.46,[shade(t.stone,.12)],.03);k.box(0,-.05,half+.6,.9,.055,.34,[shade(t.stone,.03)],.025);
     // Light in the steps shows the way home, and a lamp hangs on each side of a proud door.
     if(look){k.box(0,.022,half+.465,1.0,.012,.025,lamp,.003);if(!proud.has(x+' '+z+' '+d))for(const s of [-1,1]){k.box(s*.74,1.62,half+.03,.1,.34,.05,t.beam,.014);k.rod(s*.74,1.9,half+.04,s*.74,1.9,half+.19,.016,gilt,{s:5});lantern(k,s*.74,1.9,half+.18,.9,gilt)}}}
   }else k.box(0,-.08,half+.05,1.02,.15,.12,t.beam,.02);
   // Flat columns set the beat of a royal front, fins of warm wood that of a glass one.
   if(look==='royal'&&!form&&(x+z)%2===0){k.box(-.5,.2,half+.05,.2,wallHigh-.34,.09,t.beam,.02);k.box(-.5,.0,half+.06,.27,.3,.12,[shade(t.stone,.1)],.02);k.box(-.5,wallHigh-.22,half+.06,.27,.14,.13,gilt,.016)}
   if(look==='sky'&&(x+z)%2===0)k.box(-.5,-.02,half+.06,.075,wallHigh+.02,.13,[0xc98a4b,'wood'],.012);
   if(sills[form]&&t.bloom&&(!f||(x+z)%2===0)&&(plain||level<9)){
    const y=sills[form]-.06,w2=form==='wide'?.9:.72;k.box(0,y-.15,half+.11,w2,.13,.17,plain?t.board:t.beam,.02);if(!low)for(const s of [-1,1])k.box(s*w2*.36,y-.23,half+.07,.05,.09,.09,t.beam,.01);flowers(k,0,y-.01,half+.11,w2*.94,t,low)
   }
   // From the second floor on a small awning marks where one floor ends.
   if(plain&&above(...home2)&&!openings[o]?.crest){
    k.at(0,wallHigh-.02,half+.02,{rx:.62},()=>{k.box(0,-.03,.24,1.01,.05,.5,t.board,.01);if(!low)for(const s of [-.25,.25])k.box(s,.02,.24,.035,.03,.5,t.beam,.008);k.box(0,-.06,.49,1.02,.09,.05,t.pale,.014)})
   }
  })
 }
 // Posts where two walls meet, far enough out to stay unseen from the room.
 if(plain)for(const q of corners.values())if(q.d===3){
  const x=q.x+q.dx*.085,z=q.z+q.dz*.085;
  if(t===woods.viet){k.cyl(x,-.04,z,.11,wallHigh+.02,t.beam,{s:low?8:12});k.cyl(x+q.dx*.03,-.05,z+q.dz*.03,.17,.2,[t.stone],{s:low?8:12,top:.14})}
  else{k.box(x,-.04,z,.2,wallHigh+.02,.2,t.beam,.03);k.box(x+q.dx*.03,-.05,z+q.dz*.03,.26,.34,.26,[shade(t.stone,.06)],.04);k.box(x+q.dx*.03,wallHigh-.18,z+q.dz*.03,.22,.13,.22,t.board,.02)}
 }
}
