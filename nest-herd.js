import * as T from './three.module.min.js?v=54578ac16deb';
import {kit} from './nest-kit.js?v=54578ac16deb';
import {bone,flesh,girth,nearest} from './nest-flesh.js?v=54578ac16deb';
import {auraF,gasBox,gasDone,ghostly,glowing,ribbonF,ribbons,signs,skinF,spread,tones,twice} from './nest-nebula.js?v=54578ac16deb';
// The herd of the river of light: stags, unicorns, foxes with three tails and lions.
// Nose to +z, feet at 0. Every part of a body belongs to a limb: 0 the trunk, 1 to 4
// the legs (front left, front right, back left, back right), 5 neck and head, 6 the tail.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const B=(p,a,b,r,s,o)=>bone(p,a,b,r,s,o),lump=(p,a,r,o)=>bone(p,a,a,r,r,o);
// Legs from the joints: x, then [along, up] of shoulder, elbow, knee, ankle, sole. r: radii.
const leg=(p,x,[a,b,c,d,e],r,o={})=>[
 B(p,[x*.86,a[1],a[0]],[x*1.12,b[1],b[0]],r[0],r[1],{k:.16,f:.72}),B(p,[x*1.1,b[1],b[0]],[x,c[1],c[0]],r[1]*.86,r[2],{k:.09,f:.86}),
 lump(p,[x,c[1],c[0]+.008],r[2]*1.16,{k:.05}),B(p,[x,c[1],c[0]],[x,d[1],d[0]],r[2]*.86,r[3],{k:.05}),lump(p,[x,d[1],d[0]],r[3]*1.3,{k:.045}),B(p,[x,d[1],d[0]],[x,e[1]+.05,e[0]],r[3],r[3]*1.12,{k:.04}),...(o.more||[])];
const paw=(p,x,z,r)=>[B(p,[x,r*.95,z-.02],[x,r*.82,z+r*1.5],r,r*.92,{k:.05}),...[-.62,0,.62].map(i=>lump(p,[x+i*r,r*.62,z+r*(2.25-.2*Math.abs(i))],r*.5,{k:.03}))];

// joints: [along, up] of hip, knee, ankle, in front and behind. neck: where it turns.
const kinds={
 stag:{n:5,size:1.12,tones:[[.07,.17,.50],[.16,.66,.96],[.56,.36,.98],[.66,.97,1]],sole:.125,
  front:[[.52,1.52],[.7,1.13],[.585,.66],[.555,.2],[.63,.06]],back:[[-.62,1.46],[-.5,1.06],[-.93,.66],[-.85,.2],[-.77,.06]],neck:[.68,1.56],legs:[[.19,.15,.066,.046],[.27,.185,.068,.047]],x:.165,
  bones:q=>[B(0,[0,1.42,.6],[0,1.49,.2],.35,.345,{k:.2,f:.78}),B(0,[0,1.47,.2],[0,1.52,-.36],.345,.3,{k:.2,f:.82}),B(0,[0,1.52,-.4],[0,1.5,-.84],.3,.225,{k:.2,f:.84}),B(0,[0,1.7,.4],[0,1.66,-.05],.15,.12,{k:.18}),B(0,[0,1.27,.84],[0,1.4,.6],.17,.25,{k:.16}),
   B(5,[0,1.6,.68],[0,2.04,.98],.235,.15,{k:.2,f:.72}),B(5,[0,2.04,.98],[0,2.37,1.17],.15,.12,{k:.12,f:.78}),B(5,[0,1.42,.86],[0,1.8,.98],.13,.1,{k:.16}),
   B(5,[0,2.44,1.21],[0,2.4,1.38],.128,.112,{k:.09,f:.86}),B(5,[0,2.38,1.38],[0,2.235,1.76],.1,.058,{k:.07,f:.84}),B(5,[0,2.3,1.33],[0,2.18,1.68],.082,.042,{k:.05,f:.8}),lump(5,[0,2.222,1.79],.06,{k:.035}),lump(5,[.068,2.34,1.33],.07,{k:.06}),B(5,[.062,2.5,1.3],[.075,2.475,1.42],.036,.026,{k:.04}),
   lump(5,[.1,2.425,1.425],.034,{k:.02,cut:true}),
   B(6,[0,1.55,-1],[0,1.66,-1.2],.085,.03,{k:.1})],
  eye:[.092,2.426,1.415,.032],face:[1.84,2.19,1.6,2.232,1.82,2.243],ear:[[.07,2.48,1.19],[.47,2.70,1.0],.078,.05],
  sign:[[.98,2.05,.66,1.62],[.66,1.62,.34,1.36],[.34,1.36,-.08,1.58],[-.08,1.58,-.46,1.36],[-.46,1.36,-.82,1.58],[.34,1.36,.62,1.2],[-.46,1.36,-.52,1.12]],
  hard(k){
   const c=[0xffffff,'glow'];
   for(const x of [-1,1]){
    const o=[x*.06,2.54,1.2];
    k.tube([o,[x*.2,2.78,1.04],[x*.5,3.06,.86],[x*.68,3.38,.86],[x*.6,3.72,1.06]],.055,c,{steps:16,s:7,end:.012});
    for(const [a,b,d,r] of [[[.1,2.62,1.13],[.2,2.76,1.34],[.17,2.98,1.52],.05],[[.36,2.93,.95],[.52,2.98,1.16],[.5,3.18,1.36],.05],[[.6,3.18,.85],[.84,3.26,.96],[.98,3.5,1.04],.05],[[.67,3.36,.85],[.82,3.52,.72],[.86,3.76,.66],.05],[[.45,3.02,.88],[.52,3.16,.64],[.66,3.34,.5],.05],[[.66,3.52,.92],[.5,3.7,.86],[.42,3.92,.84],.05]])k.tube([[x*a[0],a[1],a[2]],[x*b[0],b[1],b[2]],[x*d[0],d[1],d[2]]],r,c,{steps:8,s:6,end:.006});
    // A drop of starlight on every point.
    for(const [X,y,z,s] of [[.17,3.01,1.54,.07],[.5,3.21,1.38,.075],[.99,3.54,1.05,.075],[.86,3.8,.65,.07],[.67,3.38,.48,.06],[.6,3.77,1.08,.085],[.42,3.95,.84,.06]])k.at(x*X,y,z,()=>{for(const m of [1,-1])k.cyl(0,m>0?0:-s*1.1,0,m>0?s:.002,m>0?s*2:s*1.1,c,{top:m>0?.002:s,s:6,b:.001})})
   }
  },
  hair(add){
   // A ruff that hangs from throat and chest, a flag of a tail, and mist from the antlers.
   for(let i=0;i<22;i++){const u=(i%11)/10,x=(i>10?1:-1)*(.02+.09*((i*7)%5)/4),z=1.12-.34*u,y=2.12-.72*u;add({p:[[x,y,z],[x*1.6,y-.16,z+.08],[x*2.2,y-.36,z-.02],[x*2.6,y-.55-.14*(i%3),z-.24]],w:.075,limb:[5,1-.7*u],hue:u})}
   for(let i=0;i<18;i++){const a=(i/17-.5)*2.3;add({p:[[a*.03,1.63,-1.12],[a*.1,1.78+.05*(i%3),-1.34],[a*.19,1.7+.08*(i%2),-1.66],[a*.26,1.5+.13*(i%4),-1.98-.16*(i%3)]],w:.09,limb:[6,.7],hue:(i%5)/4})}
   for(const x of [-1,1])for(const [X,y,z] of [[.99,3.54,1.05],[.86,3.8,.65],[.6,3.77,1.08],[.67,3.38,.48],[.5,3.21,1.38]])add({p:[[x*X,y,z],[x*(X+.02),y+.06,z-.32],[x*(X+.07),y+.02,z-.75],[x*(X+.05),y+.1,z-1.35]],w:.05,limb:[5,1],hue:X,sway:.7});
   for(let i=0;i<16;i++){const u=i/15,x=(i%3-1)*.05;add({p:[[x,2.42-.72*u,1.02-.62*u],[x*1.5,2.5-.72*u,.86-.62*u],[x*2.5,2.44-.72*u,.62-.62*u],[x*3,2.36-.7*u,.34-.64*u]],w:.07,limb:[5,1-.75*u],hue:1-u})}
  }},
 horse:{n:4,size:1.18,tones:[[.22,.12,.52],[.68,.36,1],[1,.50,.80],[.94,.80,1]],sole:.14,
  front:[[.52,1.5],[.72,1.06],[.6,.62],[.57,.2],[.65,.06]],back:[[-.62,1.42],[-.48,1],[-.96,.64],[-.88,.2],[-.8,.06]],neck:[.66,1.5],legs:[[.23,.18,.084,.058],[.32,.225,.086,.06]],x:.19,
  bones:q=>[B(0,[0,1.36,.58],[0,1.42,.15],.4,.4,{k:.2,f:.8}),B(0,[0,1.4,.15],[0,1.43,-.4],.4,.37,{k:.2,f:.86}),B(0,[0,1.47,-.45],[0,1.43,-.85],.37,.29,{k:.2,f:.88}),B(0,[0,1.7,.36],[0,1.64,-.05],.16,.13,{k:.2}),B(0,[0,1.2,.86],[0,1.32,.55],.19,.3,{k:.18}),
   B(5,[0,1.52,.68],[0,1.98,1],.3,.2,{k:.2,f:.66}),B(5,[0,1.98,1],[0,2.32,1.18],.2,.145,{k:.14,f:.7}),B(5,[0,1.8,.72],[0,2.36,1.07],.13,.09,{k:.14,f:.7}),
   B(5,[0,2.38,1.24],[0,2.32,1.42],.15,.138,{k:.1,f:.84}),B(5,[0,2.3,1.42],[0,2.04,1.82],.125,.07,{k:.08,f:.8}),B(5,[0,2.18,1.36],[0,2.0,1.72],.12,.052,{k:.06,f:.68}),lump(5,[0,2.02,1.86],.083,{k:.05,f:.9}),lump(5,[.062,2.2,1.38],.1,{k:.07}),B(5,[.078,2.43,1.33],[.09,2.4,1.47],.04,.026,{k:.04}),B(5,[0,1.955,1.76],[0,1.94,1.84],.05,.042,{k:.03}),
   lump(5,[.118,2.345,1.475],.036,{k:.022,cut:true}),
   B(6,[0,1.6,-1.06],[0,1.6,-1.24],.09,.05,{k:.1})],
  eye:[.108,2.346,1.466,.036],face:[1.93,1.972,1.7,2.01,1.9,2.052],ear:[[.07,2.45,1.2],[.1,2.84,1.25],.062,.05],
  sign:[[1,2.02,.72,1.6],[.72,1.6,.36,1.62],[.36,1.62,-.42,1.6],[-.42,1.6,-.38,1.2],[-.38,1.2,.4,1.2],[.4,1.2,.36,1.62],[-.42,1.6,-.86,1.4]],
  hard(k){
   const c=[0xffffff,'glow'],a=[0,2.5,1.36],d=[0,3.14,1.68];k.rod(...a,...d,.05,c,{top:.004,s:9});
   // The horn is wound with a thread of light.
   k.tube(Array.from({length:30},(_,i)=>{const u=i/29,r=.053*(1-u)+.004,t=u*tau*5;return [Math.sin(t)*r,2.5+.64*u+Math.cos(t)*r*.45,1.36+.32*u-Math.cos(t)*r*.9]}),.013,c,{steps:80,s:5,end:.003})
  },
  hair(add){
   for(let i=0;i<54;i++){const u=(i%18)/17,row=(i/18|0)-1,z=1.3-.78*u,y=2.52-.76*u**.92,l=.95+.4*Math.sin(i*2.3)+.35*u,x=row*.035;
    add({p:[[x*.6,y,z],[x*2.2+.06*row,y+.15*l,z-.18*l],[x*4+.1*Math.sin(i),y+.08*l,z-.62*l],[x*5+.14*Math.sin(i*1.7),y-.1+.16*Math.sin(i*2.1),z-1.3*l]],w:.13,n:14,limb:[5,1-.8*u],hue:(i*5%18)/17})}
   for(let i=0;i<5;i++)add({p:[[0,2.52,1.3],[(i-2)*.05,2.5,1.45],[(i-2)*.08,2.36-.03*i,1.6]],w:.05,n:8,limb:[5,1],hue:.2*i});
   for(let i=0;i<34;i++){const a=(i%9)/8-.5,l=1.7+.55*Math.sin(i*1.9);add({p:[[a*.06,1.62,-1.18],[a*.22,1.78+.07*(i%3),-1.5],[a*.5,1.5+.07*(i%5),-1.32-.5*l],[a*.8,1.2+.16*(i%6)-.2,-1.2-l]],w:.16,n:16,limb:[6,.6],hue:(i%7)/6})}
  }},
 fox:{n:4,size:.98,tones:[[.04,.22,.36],[.14,.80,.60],[.50,.40,.98],[.66,1,.84]],sole:.05,
  front:[[.4,.92],[.52,.68],[.43,.4],[.41,.13],[.46,.05]],back:[[-.46,.9],[-.36,.65],[-.68,.4],[-.61,.13],[-.56,.05]],neck:[.52,.94],legs:[[.13,.1,.05,.037],[.18,.125,.05,.038]],x:.115,
  bones:q=>[B(0,[0,.84,.44],[0,.88,.1],.235,.22,{k:.15,f:.78}),B(0,[0,.88,.1],[0,.92,-.34],.215,.175,{k:.15,f:.84}),B(0,[0,.92,-.35],[0,.9,-.62],.185,.15,{k:.14,f:.88}),B(0,[0,.78,.6],[0,.88,.42],.13,.18,{k:.12}),
   B(5,[0,.94,.52],[0,1.16,.8],.19,.145,{k:.14,f:.82}),lump(5,[0,.96,.72],.15,{k:.12,f:.86}),
   B(5,[0,1.27,.9],[0,1.245,1.02],.15,.128,{k:.08,f:1}),B(5,[0,1.21,1.05],[0,1.125,1.36],.094,.046,{k:.07,f:.9}),B(5,[0,1.13,1.02],[0,1.078,1.28],.066,.024,{k:.03,f:.86}),lump(5,[0,1.142,1.375],.044,{k:.03}),B(5,[.09,1.19,.98],[.19,1.09,.84],.082,.016,{k:.06}),
   lump(5,[.09,1.255,1.12],.03,{k:.02,cut:true}),
   B(6,[0,.95,-.72],[0,1.06,-1.1],.05,.13,{k:.08}),B(6,[0,1.06,-1.1],[0,1.26,-1.6],.13,.1,{k:.08}),B(6,[0,1.26,-1.6],[0,1.52,-1.98],.1,.012,{k:.05}),
   B(6,[.03,.93,-.72],[.24,.98,-1.05],.045,.105,{k:.06}),B(6,[.24,.98,-1.05],[.46,1.1,-1.45],.105,.08,{k:.06}),B(6,[.46,1.1,-1.45],[.58,1.32,-1.78],.08,.01,{k:.04}),...paw(1,.115,.44,.05),...paw(3,.115,-.57,.05)],
  eye:[.082,1.256,1.112,.03],face:[1.41,1.108,1.17,1.132,0,0],ear:[[.085,1.33,.91],[.165,1.76,.84],.092,.06],
  sign:[[.76,1.12,.44,.98],[.44,.98,.18,.8],[.18,.8,-.12,.98],[-.12,.98,-.44,.82],[-.44,.82,-1.1,1.06],[-1.1,1.06,-1.56,1.24]],
  hard(k){k.ball(0,1.158,1.408,.028,.022,.02,[0xffffff,'glow'],8)},
  hair(add){
   for(const side of [-1,0,1])for(let i=0;i<34;i++){const u=(i%17)/16,a=i*2.4,r=.1*Math.sin(Math.PI*(.12+.8*u)),line=side?[[side*.03,.93,-.72],[side*.24,.98,-1.05],[side*.46,1.1,-1.45],[side*.58,1.32,-1.78]]:[[0,.95,-.72],[0,1.06,-1.1],[0,1.26,-1.6],[0,1.52,-1.98]],j=Math.min(2,u*2.6|0),f=u*2.6-j,at=n=>line[j][n]+(line[j+1][n]-line[j][n])*f,go=n=>(line[j+1][n]-line[j][n])*1.3,X=Math.sin(a)*r,Y=Math.cos(a)*r;
    add({p:[[at(0)+X*.4,at(1)+Y*.4,at(2)],[at(0)+X*1.5+go(0)*.5,at(1)+Y*1.5+go(1)*.5,at(2)+go(2)*.5],[at(0)+X*2.1+go(0),at(1)+Y*2+go(1)*1.1+.03,at(2)+go(2)],[at(0)+X*1.9+go(0)*1.5,at(1)+Y*1.7+go(1)*1.9+.12,at(2)+go(2)*1.4]],w:.12,limb:[6,.5],hue:u})}
   for(let i=0;i<20;i++){const a=(i/19-.5)*4.4,s=Math.sin(a),c=-Math.cos(a);add({p:[[s*.11,1.1+c*.1,.8],[s*.2,1.04+c*.17,.72],[s*.25,.98+c*.22,.55],[s*.24,.94+c*.22,.34]],w:.07,limb:[5,.7],hue:(i%4)/3})}
   for(const x of [-1,1])for(let i=0;i<4;i++)add({p:[[x*.16,1.72,.845],[x*(.18+.02*i),1.8,.72],[x*(.2+.03*i),1.78,.5-.08*i]],w:.03,n:8,limb:[5,1],hue:i/3})
  }},
 lion:{n:3,size:1.2,tones:[[.58,.22,.10],[1,.62,.22],[1,.46,.30],[1,.92,.62]],sole:.07,
  front:[[.46,1.14],[.6,.76],[.52,.4],[.5,.15],[.54,.06]],back:[[-.6,1.08],[-.46,.74],[-.84,.42],[-.76,.15],[-.72,.06]],neck:[.62,1.16],legs:[[.2,.155,.088,.074],[.25,.18,.08,.066]],x:.195,
  bones:q=>[B(0,[0,1.02,.56],[0,1.08,.15],.35,.33,{k:.2,f:.8}),B(0,[0,1.07,.15],[0,1.12,-.4],.325,.27,{k:.18,f:.84}),B(0,[0,1.13,-.45],[0,1.1,-.82],.28,.21,{k:.18,f:.9}),B(0,[0,1.32,.42],[0,1.26,0],.14,.11,{k:.18}),B(0,[0,.92,.78],[0,1.02,.5],.19,.27,{k:.16}),
   B(5,[0,1.18,.62],[0,1.42,.95],.31,.25,{k:.18,f:.86}),
   B(5,[0,1.55,1.06],[0,1.53,1.22],.225,.19,{k:.12}),B(5,[0,1.46,1.26],[0,1.41,1.52],.135,.1,{k:.07}),B(5,[0,1.61,1.24],[0,1.49,1.58],.08,.052,{k:.05}),lump(5,[.062,1.395,1.56],.07,{k:.04}),B(5,[0,1.32,1.22],[0,1.285,1.5],.1,.06,{k:.04}),lump(5,[.13,1.46,1.16],.115,{k:.09}),B(5,[.055,1.66,1.27],[.13,1.63,1.27],.04,.034,{k:.05}),
   lump(5,[.108,1.58,1.355],.037,{k:.024,cut:true}),
   lump(5,[.18,1.74,1.04],.085,{k:.05,f:.9}),lump(5,[.195,1.745,1.115],.052,{k:.03,cut:true}),...paw(1,.195,.51,.088),...paw(3,.195,-.75,.08)],
  eye:[.1,1.582,1.345,.036],face:[1.66,1.338,1.42,1.375,0,0],
  sign:[[1,1.48,.7,1.36],[.7,1.36,.4,1.08],[.4,1.08,.56,.86],[.4,1.08,-.4,1.22],[-.4,1.22,-.78,1.16],[-.78,1.16,-.5,.92],[-.5,.92,.4,1.08]],
  hard(k,tail){
   const c=[0xffffff,'glow'];if(tail){k.tube([[0,1.14,-.96],[0,1.2,-1.3],[0,1.02,-1.72],[0,1.2,-2.1],[0,1.42,-2.24]],.05,0x222222,{steps:22,s:8,end:.028});return}
   k.ball(0,1.49,1.618,.05,.034,.026,c,9);
   // A crown of small flames above the brow.
   for(let i=0;i<5;i++){const a=(i-2)*.36,h=.17-.03*Math.abs(i-2);k.rod(Math.sin(a)*.2,1.72+Math.cos(a)*.045,1.16,Math.sin(a)*.25,1.72+Math.cos(a)*.045+h,1.1,.022,c,{top:.002,s:6})}
  },
  hair(add){
   // Four wreaths of flame around the face, each longer and further back.
   for(let ring=0;ring<4;ring++)for(let i=0;i<34;i++){const a=(i+ring*.5)/34*tau,s=Math.sin(a),c=Math.cos(a),r=.215+ring*.03,l=.40+.17*ring+.12*Math.sin(i*3.1),z=1.2-.16*ring,y=1.5-.06*ring,low=c<0?1.25:1;
    add({p:[[s*r,y+c*r,z],[s*(r+l*.42),y+c*(r+l*.45),z+.02],[s*(r+l*.72),y+c*(r+l*.7)*low,z-.28*l],[s*(r+l*.8),y+c*(r+l*.78)*low-.02,z-1.15*l-.1*ring]],w:.17,n:11,limb:[5,1-.16*ring],hue:(ring*2+i%3)/8})}
   for(let i=0;i<20;i++){const a=i*2.4,r=.02+.05*(i%4)/3;add({p:[[0,1.36,-2.2],[Math.sin(a)*r*1.6,1.5+Math.cos(a)*r,-2.34],[Math.sin(a)*r*2.6,1.58+Math.cos(a)*r*2,-2.56],[Math.sin(a)*r*2.2,1.62+Math.cos(a)*r*3,-2.86-.05*(i%5)]],w:.085,limb:[6,1],hue:(i%5)/4})}
   for(let i=0;i<14;i++){const u=i/13;add({p:[[0,1.38-.1*u,.5-1.2*u],[.02,1.46-.1*u,.4-1.2*u],[.04*(i%3-1),1.44-.1*u,.18-1.2*u]],w:.06,n:7,limb:[0,0],hue:u})}
  }}
};
// Drawn like toys: short thick legs, a round body and a large head with a short nose.
// head: [along, up] of its middle, how much it grows, from where the nose is short and how
// short, and the same for antlers. leg, neck, long, fat: what becomes of the rest.
const toy={
 stag:{head:[1.3,2.36],grow:2.1,nose:[.1,.3],crown:[.2,.4],belly:1.12,leg:.6,neck:.5,long:.78,fat:1.14,foot:1.5,eye:1.9},
 horse:{head:[1.36,2.24],grow:1.86,nose:[.1,.3],crown:[.24,.55],belly:1.04,leg:.6,neck:.5,long:.78,fat:1.06,foot:1.4,eye:1.9},
 fox:{head:[.98,1.2],grow:2.0,nose:[.14,.4],crown:[.16,.6],belly:.66,leg:.66,neck:.7,long:.82,fat:1.16,foot:1.35,eye:1.85},
 lion:{head:[1.2,1.5],grow:1.62,nose:[.14,.42],crown:[.3,.8],belly:.76,leg:.64,neck:.75,long:.8,fat:1.12,foot:1.22,eye:2}
};
for(const [name,q] of Object.entries(kinds)){
 const t=toy[name],[hz,hy]=t.head,[nz,ny]=q.neck,up=y=>{const v=y<t.belly?y*t.leg:y-t.belly*(1-t.leg),n=ny-t.belly*(1-t.leg);return v>n?n+(v-n)*t.neck:v},size=1/((hz-nz)**2+(hy-ny)**2);
 const mine=(p,y,z)=>p===5?soft(.42,.92,((y-ny)*(hy-ny)+(z-nz)*(hz-nz))*size):0;
 // The place of a point of part p once all that is done.
 const warp=(p,[x,y,z])=>{
  const w=mine(p,y,z),a=y-hy,b=z-hz,c=1+(t.crown[1]-1)*soft(t.crown[0],t.crown[0]+.45,a),far=b>t.nose[0]?t.nose[0]+(b-t.nose[0])*t.nose[1]:b,m=(u,v)=>u+(v-u)*w,wide=p?1:t.fat;
  return [m(x*wide,x*t.grow*c),m(up(y),up(hy)+a*t.grow*c),m(z*t.long,hz*t.long+far*t.grow*c)]
 };
 const flat=(p,[z,y])=>{const v=warp(p,[0,y,z]);return [v[2],v[1]]},old={...q};
 q.warp=warp;q.claws=q.sole<.1;q.x=q.x*1.12;q.sole*=t.leg*1.25;
 q.front=q.front.map(v=>flat(1,v));q.back=q.back.map(v=>flat(3,v));q.neck=flat(0,q.neck);q.legs=q.legs.map(l=>l.map((v,i)=>v*(i>1?t.foot:1.1)));
 q.eye=[...warp(5,q.eye),q.eye[3]*t.grow*t.eye];q.eye[0]*=name==='lion'?1.07:.99;
 q.face=[0,2,4].flatMap(i=>flat(5,q.face.slice(i,i+2)));q.sign=q.sign.map(l=>[0,2].flatMap(i=>{const p=l[i]>old.neck[0]&&l[i+1]>old.neck[1]?5:0;return flat(p,l.slice(i,i+2))}));
 q.bones=()=>old.bones(q).map(o=>{
  const a=[o.x,o.y,o.z],b=[o.x+o.X*o.f,o.y+o.Y,o.z+o.Z],paw=o.part===1||o.part===3,g=v=>{const w=mine(o.part,v[1],v[2]);return paw?t.foot:(o.part===6?1.2:t.fat)*(1-w)+t.grow*w};
  return bone(o.part,warp(o.part,a),warp(o.part,b),o.r*g(a),(o.r+o.s)*g(b),{k:o.k*Math.max(1,g(a)*.9),f:o.f,cut:o.cut})
 });
 q.hair=add=>old.hair(o=>add({...o,p:o.p.map(v=>warp(o.limb[0]===5?5:o.limb[0],v)),w:o.w*(o.limb[0]===5?1.3:1.1)}))
}
export const names=Object.keys(kinds),counts=names.map(name=>kinds[name].n);

// The skin of one kind as a geometry: skin holds limb, how much it follows it, shade
// in the folds, and what it is: 0 skin, 1 horn that glows, 2 an eye. Up to .4 is skin over
// a thin bone, where the glow around it stays closer.
// far: without the sockets and the small hard parts, whose edges would tear the glow.
function body(q,cell,far=false){
 const bones=[...q.bones(q),...leg(1,q.x,q.front,q.legs[0]),...leg(3,q.x,q.back,q.legs[1])].filter(b=>!far||!b.cut).map(b=>far?{...b,r:Math.max(b.r,.062),s:Math.max(b.r+b.s,.056)-Math.max(b.r,.062)}:b),{pos,nor,ao,idx}=flesh(bones,cell),skin=[];
 for(let i=0;i<ao.length;i++){
  const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],d=nearest(bones,x,y,z);let id=0,w=0;
  const own=(p,k)=>{const v=soft(-.05,.11,d[0]-d[p])*k;if(v>w){w=v;id=p}};
  for(const [p,line] of [[1,q.front],[3,q.back]])if(d[p]<d[5]+.05){const hip=line[0][1];own(p,1-soft(hip-.27,hip+.04,y))}
  own(5,soft(0,.36,(y-q.neck[1])*.75+(z-q.neck[0])*.66));own(6,1);
  if((id===1||id===3)&&x>0)id++;
  skin.push(id,w,ao[i],far?.4*(1-clamp(girth(bones,x,y,z)/.15,.3)):0)
 }
 const add=(limb,kind,draw,turn=true)=>{const k=kit(5,cell[0]>.05?.6:1);draw(k);const g=k.finish(false).solid,o=skin.length/4,p=g.attributes.position.array;if(turn)for(let i=0;i<p.length;i+=3)p.set(q.warp(limb,[p[i],p[i+1],p[i+2]]),i);pos.push(...p);nor.push(...g.attributes.normal.array);for(const i of g.index.array)idx.push(i+o);for(let i=0;i<p.length/3;i++)skin.push(limb,1,1,kind);g.dispose()};
 if(!far||!q.claws)add(5,1,k=>q.hard(k));if(q===kinds.lion)add(6,far?.3:0,k=>q.hard(k,true));
 // An ear is a leaf rolled into a cup, open to the front and the side.
 if(q.ear)add(5,far?.26:0,k=>{const [a,b,wide,deep]=q.ear;for(const x of [-1,1]){
  const from=new T.Vector3(x*a[0],a[1],a[2]),axis=new T.Vector3(x*b[0],b[1],b[2]).sub(from),front=new T.Vector3(x*.55,0,1).projectOnPlane(axis).normalize(),side=new T.Vector3().crossVectors(axis,front).normalize();
  k.weave((u,w)=>{const t=u*tau,s=Math.cos(t),f=Math.sin(t),r=Math.sin(Math.PI*(.24+.76*w))**.85+.004,d=f>0?f*(.55-1.15*Math.sin(Math.PI*Math.min(1,w*1.1+.12)))*(1-s*s*.4):f;return from.clone().addScaledVector(axis,w).addScaledVector(side,s*r*wide).addScaledVector(front,d*r*deep).toArray()},16,far?7:12,0xffffff)
 }});
 const [X,Y,Z,r]=q.eye;add(5,2,k=>{for(const x of [-1,1])k.at(x*X,Y,Z,{ry:x*.95,rz:-x*.18},()=>k.ball(0,0,0,r,r*1.06,r*.42,0xffffff,18))},false);
 if(!q.claws)for(const [i,[x,line]] of [[-1,q.front],[1,q.front],[-1,q.back],[1,q.back]].entries())add(i+1,1,k=>{const [z]=line[4],r=q.legs[i>1?1:0][3]*1.34;
  // Hooves are split in two.
  for(const s of [-1,1])k.cyl(x*q.x+s*r*.34,0,z+.012,r*.9,q.sole,[0xffffff,'glow'],{top:r*.62,s:10,flat:1.25})},false);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('skin',new T.Float32BufferAttribute(skin,4));g.setIndex(idx);return g
}
function plume(q,low){const list=[];q.hair(o=>list.push(o));
 // Fetlocks burn like small comets.
 for(const [i,[x,line]] of [[-1,q.front],[1,q.front],[-1,q.back],[1,q.back]].entries())for(let j=0;j<4;j++){const [z,y]=line[3];list.push({p:[[x*q.x+(j-1.5)*.03,y+.02,z-.03],[x*q.x+(j-1.5)*.06,y-.02+.03*j,z-.16],[x*q.x+(j-1.5)*.08,y+.05*j,z-.36],[x*q.x+(j-1.5)*.08,y+.04+.07*j,z-.62]],w:.05,n:7,limb:[i+1,1],hue:j/3,sway:.6})}
 return ribbons(low?list.filter((_,i)=>i%3).map(o=>({...o,w:o.w*1.35,n:Math.round((o.n||12)*.6)})):list)
}

// The gallop: legs swing around the hip and fold at knee and ankle, the back bends,
// neck and head rock against it.
const gait=`uniform vec2 uJoint[6],uNeck,uTail;uniform float uTime;
vec2 spin(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
void gait(inout vec3 p,inout vec3 n,vec2 limb,vec4 beast,float loose){
 float t=uTime*beast.y+beast.x,l=limb.x;vec2 q=p.yz,m=n.yz;
 if(l>.5&&l<4.5){float back=step(2.5,l),off=l<1.5?0.:l<2.5?.55:l<3.5?3.:3.5;
  vec2 hip=mix(uJoint[0],uJoint[1],back),knee=mix(uJoint[2],uJoint[3],back),foot=mix(uJoint[4],uJoint[5],back);
  float a=sin(t+off)*mix(.80,.74,back)+mix(-.05,.10,back),up=max(0.,sin(t+off+1.9)),fold=up*mix(1.45,-1.0,back),toe=up*mix(1.05,.95,back)-.22*max(0.,sin(t+off-1.4));
  float kf=1.-smoothstep(foot.x-.05,foot.x+.05,q.x),kk=1.-smoothstep(knee.x-.09,knee.x+.09,q.x);
  q=spin(q,foot,toe*kf);m=spin(m,vec2(0.),toe*kf);q=spin(q,knee,fold*kk);m=spin(m,vec2(0.),fold*kk);q=spin(q,hip,-a);m=spin(m,vec2(0.),-a);
 }else if(l>4.5&&l<5.5){float a=.13*sin(t+2.4)+.02;q=spin(q,uNeck,a);m=spin(m,vec2(0.),a);}
 else if(l>5.5){float far=max(0.,uTail.y-q.y);q.x+=sin(t*.5-far*2.4)*.15*far;p.x+=sin(t*.35-far*2.)*.17*far*limb.y;}
 p.yz=mix(p.yz,q,limb.y);n.yz=mix(n.yz,m,limb.y);
 float bow=.055*sin(t+1.1);p.y+=bow*(p.z*p.z-.2);n.z-=2.*bow*p.z*n.y;
 float rock=.085*sin(t+.6);p.yz=spin(p.yz,vec2(1.2,0.),rock);n.yz=spin(n.yz,vec2(0.),rock);p.y+=.17*max(-.35,sin(t+4.4));
}`;
const bodyV=`attribute vec4 skin,beast;varying vec3 vRest,vRestN,vNor,vEye,vLook;varying vec4 vSkin;varying float vHue;
#ifdef AURA
varying float vA;
#endif
${gait}
void main(){vec3 p=position,n=normal;gait(p,n,skin.xy,beast,0.);mat3 turn=mat3(instanceMatrix);
#ifdef AURA
 p+=normalize(n)*AURA*(skin.w>.5?.5:1.-skin.w*2.5)*(.72+.28*sin(uTime*1.3+position.z*2.+beast.x));vA=beast.z;
#endif
 vec4 w=instanceMatrix*vec4(p,1.),m=modelViewMatrix*w;vRest=position+vec3(beast.x*3.,0.,0.)*0.;vRestN=normal;vSkin=vec4(skin.zw,beast.z,beast.x);vHue=beast.w;
 vNor=normalize(normalMatrix*turn*n);vEye=normalize(-m.xyz);
 vec3 eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;vLook=normalize((w.xyz-eye)*turn);gl_Position=projectionMatrix*m;}`;
const hairV=`attribute vec3 way;attribute vec4 hair,strand,beast;varying vec4 vHair;varying vec2 vMore;
${gait}${spread}
vec3 flow(vec3 p){float v=hair.y,t=uTime*beast.y*.5+hair.w,k=v*(.25+.75*v)*strand.w;p.x+=(sin(t-v*4.2)*.15+sin(t*1.7-v*7.)*.05)*k;p.y+=(cos(t*.8-v*3.6)*.13+sin(t*2.1-v*8.)*.04)*k;vec3 n=vec3(0.,1.,0.);gait(p,n,strand.xy,beast,1.);return p;}
void main(){mat4 m=modelViewMatrix*instanceMatrix;vec3 a=(m*vec4(flow(position),1.)).xyz,b=(m*vec4(flow(position+way*.03),1.)).xyz;
 float v=hair.y,size=length(instanceMatrix[0].xyz);vHair=hair;vMore=vec2(strand.z,beast.z);
 gl_Position=projectionMatrix*vec4(spread(a,b,hair.x,max(hair.z*size*(.35+.95*v)*(1.-.55*v*v),-a.z*.0011)),1.);}`;

// add(object, order): puts it into the scene. time and day are shared with the river.
// Returns what to draw for each kind: near and far, the two again for those that come
// and go, aura, hair, all with one entry a beast.
export function herd({low,time,day,add,count}){
 const gas=gasBox(low),kindsMade=[];
 function* make(){
  for(const [i,q] of Object.values(kinds).entries()){
   const n=count(q.n),flip=([z,y])=>new T.Vector2(y,z),uniforms={uTime:time,uDay:day,uGas:{value:gas},uTone:tones(q.tones),uSign:signs(q.sign),uJoint:{value:[q.front[0],q.back[0],q.front[2],q.back[2],q.front[3],q.back[3]].map(flip)},uNeck:{value:flip(q.neck)},uTail:{value:new T.Vector2(1,q.back[0][0]-.3)},uFace:{value:[0,2,4].map(i=>new T.Vector2(q.face[i],q.face[i+1]))},uEye:{value:new T.Vector3(q.eye[2]+.004,q.eye[1],q.eye[3])},uSwirl:{value:new T.Vector2(q.back[0][0]+.02,q.back[0][1]-.1)}};
   const defines={SIGNS:q.sign.length,SPAN:'1.',FACE:1,CHEEK:'vec2(-.05,-1.35)'};if(!low)defines.FINE=1;
   const solid=new T.ShaderMaterial({defines,side:T.DoubleSide,fog:false,toneMapped:false,vertexShader:bodyV,fragmentShader:skinF,uniforms});
   const born=(g,m,order)=>{const beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('beast',beast);const o=add(new T.InstancedMesh(g,m,n),order);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;o.visible=false;o.beast=beast;return o};
   const k=low?1.5:1,near=born(body(q,[.033*k,.044*k,.037*k]),solid,0);yield;
   const outline=body(q,[.05*k,.07*k,.055*k],true),far=born(outline,solid,0);yield;
   // The same shape once more, with beasts of its own.
   const again=o=>{const g=new T.BufferGeometry();for(const a of ['position','normal','skin'])g.setAttribute(a,o.attributes[a]);g.setIndex(o.index);return g};
   const pale=ghostly(solid),dimNear=born(twice(again(near.geometry)),pale,0),dimFar=born(twice(again(outline)),pale,0);
   const aura=born(again(outline),new T.ShaderMaterial({...glowing,side:T.BackSide,defines:{AURA:'.15'},vertexShader:bodyV,fragmentShader:auraF,uniforms}),1);aura.userData.aura=true;
   const hair=born(plume(q,low),new T.ShaderMaterial({...glowing,vertexShader:hairV,fragmentShader:ribbonF,uniforms}),2);hair.userData.aura=true;
   kindsMade[i]={near,far,dimNear,dimFar,aura,hair,all:[near,far,dimNear,dimFar,aura,hair]};yield
  }
 }
 return {kinds:kindsMade,make,end:gasDone}
}
export const sizes=names.map(name=>kinds[name].size);
