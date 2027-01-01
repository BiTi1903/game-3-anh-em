import * as T from './three.module.min.js';
import {spine} from './nest-whale.js';
// The animals that the Unity app has as models with bones (scripts/kit/herd.py and sea.py, .beast files). The page
// keeps their ways and their clock and says every picture who is where. Unity bends, lights and draws them, see
// unity/Assets/Game/Beast.cs. A browser has none of this and keeps its own.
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

export function pack(){
 const o=new T.Object3D(),q=new T.Vector3();o.isPack=true;o.raycast=()=>{};
 // One animal is a name and its numbers: step of the run 0 to 1, how much of it is there, a number of its own, the
 // day 0 to 1, how many joints it says by itself, then 12 numbers for where it stands or for each of its joints.
 const list=o.beasts=[];o.told=0;
 const one=(name,phase,shown,who,day,joints)=>{const long=5+12*Math.max(1,joints);let b=list[o.told];if(b?.numbers.length!==long)b=list[o.told]={name,numbers:new Float32Array(long)};b.name=name;o.told++;const v=b.numbers;v[0]=phase-Math.floor(phase);v[1]=shown;v[2]=who;v[3]=day;v[4]=joints;return v};
 return Object.assign(o,{
  limbs:name=>spines[name].limbs.length,
  clear(){o.told=0},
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
