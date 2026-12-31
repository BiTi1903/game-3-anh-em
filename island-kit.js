import * as T from './three.module.min.js?v=76dbd94e63f7';
import {grade,place,tilt} from './clay.js?v=76dbd94e63f7';

// The parts every house of the pet islands is built from: gabled roofs with a sagging
// ridge, crooked hats, swept eaves, spiral shells, balconies, windows and doors. A part
// draws into the lumps of islandModel(), so it costs no draw call of its own.
const tau=Math.PI*2;
export const sides=[-1,1];
export const gold=[0xd98a24,0xffe7a0],wood=[0x7a4226,0xc98a52],pearl=[0xe0b4e4,0xffffff];
const starShape=(r,deep=.28)=>{
 const s=new T.Shape();
 for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.46:r;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}
 return new T.ExtrudeGeometry(s,{depth:r*deep,bevelEnabled:false})
};

export function kit({solid,light,leaf,stone,tile,gild,rail,cliff,lite}){
 const star=(x,y,z,r,color,m)=>light.solid(starShape(r),color,place(x,y,z,0,1,m));
 // A roof with its ridge along z. `w`: half its width, `d`: half its depth, both without
 // the eaves. The slope is hollow and the ridge sags like the back of an old horse.
 const slope=(t,h)=>h*((1-t)**1.32)-.05*h*Math.sin(t*Math.PI);
 const gable=(m,{w,d,y,h,roof,trim=gold,over=.16,front=true,boards=solid,sag=.07})=>{
  const at=(s,t,v,p,up=0)=>{const z=(d+over)*(1-2*v);p.set(s*(w+over)*t,y+slope(t,h)-.02+up+sag*(z/(d+over))**2*(1.2-t),z)};
  for(const s of sides){
   tile.surface(lite?4:7,lite?4:6,(u,v,p)=>at(s,1-v,s>0?u:1-u,p,.035),grade(...roof,y-.05,y+h),m,false);
   solid.surface(lite?2:4,2,(u,v,p)=>at(s,1-v,s>0?1-u:u,p,-.035),grade(wood[0],wood[1],y,y+h*1.4),m,false);
  }
  const line=(v,s)=>Array.from({length:lite?4:6},(_,i,p=new T.Vector3())=>{const n=lite?3:5;at(s,1-i/n,v,p,.01);return [p.x,p.y,p.z]});
  for(const v of front?[0,1]:[])for(const s of sides)boards.tube(line(v,s),()=>[.03,.055],grade(...trim,y,y+h),m,5,lite?3:6);
  const ridge=Array.from({length:4},(_,i)=>{const p=new T.Vector3();at(1,0,i/3,p,.04);return [p.x,p.y,p.z]});
  boards.tube(ridge,()=>.045,grade(...trim,y,y+h),m,6,lite?3:5)
 };
 // The front of a gable: a wall whose top follows the roof.
 const front=(m,{w,z,y0,y,h,wall,deep=.05,back=false})=>{
  const s=new T.Shape(),n=lite?4:7;
  s.moveTo(-w,y0);s.lineTo(w,y0);for(let i=n;i>=-n;i--){const t=i/n;s.lineTo(w*t,y+slope(Math.abs(t)*w/(w+.16),h)-.05)}
  const g=new T.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false});g.translate(0,0,z-(back?0:deep));solid.solid(g,grade(...wall,y0,y+h*.6),m)
 };
 // A hat with a wide brim that leans to one side.
 const hat=(m,{r,y,h,roof,bend=.12,brim=1.36,tip=true,trim=gold,seg})=>{
  const rows=[[.84,-.02],[.98,-.075],[1,-.05],[.86,.03],[.68,.14],[.5,.3],[.34,.48],[.2,.69],[.09,.88],[.001,1]];
  const lean=t=>Math.max(0,t)**2*bend*h;
  tile.surface(seg||(lite?14:24),rows.length-1,(u,v,p)=>{const [q,t]=rows[Math.round(v*(rows.length-1))],a=u*tau;p.set(r*brim*q*Math.sin(a)+lean(t),y+h*t,r*brim*q*Math.cos(a))},grade(...roof,y-.1*h,y+h*.85),m);
  gild.hoop(0,y-.062*h,0,r*brim*.99,.016+r*.022,grade(...trim,y-.12*h,y),m,true,lite?14:24);
  if(tip){const x=lean(1);gild.lathe([[.012,-.06],[.05,0],[.06,.05],[.02,.1],[.032,.14],[.001,.26]].map(([q,t])=>[q*(.6+r),y+h+t*(.6+r)]),grade(...gold,y+h,y+h+.2),place(x,0,0,0,1,m),7)}
 };
 // A roof with four or more corners that curl up, as on a pagoda.
 const eaves=(m,{r,y,h,roof,corners=4,turn=Math.PI/4,top=.3,lift=.24,lamps=0})=>{
  const n=corners*(lite?4:6),flat=.72,rows=[[.8,-.03],[1,-.05],[1,.0],[.86,.07],[.68,.2],[.5,.42],[top+.03,.8],[top,1]];
  const out=a=>{const s=Math.PI/corners,k=((a%(2*s))+2*s)%(2*s)-s;return 1/Math.max(flat,Math.cos(k))/1.02},corner=a=>{const s=Math.PI/corners,k=Math.abs(((a%(2*s))+2*s)%(2*s)-s)/s;return k**4};
  const at=(a,q,t,p)=>{const c=corner(a),e=Math.max(0,(q-.6)/.4),w=r*q*(out(a)+.1*c*e);p.set(w*Math.sin(a+turn+Math.PI/corners),y+h*t+lift*r*c*e*e,w*Math.cos(a+turn+Math.PI/corners))};
  tile.surface(n,rows.length-1,(u,v,p)=>{const [q,t]=rows[Math.round(v*(rows.length-1))];at(u*tau,q,t,p)},grade(...roof,y-.1*h,y+h*.9),m);
  const p=new T.Vector3();
  for(let i=0;i<corners;i++){
   const a=(i+.5)*tau/corners;if(Math.cos(a+turn+Math.PI/corners)<-.8&&lite)continue;
   const pts=[[top,1],[.5,.44],[.74,.17],[.92,.05],[1.03,.03]].map(([q,t])=>{at(a,q,t,p);return [p.x,p.y+.02,p.z]});
   gild.tube(pts,v=>.022+.012*v,grade(...gold,y,y+h),m,5,lite?3:6);
   if(lamps){at(a,1.03,.03,p);const x=p.x,yy=p.y,z=p.z;gild.tube([[x,yy,z],[x,yy-.1,z]],()=>.007,gold[0],m,4,1);light.ball(x,yy-.17,z,lamps,lamps*1.25,lamps,0xffb84a,m,7)}
  }
 };
 // A snail shell. `turns` from the tip to the mouth, `r` the radius of the last whorl.
 const conch=(m,{r,h,turns=3.6,color,ribs=9,wide=.62,grow=3.1})=>{
  const n=Math.round(turns*(lite?12:17)),nu=lite?8:11;
  solid.surface(nu,n,(u,v,p)=>{
   const s=Math.exp(grow*(v-1)),a=v*turns*tau-turns*tau+.55,b=u*tau,t=r*wide*s*(1+.05*Math.cos(a*ribs)*Math.max(0,Math.sin(b+.5))),c=r*.52*s;
   const out=c+t*Math.cos(b),y=h*(1-s)+t*1.12*Math.sin(b)+r*wide*.9*s;p.set(out*Math.sin(a),y,out*Math.cos(a))
  },(p,u,v)=>color(p,u,v),m,true,true)
 };
 const pane=(m,x,y,z,w,h,lit=0xffe08a,frame=gild)=>{
  frame.arch(x,y-.03,z,w*1.38,h*1.16,.03,grade(...gold,y-.1,y+h),m);
  light.arch(x,y,z+.026,w,h,.02,p=>new T.Color(lit).lerp(new T.Color(0xff9d3c),.5*Math.max(0,1-(p.y-y)/h)),m);
  if(!lite){frame.box(x,y+h*.46,z+.055,w*.1,h*.92,.014,gold[0],m);frame.box(x,y+h*.52,z+.055,w,h*.07,.014,gold[0],m)}
 };
 const eye=(m,x,y,z,r,lit=0xffe08a)=>{gild.hoop(x,y,z,r,r*.2,grade(...gold,y-r,y+r),m,false,lite?12:20);light.ball(x,y,z,r,r,.025,lit,m,lite?8:12);if(!lite){gild.box(x,y,z+.026,r*1.9,.02,.012,gold[0],m);gild.box(x,y,z+.026,.02,r*1.9,.012,gold[0],m)}};
 const door=(m,x,y,z,w,h,ink=[0x7a3a24,0xc77a44],rim=stone,edge=[0xcbb48c,0xfff4dc])=>{
  rim.arch(x,y,z-.02,w*1.42,h*1.17,.09,grade(...edge,y,y+h),m);solid.arch(x,y,z+.045,w,h,.045,grade(...ink,y,y+h),m);
  if(!lite)for(const s of sides)solid.box(x+s*w*.2,y+h*.4,z+.098,.014,h*.72,.01,ink[0],m);
  light.ball(x,y+h*.72,z+.1,w*.17,w*.17,.018,0xffeaa0,m,8);gild.ball(x+w*.3,y+h*.42,z+.115,.028,.028,.028,gold[1],m,6)
 };
 // A platform on brackets with a railing around it.
 const balcony=(m,{r,y,paint=wood,posts=12,h=.2,lump=solid,from=0,to=tau})=>{
  lump.lathe([[r*.72,y-.12],[r*.98,y-.05],[r,y],[r*.7,y+.01]],grade(...paint,y-.14,y+.02),m,lite?14:24);
  const n=lite?Math.round(posts*.6):posts;
  for(let i=0;i<n;i++){const a=from+(to-from)*(i+.5)/n;if(Math.cos(a)<-.5)continue;lump.lathe([[.022,y],[.016,y+h]],grade(...paint,y-.1,y+h),place(r*.93*Math.sin(a),0,r*.93*Math.cos(a),0,1,m),5)}
  lump.hoop(0,y+h,0,r*.93,.024,grade(...paint,y,y+h),m,true,lite?14:26)
 };
 const lantern=(m,x,y,z,r,ink=0xffc35a,drop=.12)=>{solid.tube([[x,y+drop,z],[x,y,z]],()=>.007,wood[0],m,4,1);gild.lathe([[r*.5,r*.9],[r*.62,r*1.02],[.001,r*1.4]],grade(...gold,r,r*1.4),place(x,y-r,z,0,1,m),7);light.ball(x,y-r,z,r,r*1.18,r,ink,m,lite?7:10)};
 // Lights along a slack line.
 const garland=(m,a,b,n,slack,inks,r=.05)=>{for(let i=1;i<=n;i++){const t=i/(n+1);light.ball(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-slack*Math.sin(Math.PI*t),a[2]+(b[2]-a[2])*t,r,r*1.15,r,inks[i%inks.length],m,6)}};
 // Round tower with a stone foot, a band and lit windows.
 const tower=(m,{x=0,y=0,z=0,r,h,wall,seg,rows=1,cap,foot=true,windows=true,flare=1.14,lit})=>{
  const q=place(x,y,z,0,1,m);
  if(foot)stone.lathe([[r*1.24,-.02],[r*1.22,.08],[r*1.1,.15]],grade(wall[0],wall[1],-.1,.3),q,seg||(lite?14:22));
  solid.lathe([[r*1.08,.08],[r*1.0,h*.25],[r*.94,h*.6],[r*.92,h-.16],[r*flare,h-.02],[r*flare,h+.03]],grade(...wall,0,h*.9),q,seg||(lite?14:22));
  gild.hoop(0,h-.03,0,r*flare,.022,grade(...gold,h-.06,h),q,true,lite?14:22);
  if(windows)for(let j=0;j<rows;j++)for(const a of lite?[0]:[-.8,0,.8])pane(tilt(0,0,0,0,a,0,q),0,h*(j+.34)/rows,r*.94,r*.34,Math.min(.34,r*.8),lit);
  cap?.(q,h+.03)
 };
 // A bed of round bushes at the foot of a wall.
 const hedge=(m,spots,inks)=>{for(const [x,z,r] of spots)leaf.crown([[x,r*.7,z,r],[x+r*.8,r*.5,z+r*.2,r*.7],[x-r*.75,r*.48,z+r*.25,r*.68]],...inks,m,lite?7:9)};
 return {star,gable,front,hat,eaves,conch,pane,eye,door,balcony,lantern,garland,tower,hedge,slope}
}
