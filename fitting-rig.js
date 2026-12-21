import {Group} from './three.module.min.js?v=e7161ecd0560';

// One skeleton per fitting room. A cached outfit owns only its attachments
// and joint transforms. Compatible limbs and blinking eyes are shared even
// on the first try of a new outfit. They never cross renderer boundaries.
export function fittingRig(clear){
 const bones=new Map(),parts=new Map(),shared=new WeakMap();
 const jointSet=new Set();
 function joint(name,parent,x=0,y=0,z=0){
  let node=bones.get(name);
  if(!node){
   node=new Group();bones.set(name,node);jointSet.add(node)
  }
  if(node.parent!==parent)parent.add(node);
  node.position.set(x,y,z);node.rotation.set(0,0,0);node.scale.setScalar(1);
  return node
 }
 function part(key,parent,build){
  let entry=parts.get(key);
  if(!entry){
   const node=build();
   entry={node,key,uses:0};parts.set(key,entry);shared.set(node,entry)
  }
  entry.uses++;
  if(entry.node.parent!==parent)parent.add(entry.node);
  return entry.node
 }
 function park(){
  const outfit=[];
  for(const node of bones.values()){
   const children=node.children.filter(child=>!jointSet.has(child));
   for(const child of children)node.remove(child);
   outfit.push({node,children,position:node.position.clone(),rotation:node.quaternion.clone(),scale:node.scale.clone()})
  }
  return outfit
 }
 function restore(outfit){
  for(const {node,children,position,rotation,scale} of outfit){
   node.position.copy(position);node.quaternion.copy(rotation);node.scale.copy(scale);
   for(const child of children)node.add(child)
  }
 }
 function release(outfit){
  const discarded=new Group();
  for(const {children} of outfit)for(const child of children){
   const part=shared.get(child);
   if(part){
    if(--part.uses)continue;
    parts.delete(part.key);shared.delete(child)
   }
   discarded.add(child)
  }
  clear(discarded)
 }
 return {joint,part,park,restore,release}
}
