// A suggestion shared by the three scenes. It never intercepts a game gesture.
export function landscapeTip(root){
 const portrait=matchMedia('(orientation:portrait) and (max-width:820px)');
 const key='anh3.landscape.v1';
 try{if(!portrait.matches||sessionStorage.getItem(key))return ()=>{}}catch{return ()=>{}}
 const note=document.createElement('div');
 note.className='rotateHint';
 note.innerHTML='<svg width="27" height="25" viewBox="0 0 28 25" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="10" width="22" height="13" rx="3"/><path d="M21 15v3M5 7q8-10 17-1M17 7h6V1"/></svg><span>Xoay ngang để nhìn rộng hơn</span><button type="button" aria-label="Đóng gợi ý">×</button>';
 let timer;
 function stop(){clearTimeout(timer);portrait.removeEventListener('change',dismiss);note.remove()}
 function dismiss(){
  try{sessionStorage.setItem(key,'1')}catch{}
  stop()
 }
 function show(){
  if(!root.isConnected)return;
  if(root.querySelector('dialog[open]')){timer=setTimeout(show,500);return}
  root.append(note);timer=setTimeout(dismiss,5500)
 }
 note.querySelector('button').onclick=dismiss;
 portrait.addEventListener('change',dismiss);
 timer=setTimeout(show,500);
 return stop
}
