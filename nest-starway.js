import * as T from './three.module.min.js?v=5027aef10d0d';
// A river of stars winds along below the islands, from one end of the sky to the other.
// Light runs down it, dust drifts at its banks and stars float on it like foam.
const tau=Math.PI*2,from=-150,to=150;
// The middle of the river at `s`, along the street, and how wide it is there.
export const bed=s=>({x:s,y:-13.5-Math.abs(s)*.055+1.6*Math.sin(s*.043+1),z:17*Math.sin(s*.036+1.15)+4+s*s*-.0016,wide:6.6+1.9*Math.sin(s*.061)+Math.abs(s)*.03});
const vertex='attribute vec2 flow;varying vec2 vFlow;varying float vFar;void main(){vFlow=flow;vec4 m=modelViewMatrix*vec4(position,1.);vFar=-m.z;gl_Position=projectionMatrix*m;}';
const fragment=`varying vec2 vFlow;varying float vFar;uniform sampler2D uMist;uniform float uTime,uShow;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 foam(vec2 p,float size){vec2 c=floor(p),f=fract(p)-.5,o=(vec2(hash(c),hash(c+7.))-.5)*.7;float h=hash(c+13.),l=length((f-o)*vec2(1.,1.)),k=step(.62,h)*(.5+.5*sin(uTime*(1.+h*3.)+h*50.));return vec2(k*(smoothstep(size,0.,l)+.25*smoothstep(size*3.4,0.,l)),h);}
void main(){
 float s=vFlow.x,v=vFlow.y,run=uTime*.9;vec4 a=texture2D(uMist,vec2(s*.012-run*.012,v*.10+.3)),b=texture2D(uMist,vec2(s*.034-run*.031,v*.21)+a.rg*.12),c=texture2D(uMist,vec2(s*.085-run*.066,v*.5)+b.ba*.10);
 float bank=abs(v+(a.r-.5)*.62+.1*sin(s*.21-run*.2)),body=smoothstep(1.,.12,bank),heart=exp(-bank*bank*13.),lines=pow(1.-abs(2.*fract(v*1.7+a.g*2.2+b.r*.9)-1.),5.);
 float glow=body*(.10+.85*b.g*b.g+.5*lines*c.r)+heart*(.20+.55*c.g*b.r);
 vec3 hue=mix(vec3(.10,.55,1.),vec3(.62,.24,1.),smoothstep(.3,.7,a.b+.14*sin(s*.045)));hue=mix(hue,vec3(1.,.36,.66),smoothstep(.55,.8,b.a)*.75);
 vec3 col=hue*glow+heart*vec3(.80,.90,1.)*(.10+.40*c.r*c.g)+smoothstep(.10,.0,abs(bank-.62-.2*(c.b-.5)))*body*vec3(1.,.72,.44)*.26;
 float near=smoothstep(110.,45.,vFar);vec2 f=foam(vec2(s*1.3-run*1.1,v*5.5),.10),g=foam(vec2(s*.62-run*.7,v*2.6)+20.,.09);
 col+=body*near*f.x*mix(vec3(.7,.86,1.),vec3(1.,.86,.62),f.y)*.8+body*g.x*vec3(1.,.96,.9)*.95;
 col*=smoothstep(150.,96.,abs(s))*uShow;gl_FragColor=vec4(col/(1.+.45*max(col.r,max(col.g,col.b))),0.);
}`;
export function starway({add,low,noise}){
 const n=low?70:140,m=4,pos=[],flow=[],idx=[];
 for(let i=0;i<=n;i++){
  const s=from+(to-from)*i/n,p=bed(s),q=bed(s+.5),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);
  for(let j=0;j<=m;j++){const v=j/m*2-1;pos.push(p.x-dz/l*v*p.wide,p.y+v*v*.5,p.z+dx/l*v*p.wide);flow.push(s,v)}
  if(i<n)for(let j=0;j<m;j++){const a=i*(m+1)+j;idx.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('flow',new T.Float32BufferAttribute(flow,2));g.setIndex(idx);
 const u={uMist:{value:noise},uTime:{value:0},uShow:{value:0}},mesh=add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:u,vertexShader:vertex,fragmentShader:fragment})),-1.5);
 let x=0,z=0;
 return {
  moved(dx,dz=0){x-=dx;z-=dz},
  update({t,dt,show,still}){x*=Math.exp(-dt*.05);z*=Math.exp(-dt*.05);mesh.visible=show>.02;u.uShow.value=show;u.uTime.value=still?0:t%(tau*600);mesh.position.set(x,0,z)}
 }
}
