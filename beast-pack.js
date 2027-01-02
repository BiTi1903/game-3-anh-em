import * as T from './three.module.min.js?v=8775b02ae7a1';
import {spine} from './nest-whale.js?v=8775b02ae7a1';
// The animals around Tổ Ấm as sculpted models with bones: stag, unicorn, fox, lion, dolphin, whale, ray and dragon.
// art/beast-<name>.bin holds the corners, three steps of detail, and for those that run the bones of one gallop
// (scripts/kit makes them, scripts/pack-beasts.mjs packs them). Where they are is told by nest-river.js,
// nest-dolphins.js, nest-marvels.js and nest-beasts.js in every picture: clear(), then run() or swim() for each,
// then show(). All of one kind and step are drawn in one go; the chip bends them with bones that lie in a picture.
// They are solid: no veils and no glow lie over them, which is what made the former ones slow on a phone.
// ---- The files ------------------------------------------------------------------------------------
const wide=96,files=new Map();
function open(buffer){
 const v=new DataView(buffer),u=i=>v.getUint32(i,true),f=i=>v.getFloat32(i,true),raw=new Uint8Array(buffer);if(u(0)!==0x31575342)throw Error('beast');
 const corners=u(4),steps=u(8),bones=u(12),frames=u(16),ball=[f(20),f(24),f(28),f(32)],low=[f(36),f(40),f(44)],size=f(48),most=f(52),many=Array.from({length:steps},(_,i)=>u(56+i*4));let at=56+steps*4;
 // Every number is the step from the one before, low bytes first, then the high ones.
 const words=(n,out,from,stride,k=1,plus=0)=>{let was=0;for(let i=0;i<n;i++){const d=raw[at+i]|raw[at+n+i]<<8;was=(was+((d>>>1)^-(d&1)))<<16>>16;out[from+i*stride]=(k===1?was&65535:was*k)+plus}at+=n*2};
 const place=new Uint16Array(corners*4);for(let a=0;a<3;a++)words(corners,place,a,4);
 const rest=new Uint8Array(corners*20);for(let c=0;c<20;c++){let was=0;for(let i=0;i<corners;i++)rest[i*20+c]=was=was+raw[at+i]&255;at+=corners}
 const order=new Uint16Array(many.reduce((a,n)=>a+n*3,0));words(order.length,order,0,1);
 const n=frames*bones,run=new Float32Array(n*12);if(n)for(let k=0;k<12;k++)words(n,run,k,12,most/32767);
 return {bones,frames,ball,many,run,make(){
  const a=new T.InterleavedBuffer(rest,20),signed=new T.InterleavedBuffer(new Int8Array(rest.buffer),20),spot=new T.BufferAttribute(place,4,true);let from=0;
  const shapes=many.map(n=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',spot);g.setAttribute('nor',new T.InterleavedBufferAttribute(signed,4,0,true));for(const [i,name] of ['ink','surf','joint','hold'].entries())g.setAttribute(name,new T.InterleavedBufferAttribute(a,4,4+i*4,name!=='joint'));g.setIndex(new T.BufferAttribute(order.subarray(from,from+=n*3),1));g.instanceCount=0;g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);return g});
  return {shapes}
 },grid:[...low,size]}
}
function load(name){
 let p=files.get(name);if(!p){p=fetch('art/beast-'+name+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).then(open);files.set(name,p);p.catch(()=>files.delete(name))}
 return p
}

// ---- The light ------------------------------------------------------------------------------------
const light=`#define sat(x) clamp(x,0.0,1.0)
float BeastHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float BeastNoise(vec3 p)
{
    vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(BeastHash(i), BeastHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(BeastHash(i + vec3(0.0, 1.0, 0.0)), BeastHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
        mix(mix(BeastHash(i + vec3(0.0, 0.0, 1.0)), BeastHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(BeastHash(i + vec3(0.0, 1.0, 1.0)), BeastHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}

// The studio around an animal, for what shines: a wide window above, a small warm one at the side, a violet floor.
vec3 BeastRoom(vec3 r, float day)
{
    vec3 c = mix(mix(vec3(0.16, 0.09, 0.40), vec3(0.20, 0.42, 0.95), smoothstep(-0.5, 0.7, r.y)), mix(vec3(0.50, 0.38, 0.44), vec3(0.55, 0.78, 1.05), smoothstep(-0.5, 0.6, r.y)), day);
    c += vec3(1.5, 1.45, 1.6) * smoothstep(0.55, 0.85, r.y) * (0.65 + 0.35 * day);
    return c + vec3(1.5, 0.85, 0.5) * smoothstep(0.80, 0.94, dot(r, vec3(0.80, 0.25, 0.545)));
}

// Small stars that twinkle under the skin. wide: how much of a cell one dot of the screen covers.
float BeastStars(vec3 p, float wide, float t)
{
    vec3 id = floor(p), f = p - id - 0.5; float s = BeastHash(id + 0.5); if (s < 0.72) return 0.0;
    vec3 o = (vec3(BeastHash(id + 3.1), BeastHash(id + 5.7), BeastHash(id + 7.9)) - 0.5) * 0.5; float size = max(0.15, wide * 1.3), l = length(f - o);
    return smoothstep(size, size * 0.2, l) * (0.15 / size) * (1.0 - smoothstep(0.4, 1.0, wide)) * (0.45 + 0.55 * sin(t * (1.0 + 3.0 * fract(s * 37.0)) + s * 90.0));
}

// n: the way out. v: from the eye to the place. rest: the place on the animal at rest, for what lies in its skin.
// paint: sRGB, open: how much of the light around reaches it. surf: gloss, metal, glow, sky. day: 0 to 1. who: a number of its own.
vec3 BeastLight(vec3 n, vec3 v, vec3 rest, float wide, vec3 paint, float open, vec4 surf, float day, float t, float who)
{
    if (dot(n, v) > 0.0) n = n - 2.0 * dot(n, v) * v;
    vec3 c = pow(max(paint, vec3(0.0, 0.0, 0.0)), vec3(2.2, 2.2, 2.2)); float gloss = surf.x, metal = surf.y, face = max(0.0, -dot(n, v)), edge = 1.0 - face;
    // The lamp hangs over the shoulder of whoever looks, a little to the right: a face is never dark.
    vec3 key = normalize(vec3(0.36, 0.95, 0.42) - v * 0.75); float way = dot(n, key), lit = smoothstep(-0.45, 1.0, way), high = n.y * 0.5 + 0.5;
    vec3 lamp = mix(vec3(0.92, 0.90, 1.08), vec3(1.22, 1.10, 0.94), day), air = mix(mix(vec3(0.34, 0.18, 0.60), vec3(0.34, 0.56, 1.0), high), mix(vec3(0.60, 0.46, 0.52), vec3(0.58, 0.74, 1.0), high), day);
    // The galaxy in the skin: two veils of colour that drift, and stars.
    if (surf.w > 0.01)
    {
        float a = BeastNoise(rest * 2.1 + vec3(0.0, t * 0.05, who * 9.0)), b = BeastNoise(rest * 4.7 - a * 1.6 + 7.0);
        vec3 veil = c * (0.62 + 0.55 * a) + (c.brg * 0.55 + vec3(0.05, 0.02, 0.10)) * smoothstep(0.42, 0.85, a * 0.55 + b * 0.45) * 0.9;
        c = mix(c, veil, surf.w);
    }
    // Light goes a little way into it, so the turn to the shade is warm and full of its own colour.
    vec3 own = c / max(max(c.r, max(c.g, c.b)), 0.02), turn = own * own * exp(-(way + 0.05) * (way + 0.05) * 9.0);
    vec3 shut = mix(pow(own, vec3(1.5, 1.5, 1.5)) * 0.36 + vec3(0.03, 0.01, 0.07), vec3(1.0, 1.0, 1.0), smoothstep(0.1, 0.95, open));
    vec3 o = c * (lamp * lit * 0.98 + air * 0.52 + turn * 0.20) * shut;
    vec3 r = reflect(v, n), h = normalize(key - v); float nh = max(0.0, dot(n, h)), near = open * open, fres = edge * edge; fres *= fres * edge;
    if (metal > 0.01)
    {
        vec3 m = BeastRoom(r, day) * (c * 1.55 + 0.03) * mix(0.35, 1.0, near) + c * 0.22 * lamp; o = mix(o, m, metal);
    }
    float shine = pow(nh, mix(9.0, 220.0, gloss * gloss)) * (0.06 + gloss * gloss * 1.25);
    o += lamp * shine * near * mix(vec3(1.0, 1.0, 1.0), own, metal) + BeastRoom(r, day) * (fres * (0.20 + 0.55 * gloss) + 0.045 * gloss) * near * (1.0 - metal);
    // A seam of light along the edge, cool from above and rosy from below.
    o += mix(vec3(0.95, 0.42, 0.95), mix(vec3(0.40, 0.78, 1.20), vec3(1.0, 0.92, 0.80), day), high) * pow(edge, 3.2) * (0.62 - 0.30 * day) * (0.35 + 0.65 * near) * (1.0 - metal * 0.6);
    o += c * surf.z * (1.25 + 0.35 * sin(t * 2.2 + rest.y * 4.0 + who * 6.28) + 0.5 * edge);
    if (surf.w > 0.01) o += vec3(1.05, 1.0, 0.92) * (BeastStars(rest * 7.5 + 3.0, wide * 7.5, t) * 1.5 + BeastStars(rest * 13.0, wide * 13.0, t) * 0.9) * surf.w * (1.0 - 0.45 * day);
    return o;
}

// From light to what the screen shows. It gives sRGB numbers.
vec3 BeastShow(vec3 c)
{
    float l = dot(c, vec3(0.25, 0.6, 0.15)); c = max(mix(vec3(l, l, l), c, 1.10), 0.0);
    c = c * (1.0 + c * 0.05) / (1.0 + c * 0.42); return pow(sat(c * 1.06), vec3(0.4545, 0.4545, 0.4545));
}

// An animal comes out of stardust and goes back into it. Below 0 there is nothing, in w; rgb is the hem that burns.
vec4 BeastDust(vec3 rest, float shown, float t)
{
    float n = BeastNoise(rest * 5.5 + vec3(0.0, -t * 0.25, 0.0)) * 0.62 + BeastNoise(rest * 15.0) * 0.38, k = n - (1.0 - shown) * 1.12 + 0.06;
    return vec4(vec3(0.55, 0.85, 1.6) * smoothstep(0.13, 0.0, k) * 1.9, k);
}

// Hair and fins that hang free move with the air.
vec3 BeastFlutter(vec3 p, float loose, float t) { float a = t * 5.2 - p.z * 2.4 + p.y * 1.3; return p + vec3(sin(a) * 0.085, sin(a * 0.83 + 1.3) * 0.075, cos(a * 0.61) * 0.05) * loose; }`;
const vert=`in vec4 nor,ink,surf,joint,hold;uniform highp sampler2D uMoves;uniform float uTime,uFrom;uniform vec4 uGrid;out vec3 vN,vV,vP;out vec4 vC,vS;flat out vec3 vWho;
${light.slice(light.indexOf('// Hair'))}
void main(){int row=int(uFrom+.5)+gl_InstanceID;vec4 own=texelFetch(uMoves,ivec2(${wide-1},row),0);vec3 rest=position*uGrid.w+uGrid.xyz;
 vec4 p=vec4(BeastFlutter(rest,max(0.,nor.w),uTime+own.y*40.),1.),x=vec4(0.),y=vec4(0.),z=vec4(0.);
 for(int i=0;i<4;i++){float w=hold[i];if(w<.002)continue;int b=int(joint[i]+.5)*3;x+=w*texelFetch(uMoves,ivec2(b,row),0);y+=w*texelFetch(uMoves,ivec2(b+1,row),0);z+=w*texelFetch(uMoves,ivec2(b+2,row),0);}
 vec4 at=modelMatrix*vec4(dot(x,p),dot(y,p),dot(z,p),1.);vN=mat3(modelMatrix)*vec3(dot(x.xyz,nor.xyz),dot(y.xyz,nor.xyz),dot(z.xyz,nor.xyz));
 vV=at.xyz-cameraPosition;vP=rest;vC=ink;vS=surf;vWho=own.xyz;gl_Position=projectionMatrix*viewMatrix*at;}`;
const frag=`in vec3 vN,vV,vP;in vec4 vC,vS;flat in vec3 vWho;uniform float uTime;out vec4 pc;
${light}
void main(){vec3 hem=vec3(0.);
#ifdef DUST
 vec4 dust=BeastDust(vP,vWho.x,uTime);if(dust.w<0.)discard;hem=dust.rgb;
#endif
 pc=vec4(BeastShow(BeastLight(normalize(vN),normalize(vV),vP,length(fwidth(vP)),vC.rgb,vC.a,vS,vWho.z,uTime,vWho.y)+hem),1.);}`;

// ---- Where they are -------------------------------------------------------------------------------
// A run or the beat of wings is packed in the file. What swims along a line has a spine: its first and last joint and how
// many there are, as in `spine` of scripts/kit/sea.py and dragon.py, and limbs that hang on the spine, in the order of
// their joints there. `turned` of swim() turns each of them, around the way it goes [0] and across it [1].
const pair=(x,y,z)=>[[x,y,z],[-x,y,z]];
const spines={
 dolphin:{front:1.1,back:2.3,count:12,y:.05,limbs:pair(.38,-.20,.55)},
 whale:{front:1.6,back:4.4,count:13,y:.05,limbs:pair(1.10,-.55,.95)},
 dragon:{front:0,back:23,count:24,y:0,limbs:[[0,-.16,.86],...pair(.58,-.18,-4.9),...pair(.52,-.16,-12.3)]}
};
export const kinds=['stag','unicorn','fox','lion'];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

// low: a weak phone. names: the animals that this pack will show.
export function pack({low=false,names=[]}={}){
 const o=new T.Group(),q=new T.Vector3(),herd=new Map(),maps=new Map(),shared={uTime:{value:0},uMoves:{value:null}};let over=false,asked=null;o.raycast=()=>{};
 // One animal is a name and its numbers: step of the run 0 to 1, how much of it is there, a number of its own, the
 // day 0 to 1, how many joints it says by itself, then 12 numbers for where it stands or for each of its joints.
 const list=o.beasts=[];o.told=0;
 const one=(name,phase,shown,who,day,joints)=>{const long=5+12*Math.max(1,joints);let b=list[o.told];if(b?.numbers.length!==long)b=list[o.told]={name,numbers:new Float32Array(long)};b.name=name;o.told++;const v=b.numbers;v[0]=phase-Math.floor(phase);v[1]=shown;v[2]=who;v[3]=day;v[4]=joints;return v};
 // One mesh for each step of detail, once for those that are all there and once for those that come and go.
 function dress(name,data){
  if(over)return;
  const {shapes}=data.make(),grid={value:new T.Vector4(...data.grid)},steps=shapes.map(shape=>[0,1].map(dusty=>{
   const m=new T.Mesh(shape,new T.ShaderMaterial({glslVersion:T.GLSL3,fog:false,toneMapped:false,defines:dusty?{DUST:1}:{},vertexShader:vert,fragmentShader:frag,uniforms:{...shared,uGrid:grid,uFrom:{value:0}}}));
   m.frustumCulled=false;m.raycast=()=>{};m.visible=false;o.add(m);return m
  }));herd.set(name,{...data,steps})
 }
 // Row by row what the chip needs: three rows of a matrix for each bone, and at the end what the whole animal has.
 function write(to,at,{numbers:v},{bones,frames,run}){
  const joints=v[4];
  if(joints)for(let b=0;b<joints;b++)for(let i=0;i<3;i++)for(let j=0;j<4;j++)to[at+b*12+i*4+j]=v[5+b*12+j*3+i];
  else{
   // Between two moments of the run.
   const x=v[0]*frames,f=Math.floor(x),k=x-f,l=1-k,A=f%frames*bones*12,Z=(f+1)%frames*bones*12;
   for(let b=0;b<bones*12;b+=12)for(let j=0;j<4;j++){
    const X=run[A+b+j]*l+run[Z+b+j]*k,Y=run[A+b+j+4]*l+run[Z+b+j+4]*k,W=run[A+b+j+8]*l+run[Z+b+j+8]*k;
    for(let i=0;i<3;i++)to[at+b+i*4+j]=v[5+i]*X+v[8+i]*Y+v[11+i]*W+(j===3?v[14+i]:0)
   }
  }
  to[at+wide*4-4]=v[1];to[at+wide*4-3]=v[2];to[at+wide*4-2]=v[3]
 }
 const mid=new T.Vector3(),eye=new T.Vector3();
 return Object.assign(o,{
  limbs:name=>spines[name].limbs.length,
  // The files. Without them, as with no connection, the animals stay away and are asked for again later.
  ready(){return asked??=Promise.all(names.map(async name=>{if(!herd.has(name))dress(name,await load(name))})).catch(()=>{setTimeout(()=>{asked=null},20000)})},
  clear(){o.told=0;for(const {steps} of herd.values())for(const pair of steps)for(const m of pair)m.visible=false},
  // Once all have been told, before the picture is drawn. px: how many dots a thing one unit wide has, one unit away.
  show(camera,px,time){
   if(!o.told)return;if(!asked)o.ready();
   let rows=8;while(rows<o.told)rows*=2;
   let map=maps.get(rows);if(!map){map=new T.DataTexture(new Float32Array(wide*rows*4),wide,rows,T.RGBAFormat,T.FloatType);maps.set(rows,map)}
   const to=map.image.data,jobs=[];camera.getWorldPosition(eye);
   for(let i=0;i<o.told;i++){
    const b=list[i],h=herd.get(b.name);if(!h||b.numbers[1]<=.01)continue;
    const v=b.numbers,k=5+12*Math.floor(v[4]/3),[x,y,z,r]=h.ball;
    mid.set(v[k]*x+v[k+3]*y+v[k+6]*z+v[k+9],v[k+1]*x+v[k+4]*y+v[k+7]*z+v[k+10],v[k+2]*x+v[k+5]*y+v[k+8]*z+v[k+11]);
    // So many dots from its middle to its edge. The finest step is for one that fills the picture.
    const dots=px*r*Math.hypot(v[k],v[k+1],v[k+2])/Math.max(.1,mid.distanceTo(eye))/(low?1.4:1);let step=0;
    while(step+1<h.steps.length&&h.many[step]*3>dots*dots*(step?2.7:.9))step++;
    jobs.push([h.steps[step][v[1]<.995?1:0],b,h])
   }
   // Alike ones lie in one piece of the picture and are drawn in one go.
   let row=0;for(const [m] of jobs){if(m.visible)continue;m.visible=true;m.material.uniforms.uFrom.value=row;let n=0;for(const [other,b,h] of jobs)if(other===m){write(to,row++*wide*4,b,h);n++}m.geometry.instanceCount=n}
   if(row){map.needsUpdate=true;shared.uMoves.value=map;shared.uTime.value=time%3600}
  },
  end(){over=true;for(const {steps} of herd.values())for(const pair of steps)for(const m of pair){m.geometry.dispose();m.material.dispose()}for(const m of maps.values())m.dispose();herd.clear();maps.clear();o.removeFromParent()},
  // It runs, or beats its wings, at the place `at`, a matrix.
  run(name,at,{phase=0,shown=1,who=0,day=0}={}){const n=one(name,phase,shown,who,day,0),e=at.elements;for(let c=0;c<4;c++)for(let i=0;i<3;i++)n[5+c*3+i]=e[c*4+i]},
  // It swims. line(d, out): the place d behind the first joint. turned(i): [around the way it goes, across it] of limb i.
  swim(name,line,scale,{roll=0,shown=1,who=0,day=0,turned=null}={}){
   const s=spines[name],{count,limbs}=s,n=one(name,0,shown,who,day,count+limbs.length),F=o.frames??=new Float32Array(64*12),step=spine(F,count,[s.front,s.back],line,scale,roll);
   const put=(j,px,py,pz,a,X,Y,Z)=>{
    // The axes of joint j, scaled, then it is moved back to where it lies at rest.
    const k=5+j*12;n[k]=X.x*scale;n[k+1]=X.y*scale;n[k+2]=X.z*scale;n[k+3]=Y.x*scale;n[k+4]=Y.y*scale;n[k+5]=Y.z*scale;n[k+6]=Z.x*scale;n[k+7]=Z.y*scale;n[k+8]=Z.z*scale;
    for(let i=0;i<3;i++)n[k+9+i]=a[i]-n[k+i]*px-n[k+3+i]*py-n[k+6+i]*pz
   };
   for(let j=0;j<count;j++){const a=j*12;x.fromArray(F,a+3);y.fromArray(F,a+6);z.fromArray(F,a+9);p.fromArray(F,a).addScaledVector(y,s.y*scale).toArray(at);put(j,0,s.y,s.front-j*step,at,x,y,z)}
   limbs.forEach((limb,l)=>{
    // What lies in front of the first joint is stiff.
    const far=clamp((s.front-limb[2])/step,0,count-1.001),i=far|0,u=far-i,over=Math.max(0,limb[2]-s.front),[roll1,pitch]=turned?.(l)||rest;
    for(const k of [0,3,6,9])axes[k/3].fromArray(F,i*12+k).lerp(q.fromArray(F,i*12+12+k),u);const [mid,X,Y,Z]=axes;
    p.copy(mid).addScaledVector(X,limb[0]*scale).addScaledVector(Y,limb[1]*scale).addScaledVector(Z,over*scale).toArray(at);
    let c=Math.cos(roll1),w=Math.sin(roll1);x.copy(X).multiplyScalar(c).addScaledVector(Y,w);y.copy(Y).multiplyScalar(c).addScaledVector(X,-w);
    c=Math.cos(pitch);w=Math.sin(pitch);z.copy(Z).multiplyScalar(c).addScaledVector(y,-w);y.multiplyScalar(c).addScaledVector(Z,w);put(count+l,...limb,at,x,y,z)
   });
   return F
  },
  count:name=>spines[name].count
 })
}
const p=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),axes=Array.from({length:4},()=>new T.Vector3()),at=[0,0,0],rest=[0,0];
