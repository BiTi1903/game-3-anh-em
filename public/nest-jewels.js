// The shelf "Lấp lánh" of Tổ Ấm: small jewels for tables, walls and ceilings.
// They use the brushes of nest-models.js and nest-cuts.js. Parts with `lid`,
// `lift` or `grow` move when somebody touches the piece, see nest-magic.js.
export function jewels({pi,tau,sides,shade,around,corners,glow,glass,gloss,cloth,wood,metal,G,S,K,W,leaf1,leaf2,leaf3,flame,bedding,legs,
 gem,pearl,soft,ice,satin,rose,white,stones,fire,cut,jewel,drop,bead,spike,star,cushion,petal,bloomRose,smallRose,swan,smooth,crescent,bow}){
 const candles=(k,x,y,z,h,r=.016)=>{k.cyl(x,y,z,r,h,[0xfffaf0,'soft'],{s:10});k.lathe(x,y+h,z,[[0,0],[r*.75,.014],[r*.6,.032],[0,.062]],glow(0xffc45a),7);k.halo(x,y+h+.03,z,.11,0xffcf7a)};
 // A gold cup with a leaf rim that holds a stone or a candle.
 const cup=(k,x,y,z,r,c=G)=>{k.lathe(x,y,z,[[0,0],[r*.3,0],[r*.5,r*.3],[r,r*.75],[r*.92,r*.8],[0,r*.5]],c,12)};
 // Little claws that hold a stone.
 const claws=(k,x,y,z,r,n=6,c=G)=>around(n,r,(a,b)=>k.rod(x+a*.62,y-r*.7,z+b*.62,x+a*1.02,y+r*.2,z+b*1.02,r*.09,c,{s:5}));
 // Beads that follow a circle.
 const pearls=(k,n,r,y,s,c=white)=>around(n,r,(x,z)=>k.ball(x,y,z,s,s,s,c,7));
 const horse=(k,coat,mane)=>{
  const c=satin(coat),m=satin(mane);
  k.ball(0,.3,0,.075,.08,.15,c,12);k.tube([[0,.33,.1],[0,.44,.17],[0,.5,.2]],.05,c,{steps:6,s:8,end:.036});k.at(0,.52,.225,{rx:.5},()=>k.ball(0,0,.02,.034,.036,.065,c,10));
  for(const s of sides){k.ball(s*.018,.565,.2,.009,.022,.008,c,6);k.ball(s*.03,.53,.24,.007,.009,.007,K,6);k.tube([[s*.045,.27,.1],[s*.05,.19,.17],[s*.05,.12,.13]],.02,c,{steps:6,s:6,end:.013});k.tube([[s*.045,.27,-.1],[s*.055,.18,-.13],[s*.05,.08,-.18]],.022,c,{steps:6,s:6,end:.013});k.ball(s*.05,.115,.128,.016,.014,.018,G,6);k.ball(s*.05,.075,-.183,.016,.014,.018,G,6)}
  k.tube([[0,.34,-.13],[0,.32,-.21],[0,.2,-.23]],.026,m,{steps:6,s:7,end:.006});for(let i=0;i<4;i++)k.ball(0,.56-.045*i,.155-.028*i,.014,.034,.036,m,7);
  k.ball(0,.375,-.01,.062,.024,.07,satin(0xff7fa8),10);k.hoop(0,.33,-.01,.083,.008,G,{s:14})
 };
 return {
 zstars:[0xff8fbd,0xb98557,(k,p)=>{
  k.turned(0,0,0,[[0,0],[.12,0],[.145,.03],[.15,.2],[.13,.28],[.095,.31],[.098,.335]],glass(0xe6f8ff),24);k.hoop(0,.335,0,.1,.009,[0xe9f8ff,'ice'],{lie:true,s:24});k.lathe(0,.004,0,[[0,0],[.135,.02],[.139,.05],[.12,.03],[0,.02]],[0xd9f1ff,'ice'],24);
  k.cyl(0,.32,0,.086,.055,wood(p.w),{top:.094,s:18});k.hoop(0,.3,0,.102,.008,cloth(p.a),{lie:true,s:20});bow(k,0,.3,.105,.55,satin(p.a));star(k,.075,.225,.125,.032,0xffd35c,{rz:.2});k.rod(.05,.295,.106,.075,.25,.122,.002,G,{s:4});
  for(let i=0;i<34;i++){const y=.035+i*.0066,a=i*2.4,r=(i%3?.095:.045)*(y>.22?.8:1);star(k,Math.sin(a)*r,y,Math.cos(a)*r,.03,stones[i%6],{rx:i*1.7,ry:i*2.3,rz:i,deep:.55,look:i%4?'soft':'glow'})}
  star(k,0,.43,0,.045,0xffd35c,{rz:.1,look:'soft'});k.halo(0,.16,0,.3,0xffd9ef);k.halo(0,.43,.02,.056,0xffe9a0,true);k.halo(-.1,.24,.1,.037,0xffffff,true);k.halo(.11,.1,.1,.031,0xffffff,true)}],
 zcake:[0xff8db0,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.12,0],[.115,.012],[.03,.03],[.022,.07],[.05,.09],[.2,.1],[.205,.112],[0,.112]],[0xfffaf2,'pearl'],30);k.hoop(0,.108,0,.203,.006,G,{lie:true,s:36});around(14,.196,(x,z)=>k.ball(x,.094,z,.01,.014,.01,G,6));
  const pastel=[p.a,0xffe190,0x8fdfba,0xb79dff,0xffb77a,0x82c8ff];
  const mac=(x,y,z,c,a,tilt)=>k.at(x,y,z,{ry:a,rx:tilt},()=>{for(const s of sides){k.lathe(0,s>0?.007:-.021,0,s>0?[[.036,0],[.037,.007],[.026,.019],[0,.023]]:[[.02,0],[.037,.01],[.036,.015]],satin(c),12)}k.lathe(0,-.007,0,[[.031,0],[.033,.007],[.031,.014]],0xfffaf0,12)});
  k.lathe(0,.11,0,[[.15,0],[.03,.37],[0,.38]],[0xffeaf1,'satin'],20);
  for(let j=0;j<7;j++){const y=.135+j*.052,r=.152-j*.0185,n=11-j;for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*tau;mac(Math.sin(a)*r,y,Math.cos(a)*r,pastel[(i*2+j)%6],a,1.12)}}
  for(let i=0;i<10;i++){const j=i*.6,y=.16+j*.052,a=i*2.4,r=.17-j*.0185;i%2?k.ball(Math.sin(a)*r,y,Math.cos(a)*r,.011,.011,.011,G,7):smallRose(k,Math.sin(a)*r,y,Math.cos(a)*r,.019,0xff6f97,{ry:a,rx:1.2})}
  star(k,0,.52,0,.042,0xffd35c,{look:'soft'});k.halo(0,.52,.03,.05,0xfff0b0,true);k.halo(.13,.3,.12,.031,0xffffff,true)}],
 zscent:[0xff5f97,0,(k,p)=>{
  k.pad(0,0,0,.5,.03,.36,rose,.3,24);k.pad(0,.017,0,.46,.012,.32,[0xeaf4ff,'gem'],.3,24);for(const s of sides)k.hoop(s*.255,.03,0,.03,.006,rose,{s:14});around(4,1,()=>{});for(const i of sides)for(const j of sides)k.ball(i*.21,.002,j*.15,.018,.014,.018,rose,8);
  // A round flask with a fan stopper.
  k.at(-.13,.03,.02,()=>{cut(k,0,0,0,[[.05,0],[.092,.05],[.096,.1],[.06,.16],[.026,.175]],[p.a,p.al,shade(p.a,.55),0xffffff,p.al,p.ad],{n:10});k.cyl(0,.172,0,.03,.022,rose,{s:12});k.lathe(0,.194,0,[[.018,0],[.02,.018],[0,.024]],rose,10);for(let i=0;i<7;i++){const a=-1.2+i*.4;k.face([[0,.2,.006],[Math.sin(a-.2)*.085,.2+Math.cos(a-.2)*.085,0],[Math.sin(a)*.1,.2+Math.cos(a)*.1,.01],[Math.sin(a+.2)*.085,.2+Math.cos(a+.2)*.085,0]],gem(i%2?0xffffff:p.al),true)}k.ball(0,.208,.012,.014,.014,.014,white,8)});
  // A tall one with a drop on top and a ribbon.
  k.at(.055,.03,-.06,()=>{cut(k,0,0,0,[[.045,0],[.05,.03],[.05,.17],[.03,.2]],[0x9a6cff,0xc3a8ff,0xe9ddff,0x7f4fe8],{n:6,skew:0});k.cyl(0,.198,0,.022,.03,G,{s:10});jewel(k,0,.27,0,.032,0xa57cff,{n:6});bow(k,0,.2,.03,.28,satin(0xfff3fb))});
  // The atomiser with a silk bulb.
  k.at(.16,.03,.07,()=>{cut(k,0,0,0,[[.03,0],[.058,.03],[.05,.085],[.022,.105]],[0xffa92e,0xffd277,0xfff0c4,0xff9320],{n:8});k.cyl(0,.102,0,.02,.028,G,{s:10});k.rod(0,.122,0,-.035,.13,.02,.006,G,{s:6});k.tube([[.01,.122,0],[.05,.14,.02],[.075,.1,.05],[.07,.06,.075]],.006,satin(0xe8467a),{steps:10,s:6});k.ball(.07,.035,.085,.026,.03,.026,satin(0xe8467a),12);k.hoop(.07,.036,.085,.026,.003,G,{s:12});k.ball(.07,.004,.09,.01,.014,.01,G,6)});
  for(let i=0;i<7;i++)k.ball(-.02+.022*i,.034,.13-.004*i*i*.3,.009,.009,.009,white,7);smallRose(k,-.2,.03,.13,.026,0xff7fa8);smallRose(k,-.165,.03,.145,.02,0xffc3d6);k.leaf(-.2,.035,.13,.06,.025,-1.4,.3,leaf2);
  k.halo(-.13,.13,.12,.056,0xffffff,true);k.halo(.055,.3,-.02,.05,0xe9dcff,true);k.halo(.17,.1,.13,.043,0xfff2c0,true)}],
 zring:[0xd8345f,0,(k,p)=>k.at(0,0,.08,()=>{
  const heart=(y,w,d,h,c,b=.012)=>k.at(0,y,0,{rx:-pi/2},()=>k.slab(0,0,0,'heart',w,d,h,c,b));
  heart(0,.4,.36,.085,satin(p.a));heart(.062,.41,.37,.012,G,.003);heart(.078,.34,.3,.016,cloth(0xfff4f2),.006);for(const s of sides)k.at(0,.088,.012,{ry:s*.0},()=>k.rod(-.05,.0,s*.013,.05,.0,s*.013,.011,cloth(0xffffff),{s:8}));
  k.at(0,.085,-.185,{rx:-1.92},()=>k.at(0,0,.185,()=>{k.at(0,0,0,{rx:-pi/2},()=>k.slab(0,0,0,'heart',.4,.36,.085,satin(p.a),.03));heart(-.004,.36,.32,.01,cloth(0xfff4f2),.004);k.at(0,-.006,-.02,{rx:pi/2},()=>k.slab(0,0,0,'heart',.1,.09,.006,G,.002));k.at(0,.012,0,()=>heart(-.008,.41,.37,.012,G,.003))}));
  k.rod(-.05,.086,-.187,.05,.086,-.187,.012,G,{s:10});k.ball(0,.05,.17,.016,.012,.012,G,8);
  k.move(0,.09,.012,{lift:.12,engine:.32},()=>{k.hoop(0,.055,0,.052,.0085,G,{s:30});for(const s of sides)for(let i=0;i<4;i++){const a=s*(.5+i*.28);jewel(k,Math.sin(a)*.056,.055+Math.cos(a)*.056,0,.009,fire,{n:6,rz:-a})}claws(k,0,.142,0,.038);jewel(k,0,.142,0,.044,fire,{n:8})});
  k.halo(0,.24,.03,.081,0xffffff,true);k.halo(-.05,.21,.06,.037,0xd9efff,true);k.halo(.045,.15,.07,.031,0xffe6f4,true);k.halo(0,.23,.02,.16,0xfff3ff)})],
 zslipper:[0x3558cf,0,(k,p)=>{
  cushion(k,0,.36,.1,p.a,G,.4);
  k.at(0,.088,.0,{ry:-.5,s:1.3},()=>{
   // The shoe is one bent sheet: closed over the toes, open behind them.
   const low=v=>v<.4?.012+.01*(1-v/.4):.012+.092*((v-.4)/.6)**1.5,wide=v=>.045*Math.sin(pi*Math.min(1,.2+v*.72))**.6*(v>.9?1-(v-.9)*3.2:1)*(v<.16?.35+.65*(v/.16)**.6:1),high=v=>v<.4?.05*Math.sin(pi*Math.min(.5,.12+v*1.0))+.012:.062+.03*((v-.4)/.6),open=v=>v<.36?pi:pi-1.75*Math.min(1,(v-.36)/.16);
   const f=(inside)=>(u,v)=>{const a=(u*2-1)*open(v),w=wide(v)*(inside?.88:1),h=high(v)*(inside?.88:1);return [Math.sin(a)*w,low(v)+h*.5-Math.cos(a)*h*.5+(inside?.004:0),.15-v*.27]};
   k.weave((u,v)=>f(false)(1-u,v),22,22,gem(0x9fd6ff));k.weave(f(true),22,22,gem(0xcfeaff));k.tube(Array.from({length:19},(_,i)=>{const u=i/18,v=.38+.62*Math.sin(u*pi)**.8;return f(false)(u<.5?0:1,Math.min(.995,v)).map((q,j)=>j===0?q*(u===.5?0:1):q)}),.0035,G,{steps:40,s:5});
   k.at(0,0,-.108,()=>cut(k,0,0,0,[[.011,0],[.009,.03],[.014,.075],[.026,.1]],fire,{n:6}));
   k.at(0,.062,.095,{rx:-.5},()=>{for(let i=0;i<8;i++){const a=i/8*tau;jewel(k,Math.sin(a)*.021,Math.cos(a)*.021,0,.0085,i%2?0xffa9cf:0xbfe4ff,{n:5,rx:pi/2})}jewel(k,0,0,.004,.014,fire,{n:7,rx:pi/2})})
  });
  k.halo(.05,.22,.13,.05,0xffffff,true);k.halo(-.09,.24,-.06,.042,0xcfeaff,true);k.halo(.1,.15,.02,.031,0xffffff,true);k.halo(0,.17,.04,.22,0xbfe2ff)}],
 zgeode:[0x9a4dff,0,(k,p)=>{
  k.at(0,.3,-.03,{rx:-.14,s:[1,1.12,1]},()=>{
   k.at(0,0,0,{rx:pi/2},()=>{
    cut(k,0,0,0,[[0,-.17],[.13,-.145],[.225,-.06],[.27,.045],[.255,.1]],0x6d6472,{n:11,look:'matte',rough:.09});
    // Bands of agate around the mouth, then the cave itself.
    for(const [r,y,c] of [[.244,.1,0xe9ddc9],[.228,.108,0xa984d6],[.214,.112,0xf2e6ff]])k.lathe(0,0,0,[[r+.016,y-.04],[r+.01,y],[r-.012,y+.002],[r-.026,y-.05]],satin(c),28);k.lathe(0,0,0,[[.2,.075],[.17,-.02],[.1,-.07],[0,-.085]],gem(shade(p.a,-.5)),18)
   });
   for(let i=0;i<58;i++){const r=.19*Math.sqrt((i+.5)/58),a=i*2.39996,x=Math.sin(a)*r,y=Math.cos(a)*r,big=1-r*3.1;k.at(x,y,-.075+r*r*3.6,()=>k.at(0,0,0,{rx:pi/2+y*2.6,ry:-x*2.6},()=>spike(k,0,0,0,.021+.012*((i*7)%5)/4,.075+.07*((i*3)%4)/3+.03*big,i%7===0?0xffffff:shade(p.a,[-.18,.1,.34,-.05,.2][i%5]))))}
  });
  k.at(-.17,0,.13,()=>{spike(k,0,0,0,.028,.12,shade(p.a,.2),{rz:.25});spike(k,.035,0,.02,.02,.08,shade(p.a,.45),{rz:-.2});spike(k,-.03,0,.03,.016,.06,p.a,{rz:.5})});for(let i=0;i<9;i++)jewel(k,.09+.03*(i%4),.012,.16+.03*Math.floor(i/4)-.01*(i%3),.012,shade(p.a,[.1,.4,-.1][i%3]),{n:6,rx:.4*i});
  k.halo(0,.3,.12,.3,0xc79bff);k.halo(.07,.4,.17,.05,0xffffff,true);k.halo(-.09,.28,.18,.043,0xf0dcff,true);k.halo(.03,.2,.19,.037,0xffffff,true)}],
 zcandle:[0xff8fbd,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.1,0],[.105,.012],[.07,.03],[.03,.045],[.022,.07],[.036,.09],[.018,.115],[0,.115]],G,22);pearls(k,16,.092,.02,.007);cut(k,0,.115,0,[[.012,0],[.036,.035],[.012,.075]],fire,{n:8});cut(k,0,.19,0,[[.012,0],[.028,.045],[.012,.1]],fire,{n:8});k.ball(0,.3,0,.02,.014,.02,G,10);k.rod(0,.29,0,0,.4,0,.009,G);
  cup(k,0,.4,0,.036);candles(k,0,.42,0,.14);jewel(k,0,.3,.022,.013,p.a,{n:6,rx:pi/2});
  const arm=(s,z,r,y,h)=>{k.tube([[0,.29,0],[s*r*.35,.22,z*.4],[s*r*.8,.23,z*.9],[s*r,y,z]],.008,G,{steps:16,s:6});k.tube([[s*r*.55,.205,z*.65],[s*r*.7,.265,z*.7],[s*r*.6,.285,z*.6],[s*r*.52,.26,z*.55]],.005,G,{steps:10,s:5});cup(k,s*r,y,z,.034);candles(k,s*r,y+.02,z,h);for(let i=0;i<5;i++){const a=i/5*tau;drop(k,s*r+Math.sin(a)*.03,y+.02,z+Math.cos(a)*.03,.0085,i%2?p.a:fire,{n:5})}bead(k,s*r*.55,.2,z*.7,.011,p.a);drop(k,s*r*.55,.192,z*.7,.012,fire,{n:6})};
  for(const s of sides){arm(s,0,.26,.31,.12);arm(s,.07,.14,.35,.13)}
  for(const s of sides)k.tube([[s*.02,.3,.01],[s*.09,.255,.04],[s*.15,.33,.07]],.0025,white,{steps:8,s:4});
  k.halo(.1,.22,.09,.037,0xffffff,true);k.halo(-.2,.24,.06,.037,0xffffff,true)}],
 ztea:[0xffb3cc,0,(k,p)=>{
  const c=[p.a,'gloss'],bloom=(x,y,z,s,a)=>{smallRose(k,x,y,z,s,0xff6f97,{ry:a,rx:1.35});k.leaf(x,y,z,s*2.4,s*1.1,a+1.9,.1,leaf1,.3);k.leaf(x,y,z,s*2.2,s,a-1.9,.1,leaf1,.3)};
  k.pad(0,0,0,.62,.022,.44,G,.36,28);k.pad(0,.012,0,.585,.012,.405,[0xfffaf2,'pearl'],.36,28);for(const s of sides)k.tube([[s*.3,.018,-.07],[s*.345,.05,-.045],[s*.345,.05,.045],[s*.3,.018,.07]],.008,G,{steps:12,s:6});
  k.move(-.1,.02,-.05,{axis:'z',lid:-.52,lift:.11,when:[0,.45]},()=>{
   k.turned(0,0,0,[[0,0],[.05,0],[.055,.012],[.11,.07],[.108,.13],[.06,.17],[.056,.18]],c,26);k.hoop(0,.012,0,.056,.006,G,{lie:true,s:22});k.hoop(0,.178,0,.058,.006,G,{lie:true,s:22});k.turned(0,.178,0,[[.056,0],[.045,.022],[.014,.035],[0,.036]],c,20);k.ball(0,.225,0,.014,.016,.014,G,9);jewel(k,0,.248,0,.012,0xff6fa5,{n:6});
   k.tube([[.095,.07,0],[.15,.085,0],[.165,.13,0],[.2,.165,0]],.02,c,{steps:12,s:9,end:.012});k.hoop(.2,.165,0,.0125,.004,G,{lie:true,s:10});k.tube([[-.095,.135,0],[-.16,.16,0],[-.17,.09,0],[-.1,.05,0]],.009,G,{steps:14,s:7});
   for(let i=0;i<14;i++){const a=i/14*tau;k.ball(Math.sin(a)*.1105,.1,Math.cos(a)*.1105,.006,.006,.006,G,5)}bloom(.02,.115,.103,.021,.1);bloom(-.035,.09,.103,.014,-.25)
  });
  const cupAt=(x,z)=>k.at(x,.024,z,()=>{k.lathe(0,0,0,[[0,0],[.04,0],[.07,.012],[.066,.016],[0,.008]],c,20);k.hoop(0,.013,0,.069,.003,G,{lie:true,s:22});k.turned(0,.01,0,[[0,0],[.024,0],[.026,.01],[.046,.035],[.048,.058],[.043,.058],[.04,.03],[0,.02]],c,20);k.hoop(0,.068,0,.0465,.003,G,{lie:true,s:20});k.cyl(0,.052,0,.041,.004,[0xc4702c,'gloss'],{s:16,b:.001});k.tube([[.045,.058,0],[.072,.055,0],[.068,.03,0],[.04,.028,0]],.0045,G,{steps:9,s:5});smallRose(k,0,.04,.045,.009,0xff6f97,{rx:1.4})});
  cupAt(.165,-.05);cupAt(.19,.12);for(const [x,z] of [[.165,-.05],[.19,.12]])for(let i=0;i<2;i++)k.move(x,.1,z,{rise:.13,rate:.32,phase:i/2+x},()=>k.ball(.006*i,0,0,.012,.016,.012,glass(0xffffff),7));
  // The stream that falls once the pot has tipped.
  k.move(.165,.07,-.05,{grow:.001,when:[.5,.62]},()=>k.tube([[0,0,0],[0,.06,0],[-.012,.108,0]],.0045,[0xc4702c,'gem'],{steps:8,s:6,end:.006}));
  k.at(-.03,.024,.125,()=>{k.lathe(0,0,0,[[0,0],[.04,0],[.012,.012],[.01,.05],[.075,.06],[.076,.066],[0,.064]],[0xfffaf2,'pearl'],20);k.hoop(0,.063,0,.0755,.003,G,{lie:true,s:22});for(let i=0;i<5;i++){const a=i/5*tau;k.ball(Math.sin(a)*.045,.078,Math.cos(a)*.045,.02,.014,.02,satin(stones[i]),9)}k.cyl(0,.066,0,.028,.03,0xfff2de,{s:12});k.ball(0,.104,0,.02,.02,.02,gloss(0xe8455f),9)});
  k.halo(-.07,.21,.06,.043,0xfff2c0,true);k.halo(.22,.1,.16,.031,0xffffff,true)}],
 zlamp:[0x12a08c,0,(k,p)=>{
  const bronze=[0xa9743a,'metal'];k.lathe(0,0,0,[[0,0],[.11,0],[.115,.015],[.08,.035],[.04,.05],[.026,.09],[.022,.2],[.03,.28],[.018,.34],[0,.34]],bronze,20);for(let i=0;i<6;i++){const a=i/6*tau;k.tube([[Math.sin(a)*.1,.012,Math.cos(a)*.1],[Math.sin(a)*.05,.05,Math.cos(a)*.05],[Math.sin(a+.5)*.024,.17,Math.cos(a+.5)*.024],[Math.sin(a+1)*.022,.3,Math.cos(a+1)*.022]],.006,bronze,{steps:12,s:5});k.leaf(Math.sin(a)*.07,.035,Math.cos(a)*.07,.06,.03,a,.3,[0x6fae72,'satin'])}
  // Panes of coloured glass between thin lines of lead.
  const line=[[.228,.355],[.222,.41],[.2,.47],[.158,.525],[.1,.565],[.045,.585]],N=24,tint=[[0xff9a1f,0xffc04a,0xf07a1a],[p.a,shade(p.a,.2),shade(p.a,-.2)],[0x22b39c,p.a,0x5fd0b8],[0x9ad63f,0x5fc07a,shade(p.a,.2)],[0xffcb4d,0xffb02e,0xffe08a]];
  const at=(j,i)=>{const [r,h]=line[j],a=i/N*tau;return [Math.sin(a)*r,h,Math.cos(a)*r]};
  for(let j=0;j<5;j++)for(let i=0;i<N;i++)k.face([at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i)],[tint[j][(i*5+j)%3],'soft'],true);
  for(let j=0;j<6;j++)k.hoop(0,line[j][1],0,line[j][0],j?.003:.007,bronze,{lie:true,s:32});for(let i=0;i<12;i++)k.tube(line.map((_,j)=>at(j,i*2)).map(([x,y,z])=>[x*1.008,y,z*1.008]),.0028,bronze,{steps:10,s:4});
  for(let i=0;i<6;i++)k.at(0,0,0,{ry:i/6*tau},()=>k.at(0,.4,.232,{rx:-.12},()=>{k.at(0,0,0,{rz:.0},()=>k.ball(0,-.005,0,.008,.045,.008,gem(i%2?0x5a7dff:0xe85a8e),7));k.ball(0,.045,0,.012,.012,.011,gem(0xff5a5a),7);for(const s of sides)for(const q of [0,1])k.at(s*.038,.026-q*.02,.002,{rz:s*(.2-q*.45)},()=>k.ball(0,0,0,.037,.0095,.003,gem(q?0x9fe8ff:0xd9f6ff),9))}));
  k.lathe(0,.58,0,[[.05,0],[.04,.014],[.01,.02],[.012,.035],[0,.05]],bronze,14);k.ball(0,.47,0,.05,.05,.05,glow(0xffe9b8),10);k.halo(0,.45,0,.42,0xffcf85);k.halo(.1,.43,.21,.037,0xffffff,true);k.halo(-.12,.5,.13,.031,0xfff2c0,true)}],
 zcrown:[0xd83a78,0,(k,p)=>{
  cushion(k,0,.38,.11,p.a);
  k.move(0,.105,0,{lift:.13,engine:.18},()=>{
   const R=.115,H=.028;k.lathe(0,0,0,[[R*.94,0],[R*1.03,0],[R*1.05,.006],[R*1.02,H*.5],[R*1.05,H-.006],[R*1.03,H],[R*.94,H],[R*.92,H*.5],[R*.94,0]],G,40);for(let i=0;i<20;i++){const a=(i+.5)/20*tau;i%2?k.ball(Math.sin(a)*R*1.04,H*.5,Math.cos(a)*R*1.04,.0075,.0075,.0075,white,7):jewel(k,Math.sin(a)*R*1.03,H*.5,Math.cos(a)*R*1.03,.0105,i%4?0x6cb8ff:0xff5f97,{n:6,ry:a,rx:pi/2})}
   const n=10,high=i=>i%5===0?.135:i%2?.075:.1,out=(a,y,r=R)=>[Math.sin(a)*(r+y*.22),H+y,Math.cos(a)*(r+y*.22)];
   for(let i=0;i<n;i++){
    const a=i/n*tau,b=(i+1)/n*tau,h=high(i),q=high((i+1)%n),m=(a+b)/2;
    k.tube([out(a,h*.94),out(a+.06,h*.4),out(m,.012),out(b-.06,q*.4),out(b,q*.94)],.0045,G,{steps:16,s:6});k.tube([out(a,0),out(a,h*.5),out(a,h*.94)],.0045,G,{steps:5,s:6});
    const [x,y,z]=out(a,h*1.08);i%5===0?jewel(k,x,y,z,.019,fire,{n:8,ry:a,rx:pi/2}):k.ball(x,y,z,.0105,.0105,.0105,white,9);
    const [u,v,w]=out(a,h*.5,R*1.03);drop(k,u,v+.018,w,.0085,i%5===0?0xff5f97:i%2?0x9fd6ff:0xffa9cf,{n:6});const [d,e,f]=out(m,.028,R*1.02);k.ball(d,e,f,.006,.006,.006,gem(0xffffff),6)
   }
   // The tall point in front carries a heart-shaped stone.
   const [x,y,z]=out(0,.165);k.at(x,y+.018,z,()=>{k.slab(0,0,-.008,'heart',.05,.048,.016,gem(0xff4f8c),.007);for(let i=0;i<9;i++){const a=(i-4)*.62;k.ball(Math.sin(a)*.031,.002+Math.cos(a)*.029,0,.0045,.0045,.0045,gem(0xffffff),5)}})
  });
  k.halo(0,.33,.15,.068,0xffffff,true);k.halo(.13,.22,.07,.043,0xfff3c0,true);k.halo(-.12,.2,.1,.037,0xffffff,true);k.halo(-.05,.25,-.12,.037,0xffd5ea,true);k.halo(0,.2,.05,.26,0xffe9b0)}],
 zmusic:[0xf58bb4,0,(k,p)=>{
  const c=satin(p.a);k.box(0,.018,0,.42,.13,.32,c,.02);k.box(0,.012,0,.44,.02,.34,G,.006);k.box(0,.142,0,.435,.016,.335,G,.005);corners(.19,.14,(x,z)=>{k.lathe(x,-.002,z,[[0,0],[.02,0],[.026,.012],[.014,.022],[0,.022]],G,10);k.rod(x*1.09,.03,z*1.12,x*1.09,.14,z*1.12,.008,G,{s:8});k.ball(x*1.09,.142,z*1.12,.012,.012,.012,white,8)});
  for(let i=0;i<4;i++)k.at(0,.08,.163,()=>{const x=-.12+i*.08;jewel(k,x,0,0,.014,stones[i],{n:6,rx:pi/2});k.hoop(x,0,.001,.02,.0025,G,{s:14})});k.tube([[-.17,.08,.163],[-.15,.11,.163],[-.12,.05,.163]],.003,G,{steps:8,s:4});k.tube([[.17,.08,.163],[.15,.11,.163],[.12+.08,.05,.163]],.003,G,{steps:8,s:4});
  k.box(0,.152,0,.39,.011,.29,cloth(0xfff0f5),.003);k.cyl(0,.16,.02,.095,.008,[0xeaf4ff,'gem'],{s:28,b:.002});k.hoop(0,.165,.02,.097,.004,G,{lie:true,s:30});
  // The lid stands open and holds a mirror framed with lights.
  k.at(0,.158,-.165,{rx:-.2},()=>{k.box(0,0,0,.42,.29,.026,c,.014);k.at(0,.145,.0135,()=>{k.slab(0,0,0,'arch',.3,.23,.006,[0xdfeefc,'gem'],.002);for(let i=0;i<13;i++){const t=i/12;let x,y;if(t<.25){x=-.158;y=-.115+t/.25*.115}else if(t>.75){x=.158;y=(1-t)/.25*.115-.115}else{const a=(t-.5)*pi*2;x=Math.sin(a)*.158;y=Math.cos(a)*.122}k.ball(x,y,.006,.0085,.0085,.0085,glow(0xffe6b0),7)}});k.box(0,.287,0,.43,.014,.034,G,.004);k.slab(0,.31,-.005,'heart',.05,.045,.014,gem(0xff5f97),.005)});
  // The dancer turns on the tip of one foot.
  k.move(0,.168,.02,{engine:.42},()=>{
   const skin=satin(0xffd9c0),silk=satin(0xffffff);k.cyl(0,0,0,.012,.006,G,{s:10});k.tube([[0,.004,0],[.003,.05,0],[0,.115,0]],.0065,silk,{steps:6,s:7,end:.01});k.tube([[0,.11,0],[-.034,.085,.01],[-.004,.06,.006]],.0095,silk,{steps:8,s:7,end:.0055});
   for(const [r,y,q] of [[.074,.112,.3],[.066,.118,.0],[.055,.125,.5]])k.lathe(0,y,0,[[.012,.012],[r*.7,.004],[r,-.006],[r*.7,-.002],[.012,.004]],[q?shade(p.a,q):p.a,'satin'],20);for(let i=0;i<12;i++){const a=i/12*tau;k.ball(Math.sin(a)*.072,.108,Math.cos(a)*.072,.0045,.0045,.0045,gem(0xffffff),5)}
   k.lathe(0,.12,0,[[.013,0],[.0125,.016],[.019,.036],[.017,.047],[.007,.054],[.0065,.064],[0,.064]],satin(p.a),12);k.ball(0,.197,0,.0165,.019,.0165,skin,12);k.ball(0,.203,-.003,.018,.0165,.0165,[0x6b3f2a,'satin'],11);k.ball(0,.222,-.006,.0095,.0085,.0095,[0x6b3f2a,'satin'],8);k.hoop(0,.211,.0,.0165,.0022,G,{lie:true,s:12});
   for(const s of sides){k.tube([[s*.017,.168,0],[s*.044,.19,.006],[s*.034,.232,.004],[s*.007,.253,.002]],.0052,skin,{steps:12,s:6,end:.0036});k.ball(s*.006,.197,.0155,.0022,.003,.0015,K,4)}k.ball(0,.191,.0165,.003,.0016,.0014,0xe0567a,4)
  });
  k.move(.225,.08,0,{axis:'x',engine:-.3},()=>{k.at(0,0,0,{rz:-pi/2},()=>k.cyl(0,-.01,0,.006,.03,G,{s:8}));for(const s of sides)k.at(.026,s*.018,0,{ry:pi/2},()=>k.hoop(0,0,0,.014,.005,G,{s:12}))});
  k.halo(0,.3,.05,.2,0xffd9ea);k.halo(-.12,.36,-.12,.043,0xffffff,true);k.halo(.14,.4,-.14,.037,0xfff0c0,true);k.halo(.05,.29,.09,.031,0xffffff,true)}],
 zrose:[0xe0123f,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.15,0],[.155,.012],[.145,.03],[.15,.04],[.14,.052],[0,.052]],[0x6b4226,'gloss'],30);k.hoop(0,.034,0,.15,.005,G,{lie:true,s:36});k.cyl(0,.05,0,.125,.005,[0x3d2a55,'gem'],{s:28,b:.001});
  k.tube([[0,.05,0],[.012,.14,.006],[-.008,.24,0],[0,.315,0]],.0065,[0x2f9a5a,'gem'],{steps:12,s:7});for(const [y,a,l] of [[.14,.6,.1],[.19,3.4,.095],[.235,1.9,.075]]){for(const q of [0,1])k.leaf(0,y,0,l,.05,a+q*.0,.55,[q?0x54c98a:0x2f9a5a,'gem'],.7)}for(let i=0;i<4;i++)k.at(0,.11+i*.045,0,{ry:i*2.1,rx:1.1},()=>k.cyl(0,0,0,.004,.014,[0x2f9a5a,'gem'],{top:.0008,s:4}));
  for(let i=0;i<5;i++)k.leaf(0,.302,0,.05,.018,i/5*tau,.15,[0x2f9a5a,'gem'],.9);bloomRose(k,0,.305,0,.082,p.a,{look:'gem'});
  // Petals that have fallen, and dust of light that rises.
  for(let i=0;i<5;i++){const a=i*2.4+.5;k.at(Math.sin(a)*.08,.058,Math.cos(a)*.08,{ry:a*2,rx:.2},()=>k.ball(0,0,0,.021,.004,.017,gem(shade(p.a,i%2?.25:0)),8))}
  for(let i=0;i<6;i++)k.move(Math.sin(i*2.4)*.075,.07,Math.cos(i*2.4)*.075,{rise:.3,rate:.13,phase:i/6},()=>k.ball(0,0,0,.0042,.0042,.0042,glow(i%2?0xffc7dc:0xfff0b0),6));
  k.move(0,.052,0,{lift:.16,when:[0,.6]},()=>{k.turned(0,0,0,[[.13,0],[.133,.2],[.128,.34],[.085,.44],[.02,.478],[0,.48]],glass(0xe9f8ff),30);k.hoop(0,.004,0,.132,.006,G,{lie:true,s:34});k.lathe(0,.474,0,[[.022,0],[.012,.012],[.02,.028],[.012,.044],[0,.05]],G,12);for(const [a,h] of [[-.75,.2],[-.62,.26]])k.tube([[Math.sin(a)*.134,.06,Math.cos(a)*.134],[Math.sin(a)*.136,.06+h*.6,Math.cos(a)*.136],[Math.sin(a)*.125,.08+h,Math.cos(a)*.125]],.0028,[0xffffff,'soft'],{steps:8,s:4})});
  k.halo(0,.36,.02,.28,0xff8fb4);k.halo(.03,.4,.09,.056,0xffffff,true);k.halo(-.06,.33,.09,.043,0xffd2e2,true);k.halo(.1,.18,.1,.031,0xfff0c0,true)}],
 zbonsai:[0xff5c9c,0,(k,p)=>{
  k.pad(0,.02,0,.42,.1,.3,[0x4fb59b,'gem'],.3,22);k.pad(0,.105,0,.45,.026,.33,[0x74d3b8,'gem'],.3,22);k.pad(0,.11,0,.39,.016,.27,[0xe9d9b0,'pearl'],.3,18);corners(.15,.1,(x,z)=>k.lathe(x,0,z,[[0,0],[.022,0],[.028,.02],[.018,.032],[0,.032]],G,10));for(const s of sides)k.at(s*.08,.066,.152,()=>jewel(k,0,0,0,.013,s>0?0xffd35c:0xff6fa5,{n:6,rx:pi/2}));
  const bark=[0xc58a3a,'metal'];k.tube([[0,.11,0],[-.06,.18,.02],[.03,.26,-.01],[-.02,.36,.02],[.03,.44,0]],.034,bark,{steps:22,s:9,end:.014});k.tube([[.02,.11,.02],[-.03,.19,.045],[.045,.27,.015],[0,.33,.03]],.016,bark,{steps:16,s:7,end:.008});for(let i=0;i<5;i++){const a=i/5*tau;k.tube([[0,.14,0],[Math.sin(a)*.05,.12,Math.cos(a)*.04],[Math.sin(a)*.09,.112,Math.cos(a)*.07]],.014,bark,{steps:5,s:6,end:.004})}
  const crowns=[[.03,.5,0,.13],[-.2,.36,.03,.1],[.19,.38,.01,.105],[-.08,.42,-.1,.08],[.1,.45,.09,.075]];for(const [x,y,z] of crowns.slice(1))k.tube([[0,y-.12,0],[x*.5,y-.06,z*.5],[x,y-.02,z]],.012,bark,{steps:8,s:6,end:.005});
  for(const [x,y,z,r] of crowns){const n=Math.round(r*230);for(let i=0;i<n;i++){const u=1-(i+.5)/n*1.35,w=Math.sqrt(Math.max(0,1-u*u)),a=i*2.4;const q=i%9===0?0xffffff:i%5===0?0xffd35c:shade(p.a,[-.12,.12,.34,.02][i%4]);jewel(k,x+Math.sin(a)*w*r,y+u*r*.62,z+Math.cos(a)*w*r*.9,.0185,q,{n:5,rx:Math.cos(a)*w*1.1,rz:-Math.sin(a)*w*1.1})}k.ball(x,y-.005,z,r*.82,r*.45,r*.76,gem(shade(p.a,-.3)),10)}
  for(let i=0;i<9;i++)jewel(k,Math.sin(i*2.4)*.15,.128,Math.cos(i*2.4)*.1,.01,shade(p.a,i%2?.3:0),{n:5,rx:i});
  k.halo(0,.56,.1,.056,0xffffff,true);k.halo(-.2,.4,.11,.043,0xffe2ef,true);k.halo(.2,.43,.1,.043,0xffffff,true);k.halo(.07,.35,.14,.031,0xfff2b8,true)}],
 zswans:[0xb5e0ff,0,(k,p)=>{
  k.at(0,0,0,{s:[1,1,.56]},()=>{k.cyl(0,0,0,.33,.03,[0xe8f5ff,'ice'],{s:36,b:.01});k.cyl(0,.026,0,.305,.006,[0x7cc7f2,'gem'],{s:36,b:.002});for(const r of [.12,.2,.27])k.hoop(0,.031,0,r,.0022,[0xffffff,'soft'],{lie:true,s:34})});k.at(0,.012,0,{s:[1,1,.56]},()=>k.hoop(0,0,0,.332,.007,G,{lie:true,s:44}));
  for(const s of sides)swan(k,s*.158,.01,0,.29,s>0?p.a:shade(p.a,.35),{ry:-s*pi/2,crown:true});
  for(const s of sides){k.at(s*.24,.035,.12,()=>{for(let i=0;i<6;i++){const a=i/6*tau;petal(k,a,.003,.026,.026,.95,[0xffb3d0,'gem'],{curl:.05,nu:3,nv:3,tip:.62})}k.ball(0,.01,0,.006,.006,.006,glow(0xffe08a),6)})}
  jewel(k,0,.2,.0,.03,0xff3d86,{n:8,rx:pi/2});k.halo(0,.2,.05,.1,0xff9cc8);k.halo(-.1,.38,.05,.05,0xffffff,true);k.halo(.18,.2,.11,.043,0xffffff,true);k.halo(.09,.43,.03,.037,0xdff3ff,true);k.halo(-.24,.12,.1,.031,0xffffff,true)}],
 zglobe:[0x5a48ff,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.15,0],[.155,.014],[.13,.032],[.1,.05],[.09,.085],[.105,.11],[.1,.12],[0,.12]],[0x3a2f7a,'gloss'],30);for(const [r,y] of [[.152,.012],[.098,.055],[.104,.113]])k.hoop(0,y,0,r,.006,G,{lie:true,s:34});for(let i=0;i<8;i++){const a=i/8*tau;star(k,Math.sin(a)*.118,.043,Math.cos(a)*.118,.014,0xffd35c,{ry:a,rx:-.9})}
  const Y=.3;k.ball(0,Y,0,.19,.19,.19,glass(0x8f9cff),30);k.lathe(0,Y-.165,0,[[0,0],[.08,.008],[.125,.045],[.1,.02],[0,.012]],[0x2b2466,'gem'],22);
  // A small galaxy turns inside.
  k.move(0,Y,0,{spin:.05},()=>k.at(0,0,0,{rx:.42,rz:.18},()=>{const cols=[0xfff2c4,0xffb3dd,p.al,p.a,0x74c8ff];for(let arm=0;arm<3;arm++)for(let i=0;i<22;i++){const t=i/21,a=arm/3*tau+t*3.6,r=.02+t*.125,q=.0095*(1-t*.55);k.ball(Math.sin(a)*r,.012*Math.sin(i*2.1)*(1-t),Math.cos(a)*r,q,q*.8,q,glow(cols[Math.min(4,Math.floor(t*5))]),6)}k.ball(0,0,0,.03,.021,.03,glow(0xfff4d0),12);k.at(0,0,0,()=>k.lathe(0,-.002,0,[[0,0],[.13,0],[.128,.003],[0,.003]],glass(p.a),28))}));
  k.move(0,Y,0,{spin:.11,ride:[.12,.05,0]},()=>{k.ball(0,0,0,.021,.021,.021,gem(0xff9a62),12);k.at(0,0,0,{rx:.4},()=>k.hoop(0,0,0,.033,.004,G,{lie:true,s:18}))});k.move(0,Y,0,{spin:-.08,ride:[.09,-.075,.03]},()=>k.ball(0,0,0,.015,.015,.015,gem(0x5fd9b4),10));
  star(k,0,.525,0,.034,0xffd35c,{look:'soft'});k.lathe(0,.485,0,[[.03,0],[.012,.01],[.006,.022],[0,.022]],G,10);k.halo(0,Y,0,.34,0x9d8bff);k.halo(0,Y,.03,.1,0xfff0c8);k.halo(0,.525,.03,.043,0xfff3c0,true);k.halo(.09,Y+.1,.15,.031,0xffffff,true);k.halo(-.11,Y-.04,.15,.031,0xffd9f5,true);k.halo(.02,Y-.1,.17,.025,0xffffff,true)}],
 zegg:[0x1f5fc0,0,(k,p)=>{
  const enamel=[p.a,'gloss'],y0=.13,cutAt=.33,half=t=>{const u=t*2-1;return Math.sqrt(Math.max(0,1-u*u))*(.135-.022*u)},H=.42,at=t=>[half(t),y0+t*H],list=(a,b,n)=>Array.from({length:n},(_,i)=>at(a+(b-a)*i/(n-1))),m=(cutAt-y0)/H;
  k.lathe(0,0,0,[[0,0],[.09,0],[.095,.012],[.06,.03],[.03,.04],[.024,.06],[0,.06]],G,22);pearls(k,14,.082,.02,.007);for(let i=0;i<3;i++){const a=i/3*tau+.5;k.tube([[Math.sin(a)*.03,.05,Math.cos(a)*.03],[Math.sin(a)*.075,.08,Math.cos(a)*.075],[Math.sin(a)*.1,.14,Math.cos(a)*.1],[Math.sin(a)*.125,.19,Math.cos(a)*.125]],.009,G,{steps:12,s:7,end:.006});k.ball(Math.sin(a)*.127,.197,Math.cos(a)*.127,.011,.011,.011,white,8)}
  const lattice=(a,b,ex=1.006)=>{for(let i=0;i<8;i++)for(const s of sides)k.tube(Array.from({length:9},(_,j)=>{const t=a+(b-a)*j/8,[r,y]=at(t),q=i/8*tau+s*(t-m)*1.7;return [Math.sin(q)*r*ex,y,Math.cos(q)*r*ex]}),.0032,G,{steps:14,s:4})};
  const dots=(t,n,off,c,r=.0105)=>{const [q,y]=at(t);for(let i=0;i<n;i++){const a=(i+off)/n*tau;jewel(k,Math.sin(a)*q*1.02,y,Math.cos(a)*q*1.02,r,c,{n:6,ry:a,rx:pi/2-(t-.5)*1.4})}};
  // The lower half with a golden bowl inside.
  k.lathe(0,0,0,[...list(.004,m,9),[half(m)*.9,cutAt],[half(m)*.8,cutAt-.05],[half(m)*.4,cutAt-.09],[0,cutAt-.095]],enamel,28);k.cyl(0,cutAt-.05,0,half(m)*.9,.012,[0xfff0f4,'cloth'],{s:22});lattice(.06,m);dots(m*.55,8,.5,0xffd35c);dots(m*.9,16,0,fire,.0075);k.hoop(0,cutAt,0,half(m)*1.01,.007,G,{lie:true,s:34});
  // A coach of gold rises when the egg opens.
  k.move(0,cutAt-.035,0,{lift:.05,engine:.1,when:[.4,1]},()=>k.at(0,0,0,{s:.72},()=>{k.ball(0,.075,0,.052,.05,.04,G,14);for(let i=0;i<4;i++)k.at(0,.075,0,{ry:i*pi/4},()=>k.hoop(0,0,0,.053,.0028,rose,{s:18}));for(const s of sides)for(const z of sides)k.at(s*.05,.026,z*.036,()=>{k.hoop(0,0,0,.024,.0035,G,{s:16});for(let i=0;i<3;i++)k.at(0,0,0,{rz:i*pi/3},()=>k.rod(0,-.022,0,0,.022,0,.0018,G,{s:4}))});k.lathe(0,.12,0,[[.018,0],[.02,.014],[0,.018]],G,10);jewel(k,0,.15,0,.013,0xff5f97,{n:6});k.tube([[.05,.03,0],[.08,.028,0],[.1,.045,0]],.004,G,{steps:6,s:5})}));
  k.move(0,cutAt,-half(m)*.98,{axis:'x',lid:-1.75,when:[0,.65]},()=>k.at(0,-cutAt,half(m)*.98,()=>{const up=list(m,.996,11);k.lathe(0,0,0,[[0,y0+H*.93],[half(m)*.5,cutAt+.16],[half(m)*.86,cutAt+.05],[half(m)*.9,cutAt+.004],...up],enamel,28);lattice(m,.95);dots(m+.12,16,.5,fire,.0075);dots(m+.27,8,0,0xff6fa5);dots(m+.42,8,.5,0x9ff0dc,.009);k.hoop(0,cutAt+.008,0,half(m)*1.01,.006,G,{lie:true,s:34});k.lathe(0,y0+H-.012,0,[[.04,0],[.036,.014],[.014,.022],[0,.022]],G,14);jewel(k,0,y0+H+.034,0,.024,fire,{n:8});claws(k,0,y0+H+.034,0,.022,5)}));
  k.halo(0,.59,.03,.062,0xffffff,true);k.halo(.1,.4,.12,.05,0xfff0c0,true);k.halo(-.11,.27,.11,.037,0xffffff,true);k.halo(0,.38,.05,.28,0xa8d6ff)}],
 zmerry:[0xff6fa3,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.28,0],[.285,.02],[.26,.045],[.265,.06],[0,.06]],[0xfffaf2,'pearl'],36);k.hoop(0,.024,0,.284,.007,G,{lie:true,s:40});for(let i=0;i<16;i++){const a=i/16*tau;jewel(k,Math.sin(a)*.272,.037,Math.cos(a)*.272,.012,stones[i%6],{n:6,ry:a,rx:1.2})}
  k.move(0,.06,0,{engine:.14},()=>{
   k.cyl(0,0,0,.25,.012,satin(p.al),{s:32});k.lathe(0,.01,0,[[.05,0],[.04,.03],[.034,.2],[.042,.34],[.06,.38],[0,.38]],G,16);for(let i=0;i<8;i++){const a=i/8*tau;k.box(Math.sin(a)*.04,.08,Math.cos(a)*.04,.012,.2,.012,[0xeaf4ff,'gem'],.002)}
   for(let i=0;i<4;i++){const a=i/4*tau,x=Math.sin(a)*.17,z=Math.cos(a)*.17;k.at(x,0,z,()=>{k.rod(0,.01,0,0,.4,0,.0045,G,{s:7});for(let j=0;j<5;j++)k.ball(0,.05+j*.08,0,.0065,.0065,.0065,G,5);k.at(0,-.085+.04*(i%2),0,{ry:a+pi/2,s:.56},()=>horse(k,[0xffffff,0xffe3ee,0xe4efff,0xfff4d8][i],[0xffd35c,0xb98bff,0xff8fb4,0x7fdcc0][i]))})}
   // A roof in two colours with a frill of gold.
   const N=16,R=.285;for(let i=0;i<N;i++){const a=i/N*tau,b=(i+1)/N*tau,q=[i%2?0xffffff:p.a,'satin'],f=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];k.face([f(a,R,.4),f(b,R,.4),f(b,.17,.485),f(a,.17,.485)],q,true);k.face([f(a,.17,.485),f(b,.17,.485),f(b,.045,.565),f(a,.045,.565)],q);const m=(a+b)/2;k.face([f(a,R,.4),f(a,R*1.01,.372),f(m,R*1.015,.35),f(b,R*1.01,.372),f(b,R,.4)],[i%2?p.a:0xffffff,'satin'],true);k.ball(...f(m,R*1.016,.347),.008,.008,.008,glow(0xffe6a8),6);bead(k,...f(a,R*1.01,.402),.0095,stones[i%6])}
   k.hoop(0,.4,0,R*1.0,.007,G,{lie:true,s:40});k.lathe(0,.56,0,[[.05,0],[.03,.014],[.012,.03],[.014,.045],[0,.055]],G,12);star(k,0,.645,0,.032,0xffd35c,{look:'soft'})
  });
  k.halo(0,.705,.02,.056,0xfff3c0,true);k.halo(.2,.45,.2,.043,0xffffff,true);k.halo(-.23,.42,.17,.037,0xffffff,true);k.halo(0,.3,0,.36,0xffd9ea)}],
 zrug:[0x3b3a8c,0,(k,p)=>{
  k.cyl(0,0,0,1.2,.012,cloth(p.a),{s:64,b:.005});k.cyl(0,.004,0,1.06,.0095,cloth(shade(p.a,-.28)),{s:60,b:.002});k.hoop(0,.012,0,1.13,.012,G,{lie:true,s:72});k.hoop(0,.013,0,1.07,.006,G,{lie:true,s:72});
  for(let i=0;i<48;i++){const a=i/48*tau;k.ball(Math.sin(a)*1.13,.018,Math.cos(a)*1.13,.012,.006,.012,white,6)}
  const lay=(x,z,r,c,o)=>k.at(x,.0145,z,{rx:-pi/2},()=>star(k,0,0,0,r,c,{deep:.05,look:'soft',rz:o||0}));lay(0,0,.42,0xffd98a);lay(0,0,.24,0xfff4cf,pi/5);
  for(let i=0;i<8;i++){const a=i/8*tau;lay(Math.sin(a)*.66,Math.cos(a)*.66,i%2?.15:.1,i%2?0xc9b6ff:0x9fdcff,a);lay(Math.sin(a+.39)*.9,Math.cos(a+.39)*.9,.075,0xffc3dd,a*2)}
  for(let i=0;i<70;i++){const a=i*2.4,r=.3+.72*Math.sqrt((i%35)/35);k.ball(Math.sin(a)*r,.0145,Math.cos(a)*r,.011,.003,.011,glow([0xffffff,0xfff0b8,0xcfe6ff][i%3]),5)}
  for(let i=0;i<9;i++){const a=i*2.4;k.halo(Math.sin(a)*(.35+.07*i),.05,Math.cos(a)*(.35+.07*i),.081,i%2?0xffffff:0xffe9b0,true)}}],
 zbeads:[0xff7db6,0,(k,p)=>{
  // A pelmet of gold, then strings of stones in the shape of a curtain.
  k.at(0,2.06,.06,()=>{k.at(0,0,0,{rz:pi/2},()=>k.cyl(0,-.6,0,.022,1.2,G,{s:14}));for(const s of sides){k.lathe(s*.6,-.035,0,[[0,0],[.03,.01],[.042,.035],[.03,.06],[0,.07]],G,14);jewel(k,s*.6,.055,0,.024,p.a,{n:8})}for(let i=0;i<7;i++){const a=(i-3)/3;k.tube([[(i-3.5)*.165,0,.022],[(i-3)*.165,.055*(1.25-Math.abs(a)),.03],[(i-2.5)*.165,0,.022]],.007,G,{steps:10,s:5});i===3?k.slab(0,.075,.012,'heart',.075,.07,.024,gem(0xff5f97),.01):k.ball((i-3)*.165,.075*(1.2-Math.abs(a)),.03,.012,.012,.012,white,8)}});
  const N=15,tones=[0xffffff,p.al,p.a,0xb79dff,0x82c8ff];
  for(let g=0;g<3;g++)k.move(0,2.05,.065,{axis:'z',sway:.012,rate:1.1,phase:g*1.1},()=>{for(let i=g;i<N;i+=3){const x=-.56+i*.08,u=Math.abs(x)/.56,len=1.0+.95*u**1.7,n=Math.round(len/.066);k.rod(x,-len,0,x,0,0,.002,G,{s:3});for(let j=0;j<n;j++){const y=-.055-j*.066;j===n-1?drop(k,x,y+.03,0,.032,j%2?p.a:fire,{n:6}):j%5===3?star(k,x,y,0,.036,0xffc13d,{ry:i+j}):bead(k,x,y,0,j%3?.02:.03,tones[(j+i)%5],6)}}});
  for(let i=0;i<7;i++)k.halo(-.45+i*.15,.7+((i*37)%10)*.13,.12,.043,i%2?0xffffff:0xffe3f2,true)}],
 zmoon:[0xffc94a,0,(k,p)=>{
  k.cyl(0,1.27,0,.08,.03,G,{s:18});k.rod(0,.98,0,0,1.27,0,.006,G,{s:6});
  k.move(0,1.05,0,{axis:'y',sway:.22,rate:.5},()=>{
   k.at(0,-.36,0,{rz:-.42},()=>{crescent(k,.33,.095,[p.a,'soft']);for(let i=0;i<9;i++){const a=-1.2+i*.3;k.ball(-Math.cos(a)*.35,Math.sin(a)*.35,.088*Math.cos(a*.8),.014,.014,.01,gem(0xffffff),6)}});
   k.crown(.15,-.66,.06,[[0,0,0,.085],[.09,-.02,.01,.062],[-.09,-.02,.01,.066],[.03,.05,-.02,.06]],[0xffffff,'soft'],11);
   // Stars hang from the moon on golden threads.
   for(const [t,l,r,c] of [[-.66,.2,.05,0xffd25a],[-.3,.34,.045,0xff9cc8],[.02,.42,.055,0xffc13d],[.62,.3,.075,0xffc13d],[.72,.62,.05,0xff9cc8],[-.52,.36,.04,0x8fc4ff]]){const a=t*pi,u=-Math.cos(a)*.33,v=Math.sin(a)*.33,x=u*.913+v*.408,y=v*.913-u*.408-.36;k.rod(x,y-l,0,x,y,0,.0022,G,{s:4});star(k,x,y-l-r*.7,0,r,c,{look:'soft',ry:x*4});for(let j=1;j<4;j++)k.ball(x,y-l*j/4,0,.008,.008,.008,gem(0xffffff),5)}
  });
  k.halo(-.1,.68,0,.75,0xffe3a0);k.halo(.34,.5,.05,.2,0xffe9b0);k.halo(-.3,.62,.1,.056,0xffffff,true);k.halo(.18,.75,.1,.05,0xffffff,true);k.halo(.34,.53,.09,.062,0xffffff,true);k.halo(-.1,.35,.09,.043,0xffffff,true)}],
 zbear:[0xf0446f,0,(k,p)=>{
  const tones=[p.a,p.al,shade(p.a,-.12),shade(p.a,.16)];let seed=0;
  const coat=(x,y,z,a,b,d,n,r)=>{k.ball(x,y,z,a*.93,b*.93,d*.93,[shade(p.a,-.25),'cloth'],14);for(let i=0;i<n;i++){const u=1-(i+.5)/n*2,w=Math.sqrt(1-u*u),t=i*2.39996+seed;const nx=Math.sin(t)*w,nz=Math.cos(t)*w;k.at(x+nx*a*.96,y+u*b*.96,z+nz*d*.96,{ry:Math.atan2(nx,nz),rx:Math.acos(Math.max(-1,Math.min(1,u)))},()=>smallRose(k,0,-r*.2,0,r,tones[(i*7+seed)%4]))}seed++};
  coat(0,.32,0,.27,.3,.235,52,.072);coat(0,.8,.01,.235,.215,.21,38,.068);
  for(const s of sides){coat(s*.18,1.0,0,.078,.078,.05,9,.045);coat(s*.29,.42,.09,.085,.17,.09,17,.052);coat(s*.16,.1,.2,.105,.1,.16,19,.054);k.ball(s*.16,.1,.36,.07,.068,.02,cloth(0xfff0f4),12)}
  k.ball(0,.745,.205,.105,.08,.062,cloth(0xfff4ee),14);k.ball(0,.785,.262,.03,.021,.018,gloss(0x5b2f2a),10);k.tube([[-.032,.738,.262],[0,.722,.264],[.032,.738,.262]],.005,K,{steps:6,s:5});for(const s of sides){k.ball(s*.088,.86,.232,.03,.036,.018,gloss(K),12);k.ball(s*.088+.01,.874,.248,.01,.011,.006,glow(0xffffff),6);k.ball(s*.155,.775,.21,.034,.02,.014,satin(0xffb3c9),8)}
  bow(k,0,.585,.225,1.25,satin(0xfff3da));jewel(k,0,.585,.255,.022,fire,{n:7,rx:pi/2});k.at(0,.36,.27,()=>{k.slab(0,0,-.02,'heart',.2,.19,.05,gem(0xe83360),.02);});for(const s of sides)k.at(s*.1,.36,.255,{rz:s*.5},()=>k.ball(s*.02,0,.02,.05,.045,.045,cloth(0xfff0f4),10));
  k.lathe(0,1.0,.02,[[.055,0],[.06,.02],[.05,.02],[.05,.005]],G,18);for(let i=0;i<5;i++){const a=i/5*tau;k.at(Math.sin(a)*.055,1.02,.02+Math.cos(a)*.055,{ry:a,rx:.18},()=>{k.cyl(0,0,0,.013,.045,G,{top:.002,s:6});k.ball(0,.05,0,.0085,.0085,.0085,gem(i%2?0xff6fa5:0xffffff),6)})}
  k.halo(0,1.1,.09,.062,0xfff2c0,true);k.halo(.2,.72,.2,.05,0xffffff,true);k.halo(-.24,.45,.2,.043,0xffffff,true);k.halo(.06,.42,.34,.043,0xffd6e2,true)}],
 zmirror:[0xec86bd,0,(k,p)=>{
  const shapes=[smooth([[.03,.5],[.09,.74],[.27,.95],[.47,1.03],[.62,.97],[.635,.8],[.54,.63],[.36,.535],[.17,.5]]),smooth([[.03,.42],[.18,.455],[.36,.44],[.475,.33],[.46,.16],[.34,.05],[.2,.07],[.1,.24]])];
  for(const s of sides)shapes.forEach((shape,j)=>{
   const flip=l=>s>0?l:l.map(([x,y])=>[-x,y]).reverse(),c=j?[.27,.27]:[.36,.76],about=q=>flip(shape.map(([x,y])=>[c[0]+(x-c[0])*q,c[1]+(y-c[1])*q])),z=j?.006:.014;
   k.poly(about(1).reverse(),z,satin(j?0xb79dff:p.a));k.poly(about(.8).reverse(),z+.006,[0xdcecff,'gem']);k.ribbon(about(1).reverse(),.011,.011,.03,G,true);k.at(0,0,z,()=>k.ribbon(about(.8).reverse(),.004,.004,.018,G,true));
   const rim=about(1.03),mid=about(.9);for(let i=0;i<rim.length;i+=5)bead(k,...rim[i],.02,i%10?.013:.018,i%10?0xffffff:j?0xb79dff:0xff3d86,6);for(let i=2;i<mid.length;i+=5)jewel(k,...mid[i],z+.01,.017,[0xffb81f,0x3a97ff,0xff3d86,0x22c794][(i-2)/5%4],{n:6,rx:pi/2});
   for(const i of j?[12,18,24]:[12,19,26]){const q=[shape[i][0]*s,shape[i][1]];k.tube([[s*.03,j?.4:.54,.03],[(s*c[0]+q[0]*.4)/1.4,(c[1]+q[1]*.4)/1.4,.026],[q[0]*.95+s*c[0]*.05,q[1]*.95+c[1]*.05,.022]],.0045,G,{steps:8,s:5,end:.002})}
  });
  k.lathe(0,.2,.045,[[0,0],[.022,.04],[.034,.2],[.03,.42],[.04,.5],[0,.56]],G,12);for(let i=0;i<5;i++)jewel(k,0,.32+i*.085,.075,.02-.0016*i,[0xff5f97,0xffd35c,0x5fd9b4,0x6cb8ff,0xb98bff][i],{n:7,rx:pi/2});k.ball(0,.79,.05,.034,.034,.03,G,12);for(const s of sides){k.tube([[s*.01,.81,.05],[s*.06,.92,.055],[s*.12,.96,.05],[s*.14,.93,.05]],.005,G,{steps:12,s:5});k.ball(s*.14,.925,.05,.013,.013,.013,white,8)}
  k.halo(.33,.85,.08,.068,0xffffff,true);k.halo(-.4,.62,.08,.056,0xffffff,true);k.halo(.25,.25,.08,.043,0xdff3ff,true);k.halo(-.18,.3,.08,.043,0xffe0f0,true);k.halo(0,.66,.12,.043,0xfff3c0,true)}],
 zvanity:[0xff8db4,0,(k,p)=>{
  const c=[0xfffaf5,'satin'];k.box(0,.7,-.08,1.3,.06,.5,c,.025);k.box(0,.757,-.08,1.26,.008,.46,[0xfbeef4,'gem'],.003);k.pad(0,.692,-.08,1.33,.018,.53,G,.12,28);k.box(0,.54,-.08,1.18,.16,.42,c,.02);
  for(let i=0;i<3;i++){const x=(i-1)*.38;k.box(x,.565,.132,.34,.11,.018,satin(p.a),.008);k.ribbon([[x-.15,.578],[x+.15,.578],[x+.15,.662],[x-.15,.662]],.002,.006,.022,G,true);k.at(0,0,.145,()=>jewel(k,x,.62,.004,.019,fire,{n:7,rx:pi/2}))}
  corners(.55,.17,(x,z)=>{k.tube([[x*.96,.55,z-.08],[x*1.09,.42,z*1.2-.08],[x*.98,.2,z*.95-.08],[x*1.08,.02,z*1.15-.08]],.032,c,{steps:18,s:9,end:.014});k.ball(x*1.08,.015,z*1.15-.08,.018,.015,.018,G,8);k.ball(x*1.02,.52,z*1.1-.08,.026,.026,.026,G,9)});
  // The mirror: an oval in a crown of stars and lights.
  k.at(0,1.24,-.27,{rx:-.05},()=>{k.at(0,0,0,{s:[.33,.42,1]},()=>k.dot(0,0,.014,1,[0xe9f3ff,'gem'],44));const ring=(q,i,n)=>{const a=i/n*tau;return [Math.sin(a)*.33*q,Math.cos(a)*.42*q]};k.at(0,0,-.012,{s:[.35,.44,1]},()=>k.slab(0,0,0,Array.from({length:40},(_,i)=>[Math.sin(-i/40*tau),Math.cos(-i/40*tau)]).reverse(),1,1,.022,satin(p.a),0));k.tube([...Array.from({length:33},(_,i)=>[...ring(1.03,i,32),.012])],.017,G,{steps:64,s:7});
   for(let i=0;i<14;i++){const [x,y]=ring(1.2,i,14);k.ball(x,y,.012,.022,.022,.022,glow(0xffe9c0),9);k.rod(...ring(1.05,i,14),.01,x,y,.01,.007,G,{s:5});if(i%2)k.halo(x,y,.04,.09,0xffe0a8)}star(k,0,.565,.01,.07,0xffd35c,{look:'soft'});for(const s of sides){star(k,s*.12,.525,.01,.04,0xffd98a,{rz:s*.3,look:'soft'});k.tube([[s*.05,-.42,0],[s*.16,-.47,.01],[s*.3,-.44,.01],[s*.32,-.36,.01]],.011,G,{steps:12,s:6})}});
  k.at(-.45,.765,-.1,()=>{cut(k,0,0,0,[[.025,0],[.045,.03],[.04,.08],[.015,.095]],[0xff9cc0,0xffd5e4,0xffffff],{n:8});k.ball(0,.115,0,.02,.02,.02,G,9)});k.at(.44,.765,-.05,()=>{k.lathe(0,0,0,[[0,0],[.06,0],[.065,.04],[.055,.05],[0,.052]],satin(p.a),18);k.ball(0,.06,0,.03,.024,.03,cloth(0xffffff),10)});for(let i=0;i<9;i++)k.ball(.2+.022*i,.772,.08-.004*(i-4)**2,.009,.009,.009,white,7);
  // A stool with a tufted seat.
  k.at(0,0,.26,()=>{for(let i=0;i<4;i++){const a=i/4*tau+pi/4;k.tube([[Math.sin(a)*.13,.34,Math.cos(a)*.1],[Math.sin(a)*.18,.18,Math.cos(a)*.13],[Math.sin(a)*.2,.0,Math.cos(a)*.13]],.016,G,{steps:10,s:7,end:.01})}k.at(0,0,0,{s:[1,1,.72]},()=>{k.lathe(0,.32,0,[[0,0],[.19,0],[.2,.03],[.19,.05],[0,.05]],G,26);k.turned(0,.35,0,[[0,0],[.2,0],[.215,.04],[.16,.085],[0,.095]],cloth(p.a),26);for(let i=0;i<6;i++){const a=i/6*tau;k.ball(Math.sin(a)*.11,.435,Math.cos(a)*.11,.01,.008,.01,gem(0xffffff),6)}k.ball(0,.446,0,.012,.009,.012,gem(0xffffff),6)})});
  k.halo(0,1.3,-.1,.6,0xffe2c0);k.halo(.2,1.42,-.2,.062,0xffffff,true);k.halo(-.24,1.15,-.2,.05,0xffffff,true);k.halo(0,1.8,-.2,.062,0xfff3c0,true);k.halo(-.45,.88,0,.037,0xffffff,true)}],
 zspiral:[0xffffff,0,(k,p)=>{
  k.lathe(0,1.42,0,[[0,0],[.3,0],[.32,.02],[.3,.05],[.12,.08],[0,.08]],G,34);k.hoop(0,1.42,0,.47,.012,G,{lie:true,s:46});for(let i=0;i<6;i++){const a=i/6*tau;k.rod(Math.sin(a)*.28,1.43,Math.cos(a)*.28,Math.sin(a)*.47,1.42,Math.cos(a)*.47,.007,G,{s:5})}
  // Two spirals of drops: long ones in the middle, short ones outside.
  k.move(0,1.42,0,{spin:.018},()=>{const tint=[fire,0xffd9ec,fire,0xcfe8ff,0xfff0c4];for(const arm of [0,1])for(let i=0;i<30;i++){const t=i/29,a=arm*pi+t*tau*1.7,r=.49-.44*t,l=.16+1.02*t**1.25,x=Math.sin(a)*r,z=Math.cos(a)*r;k.rod(x,-l,z,x,0,z,.0016,G,{s:3});for(let j=1;j<=2+Math.floor(t*4);j++)bead(k,x,-l*j/(3+Math.floor(t*4)),z,.012,tint[(i+j)%5],5);drop(k,x,-l+.01,z,.027+.01*t,tint[i%5],{n:7})}jewel(k,0,-1.3,0,.075,p.a===0xffffff?fire:p.a,{n:9})});
  for(let i=0;i<8;i++){const a=i/8*tau;k.ball(Math.sin(a)*.24,1.405,Math.cos(a)*.24,.022,.014,.022,glow(0xfff1d0),8)}k.halo(0,1.25,0,.7,0xfff0cc);k.halo(0,.6,0,.55,0xfff3da);for(let i=0;i<7;i++)k.halo(Math.sin(i*2.4)*(.42-.05*i),1.2-.16*i,Math.cos(i*2.4)*(.42-.05*i),.062,i%2?0xffffff:0xffe8c0,true)}],
 zcase:[0xf4e3d0,0,(k,p)=>{
  const c=satin(p.a),w=1.0,d=.4;k.box(0,.05,0,w+.06,.3,d+.06,c,.02);k.box(0,.34,0,w+.09,.03,d+.09,G,.008);k.box(0,.035,0,w+.09,.03,d+.09,G,.008);corners(.45,.17,(x,z)=>k.lathe(x,0,z,[[0,0],[.03,0],[.04,.025],[.025,.04],[0,.04]],G,10));for(const s of sides){k.ribbon([[s*.25-.2,.09],[s*.25+.2,.09],[s*.25+.2,.3],[s*.25-.2,.3]],.003,.008,d+.075,G,true);k.at(0,0,d/2+.04,()=>jewel(k,s*.04,.2,0,.018,0xff6fa5,{n:6,rx:pi/2}))}
  // Back, posts and an arched top.
  k.box(0,.37,-d/2,w,1.36,.024,satin(shade(p.a,.35)),.004);corners(w/2,d/2,(x,z)=>{k.rod(x,.36,z,x,1.74,z,.016,G,{s:9});k.ball(x,1.75,z,.026,.026,.026,G,9)});
  for(const z of sides){const f=Array.from({length:15},(_,i)=>{const a=-1+i/7;return [a*w/2,1.74+.2*(1-a*a),z*d/2]});k.tube(f,.016,G,{steps:26,s:7})}k.weave((u,v)=>{const a=u*2-1;return [a*w/2,1.745+.2*(1-a*a),d/2-v*d]},16,3,c);k.slab(0,0,-d/2-.012,[[-w/2,1.72],[w/2,1.72],...Array.from({length:13},(_,i)=>{const a=1-i/6;return [a*w/2,1.735+.2*(1-a*a)]})],1,1,.024,satin(shade(p.a,.35)),0);k.at(0,1.99,d/2,()=>{k.slab(0,.03,-.012,'heart',.1,.095,.026,gem(0xff5f97),.01);for(const s of sides)k.tube([[s*.05,.01,0],[s*.13,.05,0],[s*.2,-.02,0]],.01,G,{steps:10,s:6})});
  for(const y of [.375,.83,1.27]){k.box(0,y-.012,0,w-.02,.014,d-.02,[0xe6f6ff,'ice'],.003);k.at(0,y-.005,d/2-.012,()=>k.box(0,-.012,0,w-.02,.018,.01,G,.002));k.at(0,y+.41>1.7?1.76:y+.4,-d/2+.05,()=>k.box(0,0,0,w-.12,.012,.02,glow(0xffefc8),.003))}
  // Treasures on the shelves.
  k.at(-.27,.375,.02,()=>{k.lathe(0,0,0,[[0,0],[.075,0],[.06,.02],[.02,.03],[.018,.08],[.03,.1],[0,.1]],G,16);cut(k,0,.1,0,[[.02,0],[.075,.08],[.05,.17],[0,.21]],[0x5fd9b4,0xa8f3dc,0x2fb78d,0xe0fff5],{n:8})});k.at(.04,.375,.03,()=>{jewel(k,0,.11,0,.1,fire,{n:10});claws(k,0,.11,0,.09,6)});k.at(.32,.375,0,()=>{for(let i=0;i<7;i++)spike(k,Math.sin(i*2.4)*.05,0,Math.cos(i*2.4)*.05,.026,.13+.09*((i*3)%4)/3,shade(0xa66bff,.12*(i%4)),{rz:-Math.sin(i*2.4)*.4,rx:Math.cos(i*2.4)*.4})});
  k.at(-.28,.83,0,()=>{k.at(0,.02,0,{rx:-.12},()=>{k.ball(0,.13,0,.09,.12,.09,[0xe8486f,'gloss'],18);for(let i=0;i<4;i++)k.at(0,.13,0,{ry:i*pi/4,s:[1,1.32,1]},()=>k.hoop(0,0,0,.0915,.004,G,{s:26}));k.hoop(0,.13,0,.092,.006,G,{lie:true,s:26})});k.lathe(0,0,0,[[0,0],[.05,0],[.03,.02],[.05,.04],[0,.04]],G,14)});k.at(.02,.83,.02,()=>{k.lathe(0,0,0,[[0,0],[.05,0],[.045,.015],[.014,.03],[.012,.11],[.05,.15],[.062,.24],[.055,.24],[.04,.16],[0,.14]],G,18);for(let i=0;i<6;i++){const a=i/6*tau;jewel(k,Math.sin(a)*.058,.2,Math.cos(a)*.058,.012,stones[i],{n:6,ry:a,rx:pi/2})}});k.at(.3,.83,.0,()=>swan(k,0,-.015,0,.24,0xb5e0ff,{ry:-.9,crown:true}));
  k.at(-.27,1.27,.02,()=>{cushion(k,0,.2,.05,0x7a4fd0);k.lathe(0,.05,0,[[.055,0],[.06,.02],[.052,.02],[.052,0]],G,18);for(let i=0;i<7;i++){const a=i/7*tau;k.at(Math.sin(a)*.056,.068,Math.cos(a)*.056,{ry:a,rx:.2},()=>{k.cyl(0,0,0,.013,.05,G,{top:.002,s:6});k.ball(0,.056,0,.009,.009,.009,gem(i%2?0xff6fa5:0xffffff),6)})}});k.at(.04,1.27,.02,()=>{bloomRose(k,0,.06,0,.085,0xff8fb4,{look:'gem'});k.cyl(0,0,0,.04,.05,G,{top:.06,s:14})});k.at(.31,1.27,.02,()=>{k.lathe(0,0,0,[[0,0],[.05,0],[.03,.02],[.02,.04],[0,.04]],G,14);k.ball(0,.12,0,.08,.08,.08,[0x8fb8ff,'gem'],18);k.at(0,.12,0,{rz:.5},()=>k.hoop(0,0,0,.092,.005,G,{s:24}))});
  k.box(0,.375,d/2,w-.02,1.36,.006,glass(0xf2fbff),.002);for(const s of sides)k.box(s*w/2,.375,0,.006,1.36,d-.02,glass(0xf2fbff),.002);k.rod(0,.37,d/2+.004,0,1.74,d/2+.004,.009,G,{s:7});for(const s of sides)k.ball(s*.035,1.0,d/2+.02,.014,.022,.014,G,8);
  for(const y of [.62,1.06,1.5])k.halo(0,y,.05,.42,0xffe8bc);k.halo(.05,.55,.26,.062,0xffffff,true);k.halo(-.25,1.42,.26,.05,0xffffff,true);k.halo(.3,1.12,.26,.05,0xe0f2ff,true);k.halo(0,2.06,.24,.056,0xffe0ee,true)}]
 }
}
