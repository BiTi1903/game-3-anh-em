// Pictograms use wardrobe slot IDs, independent of the order of the groups.
const face='<ellipse cx="14" cy="14" rx="10" ry="11" fill="#ffddbc"/>';
const art={
 10:'<path fill="white" d="M2 15Q14-2 26 15 14 30 2 15Z"/><circle cx="14" cy="14" r="5" fill="#73c5ef"/><path d="M14 12v4M4 12l-2-3m8-1L9 5m14 7 2-3"/>',
 11:'<circle cx="14" cy="14" r="11" fill="#73e4cf"/><circle cx="14" cy="14" r="6" fill="#524584"/><circle cx="11" cy="10" r="3" fill="white" stroke="none"/><path d="M18 18h1" stroke="white"/>',
 12:face+'<path d="M10 13v2m8-2v2m-6 4q2 2 4 0M5 9Q13 9 15 4q2 4 8 5" />',
 13:'<path fill="#ffccaa" d="M11 4q1 6-5 11-4 5 3 6l5 2 5-2q7-1 3-6-6-5-5-11"/><path d="M9 18h1m8 0h1"/>',
 14:'<path fill="#f87798" d="M2 14Q9 4 14 9q5-5 12 5-11 16-24 0Z"/><path d="M3 14q11 2 22 0"/><path d="M12 18h3" stroke="#ffc7d4"/>',
 15:'<path fill="#c58061" d="M4 24V6l7-3 6 17Z"/><path fill="#ffbb8b" d="M5 24 14 3l7 4-10 17Z"/><path fill="#ffe5c6" d="M4 24 22 10l4 7-16 8Z"/><path d="M9 21h.2"/>',
 16:face+'<path d="M10 12v1m8-1v1"/><path stroke="#f68087" stroke-width="4" d="M7 16h2m10 0h2"/>',
 17:'<path fill="#955039" d="M3 11Q11 1 25 10 13 9 5 14Z"/><path d="M5 20q8-7 17-1m-8-1v4"/>',
 18:'<g fill="#87dcfa"><circle cx="8" cy="15" r="5.5"/><circle cx="20" cy="15" r="5.5"/></g><path d="M13 14q1-2 2 0M2 12l1-5m23 5-1-5"/><path stroke="white" d="m6 14 2-2m10 2 2-2"/>',
 19:'<path fill="#f294a8" d="M5 17Q3 5 14 5t9 12Z"/><path fill="#ffda77" d="M4 15h20l2 4Q14 25 2 19Z"/><path d="M12 6q-3 2-3 6"/>',
 25:'<g fill="#ffc65c"><circle cx="8" cy="6" r="3"/><circle cx="20" cy="6" r="3"/></g><path d="M8 9v6m12-6v6"/><g fill="#ff93b9"><circle cx="8" cy="19" r="5"/><circle cx="20" cy="19" r="5"/></g>',
 26:'<path stroke="#a96024" stroke-width="3" d="M3 5q11 30 22 0"/><path fill="#ff86a7" d="M14 16c-4-6-11 0 0 8 11-8 4-14 0-8Z"/>',
 27:'<path d="M10 6V3h8v3"/><rect fill="#74c6ee" x="5" y="6" width="18" height="19" rx="6"/><rect x="8" y="15" width="12" height="7" rx="2" fill="#ffe387"/><path d="M12 10h4"/>',
 28:'<path fill="#d3f6ff" d="M14 22Q2 22 2 4q12 3 12 14Q14 7 26 4q0 18-12 18Z"/><path d="m4 13 5 3m15-3-5 3"/><path fill="#ffabda" d="m14 13 4 5-4 6-4-6Z"/>',
 33:'<path fill="#875132" d="M14 16C6 9 10 22 2 16q4 11 12 4 8 7 12-4-8 6-12 0Z"/><circle cx="14" cy="11" r="6" fill="#ff6868"/>',
 34:'<path fill="#ffa6bc" d="M5 22Q1 8 4 4l8 6h4l8-6q3 4-1 18Q21 13 14 13T5 22Z"/>',
 35:'<path fill="#b6a5ff" d="M2 7q4-1 12 4 8-5 12-4-1 18-12 12Q3 25 2 7Z"/><path fill="white" d="M6 12q5 0 5 4-5 0-5-4Zm16 0q-5 0-5 4 5 0 5-4Z"/>',
 36:'<path fill="#85eed3" d="M7 15a7 7 0 1 1 14 0"/><ellipse cx="14" cy="16" rx="12" ry="5" fill="#bdb3ff"/><path d="M8 16h.1m6 1h.1m6-1h.1M4 3v5M2 5h4m5 19h6"/>',
 39:'<path fill="#ffcfaa" d="M6 13Q4 3 15 3q12 1 5 14c-4 4-1 8-8 8q-6 0-5-6"/><path d="M10 11q1-6 6-3 5 3-3 9l-1 2"/>',
 40:'<path fill="#932d56" d="M4 9h20C22 26 6 26 4 9Z"/><path fill="white" d="M5 9h18l-3 4H8Z"/><path fill="#ff95aa" d="M8 19q6-6 12 0-6 6-12 0Z"/>',
 41:'<path d="M7 10V6q0-5 4-2m10 6V6q0-5 4-2"/><path fill="#7de7f0" d="m7 9 5 7-5 8-5-8Zm14 0 5 7-5 8-5-8Z"/>',
 42:'<path d="M2 4q2 9 12 12Q24 13 26 4"/><path fill="#8da6ff" d="m14 12 6 5-6 8-6-8Z"/><path d="M9 17h10"/>',
 43:'<path fill="#ffd266" d="M5 22 2 7l7 5 5-9 5 9 7-5-3 15Z"/><path d="M5 19h18"/><path fill="#fc7199" d="m14 11 2 3-2 3-2-3Z"/>',
 44:'<circle cx="14" cy="14" r="9" stroke-width="5"/><circle cx="14" cy="14" r="9" stroke-width="2" stroke="#ffe57e"/><path fill="#f48fa8" d="m19 13 6 6-6 6-6-6Z"/>',
 45:'<path fill="#ffcd69" d="M3 17 9 7h13l4 10-6 4H4Z"/><path d="M3 17h16l3-10m-3 10 1 4"/><path stroke="white" d="m10 11 4-1"/>'
};
// The picture of one slot, or nothing for a slot that has no picture here.
export const slotArt=slot=>art[slot]?'<svg aria-hidden="true" viewBox="0 0 28 28" stroke="#47354f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+art[slot]+'</svg>':'';
export function slotRail(types,choices,slot,title){
 let rail=types.querySelector('.slotRail');
 if(!rail||rail.dataset.start!==String(choices[0].slot)){
  types.innerHTML='<button class="railStep" aria-label="Cuộn sang trái">‹</button>'+
   '<div class="slotRail" role="group" aria-label="Nhóm trang phục" data-start="'+choices[0].slot+'">'+choices.map(q=>
    '<button data-room="slot" data-opt="'+q.slot+'">'+slotArt(q.slot)+title(q)+'</button>'
   ).join('')+'</div><button class="railStep" aria-label="Cuộn sang phải">›</button>';
  rail=types.querySelector('.slotRail');
  const move=direction=>rail.scrollBy({left:direction*(rail.clientWidth+5),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  types.firstElementChild.onclick=()=>move(-1);
  types.lastElementChild.onclick=()=>move(1);
  rail.onscroll=()=>railEdges(rail);
  rail.previousElementSibling.disabled=true
 }
 for(const button of rail.children){
  const selected=+button.dataset.opt===slot;
  button.classList.toggle('set',selected);
  button.setAttribute('aria-pressed',String(selected))
 }
}
export function railEdges(rail){
 if(!rail?.isConnected)return;
 rail.previousElementSibling.disabled=rail.scrollLeft<=1;
 rail.nextElementSibling.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1
}
