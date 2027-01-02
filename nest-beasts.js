import * as T from './three.module.min.js?v=9d316f31fbff';
import {kit} from './nest-kit.js?v=9d316f31fbff';
import {serverNow} from './clock.js?v=9d316f31fbff';
import {pack} from './beast-pack.js?v=9d316f31fbff';
import {spine,whales} from './nest-whale.js?v=9d316f31fbff';
import {breeze,dragon,dragonParts,hinge,reach} from './nest-dragon.js?v=9d316f31fbff';
import {aside,between,flights,flyway,halfTime,headAt,steady} from './nest-flyway.js?v=9d316f31fbff';
// The travellers of the sky: a golden dragon crosses it by day and roars, a galaxy
// whale and her calf glide by at night and sing. Both are modelled stretched out
// straight, nose to +z, and bent along their way in every picture, so the body
// follows the head like a real one.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
const ease=(u,a,b)=>soft(clamp((u-a)/(b-a)));

// ---- The whale ----------------------------------------------------------------------
// Rows from the nose to the tail: place, half width, height above and below the middle.
const hull=[[2.9,.02,.02,.02],[2.74,.5,.3,.34],[2.3,.92,.58,.72],[1.6,1.16,.8,1.0],[.7,1.26,.96,1.1],[-.4,1.18,.98,1.0],[-1.6,.94,.86,.78],[-2.8,.62,.62,.52],[-4,.34,.38,.3],[-5,.19,.22,.18],[-5.7,.1,.12,.1]];
const row=(u,j)=>{const x=u*(hull.length-1),i=Math.min(hull.length-2,Math.floor(x)),f=x-i,a=hull[Math.max(0,i-1)][j],b=hull[i][j],c=hull[i+1][j],d=hull[Math.min(hull.length-1,i+2)][j];return Math.max(j?.01:-9,.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f))};
// Where along the hull it lies z in front of the middle.
const rowAt=z=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;if(row(m,0)>z)a=m;else b=m}return a};
// For devices without a graphics chip. All others see those of nest-whale.js.
function whaleParts(){
 const low=true,k=kit(43,.7),top=0x4a5cc8,belly=0xd7e6ff;
 k.weave((u,w)=>{const a=(u-.5)*tau*.62,e=row(w,1);return [Math.sin(a)*e,Math.cos(a)*(Math.cos(a)>0?row(w,2):row(w,3)),row(w,0)]},low?20:30,low?26:46,top,true);
 k.weave((u,w)=>{const a=Math.PI+(u-.5)*tau*.38,e=row(w,1);return [Math.sin(a)*e,Math.cos(a)*(Math.cos(a)>0?row(w,2):row(w,3)),row(w,0)]},low?12:18,low?26:46,belly,true);
 for(const x of [-1,1]){
  // Fins and flukes are thin leaves with a round front edge.
  const sheet=(f,c)=>{for(const s of [1,-1])k.weave((u,w)=>{const p=f(u,w);p[1]+=s*.055*Math.sin(Math.PI*u)*(1-w*.7);return p},low?7:9,low?9:14,c,s*x>0)};
  sheet((u,w)=>{const wide=.98*(1-w)**.55*(.75+.5*w),sweep=-1.5*w*w-.35*w;return [x*(.98+2.5*w),-.52-.62*w,1.18+sweep-u*wide]},top);
  sheet((u,w)=>{const wide=1.05*(1-w)**.6+.02;return [x*2.05*w,.02+.1*w,-5.2-.95*w**1.5+.42*(1-w)-u*wide]},top);
  k.ball(x*.98,.04,1.86,.1,.31,.31,[0xf3fbff,'glow'],12);k.ball(x*1.05,.04,1.88,.07,.26,.26,[0x0a0a20,'gloss'],10);k.ball(x*1.11,.13,1.96,.03,.09,.09,[0xf3fbff,'glow'],8);k.ball(x*1.08,-.36,1.62,.05,.14,.2,0xff9cc4,8);
  // A long mouth that ends in a smile.
  k.tube([[x*.16,-.14,2.86],[x*.62,-.26,2.58],[x*.98,-.46,2.0],[x*1.12,-.42,1.62],[x*1.14,-.28,1.5]],.028,[0xe9f6ff,'glow'],{steps:12,s:5,end:.016})
 }
 // A crest of star crystals runs down the back.
 for(let i=0,n=low?7:12;i<n;i++){const u=i/(n-1),z=1.1-5.3*u,y=row(rowAt(z),2)*.94,h=(.24+.3*Math.sin(Math.PI*Math.min(1,u*1.25+.12)))*(i%2?.72:1);for(const x of [-1,1])k.face([[0,y-.05,z+.2],[x*.07,y,z-.02],[0,y+h,z-.3-h*.5]],[0xf3fbff,'glow'],true);k.face([[.07,y,z-.02],[0,y-.05,z-.24],[-.07,y,z-.02],[0,y+h,z-.3-h*.5]],[0xf3fbff,'glow'],true)}
 return [k.finish(false).solid]
}
// Who swims with her: size, how far behind, above and further out, and the beat of the
// tail. A weak phone sees the mother and one calf.
const pod=[{s:1,lag:0,y:0,near:0,beat:1.05},{s:.4,lag:7.6,y:-2.1,near:2.2,beat:1.9},{s:.3,lag:2.4,y:2.7,near:2.6,beat:2.3},{s:.7,lag:13.5,y:2.9,near:5.2,beat:1.3}];
const dustV=`attribute vec4 grain;uniform float uPx;varying float vA,vPick;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=grain.x;vPick=grain.z;gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:clamp(grain.y*uPx/-m.z,1.5,uPx*.05);}`;
const dustF=`uniform vec3 uOne,uTwo;varying float vA,vPick;void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=pow(max(0.,1.-l*2.),2.6)+max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),2.)*step(.6,vPick);if(k*vA<.01)discard;gl_FragColor=vec4(mix(mix(uOne,uTwo,vPick),vec3(1.),pow(max(0.,1.-l*3.),2.)),min(1.,k*vA));}`;

// One creature as a mesh whose points follow a line in space.
function creature(parts,material,{pivot=null,reach}){
 let n=0,m=0;for(const g of parts){n+=g.attributes.position.count;m+=g.index.count}
 const rest=new Float32Array(n*3),nor=new Float32Array(n*3),sway=new Float32Array(n),rgb=new Float32Array(n*3),flag=new Uint8Array(n),index=n>65535?new Uint32Array(m):new Uint16Array(m);let at=0,to=0;
 for(const [i,g] of parts.entries()){rest.set(g.attributes.position.array,at*3);nor.set(g.attributes.normal.array,at*3);rgb.set(g.attributes.color.array,at*3);if(g.attributes.coat)for(let v=0;v<g.attributes.coat.count;v++)sway[at+v]=g.attributes.coat.array[v*4+3];flag.fill(i,at,at+g.attributes.position.count);for(const x of g.index.array)index[to++]=x+at;at+=g.attributes.position.count;g.dispose()}
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage),dir=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('normal',dir);g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setAttribute('rest',new T.BufferAttribute(rest,3));g.setIndex(new T.BufferAttribute(index,1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4));
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.visible=false;
 const count=49,frames=new Float32Array(count*12),[front]=reach;
 return {
  mesh,frames,count,
  // line(d,out): the place d units behind the nose. bend(point): a last turn of
  // fins, given the straight point. open: how wide the jaw is.
  pose(line,scale,{open=0,roll=0,time=0,bend=null}={}){
   const step=spine(frames,count,reach,line,scale,roll),ca=Math.cos(open),sa=Math.sin(open);
   const P=pos.array,N=dir.array,F=frames,stiff=front/step;
   for(let v=0;v<n;v++){
    const o=v*3;let a=rest[o],b=rest[o+1],c=rest[o+2],e=nor[o],f=nor[o+1],h=nor[o+2];
    if(flag[v]&&pivot){const u=b-pivot[1],w=c-pivot[2];b=pivot[1]+u*ca-w*sa;c=pivot[2]+u*sa+w*ca;const m=f*ca-h*sa;h=f*sa+h*ca;f=m}
    if(sway[v]){const [x,y]=breeze(c,time);a+=x*sway[v];b+=y*sway[v]}
    if(bend){const r=bend(a,b,c);b+=r}
    let i=clamp((front-c)/step,0,count-1.001),along=0;
    // In front of the neck everything hangs on the one frame of the neck.
    if(pivot&&c>0){i=stiff;along=c*scale}
    const j=i|0,u=i-j,A=j*12,B=A+12,l=k=>F[A+k]+(F[B+k]-F[A+k])*u;
    if(!along)along=(front-c-i*step)*-scale;
    a*=scale;b*=scale;const xx=l(3),xy=l(4),xz=l(5),yx=l(6),yy=l(7),yz=l(8),zx=l(9),zy=l(10),zz=l(11);
    P[o]=l(0)+xx*a+yx*b+zx*along;P[o+1]=l(1)+xy*a+yy*b+zy*along;P[o+2]=l(2)+xz*a+yz*b+zz*along;
    N[o]=xx*e+yx*f+zx*h;N[o+1]=xy*e+yy*f+zy*h;N[o+2]=xz*e+yz*f+zz*h
   }
   pos.needsUpdate=dir.needsUpdate=true
  },
  end(){g.dispose();material.dispose()}
 }
}
// A whale or the dragon of beast-pack.js, with the face of the others. The first joint lies `nose` behind the nose.
function swimmer(herd,i,kind){
 const mesh=new T.Object3D(),count=herd.count(kind),whale=kind==='whale',nose=whale?1.35:reach[0],c={mesh,frames:new Float32Array(count*12),count,shown:1,mouth:whale?0:2,
  pose(line,scale,{roll=0,beat=0,wave=1,open=0,time=0}={}){
   const lift=.30*Math.sin(beat*.8+.3)*wave;
   // The jaw, then legs that paddle slowly, one pair after the other.
   c.frames.set(herd.swim(kind,(d,to)=>line(d+nose*scale,to),scale,{roll,shown:c.shown,who:i*.27,day:whale?0:1,turned:whale?l=>[l?-lift:lift,0]:l=>l?[0,.34*Math.sin(time*1.7+l*1.9)]:[0,open]}).subarray(0,count*12))
  },
  light(time,alpha){c.shown=alpha},end(){}};
 mesh.visible=false;return c
}
// The way comes from nest-flyway.js. homes(): the land of the homes in sight, the one in
// the middle first. clock(): the time that all players share. say('dragon'|'whale'):
// time to be heard.
export function beasts({group,low,cpu,models=false,camera,homes,say,clock=serverNow}){
 let pass=null,flow=null;const tock=steady(clock),made={},v=new T.Vector3(),w=new T.Vector3(),sight=new T.Frustum(),lens=new T.Matrix4(),ball=new T.Sphere();
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o});
 function get(kind){
  if(made[kind])return made[kind];
  const whale=kind==='whale';
  const material=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const some=pod.slice(0,low||cpu?2:4),own=models?pack({low,names:[kind]}):null,school=whale&&!cpu&&!own?whales({low}):null;
  if(own){own.ready();group.add(own)}
  const list=own?(whale?some:[0]).map((_,i)=>swimmer(own,i,kind)):school?some.map((_,i)=>school.one(i)):whale?some.map(()=>creature(whaleParts(),material(),{reach:[2.95,6.9]})):[cpu?creature(dragonParts(2),material(),{reach,pivot:hinge}):dragon({low})];
  for(const c of list){if(!school&&!own)c.mesh.renderOrder=1;group.add(c.mesh)}
  let dust=null;
  if(!cpu){
   const n=low?90:whale?320:170,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('grain',new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage));
   const mesh=new T.Points(g,new T.ShaderMaterial(plain({blending:whale?T.AdditiveBlending:T.NormalBlending,vertexShader:dustV,fragmentShader:dustF,uniforms:{uPx:{value:600},uOne:{value:new T.Color().setRGB(...whale?[.45,.75,1]:[1,.72,.22])},uTwo:{value:new T.Color().setRGB(...whale?[.85,.6,1]:[1,.38,.12])}}})));
   mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.renderOrder=5;mesh.visible=false;group.add(mesh);dust={mesh,n,next:0,owed:0,life:new Float32Array(n),move:new Float32Array(n*3)}
  }
  return made[kind]={list,dust,school,own}
 }
 // Homes that went out of sight stay on the way until the flight ends.
 const lay=()=>{const list=homes(),P=pass;P.known=[...list,...P.known.filter(o=>list.every(h=>Math.abs(h.x-o.x)>12))];const next=flyway(P.known,{front:list[0].d/2,at:P.at,turned:P.turned,kind:P.kind,course:P.course});if(P.way)P.way.dz+=list[0].d/2-P.front;P.front=list[0].d/2;P.way=P.way&&(P.way.deep||0)<3?between(P.way,next):next};
 // Seconds before or after the head passes the home that the flight is timed by.
 // The picture and the camera follow the even clock.
 const moment=(at=flow!==null&&Math.abs(flow-clock())<1500?flow:clock())=>(at-pass.time)/1000*pass.pace;
 function hide(){if(!pass)return;const q=made[pass.kind];if(q){q.own?.clear();for(const c of q.list)c.mesh.visible=false;if(q.dust){q.dust.mesh.visible=false;q.dust.life.fill(0)}}pass=null}
 // How much of a home lies right behind the head, as seen from `from`, 0 to 1. w points
 // from the way to the camera. The camera then sinks, and the head stands before the sky
 // instead of a roof. It depends on the place alone, so it comes and goes softly.
 function behind(head,from){
  let most=0;const at=(x,z)=>{const far=Math.max(1,(from.x-x)*w.x+(from.z-z)*w.z);return [((x-from.x)*w.z-(z-from.z)*w.x)/far,far]},l=Math.hypot(w.x,w.z)||1;w.x/=l;w.z/=l;
  const [own]=at(head.x,head.z);
  for(const h of homes()){const [side,far]=at(h.x,h.z||0),half=Math.max(h.w,h.d)*.42/far;most=Math.max(most,1-ease(Math.abs(side-own),half,half+.34))}
  return most
 }
 const lengths={dragon:27,whale:20};
 function seen(){
  const P=pass,size=flights[P.kind].size,body=lengths[P.kind]*size;camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  P.way.place(P.way.along(headAt(P.kind,moment()))-body*.45,ball.center);ball.radius=body*.62+3;return sight.intersectsSphere(ball)
 }
 return {
  // Does the picture change? Out of sight nothing has to be drawn.
  get busy(){return !!pass&&seen()},get now(){return pass},
  // time: when it passes the home at `at`. pace: faster when they come very often.
  start(kind,{turned=false,time=clock(),at=0,pace=1,course=null}={}){hide();pass={kind,turned,time,at,pace,course,known:[],said:flights[kind].calls.map(()=>false)};lay()},
  stop:hide,
  // Both are shaped under a loading screen: made in flight, the picture would stand still.
  async ready(){if(!cpu)for(const kind of ['dragon','whale']){get(kind);await new Promise(done=>setTimeout(done))}},
  // Other homes came into sight.
  relay(){if(pass)lay()},
  // The player crossed a bridge: everything stands dx further to the left now.
  moved(dx,dz=0){if(pass){pass.at-=dx;pass.way.dx-=dx;pass.way.dz-=dz;pass.known=pass.known.map(h=>({...h,x:h.x-dx}))}},
  // As in nest-river.js. Seen from outside, with the homes behind it.
  view(to,from,tall){
   if(!pass)return null;
   const P=pass,s=moment(),end=halfTime[P.kind],size=flights[P.kind].size,whale=P.kind==='whale',d=whale?tall?31:25:tall?33:19,head=P.way.along(headAt(P.kind,s));if(Math.abs(s)>end-2.5)return null;
   aside(P.way,head+3,from,w).addScaledVector(w,d);P.way.place(head-(whale?tall?2.7:5.4:lengths.dragon*size*.45),to);from.y=to.y+d*(.2-.5*behind(P.way.place(head,v),from));return (end-2.5-s)/P.pace
  },
  // Several times a second, also while nothing is drawn.
  tick(){
   if(!pass)return;const s=moment(clock()),{calls}=flights[pass.kind];
   if(s>halfTime[pass.kind]){hide();return}
   calls.forEach((at,i)=>{if(!pass.said[i]&&s>=at){pass.said[i]=true;if(s-at<1.3)say?.(pass.kind)}})
  },
  update(dt,t,{px=600,still=false}={}){
   flow=tock(dt);if(!pass)return;if(pass.way.to&&(pass.way.k+=dt/2.5)>=1)pass.way=pass.way.to;
   const P=pass,q=get(P.kind),s=moment(),end=halfTime[P.kind];q.own?.clear();if(Math.abs(s)>end){for(const c of q.list)c.mesh.visible=false;return}
   // Far away it comes out of the distance and goes back into it.
   const {size,calls}=flights[P.kind],k=P.small=size*Math.max(.02,ease(s,-end,-end+2.4)*(1-ease(s,end-2.4,end))),head=P.way.along(headAt(P.kind,s)),out=P.turned?-1:1,time=s+60,whale=P.kind==='whale',wave=still?.4:1;
   if(whale){
    q.list.forEach((c,i)=>{
     const p=pod[i],z=k*p.s,lag=p.lag*k,low1=p.y*k,near=p.near*k,beat=time*p.beat+i*1.9;
     const line=(d,to)=>{const x=head-lag-d,f=clamp(d/(9*z));P.way.place(x,to,w);to.addScaledVector(w,near+Math.sin(x*.05/k+i)*.8*k);to.y+=low1+Math.sin(x/(6.4*k)*.8)*.75*k*wave+Math.sin(beat-d/z*.34)*z*(.05+.72*f*f)*wave;return to};
     c.pose(line,z,{roll:-out*.5+Math.sin(time*.5+i)*.12*wave,beat,wave,bend:(x,y,z)=>{const r=Math.abs(x),tip=clamp((-4.4-z)/.8);return (r>1.02?Math.sin(beat*.8+.6+Math.min(0,z)*.35)*(r-1.02)*.42*clamp((z+4.4)/2.6):0)*wave+r*Math.sin(beat-1.9+(z+5)*.3)*.16*tip*wave}});
     c.mesh.visible=true;c.light?.(t%3600+i*40,ease(s,-end,-end+4)*(1-ease(s,end-4,end)))
    })
   }else{
    const c=q.list[0],open=Math.max(...calls.map(at=>ease(s-at,0,.22)*(1-ease(s-at,2,2.8))));
    const line=(d,to)=>{const x=head-d,f=ease(d,0,5*k)*.75+.25;P.way.place(x,to,w);to.addScaledVector(w,Math.sin(x/(4.6*k)+1-time*.5)*1.6*k*f*wave);to.y+=Math.sin(x/(3.5*k)-time*.9)*2.1*k*f*wave;return to};
    c.pose(line,k,{open:.09+.62*open,roll:-out*.3+Math.sin(time*.8)*.22*wave,time:t%3600});c.mesh.visible=true;P.open=open
   }
   q.own?.show(camera,px,t);
   if(q.dust)trail(q,P,dt,px)
  },
  end(){hide();for(const q of Object.values(made)){for(const c of q.list){c.mesh.removeFromParent();c.end()}q.school?.end();q.own?.end();if(q.dust){q.dust.mesh.removeFromParent();q.dust.mesh.geometry.dispose();q.dust.mesh.material.dispose()}}}
 };
 // Sparks fall from the body and stay behind for a while; a roar blows more of them.
 function trail(q,P,dt,px){
  const {mesh,n,life,move}=q.dust,pos=mesh.geometry.attributes.position,grain=mesh.geometry.attributes.grain,k=P.small,whale=P.kind==='whale',hold=whale?4.2:2.4;q.dust.owed+=dt*n/hold*.9;
  mesh.visible=true;mesh.material.uniforms.uPx.value=px;
  while(q.dust.owed>1){
   q.dust.owed--;const i=q.dust.next=(q.dust.next+1)%n,c=q.list[whale&&i%3===0?i%q.list.length:0],F=c.frames,breath=!whale&&P.open>.4&&i%2,j=breath?0:Math.floor((whale?.1+.85*Math.random():.06+.94*Math.random())*(c.count-1)),o=j*12,s=k*(whale?pod[q.list.indexOf(c)].s:1),r=Math.random()*tau,out=breath?.25:whale?1.1:.8,X=Math.cos(r)*out*s,Y=Math.sin(r)*out*s;
   const ahead=breath?(c.mouth||0)*s:0;pos.setXYZ(i,F[o]+F[o+3]*X+F[o+6]*Y+F[o+9]*ahead,F[o+1]+F[o+4]*X+F[o+7]*Y+F[o+10]*ahead,F[o+2]+F[o+5]*X+F[o+8]*Y+F[o+11]*ahead);life[i]=hold*(.55+.45*Math.random());const go=breath?(7+5*Math.random())*k:.35*k*Math.random();
   v.set(F[o+9]*go+F[o+3]*X*.5+F[o+6]*Y*.5,F[o+10]*go+F[o+4]*X*.5+F[o+7]*Y*.5-(breath?1.5*k:0),F[o+11]*go+F[o+5]*X*.5+F[o+8]*Y*.5).toArray(move,i*3);grain.setXYZW(i,0,(breath?.9:whale?.24+.42*Math.random()**2:.34+.5*Math.random())*k,Math.random(),life[i])
  }
  for(let i=0;i<n;i++){
   if(life[i]<=0){if(grain.getX(i))grain.setX(i,0);continue}
   life[i]-=dt;const u=clamp(life[i]/grain.getW(i));pos.setXYZ(i,pos.getX(i)+move[i*3]*dt,pos.getY(i)+(move[i*3+1]-(whale?0:.25*k))*dt,pos.getZ(i)+move[i*3+2]*dt);grain.setX(i,Math.max(0,Math.min(1,u*2.2)*Math.min(1,(1-u)*8+.15)*(.75+.25*Math.sin(life[i]*9+i))))
  }
  pos.needsUpdate=grain.needsUpdate=true
 }
}
