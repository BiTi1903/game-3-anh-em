// The selected companion gets the first place, including when visiting a friend.
export function companions(look,hatched=[]){
 const chosen=look?.[32],seen=new Set();
 if(chosen&&hatched.includes(chosen))seen.add(chosen);
 for(let i=hatched.length-1;i>=0&&seen.size<3;i--)if(hatched[i])seen.add(hatched[i]);
 return [...seen]
}
export function walkingLook(look){
 const clothes=[...(look||[])];
 clothes[32]=0;
 return clothes
}

// Winged pets fly. Aquatic pets glide on a lower wave above the path.
const wings=new Set([1,4,6,12,13,14,15,19,21,23,28,33,36,37,38]);
const fins=new Set([5,8,17,20,29,31]);
export function companionMotion(p,go,dt,t){
 const air=wings.has(p.id),swim=fins.has(p.id),phase=t*(swim?2.2:3.1)+p.id;
 const beat=go?Math.sin(12*t+p.id):0;
 const lift=air?.9+.1*Math.sin(phase):swim?.51+.085*Math.sin(phase):.086*Math.abs(beat);
 const lean=air||swim?.065*Math.sin(phase):beat*.055;
 p.rig.position.set(p.x,p.y-p.foot+lift,p.z);
 const rotation=p.rig.rotation;
 rotation.y=p.yaw;
 rotation.x+=((air&&go?.14:swim?.07*Math.cos(phase):0)-rotation.x)*Math.min(1,dt*10);
 rotation.z=lean
}

// Leave the middle of the chase camera clear for tall flying companions.
// Start on opposite flanks, then let the pathfinder find room near furniture.
const offsets=[1.12,-1.12,.18];
export function companionSpot(w,p,hero,taken,moveAside=false){
 const angle=moveAside?Math.atan2(p.z-hero.z,p.x-hero.x):-Math.PI/2-hero.yaw+offsets[p.slot];
 return w.beside(hero.f,hero.x,hero.z,taken,1.08,angle)
}

// A staggered replan keeps the group out of doorways and off the owner's feet.
// The same walkable cells handle indoor walls, furniture and changes of floor.
export function steerCompanion(p,hero,herd,ways,t){
 const distance=Math.hypot(hero.x-p.x,hero.z-p.z);
 if(t>=p.check&&!(hero.over&&hero.then===hero.over)){
  p.check=t+.36+p.slot*.06;
  // Finish the current staircase before replanning. A point halfway up it
  // cannot be used as a new starting cell on either floor.
  const end=p.path.at(-1),crossing=end&&end.f!==p.f;
  const close=hero.f===p.f&&distance<.86;
  const blocked=herd.some(o=>o!==p&&o.f===p.f&&o.slot<p.slot&&Math.hypot(o.x-p.x,o.z-p.z)<.72);
  const remaining=end&&hero.f===end.f?Math.hypot(end.x-hero.x,end.z-hero.z):Infinity;
  const onCourse=remaining>=.86&&remaining<1.75;
  if(!crossing&&!onCourse&&(close||blocked||hero.f!==p.f||distance>1.85+p.slot*.23||!ways().direct(p,hero))){
   const taken=[hero];
   for(const other of herd)if(other!==p){
    const end=other.path.at(-1)||other;
    if(end.f===hero.f)taken.push(end)
   }
   const w=ways(),to=companionSpot(w,p,hero,taken,close&&distance>.05);
   if(to){
    const route=w.pursue(p,to);
    if(route?.length)p.path=route
   }
  }
 }
 return Math.min(5.5,Math.max(2.15,distance*1.6))
}
