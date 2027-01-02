// The dearest vehicles of Tổ Ấm. Each has a silhouette of its own, drawn from a few
// outlines along its length: how wide it is, where the shoulder runs and how high
// the middle stands. Forward is +z. The seats line up with rides in nest-play.js
// and passengers in nest-seats.js. Doors turn with `lid`, exhaust fire grows with
// `water`, so both need nothing but the numbers of a drive.
// What they are all put together from. nest-ships.js builds with the same parts.
export function workshop({pi,tau,sides,metal,glow,glass,cloth,gloss}){
 const carbon=[0x151a26,'gloss'],ink=0x0b0e18,rubber=0x181b22,chrome=metal(0xe6eefb),steel=metal(0x8993a8),gold=metal(0xf6be55),white=glow(0xf2fbff),red=glow(0xff2447);
 const pearl=c=>[c,'pearl'],gem=c=>[c,'gem'],mix=(a,b,t)=>a+(b-a)*t,hold=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=t=>{const u=hold(t);return u*u*(3-2*u)};
 // A smooth line through [z, value] points, from the tail to the nose.
 function line(points){
  return z=>{
   let i=0;while(i<points.length-2&&z>points[i+1][0])i++;
   const [a,p]=points[i],[b,q]=points[i+1],h=b-a,t=hold((z-a)/h),m=j=>{const l=points[Math.max(0,j-1)],r=points[Math.min(points.length-1,j+1)];return (r[1]-l[1])/(r[0]-l[0])*h};
   const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p+(t3-2*t2+t)*m(i)+(3*t2-2*t3)*q+(t3-t2)*m(i+1)
  }
 }
 // A sheet of paint: smooth, or cut into flat stones when `cut` holds colours.
 function sheet(k,f,nu,nv,c,back=false,cut=null){
  if(!cut){k.weave(f,nu,nv,c,back);return}
  const U=Math.max(1,Math.round(nu/3.2)),V=Math.max(1,Math.round(nv/3)),p=(i,j)=>f(i/U,j/V);
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){
   const a=p(i,j),b=p(i+1,j),d=p(i+1,j+1),e=p(i,j+1),tint=n=>cut[(i*7+j*5+n*3)%cut.length],tri=(x,y,z,n)=>k.face(back?[x,z,y]:[x,y,z],tint(n));
   if((i+j)%2){tri(a,b,d,0);tri(a,d,e,1)}else{tri(a,b,e,0);tri(b,d,e,1)}
  }
 }
 // ---- The body --------------------------------------------------------------
 // half, belt, deck: outlines over z · wheels: [rear, front] · r: their size
 // bow: how round the nose and the tail are seen from above · pinch: how deep the
 // doors are drawn in · hump: how the fenders rise over the wheels.
 function body(k,o){
  const {half,belt,deck,wheels,r=.35,gap=.05,base=.14,tail,nose,bow=[.1,.2],tuck=.07,pinch=.05,hump=[.05,.05],paint,rear=paint,door=[-.42,.62],top=paint,cut=null}=o,R=r+gap;
  const far=.93,Z=(z,x)=>{const q=1-Math.min(1,(x/far)**2);return z+bow[1]*q*soft((z-.75)/(nose-.75))-bow[0]*q*soft((-.9-z)/(-.9-tail))};
  const flank=(z,y,s,out=0)=>{
   const h=hold((y-base)/(belt(z)-base)),x=half(z)-tuck*(1-h)**2-pinch*Math.exp(-(((h-.47)/.24)**2))*soft((z+.95)/.45)*soft((1.02-z)/.4);
   return [s*(x+out),y,Z(z,x)]
  };
  const crown=(z,c)=>{
   const a=Math.abs(c),n=a**2.3,bump=(1-a**6)*Math.exp(-(((a-.76)/.2)**2))*(hump[0]*Math.exp(-(((z-wheels[0])/.46)**2))+hump[1]*Math.exp(-(((z-wheels[1])/.4)**2)));
   return mix(deck(z),belt(z),n)+bump
  };
  const lid=(c,z,out=0)=>{const x=c*half(z);return [x,crown(z,c)+out,Z(z,x)]};
  const under=(z,w)=>w===undefined||Math.abs(z-w)>=R?base:Math.max(base,r+Math.sqrt(Math.max(0,R*R-(z-w)**2)));
  for(const s of sides){
   // Tail, rear arch, haunch, sill under the door, front arch, nose.
   const part=(a,b,c,n,w)=>sheet(k,(u,v)=>{const z=w===undefined?mix(a,b,u):w-R*Math.cos(u*pi);return flank(z,mix(under(z,w),belt(z),v),s)},n,9,c,s>0,c===carbon?null:cut);
   part(tail,wheels[0]-R,rear,5);part(0,0,rear,16,wheels[0]);part(wheels[0]+R,door[0],rear,4);part(door[0],door[1],carbon,5);if(wheels[1]-R>door[1])part(door[1],wheels[1]-R,paint,3);part(0,0,paint,16,wheels[1]);part(wheels[1]+R,nose,paint,6);
   for(const w of wheels){
    // The dark inside of the arch and its lip.
    k.weave((u,v)=>{const a=(u-.5)*pi*1.24,z=w+Math.sin(a)*(R-.004);return [s*(half(w)-.03-.34*v),r+Math.cos(a)*(R-.004),Z(z,half(w))]},14,3,[ink,'matte'],s>0);
    k.tube(Array.from({length:9},(_,i)=>{const a=(i/8-.5)*pi*1.12,z=w+Math.sin(a)*R;return flank(z,r+Math.cos(a)*R,s,.004)}),.019,o.lip||carbon,{steps:16,s:6})
   }
  }
  sheet(k,(u,v)=>lid(u*2-1,mix(tail,o.split??nose,v)),20,o.split===undefined?34:18,top,true,cut);
  if(o.split!==undefined)sheet(k,(u,v)=>lid(u*2-1,mix(o.split,nose,v)),20,18,paint,true,cut);
  // The face (dir 1) and the tail (dir -1) close the shell. c runs across, v upwards.
  const end=(dir,c,v,out=0)=>{const z=dir>0?nose:tail,y=mix(base,crown(z,c),v),x=c*flank(z,mix(base,belt(z),v),1)[0];return [x,y,Z(z,x)+dir*(.05*Math.sin(v*pi)*(1-c*c)+out)]};
  sheet(k,(u,v)=>end(1,u*2-1,v),16,7,paint,false,cut);sheet(k,(u,v)=>end(-1,u*2-1,v),16,7,rear,true,cut);
  k.pad(0,base-.04,(wheels[0]+wheels[1])/2,1.2,.1,wheels[1]-wheels[0]+.9,carbon,.2,18);
  // A patch of another colour, and a place that faces the way the skin does.
  const patch=(dir,[a,b],[d,e],c,out=.008)=>k.weave((u,v)=>end(dir,mix(a,b,u),mix(d,e,v),out),Math.ceil(Math.abs(b-a)*8)+1,4,c,dir<0);
  const on=(dir,c,v,fn,out=.01)=>{const [x,y,z]=end(dir,c,v,out),a=end(dir,Math.min(1,c+.02),v),b=end(dir,Math.max(-1,c-.02),v),e=end(dir,c,Math.min(1,v+.03)),f=end(dir,c,Math.max(0,v-.03));
   k.at(x,y,z,{ry:Math.atan2(-(a[2]-b[2])*dir,(a[0]-b[0])*dir),rx:-Math.atan2((f[2]-e[2])*dir,e[1]-f[1])},fn)};
  // Leather where the glasshouse stands on the deck.
  const well=(D,c,[a,b])=>k.weave((u,v)=>{const z=mix(a,b,v),x=(u*2-1)*(D(1,z)[0]-.035);return [x,crown(z,x/half(z))+.006,Z(z,x)]},10,12,c,true);
  return {flank,lid,Z,base,R,r,end,patch,on,well}
 }
 // A door that swings around its front edge: up like a wing, or outwards.
 function doors(k,shell,{z=[-.42,.62],y,belt,paint,trim,how='up',cut=null,lining=[0x20242f,'cloth'],extra}){
  for(const s of sides){
   const hinge=how==='up'?[s*.8,.44,z[1]]:[s*.84,.4,z[0]],[X,Y,Q]=hinge;
   k.move(X,Y,Q,how==='up'?{axis:'x',lid:1.08}:{axis:'y',lid:s*1.05},()=>k.at(-X,-Y,-Q,()=>{
    sheet(k,(u,v)=>{const q=mix(z[0],z[1],u);return shell.flank(q,mix(y,belt(q)+.002,v),s,.007)},9,9,paint,s>0,cut);
    sheet(k,(u,v)=>{const q=mix(z[0],z[1],u);return shell.flank(q,mix(y,belt(q),v),s,-.022)},5,5,lining,s<0);
    // The seam and the handle.
    const e=.0125,at=(q,h)=>shell.flank(q,h,s,e);
    k.tube([at(z[1],belt(z[1])),at(z[1],mix(y,belt(z[1]),.5)),at(z[1]-.03,y),at(mix(...z,.5),y),at(z[0]+.05,y),at(z[0],mix(y,belt(z[0]),.45)),at(z[0],belt(z[0]))],.006,ink,{steps:20,s:4});
    const [hx,hy,hz]=at(mix(...z,.18),belt(mix(...z,.18))-.075);k.box(hx,hy,hz,.016,.018,.13,trim,.006);
    extra?.(s,at)
   }))
  }
 }
 // The glasshouse, from the foot of the windscreen to the tail. c runs from the
 // left sill over the roof to the right one.
 function dome({foot,top,half,front,back,bow=.1}){
  return (c,z,out=0)=>{
   const a=c*pi/2,sn=Math.sin(a),w=half(z)+out,h=Math.max(0,top(z)-foot(z)),x=w*Math.sign(sn)*Math.abs(sn)**.78;
   return [x,foot(z)+h*Math.abs(Math.cos(a))**.6+out,z+bow*(1-(x/w)**2)*soft((z-front+.5)/.5)-bow*.6*(1-(x/w)**2)*soft((back+.5-z)/.5)]
  }
 }
 function cabin(k,D,{front,back,roof,paint,pane=0x1d3350,rail=.62,frame=carbon,cut=null,open=false}){
  const smoke=glass(pane),strip=(c,a,b,r,col,n=9)=>k.tube(Array.from({length:n},(_,i)=>D(c,mix(a,b,i/(n-1)))),r,col,{steps:18,s:6});
  k.weave((u,v)=>D(mix(-rail,rail,u),mix(roof[1],front,v)),14,8,smoke,true);
  for(const s of sides)strip(s*rail,roof[1]-.02,front,.024,frame);
  if(open){k.tube(Array.from({length:9},(_,i)=>D(mix(-rail,rail,i/8),roof[1])),.024,frame,{steps:16,s:6});return}
  for(const s of sides){
   k.weave((u,v)=>D(s*mix(rail,.985,u),mix(back+.28,front-.12,v)),6,16,smoke,s>0);
   strip(s*rail,back+.04,roof[1],.03,paint);
   const post=mix(roof[0],roof[1],.12);k.tube([.62,.78,.92,.99].map(c=>D(s*c,post-(c-.62)*.18,.004)),.022,frame,{steps:8,s:6})
  }
  k.weave((u,v)=>D(mix(-rail,rail,u),mix(back,roof[0],v)),12,8,smoke,true);
  sheet(k,(u,v)=>D(mix(-rail,rail,u),mix(roof[0],roof[1],v),.012),16,9,paint,true,cut)
 }
 // Two bucket seats, a dashboard with a lit screen and a wheel for the driver.
 function inside(k,{seat,trim,dash=ink,y=.45,z=-.13,rows=[0],tall=1,lit=0x5fe3ff}){
  k.pad(0,y-.02,z-.1,1.24,.1,1.3,ink,.3,16);
  for(const row of rows)for(const s of sides){
   const x=s*.28;k.pad(x,y+.01,z+row,.48,.17,.46,cloth(seat),.32,14);
   k.at(x,y+.12,z+row-.22,{rx:-.18},()=>{k.pad(0,0,0,.46,.42*tall,.13,cloth(seat),.4,14);k.pad(0,.38*tall,0,.27,.15,.11,cloth(seat),.5,10);for(const e of sides)k.box(e*.15,.08,.066,.03,.28*tall,.014,trim,.006);k.box(0,.41*tall,.056,.1,.03,.012,trim,.005)})
  }
  k.pad(0,y+.12,z+.6,1.12,.15,.26,dash,.4,16);k.box(.03,y+.24,z+.5,.3,.1,.02,glow(lit),.012);k.box(0,y+.06,z+.16,.09,.13,.55,carbon,.03);k.box(0,y+.185,z+.2,.05,.012,.34,trim,.004);
  k.at(-.28,y+.34,z+.44,{rx:-.5},()=>{k.hoop(0,0,0,.12,.017,ink,{s:18});k.rod(-.11,0,0,.11,0,0,.012,trim,{s:6});k.dot(0,0,.018,.036,trim,10)})
 }
 // ---- Wheels --------------------------------------------------------------------
 function wheels(k,{at,x,r=.35,w=.25,rim,blade=5,brake=0xff3b3b,ring}){
  at.forEach((z,n)=>k.move(0,r,z,{axis:'x',roll:1/r},()=>{
   for(const s of sides)k.at(s*x[n],0,0,{ry:s*pi/2},()=>{
    k.at(0,0,0,{rx:pi/2},()=>{k.lathe(0,0,0,[[r*.76,-w/2],[r*.93,-w/2],[r,-w*.34],[r,w*.34],[r*.93,w/2],[r*.76,w/2-.004]],rubber,26);k.lathe(0,0,0,[[r*.8,w/2-.01],[r*.74,w/2-.02],[r*.7,-.02],[0,-.02]],steel,20)});
    k.hoop(0,0,w/2-.006,r*.77,.013,rim,{s:22});if(ring)k.hoop(0,0,w/2+.001,r*.87,.007,ring,{s:22});
    k.dot(0,0,.012,r*.52,metal(0x5f6880),20);k.at(0,0,.03,{rz:.9},()=>k.box(0,r*.36,0,r*.5,r*.24,.05,gloss(brake),.012));
    // Twin blades with a ridge, deeper in the middle than at the edge.
    for(let i=0;i<blade;i++)for(const e of sides)k.at(0,0,0,{rz:i*tau/blade+e*.17},()=>{
     const a=[-.024,r*.14,w*.3],b=[.024,r*.14,w*.3],d=[.034,r*.76,w/2-.012],f=[-.034,r*.76,w/2-.012],m=[0,r*.14,w*.3+.022],q=[0,r*.76,w/2+.008];
     k.face([b,d,q,m],rim);k.face([m,q,f,a],rim);k.face([[-.034,r*.76,w*.2],[-.024,r*.14,w*.12],a,f],ink);k.face([b,[.024,r*.14,w*.12],[.034,r*.76,w*.2],d],ink)
    });
    k.at(0,0,w*.16,{rx:pi/2},()=>k.cyl(0,0,0,r*.2,w*.24,rim,{s:16}));k.dot(0,0,w*.4+.006,r*.11,ink,12);k.dot(0,0,w*.4+.008,r*.06,rim,8)
   })
  }))
 }
 // Fire from the exhausts: longer the faster it goes, gone when it stands.
 function fire(k,z,spots,[hot,cool],size=1){
  k.move(0,spots[0][1],z,{water:1},()=>{for(const [x,y] of spots)k.at(x,y-spots[0][1],0,{rx:-pi/2},()=>{k.lathe(0,0,0,[[0,0],[.058*size,.02],[.07*size,.1*size],[.036*size,.26*size],[0,.46*size]],glow(cool),12);k.lathe(0,.004,0,[[0,0],[.036*size,.03],[.04*size,.08*size],[0,.27*size]],glow(hot),10)})})
 }
 const pipes=(k,z,list,c,r=.06)=>{for(const [x,y] of list)k.at(x,y,z,{rx:-pi/2},()=>{k.lathe(0,-.06,0,[[r*.82,0],[r,0],[r,.12],[r*.78,.125],[r*.72,.03],[0,.02]],c,18)})};
 const under=(k,c,w=.92,n=3)=>{for(const s of sides){k.box(s*w*.82,.095,0,.02,.02,1.4,glow(c),.006);for(let i=0;i<n;i++)k.halo(s*w,.1,(i-(n-1)/2)*.95,.42,c)}};
 // The badge of the island: sun, twin peaks and waves.
 const badge=(k,s=1)=>k.at(0,0,0,{s},()=>{k.dot(0,0,0,.086,gold,24);k.dot(0,0,.002,.073,0x10264b,24);k.dot(.028,.03,.004,.018,0xffbe40,12);for(const [x,y,w] of [[-.02,.05,.044],[.025,.02,.03]])k.poly([[x-w,-.017],[x+w,-.017],[x,y]],.006,0xfff4c4);k.flat(0,-.029,.007,.11,.012,0x30edf6);k.flat(0,-.05,.007,.07,.01,0x30edf6)});
 const mirrors=(k,x,y,z,c)=>{for(const s of sides){k.rod(s*x,y,z,s*(x+.17),y+.09,z-.03,.014,carbon);k.at(s*(x+.2),y+.1,z-.03,{ry:s*.18},()=>{k.ball(0,0,0,.1,.046,.07,c,12);k.ball(0,0,-.05,.078,.034,.03,chrome,10)})}};
 // A long lamp that follows the skin: points of it, thick in the middle.
 const blade=(k,points,r,c)=>k.tube(points,r,c,{steps:points.length*3,s:5});

 return {carbon,ink,rubber,chrome,steel,gold,white,red,pearl,gem,mix,hold,soft,line,sheet,body,doors,dome,cabin,inside,wheels,fire,pipes,under,badge,mirrors,blade}
}
export function supers(brushes){
 const {pi,tau,sides,shade,around,metal,glow,glass,cloth,gloss}=brushes,{carbon,ink,rubber,chrome,steel,gold,white,red,pearl,gem,mix,hold,soft,line,sheet,body,doors,dome,cabin,inside,wheels,fire,pipes,under,badge,mirrors,blade}=workshop(brushes);
 // ---- Hắc Báo V12: a black wedge with golden blades ------------------------------
 function panther(k,p){
  const paint=pearl(p.a),trim=metal(p.w),dull=[ink,'matte'];
  const belt=line([[-1.76,.76],[-1.12,.8],[-.45,.65],[.2,.58],[.72,.615],[1.14,.735],[1.62,.43]]);
  const o={tail:-1.76,nose:1.62,wheels:[-1.12,1.14],r:.335,gap:.04,bow:[.06,.24],belt,half:line([[-1.76,.84],[-1.12,.93],[-.4,.865],[.4,.85],[1.14,.92],[1.62,.74]]),deck:line([[-1.76,.8],[-1.1,.81],[-.3,.66],[.7,.655],[1.14,.6],[1.62,.46]]),paint,pinch:.075,hump:[.01,.01],lip:carbon},shell=body(k,o);
  const foot=line([[-1.5,.785],[-1,.78],[-.3,.655],[.6,.65],[1,.61]]),top=line([[-1.5,.79],[-.95,1.0],[-.35,1.165],[.05,1.175],[.4,1.02],[1,.61]]),D=dome({foot,top,half:line([[-1.5,.36],[-.8,.58],[-.1,.66],[.5,.66],[1,.56]]),front:.98,back:-1.48});
  shell.well(D,dull,[-1.4,.92]);cabin(k,D,{front:.98,back:-1.48,roof:[-.5,.12],paint,pane:0x0a0f1c});inside(k,{seat:0x5a1420,trim,lit:0xffc65c});
  doors(k,shell,{y:.2,belt,paint,trim,extra:(s,at)=>blade(k,[at(-.36,.3),at(0,.265),at(.5,.31)],.011,trim)});
  // Engine under the rear glass, with golden heads.
  for(const s of sides)k.at(s*.13,.8,-1.0,{rz:-s*.4},()=>{k.box(0,0,0,.14,.07,.46,trim,.02);for(let i=0;i<4;i++)k.box(0,.07,-.16+i*.107,.11,.012,.04,ink,.004)});
  for(let i=0;i<3;i++)k.at(0,.95-.06*i,-.92-.17*i,{rx:.42},()=>k.box(0,0,0,.72-.08*i,.018,.1,carbon,.006));
  for(const s of sides){
   const q=(z,y,e=.006)=>shell.flank(z,y,s,e),n=(c,z,e=.012)=>shell.lid(s*c,z,e),b=(c,v,e=.014)=>shell.end(-1,s*c,v,e),f=(c,v,e=.014)=>shell.end(1,s*c,v,e);
   // Deep intakes behind the doors.
   sheet(k,(u,v)=>{const z=mix(-.68,-.44,u);return q(z,mix(mix(.52,.34,u),mix(.6,.5,u),v),.009)},5,5,dull,s>0);
   blade(k,[q(-.7,.62),q(-.56,.55),q(-.43,.35),q(-.5,.24)],.014,trim);
   // Head lamps: a sharp Y of light in a black socket.
   sheet(k,(u,v)=>n(mix(.5,.95,u),mix(1.38,1.6,v)-.16*u,.005),7,5,[ink,'gloss'],s>0);
   blade(k,[n(.54,1.57),n(.74,1.46),n(.95,1.24)],.015,white);blade(k,[n(.74,1.46),n(.96,1.42)],.012,white);
   blade(k,[n(.26,1.56,.006),n(.32,1.2,.006),n(.44,.88,.006)],.009,trim);
   shell.patch(1,s>0?[.34,.95]:[-.95,-.34],[.08,.66],dull);for(const v of [.26,.46])blade(k,[f(.36,v-.04),f(.64,v),f(.94,v+.1)],.009,trim);
   // Tail lamps: three slashes that lean inwards over a dark band.
   shell.patch(-1,s>0?[.06,.97]:[-.97,-.06],[.62,.88],[ink,'gloss']);
   for(let i=0;i<4;i++)blade(k,[b(.34+i*.17,.66),b(.44+i*.17,.84)],.017,red);
   k.rod(s*.44,.8,-1.52,s*.5,1.04,-1.66,.028,carbon,{s:7});k.pad(s*.88,.95,-1.68,.04,.24,.44,carbon,.3,12);k.box(s*.905,.97,-1.68,.006,.018,.36,trim,.002)
  }
  blade(k,[shell.end(-1,-.36,.75,.014),shell.end(-1,0,.75,.014),shell.end(-1,.36,.75,.014)],.01,red);
  k.pad(0,1.03,-1.68,1.76,.045,.34,carbon,.26,22);k.box(0,1.05,-1.85,1.7,.026,.02,trim,.006);
  k.pad(0,1.165,-.3,.34,.09,.5,paint,.45,16);k.pad(0,1.178,-.045,.24,.055,.03,dull,.4,10);
  // Splitter, skirts, diffuser.
  k.pad(0,.1,1.5,1.5,.035,.62,carbon,.4,22);blade(k,[[-.7,.13,1.66],[-.4,.125,1.8],[0,.125,1.86],[.4,.125,1.8],[.7,.13,1.66]],.012,trim);
  for(const s of sides){k.box(s*.85,.1,0,.1,.05,1.42,carbon,.014);k.box(s*.9,.13,0,.012,.016,1.36,trim,.004)}
  shell.patch(-1,[-.82,.82],[.02,.4],dull);for(let i=-3;i<=3;i++)k.box(i*.17,.1,-1.83,.018,.18,.16,i%3?carbon:trim,.004);
  const out=[[-.13,.44],[.13,.44]];pipes(k,-1.86,out,trim,.08);fire(k,-1.95,out,[0xfff2b8,0xff8a2a],1.2);
  shell.on(1,0,.8,()=>badge(k,.85),.016);mirrors(k,.68,.7,.52,paint);
  wheels(k,{at:[-1.12,1.14],x:[.8,.79],r:.335,rim:trim,brake:0xe02a2a});under(k,0xffa62e)
 }

 // ---- Hải Vương GT: two blues, a silver curve around each door ---------------------
 function neptune(k,p){
  const paint=pearl(p.a),deep=pearl(0x0c1f6e),trim=chrome,dull=[ink,'matte'];
  const belt=line([[-1.74,.66],[-1.12,.77],[-.45,.65],[.2,.6],[.7,.64],[1.12,.75],[1.6,.55]]);
  const o={tail:-1.74,nose:1.6,wheels:[-1.1,1.12],r:.34,gap:.04,bow:[.2,.26],belt,half:line([[-1.74,.76],[-1.1,.94],[-.4,.87],[.4,.86],[1.12,.92],[1.6,.74]]),deck:line([[-1.74,.7],[-1.1,.81],[-.3,.69],[.7,.68],[1.12,.68],[1.6,.61]]),paint,rear:deep,top:deep,split:.2,pinch:.06,hump:[.045,.03],lip:deep},shell=body(k,o);
  const foot=line([[-1.55,.76],[-1,.79],[-.3,.68],[.6,.67],[1,.66]]),top=line([[-1.55,.76],[-1,1.0],[-.4,1.17],[0,1.185],[.42,1.03],[1,.66]]),D=dome({foot,top,half:line([[-1.55,.24],[-.9,.52],[-.1,.67],[.5,.67],[1,.56]]),front:.98,back:-1.53,bow:.13});
  shell.well(D,cloth(0x4a2a18),[-.8,.92]);cabin(k,D,{front:.98,back:-1.53,roof:[-.78,.1],paint:deep,pane:0x0c2450});inside(k,{seat:0xc98a52,trim});
  // The spine that runs over the roof down to the tail.
  k.tube([-1.5,-1.2,-.8,-.4,0,.12].map(z=>D(0,z,.018)),.02,trim,{steps:22,s:6});
  doors(k,shell,{y:.2,belt,paint,trim,how:'out'});
  for(const s of sides){
   const q=(z,y,e=.018)=>shell.flank(z,y,s,e),n=(c,z,e=.01)=>shell.lid(s*c,z,e),f=(c,v,e=.014)=>shell.end(1,s*c,v,e);
   // The big C.
   k.tube([q(.5,.6),q(.1,.612),q(-.34,.6),q(-.6,.52),q(-.68,.38),q(-.56,.24),q(-.2,.185),q(.5,.18)],.024,trim,{steps:34,s:8});
   sheet(k,(u,v)=>q(mix(-.62,-.44,u),mix(.27,.52,v),.006),4,5,dull,s>0);
   // Four square eyes on each side.
   sheet(k,(u,v)=>n(mix(.5,.96,u),mix(1.34,1.54,v)-.17*u,.005),7,4,[ink,'gloss'],s>0);
   for(let i=0;i<4;i++){const [x,y,z]=n(.56+i*.11,1.455-.045*i,.012);k.at(x,y,z,{rx:-.7,ry:s*.35},()=>k.box(0,-.024,0,.056,.048,.05,white,.012))}
   shell.patch(1,s>0?[.4,.94]:[-.94,-.4],[.08,.52],dull);for(let i=0;i<4;i++)blade(k,[f(.5+i*.12,.12),f(.5+i*.12,.48)],.007,trim);
   k.rod(s*.4,.74,-1.5,s*.4,.89,-1.62,.022,trim,{s:8});k.box(s*.86,.1,0,.1,.05,1.4,carbon,.014)
  }
  // The grille is a scallop shell: rays that open upwards from one point.
  const F=(c,v,e)=>shell.end(1,c,v,e),rim=Array.from({length:15},(_,i)=>{const a=(i/14-.5)*2.5,l=i%2?.93:.8;return [Math.sin(a)*.4,.08+Math.cos(a)*l]}),fan=([c,v],t,e)=>F(c*t,mix(.08,v,t),e);
  for(let i=0;i<14;i++)k.face([fan(rim[i],.1,.012),fan(rim[i+1],.1,.012),fan(rim[i+1],.55,.014),fan(rim[i],.55,.014)],dull,true),k.face([fan(rim[i],.55,.014),fan(rim[i+1],.55,.014),fan(rim[i+1],.97,.012),fan(rim[i],.97,.012)],dull,true);
  k.tube(rim.map(q=>fan(q,1,.016)),.015,trim,{steps:30,s:6});for(let i=1;i<14;i+=2)blade(k,[fan(rim[i],.1,.016),fan(rim[i],.55,.024),fan(rim[i],.97,.016)],.0085,trim);k.ball(...F(0,.1,.02),.05,.035,.03,trim,12);
  {const [x,y,z]=shell.lid(0,1.42,.008);k.at(x,y,z,{rx:-1.35},()=>badge(k,.85))}
  // One ribbon of light over the whole tail, a wing that lies low above it.
  const B=(c,v,e=.014)=>shell.end(-1,c,v,e),band=(v,r,c,w=.96)=>k.tube(Array.from({length:9},(_,i)=>B((i/4-1)*w,v-.06*(i/4-1)**2)),r,c,{steps:24,s:6});
  shell.patch(-1,[-.97,.97],[.6,.9],[ink,'gloss']);band(.8,.024,red);band(.56,.011,trim);
  k.at(0,.88,-1.64,{rx:.1},()=>{k.pad(0,0,0,1.42,.05,.28,deep,.34,22);k.box(0,.012,-.14,1.3,.018,.014,trim,.005)});
  shell.patch(-1,[-.8,.8],[.02,.36],dull);for(let i=-2;i<=2;i++)if(i)k.box(i*.24,.11,-1.9+.03*Math.abs(i),.016,.15,.12,trim,.004);
  const out=[[-.11,.31],[.11,.31]];k.pad(0,.21,-1.99,.46,.2,.07,trim,.4,16);pipes(k,-2.02,out,trim,.075);fire(k,-2.1,out,[0xeaffff,0x3f9bff],1.1);
  k.pad(0,.1,1.5,1.42,.035,.66,carbon,.4,22);
  mirrors(k,.69,.72,.54,paint);wheels(k,{at:[-1.1,1.12],x:[.81,.79],r:.34,rim:chrome,blade:6,brake:0x35b6ff,ring:metal(0x4f8fff)});under(k,0x38a8ff)
 }

 // ---- Long Xa Hoàng Đế: a palace on wheels for four ------------------------------
 function royal(k,p){
  const paint=pearl(p.a),trim=metal(p.w),hood=pearl(0x8f1730);
  const belt=line([[-1.8,.66],[-1.2,.74],[-.4,.76],[.5,.77],[1.2,.78],[1.72,.74]]);
  const o={tail:-1.8,nose:1.72,wheels:[-1.2,1.22],r:.35,gap:.035,bow:[.12,.05],base:.17,belt,half:line([[-1.8,.7],[-1.2,.83],[-.3,.84],[.6,.83],[1.22,.82],[1.72,.74]]),deck:line([[-1.8,.7],[-1.2,.82],[-.4,.8],[.6,.82],[1.2,.87],[1.72,.86]]),paint,top:hood,pinch:.02,tuck:.05,hump:[.0,.02],door:[-.62,.56],lip:trim},shell=body(k,o);
  // The cabin stands upright; its roof is a field of small stars.
  const foot=line([[-1.5,.79],[-.4,.78],[.7,.8],[.95,.84]]),top=line([[-1.5,.8],[-1.22,1.27],[-.7,1.47],[0,1.5],[.4,1.4],[.92,.85]]),D=dome({foot,top,half:line([[-1.5,.58],[-.8,.72],[.2,.73],[.9,.66]]),front:.9,back:-1.48,bow:.06});
  shell.well(D,cloth(0xc99a62),[-1.42,.84]);cabin(k,D,{front:.9,back:-1.48,roof:[-1.16,.26],paint:hood,pane:0xbfd9ea,frame:trim,rail:.66});
  for(let i=0;i<34;i++){const c=(k.rnd()-.5)*1.1,z=mix(-1.1,.2,k.rnd());const [x,y,q]=D(c,z,.016);k.ball(x,y,q,.012,.012,.012,glow(i%3?0xfff3c4:0xbfe6ff),5)}
  for(const s of sides)k.tube([-1.4,-1.1,-.6,0,.4,.86].map(z=>D(s*.985,z,.012)),.014,trim,{steps:20,s:6});
  inside(k,{seat:0xf0cf9c,trim,dash:cloth(0x7a1428),y:.52,z:.1,rows:[0,-.68],tall:.94,lit:0xffd98a});
  doors(k,shell,{z:[-.62,.56],y:.24,belt,paint,trim,how:'out',lining:cloth(0xd9b27c),extra:(s,at)=>k.at(...at(.2,.5),{ry:s*pi/2},()=>{k.dot(0,0,.004,.075,trim,20);k.dot(0,0,.006,.062,hood,20);k.poly(Array.from({length:10},(_,i)=>{const a=-i*tau/10,r=i%2?.022:.052;return [Math.sin(a)*r,Math.cos(a)*r]}).reverse(),.009,trim)})});
  for(const s of sides){
   const q=(z,y,e=.012)=>shell.flank(z,y,s,e),line2=(y,a,b,r)=>blade(k,Array.from({length:7},(_,i)=>q(mix(a,b,i/6),y)),r,trim);
   blade(k,Array.from({length:9},(_,i)=>{const z=mix(-1.74,1.66,i/8);return q(z,belt(z)-.012)}),.013,trim);line2(.235,-.78,.78,.014);
   // Round lamps in golden rings, one large and one small.
   k.at(s*.52,.57,1.79,{ry:s*.16},()=>{k.ball(0,0,0,.115,.115,.05,white,18);k.hoop(0,0,.012,.125,.018,trim,{s:24});for(let i=0;i<4;i++)k.at(0,0,.05,{rz:i*pi/4},()=>k.box(0,-.09,0,.008,.18,.006,trim,.002))});
   k.at(s*.52,.36,1.79,{ry:s*.16},()=>{k.ball(0,0,0,.06,.06,.035,glow(0xffe0a0),14);k.hoop(0,0,.01,.066,.012,trim,{s:18})});
   k.pad(s*.6,.42,-1.86,.1,.24,.06,red,.3,12);k.box(s*.6,.41,-1.87,.13,.014,.05,trim,.004);k.box(s*.6,.655,-1.87,.13,.014,.05,trim,.004);
   // Two pennants.
   k.rod(s*.66,.78,1.5,s*.66,1.1,1.5,.008,trim,{s:6});k.ball(s*.66,1.11,1.5,.016,.016,.016,trim,8);k.at(s*.66,1.07,1.49,{ry:pi/2},()=>k.weave((u,v)=>[u*.2,-.13*v*(1-.5*u),.02*Math.sin(u*6)],8,3,cloth(0xd3203c)));k.at(s*.66,1.07,1.489,{ry:pi/2},()=>k.weave((u,v)=>[u*.2,-.13*v*(1-.5*u),.02*Math.sin(u*6)-.001],8,3,cloth(0xd3203c),true))
  }
  // The gate of a palace for a grille, a golden phoenix on top.
  k.box(0,.22,1.79,.56,.62,.1,trim,.02);k.box(0,.26,1.842,.48,.53,.02,[ink,'matte'],.004);for(let i=-5;i<=5;i++)k.rod(i*.043,.265,1.852,i*.043,.785,1.852,.0135,trim,{s:7});
  k.at(0,.835,1.79,()=>{k.slab(0,.02,-.05,'half',.56,.24,.1,trim,.012);k.at(0,.052,.058,()=>badge(k,.62))});
  k.at(0,.93,1.74,()=>{k.ball(0,.045,0,.03,.045,.06,trim,12);k.tube([[0,.07,.03],[0,.13,.045],[0,.16,.075]],.017,trim,{steps:8,end:.012});k.ball(0,.17,.085,.02,.02,.026,trim,10);for(const s of sides)for(let i=0;i<4;i++)k.tube([[s*.02,.07,-.01],[s*(.08+.02*i),.12+.03*i,-.06],[s*(.13+.01*i),.13+.05*i,-.15-.02*i]],.012,trim,{steps:5,end:.004,s:5});for(let i=-1;i<2;i++)k.tube([[0,.05,-.05],[i*.03,.07,-.14],[i*.06,.12,-.22]],.011,trim,{steps:7,end:.004,s:6})});
  for(const [z,y] of [[1.86,.2],[-1.94,.22]]){k.tube([[-.76,y,z-Math.sign(z)*.2],[-.68,y,z-.02*Math.sign(z)],[0,y,z+.03*Math.sign(z)],[.68,y,z-.02*Math.sign(z)],[.76,y,z-Math.sign(z)*.2]],.038,trim,{steps:18,s:7});for(const s of sides)k.pad(s*.3,y-.07,z+.02*Math.sign(z),.07,.15,.07,trim,.4,10)}
  // A trunk with a golden frame, twin round pipes.
  k.tube([[-.5,.66,-1.915],[-.5,.4,-1.95],[.5,.4,-1.95],[.5,.66,-1.915]],.01,trim,{steps:26,s:5});k.at(0,.56,-1.975,{ry:pi},()=>badge(k,.75));pipes(k,-1.9,[[-.42,.17],[-.3,.17],[.3,.17],[.42,.17]],trim,.04);
  mirrors(k,.72,.86,.6,trim);wheels(k,{at:[-1.2,1.22],x:[.72,.71],r:.35,w:.2,rim:trim,blade:8,brake:0x8f1730,ring:glow(0xfff6e2)});under(k,0xffd27a,.82)
 }

 // ---- Kim Cương Hồng: cut from one stone ----------------------------------------
 function diamond(k,p){
  const cut=[0xff5fb4,0xff9ad4,0xf03fa0,0xb46cff,0xffc6ea,0xe07bff].map(gem),paint=gem(0xf27fc4),trim=metal(p.w),ice=glow(0xffe9ff),stone=[0xfff0fb,0xffa9de,0xc49bff,0xff7cc8].map(gem);
  const belt=line([[-1.74,.72],[-1.1,.8],[-.45,.65],[.2,.59],[.72,.62],[1.12,.735],[1.62,.47]]);
  const o={tail:-1.74,nose:1.62,wheels:[-1.1,1.12],r:.335,gap:.04,bow:[.1,.26],belt,half:line([[-1.74,.78],[-1.1,.93],[-.4,.86],[.4,.85],[1.12,.92],[1.62,.68]]),deck:line([[-1.74,.75],[-1.1,.8],[-.3,.67],[.7,.665],[1.12,.62],[1.62,.5]]),paint,cut,pinch:.06,hump:[.03,.01],lip:trim},shell=body(k,o);
  const foot=line([[-1.5,.76],[-1,.77],[-.3,.665],[.6,.66],[1,.62]]),top=line([[-1.5,.77],[-.95,1.0],[-.35,1.175],[.05,1.185],[.42,1.02],[1,.62]]),D=dome({foot,top,half:line([[-1.5,.34],[-.8,.57],[-.1,.66],[.5,.66],[1,.56]]),front:.98,back:-1.48});
  shell.well(D,cloth(0xffe3f4),[-.62,.92]);cabin(k,D,{front:.98,back:-1.48,roof:[-.55,.1],paint:trim,pane:0xc0409a,frame:trim,cut:stone});inside(k,{seat:0xffffff,trim,dash:cloth(0xe25aa8),lit:0xffd6f4});
  // Brilliants: a table, a girdle and a point, whichever way they lie.
  const brilliant=(x,y,z,r,turn={},n=8)=>k.at(x,y,z,turn,()=>{const a=(i,q,h)=>[Math.sin(i*tau/n)*q,h,Math.cos(i*tau/n)*q];for(let i=0;i<n;i++){k.face([a(i,r,0),a(i+1,r,0),a(i+1,r*.58,r*.36),a(i,r*.58,r*.36)],stone[i%4]);k.face([a(i,r*.58,r*.36),a(i+1,r*.58,r*.36),[0,r*.37,0]],stone[(i+1)%4]);k.face([a(i+1,r,0),a(i,r,0),[0,-r*.95,0]],stone[(i+2)%4])}});
  const shard=(x,y,z,r,h,o,c)=>k.at(x,y,z,o,()=>{for(let i=0;i<5;i++){const a=i*tau/5,b=a+tau/5,q=(t,w,l)=>[Math.sin(t)*w,l,Math.cos(t)*w];k.face([q(a,r*.7,0),q(b,r*.7,0),q(b,r,h*.6),q(a,r,h*.6)],stone[(i+c)%4]);k.face([q(a,r,h*.6),q(b,r,h*.6),[0,h,0]],stone[(i+c+1)%4])}});
  doors(k,shell,{y:.2,belt,paint,trim,cut,lining:cloth(0xffd3ee),extra(s,at){blade(k,[at(.6,.47),at(.1,.435),at(-.4,.42)],.013,trim);for(let i=0;i<4;i++)brilliant(...at(.4-i*.22,.27),.035,{rz:-s*pi/2})}});
  for(const s of sides){
   const q=(z,y,e=.012)=>shell.flank(z,y,s,e),n=(c,z,e=.012)=>shell.lid(s*c,z,e);
   blade(k,[q(-.44,.42),q(-.56,.47),q(-.66,.55)],.013,trim);
   sheet(k,(u,v)=>n(mix(.52,.94,u),mix(1.3,1.55,v)-.12*u,.006),6,5,[ink,'gloss'],s>0);
   for(let i=0;i<3;i++){const [x,y,z]=n(.6+i*.13,1.46-.05*i,.02);brilliant(x,y,z,.05,{rx:.5});k.halo(x,y+.03,z+.03,.11,0xffd6f6)}blade(k,[n(.53,1.55),n(.74,1.36),n(.95,1.2)],.01,ice);
   shell.patch(1,s>0?[.36,.93]:[-.93,-.36],[.1,.5],[ink,'matte']);for(let i=0;i<3;i++)shell.on(1,s*(.5+.15*i),.3,()=>k.at(0,0,0,{rz:pi/4},()=>k.box(0,-.022,0,.044,.044,.014,trim,.004)),.012);
   // Wings of grown crystal instead of a spoiler.
   for(let i=0;i<5;i++)shard(s*(.34+i*.13),.76,-1.5-.02*i,.062-.004*i,.34+.075*i,{rz:-s*(.18+.2*i),rx:-.5},i);
   for(let i=0;i<3;i++)shell.on(-1,s*(.4+i*.22),.76,()=>brilliant(0,0,0,.06,{rx:pi/2}));k.halo(s*.48,.6,-1.92,.24,0xff5fb0)
  }
  blade(k,Array.from({length:7},(_,i)=>shell.end(-1,(i/3-1)*.92,.56,.012)),.014,glow(0xff4fa8));
  {const [x,y,z]=shell.lid(0,1.32,.02);k.at(x,y,z,{rx:.32},()=>{brilliant(0,0,0,.13);k.hoop(0,.004,0,.132,.014,trim,{lie:true,s:20})})}brilliant(0,1.23,-.2,.1);k.hoop(0,1.23,-.2,.102,.012,trim,{lie:true,s:18});
  k.pad(0,.1,1.5,1.46,.035,.64,trim,.4,22);for(const s of sides)k.box(s*.85,.1,0,.1,.05,1.4,trim,.014);
  shell.patch(-1,[-.8,.8],[.04,.38],[ink,'matte']);const out=[[-.3,.25],[.3,.25]];pipes(k,-1.86,out,trim,.075);fire(k,-1.92,out,[0xffffff,0xff7fd6],1.15);
  k.move(0,0,0,{spin:0,rate:1},()=>{for(let i=0;i<9;i++)k.halo((k.rnd()-.5)*1.7,.45+k.rnd()*.75,(k.rnd()-.5)*3.2,.1+.07*k.rnd(),i%2?0xffffff:0xffc2f0,true)});
  mirrors(k,.68,.7,.54,trim);wheels(k,{at:[-1.1,1.12],x:[.8,.79],r:.335,rim:trim,blade:5,brake:0xff5fb8,ring:glow(0xffb0ea)});under(k,0xff6fd0)
 }

 // ---- Hỏa Long Thần Tốc: it opens its wings and flies ------------------------------
 function dragon(k,p){
  const paint=pearl(p.a),trim=metal(p.w),dark=pearl(shade(p.a,-.45)),ember=glow(0xff8a1f),horn=[0xfff0cf,'satin'],dull=[ink,'matte'];
  const belt=line([[-1.76,.68],[-1.1,.8],[-.45,.65],[.2,.59],[.7,.63],[1.1,.76],[1.6,.5]]);
  const o={tail:-1.76,nose:1.6,wheels:[-1.1,1.1],r:.335,gap:.04,bow:[.16,.3],belt,half:line([[-1.76,.74],[-1.1,.92],[-.4,.85],[.4,.84],[1.1,.91],[1.6,.64]]),deck:line([[-1.76,.74],[-1.1,.83],[-.3,.68],[.7,.67],[1.1,.68],[1.6,.58]]),paint,pinch:.07,hump:[.02,.02],lip:trim},shell=body(k,o);
  const foot=line([[-1.4,.78],[-1,.79],[-.3,.67],[.6,.665],[.98,.665]]),top=line([[-1.4,.79],[-.95,.98],[-.35,1.165],[.05,1.175],[.42,1.01],[.98,.665]]),D=dome({foot,top,half:line([[-1.4,.36],[-.8,.57],[-.1,.65],[.5,.65],[.98,.54]]),front:.96,back:-1.38});
  shell.well(D,cloth(0x3a0a0e),[-.62,.9]);cabin(k,D,{front:.96,back:-1.38,roof:[-.6,.1],paint,pane:0x4a0f08,frame:trim});inside(k,{seat:0xe2a03a,trim,lit:0xffb04a});
  doors(k,shell,{y:.2,belt,paint,trim});
  // Scales that lie over each other like tiles, gold among the red.
  const scale=(c,z,w,l,gilt)=>{const a=shell.lid(c-w,z,.004),b=shell.lid(c+w,z,.004),d=shell.lid(c,z+l,.004),e=shell.lid(c,z-l*.75,.026),m=shell.lid(c,z+l*.1,.024),col=gilt?trim:dark;k.face([a,m,e],col);k.face([m,b,e],col);k.face([a,d,m],col);k.face([d,b,m],col)};
  for(let j=0;j<7;j++)for(let i=0,n=5-j%2;i<n;i++)scale((i-(n-1)/2)*.19*(1-.05*j),.95+j*.085,.09*(1-.05*j),.075,(i+j)%3===0);
  for(const s of sides)for(let j=0;j<6;j++)for(let i=0,n=3-j%2;i<n;i++)scale(s*(.72+(i-(n-1)/2)*.15),-1.6+j*.13,.075,.1,(i+j)%3===0);
  // Its face: brows, burning eyes, a snout with nostrils, fangs, whiskers, horns.
  for(const s of sides){
   const n=(c,z,e=.012)=>shell.lid(s*c,z,e),q=(z,y,e=.012)=>shell.flank(z,y,s,e),f=(c,v,e=.014)=>shell.end(1,s*c,v,e);
   sheet(k,(u,v)=>n(mix(.44,.97,u),mix(1.3,1.58,v)-.2*u,.006),7,5,[ink,'gloss'],s>0);
   {const [x,y,z]=n(.7,1.37,.03);k.at(x,y,z,{ry:s*.5,rx:-.75},()=>{k.ball(0,0,0,.13,.06,.03,glow(0xffc23a),14);k.ball(0,0,.022,.02,.055,.014,ink,8)});k.halo(x,y+.03,z+.03,.2,0xff9a2a)}
   blade(k,[n(.36,1.6,.03),n(.6,1.38,.07),n(.97,1.08,.06)],.028,trim);
   k.tube([n(.5,1.12,.02),[s*.5,.92,.96],[s*.6,1.1,.68],[s*.78,1.22,.42]],.055,horn,{steps:14,end:.008,s:8});k.tube([n(.78,1.0,.01),[s*.78,.88,.84],[s*.92,.98,.64]],.034,horn,{steps:9,end:.005,s:7});
   {const [x,y,z]=n(.2,1.56,.0);k.at(x,y,z,{rx:-.3},()=>{k.ball(0,0,.04,.1,.06,.1,paint,14);k.ball(s*.012,.004,.13,.036,.024,.02,ink,8)})}
   k.tube([f(.42,.75,.02),[s*.56,.4,1.99],[s*.8,.5,1.9],[s*.98,.68,1.66]],.018,trim,{steps:14,end:.004,s:6});
   for(let i=0;i<4;i++){const [x,y,z]=f(.18+i*.2,.6,.02);k.at(x,y,z,{rx:pi},()=>k.cyl(0,0,0,.03,.13-.018*i,horn,{top:.002,s:7,b:.002}))}
   blade(k,[q(.95,.46),q(.3,.41),q(-.35,.4),q(-.66,.58)],.013,trim);
   shell.patch(-1,s>0?[.3,.95]:[-.95,-.3],[.56,.86],[ink,'gloss']);shell.on(-1,s*.62,.71,()=>{k.ball(0,0,0,.17,.05,.02,red,14);k.ball(0,0,.016,.018,.044,.012,ink,8)},.014);
   // Wings: bones of gold, skin of fire. They beat while it flies.
   k.move(s*.74,.74,-.55,{axis:'z',stride:s*.62},()=>{
    const a=[0,0,.1],tips=[[1.3,.86,-.3],[1.24,.48,-.86],[.92,.18,-1.2],[.46,.02,-1.22]],X=([x,y,z])=>[s*x,y,z],root=[.02,.0,-.62],elbow=[.52,.62,.2];
    k.tube([X(a),X([.24,.4,.2]),X(elbow)],.045,trim,{steps:9,end:.028,s:7});k.ball(...X(elbow),.045,.045,.045,trim,9);
    tips.forEach((t,i)=>{k.tube([X(elbow),X([mix(elbow[0],t[0],.5),mix(elbow[1],t[1],.5)+.08,mix(elbow[2],t[2],.5)]),X(t)],.022,trim,{steps:8,end:.005,s:5});
     const next=tips[i+1]||root,web=(u,v)=>{const m=[0,1,2].map(j=>mix(elbow[j],mix(t[j],next[j],u),v)),sag=Math.sin(u*pi);return X([m[0]-.04*sag*v,m[1]+.14*v*(1-v)-.05*sag*v,m[2]+.15*sag*v])};
     for(const b of [false,true])k.weave(web,6,6,i%2?[0xff9c1f,'soft']:[0xf2380f,'soft'],b)})
   })
  }
  // A mane of flames down its back, the pearl in its mouth.
  for(let i=0;i<9;i++){const z=-.35-i*.15,y=z>-1.3?D(0,z)[1]:.78,h=.24-.1*Math.abs(i-4)/4;k.at(0,y-.02,z,{rx:-.75},()=>k.tube([[0,0,0],[0,h*.6,.02],[0,h,-.03]],.045,i%2?ember:trim,{steps:6,end:.003,s:6}))}
  shell.patch(1,[-.78,.78],[.06,.58],dull);{const [x,y,z]=shell.end(1,0,.36,.02);k.ball(x,y,z,.078,.078,.06,glow(0xffe08a),14);k.halo(x,y,z+.06,.22,0xffc24a)}
  k.pad(0,.1,1.48,1.36,.035,.62,trim,.4,22);for(const s of sides)k.box(s*.84,.1,0,.1,.05,1.38,trim,.014);
  shell.patch(-1,[-.84,.84],[.03,.46],dull);const out=[[-.17,.3],[.17,.3]];pipes(k,-1.95,out,trim,.09);fire(k,-2.03,out,[0xfff4b0,0xff5a14],1.7);
  mirrors(k,.67,.71,.52,trim);wheels(k,{at:[-1.1,1.1],x:[.79,.78],r:.335,rim:trim,blade:5,brake:0xff4a1c,ring:ember});under(k,0xff7a1f)
 }

 // ---- Phi Thuyền Tinh Vân: no wheels, two rings that hold it in the air ---------------
 function nova(k,p){
  const paint=pearl(p.a),shell2=pearl(0xeaf0ff),trim=metal(p.w),neon=glow(0x6ff2ff),violet=glow(0xb06bff);
  // A long drop, flat below, that ends in the engine.
  const w=line([[-1.6,.4],[-1.1,.66],[-.3,.78],[.6,.68],[1.4,.4],[1.84,.13],[1.92,.03]]),t=line([[-1.6,.72],[-1.1,.84],[-.3,.79],[.6,.72],[1.4,.57],[1.84,.45],[1.92,.4]]),b=line([[-1.6,.34],[-1.1,.25],[-.3,.2],[.6,.22],[1.4,.3],[1.84,.35],[1.92,.39]]);
  const ring=(z,a,out=0)=>{const s=Math.sin(a),c=Math.cos(a),x=(w(z)+out)*Math.sign(s)*Math.abs(s)**.86,m=mix(b(z),t(z),.45);return [x,c>0?m+(t(z)-m+out)*c**.9:m-(m-b(z)+out)*Math.abs(c)**.9,z]};
  k.weave((u,v)=>ring(mix(-1.6,1.92,1-(1-v)**1.35),(u-.5)*tau*.68),30,34,paint,true);
  k.weave((u,v)=>ring(mix(-1.6,1.92,1-(1-v)**1.35),pi+(u-.5)*tau*.32),18,30,shell2,true);
  for(const s of sides){k.tube(Array.from({length:12},(_,i)=>ring(mix(-1.58,1.86,i/11),s*tau*.34,.006)),.016,neon,{steps:36,s:6});k.tube(Array.from({length:9},(_,i)=>ring(mix(-1.3,1.55,i/8),s*tau*.2,.004)),.011,trim,{steps:28,s:6})}
  // Stars and a spiral of dust, laid into the paint.
  for(let i=0;i<54;i++){const z=mix(-1.45,1.5,k.rnd()),a=(k.rnd()-.5)*tau*.56,[x,y,q]=ring(z,a,.001),r=.006+.009*k.rnd()**2;k.ball(x,y,q,r,r,r,i%4?white:i%8?violet:glow(0xffdf8a),5)}
  for(const s of sides)for(let i=0;i<30;i++){const u=i/29,z=mix(-1.4,-.15,u)+.05*Math.sin(i*2.4),a=s*tau*(.15+.05*Math.sin(u*5)+.012*Math.cos(i*3.1)),[x,y,q]=ring(z,a,.001),r=.007+.012*Math.sin(u*pi);k.ball(x,y,q,r,r*.7,r,i%3?violet:neon,5)}
  // The bubble.
  const foot=line([[-1.15,.8],[-.3,.75],[.6,.69],[1.05,.6]]),top=line([[-1.15,.81],[-.75,1.07],[-.25,1.2],[.15,1.19],[.6,.98],[1.05,.6]]),D=dome({foot,top,half:line([[-1.15,.3],[-.5,.57],[0,.62],[.6,.55],[1.05,.28]]),front:1.03,back:-1.13,bow:.05});
  k.weave((u,v)=>D(u*2-1,mix(-1.13,1.03,v)),24,18,glass(0x2f55c8),true);
  for(const s of sides)k.tube(Array.from({length:11},(_,i)=>D(s,mix(-1.13,1.03,i/10),.006)),.022,trim,{steps:26,s:7});k.tube(Array.from({length:9},(_,i)=>D(i/4-1,-.42,.004)),.022,trim,{steps:20,s:7});
  k.weave((u,v)=>{const z=mix(-1.0,.92,v),x=(u*2-1)*(D(1,z)[0]-.03),q=Math.min(1,Math.abs(x)/w(z)),m=mix(b(z),t(z),.45);return [x,m+(t(z)-m)*Math.sqrt(Math.max(0,1-q**2.3))**.9+.008,z]},12,14,cloth(0x2b2160),true);inside(k,{seat:0x7a5cff,trim,lit:0x7df3ff});
  // Swept fins carry the lifting rings.
  for(const s of sides){
   for(const [z,x,r] of [[-.95,1.02,.36],[1.02,.86,.29]]){
    k.tube([[s*(w(z)-.05),.46,z+.08],[s*(x-.18),.44,z+.04],[s*x,.36,z]],.055,paint,{steps:10,s:9,end:.04});
    k.move(s*x,.3,z,{axis:'y',engine:s*2.2},()=>{for(let i=0;i<8;i++)k.at(0,0,0,{ry:i*tau/8},()=>k.face([[0,.02,.05],[-.06,.035,r*.5],[-.02,.02,r*.84],[.06,.05,r*.52]],chrome,true));k.ball(0,.02,0,.07,.05,.07,trim,12)});
    k.lathe(s*x,.2,z,[[r*.9,.02],[r*1.02,0],[r*1.1,.09],[r*1.04,.19],[r*.92,.2],[r*.88,.1],[r*.9,.02]],shell2,30);k.hoop(s*x,.39,z,r*.98,.014,trim,{lie:true,s:30});k.hoop(s*x,.2,z,r*.98,.02,neon,{lie:true,s:30});k.halo(s*x,.12,z,r*1.25,0x58d8ff)
   }
   // Tail fins and lamps.
   k.face([[s*.42,.74,-1.0],[s*.7,1.2,-1.62],[s*.72,1.2,-1.82],[s*.42,.72,-1.6]],paint,true);k.tube([[s*.42,.745,-1.0],[s*.7,1.2,-1.62],[s*.72,1.2,-1.82]],.016,neon,{steps:14,s:6});
   k.tube([ring(1.62,s*.95,.008),ring(1.46,s*1.25,.008),ring(1.2,s*1.42,.008)],.024,white,{steps:12,s:7});const [x,y,z]=ring(1.5,s*1.2,.03);k.halo(x,y,z,.2,0xd8f4ff)
  }
  // The engine: a golden ring that turns around a small sun.
  k.at(0,.53,-1.62,{rx:-pi/2},()=>{k.lathe(0,-.06,0,[[.4,0],[.42,.1],[.38,.24],[.3,.27],[.27,.2],[.24,.06],[0,.05]],shell2,32,.6);k.lathe(0,0,0,[[.24,.01],[.18,.06],[0,.075]],neon,24,.6)});
  k.move(0,.53,-1.74,{axis:'z',spin:.16},()=>{k.hoop(0,0,0,.44,.022,trim,{s:36});for(let i=0;i<6;i++)k.at(0,0,0,{rz:i*tau/6},()=>{k.ball(0,.44,0,.04,.04,.04,i%2?violet:neon,9);k.halo(0,.44,0,.1,i%2?0xb06bff:0x6ff2ff)})});
  k.halo(0,.53,-1.86,.5,0x6fc8ff);fire(k,-1.86,[[0,.53]],[0xffffff,0x8a6bff],2.6);
  k.at(0,.6,1.52,{rx:-1.22},()=>badge(k,.7))
 }
 return {
  panthergt:[0x141722,0xf6be55,panther],
  neptunegt:[0x2f8fe8,null,neptune],
  royallimo:[0xfff6e6,0xf3b548,royal],
  diamondgt:[0xf27fc4,0xffd9a0,diamond],
  dragongt:[0xd3171f,0xffc04a,dragon],
  novagt:[0x2a1f86,0xffce74,nova]
 }
}
