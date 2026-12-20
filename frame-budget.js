// Each scene owns its deadline. Measure the display callback cadence as well
// as rendered frames so intentionally skipped callbacks are not treated as lag.
export function frameBudget({max=60,initial=30,software=0}={}){
 let fps=software?1000/software:Math.min(initial,max);
 let next=0,last=0,callback=0,spare=0,late=0,stalls=0,scale=1,cooldown=0,heavy=0;
 function reset(){
  next=last=callback=spare=late=stalls=heavy=0
 }
 function due(now,force=false){
  const gap=callback?now-callback:0;
  // A suspended tab is a pause. Repeated 100–1000 ms frames are overload.
  if(gap>1250)reset();
  else if(!software){
   heavy=gap>=95?heavy+1:Math.max(0,heavy-1);
   if(heavy>=3&&now>=cooldown){
    scale=Math.max(.5,scale-.25);fps=Math.min(fps,30);
    late=spare=heavy=0;cooldown=now+1000
   }
  }
  callback=now;
  const interval=1000/fps;
  if(!software&&gap>0&&gap<300){
   // At 60 Hz one skipped refresh is not a reason to reduce quality.
   if(gap<=(fps<60||scale<1&&fps===60?18:12))spare++;
   else spare=Math.max(0,spare-12);
   if(gap>1.3*interval)late++;
   else late=Math.max(0,late-.35);
   if(now>=cooldown&&late>=5){
    if(scale>.75)scale=Math.max(.75,scale-.125);
    else if(fps>30)fps=fps>60?60:30;
    spare=late=0;cooldown=now+1250
   }
   if(spare>=150&&now>=cooldown){
    if(scale<1)scale=Math.min(1,scale+.125);
    else if(fps<max)fps=Math.min(max,fps<60?60:90);
    spare=0;cooldown=now+1750
   }
  }
  if(!force&&now+.9<next)return 0;
  const elapsed=last?now-last:interval;
  // Carry fractional time forward on displays such as 90/120/144 Hz.
  // A missed deadline never starts a burst of catch-up renders.
  next=(force||!next||now-next>interval*.8?now:next)+1000/fps;
  last=now;
  if(!software&&fps>30){
   stalls=elapsed>interval*1.42?stalls+1:Math.max(0,stalls-.5);
   if(stalls>=8){fps=fps>60?60:30;spare=stalls=0;cooldown=now+4500}
  }
  return Math.max(.0001,Math.min(.105,elapsed/1000))
 }
 return {due,reset,get scale(){return scale},get fps(){return fps}}
}
