// Rows of small pictures to choose from, for the two photo rooms.
import {paintSheet} from './wardrobe-thumbs.js?v=d605212ce3fa';
import {renderFood} from './food-art.js?v=d605212ce3fa';

const line=(fill,path)=>'<svg aria-hidden="true" viewBox="0 0 28 28" fill="'+fill+'" stroke="#412b47" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
export const propArt={
 none:line('#ffd4a3','<path d="M8 21 4 14q0-4 4-3l3 3V6q0-3 2.5-3T16 6q0-3 2.5-3T21 6q0-1.5 1.8-1.5T24.5 7v8q0 4-3 6v4H8Z"/>'),
 flower:line('#ff9ab0','<path d="M14 15v11m0-4q-6 1-7-4 6-1 7 4Zm0 0q6 1 7-4-6-1-7 4Z" fill="#73d596"/><circle cx="14" cy="4.5" r="3.6"/><circle cx="9" cy="8.5" r="3.6"/><circle cx="19" cy="8.5" r="3.6"/><circle cx="11" cy="13.5" r="3.6"/><circle cx="17" cy="13.5" r="3.6"/><circle cx="14" cy="9.5" r="2.8" fill="#ffd655"/>'),
 gift:line('#ff8f9d','<rect x="4" y="12" width="20" height="13" rx="2"/><rect x="2.5" y="8" width="23" height="5" rx="1.5"/><path d="M11.5 8h5v17h-5Z" fill="#ffd655"/><path d="M14 8Q5 7 8 3.5t6 4.5Q17 0 20 3.5T14 8Z" fill="#ffd655"/>'),
 balloon:line('#74c6ee','<path d="M9 16l5 11 5-11M14 17v10" fill="none"/><ellipse cx="8" cy="10" rx="5" ry="6.5" fill="#ff9ab0"/><ellipse cx="20" cy="10" rx="5" ry="6.5"/><ellipse cx="14" cy="8" rx="5.5" ry="7" fill="#ffd655"/>')
};
// The head seen the way the camera will stand.
const head=(look,extra='')=>line('#ffd4a3','<circle cx="14" cy="14" r="10"/>'+look+extra),hair='#914634';
export const angleArt=[
 head('<path d="M4 13Q5 3 14 3.5T24 13Q18 12 14 7 11 12 4 13Z" fill="'+hair+'"/><path d="M10.5 15v1.5m7-1.5v1.5M11.5 20q2.5 2 5 0"/>'),
 head('<path d="M5 18Q2 4 14 3.5q8 0 10 7Q17 11 13 8q-1 7-8 10Z" fill="'+hair+'"/><path d="M15.5 15v1.5m5.5-1.5v1.5M16.5 20q2 1.5 4 0"/>'),
 head('<path d="M23 18Q26 4 14 3.5q-8 0-10 7Q11 11 15 8q1 7 8 10Z" fill="'+hair+'"/><path d="M7 15v1.5m5.5-1.5v1.5M7.5 20q2 1.5 4 0"/>'),
 head('<path d="M4 15Q3 4 14 4t10 11Q14 20 4 15Z" fill="'+hair+'"/><path d="M10.5 20v.5m7-.5v.5"/>'),
 head('<path d="M4 14Q4 4 14 4t10 10q0 6-4 8-6-2-12 0-4-2-4-8Z" fill="'+hair+'"/>')
];
export const swatch=css=>'<i style="background:'+css+'"></i>';

// groups: {id, name, value, set, slot?, choices:[{i, name, art?, dish?}]}. With a
// wardrobe slot the picture comes from the drawn sheet of that hero.
export function pictureChoices(host,hero,groups){
 let open=groups[0];
 host.classList.add('picker');
 host.innerHTML='<div class="pickTabs" role="group" aria-label="Chọn phần muốn đổi">'+groups.map(g=>'<button type="button" data-pick="'+g.id+'">'+g.name+'</button>').join('')+'</div><div class="pickRow" role="group"></div>';
 const [tabs,row]=host.children;
 // Which end of the row of tabs still hides some.
 const edges=()=>{
  const left=tabs.scrollLeft,over=tabs.scrollWidth-tabs.clientWidth;
  tabs.classList.toggle('less',left>4);tabs.classList.toggle('more',left<over-4)
 };
 tabs.addEventListener('scroll',edges,{passive:true});
 new ResizeObserver(edges).observe(tabs);
 function mark(show){
  for(const b of row.children){
   const on=+b.dataset.opt===open.value;
   b.setAttribute('aria-pressed',String(on));
   if(on&&show)row.scrollLeft=b.offsetLeft-(row.clientWidth-b.offsetWidth)/2
  }
 }
 function draw(){
  const group=open;
  for(const b of tabs.children){
   const on=b.dataset.pick===group.id;
   b.setAttribute('aria-pressed',String(on));
   if(on)tabs.scrollLeft=b.offsetLeft-(tabs.clientWidth-b.offsetWidth)/2
  }
  row.setAttribute('aria-label',group.name);
  row.replaceChildren(...group.choices.map(({i,name,art,dish,off})=>{
   const b=document.createElement('button'),label=document.createElement('span');
   b.type='button';b.dataset.opt=i;b.disabled=!!off;label.textContent=name;
   b.innerHTML=group.slot||dish?'<canvas width="100" height="100" aria-hidden="true"></canvas>':art||'';
   b.append(label);
   if(dish)try{renderFood(b.firstChild,dish,true)}catch{b.firstChild.remove()}
   return b
  }));
  if(group.slot)paintSheet(hero,group.slot,paint=>{
   if(open===group)for(const b of row.children)paint?.(b.firstChild)
  },()=>{});
  mark(true)
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.pick){open=groups.find(g=>g.id===b.dataset.pick);draw();return}
  open.value=+b.dataset.opt;mark();open.set(open.value)
 });
 draw();
 return {
  set(id,value){groups.find(g=>g.id===id).value=value;if(open.id===id)mark(true)},
  disable(id,i){groups.find(g=>g.id===id).choices.find(c=>c.i===i).off=true;if(open.id===id)draw()}
 }
}
