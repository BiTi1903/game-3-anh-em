import {numbers,table} from './numbers.js?v=df760cc5ab3e';
import {perks,perkMinutes} from './farm-numbers.js?v=df760cc5ab3e';
import {petNames} from './pet-names.js?v=df760cc5ab3e';
// The same permanent pet ID is used by the garden, island and aquarium.
// Fish affinity, gift, favorite-crop bonus, final training challenge and goal.
const paths=[null,
 [0,'bond','food','cooked',28],     [1,'pearl','stars','delivered',15],
 [7,'bond','stock','harvests',20000],[3,'meal','food','cooked',36],
 [8,'bond','seeds','jobs',12],      [5,'pearl','drops','trips',10],
 [10,'bond','stars','jobs',16],     [1,'meal','drops','trips',12],
 [12,'bond','stock','harvests',37000],[6,'meal','food','jobs',18],
 [6,'pearl','stars','delivered',22],[2,'bond','seeds','trips',16],
 [14,'bond','food','cooked',48],    [11,'pearl','stars','jobs',24],
 [7,'meal','drops','trips',18],     [5,'bond','food','harvests',46000],
 [12,'meal','seeds','trips',20],    [4,'pearl','stock','jobs',22],
 [13,'bond','drops','delivered',24],[11,'meal','drops','trips',22],
 [14,'pearl','stars','jobs',30],    [0,'meal','stock','harvests',24000],
 [2,'pearl','food','cooked',40],    [8,'pearl','drops','jobs',14],
 [3,'bond','stock','harvests',43000], [4,'meal','stars','delivered',18],
 [13,'pearl','food','delivered',30],[10,'pearl','seeds','trips',24],
 [9,'pearl','drops','trips',28],    [5,'meal','seeds','harvests',72000],
 [11,'bond','stock','jobs',35],     [9,'meal','stars','delivered',36],
 [34,'pearl','drops','trips',34],   [30,'bond','stars','jobs',38],
 [33,'pearl','stock','harvests',78000],[31,'meal','seeds','delivered',40],
 [19,'pearl','food','jobs',40],     [32,'bond','drops','harvests',81000],
 [26,'meal','stock','trips',32],    [33,'bond','seeds','cooked',56],
 [13,'pearl','stock','delivered',34],[32,'pearl','stars','trips',30]
];
const goals={cooked:'Nấu món',delivered:'Giao hàng',jobs:'Việc trên đảo',trips:'Thám hiểm',harvests:'Điểm vườn'};
table('pets.finals',{area:'pets',title:'Thử thách bậc Thần thoại của từng Pet',name:(_,id)=>petNames[id]},paths,{
 4:[p=>goals[p[3]],p=>({min:1,unit:{cooked:'món',delivered:'đơn',jobs:'ca',trips:'chuyến',harvests:'điểm'}[p[3]]})]
});
const care=numbers('pets.fishCare',{area:'pets',title:'Pet chăm bể cá giúp',note:'Thưởng cho loài cá hợp với Pet, nhân với bậc của Pet.'},{
 any:[1,'Thân thiết cho mọi loài cá mỗi bữa',{unit:'điểm',max:100}],bond:[2,'Thân thiết mỗi bậc',{unit:'điểm',max:100}],
 pearl:[1,'Ngọc mỗi bậc',{unit:'ngọc'}],meal:[.5,'Điểm trưởng thành mỗi bậc (làm tròn lên)',{unit:'điểm',step:.1,max:20}]
});
const crops={stock:'+1 nông sản',stars:'+1 sao',seeds:'+1 hạt hiếm',drops:'+1 giọt sương'};
export function companionPath(id,rank){
 if(!paths[id])return null;
 const [fish,kind,crop,task,goal]=paths[id];
 const amount=Math.ceil(Math.round(rank*care[kind]*10)/10);
 const reward='+'+amount+' '+({bond:'thân thiết',pearl:'ngọc',meal:'điểm trưởng thành'})[kind];
 return {fish,kind,amount,reward,crop,harvest:crop==='food'?'+'+perks.companion+' phần ăn/'+perkMinutes()+' phút':crops[crop],task,goal,label:goals[task]}
}
export function companionMeal(fish,tank,path){
 if(!path||!path.amount)return;
 // Every trained helper helps with bonding. Its matching species also
 // receives the named reward once per accepted meal (including a school).
 fish.bond=Math.min(100,fish.bond+care.any);
 if(fish.id!==path.fish)return;
 if(path.kind==='pearl')tank.pearls+=path.amount;
 if(path.kind==='bond')fish.bond=Math.min(100,fish.bond+path.amount);
 if(path.kind==='meal')fish.meals=Math.min(90,fish.meals+path.amount)
}
