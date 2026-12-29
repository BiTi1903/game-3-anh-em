import * as T from './three.module.min.js?v=aaf572c89171';
import {shade} from './nest-kit.js?v=aaf572c89171';
import {paths,side,middle} from './nest-paths.js?v=aaf572c89171';
import {skinMaterial} from './nest-skins.js?v=aaf572c89171';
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
const trims={
 curb(k,line,c){k.tube(line,.05,[c],{steps:Math.min(260,line.length*2),s:5})},
 gold(k,line,c){k.tube(line,.052,[c,'satin'],{steps:Math.min(260,line.length*2),s:5});k.tube(line.map(([x,y,z])=>[x,y+.045,z]),.02,[0xe2b45c,'gilt'],{steps:Math.min(260,line.length*2),s:5})},
 glow(k,line,c){k.tube(line,.045,[0x3c3f78,'satin'],{steps:Math.min(260,line.length*2),s:5});k.tube(line.map(([x,y,z])=>[x,y+.04,z]),.022,[c,'glow'],{steps:Math.min(260,line.length*2),s:5})}
};
const single={
 stones:[.21,(k,x,z,a,c,r)=>k.at(x,-.05,z,{ry:a+r()},()=>k.ball(0,.012,0,.075+.035*r(),.05+.02*r(),.06+.025*r(),shade(c,(r()-.5)*.24),7))],
 shells:[.46,(k,x,z,a,c,r)=>k.at(x+(r()-.5)*.14,-.05,z+(r()-.5)*.14,{ry:r()*6},()=>k.ball(0,.016,0,.05+.02*r(),.028,.04+.02*r(),shade(r()<.4?0xffffff:c,(r()-.5)*.12),7))],
 brick:[.215,(k,x,z,a,c,r)=>k.at(x,-.06,z,{ry:a},()=>k.box(0,.03,0,.085,.062,.2,shade(c,(r()-.5)*.2),.01))]
};
export function layPath(out,k,cells,yard,{low,cpu}){
 let roll=977;const rnd=()=>(roll=roll*16807%2147483647)/2147483647,sorts=new Map(),lotX=-yard.X-1.4,front=-yard.Z-.45;
 for(const [c,id] of [...cells].sort((a,b)=>a[0]-b[0])){if(!sorts.has(id))sorts.set(id,[]);sorts.get(id).push(middle(c))}
 const all=sorts.size>1&&fieldOf([...cells.keys()].map(middle));
 for(const [id,squares] of sorts){
  const q=paths[id],field=fieldOf(squares);
  if(q.steps){
   // Stones in a loose pattern, a step apart, where the way is wide enough for one.
   const gap=.56;let n=0;
   for(let j=0,z=field.Z;z<field.Z+field.D*fine;z+=gap*.86,j++)for(let x=field.X+(j%2?gap/2:0);x<field.X+field.W*fine;x+=gap){
    const X=x+(rnd()-.5)*.1,Z=z+(rnd()-.5)*.1,a=rnd()*6,t=rnd(),w=rnd();if(field.at(X,Z)<.62||yard.at(X,Z)||++n>(low||cpu?320:900))continue;
    k.at(X,-.055,Z,{ry:a,s:[1,1,.8+.2*w]},()=>k.cyl(0,0,0,.2+.05*t,.045,shade(0xc4beb0,(w-.5)*.26),{top:.185+.05*t,s:low?7:9,b:.012}))
   }
   continue
  }
  const soft=cpu?0:q.soft||0,{pos,rgb,idx,rim}=surface(field,soft?Math.max(.06,clear-soft*.8):clear,soft);
  if(idx.length){
   const g=new T.BufferGeometry(),n=pos.length/3,nor=new Float32Array(n*3),uv=new Float32Array(n*2);for(let i=0;i<n;i++){nor[i*3+1]=1;uv[i*2]=pos[i*3]/2;uv[i*2+1]=-pos[i*3+2]/2}
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));if(soft)g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));g.setIndex(idx);
   const m=new T.Mesh(g,skinMaterial('p'+id,low,soft>0));m.receiveShadow=true;m.renderOrder=-.9;out.add(m)
  }
  if(!q.edge)continue;
  // No kerb where two surfaces meet, at a wall, or on the last step to the jetty.
  const [kind,c]=q.edge,shut=(x,z)=>z>front||Math.abs(x)>lotX+.3||yard.at(x,z)===1||yard.at(x,z)===3||all&&all.at(x,z)>.8||[[.2,0],[-.2,0],[0,.2],[0,-.2]].some(([a,b])=>{const w=yard.at(x+a,z+b);return w===1||w===3});
  let left=low||cpu?240:700;
  for(const line of lines(rim)){
   let part=[];const flush=()=>{
    if(part.length>2){if(trims[kind])trims[kind](k,part.map(([x,z])=>[x,-.045,z]),c);else{const [gap,put]=single[kind];for(const [x,z,a] of along(part,gap*(low||cpu?1.4:1))){if(--left<0)break;put(k,x,z,a,c,rnd)}}}part=[]
   };
   for(const p of line)shut(...p)?flush():part.push(p);flush()
  }
 }
}
