// The second round of fine pieces for Tổ Ấm: lamps, a fireplace, a wall of fish
// and lights for the garden. They stand on the shelves "Lấp lánh" and "Cảnh ngoài
// trời" and use the brushes of nest-models.js and nest-cuts.js.
export function treats({pi,tau,sides,shade,around,glow,glass,gloss,cloth,wood,metal,G,S,K,W,sun,leaf1,leaf2,leaf3,bark,
 gem,pearl,soft,ice,satin,rose,white,stones,fire,cut,jewel,drop,bead,spike,star,petal,bloomRose,smallRose,rock,crescent,lily,koi,tuft}){
 const foam=[0xf4fdff,'soft'],night=[0x232a5c,'satin'];
 const ring=(n,r,fn,from=0)=>around(n,r,fn,from);
 // Tongues of fire, one inside the other, that flicker.
 const tongue=(k,x,z,r,h,c,turn)=>k.weave((u,v)=>{const a=u*tau,q=r*Math.sin(pi*Math.min(1,.2+v*.8))**.8*(1-v*.35),off=h*.16*Math.sin(v*4+turn)*v;return [x+Math.sin(a)*q+off,h*v,z+Math.cos(a)*q+off*.6]},9,8,glow(c));
 const blaze=(k,x,y,z,s,phase=0,c=[0xff7a2c,0xffb030,0xfff0a0])=>[[5,.085,.075,.3],[3,.045,.07,.42],[1,0,.05,.54]].forEach(([n,R,r,h],i)=>k.move(x,y,z,{pulse:.06+.03*i,rate:6+i*1.7,phase:phase+i},()=>{for(let j=0;j<n;j++){const a=j/n*tau+phase+i;tongue(k,Math.sin(a)*R*s,Math.cos(a)*R*s,r*s,h*s*(1-.22*(j%2)),c[i],a)}}));
 // A fish that looks along +x or -x, seen from the front of a tank.
 const fish=(k,x,y,z,s,c,c2,to=1)=>k.at(x,y,z,{s,ry:to<0?pi:0},()=>{k.ball(0,0,0,.1,.065,.035,gloss(c),12);k.ball(.045,0,0,.03,.063,.036,gloss(c2),9);k.at(-.115,0,0,()=>{k.ball(-.01,.03,0,.04,.028,.008,gloss(c2),7);k.ball(-.01,-.03,0,.04,.028,.008,gloss(c2),7)});k.ball(-.01,.065,0,.05,.022,.007,gloss(c2),7);for(const q of sides){k.ball(.066,.014,q*.029,.012,.012,.008,W,6);k.ball(.07,.014,q*.035,.006,.006,.005,K,5)}});
 // A cluster of blossom at the end of a twig.
 const blossom=(k,x,y,z,r,c,i,look='soft')=>k.at(x,y,z,{rx:.7*Math.sin(i*2.1),rz:.7*Math.cos(i*1.7),ry:i},()=>{for(let j=0;j<5;j++){const a=j/5*tau;k.ball(Math.sin(a)*r*.6,0,Math.cos(a)*r*.6,r*.46,r*.16,r*.46,[c,look],5)}k.ball(0,r*.12,0,r*.24,r*.2,r*.24,glow(0xffe28a),6)});
 return {
 // ---- For the rooms ---------------------------------------------------------------
 zfiber:[0x6fb8ff,0,(k,p)=>{
  k.turned(0,0,0,[[0,0],[.12,0],[.13,.03],[.08,.07],[.05,.12],[.07,.17],[0,.18]],[0xf6f2ff,'pearl'],26);k.hoop(0,.035,0,.13,.008,G,{lie:true,s:26});k.ball(0,.17,0,.05,.035,.05,glow(0xffffff),12);
  const c=[p.a,0xff8fd8,0xa58bff,0x7fe8ff,0xffffff];
  for(const [n,o,part] of [[26,0,0],[24,1.3,1]])k.move(0,0,0,{axis:'y',sway:.09,rate:.7,phase:part*2},()=>{for(let i=0;i<n;i++){const a=(i+o)*2.4,q=.25+.75*((i*7)%n)/n,R=.23*q,h=.56-.26*q*q,x=Math.sin(a),z=Math.cos(a);k.tube([[x*.02,.17,z*.02],[x*R*.35,h*.92,z*R*.35],[x*R*.8,h,z*R*.8],[x*R,h-.05-.07*q,z*R]],.0032,ice(shade(c[i%5],.35)),{steps:13,s:3});k.ball(x*R,h-.05-.07*q,z*R,.0115,.0115,.0115,glow(c[i%5]),6)}});
  k.halo(0,.4,0,.42,p.a);k.stars(9,.46,.5,.46,0xffffff,.05)
 }],
 zneon:[0xff6fc4,0,(k,p)=>{
  // A crescent, clouds and a shooting star, bent from tubes of light.
  const t=(pts,c,r=.018)=>k.tube(pts.map(([x,y])=>[x,y,.05]),r,glow(c),{steps:pts.length*2,s:7}),bend=(x,y,r,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const q=a+(b-a)*i/n;return [x+Math.cos(q)*r,y+Math.sin(q)*r]});
  // Two circles that cross make the moon. Three bows on a line make the cloud.
  const [x0,y0,r0,x1,y1,r1]=[-.14,.48,.38,.05,.55,.3],d=Math.hypot(x1-x0,y1-y0),to=Math.atan2(y1-y0,x1-x0),h0=Math.acos((d*d+r0*r0-r1*r1)/(2*d*r0)),h1=Math.acos((d*d+r1*r1-r0*r0)/(2*d*r1));
  t(bend(x0,y0,r0,to+h0,to+tau-h0,24),0xffd76a);t(bend(x1,y1,r1,to+pi-h1,to+pi+h1,16),0xffd76a);
  t([[-.52,.06],[-.3,.06],[-.06,.06]],0x7fd8ff);t(bend(-.49,.13,.075,-pi*.62,-pi*1.62),0x7fd8ff);t(bend(-.33,.2,.13,pi*.92,pi*.1),0x7fd8ff);t(bend(-.12,.15,.095,pi*.62,-pi*.42),0x7fd8ff);
  for(let i=0;i<3;i++)t([[.24-.03*i,.5-.02*i+.05*i],[.05-.02*i,.33+.05*i]],[p.a,0xc79bff,0x7fd8ff][i],.011);
  k.slab(.33,.62,.035,'star',.3,.3,.02,glow(p.a),.004);k.slab(.33,.62,.058,'star',.16,.16,.012,glow(0xffffff),.003);for(let i=0;i<3;i++)t([[.24-.03*i,.5-.02*i+.05*i],[.05-.02*i,.33+.05*i]],[p.a,0xc79bff,0x7fd8ff][i],.011);
  k.slab(.05,.8,.045,'star',.1,.1,.014,glow(0xffffff),.003);k.slab(.5,.36,.045,'star',.12,.12,.014,glow(0xffd76a),.003);
  k.slab(.32,.17,.04,'heart',.2,.18,.02,glow(0xff5f9f),.004);for(const [x,y] of [[-.46,.46],[.18,.62],[-.3,.11],[.32,.1]])k.rod(x,y,0,x,y,.045,.008,S,{s:6});
  k.halo(-.2,.5,.12,.6,0xffd76a);k.halo(.33,.5,.12,.5,p.a)
 }],
 zplume:[0xffc4da,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.2,0],[.21,.02],[.17,.05],[.05,.08],[.03,.12]],G,26);k.tube([[0,.1,0],[.03,.5,0],[-.02,.95,0],[0,1.32,0]],.02,G,{steps:12,s:8});for(const y of [.42,.86])k.ball(0,y,0,.035,.035,.035,pearl(p.a),10);
  k.lathe(0,1.3,0,[[0,0],[.05,.02],[.07,.06],[.03,.09]],G,14);k.ball(0,1.44,0,.075,.085,.075,glow(0xfff0c8),14);
  // Ostrich plumes that bow outwards in three rows.
  for(const [n,r,h,l,o,part] of [[9,.4,1.52,.62,0,0],[7,.28,1.7,.5,.4,1],[5,.13,1.82,.36,.2,2]])k.move(0,0,0,{axis:'y',sway:.035,rate:.8,phase:part*1.3},()=>{for(let i=0;i<n;i++){const a=i/n*tau+o,c=[p.a,shade(p.a,.45),0xffffff][(i+part)%3];k.at(0,0,0,{ry:a},()=>{
   const at=u=>[0,1.36+(h-1.36)*Math.sin(u*pi*.62)*1.08-.3*l*u**3,r*1.08*u];k.tube([0,.35,.7,1].map(at),.008,G,{steps:8,s:5,end:.003});
   for(let j=0;j<9;j++){const u=.16+j*.095,[,y,z]=at(u),w=.115*Math.sin(pi*(.2+.72*u))+.02;k.ball(0,y,z,w,.02+.012*(j%2),.05,cloth(shade(c,j%2?.12:0)),7)}const [,y,z]=at(1);k.ball(0,y-.02,z,.045,.05,.03,cloth(shade(c,.2)),8)})}});
  k.halo(0,1.5,0,.9,0xffe0c0)
 }],
 zpeony:[0xff86a8,0,(k,p)=>{
  k.turned(0,0,0,[[0,0],[.13,0],[.14,.03],[.11,.07],[.17,.2],[.2,.34],[.17,.46],[.1,.54],[.12,.6],[.14,.62],[.1,.61],[0,.5]],pearl(0xfdf8f0),34);
  for(const [y,r] of [[.03,.142],[.545,.104],[.61,.135]])k.hoop(0,y,0,r,.009,G,{lie:true,s:30});for(let i=0;i<14;i++){const a=i/14*tau;k.at(Math.sin(a)*.193,.33,Math.cos(a)*.193,{ry:a},()=>{k.ball(0,.05,0,.026,.055,.006,G,7);k.ball(0,-.05,0,.02,.04,.006,[p.a,'satin'],6)})}
  for(let i=0;i<5;i++)bead(k,Math.sin(i/5*tau)*.115,.075,Math.cos(i/5*tau)*.115,.018,stones[i]);
  const heads=[[0,1.0,0,.19,0],[.22,.86,.09,.165,1],[-.21,.88,.08,.165,2],[.07,.82,.24,.15,3],[-.1,.85,-.2,.155,2],[.17,.92,-.15,.14,0],[-.12,.74,.25,.11,1]];
  for(const [x,y,z,r,i] of heads){k.tube([[x*.2,.55,z*.2],[x*.6,(y+.5)/2,z*.6],[x,y,z]],.009,leaf2,{steps:6,s:5});bloomRose(k,x,y-.03,z,r,[p.a,0xffc2d2,0xfff0f2,shade(p.a,-.18)][i],{rx:z*2.2,rz:-x*2.2})}
  for(let i=0;i<14;i++)k.leaf(0,.62,0,.24+.05*(i%3),.085,i*2.4,.55+.3*((i*5)%7)/7,[leaf1,leaf2,leaf3][i%3],.7);for(let i=0;i<9;i++){const a=i*2.4+.5,h=.92+.12*(i%3);k.tube([[0,.6,0],[Math.sin(a)*.14,h*.85,Math.cos(a)*.14],[Math.sin(a)*.27,h,Math.cos(a)*.27]],.004,G,{steps:6,s:4});k.ball(Math.sin(a)*.27,h,Math.cos(a)*.27,.018,.018,.018,G,7)}
 }],
 zlotusrug:[0xf4c65c,0,(k,p)=>{
  const lay=(r,c,y,n,wide,tip,from=0)=>{for(let i=0;i<n;i++){const a=from+i/n*tau,pts=[[0,.1],[wide*.55,.38],[wide,.68],[wide*.62,.88],[0,tip],[-wide*.62,.88],[-wide,.68],[-wide*.55,.38]];k.face(pts.map(([x,z])=>[(Math.cos(a)*x+Math.sin(a)*z)*r,y,(-Math.sin(a)*x+Math.cos(a)*z)*r]).reverse(),c)}};
  k.cyl(0,0,0,1.3,.008,cloth(0x3a2458),{s:52,b:.002});lay(1.5,cloth(p.a),.0095,16,.17,1);lay(1.44,cloth(0xfff4e0),.0108,16,.13,1);lay(1.22,cloth(shade(p.a,-.12)),.012,16,.17,1,pi/16);lay(1.16,cloth(0xffc9dc),.0133,16,.135,1,pi/16);lay(.86,cloth(p.a),.0146,12,.23,1);lay(.8,cloth(0xff9cc0),.0159,12,.18,1);lay(.5,cloth(p.a),.0172,8,.34,1);lay(.45,cloth(0xfff4e0),.0185,8,.27,1);
  k.cyl(0,.012,0,.15,.0085,metal(p.a),{s:22,b:.002});ring(16,1.02,(x,z)=>k.ball(x,.014,z,.022,.006,.022,G,6),pi/16)
 }],
 zbubble:[0x7fd4ff,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.25,0],[.26,.03],[.24,.12],[.19,.2],[.17,.22],[0,.22]],[0xf6f2ff,'pearl'],30);k.hoop(0,.21,0,.18,.012,G,{lie:true,s:28});
  k.cyl(0,.22,0,.13,1.6,soft(shade(p.a,.05)),{s:24});for(let i=0;i<6;i++)k.cyl(0,.22+i*.266,0,.133,.266,soft([0x8f7bff,0x7fa0ff,p.a,0x8feaf0,0xffb3e0,0xff8fc8][i]),{s:24,b:.001});k.cyl(0,.22,0,.165,1.6,glass(0xffffff),{s:26});
  for(let i=0;i<10;i++)k.move(Math.sin(i*2.4)*.03,.24,Math.cos(i*2.4)*.03,{rise:1.52,rate:.13+.03*(i%4),phase:i*.29},()=>{const r=.026+.012*(i%3);k.ball(Math.sin(i)*.115,0,Math.cos(i)*.115,r,r,r,glow(0xffffff),8);k.ball(-Math.sin(i)*.11,.1,-Math.cos(i)*.115,r*.6,r*.6,r*.6,glow(0xffffff),7)});
  k.lathe(0,1.8,0,[[.17,0],[.19,.02],[.18,.07],[.11,.13],[0,.15]],[0xf6f2ff,'pearl'],28);k.hoop(0,1.82,0,.185,.011,G,{lie:true,s:28});star(k,0,1.96,0,.05,0xffd34d);k.halo(0,.6,0,.8,p.a);k.halo(0,1.4,0,.8,0xffb3e0)
 }],
 zblossom:[0xffa3c8,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.3,0],[.32,.05],[.3,.24],[.33,.28],[.28,.3],[.26,.24],[0,.24]],pearl(0xfdf3f6),30);k.hoop(0,.27,0,.32,.012,G,{lie:true,s:30});k.hoop(0,.05,0,.316,.01,G,{lie:true,s:30});k.ball(0,.23,0,.26,.05,.26,cloth(0x7fb85e),14);
  const c=0x7a5566,tips=[];k.tube([[0,.2,0],[.07,.5,.02],[-.05,.85,0],[.02,1.2,.02]],.06,c,{steps:14,s:9,end:.034});k.tube([[.05,.22,.04],[-.04,.5,.06],[.05,.85,-.05],[0,1.15,0]],.036,shade(c,.14),{steps:14,s:7,end:.018});
  for(let i=0;i<9;i++){const a=i*2.4,h=.78+i*.055,R=.6-.03*i,x=Math.sin(a)*R,z=Math.cos(a)*R,y=h+.42+.05*i;k.tube([[0,h,0],[x*.45,h+.16,z*.45],[x*.85,y-.06,z*.85],[x*1.05,y-.02,z*1.05]],.021,c,{steps:9,s:6,end:.006});for(let j=0;j<7;j++){const t=.38+j*.115,b=a+(j%2?.26:-.26);tips.push([Math.sin(b)*R*t*1.08,h+(y-h)*Math.sin(t*1.5)*.98+.05*(j%2),Math.cos(b)*R*t*1.08])}}
  tips.forEach(([x,y,z],i)=>{blossom(k,x,y+.02,z,.09+.014*(i%3),[p.a,shade(p.a,.4),0xffffff][i%3],i);if(i%3===0)blossom(k,x+.06,y+.07,z-.05,.062,shade(p.a,.25),i+3)});
  for(let i=0;i<7;i++){const [x,y,z]=tips[i*6+3];k.move(x,y,z,{axis:i%2?'x':'z',sway:.13,rate:1.1,phase:i},()=>{k.rod(0,-.2,0,0,0,0,.003,G,{s:4});k.ball(0,-.235,0,.034,.042,.034,glow(0xffe3a8),9)})}
  for(let i=0;i<4;i++)k.move(Math.sin(i*1.7)*.4,1.5,Math.cos(i*1.7)*.4,{rise:-1.15,rate:.12,phase:i*.25},()=>k.ball(0,0,0,.028,.006,.02,[p.a,'soft'],6));k.halo(0,1.45,0,1.1,p.a)
 }],
 zcourt:[0xffffff,0,(k,p)=>{
  // Two tiers of arms, candles and strings of stones.
  k.lathe(0,1.4,0,[[0,0],[.06,.0],[.14,.07],[.15,.1],[0,.1]],G,22);for(let i=0;i<6;i++)k.at(0,1.17+i*.045,0,{ry:i%2?pi/2:0},()=>k.hoop(0,0,0,.022,.006,G,{s:9}));
  k.turned(0,.34,0,[[0,0],[.05,.03],[.09,.12],[.05,.24],[.035,.36],[.08,.46],[.045,.58],[.03,.72],[.05,.84],[0,.86]],G,20);k.ball(0,.62,0,.07,.075,.07,[p.a===0xffffff?0xbfe2ff:p.a,'gem'],14);
  for(const [n,R,y,o,r] of [[8,.7,.56,0,.06],[5,.4,.92,.3,.05]]){k.hoop(0,y+.06,0,R*.52,.012,G,{lie:true,s:32});for(let i=0;i<n;i++){const a=i/n*tau+o;k.at(0,y,0,{ry:a},()=>{
   k.tube([[0,.06,.03],[0,-.06,R*.35],[0,-.09,R*.72],[0,.02,R],[0,.06,R]],.014,G,{steps:16,s:7});k.tube([[0,-.06,R*.35],[0,.05,R*.42],[0,.06,R*.55],[0,0,R*.52]],.008,G,{steps:8,s:5});
   k.lathe(0,.05,R,[[0,0],[.025,0],[r,.03],[r*.95,.035],[0,.02]],G,14);k.cyl(0,.075,R,.018,.13,[0xfffaf0,'soft'],{s:9});k.lathe(0,.205,R,[[0,0],[.017,.018],[.013,.045],[0,.08]],glow(0xffcb6a),8);k.halo(0,.25,R,.2,0xffd890);
   for(let j=0;j<3;j++){const b=(j-1)*1.1;drop(k,Math.sin(b)*r*.9,.045,R+Math.cos(b)*r*.7,.02+.004*(j===1),fire)}
   const m=6;for(let j=0;j<=m;j++){const u=j/m,t=u*tau/n,q=.13*Math.sin(pi*u);bead(k,Math.sin(t)*R,.03-q,Math.cos(t)*R,.02,fire[j%6])}
  })}}
  // A bowl of stones underneath and rays of beads up to the crown.
  for(let j=0;j<5;j++)around(16-j*3,.3-j*.062,(x,z,a,i)=>drop(k,x,.44-j*.035,z,.03-.002*j,fire,{ry:a}),j*.3);k.hoop(0,.45,0,.3,.012,G,{lie:true,s:32});jewel(k,0,.24,0,.055,fire);drop(k,0,.2,0,.03,fire);
  for(let i=0;i<10;i++){const a=i/10*tau;for(let j=0;j<9;j++){const u=j/8,R=.3*(1-u)**1.7+.05;bead(k,Math.sin(a)*R,.46+u*.7,Math.cos(a)*R,.019,fire[(i+j)%6],4)}}k.halo(0,.6,0,1.1,0xfff0d0);k.stars(12,1.3,.9,1.3,0xffffff,.09)
 }],
 zhalo:[0xffb8dd,0,(k,p)=>{
  k.box(0,0,0,.72,.07,.36,[0xf8f4ff,'satin'],.03);k.box(0,.07,0,.5,.05,.26,G,.02);
  // Rings that stand inside one another, all lit from within.
  for(const [r,c,w,sp] of [[.86,p.a,.034,0],[.64,0xc9a6ff,.026,.07],[.44,0x9fdcff,.022,-.1]])(sp?fn=>k.move(0,1,0,{axis:'y',spin:sp},fn):fn=>k.at(0,1,0,fn))(()=>{k.hoop(0,0,0,r,w,glow(c),{s:60});k.hoop(0,0,0,r+w*.9,w*.5,G,{s:60})});
  k.move(0,1,0,{bob:.05,rate:1.1},()=>{k.ball(0,0,0,.17,.17,.17,pearl(0xfff7ec),24);k.at(0,0,0,{rx:1.25,rz:.3},()=>{k.hoop(0,0,0,.27,.02,[0xffd98a,'soft'],{s:36});k.hoop(0,0,0,.315,.008,[0xffffff,'soft'],{s:36})})});
  for(let i=0;i<3;i++)k.move(0,1,0,{axis:'z',ride:[[.75,0,.05],[-.54,.1,0],[.1,.54,0]][i],spin:[.08,-.1,.06][i]},()=>{const s=[.055,.045,.04][i];k.ball(0,0,0,s,s,s,glow([0xffe08a,0xff9fd0,0xffffff][i]),12);k.halo(0,0,0,.2,0xffffff)});
  for(let i=0;i<8;i++){const a=i*2.4;smallRose(k,Math.sin(a)*.27,.075,Math.cos(a)*.12,.05,[0xffffff,p.a,0xffe0ee][i%3],{rx:.3*Math.cos(a),rz:-.3*Math.sin(a)})}for(let i=0;i<8;i++)k.leaf(Math.sin(i*2.4)*.26,.08,Math.cos(i*2.4)*.12,.13,.05,i*2.4,.5,leaf1,.6);k.halo(0,1,.1,1.1,p.a);k.stars(10,1.4,1.7,.3,0xffffff,.08)
 }],
 zastro:[0x3f5fd0,0,(k,p)=>{
  k.at(0,.6,.02,()=>{
   k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,-.02,0,.58,.05,night,{s:52}));k.hoop(0,0,.035,.58,.022,G,{s:60});k.hoop(0,0,.04,.5,.008,G,{s:56});
   for(let i=0;i<12;i++){const a=i/12*tau;k.at(Math.sin(a)*.54,Math.cos(a)*.54,.04,()=>i%3?k.ball(0,0,0,.013,.013,.008,G,7):k.slab(0,0,0,'star',.075,.075,.012,[0xffe08a,'soft']))}
   k.slab(0,.0,.034,'flower',.92,.92,.006,[shade(p.a,-.35),'satin'],.002);for(let i=0;i<34;i++){const a=i*2.4,r=.09+.38*Math.sqrt((i+.5)/34);k.ball(Math.sin(a)*r,Math.cos(a)*r,.044,.0055+.004*(i%3),.0055+.004*(i%3),.004,glow([0xffffff,0xffe7a8,0xbfe2ff][i%3]),5)}
   for(let i=0;i<8;i++){const a=i/8*tau;k.at(0,0,.045,{rz:a},()=>k.slab(0,.19,0,[[-.028,-.09],[0,.1],[.028,-.09]],1,1,.008,G,.002))}k.ball(0,0,.055,.105,.105,.035,[0xffd35c,'soft'],20);
   // The planets run round on rings of their own.
   for(const [r,s,c,sp] of [[.2,.026,0x9fdcff,.05],[.29,.034,0xff8fb0,-.032],[.38,.04,0x7fe0b8,.021],[.455,.03,0xc9a6ff,-.014]]){k.hoop(0,0,.052,r,.0035,G,{s:44});k.move(0,0,.062,{axis:'z',ride:[0,r,0],spin:sp},()=>{k.ball(0,0,0,s,s,s*.7,gloss(c),12);if(c===0x7fe0b8)k.at(0,0,0,{rx:1.1,rz:.4},()=>k.hoop(0,0,0,s*1.5,.005,G,{s:20}))})}
   k.move(0,0,.078,{axis:'z',spin:-.01},()=>{k.slab(0,.17,0,[[-.013,-.17],[-.02,.1],[0,.2],[.02,.1],[.013,-.17]],1,1,.01,G,.002)});k.move(0,0,.09,{axis:'z',spin:-.0833},()=>{k.slab(0,.2,0,[[-.007,-.26],[-.009,.17],[0,.25],[.009,.17],[.007,-.26]],1,1,.008,[0xffe9b0,'soft'],.002);k.slab(0,.42,0,'moon',.07,.07,.01,[0xffffff,'soft'])});k.ball(0,0,.1,.022,.022,.014,G,10)
  });k.halo(0,.6,.14,.45,0xffd98a)
 }],
 zwhale:[0x5f8fff,0,(k,p)=>{
  k.lathe(0,1.0,0,[[.0,0],[.1,.01],[.11,.05],[0,.05]],G,18);
  k.move(0,.42,0,{axis:'y',sway:.16,rate:.5,bob:.035,beat:.9},()=>{
   for(const [x,z] of [[-.3,0],[.22,0]])k.rod(x,.18,z,x*.35,.56,z,.004,G,{s:4});
   k.at(0,0,0,{ry:pi/2},()=>{
    // The body: round in front, thin at the tail, a pale belly with folds.
    const L=v=>-.62+v*1.2,R=v=>v<.55?.03+.205*Math.sin(pi/2*v/.55)**1.4:.235*Math.sqrt(Math.max(0,1-((v-.55)/.45)**2.6)),Y=v=>.16*(1-v)**2.4;
    k.weave((u,v)=>{const a=-u*tau,r=R(v);return [Math.sin(a)*r,Y(v)+Math.cos(a)*r*.86,L(v)]},26,24,soft(shade(p.a,-.22)));
    k.weave((u,v)=>{const w=.22+v*.75,a=pi-(u-.5)*2.1*Math.sqrt(Math.min(1,v*3)),r=R(w)*1.012;return [Math.sin(a)*r,Y(w)+Math.cos(a)*r*.87,L(w)]},14,16,soft(0xe6ecff));for(let i=-3;i<4;i++)k.tube([.45,.6,.75,.88].map(w=>{const a=pi+i*.24,r=R(w)*1.02;return [Math.sin(a)*r,Y(w)+Math.cos(a)*r*.87,L(w)]}),.0045,0x8fa6e8,{steps:8,s:4});
    for(const s of sides){k.at(0,.17,-.63,{ry:s*.95,rx:.28},()=>k.ball(0,0,-.13,.075,.018,.16,soft(shade(p.a,-.1)),12));k.at(s*.19,-.1,.2,{rz:-s*.55,ry:-s*.5},()=>k.ball(s*.13,0,0,.17,.018,.07,soft(shade(p.a,-.12)),12));k.ball(s*.2,.0,.38,.018,.022,.014,gloss(K),8);k.ball(s*.206,.008,.386,.006,.006,.005,W,5);k.at(s*.186,-.055,.45,{ry:s*.9},()=>k.hoop(0,.012,0,.035,.005,0x33406e,{s:9,arc:1.8,from:pi-.9}))}
    for(let i=0;i<44;i++){const v=.12+.8*((i*17)%44)/44,a=(((i*7)%23)/23-.5)*3.7,r=R(v)*1.01;k.ball(Math.sin(a)*r,Y(v)+Math.cos(a)*r*.86,L(v),.006+.005*(i%3),.006+.005*(i%3),.006+.005*(i%3),glow([0xffffff,0xffe7a8,0xffc6f0,0xa8ecff][i%4]),5)}
    k.tube([[0,.2,.3],[0,.3,.3],[0,.36,.28]],.012,ice(0xdff4ff),{steps:5,s:6});for(let i=0;i<7;i++){const a=i/7*tau;k.tube([[0,.35,.28],[Math.sin(a)*.06,.42,.28+Math.cos(a)*.06],[Math.sin(a)*.11,.35,.28+Math.cos(a)*.11]],.006,ice(0xdff4ff),{steps:6,s:4});k.ball(Math.sin(a)*.11,.34,.28+Math.cos(a)*.11,.012,.014,.012,glow(0xffffff),6)}
   })});
  for(let i=0;i<7;i++){const a=i/7*tau+.3,l=.14+.09*(i%3);k.rod(Math.sin(a)*.09,1.0,Math.cos(a)*.09,Math.sin(a)*.5,1.01,Math.cos(a)*.36,.005,G,{s:4});k.move(Math.sin(a)*.5,1.01,Math.cos(a)*.36,{axis:'x',sway:.06,rate:.9,phase:i},()=>{k.rod(0,-l,0,0,0,0,.003,G,{s:4});i%3===1?k.slab(0,-l-.06,-.012,'moon',.12,.12,.024,glow(0xffe08a)):star(k,0,-l-.05,0,.055,[0xffe08a,0xfff3c4],{look:'glow'});k.halo(0,-l-.05,0,.2,0xffe08a)})}
  k.halo(0,.42,0,1,p.a);k.stars(10,1.5,.8,1,0xffffff,.08)
 }],
 zhearth:[0xb58cff,0,(k,p)=>{
  const marble=[0xfbf5ff,'pearl'];k.box(0,0,0,1.78,.08,.64,marble,.02);k.box(0,.08,-.24,1.5,1.12,.12,marble,.01);
  for(const s of sides){k.box(s*.67,.08,-.02,.28,1.1,.46,marble,.02);k.box(s*.67,.08,.2,.2,.96,.06,[shade(p.a,.62),'pearl'],.02);for(let i=0;i<5;i++)jewel(k,s*.67,.22+i*.19,.24,.042,[p.a,shade(p.a,.4),0xffc6ec],{rx:pi/2});k.box(s*.67,1.04,.0,.34,.05,.52,G,.014)}
  k.box(0,.9,-.02,1.06,.28,.44,marble,.02);k.slab(0,.875,.205,[[-.52,0],[.52,0],[.4,.16],[0,.24],[-.4,.16]],1,1,.02,G,.006);k.box(0,1.18,-.0,1.76,.075,.6,marble,.025);k.box(0,1.165,0,1.7,.02,.56,G,.006);
  k.box(0,.08,-.17,1.06,.82,.03,[0x2b2140,'satin'],.004);for(const s of sides)k.box(s*.515,.08,.0,.03,.82,.34,[0x2b2140,'satin'],.004);
  // Violet fire that burns among crystals instead of wood.
  k.lathe(0,.08,.04,[[0,0],[.4,0],[.42,.03],[.36,.07],[0,.06]],G,28,.5);for(let i=0;i<16;i++){const a=i*2.4,r=.36*Math.sqrt((i+.5)/16);cut(k,Math.sin(a)*r,.14,.04+Math.cos(a)*r*.42,[[0,-.05],[.05,0],[.035,.045],[0,.06]],[p.a,0xff9fd8,0x9fdcff,0xffffff],{n:5,rough:.2})}
  for(const [x,s,ph] of [[0,1.15,0],[-.2,.8,1.3],[.2,.85,2.4]])blaze(k,x,.17,.03,s*.95,ph,[p.a,0xff9ad0,0xfff0c8]);
  // Crystals and roses on the shelf, a mirror of ice behind.
  for(const [x,h,r] of [[-.72,.3,.05],[-.62,.2,.045],[-.8,.18,.04],[.72,.32,.05],[.63,.19,.045],[.8,.22,.04]])spike(k,x,1.25,-.04,r,h,[p.a,shade(p.a,.45),0xffc6ec,0xbfe6ff],{rz:-x*.12});for(let i=0;i<9;i++)smallRose(k,-.4+i*.1,1.255,.05+.05*(i%2),.052,[0xffffff,0xffc2de,shade(p.a,.4)][i%3]);k.ball(0,1.4,-.06,.13,.13,.13,glass(0xffffff),18);k.ball(0,1.4,-.06,.07,.07,.07,glow(shade(p.a,.3)),12);k.lathe(0,1.25,-.06,[[0,0],[.09,0],[.07,.03],[0,.03]],G,14);
  k.halo(0,.42,.2,.9,p.a);k.stars(8,1.5,1.2,.4,0xffffff,.07)
 }],
 zreef:[0x35b8e0,0x4a3b6b,(k,p)=>{
  const w=2.6,sand=0xf6dfae;k.box(0,0,0,w,.42,.6,[p.w,'satin'],.03);k.box(0,.36,.0,w+.0,.04,.6,G,.01);for(let i=0;i<4;i++)k.box(-.96+i*.64,.05,.302,.58,.27,.016,[p.wl,'satin'],.01);for(let i=0;i<4;i++)k.slab(-.96+i*.64,.185,.31,'star',.09,.09,.02,G);
  k.box(0,2.02,0,w,.18,.6,[p.w,'satin'],.03);k.box(0,2.0,0,w,.03,.6,G,.008);for(const s of sides)k.box(s*(w/2-.03),.4,0,.06,1.62,.58,[p.w,'satin'],.012);
  for(let i=0;i<5;i++)k.box(0,.42+i*.316,-.26,w-.1,.317,.02,soft([0x1c5fb0,0x2478c8,0x2f93dc,0x43b0ea,0x6fd0f4][i]),.001);k.box(0,1.975,-.02,w-.2,.025,.4,glow(0xeafcff),.004);k.weave((u,v)=>[(u*2-1)*(w/2-.06),.46+.05*Math.sin(u*9)+.03*Math.sin(u*21+v*3),.27-v*.52],34,4,sand);
  // Corals: fans, tubes, brains and grass that sways.
  const fan=(x,z,s,c)=>k.at(x,.48,z,{s},()=>{for(let i=0;i<9;i++){const a=(i-4)*.24;k.tube([[0,0,0],[Math.sin(a)*.22,.22+.04*(i%2),0],[Math.sin(a*1.25)*.44,.5-.09*Math.abs(a),.02*(i%2)]],.022,soft(shade(c,.08*(i%3))),{steps:8,s:5,end:.012});k.ball(Math.sin(a*1.25)*.44,.5-.09*Math.abs(a),.02*(i%2),.024,.024,.022,soft(shade(c,.4)),6)}});
  fan(-.8,-.1,.95,0xff7fa8);fan(.78,-.12,1.05,0xffa24d);fan(.12,-.16,.85,0xc58bff);
  for(const [x,z,r,c] of [[-.45,.05,.15,0xffd35c],[.55,.06,.13,0xff9ad0],[-1.1,.12,.11,0x7fe0c0],[1.12,.13,.1,0xff7f8f]]){k.ball(x,.52,z,r,r*.75,r*.9,soft(c),14);for(let i=0;i<9;i++){const a=i*2.4,q=.75*Math.sqrt(i/9);k.ball(x+Math.sin(a)*r*q,.52+r*.74*Math.sqrt(1-q*q),z+Math.cos(a)*r*.9*q,r*.13,r*.08,r*.13,soft(shade(c,.4)),5)}}
  for(const [x,c] of [[-.62,0x9a7bff],[.34,0x35d0c0]])for(let i=0;i<5;i++)k.cyl(x+(i%3-1)*.055,.48,-.06+.05*(i%2),.03,.16+.07*((i*3)%5),soft(shade(c,.1*i)),{top:.036,s:9});
  for(const [x,z] of [[-.28,-.12],[.76,-.14],[-1.2,-.12]])k.move(x,.47,z,{axis:'z',sway:.06,rate:1.1,phase:x*3},()=>{for(let i=0;i<5;i++){const q=(i-2)*.045,h=.5+.17*((i*3)%5)/2;k.tube([[q,0,0],[q+.04,h*.4,.01],[q-.03,h*.75,0],[q+.03,h,.01]],.014,soft(i%2?0x55c878:0x8fdc6a),{steps:9,s:5,end:.004})}});
  k.at(.03,.49,.12,{rx:-.35},()=>k.slab(0,0,0,'star',.17,.17,.03,cloth(0xff8a5c)));for(const [x,z,r] of [[-.12,.16,.045],[.3,.18,.035],[.86,.17,.04]])k.ball(x,.49,z,r,r*.7,r,pearl(0xffe3ee),8);
  // Fish that swim up and down behind the glass.
  const shoal=[[.0,1.5,.08,1.5,0xff8a2c,W,1,.05],[-.3,1.12,.12,1.2,0xffd23c,0x35b6f0,-1,.042],[.35,1.22,.0,1.7,0x5f7bff,0xffd35c,1,.036],[0,.92,.14,1,0xff5f8f,W,-1,.06],[-.1,1.72,.02,1.1,0xb37bff,0xffc6f0,1,.046]];
  shoal.forEach(([x,y,z,s,c,c2,to,sp],i)=>{for(let j=0;j<(i===3?3:1);j++)k.move(0,y+.1*j*(j%2?1:-.8),z*.4,{axis:'z',sway:.5+.12*(i%2),rate:.34+sp*3,phase:i*1.7+j*.35,ride:[0,-1.55,0]},()=>k.at(0,1.55,0,()=>fish(k,0,0,(z-.06)*.6+.03*j,s,c,c2,to)))});
  for(let i=0;i<8;i++)k.move(-.7+(i%2)*1.35,.6,.05,{rise:1.35,rate:.2+.03*(i%3),phase:i*.23},()=>k.ball(.03*Math.sin(i*3),0,0,.014+.006*(i%3),.014+.006*(i%3),.014,glow(0xffffff),7));
  k.box(0,.42,.0,w-.12,1.57,.54,glass(p.a),.004);k.halo(0,1.2,.4,1.4,0x8fe8ff)
 }],
 // ---- For the garden ----------------------------------------------------------------
 yjewel:[0x9fdcff,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.16,0],[.17,.03],[.1,.07],[.04,.1],[.028,.5],[.05,.54],[.11,.58],[0,.58]],G,20);for(let i=0;i<5;i++){const a=i/5*tau;k.tube([[Math.sin(a)*.1,.57,Math.cos(a)*.1],[Math.sin(a)*.17,.66,Math.cos(a)*.17],[Math.sin(a)*.1,.8,Math.cos(a)*.1]],.01,G,{steps:8,s:5,end:.004})}
  k.move(0,.72,0,{axis:'y',spin:.05,bob:.012,rate:1.2},()=>{cut(k,0,0,0,[[0,-.13],[.11,-.01],[.1,.05],[.05,.16],[0,.2]],[p.a,shade(p.a,.45),0xffffff,0xffd0ee],{n:7});k.ball(0,.02,0,.05,.07,.05,glow(0xffffff),9)});
  for(let i=0;i<7;i++){const a=i*2.4;k.leaf(Math.sin(a)*.08,.03,Math.cos(a)*.08,.16,.05,a,.6,i%2?leaf1:leaf3,.7);if(i%2)smallRose(k,Math.sin(a)*.17,.02,Math.cos(a)*.17,.05,[0xffffff,0xffb3d2,0xffe59a][i%3],{rx:.4*Math.cos(a),rz:-.4*Math.sin(a)})}k.halo(0,.74,0,.5,p.a)
 }],
 ytorch:[0xff9a3c,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.24,0],[.26,.04],[.2,.1],[.09,.16],[.06,.24]],[0xf3e8dc,'pearl'],24);k.turned(0,.2,0,[[.055,0],[.045,.3],[.07,.36],[.045,.42],[.05,.8],[.08,.86]],G,18);for(let i=0;i<3;i++)k.tube(Array.from({length:9},(_,j)=>{const a=j*.75+i*tau/3;return [Math.sin(a)*.06,.62+j*.045,Math.cos(a)*.06]}),.009,G,{steps:18,s:5});
  k.turned(0,1.04,0,[[.05,0],[.12,.04],[.22,.15],[.24,.24],[.2,.25],[.08,.16],[0,.15]],G,28);for(let i=0;i<8;i++){const a=i/8*tau;k.at(0,1.1,0,{ry:a},()=>k.tube([[0,0,.11],[0,.09,.21],[0,.19,.26],[0,.24,.22]],.014,G,{steps:8,s:5,end:.005}));bead(k,Math.sin(a+.4)*.225,1.24,Math.cos(a+.4)*.225,.022,stones[i%6])}
  blaze(k,0,1.2,0,1.05,0,[p.a,0xffc23c,0xfff3b0]);blaze(k,.07,1.2,.04,.6,1.7,[p.a,0xffc23c,0xfff3b0]);blaze(k,-.07,1.2,-.02,.65,3.1,[p.a,0xffc23c,0xfff3b0]);for(let i=0;i<4;i++)k.move(Math.sin(i*1.7)*.08,1.4,Math.cos(i*1.7)*.08,{rise:.4,rate:.6,phase:i*.27},()=>k.ball(0,0,0,.012,.016,.012,glow(0xffd98a),5));
  k.halo(0,1.4,0,.8,0xffa24d)
 }],
 ymoons:[0xfff0c0,0,(k,p)=>{
  for(const [x,z,r] of [[-.36,-.12,.38],[.36,-.05,.27],[.02,.36,.19],[-.6,.36,.11]]){k.lathe(x,0,z,[[0,0],[r*.5,0],[r*.54,.02],[r*.46,.05],[0,.05]],G,20);k.ball(x,r+.03,z,r,r,r,soft(p.a),24);
   // Seas and craters, a little darker and flush with the ball.
   for(let i=0;i<9;i++){const u=.8-i*.19,w=Math.sqrt(Math.max(0,1-u*u)),a=i*2.4+x*4,s=r*(.13+.09*(i%3)),d=.985;k.at(x+Math.sin(a)*w*r*d,r+.03+u*r*d,z+Math.cos(a)*w*r*d,{ry:a,rx:Math.acos(u)-.0},()=>k.ball(0,0,0,s,r*.03,s,soft(shade(p.a,-.13)),9))}k.halo(x,r+.03,z,r*2.6,p.a)}
  for(let i=0;i<9;i++){const a=i*2.4,r=.42+.2*(i%2);k.leaf(Math.sin(a)*r*1.15,0,Math.cos(a)*r*.85,.18,.05,a,.8,[leaf1,leaf3][i%2],.7)}for(const [x,z] of [[.3,.32],[-.25,.42],[.62,.22],[-.72,.1]])smallRose(k,x,.02,z,.06,0xffffff,{});for(const [x,y,z] of [[.72,.7,.24],[0,.92,-.38]])star(k,x,y,z,.05,0xffe08a,{look:'glow'}),k.rod(x,0,z,x,y-.04,z,.005,G,{s:4});k.stars(7,1.3,.9,1,0xffffff,.07)
 }],
 yflam:[0xff7fae,0,(k,p)=>{
  k.lathe(0,0,0,[[0,0],[.72,0],[.74,.03],[.66,.07],[0,.06]],[0x7fb85e,'cloth'],36,.66);k.at(0,.06,.04,{s:[1,1,.6]},()=>k.cyl(0,0,0,.56,.018,[0x6fd6ee,'gem'],{s:32,b:.003}));for(let i=0;i<14;i++){const a=i/14*tau;rock(k,Math.sin(a)*.6,.03,.04+Math.cos(a)*.37,.055+.02*(i%3),.08,[0xd8cfc4,0xc7bdb2,0xe6ded4][i%3],{n:6,ry:i})}
  const bird=(x,z,s,ry,bow,phase)=>k.at(x,.06,z,{s,ry},()=>{
   for(const [q,up] of [[-1,0],[1,1]]){up?k.tube([[q*.05,.62,0],[q*.055,.4,.05],[q*.05,.33,-.12],[q*.05,.42,-.17]],.014,gloss(p.ad),{steps:9,s:6}):k.tube([[q*.045,.62,0],[q*.045,.32,-.02],[q*.045,.0,.01]],.014,gloss(p.ad),{steps:7,s:6});if(!up){k.ball(q*.045,.32,-.02,.022,.022,.022,gloss(p.ad),7);for(const t of [-.5,0,.5])k.rod(q*.045,.012,.01,q*.045+Math.sin(t)*.09,.008,.01+Math.cos(t)*.09,.009,gloss(p.ad),{s:5})}}
   k.ball(0,.74,-.03,.14,.15,.23,cloth(p.a),18);for(const q of sides)k.at(q*.115,.76,-.07,{ry:q*.1,rx:.12},()=>{k.ball(0,0,0,.045,.105,.2,cloth(shade(p.a,.18)),12);k.ball(0,-.03,-.12,.036,.075,.14,cloth(shade(p.a,.34)),10);k.ball(0,-.04,-.22,.022,.04,.08,cloth(0x5a2f48),8)});for(let i=-1;i<2;i++)k.at(i*.04,.77,-.25,{rx:-.95,rz:-i*.25},()=>k.ball(0,.06,0,.03,.1,.03,cloth(shade(p.a,.26)),8));
   k.move(0,.78,.12,{axis:'x',sway:.045,rate:.8,phase},()=>{const n=bow?[[0,0,0],[0,.14,.13],[0,.33,.1],[0,.46,.0],[0,.56,.07],[0,.52,.19]]:[[0,0,0],[0,.13,.15],[0,.32,.16],[0,.48,.06],[0,.62,.1],[0,.62,.2]],h=n.at(-1);k.tube(n,.052,cloth(p.a),{steps:22,s:10,end:.04});k.ball(0,h[1],h[2]+.01,.06,.056,.072,cloth(p.a),13);
    k.at(0,h[1]-.012,h[2]+.07,{rx:.35},()=>{k.ball(0,0,.015,.032,.03,.05,[0xffe3d0,'gloss'],9);k.at(0,-.012,.06,{rx:.9},()=>k.ball(0,0,.02,.024,.022,.05,gloss(K),9))});for(const q of sides){k.ball(q*.051,h[1]+.016,h[2]+.03,.013,.015,.01,[0xffe9a0,'gloss'],7);k.ball(q*.057,h[1]+.016,h[2]+.032,.007,.009,.006,K,6)}})
  });
  bird(-.22,-.02,1,.55,false,0);bird(.24,.02,.9,-.6,true,2);for(const [x,z] of [[-.58,-.2],[.58,-.18],[.05,-.36]])tuft(k,x*.92,z,.36,7,[leaf1,leaf2,leaf3],{y:.04});for(const [x,z,r] of [[.02,.27,.075],[-.3,.24,.06]])lily(k,x,.085,z,r,0xffffff);
 }],
 yfirepit:[0xff8f6a,0xc9a07a,(k,p)=>{
  k.cyl(0,0,0,1.48,.05,[0xe9dfd2,'matte'],{s:48});for(const [n,r] of [[26,1.32],[18,.98]])around(n,r,(x,z,a,i)=>k.at(x,.045,z,{ry:a},()=>k.box(0,0,0,.27,.012,.24,shade(0xd8cbbb,i%2?.12:-.04),.01)));
  k.lathe(0,.05,0,[[0,0],[.44,0],[.46,.04],[.44,.3],[.47,.34],[.45,.38],[.34,.38],[.3,.3],[0,.28]],[0x5b5f74,'satin'],34);k.hoop(0,.41,0,.42,.022,G,{lie:true,s:34});for(let i=0;i<22;i++){const a=i*2.4,r=.3*Math.sqrt((i+.5)/22);cut(k,Math.sin(a)*r,.36,Math.cos(a)*r,[[0,-.05],[.045,0],[.03,.04],[0,.05]],[0x8fe8ff,0xffffff,0xbfe6ff],{n:5,rough:.2})}
  for(const [x,z,s,f] of [[0,0,1.05,0],[.14,.08,.75,1.6],[-.13,.07,.72,2.9],[.02,-.14,.8,4.1]])blaze(k,x,.38,z,s,f);for(let i=0;i<5;i++)k.move(Math.sin(i*1.7)*.15,.6,Math.cos(i*1.7)*.15,{rise:.75,rate:.45,phase:i*.21},()=>k.ball(0,0,0,.013,.017,.013,glow(0xffc86a),5));
  // Four curved benches with thick cushions.
  for(let q=0;q<4;q++){const m=q*pi/2,at=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r],w=.6;for(const [r1,r2,y1,y2,c] of [[.92,1.36,.05,.3,wood(p.w)],[1.33,1.45,.05,.72,wood(p.wd)]]){
    const strip=(ra,ya,rb,yb)=>{for(let i=0;i<9;i++){const a=m-w+i/9*2*w,b=m-w+(i+1)/9*2*w,[x,z]=at(a,ra),[x2,z2]=at(b,ra),[x3,z3]=at(b,rb),[x4,z4]=at(a,rb);k.face([[x,ya,z],[x4,yb,z4],[x3,yb,z3],[x2,ya,z2]],c,true)}};strip(r1,y1,r1,y2);strip(r1,y2,r2,y2);strip(r2,y2,r2,y1);for(const a of [m-w,m+w]){const [x,z]=at(a,r1),[x2,z2]=at(a,r2);k.face([[x,y1,z],[x2,y1,z2],[x2,y2,z2],[x,y2,z]],c,true)}}
   for(const o of [-.38,0,.38]){const [x,z]=at(m+o,1.12);k.at(x,.29,z,{ry:m+o},()=>k.pad(0,0,0,.4,.14,.42,cloth(o?p.a:shade(p.a,.2)),.24,14))}for(const o of [-.3,.3]){const [x,z]=at(m+o,1.29);k.at(x,.42,z,{ry:m+o,rx:-.2},()=>k.pad(0,0,0,.42,.32,.12,cloth(o>0?0xfff0dc:shade(p.a,.35)),.4,14))}}
  k.halo(0,.65,0,1.5,0xffa24d)
 }],
 ytunnel:[0xffa8d0,0xf4ece2,(k,p)=>{
  const R=1.12,H=1.55,bow=(z,r=R)=>[[-r,0,z],[-r,.8,z],[-r,H,z],...Array.from({length:9},(_,i)=>{const a=-pi/2+(i+.5)/9*pi;return [Math.sin(a)*r,H+Math.cos(a)*r*.92,z]}),[r,H,z],[r,.8,z],[r,0,z]],on=(t,z,r=R)=>{const s=H/(H*2+pi*r),a=(t-s)/(1-2*s);return t<s?[-r,t/s*H,z]:t>1-s?[r,(1-t)/s*H,z]:[-Math.cos(a*pi)*r,H+Math.sin(a*pi)*r*.92,z]};
  for(let i=0;i<5;i++)k.tube(bow(-1.44+i*.72),.035,gloss(p.w),{steps:40,s:8});for(const t of [.12,.28,.42,.5,.58,.72,.88])k.tube([on(t,-1.44),on(t,0),on(t,1.44)],.018,gloss(p.w),{steps:6,s:6});
  // Leaves and blossom all over, thick on top, thin near the ground.
  for(let i=0;i<132;i++){const t=.03+.94*((i*37)%132)/132,z=-1.42+2.84*((i*53)%97)/97,[x,y]=on(t,z,R*1.03),a=Math.atan2(x,y-1);{const l=.26,b=i*2.4,c=Math.cos(b),n=Math.sin(b);k.face([[x,y,z],[x+n*l*.5-c*.06,y+.05,z+c*l*.5+n*.06],[x+n*l,y-.03,z+c*l],[x+n*l*.5+c*.06,y+.05,z+c*l*.5-n*.06]],[[leaf1,leaf2,leaf3][i%3],'satin'],true)}if(i%2)smallRose(k,x*1.03,y+.02,z,.1+.03*(i%3),[p.a,0xffffff,0xffd0e4,0xc9a6ff][(i>>1)%4],{rz:-a*.9,ry:i})}
  for(let i=0;i<11;i++){const z=-1.3+i*.26,x=.62*Math.sin(i*2.4),y=H+Math.sqrt(1-(x/R)**2)*R*.92,l=.2+.24*((i*5)%7)/7;k.move(x,y,z,{axis:i%2?'x':'z',sway:.07,rate:1,phase:i},()=>{k.rod(0,-l,0,0,0,0,.004,G,{s:4});if(i%3){k.ball(0,-l-.05,0,.05,.062,.05,glow([0xffe3a0,0xffb3d8,0xa8ecff][i%3]),9);k.halo(0,-l-.05,0,.3,0xffd9a0)}else for(let j=0;j<6;j++)k.ball(.02*Math.sin(j*2.4),-l+.02-j*.045,.02*Math.cos(j*2.4),.036-.004*j,.028,.036-.004*j,[shade(p.a,.1*(j%3)),'satin'],6)})}
  for(let i=0;i<34;i++){const [x,y,z]=on(.06+.88*((i*13)%34)/34,-1.44+.72*(i%5),R*.965);k.ball(x,y,z,.021,.021,.021,glow([0xffe3a0,0xffffff,0xffb3d8][i%3]),6)}
  for(const s of sides)for(const z of sides){k.lathe(s*R,0,z*1.4,[[0,0],[.13,0],[.17,.2],[.18,.28],[.13,.28],[0,.22]],pearl(p.w),16);k.ball(s*R,.32,z*1.4,.17,.12,.17,leaf2,10);for(let i=0;i<6;i++)smallRose(k,s*R+Math.sin(i*2.4)*.13,.33+.05*(i%2),z*1.4+Math.cos(i*2.4)*.13,.07,[p.a,0xffffff,0xffe59a][i%3],{rx:.6*Math.cos(i*2.4),rz:-.6*Math.sin(i*2.4)})}
 }],
 ydandel:[0xcfeaff,0,(k,p)=>{
  // Three giant clocks of light, each seed a stalk with a small star of threads.
  const puff=(x,z,h,r,n,phase)=>{k.tube([[x*.3,0,z*.3],[x*.55,h*.45,z*.5],[x,h,z]],.034,satin(0x8fd08a),{steps:14,s:8,end:.02});k.move(x,h,z,{axis:'y',sway:.12,rate:.5,phase},()=>{k.ball(0,0,0,r*.17,r*.17,r*.17,glow(0xffe9b0),12);for(let i=0;i<n;i++){const u=1-(i+.5)/n*1.86,w=Math.sqrt(Math.max(0,1-u*u)),a=i*2.4,d=[Math.sin(a)*w,u,Math.cos(a)*w];k.tube([d.map(q=>q*r*.16),d.map(q=>q*r*.84)],.005,ice(0xf2fbff),{steps:1,s:3});k.at(d[0]*r*.84,d[1]*r*.84,d[2]*r*.84,{ry:a,rx:Math.acos(u)},()=>{for(let j=0;j<6;j++){const b=j/6*tau;k.tube([[0,0,0],[Math.sin(b)*r*.18,r*.11,Math.cos(b)*r*.18]],.0055,[i%4?p.a:0xffffff,'soft'],{steps:1,s:3,end:.003})}k.ball(0,r*.03,0,.017,.017,.017,glow(i%5?0xffffff:0xffe08a),5)})}});k.halo(x,h,z,r*2,p.a)};
  puff(.1,-.05,2.32,.66,64,0);puff(-.58,.32,1.42,.42,40,1.4);puff(.62,.4,1.0,.31,28,2.6);
  for(let i=0;i<16;i++){const a=i*2.4,l=.42+.2*(i%3);k.leaf(Math.sin(a)*.08,.01,Math.cos(a)*.08,l,.13,a,.62,[leaf1,leaf2,leaf3][i%3],1)}for(let i=0;i<9;i++){const a=i*2.4+.5,r=.55+.3*(i%2);k.at(Math.sin(a)*r,.0,Math.cos(a)*r,()=>{k.rod(0,0,0,0,.16,0,.006,leaf2,{s:4});k.ball(0,.17,0,.05,.028,.05,[0xffd23c,'soft'],8)})}
  for(let i=0;i<6;i++){const a=i*2.4;k.move(.1+Math.sin(a)*.4,2.1,Math.cos(a)*.4,{rise:.8,rate:.1,phase:i*.17,axis:'y'},()=>k.at(Math.sin(a)*.3,0,Math.cos(a)*.3,()=>{k.rod(0,-.09,0,0,0,0,.003,W,{s:3});for(let j=0;j<6;j++){const b=j/6*tau;k.tube([[0,0,0],[Math.sin(b)*.06,.035,Math.cos(b)*.06]],.004,[p.a,'soft'],{steps:1,s:3})}}))}k.stars(12,1.8,2.4,1.8,0xffffff,.1)
 }],
 yjets:[0x7fd8ff,0,(k,p)=>{
  const c=[0xff8fd0,0xffd35c,0x7fe8ff,0xb79bff,0x8ff0c0,0xffa86a];
  k.lathe(0,0,0,[[0,0],[1.46,0],[1.48,.04],[1.42,.1],[1.43,.26],[1.49,.32],[1.45,.36],[1.32,.36],[1.3,.18],[0,.16]],pearl(0xf4efff),60);k.hoop(0,.33,0,1.485,.018,G,{lie:true,s:60});k.cyl(0,.16,0,1.31,.02,soft(0x3f8fe0),{s:48});
  for(let i=0;i<30;i++){const a=i/30*tau,h=.05+.13*Math.abs(Math.sin(i*1.9));k.at(Math.sin(a)*1.445,.1,Math.cos(a)*1.445,{ry:a},()=>k.box(0,0,.012,.12,h,.03,glow(c[i%6]),.006))}
  k.weave((u,v)=>[Math.sin(u*tau)*v*1.32,.3+.012*Math.sin(v*16+u*tau*5),Math.cos(u*tau)*v*1.32],44,6,glass(p.a),true);
  // Rings of jets that rise and fall like the bars of a tune.
  const jet=(x,z,h,q,lean=0,rate=1,phase=0,r=.026)=>k.move(x,.28,z,{pulse:.3,rate,phase},()=>{k.tube([[0,0,0],[x*lean*.4,h*.7,z*lean*.4],[x*lean*.75,h,z*lean*.75],[x*lean*1.15,h*.82,z*lean*1.15]],r*1.3,glass(0xf2fdff),{steps:9,s:7,end:r*.7});k.tube([[0,0,0],[x*lean*.4,h*.7,z*lean*.4],[x*lean*.75,h,z*lean*.75]],r*.45,ice(0xffffff),{steps:7,s:4,end:r*.2});for(let j=1;j<7;j++){const u=j/7;k.ball(x*lean*.72*u**1.4+.012*Math.sin(j*3),h*Math.sin(u*pi/2),z*lean*.72*u**1.4+.012*Math.cos(j*3),r*(.5+.5*u),r*(.9+.4*u),r*(.5+.5*u),foam,5)}k.cyl(0,-.04,0,.045,.05,glow(q),{s:9});k.ball(x*lean*.75,h+.01,z*lean*.75,r*1.7,r*1.9,r*1.7,foam,7);k.ball(x*lean*1.15,h*.8,z*lean*1.15,r*.9,r*1.2,r*.9,foam,6)});
  around(10,1.08,(x,z,a,i)=>jet(x,z,.7+.16*(i%2),c[i%6],-.5,2.1,i*pi/5));around(6,.6,(x,z,a,i)=>jet(x,z,1.15,c[(i+2)%6],-.25,1.7,i*pi/3,.03));jet(0,0,1.72,0xffffff,0,1.3,0,.05);
  for(let i=0;i<6;i++)k.move(0,2.0,0,{rise:-1.7,rate:.85,phase:i/6},()=>around(5,.1+.035*i,(x,z)=>k.ball(x,0,z,.02,.05,.02,glow(0xf2fdff),5),i));for(let i=0;i<6;i++){const a=i/6*tau;k.halo(Math.sin(a)*.8,.6,Math.cos(a)*.8,.8,c[i])}k.halo(0,1.4,0,1.2,p.a);k.stars(12,2.2,1.9,2.2,0xffffff,.09)
 }],
 ydome:[0x8f8cff,0xf4eee6,(k,p)=>{
  k.cyl(0,0,0,1.48,.12,[p.w,'satin'],{s:52});k.cyl(0,.11,0,1.4,.03,wood(0xb98a5e),{s:48});for(let i=-4;i<5;i++)k.box(i*.3,.139,0,.012,.004,2*Math.sqrt(1.38**2-(i*.3)**2),0x8f6640,.001);k.hoop(0,.11,0,1.47,.025,G,{lie:true,s:56});k.hoop(0,.05,0,1.485,.014,glow(p.a),{lie:true,s:56});
  // A dome of glass panes in golden ribs, open in front.
  const R=1.4,H=2.05,at=(a,b)=>[Math.sin(a)*Math.cos(b)*R,.14+Math.sin(b)*H,Math.cos(a)*Math.cos(b)*R],n=12,gap=.62;
  for(let i=0;i<=n;i++){const a=gap+i/n*(tau-2*gap);k.tube(Array.from({length:8},(_,j)=>at(a,j/7*pi/2*.985)),i%n?.014:.028,G,{steps:16,s:6})}for(const b of [.38,.8,1.16]){const m=30;k.tube(Array.from({length:m},(_,i)=>at(gap+i/(m-1)*(tau-2*gap),b)),.011,G,{steps:60,s:5})}
  k.weave((u,v)=>at(gap+u*(tau-2*gap),v*pi/2*.985),40,10,glass(0xcfe0ff));k.ball(0,H+.17,0,.05,.05,.05,G,9);star(k,0,H+.27,0,.09,0xffd34d,{look:'gloss'});
  // Inside: a round couch, a telescope and a sky of small lamps.
  k.at(0,.14,-.42,()=>{k.pad(0,0,0,1.7,.3,1.0,cloth(p.a),.5,26);k.pad(0,.24,.05,1.56,.12,.86,cloth(shade(p.a,.2)),.5,24);for(const [x,c,r] of [[-.52,0xfff0c8,.5],[0,shade(p.a,.5),0],[.52,0xffc6e4,-.5]])k.at(x,.3,-.32+.1*Math.abs(x),{ry:r,rx:-.3},()=>k.pad(0,0,0,.46,.36,.17,cloth(c),.42,14))});
  k.at(.82,.14,.45,{ry:.5},()=>{for(let i=0;i<3;i++){const a=i/3*tau;k.rod(Math.sin(a)*.17,0,Math.cos(a)*.17,0,.52,0,.014,wood(0x8f6640),{s:6})}k.ball(0,.54,0,.035,.035,.035,G,8);k.at(0,.58,0,{rx:-.75},()=>k.at(0,0,0,{rx:pi/2},()=>{k.cyl(0,-.2,0,.03,.16,G,{s:12});k.cyl(0,-.05,0,.045,.34,gloss(0x4a57b0),{s:14});k.cyl(0,.28,0,.055,.05,G,{s:14})}))});
  for(let i=0;i<13;i++){const a=i*2.4,q=.3+.6*((i*5)%13)/13,b=1.35-q*.85,[x,y,z]=at(a,b);if(Math.cos(a)>.75&&b<1)continue;k.move(x*.93,y*.95,z*.93,{axis:'x',sway:.08,rate:.9,phase:i},()=>{const l=.12+.1*(i%3);k.rod(0,-l,0,0,0,0,.003,G,{s:4});i%3?k.ball(0,-l-.02,0,.026,.026,.026,glow([0xffe9b0,0xffffff][i%2]),7):star(k,0,-l-.04,0,.045,0xffe08a,{look:'glow'})})}
  k.at(-.86,.14,.42,()=>{k.cyl(0,0,0,.17,.02,G,{s:18});k.cyl(0,.0,0,.03,.3,G,{s:9});k.cyl(0,.3,0,.18,.03,wood(0xb98a5e),{s:20});k.ball(0,.42,0,.085,.085,.085,soft(0xfff0c0),14);k.halo(0,.42,0,.4,0xffe3a0)});for(const s of sides){k.at(s*1.22,.12,1.05,()=>{for(let i=0;i<7;i++)smallRose(k,Math.sin(i*2.4)*.1,.03+.03*(i%2),Math.cos(i*2.4)*.1,.065,[0xffffff,shade(p.a,.4),0xffc6e4][i%3],{rx:.4*Math.cos(i*2.4),rz:-.4*Math.sin(i*2.4)});for(let i=0;i<6;i++)k.leaf(0,.02,0,.2,.06,i*1.1,.5,leaf1,.6)})}k.halo(0,1.2,-.2,1.6,p.a);k.stars(16,2.2,1.9,2.2,0xffffff,.09)
 }]
 }
}
