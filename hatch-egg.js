import {petGrade} from './pet-traits.js?v=f676e5d9223a';

// Indexed by permanent species ID. The shell hints at the hatchling without
// creating a 3D model or showing its unlocked portrait in the nursery.
const designs=[
 null,
 ['fff6fb','ff94bd','halo'],['ffac46','dd561e','cat'],['f8fcff','efa7c9','bunny'],['fc5976','76ba49','berry'],
 ['ffe067','ec8c26','puffer'],['77ddd1','438a91','horn'],['6863bc','fcd478','fox'],['ff93bc','e14694','fin'],
 ['a8cfea','7190bc','trunk'],['ff9b34','773520','tiger'],['ffcb5b','df6325','mane'],['8accff','586ce7','horn'],
 ['ff9465','ee4153','bird'],['ff6452','a82f46','horn'],['97eeff','418ede','bird'],['ebad6f','894d37','deer'],
 ['579ae3','306bb0','whale'],['ffefd8','ec5560','fox'],['fff5df','ef9cb4','wing'],['46ded1','166f98','dragon'],
 ['ffe37c','d58129','eagle'],['f2ffeb','274a48','panda'],['da96ff','7861db','butterfly'],['83d6ad','148c83','turtle'],
 ['ffcada','fa6494','gill'],['ed8253','743b3f','panda'],['63d3b5','137799','peacock'],['bdd5ff','645493','owl'],
 ['5556a5','342965','ray'],['9eeebc','37956d','wing'],['ffab80','e45662','dragon'],['7762a7','382558','cat'],
 ['8fdcff','3f7fe0','dragon'],['ffd3d9','e4638a','mane'],['a9ecd6','2f9e98','turtle'],['ffc98a','f0607c','bird'],
 ['ff7a4d','5a1a2a','dragon'],['e6faff','5a9cf5','bird'],['ffc05a','a8521c','spikes'],['bff2cf','2fa877','spikes'],
 ['cdb8ff','7a4be0','horn'],['7aa2ff','ff9a76','spikes']
];
const gems=['#32ad78','#9652d1','#ffab13','#ed3f5f','#4762ea'];
const oval=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>';
const path=(d,c,edge='none',size=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+size+'" stroke-linejoin="round" stroke-linecap="round"/>';
const both=s=>s+'<g transform="translate(120 0) scale(-1 1)">'+s+'</g>';
const star=(x,y,r,c)=>'<path transform="translate('+x+' '+y+') scale('+r+')" fill="'+c+'" d="M0 -1Q.12 -.13 .84 0Q.12 .11 0 1Q-.14 .1 -.84 0Q-.12 -.13 0 -1"/>';
function features(kind,c,d){
 switch(kind){
 case 'bunny':return both(oval(45,25,9,22,c)+oval(45,22,5,15,d));
 case 'cat':case 'fox':case 'owl':return both(path('M29 51Q22 32 25 14Q42 17 53 32Z',c,d,2)+path('M30 39L30 21L44 28Z','#ffbbb9'));
 case 'deer':case 'horn':case 'dragon':return both(path('M43 37Q28 24 36 6Q39 22 51 22Z',kind==='deer'?d:'#ffe395','#cb853b',1.5)+path('M39 39Q25 22 13 28Q16 48 39 46Z',d));
 case 'halo':return '<ellipse cx="60" cy="16" rx="23" ry="7" fill="none" stroke="#ffbd2f" stroke-width="5"/>'+both(path('M39 74Q8 80 8 47Q18 56 23 53L19 43L43 55Z','#fffcec','#e5a1b4',1.2));
 case 'panda':case 'tiger':case 'trunk':return both(oval(33,36,kind==='trunk'?20:14,kind==='trunk'?25:14,d)+oval(32,36,9,9,'#ffa6a5'));
 case 'mane':return Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+' 60 55)">'+oval(60,21,15,13,d)+'</g>').join('');
 case 'berry':return both(path('M60 30Q35 23 46 9Q57 9 60 21Q61 8 70 6L67 25Z',d)+oval(25,53,15,8,'#a9f5ff')+oval(27,67,12,7,'#ffb5f0'));
 // Plates along the back of a dinosaur, small arms at the sides.
 case 'spikes':return both(path('M36 40L25 25L42 29Z',d)+path('M26 55L11 45L31 44Z',d)+path('M27 80L10 76L24 69Z',c,d,2))+path('M50 26L60 4L70 26Z',d);
 case 'puffer':return both(path('M52 28L35 13L35 35L13 30L25 51L10 56L29 71Z',d));
 case 'whale':return both(path('M60 32Q60 4 39 13M60 32Q60 10 55 7','none','#46c6ed',4)+oval(38,14,5,4,'#7bdeff')+oval(26,68,13,8,c));
 case 'fin':case 'ray':return both(path(kind==='ray'?'M43 83Q13 84 4 27Q39 35 53 50Z':'M38 53Q12 52 13 77L37 69Z',c,d,2))+path('M47 27Q50 8 72 9Q63 17 69 26Z',c);
 case 'gill':return both(path('M32 60L11 62M34 51L9 44M32 44L19 24','none',d,8));
 case 'turtle':return both(oval(29,70,16,10,d)+oval(32,82,10,7,c));
 case 'butterfly':case 'peacock':return both(path('M47 76C-4 97 1 62 20 58C-8 18 15 1 51 39Z',d)+oval(22,35,9,13,'#ffdd71')+oval(22,35,5,9,'#4adfd1')+oval(20,67,7,7,'#ff90bd'));
 default:return both(path('M44 74Q14 83 8 38L21 46L17 28L42 44Z',kind==='wing'?'#fff':c,d,2)+path('M30 61L17 51L32 55Z',d))+
  path(kind==='wing'?'M51 28L60 3L69 28Z':'M55 32Q37 18 43 8L55 19L58 4L66 17L81 10L68 31Z',kind==='wing'?'#ffd75c':d)
 }
}
let sequence=0;
export function hatchEgg(k){
 const [body,accent,kind]=designs[k],c='#'+body,d='#'+accent,tier=petGrade(k),jewel=gems[tier];
 const uid='shell'+(++sequence),rainbow=tier===4;
 const band=rainbow?'url(#'+uid+'r)':jewel;
 const patch=['panda','owl','tiger'].includes(kind)?both(oval(45,51,11,12,kind==='panda'?d:'#fffaeb')):'';
 const face=kind==='trunk'?path('M60 55Q52 76 68 65','none',d,9):
  ['owl','bird','eagle','peacock'].includes(kind)?path('M53 54L60 63L67 54L60 51Z','#ffac19','#bc6519'):
  path('M55 57Q60 63 65 57','none','#49243a',2);
 const forehead=kind==='tiger'||kind==='cat'?both(path('M41 28L48 39L49 25Z',d))+path('M54 22L60 37L66 22Z',d):star(60,34,6,'#fffbd1');
 return '<svg class="hatchEgg" viewBox="0 0 120 102" aria-hidden="true" focusable="false"><defs>'+
  '<radialGradient id="'+uid+'" cx=".37" cy=".29" r=".72"><stop stop-color="#fff"/><stop offset=".56" stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></radialGradient>'+
  (rainbow?'<linearGradient id="'+uid+'r"><stop stop-color="#ff4679"/><stop offset=".26" stop-color="#ffb72e"/><stop offset=".48" stop-color="#43dc96"/><stop offset=".72" stop-color="#38a1ff"/><stop offset="1" stop-color="#ac51f9"/></linearGradient>':'')+'</defs>'+
  oval(60,93,39,5,'#24456b1a')+oval(60,92,27,3,'#24335b29')+features(kind,c,d)+
  path('M60 20C80 20 95 47 95 65C95 103 25 103 25 65C25 47 40 20 60 20Z','url(#'+uid+')','#43306833',1.4)+
  patch+forehead+both(oval(45,51,5.7,7.1,'#362337')+oval(43.5,48.5,2.25,2.5,'white')+oval(46.6,54.5,1.3,1.3,'#ae8bba')+oval(38,60,5.8,3,'#ff7f95bb'))+face+
  path('M24 64L37 72L46 66L60 75L74 66L83 72L96 64C96 105 24 105 24 64Z',band,'#fffdf6',2)+
  path('M30 72Q57 98 91 73Q76 96 52 90Q34 86 30 72Z','#ffffff54')+
  both(oval(40,79,2,2,'white')+star(18,81,3+tier,jewel))+
  (tier?path('M60 69L69 78L60 88L51 78Z',band,'#fffddd',2)+star(60,78,5,'white'):'')+
  (tier>=2?both(star(16,19,6,'#ffb21e')+star(7,36,3,jewel)):'')+
  (tier>=3?path('M48 25L44 12L54 18L60 7L66 18L76 12L72 25Z','#ffcf43','#df8c19',1.5)+oval(60,19,3,3,jewel):'')+
  '<ellipse cx="42" cy="35" rx="7" ry="3.3" transform="rotate(-45 42 35)" fill="#ffffffb3"/></svg>'
}
