import * as T from './three.module.min.js?v=c8cc55aee686';
import {grade,place} from './clay.js?v=c8cc55aee686';

// The trees of the pet islands. A crown is made of a few separate clouds of leaves, each
// dark below and lit above, so that it keeps its volume from far away.
const tau=Math.PI*2;
const bark=[0x6b3a22,0xc4854e];
const inks=[
 [[0x2c7d3a,0xb9e34a],[0x3a8c34,0xd2ec5c],[0x1f7448,0x8fd968]],[[0x1f8f64,0xa8ec8c]],
 [[0xb02f16,0xff8f33],[0xc4501a,0xffb93a],[0x9c2320,0xff6b3a]],
 [[0x44349c,0xb79dff],[0x5b3aa4,0xe0a8ff],[0x33389a,0x8fb0ff]]
];
const special={blossom:[0xd8558c,0xffd9ea],gold:[0xcc6a14,0xffcc40],poplar:null};
export function grove({solid,light,leaf,index,lite,rand,pick,shadow}){
 const night=index===3,autumn=index===2;
 // `kind`: '' a round tree, 'blossom', 'gold', or a slender 'poplar'.
 const tree=(x,z,s,y=0,kind='')=>{
  const turn=rand()*6,m=place(x,y,z,turn,s),far=y>.9,[low,high]=special[kind]||pick(inks[index]);
  if(!y)shadow(x,z,1.8*s);
  if(kind==='poplar'){
   solid.lathe([[.1,0],[.06,.14],[.05,.4]],grade(...bark,0,.4),m,7);
   for(const [h,r,t] of [[.52,.27,0],[.86,.25,2],[1.2,.21,4],[1.5,.15,1],[1.74,.09,3]])leaf.crown([[.05*Math.sin(t),h,.05*Math.cos(t),r],[.12*Math.sin(t+2),h-.1,.12*Math.cos(t+2),r*.8]],low,high,m,8,far);
   return
  }
  const lean=.12*Math.sin(turn*3),fork=.62;
  solid.tube([[0,-.04,0],[-lean*.6,.3,.02],[lean*.5,fork+.1,0],[lean,1.05,0]],v=>.135-.075*v+.1*Math.exp(-v*10),grade(...bark,0,.8),m,lite?6:9,5);
  const clouds=[[.0,1.42,-.05,.44],[.46,1.06,.1,.36],[-.48,1.12,.04,.38],[.06,1.0,.42,.34],[-.04,1.04,-.42,.34]];
  clouds.forEach(([a,h,c,r],i)=>{
   if(i)solid.tube([[lean*.4,fork,0],[a*.55,h-.3,c*.55],[a*.9,h-.12,c*.9]],v=>.05-.022*v,grade(...bark,.4,1.1),m,5,2);
   const q=lean+a;leaf.crown([[q,h,c,r*1.04],[q+r*.62,h-r*.2,c+r*.2,r*.66],[q-r*.6,h-r*.16,c+r*.24,r*.68]],low,high,m,lite?7:8,far)
  });
  // Lights, fruit and blossoms sit in the outer leaves.
  for(let i=0;i<(lite?5:9);i++){
   const a=i*2.4,h=.92+.07*i,q=.72-.3*((h-1.05)/.5)**2,lump=night?light:solid,r=night?.04:.052;
   if(autumn&&i%2)continue;
   lump.ball(lean+q*Math.sin(a),h,q*Math.cos(a),r,r*1.1,r,night?[0xfff0b0,0xa8f4ff][i%2]:kind==='blossom'?0xffffff:autumn?0xffe08a:grade(0xd92f33,0xff8a5c,h-.06,h+.06),m,6)
  }
 };
 // Palm leaves hang in two halves from a rib, and their hem is cut into fingers.
 const palm=(x,z,s,lean=1,y=0)=>{
  const m=place(x,y,z,0,s),top=[-.34*lean,1.48,0];
  if(!y)shadow(x-.1*lean*s,z,1.5*s);
  solid.tube([[0,-.05,0],[.08*lean,.4,0],[-.04*lean,.95,0],top],v=>(.12-.06*v)*(1+.1*Math.abs(Math.sin(v*34)))+.06*Math.exp(-v*14),grade(0x80502f,0xe0ae72,0,1.3),m,lite?6:8,lite?10:y?10:15);
  const n=lite?7:y?8:10;
  for(let i=0;i<n;i++){
   const a=i*tau/n+.25,dx=Math.sin(a),dz=Math.cos(a),r=.82+.12*(i%2),up=.24+.12*(i%2),steps=lite?6:y?6:9;
   for(const half of [-1,1])solid.surface(2,steps,(u,v,p)=>{
    const h=top[1]+up*Math.sin(v*2.3)-.5*v*v,w=half*u*(.03+.23*Math.sin(Math.PI*Math.min(1,v*.93+.05))**.7)*(1-.3*(Math.round(v*steps)%2)*u);
    p.set(top[0]+dx*r*v+dz*w,h-.55*Math.abs(w),dz*r*v-dx*w)
   },(p,u,v)=>new T.Color(i%2?0x1f8f52:0x36a548).lerp(new T.Color(i%2?0x9be35c:0xc9f069),Math.min(1,v*.6+u*.45)),m,false,half>0)
  }
  for(let i=0;i<3;i++)solid.ball(top[0]+.1*Math.sin(i*2.1),top[1]-.07,.1*Math.cos(i*2.1),.08,.085,.08,grade(0x6d3a20,0xc98550,1.3,1.5),m,lite?6:9)
 };
 return {tree,palm}
}
