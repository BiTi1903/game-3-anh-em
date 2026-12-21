import * as T from './three.module.min.js?v=8bf4472b77a7';
import {shapes} from './sculpt-data.js?v=8bf4472b77a7';

// Decode only the pieces in use. Each studio caches and releases the result
// in its geometry pool, even when several players wear the same hairstyle.
function unpack(data){
 const bytes=atob(data),values=new Int16Array(bytes.length/2);
 for(let i=0;i<values.length;i++)values[i]=bytes.charCodeAt(2*i)|bytes.charCodeAt(2*i+1)<<8;
 return values
}
export function sculpted(name,source=shapes){
 const [coords,faces]=source[name],g=new T.BufferGeometry();
 const positions=Float32Array.from(unpack(coords),x=>x/24000);
 g.setIndex(new T.BufferAttribute(new Uint16Array(unpack(faces).buffer),1));
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 g.computeVertexNormals();
 // Project down each lock. A hem gets the top and bottom of its textile.
 g.computeBoundingBox();
 const {min,max}=g.boundingBox,uv=[];
 for(let i=0;i<positions.length;i+=3)uv.push((positions[i]-min.x)/(max.x-min.x),.5*(positions[i+1]-min.y)/(max.y-min.y));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 return g
}
