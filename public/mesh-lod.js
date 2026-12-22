// Plain and interleaved attributes both read as array[offset + k * stride].
export function raw(attribute){
 const {data,itemSize:size,count}=attribute;
 if(attribute.normalized){
  const array=new Float32Array(count*size);
  for(let i=0;i<array.length;i++)array[i]=attribute.getComponent(Math.floor(i/size),i%size);
  return {array,stride:size,offset:0}
 }
 return data?{array:data.array,stride:data.stride,offset:attribute.offset}:{array:attribute.array,stride:size,offset:0}
}
// Vertex clustering for a distant opaque pet. Preserve colour boundaries
// (eyes and markings) and average the normals in each surviving cell.
export function compactSurface(data,indices,step){
 const total=data.length/9,remap=new Uint32Array(total),counts=[];
 // An open-addressed table of two integer keys. A Map of numbers this large
 // boxes every key, which was most of the cost of resting a pet.
 let room=64;while(room<total*2)room*=2;
 const cells=new Int32Array(room),tones=new Int32Array(room),ids=new Int32Array(room);
 let size=0;
 // Compare square roots in seven steps. A soft shade across one coat still merges,
 // while an eye or a marking beside it stays separate.
 const tone=v=>Math.round(Math.sqrt(v)*7);
 for(let i=0;i<data.length;i+=9){
  const xyz=(Math.round(data[i]/step)+256)*262144+(Math.round(data[i+1]/step)+256)*512+Math.round(data[i+2]/step)+256|0;
  const rgb=(tone(data[i+6])*256+tone(data[i+7]))*256+tone(data[i+8])|0;
  let slot=(Math.imul(xyz,0x9e3779b1)^Math.imul(rgb,0x85ebca6b))>>>7&room-1;
  while(ids[slot]&&(cells[slot]!==xyz||tones[slot]!==rgb))slot=slot+1&room-1;
  let id=ids[slot]-1;
  if(id<0){
   id=size++;ids[slot]=size;cells[slot]=xyz;tones[slot]=rgb;counts.push(1);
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
