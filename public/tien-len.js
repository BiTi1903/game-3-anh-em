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
 return {players,hands,first,turn:hands.findIndex(h=>h[0]===first),table:null,passed:[],leader:null,winner:null}
}
export function validPlay(g,hand,cards){
 if(!Array.isArray(cards)||cards.length>13||!cards.every(n=>hand.includes(n)))return false;
 if(!cards.length)return !!g.table;
 return (g.first==null||cards.includes(g.first))&&beats(combination(cards),g.table)
}
export function playCards(g,seat,cards){
 if(g.winner!=null||g.turn!==seat||!validPlay(g,g.hands[seat],cards))return false;
 if(cards.length){
  g.table=combination(cards);g.first=null;g.leader=seat;
  g.hands[seat]=g.hands[seat].filter(n=>!cards.includes(n));
  if(!g.hands[seat].length){g.winner=seat;return true}
 }else g.passed.push(seat);
 do{g.turn=(g.turn+1)%g.players.length}while(g.passed.includes(g.turn));
 if(g.turn===g.leader){g.passed=[];g.table=null;g.leader=null}
 return true
}
// Only enumerate combinations of the acting player's hand. Hints never read rivals' cards.
export function suggest(g,hand){
 if(!g.table&&combination(hand))return hand.slice();
 let best=null;
 const size=g.table?.n;
 for(let mask=1;mask<(1<<hand.length);mask++){
  const cards=[];
  for(let i=0;i<hand.length;i++)if(mask&(1<<i))cards.push(hand[i]);
  if(size&&cards.length!==size&&cards.length!==4&&cards.length<6)continue;
  if(!size&&cards[0]!==hand[0])continue;
  const a=combination(cards);
  if(!beats(a,g.table))continue;
  const cost=size?(a.type===g.table.type?0:100)+a.top:a.top-a.n*16;
  if(!best||cost<best.cost)best={cost,cards}
 }
 return best?.cards||[]
}
