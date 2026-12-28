// One temperament for every companion: when it blinks, where it looks, how it
// gathers itself before a jump and settles after it. A species adds its own
// wings, tail and ears on top of the returned beat.
const length=1.35,danceLength=2.9,lift=.17,land=.74;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);

// The first and the resting frames are also baked into thumbnails and distant
// models, so neither may fall on a blink.
function blinking(t,id){
 const phase=(t+.5+id*.61%2.2)%4.3;
 return phase<.12||id%3===0&&phase>.23&&phase<.33
}
export function flick(t,id,rate=1.3){return Math.max(0,Math.sin(t*rate+id*1.7))**22}

export function temper(pet,id){
 let start=-9,action='';
 pet.animated=true;
 // `at` is the pet's own clock, for a scene that shifts it.
 pet.react=(kind,at=performance.now()/1000)=>{
  if(kind!=='pet'&&kind!=='play'&&!(kind==='dance'&&pet.dances))return false;
  start=at;action=kind;return true
 };
 return t=>{
  const dance=action==='dance',p=clamp((t-start)/(dance?danceLength:length)),active=p<1,play=active&&action!=='pet',loved=active&&action==='pet';
  const flight=clamp((p-lift)/(land-lift)),landing=clamp((p-land)/(1-land));
  const love=loved?Math.sin(Math.PI*p):0,hop=play?Math.sin(Math.PI*flight):0;
  let squash=.015*Math.sin(t*2.4+id);
  if(play){
   if(p<lift)squash=-.15*Math.sin(Math.PI*.5*p/lift);
   else if(p<land)squash=.11*Math.cos(Math.PI*flight)**2-.26*(1-clamp(flight*7));
   else squash=.11*(1-clamp(landing*5))-.2*Math.sin(Math.PI*landing)*(1-landing)
  }else if(loved)squash-=.05*love;
  // A sleeping pet breathes with its eyes shut and looks nowhere.
  const nap=pet.sleeping&&!active;
  return {p,play,loved,love,hop,squash,dance:active&&dance,burst:!active?0:loved?p*.999:p,
   spin:play?Math.PI*(dance?6:2)*smooth(flight):0,
   // Leans into the hand, with a small nuzzle.
   nuzzle:love*Math.sin(p*17),
   look:nap?0:.24*Math.sin(t*.62+id)**3,
   closed:nap||love>.22||!play&&blinking(t,id)}
 }
}
// Keep the soles on the ground while the body stretches around its centre.
export function stretch(rig,squash,foot,size=1){
 rig.scale.set(size*(1-squash*.5),size*(1+squash),size*(1-squash*.5));
 return foot*squash
}
