// What a piece of Tổ Ấm looks like with two and with three stars. The upgrade is
// part of the model itself, so it costs no extra draw: polish() changes what the
// piece is made of, trim() builds a setting around it. Two stars are silver and
// ice, three are gold and gems. `n` is 1 or 2, as in the profile.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sides=[-1,1];
const mix=(a,b,k)=>{let out=0;for(const s of [16,8,0]){const x=a>>s&255,y=b>>s&255;out|=Math.round(x+(y-x)*k)<<s}return out};
// Fuller, for cloth that has turned to satin.
const rich=(hex,k)=>{const r=hex>>16&255,g=hex>>8&255,b=hex&255,m=(r+g+b)/3,f=c=>clamp(Math.round(m+(c-m)*k),0,255);return f(r)<<16|f(g)<<8|f(b)};
export function polish(hex,look,n){
 const light=((hex>>16&255)+(hex>>8&255)+(hex&255))/3,warm=(hex>>16&255)>(hex&255)*1.35;
 // Glass, light and stones are fine as they are. Tyres, screens and eyes stay dark.
 if(!['matte','wood','cloth','gloss','metal','pearl','satin'].includes(look)||light<88)return [hex,look];
 if(look==='wood')return n>1?[mix(hex,0xf6bf45,.8),'gilt']:[mix(hex,0xf4f1ff,.66),'pearl'];
 if(look==='metal')return n>1||warm?[mix(hex,0xffcb4a,n>1?.85:.3),'gilt']:[mix(hex,0xeaf2ff,.75),'metal'];
 if(look==='cloth')return [rich(hex,n>1?1.75:1.3),'satin'];
 return [rich(hex,n>1?1.2:1.1),look==='matte'?'satin':look]
}
const styles=[null,
 {plate:[0xe6eefb,'pearl'],bar:[0xdfe8f5,'metal'],line:[0x9fdcff,'glow'],stone:[0x9be4ff,'gem'],star:[0xf2f7ff,'pearl'],light:0xa9dcff},
 {plate:[0xfff0cf,'pearl'],bar:[0xf6b93a,'gilt'],line:[0xffe08a,'glow'],stone:[0xff4f7d,'gem'],star:[0xffc93c,'gilt'],light:0xffcf6a}];
export function trim(k,q,n,{hung,row,drives}={}){
 const {plate,bar,line,stone,star,light}=styles[n],{w,d,h,kind,tags}=q,big=Math.max(w,d),gold=n>1;
 const jewel=(x,y,z,r)=>k.lathe(x,y,z,[[0,-r*1.25],[r,0],[r*.55,r*.7],[0,r*.8]],stone,6);
 // Shows its face to the front and to the back.
 const badge=(x,y,z,s)=>{k.slab(x,y,z-s*.14,'star',s,s,s*.28,star);if(gold)k.ball(x,y,z+s*.12,s*.13,s*.13,s*.08,stone,8)};
 if(row||hung||tags.includes('stair'))return;
 if(drives){
  // A ring of light goes along on the ground.
  k.at(0,.035,0,{s:[w*.56,1,d*.56]},()=>{k.hoop(0,0,0,1,.022,line,{lie:true,s:48});if(gold)k.hoop(0,0,0,1.09,.03,bar,{lie:true,s:48})});
  const many=gold?8:4;for(let i=0;i<many;i++){const a=(i+.5)/many*Math.PI*2,x=Math.sin(a)*w*.61,z=Math.cos(a)*d*.61;gold?k.at(x,.05,z,{ry:a,rx:-.5},()=>k.slab(0,.04,0,'star',.17,.17,.04,star)):jewel(x,.09,z,.05)}
  for(const s of sides)for(const e of sides)k.halo(s*w*.38,.1,e*d*.34,clamp(big*.3,.3,1),gold?(s*e>0?0xffc44d:0xff6fae):light);
  return
 }
 if(kind==='w'){
  const t=clamp(Math.min(w,h)*.07,.016,.05),x=w/2+t*.9,y=h+t*1.8;
  const frame=(o,r,c,z)=>{for(const s of sides){k.box(s*(x+o),-t*.9-o,z,r,y+o*2,r,c,r*.3);k.box(0,s>0?y-t*.9+o-r/2:-t*.9-o-r/2,z,(x+o)*2+r,r,r,c,r*.3)}};
  frame(0,t,bar,t*.6);if(gold)frame(t*1.25,t*.55,line,t*.4);
  for(const s of sides)for(const top of [0,1])gold?badge(s*x,top?y-t*.9:-t*.9,t*1.9,t*3.4):jewel(s*x,top?y-t*.9:-t*.9,t*1.3,t*1.1);
  badge(0,y+t*(gold?1.6:.6),t*1.9,t*(gold?6:4));
  if(gold)for(const s of sides)badge(s*t*5,y+t*.7,t*1.7,t*3.2);
  k.halo(0,y,t*3,t*(gold?9:6),light);return
 }
 if(kind==='c'){
  const r=clamp(big*.5,.16,.8),t=clamp(r*.09,.018,.05);
  k.hoop(0,h-t,0,r,t,bar,{lie:true,s:30});if(gold)k.hoop(0,h-t*1.4,0,r*.78,t*.45,line,{lie:true,s:28});
  const many=gold?10:6;for(let i=0;i<many;i++){const a=i/many*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r,l=t*(i%2?5:3);k.rod(x,h-t-l,z,x,h-t,z,t*.14,bar,{s:4});jewel(x,h-t-l-t,z,t*.95)}
  k.halo(0,h-t*3,0,r*(gold?1.2:.8),light);return
 }
 if(kind==='r'){
  const y=.022,t=clamp(Math.min(w,d)*.028,.02,.05);
  if(Math.abs(w-d)<.16){k.hoop(0,y*.6,0,big/2+t,t*.6,bar,{lie:true,s:40});if(gold)k.hoop(0,y*.7,0,big/2-t*1.6,t*.32,line,{lie:true,s:36})}
  else for(const [o,r,c] of gold?[[t,t,bar],[-t*1.8,t*.5,line]]:[[t,t,bar]])for(const s of sides){k.box(s*(w/2+o),0,0,r,y,d+o*2+r,c,.006);k.box(0,0,s*(d/2+o),w+o*2,y,r,c,.006)}
  if(gold&&Math.abs(w-d)>=.16)for(const s of sides)for(const e of sides)k.at(s*(w/2+t),y,e*(d/2+t),{rx:-Math.PI/2},()=>k.slab(0,0,0,'star',t*5,t*5,.016,star,.003));
  return
 }
 // On the floor or on a table: a low plinth, a post at each corner. Water
 // keeps the ground it stands on.
 const small=kind==='t',t=small?clamp(Math.min(w,d)*.07,.007,.03):clamp(Math.min(w,d)*.06,.022,.11),x=w/2+t*.4,z=d/2+t*.4;
 if(!tags.includes('water'))k.box(0,0,0,x*2,small?t*.5:.02+.003*(Math.round(w*20+d*10)%4),z*2,plate,.004);
 for(const s of sides){k.box(s*x,0,0,t,t*(gold?1.5:1),z*2,bar,t*.25);k.box(0,0,s*z,x*2,t*(gold?1.5:1),t,bar,t*.25)}
 for(const s of sides){k.box(s*(x+t*.8),0,0,t*.5,t*.45,z*2+t,line,t*.1);k.box(0,0,s*(z+t*.8),x*2+t,t*.45,t*.5,line,t*.1)}
 const post=t*(gold?4.6:2.6);
 for(const s of sides)for(const e of sides){
  k.lathe(s*x,0,e*z,[[0,0],[t*1.25,0],[t*1.25,t*1.1],[t*.7,t*1.5],[t*.55,post*.8],[t*.95,post*.88],[t*.95,post],[0,post]],bar,small?8:12);
  if(gold){badge(s*x,post+t*1.5,e*z,t*3.6);k.halo(s*x,post+t*1.5,e*z,t*2.8,light)}else jewel(s*x,post+t*1.1,e*z,t*.95)
 }
 // A crest on the front, and on the sides of something large. What people may
 // walk through keeps its middle free.
 if(gold){
  const c=t*(small?3.4:4.6),up=t*1.5+c*.42,wide=big>1.9&&!tags.some(q=>q==='bed'||q==='seat');
  for(const a of wide?[-x*.55,x*.55]:[0])badge(a,up,z+t*.4,c);
  for(const s of sides)jewel(s*x*(wide?.78:.5),t*2.4,z,t*.8);
  if(!small&&big>1.4)for(const s of sides)k.at(s*(x+t*.3),0,0,{ry:s*Math.PI/2},()=>badge(0,up,0,c));
 }
 k.halo(0,t*2,z,clamp(big*(gold?.3:.22),.08,1.3),light);if(gold)k.halo(0,t*2,-z,clamp(big*.24,.08,.9),light)
}
