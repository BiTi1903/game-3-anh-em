// The same vector paths scale to a small inline reaction and a full-size
// photo decal. No font dependency or asynchronous image on photo capture.
const ink='#442744',milk='#fff8e6',rose='#fb7991',gold='#ffc144',berry='#e54854',sky='#56d6ee';
const path=(d,fill='none',width=2.3,stroke=ink,fx='')=>({d,fill,width,stroke,fx});
const dot=(x,y,r,fill,fx='')=>path('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 -'+2*r+' 0',fill,0,ink,fx);
const glint=(x,y)=>path('M'+x+' '+y+'l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z','#fff691',1.5,ink,'gleam');
const cheeks=path('M13 42h5m28 0h5','none',4,rose);
const eyes=(x=21,y=34,r=3.6)=>[...new Set([x,64-x])].flatMap(i=>[dot(i,y,r,ink,'blink'),dot(i-.8,y-1.3,1.2,'white','blink')]);
const smile=path('M26 40q6 7 12 0');
const happy=path('M16 35q4-8 9 0m14 0q5-8 9 0','none',3.3);
const beak=path('M24 39Q32 30 40 39L32 45Z',gold);
const round=(color,d='M8 36Q9 13 32 13T56 36C62 62 3 62 8 36Z')=>path(d,color,2.7);
const cats=path('M29 37q3-2 6 0l-3 3z M32 40q-4 6-7 1m7-1q4 6 7 1',ink,2);
const charm=path('M32 61C16 53 26 44 32 51C38 44 48 53 32 61Z','#ff5274',1.8,ink,'giggle');
export const animalArt={
 chick:[round('#ffda58'),path('M24 17Q16 4 27 9Q31-3 36 9Q48 5 41 17Z',berry),path('M8 37Q-2 39 10 50L16 48M56 37Q66 39 54 50L48 48',gold),cheeks,happy,beak,glint(52,8)],
 cow:[path('M13 23Q4 19 11 6Q15 16 24 13M51 23Q60 19 53 6Q49 16 40 13',gold),path('M19 23Q0 11 4 26Q7 34 17 30M45 23Q64 11 60 26Q57 34 47 30','#8c5a48'),round(milk),path('M12 26Q14 18 26 15Q32 23 24 27T12 26M44 31Q49 25 54 30Q59 45 45 41Z','#644459',0),...eyes(21,33),path('M12 47C12 35 52 35 52 47S12 61 12 47Z','#ffa8ab'),dot(24,46,2.4,ink),dot(40,46,2.4,ink),path('M27 51q5 3 10 0')],
 puppy:[round('#e59545'),path('M19 15C5 8-2 40 9 37Q16 36 19 15M45 15C59 8 66 40 55 37Q48 36 45 15','#915039'),path('M28 25Q32 13 36 25L39 37C60 37 42 59 32 52C22 59 4 37 25 37Z',milk,0),...eyes(21,32,4),path('M27 42v8a5 6 0 0 0 10 0v-8',rose,2,ink,'giggle'),cats,glint(42,3)],
 piglet:[path('M9 31Q1 3 22 14M55 31Q63 3 42 14',rose),round('#ffb1b9'),path('M26 18Q37 18 34 10Q32 5 29 10Q27 14 38 11'),happy,cheeks,path('M21 42a11 7 0 1 0 22 0a11 7 0 1 0-22 0',rose),dot(28,42,1.8,ink),dot(36,42,1.8,ink),charm],
 duck:[round(milk),path('M15 18Q10 4 28 5Q46 1 48 14L44 20Z','#64bbee'),path('M15 16Q29 10 48 14L47 20Q29 16 17 22Z',milk),...eyes(22,32),cheeks,path('M17 38Q22 39 27 35Q32 32 37 35Q42 39 47 38Q51 47 32 47T17 38Z','#ff972d'),path('M24 42h16','none',1.6),path('M22 53L32 57L45 52L42 61L31 59L21 61Z','#5f91fc')],
 bunny:[round('#fff6f8','M12 32C0-3 21-8 26 21H38C42-9 63 0 52 32C76 64-10 64 12 32Z'),path('M15 12L19 23M48 12L45 23','none',5,'#ffb0c5'),...eyes(22,36),cheeks,cats,...[[13,21],[19,25],[16,31],[9,31],[7,25]].map(([x,y])=>dot(x,y,4.3,'#fc699f')),dot(13,26,3.5,gold,'gleam')],
 panda:[dot(15,15,10,ink),dot(49,15,10,ink),round(milk),path('M14 32C25 16 30 38 19 40Q9 41 14 32M50 32C39 16 34 38 45 40Q55 41 50 32',ink),dot(20,31,2,'white','blink'),dot(44,31,2,'white','blink'),cheeks,cats,path('M35 44Q39 50 55 49Q45 39 35 44Z','#76ce70',1.6),path('M33 45Q37 59 44 56Q44 48 33 45Z','#b3df4f',1.6)],
 fox:[round('#f87633','M12 32Q7 18 8 5L26 17L32 11L38 17L56 5Q57 18 52 32L60 42Q32 68 4 42Z'),path('M14 14L21 21L15 25ZM50 14L43 21L49 25Z','#913847',0),path('M7 41Q16 34 32 43Q48 34 57 41Q32 65 7 41Z',milk,0),path('M14 30l10 4-8 1m32-5-10 4 8 1',ink,2.5),cats,charm],
 orca:[path('M42 36Q54 36 52 21Q58 22 59 29L63 28Q63 45 48 46Z','#70abff'),round('#5685d9','M5 39C8 17 37 16 47 32Q53 44 58 41C47 62 5 60 5 39Z'),path('M7 45Q26 47 48 40L55 43Q33 64 7 45Z','#c7f9ff',0),path('M25 17Q11 13 18 8Q24 5 26 15Q29 0 36 7Q41 12 30 17',sky,1.8,ink,'drops'),...eyes(14,36,3).slice(0,2),dot(33,36,3,ink),dot(32,35,1,'white'),path('M20 40q4 5 8 0'),glint(44,9)],
 unicorn:[path('M12 19L4 9Q3 32 16 29M52 19L60 9Q61 32 48 29','#f9c5ff'),round('#fff0fd'),path('M8 33Q4 12 24 14Q39 3 53 24Q44 30 32 22Q30 33 21 26Z','#ac7df5'),path('M26 18L32 2L38 18Z','#ffe577'),path('M30 12l5-2M28 16l8-3','none',1.5,'#d68c20'),...eyes(22,36,4),cheeks,smile,glint(50,33),glint(11,40)],
 drake:[path('M16 20L9 12L12 12L14 4L17 13L25 14L21 21M48 20L55 12L52 12L50 4L47 13L39 14L43 21',gold),path('M18 25L2 17L6 33L16 38M46 25L62 17L58 33L48 38','#72dfb0'),round('#45cdaa'),path('M32 9L39 18L32 26L25 18Z','#ffe775'),...eyes(20,34),path('M12 28L25 31M52 28L39 31','none',3),path('M18 46Q17 37 32 38Q47 37 46 46Q43 57 32 52Q21 57 18 46Z','#dffabe',1.7),dot(27,42,1.5,ink),dot(37,42,1.5,ink),path('M27 47Q16 41 9 50T3 45M37 47Q48 41 55 50T61 45','none',2,'#af6023'),glint(32,45)],
 firebird:[round('#fc643a','M11 31L4 17L19 22Q13 14 20 7L28 15L32 2L39 15L49 5L46 22L60 17L53 31L62 31Q56 49 32 59Q8 49 2 31Z'),path('M9 35L22 36L15 26L28 31L32 18L36 31L49 26L42 36L55 35Q49 49 32 55Q15 49 9 35Z','#ffe576',0),path('M13 31Q22 34 25 38Q17 39 13 31M51 31Q42 34 39 38Q47 39 51 31',ink),beak,glint(32,12),glint(11,42),glint(53,42)]
};
export function animalSvg(key,name){
 const paths=animalArt[key].map(({d,fill,width,stroke,fx})=>'<path class="'+fx+'" d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>').join('');
 return '<svg class="sticker st-animal" role="img" aria-label="'+name+'" viewBox="0 0 64 64"><g stroke-linejoin="round" stroke-linecap="round">'+paths+'</g></svg>'
}
export function animalStamp(ctx,key){
 ctx.save();ctx.scale(ctx.canvas.width/68,ctx.canvas.height/68);ctx.translate(2,2);
 ctx.lineJoin=ctx.lineCap='round';
 for(const {d,fill,width,stroke} of animalArt[key]){
  const shape=new Path2D(d);
  if(fill!=='none'){ctx.fillStyle=fill;ctx.fill(shape)}
  if(width){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(shape)}
 }
 ctx.restore()
}
