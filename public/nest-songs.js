// The songs that can be played on the instruments of Tổ Ấm. Every tune is older
// than its copyright: the composer died more than seventy years ago, or it is a
// folk song. The notes and the plain left hand are written out here. No recording
// of anybody else is used.
//
// A line of notes: 'e5:2' is a note and its length in units, a note without a
// length keeps the last one, 'r' is a rest and 'c4+e4' sounds together. `step` is
// how long one unit lasts in seconds and `rush` how much shorter it is at the end.
// Append only: the best result of a player is kept by the id.
const sharp={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
export const midi=name=>{const q=/^([a-g])([#b]?)(\d)$/.exec(name);if(!q)throw Error('Nốt lạ: '+name);return sharp[q[1]]+(q[2]==='#'?1:q[2]==='b'?-1:0)+12*(Number(q[3])+1)};
// [[start, midi, length], …] of one hand, in units.
export function line(text,from=0){
 const out=[];let at=from,long=1;
 for(const word of text.replace(/\|/g,' ').trim().split(/\s+/)){
  const [name,given]=word.split(':');if(given!==undefined)long=Number(given);
  if(!(long>0))throw Error('Độ dài lạ: '+word);
  if(name!=='r')for(const key of name.split('+'))out.push([at,midi(key),long]);
  at+=long
 }
 return {notes:out,end:at}
}
const kinds={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],dim:[0,3,6]};
// The bass near the second C, the chord around middle C.
function voices(name){
 const [,root,kind,,low]=/^([A-G][#b]?)(m7|m|7|dim)?(\/([A-G][#b]?))?$/.exec(name)||[];if(!root)throw Error('Hợp âm lạ: '+name);
 const base=midi(root.toLowerCase()+3)%12,bass=midi((low||root).toLowerCase()+3)%12;
 return {bass:bass<4?bass+48:bass+36,fifth:(base+7)%12<4?(base+7)%12+48:(base+7)%12+36,top:kinds[kind||''].map(n=>(base+n)%12).map(n=>n<5?n+60:n+48).sort((a,b)=>a-b)}
}
// Ways to play a chord that lasts n units: [when, notes].
const hands={
 waltz:(v,n,e)=>Array.from({length:Math.round(n/e)},(_,i)=>[i*e,i%3?v.top.slice(-3):[v.bass]]),
 march:(v,n,e)=>Array.from({length:Math.round(n/e)},(_,i)=>[i*e,i%2?v.top.slice(-3):[i%4?v.fifth:v.bass]]),
 roll:(v,n,e)=>{const up=[v.bass,...v.top.slice(0,3)],wave=[0,1,2,3,2,1];return Array.from({length:Math.round(n/e)},(_,i)=>[i*e,[up[wave[i%6]]]])},
 rest:(v,n)=>[[0,[v.bass,...v.top.slice(0,3)]]],
 open:(v,n,e)=>n>e?[[0,[v.bass]],[e,v.top.slice(0,3)]]:[[0,[v.bass,...v.top.slice(0,2)]]]
};
function chords(how,every,text,from=0){
 const out=[];let at=from,long=4;
 for(const word of text.replace(/\|/g,' ').trim().split(/\s+/)){
  const [name,given]=word.split(':');if(given!==undefined)long=Number(given);
  if(name!=='r'){const v=voices(name);for(const [t,keys] of hands[how](v,long,every))for(const m of keys)out.push([at+t,m,long-t])}
  at+=long
 }
 return {notes:out,end:at}
}
const song=(id,name,by,group,level,step,right,left,o={})=>({id,name,by,group,level,step,right,left,...o});
const again=(text,n=2)=>Array(n).fill(text).join(' ');

// ---- pieces that come back inside a song
const elise='e5:1 d#5 | e5 d#5 e5 b4 d5 c5 | a4:3 c4:1 e4 a4 | b4:3 e4:1 g#4 b4 | c5:3 e4:1 e5 d#5 | e5 d#5 e5 b4 d5 c5 | a4:3 c4:1 e4 a4 | b4:3 e4:1 c5 b4 |';
const A='a2:1 e3 a3 r:3 ',Eh='e2:1 e3 g#3 r:3 ',eliseLow='r:2 | r:6 | '+A+Eh+A+'r:6 '+A+Eh;
const turca='b4:1 a4 g#4 a4 | c5:4 d5:1 c5 b4 c5 | e5:4 f5:1 e5 d#5 e5 | b5 a5 g#5 a5 b5 a5 g#5 a5 | c6:4 ';
const major='a5:2 b5 | c#6:4 a5:2 b5 | c#6 b5 a5 g#5 | f#5 g#5 a5 b5 | g#5 e5 a5 b5 | c#6:4 a5:2 b5 | c#6 b5 a5 g#5 | f#5 b5 g#5 e5 | a5:4 ';
const troll='b3:1 c#4 d4 e4 f#4 d4 f#4:2 | f4:1 c#4 f4:2 e4:1 c4 e4:2 | b3:1 c#4 d4 e4 f#4 d4 f#4 b4 | a4 f#4 d4 f#4 a4:4 |',trollUp='f#4:1 g#4 a#4 b4 c#5 a#4 c#5:2 | d5:1 a#4 d5:2 c#5:1 a#4 c#5:2 | f#4:1 g#4 a#4 b4 c#5 a#4 c#5:2 | d5:1 a#4 d5:2 c#5:4 |';
const higher=text=>text.replace(/([a-g][#b]?)(\d)/g,(_,n,o)=>n+(Number(o)+1));
const rag='d4:1 d#4 | e4 c5:2 e4:1 c5:2 e4:1 c5:6 c5:1 d5 d#5 | e5 c5 d5 e5:2 b4:1 d5:2 | c5:6 ',ragLow='r:2 | C:4 C7 | F C | C G7 | C:8 |';
const galop='c5:4 | d5:1 f5 e5 d5 | g5:2 g5 | g5:1 a5 e5 f5 | d5:2 d5 | d5:1 f5 e5 d5 | c5 c6 b5 a5 | g5 f5 e5 d5 |';
const swan='e5:4 a4:1 b4 c5 d5 | e5:3 c5:1 e5:3 c5:1 | e5:3 a4:1 c5 a4 f4 c5 |';

export const groups=[['co','Cổ điển'],['le','Lễ hội'],['dan','Dân ca']];
export const songs=[
 // Classics
 song('elise','Für Elise','Beethoven','co',2,.2,elise+' a4:4 '+elise+' a4:3 b4:1 c5 d5 | e5:3 g4:1 f5 e5 | d5:3 f4:1 e5 d5 | c5:3 e4:1 d5 c5 | b4:3 e4:1 e5:2 | r:1 e5 e6:3 d#5:1 | e5:3 d#5:1 e5 d#5 | e5 d#5 e5 b4 d5 c5 | a4:3 c4:1 e4 a4 | b4:3 e4:1 g#4 b4 | c5:3 e4:1 e5 d#5 | e5 d#5 e5 b4 d5 c5 | a4:3 c4:1 e4 a4 | b4:3 e4:1 c5 b4 | a4:6',
  eliseLow+'a2:1 e3 a3:2 '+eliseLow+A+'c3:1 g3 c4 r:3 | g2:1 g3 b3 r:3 | '+A+'e2:1 e3 e4 r:3 | r:18 | '+A+Eh+A+'r:6 '+A+Eh+'a2+e3+a3:6'),
 song('canon','Canon cung Rê','Pachelbel','co',2,.26,'f#5:4 e5 d5 c#5 | b4 a4 b4 c#5 | d5 c#5 b4 a4 | g4 f#4 g4 e4 | d4:2 f#4 a4 g4 f#4 d4 f#4 e4 | d4 b3 d4 a4 g4 b4 a4 g4 | f#4 d4 e4 c#5 d5 f#5 a5 a4 | b4 g4 a4 f#4 d4 d5 d5:3 c#5:1 | '+
  'a5:1 f#5:.5 g5 a5:1 f#5:.5 g5 a5 a4 b4 c#5 d5 e5 f#5 g5 | f#5:1 d5:.5 e5 f#5:1 f#4:.5 g4 a4 b4 a4 g4 a4 f#4 g4 a4 | g4:1 b4:.5 a4 g4:1 f#4:.5 e4 f#4 e4 d4 e4 f#4 g4 a4 b4 | g4:1 b4:.5 a4 b4:1 c#5:.5 d5 a4 b4 c#5 d5 e5 f#5 g5 a5 | '+
  'f#5:1 d5:.5 e5 f#5:1 e5:.5 d5 e5 c#5 d5 e5 f#5 e5 d5 c#5 | d5:1 b4:.5 c#5 d5:1 d4:.5 e4 f#4 g4 f#4 e4 f#4 d5 c#5 d5 | b4:1 d5:.5 c#5 b4:1 a4:.5 g4 a4 g4 f#4 g4 a4 b4 c#5 d5 | b4:1 d5:.5 c#5 d5:1 c#5:.5 b4 c#5 d5 e5 d5 c#5 d5 b4 c#5 | d5:8',
  ['roll',1,again('D:4 A Bm F#m G D G A',6)+' D:8']),
 song('turca','Hành khúc Thổ Nhĩ Kỳ','Mozart','co',3,.128,turca+'a5:2 c6 | b5 a5 g5 a5 | b5 a5 g5 a5 | b5 a5 g5 f#5 | e5:4 e5:2 f5 | g5 g5 a5:1 g5 f5 e5 | d5:4 e5:2 f5 | g5 g5 a5:1 g5 f5 e5 | d5:4 c5:2 d5 | e5 e5 f5:1 e5 d5 c5 | b4:4 c5:2 d5 | e5 e5 f5:1 e5 d5 c5 | b4:4 '+turca+'a5:2 b5 | c6 b5 a5 g#5 | a5 e5 f5 d5 | c5:4 b4:3 a4:.5 b4 | a4:4 '+again(major),
  ['march',2,'r:4 | Am:8 Am Am Am | Em Em B7 Em:4 C | C:8 G C G:4 Am | Am:8 E Am E:4 | r | Am:8 Am Am Am | Am:8 Dm:4 Dm Am E7 | Am:4 '+again('r:4 | A:8 A | D E | A A | D:4 E | A ')]),
 song('joy','Khúc hoan ca','Beethoven','co',1,.4,'e4:1 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | e4:1.5 d4:.5 d4:2 | e4:1 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4:1.5 c4:.5 c4:2 | d4:1 d4 e4 c4 | d4 e4:.5 f4 e4:1 c4 | d4 e4:.5 f4 e4:1 d4 | c4 d4 g3:2 | e5:1 e5 f5 g5 | g5 f5 e5 d5 | c5 c5 d5 e5 | d5:1.5 c5:.5 c5:3',
  ['march',1,'C:4 G C G | C G C G:2 C | G:4 G G E7:2 G | C:4 G C G:2 C:3']),
 song('nocturne','Dạ khúc Op. 9 số 2','Chopin','co',2,.42,'bb4:1 | g5:4 f5:1 g5 f5:3 eb5:2 bb4:1 | g5:2 c5:1 c6:2 g5:1 bb5:3 ab5:2 g5:1 | f5:3 g5:2 d5:1 eb5:3 c5 | bb4:1 d6 c6 bb5:.5 ab5 g5 ab5 c5 d5 eb5:3 r:2 bb4:1 | g5:3 f5:.5 g5 f5 e5 f5 g5 f5:1 eb5:2 eb5:.5 f5 eb5 d5 eb5 f5 | g5 b4 c5 db5 c5 f5 e5 ab5 g5 db6 c6 g5 bb5:3 ab5:2 g5:1 | f5:3 g5:2 d5:1 eb5:3 c5 | bb4:1 d6 c6 bb5:.5 ab5 g5 ab5 c5 d5 eb5:6',
  'r:1 | '+again('eb2 g3+eb4 bb3+eb4 eb2 ab3+d4 b3+d4 eb2 g3+eb4 bb3+eb4 d2 g3+eb4 bb3+eb4 | c2 g3+e4 bb3+e4 c3 g3+e4 bb3+e4 f2 f3+db4 bb3+db4 f2 f3+c4 ab3+c4 | bb2 f3+d4 ab3+d4 b2 g3+f4 d4+f4 c3 g3+eb4 c4+eb4 a2 f#3+eb4 c4+eb4 | bb2 f3+eb4 ab3+eb4 bb2 f3+d4 ab3+d4 eb2 g3+eb4 bb3+eb4 eb2 g3+eb4 bb3+eb4 |')),
 song('gymno','Gymnopédie số 1','Erik Satie','co',1,.72,'r:12 | r:1 f#5 a5 | g5 f#5 c#5 | b4 c#5 d5 | a4:3 | f#4:12 | r:1 f#5 a5 | g5 f#5 c#5 | b4 c#5 d5 | a4:3 | c#5 | f#5 | e4:9',
  again('g2:1 b3+d4+f#4:2 d2:1 a3+c#4+f#4:2',8)+' f#2:1 a3+c#4+f#4:2 b2:1 b3+d4+f#4:2 e2:1 g3+b3+e4:2 e2:1 b3+d4+g4:2 d2+a3+d4:3'),
 song('swan','Hồ thiên nga','Tchaikovsky','co',2,.3,swan+' a4:5 d5:1 c5 b4 | '+swan+' a4:8 | '+higher(swan)+' a5:5 d6:1 c6 b5 | '+higher(swan)+' a5:8',
  ['roll',1,again('Am:8 Am Am:4 F Am:8 | Am Am F:4 Dm Am:8')]),
 song('danube','Dòng Danube xanh','Johann Strauss II','co',2,.32,'d4:1 | d4 f#4 a4 | a4 a5 a5 | r f#5 f#5 | r r d4 | d4 f#4 a4 | a4 a5 a5 | r g5 g5 | r r c#4 | c#4 e4 b4 | b4 b5 b5 | r g5 g5 | r r c#4 | c#4 e4 b4 | b4 b5 b5 | r f#5 f#5 | r r d4 | d4 f#4 a4 | d5 d6 d6 | r a5 a5 | r r d4 | d4 f#4 a4 | d5 d6 d6 | r b5 b5 | r r e4 | e4 g4 b4 | b4:4 g#4:1 a4 | f#5:4 d5:1 f#4 | f#4:2 e4:1 | b4:2 a4:1 | d4:4',
  ['waltz',1,'r:1 | D:3 D D D | D D A7 A7 | A7 A7 A7 A7 | A7 A7 D D | D D D D | D7 D7 G G | Em Em A7 D | D A7 A7 D:4']),
 song('minuet','Menuet cung Sol','Christian Petzold','co',1,.24,'d5:2 g4:1 a4 b4 c5 | d5:2 g4 g4 | e5 c5:1 d5 e5 f#5 | g5:2 g4 g4 | c5 d5:1 c5 b4 a4 | b4:2 c5:1 b4 a4 g4 | f#4:2 g4:1 a4 b4 g4 | a4:6 | d5:2 g4:1 a4 b4 c5 | d5:2 g4 g4 | e5 c5:1 d5 e5 f#5 | g5:2 g4 g4 | c5 d5:1 c5 b4 a4 | b4:2 c5:1 b4 a4 g4 | a4:2 b4:1 a4 g4 f#4 | g4:6 | '+
  'b5:2 g5:1 a5 b5 g5 | a5:2 d5:1 e5 f#5 d5 | g5:2 e5:1 f#5 g5 d5 | c#5:2 b4:1 c#5 a4:2 | a4:1 b4 c#5 d5 e5 f#5 | g5:2 f#5 e5 | f#5 a4 c#5 | d5:6',
  'g3+b3+d4:4 a3:2 | b3:6 | c4 | b3 | a3 | g3 | d4:2 b3 g3 | d4 d3:1 c4 b3 a3 | b3:4 a3:2 | g3 b3 g3 | c4:6 | b3:2 c4:1 b3 a3 g3 | a3:4 f#3:2 | g3:4 b3:2 | c4 d4 d3 | g3:4 g2:2 | g3:6 | f#3 | e3:2 g3 e3 | a3:4 a2:2 | a3:6 | b3:2 d4 c#4 | d4 f#3 a3 | d4 d3 r'),
 song('troll','Hang động Vua Núi','Edvard Grieg','co',3,.25,troll+troll+trollUp+trollUp+troll+higher(troll)+higher(trollUp)+higher(troll)+' b5:1 b4 b5 b4 b5:4',
  ['march',1,'Bm:8 F#:4 C | Bm:8 D:8 | Bm F#:4 C | Bm:8 D:8 | '+again('F#:8 Bm:4 F# | F#:8 Bm:4 F# |')+' Bm:8 F#:4 C | Bm:8 D:8 | Bm F#:4 C | Bm:8 D:8 | F#:8 Bm:4 F# | F#:8 Bm:4 F# | Bm:8 F#:4 C | Bm:8 D:8 | Bm:8'],{rush:.52}),
 song('cancan','Điệu Can-can','Offenbach','co',3,.19,galop+galop+higher(galop)+galop+' c5:2 g5 c5:4',
  ['march',1,again('C:4 G7 G7 G7 G7 G7 C G7',4)+' C:2 G7 C:4']),
 song('ragtime','The Entertainer','Scott Joplin','co',3,.165,rag+'d4:1 d#4 | e4 c5:2 e4:1 c5:2 e4:1 c5:7 a4:1 g4 | f#4 a4 c5 e5:2 d5:1 c5 a4 | d5:6 '+rag+'c5:1 d5 | '+again('e5 c5 d5 e5:2 c5:1 d5 c5 |')+' e5 c5 d5 e5:2 b4:1 d5:2 | c5:8',
  ['march',2,ragLow+' C:4 C7 | F C | D7:8 | G7 | '+ragLow.slice(5)+' C:8 | F | C:4 G7 | C:8']),
 song('sleeves','Greensleeves','Dân ca Anh','co',2,.26,'a4:1 | c5:2 d5:1 e5:1.5 f#5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:2 a4:1 a4:1.5 g#4:.5 a4:1 | b4:2 g#4:1 e4:2 a4:1 | c5:2 d5:1 e5:1.5 f#5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:1.5 b4:.5 a4:1 g#4:1.5 f#4:.5 g#4:1 | a4:6 | '+
  'g5:3 g5:1.5 f#5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:2 a4:1 a4:1.5 g#4:.5 a4:1 | b4:2 g#4:1 e4:3 | g5:3 g5:1.5 f#5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:1.5 b4:.5 a4:1 g#4:1.5 f#4:.5 g#4:1 | a4:6',
  ['roll',1,'r:1 | Am:6 G Am E | Am G Am:3 E Am:6 | C G Am E | C G Am:3 E Am:6']),
 // Feasts
 song('birthday','Happy Birthday','Patty và Mildred Hill','le',1,.27,again('c5:1.5 c5:.5 | d5:2 c5 f5 | e5:4 c5:1.5 c5:.5 | d5:2 c5 g5 | f5:4 c5:1.5 c5:.5 | c6:2 a5 f5 | e5 d5 bb5:1.5 bb5:.5 | a5:2 f5 g5 | f5:4 ')+'f5:2',
  ['waltz',2,again('r:2 | F:6 C C7 F | F Bb F:4 C7:2 | F:4 ')+' F:2']),
 song('jingle','Jingle Bells','James Pierpont','le',1,.29,'g4:1 e5 d5 c5 | g4:3 g4:.5 g4 | g4:1 e5 d5 c5 | a4:4 | a4:1 f5 e5 d5 | b4:4 | g5:1 g5 f5 d5 | e5:4 | g4:1 e5 d5 c5 | g4:4 | g4:1 e5 d5 c5 | a4:3 a4:1 | a4 f5 e5 d5 | g5 g5 g5 g5 | a5 g5 f5 d5 | c5:2 g5 | '+
  'e5:1 e5 e5:2 | e5:1 e5 e5:2 | e5:1 g5 c5:1.5 d5:.5 | e5:4 | f5:1 f5 f5:1.5 f5:.5 | f5:1 e5 e5 e5:.5 e5 | e5:1 d5 d5 e5 | d5:2 g5 | e5:1 e5 e5:2 | e5:1 e5 e5:2 | e5:1 g5 c5:1.5 d5:.5 | e5:4 | f5:1 f5 f5:1.5 f5:.5 | f5:1 e5 e5 e5:.5 e5 | g5:1 g5 f5 d5 | c5:4',
  ['march',1,'C:4 C C F | F G7 G7 C | C C C F | F G7 G7 C | C C C C | F C D7 G7 | C C C C | F C G7 C']),
 song('silent','Đêm thánh vô cùng','Franz Gruber','le',1,.33,again('g4:3 a4:1 g4:2 | e4:6 |')+' d5:4 d5:2 | b4:6 | c5:4 c5:2 | g4:6 | '+again('a4:4 a4:2 | c5:3 b4:1 a4:2 | g4:3 a4:1 g4:2 | e4:6 |')+' d5:4 d5:2 | f5:3 d5:1 b4:2 | c5:6 | e5 | c5:2 g4 e4 | g4:3 f4:1 d4:2 | c4:6',
  ['roll',1,'C:6 C C C G7 G7 C C F F C C F F C C G7 G7 C C C G7 C']),
 song('auld','Auld Lang Syne','Dân ca Scotland','le',1,.42,'c4:1 | f4:1.5 f4:.5 f4:1 a4 | g4:1.5 f4:.5 g4:1 a4 | f4:1.5 f4:.5 a4:1 c5 | d5:3 d5:1 | c5:1.5 a4:.5 a4:1 f4 | g4:1.5 f4:.5 g4:1 a4 | f4:1.5 d4:.5 d4:1 c4 | f4:3 d5:1 | c5:1.5 a4:.5 a4:1 f4 | g4:1.5 f4:.5 g4:1 d5 | c5:1.5 a4:.5 a4:1 c5 | d5:3 f5:1 | c5:1.5 a4:.5 a4:1 f4 | g4:1.5 f4:.5 g4:1 a4 | f4:1.5 d4:.5 d4:1 c4 | f4:4',
  ['march',1,'r:1 | F:4 C7 F Bb | F C7 Bb:2 C7 F:4 | F C7 F Bb | F C7 Bb:2 C7 F:4']),
 song('star','Lấp lánh sao trời','Dân ca Pháp','le',1,.36,'c4:1 c4 g4 g4 | a4 a4 g4:2 | f4:1 f4 e4 e4 | d4 d4 c4:2 | g4:1 g4 f4 f4 | e4 e4 d4:2 | g4:1 g4 f4 f4 | e4 e4 d4:2 | c5:1 c5 g5 g5 | a5 a5 g5:2 | f5:1 f5 e5 e5 | d5 d5 c5:3',
  ['roll',.5,'C:4 F:2 C | F C G7 C | C F C G7 | C F C G7 | C:4 F:2 C | F C G7 C:3']),
 // Folk songs
 song('kimthang','Bắc kim thang','Dân ca Nam Bộ','dan',1,.25,again('e5:1 d5 c5 g4 c5 d5 a4:2 | a4:1 c5 g4 g4 a4 c5 g4:2 | e5:1 e5 g5 a5 g5 g5 e5:2 | e5:1 e5 e5 a5 a5 c6:.5 a5 d5:2 | d5:1 d5 d5 e5 e5 a4:.5 c5 g4:2 | c5:1 g4 a4 c5 g4 e5 c5 g4 | c5:4 |'),
  ['march',1,again('C:4 F | F C | C Am | Am G7 | G7 C | C G7 | C |')]),
 song('cayda','Lý cây đa','Quan họ Bắc Ninh','dan',2,.36,again('c5:1 d5 d5 c5:.5 d5 | e5:4 | d5:1 c5:.5 d5 e5:1 e5:.5 d5 | c5:1 d5 c5:2 | c5:1 d5 c5:.5 d5 e5:1 | e5:.5 d5 c5:1 d5 c5 | c5 d5 c5:.5 d5 e5 g5 | e5 d5 c5 d5 c5:2 | c5:1 e5 d5 c5 | e5 d5:.5 c5 g4:1 g4 | c5 c5 g4 g4 | c5 g4 c5 a4:.5 g4 | f4:4 | f4:1 a4 g4:.5 a4 c5:1 | c5:.5 a4 g4 a4 g4:2 | g4:1 a4 g4:.5 a4 c5:1 | c5:.5 a4 g4 a4 g4:2 |'),
  ['open',1,again('C:4 C G C | C C C C | C C C C F | F C C C |')]),
 song('hoanhai','Hoa nhài','Dân ca Trung Quốc','dan',1,.3,again('e5:2 e5:1 g5 | a5 c6 c6 a5 | g5:2 g5:1 a5 | g5:4 |')+' g5:2 g5 | g5 e5:1 g5 | a5:2 a5 | g5:4 | e5:2 d5:1 e5 | g5:2 e5:1 d5 | c5:2 c5:1 d5 | c5:4 | e5:1 d5 c5 e5 | d5:3 e5:1 | g5:2 a5:1 c6 | g5:4 | d5:2 e5:1 g5 | d5 e5 c5 a4 | g4:4 | a4:2 c5 | d5:3 e5:1 | c5 d5 c5 a4 | g4:4',
  ['roll',1,'C:4 F C C | C F C C | C C F C | C Am C C | Am G C C | G C G | F G Am G']),
 song('arirang','Arirang','Dân ca Hàn Quốc','dan',1,.46,'d4:1.5 e4:.5 d4 e4 | g4:1.5 a4:.5 g4 a4 | b4:1 a4:.5 b4 g4 e4 | d4:1.5 e4:.5 d4 e4 | g4:1.5 a4:.5 g4 a4 | b4 a4 g4 e4 d4 e4 | g4:1.5 a4:.5 g4:1 | g4:3 | d5:2 d5:1 | d5 b4 a4 | b4 a4:.5 b4 g4 e4 | d4:1.5 e4:.5 d4 e4 | g4:1.5 a4:.5 g4 a4 | b4 a4 g4 e4 d4 e4 | g4:1.5 a4:.5 g4:1 | g4:3',
  ['roll',.5,'G:3 G G G | G C G G | G G G G | G C G G']),
 song('sakura','Sakura','Dân ca Nhật Bản','dan',1,.52,again('a4:1 a4 b4:2 |')+' a4:1 b4 c5 b4 | a4 b4:.5 a4 f4:2 | e4:1 c4 e4 f4 | e4 e4:.5 c4 b3:2 | a4:1 b4 c5 b4 | a4 b4:.5 a4 f4:2 | e4:1 c4 e4 f4 | e4 e4:.5 c4 b3:2 | '+again('a4:1 a4 b4:2 |')+' e4:1 f4 b4:.5 a4 f4:1 | e4:4',
  ['roll',.5,'Am:4 Am Am Dm | Am E Am Dm | Am E Am Am | Dm Am'])
];
export const songOf=id=>songs.find(s=>s.id===id);
export const isSong=id=>typeof id==='string'&&!!songOf(id);

// Both hands in seconds: right [{t, m, d}], where notes struck together keep the
// highest one, and left [{t, m}].
const made=new Map();
export function score(s){
 let out=made.get(s.id);if(out)return out;
 const right=line(s.right),left=typeof s.left==='string'?line(s.left):chords(...s.left),end=Math.max(right.end,left.end);
 // A song that hurries: each unit is a little shorter than the one before.
 const k=1-(s.rush||1),clock=u=>s.step*(u-k*u*u/2/end);
 const hand=q=>q.notes.map(([u,m,d])=>({t:clock(u),m,d:clock(u+d)-clock(u)})).sort((a,b)=>a.t-b.t||b.m-a.m);
 out={right:hand(right).filter((n,i,all)=>!i||n.t-all[i-1].t>1e-6),left:hand(left),length:clock(end),units:[right.end,left.end]};
 made.set(s.id,out);return out
}
