// One set of line icons for the whole game: 24 grid, 2 px stroke, round ends.
const paths={
 feed:'M5 8h14l-1 13H6L5 8ZM4 4h16v4H4zM9 14q3-4 6 0-3 4-6 0Zm0 0-1-1v2z',
 clean:'M3 10Q6 7 9 10T15 10T21 10M3 16Q6 13 9 16T15 16T21 16M16 2v5M13.5 4.5h5',
 book:'M2 12q8-12 16 0-8 12-16 0Zm16 0 4-5v10zM7 11v.5M10 7q4 5 0 10',
 shop:'M4 11v10h16V11M2 8l3-5h14l3 5q-1 5-5 2-2 3-5 0-3 3-5 0-4 3-5-2ZM9 21v-6h6v6',
 decor:'M12 21V4M12 16q-8 0-8-8M12 12q7 0 7-7M6 13l2-6M16 11l-1-5M5 21h14',
 library:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 swap:'M2 7h19l-5-5M22 17H3l5 5',
 boost:'M13 2 4 14h7l-1 8 9-12h-7Z',
 breed:'M12 21C2 14 1 8 5 5q4-3 7 1 3-4 7-1c4 3 3 9-7 16Z',
 dive:'M12 7v14M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4M4 13q0 8 8 8t8-8M8 11h8',
 work:'M3 8h18v12H3zM8 8V4h8v4M3 13h18M12 12v3',
 build:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15M15 6v15',
 water:'M12 2S5 10 5 14a7 7 0 1 0 14 0c0-4-7-12-7-12ZM9 14q0 3 3 3',
 plantAll:'M12 22V11Q1 12 2 3q10 0 10 8ZM12 15q0-9 10-9 0 9-10 9ZM6 22h12',
 collect:'M2 10h20l-3 11H5zM6 10l4-7m8 7-4-7M9 14v3m6-3v3',
 raise:'M2.2 17.4Q5 14.2 12 14.2T21.8 17.4M4.8 17.7 8 21h8l3.2-3.3M8.4 14.2Q9.6 10.6 8 7.2M8 7.2Q5.8 4.4 2.8 6.6M8 7.2Q4.8 7.6 4.2 10.6M8 7.2Q10.2 4.6 12.8 7M18 11V3M14.8 6 18 2.8 21.2 6',
 isle:'M12.4 13.4Q13.6 9 11.6 5.6M11.6 5.6Q9 2.4 5.4 5.2M11.6 5.6Q8 6 7 9.4M11.6 5.6Q14.4 2 18 4.6M11.6 5.6Q15.6 5.8 16.8 9M2.4 17Q5 13.4 12 13.4T21.6 17M4.6 17.2l3 3.4h8.8l3-3.4',
 back:'M15 4 7 12l8 8',
 next:'M9 4l8 8-8 8',
 up:'M12 20V5M5 12l7-7 7 7',
 down:'M12 4v15M5 12l7 7 7-7',
 close:'M5 5l14 14M19 5 5 19',
 help:'M8 8.6a4 4 0 1 1 6.2 3.3Q12 13.3 12 15.4M12 20v.1',
 expand:'M3 8V3h5M16 3h5v5M3 16v5h5M16 21h5v-5',
 shrink:'M3 8h5V3M16 3v5h5M3 16h5v5M16 21v-5h5',
 check:'M5 12.6 10 17.5 19.5 7',
 warn:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.6v5.2M12 16.4v.1',
 flag:'M6 22V3M6 4q6-3 12 1l-3 4 3 4q-6-4-12-1'
};
export const glyph=k=>'<svg class="sceneIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+paths[k]+'"/></svg>';

// Reserve the heading for a downward dismissal. Scrolls over the contents
// and presses on the close/return controls keep their native behaviour.
export function dismissSheet(sheet,heading,close){
 let start;
 sheet.addEventListener('pointerdown',e=>{
  start=null;
  if(!e.isPrimary||e.pointerType==='mouse'||e.target.closest('button,a')||!e.target.closest(heading))return;
  start={id:e.pointerId,x:e.clientX,y:e.clientY};
  sheet.setPointerCapture(e.pointerId)
 });
 sheet.addEventListener('pointercancel',()=>{start=null});
 sheet.addEventListener('pointerup',e=>{
  if(start?.id!==e.pointerId)return;
  const down=e.clientY-start.y,side=Math.abs(e.clientX-start.x);
  start=null;
  if(down>62&&down>side*1.6&&sheet.open)close()
 })
}
export function rewardTap(){
 if(navigator.vibrate&&matchMedia('(pointer:coarse) and (prefers-reduced-motion:no-preference)').matches)navigator.vibrate(12)
}
