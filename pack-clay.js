import*as a from"./three.module.min.js?v=058fd32e70cc";const W=["land","cliff","stone","tile","leaf","gold","rail","puff","lamp","fall"],G=`
float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float puffs(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}`,K=`
#ifndef TAPS
#define TAPS 10
#endif
uniform float lit,film;uniform sampler2D sunMap,skyMap;uniform mat4 sunView,skyView;uniform vec2 sunSpan;
float heightOf(sampler2D map,vec2 at){return dot(texture2D(map,at),vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.));}
vec2 spot(int i,float turn){float r=sqrt((float(i)+.5)/float(TAPS)),a=float(i)*2.39996+turn;return r*vec2(cos(a),sin(a));}
float sunAt(vec3 p,vec3 n){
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
 vec3 q=(skyView*vec4(p+n*.06,1.)).xyz*.5+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 float dark=0.,turn=hash3(floor(p*90.))*6.283;
 for(int i=0;i<TAPS;i++){vec2 o=spot(i,turn);float d=q.z-heightOf(skyMap,q.xy+o*sunSpan.y);dark+=smoothstep(.002,.05,d)*(1.-.45*length(o));}
 return 1.-dark/float(TAPS)*.85;
}`,ve={land:"float grit=puffs(vAt*26.)*.6+puffs(vAt*61.)*.4;diffuseColor.rgb*=.9+.2*grit;",cliff:`
 vec3 q=vAt*vec3(4.6,6.4,4.6)+1.1*puffs(vAt*1.9);vec3 base=floor(q),own=vec3(0.);float near=9.,next=9.;
 for(int i=0;i<8;i++){float k=float(i);vec3 c=base+vec3(mod(k,2.),mod(floor(k*.5),2.),floor(k*.25))-step(fract(q),vec3(.5));vec3 h=vec3(hash3(c),hash3(c+7.),hash3(c+19.));
  vec3 o=c+h-q;float d=dot(o,o);if(d<near){next=near;near=d;own=h;}else next=min(next,d);}
 float split=smoothstep(.0,.16,next-near),layers=puffs(vec3(vAt.x*1.4,vAt.y*21.,vAt.z*1.4)),grain=puffs(vAt*34.);
 diffuseColor.rgb*=(.78+.36*own.x)*(.62+.38*split)*(.84+.2*layers)*(.9+.2*grain);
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
 diffuseColor.rgb*=(.56+.62*own)*(.72+.32*vein)*(.88+.14*rib)*(1.-.35*clamp(way.y+.2,0.,.6));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.16,.8),smoothstep(.6,1.,own)*vein);
 vec3 lean=vec3(own,fract(own*13.),fract(own*37.))-.5;
 normal=normalize(normal+(viewMatrix*vec4(lean*1.3-way*.35,0.)).xyz);`,gold:"float grit=puffs(vAt*40.);bump=.002*grit;",rail:`
 vec2 r=vMapUv*vec2(1./.105,1.);float x=(fract(r.x)-.5)*2.,h=r.y/.27;
 float belly=.26+.5*exp(-pow((h-.36)*5.,2.))+.3*exp(-pow((h-.98)*9.,2.))+.4*exp(-pow(h*11.,2.));
 if(abs(x)>belly&&fwidth(r.x)<.75)discard;
 float curve=clamp(x/belly,-1.,1.);diffuseColor.rgb*=.62+.5*sqrt(1.-curve*curve);
 normal=normalize(normal+vec3(curve*1.1,0.,0.));`,puff:`
 vec2 off=(-vViewPosition.xy-vHeart.xy)/(vHeart.w*.82);
 float wisp=puffs(vAt*3.1)*.5+puffs(vAt*7.3)*.32+puffs(vAt*17.)*.18,far=dot(off,off)+(.5-wisp)*.62;
 if(far>1.)discard;
 normal=normalize(vec3(off,sqrt(max(.02,1.-min(1.,dot(off,off))))));
 diffuseColor.a*=smoothstep(1.,.42,far);bump=.07*wisp;diffuseColor.rgb*=.95+.09*wisp;`},he=`
vec3 carved(vec3 n,float h){
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
 vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);
}`,Y=()=>({lit:{value:0},film:{value:0},sunMap:{value:null},skyMap:{value:null},sunView:{value:new a.Matrix4},skyView:{value:new a.Matrix4},sunSpan:{value:new a.Vector2}}),H=`if(film>.5)outgoingLight=max(vec3(0.),mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,1.3))*1.1;
 #include <opaque_fragment>`,$=(e,u)=>{e.vertexShader=`varying vec3 vAt,vFace;varying vec4 vHeart;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vAt=(modelMatrix*vec4(position,1.)).xyz;vFace=mat3(modelMatrix)*normal;`+(u?"vHeart=vec4((modelViewMatrix*vec4(position-normal*uv.x,1.)).xyz,uv.x);":""))},J={lamp:" vec3 rim=normalize(vLean);outgoingLight=mix(outgoingLight*outgoingLight*.92,outgoingLight*1.06,smoothstep(.0,.8,rim.z));",fall:` float drop=puffs(vec3(vUv.x*15.,vUv.y*1.5,2.))*.55+puffs(vec3(vUv.x*37.,vUv.y*3.2,5.))*.45,foam=puffs(vec3(vUv*vec2(9.,5.),9.));
 outgoingLight=mix(outgoingLight*vec3(.62,.82,.94),vec3(1.02),smoothstep(.34,.66,drop+.18*(foam-.5)));`};function me(e){const u=new a.MeshBasicMaterial({vertexColors:!0});return u.name=e,e==="fall"&&(u.defines={USE_UV:""}),u.onBeforeCompile=d=>{d.vertexShader=`varying vec3 vLean;
`+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vLean=normalMatrix*normal;`),d.fragmentShader=`varying vec3 vLean;
`+d.fragmentShader.replace("void main() {",G+`
void main() {`).replace("#include <opaque_fragment>",J[e]+`
 #include <opaque_fragment>`)},u.customProgramCacheKey=()=>"island-"+e,u}function Q(e){if(J[e])return me(e);const u=["stone","tile","rail","puff"].includes(e),d=new a.MeshLambertMaterial({vertexColors:!0,side:e==="rail"?a.DoubleSide:a.FrontSide});return d.name=e,d.userData.light=Y(),e==="puff"&&(d.transparent=!0,d.depthWrite=!1),u&&(d.defines={USE_UV:""}),d.onBeforeCompile=x=>{Object.assign(x.uniforms,d.userData.light),$(x,e==="puff");const g=ve[e].replaceAll("vMapUv","vUv");x.fragmentShader=`varying vec3 vAt,vFace;varying vec4 vHeart;
`+x.fragmentShader.replace("void main() {",G+K+he+`
void main() {
 float bump=0.;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+g+(e==="leaf"||e==="rail"?"":`
 normal=carved(normal,bump);`)).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 if(lit>.5){
  vec3 face=normalize(vFace);float open=sunAt(vAt,face),air=skyAt(vAt,face);
  reflectedLight.directDiffuse*=mix(vec3(.2,.22,.36),vec3(1.12),open);reflectedLight.indirectDiffuse*=mix(vec3(.42,.42,.56),vec3(1.),air);
 }`).replace("#include <opaque_fragment>",e==="gold"?`
 vec3 mirror=reflect(vec3(0.,0.,-1.),normal);float line=(mirror.y-.3)*3.2,shine=pow(max(0.,dot(mirror,normalize(vec3(.42,.6,.66)))),18.);
 outgoingLight=outgoingLight*vec3(1.,.88,.62)*(.5+.62*exp(-line*line)+.2*smoothstep(.45,1.,mirror.y))+vec3(1.,.86,.5)*(.55*shine);
 `+H:H)},d.customProgramCacheKey=()=>"island-"+e,d}function de(e){const u=new a.MeshBasicMaterial({map:e});return u.name="soil",u.userData.light=Y(),u.onBeforeCompile=d=>{Object.assign(d.uniforms,u.userData.light),$(d),d.fragmentShader=`varying vec3 vAt,vFace;
`+d.fragmentShader.replace("void main() {",G+K+`
void main() {`).replace("#include <opaque_fragment>",`
 float blade=puffs(vec3(vAt.x*30.,1.,vAt.z*13.))*.6+puffs(vec3(vAt.x*71.,4.,vAt.z*29.))*.4;outgoingLight*=.9+.2*blade;
 if(lit>.5){float open=sunAt(vAt,vec3(0.,1.,0.)),air=skyAt(vAt,vec3(0.,1.,0.));outgoingLight*=mix(vec3(.42,.46,.62),vec3(1.06,1.04,.98),open)*mix(vec3(.55,.56,.68),vec3(1.),air);}
 `+H)},u.customProgramCacheKey=()=>"island-soil",u}const ge=new a.Vector3(5.2,7.2,3.6).normalize(),X=e=>({TAPS:e<2048?6:10});function xe(e,u,d,x,g=2048,z=0){const S=[];for(const b of u)b.traverse(w=>{w.isMesh&&w.material.userData?.light&&S.push(w.material)});if(e.cpu||!S.length)return null;const C=new a.MeshDepthMaterial({depthPacking:a.RGBADepthPacking,side:a.DoubleSide,blending:a.NoBlending}),M=new a.Scene,q=[],j=[];for(const b of u)b&&(q.push([b,b.parent]),M.add(b),b.traverse(w=>{w.isMesh&&w.visible&&(["shade","glow","puff","lamp","fall","soil",""].includes(w.material.name)||w.userData.still===!1)&&(w.visible=!1,j.push(w))}));M.overrideMaterial=C;const D=[e.getRenderTarget(),e.getClearColor(new a.Color),e.getClearAlpha(),e.autoClear,e.clippingPlanes];e.clippingPlanes=[],e.autoClear=!0,e.setClearColor(16777215,1);const F=[],P=(b,w,E)=>{const U=new a.WebGLRenderTarget(g,g,{minFilter:a.NearestFilter,magFilter:a.NearestFilter,generateMipmaps:!1}),T=new a.OrthographicCamera(-w,w,E,-E,.1,24);return T.position.copy(b).multiplyScalar(12),T.up.set(0,0,-1),T.lookAt(0,0,0),T.updateMatrixWorld(),e.setRenderTarget(U),e.render(M,T),F.push(U),new a.Matrix4().multiplyMatrices(T.projectionMatrix,T.matrixWorldInverse)},V=d*1.32,O=[P(ge,V+1.4,x*1.35+1.2),P(new a.Vector3(0,1,0),V,x*1.45)];e.setRenderTarget(D[0]),e.setClearColor(D[1],D[2]),e.autoClear=D[3],e.clippingPlanes=D[4];for(const[b,w]of q)w?.add(b);for(const b of j)b.visible=!b.userData.blot;M.overrideMaterial=null,C.dispose(),e.isUnity&&e.renderLists.dispose();for(const b of S){const w=b.userData.light;b.defines={...b.defines,...X(g)},w.lit.value=1,w.film.value=z,w.sunMap.value=F[0].texture,w.skyMap.value=F[1].texture,w.sunView.value.copy(O[0]),w.skyView.value.copy(O[1]),w.sunSpan.value.set(.022/(V+1.4)*2.2,.36/V*.5)}return{dispose(){for(const b of F)b.dispose()}}}const L=Math.PI*2,Z=(e,u,d)=>{const x=Math.min(1,Math.max(0,(d-e)/(u-e)));return x*x*(3-2*x)},N=new Map,I=e=>e.isColor?e:N.get(e)||(N.set(e,new a.Color(e)),N.get(e)),ye=new a.Color;function ee(e,u,d,x){const g=I(e),z=I(u);return S=>ye.copy(g).lerp(z,Z(d,x,S.y))}const te=e=>typeof e=="function"?e:()=>I(e);function we(e=0,u=0,d=0,x=0,g=1,z){const S=new a.Matrix4().makeRotationY(x).scale(new a.Vector3(g,g,g)).setPosition(e,u,d);return z?S.premultiply(z):S}function Me(e,u,d,x=0,g=0,z=0,S){const C=new a.Matrix4().makeRotationFromEuler(new a.Euler(x,g,z)).setPosition(e,u,d);return S?C.premultiply(S):C}function oe(e){if(W.includes(e))return Q(e);const u=e==="glow"?new a.MeshBasicMaterial({vertexColors:!0}):new a.MeshLambertMaterial({vertexColors:!0});return u.name=e,u}function be(e=1,u=!1,d=!1){const x=[],g=[],z=[],S=[],C=[],M=new a.Vector3,q=new a.Vector3,j=new a.Vector3,D=new a.Vector3,F=new a.Matrix3,P=r=>Math.max(5,Math.round(r*e));function V(r,l,h,y,c,m=!0,p=!1){const i=u&&m,n=x.length/3,o=m&&!u?r:r+1,v=te(y);for(let t=0;t<=l;t++)for(let s=0;s<o;s++){h(s/r,t/l,M);const f=v(M,s/r,t/l);z.push(f.r,f.g,f.b),c&&M.applyMatrix4(c),x.push(M.x,M.y,M.z),g.push(0,0,0)}const k=(t,s,f)=>{if(p&&([s,f]=[f,s]),j.fromArray(x,s*3).sub(M.fromArray(x,t*3)),D.fromArray(x,f*3).sub(M),q.crossVectors(j,D),!(q.lengthSq()<1e-14)){S.push(t,s,f);for(const A of[t,s,f])g[A*3]+=q.x,g[A*3+1]+=q.y,g[A*3+2]+=q.z}};for(let t=0;t<l;t++)for(let s=0;s<r;s++){const f=n+t*o+s,A=n+t*o+(s+1)%o;k(f,A,A+o),k(f,A+o,f+o)}if(u&&O(n,o,l,m),i)for(let t=0;t<=l;t++)for(let s=0;s<3;s++){const f=(n+t*o)*3+s,A=f+(o-1)*3;g[f]=g[A]=g[f]+g[A]}for(let t=n*3;t<g.length;t+=3){const s=Math.hypot(g[t],g[t+1],g[t+2]);if(s)for(let f=0;f<3;f++)g[t+f]/=s;else g[t+1]=1}}function O(r,l,h,y){const c=n=>x.slice(n*3,n*3+3),m=(n,o)=>Math.hypot(n[0]-o[0],n[1]-o[1],n[2]-o[2]);let p=0;for(let n=0;n<=h;n++){let o=0;for(let v=1;v<l;v++)o+=m(c(r+n*l+v-1),c(r+n*l+v));p=Math.max(p,o)}y&&(p=Math.max(1,Math.round(p*4))/4);let i=0;for(let n=0;n<=h;n++){n&&(i+=m(c(r+n*l),c(r+(n-1)*l)));for(let o=0;o<l;o++)C.push(p*o/(l-1),i)}}function b(r,l,h,y,c,m,p,i,n=12){const o=P(n);if(V(o,Math.max(4,Math.round(o*.62)),(t,s,f)=>{const A=Math.sin(s*Math.PI);f.set(r+y*A*Math.sin(t*L),l-c*Math.cos(s*Math.PI),h+m*A*Math.cos(t*L))},p,i),!d)return;const v=new a.Vector3(r,l,h),k=y*(i?i.getMaxScaleOnAxis():1);i&&v.applyMatrix4(i);for(let t=C.length/2;t<x.length/3;t++)M.fromArray(x,t*3).sub(v).normalize().toArray(g,t*3),C.push(k,0)}function w(r,l,h,y=18,c){V(P(y),r.length-1,(m,p,i)=>{const[n,o]=r[Math.round(p*(r.length-1))],v=c?c(m,p):1;i.set(n*v*Math.sin(m*L),o,n*v*Math.cos(m*L))},l,h)}function E(r,l,h,y,c=8,m=6){const p=new a.CatmullRomCurve3(r.map(t=>new a.Vector3(...t))),i=new a.Vector3,n=new a.Vector3,o=new a.Vector3,v=new a.Vector3;let k=-1;V(P(c),m,(t,s,f)=>{s!==k&&(k=s,p.getPoint(s,v),p.getTangent(s,o),i.set(-o.z,0,o.x),i.lengthSq()<4e-4&&i.set(1,0,0),i.normalize(),n.crossVectors(o,i).normalize());const A=l(s),[B,_]=Array.isArray(A)?A:[A,A];f.copy(v).addScaledVector(i,-B*Math.sin(t*L)).addScaledVector(n,-_*Math.cos(t*L))},h,y)}function U(r,l,h){const y=x.length/3,c=r.attributes,m=te(l),p=r.index?.array;h&&F.getNormalMatrix(h);for(let i=0;i<c.position.count;i++){M.fromBufferAttribute(c.position,i),q.fromBufferAttribute(c.normal,i);const n=m(M,0,0);z.push(n.r,n.g,n.b),u&&C.push(Math.abs(q.x)>.7?M.z:M.x,Math.abs(q.y)>.7?M.z:M.y),h&&(M.applyMatrix4(h),q.applyMatrix3(F).normalize()),x.push(M.x,M.y,M.z),g.push(q.x,q.y,q.z)}for(let i=0;i<(p?.length||c.position.count);i++)S.push(y+(p?p[i]:i));r.dispose()}function T(r,l,h,y,c,m,p,i,n=.03){const o=Math.min(n,y*.3,c*.3,m*.45),v=new a.Shape,k=y/2-o,t=c/2-o;v.moveTo(-k,-t),v.lineTo(k,-t),v.lineTo(k,t),v.lineTo(-k,t);const s=new a.ExtrudeGeometry(v,{depth:m-2*o,bevelSize:o,bevelThickness:o,bevelSegments:1});s.translate(r,l,h-m/2+o),U(s,p,i)}const ae=(r,l,h,y,c,m,p,i)=>U(new a.BoxGeometry(y,c,m).translate(r,l,h),p,i);function ne(r,l,h,y,c,m,p,i){const n=new a.Shape,o=y/2;n.moveTo(-o,0),n.lineTo(o,0),n.lineTo(o,c-o),n.absarc(0,c-o,o,0,Math.PI);const v=new a.ExtrudeGeometry(n,{depth:m,bevelEnabled:e>=.75,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:e<.75?4:P(8)});v.translate(r,l,h),U(v,p,i)}function re(r,l,h,y,c,m,p,i=!1,n=24){V(P(n),6,(o,v,k)=>{const t=o*L,s=v*L,f=y+c*Math.cos(s);i?k.set(r+f*Math.sin(t),l-c*Math.sin(s),h+f*Math.cos(t)):k.set(r+f*Math.cos(t),l+f*Math.sin(t),h-c*Math.sin(s))},m,p,!0,!i)}function ie(r,l,h,y,c,m,p=9,i=.07,n=p*4){const o=Math.max(p*2,P(n)),v=[[0,.05],[.72,-.012],[1,0],[.985,.07],[.7,.36],[.4,.7],[0,1]];V(o,v.length-1,(k,t,s)=>{const[f,A]=v[Math.round(t*(v.length-1))],B=Math.abs(Math.cos(k*Math.PI*p)),_=f>.6?(f-.6)/.4:0,R=(y+(h-y)*f)*(1-i*(1-B)*_);s.set(R*Math.sin(k*L),r+l*A+l*.13*(1-B)*_,R*Math.cos(k*L))},c,m)}function se(r,l,h,y,c=13){let m=1e9,p=-1e9;for(const[,o,,v]of r)m=Math.min(m,o-v*.8),p=Math.max(p,o+v*.8);const i=ee(l,h,m,p),n=I(l);r.forEach(([o,v,k,t],s)=>b(o,v,k,t,d?t:t*.92,t,(f,...A)=>{const B=i(f,...A);let _=1;return r.forEach(([R,fe,ce,ue],pe)=>{s!==pe&&(_=Math.min(_,Math.hypot(f.x-R,(f.y-fe)/.92,f.z-ce)/ue-1))}),_<.22&&!d?B.lerp(n,.62*(1-Z(-.02,.22,_))):B},y,c))}function le(r,l=!1){if(!S.length)return null;const h=new a.BufferGeometry;for(const[c,m]of[["position",x],["normal",g],["color",z]])h.setAttribute(c,new a.Float32BufferAttribute(m,3));C.length&&h.setAttribute("uv",new a.Float32BufferAttribute(C,2)),h.setIndex(x.length>196605?new a.Uint32BufferAttribute(S,1):new a.Uint16BufferAttribute(S,1));const y=new a.Mesh(h,oe(l===!0?"glow":l||"clay"));return r.add(y),y}return{surface:V,ball:b,lathe:w,tube:E,solid:U,plank:T,box:ae,arch:ne,hoop:re,skirt:ie,crown:se,mesh:le}}export{oe as a,xe as b,be as c,W as d,Q as e,X as f,ee as g,we as p,de as s,Me as t};
