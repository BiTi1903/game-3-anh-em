import * as T from './three.module.min.js?v=0b55d49f527a';
// Springs well up along the rim of every island and fall into the sky: water with a
// rainbow in it by day, liquid starlight in the colours of the aurora by night.
// They stand in the border of the land, where nothing can be built.
const across=8,along=30,most=30;
const vertex=`attribute vec4 spot,look;uniform float uTime;varying vec2 vAt;varying vec3 vLook;varying float vFar;
void main(){
 // position.x goes across, -1 to 1, and position.y along the stream, 0 to 1.
 float u=position.x,v=position.y,pool=.13,lip=smoothstep(0.,pool,v),down=max(0.,v-pool)/(1.-pool),s=look.y*7.+uTime;
 float wide=1.45*look.x*mix(.62+.38*sin(lip*1.57),1.,step(pool,v))*(1.+.55*down+.05*sin(down*17.-s*1.7));
 vec3 p=vec3(u*wide,0.,mix(-1.05,.02,lip));
 p.z+=1.35*pow(down,.62)*look.z*.12+.05*sin(down*9.-s*1.3+u*2.);p.y=-.028-look.z*pow(down,1.32)-.05*(1.-u*u)*step(.001,down);p.x+=.22*down*sin(down*5.+s*.6);
 // The first part is a pool with a round back.
 if(v<pool)p.z=mix(-1.05*sqrt(max(0.,1.-u*u*.9)),.02,lip);
 float c=cos(spot.w),n=sin(spot.w);p=vec3(p.x*c+p.z*n,p.y,-p.x*n+p.z*c)+spot.xyz;
 vAt=vec2(u,v);vLook=vec3(look.y,look.x,look.w);vec4 m=viewMatrix*vec4(p,1.);vFar=-m.z;gl_Position=projectionMatrix*m;
}`;
const fragment=`varying vec2 vAt;varying vec3 vLook;varying float vFar;uniform sampler2D uMist;uniform vec3 uFrost;uniform float uTime,uNight,uDim,uAlpha;
vec3 bow(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
void main(){
 float u=vAt.x,v=vAt.y,down=clamp((v-.13)/.87,0.,1.),pool=1.-smoothstep(.10,.15,v),t=uTime,id=vLook.x;
 // Streams of different speed side by side.
 float lane=texture2D(uMist,vec2(u*.11*vLook.y+id,.3)).r,run=pow(down+.02,.72);
 float a=texture2D(uMist,vec2(u*.30*vLook.y+id*3.1,run*.62-t*(.115+.03*lane))).g,b=texture2D(uMist,vec2(u*.85*vLook.y+id*5.7,run*1.15-t*.21)).b,c=texture2D(uMist,vec2(u*.17+id,run*.4-t*.06)).a;
 float silk=smoothstep(.30,.78,a*.62+b*.5),foam=smoothstep(.56,.8,b*.6+a*.5);
 float edge=1.-pow(abs(u),mix(3.,8.,pool)),rip=.5+.5*sin(length(vec2(u*1.6,(v-.07)*12.))*13.-t*3.);
 // At the end the water comes apart into dust.
 float body=mix(mix(.46,.95,silk)*(1.-.45*down),.80+.05*rip,pool)*edge,melt=smoothstep(1.,.45,down+.35*(.5-c));body*=mix(melt,1.,pool);
 vec3 rain=bow(u*.28+down*.9+id+t*.01);
 vec3 day=mix(mix(vec3(.45,.80,.97),vec3(.80,.95,1.),silk),rain,.22*(1.-pool)+.06);day=mix(day,vec3(1.),clamp((foam*.9+.25*silk)*(1.-.75*pool)+.22*pool*rip,0.,1.));day=mix(day,vec3(.36,.80,.98),pool*.45);
 vec3 dusk=mix(mix(vec3(.12,1.,.72),vec3(.22,.62,1.),smoothstep(0.,.35,down+.3*(c-.5))),vec3(.86,.34,1.),smoothstep(.3,.85,down+.4*(c-.5)));dusk=mix(dusk,rain,.18);
 dusk=dusk*(.34+.95*silk)+foam*mix(dusk,vec3(.8,.95,1.),.35)*.7+pool*(.35+.35*rip)*vec3(.25,.75,.85);
 // Sparks that fall with it.
 vec2 g=vec2(u*12.*vLook.y,run*34.-t*3.2);vec2 cell=floor(g);float h=fract(sin(dot(cell,vec2(12.98,78.23))+id*9.)*43758.5),spark=step(.86,h)*(1.-smoothstep(.02,.24,length((fract(g)-.5)*vec2(1.,.72))))*(.5+.5*sin(t*5.+h*80.))*edge;
 vec3 col=mix(day*uDim,dusk,uNight)+spark*mix(vec3(.5),vec3(1.1,1.05,.9),uNight);float k=clamp(body*mix(.86,.8,uNight)+spark*.8*(1.-pool),0.,1.);
 // In frost the pool lies still under ice.
 col=mix(col,mix(uFrost*uDim,vec3(.24,.62,.86)+.10*rip,uNight),pool*vLook.z*.8);
 k*=uAlpha*smoothstep(1.5,4.5,vFar);if(k<.006)discard;gl_FragColor=vec4(col,k);
}`;

export function falls({add,low,noise}){
 const g=new T.InstancedBufferGeometry(),pos=[],idx=[],row=across+1;for(let j=0;j<=along;j++)for(let i=0;i<=across;i++)pos.push(i/across*2-1,j<5?j/4*.13:.13+.87*(j-4)/(along-4),0);
 for(let j=0;j<along;j++)for(let i=0;i<across;i++){const p=j*row+i;idx.push(p,p+row,p+1,p+1,p+row,p+row+1)}
 const at=()=>new T.InstancedBufferAttribute(new Float32Array(most*4),4),spot=at(),look=at();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('spot',spot);g.setAttribute('look',look);g.setIndex(idx);g.instanceCount=0;
 const u={uMist:{value:noise},uTime:{value:0},uNight:{value:0},uDim:{value:1},uAlpha:{value:1},uFrost:{value:new T.Vector3(.66,.90,1)}};
 const mesh=add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment,uniforms:u})),1);
 let key='';
 // Two on each side of the land: in front they leave room for the jetty, left and right
 // for the bridges, which meet the land near its front.
 function place(lots,cold){
  const now=lots.map(l=>[l.x,l.z||0,l.w,l.d,l.dry].join()).join('|')+(cold>.5);if(now===key)return;key=now;let n=0;
  for(const l of lots.slice(0,5)){
   const X=l.w/2+1.5,Z=l.d/2+1.5,own=l===lots[0],put=(x,z,turn,wide,deep)=>{if(n>=most)return;const id=((Math.round(l.x*7)+n*37)%89+89)%89/89;spot.setXYZW(n,l.x+x,0,(l.z||0)+z,turn);look.setXYZW(n++,wide,id,deep,cold>.5?1:0)};
   const list=[[X*.52,Z,0,.86,13],[-X*.62,Z,0,.62,10],[X,-Z*.62,Math.PI/2,.74,12],[-X,-Z*.08,-Math.PI/2,.8,13],[-X*.4,-Z,Math.PI,.9,14],[X*.5,-Z,Math.PI,.66,11],[X,-Z*.12,Math.PI/2,.5,9],[-X,-Z*.68,-Math.PI/2,.56,10]];
   // A bridge that leaves here takes the place of the water.
   for(const [i,q] of list.slice(0,own?low?6:8:low?3:5).entries())if(!(i===1&&l.dry?.includes('front')||i===5&&l.dry?.includes('back')))put(...q)
  }
  g.instanceCount=n;spot.needsUpdate=look.needsUpdate=true
 }
 return {
  // lots: the land in the middle first. dim: how bright the day is.
  update({t,lots,night,dim,cold,still}){
   place(lots,cold);mesh.visible=g.instanceCount>0;u.uTime.value=still?0:t%3600;u.uNight.value=night;u.uDim.value=dim
  }
 }
}
