// The jointed body of a game: team kit, a light copy for far away, and the gait.
import {espresso,group,navy,pi} from './model-colors.js?v=84ef87604b26';
import {gait} from './locomotion.js?v=84ef87604b26';

export function chefTeamKit(kit,who){
 const {cyl,bar,ball,box}=kit;
 const {hero,ear,earType,silly,top,limbs,pack,a,bag,apron}=who;
 // Team headset, padded cuffs and utility belt share the rig's opaque
 // batches. Preserve hats, jewellery and custom facial accessories.
 const accent=hero%2?0x5ff6ec:0xffcd52,band=0x233050;
 if(!ear&&!earType&&!silly){
  for(const u of [-1,1]){
   const pad=group(top,.433*u,-.017,.045);
   pad.rotation.z=pi/2;
   cyl(pad,0,0,0,.149,.112,band,.149,10);
   cyl(pad,0,-.061*u,0,.111,.041,accent,.111,10);
   cyl(pad,0,-.086*u,0,.064,.018,band,.064,8);
   bar(top,[.46*u,.053,.07],[.368*u,.318,.038],.034,band)
  }
  bar(top,[.46,-.094,.085],[.378,-.192,.332],.014,band);
  ball(top,.356,-.192,.344,.052,.026,.029,band)
 }
 for(const u of [-1,1]){
  const arm=limbs[u<0?1:3];
  bar(arm,[u*.034,-.126,.038],[u*.052,-.196,.059],.109,band);
  bar(arm,[u*.047,-.172,.052],[u*.054,-.191,.059],.112,accent);
  if(!pack)box(a,u*.201,.685,-.184,.076,.445,.116,band)
 }
 cyl(a,0,.49,0,.283,.079,band,.283,12);
 box(a,0,.491,.285,.129,.083,.045,accent);
 for(const u of [-1,1])box(a,.214*u,.491,.208,.113,.116,.074,band);
 if(!bag){
  box(a,0,.683,-.283,.414,.456,.222,band,.065);
  box(a,0,.67,-.398,.323,.252,.049,apron);
  box(a,0,.729,-.426,.244,.031,.015,accent)
 }
}

export function chefRide(kit,who){
 const {box,ball,batch}=kit;
 const {a,limbs,cloth,color,skin,arenaKit,style,bottom,boot,rig,actor,knees,move,top}=who;
 // Rigid joint hierarchy. Clothing travels with the same joint as its body part.
 const close=group(a),spine=group(close,0,.5,0),torso=group(spine,0,-.5,0);
 for(const node of [...a.children])if(node!==close){
  (node===limbs[0]||node===limbs[2]?close:torso).add(node)
 }
 // A small silhouette at distance keeps the player's colour, hair and facing.
 const far=group(a),boots=[];
 box(far,0,.69,0,.54,.56,.44,cloth);
 ball(far,0,1.31,-.035,.48,.465,.46,color,8);
 ball(far,0,1.24,.138,.416,.333,.334,skin,8);
 box(far,0,1.525,.256,.72,.144,.242,color);
 if(arenaKit){
  box(far,0,.5,0,.58,.084,.47,navy);
  box(far,0,.69,-.29,.425,.42,.215,navy)
 }
 for(const u of [-1,1]){
  box(far,.16*u,1.26,.446,.093,.124,.04,espresso);
  box(far,.317*u,.708,0,.132,.341,.19,cloth);
  if(style===1||style===2)ball(far,.45*u,1.466,0,.161,.19,.18,color,6);
  const foot=group(far,.13*u,.45,0);
  box(foot,0,-.154,0,.19,.29,.19,bottom||navy);
  box(foot,0,-.36,.04,.23,.15,.31,boot);batch(foot);boots.push(foot)
 }
 batch(far);far.visible=false;
 const stride=gait();
 if(rig==='kitchen')actor.joints={close,spine,knees};
 actor.ride=(x,z,yaw,dt,distance,busy=false,aim=0)=>{
  const p=stride(x,z,yaw,dt,a.scale.y,busy,aim);
  far.visible=distance>(far.visible?8:9)*a.scale.y;
  close.visible=!far.visible;
  if(!far.visible){
   move(.51*p.swing,false);
   spine.position.y=.5+p.rise;
   spine.rotation.set(p.lean-p.pitch*.23,-p.swing*.13,p.roll);
   top.rotation.set(-p.lean-p.pitch*.38,p.swing*.09,-p.roll*.68);
  }
  for(let i=0;i<2;i++){
   const sign=i===0?1:-1,leg=far.visible?boots[i]:limbs[2*i];
   const bend=Math.max(0,sign*p.lift)*.77;
   leg.rotation.set(sign*p.swing*.54-bend*.47,0,-sign*p.strafe*.46);
   if(!far.visible){
    knees[i].rotation.x=bend;
    limbs[i*2+1].rotation.x=-sign*p.swing*.49*(1-p.carry)-p.carry*.96
   }
  }
  return p
 };
 // The part that moves and is drawn from close by.
 return close
}
