// Use one device from character creation through the lobby. The gate knows
// only the last device's effect volume, never which account last used it.
let device;
const key='anh3.gate-volume';
export function audioDevice(){
 if(!device||device.state==='closed')device=new AudioContext({latencyHint:'interactive'});
 return device
}
export function gateVolume(user){
 try{localStorage.setItem(key,String(user.sound?(user.fxVolume??85):0))}catch{}
}
export function gateAudio(root){
 let volume=85,last=-1;
 try{volume=Math.max(0,Math.min(100,Number(localStorage.getItem(key)??85)))}catch{}
 if(!volume)return;
 root.addEventListener('click',e=>{
  const button=e.target.closest?.('button:enabled');
  if(!button||button.id==='watchFilm'||document.hidden)return;
  try{
   const ctx=audioDevice(),now=ctx.currentTime;
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(now-last<.055)return;
   last=now;
   const osc=ctx.createOscillator(),env=ctx.createGain();
   const hz=button.dataset.slot?659:button.dataset.camera?440:523;
   osc.frequency.setValueAtTime(hz,now);
   osc.frequency.exponentialRampToValueAtTime(hz*.89,now+.09);
   env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(volume*.00075,now+.006);
   env.gain.exponentialRampToValueAtTime(.00001,now+.132);
   osc.connect(env);env.connect(ctx.destination);osc.start(now);osc.stop(now+.14)
  }catch{} // Login also works without Web Audio.
 },true)
}
