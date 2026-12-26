import {picture} from './fame-fx.js?v=84ef87604b26';
// The look of each hall: sky, light, ground, the pieces around the winners and
// what floats in the air. fame-sets.js models the backdrops.
const tau=Math.PI*2,css=c=>'#'+c.toString(16).padStart(6,'0'),both=(id,x,z,s,ry=0,o={})=>[[id,-x,z,s,ry,o],[id,x,z,s,-ry,o]];

// props: [piece of Tổ Ấm, x, z, size, turn, {y, colour, wide}]. `wide` ones only
// stand there when the screen is wide enough to see them.
// air: what floats around · fx: larger effects · beam: the colour of the lights
export const themes={
 nest:{sky:{top:0x122a52,mid:0x3f6f9a,low:0xf7c39a,glow:0xffd9a0,at:[0,.2,-1],size:.1,stars:.9,clouds:.55},
  light:{sun:0xffeed2,power:2.4,over:0xd6e8ff,under:0xa88868,fill:1.35,left:0xffc06a,right:0x6fd6c8},glow:1,ground:{kind:'wood',a:0xd9a06a,b:0xb97a4c,line:0x3fa898,shine:.3,edge:0x8a5a3a},
  beam:0xffd9a0,cloud:[0xf6d6d0,0xcfdcf6,0xffe6d2],
  props:[...both('lampfloor',2.45,-1.45,1.15),...both('monstera',3.35,-.15,1.05,.3),['grand',-4.9,-.2,.9,.7,{wide:1}],['royalsofa',4.8,-.4,1.1,-.6,{wide:1}]],
  air:[{shape:'glow',n:36,colors:[0xffe0a0,0xffc97a],glow:true,twinkle:true,spin:0,size:[.12,.3],drift:[0,.12,0],box:[9,6,4],sway:.5},{shape:'lantern',n:12,colors:[0xffb45c,0xffd07a,0xff8f6a],spin:0,size:[.32,.6],drift:[.06,.22,0],box:[15,7,2.5],mid:[0,4.6,-5]},{shape:['heart','star'],n:18,colors:[0xffffff,0xffb7a8,0x9fe6d8],spin:.15,size:[.08,.16],drift:[0,.3,0],box:[7,5,3]}],
  fx(){}},
 farm:{day:true,sky:{top:0x2f8ae6,mid:0x86cfff,low:0xe4f6e4,glow:0xfff2b0,orb:0xfff6c8,at:[-.62,.5,-1],size:.1,sun:1,clouds:1},
  light:{sun:0xfff4d6,power:1.9,over:0xf0f8ff,under:0xc8c8a0,fill:1.15,left:0xffe08a,right:0xa8e6ff},glow:.6,ground:{kind:'grass',a:0x9ad65e,b:0x62b04c,line:0xe9cf9a,shine:0,edge:0x9a7048},
  beam:0xfff0a0,cloud:[0xffffff,0xf2fbff,0xffffff],
  props:[['yrain',0,-4.8,3.15,0,{y:.62}],['windmill',-4.42,-3.85,1.48,.3,{y:.38}],...both('ysun',3.45,.52,.81,.25),['tree',5.7,-1.5,1.2,0,{wide:1}],['tree',-5.6,-1.4,1.3,0,{wide:1}]],
  air:[{shape:'butterfly',n:12,colors:[0xffffff,0xffd65c,0x8fd6ff,0xffa8c8],flap:true,spin:.25,size:[.22,.38],drift:[.24,.05,0],box:[9,3.4,3],mid:[0,2.7,.5],sway:.8},{shape:'fluff',n:34,colors:[0xffffff],spin:.12,size:[.16,.3],drift:[.35,.14,0],box:[11,6,5],sway:.4},{shape:'leaf',n:18,colors:[0xb8e06a,0xffd65c],size:[.09,.16],drift:[.3,-.3,0],box:[11,7,5]}],
  fx(fx){fx.rays([0,4.2,-3.4],8,0xfff3b8,.34)}},
 pets:{day:true,sky:{top:0x6a8cf5,mid:0xb9b0ff,low:0xffd4ec,glow:0xffe0f0,orb:0xffffff,at:[.6,.5,-1],size:.08,sun:1,clouds:1},
  light:{sun:0xfff4ec,power:1.75,over:0xf4eeff,under:0xe8c8e0,fill:1.1,left:0xffa8d8,right:0x9fd0ff},glow:.8,ground:{kind:'paws',a:0xd8c6ff,b:0xa98ee8,line:0xffffff,shine:.3,edge:0xffffff},
  beam:0xc8d8ff,cloud:[0xffffff,0xffeef8,0xeae6ff],pets:true,
  props:[...both('hballoon',3.75,-2.4,1.86,.2),...both('gcloud',4.7,.35,1.3,0,{wide:1}),['tuni',5.6,-1,1,-.5,{wide:1}],['ibear',-5.5,-.9,1.2,.5,{wide:1}]],
  air:[{shape:'bubble',n:48,colors:[0xffffff,0xffd3ec,0xcfe6ff,0xfff0c0],spin:0,size:[.14,.46],drift:[.05,.45,0],box:[10,7,5],sway:.4},{shape:'paw',n:16,colors:[0xff9ccb,0xffffff,0x9fc8ff],spin:.1,size:[.14,.26],drift:[0,.3,0],box:[8,6,3]},{shape:'heart',n:16,colors:[0xff8fb8,0xffffff],spin:.12,size:[.1,.2],drift:[0,.4,0],box:[8,6,4]}],
  fx(fx){fx.rays([0,3.85,-2.6],6.4,0xffd0ea,.34)}},
 fish:{sky:{top:0x2fc6e8,mid:0x0f7fb8,low:0x0a4a86,glow:0x9ff4ff,at:[0,1.4,-1],size:.1,deep:1},
  light:{sun:0xfff6ea,power:2.3,over:0xd4f6ff,under:0x7ab0c8,fill:1.3,left:0x4fe0ff,right:0xff9fc8},glow:1,ground:{kind:'sand',a:0xffdf9e,b:0xe0b070,line:0xffffff,shine:0,edge:0xd8c49a},
  beam:0x9ff4ff,
  props:[...both('bcoral',3.45,-.15,1.2,.3),['bchest',4.55,.55,1.55,-.5,{wide:1}],['bseahorse',-4.6,.45,1.5,.5,{wide:1}],['bjelly',-2.6,-1.6,1.5,0,{y:3.4}],['bjelly',2.7,-1.8,1.25,1,{y:4.3}],['bjelly',4.9,-1.8,1.6,2,{y:2.9,wide:1}],['bjelly',-5.1,-1.9,1.4,2,{y:4,wide:1}]],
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
