// Đảo Bí Ẩn motor club. Curved panels, an open cockpit and separate running gear.
// Forward is +z. The two seats line up with rides in nest-play.js.
export function tourers({pi,tau,sides,metal,glow,glass,cloth,gloss}){
 const carbon=0x172035,ink=0x0b1020,chrome=metal(0xdee9ff),gold=metal(0xffc976),ice=glow(0xcaffff),neon=glow(0x34faff),red=glow(0xff244e);
 // Island badge: gold sun and twin peaks rising out of two turquoise waves.
 function badge(k){
  k.dot(0,0,0,.091,0xffce6b,24);k.dot(0,0,.002,.078,0x10264b,24);k.dot(.031,.033,.004,.019,0xffbe40,12);
  for(const [x,y,w] of [[-.02,.055,.046],[.026,.022,.032]])k.poly([[x-w,-.017],[x+w,-.017],[x,y]],.006,0xfff4c4);
  k.flat(0,-.029,.007,.117,.012,0x30edf6);k.flat(0,-.05,.007,.076,.01,0x30edf6)
 }
 function wheels(k,z,rim){
  k.move(0,.325,z,{axis:'x',roll:1/.325},()=>{
   for(const s of sides)k.at(.75*s,0,0,{ry:s*pi/2},()=>{
    k.at(0,0,0,{rx:pi/2},()=>k.cyl(0,-.11,0,.325,.22,ink,{s:30,b:.035}));
    k.dot(0,0,.112,.258,carbon,26);k.hoop(0,0,.116,.239,.013,rim,{s:24});
    k.dot(0,0,.116,.185,metal(0x818da5),20);
    for(let i=0;i<10;i++)k.at(0,0,0,{rz:i*tau/10},()=>{
     k.dot(0,.156,.119,.012,ink,6);
     k.poly([[-.02,.045],[.019,.045],[.061,.231],[.025,.231]],.127,i%2?chrome:rim)
    });
    k.dot(0,0,.133,.061,ink,12);k.dot(0,0,.135,.034,rim,10)
   })
  })
 }
 function thrusters(k){
  for(const s of sides)for(const f of sides){
   const x=.995*s,z=f*1.01;
   k.box(.79*s,.28,z,.45,.15,.28,carbon);k.cyl(x,.15,z,.327,.09,chrome,{s:24,top:.36});
   k.cyl(x,.235,z,.356,.18,carbon,{s:24,top:.325});
   for(const [y,r] of [[.17,.34],[.35,.341],[.426,.286]])k.hoop(x,y,z,r,.018,neon,{lie:true,s:24});
   k.move(x,.43,z,{engine:s*f*5},()=>{
    for(let i=0;i<7;i++)k.at(0,0,0,{ry:i*tau/7},()=>k.face([[0,0,.034],[-.08,.008,.21],[0,.023,.26],[.044,.024,.16]],chrome,true));
    k.ball(0,.035,0,.073,.04,.073,neon,10)
   });
   k.halo(x,.14,z,.36,0x28eaff);k.cyl(x,.06,z,.16,.09,glow(0x578eff),{top:.26,s:16})
  }
 }
 function cabin(k,paint,trim,open,jet){
  const smoked=glass(jet?0x4e76ff:0x72aacb),seat=cloth(open?0xb94428:0x293149);
  k.pad(0,.55,-.08,1.21,.13,1.35,carbon,.35,22);
  for(const side of sides){
   const x=side*.28;k.pad(x,.45,-.13,.5,.19,.47,seat,.32,14);
   k.at(x,.56,-.35,{rx:-.17},()=>{
    k.pad(0,0,0,.46,.38,.13,seat,.45,16);k.pad(0,.34,0,.27,.16,.12,seat,.5,14);
    for(const s of sides)k.box(s*.16,.08,.065,.038,.25,.02,trim,.008)
   });
   k.tube([[side*.59,.67,.7],[side*.545,.93,.45],[side*.493,1.123,.19]],.025,paint,{steps:8});
   k.rod(.66*side,.66,.35,.81*side,.79,.28,.024,carbon);k.ball(side*.825,.79,.29,.11,.055,.087,paint,12);
   k.ball(side*.825,.79,.235,.083,.043,.042,chrome,10);
   if(open){
    k.at(.29*side,.78,-.57,{rx:-.27},()=>k.hoop(0,0,0,.195,.032,chrome,{arc:pi,from:-pi/2,s:14}));
    k.ball(side*.29,.65,-.97,.24,.18,.54,paint,18)
   }else{
    k.face([[.59*side,.672,.67],[.49*side,1.12,.18],[.49*side,1.13,-.52],[.59*side,.67,-1.06]],smoked,true);
    k.tube([[side*.49,1.115,.19],[side*.5,1.19,-.15],[side*.5,1.12,-.58],[side*.565,.7,-1.21]],.043,paint);
    k.rod(side*.57,.66,-.41,side*.49,1.15,-.4,.031,carbon);
    k.tube([[side*.52,1.13,-.53],[side*.53,1.02,-.86],[side*.57,.66,-1.32]],.081,paint)
   }
  }
  // Raked, bowed windscreen. The two models have different rooflines.
  k.weave((u,v)=>[(u-.5)*(1.18-.2*v),.675+.45*v,.7-.51*v+.064*Math.sin(u*pi)],16,6,smoked);
  k.tube([[-.5,1.12,.19],[0,1.13,.25],[.5,1.12,.19]],.021,open?chrome:paint);
  if(!open){
   k.weave((u,v)=>[(u-.5)*(1+.08*v),1.13-.46*v,-.56-.67*v-.08*Math.sin(u*pi)],14,5,smoked);
   k.pad(0,1.1,-.18,1.065,.132,.902,jet?carbon:paint,.43,28)
  }
  k.pad(0,.65,.475,1.06,.13,.21,ink,.46,16);
  k.at(-.28,.8,.3,{rx:-.48},()=>{k.hoop(0,0,0,.126,.018,carbon,{s:18});k.rod(-.115,0,0,.115,0,0,.014,chrome);k.dot(0,0,.018,.04,trim)});
  k.box(.02,.72,.354,.21,.09,.021,neon,.008)
 }
 function make(k,p,open=false,jet=false){
  const paint=[p.a,'pearl'],trim=jet?neon:gloss(p.w),rim=open?gold:chrome;
  if(jet)thrusters(k);else for(const z of [-1.025,1.025])wheels(k,z,rim);
  // The continuous waist narrows between the wheel arches and at the nose.
  const curve=(a,n)=>Math.sign(a)*Math.abs(a)**n;
  k.weave((u,v)=>{
   const a=u*tau,t=(v-.5)*pi,z=1.73*Math.sin(t),w=Math.cos(t)**.32,bump=Math.exp(-((Math.abs(z)-1)**2)/.16);
   const top=.675-.115*Math.max(0,z-.7)+bump*.046;
   return [(.738+.086*bump)*w*curve(Math.sin(a),.52),.15+(top-.15)*(.5+.5*w*curve(Math.cos(a),.62)),z]
  },32,40,paint,true);
  k.pad(0,.12,0,1.36,.16,3.41,carbon,.32,24);
  for(const s of sides){
   for(const z of [-1.025,1.025]){
    k.ball(.596*s,.553,z,.216,.196,.584,paint,22);
    if(!jet)k.at(.8*s,.325,z,{ry:pi/2},()=>k.hoop(0,0,0,.361,.027,paint,{arc:pi,from:-pi/2,s:20}))
   }
   k.box(.726*s,.178,0,.099,.092,1.23,carbon,.022);
   k.box(.78*s,.22,0,.015,.02,1.2,trim,.004);
   k.tube([[s*.67,.63,.55],[s*.749,.47,.48],[s*.751,.32,.4],[s*.75,.292,-.41],[s*.758,.45,-.48],[s*.667,.65,-.54]],.008,carbon,{steps:14,s:5});
   k.box(.735*s,.536,-.24,.024,.028,.135,chrome,.009);
   // Oval projectors, double light blades and deep side intakes.
   k.at(.57*s,.585,1.545,{ry:s*.34,rx:-.68,s:[open?1.36:1,open?.68:1,1]},()=>{
    k.ball(0,0,0,.156,.172,.061,ink,18);k.hoop(0,0,.037,.139,.016,jet?neon:ice,{s:20});
    for(const y of [-.034,.034])k.box(0,y,.066,.172,.023,.014,ice,.006)
   });
   k.at(s*.485,.25,1.622,{ry:s*.4},()=>{
    k.pad(0,0,0,.286,.175,.067,carbon,.36,14);
    for(let i=0;i<3;i++)k.box(0,.031+i*.043,.033,.225,.012,.013,i===2?trim:metal(0x626983),.003)
   });
   k.tube([[.31*s,.626,1.46],[.37*s,.694,1.02],[.42*s,.68,.72]],.009,trim);
   k.ball(s*.565,.523,-1.46,.166,.05,.125,red,12);
   k.at(.49*s,.256,-1.576,{ry:-.28*s,rx:pi/2},()=>{
    k.cyl(0,-.085,0,.076,.178,chrome);k.cyl(0,-.092,0,.06,.08,jet?neon:ink)
   })
  }
  k.pad(0,.236,1.685,.684,.132,.093,ink,.31,18);
  for(let i=-4;i<=4;i++)k.box(i*.068,.241,1.735,.014,.11,.015,metal(0x52576d),.004);
  k.tube([[-.66,.197,1.526],[-.36,.176,1.705],[0,.187,1.75],[.36,.176,1.705],[.66,.197,1.526]],.026,trim);
  k.at(0,.613,1.416,{rx:-1.43},()=>badge(k));
  k.tube([[-.65,.514,-1.48],[-.48,.528,-1.634],[0,.534,-1.725],[.48,.528,-1.634],[.65,.514,-1.48]],.031,jet?neon:red,{steps:22});
  for(let i=-3;i<=3;i++)k.box(.081*i,.122,-1.57,.023,.11,.285,carbon,.005);
  if(!open){
   for(const s of sides)k.rod(.41*s,.607,-1.344,.41*s,.802,-1.49,.03,carbon);
   k.pad(0,.78,-1.49,jet?1.675:1.493,.074,.22,jet?trim:carbon,.4,20)
  }
  k.at(0,.402,-1.748,{ry:pi,s:.8},()=>badge(k));
  cabin(k,paint,trim,open,jet)
 }
 return {
  coralgt:[0xe93926,0xffd16b,(k,p)=>make(k,p)],
  tide:[0x16a997,0xffebb9,(k,p)=>make(k,p,true)],
  auroragt:[0x6249ea,null,(k,p)=>make(k,p,false,true)]
 }
}
