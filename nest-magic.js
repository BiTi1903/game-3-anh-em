import * as T from './three.module.min.js?v=c8cc55aee686';
import {items} from './nest-data.js?v=c8cc55aee686';
import {stir} from './nest-motion.js?v=c8cc55aee686';
import {spells,plays} from './nest-spells.js?v=c8cc55aee686';
import {chores} from './nest-chores.js?v=c8cc55aee686';
// The light that a touch wakes: lids that open, and stars, petals and fireworks
// that fly up and are gone. Every flight is a formula of its age, so a picture
// may come late without anything jumping. nest-scene.js asks for one frame at a time.
const tau=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// ---- Shapes ----------------------------------------------------------------------
const outline=list=>{const s=new T.Shape();list.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));return s};
const starry=(n,k)=>outline(Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n,r=i%2?k:1;return [Math.sin(a)*r,Math.cos(a)*r]}));
const drawn={
 star:()=>starry(4,.24),star5:()=>starry(5,.46),paper:()=>outline([[-.7,-.45],[.7,-.45],[.7,.45],[-.7,.45]]),
 heart(){const s=new T.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-1.24,0,-1,1,-.48,1);s.bezierCurveTo(-.16,1,0,.8,0,.54);s.bezierCurveTo(0,.8,.16,1,.48,1);s.bezierCurveTo(1,1,1.24,0,0,-.9);return s},
 petal(){const s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(-.9,-.4,-.7,.9,0,.8);s.bezierCurveTo(.7,.9,.9,-.4,0,-1);return s},
 drop(){const s=new T.Shape();s.moveTo(0,1);s.bezierCurveTo(.2,.3,.6,0,.6,-.4);s.bezierCurveTo(.6,-1.15,-.6,-1.15,-.6,-.4);s.bezierCurveTo(-.6,0,-.2,.3,0,1);return s},
 coin(){const s=new T.Shape();s.absarc(0,0,.8,0,tau);return s},puff(){const s=new T.Shape();s.absarc(0,0,1,0,tau);return s},
 note:()=>outline([[-.1,-.9],[-.5,-1],[-.85,-.8],[-.85,-.45],[-.5,-.25],[-.12,-.35],[-.12,1],[.7,.7],[.7,.3],[.1,.55],[.1,-.6]]),
 wing:()=>outline([[0,-.35],[.35,-.8],[.8,-.55],[.45,-.05],[1,.35],[.75,.95],[.2,.6],[0,.15],[-.2,.6],[-.75,.95],[-1,.35],[-.45,-.05],[-.8,-.55],[-.35,-.8]]),
 lamp:()=>outline([[-.4,-.8],[.4,-.8],[.75,-.1],[.6,.75],[.25,1],[-.25,1],[-.6,.75],[-.75,-.1]])
},flat=new Map();
const shapeOf=name=>{if(!flat.has(name))flat.set(name,new T.ShapeGeometry(drawn[name](),name==='puff'||name==='coin'?5:4));return flat.get(name)};
// ---- Flights --------------------------------------------------------------------
// A flight gets a random source, the size of the piece and the number of its bits,
// and lists them: [shape, colour, wait, life, size, spin, place at age a].
// `box` is {w,h,d}: the piece at its real size. Everything is measured from its foot.
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,(i+.5)/n));
// The shapes of `shells` in nest-galas.js: where spark j of n flies, in sizes of the
// burst, how fast it slows down, how fast it sinks and how much longer it glows.
const blooms=[
 (j,n)=>{const u=1-(j+.5)/n*2,r=Math.sqrt(1-u*u),a=j*2.4,q=j%3?1:.62;return [Math.sin(a)*r*q,u*q,Math.cos(a)*r*q]},
 (j,n)=>{const a=j/n*tau,q=.066;return [16*Math.sin(a)**3*q,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*q,0,3,.3]},
 (j,n)=>{const u=j/n*10,i=Math.floor(u),f=u-i,p=k=>{const a=k*tau/10,r=k%2?.46:1.1;return [Math.sin(a)*r,Math.cos(a)*r]},a=p(i),b=p(i+1);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,0,3,.3]},
 (j,n)=>{const a=j/n*2*tau,s=j<n/2?1:-1;return [Math.cos(a),Math.sin(a)*.42*s+Math.cos(a)*.5*s,Math.sin(a)*.8,3,.35]},
 (j,n)=>{const u=1-(j+.5)/n*1.1,r=Math.sqrt(Math.max(0,1-u*u)),a=j*2.4;return [Math.sin(a)*r*1.05,u*.8,Math.cos(a)*r*1.05,2.4,.95,1.1]},
 (j,n)=>{const u=j/n,a=u*tau*2.5,r=.15+u;return [Math.sin(a)*r,Math.cos(a)*r,0,3.4,.3,.3]},
 (j,n)=>{const i=j%7,u=Math.floor(j/7)/Math.max(1,Math.ceil(n/7)-1),a=i/7*tau,r=.3+.85*u;return [Math.sin(a)*r,.75*u-.5*u*u+.25,Math.cos(a)*r,2.6,.8,.9]},
 (j,n)=>{const s=j%2?1:-1,u=(j>>1)/(n/2),row=(j>>1)%3,w=.25+u*1.25;return [s*w,.75*Math.sin(u*2.4)-row*.27*(.4+u),row*.06,2.6,.35,.8]}
];
const bits={
 pop({rnd,box,n,colors,shape='star'}){const R=clamp(Math.max(box.w,box.d,box.h)*.62,.3,1.7);
  return each(n,i=>{const a=i*2.4+rnd(),up=.7+rnd()*.9,out=.35+rnd()*.8,x=Math.sin(a)*out*R,z=Math.cos(a)*out*R,g=R*1.7,y0=box.h*(.45+rnd()*.35);
   return [shape,colors[i%colors.length],rnd()*.08,.9+rnd()*.6,R*(.07+rnd()*.06),(rnd()-.5)*9,t=>{const k=(1-Math.exp(-2.6*t))/2.6*1.9;return [x*k,y0+up*R*1.7*k-g*.5*t*t,z*k]}]})},
 rise({rnd,box,n,colors,shape='star'}){const R=clamp(Math.max(box.w,box.d,box.h)*.5,.3,2);
  return each(n,i=>{const a=i*2.4,r=Math.sqrt(rnd()),x=Math.sin(a)*r*box.w*.5,z=Math.cos(a)*r*box.d*.5,y0=box.h*(.3+rnd()*.6),v=R*(.45+rnd()*.4),s=rnd()*tau,big=shape==='wing'?.13:shape==='lamp'?.16:.09;
   return [shape,colors[i%colors.length],rnd()*.9,1.8+rnd()*1.1,R*(big+rnd()*.05),(rnd()-.5)*2.2,t=>[x+Math.sin(t*2.2+s)*R*.16,y0+v*t,z+Math.cos(t*1.7+s)*R*.12]]})},
 fall({rnd,box,n,colors,shape='petal'}){const R=clamp(Math.max(box.w,box.d,box.h)*.5,.25,2);
  return each(n,i=>{const a=i*2.4,r=Math.sqrt(rnd()),x=Math.sin(a)*r*box.w*.55,z=Math.cos(a)*r*Math.max(box.d,.3)*.55,y0=box.h*(.7+rnd()*.4),s=rnd()*tau,v=y0/(1.7+rnd()*.8);
   return [shape,colors[i%colors.length],rnd()*.8,y0/v,R*(.06+rnd()*.04),(rnd()-.5)*7,t=>[x+Math.sin(t*2.6+s)*R*.2,y0-v*t,z+Math.cos(t*2.1+s)*R*.16]]})},
 swirl({rnd,box,n,colors,shape='star'}){const R=clamp(Math.max(box.w,box.d)*.62,.16,1.9),H=Math.max(box.h,R*.9);
  return each(n,(i,u)=>{const wait=u*.75,q=.05+rnd()*.05;return [shape,colors[i%colors.length],wait,1.25,clamp(R*.24,.045,.2)*(.6+rnd()*.7),3,t=>{const a=t*5.2+u*tau*1.5,k=R*(1-.45*t/1.25);return [Math.sin(a)*k,H*(.02+q)+H*1.15*t/1.25,Math.cos(a)*k]}]})},
 splash({rnd,box,n,colors,shape='drop',low}){const R=clamp(Math.max(box.w,box.d)*.3,.2,.9),top=low?.12:box.h*.25,ox=(rnd()-.5)*box.w*.4,oz=(low?.18+rnd()*.2:rnd()*.3)*box.d;
  return each(n,i=>{const a=i*2.4,out=(.3+rnd()*.7)*R,up=1.6+rnd()*1.3,g=6.4;return [shape,colors[i%colors.length],rnd()*.07,2*up/g+.02,.035+rnd()*.025,0,t=>[ox+Math.sin(a)*out*t*1.5,top+up*t-g*.5*t*t,oz+Math.cos(a)*out*t*1.5]]})},
 mist({rnd,box,n,colors}){const R=clamp(Math.max(box.w,box.d,box.h)*.5,.15,1);
  return each(n,i=>{const a=rnd()*tau,v=.4+rnd()*.5;return ['puff',colors[i%colors.length],i*.05,1.1+rnd()*.5,R*(.2+rnd()*.16),0,t=>[Math.sin(a)*R*.5*t,box.h*.85+R*v*t,Math.cos(a)*R*.5*t],.4]})},
 // Sparks shoot up from two bowls and rain down again.
 jet({rnd,box,n,colors}){return [-1,1].flatMap(s=>each(n,(i,u)=>{const a=i*2.4,out=.12+rnd()*.42,up=5.2+rnd()*1.7;return ['star',colors[i%colors.length],u*.9,1.15+rnd()*.35,.13+rnd()*.1,3,t=>[s*box.w*.5+Math.sin(a)*out*t,box.h+up*t-3.1*t*t,Math.cos(a)*out*t]]}))},
 // Rockets climb one after the other and burst over the garden, low enough to be
 // in the picture when the player stands beside them.
 works({rnd,box,n=6,colors,rays=34,form=0}){
  const out=[];
  for(let k=0;k<n;k++){
   const wait=k*.62+rnd()*.2,x=(rnd()-.5)*6,z=(rnd()-.5)*5,top=4.2+rnd()*2.1,climb=.85,c=colors[k%colors.length],c2=colors[(k+2)%colors.length],size=1.7+rnd()*.9;
   out.push(['star',0xfff3c4,wait,climb,.17,6,t=>{const u=1-(1-t/climb)**2;return [x*u,box.h*.8+(top-box.h*.8)*u,z*u]}]);
   for(let j=0;j<4;j++)out.push(['star',0xffc65c,wait+.08+j*.07,.5,.07,0,t=>{const w=.08+j*.07,u=1-(1-w/climb)**2;return [x*u,box.h*.8+(top-box.h*.8)*u-.5*t,z*u]}]);
   out.push(['puff',c,wait+climb,.35,1.3,0,()=>[x,top,z],.35]);
   for(let j=0;j<rays;j++){
    const [dx,dy,dz,drag=3,fall=.55,longer=0]=(blooms[form]||blooms[0])(j,rays,rnd);
    out.push(['star',form===7?colors[Math.min(colors.length-1,Math.floor(Math.hypot(dx,dy)*3))]:j%3?c:c2,wait+climb+(form===5?j/rays*.5:0),1.35+longer+rnd()*.6,.18*(.7+rnd()*.6),2,t=>{const e=1-Math.exp(-drag*t);return [x+dx*size*e,top+dy*size*e-fall*t*t,z+dz*size*e]}])
   }
  }
  return out
 }
};
export const flights=Object.keys(bits);
// All the bits of one show. `few` thins it out for a weak phone.
export function showOf(show,box,{few=1,seed=5}={}){
 let roll=seed;const rnd=()=>(roll=(roll*16807)%2147483647)/2147483647;for(let i=0;i<3;i++)rnd();
 return show.flatMap(({kind,colors,shape,n=kind==='works'?6:12,low,form})=>bits[kind]({rnd,box,colors,shape,low,form,n:kind==='works'?Math.max(2,Math.round(n*Math.sqrt(few))):Math.max(3,Math.round(n*few)),rays:Math.max(9,Math.round(34*few))}))
}
// How big a bit is at u of its life: it appears at once and fades slowly.
const swell=u=>u<.14?u/.14:u>.6?Math.max(0,(1-u)/.4):1;

// ---- On the stage ---------------------------------------------------------------
// host: world, camera, cpu, low, baseOf(it): where its foot stands, bodyOf(it), changed().
export function magic(host){
 const shows=[],open=new Map(),sheets=new Map(),m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),z=new T.Vector3(0,0,1),roll=new T.Quaternion(),tone=new T.Color();
 const sheet=(alpha,c)=>{const key=alpha+(host.cpu?':'+c:'');if(!sheets.has(key))sheets.set(key,new T.MeshBasicMaterial({color:host.cpu?c:0xffffff,transparent:true,opacity:alpha,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide}));return sheets.get(key)};
 function burst(show,at,box,o={}){
  if(shows.length>(host.low?7:13))end(shows[0]);
  const list=showOf(show,box,{few:host.cpu?.28:host.low?.55:1,seed:1+Math.floor(performance.now())%99991,...o}),sets=new Map(),one={age:0,life:0,group:new T.Group(),sets:[]};
  for(const b of list){one.life=Math.max(one.life,b[2]+b[3]);const key=b[0]+'|'+(b[7]||1);if(!sets.has(key))sets.set(key,[]);sets.get(key).push(b)}
  one.group.position.set(at.x,at.y,at.z);one.group.rotation.y=at.a||0;
  for(const [key,all] of sets){
   const [name,alpha]=key.split('|');
   // The renderer without a GPU knows no copies of one mesh: it gets a few real ones.
   if(host.cpu){const set=all.map(b=>{const o=new T.Mesh(shapeOf(name),sheet(alpha*.92,b[1]));o.raycast=()=>{};one.group.add(o);return o});one.sets.push({all,set});continue}
   const mesh=new T.InstancedMesh(shapeOf(name),sheet(alpha*.95),all.length);mesh.frustumCulled=false;mesh.renderOrder=4;mesh.raycast=()=>{};
   all.forEach((b,i)=>mesh.setColorAt(i,tone.setHex(b[1])));one.group.add(mesh);one.sets.push({all,mesh})
  }
  host.world.add(one.group);shows.push(one);paint(one);host.changed()
 }
 function paint(one){
  // Every bit looks at the camera. The group itself may be turned with its piece.
  roll.copy(one.group.quaternion).invert().multiply(host.camera.quaternion);
  for(const {all,mesh,set} of one.sets){
   all.forEach((b,i)=>{
    const [name,,wait,life,size,spin,at]=b,t=one.age-wait,u=t/life,on=t>=0&&u<1;
    if(on)v.set(...at(t));const k=on?size*(name==='puff'?.5+u*.9:1)*swell(u):0,flap=name==='wing'?.25+.75*Math.abs(Math.sin(t*9+i)):name==='petal'||name==='paper'||name==='coin'?.35+.65*Math.abs(Math.cos(t*(2+i%3)+i)):1;
    q.setFromAxisAngle(z,name==='heart'||name==='note'||name==='wing'||name==='lamp'?Math.sin(t*2+i)*.3:spin*t+i).premultiply(roll);s.set(Math.max(1e-5,k*flap),Math.max(1e-5,k),Math.max(1e-5,k));
    if(set){const o=set[i];o.visible=on&&k>.001;if(o.visible){o.position.copy(v);o.quaternion.copy(q);o.scale.copy(s)}}
    else mesh.setMatrixAt(i,m.compose(on?v:v.set(0,-50,0),q,s))
   });
   if(mesh)mesh.instanceMatrix.needsUpdate=true
  }
 }
 function end(one){const i=shows.indexOf(one);if(i<0)return;shows.splice(i,1);one.group.removeFromParent();for(const {mesh} of one.sets)mesh?.dispose();host.changed()}
 const sizeOf=it=>{const {w,d,h}=items[it.id],k=it.s/100;return {w:w*k,d:d*k,h:h*k}},footOf=it=>({...host.baseOf(it),a:it.r*Math.PI/180});
 const flash=(it,show)=>burst(show,footOf(it),sizeOf(it));
 // Open or shut a piece. `hold` is how long it stays open, 0 until the next touch.
 function toggle(it,{hold=0,turn=0,every=0,show=null}={}){
  const b=host.bodyOf(it);if(!b)return false;const old=open.get(it.n),to=old&&old.to&&!hold?0:1;
  b.userData.trip??={run:0,rev:0,gait:0,steer:0};b.userData.trip.open??=0;
  open.set(it.n,{it,b,to,left:hold||Infinity,turn,every,next:every,show});host.changed();return !!to
 }
 return {
  burst,flash,toggle,
  // Everything one touch does. Says whether the piece is open now.
  cast(it){
   const p=spells[it.id];if(!p)return null;
   const now=p.open===undefined?null:toggle(it,{hold:p.open,turn:p.turn,every:p.every,show:p.every?p.show:null});
   if(now!==false)flash(it,p.show);return now
  },
  // One round of a longer game, see `plays`.
  round(it){const p=plays[it.id]||chores[it.id];if(!p?.show)return;flash(it,p.show);if(p.open)toggle(it,{hold:p.open})},
  shut(it){const o=open.get(it.n);if(o)o.to=0},
  isOpen:it=>!!open.get(it.n)?.to,
  get busy(){return shows.length>0||open.size>0},get opening(){return open.size>0},
  // What moves here, for the renderer that keeps the rest of the picture.
  loose:()=>[...shows.map(q=>q.group),...[...open.values()].flatMap(q=>q.b.userData.moves)],
  frame(dt,t){
   for(const [n,o] of open){
    // The body may have been drawn anew, in another colour, since the last frame.
    const b=host.bodyOf(o.it);if(!b){open.delete(n);continue}
    if(b!==o.b){b.userData.trip=o.b.userData.trip;o.b=b}
    const g=b.userData.trip;if((o.left-=dt)<0)o.to=0;
    g.open=clamp(g.open+(o.to?dt/1.15:-dt/.9),0,1);g.rev+=dt*o.turn*g.open;stir(b,t);
    if(o.every&&o.to&&(o.next-=dt)<0){o.next=o.every*(1+Math.random());flash(o.it,o.show);host.say?.(o.it)}
    if(!o.to&&g.open===0){open.delete(n);host.changed()}
   }
   for(const one of [...shows]){one.age+=dt;if(one.age>one.life)end(one);else paint(one)}
  },
  clear(){for(const one of [...shows])end(one);for(const o of open.values()){delete o.b.userData.trip}open.clear()},
  end(){this.clear();for(const k of sheets.values())k.dispose();sheets.clear()}
 }
}
