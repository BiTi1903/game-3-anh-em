import {symbol} from './symbols.js?v=e05e95bde3b7';
import {places} from './places.js?v=e05e95bde3b7';
import {isOpen,openLevel} from './journey.js?v=e05e95bde3b7';
import {tiers,crops} from './farm.js?v=e05e95bde3b7';
import {options} from './closet.js?v=e05e95bde3b7';
import {site} from './site.js?v=e05e95bde3b7';

// Đảo Kỳ Bí: one island in the lobby, and the page behind it with the three
// islands the player comes back to every day.
const art={farm:'app/windmill.webp',pets:'app/hatchling.webp',fish:'app/coral.webp'};
const about={farm:'Trồng và chế biến',pets:'Chăm và khám phá',fish:'Nuôi cá và lặn biển'};
const allPets=()=>options.find(o=>o.slot===32).list.length-1;

export const islesPage=()=>'<nav id="hobbies" aria-label="Các hòn đảo">'+Object.entries(places).map(([key,name],i)=>
 '<button data-act="'+key+'" style="--n:'+i+'"><img alt="" src="'+art[key]+'" width="560" height="560"><span class="placeName">'+name+'<small></small></span></button>').join('')+'</nav>';

// What the player has built there so far. Before the first visit: what it is for.
function progress(user,key){
 const f=user.farm,fish=user.aquarium?.fish?.length;
 if(key==='farm'&&f?.plots&&f.harvests)return tiers(f)+' tầng · '+crops.filter(c=>c.need<=f.harvests).length+' giống cây';
 if(key==='pets'&&f?.hatched?.length)return f.hatched.length+'/'+allPets()+' Pet';
 if(key==='fish'&&fish)return fish+' cá';
 return about[key]
}
function flag(host,text){
 const old=host.querySelector('.lifeFlag');
 if(!text){old?.remove();return}
 if(old?.textContent===text)return;
 const el=old||document.createElement('span');
 el.className='lifeFlag';el.textContent=text;
 el.classList.toggle('mealReady',text.includes('đói'));
 el.classList.toggle('aimed',text.startsWith('⚑'));
 if(!old)host.append(el)
}
const visiting=(user,key)=>isOpen(user,key)&&!site.closed.includes(key);

export function drawIsles(page,user,news){
 for(const b of page.querySelectorAll('#hobbies [data-act]')){
  const key=b.dataset.act,sealed=!isOpen(user,key),tag=b.querySelector('.sealTag');
  b.classList.toggle('sealed',sealed);
  if(sealed&&!tag)b.insertAdjacentHTML('beforeend','<span class="sealTag">'+symbol('lock')+'Cấp '+openLevel(key)+'</span>');
  else if(!sealed)tag?.remove();
  if(!b.disabled)b.querySelector('small').textContent=progress(user,key);
  flag(b,visiting(user,key)?news[key]:'')
 }
}
// The island in the lobby repeats the first piece of news and counts the rest.
export function drawGateway(button,user,news){
 const all=Object.keys(places).filter(key=>news[key]&&visiting(user,key)).map(key=>news[key]);
 flag(button,all.length>1?all[0]+' +'+(all.length-1):all[0]||'')
}
