// Brushes for the special shelves of Tổ Ấm: stones with flat faces that catch
// the light one by one, puffy stars, crystal swans, roses, birds and rocks. They
// add to the brushes of nest-models.js.
export function cuts(b){
 const {pi,tau,sides,shade,G,K}=b,gem=c=>[c,'gem'],pearl=c=>[c,'pearl'],soft=c=>[c,'soft'],ice=c=>[c,'ice'],satin=c=>[c,'satin'];
 const rose=[0xf2b9a0,'metal'],white=[0xfffaf0,'pearl'],stones=[0xff3d86,0xffb81f,0x22c794,0x3a97ff,0x9a5cff,0xff7f33];
 // A clear stone splits white light: every face has a tint of its own.
 const fire=[0xffffff,0xbfe2ff,0xffd0ea,0xd5ccff,0xffeab0,0xb8f5ec];
 const lights=[.26,0,.12,-.2,.42,.04,-.1,.18];
 const dye=(c,n)=>Array.isArray(c)?c[n%c.length]:shade(c,lights[n%8]);
 // Rings of [radius, height] joined by flat triangles. Every other ring is turned
 // by half a step, as in a real cut. `rough` pushes the corners about, for rocks.
 function cut(k,x,y,z,outline,c,{n=8,look='gem',rough=0,flat=1,skew=.5}={}){
  const rows=outline.map(([r,h],j)=>r?Array.from({length:n},(_,i)=>{const a=(i+(j%2?skew:0))/n*tau,q=rough?1+(k.rnd()-.5)*rough:1;return [x+Math.sin(a)*r*q,y+h+(rough?(k.rnd()-.5)*rough*r*.5:0),z+Math.cos(a)*r*q*flat]}):[[x,y+h,z]]);
  for(let j=0;j<rows.length-1;j++){
   const p=rows[j],q=rows[j+1],one=i=>p[i%p.length],two=i=>q[i%q.length],tint=i=>[dye(c,i*3+j*5),look];
   for(let i=0;i<n;i++){
    if(p.length>1&&q.length>1){if(j%2){k.face([one(i),one(i+1),two(i+1)],tint(i));k.face([one(i),two(i+1),two(i)],tint(i+2))}else{k.face([one(i),one(i+1),two(i)],tint(i));k.face([one(i+1),two(i+1),two(i)],tint(i+2))}}
    else if(p.length>1)k.face([one(i),one(i+1),two(0)],tint(i));
    else if(q.length>1)k.face([one(0),two(i+1),two(i)],tint(i))
   }
  }
 }
 // A brilliant: a flat table, a crown and a point below. y is the height of its widest line.
 const jewel=(k,x,y,z,r,c,o={})=>k.at(x,y,z,o,()=>{
  cut(k,0,0,0,[[0,-r*.95],[r,0],[r*.94,r*.12],[r*.56,r*.42]],c,{n:o.n||8});
  const n=o.n||8;k.face(Array.from({length:n},(_,i)=>{const a=(i+.5)/n*tau;return [Math.sin(a)*r*.56,r*.42,Math.cos(a)*r*.56]}),[Array.isArray(c)?0xffffff:shade(c,.62),'gem'])
 });
 // A drop that hangs from its tip, r wide.
 const drop=(k,x,y,z,r,c,o={})=>k.at(x,y,z,o,()=>cut(k,0,0,0,[[0,-r*3.1],[r*.75,-r*2.5],[r,-r*1.9],[r*.5,-r*.8],[0,0]],c,{n:o.n||6}));
 const bead=(k,x,y,z,r,c,n=5)=>cut(k,x,y,z,[[0,-r],[r,0],[0,r]],c,{n});
 // A crystal that grows from the ground.
 const spike=(k,x,y,z,r,h,c,o={})=>k.at(x,y,z,o,()=>cut(k,0,0,0,[[r*.8,0],[r,h*.16],[r*.84,h*.74],[0,h]],c,{n:6,skew:0}));
 // A folded lucky star: ten points round a raised heart, on both sides.
 function star(k,x,y,z,r,c,o={}){
  k.at(x,y,z,o,()=>{
   const p=Array.from({length:10},(_,i)=>{const a=i*pi/5,q=i%2?r*.5:r;return [Math.sin(a)*q,Math.cos(a)*q,0]}),t=r*(o.deep||.34),look=o.look||'gem';
   for(let i=0;i<10;i++){const a=p[i],d=p[(i+1)%10],tint=n=>[Array.isArray(c)?c[n%c.length]:shade(c,i%2?.3:-.06),look];k.face([a,[0,0,t],d],tint(i));k.face([d,[0,0,-t],a],tint(i+1))}
  })
 }
 // A cushion of velvet with a gold cord and four tassels.
 function cushion(k,y,w,h,c,cord=G,d=w){
  k.pad(0,y,0,w,h,d,[c,'cloth'],.3,20);
  const e=.3,pw=t=>Math.sign(t)*Math.abs(t)**e,edge=Array.from({length:29},(_,i)=>{const a=(i+.5)/28*tau;return [w*.503*pw(Math.sin(a)),y+h*.5,d*.503*pw(Math.cos(a))]});
  k.tube(edge,h*.055,cord,{steps:56,s:5});
  for(const i of sides)for(const j of sides){k.ball(i*w*.47,y+h*.46,j*d*.47,h*.12,h*.12,h*.12,cord,8);k.lathe(i*w*.485,y+h*.02,j*d*.485,[[h*.15,0],[h*.1,h*.3],[h*.05,h*.4],[0,h*.42]],cord,8)}
 }
 // A thin petal that bends outwards: seen from both sides.
 const petal=(k,a,r1,r2,h,wide,c,o={})=>{
  const {curl=.25,y=0,nu=4,nv=4,tip=.55}=o,f=(u,v)=>{const s=u*2-1,w=wide*Math.sin(pi*Math.min(1,v*tip+.22))**.7*(v>.86?1-(v-.86)*2.2:1),r=r1+(r2-r1)*v**.8+curl*r2*v**4,q=a+s*w*.5/Math.max(.35,.35+v*.65),dip=1-.16*s*s*v;return [Math.sin(q)*r*(1-.05*s*s),y+h*v*dip-curl*h*.35*v**5,Math.cos(q)*r*(1-.05*s*s)]};
  k.weave(f,nu,nv,c);k.weave((u,v)=>f(1-u,v),nu,nv,o.inner||c)
 };
 // A rose in bloom, r wide. Its petals open further from the middle.
 function bloomRose(k,x,y,z,r,c,o={}){
  const look=o.look||'satin',tint=q=>[shade(c,q),look];
  k.at(x,y,z,o,()=>{
   k.lathe(0,0,0,[[0,0],[r*.32,r*.08],[r*.36,r*.5],[r*.16,r*.98],[0,r*.92]],tint(-.2),10);
   for(const [n,r1,r2,h,w,a,q,curl] of [[3,.2,.27,1.08,2.1,0,-.1,.02],[4,.24,.46,1.02,1.7,.5,0,.12],[5,.26,.7,.9,1.45,.2,.08,.24],[6,.28,.92,.66,1.25,.7,.18,.34]])for(let i=0;i<n;i++)petal(k,a+i/n*tau,r*r1,r*r2,r*h,w,tint(q),{curl,inner:tint(q-.12)})
  })
 }
 // The same from afar: a swirl of a few rings.
 const smallRose=(k,x,y,z,r,c,o={})=>k.at(x,y,z,o,()=>k.lathe(0,0,0,[[0,0],[r*.8,r*.1],[r,r*.5],[r*.82,r*.62],[r*.74,r*.42],[r*.6,r*.82],[r*.46,r*.62],[r*.3,r*.98],[0,r*.86]],[c,o.look||'satin'],7));
 // A rock with flat faces, moss on its head.
 const rock=(k,x,y,z,r,h,c,o={})=>k.at(x,y,z,o,()=>{cut(k,0,0,0,[[r*.86,-h*.08],[r*1.02,h*.22],[r*.9,h*.62],[r*.48,h*.96],[0,h]],c,{n:o.n||8,look:'matte',rough:.26});if(o.moss)k.ball(0,h*.8,0,r*.66,h*.26,r*.62,[o.moss,'cloth'],11)});
 // The sculpted swan of the ice collection, looking along +z. At s=1 it is 1.2 m
 // tall and 1.3 m long.
 const swan=(k,x,y,z,s,c,o={})=>k.at(x,y,z,{s,ry:o.ry||0},()=>{
  k.sculpt('swan',[[c,o.look||'gem'],o.bill||G]);for(const q of sides)k.ball(q*.06,1.14,.49,.014,.014,.012,[K,'gloss'],7);
  if(o.crown){k.lathe(0,1.18,.42,[[.05,0],[.056,.03],[.03,.03]],G,10);for(let i=0;i<5;i++){const a=i/5*tau;k.at(Math.sin(a)*.046,1.2,.42+Math.cos(a)*.046,()=>{k.cyl(0,0,0,.013,.06,G,{top:.002,s:6});k.ball(0,.064,0,.011,.011,.011,gem(i?0xffffff:0xff3d86),6)})}}
 });
 // A closed outline through a few points, n steps between each two.
 const smooth=(points,n=5)=>points.flatMap((_,i)=>{const m=points.length,[a,b,c,d]=[-1,0,1,2].map(j=>points[(i+j+m)%m]);return Array.from({length:n},(_,j)=>{const t=j/n;return [0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3))})});
 // A crescent as one smooth body, R wide and r thick in the middle. It opens to +x.
 const crescent=(k,R,r,c,o={})=>{const arc=o.arc||.74,f=(u,v)=>{const a=(v*2-1)*arc*pi,q=r*Math.max(.02,Math.sin(pi*(.03+.94*v)))**.8,t=u*tau,e=R+Math.cos(t)*q;return [-Math.cos(a)*e,Math.sin(a)*e,Math.sin(t)*q*(o.flat||1)]};k.weave(f,o.nu||14,o.nv||34,c,o.back)};
 // A ribbon bow.
 const bow=(k,x,y,z,s,c,o={})=>k.at(x,y,z,{s,...o},()=>{for(const q of sides){k.at(q*.07,0,0,{rz:q*.25},()=>k.ball(0,0,0,.075,.05,.028,c,10));k.at(q*.035,-.03,0,{rz:q*.45},()=>k.box(0,-.13,0,.045,.13,.012,c,.005))}k.ball(0,0,.012,.028,.03,.028,c,8)});
 // Water: a clear skin over a coloured bed, with light rings.
 function water(k,x,y,z,w,d,c=0x4fc3dc,deep=0x2b8fb8){
  k.at(x,y,z,{s:[w/2,1,d/2]},()=>{k.cyl(0,-.03,0,1,.02,[deep,'gloss'],{s:36,b:.002});k.cyl(0,-.008,0,.93,.006,[c,'pearl'],{s:36,b:.001});k.cyl(0,.012,0,1,.006,[0xd9f8ff,'glass'],{s:36,b:.001});for(const [a,b2,r] of [[.3,.2,.2],[-.4,-.25,.16],[.1,-.5,.12]])k.hoop(a,.004,b2,r,.006,[0xffffff,'soft'],{lie:true,s:18})})
 }
 const lily=(k,x,y,z,r,c,o={})=>{k.at(x,y,z,o,()=>{for(const [n,r2,h,w,a] of [[7,1,.34,.9,0],[6,.72,.62,.95,.4],[5,.42,.78,1,.1]])for(let i=0;i<n;i++)petal(k,a+i/n*tau,r*.12,r*r2,r*h,w,[shade(c,n===7?.1:n===6?.3:.5),o.look||'satin'],{curl:.05,nu:3,nv:3,tip:.62});k.ball(0,r*.22,0,r*.14,r*.12,r*.14,[0xffd35c,'soft'],8)})};
 const pad=(k,x,y,z,r,c=0x4fa863)=>{k.at(x,y,z,{ry:x*7+z*5},()=>{k.cyl(0,0,0,r,.01,[c,'satin'],{s:16,b:.002});k.hoop(0,.008,0,r*.95,.008,shade(c,-.2),{lie:true,s:16})})};
 // A koi that swims along +z.
 const koi=(k,x,y,z,s,c,c2=0xffffff,o={})=>k.at(x,y,z,{s,...o},()=>{k.ball(0,0,.02,.05,.04,.13,[c2,'gloss'],12);k.ball(0,.012,.06,.04,.034,.06,[c,'gloss'],10);k.ball(0,.016,-.05,.034,.03,.05,[c,'gloss'],9);for(const q of sides){k.at(q*.055,-.004,.05,{ry:q*.7},()=>k.ball(0,0,0,.035,.004,.018,[c2,'gloss'],7));k.at(q*.022,0,-.15,{ry:-q*.35},()=>k.ball(0,0,0,.016,.006,.06,[c,'gloss'],7));k.ball(q*.032,.018,.105,.007,.007,.007,K,5)}});
 // A mushroom with a glowing cap.
 const shroom=(k,x,y,z,r,h,c,o={})=>k.at(x,y,z,o,()=>{k.lathe(0,0,0,[[r*.34,0],[r*.24,h*.3],[r*.2,h*.7],[r*.26,h*.86]],[0xfff4dc,'soft'],10);k.lathe(0,h*.78,0,[[r*.24,.02*h],[r*.9,0],[r,r*.14],[r*.84,r*.48],[r*.46,r*.78],[0,r*.86]],[c,o.look||'soft'],16);for(let i=0;i<7;i++){const a=i*2.4,q=i<2?.3:.66;k.ball(Math.sin(a)*r*q,h*.78+r*(i<2?.76:.56),Math.cos(a)*r*q,r*.12,r*.07,r*.12,[0xfffbe6,'glow'],7)}});
 // A flower that hangs like a bell and shines from inside.
 const bell=(k,x,y,z,r,c,o={})=>k.at(x,y,z,o,()=>{k.lathe(0,-r*1.9,0,[[r*1.12,-r*.05],[r*.84,r*.32],[r*.72,r*.95],[r*.52,r*1.55],[r*.16,r*1.85],[0,r*1.9]],[c,'soft'],12);k.lathe(0,-r*1.86,0,[[0,r*1.4],[r*.5,r*1.1],[r*.66,r*.5],[r*1.08,0]].reverse().map(([a,h])=>[a,h]),[shade(c,.5),'glow'],12);k.ball(0,-r*1.5,0,r*.2,r*.36,r*.2,[0xfff3b0,'glow'],7);for(let i=0;i<6;i++){const a=i/6*tau;k.ball(Math.sin(a)*r*1.12,-r*1.93,Math.cos(a)*r*1.12,r*.26,r*.12,r*.26,[c,'soft'],6)}});
 // Blades and stalks that lean out of one root.
 const tuft=(k,x,z,h,n,c,o={})=>{for(let i=0;i<n;i++){const a=i*2.4,q=.25+.75*((i*7)%5)/4;k.leaf(x+Math.sin(a)*.02,o.y||0,z+Math.cos(a)*.02,h*(.7+.3*q),o.w||.035,a,1.25-.35*q,Array.isArray(c)?c[i%c.length]:c,.7)}};
 return {gem,pearl,soft,ice,satin,rose,white,stones,fire,cut,jewel,drop,bead,spike,star,cushion,petal,bloomRose,smallRose,rock,swan,smooth,crescent,bow,water,lily,pad,koi,shroom,bell,tuft}
}
