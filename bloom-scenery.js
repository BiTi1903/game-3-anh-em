import {bloomMaps} from './bloom-rules.js?v=2c122a5ac62c';

// What grows around each board, in the order of bloomMaps.
const lands=[
 ['sea','palm','shell'],['meadow','tree','flower'],['snow','pine','crystal'],['meadow','mushroom','flower'],
 ['night','lantern','tree'],['night','tree','crystal'],['meadow','bamboo','flower'],['meadow','candy','flower'],
 ['cloud','cloud','tree'],['lava','rock','crystal'],['night','crystal','rock'],['sea','coral','shell'],
 ['sand','cactus','rock'],['night','tree','mushroom'],['night','lantern','crystal'],['snow','pine','rock'],
 ['sea','palm','rock'],['night','planet','crystal']
];
export function tone(color,k){
 const n=parseInt(color.slice(1,7),16),to=k<0?0:255,a=Math.abs(k);
 return '#'+[16,8,0].map(s=>Math.round((n>>s&255)*(1-a)+to*a).toString(16).padStart(2,'0')).join('')
}
const disc=(c,x,y,r,color,ry=r)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,7);c.fill()};
const path=(c,color,...p)=>{
 c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);
 c.fill()
};
const block=(c,x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
// Puffs lit from the upper left, the same light as the tiles.
function puffs(c,list,color){
 for(const [k,dx,dy] of [[-.24,0,.07],[0,0,0],[.2,-.06,-.09]]){
  const paint=tone(color,k);
  for(const [x,y,r] of list)disc(c,x+dx*r*2,y+dy*r*2,r*(k>0?.66:1),paint)
 }
}
const shapes={
 tree(c,p){
  block(c,-.09,-.35,.18,.42,.06,'#7b4a35');block(c,-.09,-.35,.07,.4,.04,'#a4694a');
  puffs(c,[[-.3,-.52,.26],[.3,-.5,.27],[0,-.8,.34],[0,-.48,.3]],p.bush);
  for(const [x,y] of [[-.32,-.55],[.12,-.86],[.33,-.45],[-.05,-.5],[-.16,-.93]])disc(c,x,y,.055,p.petal)
 },
 palm(c,p){
  c.strokeStyle='#8b5a37';c.lineWidth=.13;c.lineCap='round';c.beginPath();c.moveTo(.06,.05);c.quadraticCurveTo(.12,-.45,-.05,-.88);c.stroke();
  c.strokeStyle='#c28a56';c.lineWidth=.05;c.beginPath();c.moveTo(.03,.03);c.quadraticCurveTo(.09,-.45,-.07,-.88);c.stroke();
  for(const [x,y] of [[-.68,-.62],[.52,-.56],[-.6,-1.12],[.5,-1.1],[-.2,-1.42],[-.34,-.4],[.2,-.36]]){
   path(c,tone(p.bush,y>-.7?-.2:0),-.05,-.9,(x-.05)*.5,y-.32,x,y,(x-.05)*.45,y+.08,-.05,-.9);
   path(c,tone(p.bush,.22),-.05,-.9,(x-.05)*.5,y-.32,x,y,(x-.05)*.5,y-.18,-.05,-.9)
  }
  disc(c,-.12,-.84,.075,'#6d3a24');disc(c,.03,-.82,.075,'#8a4d30')
 },
 pine(c,p){
  block(c,-.07,-.2,.14,.25,.04,'#6b4a4a');
  for(let i=0;i<3;i++){
   const y=-.12-i*.33,w=.48-i*.11,green=['#2e7f8f','#3a98a0','#4bb0ad'][i];
   path(c,green,-w,y,-.05,y-.1,0,y-.62,.05,y-.1,w,y,0,y+.13,-w,y);
   path(c,'#f6fdff',-w*.62,y-.17,-.05,y-.2,0,y-.62,.05,y-.2,w*.62,y-.17,w*.3,y-.07,w*.1,y-.17,-w*.2,y-.06,-w*.62,y-.17)
  }
  disc(c,0,-1.42,.06,p.petal)
 },
 mushroom(c,p){
  path(c,'#f3e2c4',-.14,.04,-.08,-.3,-.13,-.52,0,-.6,.13,-.52,.08,-.3,.14,.04,0,.12,-.14,.04);
  path(c,tone(p.bush,-.2),-.5,-.42,-.46,-1.02,0,-1.02,.46,-1.02,.5,-.42,0,-.26,-.5,-.42);
  path(c,p.bush,-.48,-.48,-.42,-1,0,-1,.42,-1,.48,-.48,0,-.36,-.48,-.48);
  for(const [x,y,r] of [[-.2,-.72,.09],[.12,-.84,.07],[.27,-.6,.08],[-.34,-.54,.05]])disc(c,x,y,r,'#fff6e0',r*.8)
 },
 bamboo(c,p){
  for(const [x,h] of [[-.24,1.2],[.02,1.5],[.26,1.05]]){
   block(c,x-.06,-h,.12,h+.05,.05,tone(p.bush,-.1));block(c,x-.045,-h,.04,h,.02,tone(p.bush,.35));
   for(let y=.22;y<h;y+=.28)block(c,x-.075,-y,.15,.035,.015,tone(p.bush,-.35));
   for(const s of [-1,1])path(c,tone(p.bush,s>0?.28:.05),x,-h,x+s*.15,-h-.16,x+s*.38,-h+.06,x+s*.15,-h+.06,x,-h)
  }
 },
 candy(c,p){
  block(c,-.035,-.7,.07,.76,.03,'#fff6ef');disc(c,0,-.9,.36,tone(p.bush,-.2));disc(c,-.01,-.92,.34,p.bush);
  c.strokeStyle='#fff4f8';c.lineWidth=.07;c.beginPath();
  for(let a=0;a<14;a+=.3){const r=.022*a;c.lineTo(r*Math.cos(a),-.92+r*Math.sin(a))}c.stroke();
  path(c,p.petal,0,-.5,-.26,-.68,-.26,-.44,-.2,-.3,0,-.5);path(c,p.petal,0,-.5,.26,-.68,.26,-.44,.2,-.3,0,-.5)
 },
 lantern(c,p){
  block(c,-.035,-1.05,.07,1.1,.03,'#523a63');block(c,-.035,-1.05,.36,.06,.03,'#523a63');
  const glow=c.createRadialGradient(.26,-.72,.03,.26,-.72,.62);glow.addColorStop(0,'#ffd98a99');glow.addColorStop(1,'#ffb65200');
  c.fillStyle=glow;c.fillRect(-.4,-1.4,1.3,1.4);
  disc(c,.26,-.72,.19,p.bush,.23);disc(c,.26,-.72,.11,tone(p.bush,.35),.23);
  block(c,.15,-.98,.22,.06,.02,'#ffd77e');block(c,.15,-.53,.22,.06,.02,'#ffd77e')
 },
 crystal(c,p){
  for(const [x,h,w,lean] of [[-.22,.56,.13,-.2],[.24,.48,.12,.22],[0,.95,.17,0]]){
   const t=x+lean;
   path(c,tone(p.bush,-.12),x-w,.05,x-w,-h*.3,t-w*.9,-h*.72,t-w*.4,-h*.9,t,-h,t+w*.4,-h*.9,t+w*.9,-h*.72,x+w,-h*.3,x+w,.05,x,.12,x-w,.05);
   path(c,tone(p.bush,.42),x-w,.05,x-w,-h*.3,t-w*.9,-h*.72,t-w*.4,-h*.9,t,-h,x,-h*.4,x-w*.1,.08,x-w*.5,.09,x-w,.05)
  }
 },
 cactus(c,p){
  for(const [x,y,h,w] of [[-.42,-.72,.36,.15],[.27,-.86,.44,.15]]){block(c,x,y,w,h,.07,tone(p.bush,-.08));block(c,Math.min(x,-.02),y+h-.15,.45,.15,.07,tone(p.bush,-.08))}
  block(c,-.14,-1.1,.28,1.15,.14,p.bush);block(c,-.09,-1.02,.06,1,.03,tone(p.bush,.3));disc(c,0,-1.1,.09,'#ff8db0')
 },
 rock(c,p){
  puffs(c,[[-.24,-.13,.24],[.24,-.15,.26],[0,-.32,.29]],p.rock);
  if(p.kind==='lava')for(const [x,y] of [[-.2,-.1],[.18,-.2],[0,-.4]])disc(c,x,y,.05,'#ffb13d')
 },
 coral(c,p){
  c.lineCap='round';
  for(const [w,color] of [[.15,tone(p.bush,-.22)],[.1,p.bush],[.035,tone(p.bush,.45)]]){
   c.strokeStyle=color;c.lineWidth=w;
   for(const [x,y,u,v] of [[-.36,-.62,-.05,-.3],[-.12,-.94,-.12,-.4],[.16,-.8,.04,-.4],[.42,-.56,.08,-.26]]){c.beginPath();c.moveTo(0,.02);c.quadraticCurveTo(u,v,x,y);c.stroke()}
  }
 },
 planet(c,p){
  disc(c,0,-.6,.4,tone(p.bush,-.2));disc(c,-.03,-.63,.37,p.bush);disc(c,-.12,-.74,.18,tone(p.bush,.3));
  c.strokeStyle=p.petal;c.lineWidth=.06;c.beginPath();c.ellipse(0,-.6,.66,.17,-.3,-.35,Math.PI+.35);c.stroke()
 },
 cloud(c){for(const [dy,color] of [[.07,'#a9c4f0'],[0,'#ffffff']])for(const [x,y,r] of [[-.5,-.2,.22],[-.2,-.38,.32],[.2,-.32,.3],[.52,-.18,.2],[0,-.14,.3]])disc(c,x,y+dy,r,color)},
 flower(c,p){for(const [x,y,color] of [[-.22,-.1,p.petal],[.16,-.2,'#fff6e2'],[.02,.06,p.bush]]){for(let k=0;k<5;k++)disc(c,x+.09*Math.cos(k*1.257),y+.08*Math.sin(k*1.257),.07,color);disc(c,x,y,.05,'#ffbd45')}},
 shell(c,p){for(let i=-2;i<=2;i++){c.save();c.rotate(i*.36);disc(c,0,-.16,.075,i%2?'#ffd9c2':tone(p.petal,.25),.17);c.restore()}disc(c,0,.02,.07,'#fff0e0')}
};
function ornament(c,name,x,y,s,p,flip){
 c.save();c.translate(x,y);disc(c,0,.04*s,.46*s,'#0c1a3340',.13*s);
 c.scale(flip?-s:s,s);shapes[name](c,p);c.restore()
}

// Everything behind the board. The middle stays quiet because it is covered.
export function paintLand(c,W,H,map){
 const [,,,sea,sand,,rock,bush,petal]=bloomMaps[map],[kind,big,little]=lands[map];
 const p={sea,sand,rock,bush,petal,kind},r=Math.min(W,H),wide=W>H;
 let seed=map+31;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const light=c.createRadialGradient(W/2,H/2,r*.2,W/2,H/2,Math.max(W,H)*.62);
 light.addColorStop(0,tone(sea,kind==='night'?.2:.34));light.addColorStop(1,tone(sea,kind==='night'?-.16:.04));
 c.fillStyle=light;c.fillRect(0,0,W,H);
 if(kind==='sea'){
  c.lineCap='round';c.strokeStyle='#e4ffff66';c.lineWidth=Math.max(1.5,r*.005);
  for(let i=0;i<46;i++){const x=rand()*W,y=rand()*H,w=r*(.018+rand()*.02);c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w/2,y-w*.5,x,y);c.quadraticCurveTo(x+w/2,y-w*.5,x+w,y);c.stroke()}
 }else if(kind==='night'||kind==='lava'){
  for(let i=0;i<5;i++){
   const x=rand()*W,y=rand()*H,s=r*(.3+rand()*.3),g=c.createRadialGradient(x,y,0,x,y,s);
   const color=kind==='lava'?'#ff7a3c':[bush,petal][i%2].slice(0,7);
   g.addColorStop(0,color+'2e');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s)
  }
  for(let i=0;i<90;i++)disc(c,rand()*W,rand()*H,r*(.0014+rand()**3*.005),kind==='lava'?'#ffc06baa':i%4?'#ffffffa0':petal)
 }else{
  // Soft hills, dunes, drifts or cloud banks across the whole screen.
  for(let j=0;j<7;j++){
   const y=H*(j+.4)/6.4,lift=r*(.035+rand()*.03),a=rand()*6;
   c.fillStyle=tone(sea,(kind==='snow'||kind==='cloud'?.34:.2)-.025*j);c.globalAlpha=.42;
   c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y+lift*Math.sin(x/r*3.2+a)+lift*.5*Math.sin(x/r*7+a*2));
   c.lineTo(W,H);c.fill()
  }
  c.globalAlpha=1;
  for(let i=0;i<70;i++){
   const x=rand()*W,y=rand()*H,s=r*(.007+rand()*.008);
   if(kind==='snow'||kind==='cloud')disc(c,x,y,s*.6,'#ffffffb0');
   else if(kind==='sand')disc(c,x,y,s,'#ffffff24',s*.4);
   else for(const d of [-1,0,1])path(c,tone(sea,.3),x+d*s*.7-s*.25,y,x+d*s,y-s,x+d*s*1.5,y-s*2,x+d*s,y-s,x+d*s*.7+s*.25,y)
  }
 }
 // Larger pieces frame the two sides that the board leaves free, back to front.
 const spots=[],n=wide?5:4;
 for(const side of [0,1])for(let i=0;i<n;i++){
  const t=(i+.62+rand()*.3)/n,depth=(i%2?.1:.025)+rand()*.03;
  spots.push(wide?[side?W*(1-depth):W*depth,H*t+r*.05,side,i]:[W*t-(side?0:.06*W),side?H*(.91+depth*.8):H*(.115+depth*.7),side,i])
 }
 spots.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,side,i] of spots)i%2?ornament(c,little,x,y,r*.13,p,side):ornament(c,big,x,y,r*(.17+rand()*.045),p,side);
 if(!wide)for(let i=0;i<4;i++)ornament(c,little,i%2?W*.965:W*.035,H*(.3+i*.13),r*.09,p,i%2)
}

// The board sits on its own small island, with a lit top edge and a drop below.
export function boardEdge(c,x,y,w,h,map){
 const [,,,sea,sand,alt]=bloomMaps[map],kind=lands[map][0],low=tone(alt,-.42);
 const water=kind==='sea'?'#d9fffb70':kind==='night'?'#ffffff1c':'#ffffff30';
 block(c,x-20,y-14,w+40,h+44,26,water);
 block(c,x-10,y-6,w+20,h+27,17,tone(sea,-.5));
 block(c,x-10,y-9,w+20,h+26,17,low);block(c,x-10,y-9,w+20,h+20,17,tone(alt,-.2));
 block(c,x-7,y-7,w+14,h+14,13,tone(sand,.45));block(c,x-3,y-3,w+6,h+6,7,tone(alt,-.12))
}
