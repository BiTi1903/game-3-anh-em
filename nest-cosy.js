// Small clusters of daily life for the rooms of Tổ Ấm: what lies on a coffee table, a
// bed, a kitchen top or a desk. Each is one piece and one draw, however many things
// are in it. The ceiling fan turns and the rice cooker steams.
export function cosy({tau,sides,shade,around,glow,gloss,cloth,wood,metal,glass,G,S,K,W,leaf1,sun,steam}){
 const book=(k,x,y,z,w,h,d,c,ry=0)=>k.at(x,y,z,{ry},()=>{k.box(0,0,0,w,h,d,c,.005);k.box(.005,h*.16,.002,w-.012,h*.68,d+.001,W,.002)});
 const bottle=(k,x,z,r,h,c,cap,y=0)=>{k.lathe(x,y,z,[[0,0],[r,0],[r*1.04,.01],[r,h*.66],[r*.5,h*.78],[r*.42,h*.86],[0,h*.86]],c,14);k.cyl(x,y+h*.84,z,r*.5,h*.16,cap,{s:12})};
 return {
  traytea:[0xd9785f,0xb98350,(k,p)=>{
   // A wooden tray with a pot, two cups and biscuits, and the remote beside a magazine.
   k.box(-.06,0,0,.36,.014,.27,wood(p.w),.006);for(const s of sides){k.box(-.06,.006,s*.131,.36,.026,.012,wood(p.wd),.004);k.box(-.06+s*.176,.006,0,.012,.038,.27,wood(p.wd),.004)}
   k.at(-.13,.014,-.03,()=>{k.lathe(0,0,0,[[0,0],[.045,0],[.066,.045],[.05,.088],[.03,.1],[0,.106]],gloss(p.a),18);k.ball(0,.114,0,.012,.012,.012,G,8);k.tube([[.058,.04,0],[.088,.062,0],[.098,.094,0]],.0095,gloss(p.a),{steps:5,end:.006});k.hoop(-.07,.055,0,.027,.007,gloss(p.a),{s:14})});
   for(const [x,z] of [[.0,.06],[.06,-.05]]){k.lathe(x,.014,z,[[0,.004],[.036,.004],[.042,.008],[0,.008]],gloss(W),14);k.lathe(x,.02,z,[[0,0],[.017,0],[.028,.036],[.024,.036],[0,.026]],gloss(p.a),14);k.cyl(x,.047,z,.022,.003,0xa8642f,{s:10,b:.001})}
   for(let i=0;i<3;i++)k.at(-.12+i*.022,.02+i*.004,.085,{rz:.3},()=>k.cyl(0,0,0,.024,.008,0xd99a55,{s:12}));
   k.at(.19,0,-.02,{ry:-.22},()=>{k.box(0,0,0,.055,.018,.17,K,.008);k.ball(0,.018,-.06,.008,.004,.008,glow(0xff6a5a),7);for(let i=0;i<6;i++)k.ball((i%2-.5)*.022,.018,-.03+Math.floor(i/2)*.026,.006,.004,.006,0xb9c2cb,6)});
   steam(k,-.03,.115,-.03,.6)
  }],
  cushions:[0xe9967a,0xf2d9a8,(k,p)=>{
   // A blanket folded twice with a fringe, and two cushions that lean on each other.
   for(let i=0;i<3;i++)k.pad(.02,i*.045,.06,.46-i*.012,.058,.3-i*.01,cloth(i%2?p.al:p.a),.16,18);
   k.box(.02,.142,.06,.09,.004,.292,cloth(p.w),.002);for(let i=0;i<9;i++)k.rod(-.17+i*.047,.03,.205,-.17+i*.047,.0,.222,.005,cloth(p.w),{s:4});
   k.at(-.1,.12,-.1,{rx:-.32,ry:.2},()=>{k.pad(0,0,0,.27,.26,.1,cloth(p.w),.42,16);k.slab(0,.13,.045,'heart',.09,.09,.012,cloth(p.a),.004)});
   k.at(.14,.12,-.08,{rx:-.4,ry:-.28,rz:-.1},()=>{k.pad(0,0,0,.24,.23,.095,cloth(shade(p.a,-.12)),.42,16);for(const s of sides)k.box(s*.05,.02,.044,.012,.19,.008,cloth(p.w),.003)})
  }],
  alarm:[0x6fb3c9,0,(k,p)=>{
   // A round clock with two bells on its book for the night, and reading glasses.
   book(k,-.02,0,0,.24,.036,.17,p.ad,.1);book(k,-.01,.036,.0,.21,.03,.15,0xe9b765,-.12);
   k.at(-.03,.072,0,()=>{for(const s of sides){k.rod(s*.03,.022,0,s*.044,-.004,.004,.006,G,{s:6});k.at(s*.036,.128,0,{rz:-s*.5},()=>k.lathe(0,0,0,[[.025,0],[.022,.014],[0,.024]],G,12))}
    k.at(0,.07,-.022,{rx:Math.PI/2},()=>k.cyl(0,0,0,.06,.044,gloss(p.a),{s:26}));k.dot(0,.07,.0235,.05,W,24);k.hoop(0,.07,.022,.054,.006,G,{s:26});
    for(let i=0;i<12;i++){const a=i/12*tau;k.dot(Math.sin(a)*.041,.07+Math.cos(a)*.041,.0245,i%3?.002:.0042,K,8)}k.rod(0,.07,.0262,.018,.09,.0262,.0024,K,{s:4});k.rod(0,.07,.0262,-.014,.103,.0262,.0018,K,{s:4});k.ball(0,.07,.026,.005,.005,.003,G,6);k.rod(0,.13,0,0,.152,0,.004,G,{s:5})});
   for(const s of sides)k.at(.115+s*.0,.012,.045+s*.028,()=>k.hoop(0,0,0,.022,.003,K,{lie:true,s:14}))
  }],
  chopping:[0xe2574c,0xd6a468,(k,p)=>{
   // Board, knife, a cut tomato and greens, with oil, salt and pepper behind them.
   k.box(-.04,0,.05,.36,.022,.2,wood(p.w),.012);k.at(.185,.011,.05,{ry:Math.PI/2},()=>k.hoop(0,0,0,.018,.006,wood(p.wd),{lie:true,s:12}));
   k.at(.03,.03,.085,{ry:.3},()=>{k.box(-.06,0,0,.15,.004,.036,metal(0xdfe6ea),.001);k.box(.06,-.004,.004,.09,.016,.022,wood(0x5a3a28),.006)});
   for(const [x,z] of [[-.13,.02],[-.1,.055]])k.at(x,.022,z,()=>{k.ball(0,.016,0,.028,.02,.028,gloss(p.a),14);k.cyl(0,.03,0,.02,.004,0xff9a80,{s:12,b:.001})});k.ball(-.17,.05,.07,.032,.03,.032,gloss(p.a),14);k.ball(-.17,.08,.07,.012,.004,.012,leaf1,6);
   for(let i=0;i<7;i++)k.leaf(-.03+i*.009,.024,.0+.006*(i%3),.06,.022,i*1.1,.5,i%2?leaf1:0x8bc96b,.5);
   bottle(k,-.18,-.1,.03,.26,glass(0xd8c24a),wood(p.wd));k.cyl(-.18,.004,-.1,.025,.13,gloss(0xd9b53a),{s:12});bottle(k,-.09,-.11,.028,.21,gloss(0x7a3f2a),gloss(p.a));
   for(const [x,c] of [[0,W],[.07,0x5a4a42]]){k.lathe(x,0,-.1,[[0,0],[.024,0],[.026,.05],[.018,.076],[0,.078]],gloss(c),14);k.lathe(x,.074,-.1,[[.018,0],[.016,.016],[0,.024]],S,12)}
   k.at(.16,0,-.09,()=>{k.lathe(0,0,0,[[0,0],[.036,0],[.042,.09],[.044,.11],[.038,.11],[0,.09]],gloss(W),16);k.rod(0,.05,0,.02,.22,-.01,.006,wood(p.w),{s:6});k.ball(.023,.235,-.012,.017,.028,.008,wood(p.w),9);k.rod(-.01,.05,.005,-.026,.21,.012,.0055,wood(p.wd),{s:6});k.box(-.028,.2,.012,.026,.05,.006,wood(p.wd),.002)})
  }],
  ricecook:[0xf3b6b0,0,(k,p)=>{
   k.pad(0,0,0,.3,.2,.28,gloss(p.a),.3,24);k.hoop(0,.165,0,.126,.008,S,{lie:true,s:28});k.lathe(0,.166,0,[[.126,0],[.12,.03],[.085,.056],[0,.064]],gloss(W),26);k.cyl(.03,.222,-.05,.016,.012,K,{s:10});k.box(0,.224,.03,.09,.014,.03,gloss(p.ad),.006);
   k.box(0,.04,.138,.12,.075,.012,gloss(W),.006);k.box(0,.078,.145,.07,.024,.004,glow(0x7fe3c0),.001);for(const s of sides)k.ball(s*.03,.056,.146,.008,.008,.004,s<0?glow(0xff8a5c):0xb9c2cb,7);
   k.at(.17,.02,.03,{rx:-.18},()=>{k.rod(0,0,0,0,.14,0,.007,W,{s:6});k.ball(0,.165,0,.022,.034,.007,W,10)});
   steam(k,.03,.235,-.05,1)
  }],
  bathkit:[0x7cc3b4,0,(k,p)=>{
   // Towels rolled and folded, shampoo and lotion, soap on its dish.
   for(let i=0;i<2;i++)k.pad(-.1,i*.05,-.02,.2,.062,.17,cloth(i?W:p.a),.2,16);
   k.at(-.19,.135,-.02,{rz:-Math.PI/2},()=>{k.cyl(0,0,0,.036,.18,cloth(p.al),{s:14,b:.012});k.hoop(0,.045,0,.037,.004,cloth(p.a),{lie:true,s:14});k.hoop(0,.135,0,.037,.004,cloth(p.a),{lie:true,s:14})});
   bottle(k,.06,-.06,.032,.2,gloss(p.a),gloss(W));k.box(.06,.07,-.027,.036,.05,.004,W,.001);
   k.lathe(.14,0,-.05,[[0,0],[.03,0],[.033,.01],[.032,.12],[.014,.14],[0,.14]],gloss(0xf6dfc6),14);k.rod(.14,.13,-.05,.14,.175,-.05,.005,S,{s:6});k.box(.146,.168,-.05,.045,.01,.016,S,.003);
   k.lathe(.11,0,.06,[[0,.004],[.04,.004],[.055,.018],[.05,.018],[0,.01]],gloss(W),18,.75);k.pad(.11,.012,.06,.064,.026,.04,0xffc6d3,.4,12);for(let i=0;i<4;i++)k.ball(.1+i*.012,.04+.004*(i%2),.056+.009*(i%3),.008,.008,.008,gloss(0xf4fbff),6)
  }],
  slippers:[0xf0a3b4,0,(k,p)=>{
   for(const s of sides)k.at(s*.075,0,0,{ry:-s*.12},()=>{k.pad(0,0,0,.115,.03,.27,cloth(p.ad),.5,16);k.pad(0,.018,-.01,.1,.02,.24,cloth(W),.5,14);k.ball(0,.052,.062,.058,.05,.07,cloth(p.a),14);for(const e of sides)k.ball(e*.03,.1,.05,.012,.034,.01,cloth(p.a),8);for(const e of sides)k.ball(e*.02,.066,.122,.006,.007,.005,K,6);k.ball(0,.054,.131,.008,.006,.005,0xff8aa0,6)})
  }],
  deskkit:[0x5b9bd0,0xd6a468,(k,p)=>{
   // Pens in a cup, a notebook with its pencil, and a calendar that stands by itself.
   k.lathe(-.17,0,-.05,[[0,0],[.036,0],[.038,.09],[.033,.09],[0,.02]],gloss(p.a),16);[[0xe0665a,-.012,.01],[0xf3c057,.014,.006],[0x6db58c,.0,-.014],[0x7a5fc0,.016,-.012]].forEach(([c,x,z],i)=>{k.rod(-.17+x*.4,.03,-.05+z*.4,-.17+x*1.9,.16+.012*(i%2),-.05+z*1.9,.0048,c,{s:6});k.ball(-.17+x*1.92,.163+.012*(i%2),-.05+z*1.92,.006,.006,.006,i%2?W:K,6)});
   k.at(.02,0,.06,{ry:.14},()=>{for(const s of sides)k.at(s*.068,.004,0,{rz:s*.05},()=>{k.box(0,0,0,.132,.008,.17,p.a,.002);k.box(0,.007,0,.124,.008,.16,W,.002);for(let i=0;i<5;i++)k.box(0,.0155,-.056+i*.026,.092,.0008,.0025,0x9fb4c8,0)});k.rod(.03,.024,.05,.115,.024,-.045,.005,sun,{s:6});k.rod(.115,.024,-.045,.124,.024,-.055,.005,K,{s:6,top:.001})});
   k.at(.17,0,-.06,{ry:-.25},()=>{k.at(0,.004,.028,{rx:-.3},()=>{k.box(0,0,0,.14,.15,.005,W,.002);k.box(0,.112,.0035,.14,.038,.004,p.a,.001);for(let i=0;i<20;i++)k.box(-.052+i%5*.026,.022+Math.floor(i/5)*.021,.003,.012,.01,.002,i===13?0xe0665a:0xc9d3dc,0)});k.at(0,.004,-.03,{rx:.24},()=>k.box(0,0,0,.14,.15,.005,wood(p.w),.002));for(let i=0;i<6;i++)k.at(-.05+i*.02,.15,-.004,{ry:Math.PI/2},()=>k.hoop(0,0,0,.009,.0016,S,{s:10}))})
  }],
  backpack:[0x4f86c6,0xf3c057,(k,p)=>{
   k.pad(0,0,-.02,.32,.42,.2,cloth(p.a),.3,22);k.pad(0,.03,.075,.25,.19,.09,cloth(p.ad),.28,18);k.box(0,.17,.121,.2,.008,.006,G,.002);k.ball(.085,.165,.126,.008,.014,.005,G,7);
   k.at(0,.3,.05,{rx:.12},()=>k.pad(0,0,0,.29,.14,.12,cloth(p.al),.36,18));for(const s of sides){k.box(s*.075,.2,.112,.026,.13,.008,cloth(p.w),.003);k.box(s*.075,.225,.118,.032,.024,.006,G,.003);k.tube([[s*.09,.38,-.1],[s*.13,.3,-.18],[s*.12,.1,-.17],[s*.1,.04,-.11]],.016,cloth(p.w),{steps:9,s:6});k.pad(s*.165,.05,-.01,.05,.15,.11,cloth(p.ad),.3,12)}
   k.tube([[-.05,.41,-.07],[-.03,.465,-.07],[.03,.465,-.07],[.05,.41,-.07]],.011,cloth(p.w),{steps:8,s:6});k.slab(0,.09,.115,'star',.075,.075,.012,cloth(p.w),.004);
   bottle(k,.178,.0,.024,.2,gloss(0x7fd6e6),W,.09);k.rod(-.11,.13,.115,-.12,.09,.135,.003,G,{s:4});k.ball(-.12,.07,.138,.022,.024,.02,cloth(0xf7a8b8),9)
  }],
  ceilfan:[0xf6e6c8,0xa06f43,(k,p)=>{
   // Five blades that turn slowly over a warm lamp.
   k.cyl(0,.4,0,.075,.05,metal(p.a),{s:20});k.rod(0,.22,0,0,.42,0,.014,G);k.lathe(0,.14,0,[[0,0],[.09,0],[.115,.03],[.1,.08],[.03,.1],[0,.1]],G,24);
   k.lathe(0,.0,0,[[0,0],[.06,.01],[.105,.05],[.115,.09],[.1,.13],[0,.14]],glow(0xffe2a8),22);k.hoop(0,.128,0,.108,.008,G,{lie:true,s:26});
   k.move(0,.19,0,{axis:'y',spin:.3},()=>around(5,0,(x,z,a)=>k.at(0,0,0,{ry:a},()=>{k.box(0,-.004,.13,.035,.012,.12,G,.004);k.at(0,0,.18,{rz:.13},()=>k.box(0,0,.2,.13,.012,.42,wood(p.w),.02));k.at(0,.0,.585,{rz:.13},()=>k.ball(0,.006,0,.064,.006,.03,wood(p.w),12))})));
   k.rod(.05,.02,0,.05,-.0,0,.0025,G,{s:4});k.halo(0,.06,0,.5,0xffd694)
  }]
 }
}
