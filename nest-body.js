import * as T from './three.module.min.js?v=46d17cac327c';
// How a body bends in Tổ Ấm: hands that reach a place, legs that hang over the edge
// of a seat, a head on a pillow, and the short way from one posture to the next.
// Lengths are those of the player model, which is 1.75 high and looks along +z.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Every joint that another screen needs. The order is part of a message.
export const joints=({joints:{spine,knees},limbs,wrists,top})=>[[spine.rotation,'x'],[spine.position,'y'],...knees.map(k=>[k.rotation,'x']),...limbs.flatMap(l=>[[l.rotation,'x'],[l.rotation,'z']]),...wrists.map(w=>[w.rotation,'x']),[top.rotation,'x'],[top.rotation,'y']];
// What the walk bends besides those.
const others=({joints:{spine},wrists,top})=>[[spine.rotation,'y'],[spine.rotation,'z'],[top.rotation,'z'],...wrists.map(w=>[w.rotation,'z'])];

// ---- Hands ----------------------------------------------------------------------
// Shoulder, elbow and palm of figure.js. The shoulder turns about x and z and the
// elbow about x, so three numbers put the palm on a point.
const elbowY=-.137,elbowZ=.041,palmY=-.123,palmZ=.037,arm=(e,s)=>[s*.064,elbowY+palmY*Math.cos(e)-palmZ*Math.sin(e),elbowZ+palmY*Math.sin(e)+palmZ*Math.cos(e)];
// i: 0 is the hand at -x, 1 the one at +x. The point is seen from the feet of the
// player, and the back may already be bent. Returns how far the palm stays away.
export function reach(actor,i,x,y,z){
 const s=i?1:-1,j=actor.joints,shoulder=actor.limbs[i*2+1],elbow=actor.wrists?.[i];
 if(j){const a=j.spine.rotation.x,c=Math.cos(a),n=Math.sin(a),dy=y-j.spine.position.y;y=.5+dy*c+z*n;z=z*c-dy*n}
 const px=x-s*.267,py=y-.868,pz=z,far=Math.hypot(px,py,pz)||.01;
 let lo=-2.55,hi=0;for(let k=0;k<14;k++){const e=(lo+hi)/2;Math.hypot(...arm(e,s))<far?lo=e:hi=e}
 const e=(lo+hi)/2,[hx,hy,hz]=arm(e,s),r=Math.hypot(hx,hy),full=Math.hypot(hx,hy,hz),k=Math.min(1,full/far),turn=Math.atan2(hy,hx),o=Math.acos(clamp(px*k/r,-1,1));
 const b=[-turn-o,-turn+o].map(wrap).sort((p,q)=>Math.abs(p)-Math.abs(q))[0],y2=hx*Math.sin(b)+hy*Math.cos(b);
 let a=wrap(Math.atan2(pz,py)-Math.atan2(hz,y2));if(a>1.2)a-=2*Math.PI;
 shoulder.rotation.set(a,0,b);elbow?.rotation.set(e,0,0);return Math.abs(far-full)
}

// ---- Resting --------------------------------------------------------------------
// t may be any clock. `fit` comes from restFit in nest-fit.js.
export function repose(actor,fit,t){
 const {limbs,top,wrists}=actor,j=actor.joints,leg=(i,hip,knee,wide)=>{limbs[i*2].rotation.set(hip,0,(i?1:-1)*wide);if(j)j.knees[i].rotation.x=knee};
 const spine=(x,y)=>{if(j){j.spine.rotation.set(x,0,0);j.spine.position.y=.5+y}};
 if(!fit||!wrists||!j){for(let i=0;i<2;i++){leg(i,fit?.kind==='lie'?0:-1.4,0,.09);limbs[i*2+1].rotation.set(0,0,(i?1:-1)*.12)}return}
 if(fit.kind==='lie'){
  // Slow breaths, hands folded on the belly, now and then the head rolls over.
  const breath=Math.sin(t*1.35),roll=Math.sin(t*.21)*.5;
  spine(0,breath*.004);for(let i=0;i<2;i++)leg(i,fit.leg,.06+.05*i,.05);
  for(let i=0;i<2;i++)reach(actor,i,(i?1:-1)*.11,.7+.03*i,.31+breath*.008);
  top.rotation.set(-.04,clamp(roll*1.6,-.4,.4),0)
 }else{
  // Every few seconds another habit: looking about, a hand on the armrest, legs that swing.
  const k=t*.115,turn=Math.floor(k),calm=soft(clamp((k-turn)*7,0,1)),mood=n=>[0,1,2,1,0,2][(n%6+6)%6],mix=(f)=>f(mood(turn-1))*(1-calm)+f(mood(turn))*calm;
  const breath=Math.sin(t*1.7)*.006,lean=fit.lean*(fit.back?mix(m=>m===1?.35:1):1);
  spine(fit.back?-lean:mix(m=>m===1?.1:.03),breath);
  const kick=fit.hang?mix(m=>m===2?1:.22):0,up=fit.kind==='recline';
  for(let i=0;i<2;i++){
   const s=i?1:-1,w=Math.sin(t*2.6+i*Math.PI)*kick;
   if(fit.hang)leg(i,-1.55,1.36+w*.34,.1);
   // Too deep for short legs: they lie on the cushion and the feet look over its edge.
   else leg(i,-1.53+fit.slope,(up?.04:.1)+(i?.06:0)+.04*Math.sin(t*1.1+i),.1);
   const rest=fit.arms[i],low=Math.sin(lean)*.3;
   if(up)reach(actor,i,s*.34,.42,-.02);
   else if(rest&&mix(m=>m===1?0:1)>.5)reach(actor,i,rest[0],.36+rest[1]+.1,.1);
   else reach(actor,i,s*(.17+.02*Math.sin(t*.5)),.645+breath,.2-low*.2)
  }
  top.rotation.set((up?.42:lean*.75)+mix(m=>m===1?.1:0),mix(m=>m===0?.34:m===2?-.3:0)+Math.sin(t*.6)*.1,0)
 }
}
// A rocking chair tips on its runners with whoever sits in it. `b` is the chair as
// it is drawn, `since` how long they have been sitting. rocked(b) sets it straight.
const tip=new T.Quaternion(),side=new T.Vector3();
export const rocks=id=>id==='rocker',rocked=b=>{b.rotation.x=0};
export function rock(b,a,since){
 const w=.085*Math.sin(since*1.9)*soft(clamp(since/2,0,1));b.rotation.order='YXZ';b.rotation.x=w;
 side.set(Math.cos(b.rotation.y),0,-Math.sin(b.rotation.y));tip.setFromAxisAngle(side,w);
 a.position.sub(b.position).applyQuaternion(tip).add(b.position);a.quaternion.premultiply(tip)
}
// Eyes stay shut after a while in bed. Call it after the face has been animated.
export function doze(actor,since){if(actor.lids&&since>1.6)actor.lids.scale.y=Math.max(.07,actor.lids.scale.y*(1-clamp((since-1.6)/1.2,0,1)))}

// ---- From one posture to the next -------------------------------------------------
// Keeps what was drawn last. When the player begins something else, the body goes
// there from its last posture instead of jumping.
export function easer(actor){
 const parts=[...joints(actor),...others(actor)],a=actor.a,last={v:parts.map(([o,k])=>o[k]),p:a.position.clone(),q:a.quaternion.clone(),s:a.scale.x};
 let key='',from=null,at=0,len=.4,hop=0;
 return {
  // `now` names what the player does. Longer ways take a little longer.
  step(now,dt,slow=false){
   if(now!==key){
    const far=last.p.distanceTo(a.position);
    from=key&&far<2.6?{v:last.v.slice(),p:last.p.clone(),q:last.q.clone(),s:last.s}:null;
    key=now;at=0;len=clamp(.3+far*.3,.34,.8)*(slow?1.35:1);hop=Math.abs(last.p.y-a.position.y)>.08?.07:0
   }
   if(from){
    at+=dt;const u=clamp(at/len,0,1),k=soft(u);
    if(u>=1)from=null;
    else{
     const y=a.position.y;a.position.lerpVectors(from.p,a.position,k);a.position.y=from.p.y+(y-from.p.y)*soft(clamp(u*1.35,0,1))+Math.sin(u*Math.PI)*hop;
     a.quaternion.slerpQuaternions(from.q,a.quaternion,k);a.scale.setScalar(from.s+(a.scale.x-from.s)*k);
     parts.forEach(([o,key],i)=>{o[key]=from.v[i]+(o[key]-from.v[i])*k})
    }
   }
   parts.forEach(([o,key],i)=>{last.v[i]=o[key]});last.p.copy(a.position);last.q.copy(a.quaternion);last.s=a.scale.x;return !!from
  },
  // The home around the player has moved.
  shift(x,z){last.p.x+=x;last.p.z+=z;if(from){from.p.x+=x;from.p.z+=z}}
 }
}

// ---- A blanket ---------------------------------------------------------------------
// It hangs on the player, so it goes wherever they lie and leaves with them. The
// colour is the one of the bed.
const across=16,along=20;
// Skirts, bows and thick shoes push the blanket up. How high they reach is read from
// their own corners, spread to the neighbours, so that nothing pokes through.
const spot=new T.Vector3(),into=new T.Matrix4(),most=.64;
function clothes(actor,fit,lift,rowOf){
 const c=Math.cos(fit.tilt),n=Math.sin(fit.tilt),grid=new Float32Array((along+1)*(across+1)),col=x=>(x/most+1)/2*across,skip=new Set([actor.top,actor.disc,actor.held,actor.step]);
 actor.a.updateWorldMatrix(true,true);const back=actor.a.matrixWorld.clone().invert();
 const look=o=>{
  if(!o.visible||skip.has(o))return;
  const p=o.isMesh&&o.geometry.attributes.position;
  if(p){
   into.multiplyMatrices(back,o.matrixWorld);
   for(let i=0;i<p.count;i++){
    spot.fromBufferAttribute(p,i).applyMatrix4(into);
    const h=spot.y*n+spot.z*c+lift,j=Math.round(rowOf(spot.y*c-spot.z*n)),k=Math.round(col(spot.x));
    // Wings lie beside the sleeper, not under the blanket.
    if(j>0&&j<=along&&Math.abs(spot.x)<.44&&spot.z>-.06&&spot.z<.55)for(let a=Math.max(0,j-1);a<=Math.min(along,j+1);a++)for(let b=Math.max(0,k-1);b<=Math.min(across,k+1);b++){const at=a*(across+1)+b;if(h>grid[at])grid[at]=h}
   }
  }
  for(const q of o.children)look(q)
 };
 look(actor.a);
 // Cloth hangs from the highest points down to the next ones.
 let cloth=grid;
 for(let pass=0;pass<7;pass++){
  const next=new Float32Array(cloth.length);
  for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
   let sum=0,at=j*(across+1)+i;for(const [a,b,w] of [[0,0,2],[0,1,1],[0,-1,1],[1,0,1],[-1,0,1]])sum+=w*(cloth[clamp(j+a,0,along)*(across+1)+clamp(i+b,0,across)]);
   next[at]=Math.max(grid[at],sum/6)
  }
  cloth=next
 }
 return (x,j)=>{const k=clamp(col(x),0,across),a=Math.floor(k),b=Math.min(across,a+1),row=j*(across+1),h=cloth[row+a]+(cloth[row+b]-cloth[row+a])*(k-a);return h+.03}
}
export function tuckIn(actor,fit,paint){
 if((actor.quilt?.userData.fit||null)===(fit?.cover?fit:null))return false;
 actor.quilt?.geometry.dispose();actor.quilt?.removeFromParent();actor.quilt=null;
 if(!fit?.cover)return true;
 const S=fit.S,c=Math.cos(fit.tilt),n=Math.sin(fit.tilt),pos=[],rgb=[],srf=[],idx=[],lift=(fit.y-fit.mat)/S;
 // Everything in lengths of the player: v along the bed from the feet to the head.
 const axis=v=>lift+v/c*n,head=.93,end=-.36,drop=fit.leg+fit.tilt,bump=v=>{
  const y=v/c;if(y>.56)return axis(v)+.29+.04*soft(clamp((y-.56)/.2,0,1));
  const legs=lift+.47*n-Math.sin(drop)*(.47-y)+.19,toes=lift+.47*n-Math.sin(drop)*.47+.29,hips=lift+.47*n+.31;
  return y>.12?legs+(hips+(y-.47)*n-legs)*soft(clamp((y-.2)/.16,0,1)):y>-.05?legs+(toes-legs)*soft(clamp((.12-y)/.1,0,1)):toes*(1-soft(clamp((-.05-y)/.15,0,1)))+.012
 };
 const pale=fit.cover.map(v=>v+(1-v)*.5),worn=clothes(actor,fit,lift,v=>1+(head-v/c)/(head-end)*(along-1));
 for(let j=0;j<=along;j++){
  // The first two rows are the sheet turned over the edge.
  const r=j<2?j:j,u=j<1?0:(j-1)/(along-1),v=j<1?(head+.012)*c:(head+(end-head)*u)*c;
  for(let i=0;i<=across;i++){
   const x=(i/across*2-1),side=fit.wide[x<0?0:1],W=Math.max(.52,Math.min(side,.64)),g=1-soft(clamp((Math.abs(x)*W-.24)/(W-.24),0,1)),fold=.007*Math.sin(x*9+v*7)*g+.006*Math.sin(v*23+x*3);
   let h=Math.max(.02+(bump(v)+.012)*g+fold,worn(x*W,j));if(j<1)h=Math.max(.012,h-.055);if(j===along||!i||i===across)h=.008;if(Math.abs(x)*W>side)h-=.1;
   // From the bed back to the player, who leans by `tilt`.
   const y=h-lift;pos.push(x*W,y*n+v*c,y*c-v*n);rgb.push(...(r<4?pale:fit.cover));srf.push(1,0,0)
  }
 }
 for(let j=0;j<along;j++)for(let i=0;i<across;i++){const a=j*(across+1)+i,b=a+across+1;idx.push(a,b,a+1,a+1,b,b+1)}
 const geo=new T.BufferGeometry();for(const [key,data] of [['position',pos],['color',rgb],['surf',srf]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
 geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
 const m=actor.quilt=new T.Mesh(geo,paint.solid);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};m.userData.fit=fit;actor.a.add(m);return true
}
// Slow breaths lift it a little.
export function breathe(actor,t){if(actor.quilt)actor.quilt.scale.z=1+.022*Math.sin(t*1.35)}
