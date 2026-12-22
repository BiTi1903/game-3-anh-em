import * as T from './three.module.min.js?v=b1fc5c4792c7';
import {group} from './models.js?v=b1fc5c4792c7';

const gold=0xffbf47,cream=0xfff1c9,bark=0x934825,wood=0xc66e34;
const palettes=[
 [0x94cd57,0x5d9c40,0xb77f5b,0x97654e,0x714353,0x4fa340],
 [0x4bcbd5,0x41adb9,0xf8d07c,0xbe8e66,0x865d6d,0x2ba77b],
 [0xf2b446,0xc78639,0xb66231,0x904831,0x793e39,0xf06a25],
 [0x9286dd,0x6955ac,0x554283,0x463b79,0x323467,0x8876ce]
];

// A continuous rim with irregular cliff facets. Use one fixed seed per
// habitat so resizing and coming back never change the terrain.
function terrain(parent,rx,rz,colors,rand){
 const verts=[],rgb=[],n=40;
 const loop=Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n,r=1+.055*(rand()-.5);
  return [r*Math.cos(a)*rx,r*Math.sin(a)*rz,rand()]
 });
 function layer(r,y,jitter){
  return loop.map(([x,z,v])=>[x*r,y-v*jitter,z*r])
 }
 function face(a,b,c,i,v){
  verts.push(...a,...b,...c);
  const col=new T.Color(colors[i]).multiplyScalar(v);
  for(let j=0;j<3;j++)rgb.push(col.r,col.g,col.b)
 }
 let prev=layer(.001,0,0);
 for(const [i,row] of [[1,0,0],[1.01,-.21,.12],[.97,-.37,.26],[.81,-.6,.59],[.54,-.99,.66],[.001,-1.91,.15]].entries()){
  const next=layer(...row);
  for(let j=0;j<n;j++){
   const k=(j+1)%n,v=i?.83+rand()*.27:1;
   face(prev[j],next[k],next[j],Math.min(i,4),v);
   face(prev[j],prev[k],next[k],Math.min(i,4),v)
  }
  prev=next
 }
 const geo=new T.BufferGeometry();
 for(const [name,data] of [['position',verts],['color',rgb]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
 geo.computeVertexNormals();
 parent.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
}

// Paint the atlas onto the horizontal surfaces. Keep the paint and shore
// geometry in world space when the camera rotates, even on the CPU path.
function shore(parent,kit,index,rx,rz,atlas,rand){
 const night=index===3,lagoon=index===1;
 const width=atlas?.naturalWidth??atlas?.width,height=atlas?.naturalHeight??atlas?.height;
 const ready=width>0;
 const key=index+'-'+ready;
 const sample=(g,k,x,y,w,h)=>{
  const a=width/2,b=height/2;
  g.drawImage(atlas,k%2*a+2,Math.floor(k/2)*b+2,a-4,b-4,x,y,w,h)
 };
 const turf=kit.tex('soil'+key,640,640,g=>{
  g.beginPath();g.arc(320,320,316,0,Math.PI*2);g.clip();
  g.fillStyle='#'+palettes[index][0].toString(16);g.fillRect(0,0,640,640);
  if(ready){g.globalAlpha=night?.22:.46;sample(g,index,0,0,640,640);g.globalAlpha=1}
  const tint=g.createRadialGradient(320,350,0,320,320,320);
  tint.addColorStop(0,night?'#b59df882':'#fffab345');
  tint.addColorStop(.74,'#efff8a06');tint.addColorStop(1,'#132b524b');
  g.fillStyle=tint;g.fillRect(0,0,640,640);
  for(const [x,y,r] of [[294,133,129],[119,164,91],[492,166,93],[69,230,64],[540,229,62]]){
   const shade=g.createRadialGradient(x,y,3,x,y,r);
   shade.addColorStop(0,'#191434aa');shade.addColorStop(1,'#162a3900');
   g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r)
  }
 });
 kit.flat(parent,0,.003,0,rx*2,rz*2,turf,true);
 const beach=kit.mesh(parent,new T.CylinderGeometry(1,1.084,.25,60),night?0xcabcdc:0xffda8f,0,-.466,0);
 beach.scale.set(rx*1.088,1,rz*1.084);
 const ocean=kit.tex('tide'+key,1024,1024,g=>{
  g.fillStyle=night?'#274781':lagoon?'#178fd5':'#28b5d3';g.fillRect(0,0,1024,1024);
  if(ready){
   g.globalAlpha=night?.12:.28;
   for(let x=0;x<4;x++)for(let y=0;y<4;y++){
    g.save();g.translate(x*256+(x%2)*256,y*256+(y%2)*256);
    g.scale(x%2?-1:1,y%2?-1:1);sample(g,1,0,0,256,256);g.restore()
   }
   g.globalAlpha=1
  }
  const deep=g.createRadialGradient(512,512,117,512,512,454);
  deep.addColorStop(0,'#085aa100');deep.addColorStop(1,night?'#160d55c9':'#0050a7cc');
  g.fillStyle=deep;g.fillRect(0,0,1024,1024);
  g.save();g.translate(512,512);g.scale(1.55,1);
  const edge=g.createRadialGradient(0,0,90,0,0,192);
  edge.addColorStop(0,night?'#72cbff':'#eaffde');edge.addColorStop(.29,night?'#8e74ff99':'#7df7e0af');edge.addColorStop(1,'#36a4ca00');
  g.fillStyle=edge;g.fillRect(-192,-192,384,384);g.restore()
 });
 kit.flat(parent,0,-.554,0,rx*6,rz*9.3,ocean,true);
 // At grazing angles the front edge of the water is inside the frustum.
 // A vertical skirt continues its deep-water gradient down to the viewport edge.
 const deepWater=kit.tex('depth'+key,16,256,g=>{
  const wash=g.createLinearGradient(0,0,0,256);
  wash.addColorStop(0,night?'#1a195e':'#0966ae');
  wash.addColorStop(.36,night?'#101c49':'#07487e');
  wash.addColorStop(1,'#062a51');g.fillStyle=wash;g.fillRect(0,0,16,256)
 });
 const skirt=kit.flat(parent,0,-10.55,rz*4.64,rx*12,20,deepWater);
 skirt.rotation.x=0;
 const surf=group(parent,0,-.544,0);
 for(let j=0;j<95;j++){
  const a=j*2.4,r=1.16+rand()*.044;
  kit.ball(surf,rx*r*Math.sin(a),0,rz*r*Math.cos(a),.059,.017,.135+rand()*.211,kit.glow(j%3?0xdafefa:0x95eee8),6).rotation.y=Math.PI/2+a
 }
 kit.batch(surf,true);
 return surf
}

export function buildIsland(parent,kit,index,rx=4,rz=3.3,rank=1,mini=false,atlas,lightweight=false){
 const {ball,cyl,box,bar,ring,glow,batch}=kit;
 const island=group(parent),props=group(island),landmark=group(island,0,0,-rz*.62);
 const colors=palettes[index],aqua=index===1,night=index===3;
 let seed=47+index;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const sides=[-1,1];
 terrain(island,rx,rz,colors,rand);
 const surf=!mini&&atlas?shore(island,kit,index,rx,rz,atlas,rand):null;
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,8);
 const pine=(x,z,s)=>{
  const tree=group(props,x,0,z);tree.scale.setScalar(s);
  cyl(tree,0,.24,0,.078,.5,bark,.12);
  const needles=night?[0x393478,0x5a50ae,0x967bee]:[0x116744,0x218453,0x62ba48];
  for(let i=0;i<3;i++){
   const r=.47-i*.078,h=.54+i*.26;
   kit.carve(tree,'pine',needles[i],0,h-.12,0).scale.set(r,.66,r);
   if(!mini)for(let j=0;j<6;j+=lightweight?2:1){
    const a=j*1.047+i;
    if(i===0||j%2===0)dot(tree,r*Math.cos(a),h-.24,r*Math.sin(a),.047,night?glow(0xffedab):j%2?0xfa6a49:0xffce43)
   }
  }
 };
 const canopy=(p,x,y,z,r)=>{
  for(let j=0;j<7;j++){
   const a=j*2.4;
   ball(p,x+r*.54*Math.cos(a),y+r*(.1+rand()*.4),z+r*.5*Math.sin(a),r*.7,r*.64,r*.68,
    (index===2?[0xd44123,0xff7129,0xffaa28,0xf88417]:[0x52ad37,0x93c92e,0x67b834,0xc6dc44])[j%4],9)
  }
 };
 const palm=(x,z,s)=>{
  const tree=group(props,x,0,z);tree.scale.setScalar(s);
  cyl(tree,0,.57,0,.063,1.24,bark,.111).rotation.z=.17;
  for(let j=0;j<8;j++){
   const frond=group(tree,-.1,1.14,0);frond.rotation.y=j*2.4;
   const leaf=kit.carve(frond,'leaf',j%2?0x229958:0x83cd43);
   leaf.scale.set(.58,.93,.81);leaf.rotation.set(.1,j*.26,-1.52);leaf.rotateY(1.4)
  }
  dot(tree,0,1.06,.13,.114,wood)
 };
 // Offshore details use world coordinates so the tide, skerries and sailboat
 // retain their parallax as the camera tilts. Keep the play surface clear.
 let boat;
 if(!mini){
  for(const s of sides){
   const x=s*rx*.81,z=s===1?6.88:-7.46;
   ball(props,x,-.524,z,1.194,.075,.918,night?0x8c90ed:0x65dacc,12);
   ball(props,x,-.49,z,.951,.236,.765,night?0xbebbe9:0xffdf9a,12);
   for(let j=0;j<7;j++){
    const a=j*2.39;
    ball(props,x+.677*Math.cos(a),-.335,z+.574*Math.sin(a),.237,.186+.124*rand(),.185,
     night?0x615eae:aqua?0xed926b:0x77849a,7)
   }
   if(night){
    for(let j=-1;j<=1;j++){
     const c=j?0x898ce8:0xffc1f7;
     cyl(props,x+.266*j,.014,z,.14,j?.598:.945,c,.2,5);
     cyl(props,x+.266*j,j?.46:.633,z,.002,.31,glow(c),.141,5)
    }
   }else{
    palm(x,z,s===1?.85:1.13);
    for(let j=0;j<6;j++)ball(props,x-.354*s,-.143,z+.114,.23,.094,.066,j%2?0x62b537:0x2b9c63,7).rotation.y=j*2.4
   }
   for(let j=0;j<5;j++)ball(props,x-.914*s,-.493,z+j*.34,.136,.116,.102,j%2?cream:0xff947a,7)
  }
  boat=group(island,-rx*.56,-.46,6.41);
  ball(boat,0,0,0,.517,.17,.213,wood,10);
  ball(boat,0,.058,0,.531,.095,.218,cream,10);
  ball(boat,0,.086,0,.459,.086,.196,bark,10);
  bar(boat,[0,.088,0],[0,.987,0],.026,wood);
  for(const s of sides){
   const sail=group(boat,s*.036,.178,0);sail.rotation.z=-s*.051;
   const shape=new T.Shape();
   shape.moveTo(0,0);shape.lineTo(0,s===1?.762:.64);
   shape.quadraticCurveTo(.177*s,.268,.395*s,.053);shape.lineTo(0,0);
   const geo=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:.018});
   kit.mesh(sail,geo,s===1?cream:night?0xa4a4ff:0xff5945,0,0,0)
  }
  dot(boat,0,.994,0,.062,gold);
  batch(boat)
 }
 function door(p,y,z){
  box(p,0,y+.26,z,.46,.52,.065,bark);dot(p,0,y+.48,z,.235,bark).scale.z=.15;
  ring(p,0,y+.48,z+.045,.11,.027,gold);
  dot(p,0,y+.48,z+.045,.093,glow(0xffed9c));dot(p,.137,y+.23,z+.045,.035,gold)
 }
 let rotor,pearl;
 if(index===0){
  cyl(landmark,0,.65,0,.69,1.3,cream,.91,18);
  for(let j=0;j<3;j++)cyl(landmark,0,1.42+j*.23,0,.58-.24*j,.36,j===1?0xf4753a:0xcb4428,.94-.235*j,18);
  dot(landmark,0,2.14,0,.093,gold);
  door(landmark,0,.854);
  for(const s of sides){
   const side=group(landmark);side.rotation.y=.92*s;
   dot(side,0,.66,.804,.155,glow(0xffca57));ring(side,0,.66,.804,.16,.036,bark)
  }
  rotor=group(island,0,1.38,-rz*.62+1.04);
  for(let i=0;i<4;i++){
   const blade=group(rotor);blade.rotation.z=i*Math.PI/2;
   box(blade,0,.612,0,.055,1.24,.062,bark);
   box(blade,.11,.801,0,.185,.8,.035,cream);
   for(let j=0;j<4;j++)box(blade,.109,.47+j*.23,.032,.22,.028,.018,wood)
  }
  dot(rotor,0,0,.04,.151,gold);batch(rotor)
 }else if(aqua){
  for(let j=-5;j<=5;j++){
   const shell=group(landmark);shell.rotation.z=j*.256;
   ball(shell,0,.86,0,.31,.92,.186,j%2?0xff7c98:0xff9caa,10);
   ball(shell,0,.8,.081,.24,.74,.151,0xffc6ad,8);
   ball(landmark,Math.sin(j*.22)*1.07,.136,.74*Math.cos(j*.22),.39,.146,.429,j%2?0xff9cac:0xffcbaf,9)
  }
  pearl=dot(island,0,.69,-rz*.62+.67,.428,0xfff5fd);
  dot(landmark,-.159,.916,.991,.088,glow(0xffffff));
  for(const s of sides)palm(rx*s*.59,-rz*.53,1.38)
 }else if(index===2){
  cyl(landmark,0,.73,0,.34,1.55,bark,.49);
  for(let i=-1;i<=1;i++)canopy(landmark,i*.75,1.79+.34*(1-Math.abs(i)),0,.96);
  const hut=group(landmark,0,.59,.557);
  box(hut,0,0,0,1.93,.15,1.11,bark);
  box(hut,0,.49,0,1.31,.95,.84,wood);
  cyl(hut,0,1.21,0,.065,.66,0x883525,1.32,4).rotation.y=Math.PI/4;
  door(hut,.071,.43);
  for(const s of sides){
   box(hut,.478*s,.586,.43,.24,.306,.055,glow(0xffdc70));
   bar(hut,[s*.22,-.58,-.28],[s*.78,0,.27],.069,bark)
  }
  for(let j=0;j<4;j++)box(landmark,0,.075+j*.147,1.52-.115*j,.84,.14,.25,wood)
 }else{
  cyl(landmark,0,.55,0,.88,1.1,0x5262b8,.94,18);
  for(let i=0;i<12;i++){
   const wall=group(landmark);wall.rotation.y=i*Math.PI/6;
   box(wall,0,.574,.89,.105,.95,.083,gold);
   if(i%2)dot(wall,0,.65,.907,.111,glow(0xffdf90))
  }
  dot(landmark,0,1.04,0,.905,0x34419a);
  ring(landmark,0,1.078,0,.918,.069,gold,true);
  ring(landmark,0,1.04,0,.922,.034,gold);
  const scope=group(landmark,.31,1.33,.309);
  scope.rotation.z=-.94;scope.rotation.x=.52;
  cyl(scope,0,.73,0,.228,1.51,0x264a88,.142);
  for(const j of [.57,.86,1.45])cyl(scope,0,j,0,.256,.103,gold);
  dot(scope,0,1.495,0,.178,glow(0x75f4ff));
  door(landmark,0,.947)
 }
 for(const s of sides){
  for(let j=0;j<3;j++){
   const x=s*rx*(.32+.21*j),z=rz*(-.787+.182*j);
   if(!aqua){
    if(index===2||!night&&j===1){
     const h=.74+rand()*.29;
     cyl(props,x,.51,z,.116,h*1.3,bark,.167);canopy(props,x,h,z,.61)
    }else pine(x,z,1.04+rand()*.54)
   }
   for(let k=0;k<4;k++)ball(props,x+rand()*.55-.28,.08,z+rand()*.41,.26,.19+rand()*.24,.24,night?0x675eac:aqua?0xedce96:0x82989f,7)
  }
 }
 const count=mini?28:lightweight?44:80;
 for(let j=0;j<count;j++){
  const a=rand()*Math.PI*2,x=rx*Math.sin(a),z=rz*Math.cos(a);
  const c=night?0x94caff:aqua?0x9dffff:index===2?0xffdc56:0xe2f674;
  if(aqua){
   ball(props,x*.77,.014,z*.77,.091+rand()*.12,.008,.032,glow(c),6);
   if(j%4===0)ball(props,x*.92,.04,z*.92,.24,.11,.18,0xffdfa9,7)
  }else{
   const r=rand()*.094+.048;
   ball(props,x*.94,r*.36,z*.94,r,r*1.2,r,colors[5],6);
   dot(props,x*.94,r*1.14,z*.94,r*.662,j%3?c:0xff9495,6);
   if(night&&j%5===0)cyl(props,x*.94,.215,z*.94,.012,.49,j%2?0x78ebff:0xca89ff,.121,5).rotation.z=rand()-.5
  }
  if(j%4===0)ball(props,x*.95,-.21,z*.95,.21,.182,.225,colors[1],7)
 }
 // Scatter the paths and plantings around, not through, the walking lanes.
 const pathColor=night?0xb8b1f0:index===2?0xffd274:0xe5cd8c;
 if(!aqua){
  for(let j=0;j<10;j++){
   const x=.27*Math.sin(j*.68),z=-1.07+j*.31;
   ball(props,x,.007,z,.22+rand()*.124,.015,.11+rand()*.034,pathColor,8).rotation.y=.34*Math.sin(j*.55)
  }
  for(const s of sides){
   if(night){
    for(let j=0;j<4;j++){
     const a=j*.79;
     dot(props,Math.cos(a)*.97*s,.034,.42+Math.sin(a)*.97*s,.057,glow(0xffedad))
    }
    const spire=group(props,s*1.053,0,-1.69);
    cyl(spire,0,.35,0,.271,.7,0x4a4eae,.32);
    cyl(spire,0,.899,0,.016,.486,0xffbc59,.378,9);
    dot(spire,0,1.177,0,.079,glow(0xfff5bf));
    dot(spire,0,.445,.254,.085,glow(0xffd574))
   }else{
    const fence=group(props,rx*.657*s,0,-.746);
    fence.rotation.y=s*.8;
    for(let j=-1;j<=1;j++){
     box(fence,j*.414,.236,0,.091,.47,.101,cream);
     cyl(fence,j*.414,.506,0,.004,.09,cream,.078,4)
    }
    for(const h of [.15,.34])box(fence,0,h,0,1.183,.079,.067,cream)
   }
   for(let j=0;j<5;j++){
    const x=rx*s*(.72+rand()*.14),z=-.464+j*.277;
    if(index===2){
     cyl(props,x,.122,z,.048,.227,cream,.079);
     ball(props,x,.245,z,.156,.111,.153,j%2?0xcd3524:0xea591a,7);
     dot(props,x-.04,.342,z,.032,cream)
    }else if(!night){
     const blossom=group(props,x,.149,z);
     cyl(blossom,0,-.055,0,.018,.175,0x489743);
     dot(blossom,0,.021,0,.058,gold);
     for(let k=0;k<5;k++)dot(blossom,.08*Math.cos(k*1.256),.012,.08*Math.sin(k*1.256),.046,j%2?0xff93c4:cream)
    }
   }
  }
 }else{
  for(const s of sides)for(let j=0;j<5;j++){
   const x=rx*s*(.76+rand()*.092),z=-.828+j*.389;
   ball(props,x,.025,z,.263,.022,.182,0x42af7c);
   for(let k=0;k<5;k++)dot(props,x+.08*Math.cos(k*1.256),.095,z+.08*Math.sin(k*1.256),.072,j%2?0xff89ad:cream);
   dot(props,x,.159,z,.055,gold)
  }
  for(const r of [.65,.812,1.032])ring(props,0,.027,-1.044,r,.015,glow(0xb9f7ff),true)
 }
 for(let i=0;i<(mini||lightweight?19:39);i++){
  const a=i*2.4,r=.39+rand()*.51;
  const x=rx*r*Math.cos(a),z=rz*r*Math.sin(a);
  if(night||aqua){
   const col=glow(night?0xffedac:0xccffff);
   for(let j=0;j<2;j++)ball(props,x,.034,z,.029,.01,.105,col,5).rotation.y=j*1.571
  }else{
   const col=index===2?(i%2?0xf86b29:0xff9034):(i%2?0x77ba44:0xadde5a);
   ball(props,x,.009,z,.074,.013,.135,col,6).rotation.y=i
  }
 }
 for(let j=0;j<rank-1;j++)for(const s of sides){
  const x=rx*(.76-j*.08)*s,z=rz*(.07+j*.21);
  if(j>=2){
   const light=glow([0xcaff97,0x72edff,0xffac62,0xe4a4ff][index]);
   for(let k=0;k<3;k++)ball(props,x+s*(k-1)*.115,.29,z,.084,k===1?.38:.24,.096,light,5).rotation.z=(1-k)*.4;
   if(rank===5)dot(props,x,.99,z,.078,light)
  }
  cyl(props,x,.27,z,.032,.58,wood);
  dot(props,x,.62,z,.149,glow(0xffe391));cyl(props,x,.8,z,.026,.128,gold,.186)
 }
 batch(props);batch(props,true);batch(landmark);batch(landmark,true);
 return {island,animate(t){
  if(surf){
   const wave=1+.012*Math.sin(t*1.54);
   surf.scale.set(wave,1,wave);surf.rotation.y=.013*Math.sin(t*.91)
  }
  if(boat){
   boat.rotation.z=.071*Math.sin(t*2.2);boat.rotation.y=.42+.154*Math.cos(t*.83);
   boat.position.y=-.46+.04*Math.cos(t*1.58);boat.position.x=rx*(-.56+.225*Math.sin(t*.306))
  }
  if(rotor)rotor.rotation.z=t*.5+.48;
  if(pearl)pearl.position.y=.676+.062*Math.sin(t*2.1);
 }}
}
