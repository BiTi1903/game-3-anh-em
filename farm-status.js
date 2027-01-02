// What the player has opened and what a pet is free to do.
// Questions about the save only: nothing here draws or changes anything.
import {away,farmAccess,floors,gates,petLevel,pointsText,rowOf,rowStart,seedCost,shiftFor,tabNeed,tierOf,tiers} from './farm.js?v=d605212ce3fa';
import {site} from './site.js?v=d605212ce3fa';
import {isOpen,lockText} from './journey.js?v=d605212ce3fa';
import {pinned} from './garden-guide.js?v=d605212ce3fa';
import {petGrade} from './pet-traits.js?v=d605212ce3fa';
import {tabs} from './farm-shared.js?v=d605212ce3fa';

export function farmStatus(app){
 const {ui,user,rowsShown}=app;
 const currentRow=n=>rowStart(ui.f,n,rowsShown[n]);
 const idle=k=>!away(ui.f,k);
 function selectRow(i){
  const n=tierOf(ui.f,i);
  rowsShown[n]=rowOf(ui.f,i);
  return n
 }
 const owned=k=>ui.f.hatched.includes(k);
 const levelOf=k=>owned(k)?petLevel(user,k):0;
 // Species rarity follows the permanent hatch requirements. Mastery
 // and level break ties without changing IDs, layout, or save order.
 const byGrade=(a,b)=>petGrade(a)-petGrade(b)||(ui.f.mastery[b]||0)-(ui.f.mastery[a]||0)||levelOf(b)-levelOf(a)||a-b;
 const open=key=>isOpen(user,key);
 const hasTrip=()=>ui.f.trip||open('trips')&&ui.f.hatched.some(k=>levelOf(k)>=2);
 const closedTab=i=>site.closed.includes(i===3?'pets':'farm');
 const tabFeatures=['farm','workshop','orders','pets','farmQuests'];
 const unlocked=i=>!closedTab(i)&&open(tabFeatures[i])&&farmAccess(ui.f,'tab',i);
 const lockReason=i=>closedTab(i)?'Tạm đóng':!open(tabFeatures[i])?lockText(tabFeatures[i]):pointsText(ui.f,tabNeed(i))+' để mở '+tabs[i];
 // '' when Tàu mây can be used, else what it still waits for.
 const cargoLock=()=>ui.f.cargo?'':!open('cargo')?lockText('cargo'):ui.f.harvests<gates.crate?pointsText(ui.f,gates.crate)+' để mở Tàu mây':'';
 const newKeeper=()=>ui.f.harvests<floors[1]&&ui.f.hatched.length<=1&&!ui.f.fed[1]&&!ui.f.trip;
 const beginner=()=>!ui.f.hatched.length&&(!ui.f.nest||ui.f.nest.index===0);
 const firstHome=()=>ui.f.harvests<gates.cook&&ui.f.hatched.length===1&&!ui.f.nest&&!ui.f.trip;
 const firstRun=()=>!ui.f.harvests&&!ui.f.food;
 function nextPlot(){
  const start=currentRow(Math.min(app.view.altitude,tiers(ui.f)-1));
  for(let j=start;j<start+3;j++)if(ui.f.plots[j]===null)return j;
  const free=ui.f.plots.indexOf(null);
  return free<0?start:free
 }
 function plotLabel(plot){
  const n=tierOf(ui.f,plot);
  return 'Tầng '+(n+1)+' · Chậu '+(plot%3+1+3*rowOf(ui.f,plot))
 }
 function missing(i){return Math.max(0,seedCost(i)-ui.f.seeds)}
 // Batch taps never spend the goods of the pinned order or recipe.
 const reserved=()=>new Map(pinned(ui.f,user.farmPin)?.uses);
 const visibleSpecies=()=>[...ui.f.hatched].sort(byGrade);
 const jobOf=k=>ui.f.trip?.id===k?ui.f.trip:shiftFor(ui.f,k);
 return {
  currentRow,idle,selectRow,owned,levelOf,byGrade,open,hasTrip,tabFeatures,unlocked,lockReason,cargoLock,newKeeper,beginner,firstHome,firstRun,nextPlot,
  plotLabel,missing,reserved,visibleSpecies,jobOf
 };
}
