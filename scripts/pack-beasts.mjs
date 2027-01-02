// Packs the animals of Tổ Ấm for the page: node scripts/pack-beasts.mjs <folder with .beast files>
// A .beast file comes from scripts/kit (herd.py, sea.py, dragon.py). Here each becomes public/art/beast-<name>.bin,
// about a quarter as large, in the layout that public/beast-pack.js reads: numbers of one kind lie together, each as
// the step from the one before, and the whole is packed with gzip.
import {gzipSync} from 'node:zlib';
import {readFile,readdir,writeFile} from 'node:fs/promises';

const from=process.argv[2];if(!from)throw Error('Where are the .beast files?');
const zig=v=>(v<<1)^(v>>31);
function words(list,at,stride){const n=list.length/stride,a=new Uint8Array(n*2);let was=0;for(let i=0;i<n;i++){const v=list[i*stride+at],d=zig((v-was)<<16>>16)&65535;was=v;a[i]=d&255;a[n+i]=d>>8}return a}
function bytes(list,at,stride){const n=Math.floor((list.length-1-at)/stride)+1,a=new Uint8Array(n);let was=0;for(let i=0;i<n;i++){const v=list[i*stride+at];a[i]=v-was;was=v}return a}
for(const file of (await readdir(from)).filter(f=>f.endsWith('.beast')).sort()){
 const b=await readFile(from+'/'+file),u=i=>b.readUInt32LE(i),f=i=>b.readFloatLE(i);if(b.toString('latin1',0,4)!=='BST1')throw Error(file);
 const corners=u(4),steps=u(8),bones=u(12),frames=u(16),many=Array.from({length:steps},(_,i)=>u(36+i*4));let at=36+steps*4;
 const low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9],place=(i,a)=>f(at+i*32+a*4);
 for(let i=0;i<corners;i++)for(let a=0;a<3;a++){const v=place(i,a);low[a]=Math.min(low[a],v);high[a]=Math.max(high[a],v)}
 // One grid for all three ways, so that a corner needs only one number to be unpacked.
 const size=Math.max(...high.map((v,a)=>v-low[a])),pos=new Uint16Array(corners*3);for(let i=0;i<corners*3;i++)pos[i]=Math.round((place(i/3|0,i%3)-low[i%3])/size*65535);
 const parts=[words(pos,0,3),words(pos,1,3),words(pos,2,3)];for(let c=12;c<32;c++)parts.push(bytes(b.subarray(at,at+corners*32),c,32));
 at+=corners*32;const all=many.reduce((a,v)=>a+v*3,0),order=new Uint16Array(all);for(let i=0;i<all;i++)order[i]=u(at+i*4);parts.push(words(order,0,1));at+=all*4;
 const moves=frames*bones*12;let most=1;for(let i=0;i<moves;i++)most=Math.max(most,Math.abs(f(at+i*4)));const run=new Int16Array(moves);for(let i=0;i<moves;i++)run[i]=Math.round(f(at+i*4)/most*32767);
 for(let k=0;k<12&&moves;k++)parts.push(words(run,k,12));
 const head=Buffer.alloc(56+steps*4);head.write('BSW1',0,'latin1');[corners,steps,bones,frames].forEach((v,i)=>head.writeUInt32LE(v,4+i*4));[f(20),f(24),f(28),f(32),...low,size,most].forEach((v,i)=>head.writeFloatLE(v,20+i*4));many.forEach((v,i)=>head.writeUInt32LE(v,56+i*4));
 const data=gzipSync(Buffer.concat([head,...parts]),{level:9}),name='beast-'+file.replace('.beast','.bin');await writeFile(new URL('../public/art/'+name,import.meta.url),data);console.log(name,many.join('/'),(data.length/1024).toFixed(0)+' KB')
}
