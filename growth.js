import {gameDate} from './clock.js?v=54578ac16deb';
import {exp,gainExp} from './experience.js?v=54578ac16deb';
import {derive,numbers,table} from './numbers.js?v=54578ac16deb';
export const missions=[
 ['cook','Làm xong 1 món',1,120,2],
 ['serve','Phục vụ 1 khách',1,130,3],
 ['garden','Thoát 1 mê cung',1,160,3],
 ['upgrade','Nâng súng 1 lần',1,200,4],
 ['play','Hoàn thành 1 trận',1,250,5],
 ['kills','Hạ 3 đối thủ',3,240,4],
 ['tea','Pha 1 ly trà sữa',1,100,2],
 ['pizza','Nướng 1 pizza',1,100,2],
 ['happy','Nhận đánh giá từ 3 sao',1,150,3],
 ['gardens','Thoát 2 mê cung',2,200,4],
 ['harvest','Thu hoạch 3 chậu',3,100,2],
 ['mill','Nhận sản phẩm từ xưởng',1,100,2],
 ['petMeal','Cho Pet ăn',1,100,2],
 ['fishMeal','Cho cá ăn',1,100,2],
 ['islandJob','Nhận quà công việc hoặc thám hiểm',1,140,3]
];
// The title names the count, so it follows a changed goal.
const titles=missions.map(([,title,count])=>[title,count]);
table('hero.missions',{area:'hero',title:'Nhiệm vụ hằng ngày',name:(m,i)=>titles[i][0]},missions,{
 2:['Số lần cần làm',{min:1,max:999}],3:['Thưởng vàng',{unit:'vàng'}],4:['Thưởng kim cương',{unit:'kim cương'}]
});
derive(()=>missions.forEach((m,i)=>{
 const [title,count]=titles[i];
 m[1]=m[2]===count?title:title.includes(' '+count+' ')?title.replace(' '+count+' ',' '+m[2]+' '):title+' · '+m[2]+' lần'
}));
export function missionOrder(daily,shown=()=>true){
 const priority=([key,,count])=>daily.claimed.includes(key)?2:daily[key]>=count?0:1;
 return missions.map((m,i)=>[m,i]).filter(([m])=>shown(m[0])).sort(([a],[b])=>priority(a)-priority(b))
}
const grown=numbers('hero.growth',{area:'hero',title:'Chibi lớn lên'},{
 steps:[[3,6,10],'Số nhiệm vụ',{min:1,rising:true,names:['Cấp 2 · Vương miện','Cấp 3 · Cánh','Cấp 4 · Hào quang']}]
});
export const steps=[0];
derive(()=>steps.splice(1,3,...grown.steps));
export const rank=user=>steps.filter(n=>(user.tasksDone||0)>=n).length;
// The four looks of the character. They are named, not numbered: levels belong
// to the character's EXP and to each pet.
export const milestones=['Nhỏ xíu','Lấp lánh','Tỏa sáng','Ngôi sao'];
const prizes=['Vương miện','Cánh','Hào quang'];
export function resetDaily(user,date=gameDate()){
 if(user.daily?.date!==date)user.daily={date,claimed:[],done:[]};
 const d=user.daily;
 d.done??=[];d.claimed??=[];
 // The gun shop upgrades the gun of the character in play. With nothing left to
 // upgrade there, a match of Đấu súng does the mission instead.
 const gun=user.gun?.[user.hero];
 if(!d.upgrade&&gun?.length===3&&gun.every(n=>n>=4))d.master=true;
 user.tasksDone??=0;
 for(const [key] of missions)d[key]??=0;
 return d
}
export function advanceTasks(user,add={},date){
 const d=resetDaily(user,date),before=rank(user),fresh=[];
 for(const [key,,target] of missions){
  d[key]+=Math.max(0,Number(key==='upgrade'&&d.master?(add.upgrade||0)+(add.duel||0):add[key])||0);
  if(d[key]>=target&&!d.done.includes(key)){
   d.done.push(key);user.tasksDone++;gainExp(user,exp.mission);fresh.push(key)
  }
 }
 const level=rank(user);
 user.look[50]=level-1;
 return {fresh,level,grew:level>before}
}
// Journal replay uses a world-only actor. Only completed actions on a player
// profile advance the shared daily track, once per objective per local day.
export function lifeTask(user,key,count=1){
 if(user.look)advanceTasks(user,{[key]:count})
}
export function progress(user){
 const level=rank(user),count=user.tasksDone||0;
 return '<div class="growthTrack"><div><b>★ Diện mạo · '+milestones[level-1]+'</b><small>'+(level===4?count+' nhiệm vụ':count+'/'+steps[level]+' nhiệm vụ mở '+prizes[level-1])+'</small></div>'+
 '<progress aria-label="Tiến độ lớn lên" max="'+steps[3]+'" value="'+Math.min(steps[3],count)+'"></progress>'+
 '<div>'+steps.slice(1).map((v,i)=>'<span class="'+(v<=count?'reached':'')+'">'+(v<=count?'✓ ':'')+v+' · '+prizes[i]+'</span>').join('')+'</div>'+
 '<small>'+(level===4?'Bạn đã đạt cỡ chibi lớn nhất!':'Thêm '+(steps[level]-count)+' nhiệm vụ để lớn hơn một chút. Tự mở đồ ngay khi hoàn thành.')+'</small></div>'
}
