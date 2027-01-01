import*as t from"./three.module.min.js?v=479ec333a6a6";const ae={value:0},Q=[{sun:[5.6,6.6,3.4],ink:[1.2,1.13,.93],shade:[.2,.25,.42],air:[.42,.45,.6],key:[16770744,2.1],rim:[12577535,1.02],dome:[16775662,14279369,1.34],sea:[353192,891856,5234906,16777215,10216703,16774084],heaven:[2063064,6536694,14218239],cloud:[16777215,10274542],glow:16773304},{sun:[4.6,7.6,3.9],ink:[1.16,1.15,1.05],shade:[.19,.27,.42],air:[.42,.5,.62],key:[16773852,2],rim:[11859199,1.1],dome:[16186879,13625830,1.36],sea:[295846,1228745,10156002,16777215,12909567,16777215],heaven:[4880610,10719732,16765160],cloud:[16774908,12756202],glow:16770034},{sun:[6.6,4.7,2.6],ink:[1.32,1.03,.72],shade:[.27,.19,.42],air:[.5,.4,.58],key:[16761734,2.15],rim:[16752568,1.05],dome:[16771803,14068164,1.24],sea:[4861816,11556479,16759173,16773340,16752746,16765562],heaven:[11025784,16747100,16767370],cloud:[16767408,13195390],glow:16765562},{sun:[4.2,7,4.4],ink:[1.06,1.06,1.28],shade:[.15,.15,.42],air:[.36,.36,.66],key:[14472447,1.85],rim:[8378879,1.35],dome:[15131391,9403094,1.26],sea:[724038,2306458,5213680,12449535,8015830,14214911],heaven:[854072,3482252,8671428],cloud:[10123496,3811980],glow:13218047}],Ie=e=>1+.011*Math.sin(3*e+.8)+.011*Math.sin(5*e+2.1)+.006*Math.sin(11*e),ne=e=>new t.Color(e);let G;function be(){if(G)return G;const e=128,r=new Uint8Array(e*e*4),i=Math.PI*2;let s=77;const l=()=>(s=s*16807%2147483647)/2147483647,A=Array.from({length:14},(C,T)=>{const L=2+T*.75,q=l()*i;return[Math.round(L*Math.cos(q)),Math.round(L*Math.sin(q)),l()*i,1/(1.5+T*.35)]}),M=9,_=Array.from({length:M*M},()=>[l(),l()]),b=[4,8,16,32].map(C=>[C,Float32Array.from({length:C*C},l)]),D=C=>C*C*(3-2*C);for(let C=0;C<e;C++)for(let T=0;T<e;T++){const L=T/e,q=C/e;let j=0,N=0;for(const[p,F,R,P]of A){const V=Math.cos(i*(p*L+F*q)+R)*P/Math.max(1,Math.hypot(p,F));j+=V*p,N+=V*F}let B=9,W=9;const Y=Math.floor(L*M),E=Math.floor(q*M);for(let p=-1;p<2;p++)for(let F=-1;F<2;F++){const[R,P]=_[(E+p+M)%M*M+(Y+F+M)%M],V=Math.hypot(Y+F+R-L*M,E+p+P-q*M);V<B?(W=B,B=V):V<W&&(W=V)}let $=0,S=.5;for(const[p,F]of b){const R=L*p,P=q*p,V=Math.floor(R),I=Math.floor(P),J=D(R-V),ee=D(P-I),X=(re,fe)=>F[fe%p*p+re%p];$+=S*((X(V,I)*(1-J)+X(V+1,I)*J)*(1-ee)+(X(V,I+1)*(1-J)+X(V+1,I+1)*J)*ee),S/=2}r.set([127.5+34*j,127.5+34*N,255*Math.max(0,1-(W-B)*4.2)**2,255*Math.min(1,$/.94)].map(p=>Math.max(0,Math.min(255,p))),(C*e+T)*4)}return G=new t.DataTexture(r,e,e),G.wrapS=G.wrapT=t.RepeatWrapping,G.magFilter=t.LinearFilter,G.minFilter=t.LinearMipmapLinearFilter,G.generateMipmaps=!0,G.needsUpdate=!0,G}function ce(e,r,i,s){const l=new t.MeshBasicMaterial;return l.name=e,l.userData.air=r,l.onBeforeCompile=A=>{Object.assign(A.uniforms,r),A.vertexShader=`varying vec3 vSpot,vEye;
`+A.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vSpot=(modelMatrix*vec4(position,1.)).xyz;vEye=(modelViewMatrix*vec4(position,1.)).xyz;`),A.fragmentShader=`varying vec3 vSpot,vEye;
uniform float breeze;uniform sampler2D waves;
`+s+A.fragmentShader.replace("#include <opaque_fragment>",i+`
 #include <opaque_fragment>`)},l.customProgramCacheKey=()=>"air-"+e,l}const ue=()=>({breeze:ae,waves:{value:be()}}),Me=`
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
 outgoingLight=max(vec3(0.),mix(vec3(dot(ink,vec3(.3,.59,.11))),ink,1.32));`;function Be(e,r,i,s=[]){const{sea:l,sun:A}=Q[e],[M,_,b,D,C,T]=l.map(ne),L=q=>({value:new t.Vector3(...s[q]||[0,99,1])});return ce("sea",{...ue(),deep:{value:M},open:{value:_},shallow:{value:b},foam:{value:D},mirror:{value:C},glint:{value:T},sunWay:{value:new t.Vector3(...A).normalize()},coast:{value:new t.Vector2(r,i)},night:{value:e===3?1:0},clear:{value:e===1?1:0},spotA:L(0),spotB:L(1),spotC:L(2),spotD:L(3)},`
 vec2 at=vSpot.xz;float t=breeze;
 // How far the shore is: the coast of pet-islands.js, or the nearest islet.
 vec2 share=at/coast;float turn=atan(share.x,share.y),edge=1.+.011*sin(3.*turn+.8)+.011*sin(5.*turn+2.1)+.006*sin(11.*turn);
 // Sand runs out between the headlands, see islandModel().
 float cove=.5+.5*sin(2.*turn+.6)*cos(3.*turn-.4),far=(length(share)/edge-1.045-.1*cove)*min(coast.x,coast.y);
 far=min(far,min(min(length(at-spotA.xy)-spotA.z,length(at-spotB.xy)-spotB.z),min(length(at-spotC.xy)-spotC.z,length(at-spotD.xy)-spotD.z)));
`+Me,`uniform vec3 deep,open,shallow,foam,mirror,glint,sunWay,spotA,spotB,spotC,spotD;uniform vec2 coast;uniform float night,clear;
`)}function Ue(){const e=r=>({value:Q.map(({sea:i})=>ne(i[r]))});return ce("map",{...ue(),deeps:e(0),opens:e(1),shallows:e(2),foams:e(3),mirrors:e(4),glints:e(5),spots:{value:Q.map(()=>new t.Vector3(0,0,1))},sunWay:{value:new t.Vector3(...Q[0].sun).normalize()}},`
 vec2 at=vSpot.xz;float t=breeze,far=99.,sum=0.;vec4 near4=vec4(0.);
 vec2 drift=at+1.6*(texture2D(waves,at*.03+vec2(.002,.001)*t).rg-.5);
 for(int i=0;i<4;i++){vec2 off=at-spots[i].xy;float turn=atan(off.x,off.y);far=min(far,length(off)/(1.+.03*sin(3.*turn+float(i))+.02*sin(5.*turn+2.*float(i)))-spots[i].z);
  vec2 soft=drift-spots[i].xy;float w=1./pow(dot(soft,soft)+1.5,2.2);sum+=w;if(i==0)near4.x=w;else if(i==1)near4.y=w;else if(i==2)near4.z=w;else near4.w=w;}
 near4/=sum;float night=near4.w,clear=near4.y;
 vec3 deep=deeps[0]*near4.x+deeps[1]*near4.y+deeps[2]*near4.z+deeps[3]*near4.w,open=opens[0]*near4.x+opens[1]*near4.y+opens[2]*near4.z+opens[3]*near4.w,
  shallow=shallows[0]*near4.x+shallows[1]*near4.y+shallows[2]*near4.z+shallows[3]*near4.w,foam=foams[0]*near4.x+foams[1]*near4.y+foams[2]*near4.z+foams[3]*near4.w,
  mirror=mirrors[0]*near4.x+mirrors[1]*near4.y+mirrors[2]*near4.z+mirrors[3]*near4.w,glint=glints[0]*near4.x+glints[1]*near4.y+glints[2]*near4.z+glints[3]*near4.w;
`+Me+`
 // Low clouds, lit from the upper left, over their own shadow. They thin out over an island.
 vec2 way=at*.05+vec2(.0042,.0014)*t;float body=texture2D(waves,way).a*.64+texture2D(waves,way*2.7+.3).a*.36,lit=texture2D(waves,way+vec2(-.012,-.02)).a*.64+texture2D(waves,(way+vec2(-.012,-.02))*2.7+.3).a*.36;
 vec2 low=way+vec2(-.03,-.055);float shade=texture2D(waves,low).a*.64+texture2D(waves,low*2.7+.3).a*.36,room=smoothstep(-.4,2.2,far);
 outgoingLight*=1.-.34*smoothstep(.55,.72,shade)*(.35+.65*room);
 vec3 puff=mix(mix(vec3(.62,.74,.95),vec3(.42,.3,.72),night),mix(vec3(1.),vec3(.78,.7,1.),night),clamp(.62+(body-lit)*4.5,0.,1.));puff=mix(puff,puff*vec3(1.12,.86,.82),near4.z);
 outgoingLight=mix(outgoingLight,puff*1.08,smoothstep(.57,.74,body)*.9*room);`,`uniform vec3 deeps[4],opens[4],shallows[4],foams[4],mirrors[4],glints[4],spots[4],sunWay;
`)}function je(e){const{heaven:r,cloud:i,glow:s}=Q[e],[l,A,M]=r.map(ne),[_,b]=i.map(ne);return ce("sky",{...ue(),top:{value:l},middle:{value:A},low:{value:M},lit:{value:_},dim:{value:b},glow:{value:ne(s)},hour:{value:e}},`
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
 outgoingLight=ink;`,`uniform vec3 top,middle,low,lit,dim,glow;uniform float hour;
`)}const ke=["land","cliff","stone","tile","leaf","gold","rail","puff","lamp","fall","blade"],le=`
float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float puffs(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}`,pe=`
#ifndef TAPS
#define TAPS 10
#endif
uniform float lit,film;uniform vec3 sunInk,shadeInk,airInk;uniform sampler2D sunMap,skyMap;uniform mat4 sunView,skyView;uniform vec2 sunSpan;
float heightOf(sampler2D map,vec2 at){return dot(texture2D(map,at),vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.));}
vec2 spot(int i,float turn){float r=sqrt((float(i)+.5)/float(TAPS)),a=float(i)*2.39996+turn;return r*vec2(cos(a),sin(a));}
float sunAt(vec3 p,vec3 n){
 // The islet in front lies half outside the picture.
 if(p.z>5.4)return 1.;
 vec3 q=(sunView*vec4(p+n*.035,1.)).xyz*.5+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 // Most points lie fully in the sun or in the shade: four looks around tell.
 float open=0.,turn=hash3(floor(p*140.))*6.283;vec2 far=vec2(cos(turn),sin(turn))*sunSpan.x;
 open=step(q.z-.0022,heightOf(sunMap,q.xy+far))+step(q.z-.0022,heightOf(sunMap,q.xy-far))+step(q.z-.0022,heightOf(sunMap,q.xy+far.yx*vec2(1.,-1.)))+step(q.z-.0022,heightOf(sunMap,q.xy+far.yx*vec2(-1.,1.)));
 if(open<.5||open>3.5)return open*.25;
 for(int i=0;i<TAPS;i++)open+=step(q.z-.0022,heightOf(sunMap,q.xy+spot(i,turn)*sunSpan.x));
 return open/float(TAPS+4);
}
float skyAt(vec3 p,vec3 n){
 if(p.z>5.4)return 1.;
 vec3 q=(skyView*vec4(p+n*.06,1.)).xyz*.5+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 float dark=0.,turn=hash3(floor(p*90.))*6.283;
 for(int i=0;i<TAPS;i++){vec2 o=spot(i,turn);float d=q.z-heightOf(skyMap,q.xy+o*sunSpan.y);dark+=smoothstep(.002,.05,d)*(1.-.45*length(o));}
 return 1.-dark/float(TAPS)*.85;
}`,Ee={land:"float grit=puffs(vAt*26.)*.6+puffs(vAt*61.)*.4;diffuseColor.rgb*=.9+.2*grit;",cliff:`
 vec3 q=vAt*vec3(2.9,3.3,2.9)+1.1*puffs(vAt*1.9);vec3 base=floor(q),own=vec3(0.);float near=9.,next=9.;
 for(int i=0;i<8;i++){float k=float(i);vec3 c=base+vec3(mod(k,2.),mod(floor(k*.5),2.),floor(k*.25))-step(fract(q),vec3(.5));vec3 h=vec3(hash3(c),hash3(c+7.),hash3(c+19.));
  vec3 o=c+h-q;float d=dot(o,o);if(d<near){next=near;near=d;own=h;}else next=min(next,d);}
 float split=smoothstep(.0,.16,next-near),layers=puffs(vec3(vAt.x*1.4,vAt.y*21.,vAt.z*1.4)),grain=puffs(vAt*34.);
 diffuseColor.rgb*=(.82+.3*own.x)*(.74+.26*split)*(.8+.3*layers)*(.92+.16*grain);
 normal=normalize(normal+(viewMatrix*vec4(own-.5,0.)).xyz*.8);bump=.012*split+.006*layers;`,stone:`
 vec2 wall=vMapUv*vec2(4.,9.);float course=floor(wall.y);wall.x+=.5*mod(course,2.);
 vec2 cell=floor(wall),in_=fract(wall);
 float own=hash3(vec3(cell,3.)),fine=1.-smoothstep(.25,.7,max(fwidth(wall.x),fwidth(wall.y)));
 vec2 edge=min(in_,1.-in_)*vec2(.25,.11);float joint=1.-smoothstep(.004,.013,min(edge.x,edge.y));
 float grain=puffs(vAt*vec3(17.,30.,17.));
 diffuseColor.rgb*=mix(1.,(.88+.2*own)*(1.-.34*joint),fine)*(.92+.15*grain);
 bump=(1.-joint)*.012*fine+grain*.006;`,tile:`
 vec2 roof=vMapUv*vec2(8.,10.5);float row=floor(roof.y),down=1.-(roof.y-row);
 float a=fract(roof.x+.5*mod(row,2.))-.5,b=fract(roof.x+.5*mod(row+1.,2.))-.5;
 float tip=.8*sqrt(max(0.,1.-3.4*a*a)),over=step(down,tip),x=mix(b,a,over);
 float own=hash3(vec3(floor(roof.x+.5*mod(row+1.-over,2.)),row+1.-over,7.)),fine=1.-smoothstep(.3,.8,max(fwidth(roof.x),fwidth(roof.y)));
 float shade=mix(smoothstep(-.02,.3,down-tip)*.55+.35,.72+.42*down/max(.3,tip),over);
 diffuseColor.rgb*=mix(1.,shade*(.86+.26*own),fine);bump=mix(0.,.028*over*down-.01*x*x*4.,fine);`,leaf:`
 vec3 q=vAt*vec3(16.,13.,16.)+1.8*puffs(vAt*3.);vec3 base=floor(q),way=vec3(0.);float near=9.,next=9.,own=0.;
 for(int i=0;i<8;i++){float k=float(i);vec3 c=base+vec3(mod(k,2.),mod(floor(k*.5),2.),floor(k*.25))-step(fract(q),vec3(.5));float h=hash3(c);
  vec3 o=c+vec3(h,fract(h*17.),fract(h*41.))-q;float d=dot(o,o);if(d<near){next=near;near=d;way=o;own=h;}else next=min(next,d);}
 float facing=abs(normal.z);
 if(facing<.1+.42*own&&lit>.5)discard;
 float vein=smoothstep(.0,.35,next-near);
 float rib=smoothstep(.0,.1,abs(way.x+way.y*.5));
 diffuseColor.rgb*=(.74+.36*own)*(.84+.18*vein)*(.92+.1*rib)*(1.-.35*clamp(way.y+.2,0.,.6));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.16,.8),smoothstep(.6,1.,own)*vein);
 vec3 lean=vec3(own,fract(own*13.),fract(own*37.))-.5;
 normal=normalize(normal+(viewMatrix*vec4(lean*.85-way*.25,0.)).xyz);`,blade:"diffuseColor.rgb*=.9+.2*puffs(vAt*9.);",gold:"float grit=puffs(vAt*40.);bump=.002*grit;",rail:`
 vec2 r=vMapUv*vec2(1./.105,1.);float x=(fract(r.x)-.5)*2.,h=r.y/.27;
 float belly=.26+.5*exp(-pow((h-.36)*5.,2.))+.3*exp(-pow((h-.98)*9.,2.))+.4*exp(-pow(h*11.,2.));
 if(abs(x)>belly&&fwidth(r.x)<.75)discard;
 float curve=clamp(x/belly,-1.,1.);diffuseColor.rgb*=.62+.5*sqrt(1.-curve*curve);
 normal=normalize(normal+vec3(curve*1.1,0.,0.));`,puff:`
 vec2 off=(-vViewPosition.xy-vHeart.xy)/(vHeart.w*.82);
 float wisp=puffs(vAt*3.1)*.5+puffs(vAt*7.3)*.32+puffs(vAt*17.)*.18,far=dot(off,off)+(.5-wisp)*.62;
 if(far>1.)discard;
 normal=normalize(vec3(off,sqrt(max(.02,1.-min(1.,dot(off,off))))));
 diffuseColor.a*=smoothstep(1.,.42,far);bump=.07*wisp;diffuseColor.rgb*=.95+.09*wisp;`},Oe=`
vec3 carved(vec3 n,float h){
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
 vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);
}`,he=()=>({lit:{value:0},film:{value:0},sunMap:{value:null},skyMap:{value:null},sunView:{value:new t.Matrix4},skyView:{value:new t.Matrix4},sunSpan:{value:new t.Vector2},sunInk:{value:new t.Vector3(1.12,1.12,1.12)},shadeInk:{value:new t.Vector3(.2,.22,.36)},airInk:{value:new t.Vector3(.42,.42,.56)}}),ve=`if(film>.5)outgoingLight=max(vec3(0.),mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,1.3))*1.1;
 #include <opaque_fragment>`,me={leaf:`float gust=.6+.4*sin(breeze*.6+position.x*.5+position.z*.4);
 transformed+=vec3(.026*sin(breeze*1.35+position.x*.9+position.z*1.3)+.009*sin(breeze*4.3+position.y*9.+position.x*7.),.007*sin(breeze*3.7+position.x*11.+position.z*8.),.015*sin(breeze*1.1+position.z*1.7))*gust;`,blade:`float gust=.55+.45*sin(breeze*.9-position.x*.55+position.z*.35),lean=sway*(.62*sin(breeze*1.7-position.x*1.5+position.z*.8)+.25*sin(breeze*4.1+position.x*6.+position.z*5.))*gust;
 transformed+=vec3(lean,-abs(lean)*.25,lean*.35);`},de=(e,r)=>{e.vertexShader=`varying vec3 vAt,vFace;varying vec4 vHeart;
`+(me[r]?`uniform float breeze;
`:"")+(r==="blade"?`attribute float sway;
`:"")+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vAt=(modelMatrix*vec4(position,1.)).xyz;`+(me[r]||"")+"vFace=mat3(modelMatrix)*normal;"+(r==="puff"?"vHeart=vec4((modelViewMatrix*vec4(position-normal*uv.x,1.)).xyz,uv.x);":""))},ze={lamp:" vec3 rim=normalize(vLean);outgoingLight=mix(outgoingLight*outgoingLight*.92,outgoingLight*1.06,smoothstep(.0,.8,rim.z));",fall:` float drop=puffs(vec3(vUv.x*15.,vUv.y*1.5-breeze*1.9,2.))*.55+puffs(vec3(vUv.x*37.,vUv.y*3.2-breeze*3.4,5.))*.45,foam=puffs(vec3(vUv.x*9.,vUv.y*5.-breeze*2.6,9.));
 outgoingLight=mix(outgoingLight*vec3(.62,.82,.94),vec3(1.02),smoothstep(.34,.66,drop+.18*(foam-.5)));`};function We(e){const r=new t.MeshBasicMaterial({vertexColors:!0});return r.name=e,e==="fall"&&(r.defines={USE_UV:""}),r.onBeforeCompile=i=>{e==="fall"&&(i.uniforms.breeze=ae),i.vertexShader=`varying vec3 vLean;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vLean=normalMatrix*normal;`),i.fragmentShader=`varying vec3 vLean;
`+(e==="fall"?`uniform float breeze;
`:"")+i.fragmentShader.replace("void main() {",le+`
void main() {`).replace("#include <opaque_fragment>",ze[e]+`
 #include <opaque_fragment>`)},r.customProgramCacheKey=()=>"island-"+e,r}function Ae(e){if(ze[e])return We(e);const r=["stone","tile","rail","puff"].includes(e),i=new t.MeshLambertMaterial({vertexColors:!0,side:e==="rail"||e==="blade"?t.DoubleSide:t.FrontSide});return i.name=e,i.userData.light=he(),e==="puff"&&(i.transparent=!0,i.depthWrite=!1),r&&(i.defines={USE_UV:""}),i.onBeforeCompile=s=>{Object.assign(s.uniforms,i.userData.light),me[e]&&(s.uniforms.breeze=ae),de(s,e);const l=Ee[e].replaceAll("vMapUv","vUv");s.fragmentShader=`varying vec3 vAt,vFace;varying vec4 vHeart;
`+s.fragmentShader.replace("void main() {",le+pe+Oe+`
void main() {
 float bump=0.;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+l+(e==="leaf"||e==="rail"||e==="blade"?"":`
 normal=carved(normal,bump);`)).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 if(lit>.5){
  vec3 face=normalize(vFace);float open=sunAt(vAt,face),air=skyAt(vAt,face);
  reflectedLight.directDiffuse*=mix(shadeInk,sunInk,open);reflectedLight.indirectDiffuse*=mix(airInk,vec3(1.),air);
 }`).replace("#include <opaque_fragment>",e==="gold"?`
 vec3 mirror=reflect(vec3(0.,0.,-1.),normal);float line=(mirror.y-.3)*3.2,shine=pow(max(0.,dot(mirror,normalize(vec3(.42,.6,.66)))),18.);
 outgoingLight=outgoingLight*vec3(1.,.88,.62)*(.5+.62*exp(-line*line)+.2*smoothstep(.45,1.,mirror.y))+vec3(1.,.86,.5)*(.55*shine);
 `+ve:ve)},i.customProgramCacheKey=()=>"island-"+e,i}function Re(e,r=!1){const i=new t.MeshBasicMaterial({map:e});return i.name="soil",i.userData.light=he(),i.onBeforeCompile=s=>{Object.assign(s.uniforms,i.userData.light),r&&Object.assign(s.uniforms,{breeze:ae,waves:{value:be()}}),de(s),s.fragmentShader=`varying vec3 vAt,vFace;
`+(r?`uniform float breeze;uniform sampler2D waves;
`:"")+s.fragmentShader.replace("void main() {",le+pe+`
void main() {`).replace("#include <opaque_fragment>",`
 float blade=puffs(vec3(vAt.x*30.,1.,vAt.z*13.))*.6+puffs(vec3(vAt.x*71.,4.,vAt.z*29.))*.4;outgoingLight*=.9+.2*blade;`+(r?`
 vec4 swell=texture2D(waves,vAt.xz*.13+vec2(.013,.02)*breeze),chop=texture2D(waves,vAt.zx*.4+vec2(-.03,.024)*breeze);
 vec2 slope=swell.rg+chop.rg-1.;float net=min(texture2D(waves,vAt.xz*.24+vec2(.014,.009)*breeze+slope*.05).b,texture2D(waves,vAt.zx*.2-vec2(.012,.016)*breeze).b+.2);
 outgoingLight=outgoingLight*(.88+.24*swell.a+.4*(slope.x+slope.y))+vec3(.75,1.,.95)*(net*.75+.5*pow(max(0.,.4+slope.x*1.1+slope.y*.9),6.));
 outgoingLight+=vec3(1.)*.55*smoothstep(.62,.74,chop.a)*smoothstep(.1,.35,slope.x);`:"")+`
 if(lit>.5){float open=sunAt(vAt,vec3(0.,1.,0.)),air=skyAt(vAt,vec3(0.,1.,0.));outgoingLight*=mix(shadeInk*1.7+.06,sunInk*vec3(.946,.929,.875),open)*mix(airInk*1.2+.04,vec3(1.),air);}
 `+ve)},i.customProgramCacheKey=()=>r?"island-pool":"island-soil",i}function Ge(e){const r=new t.ShadowMaterial({color:e,opacity:.42});return r.name="catch",r.userData.light=he(),r.onBeforeCompile=i=>{Object.assign(i.uniforms,r.userData.light),de(i),i.vertexShader=i.vertexShader.replace("mat3(modelMatrix)*normal","vec3(0.,1.,0.)"),i.fragmentShader=`varying vec3 vAt,vFace;
`+i.fragmentShader.replace("void main() {",le+pe+`
void main() {`).replace("#include <tonemapping_fragment>",`if(lit>.5)gl_FragColor.a*=sunAt(vAt,vec3(0.,1.,0.));
 #include <tonemapping_fragment>`)},r.customProgramCacheKey=()=>"island-catch",r}const He=[5.2,7.2,3.6],Se=e=>({TAPS:e<2048?6:10});function Ke(e,r,i,s,l=2048,A=0,M){const{sun:_,ink:b,shade:D,air:C}=Q[M]||{sun:He},T=[];for(const S of r)S.traverse(p=>{p.isMesh&&p.material.userData?.light&&T.push(p.material)});if(e.cpu||!T.length)return null;const L=new t.MeshDepthMaterial({depthPacking:t.RGBADepthPacking,side:t.DoubleSide,blending:t.NoBlending}),q=new t.Scene,j=[],N=[];for(const S of r)S&&(j.push([S,S.parent]),q.add(S),S.traverse(p=>{p.isMesh&&p.visible&&(["shade","glow","puff","lamp","fall","soil","catch",""].includes(p.material.name)||p.userData.still===!1)&&(p.visible=!1,N.push(p))}));q.overrideMaterial=L;const B=[e.getRenderTarget(),e.getClearColor(new t.Color),e.getClearAlpha(),e.autoClear,e.clippingPlanes];e.clippingPlanes=[],e.autoClear=!0,e.setClearColor(16777215,1);const W=[],Y=(S,p,F)=>{const R=new t.WebGLRenderTarget(l,l,{minFilter:t.NearestFilter,magFilter:t.NearestFilter,generateMipmaps:!1}),P=new t.OrthographicCamera(-p,p,F,-F,.1,24);return P.position.copy(S).multiplyScalar(12),P.up.set(0,0,-1),P.lookAt(0,0,0),P.updateMatrixWorld(),e.setRenderTarget(R),e.render(q,P),W.push(R),new t.Matrix4().multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse)},E=i*1.32,$=[Y(new t.Vector3(..._).normalize(),E+1.4,s*1.35+1.2),Y(new t.Vector3(0,1,0),E,s*1.45)];e.setRenderTarget(B[0]),e.setClearColor(B[1],B[2]),e.autoClear=B[3],e.clippingPlanes=B[4];for(const[S,p]of j)p?.add(S);for(const S of N)S.visible=!S.userData.blot;q.overrideMaterial=null,L.dispose(),e.isUnity&&e.renderLists.dispose();for(const S of T){const p=S.userData.light;S.defines={...S.defines,...Se(l)},p.lit.value=1,p.film.value=A,p.sunMap.value=W[0].texture,p.skyMap.value=W[1].texture,p.sunView.value.copy($[0]),p.skyView.value.copy($[1]),b&&(p.sunInk.value.set(...b),p.shadeInk.value.set(...D),p.airInk.value.set(...C)),p.sunSpan.value.set(.022/(E+1.4)*2.2,.36/E*.5)}return{dispose(){for(const S of W)S.dispose()}}}const H=Math.PI*2,xe=(e,r,i)=>{const s=Math.min(1,Math.max(0,(i-e)/(r-e)));return s*s*(3-2*s)},ge=new Map,Z=e=>e.isColor?e:ge.get(e)||(ge.set(e,new t.Color(e)),ge.get(e)),Ne=new t.Color;function De(e,r,i,s){const l=Z(e),A=Z(r);return M=>Ne.copy(l).lerp(A,xe(i,s,M.y))}const qe=e=>typeof e=="function"?e:()=>Z(e);function Ye(e=0,r=0,i=0,s=0,l=1,A){const M=new t.Matrix4().makeRotationY(s).scale(new t.Vector3(l,l,l)).setPosition(e,r,i);return A?M.premultiply(A):M}function $e(e,r,i,s=0,l=0,A=0,M){const _=new t.Matrix4().makeRotationFromEuler(new t.Euler(s,l,A)).setPosition(e,r,i);return M?_.premultiply(M):_}function Ce(e){if(ke.includes(e))return Ae(e);const r=e==="glow"?new t.MeshBasicMaterial({vertexColors:!0}):new t.MeshLambertMaterial({vertexColors:!0});return r.name=e,r}function Je(e=1,r=!1,i=!1){const s=[],l=[],A=[],M=[],_=[],b=new t.Vector3,D=new t.Vector3,C=new t.Vector3,T=new t.Vector3,L=new t.Matrix3,q=f=>Math.max(5,Math.round(f*e));function j(f,h,w,y,v,x=!0,g=!1){const c=r&&x,n=s.length/3,o=x&&!r?f:f+1,m=qe(y);for(let a=0;a<=h;a++)for(let u=0;u<o;u++){w(u/f,a/h,b);const d=m(b,u/f,a/h);A.push(d.r,d.g,d.b),v&&b.applyMatrix4(v),s.push(b.x,b.y,b.z),l.push(0,0,0)}const z=(a,u,d)=>{if(g&&([u,d]=[d,u]),C.fromArray(s,u*3).sub(b.fromArray(s,a*3)),T.fromArray(s,d*3).sub(b),D.crossVectors(C,T),!(D.lengthSq()<1e-14)){M.push(a,u,d);for(const k of[a,u,d])l[k*3]+=D.x,l[k*3+1]+=D.y,l[k*3+2]+=D.z}};for(let a=0;a<h;a++)for(let u=0;u<f;u++){const d=n+a*o+u,k=n+a*o+(u+1)%o;z(d,k,k+o),z(d,k+o,d+o)}if(r&&N(n,o,h,x),c)for(let a=0;a<=h;a++)for(let u=0;u<3;u++){const d=(n+a*o)*3+u,k=d+(o-1)*3;l[d]=l[k]=l[d]+l[k]}for(let a=n*3;a<l.length;a+=3){const u=Math.hypot(l[a],l[a+1],l[a+2]);if(u)for(let d=0;d<3;d++)l[a+d]/=u;else l[a+1]=1}}function N(f,h,w,y){const v=n=>s.slice(n*3,n*3+3),x=(n,o)=>Math.hypot(n[0]-o[0],n[1]-o[1],n[2]-o[2]);let g=0;for(let n=0;n<=w;n++){let o=0;for(let m=1;m<h;m++)o+=x(v(f+n*h+m-1),v(f+n*h+m));g=Math.max(g,o)}y&&(g=Math.max(1,Math.round(g*4))/4);let c=0;for(let n=0;n<=w;n++){n&&(c+=x(v(f+n*h),v(f+(n-1)*h)));for(let o=0;o<h;o++)_.push(g*o/(h-1),c)}}function B(f,h,w,y,v,x,g,c,n=12){const o=q(n);if(j(o,Math.max(4,Math.round(o*.62)),(a,u,d)=>{const k=Math.sin(u*Math.PI);d.set(f+y*k*Math.sin(a*H),h-v*Math.cos(u*Math.PI),w+x*k*Math.cos(a*H))},g,c),!i)return;const m=new t.Vector3(f,h,w),z=y*(c?c.getMaxScaleOnAxis():1);c&&m.applyMatrix4(c);for(let a=_.length/2;a<s.length/3;a++)b.fromArray(s,a*3).sub(m).normalize().toArray(l,a*3),_.push(z,0)}function W(f,h,w,y=18,v){j(q(y),f.length-1,(x,g,c)=>{const[n,o]=f[Math.round(g*(f.length-1))],m=v?v(x,g):1;c.set(n*m*Math.sin(x*H),o,n*m*Math.cos(x*H))},h,w)}function Y(f,h,w,y,v=8,x=6){const g=new t.CatmullRomCurve3(f.map(a=>new t.Vector3(...a))),c=new t.Vector3,n=new t.Vector3,o=new t.Vector3,m=new t.Vector3;let z=-1;j(q(v),x,(a,u,d)=>{u!==z&&(z=u,g.getPoint(u,m),g.getTangent(u,o),c.set(-o.z,0,o.x),c.lengthSq()<4e-4&&c.set(1,0,0),c.normalize(),n.crossVectors(o,c).normalize());const k=h(u),[U,O]=Array.isArray(k)?k:[k,k];d.copy(m).addScaledVector(c,-U*Math.sin(a*H)).addScaledVector(n,-O*Math.cos(a*H))},w,y)}function E(f,h,w){const y=s.length/3,v=f.attributes,x=qe(h),g=f.index?.array;w&&L.getNormalMatrix(w);for(let c=0;c<v.position.count;c++){b.fromBufferAttribute(v.position,c),D.fromBufferAttribute(v.normal,c);const n=x(b,0,0);A.push(n.r,n.g,n.b),r&&_.push(Math.abs(D.x)>.7?b.z:b.x,Math.abs(D.y)>.7?b.z:b.y),w&&(b.applyMatrix4(w),D.applyMatrix3(L).normalize()),s.push(b.x,b.y,b.z),l.push(D.x,D.y,D.z)}for(let c=0;c<(g?.length||v.position.count);c++)M.push(y+(g?g[c]:c));f.dispose()}function $(f,h,w,y,v,x,g,c,n=.03){const o=Math.min(n,y*.3,v*.3,x*.45),m=new t.Shape,z=y/2-o,a=v/2-o;m.moveTo(-z,-a),m.lineTo(z,-a),m.lineTo(z,a),m.lineTo(-z,a);const u=new t.ExtrudeGeometry(m,{depth:x-2*o,bevelSize:o,bevelThickness:o,bevelSegments:1});u.translate(f,h,w-x/2+o),E(u,g,c)}const S=(f,h,w,y,v,x,g,c)=>E(new t.BoxGeometry(y,v,x).translate(f,h,w),g,c);function p(f,h,w,y,v,x,g,c){const n=new t.Shape,o=y/2;n.moveTo(-o,0),n.lineTo(o,0),n.lineTo(o,v-o),n.absarc(0,v-o,o,0,Math.PI);const m=new t.ExtrudeGeometry(n,{depth:x,bevelEnabled:e>=.75,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:e<.75?4:q(8)});m.translate(f,h,w),E(m,g,c)}function F(f,h,w,y,v,x,g,c=!1,n=24){j(q(n),v<.032?4:6,(o,m,z)=>{const a=o*H,u=m*H,d=y+v*Math.cos(u);c?z.set(f+d*Math.sin(a),h-v*Math.sin(u),w+d*Math.cos(a)):z.set(f+d*Math.cos(a),h+d*Math.sin(a),w-v*Math.sin(u))},x,g,!0,!c)}function R(f,h,w,y,v,x,g=9,c=.07,n=g*4){const o=Math.max(g*2,q(n)),m=[[0,.05],[.72,-.012],[1,0],[.985,.07],[.7,.36],[.4,.7],[0,1]];j(o,m.length-1,(z,a,u)=>{const[d,k]=m[Math.round(a*(m.length-1))],U=Math.abs(Math.cos(z*Math.PI*g)),O=d>.6?(d-.6)/.4:0,K=(y+(w-y)*d)*(1-c*(1-U)*O);u.set(K*Math.sin(z*H),f+h*k+h*.13*(1-U)*O,K*Math.cos(z*H))},v,x)}function P(f,h,w,y,v=13){let x=1e9,g=-1e9;for(const[,o,,m]of f)x=Math.min(x,o-m*.8),g=Math.max(g,o+m*.8);const c=De(h,w,x,g),n=Z(h);f.forEach(([o,m,z,a],u)=>B(o,m,z,a,i?a:a*.92,a,(d,...k)=>{const U=c(d,...k);let O=1;return f.forEach(([K,ie,te,se],oe)=>{u!==oe&&(O=Math.min(O,Math.hypot(d.x-K,(d.y-ie)/.92,d.z-te)/se-1))}),O<.22&&!i?U.lerp(n,.62*(1-xe(-.02,.22,O))):U},y,v))}const V=new t.Vector3,I=new t.Vector3,J=new t.Vector3,ee=new t.Matrix3;function X(f,h,w,y,v,x,g,c,n,o){const m=s.length/3;V.set(y*.5,v*.5+.55,x*.4+.75).normalize(),I.set(y+.5*Math.sin(c),v*.6-.35,x+.5*Math.cos(c)),I.addScaledVector(V,-I.dot(V)),I.lengthSq()<.01&&I.set(1,0,0),I.normalize(),J.crossVectors(V,I),o&&ee.getNormalMatrix(o),[[-.25,0,0],[.42,.36,.1],[1,0,-.12],[.42,-.36,.1]].forEach(([z,a,u],d)=>{b.set(f,h,w).addScaledVector(I,z*g).addScaledVector(J,a*g).addScaledVector(V,u*g),o&&b.applyMatrix4(o),s.push(b.x,b.y,b.z),D.copy(V),o&&D.applyMatrix3(ee).normalize(),l.push(D.x,D.y,D.z);const k=[.72,1,1.18,.92][d];A.push(Math.min(1,n.r*k),Math.min(1,n.g*k),Math.min(1,n.b*k))}),M.push(m,m+3,m+1,m+1,m+3,m+2)}const re=new t.Color;function fe(f,h,w,y){let v=1e9,x=-1e9;for(const[,n,,o]of f)v=Math.min(v,n-o*.8),x=Math.max(x,n+o*.8);const g=Z(h),c=Z(w);f.forEach(([n,o,m,z],a)=>{const u=Math.min(84,Math.max(9,Math.round(25*(z/.33)**1.7))),d=Math.max(.05,Math.min(.17,.082+.115*z));for(let k=0;k<u;k++){const U=1-1.55*(k+.5)/u,O=Math.sqrt(1-U*U),K=k*2.39996+a,ie=O*Math.sin(K),te=O*Math.cos(K);if(te<-.55&&U<.5)continue;const se=n+ie*z*.97,oe=o+U*z*.9,we=m+te*z*.97;if(f.some(([Le,_e,Te,Pe],Fe)=>Fe!==a&&Math.hypot(se-Le,(oe-_e)/.92,we-Te)<Pe*.93))continue;const ye=(k*.618+a*.37)%1;re.copy(g).lerp(c,Math.min(1,.12+.8*xe(v,x,oe)+.34*ye)),X(se,oe,we,ie,U,te,d*(.75+.5*ye),K*3,re,y)}})}function Ve(f,h=!1){if(!M.length)return null;const w=new t.BufferGeometry;for(const[v,x]of[["position",s],["normal",l],["color",A]])w.setAttribute(v,new t.Float32BufferAttribute(x,3));_.length&&w.setAttribute("uv",new t.Float32BufferAttribute(_,2)),w.setIndex(s.length>196605?new t.Uint32BufferAttribute(M,1):new t.Uint16BufferAttribute(M,1));const y=new t.Mesh(w,Ce(h===!0?"glow":h||"clay"));return f.add(y),y}return{surface:j,ball:B,lathe:W,tube:Y,solid:E,plank:$,box:S,arch:p,hoop:F,skirt:R,crown:P,foliage:fe,mesh:Ve}}export{Ce as a,Ge as b,Je as c,je as d,Be as e,ae as f,De as g,Ke as h,ke as i,Ae as j,Se as k,Ue as l,Q as m,Ye as p,Re as s,$e as t,Ie as w};
