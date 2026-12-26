// A small sign for each season: a peach blossom, a sunflower, a maple leaf, a snowman.
const petals=(n,r,fn)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return fn(+(24+Math.sin(a)*r).toFixed(1),+(24-Math.cos(a)*r).toFixed(1),Math.round(i*360/n))}).join('');
const emblems={
 xuan:petals(5,10.5,(x,y,a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="8.2" ry="9.6" transform="rotate('+a+' '+x+' '+y+')" fill="#ff9dbf"/>')+petals(5,4.5,(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="1.7" fill="#c93f70"/>')+'<circle cx="24" cy="24" r="4" fill="#ffd45e"/>',
 ha:petals(12,14,(x,y,a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="4" ry="7.5" transform="rotate('+a+' '+x+' '+y+')" fill="#ffc531"/>')+'<circle cx="24" cy="24" r="9.5" fill="#7a4a2c"/>'+petals(6,4.8,(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="1.3" fill="#b87a48"/>'),
 thu:'<path d="M24 4l4 8 7-3-2 8 11 0-6 7 5 5-13 3-6 3-6-3-13-3 5-5-6-7 11 0-2-8 7 3z" fill="#ef7432"/><path d="M24 13v31M24 30l9-8M24 30l-9-8" fill="none" stroke="#a63f17" stroke-width="2" stroke-linecap="round"/>',
 dong:'<circle cx="24" cy="33" r="12" fill="#e4effb"/><circle cx="24" cy="17" r="9" fill="#f4f9ff"/><path d="M15.5 23.5q8.500 5 17 0l.5 4q-9 4.500-18 0z" fill="#e2403a"/><circle cx="21" cy="15.500" r="1.400" fill="#3a3540"/><circle cx="27" cy="15.500" r="1.400" fill="#3a3540"/><path d="M24 17.500l7 1.800-7 1.200z" fill="#f08a3c"/><circle cx="24" cy="33" r="1.500" fill="#3a3540"/><circle cx="24" cy="38.500" r="1.500" fill="#3a3540"/>'
};
export const emblem=k=>'<svg class="nsEmblem" aria-hidden="true" viewBox="0 0 48 48">'+emblems[k]+'</svg>';
