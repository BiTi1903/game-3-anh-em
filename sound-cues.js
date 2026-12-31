import {known,packOf} from './sound-bank.js?v=f5b8d2bf8700';
import {deck} from './sound-chance.js?v=f5b8d2bf8700';
// Which recording answers each action. Every button in the game shares one
// sound, `tap`; a name that is not listed here is a button.
//
// A cue is a clip, or [clip, {rate, gain, gap, vary}]: `rate` changes the pitch,
// `gap` is the shortest time between two of them and `vary` moves the pitch a
// little each time, so that a row of shots does not sound like a machine. What
// is a tune moves less. sound.js also deals the takes of a clip like cards.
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
 'nest:horn':'o.horn','nest:bell':'o.bike','nest:start':'o.car','nest:bounce':['o.boing',{gap:.3}],'nest:thunder':['o.thunder',{vary:.09}],'nest:dragon':['o.dragon',{gap:2,vary:.05,gain:1.55}],'nest:whale':['o.whale',{gap:2,vary:.04,gain:1.55}],'nest:wind':'g.gale',
 'fx:cannon':n=>['cannon',{gain:.45+.55*(n||0),rate:1.2-.2*(n||0)}],'fx:power':['heal',{rate:1.12}],
 'hue:right':n=>['right',{rate:tone(n)}],'fx:tap':'tap'
};
const small={
 'o.horn':{gain:1.3,gap:.25},'o.siren':{gain:1.2,gap:.45},
 tap:{gap:.05,vary:.02},'g.throw':{gap:.085,vary:.03},'g.hit':{gap:.07,vary:.04},'g.cold':{gap:.07,vary:.03},'g.corn':{gap:.07,vary:.04},
 'g.grape':{gap:.09,vary:.04},'g.starhit':{gap:.09},'g.clink':{gap:.1,vary:.05},'g.bite':{gap:.2,vary:.06},'g.fire':{gap:.24,vary:.05},
 'g.down':{gap:.07,vary:.06},'g.burst':{gap:.09,vary:.05},'g.thorn':{gap:.16,vary:.05},'g.boom':{gap:.1,vary:.04},'g.erupt':{gap:.3},
 'g.sun':{gap:.06},'g.heal':{gap:.4},dig:{gap:.1},shot:{gap:.07,vary:.03},blast:{gap:.06,vary:.05},hit:{gap:.06,vary:.04},cannon:{gap:.08,vary:.04},
 harvest:{vary:.03},sow:{vary:.03},place:{vary:.03},pop:{vary:.03},card:{vary:.02},carddrop:{vary:.02}
};
// Little tunes: a pitch that wanders would sound out of tune.
const tunes=new Set('invite join leave start ready count message reward claim unlock upgrade win win2 lose level right wrong gem heal ding serve deliver g.win g.lose g.star g.combo g.boost g.sleep g.heal o.icecream o.doorbell'.split(' '));
// Pets that live in water swallow, the others chew.
const swimmers=new Set([5,8,17,20,24,25,29,31]);
// A young pet has a smaller, higher voice. 11 is an awakened pet.
const pitch=level=>level>10?.93:1.13-.018*(Math.max(1,level)-1);
function pet(id,action,level){
 const r=pitch(level),v=clip=>'pet-'+id+'/'+clip,call=v('call'),soft=v('soft'),play=v('play');
 const glow=level>10?[['jewel',.05,.5,.84]]:[];
 // [clip, seconds from now, loudness, pitch]
 switch(action){
  // Stroked, a pet answers once, twice, or with a bit of its playful voice.
  case 'pet':{const mood=Math.random();return [mood<.6?[soft,0,1,r]:[play,0,.7,r*1.05],...mood>.85?[[soft,.7,.7,r*1.06]]:[],...glow]}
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
// from now, loudness, pitch]. Each touch deals another little figure.
const semi=n=>2**(n/12),run=(clip,notes,step,gain,from=0)=>notes.map((n,i)=>[clip,from+i*step,gain,semi(n)]);
const figures=deck([[0,4,7,12],[12,7,4,0],[0,7,4,9],[4,7,12,16],[9,4,7,12],[-3,0,4,9],[7,12,9,16],[2,7,11,14]]),sparks=deck([-3,0,2,4,7,9]),lids=deck([[4,9],[7,12],[0,7],[9,4],[2,11]]);
// The music box knows five old songs, all older than any copyright: each line is
// a note and its length in beats. In order: "Ah vous dirai-je, maman" in two
// halves, "Frère Jacques", Beethoven's "Ode to Joy" and "Für Elise", Brahms's
// lullaby. The last one is our own.
const songs=deck([
 [.4,'0 1 0 1 7 1 7 1 9 1 9 1 7 2 5 1 5 1 4 1 4 1 2 1 2 1 0 2'],[.4,'7 1 7 1 5 1 5 1 4 1 4 1 2 2 7 1 7 1 5 1 5 1 4 1 4 1 2 2'],
 [.36,'0 1 2 1 4 1 0 1 0 1 2 1 4 1 0 1 4 1 5 1 7 2 4 1 5 1 7 2'],[.36,'4 1 4 1 5 1 7 1 7 1 5 1 4 1 2 1 0 1 0 1 2 1 4 1 4 1.5 2 .5 2 2'],
 [.25,'16 1 15 1 16 1 15 1 16 1 11 1 14 1 12 1 9 3 0 1 4 1 9 1 11 3 4 1 8 1 11 1 12 3'],[.38,'4 .5 4 .5 7 2 4 .5 4 .5 7 2 4 .5 7 .5 12 1 11 1 9 1 9 1 7 2'],
 [.34,'0 1 4 1 7 1 9 2 7 1 4 1 2 2 4 1 7 1 12 1 9 2 7 3']
]);
function box(){
 const [beat,line]=songs(),words=line.split(' ').map(Number),parts=[];let at=.2;
 for(let i=0;i<words.length;i+=2){parts.push(['ding',at,.34,semi(words[i])]);at+=words[i+1]*beat}
 return parts
}
const scores={
 'nest:spark':()=>[['jewel',0,.75,1.1*semi(sparks())]],
 'nest:harp':()=>run('jewel',figures(),.08+Math.random()*.035,.5),
 'nest:open':()=>[['lid',0,.8,1.1],...run('jewel',lids(),.14,.5,.18)],
 'nest:box':()=>[['lid',0,.45,1.2],...box()],
 'nest:tune':box,
 // The grand Tele effects, timed to what is seen: see `acts` in nest-portals-grand.js.
 'tele:phoenix':()=>[['trip',0,.8,.8],['g.fire',.35,.7,.8],['g.blaze',.95,1,1],['g.boom',1,.7,.85],...run('jewel',[0,4,7,12,16],.11,.42,1.3)],
 'tele:dragons':()=>[['g.wave',.1,.7,1],['o.dragon',.35,1.3,1.05],...run('jewel',[0,3,7,10,12,15,19],.14,.36,1.1),['o.dragon',2.15,1,.88],['g.star',2.4,.9,1]],
 'tele:astral':()=>[['g.omen',0,.6,1.1],['g.portal',.55,1,1],['g.boom',.8,.55,.7],...run('jewel',[12,7,16,11,19,14,24],.16,.34,1.1),['level',3.8,.5,1.1]],
 'tele:foxfire':()=>[['g.omen',0,.45,1.25],['g.fire',.12,.5,1.3],['g.fire',.5,.45,1.5],...run('jewel',[0,3,7,10,12,15,19,22,24],.12,.38,1.05),['g.boom',1.36,.5,.95],['g.kite',1.5,.7,.9],...run('jewel',[24,19,15,12,7],.22,.26,2.4)],
 'tele:swords':()=>[['g.dash',.1,.7,.9],['g.clink',.35,.6,1.15],['g.wind',.75,.8,.8],['g.stomp',1.66,.9,.85],['g.boom',1.68,.8,.75],...[1.9,2.15,2.4,2.7,3,3.3].map((at,i)=>['g.clink',at,.42,.95+i*.07]),['g.dash',4.5,.8,1.15],['g.star',5,.7,1]],
 'tele:chronos':()=>[['g.break',.1,.5,1.2],...[.45,.62,.8,1,1.22,1.48].map((at,i)=>['g.clink',at,.34,1.7-i*.09]),['g.vault',1.05,.6,1.1],['ding',1.8,1,.4],['ding',1.82,.7,.6],['g.boom',1.8,.6,.7],...run('jewel',[0,4,7,11,12,16,19],.2,.3,2.2),['g.break',4.8,.5,1.05]],
 // Up into the light, and the landing at the other end: for the smaller effects.
 'tele:up':()=>[['g.dash',.1,.4,.95],...run('jewel',[0,4,7,12,16],.09,.34,.1),['g.wind',.45,.55,1.25]],
 'tele:down':()=>[['g.wind',0,.4,1.4],['bloom',.42,.7,1],...run('jewel',[16,12,7,12],.09,.32,.55)],
 // A party: flames, a hand clap, and the big show that all guests have earned.
 'nest:jets':()=>[['g.fire',0,.8,1.1],['g.blaze',.18,.6,1.2]],
 'nest:clap':()=>[0,.17,.34,.51].map(at=>['lid',at,.4,2.1+Math.random()*.3]),
 'nest:show':()=>[['level',0,.6,1],['g.blaze',.3,.8,1],...run('jewel',[0,4,7,12,16,19,24],.1,.45,.3),['cannon',.6,.5,1.1],['blast',1.3,.5,.9],['cannon',1.2,.5,1.3],['blast',2,.5,1.1],['blast',2.7,.45,.85]],
 'nest:works':()=>{
  const parts=[];let at=0;
  for(let i=0;i<4;i++){parts.push(['cannon',at,.5,1.1+Math.random()*.3],['blast',at+.75+Math.random()*.35,.42,.92+Math.random()*.4]);if(i%2)parts.push(['jewel',at+1.05,.35,1.1+Math.random()*.4]);at+=.35+Math.random()*.5}
  return parts
 }
};
// What to play: {key, pet, gap, vary, parts}. The key keeps one action from
// being heard twice when two screens answer the same tap.
export function cue(name,value,level=1){
 if(name.startsWith('pet:'))return {key:name+value,pet:true,gap:.12,vary:.035,parts:pet(Number(value)||1,name.slice(4),level)};
 if(Object.hasOwn(scores,name)){const score=scores[name];return {key:name,pet:false,gap:.2,vary:.006,parts:typeof score==='function'?score():score}}
 // A boss has one voice: when it arrives, when it takes aim and when it falls.
 const [,moment,world]=/^(boss|omen|bossdown):(\d)$/.exec(name)||[];
 if(moment){
  const voice='g.boss'+world;
  return {key:moment,pet:false,gap:.3,vary:.03,parts:moment==='boss'?[['g.big',0,.9,1],[voice,.95,1,1]]:moment==='omen'?[['g.omen',0,.9,1],[voice,.1,.7,1.06]]:[['g.bigdown',0,1,1],[voice,.12,.9,.82]]}
 }
 let hit=Object.hasOwn(cues,name)?cues[name]:/^[ghot]\./.test(name)&&known(name)?name:name.startsWith('fx:')&&known(name.slice(3))?name.slice(3):'tap';
 if(typeof hit==='function')hit=hit(value,level);
 const [clip,own={}]=Array.isArray(hit)?hit:[hit],set={gap:.038,vary:tunes.has(clip)||clip.startsWith('t.')?.006:.03,rate:1,gain:1,...clip.startsWith('h.')&&{gap:packOf(clip)==='call'?1.1:.45,vary:.004,gain:1.3},...small[clip],...own};
 return {key:clip,pet:false,gap:set.gap,vary:set.vary,parts:[[clip,0,set.gain,set.rate]]}
}
