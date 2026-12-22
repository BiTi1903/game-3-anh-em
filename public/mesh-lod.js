// Vertex clustering for a distant opaque pet. Preserve colour boundaries
// (eyes and markings) and average the normals in each surviving cell.
export function compactSurface(data,indices,step){
 const index=new Map(),remap=new Uint32Array(data.length/9),counts=[];
 let size=0;
 for(let i=0;i<data.length;i+=9){
  const xyz=(Math.round(data[i]/step)+256)*262144+(Math.round(data[i+1]/step)+256)*512+Math.round(data[i+2]/step)+256;
  // Compare square roots in seven steps. A soft shade across one coat still merges,
  // while an eye or a marking beside it stays separate.
  const tone=k=>Math.round(Math.sqrt(data[i+k])*7);
  const rgb=(tone(6)*256+tone(7))*256+tone(8);
  const hash=xyz*16777216+rgb;
  let id=index.get(hash);
  if(id===undefined){
   id=size++;index.set(hash,id);counts.push(1);
   data.copyWithin(9*id,i,i+9)
  }else{
   counts[id]++;
   for(let k=0;k<6;k++)data[9*id+k]+=data[i+k]
  }
  remap[i/9]=id
 }
 for(let j=0;j<size;j++){
  const i=j*9,len=Math.hypot(data[i+3],data[i+4],data[i+5])||1;
  for(let k=0;k<3;k++){data[i+k]/=counts[j];data[i+3+k]/=len}
 }
 let end=0;
 for(let j=0;j<indices.length;j+=3){
  const a=remap[indices[j]],b=remap[indices[j+1]],c=remap[indices[j+2]];
  if(a!==b&&a!==c&&b!==c){indices[end++]=a;indices[end++]=b;indices[end++]=c}
 }
 return [data.slice(0,size*9),indices.slice(0,end)]
}
