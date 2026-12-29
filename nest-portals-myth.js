// The three mythical Tele effects, dearer than the masterpieces: a fox with nine tails, a
// sky full of swords and a clock that turns time back. Same units and the same rules as in
// nest-portals-grand.js: even on the left and right, fine drawing baked once.
import {bake,chance,clamp,glow,glowOf,mix,out,pi,star,step,tau,tools} from './nest-portals-kit.js?v=f7cd5cb4cf79';
// See `grand` in nest-portals-grand.js.
export const myths={foxfire:{long:5200,leave:2450,land:1400},swords:{long:5600,leave:2600,land:1690},chronos:{long:6000,leave:2800,land:1800}};
const shapeOn=c=>(points,fill,line,w=1)=>{c.beginPath();points.forEach((p,i)=>{if(!i)c.moveTo(...p);else if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p)});c.closePath();c.fillStyle=fill;c.fill();if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}};
const fadeOn=c=>(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g};
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(k))).toString(16).padStart(2,'0')).join('');

// ---- Cửu Vĩ Thiên Hồ ---------------------------------------------------------
// One tail, its root at the bottom. It is painted straight and bent when it is placed.
const tailLong=640,tailWide=232;
const furOf=k=>k<.45?blend('#4a1f96','#b88cf5',k/.45):k<.72?blend('#b88cf5','#ffd9f3',(k-.45)/.27):blend('#ffd9f3','#ffffff',(k-.72)/.28);
const tailOf=()=>bake('foxtail',tailWide,tailLong,c=>{
 const wide=k=>104*Math.sin(clamp(k*.94+.05)**1.25*pi)**.8*(1-.18*k)+5,y=k=>tailLong-10-k*(tailLong-34);
 // From the tip to the root, so that every tuft lies over the roots of the next.
 for(let row=0;row<64;row++){
  const k=1-row/63,w=wide(k);
  for(let i=0;i<17;i++){
   const n=row*31+i,side=(i-8)/8,x=116+side*w*.74,l=(46+34*chance(n))*(.55+.6*Math.sin(k*pi)),lean=side*(.62+.3*chance(n+3))*(1.05-k*.75),x2=x+Math.sin(lean)*l,y2=y(k)-Math.cos(lean)*l,h=6+5*chance(n+5);
   const g=c.createLinearGradient(x,y(k),x2,y2),tint=furOf(k+(chance(n+9)-.5)*.12-Math.abs(side)*.1);g.addColorStop(0,blend(tint,'#3b1686',.42));g.addColorStop(.6,tint);g.addColorStop(1,blend(tint,'#ffffff',.55));
   c.beginPath();c.moveTo(x-h,y(k)+4);c.quadraticCurveTo(x-h*.4+(x2-x)*.3,y(k)-l*.6,x2,y2);c.quadraticCurveTo(x+h*.9+(x2-x)*.3,y(k)-l*.45,x+h,y(k)+4);c.closePath();c.fillStyle=g;c.fill()
  }
 }
 // A few long shining hairs down the middle.
 c.globalCompositeOperation='lighter';
 for(let i=0;i<46;i++){const k=.1+.74*chance(i),x=116+(chance(i+70)-.5)*wide(k)*1.1,l=60+50*chance(i+20);c.beginPath();c.moveTo(x,y(k));c.quadraticCurveTo(x+(x-116)*.2,y(k)-l*.5,x+(x-116)*.12,y(k)-l);c.lineWidth=1.5;c.strokeStyle='#ffe9ff48';c.stroke()}
});
// What is made of many overlapping pieces fades as one picture: it is drawn aside first.
let aside=null;
function faded(c,a,draw){
 if(a<=.004)return;if(a>=1){draw(c);return}
 aside??=document.createElement('canvas');const {width,height}=c.canvas,q=aside.getContext('2d');
 if(aside.width!==width||aside.height!==height){aside.width=width;aside.height=height}else{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,width,height)}
 q.setTransform(c.getTransform());draw(q);c.save();c.globalAlpha*=a;c.setTransform(1,0,0,1,0,0);c.drawImage(aside,0,0);c.restore()
}
const tailAt=(c,i,open,t,fit,size)=>{
 const art=tailOf(),cuts=38,long=(226-Math.abs(i)*9)*size*(.2+.8*open),ds=long/cuts,high=tailLong/cuts,wide=66*size*(.45+.55*open)*fit**.2;let x=i*3.4*size,y=-52*size;
 for(let j=0;j<cuts;j++){
  const k=j/cuts,sign=Math.sign(i),a=i*.36*(.55+.72*k)*open-sign*.9*Math.max(0,k-.62)*open+Math.sin(t*22-k*3.6+Math.abs(i)*.9)*.3*k*(sign||.6);
  c.save();c.translate(x,y);c.rotate(a);c.drawImage(art,0,tailLong-(j+1)*high-3,tailWide,high+6,-wide/2,-ds-ds*3/high,wide,ds*(1+6/high));c.restore();
  x+=Math.sin(a)*ds;y-=Math.cos(a)*ds
 }
 return {x,y}
};
// The face looks straight at the player. Its middle is at (60,66) of a 120-unit picture.
const foxOf=()=>bake('fox',600,600,c=>{
 c.scale(5,5);c.translate(60,66);const shape=shapeOn(c),fade=fadeOn(c);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  // The ear: dark tip, fur of light inside.
  shape([[7,-24],[11,-46,29,-63],[42,-40,37,-10]],fade(10,-10,30,-62,'#ffffff','#f1dcff','#8a4fd6','#3f1a86'),'#ffffff',.8);
  shape([[14,-24],[17,-42,28,-54],[35,-38,32,-15]],fade(16,-14,28,-54,'#ffd2ec','#ff7fbe','#a43a9a'));
  for(let i=0;i<8;i++){const x=13+i*2.3,l=26-i*1.9;shape([[x-1.6,-15],[x-1,-26,x+4+i*.3,-15-l],[x+1.6,-24,x+2,-14]],fade(0,-14,0,-40,'#ffffff','#ffe6f8'),null)}
  // Tufts on the cheek, from the top to the chin.
  for(const [x,y,a,l,w] of [[30,-10,.02,17,11],[31,-3,.3,21,12],[29,4,.55,24,12],[25,11,.8,23,12],[19,18,1.02,20,11],[12,25,1.25,16,9]]){c.save();c.translate(x,y);c.rotate(a);shape([[-9,-w/2],[l*.4,-w*.62,l,1],[l*.35,w*.42,-9,w/2]],fade(-6,0,l,0,'#ffffff','#ecd8ff','#a97cf0'),'#ffffff',.5);c.restore()}
  c.restore()
 }
 shape([[0,-33],[14,-34,26,-25],[39,-14,36,2],[31,17,16,25],[9,37,0,39],[-9,37,-16,25],[-31,17,-36,2],[-39,-14,-26,-25],[-14,-34,0,-33]],fade(0,-34,0,38,'#f3e4ff','#ffffff','#ffffff','#fff1fa'),'#ffffff',.8);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  // Soft shade beside the bridge of the nose, then the eye with its red liner.
  shape([[3,-16],[9,2,8,20],[14,8,17,0],[10,-8,3,-16]],'#d9bdf540');
  shape([[5.5,3.6],[11,-7.6,27.5,-10.5],[25,2.6,14,6],[9,6.2,5.5,3.6]],'#c1123f');shape([[24,-8],[31,-13,35,-19],[33,-8,24,-3]],'#c1123f');
  shape([[8,3],[13,-5.6,24.6,-7.6],[22,2,14,4.4],[10.6,4.8,8,3]],fade(8,-7,22,4,'#fff6b8','#ffc93c','#ff8a1e'),'#3a0c36',1);
  c.beginPath();c.ellipse(16.4,-1.4,1.6,4.7,.24,0,tau);c.fillStyle='#2a0620';c.fill();c.beginPath();c.arc(18.6,-4,1.35,0,tau);c.fillStyle='#ffffff';c.fill();
  shape([[6,-12],[14,-21,24,-19],[15,-16,7,-9.4]],'#c1123f');
  shape([[33,2],[25,6.4,19,13],[27,10.4,33.4,6.6]],'#e02a55');shape([[30,10],[23,13.4,18,19],[25,17.4,29,14.4]],'#e02a55');
  c.beginPath();c.moveTo(0,31);c.quadraticCurveTo(5,34.6,10.6,29.4);c.lineWidth=1.2;c.strokeStyle='#5a1a4a';c.stroke();
  shape([[5.6,31.6],[7.6,31.4],[7,35.6]],'#ffffff','#c9a6e8',.3);
  c.lineWidth=.6;c.strokeStyle='#ffffffd0';for(let i=0;i<3;i++){c.beginPath();c.moveTo(11,25+i*2);c.quadraticCurveTo(26,21+i*5,42,23+i*8);c.stroke()}
  c.restore()
 }
 shape([[-4.6,24.4],[0,22.4,4.6,24.4],[3.6,29,0,30],[-3.6,29,-4.6,24.4]],fade(0,23,0,30,'#7a3066','#2a0a2c'));
 c.beginPath();c.moveTo(0,30);c.lineTo(0,31.6);c.lineWidth=1;c.strokeStyle='#5a1a4a';c.stroke();
 // A flame of red on the brow, and a drop of gold with a stone on a chain.
 shape([[0,-31],[5,-24,4.2,-18],[3,-13,0,-9],[-3,-13,-4.2,-18],[-5,-24,0,-31]],'#d3184a');for(const s of [-1,1])shape([[s*3.4,-13],[s*8.6,-18,s*8,-25],[s*11.6,-17,s*4,-10]],'#d3184a');
 c.beginPath();c.moveTo(-27,-27);c.quadraticCurveTo(0,-15,27,-27);c.lineWidth=2;c.strokeStyle='#ffce54';c.stroke();c.lineWidth=.7;c.strokeStyle='#fffbe0';c.stroke();
 c.drawImage(glowOf('#6fe8ff'),-13,-34,26,26);shape([[0,-29],[6,-21.6],[0,-13],[-6,-21.6]],'#ffd76a','#fff7d0',.8);shape([[0,-26.4],[4,-21.6],[0,-16],[-4,-21.6]],fade(-3,-26,3,-16,'#ffffff','#5fe6ff','#2a78ff'))
});
// The breast: long fur that falls from the chin and thins out where the player stands.
const ruffOf=()=>bake('ruff',480,520,c=>{
 for(let row=26;row>=0;row--)for(let i=0;i<19;i++){
  const n=row*23+i+500,k=row/26,side=(i-9)/9,x=240+side*(70+84*Math.sin(clamp(k*.8+.16)*pi)),y=24+k*300,l=(70+56*chance(n))*(.7+.4*k),lean=side*(.62-.3*k)+(chance(n+4)-.5)*.2,h=9+6*chance(n+6),x2=x+Math.sin(lean)*l,y2=y+Math.cos(lean)*l;
  const tint=blend(k<.5?'#ffffff':'#e4c9ff','#9a68e6',Math.abs(side)*.45+k*.5),g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,blend(tint,'#6a3cc0',.24));g.addColorStop(.7,tint);g.addColorStop(1,'#ffffff');
  c.globalAlpha=1-k*.55;c.beginPath();c.moveTo(x-h,y-5);c.quadraticCurveTo(x-h*.5+(x2-x)*.4,y+l*.5,x2,y2);c.quadraticCurveTo(x+h+(x2-x)*.3,y+l*.45,x+h,y-5);c.closePath();c.fillStyle=g;c.fill()
 }
});
const wispOf=()=>bake('wisp',96,160,c=>{
 c.drawImage(glowOf('#4a8cff'),-14,34,124,124);
 for(const [k,color] of [[1,'#3a55ff'],[.78,'#36b8ff'],[.52,'#aef6ff'],[.28,'#ffffff']]){c.save();c.translate(48,140);c.scale(k,k);c.beginPath();c.moveTo(0,4);c.bezierCurveTo(-40,2,-36,-46,-14,-66);c.quadraticCurveTo(-16,-88,4,-128);c.quadraticCurveTo(4,-96,18,-74);c.bezierCurveTo(38,-46,38,2,0,4);c.globalAlpha=.8;c.fillStyle=color;c.fill();c.restore()}
});
const petalOf=()=>bake('petal',48,48,c=>{const shape=shapeOn(c);shape([[24,44],[2,26,14,6],[20,4,24,12],[28,4,34,6],[46,26,24,44]],fadeOn(c)(24,4,24,44,'#fff0f8','#ff9fd0','#e2589f'),'#fff',1)});
function foxfire(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal}=tools(c,t,view),{tilt,reach,left,right,fit,tall,own}=view,size=Math.min(fit*1.05,tall*1.12),side=Math.min(own?560:200,Math.max(left,right));
 const woke=step(.24,.36,t),gone=step(.8,.97,t),y=-178*size,breath=Math.sin(t*20)*1.6;
 night(step(0,.1,t)*(1-step(.82,1,t)),'#3a1264','#0b0322');
 ground('foxfire','#a35cff','#ffb0e6',9*2,out((t-.02)*5)*(1-gone*.3),t*1.1);
 // Nine flames light up one after another and go around, half of them behind the player.
 const wisps=front=>add(()=>{for(let i=0;i<9;i++){
  const lit=out((t-.03-i*.02)*9)*(1-gone);if(lit<=0)continue;const a=i*tau/9+t*4.4-pi/2,z=Math.sin(a);if(z>0!==front)continue;
  const r=mix(98,150*fit,step(.24,.5,t)),x=Math.cos(a)*r,h=z*r*tilt*.72-mix(8,50,step(.24,.5,t))+Math.sin(t*26+i*2)*5,k=(24+5*z)*lit*(.9+.1*Math.sin(t*70+i*3));c.drawImage(wispOf(),x-k*.6,h-k*1.75,k*1.2,k*2);glow(c,x,z*r*tilt,k*1.5,'#5a7dff',k*1.5*tilt)
 }});
 wisps(false);
 add(()=>{alpha(woke*(1-gone),()=>{glow(c,0,-150*size,270*size,'#8a3cff');glow(c,0,-170*size,150*size,'#ff7ad0')});for(let i=0;i<54;i++){const s=i%2?-1:1,r=(1.6+3.6*chance(i+9))*woke*(1-gone)*(.6+.4*Math.sin(t*36+i));if(i%6)glow(c,s*chance(i)*side,-chance(i+50)*reach,r,'#ffcdf2');else star(c,s*chance(i)*side,-chance(i+50)*reach,r*3.2,'#e6b8ff')}});
 shaft(48,'#8a4cff','#ffc8f2',0,step(.12,.22,t)*(1-step(.34,.6,t)));
 // The outer tails lie behind the inner ones. They open in pairs, like a fan.
 const tips=[];
 faded(c,1-gone,c=>{for(const n of [4,3,2,1,0])for(const i of n?[-n,n]:[0]){const open=out((t-.17-n*.022)*4.4);if(open>0){const p=tailAt(c,i,open*(1-gone*.45),t,fit,size);tips.push([p.x,p.y,open])}}});
 add(()=>{for(const [x,h,open] of tips){glow(c,x,h,34*size*open*(1-gone),'#ffb8f0');star(c,x,h,(9+4*Math.sin(t*40+x))*open*(1-gone),'#ffd9fa')}});
 alpha(woke*(1-gone),()=>{const w=104*size,h=w*1.083;c.drawImage(ruffOf(),-w/2,y+16*size+breath*.5,w,h)});
 reveal();
 alpha(step(.22,.31,t)*(1-gone),()=>{
  const k=mix(.7,1,out((t-.22)*8))*(1+gone*.2),w=124*size*k;c.save();c.translate(0,y+breath);c.drawImage(foxOf(),-w/2,-w*.55,w,w);
  // The eyes flare up when the player is there.
  const flare=clamp(1-Math.abs(t-.36)/.07)+.24;add(()=>{for(const s of [-1,1]){glow(c,s*16.4*w/120,-1.4*w/120,20*size*flare,'#ffb52e');if(flare>.4)star(c,s*16.4*w/120,-1.4*w/120,30*size*flare,'#ffe08a')}});c.restore()
 });
 // On the way up the player passes in front of the face.
 if(view.air?.y>.8)reveal();
 wisps(true);
 shock((t-.265)*3,'#ff9fe0');shock((t-.34)*3,'#8a7bff',260);alpha((1-Math.abs(t-.25)/.045)*.7,()=>add(()=>glow(c,0,-90,250,'#ffe0fa')));
 for(let i=0;i<30;i++){const f=(t*1.25+chance(i>>1))%1,s=i%2?-1:1,x=s*(20+chance((i>>1)+8)*Math.min(190,side)+Math.sin(f*8+(i>>1))*12),h=-(1-f)*Math.min(reach,320);alpha(Math.sin(f*pi)*step(.1,.25,t)*(1-step(.9,1,t)),()=>{c.translate(x,h);c.rotate(s*(f*7+(i>>1)));c.scale(1,.55+.45*Math.sin(f*17+i));c.drawImage(petalOf(),-6,-6,12,12)})}
 sparks(36,{colors:['#d9a4ff','#8fc4ff','#ffc0ec'],wide:140*fit,high:Math.min(reach,300),size:7});
 if(gone)add(()=>{for(let i=0;i<70;i++){const s=i%2?-1:1,q=out(gone);glow(c,s*(chance(i)*170+q*46)*size,-60*size-chance(i+40)*200*size-q*80,8*(1-gone)*(.5+chance(i+9)),i%3?'#c78bff':'#8fd4ff')}})
}

// ---- Vạn Kiếm Quy Tông -------------------------------------------------------
const steels={jade:['#0d5a5e','#5fe6d2','#eafffb','#2fd6c0'],gold:['#8a4a12','#ffd25e','#fffbe0','#ffb52e'],sky:['#1c3f8e','#7ab8ff','#f2f9ff','#4a90ff']};
// A straight sword, its point at the top.
const swordOf=kind=>bake('sword'+kind,168,840,c=>{
 const [deep,base,high,aura]=steels[kind],shape=shapeOn(c),fade=fadeOn(c),gold=fade(30,0,138,0,'#8c4d14','#ffd873','#fffbe2','#ffcf5a','#a55f1a');c.translate(84,0);
 c.shadowColor=aura;c.shadowBlur=20;shape([[0,10],[21,70],[19,574],[-19,574],[-21,70]],high);c.shadowBlur=0;
 for(const s of [-1,1]){shape([[0,10],[s*21,70],[s*19,574],[s*6.5,574],[s*6.5,84]],s<0?fade(-21,0,-6,0,'#ffffff',base):fade(6,0,21,0,deep,base,'#ffffff'));}
 shape([[0,24],[6.5,84],[6.5,574],[-6.5,574],[-6.5,84]],fade(0,20,0,574,high,base,deep));
 // Signs cut into the middle of the blade.
 c.lineWidth=2;c.strokeStyle=high;for(let i=0;i<9;i++){const y=140+i*46;c.beginPath();if(i%3===0){c.moveTo(0,y-12);c.lineTo(4,y);c.lineTo(0,y+12);c.lineTo(-4,y);c.closePath()}else if(i%3===1){c.arc(0,y,4,0,tau);c.moveTo(0,y-14);c.lineTo(0,y-6);c.moveTo(0,y+6);c.lineTo(0,y+14)}else{c.moveTo(-4,y-9);c.lineTo(4,y-3);c.lineTo(-4,y+3);c.lineTo(4,y+9)}c.stroke()}
 // Guard: two wings of gold around a stone.
 for(const s of [-1,1]){c.save();c.scale(s,1);shape([[0,560],[24,566,36,584],[52,590,74,566],[72,604,44,614],[26,618,14,634],[0,634]],gold,'#fff6cc',2);shape([[12,582],[34,602,56,594],[34,614,12,604]],'#8c4d14a0');c.restore()}
 c.drawImage(glowOf(aura),-34,566,68,68);shape([[0,574],[15,598],[0,624],[-15,598]],fade(-10,576,10,622,'#ffffff',base,deep),'#fffbe0',2);
 shape([[-10,632],[10,632],[9,752],[-9,752]],fade(-10,0,10,0,deep,base,deep));c.lineWidth=3;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-10,642+i*12);c.lineTo(10,650+i*12);c.moveTo(10,642+i*12);c.lineTo(-10,650+i*12);c.strokeStyle='#ffe6a0b0';c.stroke()}
 c.beginPath();c.arc(0,768,18,0,tau);c.fillStyle=gold;c.fill();c.lineWidth=2;c.strokeStyle='#fff6cc';c.stroke();c.beginPath();c.arc(0,768,8,0,tau);c.fillStyle=base;c.fill();
 // Two silk cords.
 for(const s of [-1,1]){c.beginPath();c.moveTo(0,786);c.quadraticCurveTo(s*14,804,s*7,834);c.lineWidth=5;c.strokeStyle=aura;c.stroke();c.lineWidth=1.6;c.strokeStyle=high;c.stroke()}
});
// (x,y) is the point, a: where it points, 0 is up. sunk: the share that is in the ground.
const swordAt=(c,kind,x,y,long,a=0,sunk=0)=>{const w=long*.2;c.save();c.translate(x,y);c.rotate(a);c.drawImage(swordOf(kind),0,840*sunk,168,840*(1-sunk),-w/2,0,w,long*(1-sunk));c.restore()};
const taijiOf=()=>bake('taiji',420,420,c=>{
 c.translate(210,210);c.shadowColor='#4fe3d0';c.shadowBlur=12;
 c.beginPath();c.arc(0,0,190,0,tau);c.fillStyle='#062a34d8';c.fill();c.shadowBlur=0;
 c.beginPath();c.arc(0,0,190,-pi/2,pi/2);c.arc(0,95,95,pi/2,-pi/2,true);c.arc(0,-95,95,pi/2,-pi/2);c.closePath();c.fillStyle='#e8fff8d8';c.fill();
 for(const [y,color] of [[-95,'#e8fff8'],[95,'#07303a']]){c.beginPath();c.arc(0,y,26,0,tau);c.fillStyle=color;c.fill()}
 for(const [r,w,color] of [[190,7,'#ffe08a'],[202,2,'#ffffff']]){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
});
function swords(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal}=tools(c,t,view),{tilt,reach,left,right,fit,tall,own}=view,size=Math.min(fit*1.06,tall*1.1),side=Math.min(own?520:190,Math.max(left,right));
 const gone=step(.8,.96,t),fall=clamp((t-.17)/.13)**2,hit=t>.3?Math.exp(-(t-.3)*26)*Math.sin((t-.3)*150)*5:0,rise=gone**2*(reach+160),y=-158*size-rise;
 night(step(0,.1,t)*(1-step(.84,1,t)),'#06343c','#020d18');
 ground('swords','#22cdb8','#ffe08a',8,out((t-.02)*5),t*1.3);
 alpha(out((t-.05)*5)*(1-gone),()=>{c.scale(1,tilt);c.rotate(t*3.2);c.drawImage(taijiOf(),-46,-46,92,92)});
 // Light streams down where the great sword will come from.
 shaft(44,'#1fb8a8','#fff0b0',0,step(.08,.17,t)*(1-step(.36,.66,t)));
 add(()=>{alpha(step(.28,.4,t)*(1-gone),()=>{glow(c,0,y,250*size,'#0c7c78');c.globalAlpha*=.4;glow(c,0,y,130*size,'#ffcf6a')})});
 // Wheels of swords open one after another behind the player and turn against each other.
 for(const [n,r,long,kind,from,turn] of [[24,132,64,'sky',.44,-1.5],[18,82,78,'jade',.37,2],[12,30,82,'gold',.31,-2.6]]){
  const open=out((t-from)*5.5);if(open<=0)continue;
  alpha(Math.min(1,open*1.4)*(1-step(.9,1,gone)),()=>{c.translate(0,y);c.rotate(t*turn+(1-open)*1.4*Math.sign(turn));for(let i=0;i<n;i++){c.save();c.rotate(i*tau/n);swordAt(c,kind,0,-(r*open+long)*size,long*size);c.restore()}})
 }
 // The great sword: it falls from the sky, quivers, and leaves with the others.
 const great=Math.min(reach+30,318*Math.max(size,.8));
 alpha(step(.17,.2,t)*(1-gone),()=>{
  const h=mix(-reach-great,2,fall)-rise*.8;add(()=>{if(t<.32)for(let i=0;i<9;i++)glow(c,0,h-i*great*.12,40-i*2.4,i%2?'#ffe08a':'#4fe3d0')});
  c.save();c.rotate(hit*.004);swordAt(c,'gold',0,h,great,pi,.045);c.restore();add(()=>{c.globalAlpha*=.16+.6*Math.exp(-Math.max(0,t-.3)*18);glow(c,0,h-great*.5,great*.16,'#ffc25a',great*.62)})
 });
 reveal();
 // Swords rain down around the circle and stay in the ground for a while.
 const rain=front=>{for(let i=0;i<30;i++){
  const m=i>>1,s=i%2?-1:1,z=chance(m+70)*2-1;if(z>0!==front)continue;const start=.3+chance(m)*.34,f=clamp((t-start)/.055),out2=step(.76,.9,t);if(!f||t<start)continue;
  const x=s*(74+chance(m+20)*Math.min(130,side-60)),g=z*62*tilt,long=(70+26*chance(m+5))*size,h=mix(-reach-40,g,f*f)-out2**2*(reach+80);
  alpha(1-step(.8,1,out2),()=>{swordAt(c,['jade','sky','gold'][m%3],x,h,long,pi,f<1?0:.12);add(()=>{if(f<1){const l=90,q=c.createLinearGradient(0,h-long-l,0,h-long);q.addColorStop(0,'#5fe6d200');q.addColorStop(1,'#d8fff8b0');c.fillStyle=q;c.fillRect(x-1.6,h-long-l,3.2,l)}const k=(t-start-.055)*9;if(k>0&&k<1){c.globalAlpha=1-k;c.beginPath();c.ellipse(x,g,34*out(k),34*out(k)*tilt,0,0,tau);c.lineWidth=2;c.strokeStyle='#bffff2';c.stroke();star(c,x,g-4,20*(1-k),'#d8fff8')}})})
 }};
 // Small ones stand in a ring around the player from the start, then join the sky.
 const cage=front=>alpha(step(.04,.12,t)*(1-step(.3,.42,t)),()=>{for(let i=0;i<12;i++){const a=i*tau/12+t*9,z=Math.sin(a);if(z>0!==front)continue;const lift=step(.26,.42,t)*160;swordAt(c,i%2?'jade':'gold',Math.cos(a)*92,z*92*tilt-78-out((t-.04)*6)*14-lift,62)}});
 rain(false);cage(false);cage(true);rain(true);
 shock((t-.3)*2.8,'#ffe08a',360);shock((t-.34)*2.8,'#4fe3d0',280);alpha((1-Math.abs(t-.305)/.04)*.85,()=>add(()=>glow(c,0,-70,270,'#fff4cc')));
 add(()=>{if(t>.3&&t<.62)for(let i=0;i<34;i++){const k=clamp((t-.3)/.3),s=i%2?-1:1,q=out(k),x=s*q*(50+chance(i)*150),h=-Math.sin(k*pi)*(20+chance(i+9)*110);glow(c,x,h,6*(1-k)*(.6+chance(i+4)),i%3?'#ffdf8a':'#8ffff0')}});
 sparks(42,{colors:['#7af5e2','#ffe08a','#bfe4ff'],wide:145*fit,high:Math.min(reach,320),speed:1.3,size:6.5});
 // At the end they are one point of light high above.
 alpha(1-Math.abs(t-.93)/.06,()=>add(()=>star(c,0,-Math.min(reach-20,300),120*fit,'#c8fff4')))
}

// ---- Đồng Hồ Thời Không ------------------------------------------------------
const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const goldOn=c=>fadeOn(c)(0,-320,0,320,'#fffbe0','#ffd566','#b9742a','#ffe08c','#fff6cc');
const dialOf=()=>bake('dial',760,760,c=>{
 c.translate(380,380);c.scale(1.18,1.18);const gold=goldOn(c),ring=(r,w,color=gold)=>{c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
 const deep=c.createRadialGradient(0,0,10,0,0,300);deep.addColorStop(0,'#3a6be0f0');deep.addColorStop(.4,'#1a2f96f0');deep.addColorStop(.8,'#0b1450f2');deep.addColorStop(1,'#070b34f6');c.beginPath();c.arc(0,0,300,0,tau);c.fillStyle=deep;c.fill();
 // A small sky in the glass.
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<420;i++){const arm=i%3,k=i/420,r=22+k*176,a=arm*tau/3+k*5+(chance(i)-.5)*.7,x=r*Math.cos(a),y=r*Math.sin(a),s=1+chance(i+7)**4*7;if(i%7===0)c.drawImage(glowOf(i%2?'#4aa0ff':'#a86cff'),x-s*6,y-s*6,s*12,s*12);c.beginPath();c.arc(x,y,s*.36,0,tau);c.fillStyle=i%4?'#cfe4ff':'#ffe9b0';c.fill()}c.restore();
 c.shadowColor='#ffb84a';c.shadowBlur=12;ring(300,17);c.shadowBlur=0;ring(300,7,'#14225e');ring(311,2,'#fff8d8');ring(288,2,'#fff8d8');ring(218,3);ring(212,1,'#fff8d8');ring(118,2.4);ring(74,5);ring(66,1.2,'#fff8d8');
 for(let i=0;i<60;i++){c.save();c.rotate(i*tau/60);c.fillStyle=i%5?'#ffe7a8':'#ffffff';c.fillRect(i%5?-1:-2.4,-286,i%5?2:4.8,i%5?9:16);c.restore()}
 for(let i=0;i<48;i++){c.save();c.rotate(i*tau/48);c.fillStyle=i%2?'#ffd97a':'#7fe6ff';c.beginPath();c.arc(0,-300,2.6,0,tau);c.fill();c.restore()}
 c.textAlign='center';c.textBaseline='middle';c.font='700 46px Georgia,"Times New Roman",serif';
 numerals.forEach((n,i)=>{c.save();c.rotate(i*tau/12);c.translate(0,-246);c.shadowColor='#ffb84a';c.shadowBlur=14;c.fillStyle=gold;c.fillText(n,0,0);c.shadowBlur=0;c.lineWidth=1.1;c.strokeStyle='#fffbe0';c.strokeText(n,0,0);c.restore()});
 // Filigree between the two inner rings.
 for(let i=0;i<12;i++){c.save();c.rotate(i*tau/12);c.lineWidth=2.4;c.strokeStyle=gold;for(const s of [-1,1]){c.beginPath();c.moveTo(0,-122);c.bezierCurveTo(s*34,-138,s*30,-178,0,-206);c.stroke();c.beginPath();c.arc(s*15,-150,6.4,0,tau);c.stroke()}c.beginPath();c.moveTo(0,-206);c.lineTo(5,-196);c.lineTo(0,-184);c.lineTo(-5,-196);c.closePath();c.fillStyle='#8ff0ff';c.fill();c.restore()}
});
const gearOf=n=>bake('gear'+n,420,420,c=>{
 c.translate(210,210);const gold=fadeOn(c)(0,-200,0,200,'#fff3c4','#e8a93c','#7c4312','#d8963a','#ffe9a8'),teeth=[24,18,12][n];c.shadowColor='#ffae3c';c.shadowBlur=9;
 c.beginPath();for(let i=0;i<teeth;i++)for(const [a,r] of [[-.27,170],[-.17,198],[.17,198],[.27,170]]){const q=(i+a)*tau/teeth;c.lineTo(Math.cos(q)*r,Math.sin(q)*r)}c.closePath();
 c.moveTo(128,0);c.arc(0,0,128,0,tau,true);c.fillStyle=gold;c.fill('evenodd');c.shadowBlur=0;c.lineWidth=2.4;c.strokeStyle='#fff4cc';c.stroke();
 for(let i=0;i<6;i++){c.save();c.rotate(i*tau/6);c.beginPath();c.moveTo(-15,-36);c.quadraticCurveTo(-6,-84,-17,-134);c.lineTo(17,-134);c.quadraticCurveTo(6,-84,15,-36);c.closePath();c.fillStyle=gold;c.fill();c.strokeStyle='#fff4cc';c.lineWidth=1.6;c.stroke();c.restore()}
 for(const [r,w,color] of [[150,3,'#8a4d16'],[40,17,gold],[49,1.6,'#fff4cc'],[31,1.6,'#fff4cc']]){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 for(let i=0;i<teeth/2;i++){const a=i*tau/teeth*2;c.beginPath();c.arc(Math.cos(a)*150,Math.sin(a)*150,5,0,tau);c.fillStyle=i%2?'#8ff0ff':'#fff0b8';c.fill()}
});
// Points up, turns around (60,440) of its picture.
const handOf=big=>bake('hand'+big,120,520,c=>{
 c.translate(60,440);const shape=shapeOn(c),gold=fadeOn(c)(-30,0,30,0,'#a55f1a','#ffe08c','#fffdf0','#ffcf5a','#a55f1a'),l=big?1:.68;c.shadowColor='#ffcf6a';c.shadowBlur=14;
 shape([[-7,20],[-5,-150*l],[-24,-196*l,0,-252*l],[24,-196*l,5,-150*l],[7,20]],gold,'#fffbe0',1.6);
 shape([[-4,-246*l],[-15,-288*l,0,-428*l],[15,-288*l,4,-246*l]],gold,'#fffbe0',1.6);c.shadowBlur=0;
 shape([[0,-170*l],[-10,-200*l,0,-232*l],[10,-200*l,0,-170*l]],big?'#6fe6ff':'#ff9ae0','#ffffff',1.4);
 shape([[-6,14],[-20,44,0,72],[20,44,6,14]],gold,'#fffbe0',1.4);c.beginPath();c.arc(0,0,21,0,tau);c.fillStyle=gold;c.fill();c.lineWidth=2;c.strokeStyle='#fffbe0';c.stroke();c.beginPath();c.arc(0,0,9,0,tau);c.fillStyle='#5fe0ff';c.fill()
});
// The clock is broken into these pieces: [inner radius, outer radius, from, to].
const shards=[];for(const [a,b,n] of [[0,.4,5],[.4,.72,9],[.72,1.06,14]])for(let i=0;i<n;i++)shards.push([a,b,i*tau/n+a,(i+1)*tau/n+a]);
const numeralOf=i=>bake('numeral'+i,128,96,c=>{c.translate(64,48);c.drawImage(glowOf('#ffb83c'),-60,-46,120,92);c.textAlign='center';c.textBaseline='middle';c.font='700 46px Georgia,"Times New Roman",serif';c.fillStyle=fadeOn(c)(0,-20,0,20,'#fffef0','#ffd566','#ffae3a');c.fillText(numerals[i],0,2);c.lineWidth=1.4;c.strokeStyle='#ffffff';c.strokeText(numerals[i],0,2)});
function chronos(c,t,view){
 const {alpha,add,night,ground,shock,shaft,sparks,reveal}=tools(c,t,view),{tilt,reach,left,right,fit,tall,own}=view,size=Math.min(fit,tall*1.06),side=Math.max(left,right);
 // The pieces fly together, time runs back and stops at twelve, then goes on.
 const whole=step(.04,.21,t),broken=step(.8,.97,t),y=-172*size,R=134*size,back=1-clamp((t-.05)/.25),on=clamp((t-.42)/.38),shown=step(.03,.13,t)*(1-step(.9,1,t));
 night(step(0,.1,t)*(1-step(.84,1,t)),'#10236e','#040720');
 ground('chronos','#3f7dff','#ffd46a',12,out((t-.02)*5)*(1-broken*.3),t<.3?-t*9:-2.7+(t-.3)*1.6);
 add(()=>{alpha(shown,()=>{glow(c,0,y,R*2.4,'#2f62ff');glow(c,0,y,R*1.5,'#ffb84a')});for(let i=0;i<64;i++){const s=i%2?-1:1,r=(1.5+3.4*chance(i+9))*shown*(.6+.4*Math.sin(t*32+i)),x=s*chance(i)*Math.min(own?560:210,side),h=-chance(i+50)*reach;if(i%6)glow(c,x,h,r,'#cfe0ff');else star(c,x,h,r*3.2,'#ffe2a0')}});
 // Wheels stand out behind the rim. Those that touch turn against each other.
 const turn=t<.3?-back*back*9:on*5;
 alpha(step(.12,.26,t)*(1-broken),()=>{for(const [n,x,h,r,way] of [[0,1.02,-.5,.5,1],[1,1.08,.42,.42,-1.33],[2,.56,-1.06,.34,-1.5],[2,1.44,.02,.24,2]])for(const s of [-1,1]){c.save();c.translate(s*x*R,y+h*R);c.rotate(turn*way*s);const q=r*R*mix(.5,1,step(.12,.28,t));c.drawImage(gearOf(n),-q,-q,q*2,q*2);c.restore()}});
 const dial=(a=1)=>{const r=R*1.076;c.globalAlpha*=a;c.drawImage(dialOf(),-r,-r,r*2,r*2)};
 alpha(shown,()=>{
  c.translate(0,y);
  if(whole>=1&&!broken)dial();
  else shards.forEach(([a,b,from,to],i)=>{
   const m=(from+to)/2,own2=whole<1?1-clamp(whole*1.5-chance(i)*.5):broken**1.3,far=own2*(110+240*chance(i+30))*size,x=Math.cos(m)*far,h=Math.sin(m)*far-(whole<1?own2*40:-own2*own2*60);
   c.save();c.globalAlpha*=1-own2*.75;c.translate(x,h);const mx=Math.cos(m)*(a+b)/2*R,my=Math.sin(m)*(a+b)/2*R;c.translate(mx,my);c.rotate(own2*(chance(i+60)-.5)*7);c.scale(1-own2*.35,Math.cos(own2*3*chance(i+80))||.1);c.translate(-mx,-my);
   c.beginPath();c.arc(0,0,b*R*1.03,from-.012,to+.012);if(a)c.arc(0,0,a*R,to+.012,from-.012,true);else c.lineTo(0,0);c.closePath();c.save();c.clip();dial();c.restore();if(own2>.01){c.lineWidth=1.4;c.strokeStyle='#dff2ff';c.stroke()}c.restore()
  })
 });
 // Every hand leaves a fan of light behind while it hurries.
 const hands=step(.12,.2,t)*(1-step(.78,.84,t));
 alpha(hands,()=>{c.translate(0,y);for(const [big,speed,k] of [[false,1,.62],[true,6,.94]]){const a=t<.3?back**2*speed*tau*.75:on*speed*.55,fast=t<.3?back:0;for(let i=fast>.1?7:0;i>=0;i--){c.save();c.globalAlpha*=i?.15*(1-i/8):1;c.rotate(a+i*fast*.09*(big?1:.4));const l=R*k*520/428,w=l*120/520;c.drawImage(handOf(big),-w/2,-l*440/520,w,l);c.restore()}}});
 shaft(46,'#3f7dff','#ffeab0',0,step(.16,.29,t)*(1-step(.38,.64,t)));
 reveal();
 // The hours circle around the player on a slanted road, the near ones in front.
 const ring=step(.2,.34,t)*(1-broken),q=mix(60,132*fit,ring),lean=Math.max(.16,tilt*.5);
 alpha(ring*.8,()=>add(()=>{for(const [k,w] of [[1,1.6],[1.1,.8]]){c.beginPath();c.ellipse(0,-58,q*k,q*k*lean,0,0,pi);c.lineWidth=w;c.strokeStyle='#ffe2a0';c.stroke()}}));
 numerals.map((_,i)=>{const a=i*tau/12+(t<.3?-(t-.3)*14:(t-.3)*3.4);return {i,x:Math.cos(a)*q,z:Math.sin(a)}}).sort((a,b)=>a.z-b.z).forEach(p=>{if(p.z<0&&Math.abs(p.x)<44)return;const k=(27+8*p.z)*fit;alpha(ring*(p.z<0?.6:Math.abs(p.x)<26?.45:1),()=>c.drawImage(numeralOf(p.i),p.x-k,-58+p.z*q*lean-k*.75,k*2,k*1.5))});
 shock((t-.3)*2.8,'#ffd46a',360);shock((t-.345)*2.8,'#5fb4ff',280);shock((t-.39)*2.8,'#fff4cc',210);alpha((1-Math.abs(t-.3)/.04)*.8,()=>add(()=>{glow(c,0,y,270,'#fff0c0');star(c,0,y,210*size,'#ffe9b0')}));
 alpha(1-Math.abs(t-.82)/.05,()=>add(()=>star(c,0,y,190*size,'#cfe8ff')));
 // Golden dust hangs in the air, runs up while time goes back and falls once it goes on.
 sparks(44,{colors:['#ffd46a','#8fd0ff','#fff2c0'],wide:150*fit,high:Math.min(reach,320),fall:t>.42,speed:t<.3?1.8:.9,size:6.5})
}
export const mythActs={foxfire,swords,chronos};
