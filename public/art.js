export const defaults=['Chloe','Tiny','Luna','Rex'];
export const names=[...defaults], colors=['#ff78bb','#459fff','#b682ff','#62de93'];
const icons={plus:'M12 4v16M4 12h16',check:'M4 13l5 5L20 6',close:'M6 6l12 12M18 6L6 18',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',edit:'M4 16l-1 5 5-1L21 7l-4-4zM14 6l4 4',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q7 8 0 16',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',gear:'M10 2h4l.8 2.7 2.1 1.2 2.7-.7 2 3.5-2 2v2.6l2 2-2 3.5-2.7-.7-2.1 1.2L14 22h-4l-.8-2.7-2.1-1.2-2.7.7-2-3.5 2-2v-2.6l-2-2 2-3.5 2.7.7 2.1-1.2zM8.8 12a3.2 3.2 0 1 0 6.4 0 3.2 3.2 0 1 0-6.4 0',users:'M4 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M1 20v-1q0-5 7-5t7 5v1zM16 5a3.5 3.5 0 0 1 0 7m2 3q5 1 4 5h-3',target:'M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0M12 1v5m0 12v5M1 12h5m12 0h5M12 12h.01',book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15M6 9h2m-2 4h2m8-4h2m-2 4h2',copy:'M8 8h13v13H8zM3 16V3h13',door:'M10 3h10v18H10M2 12h12M9 7l5 5-5 5',swap:'M3 8h17l-4-4M21 16H4l4 4',pin:'M19 10q0 5-7 12Q5 15 5 10a7 7 0 0 1 14 0M10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',pause:'M8 5v14M16 5v14',reload:'M20 9a8 8 0 1 0 0 7M20 4v6h-6',star:'M12 2l3 6.5 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',bag:'M4 21V7h16v14zM9 9V6a3 3 0 0 1 6 0v3'};
const detail={
 coin:'<circle cx="12" cy="12" r="11" fill="#fe9700" stroke="#482913"/><circle cx="11.7" cy="11" r="9.8" fill="#ffdf21" stroke="#fff77a"/><circle cx="11.7" cy="11" r="7.4" fill="#ffbe00" stroke="#eb8400"/><path d="'+icons.star+'" transform="translate(4.2 3.5) scale(.63)" fill="#fff581" stroke="#fa9700"/>',
 gem:'<path d="M1 9l5-6h12l5 6-11 13Z" stroke="#142f79" stroke-width="2" fill="#079aff"/><path d="M1 9l5-6h12l5 6z" fill="#88ffff"/><path d="M7 9l5-6 5 6-5 13Z" fill="#22e1ff"/><path d="M7 9h10l-5-6zm-6 0h6L6 3z" fill="#edffff"/><path d="M17 9h6L12 22z" fill="#1764ec"/>',
 crown:'<path d="M2 6l5 4 5-7 5 7 5-4-3 13H5Z" fill="#ffe337" stroke="#ffa308" stroke-width="1.7"/><path d="M5 16h14" stroke="#f99700" stroke-width="2"/><path d="M10 11l2-3 2 3-2 3z" fill="#ff6924"/>'
};
export const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(detail[k]||'<path d="'+icons[k]+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>')+'</svg>';
// The button that leaves a game says where it leads, with the same arrow everywhere.
export const wayOut=to=>'<span class="wayOut">'+ic('prev')+to+'</span>';
export const item=i=>'<span class="item" style="--pos:'+(i%2*100)+'% '+(i>1?100:0)+'%"></span>';
export function face(i){return '<span class="face" style="--color:'+colors[i]+'"><canvas data-face="'+i+'" width="190" height="190"></canvas></span>'}
const cache=new Map();
const maxPortraits=(globalThis.navigator?.deviceMemory||4)<=4?6:12;
function remember(key,canvas){
 if(cache.size>=maxPortraits)cache.delete(cache.keys().next().value);
 cache.set(key,canvas);return canvas
}
let paint3d;
export function registerPortrait(draw){paint3d=draw}
function sprite(hero,look=[],armed=false){
 const key=hero+':'+armed+':'+look.join(',');if(cache.has(key)){const hit=cache.get(key);cache.delete(key);return remember(key,hit)}
 const c=document.createElement('canvas');c.width=720;c.height=740;
 paint3d(c,hero%2,look,armed);
 return remember(key,c)
}
export function drawHero(el,i,look,armed=false){const ctx=el.getContext('2d');ctx.clearRect(0,0,el.width,el.height);ctx.drawImage(sprite(i,look,armed),0,0,el.width,el.height)}
export function drawFaces(root,looks={}){root.querySelectorAll('canvas[data-face]').forEach(c=>{const h=+c.dataset.face;c.getContext('2d').clearRect(0,0,c.width,c.height);c.getContext('2d').drawImage(sprite(h,looks[h]),looks[h]?.length>=46?176:[158,123,161,117][h],looks[h]?.length>=46?145:87,369,369,0,0,c.width,c.height)})}
