import * as T from './three.module.min.js?v=a2fccc68a4e3';

// The hour of the day of each pet island, and the sea, the sky and the wind that belong
// to it. The sea and the sky are drawn in the fragment shader from one small picture of
// waves, so they move without a new shape or a new picture. Phones on the lowest picture
// level and devices without a graphics chip keep the painted sea of pet-islands.js.

// Seconds. Everything that the wind or the tide moves reads this one clock.
export const breeze={value:0};

// sun: where it stands. ink: its light on the ground. shade, air: what is left of the
// light in a shadow and in a corner. key, rim, sky, earth: the lamps that light the pets.
// sea: deep, open, shallow, foam, what the water mirrors, and the glitter.
// heaven: the sky of rank 5 from top to bottom, cloud, its shaded side, and the glow.
export const moods=[
 {sun:[5.6,6.6,3.4],ink:[1.2,1.13,.93],shade:[.2,.25,.42],air:[.42,.45,.6],key:[0xffe6b8,2.1],rim:[0xbfeaff,1.02],dome:[0xfff9ee,0xd9e2c9,1.34],
  sea:[0x0563a8,0x0d9bd0,0x4fe0da,0xffffff,0x9be4ff,0xfff3c4],heaven:[0x1f7ad8,0x63bdf6,0xd8f3ff],cloud:[0xffffff,0x9cc6ee],glow:0xfff0b8},
 {sun:[4.6,7.6,3.9],ink:[1.16,1.15,1.05],shade:[.19,.27,.42],air:[.42,.5,.62],key:[0xfff2dc,2],rim:[0xb4f4ff,1.1],dome:[0xf6fdff,0xcfe9e6,1.36],
  sea:[0x0483a6,0x12bfc9,0x9af7e2,0xffffff,0xc4fbff,0xffffff],heaven:[0x4a78e2,0xa391f4,0xffd0e8],cloud:[0xfff6fc,0xc2a4ea],glow:0xffe3f2},
 {sun:[6.6,4.7,2.6],ink:[1.32,1.03,.72],shade:[.27,.19,.42],air:[.5,.4,.58],key:[0xffc386,2.15],rim:[0xff9fb8,1.05],dome:[0xffeadb,0xd6a9c4,1.24],
  sea:[0x4a2f78,0xb0567f,0xffb985,0xfff0dc,0xffa06a,0xffd27a],heaven:[0xa83d78,0xff8a5c,0xffd98a],cloud:[0xffd9b0,0xc9587e],glow:0xffd27a},
 {sun:[4.2,7,4.4],ink:[1.06,1.06,1.28],shade:[.15,.15,.42],air:[.36,.36,.66],key:[0xdcd4ff,1.85],rim:[0x7fd9ff,1.35],dome:[0xe6e2ff,0x8f7ad6,1.26],
  sea:[0x0b0c46,0x23319a,0x4f8df0,0xbdf6ff,0x7a4fd6,0xd8e6ff],heaven:[0x0d0838,0x35228c,0x8450c4],cloud:[0x9a78e8,0x3a2a8c],glow:0xc9b0ff}
];
// How far the coast is from a plain oval at an angle. seaLook() counts it out again.
export const wobble=a=>1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1)+.006*Math.sin(11*a);
const colour=hex=>new T.Color(hex);

// 128 dots that repeat: the slope of the waves in red and green, the net of light on the
// floor of shallow water in blue, and soft puffs for foam and cloud in alpha.
let pattern;
export function waves(){
 if(pattern)return pattern;
 const n=128,data=new Uint8Array(n*n*4),tau=Math.PI*2;
 let seed=77;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const ripples=Array.from({length:14},(_,i)=>{const k=2+i*.75,a=rand()*tau;return [Math.round(k*Math.cos(a)),Math.round(k*Math.sin(a)),rand()*tau,1/(1.5+i*.35)]});
 const cells=9,spots=Array.from({length:cells*cells},()=>[rand(),rand()]);
 const grids=[4,8,16,32].map(k=>[k,Float32Array.from({length:k*k},rand)]),ease=t=>t*t*(3-2*t);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n;let dx=0,dy=0;
  for(const [a,b,phase,size] of ripples){const c=Math.cos(tau*(a*u+b*v)+phase)*size/Math.max(1,Math.hypot(a,b));dx+=c*a;dy+=c*b}
  let near=9,next=9;const cx=Math.floor(u*cells),cy=Math.floor(v*cells);
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
   const [a,b]=spots[(cy+j+cells)%cells*cells+(cx+i+cells)%cells],d=Math.hypot(cx+i+a-u*cells,cy+j+b-v*cells);
   if(d<near){next=near;near=d}else if(d<next)next=d
  }
  let puff=0,part=.5;
  for(const [k,list] of grids){
   const a=u*k,b=v*k,i=Math.floor(a),j=Math.floor(b),s=ease(a-i),t=ease(b-j),at=(p,q)=>list[q%k*k+p%k];
   puff+=part*((at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t);part/=2
  }
  data.set([127.5+34*dx,127.5+34*dy,255*Math.max(0,1-(next-near)*4.2)**2,255*Math.min(1,puff/.94)].map(q=>Math.max(0,Math.min(255,q))),(y*n+x)*4)
 }
 pattern=new T.DataTexture(data,n,n);pattern.wrapS=pattern.wrapT=T.RepeatWrapping;pattern.magFilter=T.LinearFilter;pattern.minFilter=T.LinearMipmapLinearFilter;pattern.generateMipmaps=true;pattern.needsUpdate=true;
 return pattern
}

// Both looks start as a plain picture material, so tone, colour space and the picture of
// the ground that phones keep behind the pets treat them like everything else.
function look(name,uniforms,code,head){
 const m=new T.MeshBasicMaterial();
 m.name=name;m.userData.air=uniforms;
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='varying vec3 vSpot,vEye;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSpot=(modelMatrix*vec4(position,1.)).xyz;vEye=(modelViewMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='varying vec3 vSpot,vEye;\nuniform float breeze;uniform sampler2D waves;\n'+head+shader.fragmentShader.replace('#include <opaque_fragment>',code+'\n #include <opaque_fragment>')
 };
 m.customProgramCacheKey=()=>'air-'+name;
 return m
}
const common=()=>({breeze,waves:{value:waves()}});

// Water at `at`, `far` steps of the world away from the nearest shore.
const water=`
 vec4 swell=texture2D(waves,at*.075+vec2(.011,.017)*t),chop=texture2D(waves,at.yx*.19+vec2(-.024,.019)*t),fine=texture2D(waves,at*.47+vec2(.05,-.041)*t);
 vec2 slope=(swell.rg-.5)*.9+(chop.rg-.5)*.8+(fine.rg-.5)*.45;
 float lap=.12*sin(t*.85+swell.a*7.)+.3*(chop.a-.5),near=far+lap*.6;
 vec3 up=normalize(vec3(-slope.x,1.55,-slope.y)),eye=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
 // Shelves of depth, bent by the swell.
 float bed=far+(swell.a-.5)*1.5+slope.x*.35;
 vec3 ink=mix(shallow,open,smoothstep(-.1,1.5,bed));ink=mix(ink,deep,smoothstep(1.2,6.8,bed)*.92);
 ink*=.86+.28*swell.a+.34*(slope.x+slope.y)*(1.-.5*night);
 // Sunlight in a net over the sand.
 float net=min(texture2D(waves,at*.17+vec2(.011,.007)*t+slope*.05).b,texture2D(waves,at.yx*.15-vec2(.009,.012)*t).b+.25);
 ink+=mix(shallow,vec3(1.),.35)*net*(.62+.3*clear)*smoothstep(mix(1.5,3.2,clear),.1,far+.8*(swell.a-.5));
 // The sky on every slope that turns to it, then the glitter under the sun.
 float skim=pow(1.-max(0.,dot(up,eye)),2.5);
 ink=mix(ink,mirror,clamp(skim*1.1,0.,.46)*smoothstep(.1,2.2,far));
 vec3 bounce=reflect(-eye,up);float shine=max(0.,dot(bounce,normalize(sunWay+vec3(0.,0.,-.55)))),flash=smoothstep(.62,.8,fine.a*.55+chop.a*.45+.1*slope.y);
 ink+=glint*(.2*pow(shine,7.)+2.6*pow(shine,38.)*(.25+flash))*smoothstep(-.05,.7,far);
 // White tops far out, broken lines of foam that run up the sand.
 float crest=smoothstep(.6,.78,chop.a)*smoothstep(.66,.8,fine.a+.28*(swell.r-.5))*smoothstep(1.1,3.,far);
 float run=(near+1.1*(swell.a-.5))*1.5+t*.16,row=fract(run),wide=smoothstep(1.9,.15,far)*step(0.,far);
 float line=smoothstep(.55,.84,row)*smoothstep(1.,.84,row)*smoothstep(.42,.7,chop.a+.16*wide)*wide*smoothstep(.3,.62,fine.a+.12);
 float hem=smoothstep(.2,.04,near+.12*(fine.a-.5))*(.7+.5*fine.a)+.5*smoothstep(.09,.0,abs(near-.34-.2*(chop.a-.5)))*smoothstep(.44,.62,fine.a);
 float white=clamp(hem+line*.75+crest*.5,0.,1.);
 ink=mix(ink,foam,white*mix(.92,.6,night));
 // Shadows of clouds drift over the open water.
 float veil=smoothstep(.5,.7,texture2D(waves,at*.034+vec2(.006,.004)*t).a);ink*=1.-.2*veil*(1.-night)*smoothstep(.4,2.,far);
 if(night>.02){
  // The night sea carries the colours of the nebula and the stars.
  float dust=texture2D(waves,at*.052+vec2(.004,-.003)*t+slope*.02).a,band=texture2D(waves,at*.041-vec2(.003,.005)*t+.4).a;
  ink+=night*vec3(.42,.07,.5)*smoothstep(.5,.8,dust)*.42+night*vec3(.02,.28,.5)*smoothstep(.52,.82,band)*.4;
  vec2 cell=at*3.1+slope*.4,own=floor(cell);float dice=fract(sin(dot(own,vec2(12.99,78.23)))*43758.5);
  float star=smoothstep(.2,.0,length(fract(cell)-.5-.28*(vec2(dice,fract(dice*17.))-.5)))*step(.86,dice);
  ink+=night*mix(vec3(1.),vec3(.6,.85,1.),fract(dice*7.))*star*(.55+.45*sin(t*(1.+dice*2.)+dice*40.))*smoothstep(1.,3.,far);
  ink+=night*vec3(.02,.4,.6)*.5*smoothstep(1.1,.0,abs(near-.1));
 }
 outgoingLight=max(vec3(0.),mix(vec3(dot(ink,vec3(.3,.59,.11))),ink,1.32));`;

// `rx`, `rz`: the radii of the island. `spots`: up to four round islets as [x, z, radius].
export function seaLook(index,rx,rz,spots=[]){
 const {sea,sun}=moods[index],[deep,open,shallow,foam,mirror,glint]=sea.map(colour),spot=i=>({value:new T.Vector3(...spots[i]||[0,99,1])});
 return look('sea',{...common(),deep:{value:deep},open:{value:open},shallow:{value:shallow},foam:{value:foam},mirror:{value:mirror},glint:{value:glint},
  sunWay:{value:new T.Vector3(...sun).normalize()},coast:{value:new T.Vector2(rx,rz)},night:{value:index===3?1:0},clear:{value:index===1?1:0},spotA:spot(0),spotB:spot(1),spotC:spot(2),spotD:spot(3)},`
 vec2 at=vSpot.xz;float t=breeze;
 // How far the shore is: the coast of pet-islands.js, or the nearest islet.
 vec2 share=at/coast;float turn=atan(share.x,share.y),edge=1.+.011*sin(3.*turn+.8)+.011*sin(5.*turn+2.1)+.006*sin(11.*turn);
 // Sand runs out between the headlands, see islandModel().
 float cove=.5+.5*sin(2.*turn+.6)*cos(3.*turn-.4),far=(length(share)/edge-1.045-.1*cove)*min(coast.x,coast.y);
 far=min(far,min(min(length(at-spotA.xy)-spotA.z,length(at-spotB.xy)-spotB.z),min(length(at-spotC.xy)-spotC.z,length(at-spotD.xy)-spotD.z)));
`+water,
 'uniform vec3 deep,open,shallow,foam,mirror,glint,sunWay,spotA,spotB,spotC,spotD;uniform vec2 coast;uniform float night,clear;\n')
}

// The sea under the map. The colours of the four islands flow into each other.
export function mapLook(){
 const all=k=>({value:moods.map(({sea})=>colour(sea[k]))});
 return look('map',{...common(),deeps:all(0),opens:all(1),shallows:all(2),foams:all(3),mirrors:all(4),glints:all(5),spots:{value:moods.map(()=>new T.Vector3(0,0,1))},sunWay:{value:new T.Vector3(...moods[0].sun).normalize()}},`
 vec2 at=vSpot.xz;float t=breeze,far=99.,sum=0.;vec4 near4=vec4(0.);
 vec2 drift=at+1.6*(texture2D(waves,at*.03+vec2(.002,.001)*t).rg-.5);
 for(int i=0;i<4;i++){vec2 off=at-spots[i].xy;float turn=atan(off.x,off.y);far=min(far,length(off)/(1.+.03*sin(3.*turn+float(i))+.02*sin(5.*turn+2.*float(i)))-spots[i].z);
  vec2 soft=drift-spots[i].xy;float w=1./pow(dot(soft,soft)+1.5,2.2);sum+=w;if(i==0)near4.x=w;else if(i==1)near4.y=w;else if(i==2)near4.z=w;else near4.w=w;}
 near4/=sum;float night=near4.w,clear=near4.y;
 vec3 deep=deeps[0]*near4.x+deeps[1]*near4.y+deeps[2]*near4.z+deeps[3]*near4.w,open=opens[0]*near4.x+opens[1]*near4.y+opens[2]*near4.z+opens[3]*near4.w,
  shallow=shallows[0]*near4.x+shallows[1]*near4.y+shallows[2]*near4.z+shallows[3]*near4.w,foam=foams[0]*near4.x+foams[1]*near4.y+foams[2]*near4.z+foams[3]*near4.w,
  mirror=mirrors[0]*near4.x+mirrors[1]*near4.y+mirrors[2]*near4.z+mirrors[3]*near4.w,glint=glints[0]*near4.x+glints[1]*near4.y+glints[2]*near4.z+glints[3]*near4.w;
`+water+`
 // Low clouds, lit from the upper left, over their own shadow. They thin out over an island.
 vec2 way=at*.05+vec2(.0042,.0014)*t;float body=texture2D(waves,way).a*.64+texture2D(waves,way*2.7+.3).a*.36,lit=texture2D(waves,way+vec2(-.012,-.02)).a*.64+texture2D(waves,(way+vec2(-.012,-.02))*2.7+.3).a*.36;
 vec2 low=way+vec2(-.03,-.055);float shade=texture2D(waves,low).a*.64+texture2D(waves,low*2.7+.3).a*.36,room=smoothstep(-.4,2.2,far);
 outgoingLight*=1.-.34*smoothstep(.55,.72,shade)*(.35+.65*room);
 vec3 puff=mix(mix(vec3(.62,.74,.95),vec3(.42,.3,.72),night),mix(vec3(1.),vec3(.78,.7,1.),night),clamp(.62+(body-lit)*4.5,0.,1.));puff=mix(puff,puff*vec3(1.12,.86,.82),near4.z);
 outgoingLight=mix(outgoingLight,puff*1.08,smoothstep(.57,.74,body)*.9*room);`,
 'uniform vec3 deeps[4],opens[4],shallows[4],foams[4],mirrors[4],glints[4],spots[4],sunWay;\n')
}

// The sky around an island of rank 5. It hangs behind the glass and not in the world: a
// place is measured from the middle of the view, so it stays when the player drags.
export function skyLook(index){
 const {heaven,cloud,glow}=moods[index],[top,middle,low]=heaven.map(colour),[lit,dim]=cloud.map(colour);
 return look('sky',{...common(),top:{value:top},middle:{value:middle},low:{value:low},lit:{value:lit},dim:{value:dim},glow:{value:colour(glow)},hour:{value:index}},`
 vec2 at=vEye.xy;float t=breeze,high=at.y;
 vec3 ink=mix(low,middle,smoothstep(-5.8,-.4,high));ink=mix(ink,top,smoothstep(-.6,5.2,high));
 float evening=step(1.5,hour)*step(hour,2.5),dark=step(2.5,hour);
 // The sun or the moon stands in the upper part, with rays that slowly turn.
 vec2 lamp=at-(dark>.5?vec2(-2.5,6.4):evening>.5?vec2(2.,6.2):vec2(3.4,8.8));float reach=length(lamp),ray=atan(lamp.y,lamp.x);
 float rays=.5+.5*sin(ray*9.+t*.05+2.*sin(ray*4.-t*.04));rays*=smoothstep(.3,2.5,reach);
 ink+=glow*(.5*exp(-reach*.62)+.2*rays*exp(-reach*.2))*mix(1.,.3,dark);
 // A low golden sun, or a thin moon.
 float disc=smoothstep(.72,.66,reach)*evening,moon=smoothstep(.6,.56,reach)*smoothstep(.5,.6,length(lamp-vec2(.24,.14)))*dark;
 ink=mix(ink,mix(vec3(1.9,.95,.3),vec3(1.9,1.35,.7),clamp(.5+lamp.y,0.,1.)),disc);ink=mix(ink,vec3(1.5,1.42,1.7),moon);
 if(dark>.5){
  // A band of star dust with two colours of nebula.
  vec2 lean=vec2(at.x*.86+at.y*.5,at.y*.86-at.x*.5);
  float gas=texture2D(waves,lean*.045+vec2(.0016,.0008)*t).a,dust=texture2D(waves,lean*.11-vec2(.001,.002)*t).a,band=exp(-pow((lean.y-2.6+1.6*(gas-.5))*.42,2.));
  ink+=vec3(.75,.12,.62)*smoothstep(.34,.86,gas*.6+dust*.4)*(.22+band)*.85+vec3(.05,.42,.85)*smoothstep(.44,.9,1.-gas*.7-dust*.2)*(.15+band)*.9;
  for(int i=0;i<2;i++){
   float size=i==0?4.6:2.1;vec2 cell=at*size,own=floor(cell);float dice=fract(sin(dot(own,vec2(12.99,78.23))+float(i))*43758.5);
   vec2 q=fract(cell)-.5-.5*(vec2(dice,fract(dice*31.))-.5);float d=length(q),cross_=max(0.,1.-abs(q.x)*24.)*max(0.,1.-abs(q.y)*4.)+max(0.,1.-abs(q.y)*24.)*max(0.,1.-abs(q.x)*4.);
   ink+=mix(vec3(1.,.9,.7),vec3(.7,.9,1.),fract(dice*9.))*step(i==0?.62:.84,dice)*(smoothstep(.13,.0,d)+(i==0?0.:.7)*cross_)*(.55+.45*sin(t*(.8+dice*2.)+dice*60.));
  }
 }
 // Three banks of cloud, each nearer, larger and faster, lit from the lamp.
 for(int i=0;i<3;i++){
  float k=float(i),size=.085-.021*k;vec2 way=vec2(at.x*size+t*(.0022+.0016*k)+k*.37,at.y*size*2.1+k*.23);
  float body=texture2D(waves,way).a*.68+texture2D(waves,way*3.1+.2).a*.32,above=texture2D(waves,way+vec2(.018,.035)).a*.68+texture2D(waves,(way+vec2(.018,.035))*3.1+.2).a*.32;
  float bank=smoothstep(3.6-2.2*k,-3.4-1.2*k,high),cover=smoothstep(.62-.2*bank,.86-.24*bank,body)*(.35+.65*bank);
  vec3 puff=mix(dim,lit,clamp(.62+(body-above)*3.4,0.,1.));
  ink=mix(ink,mix(puff,low,.28-.12*k),cover*mix(.9,.62,dark));
 }
 outgoingLight=ink;`,
 'uniform vec3 top,middle,low,lit,dim,glow;uniform float hour;\n')
}
