import {known} from './sound-bank.js?v=5042a92572b5';
// Which recording answers each action. Every button in the game shares one
// sound, `tap`; a name that is not listed here is a button.
//
// A cue is a clip, or [clip, {rate, gain, gap, vary}]: `rate` changes the pitch,
// `gap` is the shortest time between two of them and `vary` moves the pitch a
// little each time, so that a row of shots does not sound like a machine.
const steps=[0,2,4,7,9,12,14,16,19,21,24],tone=n=>2**(steps[Math.max(0,Math.min(steps.length-1,Math.round(n)||0))]/12);
const cues={
 // answers to what the player did
 error:'error',reward:'reward',claim:'claim',unlock:'unlock',gardenUnlock:'unlock',upgrade:'upgrade',improve:'upgrade',
 buy:'buy',exchange:'sold',sold:'sold',sell:'sold',tradeFood:'sold',deliver:'deliver',oven:'ding',
 message:'message',request:'invite',chatSend:'send',shutter:'shutter',stamp:'stamp',
 soundOn:'switch',musicOn:'switch',tableReady:'ready',lift:n=>['floor',{rate:2**((n||0)/12)}],
 adjust:n=>['tick',{rate:.8+Math.max(0,Math.min(100,n||0))/160,gap:.05}],
 // clothes
 dress:'cloth',tryClothes:'cloth',previewHero:'cloth',setPreview:'wear',apply:'wear',handSave:'wear',
 tryShoe:'shoe',tryHair:'hair',tryJewel:'jewel',tryFace:'pop',
 // gardens and pets' islands
 sow:'sow',plantAll:'sowall',harvest:'harvest',collect:'gather',gather:'gather',gatherAll:'gather',
 water:'water',sprinkle:'water',rain:'raincall',replant:'dig',breed:'breed',mill:'mill',cook:'cook',barn:'build',
 construct:'build',expand:'build',upgradeBuild:'build',inspect:'pop',serve:'serve',season:'sprinkle',syrup:'pour',feast:'eat',feedAll:'eat',
 // kitchen
 'pan:create':'lid','pan:take':'take','pan:place':'place','pan:trash':'bin','pan:discard':'bin','pan:add':'sprinkle','pan:apply':['hair',{rate:.8}],
 'pan:mix':'whisk','pan:lid':'lid','pan:cut':'cut','pan:bake':'sizzle','pan:cook':'sizzle','pan:pour':'pour','pan:serve':'serve','pan:layout':'place',
 take:'take',mix:'pop',bloom:'join',
 // tables
 cardPick:n=>['card',{rate:.94+(n||0)%13*.01}],cardDrop:'carddrop',shuffle:'shuffle',cardWin:'win',caroWin:'win',
 rack:'rack',cue:n=>['cue',{gain:.35+.65*(n||0)}],ball:n=>['ball',{gain:.15+.85*(n||0),gap:.03,vary:.03}],
 rail:n=>['rail',{gain:.2+.8*(n||0)}],pocket:'pocket',stone:n=>['stone',{rate:n?1.12:1}],aim:'tick',
 // other games
 bomb:'fuse',bloomWin:'win2',arenaWin:'win',mazeClear:'win2',arenaEnd:'lose',bloomEnd:'lose',
 // Tổ Ấm: the yard and the weather
 'nest:horn':'o.horn','nest:bell':'o.bike','nest:start':'o.car','nest:bounce':['o.boing',{gap:.3}],'nest:thunder':'g.bolt','nest:wind':'g.gale',
 'fx:cannon':n=>['cannon',{gain:.45+.55*(n||0),rate:1.2-.2*(n||0)}],'fx:power':['heal',{rate:1.12}],
 'hue:right':n=>['right',{rate:tone(n)}],'fx:tap':'tap'
};
const small={
 tap:{gap:.05,vary:.008},'g.throw':{gap:.085,vary:.03},'g.hit':{gap:.07,vary:.04},'g.cold':{gap:.07,vary:.03},'g.corn':{gap:.07,vary:.04},
 'g.grape':{gap:.09,vary:.04},'g.starhit':{gap:.09},'g.clink':{gap:.1,vary:.05},'g.bite':{gap:.2,vary:.06},'g.fire':{gap:.24,vary:.05},
 'g.down':{gap:.07,vary:.06},'g.burst':{gap:.09,vary:.05},'g.thorn':{gap:.16,vary:.05},'g.boom':{gap:.1,vary:.04},'g.erupt':{gap:.3},
 'g.sun':{gap:.06},'g.heal':{gap:.4},dig:{gap:.1},shot:{gap:.07,vary:.03},blast:{gap:.06,vary:.05},hit:{gap:.06,vary:.04},cannon:{gap:.08,vary:.04},
 harvest:{vary:.03},sow:{vary:.03},place:{vary:.03},pop:{vary:.03},card:{vary:.02},carddrop:{vary:.02}
};
// Pets that live in water swallow, the others chew.
const swimmers=new Set([5,8,17,20,24,25,29,31]);
// A young pet has a smaller, higher voice. 11 is an awakened pet.
const pitch=level=>level>10?.93:1.13-.018*(Math.max(1,level)-1);
function pet(id,action,level){
 const r=pitch(level),v=clip=>'pet-'+id+'/'+clip,call=v('call'),soft=v('soft'),play=v('play');
 const glow=level>10?[['jewel',.05,.5,.84]]:[];
 // [clip, seconds from now, loudness, pitch]
 switch(action){
  case 'pet':return [[soft,0,1,r],...glow];
  case 'play':return [[play,0,1,r],...glow];
  case 'dance':return [['start',0,.55,1],[play,.36,1,r*1.03],...glow];
  case 'feed':return [[swimmers.has(id)?'gulp':'eat',0,1,1],[soft,swimmers.has(id)?.5:.74,1,r]];
  case 'level':return [['level',0,.8,1],[play,.5,1,r]];
  case 'awaken':return [['evolve',0,.9,1],[call,.95,1.1,.93]];
  case 'hatch':return [['hatch',0,1,1],[soft,.72,1.1,1.2]];
  case 'away':return [[soft,0,.8,r],['trip',.2,.7,.94]];
  case 'trip':return [['trip',0,.9,1],[play,.26,.9,r]];
  case 'home':return [['home',0,.9,1],[call,.38,.9,r]];
  case 'work':return [['dig',0,.8,1],[soft,.32,1,r]];
  case 'helper':return [['join',0,.7,1],[call,.24,1,r]];
  case 'join':return [['join',0,.7,1],[play,.24,1,r]];
  default:return [[call,0,1,r],...glow]
 }
}
// The special pieces of Tổ Ấm answer with more than one clip: [clip, seconds
// from now, loudness, pitch]. The music box plays "Ah vous dirai-je, maman", an
// old French song, on the kitchen bell.
const semi=n=>2**(n/12),run=(clip,notes,step,gain,from=0)=>notes.map((n,i)=>[clip,from+i*step,gain,semi(n)]);
const scores={
 'nest:spark':[['jewel',0,.75,1.1]],
 'nest:harp':run('jewel',[0,4,7,12],.09,.5),
 'nest:open':[['lid',0,.8,1.1],...run('jewel',[4,9],.14,.5,.18)],
 'nest:box':[['lid',0,.45,1.2],...run('ding',[0,0,7,7,9,9,7],.4,.34,.2),...run('ding',[5,5,4,4,2,2,0],.4,.34,3.4)],
 'nest:works':[['cannon',0,.5,1.2],['cannon',.5,.5,1.3],['blast',1.2,.4,1.25],['cannon',1.1,.45,1.15],['blast',1.8,.4,1.1],['jewel',1.9,.35,1.2],['blast',2.4,.45,.95],['jewel',2.6,.35,1.4]]
};
// What to play: {key, pet, gap, vary, parts}. The key keeps one action from
// being heard twice when two screens answer the same tap.
export function cue(name,value,level=1){
 if(name.startsWith('pet:'))return {key:name+value,pet:true,gap:.12,vary:0,parts:pet(Number(value)||1,name.slice(4),level)};
 if(Object.hasOwn(scores,name))return {key:name,pet:false,gap:.2,vary:0,parts:scores[name]};
 // A boss has one voice: when it arrives, when it takes aim and when it falls.
 const [,moment,world]=/^(boss|omen|bossdown):(\d)$/.exec(name)||[];
 if(moment){
  const voice='g.boss'+world;
  return {key:moment,pet:false,gap:.3,vary:0,parts:moment==='boss'?[['g.big',0,.9,1],[voice,.95,1,1]]:moment==='omen'?[['g.omen',0,.9,1],[voice,.1,.7,1.06]]:[['g.bigdown',0,1,1],[voice,.12,.9,.82]]}
 }
 let hit=Object.hasOwn(cues,name)?cues[name]:/^[gto]\./.test(name)&&known(name)?name:name.startsWith('fx:')&&known(name.slice(3))?name.slice(3):'tap';
 if(typeof hit==='function')hit=hit(value,level);
 const [clip,own={}]=Array.isArray(hit)?hit:[hit],set={gap:.038,vary:0,rate:1,gain:1,...small[clip],...own};
 return {key:clip,pet:false,gap:set.gap,vary:set.vary,parts:[[clip,0,set.gain,set.rate]]}
}
