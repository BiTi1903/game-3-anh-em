// The finest single pieces for the rooms of Tổ Ấm: a chandelier of stars, a swan
// bed, a rose sofa, a bar of onyx, a wall of falling light and more. They stand on
// the shelf "Lấp lánh". nest-regal.js hands over its brushes with those of
// nest-models.js and nest-cuts.js.
export function regalRooms({pi,tau,sides,shade,around,glow,glass,gloss,cloth,wood,metal,G,S,K,W,leaf1,leaf2,leaf3,bark,bedding,pillow,
 gem,pearl,soft,ice,satin,rose,fire,jewel,drop,bead,spike,star,petal,bloomRose,smallRose,swan,lily,shroom,tuft,
 line,ring,both,plume,wing,galaxy,motes,marble,night,foam,rainbow}){
 // A swan's neck and head that rises from x,y,z and looks along +z.
 const neck=(k,x,y,z,s,c)=>k.at(x,y,z,{s},()=>{
  k.tube([[0,0,0],[0,.3,.1],[0,.58,-.02],[0,.84,-.02],[0,.98,.13],[0,.95,.25]],.12,c,{steps:26,s:12,end:.066});k.ball(0,.95,.25,.082,.078,.1,c,14);k.at(0,.93,.33,{rx:pi/2+.25},()=>k.lathe(0,0,0,[[.045,0],[.036,.06],[.012,.13],[0,.14]],G,12));
  for(const q of sides){k.ball(q*.066,.975,.29,.014,.017,.014,K,8);k.ball(q*.071,.983,.298,.005,.005,.005,glow(0xffffff),5)}
  k.lathe(0,1.02,.21,[[.062,0],[.07,.035],[.05,.035],[.05,0]],G,18);for(let i=0;i<6;i++){const a=i/6*tau;k.cyl(Math.sin(a)*.06,1.04,.21+Math.cos(a)*.06,.013,.07,G,{top:.002,s:6});k.ball(Math.sin(a)*.062,1.115,.21+Math.cos(a)*.062,.011,.011,.011,gem(i%2?0xffffff:0xff6fa8),6)}
 });
 const candle=(k,x,y,z,h=.12)=>{k.cyl(x,y,z,.016,h,[0xfffaf0,'soft'],{s:10});k.lathe(x,y+h,z,[[0,0],[.013,.014],[.01,.034],[0,.066]],glow(0xffc45a),7);k.halo(x,y+h+.03,z,.22,0xffcf7a)};
 return {
 zcosmos:[0x8f7bff,0,(k,p)=>k.at(0,-.2,0,()=>{
  // Everything hangs from a dome of night sky.
  k.lathe(0,1.5,0,[[0,0],[.34,.0],[.36,.04],[.28,.12],[.12,.19],[0,.2]],night,34);ring(k,0,1.52,0,.355,.016,G,40);around(9,.24,(x,z,a,i)=>k.ball(x,1.502,z,.018,.01,.018,glow(i%2?0xffe08a:0xffffff),6));k.rod(0,.86,0,0,1.5,0,.016,G);
  k.at(0,.8,0,{rx:.34,rz:-.16},()=>{
   k.move(0,0,0,{spin:.035},()=>{
    galaxy(k,.78,[p.a,0x58cfff,0xff86d2,0xffd27a]);
    for(let i=0;i<34;i++){const u=.22+.78*((i*13)%34)/34,a=i%4*(tau/4)+u*4.1,q=.78*(.1+.9*u),l=.1+.05*(i%4);k.rod(Math.sin(a)*q,-l,Math.cos(a)*q,Math.sin(a)*q,0,Math.cos(a)*q,.0025,G,{s:4});i%3?drop(k,Math.sin(a)*q,-l,Math.cos(a)*q,.026,i%2?fire:[0xcfc4ff,0xffffff,0x9fdcff],{n:5}):star(k,Math.sin(a)*q,-l-.03,Math.cos(a)*q,.04,0xffe08a,{look:'glow'})}
   });
   k.halo(0,0,0,.5,0xfff0c4)
  });
  // Planets on golden rings, each at its own pace.
  [[.62,.2,.1,.055,[[0xff9a6a,.075]]],[.8,-.24,.18,-.04,[[0x6fe0d0,.09],[0xffd76a,.05]]],[.95,.12,-.24,.028,[[0xc79bff,.12],[0x8fc8ff,.06]]]].forEach(([r,tx,tz,spin,list],i)=>k.at(0,.8,0,{rx:tx,rz:tz},()=>{ring(k,0,0,0,r,.009,G,72);list.forEach(([c,s],j)=>k.move(0,0,0,{ride:[r,0,0],spin,phase:i*2+j*2.7},()=>{k.ball(0,0,0,s,s,s,[c,'lumen'],18);if(!j)k.at(0,0,0,{rx:.5},()=>{ring(k,0,0,0,s*1.55,.011,glow(shade(c,.45)),28);ring(k,0,0,0,s*1.8,.006,G,28)});k.halo(0,0,0,s*3.4,c)}))}));
  for(let i=0;i<4;i++){const a=i/4*tau+.4;k.rod(Math.sin(a)*.94,.8+.12*Math.cos(a),Math.cos(a)*.94,Math.sin(a)*.2,1.5,Math.cos(a)*.2,.004,G,{s:4})}
  k.halo(0,.8,0,1.25,p.a);k.stars(14,1.8,1.1,1.8,0xffffff,.09)
 })],
 zswanbed:[0xffb9d2,0,(k,p)=>{
  // A shell of pearl feathers holds the mattress.
  const hull=(u,v)=>{const a=u*tau,e=.62,pw=t=>Math.sign(t)*Math.abs(t)**e,q=.86+.2*Math.sin(v*pi*.55);return [pw(Math.sin(a))*.98*q,.06+v*.42,.04+pw(Math.cos(a))*1.16*q]};
  k.weave(hull,56,8,pearl(0xffffff),true);k.box(0,0,.04,1.2,.07,1.6,G,.02);k.tube(Array.from({length:49},(_,i)=>{const [x,,z]=hull(i/48,1);return [x,.485,z]}),.034,G,{steps:80,s:7});k.box(0,.3,.05,1.72,.12,2.06,pearl(0xfff6fa),.05);
  // Feathers lie along the hull like tiles, the upper row over the lower.
  for(let j=0;j<4;j++)for(let i=0;i<44;i++){const u0=(i+(j%2)*.5)/44,f=(u,v)=>{const w=Math.sin(pi*Math.min(1,.3+v*.66))**.6,[x,y,z]=hull(u0+(u-.5)*.028*w,Math.max(.02,.34+.2*j-v*.3)),o=1+.014+.016*Math.sin(v*2.4);return [x*o,y-.05*Math.abs(u-.5)*(1-v),.04+(z-.04)*o]};k.weave(f,2,4,[[shade(p.a,.34),shade(p.a,.55),shade(p.a,.75),0xffffff][j],'pearl'],true)}
  k.at(0,0,.1,()=>bedding(k,p,1.62,1.92,.36,.26));
  // Two great wings are the headboard. The swan bows its head over the sleeper.
  k.at(0,.52,-1.06,()=>{for(const s of sides)k.at(s*.1,.1,0,()=>{wing(k,s,1.08,[pearl(0xffffff),[shade(p.a,.55),'soft'],pearl(0xfffaf4)],12);wing(k,s,.72,[pearl(0xffffff),[shade(p.a,.7),'soft'],pearl(0xffffff)],9)});k.lathe(0,-.4,-.02,[[0,0],[.42,.02],[.46,.3],[.3,.62],[.12,.8],[0,.82]],pearl(0xffffff),26,.42)});
  neck(k,0,.98,-1.08,.98,pearl(0xffffff));k.halo(0,1.9,-.8,.5,0xffe9c4);
  k.at(0,1.12,-.9,()=>{k.slab(0,0,0,'heart',.26,.25,.06,gem(0xff6f9f),.02);k.halo(0,0,.1,.4,0xff9fc4)});
  for(const s of sides){pillow(k,s*.4,.74,-.62,.36,[0xffffff,0xffe3a8][s>0?1:0],{rx:-.5});k.at(s*.85,.47,.99,()=>{k.lathe(0,0,0,[[0,0],[.06,0],[.035,.08],[.03,.3],[.08,.36],[.09,.4],[0,.38]],G,16);k.ball(0,.47,0,.09,.09,.09,glow(0xfff0cc),14);k.halo(0,.47,0,.6,0xffdfa4)});for(let i=0;i<5;i++)smallRose(k,s*(.3+.14*i),.52+.012*i,1.2-.05*i*i*.4,.06,[0xffffff,p.a,0xffe0b0][i%3],{rx:.9})}
  smallRose(k,0,.52,1.21,.085,p.a,{rx:.9});k.stars(12,2.2,1.5,.6,0xffffff,.09)
 }],
 zpetal:[0xff86ae,0,(k,p)=>{
  // Leaves of gold at the foot, then a rose that opens to be sat in.
  for(const s of sides)for(const z of [-.3,.34]){k.tube([[s*.86,.2,z],[s*.98,.1,z*1.12],[s*.94,.02,z*1.2]],.035,G,{steps:8,s:8,end:.024});k.ball(s*.94,.022,z*1.2,.045,.022,.045,G,9)}k.tube([[-.9,.17,.42],[-.45,.13,.5],[0,.17,.5],[.45,.13,.5],[.9,.17,.42]],.022,G,{steps:24,s:7});
  k.pad(0,.13,.04,2.06,.24,.92,satin(shade(p.a,-.12)),.45,28);
  // Back petals, tall in the middle, in two rows with curled tips.
  const leafy=(x,y,z,w,h,ry,rx,c,curl=.16)=>k.at(x,y,z,{ry,rx},()=>both(k,(u,v)=>{const s=u*2-1,q=w*.5*Math.sin(pi*Math.min(1,.24+v*.62))**.62*(v>.9?1-(v-.9)*2.4:1);return [s*q,h*v*(1-.1*s*s),.1*s*s*(1-v*.4)-curl*Math.max(0,v-.62)**1.5*2.6]},12,10,c,[shade(c[0],-.12),c[1]]));
  [[-.92,.92,.5],[-.48,1.06,.22],[0,1.12,0],[.48,1.06,-.22],[.92,.92,-.5]].forEach(([x,h,r],i)=>leafy(x,.2,-.42+.1*Math.abs(x),.74,h,r,-.16,satin(shade(p.a,i%2?.1:-.04))));
  [[-.7,.82,.3],[-.24,.9,.08],[.24,.9,-.08],[.7,.82,-.3]].forEach(([x,h,r],i)=>leafy(x,.22,-.33+.08*Math.abs(x),.66,h,r,-.12,satin(shade(p.a,i%2?.34:.24))));
  // Arms: petals that roll outwards.
  for(const s of sides){for(const [o,h,q] of [[0,.62,.08],[.07,.5,.3]])k.at(s*(1.06+o),.16,.06,{ry:s*pi/2,rx:.12},()=>both(k,(u,v)=>{const a=u*2-1,w=.52*Math.sin(pi*Math.min(1,.26+v*.6))**.6;return [a*w,h*v*(1-.16*a*a),.05*a*a+.34*Math.max(0,v-.5)**1.6]},12,9,satin(shade(p.a,q)),satin(shade(p.a,q-.1))))}
  for(const x of [-.66,0,.66])k.pad(x,.33,.1,.67,.15,.74,[shade(p.a,.32),'cloth'],.34,18);
  [[-.78,0xffffff,.35],[-.1,0xffe3a8,0],[.76,shade(p.a,.62),-.35]].forEach(([x,c,r])=>k.at(x,.5,-.17,{ry:r,rx:-.28},()=>k.pad(0,0,0,.4,.32,.14,cloth(c),.42,14)));
  // Dew, golden stamens and leaves.
  for(let i=0;i<9;i++){const x=(i-4)*.2;line(k,[[x*.8,.7,-.4],[x*.95,1.16-.03*Math.abs(i-4),-.52],[x*1.05,1.32-.05*Math.abs(i-4),-.5]],.007,G,8);k.ball(x*1.05,1.33-.05*Math.abs(i-4),-.5,.024,.024,.024,glow(0xffe08a),7)}for(let i=0;i<8;i++)jewel(k,-1+.28*i,.62+.3*Math.sin(i*2),-.2-.06*(i%2),.022,fire,{rx:pi/2-.2});
  for(const s of sides)for(let i=0;i<4;i++)k.leaf(s*(.72+.1*i),.06,.36-.24*i,.46,.2,s*(.5+.5*i),.35,i%2?leaf2:leaf1,.5);k.halo(0,1.25,-.3,.7,0xffd9e8);k.stars(7,2,1,.7,0xffffff,.07)
 }],
 zonyx:[0xffc88a,0,(k,p)=>{
  // Slabs of glowing stone behind gold frames bend round the front.
  const R=2.1,C=-1.62,at=(t,y,q=0)=>[Math.sin(t)*(R+q),y,C+Math.cos(t)*(R+q)],T=.58;
  k.weave((u,v)=>at((u*2-1)*T,.02+v*.96,-.02),30,2,night);k.weave((u,v)=>at((u*2-1)*T,.02+v*.96,-.5),30,2,night,true);for(const s of sides)k.face(s>0?[at(T,.02,-.02),at(T,.02,-.5),at(T,.98,-.5),at(T,.98,-.02)]:[at(-T,.02,-.5),at(-T,.02,-.02),at(-T,.98,-.02),at(-T,.98,-.5)],night,true);
  for(let i=0;i<7;i++){const t0=-T+.02+i*(2*T-.04)/7,t1=t0+(2*T-.04)/7-.024;k.weave((u,v)=>at(t0+(t1-t0)*u,.12+v*.74,.006),6,4,glow([0xf0a24e,0xf6b568,0xe8944a,0xf8c37c][i%4]));
   for(let j=0;j<4;j++)k.tube(Array.from({length:6},(_,n)=>at(t0+(t1-t0)*(.08+.84*n/5),.18+j*.18+.07*Math.sin(n*1.3+i*2+j*1.7),.01)),.007+.004*(j%2),soft(j%2?0xb9622c:0xffeccb),{steps:12,s:4});k.tube([at(t0-.012,.08,.016),at(t0-.012,.9,.016)],.013,G,{steps:2,s:6})}
  for(const y of [.07,.9])k.tube(Array.from({length:25},(_,i)=>at((i/12-1)*T,y,.012)),.017,G,{steps:40,s:6});
  k.weave((u,v)=>at((u*2-1)*(T+.03),1.02,-.58+v*.7),30,3,[0xfffaf2,'pearl'],true);k.weave((u,v)=>at((u*2-1)*(T+.03),.97+v*.05,.12),30,1,G);k.weave((u,v)=>at((u*2-1)*(T+.03),.97+v*.05,-.58),30,1,G,true);k.weave((u,v)=>at((u*2-1)*(T+.03),.97,-.58+v*.7),30,1,marble);
  // The back wall: an arch of lamps, three shelves of coloured bottles.
  k.at(0,0,-.66,()=>{
   k.box(0,0,0,2.3,.86,.2,night,.02);k.box(0,.86,0,2.34,.04,.24,G,.01);k.slab(0,1.48,-.07,'arch',2.1,1.5,.06,night,.012);const arch=(r,h,y0)=>Array.from({length:25},(_,i)=>{const a=i/24*pi;return [Math.cos(a)*r,y0+Math.sin(a)*h,.0]});line(k,[[1.05,.88,0],[1.05,1.44,0],...arch(1.05,.76,1.48),[-1.05,1.44,0],[-1.05,.88,0]],.03,G,60);
   k.slab(0,1.46,-.018,'arch',1.94,1.34,.02,glow(0xf3b56c),.004);for(let i=0;i<15;i++){const a=(i+.5)/15*pi;k.ball(Math.cos(a)*.99,1.48+Math.sin(a)*.71,.03,.028,.028,.028,glow(0xfff0c4),8)}
   [[.9,.92],[1.28,.92],[1.66,.78]].forEach(([y,w],j)=>{if(j)k.box(0,y-.03,.08,w*2,.03,.2,glass(0xf0f8ff),.004),k.box(0,y-.035,.185,w*2,.02,.012,G,.003);const n=9-j;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w*2/n,c=rainbow[(i*3+j*2)%7],h=.2+.05*((i*5+j)%3);if((i+j)%4===3){k.lathe(x,y,.08,[[0,0],[.05,0],[.07,.05],[.05,.1],[.02,.13],[.02,.17],[0,.17]],gem(c),12);k.ball(x,y+.19,.08,.022,.022,.022,G,7)}else{k.lathe(x,y,.08,[[0,0],[.045,0],[.048,h*.58],[.018,h*.78],[.018,h]],gem(c),10);k.cyl(x,y+h,.08,.02,.026,G,{s:8});k.box(x,y+h*.2,.127,.05,h*.26,.004,[0xfff6e6,'satin'],.001)}}});
   star(k,0,2.27,.02,.12,0xffe08a,{look:'glow'});k.halo(0,1.5,.2,1.2,p.a)
  });
  // On the counter: a tower of juice with fruit in it, glasses and a bowl.
  k.at(-.72,1.02,.12,()=>{k.lathe(0,0,0,[[0,0],[.1,0],[.1,.03],[.05,.05],[.05,.1],[0,.1]],G,18);k.lathe(0,.1,0,[[0,0],[.075,0],[.11,.05],[.115,.34],[.105,.36]],glass(0xffffff),20);k.lathe(0,.105,0,[[0,0],[.07,0],[.103,.05],[.107,.27],[0,.27]],gem(0xff8a3c),18);for(let i=0;i<6;i++)k.ball(Math.sin(i*2.4)*.06,.16+.035*i,Math.cos(i*2.4)*.06,.03,.03,.03,soft([0xff5f6a,0xffe35c,0x9be36a][i%3]),8);k.lathe(0,.46,0,[[.12,0],[.09,.04],[.02,.07],[.02,.1],[0,.12]],G,16);k.tube([[0,.13,.09],[0,.13,.15],[0,.09,.16]],.012,G,{steps:6,s:6})});
  for(const [x,z,c] of [[.32,.26,0xff7fa8],[.56,.2,0x6fd8ff],[.8,.1,0xffc53c]]){k.lathe(x,1.02,z,[[0,0],[.045,0],[.04,.006],[.007,.015],[.007,.08],[.03,.1],[.05,.17],[.048,.2]],glass(0xffffff),14);k.lathe(x,1.115,z,[[0,0],[.022,.0],[.041,.05],[0,.052]],gem(c),12);k.at(x+.04,1.21,z,{rz:.4},()=>k.cyl(0,0,0,.034,.008,gloss(0xffd84f),{s:14}));k.rod(x-.01,1.13,z,x-.05,1.29,z,.004,satin(0xff8fb0),{s:5})}
  // Two stools of velvet.
  for(const s of sides)k.at(s*.52,0,.68,()=>{k.lathe(0,0,0,[[0,0],[.19,0],[.18,.025],[.04,.05],[.028,.1],[.028,.56],[.06,.6],[0,.6]],G,22);ring(k,0,.2,0,.14,.01,G,24);for(let i=0;i<3;i++){const a=i/3*tau;k.rod(0,.2,0,Math.sin(a)*.14,.2,Math.cos(a)*.14,.008,G,{s:5})}k.pad(0,.58,0,.38,.13,.38,cloth(0xe85f86),.55,18);ring(k,0,.61,0,.185,.01,G,26)});
  k.halo(0,.5,.55,1,p.a);k.halo(-.72,1.3,.2,.3,0xffb070);k.stars(6,2,1.2,.6,0xffffff,.07)
 }],
 zveil:[0x6fd4ff,0,(k,p)=>{
  // Black stone and gold round a sheet of water that is lit from behind.
  const stone=[0x23253f,'gloss'];k.box(0,0,0,2.2,.36,.54,stone,.03);k.box(0,.35,0,2.12,.03,.5,G,.01);k.box(0,2.22,-.08,2.2,.16,.36,stone,.03);k.box(0,2.2,-.08,2.12,.025,.34,G,.008);for(const s of sides){k.box(s*1.02,.36,-.08,.16,1.87,.34,stone,.02);k.box(s*.935,.38,.06,.014,1.82,.05,G,.003);for(let i=0;i<5;i++)k.at(s*1.02,.62+i*.34,.095,()=>jewel(k,0,0,0,.034,i%2?0xffe08a:p.a,{rx:pi/2}))}
  const cols=[0xff9be0,0xc59bff,0x8fa8ff,shade(p.a,.1),0x7ff0dc];cols.forEach((c,i)=>k.weave((u,v)=>[(u-.5)*1.86,2.2-(i+v)*.364,-.1],10,1,glow(c),true));
  k.weave((u,v)=>[(u-.5)*1.84,2.19-v*1.78,.0+.022*Math.sin(u*44+v*5)+.012*Math.sin(u*17-v*8)],64,8,glass(0xe6f7ff),true);
  for(let i=0;i<30;i++)k.move(((i+.5)/30-.5)*1.78,2.14,.04+.012*(i%3),{rise:-1.72,rate:.36+.06*(i%5),phase:i*.37},()=>k.ball(0,0,0,.011,.12+.03*(i%3),.01,glow([0xffffff,0xe6f4ff,0xfff0fb][i%3]),5));
  // A golden moon gate with a crane-white branch in front of the water.
  k.at(0,1.32,.1,()=>{k.hoop(0,0,0,.6,.028,G,{s:60});k.hoop(0,0,.0,.66,.009,G,{s:60});k.halo(0,0,.05,1.1,p.a);line(k,[[-.56,-.2,.02],[-.28,-.06,.05],[.0,-.1,.04],[.24,.06,.05],[.42,.02,.03]],.02,wood(0x6b4632),18,{end:.007});line(k,[[-.2,-.07,.05],[-.06,.12,.06],[.06,.2,.05]],.012,wood(0x6b4632),10,{end:.004});for(let i=0;i<15;i++){const t=i/14,x=-.46+.9*t+.03*Math.sin(i*5),y=-.12+.14*t+.09*Math.sin(i*2.7)+(i%4===2?.18:0);k.bloom(x,y,.08,.055+.012*(i%3),[0xffb3cf,0xffffff,0xff8fb8][i%3],0xffd45e,5,{rx:pi/2-.3})}});
  // Pebbles, moss and lamps in the basin.
  k.weave((u,v)=>[(u-.5)*2.02,.384,-.02+v*.24],10,1,[0x4fb8ea,'wet'],true);for(let i=0;i<22;i++){const x=(((i*7)%22)/21-.5)*1.92;k.ball(x,.385,.09+.05*((i*3)%4),.05+.02*(i%3),.03,.04,[[0xffffff,'satin'],[0xd6d8e6,'satin'],[0x9a9fb8,'satin']][i%3],8)}for(const s of sides){k.crown(s*.86,.38,.14,[[0,.04,0,.09],[s*-.12,.03,.03,.07]],[0x7cc46e,'cloth'],9);tuft(k,s*.84,.14,.34,9,[leaf1,leaf3],{y:.4});lily(k,s*.5,.41,.17,.1,0xffc2e0,{look:'soft'})}
  for(let i=0;i<9;i++){k.ball((i-4)*.22,.3,.275,.022,.022,.014,glow(shade(p.a,.4)),8)}for(let i=0;i<8;i++)k.move((i-3.5)*.24,.42,.08,{rise:.2,rate:1.1+.1*(i%3),phase:i*.4},()=>k.ball(0,0,0,.016,.016,.016,foam,5));k.halo(0,.5,.2,1,p.a);k.halo(0,2,.1,.8,0xffb0ec);k.stars(7,1.8,1.7,.1,0xffffff,.07)
 }],
 zbanquet:[0xd8c8ff,0,(k,p)=>{
  // Two crystal swans carry the glass.
  for(const s of sides)swan(k,s*.56,.05,-s*.04,.56,0xe8f2ff,{ry:s*pi/2,look:'ice'});k.box(0,0,0,1.9,.05,.62,marble,.02);k.box(0,.045,0,1.84,.012,.56,G,.004);for(const s of sides)for(const q of sides)k.lathe(s*.82,.05,q*.2,[[0,0],[.05,0],[.03,.06],[.022,.5],[.05,.64],[0,.66]],G,12);
  k.at(0,.71,0,{s:[1.16,1,.56]},()=>{k.cyl(0,0,0,1,.045,glass(0xdfeaff),{s:56,b:.012});});k.tube(Array.from({length:57},(_,i)=>{const a=i/56*tau;return [Math.sin(a)*1.165,.732,Math.cos(a)*.565]}),.017,G,{steps:80,s:6});k.at(0,.757,0,{s:[1.02,1,.42]},()=>ring(k,0,0,0,.9,.006,glow(p.a),64));
  k.weave((u,v)=>[(u-.5)*1.7,.762+.004*Math.sin(u*60),(v-.5)*.24],30,2,satin(p.a),true);
  // Settings for four and a feast in the middle.
  for(const s of sides)for(const q of sides)k.at(s*.52,.76,q*.33,()=>{k.lathe(0,0,0,[[0,0],[.08,0],[.125,.014],[.12,.02],[0,.01]],pearl(0xffffff),24);ring(k,0,.016,0,.12,.004,G,28);k.slab(0,.02,.0,'heart',.001,.001,.001,W);k.lathe(0,.014,0,[[0,0],[.05,0],[.042,.03],[0,.04]],satin([0xffb3cf,0xfff0b8,0xc9f0c4,0xffc9a0][(s>0?1:0)+(q>0?2:0)]),16);k.ball(0,.06,0,.018,.018,.018,gloss(0xe8455f),7);for(const e of sides)k.box(e*.155,0,0,.012,.006,.16,G,.002);k.lathe(s*.0+.13,0,-q*.13,[[0,0],[.032,0],[.006,.01],[.006,.08],[.034,.11],[.038,.17]],glass(0xffffff),12);k.lathe(.13,.1,-q*.13,[[0,0],[.028,.012],[.033,.045],[0,.047]],gem(0xff6f8f),10)});
  k.at(0,.76,0,()=>{k.lathe(0,0,0,[[0,0],[.1,0],[.05,.03],[.03,.08],[.14,.12],[.15,.14],[0,.13]],G,22);for(let i=0;i<15;i++){const a=i*2.4,r=.032*Math.sqrt(i);smallRose(k,Math.sin(a)*r,.18-.012*i*.5+.05,Math.cos(a)*r,.05,[0xffffff,p.a,0xffb3cf][i%3],{rx:r*5*Math.cos(a),rz:-r*5*Math.sin(a)})}});
  for(const s of sides)k.at(s*.3,.76,0,()=>{k.lathe(0,0,0,[[0,0],[.06,0],[.02,.03],[.014,.16],[.03,.2],[0,.2]],G,14);candle(k,0,.2,0,.12);for(const q of sides){line(k,[[0,.12,0],[q*.03,.08,q*.05],[q*.05,.15,q*.08]],.007,G,10);candle(k,q*.05,.15,q*.08,.09)}});
  for(const s of sides)k.at(s*.86,.76,0,()=>{for(let j=0;j<3;j++){k.cyl(0,.01+j*.07,0,.1-j*.028,.055,[[0xfffaf0,'satin'],[0xffd3e2,'satin'],[0xfffaf0,'satin']][j],{s:18});ring(k,0,.065+j*.07,0,.098-j*.028,.007,satin(0xff8fb0),18)}k.ball(0,.23,0,.022,.022,.022,gloss(0xe8455f),8)});
  // Four chairs with wings for a back.
  for(const s of sides)for(const q of sides)k.at(s*.52,0,q*.76,{ry:q>0?pi:0},()=>{for(const a of sides)for(const b of sides)k.tube([[a*.19,.42,b*.18],[a*.215,.2,b*.2],[a*.2,0,b*.22]],.018,G,{steps:6,s:7,end:.012});k.pad(0,.38,0,.47,.12,.45,cloth(p.a),.32,18);k.tube([[-.22,.44,-.18],[-.25,.8,-.24],[-.12,1.06,-.27],[0,1.0,-.27],[.12,1.06,-.27],[.25,.8,-.24],[.22,.44,-.18]],.02,G,{steps:34,s:7});k.at(0,.76,-.235,{rx:-.1},()=>k.pad(0,-.26,0,.4,.5,.06,cloth(shade(p.a,.22)),.42,16));k.at(0,.98,-.2,()=>jewel(k,0,0,0,.03,0xff8fc4,{rx:pi/2}))});
  k.halo(0,1.05,0,1.1,0xffe0b0);k.stars(8,1.9,.6,.8,0xffffff,.06)
 }],
 ztome:[0x7fc97a,0x8a5a3c,(k,p)=>{
  const w=wood(p.w),wl=wood(p.wl),wd=wood(p.wd);
  // A trunk on either side, roots below, and boughs that are the shelves.
  for(const s of sides){k.tube([[s*1.06,0,0],[s*.96,.5,.03],[s*1.02,1.1,-.02],[s*.9,1.7,.02],[s*.55,2.2,0]],.17,w,{steps:20,s:10,end:.1});for(let i=0;i<5;i++){const a=i/5*tau;k.tube([[s*1.03+Math.sin(a)*.08,.24,Math.cos(a)*.08],[s*1.04+Math.sin(a)*.17,.08,Math.cos(a)*.18],[s*1.02+Math.sin(a+.3)*.2,.02,Math.cos(a+.3)*.32]],.06,wd,{steps:6,s:7,end:.015})}for(let i=0;i<4;i++)k.tube([[s*(1.0+.12*Math.sin(i*2)),.1,.12*Math.cos(i*1.3)+.08],[s*(.96+.1*Math.sin(i*2+1)),.8,.15],[s*(.98+.08*Math.sin(i+2)),1.5,.12]],.018,wl,{steps:12,s:5,end:.01})}
  k.box(0,.06,-.2,1.9,2.1,.06,wd,.02);const shelf=(y,x1,x2)=>{k.tube([[x1,y-.02,.1],[(x1+x2)/2,y-.035,.13],[x2,y-.02,.1]],.045,w,{steps:12,s:8});k.box((x1+x2)/2,y-.03,-.04,x2-x1,.04,.34,wl,.012)};[.34,.8,1.26,1.7].forEach((y,j)=>shelf(y,-.92+.03*j,.92-.03*j));
  const ink=[0xe8566a,0x4f7fe0,0xffc24d,0x5fb87f,0x9a6bff,0xff8f5c,0x3fb8c4,0xf0a0c4];
  [.36,.82,1.28].forEach((y,j)=>{let x=-.82;for(let i=0;x<.76;i++){const t=.045+.016*((i*5+j)%4),h=.27+.028*((i*3+j*2)%4);if((i+j*3)%9===5){k.at(x+.08,y,.02,()=>[()=>{k.ball(0,.1,0,.08,.08,.08,glow(0xbfe4ff),14);k.cyl(0,0,0,.06,.03,G,{s:14});k.halo(0,.1,.05,.34,0xbfe4ff)},()=>{shroom(k,-.03,0,0,.06,.17,0xff8fb0);shroom(k,.05,0,.03,.04,.11,0x8fd0ff);k.halo(0,.15,.05,.3,0xffb8d8)},()=>{candle(k,0,0,.02,.12);candle(k,.06,0,-.01,.08)}][j]());x+=.2;continue}const lean=(i%7===6)*.16;k.at(x+t/2,y,-.02,{rz:-lean},()=>{const c=ink[(i*3+j*2)%8];k.box(0,0,0,t,h,.22,satin(c),.006);for(const q of [.16,.8])k.box(0,h*q,.111,t*.98,.012,.003,G,.001);if(i%3===0)k.slab(0,h*.5,.111,'star',t*.6,t*.6,.004,G,.001)});x+=t+.006+lean*.16}});
  k.at(-.5,1.72,0,()=>{for(let i=0;i<4;i++)k.at(0,i*.05,0,{ry:.3*Math.sin(i*2)},()=>{k.box(0,0,0,.32-.02*i,.045,.24,satin(ink[(i*3+1)%8]),.008);k.box(.004,.006,.004,.31-.02*i,.033,.236,0xfff6e0,.002)})});k.at(.46,1.72,.02,()=>{k.lathe(0,0,0,[[0,0],[.1,0],[.09,.02],[.02,.04],[.02,.09],[0,.09]],G,16);k.ball(0,.21,0,.12,.12,.12,gloss(0x4fa8e0),18);k.at(0,.21,0,{rz:.4},()=>k.hoop(0,0,0,.145,.008,G,{s:30}));for(let i=0;i<6;i++){const a=i*2.4,u=.6-i*.22,q=Math.sqrt(1-u*u);k.ball(Math.sin(a)*q*.1,.21+u*.1,Math.cos(a)*q*.1,.045,.035,.045,satin(0x7fcf7a),7)}});
  // The crown, with fruit of light and a few blossoms.
  const c=p.a;k.crown(0,2.32,0,[[0,.12,0,.4],[-.56,.02,.04,.36,-.06],[.56,.02,.04,.36,-.08],[-1.0,-.12,.02,.28,-.02],[1.0,-.12,.02,.28,.02],[-.28,.24,.06,.3,.12],[.3,.24,.05,.3,.14],[0,-.04,.2,.28,.06],[-.72,-.1,.16,.24,.12],[.74,-.1,.16,.24,.1]],[c,'cloth'],12);
  for(let i=0;i<26;i++){const x=((i*11)%26/25-.5)*2.2,y=2.36+.3*Math.cos(x*1.2)+.1*Math.sin(i*3)-.1,z=.24+.08*Math.cos(i*2);i%3?k.bloom(x,y-.12,z+.06,.055,[0xffffff,0xffc2dc,0xfff0b0][i%3],0xffd45e,5,{rx:1.1}):k.leaf(x,y-.1,z,.2,.09,.4*Math.sin(i),.2,[leaf1,leaf3][i%2],.6)}
  [[-.78,.34],[-.3,.24],[.2,.3],[.7,.26],[1.02,.4],[-1.04,.3]].forEach(([x,l],i)=>k.move(x,2.16,.26,{axis:'z',sway:.08,rate:.9,phase:i},()=>{k.rod(0,-l,0,0,0,0,.004,G,{s:4});k.ball(0,-l-.05,0,.052,.062,.052,glow([0xffe49a,0xbff0ff,0xffd0ee][i%3]),10);k.cyl(0,-l+.0,0,.03,.016,G,{s:8});k.halo(0,-l-.05,0,.4,0xffe0a0)}));
  // A book that turns its own pages, and a ladder.
  k.move(.12,1.98,.36,{bob:.05,rate:1.1},()=>k.at(0,0,0,{rx:.5},()=>{for(const s of sides){k.at(0,0,0,{rz:s*.24},()=>{k.box(s*.12,-.012,0,.24,.014,.3,satin(0x9a6bff),.004);k.box(s*.115,.002,0,.22,.02,.28,[0xfff6e0,'soft'],.004)})}k.halo(0,.08,0,.42,0xe0c8ff);for(let i=0;i<3;i++)star(k,(i-1)*.12,.14+.05*(i%2),0,.03,0xffe08a,{look:'glow'})}));
  k.at(.62,0,.22,{rx:-.13},()=>{for(const s of sides)k.rod(s*.14,0,.12,s*.12,1.62,.12,.018,wl,{s:7});for(let i=0;i<6;i++)k.rod(-.135,.2+i*.25,.12,.135,.2+i*.25,.12,.015,wl,{s:6})});
  shroom(k,-1.0,.0,.3,.08,.2,0xff8fb0);shroom(k,-.86,0,.34,.05,.13,0xffc46a);k.halo(-.95,.2,.36,.4,0xffb0c8);k.halo(0,1.2,.3,1.1,0xffd9a0);k.stars(9,2,2.2,.4,0xfff4c4,.08)
 }],
 zjelly:[0x7f8cff,0,(k,p)=>{
  const R=.46;k.lathe(0,0,0,[[0,0],[.54,0],[.54,.06],[.49,.1],[.47,.34],[.52,.4],[.52,.44],[0,.44]],night,44);for(const [y,r] of [[.07,.54],[.42,.52],[2.17,.52],[2.34,.45]])ring(k,0,y,0,r,.017,G,52);k.lathe(0,2.14,0,[[0,0],[.52,0],[.52,.06],[.46,.12],[.44,.24],[.3,.32],[.1,.36],[0,.36]],night,44);star(k,0,2.56,0,.07,0xffe08a,{look:'glow'});
  around(10,.485,(x,z,a,i)=>k.at(x,.22,z,{ry:a},()=>i%2?k.slab(0,0,0,'star',.1,.1,.02,G,.004):jewel(k,0,0,0,.032,p.a,{rx:pi/2})));
  // The sea: dark below, bright above, with coral on the ground.
  [0x2a2f9a,0x3a4fc4,0x3f7fe0,0x55b0ee].forEach((c,i)=>k.weave((u,v)=>{const a=pi*.5+u*pi;return [Math.sin(a)*R*.94,.44+(i+v)*.425,Math.cos(a)*R*.94]},20,1,glow(shade(c,-.08)),true));k.cyl(0,.44,0,R*.95,.03,[0xe8d2f0,'soft'],{s:36});k.cyl(0,2.11,0,R*.94,.02,glow(0xdff6ff),{s:30});
  for(let i=0;i<7;i++){const a=i*2.4,r=.3-.03*(i%3),x=Math.sin(a)*r,z=Math.cos(a)*r,c=[0xff8fc4,0xffb36a,0xa98cff,0x6fe0d0][i%4];for(let j=0;j<4;j++){const t=(j-1.5)*.35;line(k,[[x,.46,z],[x+Math.sin(t)*.06,.56,z+.02*j],[x+Math.sin(t)*.12,.66+.05*(j%2),z+.03*Math.cos(j)]],.017,soft(shade(c,.1*j)),7,{end:.01});k.ball(x+Math.sin(t)*.12,.67+.05*(j%2),z+.03*Math.cos(j),.02,.02,.02,glow(shade(c,.45)),6)}}
  // Five jellyfish that breathe as they drift.
  [[0,1.62,.02,.19,p.a],[-.2,1.18,.12,.13,0xff8fd8],[.19,1.06,-.02,.14,0x6fe8ff],[.12,1.86,.16,.09,0xffc27a],[-.17,1.88,-.08,.1,0xb48cff]].forEach(([x,y,z,r,c],i)=>k.move(x,y,z,{ride:[.05,0,.03],spin:.035*(i%2?1:-1),bob:.13,beat:.55+.07*i,pulse:.07,rate:2.1+.2*i,phase:i*1.6},()=>{
   k.lathe(0,0,0,[[r*.98,-r*.12],[r*1.04,r*.06],[r*.92,r*.46],[r*.6,r*.8],[r*.2,r*.96],[0,r*.98]],glass(shade(c,.35)),20);k.lathe(0,0,0,[[r*.88,-r*.06],[r*.8,r*.4],[r*.5,r*.68],[0,r*.8]],soft(shade(c,.1)),18);k.ball(0,r*.36,0,r*.4,r*.26,r*.4,glow(shade(c,.5)),10);around(10,r*.98,(a,b)=>k.ball(a,-r*.1,b,r*.09,r*.09,r*.09,glow(shade(c,.55)),6));
   for(let j=0;j<8;j++){const a=j/8*tau,q=r*.8,l=r*(2.1+.7*(j%3));line(k,[[Math.sin(a)*q,-r*.05,Math.cos(a)*q],[Math.sin(a+.4)*q*.86,-l*.35,Math.cos(a+.4)*q*.86],[Math.sin(a-.2)*q*.9,-l*.7,Math.cos(a-.2)*q*.9],[Math.sin(a+.3)*q*.6,-l,Math.cos(a+.3)*q*.6]],r*.03,soft(shade(c,.4)),12,{s:4,end:r*.008})}
   for(let j=0;j<3;j++){const a=j/3*tau;k.tube([[Math.sin(a)*r*.2,0,Math.cos(a)*r*.2],[Math.sin(a+1)*r*.3,-r*.9,Math.cos(a+1)*r*.3],[Math.sin(a+2)*r*.16,-r*1.9,Math.cos(a+2)*r*.16]],r*.13,soft(shade(c,.6)),{steps:10,s:6,end:r*.03})}k.halo(0,r*.2,0,r*2.3,c)
  }));
  for(let i=0;i<9;i++){const a=i*2.4;k.move(Math.sin(a)*.32,.5,Math.cos(a)*.32,{rise:1.55,rate:.12+.02*(i%3),phase:i/9},()=>k.ball(0,0,0,.013+.005*(i%3),.013+.005*(i%3),.013,glow(0xe6f8ff),6))}
  k.lathe(0,.44,0,[[R,0],[R,1.7]],glass(0xcfe6ff),44);for(const a of [.7,.86])k.tube([[Math.sin(a)*R*1.005,.6,Math.cos(a)*R*1.005],[Math.sin(a)*R*1.005,1.95-(a-.7)*3,Math.cos(a)*R*1.005]],.008,soft(0xffffff),{steps:3,s:4});k.halo(0,1.3,0,1.1,p.a);k.halo(0,.6,.1,.6,0xff9fd8)
 }],
 zlive:[0xff9a5c,0,(k,p)=>{
  // A gilded frame, 2 m by 1.4 m, that holds a sea which never rests.
  const w=.86,h=.56,Y=.7;k.box(0,Y-h-.04,-.05,w*2+.08,h*2+.08,.04,night,.004);
  for(const s of sides){k.box(0,s>0?Y+h:Y-h-.11,0,w*2+.24,.11,.1,G,.03);k.box(s*(w+.06),Y-h-.05,0,.11,h*2+.1,.1,G,.03);k.box(0,s>0?Y+h-.012:Y-h-.004,.03,w*2,.016,.05,rose,.004);k.box(s*(w-.0),Y-h,.03,.016,h*2,.05,rose,.004)}
  for(const s of sides)for(const q of sides)k.at(s*(w+.06),Y+q*(h+.055),.05,()=>{k.slab(0,0,0,'flower',.24,.24,.04,G,.012);jewel(k,0,0,.045,.04,[0xff6f9f,0x6fc8ff][s*q>0?0:1],{rx:pi/2})});for(let i=0;i<9;i++)for(const q of sides)k.ball((i-4)*.19,Y+q*(h+.055),.052,.018,.018,.014,pearl(0xffffff),7);
  // Sky in bands, a low sun and clouds that wander.
  [0x5a6fd8,0x8f7fe0,0xd68ad4,0xff9fb4,0xffb98a,0xffd98f].forEach((c,i)=>k.box(0,Y+h-(i+1)*.125,-.012+i*.0005,w*2,.126,.004,glow(c),.0005));k.at(.3,Y-.05,-.004,{rx:pi/2},()=>{k.cyl(0,0,0,.2,.005,glow(0xfff0b4),{s:36,b:.001});k.cyl(0,-.002,0,.27,.004,glow(0xffd08a),{s:36,b:.001})});
  for(const [x,y,s,q] of [[-.45,.33,.3,0],[.05,.42,.22,2],[.52,.27,.26,4]])k.move(x,Y+y,.004,{ride:[.07,0,0],axis:'z',spin:.018,phase:q},()=>k.slab(0,0,0,'cloud',s,s*.62,.008,glow(0xfff0f0),.002));
  k.at(-.56,Y-.13,.002,()=>{k.slab(0,0,0,[[-.34,0],[-.2,.14],[-.1,.1],[.02,.24],[.12,.12],[.2,.16],[.32,0]],1,1,.008,glow(0x8a5fb0),.002);k.box(.02,.2,.004,.03,.13,.006,glow(0xfff4e6),.001);k.ball(.02,.35,.008,.02,.02,.008,glow(0xffe08a),8);k.halo(.02,.35,.05,.16,0xffe08a)});
  // Four rows of waves; each one circles a little behind the last.
  const sea=(y,z,c,n,amp,phase)=>k.move(0,Y+y,z,{ride:[.035,.0,0],axis:'z',spin:.11,phase},()=>{const W2=w+.045,f=(u,v)=>{const x=(u*2-1)*W2,t=amp*Math.abs(Math.sin(u*n*pi))**.8;return [x,v*(t+.09)-(1-v)*.16,0]};k.weave(f,n*8,2,glow(c));k.tube(Array.from({length:n*8+1},(_,i)=>{const u=i/(n*8);return [(u*2-1)*W2,.09+amp*Math.abs(Math.sin(u*n*pi))**.8,.004]}),.008,glow(shade(c,.6)),{steps:n*10,s:4})});
  k.box(0,Y-h,-.004,w*2,.42,.006,glow(0x2f7fc8),.001);sea(-.24,.006,0x5fb8e6,6,.05,0);sea(-.33,.011,0x3f9adf,5,.065,1.6);
  k.move(.16,Y-.2,.016,{axis:'z',sway:.07,rate:1.2,bob:.018,beat:1.5},()=>{k.slab(0,0,0,[[-.2,.06],[-.13,-.05],[.13,-.05],[.22,.08]],1,1,.014,glow(0x9a4f3a),.004);k.rod(0,.04,.008,0,.42,.008,.008,glow(0x6b3a2a),{s:5});both(k,(u,v)=>[.015+u*(1-v)*.17,.08+v*.32,.01+.02*Math.sin(u*pi)],6,6,glow(0xfff6ea));both(k,(u,v)=>[-.015-u*(1-v)*.12,.1+v*.26,.01+.02*Math.sin(u*pi)],6,6,glow(p.a));k.poly([[0,.42],[.09,.45],[0,.48]],.01,glow(0xff5f6a))});
  sea(-.42,.024,0x2f7fd0,4,.075,3.1);sea(-.5,.03,0x2566b8,5,.06,4.4);
  for(const [x,y,q] of [[-.2,.12,0],[-.06,.18,1.4],[.55,.08,2.6]])k.move(x,Y+y,.03,{ride:[.1,0,0],axis:'z',spin:.04,phase:q},()=>line(k,[[-.06,.02,0],[-.03,.035,0],[0,0,0],[.03,.035,0],[.06,.02,0]],.006,glow(0xffffff),10,{s:4}));
  k.halo(.3,Y-.02,.08,.5,0xffd9a0);k.halo(0,Y-.35,.1,.5,0x8fd8ff);k.stars(5,1.4,.4,.02,0xffffff,.05)
 }],
 zcrane:[0xffffff,0,(k,p)=>{
  // The crane of the village temple stands on its turtle and holds a pearl of light.
  k.lathe(0,0,0,[[0,0],[.44,0],[.44,.04],[.38,.07],[0,.07]],[0x3a2a4a,'gloss'],34,.8);k.at(0,0,0,{s:[1,1,.8]},()=>ring(k,0,.04,0,.44,.012,G,42));
  k.at(0,.07,0,()=>{const jade=gem(0x4fb99a);k.lathe(0,.05,0,[[.27,0],[.28,.03],[.22,.11],[.12,.16],[0,.175]],jade,22,1.2);k.at(0,0,0,{s:[1,1,1.2]},()=>ring(k,0,.075,0,.278,.012,G,30));for(let i=0;i<13;i++){const a=i*2.4,r=.062*Math.sqrt(i);k.ball(Math.sin(a)*r,.215-r*r*1.7,Math.cos(a)*r*1.2,.034,.016,.036,[i%2?0x7fdcb8:0xffd35c,'gem'],6)}
   k.tube([[0,.07,.28],[0,.1,.4],[0,.17,.45]],.055,jade,{steps:7,s:9,end:.05});k.ball(0,.18,.47,.062,.055,.075,jade,12);for(const s of sides){k.ball(s*.04,.2,.51,.012,.014,.01,K,7);k.at(s*.23,.03,.2,{ry:s*.6},()=>k.ball(0,0,0,.06,.035,.1,jade,9));k.at(s*.22,.03,-.22,{ry:s*2.5},()=>k.ball(0,0,0,.055,.03,.08,jade,9))}k.ball(0,.06,-.36,.025,.025,.06,jade,7)});
  // Legs of gold, a body of feathers, a long bow of a neck.
  for(const s of sides){k.rod(s*.055,.28,.01,s*.05,.66,-.02,.013,G,{s:7});k.ball(s*.052,.66,-.02,.021,.021,.021,G,8);k.rod(s*.05,.66,-.02,s*.06,.98,-.05,.015,G,{top:.03,s:8});for(const a of [-.5,0,.5])k.rod(s*.055,.285,.01,s*.055+Math.sin(a)*.08,.262,.01+Math.cos(a)*.08,.009,G,{s:5})}
  k.at(0,1.1,-.06,{rx:.34},()=>{k.ball(0,0,0,.15,.15,.27,pearl(p.a),18);for(const s of sides)for(let j=0;j<3;j++)for(let i=0;i<5;i++)k.at(s*(.13-.012*j),.07-.06*j+.0*i,.12-.075*i,{ry:s*(pi/2+.25),rx:0},()=>k.at(0,0,0,{rz:s*(1.75+.06*i)},()=>both(k,(u,v)=>[(u-.5)*.1*Math.sin(pi*Math.min(1,.2+v*.76)),v*(.24+.03*i),.02*Math.sin(v*pi)+.01*j],3,5,j===2&&i>1?[0x2c2a4a,'satin']:[j?0xffffff:shade(p.a,-.05),'pearl'])));for(let i=0;i<7;i++){const a=(i-3)*.17;k.tube([[a*.2,.0,-.22],[a*.5,-.02,-.38],[a*.8,-.12-.02*Math.abs(i-3),-.5]],.03,[i%2?0x2c2a4a:0x45426e,'satin'],{steps:7,s:6,end:.008})}});
  k.tube([[0,1.16,.12],[0,1.36,.25],[0,1.56,.17],[0,1.76,.1],[0,1.9,.2]],.075,pearl(p.a),{steps:26,s:11,end:.04});k.tube([[0,1.62,.135],[0,1.76,.098],[0,1.88,.18]],.047,[0x2c2a4a,'satin'],{steps:12,s:9,end:.036});k.ball(0,1.9,.23,.052,.05,.07,pearl(p.a),12);k.ball(0,1.94,.225,.032,.02,.045,soft(0xff4f5c),9);for(const s of sides){k.ball(s*.045,1.91,.26,.009,.011,.009,K,7)}k.at(0,1.89,.28,{rx:1.72},()=>k.lathe(0,0,0,[[.022,0],[.014,.1],[0,.22]],G,9));
  // The lamp swings from its beak.
  k.move(0,1.85,.47,{axis:'x',sway:.07,rate:1},()=>{k.rod(0,-.16,0,0,0,0,.004,G,{s:4});k.lathe(0,-.2,0,[[.05,0],[.03,.03],[0,.05]],G,12);k.ball(0,-.3,0,.1,.11,.1,glow(0xffe2a0),18);for(let i=0;i<5;i++){const a=i/5*tau;petal(k,a,.05,.13,.12,1.1,[0xffb3cf,'soft'],{y:-.42,curl:.1})}k.ball(0,-.43,0,.03,.03,.03,G,8);k.rod(0,-.56,0,0,-.44,0,.01,satin(0xe8455f),{s:5});k.halo(0,-.3,0,.85,0xffd48a)});
  for(let i=0;i<5;i++)lily(k,Math.sin(i*2.4+.6)*.33,.075,Math.cos(i*2.4+.6)*.24,.07,[0xffb3cf,0xffffff][i%2],{look:'soft'});k.halo(0,1.1,.1,.5,0xfff0d8);k.stars(6,.7,1.7,.6,0xffffff,.07)
 }],
 zlotustub:[0xffa6c9,0,(k,p)=>{
  // Three rows of petals round a bowl of pearl.
  k.lathe(0,0,0,[[0,0],[.62,0],[.62,.05],[.5,.09],[.54,.16],[0,.16]],G,40);
  for(const [n,r1,r2,h,wide,q,y,turn] of [[11,.56,1.0,.42,.92,-.06,.06,0],[11,.6,.92,.56,.86,.14,.1,.285],[10,.62,.82,.64,.84,.34,.13,.1]])for(let i=0;i<n;i++)petal(k,turn+i/n*tau,r1,r2,h,wide,[shade(p.a,q),i%2?'gem':'lumen'],{y,curl:.1,nu:6,nv:7,tip:.6,inner:[shade(p.a,q+.12),'satin']});
  k.lathe(0,.12,0,[[.3,0],[.64,.12],[.74,.32],[.755,.48],[.72,.5],[.69,.46],[.66,.3],[.52,.12],[0,.08]],pearl(0xffffff),44);ring(k,0,.61,0,.735,.02,G,56);
  k.cyl(0,.5,0,.69,.02,[0x8fdcf4,'wet'],{s:44,b:.002});k.cyl(0,.522,0,.69,.006,glass(0xd9f6ff),{s:40,b:.001});for(let i=0;i<34;i++){const a=i*2.4,r=.62*Math.sqrt((i+6)/40);if(Math.cos(a)>-.35)continue;k.ball(Math.sin(a)*r,.545+.02*(i%3),Math.cos(a)*r,.075+.025*(i%3),.06,.075+.025*(i%3),[0xffffff,'soft'],9)}
  for(let i=0;i<8;i++){const a=i*2.4+.5,r=.3+.06*(i%4);k.at(Math.sin(a)*r,.57,Math.cos(a)*r,{ry:a,rx:.15},()=>k.ball(0,0,0,.045,.008,.06,satin([0xff6fa4,0xffa8c8][i%2]),8))}
  // A golden swan pours the water, and a lamp of lotus floats beside a duck.
  k.at(0,.58,-.74,()=>{k.lathe(0,-.04,0,[[0,0],[.12,0],[.1,.05],[.05,.08],[0,.08]],G,18);neck(k,0,0,-.02,.5,G);for(const s of sides)k.at(s*.03,.08,-.02,{ry:s*.5},()=>wing(k,s,.3,[G,rose,G],6))});k.tube([[0,1.02,-.57],[0,.96,-.5],[0,.54,-.46]],.016,glass(0xdff6ff),{steps:9,s:7,end:.022});for(let i=0;i<4;i++)k.move(0,1.0,-.48,{rise:-.44,rate:1,phase:i/4},()=>k.ball(0,0,0,.013,.03,.013,foam,5));
  k.move(.4,.545,.12,{bob:.012,rate:1.2},()=>{lily(k,0,0,0,.12,0xffe3a8,{look:'soft'});k.halo(0,.08,0,.34,0xffd98a)});k.move(-.42,.55,.18,{bob:.012,rate:1.4,phase:2},()=>{k.ball(0,.03,0,.06,.045,.08,gloss(0xffd23c),10);k.ball(0,.1,.05,.042,.042,.042,gloss(0xffd23c),9);k.ball(0,.095,.098,.018,.009,.02,gloss(0xff8a3c),7);for(const s of sides)k.ball(s*.022,.112,.08,.006,.007,.006,K,5)});
  for(let i=0;i<7;i++)k.move(Math.sin(i*2.4)*.42,.6,Math.cos(i*2.4)*.42,{rise:.7,rate:.16+.02*(i%3),phase:i/7},()=>k.ball(0,0,0,.034,.034,.034,glass(i%2?0xffe0f2:0xd8ecff),10));k.halo(0,.95,0,.8,0xffc2dc);k.stars(7,1.6,.9,1.6,0xffffff,.07)
 }]
 }
}
