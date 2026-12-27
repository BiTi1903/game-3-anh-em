// Shared prices, balances and rewards. Keep the same pictogram in every map: an
// amount is a picture and a number, and only the help pages spell the word out.
const labels={pearl:'ngọc',shell:'vỏ ốc',star:'sao',food:'phần ăn',feed:'cám viên',feed1:'cám rau',feed2:'cám tảo',feed3:'cám rồng',seed:'hạt hiếm',water:'lượt tưới',coin:'vàng',honey:'mật',egg:'trứng bí ẩn'};
const chip=(type,value,unit)=>'<span class="resource r-'+type+'" title="'+unit+'" aria-label="'+(value===''?unit:value+' '+unit)+'">'+
 '<i aria-hidden="true"></i>'+value+unseen((value===''?'':' ')+unit)+'</span>';
// Words that a screen reader, a search or a copy still finds, never on screen.
export const unseen=text=>'<small class="unit">'+text+'</small>';
// The unit is always there for a screen reader, a search or a copy, never on screen.
export function amount(type,value){
 if(typeof value==='number')value=value.toLocaleString('vi-VN');
 return chip(type,value,labels[type])
}
const words={'phần ăn':'food','phần':'food','ngọc cá':'pearl','ngọc biển':'pearl','ngọc':'pearl','vỏ ốc':'shell','hạt hiếm':'seed','hạt':'seed','sao':'star',
 'cám viên':'feed','cám rau':'feed1','cám tảo':'feed2','cám rồng':'feed3','vàng':'coin','lượt tưới':'water'};
// A dot belongs to the number only between its digits: "90. Phần dư" ends a sentence.
const number='\\d+(?:\\.\\d+)*',letter='[A-Za-zÀ-ỹ]',count='[+−-]?'+number+'(?:[–/]'+number+')?';
// Safari before 16.4 has no lookbehind and stops the whole game on one, so the
// character in front is matched and put back.
const units=new RegExp('(^|[^\\w,.À-ỹ])('+count+')(?: đến ('+number+'))? ('+Object.keys(words).join('|')+')(?!'+letter+'| (?:trăm|giống|mầm))','gi');
// "Cần 12 sao" becomes "Cần ★ 12". Tags and their attributes stay as they are.
export const withIcons=html=>String(html).replace(/(^|>)([^<]+)/g,(all,edge,text)=>edge+text.replace(units,(_,before,from,to,unit)=>before+chip(words[unit.toLowerCase()],to?from+'–'+to:from,unit)));
const plain=text=>String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// Write a line that is not markup, with its amounts as pictures.
export function writeLine(el,text){
 if(!el||el.dataset.line===text)return;
 el.dataset.line=text;el.innerHTML=withIcons(plain(text))
}
// One wrapped present for every prize, drawn in layout.css.
export const giftIcon=(size='')=>'<i class="giftIcon'+(size?' '+size:'')+'" aria-hidden="true"></i>';
