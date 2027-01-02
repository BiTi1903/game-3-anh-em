// Every upgrade shows the version in use beside the one it leads to, so the
// player sees what changes before paying. `rows` is [label, now, next].
import {plain} from './format.js?v=8775b02ae7a1';

const say=v=>typeof v==='number'?plain(v):v;
const side=({picture='',name},title,cls)=>'<figure class="'+cls+'"><figcaption>'+title+'</figcaption>'+picture+'<b>'+name+'</b></figure>';
export const arrow='<svg class="versusArrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/></svg>';
export const versusRows=rows=>'<ul class="versusRows"><li class="versusTop"><span></span><b>Hiện tại</b><i></i><em>Sau khi nâng</em></li>'+
 rows.map(([label,now,next])=>'<li'+(String(now)===String(next)?' class="same"':'')+'><span>'+label+'</span><b>'+say(now)+'</b>'+arrow+'<em>'+say(next)+'</em></li>').join('')+'</ul>';
export const versus=(now,next,rows=[])=>'<div class="versus">'+side(now,'Hiện tại','now')+arrow+side(next,'Sau khi nâng','next')+'</div>'+(rows.length?versusRows(rows):'');
