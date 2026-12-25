// A bank transfer as a QR code that every Vietnamese bank app reads. Made on
// this device, so no other service sees who pays how much.
// Text: EMVCo fields with the VietQR layout of Napas. Each field is a two-digit
// name, a two-digit length and the value.
const field=(id,value)=>id+String(value.length).padStart(2,'0')+value;
export function checksum(text){
 let crc=0xffff;
 for(const c of text){
  crc^=c.charCodeAt(0)<<8;
  for(let i=0;i<8;i++)crc=(crc&0x8000?crc<<1^0x1021:crc<<1)&0xffff
 }
 return crc.toString(16).toUpperCase().padStart(4,'0')
}
export function vietQr({bin,account,amount,memo}){
 const text=field('00','01')+field('01','12')+
  field('38',field('00','A000000727')+field('01',field('00',bin)+field('01',account))+field('02','QRIBFTTA'))+
  field('53','704')+field('54',String(amount))+field('58','VN')+field('62',field('08',memo))+'6304';
 return text+checksum(text)
}

// The QR symbol: bytes, error correction level M, versions 1 to 10 (up to 213
// characters). Returns rows of 0 and 1.
const blocks=[[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27],[18,4,31],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]];
const aligns=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const exp=[],log=[];
for(let i=0,x=1;i<255;i++){exp[i]=x;log[x]=i;x<<=1;if(x>255)x^=0x11d}
const times=(a,b)=>a&&b?exp[(log[a]+log[b])%255]:0;
function correction(data,size){
 let divisor=[1];
 for(let i=0;i<size;i++){
  const next=[...divisor,0];
  for(let j=0;j<divisor.length;j++)next[j+1]^=times(divisor[j],exp[i]);
  divisor=next
 }
 const rest=[...data,...Array(size).fill(0)];
 for(let i=0;i<data.length;i++){
  const lead=rest[i];
  if(lead)for(let j=0;j<divisor.length;j++)rest[i+j]^=times(divisor[j],lead)
 }
 return rest.slice(data.length)
}
function codewords(bytes,version){
 const [ec,...groups]=blocks[version-1],bits=[],put=(value,n)=>{for(let i=n-1;i>=0;i--)bits.push(value>>i&1)};
 const sizes=[];
 for(let i=0;i<groups.length;i+=2)for(let n=0;n<groups[i];n++)sizes.push(groups[i+1]);
 const room=sizes.reduce((a,b)=>a+b,0);
 put(4,4);put(bytes.length,version<10?8:16);
 for(const b of bytes)put(b,8);
 if(bits.length>room*8)return null;
 put(0,Math.min(4,room*8-bits.length));
 while(bits.length%8)bits.push(0);
 const data=[];
 for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let pad=0xec;data.length<room;pad^=0xec^0x11)data.push(pad);
 let at=0;
 const parts=sizes.map(size=>data.slice(at,at+=size)),checks=parts.map(p=>correction(p,ec)),out=[];
 for(let i=0;i<Math.max(...sizes);i++)for(const p of parts)if(i<p.length)out.push(p[i]);
 for(let i=0;i<ec;i++)for(const c of checks)out.push(c[i]);
 return out
}
const masks=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2,
 (x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
function penalty(grid){
 const size=grid.length;let score=0,dark=0;
 const line=get=>{
  let run=0,last=-1,text='';
  for(let i=0;i<size;i++){
   const v=get(i);text+=v;
   if(v===last)run++;else{if(run>=5)score+=run-2;run=1;last=v}
  }
  if(run>=5)score+=run-2;
  for(const mark of ['10111010000','00001011101'])for(let i=text.indexOf(mark);i>=0;i=text.indexOf(mark,i+1))score+=40
 };
 for(let i=0;i<size;i++){line(j=>grid[i][j]);line(j=>grid[j][i])}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  dark+=grid[y][x];
  if(x&&y&&grid[y][x]===grid[y-1][x]&&grid[y][x]===grid[y][x-1]&&grid[y][x]===grid[y-1][x-1])score+=3
 }
 return score+10*Math.floor(Math.abs(dark*20/size/size-10))
}
function remainder(value,poly,degree){
 let rest=value<<degree;
 for(let i=31-Math.clz32(rest);i>=degree;i=31-Math.clz32(rest))rest^=poly<<(i-degree);
 return value<<degree|rest
}
export function qrCode(text){
 const bytes=[...new TextEncoder().encode(text)];
 let version=0,words;
 while(!words){if(++version>10)throw Error('Mã QR quá dài.');words=codewords(bytes,version)}
 const size=version*4+17,grid=Array.from({length:size},()=>Array(size).fill(0)),fixed=grid.map(()=>Array(size).fill(false));
 const set=(x,y,v)=>{if(x>=0&&y>=0&&x<size&&y<size){grid[y][x]=+v;fixed[y][x]=true}};
 for(let i=0;i<size;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
 for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){
  const ring=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,ring!==2&&ring!==4)
 }
 const centres=aligns[version-1],end=centres.length-1;
 centres.forEach((cx,i)=>centres.forEach((cy,j)=>{
  if(i===0&&j===0||i===0&&j===end||i===end&&j===0)return;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(cx+x,cy+y,Math.max(Math.abs(x),Math.abs(y))!==1)
 }));
 const format=mask=>{
  const bits=remainder(mask,0x537,10)^0x5412,bit=i=>bits>>i&1;
  for(let i=0;i<15;i++){
   set(8,i<6?i:i<8?i+1:size-15+i,bit(i));
   set(i<8?size-1-i:i<9?7:14-i,8,bit(i))
  }
  set(8,size-8,1)
 };
 format(0);
 if(version>=7){
  const bits=remainder(version,0x1f25,12);
  for(let i=0;i<18;i++){const a=size-11+i%3,b=Math.floor(i/3);set(a,b,bits>>i&1);set(b,a,bits>>i&1)}
 }
 let at=0;
 for(let right=size-1,up=true;right>0;right-=2,up=!up){
  if(right===6)right--;
  for(let n=0;n<size;n++){
   const y=up?size-1-n:n;
   for(const x of [right,right-1])if(!fixed[y][x]){grid[y][x]=words[at>>3]>>(7-at%8)&1||0;at++}
  }
 }
 let best=null,least=Infinity;
 masks.forEach((flip,mask)=>{
  format(mask);
  const next=grid.map((row,y)=>row.map((v,x)=>fixed[y][x]?v:v^+(flip(x,y)===0))),score=penalty(next);
  if(score<least){least=score;best=next}
 });
 return best
}
