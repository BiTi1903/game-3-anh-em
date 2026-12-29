// What a feature still asks for once the character level has opened its door. The
// gift box, the level notice and the screen it leads to all read the same rules.
import {gates,petLevel,pointsLeft,points,tabNeed} from './farm.js?v=e847cf0e7ca2';
import {aquarium,level,reefMilestones} from './aquarium.js?v=e847cf0e7ca2';
import {reefHints} from './play-guide.js?v=e847cf0e7ca2';

const tabs={workshop:1,orders:2,cargo:2,farmQuests:4,press:1};
const reefSteps={dive:4,decor:8,breed:16};
// Garden points behind a feature of the farm. A station that already runs asks for none.
export function doorPoints(farm,key){
 const own={cargo:!farm?.cargo&&gates.crate,press:!farm?.pressBuilt&&gates.press,build:gates.deliver}[key]||0;
 return Math.max(own,key in tabs?tabNeed(tabs[key]):0)
}
// '' when the player can use it now, else one short line on what is missing.
export function doorNeed(user,key,offline=false){
 if(key==='visits'&&offline)return 'Cần chơi online.';
 const farm=user.farm||{harvests:0},left=pointsLeft(farm,doorPoints(user.farm,key));
 if(left)return 'Còn thiếu '+points(left)+' điểm vườn. Hái cây để có thêm.';
 if(key==='trips'&&!farm.trip&&!farm.hatched?.some(id=>petLevel(user,id)>1))return 'Cần một Pet cấp 2. Cho Pet ăn để lên cấp.';
 if(key==='build'&&!farm.hatched?.length)return 'Cần đón Pet đầu tiên.';
 const bit=reefSteps[key];
 if(!bit)return '';
 const tank=aquarium(user.aquarium);
 // A tank that has sold its fish keeps the door, but one has to stay at home.
 if(key==='dive'&&!tank.dive&&tank.fish.length<2)return 'Cần 2 cá trong bể. Mua thêm ở Cửa hàng của đảo.';
 if(reefMilestones(tank,user.reefTools)&bit)return '';
 const grown=[...tank.fish,...tank.reserve].filter(f=>level(f)>1).length;
 return reefHints[bit]+(key==='breed'?' · Đang có '+grown+'/2':'')+'.'
}
