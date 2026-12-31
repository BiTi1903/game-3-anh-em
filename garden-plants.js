import {clay,mix} from './garden-clay.js?v=76dbd94e63f7';

// The pots with their faces and the fifteen crops of Đảo Mây in 3D, one shape for each age.
// The soil lies at y=.4. A ripe crop shows its fruit larger than life, so that it is known at a glance.
const {PI,sin,cos,max,min}=Math,TAU=PI*2,green=[0x1f7a35,0x7fd04a];
const still=[0,0,0,0];

// ---- Pots -----------------------------------------------------------------------------
const pots=[[0xd8551f,0xffa65c],[0xd42a68,0xff9ab8],[0xd98a0c,0xffd45a],[0x0e8f9c,0x6ff0e4],[0x5a2ac8,0xc08cff]];
const rims=[[0xfff3d8,0xe8c99a],[0xb6f04a,0x4fae22],[0xffa6cc,0xe8558f],[0xa97cff,0x5f35d0]];
export function potShape(floor,{style=0,rank=0}={},wet=false,fine=1){
 const g=clay(fine),[dark,light]=pots[min(4,floor)],[rim,under]=rims[style]||rims[0],gold=[0,0,.05,4];
 g.vase([[.05,-.5],[.36,-.5],[.47,-.4],[.56,-.12],[.555,.12],[.49,.3],[.46,.38]],u=>mix(mix(dark,0x2a0a3a,.25),light,.15+u*.95),{sides:30,steps:15,life:still});
 g.place(0,.4,0,1,[0,0,0],()=>g.ring(.5,.085,(u,v)=>mix(under,rim,.5+.62*sin(TAU*v)),{seg:34,sides:12,life:still}));
 // Soil with crumbs. Water makes it dark.
 const earth=wet?[0x2c120c,0x4f2717]:[0x5b2f1c,0x96603a];
 g.sheet(5,18,(u,v)=>{const a=TAU*v,r=.45*u;return [cos(a)*r,.4+.045*(1-u*u)+.018*sin(a*7+u*9),sin(a)*r]},(u,v)=>mix(earth[0],earth[1],.4+.5*sin(v*50+u*23)),{wrap:true,flip:true,life:[0,0,0,wet?0:2]});
 for(let i=0;i<9;i++){const a=i*2.4,r=.13+.028*i;g.ball(cos(a)*r,.44,sin(a)*r,.034,.024,.03,mix(earth[0],earth[1],i%3/2+.2),{seg:6,life:[0,0,0,2]})}
 // The face looks up a little, to the player.
 g.place(0,-.06,0,1,[-.12,0,0],()=>{
  const eye=(x,shape)=>{
   const z=.545-x*x*.55;
   if(shape){g.tube([[x-.065,.005,z],[x,.06,z+.018],[x+.065,.005,z]],.017,0x2a1020,{sides:6,steps:7,life:still});return}
   const lid=(u,v,p)=>[p[1]-.03,1,0,6];g.ball(x,.03,z,.05,.068,.026,0x1e0c1c,{seg:14,life:lid});g.ball(x-.016,.055,z+.022,.019,.022,.01,0xffffff,{seg:8,life:(u,v,p)=>[p[1]-.03,1,1.2,6]});g.ball(x+.018,.012,z+.023,.009,.01,.006,0xffffff,{seg:6,life:(u,v,p)=>[p[1]-.03,1,1,6]})
  };
  eye(-.19,style===2);eye(.19,style===1||style===2);
  g.tube([[-.075,-.045,.553],[-.045,-.082,.557],[0,-.095,.557],[.045,-.082,.557],[.075,-.045,.553]],.0145,0x5a1428,{sides:6,steps:9,life:still});
  if(style===3)g.ball(0,-.082,.55,.04,.034,.02,0xff6f8f,{seg:9});
  for(const x of [-.31,.31])g.ball(x,-.06,.452,.07,.042,.028,mix(light,0xff3f78,.62),{seg:11,life:[0,0,.12,0]})
 });
 const flower=(a,y,r,ink)=>g.place(cos(a)*r,y,sin(a)*r,1,[0,PI/2-a,0],()=>{for(let i=0;i<5;i++){const b=i*TAU/5;g.ball(cos(b)*.048,sin(b)*.048,.02,.035,.035,.016,ink,{seg:7})}g.ball(0,0,.034,.026,.026,.016,0xffc23a,{seg:7})});
 if(rank<3)for(const a of [2.55,.6]){flower(a,.31,.545,a>1?0xffffff:0xffe0ee);g.place(cos(a)*.56,.25,sin(a)*.56,1,[0,PI/2-a,a>1?1.9:-1.9],()=>g.leaf(.15,.05,green,{bend:.3,nu:4,life:[0,0,0,1]}))}
 if(rank>0)for(let i=0;i<g.few(26,14);i++){const a=i*TAU/g.few(26,14);g.ball(cos(a)*.475,-.41,sin(a)*.475,.042,.042,.042,rank>1?0xffc93c:0xfff4ec,{seg:7,life:rank>1?gold:[0,0,.08,0]})}
 if(rank>1){
  g.place(0,.27,0,1,[0,0,0],()=>g.ring(.515,.026,0xffc93c,{seg:34,sides:7,life:gold,wave:.025,waves:9}));
  for(const x of [-1,1])g.tube([[x*.44,.2,.33],[x*.5,-.06,.26],[x*.4,-.32,.24],[x*.24,-.4,.41]],[.022,.03,.026,.01],0xffc93c,{sides:7,steps:9,life:gold})
 }
 if(rank>2){
  g.place(0,.33,.53,1,[-.2,0,0],()=>{for(const [x,h] of [[-.13,.13],[-.065,.17],[0,.24],[.065,.17],[.13,.13]])g.place(x,0,-x*x*.8,1,[0,0,-x*2],()=>g.leaf(h,.042,0xffcf4a,{bend:.1,nu:4,life:gold}));g.ball(0,.05,.035,.042,.05,.026,0xff3560,{seg:9,life:[0,0,.35,3]})});
  for(const x of [-1,1])for(let i=0;i<4;i++)g.place(x*.52,.2-.06*i,.1,1,[.1,-x*.35,-x*(1.05+.24*i)],()=>g.leaf(.36-.055*i,.058,[0xffe9b0,0xffffff],{bend:.2,nu:5,life:[.012,i,.12,0]}))
 }
 return g.build()
}

// ---- Crops ----------------------------------------------------------------------------
const sway=(y,k=.05,at=0)=>[k*max(0,y-.4)**1.5,at,0,1],soil=.42;
// A stem from the soil, and where its end is.
function stem(g,x,h,lean,ink,{r=.026,at=0,base=soil,skin=1}={}){const top=[x+lean,base+h,.06*sin(at*3)];g.tube([[x,base-.04,0],[x+lean*.3,base+h*.5,.03],top],[r*1.25,r,r*.75],ink,{sides:7,steps:6,close:false,life:(u,v,p)=>{const q=sway(p[1],.05,at);q[3]=skin;return q}});return top}
function foliage(g,p,l,w,a,lift,ink,{k=.05,at=0,glow=0,...more}={}){g.place(...p,1,[0,PI/2-a,0],()=>g.place(0,0,0,1,[PI/2-lift,0,0],()=>g.leaf(l,w,ink,{...more,life:(u,v)=>[k*max(0,p[1]-.3)**1.5+.05*l*u*u,at+u,glow,1]})))}
const blossom=(g,[x,y,z],r,ink,heart=0xffd23f,n=5,at=0)=>g.place(x,y,z,1,[.5,0,0],()=>{for(let i=0;i<n;i++)g.place(0,0,0,1,[0,0,i*TAU/n],()=>g.leaf(r,r*.42,[mix(ink,0xffffff,.1),mix(ink,0xffffff,.45)],{bend:.4,nu:4,life:[.012,at,.1,0]}));g.ball(0,0,.03,r*.27,r*.27,r*.2,heart,{seg:7,life:[.012,at,.15,0]})});
const cap=(g,r,ink,n=7,glow=0)=>{for(let i=0;i<n;i++)g.place(0,0,0,1,[0,i*TAU/n,0],()=>g.place(0,0,0,1,[1.25,0,0],()=>g.leaf(r,r*.27,ink,{bend:-.35,nu:4,life:[.01,0,glow,1]})))};
const fruit={
 berry(g,r,[dark,light,seed,leaf],glow=0){
  const line=[[.02,-1.25],[.34,-1.05],[.7,-.5],[.86,.05],[.7,.42],[.2,.52],[.01,.5]],life=[.012,0,glow,0];
  g.vase(line.map(([a,b])=>[a*r,b*r]),[mix(dark,0x3a0014,.15),dark,light],{sides:18,steps:12,life});
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){const y=[.18,-.18,-.54,-.86][j],k=[.8,.83,.66,.44][j]*r,a=(i+j%2*.5)*TAU/8;g.ball(cos(a)*k,y*r,sin(a)*k,r*.045,r*.075,r*.045,seed,{seg:5,life})}
  g.place(0,r*.48,0,1,[0,0,0],()=>{cap(g,r*.85,leaf,7,glow);g.tube([[0,0,0],[0,r*.35,0]],r*.07,leaf[0],{sides:5,steps:2,life:[.012,0,0,1]})})
 },
 round(g,r,[dark,light],cheek){
  g.ball(0,0,0,r,r*.95,r,(u,v)=>mix(mix(dark,light,.15+.85*(1-u)),cheek||light,max(0,sin(TAU*v+.9))*.55),{seg:20,bump:(X,Y,Z)=>-.17*max(0,Y-.72)*3-.05*max(0,-Y-.8)*4+(cheek?-.07*max(0,1-Math.abs(X)*6)*max(0,Z+.3):0),life:[.012,0,.03,0]});
  g.tube([[0,r*.72,0],[r*.05,r*1.05,0],[r*.16,r*1.3,0]],[r*.07,r*.06,r*.08],0x6b3d22,{sides:6,steps:3,life:[.012,0,0,2]});
  g.place(r*.06,r*.98,0,1,[.3,0,-1],()=>g.leaf(r*.85,r*.27,green,{bend:.5,life:[.012,0,0,1]}))
 },
 bunch(g,r,[dark,light],rows=[4,4,3,2,1],leaf=true){
  const b=r*.31;rows.forEach((n,j)=>{for(let i=0;i<n;i++){const a=i*TAU/n+j*.7,k=n>1?b*(.38+.37*n):0;g.ball(cos(a)*k,-j*b*1.36,sin(a)*k*.8,b,b,b,(u,v)=>mix(light,dark,.15+u*.9),{seg:10,life:[.018,0,.04,0]})}if(n>3)g.ball(0,-j*b*1.36+b*.3,0,b,b,b,dark,{seg:8,life:[.018,0,0,0]})});
  if(leaf)for(const s of [-1,1])g.place(0,b*.9,0,1,[.9,s*1,s*.9],()=>g.leaf(r*.9,r*.4,green,{bend:.35,wavy:.2,life:[.018,0,0,1]}))
 },
 scaly(g,r,[dark,light,tip],glow=0){
  g.ball(0,0,0,r*.84,r,r*.84,[light,dark,mix(dark,0x3a0030,.25)],{seg:18,life:[.012,0,glow*.5,0]});
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){const y=[.6,.22,-.18,-.56][j],a=(i+j%2*.5)*TAU/6,k=Math.sqrt(1-y*y)*.8;g.place(cos(a)*k*r,y*r,sin(a)*k*r,1,[0,PI/2-a,0],()=>g.place(0,0,0,1,[.62-y*.4,0,0],()=>g.leaf(r*.5,r*.14,[light,tip],{bend:.55,nu:4,life:[.012,0,glow,1]})))}
  g.place(0,r*.9,0,1,[0,0,0],()=>{for(let i=0;i<5;i++)g.place(0,0,0,1,[.32,i*TAU/5,0],()=>g.leaf(r*.7,r*.15,[light,tip],{bend:.4,nu:4,life:[.012,0,glow,1]}))})
 }
};
const raw=(ink,k)=>ink.map((c,i)=>i<2?mix(c,i?0xc4e86a:0x5f9f35,1-k):c);
const crownOf=(g,x,y,r,ink,at,n=9)=>{for(let i=0;i<n;i++){const a=i*2.4+at,q=i/n,k=r*.62*Math.sqrt(q);g.ball(x+cos(a)*k,y+r*(.3-.55*q)+.1*r*sin(i*3),sin(a)*k*.8,r*(.55-.12*q),r*.5,r*(.55-.12*q),u=>mix(ink[1],ink[0],u*1.15),{seg:11,bump:(X,Y,Z)=>.09*sin(X*9+i)*sin(Y*8)*sin(Z*9),life:[.035*max(.2,y-.4),at,0,1]})}};
// How far each age has come: size of the plant, size of the fruit, how ripe it is.
const ages={leaves:[.62,0,0],bloom:[.85,0,0],fruit:[1,.62,.25],ripe:[1,1,1]};
const vine=(g,k,spread,count,ink,{l=.3,w=.13,lift=.5,at=0}={})=>{for(let i=0;i<count;i++){const a=i*2.4+at,h=k*(.16+.3*(i/count)),x=cos(a)*spread*k,z=sin(a)*spread*k*.75;g.tube([[x*.2,soil,z*.2],[x*.6,soil+h*.8,z*.6],[x,soil+h,z]],.016,ink[0],{sides:5,steps:3,life:(u,v,p)=>sway(p[1],.05,i)});for(const o of [-.75,0,.75])foliage(g,[x,soil+h,z],l*k*(o?.85:1),w*k,a+o,lift,ink,{at:i,wavy:.12})}};
const tree=(g,k,ink,at)=>{g.tube([[0,soil-.04,0],[.03,soil+.22*k,0],[-.02,soil+.46*k,0]],[.075*k,.055*k,.05*k],[0x6b3f24,0xa06a3c],{sides:9,steps:6,life:[0,0,0,2]});crownOf(g,0,soil+.72*k,.43*k,ink,at,11)};
const hang=(g,list,k,make)=>{for(const [x,y,z,s=1] of list)g.place(x*k,soil+y*k,z*k,s,[0,x*2,-x*.4],make)};
const lily=(g,k,s,petals,heart,glow,rings=3)=>{for(let j=0;j<rings;j++){const n=9-j*2,q=j/(rings-1);for(let i=0;i<n;i++)g.place(0,k,0,1,[0,(i+j*.5)*TAU/n,0],()=>g.place(0,0,0,1,[1.12-q*.85,0,0],()=>g.leaf(s*(1-.2*q),s*.33,[mix(petals[1],petals[0],.25),mix(petals[1],petals[0],.15),mix(petals[0],0xff3f8f,petals[0]===0xff9ac4?.3:0)],{bend:-.5,fold:.55,nu:7,point:1.05,life:[.02,j,glow+.16,1]})))}g.ball(0,k+s*.16,0,s*.17,s*.15,s*.17,heart,{seg:11,life:[.02,0,.4+glow,0]});for(let i=0;i<9;i++){const a=i*TAU/9;g.ball(cos(a)*s*.19,k+s*.25,sin(a)*s*.19,s*.03,s*.06,s*.03,0xffd23f,{seg:5,life:[.02,0,.4,0]})}};
const crops=[
 (g,age,[k,f,e])=>{ // Carrots push their shoulders out of the soil.
  for(const [x,z,s] of [[0,.12,1],[-.24,-.05,.8],[.24,-.06,.84]]){
   const y=soil-.05+f*.32*s;if(f)g.place(x,y,z,s*f,[0,0,-x*.5],()=>g.vase([[.03,-.5],[.13,-.22],[.19,.05],[.185,.17],[.1,.23],[.01,.22]],raw([0xe8590c,0xffa03a],e),{sides:15,steps:11,ridge:(a,u)=>1+.035*sin(u*34),life:still}));
   for(let i=0;i<g.few(8,5);i++){const a=i*2.4+x*9;foliage(g,[x+cos(a)*.03,y+f*.2*s,z+sin(a)*.03],.44*k*s,.058*k,a,.95+.3*sin(i),green,{at:i,wavy:.7,point:.9})}
  }if(age==='bloom')for(const x of [-.14,.12])blossom(g,[x,soil+.45,.1],.085,0xffffff,0xfff0a0,6)
 },
 (g,age,[k,f,e])=>{vine(g,k,.3,7,green,{l:.24,w:.12});if(age==='bloom')for(const p of [[-.2,.75,.2],[.2,.8,.16],[0,.95,.05]])blossom(g,p,.12,0xffffff);if(f)hang(g,[[-.27,.28,.24],[.26,.34,.22],[0,.6,.14,1.12]],1,()=>fruit.berry(g,.225*f,raw([0xd30f2c,0xff4a4a,0xffe07a,green],e)))},
 (g,age,[k,f,e])=>{vine(g,k,.38,6,[0x2a7a30,0x8fd04e],{l:.27,w:.17,lift:.25});if(age==='bloom')for(const p of [[-.18,.72,.22],[.2,.76,.1]])blossom(g,p,.17,0xffb81f,0xff8a00);if(f)g.place(0,soil+.24*f,.08,f,[.1,0,0],()=>{g.ball(0,0,0,.41,.3,.38,(u,v)=>mix(...raw([0xe06a00,0xffa92e],e),.35+.6*Math.abs(cos(TAU*v*5))),{seg:34,bump:(X,Y,Z)=>-.085*(1-Math.abs(cos(Math.atan2(Z,X)*5)))**2*(1-Y*Y)-.22*max(0,Y-.8)*4,life:still});g.tube([[0,.2,0],[.02,.33,0],[.1,.42,.02]],[.06,.04,.05],[0x5a8a2a,0x7fae3a],{sides:6,steps:4,life:[0,0,0,1]});for(const a of [.4,2.6])g.tube([[0,.28,0],[cos(a)*.16,.34,.1],[cos(a)*.3,.2,.2],[cos(a)*.36,.27,.24]],.012,0x7fc04a,{sides:4,steps:8,life:[.01,0,0,1]})})},
 (g,age,[k,f,e])=>{for(const [x,s] of [[-.17,.9],[.17,1]]){const top=stem(g,x,1.02*k*s,x*.25,green,{r:.036,at:x*9});for(let i=0;i<6;i++)foliage(g,[x+x*.2*i/6,soil+k*s*(.14+.14*i),0],.52*k,.066,i*PI+.35+x,.85,green,{at:i,bend:.9});if(age!=='leaves')for(let i=0;i<6;i++)foliage(g,top,.2*k,.02,i*1.05,1.1,[0xe8b84a,0xfff0a8],{at:i});
   if(f)g.place(x*1.55,soil+.5*s,.16,f*1.05,[.12,0,-x*1.4],()=>{g.ball(0,.05,0,.125,.29,.125,(u,v)=>mix(...raw([0xf0a000,0xffe45a],e),.5+.5*sin(u*46)*sin(TAU*v*8)),{seg:26,bump:(X,Y,Z)=>.075*sin(Y*20)*sin(Math.atan2(Z,X)*8),life:[.012,0,.03,0]});for(const a of [2.4,.74,4.7])g.place(cos(a)*.05,-.24,sin(a)*.05,1,[0,PI/2-a,0],()=>g.leaf(.46,.11,[0x3f9a35,0xb8e86a],{bend:.35,life:[.012,0,0,1]}))})}},
 (g,age,[k,f,e])=>{for(const x of [-.34,.34])g.tube([[x,soil-.05,-.08],[x,soil+.95,-.08]],.024,[0x7a4a2a,0xb8824e],{sides:6,steps:2,life:[0,0,0,2]});g.tube([[-.42,soil+.86,-.08],[.42,soil+.86,-.08]],.022,0xa8703e,{sides:6,steps:2,life:[0,0,0,2]});
  g.tube([[0,soil,0],[-.16,soil+.35*k,-.05],[.05,soil+.65*k,-.05],[0,soil+.9*k,-.05]],[.034,.026,.02],[0x7a5a2a,0x8fb84a],{sides:6,steps:9,life:[0,0,0,2]});
  for(let i=0;i<g.few(15,9);i++){const x=(i*.618%1-.5)*.86;foliage(g,[x,soil+(.45+.5*(i*.37%1))*k,-.02+.06*sin(i)],.25*k,.13*k,PI/2+x*2+.7*sin(i*4),.1+.5*sin(i*2),[0x2c8a3a,0x9fdc5a],{at:i,wavy:.3})}
  if(age==='bloom')for(const x of [-.2,.2])for(let i=0;i<6;i++)g.ball(x+.04*sin(i*2),soil+.55-.045*i,.12,.032,.032,.032,0xe8f8b0,{seg:6});if(f)hang(g,[[-.24,.64,.14],[.24,.68,.14],[0,.5,.24,1.1]],1,()=>fruit.bunch(g,.3*f,raw([0x5a12b0,0xb06cff],e)))},
 (g,age,[k,f,e])=>{const ink=[0x1f7a4a,0x7fe08a];for(let i=0;i<7;i++){const a=i*2.4,x=cos(a)*.36*k,z=sin(a)*.26*k,h=(.62+.24*sin(i*3))*k;g.tube([[x*.15,soil-.03,z*.15],[x*.4,soil+h*.8,z*.4],[x*.95,soil+h,z],[x*1.25,soil+h*.62,z*1.2]],[.055,.06,.05,.02],(u,v)=>mix(ink[0],ink[1],.35+.65*Math.abs(cos(TAU*v*1.5))),{sides:9,steps:10,life:(u,v,p)=>sway(p[1],.03,i)})}
  if(age==='bloom')blossom(g,[0,soil+.7,.24],.22,0xfff4d0,0xffe06a,9);if(f)hang(g,[[-.3,.3,.24],[.3,.36,.2],[0,.72,.14,1.12]],1,()=>fruit.scaly(g,.2*f,raw([0xe0107a,0xff5aa8,0xb8f06a],e)))},
 (g,age,[k,f,e])=>{for(let i=0;i<g.few(11,8);i++){const a=i*2.4,x=cos(a)*.3*Math.sqrt(i/11),z=sin(a)*.22*Math.sqrt(i/11),h=(.62+.13*sin(i*5))*k,top=stem(g,x,h,x*.6,e===1?[0x9a8a2a,0xe8c04a]:green,{r:.013,at:i*.4});foliage(g,[x,soil+.05,z],.42*k,.028,a,1.05,e===1?[0xa89a34,0xe8d05a]:green,{at:i});
   if(age!=='leaves'){const ink=raw([0xd8880c,0xffdc6a],age==='bloom'?.1:.35+.65*e);for(let j=0;j<6;j++)for(const s of [-1,1])g.place(top[0]+x*.15*j/6,top[1]+.052*j,z,1,[0,i,s*.5],()=>g.ball(0,.02,0,.03,.052,.03,ink[j%2],{seg:6,life:[.055*k,i*.4,.05,0]}));for(const s of [-.4,0,.4])g.place(top[0]+x*.15,top[1]+.3,z,1,[0,0,s],()=>g.leaf(.15,.008,ink[1],{nu:3,life:[.06,i*.4,.05,1]}))}}},
 (g,age,[k,f,e])=>{tree(g,k,[0x1f8a3a,0x9be05a],1);if(age==='bloom')for(let i=0;i<9;i++){const a=i*2.4;blossom(g,[cos(a)*.34*k,soil+(.72+.3*sin(i*2))*k,.2+.16*sin(a)],.085,0xffe4ee)}if(f)hang(g,[[-.28,.5,.3],[.29,.55,.27],[0,.78,.38,1.12],[-.2,1.0,.24,.8],[.22,.98,.24,.8]],1,()=>fruit.round(g,.15*f,raw([0xc80f1f,0xff5a46],e)))},
 (g,age,[k,f,e])=>{for(const [x,h,s] of [[0,.74,1],[-.27,.42,.62],[.28,.48,.66]]){const top=stem(g,x*.6,h*k,x*.5,green,{r:.03*s+.008,at:x*5});for(let i=0;i<3;i++)foliage(g,[x*.75,soil+h*k*(.25+.22*i),0],.3*s*k,.1*s*k,i*2.6+x,.35,green,{at:i});
   if(age==='leaves')continue;const r=(age==='bloom'?.2:.24+.07*e)*s,back=age==='bloom';g.place(top[0],top[1]+.04,top[2]+.04,1,[-.12,x*.7,-x*.3],()=>{for(let j=0;j<2;j++)for(let i=0;i<15;i++)g.place(0,0,-.012*j,1,[0,0,(i+j*.5)*TAU/15],()=>g.place(0,r*.5,0,1,[back?.9:.12+j*.1,0,0],()=>g.leaf(r*.98,r*.2,back?[0x5fa03a,0xd8e06a]:[0xff9a00,0xffe03a],{bend:.18,nu:4,life:[.04,x*5,.06,1]})));g.ball(0,0,.02,r*.6,r*.6,r*.24,back?0x7fa03a:0x6b3410,{seg:18,bump:(X,Y)=>.05*sin(X*24)*sin(Y*24),life:[.04,x*5,0,2]});if(!back)for(let i=0;i<g.few(20,10);i++){const q=Math.sqrt(i/20),a=i*2.4;g.ball(cos(a)*q*r*.5,sin(a)*q*r*.5,.02+r*.24*Math.sqrt(1-q*q*.7),r*.055,r*.055,r*.05,i%3?0xb8681c:0xffc04a,{seg:5,life:[.04,x*5,.05,0]})}})}},
 (g,age,[k,f,e])=>{tree(g,k,age==='bloom'?[0xe0508a,0xffc4dc]:[0x3a9a4a,0xb8ec7a],2);if(age==='bloom')for(let i=0;i<11;i++){const a=i*2.4;blossom(g,[cos(a)*.35*k,soil+(.72+.3*sin(i*2))*k,.2+.16*sin(a)],.09,0xffa8cc)}if(f)hang(g,[[-.28,.5,.3],[.29,.55,.27],[0,.8,.38,1.15]],1,()=>fruit.round(g,.175*f,raw([0xff8a5a,0xffd09a],e),0xff4a6a))},
 (g,age,[k,f,e])=>{vine(g,k*1.15,.27,9,[0x1f7a52,0x7fd88a],{l:.19,w:.095,lift:.8,at:1});if(age==='bloom')for(let i=0;i<7;i++){const a=i*2.4;g.ball(cos(a)*.26,soil+.4+.12*sin(i*3),.16+sin(a)*.12,.045,.055,.045,0xf4ecff,{seg:8})}if(f)hang(g,[[-.28,.42,.22],[.28,.46,.2],[0,.62,.26,1.12]],1,()=>fruit.bunch(g,.27*f,raw([0x1f2fc0,0x7f9cff],e),[5,4,2],false))},
 (g,age,s)=>lotus(g,age,s,[0xff9ac4,0xfff4fa],0xffc93c,.05,green),
 (g,age,[k,f,e])=>{const ink=[0x0e9aa8,0x7ffff0];vine(g,k,.3,7,ink,{l:.24,w:.12});if(age==='bloom')for(const p of [[-.2,.75,.2],[.2,.8,.16],[0,.95,.05]])blossom(g,p,.13,0xd8b0ff,0xffe06a);if(f)hang(g,[[-.27,.28,.24],[.26,.34,.22],[0,.62,.14,1.15]],1,()=>{fruit.berry(g,.225*f,raw([0x9a0fc0,0xff6af0,0xfff2a0,ink],e),.22*e);if(e===1)g.place(0,.02,.2,1,[0,0,0],()=>g.star(.075,0xffe27a,{life:[.012,0,.7,4]}))})},
 (g,age,s)=>lotus(g,age,s,[0x4a4af0,0xa8fbff],0xfff2a8,.34,[0x3a3ab0,0x6fe0f0]),
 (g,age,[k,f,e])=>{const ink=[0xb01a2a,0xffa83a];for(let i=0;i<12;i++)foliage(g,[.03*cos(i*2.4),soil,.03*sin(i*2.4)],(.5+.2*sin(i*3))*k,.075*k,i*2.4,.75+.35*sin(i*2),ink,{at:i,wavy:.35,glow:.12,bend:.6});if(age==='bloom')blossom(g,[0,soil+.6,.12],.22,0xff7a2a,0xffe06a,8);if(f)g.place(0,soil+.55*f,.12,1.35*f,[0,0,0],()=>{fruit.scaly(g,.29,raw([0xe0240a,0xff8a1f,0xfff04a],e),.35*e);if(e===1)for(let i=0;i<7;i++)g.place((i-3)*.035,.3,-.06,1,[-.3,0,-(i-3)*.24],()=>g.leaf(.42-.05*Math.abs(i-3),.055,[0xff3a1a,0xffe04a],{bend:.3,wavy:.4,life:[.06,i,.5,1]}))})}
];
function lotus(g,age,[k,f,e],petals,heart,glow,leaves){
 // A little pond in the pot.
 g.sheet(3,22,(u,v)=>[cos(TAU*v)*.44*u,soil+.045,sin(TAU*v)*.44*u],[0x0f5f9c,0x4fc4e8],{wrap:true,flip:true,life:[0,0,.05,0]});
 for(let i=0;i<4;i++){const a=i*1.7+.5,h=.1+.13*i*k,x=cos(a)*.34*k,z=sin(a)*.27*k,r=.24*k;g.tube([[x*.5,soil,z*.5],[x,soil+h,z]],.014,leaves[0],{sides:5,steps:3,life:[0,0,0,1]});g.sheet(3,18,(u,v)=>{const b=TAU*(.04+.92*v);return [x+cos(b+a)*r*u,soil+h+.05*u*u+.012*sin(b*5)*u,z+sin(b+a)*r*u]},u=>mix(leaves[0],leaves[1],.3+.7*u),{flip:true,life:(u,v,p)=>[.018*k,i,glow*.4,1]})}
 if(age==='bloom')for(const [x,h] of [[0,.62],[.2,.4]]){g.tube([[x*.4,soil,0],[x,soil+h,.05]],.018,leaves[0],{sides:5,steps:3,life:(u,v,p)=>sway(p[1],.05)});g.vase([[.02,soil+h-.02],[.09,soil+h+.06],[.075,soil+h+.17],[.005,soil+h+.28]].map(([r,y])=>[r,y]),petals,{sides:9,life:[.02,0,glow,0]})}
 if(f){g.tube([[0,soil,0],[.03,soil+.2,.06],[0,soil+.42*f,.1]],.024,leaves[0],{sides:6,steps:4,life:[0,0,0,1]});g.place(0,0,.1,1,[0,0,0],()=>lily(g,soil+.42*f,.46*f*(.75+.25*e),e===1?petals:petals.map(c=>mix(c,0xa8d08a,.35)),heart,glow*e))}
}
// `age`: shoot, leaves, bloom, fruit or ripe.
export function cropShape(crop,age,fine=1){
 const g=clay(fine);
 if(age==='shoot'){
  const ink=crop>11?[[0x0e9aa8,0x7ffff0],[0x3a3ab0,0x6fe0f0],[0xc8401a,0xffb03a]][crop-12]:green;
  const top=stem(g,0,.3,.02,ink,{r:.026});for(const s of [0,PI])foliage(g,top,.26,.1,s+.25,.55,ink,{at:s});foliage(g,top,.13,.045,1.5,1.2,ink)
 }else crops[crop](g,age,ages[age]);
 return g.build()
}
