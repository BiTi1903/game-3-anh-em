import * as T from './three.module.min.js?v=1810c8986684';
import {joined} from './nest-far.js?v=1810c8986684';
// All the furniture of a home in a handful of draws. A home of three hundred
// pieces used to cost a phone nine hundred separate orders for every picture.
// Here every part keeps its own place, its own movement and exactly the same
// triangles, but parts with the same material go to the graphics chip together.
//  - A shape that stands there `many` times is sent once and drawn at each place.
//  - Every other shape is copied into one large set of buffers. Each corner knows
//    the number of its part, and a small texture holds the place of every part.
//  - From so far away that several corners fall into one dot of the screen, a shape is drawn
//    with fewer triangles over the same corners, see nest-far.js. Shadows keep the whole shape.
//  - Glass goes from the far end to the near one, and so must everything else that can
//    be looked through. All glass between two such things is one order, see panes().
// The piece in hand is still drawn by itself. The bodies stay in the scene
// for pointing and for the rest of the game; layer 1 only hides them from the camera.
export const kept=1;
const pixels=new T.Vector2(),w0=w=>Math.hypot(w[0],w[1],w[2]);
const many=4,spare=60000,names=['position','normal','color','surf'],kinds=['solid','leaf','off'],spot=new T.Vector3();
// The first gap that is large enough, and a gap given back joined to its neighbours.
export function gaps(size){
 let free=[[0,size]];
 return {
  take(n){const i=free.findIndex(g=>g[1]>=n);if(i<0)return -1;const g=free[i],at=g[0];g[0]+=n;g[1]-=n;if(!g[1])free.splice(i,1);return at},
  give(at,n){
   let i=free.findIndex(g=>g[0]>at);if(i<0)i=free.length;free.splice(i,0,[at,n]);
   if(free[i+1]&&at+n===free[i+1][0]){free[i][1]+=free[i+1][1];free.splice(i+1,1)}
   if(i&&free[i-1][0]+free[i-1][1]===at){free[i-1][1]+=free[i][1];free.splice(i,1)}
  },
  get list(){return free}
 }
}
const countOf=g=>(g.index||g.attributes.position).count;
// In the Unity app the large set of buffers is with Unity, see store() in unity-view.js. What
// is seen there goes by runs of neighbours: fewer orders, and nothing to say while only the
// camera turns. A gap of so many corners between two seen parts is drawn along.
const gap=6000;
// Every phone with WebGL 2 from the last years can do this. Another one draws piece by piece.
export const canPack=renderer=>!!renderer.isUnity||renderer.capabilities.isWebGL2&&!!renderer.getContext().getExtension('WEBGL_multi_draw');
export function furniture({scene,renderer,paint,lively=false}){
 const far=!!renderer.isUnity,step=far?1:4,gl=far?null:renderer.getContext(),group=new T.Group(),known=new Map(),shapes=new Map(),stacks=new Map(),frustum=new T.Frustum(),lens=new T.Matrix4(),m=new T.Matrix4(),eye=new T.Vector3(),ahead=new T.Vector3(),sides=new Float64Array(24);
 group.matrixAutoUpdate=false;scene.add(group);
 let store=null,turn=0,now='still',changed=false,cell=0,calm=0;
 // For the shadows a part belongs to one of two layers, see nest-shade.js. What moves
 // is live, and stays so for a moment after it has stopped.
 const rests=40;
 // ---- One set of buffers for the shapes that differ ---------------------------------
 // Written straight from the arrays of the models, without a second copy in memory.
 function write(buffer,at,data){gl.bindBuffer(gl.COPY_WRITE_BUFFER,buffer);gl.bufferSubData(gl.COPY_WRITE_BUFFER,at,data);gl.bindBuffer(gl.COPY_WRITE_BUFFER,null)}
 const empty=(bytes,to=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(to,b);gl.bufferData(to,bytes,gl.DYNAMIC_DRAW);gl.bindBuffer(to,null);return b};
 function close(){
  if(!store)return;
  for(const q of [...store.draws,...store.panes]){q.removeFromParent();q.geometry=null}
  store.geometry.store?.end();store.geometry.dispose();for(const b of store.buffers)gl.deleteBuffer(b);store.places.dispose();store=null
 }
 function open(corners,order,parts){
  close();
  const wide=Math.max(4,Math.ceil(Math.sqrt(parts*4)/4)*4),data=new Float32Array(wide*wide*4),places=new T.DataTexture(data,wide,wide,T.RGBAFormat,T.FloatType);
  const geometry=new T.BufferGeometry(),buffers=[];let ids,index;
  if(far){for(const name of names)geometry.setAttribute(name,{itemSize:3,count:corners,version:0});geometry.store=renderer.store(corners,order)}
  else{
   for(const name of names){const b=empty(corners*12);buffers.push(b);geometry.setAttribute(name,new T.GLBufferAttribute(b,gl.FLOAT,3,4,corners))}
   // An index buffer has to be born as one, and the renderer keeps its own list of what
   // is bound where: leave everything as it was.
   const was=gl.getParameter(gl.VERTEX_ARRAY_BINDING);gl.bindVertexArray(null);
   ids=empty(corners*4);index=empty(order*4,gl.ELEMENT_ARRAY_BUFFER);buffers.push(ids,index);gl.bindVertexArray(was);
   geometry.setAttribute('batchId',new T.GLBufferAttribute(ids,gl.FLOAT,1,4,corners));geometry.setIndex(new T.GLBufferAttribute(index,gl.UNSIGNED_INT,1,4,order))
  }
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),Infinity);
  const top=wide*wide/4;
  store={geometry,buffers,ids,index,places,data,corners:gaps(corners),order:gaps(order),parts:gaps(top),top,draws:[],panes:[]};
  for(const kind of kinds){
   const q=new T.Mesh(geometry,paint[kind+'Many']),n=top;
   // What the renderer asks of a T.BatchedMesh, which cannot give a place back.
   Object.assign(q,{isBatchedMesh:true,_matricesTexture:places,_multiDrawStarts:null,_multiDrawCounts:null,_multiDrawCount:0,frustumCulled:false,castShadow:true,receiveShadow:true,raycast(){}});
   q.seen={starts:new Int32Array(n),counts:new Int32Array(n),n:0};q.still={starts:new Int32Array(n),counts:new Int32Array(n),n:0};q.live={starts:new Int32Array(n),counts:new Int32Array(n),n:0};q.list=[];
   const use=({starts,counts,n})=>{q._multiDrawStarts=starts;q._multiDrawCounts=counts;q._multiDrawCount=n};
   q.onBeforeShadow=()=>use(q[now]);q.onBeforeRender=()=>use(q.seen);use(q.seen);
   store.draws.push(q);group.add(q)
  }
 }
 function pane(){
  const n=store.top,q=new T.Mesh(store.geometry,paint.glassMany);
  Object.assign(q,{isBatchedMesh:true,_matricesTexture:store.places,_multiDrawStarts:new Int32Array(n),_multiDrawCounts:new Int32Array(n),_multiDrawCount:0,frustumCulled:false,castShadow:false,receiveShadow:true,boundingSphere:new T.Sphere(new T.Vector3(),Infinity),raycast(){}});
  q.seen={starts:q._multiDrawStarts,counts:q._multiDrawCounts,n:0};
  store.panes.push(q);group.add(q);return q
 }
 function put(e){
  const g=e.mesh.geometry,n=g.attributes.position.count,k=countOf(g);
  const id=store.parts.take(1),at=id<0?-1:store.corners.take(n),from=at<0?-1:store.order.take(k);
  if(from<0){if(at>=0)store.corners.give(at,n);if(id>=0)store.parts.give(id,1);return false}
  e.slot={id,at,n,from,k};e.stale=true;if(far){store.geometry.store.put(e.slot,g,names);return true}
  names.forEach((name,i)=>write(store.buffers[i],at*12,g.attributes[name].array));
  write(store.ids,at*4,new Float32Array(n).fill(id));
  const order=new Uint32Array(k),own=g.index?.array;for(let i=0;i<k;i++)order[i]=at+(own?own[i]:i);
  write(store.index,from*4,order);return true
 }
 function drop(e){if(!e.slot)return;if(store){const {id,at,n,from,k,few}=e.slot;store.parts.give(id,1);store.corners.give(at,n);store.order.give(from,k);if(few)store.order.give(few.from,few.k)}e.slot=null}
 // ---- From afar --------------------------------------------------------------------------
 // The simpler order of a shape, made once, when it is first seen from so far away.
 function fewer(shape){return shape.few===undefined?shape.few=joined(shape.g,cell):shape.few}
 function thin(e){
  const ids=fewer(e.shape);if(!ids||!e.slot)return;const from=store.order.take(ids.length);if(from<0)return;
  e.slot.few={from,k:ids.length};if(far){store.geometry.store.order(e.slot,from,ids);return}
  const order=new Uint32Array(ids.length);for(let i=0;i<order.length;i++)order[i]=e.slot.at+ids[i];write(store.index,from*4,order)
 }
 const wanting=[];
 // A few of them in a picture, in the order in which they lie, so that they are neighbours again.
 function thinSome(){
  if(!wanting.length)return;const end=performance.now()+3;wanting.sort((a,b)=>(a.slot?.from??0)-(b.slot?.from??0));
  for(const e of wanting){if(e.shape.many)fewer(e.shape);else thin(e);if(performance.now()>end)break}
  wanting.length=0
 }
 // Room for all that stands here now and a little more, laid out afresh.
 function renew(){
  let corners=0,order=0,parts=0;const list=[];
  for(const e of entries())if(e.kind&&!e.shape.many){list.push(e);e.slot=null;corners+=e.mesh.geometry.attributes.position.count;order+=countOf(e.mesh.geometry);parts++}
  open(Math.ceil(corners*1.1)+spare,Math.ceil(order*1.8)+spare*3,Math.ceil(parts*1.2)+128);
  // What is drawn together lies together.
  if(far)list.sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind));
  for(const e of list)put(e)
 }
 // The runs of one kind, joined wherever its parts are neighbours.
 function chain(q){
  const {seen,still,live}=q;seen.n=still.n=live.n=0;let last=-1,left=Infinity;
  const add=(to,from,k)=>{if(to.n&&to.starts[to.n-1]+to.counts[to.n-1]===from)to.counts[to.n-1]+=k;else{to.starts[to.n]=from;to.counts[to.n++]=k}};
  for(const e of q.list.sort((a,b)=>a.slot.from-b.slot.from))add(e.live?live:still,e.slot.from,e.slot.k);
  for(const e of q.list.sort((a,b)=>a.shown.from-b.shown.from)){
   const {from,k}=e.shown;if(from!==last)left=Infinity;last=from+k;
   if(e.far===Infinity){left+=k;continue}
   if(seen.n&&left<=gap)seen.counts[seen.n-1]=from+k-seen.starts[seen.n-1];else{seen.starts[seen.n]=from;seen.counts[seen.n++]=k}left=0
  }
  q.visible=q.list.length>0
 }
 const entries=function*(){for(const b of known.values())yield* b.list};
 // ---- One shape at many places --------------------------------------------------------
 function stackOf(shape,kind){
  const key=shape.g.uuid+kind;let s=stacks.get(key);
  if(!s)stacks.set(key,s={shape,kind,mesh:null,room:0,list:[],was:[],n:0,live:false,before:false});return s
 }
 function grow(s,n){
  if(s.mesh){s.mesh.removeFromParent();s.mesh.dispose()}
  s.room=Math.max(8,Math.ceil(n*1.5));const q=s.mesh=new T.InstancedMesh(s.shape.g,paint[s.kind+'Many'],s.room);
  q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;q.raycast=()=>{};q.matrixAutoUpdate=false;
  q.onBeforeShadow=()=>{q.count=s.live===(now==='live')?s.list.length:0};q.onBeforeRender=()=>{q.count=s.n};s.was.length=0;group.add(q)
 }
 function release(s){s.shape.lean?.dispose();s.shape.lean=null;s.mesh?.removeFromParent();s.mesh?.dispose();s.mesh=null;s.room=0}
 // ---- Which parts are here ---------------------------------------------------------------
 function meet(b){
  const list=[],clear=[];
  b.traverse(mesh=>{
   if(seeThrough(mesh)&&!pack(mesh))clear.push(mesh);
   if(!mesh.isMesh)return;const g=mesh.geometry;let shape=shapes.get(g);if(!shape)shapes.set(g,shape={g,uses:0,many:false,heavy:countOf(g)>=36000});
   if(!g.boundingSphere)g.computeBoundingSphere();
   list.push({mesh,shape,part:mesh.parent===b?null:mesh.parent,kind:'',slot:null,stale:true,live:false,stirred:-Infinity,world:new T.Matrix4(),x:0,y:0,z:0,r:0,far:0,small:false,shown:null})
  });
  // Placed below, and only when something has moved.
  b.matrixWorldAutoUpdate=false;b.matrixWorldNeedsUpdate=false;
  const q={b,list,clear,at:new T.Matrix4().set(...Array(16).fill(NaN)),turn,placed:false,moved:-Infinity};known.set(b,q);return q
 }
 const pack=mesh=>!!paint.glassMany&&mesh.userData.key==='glass'&&mesh.material===paint.glass;
 function kindOf({mesh}){const {material}=mesh;return mesh.userData.key!=='solid'?pack(mesh)?'glass':'':material===paint.solid?'solid':material===paint.leaf?'leaf':material===paint.off?'off':''}
 function forget(q){
  for(const e of q.list){drop(e);e.mesh.layers.set(0);if(e.kind&&!--e.shape.uses)shapes.delete(e.shape.g)}
  q.b.matrixWorldAutoUpdate=true;known.delete(q.b)
 }
 function place(q){
  const {b}=q,at=q.at.elements;b.updateMatrix();const now=b.matrix.elements;let moved=false;
  for(let i=0;i<16;i++)if(at[i]!==now[i]){moved=true;break}
  if(moved){q.at.copy(b.matrix);b.matrixWorld.copy(b.matrix);if(q.placed)q.moved=turn;q.placed=true}
  const live=turn-q.moved<rests;
  for(const e of q.list){
   if(lively&&e.part?.matrixWorldNeedsUpdate)e.stirred=turn;
   const own=live||turn-e.stirred<rests;if(own!==e.live){e.live=own;changed=true}
   if(!moved&&!e.stale&&!e.part?.matrixWorldNeedsUpdate)continue;
   if(e.part)e.world.multiplyMatrices(b.matrix,e.part.matrix);else e.world.copy(b.matrix);
   e.mesh.matrixWorld.copy(e.world);if(e.part)e.part.matrixWorld.copy(e.world);
   const {center:c,radius}=e.shape.g.boundingSphere,w=e.world.elements;
   e.x=w[0]*c.x+w[4]*c.y+w[8]*c.z+w[12];e.y=w[1]*c.x+w[5]*c.y+w[9]*c.z+w[13];e.z=w[2]*c.x+w[6]*c.y+w[10]*c.z+w[14];e.r=radius*e.world.getMaxScaleOnAxis();
   if(e.slot){store.data.set(w,e.slot.id*16);store.places.needsUpdate=true}
   e.stale=false;e.fresh=true
  }
  for(const e of q.list)if(e.part)e.part.matrixWorldNeedsUpdate=false
 }
 // ---- Glass -------------------------------------------------------------------------------
 // The renderer paints what can be looked through by the depth of its middle. Glass keeps
 // exactly that order: wherever something else belongs in between, one order ends and the
 // next begins, and each stands in the line where its first pane would.
 const seeThrough=o=>(o.isMesh||o.isSprite||o.isPoints||o.isLine)&&!o.renderOrder&&(Array.isArray(o.material)?o.material.some(m=>m.transparent):!!o.material?.transparent);
 const glass=[],cuts=[];
 function cut(o){
  if(o.isSprite)spot.setFromMatrixPosition(o.matrixWorld);
  else{const {geometry:g}=o;if(!o.boundingSphere&&!g.boundingSphere)g.computeBoundingSphere();spot.copy((o.boundingSphere||g.boundingSphere).center).applyMatrix4(o.matrixWorld)}
  cuts.push(spot.applyMatrix4(lens).z)
 }
 const inSight=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
 function look(o){if(!o.visible||o===group||known.has(o))return;if(seeThrough(o))cut(o);for(const c of o.children)look(c)}
 function panes(){
  let used=0;
  if(glass.length){
   cuts.length=0;look(scene);for(const q of known.values())if(q.b.visible)for(const o of q.clear)if(o.layers.mask&1&&inSight(o))cut(o);
   cuts.sort((a,b)=>b-a);for(const e of glass)e.deep=spot.set(e.x,e.y,e.z).applyMatrix4(lens).z;
   glass.sort((a,b)=>b.deep-a.deep||a.mesh.id-b.mesh.id);
   let q=null,c=0;
   for(const e of glass){
    let split=!q;while(c<cuts.length&&cuts[c]>=e.deep){c++;split=true}
    if(split){q=store.panes[used++]||pane();q._multiDrawCount=0;q.visible=true;q.boundingSphere.center.set(e.x,e.y,e.z)}
    q._multiDrawStarts[q._multiDrawCount]=e.slot.from*step;q._multiDrawCounts[q._multiDrawCount++]=e.slot.k
   }
  }
  for(let i=0;i<(store?.panes.length||0);i++){const q=store.panes[i];if(i<used)q.seen.n=q._multiDrawCount;else q.visible=false}
 }
 const near=(a,b)=>a.far===b.far?0:a.far-b.far;
 return {
  group,
  // bodies: whatever stands in the home, after it has moved for this picture.
  update(bodies,camera){
   turn++;let crowded=false;
   for(const b of bodies){
    const q=known.get(b)||meet(b);q.turn=turn;
    for(const e of q.list){
     const kind=kindOf(e);if(kind===e.kind)continue;
     if(kind&&!e.kind){e.shape.uses++;if(kind!=='glass'&&e.shape.uses>=many)e.shape.many=true}else if(!kind&&!--e.shape.uses)e.shape.many=false;
     e.kind=kind;e.mesh.layers.set(kind?kept:0);e.stale=true
    }
   }
   for(const q of [...known.values()])if(q.turn!==turn)forget(q);
   for(const e of entries()){
    if(e.slot&&(!e.kind||e.shape.many))drop(e);
    else if(e.kind&&!e.slot&&!e.shape.many&&!crowded&&!(store&&put(e)))crowded=true
   }
   if(crowded)renew();
   for(const q of known.values())if(q.b.visible)place(q);
   camera.updateMatrixWorld();frustum.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,m.copy(camera.matrixWorld).invert()));eye.setFromMatrixPosition(camera.matrixWorld);frustum.planes.forEach((p,i)=>{p.normal.toArray(sides,i*4);sides[i*4+3]=p.constant});ahead.setFromMatrixColumn(camera.matrixWorld,2).negate();
   glass.length=0;for(const q of store?.draws||[])q.list.length=0;for(const s of stacks.values()){s.list.length=0;s.fresh=false;s.before=s.live;s.live=false}
   // How large one dot of the screen is, one metre ahead. Unity draws a little finer.
   const dot=2/(camera.projectionMatrix.elements[5]*(renderer.getDrawingBufferSize?.(pixels).y||1e4)*(far?1.3:1));
   let sum=0,count=0;
   for(const q of known.values())if(q.b.visible)for(const e of q.list)if(e.kind){
    let seen=true;for(let i=0;i<24;i+=4)if(sides[i]*e.x+sides[i+1]*e.y+sides[i+2]*e.z+sides[i+3]<-e.r){seen=false;break}
    // What is near comes first and hides the rest before it is painted.
    const w=e.world.elements;e.far=seen?(w[12]-eye.x)*ahead.x+(w[13]-eye.y)*ahead.y+(w[14]-eye.z)*ahead.z:Infinity;
    if(e.kind!=='glass'){
     // Not back and forth while somebody zooms: a little nearer than where it began.
     const reach=seen?dot*(e.far-e.r)*(far?1.1:.85):0;if(seen){sum+=reach;count++}if(seen&&!cell&&reach>(far?.014:.018))cell=Math.min(.04,reach*.96);
     if(seen&&cell)e.small=reach>=cell*w0(w)*(e.shape.heavy?.65:1)*(e.small?.92:1);
     if(e.small&&e.shape.few!==null&&(e.shape.many?!e.shape.few:!e.slot.few))wanting.push(e);
     if(!e.shape.many)e.shown=e.small&&e.slot.few||e.slot
    }
    if(e.kind==='glass'){if(seen)glass.push(e)}else if(e.shape.many){const s=stackOf(e.shape,e.kind);s.list.push(e);if(e.fresh)s.fresh=true;if(e.live)s.live=true}else store.draws[kinds.indexOf(e.kind)].list.push(e);
    e.fresh=false
   }
   // Much farther away than when the simpler shapes were made, and for a while: make them anew.
   if(cell&&cell<.04&&count&&sum/count>cell*1.5){if(++calm>20){
    calm=0;cell=Math.min(.04,sum/count*.9);wanting.length=0;
    for(const e of entries()){if(e.slot?.few){store.order.give(e.slot.few.from,e.slot.few.k);e.slot.few=null;e.shown=e.slot}e.shape.few=undefined;e.shape.lean?.dispose();e.shape.lean=null}
   }}else calm=0;
   panes();thinSome();
   if(far)for(const q of store?.draws||[])chain(q);
   else for(const q of store?.draws||[]){
    q.list.sort(near);q.seen.n=q.still.n=q.live.n=0;
    for(const e of q.list){const {from,k}=e.slot,to=e.live?q.live:q.still;to.starts[to.n]=from*4;to.counts[to.n++]=k;if(e.far<Infinity){q.seen.starts[q.seen.n]=e.shown.from*4;q.seen.counts[q.seen.n++]=e.shown.k}}
    q.visible=q.list.length>0
   }
   for(const [key,s] of stacks){
    const {list}=s;if(s.live!==s.before)changed=true;if(!list.length){if(!shapes.has(s.shape.g)||!s.shape.many){release(s);stacks.delete(key)}else if(s.mesh)s.mesh.visible=false;continue}
    if(far)s.n=list.length;else{list.sort(near);s.n=list.findIndex(e=>e.far===Infinity);if(s.n<0)s.n=list.length}
    if(list.length>s.room)grow(s,list.length);
    const few=s.shape.few&&list.every(e=>e.small||e.far===Infinity);if(few&&!s.shape.lean){const g=s.shape.lean=new T.BufferGeometry();Object.assign(g.attributes,s.shape.g.attributes);g.boundingSphere=s.shape.g.boundingSphere;g.setIndex(new T.BufferAttribute(s.shape.few,1))}s.mesh.geometry=few?s.shape.lean:s.shape.g;s.mesh.visible=true;if(far){s.mesh.unseen=list.every(e=>e.far===Infinity);s.mesh.stirs=s.live}
    if(s.fresh||list.length!==s.was.length||list.some((e,i)=>e!==s.was[i])){
     list.forEach((e,i)=>s.mesh.instanceMatrix.array.set(e.world.elements,i*16));s.mesh.instanceMatrix.needsUpdate=true;s.was=list.slice()
    }
   }
  },
  // Which layer of the shadows is drawn next: 'still' or 'live'.
  shade(which){now=which},
  // Has a part gone from one layer to the other since the last time somebody asked?
  get shifted(){const was=changed;changed=false;return was},
  // Is anything in the live layer? Then its shadow moves along with it.
  get stirs(){return !!store?.draws.some(q=>q.live.n)||[...stacks.values()].some(s=>s.live&&s.list.length)},
  // The chip has lost everything: lay it all out again before the next picture.
  lost(){store=null;for(const e of entries())e.slot=null;for(const q of [...group.children])if(q.isBatchedMesh)q.removeFromParent()},
  end(){for(const q of [...known.values()])forget(q);for(const s of stacks.values())release(s);stacks.clear();close();group.removeFromParent()}
 }
}
