import {art} from './farm-art.js?v=e5adaa8e8d1e';
import {crops} from './farm.js?v=e5adaa8e8d1e';
import {unseen} from './resources.js?v=e5adaa8e8d1e';
// A crop, a feed or a dish goes by its picture. Its name stays for a screen
// reader and the pointer, and the page behind every "?" spells it out.
export {unseen};
export const cropTag=(i,count='')=>'<span class="cropTag" title="'+crops[i].name+'">'+art(i)+unseen(crops[i].name+' ')+count+'</span>';
// One line of the page behind "?": the picture, its name, what it is for and
// how to earn it.
export const legendRow=({icon,name,what,how,have})=>'<li><span class="wordIcon">'+icon+'</span><div><b>'+name+'</b><p>'+what+'</p>'+(how?'<p class="how"><i>Cách kiếm</i>'+how+'</p>':'')+'</div>'+(have==null?'':'<strong aria-label="Đang có '+have+'">'+have+'</strong>')+'</li>';
export const legend=(rows,title='')=>(title?'<h3 class="legendTitle">'+title+'</h3>':'')+'<ul class="legend">'+rows.map(legendRow).join('')+'</ul>';
