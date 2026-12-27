// The shelf "Nhạc cụ" of Tổ Ấm: instruments to play a song on. They use the
// brushes of nest-models.js and nest-cuts.js. The keys, the strings or the bars
// face the front, where the player sits or stands (nest-chores.js says where).
export function instruments({pi,tau,sides,shade,around,glow,glass,gloss,cloth,wood,metal,G,S,K,W,leaf1,leaf2,
 pearl,soft,ice,satin,rose,white,stones,star,bloomRose,smallRose,swan,smooth,bow,koi,drop,jewel}){
 // A grand piano seen from above: straight on the bass side, a waist on the other.
 const side=smooth([[.76,.5],[.76,.24],[.7,-.03],[.5,-.3],[.3,-.58],[.08,-.86],[-.24,-.99],[-.56,-.94],[-.76,-.74]],6).slice(6,43),plan=[[-.76,.62],[.76,.62],...side,[-.76,-.74]].map(([x,z])=>[x,-z]);
 const inner=(a,b=a)=>plan.map(([x,y])=>[x*a,y*b]);
 // A flat plate with that outline: y is its top.
 const plate=(k,y,t,c,list=plan,b)=>k.at(0,y,0,{rx:-pi/2},()=>k.slab(0,0,-t,list,1,1,t,c,b));
 // Fifty-two white keys would be hairs from afar. Four octaves read as a piano.
 function ivories(k,y,z,w,{white:c=0xfffdf6,black=K,d=.2,n=28}={}){
  const s=w/n;for(let i=0;i<n;i++)k.box(-w/2+(i+.5)*s,y,z,s*.93,.026,d,typeof c==='function'?c(i):[c,'gloss'],.004);
  for(let i=0;i<n-1;i++)if(![2,6].includes(i%7))k.box(-w/2+(i+1)*s,y+.022,z-d*.2,s*.56,.022,d*.6,typeof black==='function'?black(i):[black,'gloss'],.004)
 }
 const strings=(k,y,c=S)=>{for(let i=0;i<18;i++){const x=-.66+i*.073,far=x<-.2?-.86:x<.1?-.8+.4*(x+.2):-.7+1.35*(x-.08);k.rod(x,y,.5,x-.02,y,Math.min(.2,far),.0025,c,{s:4})}};
 // The harp of gold inside: a rim, three braces and round holes.
 const frame=(k,y,c=G)=>{plate(k,y,.012,c,inner(.93,.9),.002);for(const [x1,z1,x2,z2] of [[-.5,.5,-.46,-.78],[-.06,.5,-.12,-.8],[.36,.5,.14,-.52]])k.rod(x1,y+.012,z1,x2,y+.012,z2,.013,shade(0xd9a53c,.1),{s:6})};
 // The open lid turns on the long side.
 const lid=(k,c,under,trim)=>k.at(-.77,.975,0,{rz:.66},()=>k.at(.77,0,0,()=>{plate(k,.035,.03,c,plan,.008);plate(k,.004,.006,under,inner(.95,.95),.001);if(trim)k.tube(inner(.9,.9).map(([x,y])=>[x,.04,-y]),.007,trim,{steps:70,s:5})}));
 const prop=(k,c)=>k.rod(.56,.93,.12,.3,1.66,.06,.011,c,{s:8});
 const lyre=(k,c)=>{for(const s of sides)k.tube([[s*.05,.7,.42],[s*.13,.5,.42],[s*.05,.26,.42],[s*.09,.1,.42]],.014,c,{steps:10,s:6});k.box(0,.07,.42,.24,.035,.09,c,.01);for(let i=-1;i<2;i++)k.box(i*.06,.06,.5,.028,.014,.1,metal(0xe8bf5a),.004)};
 const legsAt=[[-.6,.44],[.6,.44],[-.28,-.7]];
 // The case, its key bed with two cheeks, and the desk for the notes.
 function grand(k,{body,trim,legs,keys={},rest=body,under=body,inside=G,wire=S,foot}){
  plate(k,.96,.27,body);if(trim)for(const y of [.71,.945])k.tube(plan.map(([x,z])=>[x*1.006,y,-z*1.006]),.009,trim,{steps:80,s:5});
  frame(k,.966,inside);strings(k,.985,wire);
  k.box(0,.67,.74,1.52,.07,.34,body,.02);for(const s of sides){k.box(s*.72,.74,.74,.09,.1,.33,body,.024);k.box(s*.72,.665,.915,.1,.17,.02,trim||body,.008)}
  k.box(0,.735,.605,1.36,.2,.035,body,.01);ivories(k,.742,.79,1.32,{d:.21,...keys});k.box(0,.75,.69,1.32,.014,.012,cloth(0xc23a4b),.002);
  k.at(0,.985,.4,{rx:-.32},()=>{k.box(0,0,0,.74,.27,.018,rest,.008);k.box(0,0,.03,.74,.022,.05,rest,.006);for(const s of sides){k.box(s*.125,.022,.018,.23,.21,.006,W,.002);for(let i=0;i<5;i++){k.box(s*.125,.052+i*.034,.0225,.19,.003,.002,K,0);for(let j=0;j<4;j++)k.ball(s*.125-.075+j*.05,.056+i*.034+((i*3+j*5)%4)*.006,.024,.006,.005,.003,K,5)}}});
  if(legs)for(const [x,z] of legsAt)legs(x,z);lid(k,body,under,foot);prop(k,trim||body)
 }
 // Legs that curl outwards at the foot.
 const cabriole=(k,c,trim)=>(x,z)=>{const s=x>0?1:-1,q=z>0?1:-1;k.tube([[x,.72,z],[x+s*.05,.56,z+q*.04],[x+s*.02,.34,z+q*.01],[x-s*.02,.16,z-q*.01],[x+s*.03,.05,z+q*.03]],.075,c,{steps:16,s:10,end:.03});k.ball(x+s*.035,.035,z+q*.035,.05,.035,.05,trim,10);k.ball(x+s*.04,.62,z+q*.04,.05,.06,.05,trim,9);k.hoop(x,.7,z,.085,.012,trim,{lie:true,s:16})};
 // A branch of candles for the front corner of the case.
 const candelabra=(k,x,y,z)=>k.at(x,y,z,()=>{k.lathe(0,0,0,[[0,0],[.06,0],[.05,.015],[.014,.03],[.012,.17],[.02,.19],[0,.2]],G,12);for(const s of [-1,0,1]){if(s)k.tube([[0,.12,0],[s*.05,.1,0],[s*.085,.15,0]],.007,G,{steps:8,s:6});const h=s?.15:.2;k.lathe(s*.085,h,0,[[0,0],[.022,.004],[.02,.014]],G,10);k.cyl(s*.085,h+.01,0,.01,.07,0xfffaf0,{s:8});k.lathe(s*.085,h+.08,0,[[0,0],[.009,.01],[.007,.024],[0,.044]],glow(0xffc45a),7);k.halo(s*.085,h+.1,0,.09,0xffcf7a)}});
 const garland=(k,points,n,c)=>{k.tube(points,.012,leaf1,{steps:n*2,s:5});const at=t=>{const i=Math.min(points.length-2,Math.floor(t*(points.length-1))),u=t*(points.length-1)-i;return [0,1,2].map(j=>points[i][j]+(points[i+1][j]-points[i][j])*u)};for(let i=0;i<n;i++){const [x,y,z]=at((i+.5)/n),q=.034+.016*((i*7)%3)/2;smallRose(k,x,y+.01,z+.02,q,c[i%c.length],{ry:i*2,rx:.5+.3*Math.sin(i)});for(const s of sides)k.leaf(x,y,z,.08,.036,i*1.7+s*1.4,.5,i%2?leaf1:leaf2,.6)}};
 return {
 // Ivory and gold, with a crest over the notes.
 mroyal:[0xfff4e2,0,(k,p)=>{
  const body=pearl(p.a);grand(k,{body,trim:G,rest:G,under:satin(shade(p.a,-.1)),legs:cabriole(k,body,G),foot:G});lyre(k,G);
  // Scrolls of gold along the front and the waist.
  const scroll=(x,y,z,s,ry)=>k.at(x,y,z,{ry,s:[s,Math.abs(s),1]},()=>{k.tube([[0,0,0],[.09,.05,0],[.17,.01,0],[.15,-.045,0],[.1,-.03,0],[.115,0,0]],.009,G,{steps:18,s:5,end:.004});k.ball(.115,0,0,.013,.013,.009,G,7)});
  for(const s of sides){scroll(s*.06,.705,.918,s*1.25,0);scroll(s*.34,.705,.918,s*.95,0)}k.ball(0,.705,.918,.04,.045,.02,G,12);jewel(k,0,.705,.93,.024,0xe0305a,{rx:pi/2});
  k.at(0,1.26,.31,{rx:-.32},()=>{k.lathe(0,0,0,[[.09,0],[.1,.05],[.06,.07]],G,14,.3);for(let i=-2;i<3;i++){k.rod(i*.036,.05,0,i*.05,.13-.012*Math.abs(i),0,.009,G,{top:.004,s:6});k.ball(i*.05,.138-.012*Math.abs(i),0,.012,.012,.012,[i%2?0xe0305a:0xffffff,'gem'],7)}});
  candelabra(k,-.6,.965,.5);k.halo(0,1.2,0,.9,0xffe9b8);k.stars(6,1.3,.8,1.3,0xfff1c0,.09)}],
 // Roses climb the legs and hang from the lid.
 mrose:[0xffb6cf,0,(k,p)=>{
  const body=pearl(p.a),roses=[0xff5f8f,0xffd9e6,0xff8fb1,0xfff3ea];grand(k,{body,trim:rose,rest:white,under:satin(0xfff0f5),inside:rose,keys:{black:0x9a3f63},foot:0});lyre(k,rose);
  for(const [x,z] of legsAt){k.lathe(x,.02,z,[[0,0],[.05,0],[.036,.05],[.045,.3],[.075,.56],[.09,.68]],body,14);k.ball(x,.03,z,.045,.03,.045,rose,9);const vine=Array.from({length:12},(_,i)=>{const t=i/11,a=t*tau*1.7,q=.05+.045*t;return [x+Math.sin(a)*q,.06+t*.6,z+Math.cos(a)*q]});garland(k,vine,7,roses)}
  garland(k,Array.from({length:9},(_,i)=>{const t=i/8;return [-.7+1.4*t,.72-.09*Math.sin(t*pi*3)**2,.925]}),15,roses);
  // The rim of the open lid.
  k.at(-.77,.975,0,{rz:.66},()=>garland(k,[[1.5,.06,.6],[1.52,.06,.28],[1.46,.06,0],[1.25,.06,-.32],[1.05,.06,-.6],[.8,.06,-.86]],14,roses));
  bloomRose(k,-.6,.98,.48,.13,0xff6c98);bloomRose(k,-.44,.975,.53,.09,0xfff0f4);bloomRose(k,-.68,.975,.34,.08,0xffa9c4);for(let i=0;i<5;i++)k.leaf(-.6,.985,.46,.2,.08,i*1.3,.25,i%2?leaf1:leaf2,.5);bow(k,.58,.99,.5,.8,satin(0xffffff));
  for(let i=0;i<12;i++)k.ball(-.9+((i*37)%19)/10,.006,.75+((i*23)%7)/20,.028,.004,.02,satin(roses[i%4]),6);
  k.halo(0,1.1,0,.8,0xffd0e2);k.stars(5,1.3,.9,1.2,0xffffff,.08)}],
 // The night sky in lacquer: a galaxy under the lid and a planet above it.
 mgalaxy:[0x231a5c,0,(k,p)=>{
  const body=gloss(p.a),light=glow(0x9fd8ff),dust=[0xff8ad8,0x8fd3ff,0xffe39a,0xb79dff,0xffffff];
  grand(k,{body,trim:glow(0x8f7bff),rest:glass(0xbfe0ff),under:glow(0x33218a),inside:[0x7a5cff,'metal'],wire:light,keys:{white:i=>[i%7===0?0xcfe6ff:0xf3f0ff,'soft'],black:0x3b1f8a}});
  for(const [x,z] of legsAt){k.lathe(x,0,z,[[0,0],[.075,0],[.08,.02],[.03,.05],[.026,.3],[.06,.36],[.026,.42],[.05,.6],[.09,.7]],[0x5a46c8,'metal'],16);k.hoop(x,.36,z,.075,.008,light,{lie:true,s:16});k.halo(x,.36,z,.16,0x8fd3ff)}
  // Stars scattered over the case, and a spiral inside the lid.
  for(let i=0;i<44;i++){const t=i/44,j=Math.floor(t*side.length),[x,z]=side[j],r=.004+.006*((i*7)%5)/4;k.ball(x*1.004,.74+((i*13)%17)/85,z*1.004,r,r,r,glow(dust[i%5]),5)}
  for(let i=0;i<22;i++)k.ball(-.7+((i*29)%50)/35,.69+((i*17)%5)/90,.915,.005,.005,.004,glow(dust[i%5]),5);
  k.at(-.77,.975,0,{rz:.66},()=>k.at(.77,-.006,-.1,()=>{for(let i=0;i<80;i++){const arm=i%3,t=.06+.94*((i*37)%80)/80,a=arm*tau/3+t*4.6,q=t*.58+.03*Math.sin(i*5),r=.005+.011*(1-t);k.ball(Math.sin(a)*q,-.004,Math.cos(a)*q*1.1,r,.004,r,glow(dust[(i+arm)%5]),5)}k.ball(0,-.004,0,.07,.012,.07,glow(0xfff3d0),14);k.halo(0,-.03,0,.4,0xc9b0ff)}));
  k.move(.1,1.62,-.1,{bob:.035,rate:1.1},()=>{k.ball(0,0,0,.15,.15,.15,[0xff9fd2,'pearl'],22);for(const [y,r,c] of [[.05,.146,0xffd1a8],[-.03,.151,0xc58bff],[-.085,.127,0xffb4e2]])k.hoop(0,y,0,r-.006,.012,[c,'pearl'],{lie:true,s:28});k.at(0,0,0,{rx:.42,rz:.2},()=>{k.hoop(0,0,0,.24,.016,glow(0xffe39a),{lie:true,s:36});k.hoop(0,0,0,.285,.008,light,{lie:true,s:36})});k.halo(0,0,0,.42,0xffb8ea)});
  k.move(.1,1.62,-.1,{spin:.12},()=>{for(const [a,q,r,c] of [[0,.42,.032,0x8fe6ff],[2.4,.5,.024,0xffe39a],[4.2,.38,.02,0xb8ffd9]]){k.ball(Math.sin(a)*q,.06*Math.sin(a*2),Math.cos(a)*q,r,r,r,[c,'soft'],12);k.halo(Math.sin(a)*q,.06*Math.sin(a*2),Math.cos(a)*q,r*3.4,c)}});
  k.halo(0,.6,.1,1.1,0x7f6bff);k.stars(16,1.7,1.7,1.6,0xffffff,.1)}],
 // Its case is a tank: sand, corals and fish swim under the strings.
 maqua:[0x3cc0ee,0,(k,p)=>{
  const trim=[0xe9f6ff,'metal'],coral=(x,z,h,c,n=5)=>{for(let i=0;i<n;i++){const a=i/n*tau+x*4,l=h*(.6+.4*Math.abs(Math.sin(i*2+z*5))),dx=Math.sin(a)*l*.45,dz=Math.cos(a)*l*.45;k.tube([[x,.56,z],[x+dx*.5,.56+l*.55,z+dz*.5],[x+dx,.56+l,z+dz]],.017,c,{steps:6,end:.009,s:6});k.ball(x+dx,.56+l,z+dz,.014,.014,.014,c,6)}};
  plate(k,.56,.06,[0xf4e3bd,'pearl'],inner(.985));plate(k,.565,.02,[0x2f9fd0,'pearl'],inner(.95));k.ball(-.2,.56,-.2,.4,.035,.42,0xf3dcaa,22);k.ball(.3,.56,.25,.34,.03,.24,0xf3dcaa,18);plate(k,.94,.38,glass(p.a),plan,.012);
  for(const y of [.5,.565,.945])k.tube([...plan,plan[0]].map(([x,z])=>[x*1.005,y,-z*1.005]),.013,trim,{steps:84,s:6});
  coral(-.55,-.55,.24,gloss(0xff7f9a));coral(.4,.1,.22,gloss(0xffb15c));coral(-.25,-.72,.19,gloss(0xb18cff));coral(.02,-.35,.15,gloss(0xff94c8),4);coral(-.62,.25,.18,gloss(0x5fdcc0));
  for(let i=0;i<9;i++){const x=-.4+((i*31)%11)/14,z=-.6+((i*17)%13)/14;k.tube([[x,.56,z],[x+.02,.68,z+.01],[x-.02,.8,z],[x+.015,.86+.02*(i%3),z]],.009,i%2?leaf1:0x4fc79a,{steps:7,end:.003,s:5})}
  k.at(.12,.575,.3,{ry:.6},()=>{k.lathe(0,0,0,[[0,0],[.07,.01],[.085,.04],[.05,.05]],white,12);k.ball(0,.05,0,.026,.026,.026,white,10)});for(let i=0;i<10;i++)k.ball(-.55+((i*37)%23)/20,.568,-.5+((i*29)%19)/20,.02,.012,.016,[[0xff9fb0,0x9fc6ff,0xffe0a0][i%3],'pearl'],6);
  // Fish that swim in rings inside the glass.
  for(const [x,y,z,q,c,c2,spin,s] of [[-.22,.72,-.2,.3,0xff7a3c,0xffffff,.09,1],[-.25,.8,-.15,.2,0xffd34d,0xfff3c0,-.12,.8],[-.3,.66,.1,.26,0x5a8cff,0xdff0ff,.1,.8],[.18,.76,.2,.18,0xff6fa8,0xffffff,-.14,.75],[-.15,.86,-.45,.22,0x9a6cff,0xf0e0ff,.11,.7]])k.move(x,y,z,{spin},()=>{for(const o of [0,pi])koi(k,Math.sin(o)*q,0,Math.cos(o)*q,s*1.15,c,c2,{ry:o+(spin>0?pi/2:-pi/2)})});
  for(const [x,z,f] of [[-.5,-.3,0],[.3,.3,2],[-.05,-.6,4]])k.move(x,.75,z,{bob:.12,rate:.9,phase:f},()=>{for(let i=0;i<4;i++)k.ball(.02*Math.sin(i*4),i*.05-.08,.02*Math.cos(i*3),.011-.0015*i,.011-.0015*i,.011-.0015*i,ice(0xffffff),7)});
  for(const [x1,z1,x2,z2] of [[-.5,.55,-.46,-.88],[-.06,.55,-.12,-.9],[.36,.55,.14,-.62]])k.rod(x1,.965,z1,x2,.965,z2,.012,G,{s:6});strings(k,.98);
  k.box(0,.67,.74,1.52,.07,.34,pearl(0xe6fbff),.02);for(const s of sides)k.box(s*.72,.74,.74,.09,.1,.33,pearl(0xe6fbff),.024);k.box(0,.735,.605,1.36,.2,.035,pearl(0xe6fbff),.01);ivories(k,.742,.79,1.32,{d:.21,black:0x1f6f92});
  k.at(0,.985,.4,{rx:-.32},()=>{k.at(0,.12,0,{s:1},()=>{for(let i=-4;i<5;i++){const a=i*.27;k.at(0,-.12,0,{rz:-a},()=>k.ball(0,.15,0,.034,.15,.014,pearl(i%2?0xffd9e6:0xfff3f7),10))}});k.box(0,0,.02,.56,.022,.05,trim,.006)});
  for(const [x,z] of legsAt)k.at(x,0,z,()=>{for(let i=0;i<7;i++)k.ball(.018*Math.sin(i*2.2),.04+i*.075,.018*Math.cos(i*2.2),.062-.003*i,.05,.062-.003*i,pearl(i%2?0xffe3d6:0xfff6ee),12);k.cyl(0,.5,0,.09,.02,trim,{s:14})});
  k.at(-.77,.975,0,{rz:.66},()=>k.at(.77,0,0,()=>{plate(k,.03,.022,glass(0xc6f4ff),plan,.006);k.tube([...plan,plan[0]].map(([x,y])=>[x,.02,-y]),.014,trim,{steps:84,s:6})}));prop(k,trim);
  k.halo(-.1,.74,-.1,.8,0x8feaff);k.stars(6,1.2,.6,1.2,0xffffff,.07)}],
 // A stage keyboard: rainbow light under the keys and two speakers.
 mneon:[0x2b2540,0,(k,p)=>{
  const body=gloss(p.a),rainbow=[0xff4f8b,0xff9a3d,0xffe04f,0x4fe08a,0x3fc6ff,0x8a6bff,0xff5fd0];
  k.box(0,.68,0,1.5,.11,.44,body,.03);k.box(0,.785,-.12,1.44,.035,.17,shade(p.a,-.2),.012);ivories(k,.788,.085,1.36,{d:.2,n:28,black:0x1b1630});
  for(let i=0;i<14;i++)k.box(-.69+i*.106,.7,.222,.098,.022,.012,glow(rainbow[i%7]),.004);for(let i=0;i<14;i++)k.box(-.69+i*.106,.7,-.222,.098,.022,.012,glow(rainbow[6-i%7]),.004);
  k.at(0,.822,-.12,()=>{k.box(0,0,0,.34,.006,.11,glow(0x51e6ff),.002);for(let i=0;i<11;i++){const h=.012+.05*Math.abs(Math.sin(i*1.7));k.box(-.13+i*.026,.007,.045-h/2,.016,.003,h,0x14304a,0)}for(const s of sides)for(let i=0;i<4;i++){k.cyl(s*(.26+i*.1),0,.03,.024,.022,metal(0xd8dee8),{s:14});k.ball(s*(.26+i*.1),.026,.045,.006,.004,.006,glow(rainbow[i+(s>0?3:0)]),6);k.box(s*(.26+i*.1),0,-.035,.06,.012,.035,glow(rainbow[(i*2+(s>0?1:4))%7]),.004)}});
  for(const s of sides){k.rod(s*.52,.03,.3,-s*.52,.67,-.0,.022,S,{s:10});k.rod(s*.6,.02,-.3,s*.6,.02,.32,.022,S,{s:10});for(const z of [-.3,.32])k.ball(s*.6,.02,z,.03,.024,.03,K,8)}k.ball(0,.36,.15,.04,.04,.035,S,10);
  // The speakers glow in step with each other.
  for(const s of sides)k.at(s*.95,0,-.1,{ry:-s*.25},()=>{k.box(0,0,0,.3,.86,.3,body,.03);for(const [y,r] of [[.28,.115],[.6,.085]]){k.hoop(0,y,.152,r,.012,glow(s>0?0xff5fd0:0x3fc6ff),{s:26});k.at(0,y,.15,{rx:pi/2},()=>k.lathe(0,0,0,[[r*.94,0],[r*.35,-.03],[r*.3,.005],[0,.012]],K,20));k.halo(0,y,.2,r*2.1,s>0?0xff7fd8:0x6fd6ff)}k.box(0,.78,.152,.16,.02,.006,glow(0xffe04f),.002)});
  k.move(0,1.2,-.1,{bob:.04,rate:1.6},()=>{k.at(-.18,0,0,{rz:.1},()=>{k.ball(0,0,0,.055,.04,.02,glow(0xff5fd0),12);k.rod(.05,0,0,.05,.22,0,.009,glow(0xff5fd0),{s:6});k.tube([[.05,.22,0],[.11,.18,0],[.1,.1,0]],.012,glow(0xff5fd0),{steps:7,s:6})});k.at(.2,.05,0,{rz:-.1},()=>{for(const s of sides){k.ball(s*.06,0,0,.045,.034,.018,glow(0x51e6ff),12);k.rod(s*.06+.04,0,0,s*.06+.04,.18,0,.008,glow(0x51e6ff),{s:6})}k.at(.04,.17,0,{rz:0},()=>k.box(0,0,0,.13,.03,.014,glow(0x51e6ff),.004))});k.halo(-.16,.08,0,.2,0xff8fe0);k.halo(.2,.12,0,.2,0x8ff0ff)})}],
 // Đàn tranh: sixteen strings over a curved board of paulownia.
 mtranh:[0xc98a4e,0x5a2f22,(k,p)=>{
  const long=1.72,x=t=>-long/2+t*long,wide=t=>.17-.05*t,rise=t=>.035*Math.sin(t*pi)+.02;
  k.at(0,.6,0,()=>{
   k.weave((u,v)=>{const t=u,s=v*2-1,w=wide(t);return [x(t),.055+rise(t)+.05*(1-s*s),-s*w]},26,8,wood(shade(p.a,.12)),true);
   k.weave((u,v)=>{const t=u,s=v*2-1,w=wide(t);return [x(t),.055+rise(t)+.05*(1-s*s),s*w]},26,8,wood(shade(p.a,.12)),true);
   for(const s of sides)k.weave((u,v)=>[x(u),v*(.055+rise(u)),s*wide(u)],26,3,gloss(p.w),s>0);
   k.weave((u,v)=>[x(u),.002,(v*2-1)*wide(u)],20,2,wood(p.wd),false);
   for(const [t,q] of [[0,1],[1,-1]]){k.box(x(t)+q*.012,0,0,.03,.09+rise(t),wide(t)*2.02,gloss(p.w),.008)}
   // Mother-of-pearl flowers on the side that faces the player.
   for(let i=0;i<7;i++){const t=.08+i*.14,z=wide(t)+.004;k.at(x(t),.045,z,()=>{for(let j=0;j<5;j++){const a=j/5*tau;k.ball(Math.sin(a)*.015,Math.cos(a)*.015,0,.01,.01,.002,pearl([0xffe0f0,0xd8fff0,0xe6e0ff][j%3]),6)}k.ball(0,0,.002,.006,.006,.002,G,6)});if(i<6)k.tube([[x(t)+.035,.035,z],[x(t)+.12,.065,z-.003],[x(t)+.2,.04,z-.006]],.003,pearl(0xd8fff0),{steps:7,s:4})}
   k.box(x(.07),.12,0,.02,.022,.3,gloss(0xfff3dc),.005);
   for(let i=0;i<16;i++){const s=i/15*2-1,z=t=>-s*wide(t)*.82,top=t=>.055+rise(t)+.05*(1-s*s*.67),b=.2+.46*(i/15)+.02*Math.sin(i);k.rod(x(.07),.143,z(.07),x(b),top(b)+.055,z(b),.0022,[0xffe9b0,'metal'],{s:4});k.rod(x(b),top(b)+.055,z(b),x(.93),top(.93)+.012,z(.93),.0022,[0xffe9b0,'metal'],{s:4});for(const q of sides)k.rod(x(b)+q*.016,top(b),z(b),x(b),top(b)+.056,z(b),.0045,gloss(0xfffaf0),{s:5});k.rod(x(.93),top(.93)-.01,z(.93),x(.93)+(i%2)*.03,top(.93)+.04,z(.93),.007,gloss(p.w),{s:6});k.ball(x(.93)+(i%2)*.03,top(.93)+.045,z(.93),.009,.009,.009,pearl(0xfff0e0),6)}
   for(const s of sides){k.tube([[x(0)-.01,.05,s*.05],[x(0)-.05,-.02,s*.055],[x(0)-.04,-.16,s*.05]],.006,cloth(0xd8344a),{steps:8,s:5});k.lathe(x(0)-.04,-.3,s*.05,[[.02,0],[.014,.08],[.018,.13],[0,.15]],cloth(0xd8344a),9)}
  });
  for(const q of [-.58,.56])k.at(q,0,0,()=>{for(const s of sides){k.tube([[0,.6,s*.12],[0,.42,s*.2],[0,.2,s*.13],[0,.03,s*.22]],.022,gloss(p.w),{steps:12,s:8});k.ball(0,.02,s*.225,.035,.02,.035,gloss(p.wd),8)}k.box(0,.28,0,.035,.035,.3,gloss(p.w),.008);k.box(0,.565,0,.07,.035,.38,gloss(p.w),.01);k.ball(0,.3,0,.03,.03,.05,G,8)});
  k.halo(0,.8,0,.5,0xffe6b8)}],
 // A harp whose pillar is the neck of a swan.
 mswan:[0xffffff,0,(k,p)=>{
  const body=pearl(p.a);
  k.at(.1,0,0,()=>{
   k.lathe(0,0,0,[[0,0],[.38,0],[.4,.04],[.33,.09],[0,.11]],G,28,.72);for(let i=0;i<9;i++){const a=i/9*tau;k.ball(Math.sin(a)*.37,.06,Math.cos(a)*.27,.024,.024,.024,white,8)}
   // Body and tail of the swan rest on the foot, its neck rises and bends inwards.
   k.at(-.06,.26,0,{rz:-.1},()=>{k.ball(0,0,0,.34,.19,.17,body,20);k.at(.3,.09,0,{rz:-.75},()=>{for(let i=-2;i<3;i++)k.at(0,0,i*.03,{rx:i*.18},()=>k.ball(0,.1,0,.045,.17,.02,body,9))})});
   k.tube([[-.3,.3,0],[-.47,.5,0],[-.42,.86,0],[-.36,1.2,0],[-.42,1.5,0],[-.38,1.74,0],[-.2,1.79,0],[-.12,1.68,0]],.085,body,{steps:34,s:12,end:.05});
   k.ball(-.11,1.665,0,.075,.068,.058,body,14);k.at(-.05,1.63,0,{rz:-2.1},()=>k.lathe(0,0,0,[[.03,0],[.026,.05],[.01,.11],[0,.12]],gloss(0xffa23c),10,.7));for(const s of sides){k.ball(-.09,1.685,s*.05,.011,.013,.007,gloss(K),8);k.ball(-.05,1.655,s*.035,.018,.012,.008,K,7)}
   k.at(-.16,1.74,0,{rz:.25},()=>{k.lathe(0,0,0,[[.045,0],[.05,.03],[.03,.03]],G,12);for(let i=0;i<5;i++){const a=i/5*tau;k.cyl(Math.sin(a)*.042,.02,Math.cos(a)*.042,.011,.06,G,{top:.002,s:6});k.ball(Math.sin(a)*.042,.084,Math.cos(a)*.042,.009,.009,.009,[i%2?0xff6fa0:0xffffff,'gem'],6)}});
   // Wings lift the sound box.
   for(const s of sides)for(let i=0;i<8;i++){const t=i/7;k.at(-.12+.3*t,.36+.05*Math.sin(t*3),s*(.12+.02*t),{rz:-.35-.55*t,rx:s*.22},()=>k.ball(0,.15+.05*Math.sin(t*pi),0,.052,.2+.07*Math.sin(t*pi),.016,i%2?body:pearl(0xfdeef6),9))}
   k.tube([[.18,.34,0],[.34,.78,0],[.52,1.36,0]],.1,body,{steps:14,s:12,end:.05});k.tube([[.12,.36,0],[.265,.8,0],[.45,1.36,0]],.016,G,{steps:12,s:6});
   k.tube([[-.42,1.5,0],[-.18,1.42,0],[.08,1.5,0],[.32,1.52,0],[.52,1.38,0]],.042,G,{steps:22,s:9});k.ball(.53,1.38,0,.06,.06,.055,G,12);
   for(let i=0;i<16;i++){const t=i/15,x=-.32+t*.72,y1=t<.5?.42-.0*t:.42+(t-.5)*1.6,y2=1.44-.05*Math.sin(t*5)+.03*t;k.rod(x+.02*t,Math.max(.4,y1),0,x,y2,0,.003,i%7===0?glow(0xff8fb4):i%7===3?glow(0x8fc7ff):glow(0xffefc0),{s:4});k.ball(x,y2+.02,.045,.009,.009,.012,S,6)}
   for(const [x,y,c] of [[-.2,1.36,0x9fd8ff],[.06,1.44,0xffb0d0],[.36,1.45,0xffe39a]])drop(k,x,y,.05,.017,c);
  });
  k.halo(.05,1.05,0,.8,0xfff0d8);k.halo(-.05,1.95,0,.09,0xffffff,true);k.stars(9,1,1.7,.4,0xffffff,.09)}],
 // Bars in the colours of the rainbow, with two mallets resting on them.
 mxylo:[0xd9a066,0x8a5a3b,(k,p)=>{
  const rainbow=[0xff4f6a,0xff8a3c,0xffcf3f,0x5fd06a,0x36c3d8,0x4f86ff,0x9a5cff,0xff6fc0],n=15,w=1.4;
  for(const s of sides)k.at(0,0,s*.2,{ry:s*-.13},()=>{k.box(0,.66,0,w+.12,.055,.055,wood(p.a),.014);k.box(0,.714,0,w+.06,.012,.02,cloth(0xfff3dc),.004)});
  for(let i=0;i<n;i++){const t=i/(n-1),x=-w/2+t*w,l=.62-.27*t,c=rainbow[i%8];k.box(x,.73,0,w/n*.84,.028,l,[c,'gloss'],.01);for(const s of sides)k.ball(x,.76,s*(l/2-.055),.011,.006,.011,G,8);const h=.46-.27*t;k.cyl(x,.68-h,0,.032,h,[shade(c,.28),'metal'],{s:14});k.ball(x,.68-h,0,.032,.014,.032,[shade(c,.1),'metal'],10)}
  for(const s of sides){for(const q of sides)k.rod(s*.74,.02,q*.27,s*.74,.67,q*.2,.024,wood(p.w),{s:9});k.box(s*.74,.26,0,.035,.04,.46,wood(p.w),.01);for(const q of sides)k.ball(s*.74,.024,q*.272,.034,.026,.034,G,9)}k.rod(-.74,.28,0,.74,.28,0,.014,wood(p.w),{s:8});
  for(const [x,a,c] of [[-.12,.5,0xff5f8f],[.2,-.4,0x4f86ff]])k.at(x,.79,.05,{ry:a},()=>{k.rod(0,0,.2,0,.012,-.14,.007,wood(0xf0d8b2),{s:6});k.ball(0,.014,-.16,.028,.028,.028,cloth(c),12)});
  k.halo(0,.8,0,.4,0xfff3d0)}]
 }
}
