import * as T from './three.module.min.js?v=e083a369bc3f';
import {shade} from './nest-kit.js?v=e083a369bc3f';
import {paths,side,middle} from './nest-paths.js?v=e083a369bc3f';
import {skinMaterial} from './nest-skins.js?v=e083a369bc3f';
// The ways a player has drawn over the lawn: from squares of half a metre to a surface
// with round corners, and what runs along its sides.
const fine=.25,flat=-.036,clear=.5001;
// How much of the surface lies around every point of a grid of a quarter metre: 1 well
// inside, 0 outside, a half on the outline of the squares.
function fieldOf(squares){
 let x1=1e9,z1=1e9,x2=-1e9,z2=-1e9;for(const [x,z] of squares){x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z)}
 const pad=4,X=x1-side/2-pad*fine,Z=z1-side/2-pad*fine,W=Math.round((x2-x1+side)/fine)+pad*2+1,D=Math.round((z2-z1+side)/fine)+pad*2+1;let f=new Float32Array(W*D);
 for(const [x,z] of squares){const i=Math.round((x-side/2-X)/fine),j=Math.round((z-side/2-Z)/fine);for(let a=0;a<3;a++)for(let b=0;b<3;b++)f[(j+b)*W+i+a]+=(a===1?.5:.25)*(b===1?.5:.25)*4}
 for(let n=0;n<3;n++)for(const [step,from] of [[1,0],[W,1]]){
  const g=new Float32Array(W*D);for(let j=from;j<D-from;j++)for(let i=1-from;i<W-1+from;i++){const k=j*W+i;g[k]=f[k]*.5+(f[k-step]+f[k+step])*.25}f=g
 }
 return {f,W,D,X,Z,at(x,z){const i=Math.round((x-X)/fine),j=Math.round((z-Z)/fine);return i<0||j<0||i>=W||j>=D?0:f[j*W+i]}}
}
// The part of the grid above `cut`, and the outline of it as a list of short pieces.
function surface({f,W,D,X,Z},cut,soft){
 const pos=[],rgb=[],idx=[],rim=[],fade=v=>soft?Math.min(1,(v-cut)/soft):1;
 const add=(x,z,v)=>{pos.push(x,flat,z);rgb.push(1,1,1,fade(v));return pos.length/3-1};
 for(let j=0;j<D-1;j++){
  let run=-1;const flush=i=>{if(run<0)return;const a=X+run*fine,b=X+i*fine,c=Z+j*fine,p=add(a,c,2),q=add(a,c+fine,2),r=add(b,c+fine,2),s=add(b,c,2);idx.push(p,q,r,p,r,s);run=-1};
  for(let i=0;i<W-1;i++){
   const k=j*W+i,v=[f[k],f[k+W],f[k+W+1],f[k+1]],low=Math.min(...v);
   // Whole squares in a row become one long piece.
   if(low>=cut+soft){if(run<0)run=i;continue}
   flush(i);if(Math.max(...v)<=cut)continue;
   const at=[[X+i*fine,Z+j*fine],[X+i*fine,Z+(j+1)*fine],[X+(i+1)*fine,Z+(j+1)*fine],[X+(i+1)*fine,Z+j*fine]],ring=[],cuts=[];
   for(let n=0;n<4;n++){
    const m=(n+1)%4,a=v[n],b=v[m];if(a>cut)ring.push(add(...at[n],a));
    if(a>cut!==b>cut){const t=(cut-a)/(b-a),p=[at[n][0]+(at[m][0]-at[n][0])*t,at[n][1]+(at[m][1]-at[n][1])*t];ring.push(add(...p,cut));cuts.push(p)}
   }
   for(let n=2;n<ring.length;n++)idx.push(ring[0],ring[n-1],ring[n]);
   for(let n=0;n+1<cuts.length;n+=2)rim.push([cuts[n],cuts[n+1]])
  }
  flush(W-1)
 }
 return {pos,rgb,idx,rim}
}
// Short pieces joined end to end, and a little rounder than the grid.
function lines(rim){
 const key=([x,z])=>Math.round(x*200+.37)+','+Math.round(z*200+.37),ends=new Map(),used=new Set(),out=[];
 for(const s of rim)for(const p of s){const k=key(p);ends.has(k)?ends.get(k).push(s):ends.set(k,[s])}
 const walk=(s,p)=>{const line=[];for(;;){const k=key(p),next=ends.get(k)?.find(q=>!used.has(q));if(!next)return line;used.add(next);p=key(next[0])===k?next[1]:next[0];line.push(p)}};
 for(const s of rim){
  if(used.has(s))continue;used.add(s);let line=[...walk(s,s[0]).reverse(),s[0],s[1],...walk(s,s[1])];if(line.length<3)continue;
  const round=key(line[0])===key(line.at(-1));
  for(let n=0;n<2;n++)line=line.map((p,i)=>{const a=line[i-1]||(round&&line.at(-2)),b=line[i+1]||(round&&line[1]);return a&&b?[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4]:p});
  out.push(line)
 }
 return out
}
// Points at even distances along a line, each with the way it runs.
function* along(line,gap){let run=gap/2;for(let i=1;i<line.length;i++){const [ax,az]=line[i-1],[bx,bz]=line[i],l=Math.hypot(bx-ax,bz-az)||1e-6;for(run+=l;run>=gap;run-=gap){const t=1-(run-gap)/l;yield [ax+(bx-ax)*t,az+(bz-az)*t,Math.atan2(bx-ax,bz-az)]}}}
const rail=(k,line,r,y,c)=>k.tube(line.map(([x,h,z])=>[x,h+y,z]),r,c,{steps:Math.min(260,line.length*2),s:5});
const trims={
 gold(k,line,c){rail(k,line,.07,-.012,[c,'satin']);rail(k,line,.026,.056,[0xe8b954,'gilt'])},
 glow(k,line,c){rail(k,line,.062,-.012,[0x343a72,'satin']);rail(k,line,.026,.048,[c,'glow'])}
};
// Pieces that lie along the sides: how far apart, and how one is made.
const single={
 stones:[.2,(k,x,z,a,c,r)=>k.at(x,-.05,z,{ry:a+r()},()=>k.ball(0,.018,0,.085+.045*r(),.06+.035*r(),.07+.03*r(),shade(c,(r()-.5)*.3),8))],
 shells:[.42,(k,x,z,a,c,r)=>k.at(x+(r()-.5)*.14,-.05,z+(r()-.5)*.14,{ry:r()*6},()=>{const h=shade(r()<.4?0xffffff:c,(r()-.5)*.12),s=.8+r()*.5;for(let i=-2;i<3;i++)k.ball(Math.sin(i*.42)*.042*s,.018,Math.cos(i*.42)*.042*s,.016*s,.02*s,.05*s,i%2?shade(h,-.1):h,5)})],
 brick:[.215,(k,x,z,a,c,r)=>k.at(x,-.06,z,{ry:a},()=>k.box(0,.02,0,.1,.09,.2,shade(c,(r()-.5)*.24),.014))],
 block:[.33,(k,x,z,a,c,r)=>k.at(x,-.06,z,{ry:a+(r()-.5)*.06},()=>k.box(0,.015,0,.13,.095+.015*r(),.31,shade(c,(r()-.5)*.16),.022))],
 log:[.52,(k,x,z,a,c,r)=>k.at(x,-.05,z,{ry:a},()=>{const h=shade(c,(r()-.5)*.2);k.rod(0,.035,-.25,0,.035,.25,.056,h,{s:8});k.rod(0,.035,.249,0,.035,.256,.042,shade(c,.45),{s:8});k.rod(0,.035,-.249,0,.035,-.256,.042,shade(c,.45),{s:8})})],
 puff:[.24,(k,x,z,a,c,r)=>{const s=.1+.07*r();k.ball(x+(r()-.5)*.1,.02,z+(r()-.5)*.1,s,s*.75,s,shade(c,-.05*r()),9)}]
};
// What stands on the grass beside a way: how far apart, how far out, and how one is made.
const lit=c=>[c,'glow'],gilt=[0xe2b04a,'gilt'],leaves=(k,c,n,h,w,r)=>{for(let i=0;i<n;i++)k.leaf(0,0,0,h*(.7+.5*r()),w,i/n*6.28+r(),1.25-.5*r(),shade(c,(r()-.5)*.3),.9)};
const beside={
 tuft:[.42,.1,(k,c,r)=>{leaves(k,c,5,.2,.035,r);if(r()<.3)k.bloom(.05,.14,.02,.045,[0xffffff,0xffd75e,0xf7a9c8][Math.floor(r()*3)])}],
 fern:[.55,.14,(k,c,r)=>{leaves(k,c,7,.3,.075,r);if(r()<.35)k.ball(.1,.02,.03,.07,.05,.06,0x9aa19a,7)}],
 bloom:[.44,.13,(k,c,r)=>{leaves(k,0x5f9f4c,4,.17,.05,r);for(let i=0;i<3;i++){const a=i*2.1+r(),h=.12+.09*r();k.rod(0,0,0,Math.sin(a)*.07,h,Math.cos(a)*.07,.006,0x5f9f4c,{s:4});k.bloom(Math.sin(a)*.07,h,Math.cos(a)*.07,.055+.02*r(),i?c:shade(c,.5))}}],
 topiary:[1.9,.3,(k,c)=>{k.cyl(0,0,0,.13,.2,0xf2ece0,{top:.17,s:12});k.hoop(0,.2,0,.165,.018,gilt,{lie:true,s:14});k.cyl(0,.2,0,.018,.2,0x7a5636,{s:6});k.crown(0,.52,0,[[0,0,0,.17],[.09,.05,.06,.11,.08],[-.09,-.03,.06,.11,-.06],[0,.02,-.1,.11]],c);k.ball(0,.76,0,.075,.075,.075,c,9)}],
 rope:[1.5,.17,(k,c)=>{k.cyl(0,-.02,0,.1,.035,gilt,{s:14});k.cyl(0,0,0,.02,.6,gilt,{s:8});k.ball(0,.63,0,.045,.045,.045,gilt,10)}],
 star:[1.15,.17,(k,c,r)=>{const h=.24+.16*r();k.cyl(0,-.02,0,.012,h,[0x7c86c8,'satin'],{s:6});k.at(0,h+.04,0,{ry:r()*3},()=>k.slab(0,0,-.015,'star',.16,.16,.03,lit(c)))}],
 crystal:[.85,.19,(k,c,r)=>{for(let i=0;i<4;i++){const a=i*1.7+r(),h=i?.12+.1*r():.3+.12*r();k.at(i?Math.sin(a)*.08:0,-.03,i?Math.cos(a)*.08:0,{rx:i?Math.cos(a)*.35:0,rz:i?-Math.sin(a)*.35:0},()=>k.lathe(0,0,0,[[.03,0],[.045,h*.7],[0,h]],i%2?lit(shade(c,.25)):[shade(c,-.1),'gloss'],6))}}],
 pot:[1.7,.22,(k,c,r)=>{k.turned(0,-.02,0,[[.08,0],[.14,.06],[.15,.15],[.11,.2],[.135,.23]],c,14);leaves(k,0x4f9a4c,0,0,0,r);k.crown(0,.3,0,[[0,0,0,.12],[.07,.03,.05,.08],[-.07,.02,-.04,.08]],0x4f9a4c);for(let i=0;i<6;i++)k.bloom(Math.sin(i*1.05)*.1,.33+.05*(i%2),Math.cos(i*1.05)*.1,.05,[0xff5f86,0xffc24a][i%2])}],
 reed:[.62,.16,(k,c,r)=>{leaves(k,c,6,.36,.03,r);for(let i=0;i<2;i++){const x=.05*(i*2-1),h=.3+.12*r();k.rod(0,0,0,x,h,.02,.007,c,{s:4});k.rod(x,h,.02,x*1.1,h+.09,.02,.02,0x8a5a35,{s:7})}}],
 lantern:[1.7,.24,(k,c)=>{k.cyl(0,-.03,0,.1,.05,0x8f897e,{s:10});k.cyl(0,.02,0,.028,.52,[0x7a2a20,'satin'],{s:8});k.rod(0,.52,0,0,.52,.16,.014,gilt,{s:6});k.turned(0,.27,.14,[[.04,0],[.085,.05],[.1,.11],[.085,.17],[.04,.22]],lit(c),12);k.cyl(0,.255,.14,.045,.02,gilt,{s:10});k.cyl(0,.485,.14,.045,.02,gilt,{s:10});k.rod(0,.19,.14,0,.255,.14,.012,0xe8b14a,{s:5});k.ball(0,.57,0,.04,.04,.04,gilt,8)}],
 planet:[1.35,.22,(k,c,r)=>{const h=.34+.16*r(),q=[c,0x9fb4ff,0xff9fdc,0x7fe8d8][Math.floor(r()*4)];k.cyl(0,-.03,0,.07,.03,[0x343a72,'satin'],{s:10});k.cyl(0,0,0,.01,h,[0xaab4ff,'glow'],{s:5});k.ball(0,h+.08,0,.09,.09,.09,lit(q),11);if(r()<.6)k.at(0,h+.08,0,{rx:.4,rz:.3},()=>k.hoop(0,0,0,.145,.012,[0xffe6b0,'glow'],{lie:true,s:18}))}]
};
// Ways of single steps: how far apart they lie, and how one is made.
const treads={
 stone:[.56,(k,r)=>{const t=r(),w=r();k.at(0,0,0,{s:[1,1,.8+.2*w]},()=>k.cyl(0,0,0,.2+.05*t,.06,shade(0xc4beb0,(w-.5)*.26),{top:.185+.05*t,s:10,b:.014}));if(r()<.5)k.leaf(.2,0,.04,.14,.03,1+r(),1.1,0x6fa84c)}],
 wood:[.6,(k,r)=>{const t=.21+.06*r(),c=shade(0xc99a63,(r()-.5)*.2);k.cyl(0,0,0,t,.075,0x76502f,{s:13,b:.01});k.cyl(0,.075,0,t*.88,.004,c,{s:13,b:.001});for(const [q,h] of [[.68,-.25],[.62,.05],[.4,-.25],[.34,.05],[.14,-.3]])k.cyl(0,.077+.002*(1-q),0,t*q,.004,shade(c,h),{s:12,b:.001})}],
 moon:[.62,(k,r)=>{const t=.23+.05*r();k.cyl(0,-.005,0,t*1.12,.04,[0x9fb4ff,'glow'],{s:16,b:.01});k.cyl(0,.02,0,t,.05,[0xe9eeff,'satin'],{s:16,b:.014});for(let i=0;i<4;i++){const a=i*1.9+r(),d=t*(.25+.4*r());k.cyl(Math.sin(a)*d,.069,Math.cos(a)*d,.028+.03*r(),.004,[0xb9c4ee,'satin'],{s:9,b:.001})}}],
 lotus:[.68,(k,r)=>{const t=.26+.05*r(),c=shade(0x5cae72,(r()-.5)*.25);k.lathe(0,.012,0,[[t*.7,0],[t,.018],[t*1.04,.05],[t*.98,.05],[t*.9,.03],[0,.026]],c,16);for(let i=0;i<7;i++){const a=i*.9;k.rod(Math.sin(a)*.03,.041,Math.cos(a)*.03,Math.sin(a)*t*.86,.045,Math.cos(a)*t*.86,.005,shade(c,.35),{s:4})}},(k,r)=>{const c=r()<.6?0xff9fc4:0xfff0f6;for(const [n,h,q,l] of [[8,.02,.5,.15],[7,.035,.95,.13],[5,.05,1.3,.1]])for(let i=0;i<n;i++)k.leaf(0,h,0,l,.075,i/n*6.28+q,q,shade(c,q>1?.3:0),-.5);k.ball(0,.08,0,.03,.03,.03,0xffd45e,8)}]
};
// The ground is darker where a surface with a hard edge lies in it.
const bed=new T.MeshBasicMaterial({color:0x1d1409,vertexColors:true,transparent:true,opacity:.42,depthWrite:false});
function sheet({pos,rgb,idx},y,tint){
 const g=new T.BufferGeometry(),n=pos.length/3,nor=new Float32Array(n*3),uv=new Float32Array(n*2);for(let i=0;i<n;i++){pos[i*3+1]=y;nor[i*3+1]=1;uv[i*2]=pos[i*3]/2;uv[i*2+1]=-pos[i*3+2]/2}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));if(tint)g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));g.setIndex(idx);return g
}
export function layPath(out,k,cells,yard,{low,cpu}){
 let roll=977;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,few=low||cpu,sorts=new Map(),lotX=-yard.X-1.4,front=-yard.Z-.45;
 for(const [c,id] of [...cells].sort((a,b)=>a[0]-b[0])){if(!sorts.has(id))sorts.set(id,[]);sorts.get(id).push(middle(c))}
 const all=sorts.size>1&&fieldOf([...cells.keys()].map(middle));
 const wall=(x,z)=>{const w=yard.at(x,z);return w===1||w===3},round=[[.2,0],[-.2,0],[0,.2],[0,-.2]];
 for(const [id,squares] of sorts){
  const q=paths[id],field=fieldOf(squares),loose=q.pattern==='plain',soft=cpu?0:q.soft||0,land=surface(field,soft?Math.max(.06,clear-soft*.8):clear,soft);
  if(q.steps){
   // Single pieces in a loose pattern, a step apart, where the way is wide enough for one.
   const [gap,put,bud]=treads[q.steps];let n=0;
   for(let j=0,z=field.Z;z<field.Z+field.D*fine;z+=gap*.86,j++)for(let x=field.X+(j%2?gap/2:0);x<field.X+field.W*fine;x+=gap){
    const X=x+(rnd()-.5)*.1,Z=z+(rnd()-.5)*.1,a=rnd()*6;if(field.at(X,Z)<.62||yard.at(X,Z)||++n>(few?260:900))continue;
    k.at(X,-.055,Z,{ry:a},()=>put(k,rnd));if(bud&&n%4===1)k.at(X+gap*.5,-.03,Z+.05,{},()=>bud(k,rnd))
   }
  }
  if(land.idx.length&&!loose){
   if(!cpu&&!soft){const m=new T.Mesh(sheet(surface(field,.06,.42),-.043,true),bed);m.renderOrder=-.95;out.add(m)}
   const m=new T.Mesh(sheet(land,flat,soft>0),skinMaterial('p'+id,low,soft>0));m.receiveShadow=true;m.renderOrder=-.9;out.add(m)
  }
  if(!q.edge&&!q.trim)continue;
  // No kerb where two surfaces meet, at a wall, or on the last step to the jetty.
  const shut=(x,z)=>z>front||Math.abs(x)>lotX+.3||wall(x,z)||all&&all.at(x,z)>.8||round.some(([a,b])=>wall(x+a,z+b)),rims=lines(land.rim);
  if(q.edge){
   const [kind,c]=q.edge;let left=few?240:700;
   for(const line of rims){
    let part=[];const flush=()=>{
     if(part.length>2){if(trims[kind])trims[kind](k,part.map(([x,z])=>[x,-.045,z]),c);else{const [gap,put]=single[kind];for(const [x,z,a] of along(part,gap*(few?1.4:1))){if(--left<0)break;put(k,x,z,a,c,rnd)}}}part=[]
    };
    for(const p of line)shut(...p)?flush():part.push(p);flush()
   }
  }
  if(q.trim){
   const [kind,c]=q.trim,[gap,far,put]=beside[kind],whole=all||field;let left=few?70:260;
   for(const line of rims)for(const [x,z,a] of along(line,gap*(few?1.5:1)*(gap<1?.8+rnd()*.4:1))){
    // The side of the grass is the one with less of the way.
    const u=Math.cos(a),v=-Math.sin(a),s=whole.at(x+u*.3,z+v*.3)>whole.at(x-u*.3,z-v*.3)?-1:1,X=x+u*s*far,Z=z+v*s*far;
    if(shut(x,z)||whole.at(X,Z)>.45||yard.at(X,Z)||round.some(([a,b])=>yard.at(X+a,Z+b)))continue;
    if(--left<0)break;k.at(X,-.05,Z,{ry:a+(s>0?-1:1)*Math.PI/2},()=>put(k,c,rnd))
   }
  }
 }
}
