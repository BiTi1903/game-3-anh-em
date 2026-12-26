import {numbers} from './numbers.js?v=aa91a47e1e9f';
import {eggs,petGrades} from './pet-traits.js?v=aa91a47e1e9f';
import {gates} from './farm-catalog.js?v=aa91a47e1e9f';

// The mystery egg is bought with gold or earned with the daily missions. It
// needs no parents, garden points or waiting, and opens into a random Pet.
const byGrade={names:petGrades};
export const mystery=numbers('pets.mystery',{area:'pets',title:'Trứng bí ẩn',note:'Tỉ lệ thật của mỗi phẩm là số của phẩm đó chia cho tổng 5 số. Trong một phẩm, các bé chưa có được chia đều.'},{
 price:[1000,'Giá một quả',{unit:'vàng',min:1}],
 daily:[3,'Số quả mua được mỗi ngày (0 là ngừng bán)',{unit:'quả',max:99}],
 missions:[5,'Xong bao nhiêu nhiệm vụ hôm nay thì được tặng trứng',{unit:'nhiệm vụ',min:1,max:15}],
 gift:[1,'Số quả tặng mỗi ngày khi đủ nhiệm vụ (0 là không tặng)',{unit:'quả',max:20}],
 odds:[[45,28,18,7,2],'Tỉ lệ nở ra phẩm',{unit:'%',max:100,step:.1,...byGrade}],
 again:[[10,15,25,50,120],'Đã đủ Pet của phẩm vừa nở thì nhận',{unit:'sao',...byGrade}]
});
const total=()=>mystery.odds.reduce((a,b)=>a+b,0);
// The rate the player reads is the rate of the roll.
export const oddsOf=grade=>total()?mystery.odds[grade]/total()*100:grade?0:100;
// The pets a grade can still give. The one in the nest is already on its way.
export const unmet=(f,grade)=>eggs.filter(e=>(grade===undefined||e.grade===grade)&&!f.hatched.includes(e.pet)&&e!==eggs[f.nest?.index]);
export function rollEgg(f,random){
 let at=random()*total();
 const grade=Math.max(0,mystery.odds.findIndex(n=>(at-=n)<0)),list=unmet(f,grade);
 return {grade,pet:list[Math.floor(random()*list.length)]?.pet||0}
}
// Both limits follow the garden log, which starts again every day.
const today=(f,day)=>f.log?.day===day?f.log:{};
export const eggsLeft=(f,day)=>Math.max(0,mystery.daily-(today(f,day).eggs||0));
export const giftTaken=(f,day)=>!!today(f,day).gift;
const dayOf=date=>Math.floor(Date.parse(date)/86400000);
export const missionsDone=(user,day)=>dayOf(user.daily?.date)===day?user.daily.done?.length||0:0;
export const giftReady=(user,day)=>mystery.gift>0&&!giftTaken(user.farm||{},day)&&missionsDone(user,day)>=mystery.missions;

// The first pet hatches from its own egg. The mystery egg appears once its card
// can be reached on the island, see firstHome() in pet-farm.js.
export const reachesEggs=f=>f?.hatched?.length>1||f?.hatched?.length===1&&f.harvests>=gates.cook;

// What the eggs of one save cost, for the server. Gold and missions are on the
// player's own page, so the garden replay cannot check them. Null when a gift
// was taken without its missions.
const counters=user=>({bought:0,gifted:0,...user?.farm?.mystery});
export function eggBill(next,prev){
 const old=counters(prev),now=next.farm?.mystery?counters(next):old;
 const bought=now.bought-old.bought,gifts=now.gifted-old.gifted;
 if(![bought,gifts].every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 if(gifts){
  // Missions of the last saved day still count until that day has paid its egg
  // or the garden has moved on to a later day.
  const day=dayOf(prev?.daily?.date),log=prev?.farm?.log;
  const carried=(log?.day||0)>day||giftTaken(prev?.farm||{},day)?0:prev?.daily?.done?.length||0;
  if(carried+(next.tasksDone??0)-(prev?.tasksDone??0)<gifts*mystery.missions)return null
 }
 return bought*mystery.price
}
// Gold spent on eggs between two copies of one save.
export const eggSpend=(next,prev)=>Math.max(0,counters(next).bought-counters(prev).bought)*mystery.price;
export const eggsMoved=(next,prev)=>['bought','gifted'].some(k=>counters(next)[k]!==counters(prev)[k]);
