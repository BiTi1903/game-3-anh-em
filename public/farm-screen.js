// Native fullscreen is optional (notably on iPhone). The map layout
// can expand independently and always keeps its own exit control.
export function mapScreen(root,modal){
 const button=root.querySelector('[data-farm=fullscreen]');
 let native=false,disposed=false;
 const expanded=()=>root.classList.contains('focusMap');
 function show(on){
  root.classList.toggle('focusMap',on);
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label',on?'Thoát toàn màn hình':'Toàn màn hình');
  button.querySelector('path').setAttribute('d',on?
   'M3 8h5V3M16 3v5h5M3 16h5v5M16 21v-5h5':
   'M3 8V3h5M16 3h5v5M3 16v5h5M16 21h5v-5')
  if(!on&&native&&document.fullscreenElement===document.documentElement){
   native=false;document.exitFullscreen().catch(()=>{})
  }
 }
 function changed(){
  if(native&&!document.fullscreenElement){native=false;show(false)}
 }
 function cancel(e){
  if(e.target!==modal||!expanded())return;
  e.preventDefault();e.stopImmediatePropagation();show(false)
 }
 show(false);
 modal.addEventListener('cancel',cancel,true);
 document.addEventListener('fullscreenchange',changed);
 return {
  enable(active){
   button.hidden=!active;
   if(!active&&expanded())show(false)
  },
  toggle(){
   if(expanded()){show(false);return}
   show(true);
   if(!document.fullscreenElement&&document.fullscreenEnabled&&document.documentElement.requestFullscreen){
    document.documentElement.requestFullscreen().then(()=>{
     native=true;
     if(disposed||!expanded())show(false)
    }).catch(()=>{})
   }
  },
  dispose(){
   disposed=true;document.removeEventListener('fullscreenchange',changed);
   modal.removeEventListener('cancel',cancel,true);show(false)
  }
 }
}
