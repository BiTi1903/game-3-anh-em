import * as T from './three.module.min.js?v=07266b106086';
import {group} from './models.js?v=07266b106086';

// Painted surfaces of the maze. Every hedge face, paving stone and pool of
// lamp light in a garden shares one of three meshes.
const css=(c,k=1,a=1)=>{
 const v=new T.Color(c).getHex(),part=s=>Math.min(255,Math.round((v>>s&255)*k));
 return 'rgba('+part(16)+','+part(8)+','+part(0)+','+a+')'
};
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
function dice(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}

// Two hedge faces in a row. The picture closes on itself, so alternating
// halves join up along a wall of any length.
export function hedgeTexture(S,level,leaf,crown,accent){
 return S.tex('hedge'+level,1024,512,(g,W,H)=>{
  const rand=dice(71+level);
  g.fillStyle=css(leaf,.74);g.fillRect(0,0,W,H);
  const each=(x,y,r,paint)=>{for(const d of [-W,0,W])if(x+d>-r&&x+d<W+r){g.save();g.translate(x+d,y);paint();g.restore()}};
  for(let i=0;i<1700;i++){
   const layer=i/1700,x=rand()*W,y=rand()*(H+20)-10,r=12+rand()*9,turn=rand()*6.3;
   const height=1-y/H,tone=blend(leaf,crown,Math.max(0,Math.min(1,.04+layer*.36+height*.3+rand()*.16)));
   const shade=.68+.24*layer+.16*height;
   each(x,y,r+4,()=>{
    g.rotate(turn);g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*.86,r,0);g.quadraticCurveTo(0,r*.86,-r,0);
    g.fillStyle=css(tone,shade);g.fill();
    g.beginPath();g.moveTo(-r*.8,0);g.quadraticCurveTo(0,-r*.66,r*.8,-1);g.quadraticCurveTo(0,-r*.12,-r*.8,0);
    g.fillStyle=css(tone,shade*1.2,.55);g.fill()
   })
  }
  // Blossoms sit in loose groups, with room to rest the eye between them.
  for(let i=0;i<13;i++){
   const x=rand()*W,y=70+rand()*290,r=9+rand()*5,color=css([accent,'#fff3dc','#ffd36a'][i%3]);
   each(x,y,r*3,()=>{
    g.fillStyle=css(leaf,.4,.5);g.beginPath();g.arc(2,4,r*1.7,0,6.3);g.fill();
    g.fillStyle=color;
    for(let k=0;k<5;k++){g.beginPath();g.arc(Math.cos(k*1.257)*r*.85,Math.sin(k*1.257)*r*.85,r*.72,0,6.3);g.fill()}
    g.fillStyle='#e88d34';g.beginPath();g.arc(0,0,r*.45,0,6.3);g.fill()
   })
  }
  const foot=g.createLinearGradient(0,H*.5,0,H);
  foot.addColorStop(0,css(leaf,.4,0));foot.addColorStop(1,css(leaf,.4,.72));
  g.fillStyle=foot;g.fillRect(0,0,W,H)
 })
}

export function pathTexture(S,level,floor,leaf,crown){
 return S.tex('path'+level,1024,512,(g,W,H)=>{
  const rand=dice(17+level),cell=H/4;
  g.fillStyle=css(blend(leaf,floor,.45),.72);g.fillRect(0,0,W,H);
  for(let i=0;i<520;i++){
   g.fillStyle=css(blend(leaf,crown,rand()*.6),.8,.6);
   g.beginPath();g.ellipse(rand()*W,rand()*H,2+rand()*3,5+rand()*6,rand()*3,0,6.3);g.fill()
  }
  for(let row=0;row<4;row++)for(let col=0;col<8;col++){
   const color=blend(blend(floor,0xffffff,.17+rand()*.13),crown,.1),kx=.4+rand()*.05,ky=.38+rand()*.06;
   for(const wrap of [0,-W]){
    const x=(col+.5+row%2*.5)*cell+wrap,y=(row+.5)*cell;
    const stone=(dx,dy,k,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x+dx-cell*kx*k,y+dy-cell*ky*k,2*cell*kx*k,2*cell*ky*k,cell*.24);g.fill()};
    stone(2,6,1,css(floor,.45));stone(0,0,1,css(color,.86));stone(-2,-4,.88,css(color,1.02))
   }
  }
 })
}

export function lampTexture(S){
 return S.tex('lamp-pool',128,128,g=>{
  const a=g.createRadialGradient(64,64,4,64,64,63);
  a.addColorStop(0,'#ffe29a9c');a.addColorStop(.4,'#ffc56a4d');a.addColorStop(1,'#ffb35400');
  g.fillStyle=a;g.fillRect(0,0,128,128)
 })
}

// Merge upright and flat rectangles. A texture holds `count` pictures in a row.
export function panels(parent,list,material,count=2){
 const pos=[],nor=[],uv=[],idx=[],n=new T.Vector3(),p=new T.Vector3(),m=new T.Matrix4();
 list.forEach(({x,y,z,w,h,turn=0,lay=false,tile=0},i)=>{
  m.makeRotationY(turn);if(lay)m.multiply(new T.Matrix4().makeRotationX(-Math.PI/2));
  n.set(0,0,1).applyMatrix4(m);
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   p.set((a-.5)*w,(b-.5)*h,0).applyMatrix4(m);
   pos.push(p.x+x,p.y+y,p.z+z);nor.push(n.x,n.y,n.z);uv.push((tile+a)/count,b)
  }
  idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
 });
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(idx);
 const mesh=new T.Mesh(g,material);parent.add(mesh);return mesh
}

// Moon, stars, clouds and distant treetops. The moon hangs over the first corridor.
export function skyDome(scene,S,level,dusk,mist,crown){
 const root=group(scene),aurora=level%3===0;
 const map=S.tex('maze-sky'+level,2048,512,(g,W,H)=>{
  const rand=dice(301+level),sky=g.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,css(dusk));sky.addColorStop(.55,css(dusk.clone().lerp(mist,.6)));sky.addColorStop(.86,css(mist.clone().lerp(new T.Color(crown),.3)));sky.addColorStop(1,css(mist));
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  for(let i=0;i<330;i++){
   const r=.6+rand()**3*2.1;g.fillStyle=['#fff8d8','#d9ecff','#ffffff'][i%3];g.globalAlpha=.45+rand()*.55;
   g.beginPath();g.arc(rand()*W,rand()*H*.72,r,0,6.3);g.fill()
  }
  g.globalAlpha=1;
  if(aurora)for(let k=0;k<3;k++)for(let x=0;x<W;x+=4){
   const a=x*Math.PI*2/W,y=150+k*42+38*Math.sin(2*a+k)+16*Math.sin(5*a+k*2),tall=95+35*Math.sin(3*a+k);
   const veil=g.createLinearGradient(0,y-tall,0,y);
   veil.addColorStop(0,css(crown,1.1,0));veil.addColorStop(1,css(k%2?'#a98bff':crown,1.25,.2));
   g.fillStyle=veil;g.fillRect(x,y-tall,4,tall)
  }
  const mx=W/2,my=290,halo=g.createRadialGradient(mx,my,24,mx,my,170);
  halo.addColorStop(0,'#fff1b88a');halo.addColorStop(.3,'#ffe9a533');halo.addColorStop(1,'#ffe9a500');
  g.fillStyle=halo;g.fillRect(mx-180,0,360,360);
  g.fillStyle='#fff3c9';g.beginPath();g.arc(mx,my,34,0,6.3);g.fill();
  g.fillStyle='#f1dba4';for(const [x,y,r] of [[-11,-7,7],[12,5,9],[-4,15,5],[9,-17,4]]){g.beginPath();g.arc(mx+x,my+y,r,0,6.3);g.fill()}
  for(let i=0;i<15;i++){
   const x=rand()*W,y=190+rand()*170,s=.6+rand()*.9;
   g.fillStyle=css(mist.clone().lerp(new T.Color(0xffffff),.26),1,.34);
   for(const [dx,dy,r] of [[-46,6,17],[-20,-5,25],[12,-9,29],[42,3,20]])for(const d of [-W,0,W]){g.beginPath();g.arc(x+d+dx*s,y+dy*s,r*s,Math.PI,0);g.fill()}
  }
  for(let layer=0;layer<2;layer++){
   g.fillStyle=css(mist.clone().lerp(dusk,.35+layer*.4));
   for(let i=0;i<70;i++){
    const x=i*W/70,y=430+layer*22,r=20+rand()*20;
    for(const d of [-W,0,W]){g.beginPath();g.arc(x+d,y,r,0,6.3);g.fill()}
   }
   g.fillRect(0,430+layer*22,W,H)
  }
 });
 // Far enough to sort behind the hedges, so only the open sky costs fill rate.
 const dome=new T.Mesh(new T.CylinderGeometry(70,70,87,40,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false}));
 dome.position.y=29;dome.rotation.y=Math.PI;root.add(dome);
 return root
}
