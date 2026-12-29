import {numbers,table} from './numbers.js?v=807f7f670ecd';
// The ways a player lays over the lawn of Tổ Ấm: which surfaces there are, the squares
// of half a metre a finger covers, and how a plan keeps them. No drawing here.
// `edge` runs along both sides. `soft` fades into the grass. `glow` shines after dark.
// A plan keeps the place in this list, so new ones go to the end.
export const paths=[null,
 {name:'Đường đất',pattern:'soil',a:'#a87748',b:'#7d5532',soft:.5,level:1},{name:'Đá bước trên cỏ',pattern:'plain',a:'#c9c4b8',b:'#a8a294',steps:true,level:1},
 {name:'Sỏi trắng',pattern:'gravel',a:'#e4ddcf',b:'#b3a994',edge:['stones',0xb9b3a6],level:1},{name:'Ván gỗ',pattern:'deck',a:'#c79a68',b:'#a67b4c',edge:['curb',0x8a5f38],level:1},
 {name:'Gạch đỏ',pattern:'brick',a:'#c4623f',b:'#d9b79a',edge:['brick',0xa94f32],level:2},{name:'Đá lát sân',pattern:'stone',a:'#d3cfc5',b:'#a29d92',edge:['curb',0xb9ad99],level:3},
 {name:'Cát và vỏ sò',pattern:'sand',a:'#ebcb8c',b:'#cfa45c',soft:.35,edge:['shells',0xffe3dc],level:3},{name:'Đá phiến rêu',pattern:'flags',a:'#a9adb0',b:'#6f8f58',soft:.15,level:4},
 {name:'Đá cuội phố cổ',pattern:'cobble',a:'#9aa0a8',b:'#5f656d',edge:['curb',0x7f858d],level:5},{name:'Xương cá đỏ gạch',pattern:'herring',a:'#b9765a',b:'#e4cdb8',edge:['brick',0x8f4f3a],level:6},
 {name:'Cánh hoa rơi',pattern:'petalfall',a:'#ff9fc0',b:'#ff6d9e',soft:.55,level:7},{name:'Ngọc bích',pattern:'jade',a:'#7cc4a0',b:'#e6fff1',edge:['gold',0xdff5e8],level:8},
 {name:'Cẩm thạch viền vàng',pattern:'marble',a:'#ddd8cf',b:'#6f6863',edge:['gold',0xf7f1e3],level:9},{name:'Thảm đỏ hoàng gia',pattern:'redcarpet',a:'#b3202c',b:'#e7b64c',edge:['gold',0xc99a3a],level:10},
 {name:'Đường sao đêm',pattern:'starpath',a:'#262f63',b:'#9fd4ff',edge:['glow',0x9fd4ff],glow:true,level:11},{name:'Cực quang',pattern:'aurora',a:'#141c4a',b:'#4dffb8',edge:['glow',0x8affd6],glow:true,level:12}
];
table('nest.paths',{area:'nest',title:'Tổ Ấm · Kiểu lối đi',note:'Lối đi không tốn vàng, chỉ để ngắm. Đổi mốc không làm mất lối đã vẽ.',name:p=>p.name},paths,{level:['Mở ở cấp nhà',{step:1,min:1}]});
// How wide one stroke is, in metres.
export const pens=numbers('nest.pens',{area:'nest',title:'Tổ Ấm · Bút vẽ lối đi'},{
 slim:[.9,'Nét hẹp',{unit:'m',min:.6,max:6,step:.1}],mid:[1.5,'Nét vừa',{unit:'m',min:.6,max:6,step:.1}],wide:[2.6,'Nét rộng',{unit:'m',min:.6,max:6,step:.1}]
});
export const side=.5,most=1500;
const K=1000,H=100;
export const spot=(i,j)=>(j+H)*K+i+H;
export const spotAt=(x,z)=>spot(Math.floor(x/side),Math.floor(z/side));
export const middle=k=>[(k%K-H+.5)*side,(Math.floor(k/K)-H+.5)*side];
// The lawn, and in front of it the bit of shore between the gate and the jetty.
const strip=3;
export const onLand=(lot,i,j)=>j>=-lot.d&&(j<lot.d&&i>=-lot.w&&i<lot.w||j>=lot.d&&j<lot.d+strip&&i>=-strip&&i<strip);
// Row by row, squares that go on in the same surface as one: [row, first, how many, surface].
export function encodePath(path){
 const out=[];let last=null;
 for(const k of [...path.keys()].sort((a,b)=>a-b)){
  const id=path.get(k),j=Math.floor(k/K)-H,i=k%K-H;
  if(last&&last[0]===j&&last[1]+last[2]===i&&last[3]===id)last[2]++;else out.push(last=[j,i,1,id])
 }
 return out.flat()
}
export const runsOf=path=>encodePath(path).length/4;
export function decodePath(list,lot){
 if(!Array.isArray(list))return null;
 const out=new Map();
 for(let n=0;n+3<list.length&&n<most*4;n+=4){
  const [j,i,w,id]=list.slice(n,n+4);if(![j,i,w,id].every(Number.isInteger)||id<1||id>=paths.length||w<1||w>H||Math.abs(i)>=H||Math.abs(j)>=H)continue;
  for(let a=i;a<i+w;a++)if(onLand(lot,a,j))out.set(spot(a,j),id)
 }
 return out
}
// A round brush between two points. `id` 0 takes the way off. Answers whether anything changed.
export function stroke(path,lot,a,b,wide,id,clear=()=>true){
 const r=wide/2,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2));let on=false;
 for(let q=0;q<=n;q++){
  const x=a.x+(b.x-a.x)*q/n,z=a.z+(b.z-a.z)*q/n;
  for(let j=Math.floor((z-r)/side);j<=(z+r)/side;j++)for(let i=Math.floor((x-r)/side);i<=(x+r)/side;i++){
   if(!onLand(lot,i,j)||Math.hypot((i+.5)*side-x,(j+.5)*side-z)>r)continue;
   const k=spot(i,j);if((path.get(k)||0)===id||id&&!clear((i+.5)*side,(j+.5)*side))continue;
   id?path.set(k,id):path.delete(k);on=true
  }
 }
 return on
}
// Everything of one surface that hangs together, in another one.
export function refit(path,at,id){
 const was=path.get(at);if(!was||was===id)return false;
 const queue=[at];path.set(at,id);
 while(queue.length){const k=queue.pop();for(const n of [k-1,k+1,k-K,k+K])if(path.get(n)===was){path.set(n,id);queue.push(n)}}
 return true
}
// More land moves the gate forward: a way that reached the old gate reaches the new one.
export function stretchPath(list,old,lot){
 const path=decodePath(list,old);if(!path)return list;
 for(let i=-strip;i<strip;i++){
  let j=old.d+strip-1;while(j>=old.d-1&&!path.has(spot(i,j)))j--;
  if(j<old.d)continue;
  const id=path.get(spot(i,j));for(let a=j+1;a<lot.d+strip;a++)path.set(spot(i,a),id)
 }
 return encodePath(path)
}
// What the way of a home without a choice looks like, for whoever goes on drawing it.
export const pathAt=level=>level<3?1:level<6?3:level<12?6:13;
export const openPaths=level=>paths.map((p,i)=>i).filter(i=>i&&paths[i].level<=level);
