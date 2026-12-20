// One hint per destination per visit. It never owns input or changes orientation.
const seen=new Set();
export function hintLandscape(root,scene){
 if(seen.has(scene)||!matchMedia('(orientation:portrait) and (max-width: 800px)').matches)return;
 seen.add(scene);
 const note=document.createElement('div');
 note.className='rotateNote';note.setAttribute('role','status');
 note.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="3"/><path d="M13 6V2l4 4M13 2Q21 2 22 7M6 14v2"/></svg>Xoay ngang để xem rộng hơn';
 root.querySelector('.rotateNote')?.remove();root.append(note);
 const hide=()=>{clearTimeout(timer);note.remove();root.removeEventListener('pointerdown',hide)};
 const timer=setTimeout(hide,3000);
 root.addEventListener('pointerdown',hide,{once:true})
}

const paths={
 feed:'M5 8h14l-1 13H6L5 8ZM4 4h16v4H4zM9 14q3-4 6 0-3 4-6 0Zm0 0-1-1v2z',
 clean:'M3 10Q6 7 9 10T15 10T21 10M3 16Q6 13 9 16T15 16T21 16M16 2v5M13.5 4.5h5',
 book:'M2 12q8-12 16 0-8 12-16 0Zm16 0 4-5v10zM7 11v.5M10 7q4 5 0 10',
 shop:'M4 11v10h16V11M2 8l3-5h14l3 5q-1 5-5 2-2 3-5 0-3 3-5 0-4 3-5-2ZM9 21v-6h6v6',
 decor:'M12 21V4M12 16q-8 0-8-8M12 12q7 0 7-7M6 13l2-6M16 11l-1-5M5 21h14',
 library:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 swap:'M2 7h19l-5-5M22 17H3l5 5',
 build:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15M15 6v15',
 water:'M12 2S5 10 5 14a7 7 0 1 0 14 0c0-4-7-12-7-12ZM9 14q0 3 3 3',
 plantAll:'M12 22V11Q1 12 2 3q10 0 10 8ZM12 15q0-9 10-9 0 9-10 9ZM6 22h12',
 collect:'M2 10h20l-3 11H5zM6 10l4-7m8 7-4-7M9 14v3m6-3v3'
};
export const glyph=k=>'<svg class="sceneIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.95"><path d="'+paths[k]+'"/></svg>';
