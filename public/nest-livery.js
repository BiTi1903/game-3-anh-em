// The finery of a vehicle with two and with three stars. Everything sits on the
// bodywork itself: rays find the paint, so the same silver, gold and stones fit a
// racing car, a bus and a pony. What lies on a door opens with the door and what
// lies on a wheel turns with it. Two stars: one silver line set with ice stones
// and a star on the nose. Three: two gold lines with a wave of stones between
// them, bands over the bonnet and the tail, a winged badge, a diamond and hubs.
const tau=Math.PI*2,sides=[-1,1],range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),mix=(a,b,t)=>a+(b-a)*t;
// A stone has three tones, so its facets show from far away: table, light and shade.
const gems=(...list)=>list.map(c=>[c,'gem']),diamond=gems(0xffffff,0xc4e6ff,0x6fa8ee),ruby=gems(0xff7d9e,0xf0265c,0xa30a3c),ice=gems(0xc8f3ff,0x58c4f8,0x1f7fd0),dark=[0x1b2238,'gloss'];
// Which way +z has to turn to look along a normal.
const facing=([x,y,z])=>({ry:Math.atan2(x,z),rx:-Math.asin(Math.max(-1,Math.min(1,y)))});
export function livery(k,{w,d,h},n,{astride=false,nose:at=.45}={}){
 const gold=n>1,bar=gold?[0xf6b93a,'gilt']:[0xe6eefb,'metal'],hit=k.skin();
 const unit=Math.min(1.15,Math.max(.6,Math.min(w,d*.5)/1.6)),lit=gold?0xffe6a0:0xd8f2ff;
 // A cut stone in a setting. It looks along +z.
 function stone(r,c){
  const out=6,rim=range(out,i=>[Math.sin(i/out*tau)*r,Math.cos(i/out*tau)*r,r*.3]),top=range(out,i=>[Math.sin((i+.5)/out*tau)*r*.56,Math.cos((i+.5)/out*tau)*r*.56,r*.85]);
  k.at(0,0,-r*.25,{rx:Math.PI/2},()=>k.cyl(0,0,0,r*1.32,r*.62,bar,{s:10,b:r*.2,top:r*1.18}));
  k.face([...top].reverse(),c[0]);
  for(let i=0;i<out;i++){const j=(i+1)%out;k.face([rim[j],rim[i],top[i]],c[1+i%2]);k.face([rim[j],top[i],top[j]],c[2-(i>>1)%2])}
 }
 const set=(q,r,c,star=0)=>{if(q)k.on(q.part,()=>k.at(...q.p,facing(q.n),()=>{stone(r,c);if(star)k.halo(0,0,r*1.4,star,lit,true)}))};
 // Points that follow each other on one panel make one line. A gap, a step or
 // another panel ends it.
 function runs(points,step){
  const out=[];let run=[];
  for(const q of points){
   const last=run[run.length-1];
   if(!q||last&&(last.part!==q.part||Math.hypot(...q.p.map((v,i)=>v-last.p[i]))>step||q.n.reduce((a,v,i)=>a+v*last.n[i],0)<.86)){if(run.length>2)out.push(run);run=[]}
   if(q)run.push(q)
  }
  if(run.length>2)out.push(run);return out
 }
 const wire=(list,r)=>{for(const run of list)k.on(run[0].part,()=>k.tube(run.map(({p,n})=>p.map((v,i)=>v+n[i]*r*.35)),r,bar,{steps:run.length*2,s:6}))};
 // ---- Along the flanks: at the height where the side is widest and unbroken.
 const N=Math.max(14,Math.round(d*13)),along=i=>mix(-d*.49,d*.49,i/(N-1)),flat=(q,s)=>q&&q.n[0]*s>.62?q:null;
 let best=0,level=0,girth=0;
 const flank=(s,y,z)=>{const q=flat(hit('x',s,y,z),s);return q&&Math.abs(q.p[0])>girth*.6?q:null};
 for(let y=h*.16;y<h*.74;y+=.03){let sum=0;for(let i=0;i<N;i+=2){const q=flank(1,y,along(i));if(q)sum+=.4+Math.abs(q.p[0])/w}sum*=1-Math.abs(y/h-.42)*.35;if(sum>best){best=sum;level=y}}
 // A narrow muzzle or tail stays bare.
 const reach=range(N,i=>flank(1,level,along(i))).filter(Boolean).map(q=>Math.abs(q.p[0])).sort((a,b)=>a-b);girth=reach[reach.length>>1]||0;
 const wide=gold?Math.min(.082*unit,h*.09):0,r=.019*unit;
 for(const s of sides){
  const lines=(off,f=()=>0)=>runs(range(N,i=>flank(s,level+off+f(i),along(i))),d/N*2.1);
  for(const off of gold?[-wide,wide]:[0])wire(lines(off),gold?r:r*1.35);
  const every=gold?.2:.3,many=Math.floor(d*.96/every);
  for(let i=0;i<=many;i++){
   const z=(i-many/2)*every,q=flank(s,level,z);
   if(!q)continue;
   if(!flank(s,level,z-.05)||!flank(s,level,z+.05))continue;
   gold?set(q,(i%2?.034:.052)*unit,i%2?diamond:i%4?ruby:diamond,i%4===0?.15:0):set(q,.043*unit,i%2?diamond:ice,i%3===0?.12:0)
  }
 }
 // ---- Over the bonnet and the tail, up to the glass or the seats.
 const above=(x,z)=>{const q=hit('y',1,x,z);return q&&q.n[1]>.5?q:null};
 const deck=(x,end)=>{
  const out=[];let from=null;
  for(let i=0;i*.05<d*(end>0?.42:.24);i++){const q=above(x,end*(d*.5-.02-i*.05));if(!q){if(out.length>6)break;out.length=0;from=null;continue}if(from&&(Math.abs(q.p[1]-from.p[1])>.07||q.part!==from.part)){if(out.length>6)break;out.length=0}out.push(q);from=q}
  return out.length>6?out:[]
 };
 // Nothing is set where people sit on top: a saddle, a bike or a cloud.
 const peak=astride?0:Math.max(...range(24,i=>range(5,j=>hit('y',1,(j-2)*w*.17,d*((i+.5)/24-.5))?.p[1]||0)).flat());
 const low=list=>list.length&&list[list.length-1].p[1]<peak-.2?list:[],bonnet=low(deck(0,1)),boot=low(deck(0,-1)),stand=Math.floor(bonnet.length*.45);
 for(const [end,middle] of [[1,bonnet],[-1,boot]]){
  if(!middle.length)continue;
  for(const s of sides)wire(runs(deck(s*Math.min(gold?.15:.07,w*.12),end),.14),gold?r*1.1:r*.9);
  if(gold)middle.forEach((q,i)=>{if((end<0||Math.abs(i-stand)>1)&&i>1&&i<middle.length-1&&i%4===2)set(q,.042*unit,i%8===2?ruby:diamond,i%8===6?.12:0)})
 }
 // ---- On the roof, where it is closed.
 const roof=astride?[]:runs(range(Math.ceil(d/.06),i=>{
  const q=above(0,-d/2+i*.06);
  return q&&q.p[1]>h*.6&&q.p[1]>peak-.17&&sides.every(s=>Math.abs((above(s*w*.24,q.p[2])?.p[1]||0)-q.p[1])<.12)?q:null
 }),.09).filter(l=>l.length>5);
 for(const run of roof){
  const [a,b]=[run[0].p[2],run[run.length-1].p[2]];
  for(const s of sides)wire(runs(run.map(q=>above(s*w*(gold?.13:.05),q.p[2])),.12),r);
  if(gold)for(let z=a+.12;z<b-.1;z+=.2)set(above(0,z),.04*unit,Math.round((z-a)/.2)%2?ruby:diamond)
 }
 // ---- A flower of stones above every wheel.
 for(const {part,size:[,R]} of k.wheels())if(R>.2)for(const s of sides)for(let y=part.y+R*1.02;y<part.y+R*2;y+=.02){
  const q=flank(s,y,part.z);if(!q)continue;
  const up=flank(s,y+.055*unit,part.z)||q,e=(gold?.05:.036)*unit;
  k.on(up.part,()=>k.at(...up.p,facing(up.n),()=>{stone(e,gold?ruby:ice);if(gold)for(let i=0;i<6;i++){const a=i/6*tau;k.at(Math.sin(a)*e*1.95,Math.cos(a)*e*1.95,0,()=>stone(e*.55,diamond))}k.halo(0,0,.05,gold?.16:.1,lit,true)}));break
 }
 // ---- The badge on the nose.
 let nose=null,score=-9,room=1;
 if(h>.3)for(let y=h*.2;y<h*.8;y+=.025){const q=hit('z',1,0,y),v=q&&q.n[2]>.35?q.p[2]-Math.abs(y/h-at)*(at===.45?.5:4):-9;if(v>score){score=v;nose=q}}
 // Out of a sunken grille, up to its frame.
 if(nose)nose.p[2]+=Math.min(.06,Math.max(...[-.1,0,.1].flatMap(x=>[-.07,0,.07].map(y=>hit('z',1,x*unit,nose.p[1]+y*unit)?.p[2]||-9)))-nose.p[2]);
 // It leans as the front does there, whatever a single slat of the grille does.
 if(nose){const [a,b]=sides.map(s=>hit('z',1,0,nose.p[1]+s*.07*unit)?.p[2]);if(a!==undefined&&b!==undefined){const y=(a-b)/(.14*unit),l=Math.hypot(y,1);nose.n=[0,y/l,1/l]}}
 if(nose)room=[.06,.12,.18].reduce((a,x)=>{const q=hit('z',1,x*unit,nose.p[1]);return a+(q&&Math.abs(q.p[2]-nose.p[2])<.08?.2:0)},.4);
 if(nose)k.on(nose.part,()=>k.at(...nose.p,facing(nose.n),()=>{
  const e=(gold?.25:.2)*unit*room;
  k.slab(0,0,.004,'star',e*1.25,e*1.25,.02,dark);k.slab(0,0,.016,'star',e,e,.026,bar);k.at(0,0,.04,()=>stone(e*.17,gold?ruby:ice));k.halo(0,0,.08,e*(gold?.8:.65),lit,true);
  if(gold)for(const s of sides)for(let i=0;i<4;i++)k.tube([[s*e*.42,e*(.12-.16*i),.02],[s*e*(1-.1*i),e*(.32-.2*i),.026],[s*e*(1.75-.25*i),e*(.62-.27*i),.012]],.015*unit,bar,{steps:7,end:.005,s:6})
 }));
 // A diamond in a golden claw stands on the bonnet.
 if(gold&&bonnet.length>6){
  const {p:[x,y,z],part}=bonnet[stand],e=.05*unit;
  k.on(part,()=>k.at(x,y-.006,z,()=>{
   k.lathe(0,0,0,[[0,0],[e*1.5,0],[e*1.3,e*.4],[e*.45,e*.8],[e*.4,e*1.7],[e*.95,e*2.3],[0,e*2.2]],bar,12);
   const ring=(q,Y,o=0)=>range(8,i=>[Math.sin((i+o)/8*tau)*e*q,e*Y,Math.cos((i+o)/8*tau)*e*q]),belt=ring(1.25,3.6),low=[0,e*2.1,0],top=ring(.75,4.25,.5);
   k.face(top,diamond[0]);for(let i=0;i<8;i++){const j=(i+1)%8;k.face([belt[j],belt[i],low],diamond[1+i%2]);k.face([belt[i],belt[j],top[i]],diamond[i%2]);k.face([belt[j],top[j],top[i]],diamond[2-i%2])}
   k.halo(0,e*3.6,0,.2,lit,true)
  }))
 }
 // ---- Wheels.
 for(const {part,size:[x,R]} of k.wheels()){
  if(R<.1)continue;
  for(const s of sides)k.at(0,0,0,()=>{
   const many=gold?5:3,face=(a,q)=>hit('x',s,part.y+Math.cos(a)*R*q,part.z+Math.sin(a)*R*q,part.i);
   const spots=range(many,i=>face(i/many*tau,.44)).filter(q=>q&&Math.abs(q.p[0]-part.x)>x*.3);
   for(const [i,q] of spots.entries())set({...q,n:[s,0,0]},R*(gold?.1:.08),gold?i%2?ruby:diamond:ice);
   const hub=face(0,0);if(hub)set({...hub,n:[s,0,0]},R*(gold?.17:.13),gold?diamond:ice);
   if(gold&&hub){const deep=Math.max(...[hub,...spots].map(q=>q.p[0]*s));k.on(part.i,()=>k.at(s*(deep+.004),part.y,part.z,{ry:s*Math.PI/2},()=>k.hoop(0,0,0,R*.6,R*.028,bar,{s:24})))}
  })
 }
}
