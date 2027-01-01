// The deep sky of Tổ Ấm, painted once with far more work than a phone could do while
// somebody plays: a ray walks through real clouds of gas, lit from inside by young stars
// and shaded by the dust in front of them. nest-cosmos.js only copies the picture.
//   nebula(gl, how, face|view)  paints one square; scripts/nest-space.mjs cosmos saves all.
export const faces=[[0,0,-1,0,-1,0,1,0,0],[0,0,1,0,-1,0,-1,0,0],[1,0,0,0,0,1,0,1,0],[1,0,0,0,0,-1,0,-1,0],[1,0,0,0,-1,0,0,0,1],[-1,0,0,0,-1,0,0,0,-1]];
const toward=(turn,up)=>[Math.sin(turn)*Math.cos(up),Math.sin(up),Math.cos(turn)*Math.cos(up)];
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// The river of stars lies as the stars of nest-cosmos.js do.
const axis=toward(.62+Math.PI+.5,.87),heart=(h=>norm(h.map((x,i)=>x-axis[i]*dot(h,axis))))(toward(.62+Math.PI-.55,-.62));
// Young stars inside the gas: where, how far, colour, how strong.
const nests=[
 [toward(3.30,-.34),2.1,[.34,.72,1.],1.15],[toward(4.35,-.10),2.5,[1.,.46,.70],1.],[toward(2.62,-.62),2.4,[1.,.66,.36],.95],
 [toward(5.45,-.42),2.2,[.30,.86,.96],1.05],[toward(.55,-.34),2.3,[.72,.48,1.],1.15],[toward(1.62,-.16),2.4,[1.,.52,.50],.9],
 [toward(3.80,.62),2.6,[.42,.58,1.],.85],[toward(1.1,.55),2.6,[.86,.44,.92],.7],[toward(4.9,-.95),2.6,[.46,.66,1.],.8]];
const galaxies=[[toward(4.0,.26),.075,.40,.7,[.74,.80,1]],[toward(5.95,.12),.11,.34,2.2,[1,.82,.66]],[toward(2.05,.34),.10,.46,1.1,[.86,.78,1]],[toward(2.95,.36),.05,.36,-.5,[.8,.9,1]],[toward(.1,.42),.07,.6,.2,[1,.84,.8]]];
const list=(a,f)=>'vec3['+a.length+']('+a.map(q=>'vec3('+f(q).map(x=>x.toFixed(4)).join()+')').join()+')',nums=(a,f)=>'float['+a.length+']('+a.map(q=>f(q).toFixed(4)).join()+')';
export const shader=`#version 300 es
// A margin of 16 dots around each side keeps the packed picture from bleeding over its edge.
precision highp float;precision highp int;in vec2 vAt;out vec4 ink;uniform mat3 uFace;
const vec3 AXIS=vec3(${axis}),HEART=vec3(${heart});
const vec3 NAT[${nests.length}]=${list(nests,q=>q[0].map(x=>x*q[1]))};const vec3 NC[${nests.length}]=${list(nests,q=>q[2].map(x=>x*q[3]))};
const vec3 GAT[5]=${list(galaxies,q=>q[0])};const vec3 GF[5]=${list(galaxies,q=>q.slice(1,4))};const vec3 GC[5]=${list(galaxies,q=>q[4])};
uint mixed(uvec3 q){q*=uvec3(1597334673u,3812015801u,2798796415u);uint n=(q.x^q.y^q.z)*1597334673u;n^=n>>15;return n*2246822519u;}
float hash(vec3 p){return float(mixed(uvec3(ivec3(p)+4096))>>8)/16777216.;}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 TILT=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*noise(p);p=TILT*p*2.03+vec3(17.1,9.2,5.7);a*=.5;}return s;}
float ridge(vec3 p,int n){float a=.5,s=0.,w=1.;for(int i=0;i<n;i++){float r=1.-abs(2.*noise(p)-1.);r*=r*w;w=clamp(r*1.7,0.,1.);s+=a*r;p=TILT*p*2.07+vec3(7.1,19.2,3.7);a*=.52;}return s;}
// How thick the gas is at a place, and in y how much of it is dark dust.
vec2 gas(vec3 at,int n){
 vec3 p=at*1.75;
 vec3 w=vec3(noise(p*.9+3.),noise(p*.9+41.),noise(p*.9+83.))-.5,q=p+w*1.15;
 float large=fbm(q*.95+11.,3),body=fbm(q*3.1+w*1.3+30.,n),silk=ridge(q*2.5+w*1.7+60.,n),curl=ridge(q*6.5+w*2.6+body*2.2+90.,max(2,n-1));
 vec3 d=normalize(at);float lat=dot(d,AXIS)+.12*(large-.5),band=exp(-lat*lat*7.);
 // Empty space stays between the clouds, and above the homes.
 float room=smoothstep(.485,.655,large+.11*band-.10*smoothstep(-.05,.55,d.y));
 float thick=room*max(0.,body*1.35+silk*.74+curl*.34*silk-.72)*1.25;
 float pillar=smoothstep(.46,.70,fbm(q*vec3(4.4,2.7,4.4)+120.,n))*room;
 return vec2(thick,pillar*thick*3.1+thick*.22);
}
float star(vec3 d,float cells,float rare,out vec3 tint){
 vec3 a=abs(d);float m=max(a.x,max(a.y,a.z));vec3 p=d/m*cells,c=floor(p);float best=0.;tint=vec3(1.);
 for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 q=c+vec3(x,y,z);float h=hash(q+77.);if(h<rare)continue;
  vec3 at=q+.5+.7*(vec3(hash(q+5.),hash(q+9.),hash(q+15.))-.5);float l=length(cross(normalize(at),d))*cells,b=pow((h-rare)/(1.-rare),6.);
  float k=exp(-l*l*52.)*(.16+1.5*b)+b*.05*exp(-l*4.);if(k>best){best=k;float t=hash(q+31.);tint=t<.5?mix(vec3(.62,.76,1.),vec3(1.),t*2.):mix(vec3(1.),vec3(1.,.78,.56),t*2.-1.);}}
 return best;}
vec3 sky(vec3 d){
 float lat=dot(d,AXIS),away=1.-dot(d,HEART),mist=fbm(d*3.2+31.,6),fine=fbm(d*9.+77.,6);
 vec3 c=mix(vec3(.012,.018,.066),vec3(.046,.026,.120),smoothstep(.34,.66,mist));
 float bend=lat+.10*(mist-.5),band=exp(-bend*bend*26.),core=exp(-bend*bend*20.-away*away*2.4);
 float lane=smoothstep(.40,.60,fbm(d*5.4+vec3(140.),6))*exp(-bend*bend*110.);
 c+=(band*(.05+1.3*pow(mist*(.5+fine),3.))*vec3(.34,.50,1.)+core*(.10+1.5*fine*fine)*vec3(1.,.70,.50))*(1.-.86*lane);
 // Only the dust of far stars: the sharp ones are points of light in nest-cosmos.js.
 vec3 t3;float s3=star(d,330.,1.-.55*band-.02,t3);c+=s3*t3*.34;
 for(int i=0;i<5;i++){vec3 n=GAT[i];if(dot(d,n)<.8)continue;vec3 s=normalize(cross(n,vec3(.31,.9,.2))),t=cross(n,s);vec2 q=vec2(dot(d,s),dot(d,t))/GF[i].x;float a=GF[i].z,ca=cos(a),sa=sin(a);q=mat2(ca,-sa,sa,ca)*q;q.y/=GF[i].y;float r=length(q);if(r>1.7)continue;
  float arm=pow(.5+.5*cos(2.*(atan(q.y,q.x)-3.1*log(r+.06))),1.6),k=fbm(vec3(q*6.,float(i)),5);c+=(1.-smoothstep(1.,1.7,r))*(exp(-r*3.1)*(.16+1.5*arm*k)*GC[i]+exp(-r*r*50.)*vec3(1.,.90,.74)+exp(-r*2.4)*.05*GC[i]);}
 return c;}
void main(){
 vec3 d=normalize(uFace*vec3(vAt*1.0322581,1.));vec3 c=vec3(0.);float through=1.,jump=hash(vec3(gl_FragCoord.xy,3.));
 const int STEPS=110;float near=1.15,far=4.2,len=(far-near)/float(STEPS);
 for(int i=0;i<STEPS;i++){
  float t=near+(float(i)+jump)*len;vec3 p=d*t;vec2 g=gas(p,6);if(g.x<.004)continue;
  vec3 lit=vec3(.030,.036,.105);
  for(int j=0;j<${nests.length};j++){vec3 to=NAT[j]-p;float l=length(to);if(l>2.5)continue;vec3 w=to/l;
   float shade=gas(p+w*min(l*.5,.10),4).y+gas(p+w*min(l*.7,.26),3).y*1.6;
   lit+=NC[j]*exp(-shade*3.4)*(.17/(.045+l*l))*smoothstep(2.5,1.4,l);}
  // Gas glows in its own colours: teal where it is thin, rose and gold where it is dense.
  float hue=noise(p*.85+200.);vec3 own=mix(vec3(.10,.58,.82),vec3(.62,.20,.92),smoothstep(.30,.62,hue));own=mix(own,vec3(1.,.34,.42),smoothstep(.54,.76,hue));own=mix(own,vec3(1.,.66,.34),smoothstep(.50,.72,noise(p*1.3+330.))*.34);
  vec3 glow=(lit*(.50+.95*own)+own*.045)*(g.x+1.6*g.x*g.x);
  c+=through*glow*len*14.5;through*=exp(-(g.x*.75+g.y*2.6)*len*4.2);if(through<.02)break;
 }
 vec3 back=sky(d);c+=back*through;
 // The nests themselves: a cluster of hot stars in a haze.
 for(int j=0;j<${nests.length};j++){vec3 n=normalize(NAT[j]);float a=acos(clamp(dot(d,n),-1.,1.));c+=NC[j]*(.42*exp(-a*a*2600.)+.09*exp(-a*9.))*(.35+.65*through);
  vec3 s=normalize(cross(vec3(0.,1.,0.),n)),u=cross(n,s);vec2 q=vec2(dot(d,s),dot(d,u));if(a<.2)for(int k=0;k<9;k++){vec3 h=vec3(float(j),float(k),7.);float far2=k==0?0.:.006+.045*hash(h+3.),turn=6.283*hash(h+9.);vec2 e=q-far2*vec2(cos(turn),sin(turn));float l=length(e),b=k==0?1.:.18+.5*hash(h+21.);
   float ray=max(exp(-abs(e.x)*2600.)*exp(-abs(e.y)*(110./b)),exp(-abs(e.y)*2600.)*exp(-abs(e.x)*(110./b)));c+=mix(vec3(1.),NC[j],.25)*b*(exp(-l*l*260000./(.4+b))*1.6+ray*.75+.10*exp(-l*240.));}}
 // A film curve: the bright keeps its colour and the dark stays deep.
 c*=.94;c*=mix(1.,.62,smoothstep(-.52,-.92,d.y));c=max(c,0.);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.16);c=max(c,0.);c=c/(1.+.62*c);
 ink=vec4(pow(c,vec3(.80)),1.);
}`;
export function painter(size){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
 const p=gl.createProgram();for(const [k,s] of [[gl.VERTEX_SHADER,'#version 300 es\nin vec2 at;out vec2 vAt;void main(){vAt=at;gl_Position=vec4(at,0.,1.);}'],[gl.FRAGMENT_SHADER,shader]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'at');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,size,size);
 return {canvas,async face(m,tile=128){gl.uniformMatrix3fv(gl.getUniformLocation(p,'uFace'),false,m);for(let y=0;y<size;y+=tile)for(let x=0;x<size;x+=tile){gl.scissor(x,y,tile,tile);gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();await new Promise(r=>setTimeout(r))}return canvas}}
}
