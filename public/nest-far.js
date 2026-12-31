// The same shape from afar. Corners that would fall into one dot of the screen become one,
// and the triangles between them are left out; every kept corner stays exactly where it is,
// so nothing is smoothed away or moves. Only the order in which corners are joined is new:
// the two forms share one set of corners. nest-batch.js says when a shape is far enough.
export function joined(g,cell){
 const p=g.attributes.position,n=g.attributes.normal,own=g.index?.array,count=own?own.length:p.count,P=p.array,N=n.array,C=g.attributes.color?.array,stand=new Int32Array(p.count).fill(-1),seen=new Map(),k=1/cell;
 const of=i=>{
  if(stand[i]>=0)return stand[i];const j=i*3,x=N[j],y=N[j+1],z=N[j+2],ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);
  // Two sides of a thin rod are never one, or it would be gone.
  const face=ax>ay&&ax>az?x>0?0:1:ay>az?y>0?2:3:z>0?4:5;
  // Nor do two colours run into one.
  const ink=C?Math.round(Math.sqrt(C[j])*3)*16+Math.round(Math.sqrt(C[j+1])*3)*4+Math.round(Math.sqrt(C[j+2])*3):0;
  const key=(((Math.round(P[j]*k)+512)*1024+Math.round(P[j+1]*k)+512)*1024*8+(Math.round(P[j+2]*k)+512)*8+face)*64+ink,was=seen.get(key);
  if(was===undefined){seen.set(key,i);return stand[i]=i}return stand[i]=was
 };
 const out=[],had=new Set(),many=p.count;
 for(let t=0;t<count;t+=3){
  const a=of(own?own[t]:t),b=of(own?own[t+1]:t+1),c=of(own?own[t+2]:t+2);if(a===b||b===c||a===c)continue;
  const low=a<b&&a<c?[a,b,c]:b<c?[b,c,a]:[c,a,b],key=(low[0]*many+low[1])*many+low[2];if(had.has(key))continue;had.add(key);out.push(a,b,c)
 }
 return out.length<count*.8?new Uint32Array(out):null
}
