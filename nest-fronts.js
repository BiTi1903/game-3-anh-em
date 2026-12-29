// The two garden terraces in front of the island as land: where they lie, who may walk
// there, what may stand there and what of their own garden is in the way. No drawing:
// that is nest-terraces.js. They lie outside the lot and move with its front edge, so a
// plan measures what stands on them from the terrace (nest-plan.js).
const least=2.4,fence=1.23;
// Between the jetty and the waterfalls of nest-falls.js. a: half as wide, b: how deep,
// x: its middle, z: where it leaves the island.
const kept=new Map();
export function frontsOf(lot){
 if(kept.has(lot))return kept.get(lot);
 const X=lot.w/2+1.5,out=[];
 for(const [side,far] of [[-1,X*.62-1.2],[1,X*.52-1.4]]){const w=far-1.95;if(w>=least){const a=Math.min(4.3,w/2);out.push({side,a,b:Math.min(3.9,a*1.12+.35),x:side*(1.95+a),z:lot.d/2+1.38})}}
 kept.set(lot,out);return out
}
// Inside the outline that nest-terraces.js draws, `in` metres from its kerb.
const within=(t,x,z,inset=0)=>{const u=Math.abs(x-t.x)/(t.a-inset),v=(z-t.z)/(t.b-inset);return v>=0&&v<1&&u<1&&u**2.778+v**2.5<=1};
export const frontAt=(lot,x,z,inset=0)=>z<lot.d/2+1?undefined:frontsOf(lot).find(t=>within(t,x,z,inset));
// Where a piece ends up that a finger holds in front of the land: on the terrace when
// that is nearer than the lot. `p` is how far the piece reaches to its sides. Null: the lot.
export function frontSeat(lot,x,z,p){
 const edge=lot.d/2-.1;if(z<=edge+.7)return null;
 let best=null,far=Math.hypot(Math.max(0,Math.abs(x)-lot.w/2+.1),z-edge);
 for(const t of frontsOf(lot)){
  const mid={x:t.x,z:t.z+t.b*.42},ok=(a,b)=>fits(t,a,b,p);
  // Straight back to the middle of the terrace until all of the piece stands on it.
  let k=1;if(!ok(x,z)){let lo=0,hi=1;for(let i=0;i<14;i++){const m=(lo+hi)/2;ok(mid.x+(x-mid.x)*m,mid.z+(z-mid.z)*m)?lo=m:hi=m}k=lo*.99}
  const at={x:mid.x+(x-mid.x)*k,z:mid.z+(z-mid.z)*k},off=Math.hypot(at.x-x,at.z-z);
  if(off<far){far=off;best=at}
 }
 return best
}
// All four corners of a piece on the terrace. It may hang over the kerb a little.
export function fits(t,x,z,p){
 const w=Math.max(0,p.half-.18),d=Math.max(0,p.deep-.18);
 return within(t,x,z,.12)&&[[-w,-d],[w,-d],[-w,d],[w,d]].every(([a,b])=>within(t,x+a,Math.max(t.z,z+b))&&z+b>t.z-.12)
}

// ---- What of the garden itself is in the way --------------------------------------
// The garden of every style, left and right, as ovals: x and z in parts of a and b. Three
// numbers: a thing as wide as its radius times the size of the terrace. Four: a pond,
// its two radii in parts of a and b, too. Keep them next to what nest-terraces.js draws.
const lawn=[[0,.44,.35,.31],...[45,135,225,315].flatMap(g=>[-24,0,24].map(o=>{const u=(g+o)*Math.PI/180;return [Math.sin(u)*.7,.44+Math.cos(u)*.4,.14]})),[-.72,.44,.17],[.72,.44,.17]];
const solids={
 wood:[[[0,.2,.65,.07],[0,.44,.53,.07],[0,.68,.41,.07],[-.64,.36,.18],[-.8,.36,.08]],[[0,.44,.58]]],
 viet:[[[0,.46,.69,.36],[.52,.1,.22]],[[-.12,.42,.5,.3],[.72,.45,.26],[-.74,.2,.26]]],
 modern:[[[-.32,.44,.36,.31],[.32,.44,.36,.31],[-.67,.13,.16],[.67,.13,.16],[-.44,.84,.22],[0,.84,.22],[.44,.84,.22]],[[.1,.5,.68],[-.6,.46,.28],[.7,.4,.22]]],
 fairy:[[[-.54,.31,.28,.11],[0,.41,.34,.11],[.45,.5,.28,.11],[-.2,.12,.16],[.62,.42,.16]],[[-.56,.42,.05,.25],[.56,.42,.05,.25],[0,.28,.33,.06]]],
 crystal:[[[-.42,.42,.22],[.36,.34,.2],[.02,.68,.18],[-.72,.22,.3],[.7,.62,.28]],[[0,.45,.57,.31],[-.74,.3,.32],[.72,.3,.3]]],
 royal:[lawn,lawn],
 astral:[[[-.12,.42,.46,.27],[.62,.36,.44],[-.7,.6,.3],[.34,.76,.26]],[[-.36,.4,.14],[.42,.36,.14],[.06,.72,.12]]],
 sea:[[[.05,.44,.64,.35],[-.62,.26,.35],[-.72,.56,.3],[.72,.3,.35],[.52,.76,.26]],[[0,.45,.34,.33],[-.74,.26,.33],[.76,.62,.35],[-.6,.74,.24],[.66,.24,.1]]],
 phoenix:[[[0,.45,.69,.36],[-.76,.3,.08],[.62,.72,.08]],[[-.36,.4,.14],[.44,.34,.12],[.12,.74,.1],[-.7,.62,.18],[.74,.62,.08]]]
};
const bit=side=>side<0?1:2;
// Whether the garden that comes with the terrace still grows there.
export const planted=(home,side)=>!home.bare&&home.ground!==6&&!(home.cleared&bit(side));
export const clearFront=(home,side,on=true)=>{home.cleared=on?home.cleared|bit(side):home.cleared&~bit(side)};
// Whether something of it stands within `reach` of a point.
export function rooted(theme,t,x,z,reach=0){
 const s=Math.min(1.12,.45+t.a*.19),dx=x-t.x,dz=z-t.z;
 return (solids[theme]?.[t.side<0?0:1]||[]).some(([u,v,p,q])=>{const w=(q?p*t.a:p*s)+reach,d=(q?q*t.b:p*s)+reach;return ((dx-u*t.a)/w)**2+((dz-v*t.b)/d)**2<1})
}
// For nest-walk.js: how much deeper its map is, and whether feet may stand at a point in
// front of the lot. Null where the terraces have no say. One gap in the fence for each.
export const deeper=lot=>frontsOf(lot).reduce((n,t)=>Math.max(n,t.b),0);
export function footing(lot,level,wild,x,z,reach=0){
 const off=z-lot.d/2;if(off<=1)return null;
 for(const t of frontsOf(lot)){
  if(Math.abs(x-t.x)<=gapOf(t)&&off<1.75)return true;
  if(off>=fence+.2&&within(t,x,z,.26))return !(wild&&rooted(wild,t,x,z,reach))||Math.abs(x-t.x)<=gapOf(t)&&off<1.9
 }
 return off<fence+.17&&!frontsOf(lot).some(t=>level>1&&Math.abs(x-t.x)<t.a&&off>1.05)?null:false
}
// Half as wide as the way through the fence.
export const gapOf=t=>Math.min(.85,t.a*.42);
