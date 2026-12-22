// Rank-major deck. Within a rank: spades, clubs, diamonds, hearts.
export function combination(input){
 if(!Array.isArray(input)||!input.length||input.length>13||new Set(input).size!==input.length||
  !input.every(n=>Number.isInteger(n)&&n>=0&&n<52))return null;
 const cards=input.slice().sort((a,b)=>a-b),n=cards.length,top=cards[n-1];
 const ranks=cards.map(x=>x>>2),high=top>>2;
 let type;
 if(high===ranks[0])type=['','Lẻ','Đôi','Sám','Tứ quý'][n];
 else if(high<12&&n>=3&&ranks.every((r,i)=>r===ranks[0]+i))type='Sảnh';
 else if(high<12&&n>=6&&n%2===0&&ranks.every((r,i)=>r===ranks[0]+(i>>1)))type='Đôi thông';
 return type?{cards,top,type,n,high}:null
}
export function beats(play,table){
 if(!play)return false;
 if(!table)return true;
 const {type,n,top}=play;
 if(type===table.type&&n===table.n)return top>table.top;
 const two=table.high===12;
 if(type==='Tứ quý')return two&&table.n<=2||table.type==='Đôi thông'&&table.n===6;
 if(type==='Đôi thông'){
  if(n===6)return two&&table.n===1;
  return two&&table.n<=2||table.type==='Tứ quý'||table.type==='Đôi thông'&&n>table.n
 }
 return false
}
export function deal(players,random=Math.random){
 const deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [deck[i],deck[j]]=[deck[j],deck[i]]
 }
 const hands=players.map((_,i)=>deck.slice(i*13,i*13+13).sort((a,b)=>a-b));
 const first=Math.min(...hands.map(hand=>hand[0]));
 return {players,hands,first,turn:hands.findIndex(h=>h[0]===first),table:null,passed:[],leader:null,winner:null,order:[],last:null}
}
export function validPlay(g,hand,cards){
 if(!Array.isArray(cards)||cards.length>13||!cards.every(n=>hand.includes(n)))return false;
 if(!cards.length)return !!g.table;
 return (g.first==null||cards.includes(g.first))&&beats(combination(cards),g.table)
}
// Build candidates by rank instead of walking all 8191 subsets per seat.
// For runs only the highest card breaks ties, so lower ranks need one choice.
export function suggest(g,hand){
 if(!hand.length)return [];
 if(validPlay(g,hand,hand))return hand.slice();
 const ranks=Array.from({length:13},()=>[]);
 for(const id of hand)ranks[id>>2].push(id);
 const table=g.table,low=g.first??hand[0];
 let best=[],cost=Infinity;
 function trySet(cards){
  if(!table&&!cards.includes(low))return;
  const a=combination(cards);
  if(!beats(a,table))return;
  const score=table?(a.type===table.type?0:100)+a.top:a.top-a.n*16;
  if(score<cost){best=cards;cost=score}
 }
 for(let r=0;r<13;r++){
  const rank=ranks[r];
  if(!rank.length||!table&&r!==(low>>2))continue;
  for(let n=1;n<=rank.length;n++){
   if(table&&n!==table.n&&n!==4)continue;
   for(let i=n-1;i<rank.length;i++)trySet([...rank.slice(0,n-1),rank[i]])
  }
  for(const width of [1,2]){
   if(width===1&&table&&table.type!=='Sảnh')continue;
   const run=[];
   for(let j=r;j<12&&ranks[j].length>=width;j++){
    const row=ranks[j];
    if(j-r>=2)for(let i=width-1;i<row.length;i++)trySet([...run,...row.slice(0,width-1),row[i]]);
    run.push(...row.slice(0,width))
   }
  }
 }
 return best
}

export function playCards(g,seat,cards,timed=false){
 if(g.winner!=null||g.turn!==seat||!validPlay(g,g.hands[seat],cards))return false;
 const n=g.players.length;
 g.order??=[];
 const last=g.last={seat,timed,skipped:[],played:cards.length>0};
 if(cards.length){
  g.table=combination(cards);g.first=null;g.leader=seat;
  g.hands[seat]=g.hands[seat].filter(n=>!cards.includes(n));
  if(!g.hands[seat].length){
   g.order.push(seat);
   if(g.order.length===n-1){
    g.order.push(g.hands.findIndex(h=>h.length));
    g.winner=g.order[0];return true
   }
  }
 }else g.passed.push(seat);
 // A finished leader can still be beaten. If nobody beats them, the
 // next remaining player clockwise opens a clean round, including passers.
 const leader=g.leader;
 for(let step=1;step<=n;step++){
  const i=(seat+step)%n;
  if(i===leader)break;
  if(!g.hands[i].length||g.passed.includes(i))continue;
  if(suggest(g,g.hands[i]).length){g.turn=i;return true}
  last.skipped.push(i);g.passed.push(i)
 }
 last.cleared=g.table;last.leader=leader;
 g.passed=[];g.table=null;g.leader=null;g.turn=leader;
 while(!g.hands[g.turn].length)g.turn=(g.turn+1)%n;
 return true
}
export function expireTurn(g){
 return playCards(g,g.turn,g.table?[]:[g.hands[g.turn][0]],true)
}
