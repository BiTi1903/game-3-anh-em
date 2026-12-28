// The drum kit that is played with the fingers: which piece lies where on the
// panel, which one a touch reaches, and how it looks when it is struck. Every key
// has a recording of its own in keys-kit.bin (scripts/sound/keys.py).
// x, y, r: hundredths of a panel that is 100 wide and `tall` high.
export const pads=[
 {key:36,name:'Trống đạp',hint:' ',x:60,y:73,r:16.5,kind:'kick'},
 {key:41,name:'Tom trầm',hint:'k',x:85,y:53,r:14.5,kind:'drum'},
 {key:38,name:'Trống con',hint:'f',x:39,y:50.5,r:14.3,kind:'snare'},
 {key:48,name:'Tom cao',hint:'t',x:38,y:19.5,r:12,kind:'drum'},
 {key:45,name:'Tom giữa',hint:'y',x:62.5,y:19.5,r:12,kind:'drum'},
 {key:42,name:'Chập khép',hint:'s',x:13.5,y:75,r:13,kind:'brass'},
 {key:46,name:'Chập mở',hint:'w',x:12.5,y:46,r:12,kind:'brass'},
 {key:49,name:'Chũm vang',hint:'q',x:13.5,y:16,r:13,kind:'brass'},
 {key:51,name:'Chũm ngân',hint:'o',x:87.5,y:19,r:12.3,kind:'brass'}
];
const tall=91;
export const padFor=letter=>pads.find(p=>p.hint===letter);
// A panel of another shape spreads the pieces a little, but keeps them round.
export function kitOn(w,h){
 const k=Math.min(w/100,h/tall),a=Math.min(w/100,k*1.5),b=Math.min(h/tall,k*1.35),left=(w-a*100)/2,top=(h-b*tall)/2;
 return pads.map(p=>({...p,x:left+p.x*a,y:top+p.y*b,r:p.r*k}))
}
// The piece under a finger. A near miss still counts, the space far between does not.
export function padAt(list,x,y){
 let best=null,near=1.3;for(const p of list){const d=Math.hypot(x-p.x,y-p.y)/p.r;if(d<near){near=d;best=p}}
 return best&&{pad:best,off:near}
}
const ring=(g,x,y,r,s=1)=>{g.beginPath();g.ellipse(x,y,r,r*s,0,0,7)};
// ago: seconds since this piece was struck. still: no swinging for whoever asked for less.
export function drawPad(g,p,ago,{still,letters}){
 const {x,y,r,kind}=p,hit=Math.max(0,1-ago/.32),brass=kind==='brass';
 g.save();g.translate(x,y);
 if(hit){g.shadowColor=brass?'#ffe39a':'#ff9fc4';g.shadowBlur=26*hit}
 if(brass){
  const swing=still?0:Math.exp(-ago*2.6)*Math.sin(ago*17)*.24;g.rotate(swing*.35);g.scale(1,1-Math.abs(swing));
  const c=g.createLinearGradient(-r,-r,r,r);c.addColorStop(0,'#fff0b8');c.addColorStop(.38,'#f0bf4e');c.addColorStop(.62,'#c98a22');c.addColorStop(1,'#ffe08a');
  g.fillStyle=c;ring(g,0,0,r);g.fill();g.shadowBlur=0;
  g.lineWidth=1;for(let i=1;i<6;i++){g.strokeStyle=i%2?'#8a5a1040':'#fff6d060';ring(g,0,0,r*(.32+i*.12));g.stroke()}
  // Light that runs across the metal.
  g.fillStyle='#fffbe666';for(const a of [-.95,2.2]){g.beginPath();g.moveTo(0,0);g.arc(0,0,r*.97,a,a+.34);g.fill()}
  ring(g,0,0,r*.2);g.fillStyle='#ffe9a6';g.fill();g.strokeStyle='#a8701c';g.stroke();
  if(p.key===42){g.lineWidth=3;g.strokeStyle='#8a5a10';ring(g,0,0,r-2);g.stroke()}
 }else{
  const push=still?0:hit*.045,wood=g.createLinearGradient(0,-r,0,r);wood.addColorStop(0,kind==='snare'?'#f5f1fa':'#ff8a7d');wood.addColorStop(1,kind==='snare'?'#a79fc0':'#b8322f');
  g.fillStyle=wood;ring(g,0,0,r);g.fill();g.shadowBlur=0;
  g.lineWidth=Math.max(1.5,r*.045);g.strokeStyle='#e9e6f2';ring(g,0,0,r*.955);g.stroke();
  // The screws that hold the skin.
  g.fillStyle='#fffdf7';for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;ring(g,Math.sin(a)*r*.93,Math.cos(a)*r*.93,Math.max(1.6,r*.045));g.fill()}
  const skin=g.createRadialGradient(-r*.25,-r*.3,r*.1,0,0,r*.86);skin.addColorStop(0,'#ffffff');skin.addColorStop(1,'#eadff0');
  g.fillStyle=skin;ring(g,0,0,r*(.84-push));g.fill();
  if(kind==='kick'){g.fillStyle='#ffd45e';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=r*(i%2?.17:.36);g.lineTo(Math.sin(a)*q,-r*.3-Math.cos(a)*q)}g.fill()}
  if(hit){g.globalAlpha=hit;g.fillStyle='#ff8cc0';ring(g,0,0,r*(.84-push));g.fill();g.globalAlpha=1}
 }
 if(hit&&!still){g.globalAlpha=hit;g.lineWidth=3*hit+.5;g.strokeStyle='#fff';ring(g,0,0,r*(1.02+.22*(1-hit)));g.stroke();g.globalAlpha=1}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#35205c';
 const size=Math.min(16,Math.max(12.5,r*.29)),low=kind==='kick'?r*.32:letters?r*.3:0;
 if(brass){g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#ffe9b0e0'}
 g.font='850 '+size+'px Nunito,sans-serif';if(brass)g.strokeText(p.name,0,low);g.fillText(p.name,0,low);
 if(letters){const word=p.hint===' '?'Cách':p.hint.toUpperCase(),at=kind==='kick'?r*.64:-r*.22;g.font='900 '+Math.min(22,r*.4)+'px Nunito,sans-serif';if(brass)g.strokeText(word,0,at);g.fillText(word,0,at)}
 g.restore()
}
