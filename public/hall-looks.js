// What the light of Blender does not hold: the sky of every hall, its haze, its mirror, and what drifts
// through the air. Places are in the units of the player, y up, the viewer looking along -z.

// Words for painting a sky. They run once for each hall, so they may take their time.
export const skyKit=`
float h3(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*n3(p);p=p*2.03+17.1;w*=.5;}return a;}
vec3 ground(vec3 d){vec3 c=mix(uSide,uHigh,smoothstep(0.,.75,d.y));return mix(c,uLow,smoothstep(.02,-.35,d.y));}
// A lamp in the sky and its glow
vec3 halo(vec3 d,vec3 at,vec3 c,float wide){float s=max(0.,dot(d,normalize(at)));return c*(pow(s,wide)+.35*pow(s,wide*.16)*.5);}
float disc(vec3 d,vec3 at,float r){return smoothstep(r,r*.965,acos(clamp(dot(d,normalize(at)),-1.,1.)));}
// Clouds that lie in layers; the side towards the lamp is bright
vec3 heap(vec3 c,vec3 d,vec3 at,vec3 bright,vec3 dark,float cover,float size,float low,float high){
 vec3 p=vec3(d.x*size,d.y*size*2.6,d.z*size);vec3 q=p+1.4*vec3(f3(p*.8+3.),f3(p*.8+9.),f3(p*.8+15.));float a=f3(q),b=f3(q+normalize(at)*.35+vec3(0.,.12,0.));
 float k=smoothstep(cover,cover+.20,a)*smoothstep(low-.06,low+.06,d.y)*(1.-smoothstep(high-.18,high,d.y)),l=clamp((a-b)*3.4+.45,0.,1.);
 return mix(c,mix(dark,bright,l)+bright*.25*pow(max(0.,dot(d,normalize(at))),6.),k*.94);}
vec3 stars(vec3 d,float much){vec3 c=vec3(0.);for(int i=0;i<3;i++){float s=70.+70.*float(i);vec3 p=d*s,g=floor(p),f=p-g-.5;float r=h3(g+float(i)*7.);if(r>1.-much*.10){vec3 o=(vec3(h3(g+1.),h3(g+2.),h3(g+3.))-.5)*.6;float k=1.-smoothstep(.0,.30,length(f-o));c+=k*k*(.5+2.5*pow(h3(g+5.),6.))*mix(vec3(.7,.85,1.3),vec3(1.3,1.,.8),h3(g+4.));}}return c*1.6;}
// A band of star dust around a pole
vec3 dust(vec3 d,vec3 pole,vec3 a,vec3 b,float wide){float h=dot(d,normalize(pole)),n=f3(d*3.2+2.*f3(d*2.1)),m=f3(d*9.+4.),k=exp(-h*h/(wide*wide))*(.35+1.1*n);
 float lane=smoothstep(.42,.62,f3(d*5.+11.))*exp(-h*h/(wide*wide*.18));return (mix(a,b,smoothstep(.3,.75,n))*k*k*1.9+b*pow(m,4.)*k*2.2)*(1.-.75*lane);}
vec2 on(vec3 d,vec3 at,vec3 up){vec3 z=normalize(at),x=normalize(cross(up,z)),y=cross(z,x);float w=dot(d,z);return w<.05?vec2(99.):vec2(dot(d,x),dot(d,y))/w;}
// Painted once into the sky. Fine arcs, minute marks and diamond settings around the moon.
vec3 zodiac(vec2 p,float radius,vec3 gold){
 float h=length(p)-radius;
 if(abs(h)>.05)return vec3(0.);
 float a=atan(p.y,p.x),tick=abs(sin(a*72.)),gem=abs(sin(a*8.));
 float wire=1.-smoothstep(.0006,.003,abs(h));
 float trim=1.-smoothstep(.0,.0025,abs(h-.023));
 float mark=(1.-smoothstep(.12,.55,tick))*(1.-smoothstep(.004,.013,abs(h-.011)));
 float stone=1.-smoothstep(.018,.024,abs(h)+.18*gem);
 return gold*(.55*wire+.23*trim+.40*mark+1.8*stone+.28*exp(-65.*abs(h)-4.*gem));
}
// A galaxy with two arms, seen from aslant
vec3 whirl(vec3 d,vec3 at,vec3 up,float size,float flat_,vec3 core,vec3 arm,vec3 rim){vec2 p=on(d,at,up)/size;p.y/=flat_;float r=length(p),a=atan(p.y,p.x);if(r>3.)return vec3(0.);
 float n=f3(vec3(p*3.,1.)+f3(vec3(p*2.,4.))),s=pow(.5+.5*cos(2.*a-7.5*log(r+.08)+2.2*(n-.5)),1.6),k=exp(-r*1.9);
 vec3 c=core*exp(-r*r*16.)*3.2+mix(core,arm,smoothstep(.05,.5,r))*k*(.25+1.5*s)*(.45+1.1*n)+rim*s*exp(-pow(r-.85,2.)*5.)*.55*(.3+n);
 return c+vec3(1.2,1.25,1.5)*pow(f3(vec3(p*26.,8.)),7.)*26.*k*(.3+s);}
// Rays that fan out from a place
float fan(vec3 d,vec3 at,vec3 up,float many){vec2 p=on(d,at,up);float a=atan(p.y,p.x),r=length(p);return (.5+.5*sin(a*many+1.3*sin(a*3.)))*(.5+.5*sin(a*many*.47+2.))*exp(-r*1.1);}
`;

// Small things in the air that several halls share
const petals=(a,b,count=70,size=.08)=>({kind:'petal',count,size,low:[-7,-.2,-11],wide:[14,7,12],wind:[.3,-.38,.12],colors:[a,b]});
const dusts=(a,b,count=110,size=.055)=>({kind:'glow',count,size,low:[-7,-.2,-12],wide:[14,7,13],wind:[.05,.14,0],colors:[a,b]});
const embers=(a=[5,1.5,.3],b=[5,2.8,.7],count=150)=>({kind:'glow',count,size:.06,low:[-7,-.2,-12],wide:[14,7,13],wind:[.12,.62,0],colors:[a,b]});
const sparks=(a,b,count=50,size=.15)=>({kind:'star',count,size,low:[-7,.1,-13],wide:[14,6,13],wind:[0,.06,0],colors:[a,b]});
const snow=(count=240)=>({kind:'snow',count,size:.034,low:[-8,-.2,-14],wide:[16,8,15],wind:[.18,-.45,.05],colors:[[1.3,1.5,1.8],[1.1,1.3,1.8]]});
// Shafts of light: from, to, how wide at both ends, colour, strength
const shafts=(list,c,power)=>list.map(([x,y,z,u,w])=>[[x,y,z],[x+u,-.1,z+w],.25,1.5,c,power]);
const night=(c='vec3(.5,.6,1.1)')=>`c+=stars(d,.85)*smoothstep(0.,.2,d.y);c+=dust(d,vec3(.8,.5,.35),vec3(.10,.12,.36),${c},.30)*.6;`;

export const looks={
 21:{sun:[-.45,.50,-.74],ink:[1.5,1.1,.95],high:'#8fa6e0',side:'#ffc9c4',low:'#d39ab4',air:[13,.014,.9],expo:.58,bloom:.13,
  floor:{y:-.25,reach:.2,shine:.55,wave:.05,tint:[.95,1,1.05]},dof:[20,70,.6],
  sky:`vec3 s=vec3(-.30,.30,-.9);c+=halo(d,s,vec3(1.3,.85,.6),40.);c+=fan(d,s,vec3(0,1,0),11.)*vec3(.7,.45,.4)*.4;c=heap(c,d,s,vec3(1.5,1.15,1.1),vec3(.72,.46,.66),.50,3.4,.03,.9);`,
  beams:shafts([[-5,9,-15,5,8],[-1,10,-15,3.5,9],[4,10,-16,2,9]],[1.2,.95,.8],.16),
  motes:[petals([1.5,.85,1.05],[1.7,1.35,1.4],90,.085),dusts([2.4,1.9,1.5],[2.4,1.6,1.9],70)]},
 22:{sun:[-.4,.5,-.6],ink:[.9,1.0,1.4],high:'#0a1038',side:'#3a5cc0',low:'#1a2a70',air:[22,.01,.5],expo:.70,bloom:.15,
  floor:{y:-.16,shine:.50,tint:[.85,.92,1.1]},dof:[14,40,.45],
  sky:night()+`vec3 m=vec3(.10,.34,-.93);c+=halo(d,m,vec3(.9,1.1,1.7),40.);c=heap(c,d,m,vec3(1.,1.15,1.6),vec3(.16,.22,.52),.52,3.4,.04,.7);c+=disc(d,m,.10)*vec3(1.9,2.1,2.6)*(.72+.4*f3(d*26.));`,
  motes:[sparks([1.2,2.2,3.4],[3.2,2.8,1.8],60,.12),dusts([2.6,2.1,1.1],[1.2,1.9,3],90,.04)]},
 39:{sun:[0,.36,-.93],ink:[2.2,1.0,.35],high:'#14081e',side:'#8a3428',low:'#2a1018',air:[14,.012,.85],expo:.74,bloom:.17,
  floor:{y:-.16,shine:.50,tint:[1.1,.85,.75]},dof:[20,70,.5],
  sky:`vec3 s=vec3(0.,.285,-.958);float r=acos(clamp(dot(d,normalize(s)),-1.,1.));vec2 p=on(d,s,vec3(0,1,0));float a=atan(p.y,p.x);c*=.7;
   c+=vec3(1.5,.26,.06)*exp(-r*4.6)*.55;c+=vec3(3.6,1.25,.28)*exp(-max(0.,r-.145)*(24.+7.*sin(a*5.+2.*f3(vec3(p*3.,1.)))+5.*sin(a*13.)))*smoothstep(.135,.15,r);
   c=heap(c,d,s,vec3(.95,.20,.08),vec3(.10,.03,.08),.47,3.2,-.02,.95);c=mix(c,vec3(.012,.004,.016),smoothstep(.150,.144,r));c+=vec3(9.,5.,1.8)*smoothstep(.010,.0,abs(r-.149));
   c+=vec3(9.,7.,4.)*pow(max(0.,1.-length(p-vec2(.104,.104))*9.),3.);c+=stars(d,.6)*smoothstep(.25,.6,d.y);c+=zodiac(p,.242,vec3(1.6,.53,.12));`,
  move:{ring1:['spin',[0,0,1],.05,[0,5.4,-15]],ring2:['spin',[0,0,1],-.035,[0,5.4,-15]],shards:['bob',.28,.5]},
  motes:[embers(),embers([6,3,1],[5,1,.2],40)]},
 40:{sun:[-.3,.5,-.5],ink:[1.3,.9,1.6],high:'#150a3c',side:'#6a2fb0',low:'#2a1060',air:[16,.02,.5],expo:.74,bloom:.16,
  floor:{y:-.16,shine:.46,tint:[1,.88,1.15]},dof:[13,34,.5],
  sky:`c+=dust(d,vec3(.3,.9,.2),vec3(.20,.05,.42),vec3(.10,.38,.75),.45)*.75;c+=whirl(d,vec3(0.,.33,-.94),vec3(.3,1,0),.30,.75,vec3(1.3,.8,1.4),vec3(.55,.16,1.1),vec3(.1,.65,1.0))*.9;c+=stars(d,1.);`,
  move:{cards1:['bob',.16,.8],cards2:['bob',.18,.66,2],cards3:['bob',.34,.5,1]},
  beams:[[[-5.2,8.4,-4.8],[-.5,-.1,-.5],.12,1.35,[.25,1.1,1.5],.34],[[5.2,8.4,-4.8],[.5,-.1,-.5],.12,1.35,[1.5,.3,1.1],.34],[[0,9.5,-5],[0,-.1,0],.12,1.5,[1.3,1.1,.8],.20]],
  motes:[sparks([3.4,2.6,1.2],[1.4,2.6,3.6],80,.13),dusts([2,1,3],[3,1.2,2.2],90,.05)]},
 111:{sun:[-.40,.30,-.87],ink:[2.1,1.1,.5],high:'#5a3f8c',side:'#f08a6a',low:'#a04c5c',air:[18,.010,.8],expo:.58,bloom:.14,
  floor:{y:-.16,shine:.34,tint:[1.05,.92,.8]},dof:[17,70,.6],
  sky:`vec3 s=vec3(-.16,.17,-.97);c=mix(c,vec3(1.7,.55,.22),.6*exp(-pow((d.y-.02)*3.6,2.)));c+=halo(d,s,vec3(2.4,1.2,.45),50.);c+=fan(d,s,vec3(0,1,0),12.)*vec3(1.1,.5,.2)*.6;
   c=heap(c,d,s,vec3(1.9,.85,.42),vec3(.36,.12,.24),.47,3.,.04,.95);c=heap(c,d,s,vec3(2.3,1.2,.6),vec3(.55,.18,.22),.52,5.2,0.,.42);c+=disc(d,s,.085)*vec3(7.,4.2,1.9);`,
  move:{dragon:['bob',.16,.55],clouds:['drift',1.2,.05]},
  motes:[embers([5,1.6,.4],[5,3,1],110),{kind:'leaf',count:40,size:.09,low:[-7,-.2,-11],wide:[14,7,12],wind:[.5,-.3,.1],colors:[[1.6,.4,.1],[1.9,.9,.2]]}]},
 112:{sun:[-.35,.45,-.6],ink:[1.8,.8,.45],high:'#1a0a14',side:'#7a2418',low:'#5a1408',air:[13,.018,.9],expo:.84,bloom:.17,
  floor:{y:-.16,shine:.44,tint:[1.15,.85,.75]},dof:[15,46,.55],
  sky:`vec3 s=vec3(0.,.06,-1.);c=mix(c,vec3(1.4,.30,.07),.75*exp(-pow((d.y+.02)*4.4,2.)));c=heap(c,d,s,vec3(.95,.24,.08),vec3(.07,.025,.05),.44,2.8,.0,1.1);c+=vec3(.5,.1,.04)*pow(f3(d*4.),3.);`,
  move:{dragon:['bob',.10,.5]},
  motes:[embers([6,1.3,.2],[6,2.8,.5],230),embers([3,.8,.2],[5,1.5,.3],60)]},
 113:{sun:[-.4,.5,-.75],ink:[1.3,.95,1.2],high:'#1c1650',side:'#a85a9c',low:'#553078',air:[16,.012,.8],expo:.76,bloom:.15,
  floor:{y:-.25,reach:.2,shine:.60,wave:.035,tint:[1,.9,1.05]},dof:[20,70,.6],
  sky:`vec3 m=normalize(vec3(.22,.40,-.89));c+=stars(d,.8)*smoothstep(.1,.5,d.y);c=heap(c,d,m,vec3(1.2,.62,.85),vec3(.24,.11,.38),.49,3.2,.0,.7);
   vec2 p=on(d,m,vec3(.35,1,0));float r=length(p),q=length(p-vec2(.085,.035));c+=vec3(1.1,.75,.7)*exp(-r*5.)*.55;c=mix(c,vec3(3.1,2.5,1.75)*(.8+.35*f3(vec3(p*16.,2.))),smoothstep(.205,.197,r)*smoothstep(.160,.172,q));c+=zodiac(p,.251,vec3(1.5,.68,.35));`,
  motes:[petals([1.6,.6,.95],[1.8,1.05,1.3],100,.08),dusts([3,1.4,1.6],[3,2.2,1.2],80)]},
 114:{sun:[-.35,.6,-.7],ink:[1.0,1.15,1.5],high:'#0c1a4c',side:'#475db1',low:'#2a4a8c',air:[14,.014,.85],expo:.76,bloom:.15,
  floor:{y:-.25,reach:.2,shine:.64,wave:.02,tint:[.88,.96,1.08]},dof:[20,70,.6],
  sky:`vec3 m=normalize(vec3(.0,.42,-.90));c+=stars(d,.9)*smoothstep(.05,.3,d.y);vec2 p=on(d,m,vec3(0,1,0));float r=length(p);c+=vec3(.5,.72,1.1)*exp(-r*4.2)*.75;c=heap(c,d,m,vec3(.9,1.1,1.5),vec3(.14,.22,.48),.51,3.2,.0,.6);
   c=mix(c,vec3(1.9,2.1,2.5)*(.62+.38*smoothstep(.35,.62,f3(vec3(p*11.,5.)))+.10*f3(vec3(p*44.,1.))),smoothstep(.248,.241,r));c+=zodiac(p,.30,vec3(.55,1.,1.9));`,
  motes:[snow(),sparks([1.2,2,3.2],[2.2,2.4,3],40,.13)]},
 115:{sun:[-.42,.30,-.86],ink:[1.9,1.05,.5],high:'#7a5aa0',side:'#ffb26a',low:'#c8674e',air:[14,.012,.85],expo:.58,bloom:.13,
  floor:{y:-.16,shine:.42,tint:[1,.93,.82]},dof:[18,70,.6],
  sky:`vec3 s=vec3(-.30,.20,-.93);c=mix(c,vec3(1.7,.66,.28),.55*exp(-pow(d.y*3.2,2.)));c+=halo(d,s,vec3(2.2,1.2,.5),50.);c+=fan(d,s,vec3(0,1,0),13.)*vec3(.9,.5,.2)*.5;
   c=heap(c,d,s,vec3(1.9,1.0,.5),vec3(.42,.15,.26),.46,3.,.03,.95);c=heap(c,d,s,vec3(2.3,1.45,.8),vec3(.62,.22,.25),.52,5.4,-.02,.42);c+=disc(d,s,.06)*vec3(7.,4.6,2.2);`,
  move:{clouds:['drift',1.1,.05]},
  motes:[{kind:'leaf',count:60,size:.10,low:[-7,-.2,-11],wide:[14,7,12],wind:[.25,-.35,.1],colors:[[1.6,.35,.08],[1.9,1.0,.2]]},embers([5,1.6,.3],[5,3,.8],150)]},
 116:{sun:[-.38,.55,-.74],ink:[1.8,1.4,.8],high:'#6fa8e4',side:'#ffe2a4',low:'#e0b070',air:[18,.010,.8],expo:.56,bloom:.15,
  floor:{y:-.17,shine:.46,tint:[1,.96,.86]},dof:[22,70,.55],
  sky:`vec3 s=vec3(0.,.34,-.94);c+=halo(d,s,vec3(1.9,1.35,.6),36.);c+=fan(d,s,vec3(0,1,0),15.)*vec3(1.1,.8,.35)*.7;c=heap(c,d,s,vec3(1.9,1.6,1.15),vec3(.78,.55,.48),.49,3.2,.02,.95);`,
  move:{sun:['spin',[0,0,1],.07,[0,4.94,-18.04]],clouds:['drift',1.2,.05]},
  beams:shafts([[-6,11,-16,5,9],[-2,12,-17,2.5,10],[3,12,-17,1,10],[7,11,-16,-2,9]],[1.5,1.15,.6],.15),
  motes:[dusts([4,2.8,1],[4,3.4,1.8],170),sparks([4,3,1.2],[4,3.6,2.4],40,.14)]},
 117:{sun:[-.4,.5,-.7],ink:[1.1,1.1,1.6],high:'#0a0a34',side:'#2c2680',low:'#12103f',air:[20,.010,.8],expo:.78,bloom:.17,
  floor:{y:-.16,shine:.80,wave:.03,tint:[.95,.95,1.15]},dof:[24,80,.45],
  sky:`c+=stars(d,1.);c+=dust(d,vec3(.55,.75,.3),vec3(.07,.07,.34),vec3(.55,.18,.62),.28)*.75;c+=whirl(d,vec3(-.16,.38,-.91),vec3(.35,1,0),.34,.52,vec3(1.9,1.4,1.5),vec3(.12,.21,1.2),vec3(.76,.11,.8))*.85;c+=dust(d,vec3(-.58,.88,.3),vec3(.02,.15,.51),vec3(.09,.68,.95),.12)*.56;c+=vec3(.35,.2,.7)*exp(-pow(d.y*6.,2.))*.25;`,
  move:{whale:['sway',.05,.5,[-3.6,6,-15.5]],isles:['bob',.22,.5],planet1:['bob',.1,.3],clouds:['drift',1.4,.04]},
  motes:[sparks([1.4,2.2,3.8],[3,1.8,3.6],110,.14),dusts([1.4,1.8,3.6],[3,1.6,3],130,.045)]},
 118:{sun:[-.35,.55,-.7],ink:[1.2,1.15,1.4],high:'#080c30',side:'#22307c',low:'#101848',air:[16,.012,.8],expo:.80,bloom:.16,
  floor:{y:-.16,shine:.56,tint:[.95,.95,1.1]},dof:[18,70,.5],
  sky:night('vec3(.55,.5,1.2)')+`c+=whirl(d,vec3(.42,.50,-.76),vec3(.2,1,0),.20,.55,vec3(1.8,1.5,1.2),vec3(.5,.6,1.6),vec3(.9,.5,1.2));c+=vec3(.4,.3,.9)*exp(-pow((d.y-.02)*5.,2.))*.3;`,
  move:{ring1:['spin',[.2,1,.1],.16,[0,6.2,-11.5]],ring2:['spin',[1,.3,.2],-.20,[0,6.2,-11.5]],ring3:['spin',[.3,.4,1],.26,[0,6.2,-11.5]],core:['spin',[0,1,0],.2,[0,6.2,-11.5]],isles:['bob',.2,.5],clouds:['drift',1.2,.05]},
  motes:[sparks([1.4,2.2,3.6],[3.6,2.6,1.4],80,.14),dusts([3.4,2.4,1],[1.4,2,3.4],120,.045)]},
 119:{sun:[-.3,.6,-.6],ink:[1.3,1.1,1.3],high:'#c8b4f4',side:'#ffe0f4',low:'#c0a8e4',air:[16,.012,.6],expo:.50,bloom:.16,
  floor:{y:-.18,reach:.05,shine:.52,tint:[1,.95,1.05]},dof:[15,36,.5],
  sky:`c=mix(c,vec3(1.,.85,1.1),.4);`,
  beams:[[[-7,8.6,-5],[1.2,-.1,-3],.5,1.5,[1.5,.6,1.1],.20],[[7,8.6,-8],[-1.4,-.1,-5.5],.5,1.5,[.6,1,1.6],.20],[[-7,8.8,-11],[1.4,-.1,-8.5],.5,1.6,[1.5,1.1,.5],.18],[[0,8.4,-20],[0,0,-5],1.3,2.4,[1.4,1.1,1.5],.16]],
  motes:[sparks([2.6,1.8,3],[1.8,2.8,3.2],60,.13),dusts([2.8,2.2,2.6],[2,2.4,3],150,.045)]},
 120:{sun:[-.40,.55,-.60],ink:[.8,1.1,1.6],high:'#060c34',side:'#373780',low:'#16356e',air:[16,.012,.85],expo:.74,bloom:.15,
  floor:{y:-.2,reach:.25,shine:.62,tint:[.85,.95,1.1]},dof:[20,75,.55],
  sky:`c+=stars(d,.95)*smoothstep(-.02,.2,d.y);c+=dust(d,vec3(.8,.5,.35),vec3(.07,.12,.36),vec3(.30,.34,.8),.28)*.5;c+=vec3(.02,.20,.18)*exp(-pow((d.y-.16)*5.,2.))*(.3+f3(d*3.));`,
  curtains:[{points:[[-46,8,-52],[-22,11,-60],[-4,9,-50],[14,13,-62],[46,9,-50]],tall:27,c:[.06,1.0,.55],power:2.1},{points:[[-34,16,-66],[-8,20,-58],[12,17,-70],[36,23,-60]],tall:25,c:[.38,.26,1.25],power:1.45}],
  move:{clouds:['drift',1,.05]},
  motes:[snow(260),sparks([1.2,3.2,3.2],[2.4,2.0,3.6],50,.15)]},
 velvet:{sun:[-.4,.5,-.6],ink:[1.5,1.1,.85],high:'#3a2460',side:'#f08a78',low:'#7a3450',air:[22,.01,.5],expo:.86,bloom:.15,
  floor:{y:-.16,shine:.46,tint:[1.05,.94,.88]},dof:[14,40,.45],
  sky:`vec3 s=vec3(.0,.16,-.98);c+=halo(d,s,vec3(1.5,.75,.4),40.);c=heap(c,d,s,vec3(1.6,.85,.65),vec3(.46,.20,.36),.50,3.4,.02,.9);c+=stars(d,.6)*smoothstep(.3,.7,d.y);`,
  motes:[petals([1.4,.25,.4],[1.6,.5,.6],60,.08),dusts([3.4,2.2,.9],[3.2,1.6,1.2],110,.045)]},
 grove:{sun:[-.3,.5,-.8],ink:[1.3,1.5,.8],high:'#1f6a78',side:'#6fc49a',low:'#2f7a6a',air:[12,.020,.85],expo:.66,bloom:.16,
  floor:{y:-.20,reach:.03,shine:.60,wave:.03,tint:[.9,1.05,.95]},dof:[12,34,.7],
  sky:`vec3 s=vec3(0.,.16,-.99);c+=halo(d,s,vec3(1.1,1.2,.45),22.);c+=vec3(.25,.4,.2)*f3(d*vec3(9.,2.,9.))*.6;`,
  beams:shafts([[-6,10,-9,5,5],[-1.5,11,-12,2.5,6],[3,11,-11,-1,5.5],[6.5,10,-9,-3,5]],[1.0,1.4,.7],.15),
  motes:[dusts([2.6,4.6,1],[4,4,1],170,.07),dusts([1.4,4,3],[3,4.6,1.4],60,.05)]},
 beach:{sun:[-.45,.62,-.62],ink:[1.5,1.4,1.2],high:'#1f78e0',side:'#6fc0f6',low:'#6fc0e8',air:[26,.006,.8],expo:.66,bloom:.10,
  floor:{y:-.36,reach:.06,shine:.66,wave:.09,tint:[.9,1.05,1.1]},dof:[26,80,.45],
  sky:`vec3 s=vec3(-.46,.50,-.73);c+=halo(d,s,vec3(1.4,1.25,.9),70.);c=heap(c,d,s,vec3(2.3,2.3,2.3),vec3(1.05,1.25,1.6),.53,3.,.05,.9);c+=disc(d,s,.045)*vec3(8.,7.4,5.6);`,
  move:{boat1:['sway',.035,.8,[-6.5,0,-17]],boat2:['sway',.03,.7,[8.5,0,-23]],clouds:['drift',2,.03]},
  motes:[sparks([3,2.8,2.2],[2.4,3,3.4],30,.10)]},
 bay:{sun:[-.42,.42,-.80],ink:[1.6,1.25,1.1],high:'#3f8ae0',side:'#ffb8b4',low:'#6fc0d8',air:[22,.008,.8],expo:.66,bloom:.13,
  floor:{y:-.26,reach:.06,shine:.68,wave:.06,tint:[.9,1.05,1.05]},dof:[22,75,.5],
  sky:`vec3 s=vec3(.30,.24,-.92);c=mix(c,vec3(1.4,.62,.55),.5*exp(-pow(d.y*3.,2.)));c+=halo(d,s,vec3(1.5,1.0,.7),45.);c=heap(c,d,s,vec3(2.,1.55,1.4),vec3(.68,.68,.92),.50,3.2,.03,.9);c+=disc(d,s,.055)*vec3(6.,4.6,3.2);`,
  move:{clouds:['drift',1.6,.04]},
  motes:[{kind:'snow',count:50,size:.05,low:[-7,-.3,-11],wide:[14,6,11],wind:[.05,.35,0],colors:[[1.2,1.8,1.9],[1.9,1.5,1.7]],solid:false},sparks([2.2,3,3],[3.2,2.4,2.4],50,.12)]},
 moon:{sun:[-.3,.5,-.8],ink:[1.2,1.1,1.5],high:'#0e1048',side:'#4a46a8',low:'#26266e',air:[16,.010,.8],expo:.80,bloom:.15,floor:null,dof:[18,70,.6],
  sky:`vec3 m=normalize(vec3(.30,.36,-.88));c+=stars(d,.95)*smoothstep(.05,.3,d.y);c+=dust(d,vec3(-.6,.7,.3),vec3(.08,.08,.34),vec3(.4,.26,.8),.3)*.5;float r=length(on(d,m,vec3(0,1,0)));c+=vec3(.6,.5,.75)*exp(-r*3.6)*.5;c=heap(c,d,m,vec3(1.1,.95,1.5),vec3(.26,.22,.58),.50,3.2,.0,.55);`,
  move:{swing:['sway',.045,.7,[0,7.4,-7]],clouds:['drift',1.2,.05]},
  motes:[sparks([3.2,2.8,1.6],[2,2,3.6],70,.13),dusts([3.2,2.6,1.4],[1.8,1.8,3.4],120,.05)]},
 neon:{sun:[-.3,.5,-.7],ink:[.9,.9,1.6],high:'#0a0828',side:'#3a2a90',low:'#100c40',air:[18,.012,.8],expo:.86,bloom:.20,
  floor:{y:-.16,shine:.72,wave:.012,tint:[1,1,1.1]},dof:[17,46,.55],
  sky:`c+=stars(d,.5)*smoothstep(.15,.5,d.y);c+=vec3(.85,.16,.75)*exp(-pow((d.y-.02)*5.,2.))*.5;c=heap(c,d,vec3(0,.1,-1),vec3(.6,.25,.85),vec3(.08,.05,.22),.50,3.,.05,.8);`,
  beams:[[[-3,0,-30],[-9,30,-34],.2,2,[.3,1.4,1.6],.28],[[3,0,-30],[10,30,-34],.2,2,[1.6,.4,1.3],.28]],
  move:{car1:['drift',1.0,.7],car2:['drift',1.3,.5]},
  motes:[dusts([.6,3,3.6],[3.6,1,3],120,.045)]},
 lantern:{sun:[-.4,.42,-.8],ink:[1.6,1.0,.75],high:'#201a5c',side:'#c86a78',low:'#6a3668',air:[18,.009,.8],expo:.68,bloom:.16,
  floor:{y:-.23,reach:.2,shine:.60,wave:.04,tint:[1.05,.92,.95]},dof:[18,65,.6],
  sky:`vec3 s=vec3(.1,.04,-1.);c=mix(c,vec3(1.5,.5,.32),.55*exp(-pow((d.y-.01)*6.,2.)));c+=stars(d,.8)*smoothstep(.22,.6,d.y);c=heap(c,d,s,vec3(1.5,.62,.5),vec3(.22,.10,.34),.48,3.1,.03,.9);`,
  move:{lights:['bob',.35,.35]},
  motes:[petals([1.6,.5,.35],[1.8,.9,.7],50,.08),dusts([4.4,2.2,.7],[4.4,3,1.2],140,.055)]}
};
