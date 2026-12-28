// What is seen between two homes on a Tele: the player shoots through a stream of
// light while the next home is built behind it. It never shows a bar or a picture of a house.
// Everything is painted once and then only moved and faded by the browser, so it goes on
// while the page is busy.
const tau=Math.PI*2;
const tints={
 mist:['#123c68','#a9eaff','#ffffff'],lotus:['#0a3f45','#22efc2','#ffa2e8'],solar:['#4a1420','#ff763d','#ffe672'],prism:['#241a5c','#57eeff','#d89aff'],nova:['#1c1250','#9370ff','#62f4ff'],
 ray:['#0f2c5e','#49bdff','#ffe79b'],sakura:['#4b1742','#ff73b6','#ffddbd'],frost:['#0d2a63','#4c92ff','#99fcff'],rune:['#43210c','#ffa23b','#fff197'],aurora:['#1a1454','#936bff','#49ffd6'],
 phoenix:['#4a0f1e','#ff5a22','#ffd35a'],dragons:['#101a5a','#4a9dff','#ff9ae4'],astral:['#160b46','#8a5cff','#ffd978'],
 foxfire:['#2a1254','#c58bff','#ff9fd6'],swords:['#07323a','#4fe3d0','#ffe08a'],chronos:['#0d1b4c','#5fb4ff','#ffd46a']
};
const rnd=n=>{const q=Math.sin(n*127.1+31.7)*43758.5453;return q-Math.floor(q)};
const paint=(size,draw)=>{const el=document.createElement('canvas');el.width=el.height=size;draw(el.getContext('2d'),size/2);return el};
// Rays of light that run from the middle to the edge. Three of these grow one after another.
const rays=(size,base,high,n)=>paint(size,(c,m)=>{
 c.translate(m,m);c.globalCompositeOperation='lighter';c.lineCap='round';
 for(let i=0;i<150;i++){
  const k=n*500+i,a=rnd(k)*tau,r=m*(.12+.62*rnd(k+.3)),l=m*(.05+.24*rnd(k+.6))*(r/m+.35),w=(.6+2.6*rnd(k+.9)**3)*(size/900),x=Math.cos(a),y=Math.sin(a),far=Math.min(m*.99,r+l);
  const g=c.createLinearGradient(x*r,y*r,x*far,y*far),color=[base,high,'#ffffff'][i%3];g.addColorStop(0,color+'00');g.addColorStop(.75,color+'d0');g.addColorStop(1,'#ffffff');
  c.strokeStyle=g;c.lineWidth=w;c.beginPath();c.moveTo(x*r,y*r);c.lineTo(x*far,y*far);c.stroke();
  if(i%9===0){const s=w*5;const q=c.createRadialGradient(x*far,y*far,0,x*far,y*far,s*2);q.addColorStop(0,'#ffffff');q.addColorStop(.3,color+'90');q.addColorStop(1,color+'00');c.fillStyle=q;c.fillRect(x*far-s*2,y*far-s*2,s*4,s*4)}
 }
});
// Arms of mist that turn slowly around the middle.
const mist=(size,base,high)=>paint(size,(c,m)=>{
 c.translate(m,m);c.globalCompositeOperation='lighter';
 for(let arm=0;arm<5;arm++)for(let i=0;i<34;i++){
  const k=i/33,r=m*(.06+.80*k),a=arm*tau/5+k*3.1+(rnd(arm*40+i)-.5)*.34,s=m*(.07+.23*k),x=Math.cos(a)*r,y=Math.sin(a)*r,color=(arm+i%2)%2?base:high,g=c.createRadialGradient(x,y,0,x,y,s);
  g.addColorStop(0,color+'26');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)
 }
});
// key: the effect that is in use. cancel(): after a long wait the player may go back.
export function warp(key,cancel){
 const [deep,base,high]=tints[key]||tints.mist,el=document.createElement('div'),size=Math.min(1100,Math.max(620,Math.round(Math.max(innerWidth,innerHeight)*.8)));let shut=false;
 el.className='nsWarp';el.setAttribute('role','status');el.setAttribute('aria-label','Đang Tele');
 el.style.setProperty('--deep',deep);el.style.setProperty('--base',base);el.style.setProperty('--high',high);
 const swirl=mist(size>>1,base,high);swirl.className='swirl';el.append(swirl);
 for(let i=0;i<3;i++){const q=rays(size,base,high,i);q.className='rays';q.style.animationDelay=-i*.42+'s';el.append(q)}
 el.insertAdjacentHTML('beforeend','<i></i><p hidden>Mạng hơi chậm, chờ thêm chút nhé.</p><button type="button" hidden>Quay lại</button>');
 const slow=setTimeout(()=>{for(const q of el.querySelectorAll('p,button'))q.hidden=false},9000);
 const veil={
  get open(){return shut},
  step(){},
  close(){if(shut)return;shut=true;clearTimeout(slow);el.classList.add('gone');setTimeout(()=>el.remove(),420)}
 };
 el.querySelector('button').onclick=()=>{veil.close();cancel?.()};
 document.body.append(el);return veil
}
