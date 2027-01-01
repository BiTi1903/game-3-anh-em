import {numbers,table} from './numbers.js?v=9c9bab9670b2';
// The ways a player lays over the lawn of Tổ Ấm: which surfaces there are, the squares
// of half a metre a finger covers, and how a plan keeps them. No drawing here.
// `edge` runs along both sides: blocks, rails or loose things, `trim` is what grows or
// stands on the grass next to it. `soft` fades into the grass. `glow` shines after dark.
// `steps` lays single pieces a step apart instead of a surface. `price` is gold for one
// square metre. A plan keeps the place in this list, so new ones go to the end.
export const paths=[null,
 {name:'Đường đất',pattern:'soil',a:'#a87748',b:'#7d5532',soft:.5,trim:['tuft',0x6fa84c],price:3,level:1},{name:'Đá bước trên cỏ',pattern:'plain',a:'#c9c4b8',b:'#a8a294',steps:'stone',price:6,level:1},
 {name:'Sỏi trắng',pattern:'pebbles',a:'#cfc8ba',b:'#8f8776',edge:['stones',0xb9b3a6],price:8,level:1},{name:'Ván gỗ',pattern:'planks',a:'#b98a5a',b:'#4f351f',edge:['log',0x8a5f38],price:12,level:1},
 {name:'Gạch đỏ',pattern:'bricks',a:'#b4573a',b:'#cdb79f',edge:['brick',0x9a4630],price:16,level:2},{name:'Đá lát sân',pattern:'slabs',a:'#b7b0a2',b:'#7d8a66',edge:['block',0xa79f90],trim:['tuft',0x6fa84c],price:20,level:3},
 {name:'Cát và vỏ sò',pattern:'shore',a:'#ecd09a',b:'#c99b58',soft:.35,edge:['shells',0xffe3dc],price:18,level:3},{name:'Đá phiến rêu',pattern:'flags',a:'#a9adb0',b:'#6f8f58',soft:.15,trim:['fern',0x5f9a4e],price:24,level:4},
 {name:'Đá cuội phố cổ',pattern:'cobble',a:'#8d929a',b:'#4c5159',edge:['block',0x7f858d],price:28,level:5},{name:'Xương cá đỏ gạch',pattern:'chevron',a:'#b9765a',b:'#5e4236',edge:['brick',0x8f4f3a],trim:['bloom',0xff936e],price:36,level:6},
 {name:'Cánh hoa rơi',pattern:'petalfall',a:'#ff9fc0',b:'#ff6d9e',soft:.55,trim:['bloom',0xff9fc2],price:45,level:7},{name:'Ngọc bích',pattern:'nephrite',a:'#6fbf98',b:'#e6fff1',edge:['gold',0xbfe3cf],price:90,level:8},
 {name:'Cẩm thạch viền vàng',pattern:'carrara',a:'#cfc9be',b:'#7d756f',edge:['gold',0xe6dccb],trim:['topiary',0x3f8a45],price:110,level:9},{name:'Thảm đỏ hoàng gia',pattern:'redcarpet',a:'#a51c28',b:'#e7b64c',edge:['gold',0xc99a3a],trim:['rope',0xb3202c],price:130,level:10},
 {name:'Đường sao đêm',pattern:'starpath',a:'#262f63',b:'#9fd4ff',edge:['glow',0x9fd4ff],trim:['star',0xffe39c],glow:true,price:160,level:11},{name:'Cực quang',pattern:'aurora',a:'#141c4a',b:'#4dffb8',edge:['glow',0x8affd6],trim:['crystal',0x7dffd6],glow:true,price:200,level:12},
 {name:'Khoanh gỗ nở hoa',pattern:'plain',a:'#b98a5a',b:'#8a5f38',steps:'wood',trim:['bloom',0xfff4c7],price:14,level:2},{name:'Gạch bông Đông Dương',pattern:'encaustic',a:'#ece2cc',b:'#3f7f86',edge:['block',0xb98a63],trim:['pot',0xb9573a],price:32,level:4},
 {name:'Lá phong thu',pattern:'maples',a:'#e2652c',b:'#d98a2b',soft:.5,trim:['tuft',0xd9a13c],price:38,level:5},{name:'Suối cá koi',pattern:'brook',a:'#3fa7b8',b:'#d8fbff',edge:['stones',0x9aa09a],trim:['reed',0x5f9a4e],price:75,level:7},
 {name:'Đá mặt trăng',pattern:'plain',a:'#dfe6ff',b:'#9fb4ff',steps:'moon',trim:['star',0xcfe0ff],price:85,level:8},{name:'Vảy rồng vàng',pattern:'dragon',a:'#2f8a72',b:'#d8a63a',edge:['gold',0x8f2f24],trim:['lantern',0xf4572f],price:120,level:9},
 {name:'Thảm mây bồng',pattern:'clouds',a:'#d5defa',b:'#8ea4de',edge:['puff',0xffffff],trim:['star',0xffe39c],price:140,level:10},{name:'Pha lê cầu vồng',pattern:'gems',a:'#8fd8ff',b:'#b79bff',edge:['glow',0xffb3ea],trim:['crystal',0xc6a4ff],glow:true,price:180,level:11},
 {name:'Dải ngân hà',pattern:'galaxy',a:'#1a1650',b:'#6a4bd8',edge:['glow',0xd9a4ff],trim:['planet',0xffc98a],glow:true,price:240,level:13},{name:'Lá sen trên nước',pattern:'brook',a:'#2f8f9a',b:'#cfeff0',steps:'lotus',edge:['stones',0x8f958f],trim:['reed',0x5f9a4e],price:95,level:8}
];
table('nest.paths',{area:'nest',title:'Tổ Ấm · Kiểu lối đi',note:'Giá tính theo ô 1 x 1 mét. Ô đã mua dùng lại được khi xóa hoặc vẽ chỗ khác. Đổi giá hay mốc không làm mất lối đã vẽ.',name:p=>p.name},paths,{price:['Giá mỗi ô',{unit:'vàng',step:1}],level:['Mở ở cấp nhà',{step:1,min:1}]});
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
// Ways are bought by the square metre, four of the squares above. What a list of a plan
// covers, surface by surface.
export function areaOf(list){
 const out={};if(Array.isArray(list))for(let n=0;n+3<list.length;n+=4){const w=list[n+2],id=list[n+3];if(paths[id]&&Number.isInteger(w)&&w>0&&w<=H)out[id]=(out[id]||0)+w}
 for(const id in out)out[id]=Math.ceil(out[id]/4);return out
}
// The most of each that any of these plans needs.
export function areasOf(plans){const out={};for(const p of plans)for(const [id,n] of Object.entries(areaOf(p?.q)))out[id]=Math.max(out[id]||0,n);return out}
// The surface of a level comes with enough squares for the way to the door.
export const laneGift=numbers('nest.laneGift',{area:'nest',title:'Tổ Ấm · Ô lối đi được tặng'},{each:[1.4,'Ô tặng cho mỗi mét chiều sâu đất',{unit:'ô',min:0,max:20,step:.1}]});
export const openPaths=level=>paths.map((p,i)=>i).filter(i=>i&&paths[i].level<=level);
