import {levels,levelMode,levelName,modes,plants,charms,bosses,perWorld,levelCount} from './guard-data.js?v=ccb977c7dec2';
// What the greenhouse in the lobby says: the next level, what it asks for and
// the next thing to win. `lit` is the last place on the island that shines again.
const asks={plain:n=>'Giữ '+n+' đợt quái',cart:()=>'Trồng cây trên xe',roll:()=>'Lăn bí trúng quái',stock:()=>'Khéo dùng nắng',fog:()=>'Giữ vườn trong sương',keep:()=>'Cứu ba bông hoa',whack:()=>'Đuổi chuột chũi'};
export function doorSign(user){
 const won=Array.isArray(user.guard?.wins)?user.guard.wins.length:0,lit=Math.floor(won/perWorld)-1;
 if(won>=levelCount)return {title:modes.endless.name,goal:user.guardBest?'Kỷ lục '+user.guardBest+' đợt':modes.endless.goal,gift:'',lit};
 const mode=levelMode(won),goal=mode==='boss'?'Hạ '+bosses[Math.floor(won/perWorld)].name:asks[mode](levels[won].waves);
 let gift='';
 for(let i=won;i<levelCount&&!gift;i++){
  const plant=plants.find(p=>p.after===i),charm=charms.find(c=>c.open===i+1);
  if(plant||charm)gift='Qua '+levelName(i)+': '+(plant?.name||charm.name)
 }
 return {title:(won?'Tiếp tục ':'Chơi màn ')+levelName(won),goal,gift,lit}
}
