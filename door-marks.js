// The lock on a door that the character level has not opened yet, and the note that
// this player has seen the map of all doors. Light enough for the lobby to load at once.
import {symbol} from './symbols.js?v=0d1ad2426ba9';
import {isOpen,ladder,openLevel,paced} from './journey.js?v=0d1ad2426ba9';
import {levelOf} from './experience.js?v=0d1ad2426ba9';

// Greys the button and hangs "Cấp n" on it, or takes both away.
export function seal(button,user,key){
 const shut=!isOpen(user,key),old=button.querySelector('.sealTag'),text='Cấp\u00a0'+openLevel(key);
 button.classList.toggle('sealed',shut);
 if(!shut)old?.remove();
 else if(old?.textContent!==text){old?.remove();button.insertAdjacentHTML('beforeend','<span class="sealTag">'+symbol('lock')+'<span class="sealWord">Cấp&nbsp;</span>'+openLevel(key)+'</span>')}
 return shut
}
const seen=who=>'anh3.doorMap.v1.'+who;
// Once for each player who still has a door to open.
export function mapDue(user,who){
 try{return paced(user)&&ladder.some(([level])=>level>levelOf(user.xp))&&!localStorage.getItem(seen(who))}catch{return false}
}
export function mapSeen(who){
 try{localStorage.setItem(seen(who),'1')}catch{/* It is then shown again next time. */}
}
