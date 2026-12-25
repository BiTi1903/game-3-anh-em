import * as T from './three.module.min.js?v=34b4151982dd';
import {noise,bits,kinds} from './spell-shapes.js?v=34b4151982dd';
import {prismBuild} from './reef-prism.js?v=34b4151982dd';

// The power of the highest fish: a ribbon that follows the way the fish has
// swum, small things that come loose from it and a wreath when it rolls. One
// mesh and one draw call for the whole tank. Nothing here blinks.
const SILK=0,STARS=1,FIRE=2,WATER=3;
// ribbon, what comes loose, deep, body and glowing colour, share of the rainbow
const spells={
 13:[WATER,kinds.bubble,0x8a4fe0,0xff8fb6,0xfff3c2,.9],
 14:[STARS,kinds.feather,0x3a2f9c,0x74dcff,0xffd6f2,.25],
 19:[STARS,kinds.star,0x34208a,0x9a7bff,0xffe39a,0],
 26:[SILK,kinds.bubble,0xff5c93,0xffc64f,0xffffff,1],
 30:[SILK,kinds.petal,0x8c1238,0xff5c78,0xffd98a,0],
 31:[SILK,kinds.feather,0x0b6f74,0x25c9ae,0xffe08a,.15],
 32:[SILK,kinds.butterfly,0x9a4fe0,0xff9ccb,0xfff1c4,.2],
 33:[WATER,kinds.bubble,0x1c5fd0,0x5cc4ff,0xffffff,.45],
 34:[FIRE,kinds.ember,0xc3161f,0xff8a2a,0xfff0a8,0]
};
const RIBBON=0,BIT=1,WREATH=2;
const vertex=`
attribute vec2 mark;attribute vec4 look;attribute vec3 deep,body,glow;attribute float five;
varying vec2 at;varying vec4 l;varying vec3 vDeep,vBody,vGlow;varying float vFive;
void main(){at=mark;l=look;vDeep=deep;vBody=body;vGlow=glow;vFive=five;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
// look: part, kind, number of the fish or the thing, how much of it is there
const fragment=`
uniform float time;
varying vec2 at;varying vec4 l;varying vec3 vDeep,vBody,vGlow;varying float vFive;
${noise}
float strokeAt(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));}
float glyph(vec2 q,float id){return length(q);}
${bits}
vec3 rainbow(float h){return .56+.44*cos(6.2832*(h+vec3(0.,.34,.67)));}
vec3 heated(float k,float h){vec3 b=mix(vBody,rainbow(h),vFive);return k<.5?mix(vDeep,b,k*2.):mix(b,vGlow,min(1.,k*2.-1.));}
void main(){
 vec3 c;float a;
 if(l.x<.5){
  // x across, y from the tail to the end. The folds stream backwards.
  float x=at.x,v=at.y,run=v*3.2-time*.42,n=lattice(vec3(x*1.5+l.z*7.,run*1.7,time*.16)),lean=x+(n-.5)*.7*v;
  float edge=1.-abs(lean),thin=pow(1.-v,.7)*smoothstep(0.,.1,v)*smoothstep(1.,.75,v);
  float thread=pow(.5+.5*cos(6.2832*(lean*1.6+.22*sin(run*1.6+l.z))),3.);
  if(l.y<.5){a=smoothstep(0.,.45,edge)*(.5+.45*thread);c=heated(clamp(.35+.5*thread+.25*n,0.,1.),lean*.35+v*.5);}
  else if(l.y<1.5){
   vec2 cell=vec2(x*3.,v*13.-time*.5)+l.z*3.;float dice=cellular(vec3(floor(cell),5.));
   float star=smoothstep(.3,.06,length(fract(cell)-.5))*step(.62,dice);
   a=smoothstep(0.,.6,edge)*(.5+.4*n)+star*.8*smoothstep(0.,.2,edge);c=heated(clamp(.25+.5*n+star,0.,1.),v+x*.2);
  }else if(l.y<2.5){
   float lick=lattice(vec3(x*3.6+l.z*5.,run*3.6,time*.4)),left=edge+.12-.7*v+1.*(n-.5)+.6*(lick-.5);
   a=smoothstep(0.,.36,left)*.95;c=heated(clamp(.12+left*.75+.3*(lick-.5),0.,1.),0.);
  }else{
   float foam=smoothstep(.13,.0,abs(n+.25*lean-.55));
   a=smoothstep(0.,.3,edge)*(.48+.45*foam+.2*smoothstep(.35,.1,edge));c=heated(clamp(.35+.3*n+.6*foam,0.,1.),lean*.42+.5+v*.2);
  }
  a*=thin*l.w;
 }else if(l.x<1.5){
  vec4 w=bitAt(at,l.y,l.z,mix(vBody,rainbow(l.z*.2),vFive),vGlow);a=w.a*l.w;c=w.rgb;
 }else{
  // The wreath of a roll: two rows of folds that open and fade away.
  float r=length(at);if(r>1.||l.w<=0.)discard;
  vec2 way=at/max(r,.001);float s=atan(at.y,at.x)-r*2.6+time*.8;
  float n=lattice(vec3(cos(s)*2.6,sin(s)*2.6,r*4.-time*.5)),band=smoothstep(.5,.72,r+.16*(n-.5))*smoothstep(1.,.8,r+.1*(n-.5));
  float thread=smoothstep(.16,.0,abs(n-.55));
  a=band*(.3+.6*thread)*l.w;c=heated(clamp(.3+.35*n+.55*thread,0.,1.),atan(at.y,at.x)/6.2832+time*.03);
 }
 if(a<.006)discard;
 gl_FragColor=vec4(c*a,a*.93);
}`;

const steps=12;
export function reefSpells(scene,{small}){
 const bitsEach=small?4:7,quads=bitsEach+1,points=(steps+1)*2+quads*4,colours={};
 let room=0,mesh,at,look,mark,mine=[];
 const material=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 const paint=id=>colours[id]??=spells[id].slice(2,5).map(c=>new T.Color(c).toArray());
 // Room for so many fish. The arrays only grow.
 function reserve(count){
  if(count<=room)return;
  room=Math.ceil(count/4)*4;
  mesh?.geometry.dispose();
  const geo=new T.BufferGeometry(),index=[],n=room*points;
  const put=(name,size,moving)=>{const a=new T.BufferAttribute(new Float32Array(n*size),size);if(moving)a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a};
  at=put('position',3,true);look=put('look',4,true);mark=put('mark',2);
  for(const name of ['deep','body','glow'])put(name,3);put('five',1);
  for(let f=0;f<room;f++){
   const base=f*points;
   for(let i=0;i<=steps;i++)for(let s=0;s<2;s++)mark.setXY(base+i*2+s,s*2-1,i/steps);
   for(let i=0;i<steps;i++){const k=base+i*2;index.push(k,k+1,k+2,k+1,k+3,k+2)}
   for(let q=0;q<quads;q++){
    const k=base+(steps+1)*2+q*4;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach((c,j)=>mark.setXY(k+j,...c));
    index.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
  geo.setIndex(index);
  if(mesh)mesh.geometry=geo;
  else{mesh=new T.Mesh(geo,material);mesh.name='reefSpells';mesh.frustumCulled=false;mesh.renderOrder=4;scene.add(mesh)}
  mine=[]
 }
 // Colours change only when another fish takes the place.
 function dress(slot,id){
  if(mine[slot]===id)return;
  mine[slot]=id;
  const geo=mesh.geometry,from=slot*points,[ribbon,bit,,,,five]=spells[id],shades=paint(id);
  ['deep','body','glow'].forEach((name,i)=>{const a=geo.attributes[name];for(let k=0;k<points;k++)a.setXYZ(from+k,...shades[i]);a.needsUpdate=true});
  const a=geo.attributes.five;for(let k=0;k<points;k++)a.setX(from+k,five);a.needsUpdate=true;
  for(let k=0;k<points;k++){
   const q=k-(steps+1)*2,part=q<0?RIBBON:q<4?WREATH:BIT;
   look.setXYZW(from+k,part,part===BIT?bit:ribbon,part===BIT?Math.floor(q/4):slot,0)
  }
 }
 // `list` holds the swimmers, `roll` says how far a fish is in its roll (0 to 1).
 function update(list,time,dt,roll){
  let n=0;
  for(const a of list)if(spells[a.f.id])n++;
  if(!n){if(mesh)mesh.visible=false;return}
  reserve(n);mesh.visible=true;material.uniforms.time.value=time;
  const p=at.array,w=look.array;let slot=0;
  for(const a of list){
   const id=a.f.id;if(!spells[id])continue;
   dress(slot,id);
   const {tall}=prismBuild[id],size=a.root.scale.x,from=slot++*points;
   // The tail lies behind the middle of the body on the side it looks away from.
   const back=(id===33?1:.86)*size,tx=a.x-Math.cos(a.turn)*back,ty=a.y-(a.dy||0)*.3*back,tz=a.z+Math.sin(a.turn)*back-.12*size;
   // Each point is pulled by the one before it at a fixed distance, like a rope,
   // so a slow fish keeps its ribbon and a sharp turn bends it softly. A slow
   // current carries the loose end away from the fish.
   const gap=.2*size,aft=Math.cos(a.turn),away=aft<0?1:-1;
   const trail=a.trail??=Array.from({length:steps+1},(_,i)=>[tx+away*gap*i,ty,tz]);
   trail[0][0]=tx;trail[0][1]=ty;trail[0][2]=tz;
   for(let i=1;i<=steps;i++){
    const b=trail[i-1],c=trail[i];
    c[0]-=aft*dt*.25;
    const x=c[0]-b[0],y=(c[1]-b[1])*(1-dt*.3),z=c[2]-b[2],d=Math.hypot(x,y,z);
    if(d<1e-4){c[0]=b[0]+away*gap;continue}
    const q=gap/d;c[0]=b[0]+x*q;c[1]=b[1]+y*q;c[2]=b[2]+z*q
   }
   const wave=i=>Math.sin(time*1.1-i*.62+id)*.022*i*size;
   const show=roll(a),open=Math.sin(Math.PI*show),half=Math.min(.29,.5*tall+.17)*size*(1+.5*open);
   for(let i=0;i<=steps;i++){
    const b=trail[Math.max(0,i-1)],c=trail[Math.min(steps,i+1)],[x,low,z]=trail[i],y=low+wave(i);
    let u=b[1]-c[1]+wave(Math.max(0,i-1))-wave(Math.min(steps,i+1)),v=c[0]-b[0];const l=Math.hypot(u,v)||1;
    // Seen from behind or from the front the ribbon narrows instead of folding.
    const wide=half*Math.min(1,l/(gap*.9))*(.6+.6*Math.sin(Math.PI*Math.min(1,i/steps*.8+.15)));u*=wide/l;v*=wide/l;
    const k=(from+i*2)*3;
    p[k]=x-u;p[k+1]=y-v;p[k+2]=z;p[k+3]=x+u;p[k+4]=y+v;p[k+5]=z;
    w[(from+i*2)*4+3]=w[(from+i*2+1)*4+3]=.8+.2*open
   }
   const square=(q,x,y,z,r,tilt,fade)=>{
    const c=Math.cos(tilt)*r,s=Math.sin(tilt)*r,k=from+(steps+1)*2+q*4;
    for(let j=0;j<4;j++){
     const X=j===1||j===2?1:-1,Y=j>1?1:-1,o=(k+j)*3;
     p[o]=x+X*c-Y*s;p[o+1]=y+X*s+Y*c;p[o+2]=z;w[(k+j)*4+3]=fade
    }
   };
   square(0,a.x,a.y,a.z-.3*size,open>0?size*(.7+.65*show):0,0,open*.9);
   for(let i=0;i<bitsEach;i++){
    // Born at the tail, drifting along the ribbon and slowly upwards.
    const seed=i*.618%1,age=(time*(.07+.02*seed)+i/bitsEach+id*.13)%1,j=age*steps,f=Math.floor(j),b=trail[f],c=trail[Math.min(steps,f+1)],u=j-f;
    const side=Math.sin(i*2.4+time*.35)*half*1.1;
    square(i+1,b[0]+(c[0]-b[0])*u,b[1]+(c[1]-b[1])*u+wave(j)+side+age*.3*size,b[2]+.04,
     size*(.055+.035*seed)*(1+.5*open),spells[id][1]===kinds.bubble||spells[id][1]===kinds.ember?0:Math.sin(time*.5+i*2)*1.1,Math.sin(Math.PI*age)*.95)
   }
  }
  mesh.geometry.setDrawRange(0,slot*(steps*6+quads*6));
  at.needsUpdate=look.needsUpdate=true
 }
 return {update,dispose(){mesh?.removeFromParent();mesh?.geometry.dispose();material.dispose()}}
}
