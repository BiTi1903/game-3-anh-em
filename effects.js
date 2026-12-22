import {gesture} from './foley.js?v=b59ec134423b';
// Small, tactile instruments. Keep the attack short for direct manipulation.
// Frequencies are in Hz and all times are in seconds.
const melodies={
 modes:[392,494,587],quests:[440,659,880],ranks:[523,784,1047],wallet:[988,1319],gems:[1175,1568,1976],
 profile:[330,494],characters:[370,554],poses:[440,587,740],help:[523,698],lastPrizes:[784,988,1175],
 create:[392,587,784],join:[523,659],enter:[440,554,659],invite:[659,988,784],follow:[554,831],
 kitchen:[659,830,988],colorFind:[523,659,784,988],maze:[294,440,349],caro:[440,554],fish:[494,740,988],
 shoot:[294,392,587],practice:[294,392],bloomStart:[370,494,740],gardenEnter:[330,392,523],
 arenaWin:[392,494,587,784,988],arenaEnd:[392,330,294],bloomWin:[523,659,784,1047,1319],bloomEnd:[440,392,330],
 mazeClear:[330,494,659,784,988],reward:[659,784,988,1319],unlock:[523,659,784,1047,1568],
 claim:[784,988,1175,1568],exchange:[988,1175,1568],upgrade:[330,494,659,988],
 buy:[880,1175,1319],sold:[587,740,880,1175],message:[784,1047],request:[740,554,831],
 mix:[523,784,659,988],apply:[494,740,988,1175],pin:[740,1109],handSave:[659,784,1047],
 gardenUnlock:[440,554,659,880,1109],deliver:[554,659,831],oven:[262,392,523,659],take:[880,1319],
 cardWin:[330,440,554,659,880],caroWin:[440,659,880,1109],tableReady:[494,659,784],
 musicOn:[440,554,659],soundOn:[523,784],ready:[587,880],nextMaze:[392,494,740]
};
const closeKeys=['close','leave','exit','back','home','quit','dismiss','return','bloomBack','confirmLeave','skip','cancel'];
export function effect({note,noise,sample},key,value=0){
 if(sample&&gesture(sample,key,value))return;
 const tap=(t,hz,v=.054)=>{note(t,hz,.078,v,'triangle',hz*.87);noise(t,2600,.045,.048,760)};
 const pluck=(t,hz,v=.043,len=.23)=>{
  note(t,hz,len,v,'sine',hz*.995);
  note(t,hz*2.007,len*.56,v*.27,'sine',hz*2.002)
 };
 const swish=(t,hz,end,len=.18)=>noise(t,hz,len,.102,end,.94,.026);
 const bubble=(t,hz)=>note(t,hz,.103,.054,'sine',hz*2.16,.012);
 const cloth=()=>{swish(0,1900,520,.19);swish(.052,800,2450,.13)};
 const paper=()=>{swish(0,3400,1200,.115);noise(.044,4400,.084,.068,1800)};
 const metal=()=>{tap(0,306);tap(.048,802,.038);noise(.033,4300,.065,.056,980)};
 const song=melodies[key];
 if(Array.isArray(song)){
  song.forEach((hz,i)=>pluck(i*(song.length>3?.08:.054),hz,.042,i===song.length-1?.37:.18));
  if(song.length>3)note(0,song[0]/2,.36,.034,'triangle');
  return
 }
 const closing=closeKeys.indexOf(key);
 if(closing>=0){
  tap(0,420+12*closing);
  note(.022,374+17*closing,.12,.038,'sine',205+7*closing);return
 }
 switch(key){
  case 'footstep':noise(0,480,.12,.063,110);break;
  case 'touch':pluck(0,587,.029,.123);break;
  case 'charge':note(0,294*2**(value/4),.112,.024,'sine',330*2**(value/4));break;
  case 'fishSelect':bubble(0,315);break;
  case 'fishFeed':bubble(0,235);bubble(.048,317);break;
  case 'fishArrive':case 'dive':bubble(0,229);bubble(.083,351);bubble(.17,403);break;
  case 'fishEvolve':for(const [i,hz] of [440,659,880,1109,1319].entries())pluck(i*.095,hz);break;
  case 'wipe':swish(0,2400,720);break;
  case 'pickup':case 'heal':pluck(0,600);pluck(.064,988);break;
  case 'fire':note(0,340+value*120,.088+value*.126,.05,'triangle',60);break;
  case 'blast':case 'bloomBurst':
   note(0,166,.14+value*.15,.061,'triangle',38);
   if(key==='bloomBurst'){bubble(.03,266);bubble(.091,338);bubble(.146,413)}
   break;
  case 'hurt':case 'punch':note(0,207,.14,.054,'triangle',59);break;
  case 'boost':case 'vanish':note(0,440,.27,.04,'sine',1330);break;
  case 'spray':noise(0,4300,.27,.09,1530);break;
  case 'reload':metal();break;
  case 'farm':swish(0,670,2230,.3);pluck(.05,587);pluck(.14,880);break;
  case 'pets':bubble(0,309);bubble(.076,460);break;
  case 'tab':tap(0,311);pluck(.014,[523,587,659,784,880][value]);break;
  case 'nursery':bubble(0,335+value*55);tap(.054,655,.023);break;
  case 'guide':paper();pluck(.053,392);pluck(.12,587);break;
  case 'lesson':case 'tutorial':paper();pluck(.053,440+value*55);break;
  case 'seeds':noise(0,3800,.115,.11,900);noise(.063,2400,.17,.092,510);break;
  case 'seed':tap(0,452+value*24);noise(.032,3300,.06,.048);break;
  case 'sow':case 'plantAll':
   for(let i=0;i<(key==='sow'?1:3);i++){const t=i*.073;noise(t,830,.15,.15,310);tap(t+.035,226+i*60)}
   break;
  case 'harvest':case 'collect':
   for(let i=0;i<(key==='harvest'?1:3);i++){swish(i*.074,1350,4500,.092);bubble(.024+i*.074,360+80*i+value*9)}
   break;
  case 'lift':swish(0,370,1950,.27);pluck(.068,[392,494,587,740,880][value]);break;
  case 'floor':tap(0,279);pluck(.04,330*2**(value/6));break;
  case 'journey':paper();pluck(.035,392);pluck(.112,523);pluck(.196,659);break;
  case 'improve':tap(0,175);tap(.092,263);pluck(.14,698);pluck(.21,1047);pluck(.28,1397);break;
  case 'rain':
   noise(0,4200,.61,.144,2100,.63,.115);
   for(const [i,hz] of [1319,1109,988,784,659,523,880].entries())pluck(.035+i*.073,hz,.034,.32);
   break;
  case 'pan:pour':case 'sprinkle':case 'water':
   noise(0,3400,.51,.105,1700,1.2,.071);
   for(const [i,f] of [660,490,780,620,860].entries())bubble(.045+i*.066,f);break;
  case 'breed':tap(0,242);tap(.086,335);pluck(.16,698,.037,.38);break;
  case 'replant':tap(0,240);bubble(.041,515);break;
  case 'mill':for(let i=0;i<3;i++)noise(i*.079,710+i*309,.138,.2,385);tap(.21,231);break;
  case 'cook':note(0,287,.22,.053,'triangle',126);bubble(.06,352);bubble(.143,522);break;
  case 'barn':tap(0,148,.082);tap(.119,214,.077);pluck(.21,659);pluck(.285,988);break;
  case 'homes':tap(0,220);tap(.094,262);swish(.082,320,880,.3);break;
  case 'preview':swish(0,520,2100);pluck(.045,440*2**(value/12));break;
  case 'inspect':bubble(0,396);pluck(.076,988);break;
  case 'prev':case 'next':swish(0,key==='prev'?2300:550,key==='prev'?550:2300);break;
  case 'error':note(0,277,.13,.052,'triangle',236);note(.094,185,.16,.042,'triangle',166);break;
  case 'dress':cloth();pluck(.087,554);break;
  case 'store':tap(0,230);note(.04,988,.36,.043);note(.093,1244,.41,.029);break;
  case 'previewHero':swish(0,840,3150,.26);pluck(.084,698);pluck(.13,523);break;
  case 'outfits':case 'setPreview':cloth();tap(.1,693);pluck(.105,933);break;
  case 'tryClothes':cloth();break;
  case 'tryShoe':tap(0,169);tap(.105,192);break;
  case 'tryHair':swish(0,4300,1350,.21);noise(.021,4650,.13,.045);break;
  case 'tryJewel':pluck(0,1319);pluck(.043,1760,.025);break;
  case 'category':paper();tap(.05,330+value*16);break;
  case 'slot':tap(0,412+value*4);break;
  case 'idea':cloth();bubble(.064,390);break;
  case 'undo':swish(0,2200,710);note(0,680,.14,.039,'sine',332);break;
  case 'zoom':note(0,310,.131,.042,'sine',795);noise(0,990,.101,.06,2040);break;
  case 'cameraMenu':case 'camera':tap(0,430);tap(.049,701);break;
  case 'shutter':noise(0,3600,.069,.141,590);tap(.006,360);noise(.091,2450,.06,.11,930);tap(.094,605);break;
  case 'stamp':bubble(0,632);tap(.031,189);break;
  case 'cardPick':paper();tap(.009,365+value*3,.031);break;
  case 'cardDrop':swish(0,3150,1080,.19);tap(.092,181,.085);break;
  case 'cards':paper();pluck(.064,349);break;
  case 'shuffle':for(let i=0;i<4;i++)noise(i*.042,2840,.073,.087,1130);break;
  case 'pool':tap(0,295);pluck(.09,588);break;
  case 'rack':tap(0,282);tap(.044,510);tap(.081,660);break;
  case 'cue':tap(0,315,.049+.042*value);note(0,1290,.069,.032,'sine',1120);break;
  case 'ball':note(0,976,.062,.06*value,'triangle',880);note(0,1824,.04,.04*value);break;
  case 'rail':note(0,195,.104,.075*value,'triangle',98);noise(0,590,.084,.085*value);break;
  case 'pocket':tap(0,366);note(.038,277,.18,.077,'sine',71);tap(.098,149);break;
  case 'stone':tap(0,value?506:336,.075);note(.001,1120,.052,.023);break;
  case 'bloom':bubble(0,411);pluck(.08,554);pluck(.17,831);break;
  case 'bomb':note(0,174,.17,.064,'triangle',83);noise(.025,3900,.178,.049);break;
  case 'pan:create':tap(0,675);note(.016,1210,.22,.026);break;
  case 'pan:take':swish(0,580,1740,.127);tap(.02,465);break;
  case 'pan:place':tap(0,203);tap(.057,322,.029);break;
  case 'pan:trash':swish(0,2230,310,.21);tap(.11,138);break;
  case 'pan:add':case 'pan:apply':noise(0,2420,.15,.074,880);bubble(.027,407);break;
  case 'pan:mix':for(let i=0;i<3;i++){noise(i*.088,780,.154,.121,1780);note(i*.09,830,.064,.023)}break;
  case 'pan:lid':tap(0,470);note(.031,811,.068,.039,'triangle',250);break;
  case 'pan:cut':for(let i=0;i<2;i++){swish(i*.117,3500,1500,.089);tap(.044+i*.117,248)}break;
  case 'pan:bake':noise(0,1800,.44,.119,415,.78,.05);noise(.02,5150,.33,.047);break;
  case 'pan:serve':tap(0,286);pluck(.056,784);pluck(.11,1047);break;
  case 'pan:layout':tap(0,218);tap(.051,326);tap(.108,440);break;
  case 'guns':metal();tap(.109,240);break;
  case 'gunMod':metal();break;
  case 'toggleGun':swish(0,2000,430);tap(.082,216);break;
  case 'settings':tap(0,660);tap(.046,370);break;
  case 'adjust':note(0,310+value*4,.12,.042);break;
  case 'chatOpen':bubble(0,310);pluck(.075,740);break;
  case 'chatClose':note(0,630,.13,.036,'sine',270);break;
  case 'chatSend':swish(0,540,2150);bubble(.032,480);break;
  case 'rank':paper();pluck(.059,622);break;
  case 'more':paper();tap(.079,526);break;
  default:{
   if(sample?.('soft',0,.134,.97))return;
   // Less frequent controls keep a stable two-part acoustic signature.
   let seed=0;for(const c of key)seed=(seed*31+c.charCodeAt(0))%997;
   tap(0,320+seed%331,.033);
   note(.018,392+seed%160,.106,.022,'sine',375+seed%402)
  }
 }
}
