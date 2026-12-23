// A tap beside an open window closes it. The window hears the same `cancel` event
// as Esc and Android's Back button, so it always leaves through its own exit.
// `detail` is 'outside': windows with inner pages close at once instead of
// turning back one page. Add data-hold while a window must stay open.
const opened=new WeakMap();
const beside=(d,e)=>{
 const r=d.getBoundingClientRect();
 return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
};
export function dismissOutside(root=document){
 let pressed=null;
 new MutationObserver(list=>{
  for(const {target} of list)if(target.open)opened.set(target,performance.now())
 }).observe(root,{subtree:true,attributes:true,attributeFilter:['open']});
 // The press must also start outside: dragging a slider or a text selection out
 // of the window ends in a click on its backdrop.
 root.addEventListener('pointerdown',e=>{
  const d=e.target;
  // A window that has just appeared under a busy finger is not dismissed.
  pressed=e.isPrimary&&d.localName==='dialog'&&d.open&&beside(d,e)&&performance.now()-(opened.get(d)||0)>400?d:null
 },true);
 root.addEventListener('click',e=>{
  const d=pressed;pressed=null;
  if(!d||e.target!==d||!d.open||d.hasAttribute('data-hold')||!beside(d,e))return;
  e.stopPropagation();
  if(d.dispatchEvent(new CustomEvent('cancel',{cancelable:true,detail:'outside'})))d.close()
 },true)
}
