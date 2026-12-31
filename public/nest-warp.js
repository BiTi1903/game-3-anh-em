// What is seen between two homes on a Tele: light falls straight down past
// the player while the next home is built behind it. It never shows a bar or a picture of a house.
// Everything is painted once and then only moved and faded by the browser, so it goes on
// while the page is busy.
const tints={
 mist:['#123c68','#a9eaff','#ffffff'],lotus:['#0a3f45','#22efc2','#ffa2e8'],solar:['#4a1420','#ff763d','#ffe672'],prism:['#241a5c','#57eeff','#d89aff'],nova:['#1c1250','#9370ff','#62f4ff'],
 ray:['#0f2c5e','#49bdff','#ffe79b'],sakura:['#4b1742','#ff73b6','#ffddbd'],frost:['#0d2a63','#4c92ff','#99fcff'],rune:['#43210c','#ffa23b','#fff197'],aurora:['#1a1454','#936bff','#49ffd6'],
 phoenix:['#4a0f1e','#ff5a22','#ffd35a'],dragons:['#101a5a','#4a9dff','#ff9ae4'],astral:['#160b46','#8a5cff','#ffd978'],
 foxfire:['#2a1254','#c58bff','#ff9fd6'],swords:['#07323a','#4fe3d0','#ffe08a'],chronos:['#0d1b4c','#5fb4ff','#ffd46a']
};
const rnd=n=>{const q=Math.sin(n*127.1+31.7)*43758.5453;return q-Math.floor(q)};
const paint=(w,h,draw)=>{const el=document.createElement('canvas');el.width=w;el.height=h;el.live=true;draw(el.getContext('2d'));return el};
// Light that falls straight down. The picture is two equal halves, one above the other, so
// that moving it down by one half starts it again without a seam. near: 0 far to 1 close.
const rain=(w,h,base,high,n,near)=>paint(w,h*2,c=>{
 c.globalCompositeOperation='lighter';
 for(let i=0,count=Math.round(w/(8+12*near));i<count;i++){
  const k=n*500+i,x=(i+.15+.7*rnd(k))/count*w,y=rnd(k+.3)*h,l=h*(.12+.2*rnd(k+.6))*(.6+near),t=(.7+2.2*rnd(k+.9)**3)*(.6+near*.9),color=[base,high,'#ffffff'][i%3],bright=i%7===0;
  for(const at of [y-h,y,y+h,y+h*2]){
   const g=c.createLinearGradient(0,at-l,0,at);g.addColorStop(0,color+'00');g.addColorStop(.75,color+'b8');g.addColorStop(1,'#ffffff');
   c.fillStyle=g;c.fillRect(x-t/2,at-l,t,l);
   if(bright){const r=t*4,q=c.createRadialGradient(x,at,0,x,at,r);q.addColorStop(0,'#ffffff');q.addColorStop(.3,color+'90');q.addColorStop(1,color+'00');c.fillStyle=q;c.fillRect(x-r,at-r,r*2,r*2)}
  }
 }
});
// Upright curtains of light, the same on the left and on the right.
const curtains=(base,high)=>paint(480,8,c=>{
 c.globalCompositeOperation='lighter';
 for(let i=0;i<9;i++)for(const side of [-1,1]){
  const x=240+side*(18+i*26+rnd(i)*12),r=16+rnd(i+.5)*26,color=i%2?base:high,g=c.createLinearGradient(x-r,0,x+r,0);
  g.addColorStop(0,color+'00');g.addColorStop(.5,color+['58','54','4e','46','3a','2c','20','16','0e'][i]);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,0,r*2,8)
 }
});
// The sheets of light are painted while the home still loads, and kept: painting them when the
// player is already in the air would stop the picture just then.
const sheets=new Map();
function sheetsOf(key){
 const [,base,high]=tints[key]||tints.mist,k=Math.min(1,1000/Math.max(innerWidth,innerHeight)),w=Math.round(innerWidth*k),h=Math.round(innerHeight*k),name=[key,w,h].join();
 let list=sheets.get(name);
 if(!list){sheets.clear();const veils=curtains(base,high);veils.className='curtains';list=[veils,...[0,1,2].map(i=>{const q=rain(w,h,base,high,i,i/2);q.className='rain';q.style.animationDuration=1.5-i*.42+'s';return q})];sheets.set(name,list)}
 return list
}
export const warmWarp=key=>{sheetsOf(key)};
// key: the effect that is in use. cancel(): after a long wait the player may go back.
// x: where on the screen the player left, so that the shaft stands in the same place.
export function warp(key,cancel,x){
 const [deep,base,high]=tints[key]||tints.mist,el=document.createElement('div');let shut=false;
 el.className='nsWarp';el.setAttribute('role','status');el.setAttribute('aria-label','Đang Tele');
 el.style.setProperty('--deep',deep);el.style.setProperty('--base',base);el.style.setProperty('--high',high);
 el.append(...sheetsOf(key));
 el.insertAdjacentHTML('beforeend','<i></i><p hidden>Mạng hơi chậm, chờ thêm chút nhé.</p><button type="button" hidden>Quay lại</button>');
 if(x>0&&x<innerWidth)el.querySelector('i').style.left=x+'px';
 const slow=setTimeout(()=>{for(const q of el.querySelectorAll('p,button'))q.hidden=false},9000);
 const veil={
  get open(){return shut},
  step(){},
  close(){if(shut)return;shut=true;clearTimeout(slow);el.classList.add('gone');setTimeout(()=>el.remove(),420)}
 };
 el.querySelector('button').onclick=()=>{veil.close();cancel?.()};
 document.body.append(el);return veil
}
