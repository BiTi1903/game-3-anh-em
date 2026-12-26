// Both the wearer and visitors use the same owned, equipped pet. Slot 0 means none.
export function equippedPet(look,hatched=[]){
 const id=look?.[32];
 return Number.isInteger(id)&&id>0&&hatched.includes(id)?id:0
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

// Keep the middle of the chase camera free. Walk around furniture if needed.
export function companionSpot(w,p,hero,moveAside=false){
 const angle=moveAside?Math.atan2(p.z-hero.z,p.x-hero.x):-Math.PI/2-hero.yaw+1.12;
 return w.beside(hero.f,hero.x,hero.z,[hero],1.08,angle)
}

export function steerCompanion(p,hero,ways,t){
 const distance=Math.hypot(hero.x-p.x,hero.z-p.z);
 if(t>=p.check&&!(hero.over&&hero.then===hero.over)){
  p.check=t+.36;
  // Replan after leaving the stairs, never from a cell between floors.
  const end=p.path.at(-1),crossing=end&&end.f!==p.f;
  const close=hero.f===p.f&&distance<.86;
  const remaining=end&&hero.f===end.f?Math.hypot(end.x-hero.x,end.z-hero.z):Infinity;
  const onCourse=remaining>=.86&&remaining<1.75;
  if(!crossing&&!onCourse&&(close||hero.f!==p.f||distance>1.85||!ways().direct(p,hero))){
   const w=ways(),to=companionSpot(w,p,hero,close&&distance>.05);
   const route=to&&w.pursue(p,to);
   if(route?.length)p.path=route
  }
 }
 return Math.min(5.5,Math.max(2.15,distance*1.6))
}
