import {picture} from './fame-fx.js?v=0540f5a9dc55';
// The look of each hall: sky, light, ground, the pieces around the winners and
// what floats in the air. fame-sets.js models the backdrops.
const tau=Math.PI*2,css=c=>'#'+c.toString(16).padStart(6,'0'),both=(id,x,z,s,ry=0,o={})=>[[id,-x,z,s,ry,o],[id,x,z,s,-ry,o]];

// props: [piece of Tổ Ấm, x, z, size, turn, {y, colour, wide}]. `wide` ones only
// stand there when the screen is wide enough to see them.
// air: what floats around · fx: larger effects · beam: the colour of the lights
export const themes={
 fame:{sky:{top:0x1a0f3f,mid:0x6b2f7d,low:0xf39a6b,glow:0xffc46a,orb:0xfff0cf,at:[.34,.3,-1],size:.085,stars:1,aurora:.35,clouds:.7},
  light:{sun:0xffe9cc,power:2.5,over:0xd9c2ff,under:0x8a5a6a,fill:1.35,left:0xffb35c,right:0xc77bff},glow:1.05,ground:{kind:'marble',a:0x5a2458,b:0x2a1140,line:0xf2c868,shine:.62,edge:0xf7ead0},
  beam:0xffd98a,cloud:[0xffe0cf,0xf7b8c4,0xd9a6e6],
  props:[...both('hphoenix',4.5,.2,1,.5,{wide:1}),...both('zcandle',2.25,.4,1.5,.3)],
  air:[{shape:'spark',n:70,colors:[0xffe9ae,0xffffff,0xffc95f],twinkle:true,glow:true,size:[.12,.34],drift:[0,.16,0],box:[10,6,5]},{shape:['paper','star'],n:80,colors:[0xffd35c,0xfff0b8,0xff8fb0,0xb79bff],size:[.07,.14],drift:[.05,-.55,0],box:[10,7,5]}],
  fx(fx){fx.rays([0,4.05,-2.95],9.5,0xffcf78);fx.fireworks({n:6})}},
 beauty:{day:true,sky:{top:0x86a8f2,mid:0xffaccd,low:0xffdcc8,glow:0xffd7c2,orb:0xfffaf0,at:[-.5,.42,-1],size:.09,sun:1,clouds:1},
  light:{sun:0xfff0e4,power:1.75,over:0xffeaf4,under:0xf2c4d2,fill:1.15,left:0xff8fbf,right:0xffd0a0},glow:.8,ground:{kind:'marble',a:0xffcfdf,b:0xee9dbb,line:0xfff4e0,shine:.35,edge:0xfff4f7},
  beam:0xffa9cf,cloud:[0xffffff,0xffe3ee,0xffd0e0],
  props:[...both('zswans',2.35,.62,2,.6),...both('ylotus',4.6,.5,.8,0,{wide:1}),...both('sakura',5.6,-1.4,1.25,0,{wide:1})],
  air:[{shape:'petal',n:90,colors:[0xffa3c4,0xffd2e2,0xffffff,0xff7fae],size:[.1,.22],drift:[.18,-.42,.05],box:[11,7,6],sway:.5},{shape:'heart',n:26,colors:[0xff6f9f,0xffb0cc,0xffffff],spin:.12,size:[.1,.24],drift:[0,.42,0],box:[8,6,4]},{shape:'butterfly',n:7,colors:[0xffffff,0xffc2dd,0xffe59a],flap:true,spin:.25,size:[.24,.36],drift:[.22,.05,0],box:[8,3,3],mid:[0,3,.6],sway:.7}],
  fx(fx){fx.rays([0,3.7,-2.7],7.5,0xffb9d2,.34)}},
 closet:{sky:{top:0x140824,mid:0x3b1764,low:0x7a2f9c,glow:0xe07bff,at:[0,.3,-1],size:.1,indoor:1},
  light:{sun:0xffffff,power:2.6,over:0xe6d0ff,under:0x5c3a80,fill:1.2,left:0xff5fc0,right:0x5fa8ff},glow:1.15,ground:{kind:'gloss',a:0x3a1c63,b:0x140a28,line:0xd48bff,shine:.85,edge:0x5a2f92},
  beam:0xe4b0ff,
  props:[['zmirror',0,-2.1,1.05,0,{y:4.45}],...both('zcase',5.55,-1.1,1.1,.5,{wide:1}),...both('zslipper',3.6,.55,1.7,.4,{wide:1}),...both('zcrown',2.25,.55,1.3,.3)],
  air:[{shape:'spark',n:90,colors:[0xffffff,0xf0b8ff,0xffe7a8,0x9fd4ff],twinkle:true,glow:true,size:[.14,.42],drift:[0,-.05,0],box:[11,6,6]},{shape:'paper',n:44,colors:[0xff7fce,0xffd86b,0x7fd9ff,0xffffff],size:[.05,.1],drift:[0,-.5,0],box:[9,7,5]}],
  fx(fx){fx.sweep([[-3.4,0,-3,0xff7fd8,0],[3.4,0,-3,0x7fb8ff,2],[-5.6,0,-2.2,0xffd27f,4],[5.6,0,-2.2,0xc79bff,1]])}},
 level:{sky:{top:0x060a2e,mid:0x1b2c7c,low:0x6a58c8,glow:0x9fb4ff,orb:0xf3f6ff,at:[.75,.62,-1],size:.09,stars:1.3,aurora:1},
  light:{sun:0xfff3d8,power:2.4,over:0xbccbff,under:0x4a4a9a,fill:1.4,left:0x6f9bff,right:0xffcf6a},glow:1.1,ground:{kind:'stars',a:0x2b3f9e,b:0x0c1446,line:0xffd978,shine:.7,edge:0xb9c8ff},
  beam:0x9fc0ff,cloud:[0x8f9cf0,0xb7a8ff,0x7fb6ff],
  props:[...both('srocket',5.7,-1.3,.95,.4,{wide:1}),['splanet',-2.5,-1.6,1.3,0,{y:5}],...both('zglobe',2.3,.45,1.5,.3)],
  air:[{shape:'star',n:46,colors:[0xffe27a,0xffffff,0x9fc4ff],spin:.4,size:[.07,.17],drift:[0,.75,0],box:[7,7,4],glow:true},{shape:'spark',n:80,colors:[0xffffff,0xbfd2ff,0xffe9ae],twinkle:true,glow:true,size:[.12,.36],drift:[0,.1,0],box:[12,7,6]}],
  fx(fx){fx.rays([0,4.15,-3],7.5,0xffd98a)}},
 pvp:{sky:{top:0x24102c,mid:0x7a1f33,low:0xe0703c,glow:0xff7a3a,orb:0xffd9a0,at:[-.55,.34,-1],size:.13,sun:1,stars:.35,clouds:.35},
  light:{sun:0xffd9b0,power:2.6,over:0xffe0d0,under:0x9a6a5a,fill:1.2,left:0xff6a2a,right:0xffb347},glow:1.05,ground:{kind:'sand',a:0xe2bd8c,b:0xa8795a,line:0x8f1f28,shine:0,edge:0x8a6a5a},
  beam:0xff8a4a,cloud:[0xc05a4a,0x8a3a4a,0xe08a5a],
  props:[...both('rdrum',3.6,.5,1.15,0,{wide:1,skip:1}),...both('rpillar',2.95,-1.95,1.25,0)],
  air:[{shape:'dot',n:110,colors:[0xffb04a,0xff7a2a,0xffe08a],glow:true,size:[.025,.075],drift:[.12,.9,0],box:[10,6.5,6],sway:.5},{shape:'glow',n:24,colors:[0xff8a3a],glow:true,spin:0,size:[.4,1],drift:[.1,.3,0],box:[10,4,4]}],
  fx(fx){fx.fire([[-2.45,1.2,-1.25,1.35],[2.45,1.2,-1.25,1.35],[-4.55,.95,-.4,1.2],[4.55,.95,-.4,1.2]]);fx.rays([0,4.35,-3.05],6.4,0xff7a3a)}},
 guard:{sky:{top:0x0e3a4a,mid:0x3f9a86,low:0xe6f2b0,glow:0xfff3b0,orb:0xfffbe0,at:[.6,.42,-1],size:.1,stars:.45,clouds:.65},
  light:{sun:0xfff5d2,power:2.5,over:0xecfff0,under:0x9ab890,fill:1.2,left:0x8fffb0,right:0xffe28a},glow:.9,ground:{kind:'grass',a:0x86c95e,b:0x4d9a4e,line:0xd9d0b8,shine:0,edge:0x8a6a48},
  beam:0xb8ffb0,cloud:[0xffffff,0xe4fbe6,0xcdeee0],
  props:[...both('pdragon',4.9,-1.5,1.15,.3,{wide:1}),...both('ybells',2.4,.4,1,.3),...both('tmush',4.2,.7,.9,.3,{wide:1})],
  air:[{shape:'glow',n:46,colors:[0xfff59a,0xc8ff8a],glow:true,spin:0,twinkle:true,size:[.16,.34],drift:[.05,.08,0],box:[11,5,6],mid:[0,2.6,0],sway:.7},{shape:'leaf',n:40,colors:[0x9bd95f,0xd6e86a,0x5fb562],size:[.1,.2],drift:[.3,-.35,0],box:[11,7,6],sway:.5},{shape:'butterfly',n:6,colors:[0xffe27a,0xffffff,0x9fe6ff],flap:true,spin:.25,size:[.22,.34],drift:[.2,.04,0],box:[8,3,3],mid:[0,2.8,.6],sway:.7}],
  fx(fx){fx.rays([0,4.05,-2.95],6.6,0xa8ffb8)}},
 kitchen:{day:true,sky:{top:0xff9a7a,mid:0xffc78c,low:0xffe9c0,glow:0xfff0c0,orb:0xffffff,at:[0,.4,-1],size:.1,sun:1,clouds:.8},
  light:{sun:0xfff3e0,power:1.75,over:0xfff4e6,under:0xecc4a2,fill:1.1,left:0xffa05a,right:0xff8fb0},glow:.8,ground:{kind:'check',a:0xfff0d8,b:0xffb98a,line:0xff9a5c,shine:.4,edge:0xffffff},
  beam:0xffc07a,cloud:[0xffffff,0xfff0df,0xffe0d0],
  props:[...both('kfount',5.5,-.6,1.5,0,{wide:1}),...both('klolli',2.75,-.55,1.1,.25),...both('zcake',2.2,.75,1.7),...both('kgum',4.5,.45,1,.35,{wide:1})],
  air:[{shape:'paper',n:80,colors:[0xff7fa6,0xffd25c,0x7fd6c8,0xb89bff,0xff9a5c],size:[.045,.1],drift:[0,-.45,0],box:[10,7,5]},{shape:'puff',n:16,colors:[0xffffff],spin:.1,size:[.5,1.2],drift:[0,.35,0],box:[7,4,2],mid:[0,2.4,-1.6]},{shape:'spark',n:36,colors:[0xffffff,0xfff0b8],twinkle:true,glow:true,size:[.12,.3],drift:[0,.1,0],box:[9,6,4]}],
  fx(fx){fx.rays([0,4,-2.95],7.6,0xffd9a0,.34)}},
 nest:{sky:{top:0x122a52,mid:0x3f6f9a,low:0xf7c39a,glow:0xffd9a0,at:[0,.2,-1],size:.1,stars:.9,clouds:.55},
  light:{sun:0xffeed2,power:2.4,over:0xd6e8ff,under:0xa88868,fill:1.35,left:0xffc06a,right:0x6fd6c8},glow:1,ground:{kind:'wood',a:0xd9a06a,b:0xb97a4c,line:0x3fa898,shine:.3,edge:0x8a5a3a},
  beam:0xffd9a0,cloud:[0xf6d6d0,0xcfdcf6,0xffe6d2],
  props:[...both('lampfloor',2.45,-1.45,1.15),['monstera',-2.35,.45,1,.2],['zbear',2.35,.45,.95,-.35],['grand',-4.9,-.2,.9,.7,{wide:1}],['royalsofa',4.8,-.4,1.1,-.6,{wide:1}]],
  air:[{shape:'glow',n:36,colors:[0xffe0a0,0xffc97a],glow:true,twinkle:true,spin:0,size:[.12,.3],drift:[0,.12,0],box:[9,6,4],sway:.5},{shape:'lantern',n:12,colors:[0xffb45c,0xffd07a,0xff8f6a],spin:0,size:[.32,.6],drift:[.06,.22,0],box:[15,7,2.5],mid:[0,4.6,-5]},{shape:['heart','star'],n:18,colors:[0xffffff,0xffb7a8,0x9fe6d8],spin:.15,size:[.08,.16],drift:[0,.3,0],box:[7,5,3]}],
  fx(){}},
 farm:{day:true,sky:{top:0x2f8ae6,mid:0x86cfff,low:0xe4f6e4,glow:0xfff2b0,orb:0xfff6c8,at:[-.62,.5,-1],size:.1,sun:1,clouds:1},
  light:{sun:0xfff4d6,power:1.9,over:0xf0f8ff,under:0xc8c8a0,fill:1.15,left:0xffe08a,right:0xa8e6ff},glow:.6,ground:{kind:'grass',a:0x9ad65e,b:0x62b04c,line:0xe9cf9a,shine:0,edge:0x9a7048},
  beam:0xfff0a0,cloud:[0xffffff,0xf2fbff,0xffffff],
  props:[['yrain',0,-3.4,2.35,0,{y:.95}],['windmill',-2.35,-3.7,1.25,.3,{y:.5}],...both('ysun',2.7,.72,.62,.25),['buffalo',4.9,.2,1,-.8,{wide:1}],['yduck',-4.6,.8,1.2,.5,{wide:1}],['tree',5.7,-1.5,1.2,0,{wide:1}],['tree',-5.6,-1.4,1.3,0,{wide:1}]],
  air:[{shape:'butterfly',n:12,colors:[0xffffff,0xffd65c,0x8fd6ff,0xffa8c8],flap:true,spin:.25,size:[.22,.38],drift:[.24,.05,0],box:[9,3.4,3],mid:[0,2.7,.5],sway:.8},{shape:'fluff',n:34,colors:[0xffffff],spin:.12,size:[.16,.3],drift:[.35,.14,0],box:[11,6,5],sway:.4},{shape:'leaf',n:18,colors:[0xb8e06a,0xffd65c],size:[.09,.16],drift:[.3,-.3,0],box:[11,7,5]}],
  fx(fx){fx.rays([0,4.2,-3.4],8,0xfff3b8,.34)}},
 pets:{day:true,sky:{top:0x6a8cf5,mid:0xb9b0ff,low:0xffd4ec,glow:0xffe0f0,orb:0xffffff,at:[.6,.5,-1],size:.08,sun:1,clouds:1},
  light:{sun:0xfff4ec,power:1.75,over:0xf4eeff,under:0xe8c8e0,fill:1.1,left:0xffa8d8,right:0x9fd0ff},glow:.8,ground:{kind:'paws',a:0xd8c6ff,b:0xa98ee8,line:0xffffff,shine:.3,edge:0xffffff},
  beam:0xc8d8ff,cloud:[0xffffff,0xffeef8,0xeae6ff],pets:true,
  props:[...both('hballoon',2.85,-1.5,1.35,.2),...both('gcloud',4.7,.35,1.3,0,{wide:1}),['tuni',5.6,-1,1,-.5,{wide:1}],['ibear',-5.5,-.9,1.2,.5,{wide:1}]],
  air:[{shape:'bubble',n:48,colors:[0xffffff,0xffd3ec,0xcfe6ff,0xfff0c0],spin:0,size:[.14,.46],drift:[.05,.45,0],box:[10,7,5],sway:.4},{shape:'paw',n:16,colors:[0xff9ccb,0xffffff,0x9fc8ff],spin:.1,size:[.14,.26],drift:[0,.3,0],box:[8,6,3]},{shape:'heart',n:16,colors:[0xff8fb8,0xffffff],spin:.12,size:[.1,.2],drift:[0,.4,0],box:[8,6,4]}],
  fx(fx){fx.rays([0,3.85,-2.6],6.4,0xffd0ea,.34)}},
 fish:{sky:{top:0x2fc6e8,mid:0x0f7fb8,low:0x0a4a86,glow:0x9ff4ff,at:[0,1.4,-1],size:.1,deep:1},
  light:{sun:0xfff6ea,power:2.3,over:0xd4f6ff,under:0x7ab0c8,fill:1.3,left:0x4fe0ff,right:0xff9fc8},glow:1,ground:{kind:'sand',a:0xffdf9e,b:0xe0b070,line:0xffffff,shine:0,edge:0xd8c49a},
  beam:0x9ff4ff,
  props:[...both('bcoral',2.35,.35,1.05,.3),['bchest',3.75,.55,1.3,-.5,{wide:1}],['bseahorse',-3.9,.45,1.15,.5,{wide:1}],['bjelly',-2.6,-1.6,1.5,0,{y:3.4}],['bjelly',2.7,-1.8,1.25,1,{y:4.3}],['bjelly',4.9,-1.8,1.6,2,{y:2.9,wide:1}],['bjelly',-5.1,-1.9,1.4,2,{y:4,wide:1}]],
  air:[{shape:'bubble',n:80,colors:[0xffffff,0xcff8ff],spin:0,size:[.06,.3],drift:[0,.85,0],box:[11,7.5,6],sway:.25},{shape:'fish',n:18,colors:[0xffa23c,0xffe15c,0xff7fa6,0x7fe6ff,0xffffff],wiggle:true,spin:0,size:[.3,.55],drift:[.55,0,0],box:[15,4,2],mid:[0,3.4,-1.9],sway:.2},{shape:'fish',n:9,colors:[0x8fd6ff,0xffd35c],wiggle:true,spin:0,size:[.2,.36],drift:[-.42,0,0],box:[13,4,2],mid:[0,2.9,1.2],sway:.2},{shape:'spark',n:44,colors:[0xffffff,0xb8fbff],twinkle:true,glow:true,size:[.1,.28],drift:[0,.1,0],box:[11,6,5]}],
  fx(fx){fx.rays([0,3.4,-3],8,0x8ff0ff,.6)}}
};
export const reach=6.6;
// The ground of a hall, seen from above.
export function groundPicture(o,size=1024){
 return picture(size,size,(g,w)=>{
  const {kind}=o,a=css(o.a),b=css(o.b),line=css(o.line),k=w/2/reach;let r=31;const rnd=()=>(r=r*16807%2147483647)/2147483647;
  g.translate(w/2,w/2);g.scale(k,k);
  const pool=(c0,c1,q=reach)=>{const f=g.createRadialGradient(0,0,0,0,0,q);f.addColorStop(0,c0);f.addColorStop(1,c1);g.fillStyle=f;g.fillRect(-reach,-reach,reach*2,reach*2)};
  const circle=(q,width,c=line,alpha=1)=>{g.globalAlpha=alpha;g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.arc(0,0,q,0,tau);g.stroke();g.globalAlpha=1};
  const points=(n,q,inner,c,turn=0)=>{for(let i=0;i<n;i++)for(const s of [-1,1]){const t=turn+i*tau/n,u=t+s*Math.PI/n;g.fillStyle=c[s<0?0:1];g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(t)*q,Math.cos(t)*q);g.lineTo(Math.sin(u)*inner,Math.cos(u)*inner);g.fill()}};
  pool(a,b);
  if(kind==='marble'||kind==='stars'||kind==='gloss'){
   if(kind!=='gloss'){for(let i=0;i<70;i++){g.globalAlpha=.05+.08*rnd();g.strokeStyle='#fff';g.lineWidth=.01+rnd()*.03;g.beginPath();let x=(rnd()-.5)*13,y=(rnd()-.5)*13;g.moveTo(x,y);for(let j=0;j<5;j++){x+=(rnd()-.4)*1.4;y+=(rnd()-.5)*1.4;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1}
   for(let i=0;i<24;i++){const t=i*tau/24;g.globalAlpha=.35;g.strokeStyle=line;g.lineWidth=.025;g.beginPath();g.moveTo(Math.sin(t)*3.3,Math.cos(t)*3.3);g.lineTo(Math.sin(t)*5.7,Math.cos(t)*5.7);g.stroke()}g.globalAlpha=1;
   circle(3.2,.09);circle(3.42,.03);circle(5.75,.12);circle(5.95,.035);
   for(let i=0;i<24;i++){const t=(i+.5)*tau/24;g.save();g.rotate(t);g.translate(0,4.55);g.globalAlpha=.55;points(4,.34,.09,[line,line]);g.restore()}
   g.globalAlpha=kind==='gloss'?.4:.8;points(16,2.9,.9,[line,b],tau/32);points(8,3.05,1,[line,a]);g.globalAlpha=1;
   if(kind==='stars'){g.fillStyle='#fff';for(let i=0;i<260;i++){g.globalAlpha=.3+rnd()*.7;const t=rnd()*tau,q=Math.sqrt(rnd())*6.4,s=.012+rnd()*.03;g.beginPath();g.arc(Math.sin(t)*q,Math.cos(t)*q,s,0,tau);g.fill()}g.globalAlpha=1}
  }else if(kind==='check'){
   const n=.92;for(let x=-8;x<8;x++)for(let y=-8;y<8;y++){g.fillStyle=(x+y)&1?css(o.b):a;g.fillRect(x*n,y*n,n,n);g.strokeStyle='#ffffff';g.globalAlpha=.6;g.lineWidth=.03;g.strokeRect(x*n,y*n,n,n);g.globalAlpha=1}
   circle(5.8,.24);circle(5.55,.05,'#ffffff');
  }else if(kind==='wood'){
   for(let i=-16;i<16;i++){const y=i*.42;for(let x=-7+((i*37%10)/10);x<7;x+=2.3){g.globalAlpha=.16+.2*rnd();g.fillStyle=rnd()>.5?'#fff2d8':'#6a3c22';g.fillRect(x,y,2.27,.4)}g.globalAlpha=.5;g.fillStyle='#6a3c22';g.fillRect(-7,y-.015,14,.022)}g.globalAlpha=1;
   const rug=g.createRadialGradient(0,0,0,0,0,4.3);rug.addColorStop(0,'#fff6e4');rug.addColorStop(1,'#f3dcc0');g.fillStyle=rug;g.beginPath();g.arc(0,.6,4.1,0,tau);g.fill();g.translate(0,.6);circle(3.9,.26);circle(3.5,.07,'#e9964a');circle(3.3,.03,line);for(let i=0;i<28;i++){const t=i*tau/28;g.fillStyle=i%2?'#e9964a':line;g.beginPath();g.arc(Math.sin(t)*2.9,Math.cos(t)*2.9,.13,0,tau);g.fill()}g.globalAlpha=.5;points(8,2.3,.8,[line,'#e9c49a']);g.globalAlpha=1;
  }else if(kind==='grass'){
   for(let i=0;i<5200;i++){const t=rnd()*tau,q=Math.sqrt(rnd())*6.6,x=Math.sin(t)*q,y=Math.cos(t)*q;g.globalAlpha=.25;g.strokeStyle=rnd()>.5?'#d8f58a':'#2f7a3c';g.lineWidth=.022;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*.1,y-.12-rnd()*.12);g.stroke()}g.globalAlpha=1;
   for(let i=0;i<90;i++){const t=rnd()*tau,q=3.9+rnd()*2.4,x=Math.sin(t)*q,y=Math.cos(t)*q;g.fillStyle=['#fff','#ffe27a','#ffb3d1'][i%3];for(let j=0;j<5;j++){g.beginPath();g.arc(x+Math.sin(j*tau/5)*.055,y+Math.cos(j*tau/5)*.055,.038,0,tau);g.fill()}g.fillStyle='#ffc93c';g.beginPath();g.arc(x,y,.035,0,tau);g.fill()}
   // Paving under the winners and a path towards the viewer.
   const slab=(x,y,q)=>{g.fillStyle=['#e9e0cc','#d8cdb6','#f2ead8'][Math.floor(rnd()*3)];g.beginPath();for(let j=0;j<9;j++){const t=j*tau/9;g.lineTo(x+Math.sin(t)*q*(.86+rnd()*.24),y+Math.cos(t)*q*(.8+rnd()*.24))}g.closePath();g.fill();g.globalAlpha=.3;g.strokeStyle='#6d6a4a';g.lineWidth=.04;g.stroke();g.globalAlpha=1};
   for(let q=0;q<3.5;q+=.68){const n=q?Math.round(q*8.6):1;for(let i=0;i<n;i++)slab(Math.sin(i*tau/n)*q,Math.cos(i*tau/n)*q,.36)}for(let i=0;i<5;i++)for(const s of [-.42,.42])slab(s+(rnd()-.5)*.2,3.9+i*.62,.34)
  }else if(kind==='sand'){
   for(let i=0;i<7000;i++){const t=rnd()*tau,q=Math.sqrt(rnd())*6.6;g.globalAlpha=.24;g.fillStyle=rnd()>.5?'#fff3d8':'#6a4632';g.fillRect(Math.sin(t)*q,Math.cos(t)*q,.03,.03)}
   for(let i=0;i<16;i++)circle(1.6+i*.31,.05,i%2?'#ffffff':'#6a4632',.12);g.globalAlpha=1;
   circle(5.9,.2,line,.8);circle(3.5,.1,line,.65);g.globalAlpha=.55;points(8,3.2,1.1,[line,a]);g.globalAlpha=1
  }else if(kind==='paws'){
   circle(5.8,.2);circle(3.5,.08);g.fillStyle='#fff';
   for(let i=0;i<22;i++){const t=i*tau/22,q=i%2?4.9:4.2;g.save();g.rotate(-t);g.translate(0,q);g.rotate(Math.PI);g.globalAlpha=.75;g.beginPath();g.ellipse(0,.1,.2,.16,0,0,tau);g.fill();for(const [x,y] of [[-.24,-.06],[-.09,-.2],[.09,-.2],[.24,-.06]]){g.beginPath();g.ellipse(x,y,.075,.1,0,0,tau);g.fill()}g.restore()}
   g.globalAlpha=.6;points(12,3,1.4,['#ffffff',a]);g.globalAlpha=1
  }
  const dim=g.createRadialGradient(0,0,2.4,0,0,reach);dim.addColorStop(0,'#0000');dim.addColorStop(1,'#00000038');g.fillStyle=dim;g.setTransform(k,0,0,k,w/2,w/2);g.fillRect(-reach,-reach,reach*2,reach*2)
 })
}
