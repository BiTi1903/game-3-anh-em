// The outer edges of a terrace stay free of planters. Keep the artwork
// inside that space, including when a second row of pots is unlocked.
const mill=`<path fill="#bd7751" d="M15 67l7-39h19l6 39z"/>
 <path fill="#fff1bd" d="M17 65l6-36h14l4 36z"/>
 <path fill="#cc6343" d="M13 32L31 12l18 20z"/>
 <path fill="#7d543f" d="M26 65V53a5 5 0 0110 0v12z"/>
 <g transform="translate(31 31)"><g class="blades">
 ${[0,90,180,270].map(a=>'<path transform="rotate('+a+')" stroke="#a67242" stroke-width="1.5" fill="#fff6dc" d="M0 0v-26h8l-2 19H0"/>').join('')}
 <circle r="4" fill="#975839" stroke="#f9dda0" stroke-width="2"/></g></g>`;
function canopy(autumn){
 const [shade,mid,light]=autumn?['#b84936','#f08837','#ffd05e']:['#bc5978','#ee8f9e','#ffd0c7'];
 return `<path stroke="#80504b" fill="none" stroke-width="5" d="M27 70Q42 47 25 22M33 51l16-25M31 45L9 39"/>
  ${[[18,32,13],[39,33,14],[51,24,10],[30,17,16],[12,24,9]].map(([x,y,r])=>
   '<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+shade+'"/><circle cy="-3" r="'+r+'" fill="'+mid+'"/><ellipse cy="-8" rx="'+r*.91+'" ry="6" fill="'+light+'"/><circle cx="-4" r="2" fill="'+light+'"/></g>').join('')}`
}
const glacier=[ [17,33],[31,55],[44,26] ].map(([x,h])=>
 '<g transform="translate('+x+' 66) rotate('+(x-31)+')"><path fill="#c7fffe" d="M-9 0v-'+(h-16)+'l9-16 9 16V0z"/><path fill="#71badf" d="M0 0v-'+h+'l9 16V0z"/><path fill="#acdeed" d="M-9 0l9-'+h+'V0z"/></g>').join('');
const palace=`<circle cx="30" cy="27" r="24" fill="none" stroke="#ffe4a2" stroke-width="2"/>
 <path fill="#564375" d="M8 66V49h8V34h9V17h10v17h9v15h8v17z"/>
 <path fill="#b190d4" d="M14 66V49h7V34h18v15h7v17z"/>
 ${[0,1,2].map(j=>'<g transform="translate(30 '+(19+15*j)+')"><path fill="#f3bd69" d="M-'+(11+7*j)+' 0Q-6 -2 0 -15Q6 -2 '+(11+7*j)+' 0z"/><path stroke="#fff2bc" stroke-width="3" d="M0 4v6"/></g>').join('')}
 <circle cx="30" cy="4" r="3" fill="#fffadc"/>`;
const peak=`<path fill="#6f86c0" d="M1 67L25 14l11 24 9-14 20 43z"/><path fill="#93abdf" d="M1 67L25 14l5 53z"/><path fill="#5a70a8" d="M45 24l-9 14 4 29h25z" opacity=".55"/>
 <path fill="#fff" d="M25 14l11 24-5 5-5-6-4 7-4-6-5 4zM45 24l9 19-5 4-4-5-5 4-1-10z"/>
 ${[[9,67,15],[53,67,17],[42,68,11]].map(([x,y,h])=>'<g transform="translate('+x+' '+y+')"><path fill="#2f7a68" d="M0-'+h+'l'+h*.42+' '+h*.62+'H'+-h*.42+'zM0-'+h*.66+'l'+h*.52+' '+h*.66+'H'+-h*.52+'z"/><path fill="#fff" d="M0-'+h+'l'+h*.2+' '+h*.3+'H'+-h*.2+'z"/></g>').join('')}`;
const places=[mill,canopy(false),canopy(true),glacier,palace,peak];
export function landmark(n){
 return '<svg class="orchardArt" viewBox="0 0 66 78" aria-hidden="true">'+
  '<ellipse cx="30" cy="66" rx="28" ry="6" fill="#32544f" opacity=".24"/>'+places[n]+
  '<path fill="'+['#719a50','#a95a81','#ca5e31','#aee1f5','#7769ba','#e6f3fd'][n]+'" d="M4 68Q8 52 18 63Q23 52 30 64Q40 55 43 63Q52 55 59 68Z"/>'+
  '<circle cx="17" cy="63" r="2" fill="#fff3b7"/><circle cx="44" cy="64" r="2" fill="#fff2cb"/></svg>'
}
