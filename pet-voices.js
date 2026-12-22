import {talent} from './pet-traits.js?v=fae05159f252';
// Fundamental, seconds, harmonics, syllable contour, vibrato (Hz and depth),
// and the centre of the breath noise. Indices match the permanent species IDs.
const voices=[
 null,
 [610,.25,[1,.21,.04],[.81,1.08,1.22,1],7,.018,1800], // Mochi
 [425,.48,[.62,1,.47,.14,.08],[.7,1.15,1.32,1.26,.92,.65],5,.022,1100], // cat
 [870,.17,[1,.28,.17],[.84,1.1,1.12,.82],13,.035,3200], // rabbit
 [1030,.27,[1,.05,.19,.03],[1,1.33,1.19,1.5],10,.023,4100], // fairy
 [320,.17,[1,.39,.22],[.55,.7,1.5,1.8],8,.012,850], // puffer
 [215,.4,[.7,.94,.53,.17,.35],[.85,.79,1.38,1.22,.9],19,.052,660], // mist dragon
 [545,.33,[1,.72,.12,.31],[.91,1.32,1.1,1.26,.76],12,.045,2150], // star fox
 [1160,.26,[1,.05,.03],[.69,.86,1.52,1.2,.84],21,.045,2800], // dolphin
 [158,.58,[.46,.67,.91,1,.68,.35,.29],[.66,.97,1.2,1.15,1.06,.72],8,.038,610], // mammoth
 [132,.38,[.82,.91,.52,.35,.51,.18,.2],[1.1,1.38,1,.79,.71],31,.12,470], // tiger
 [107,.52,[1,.45,.71,.59,.22,.57,.19,.21],[.82,1.24,1.34,1.1,.9,.61],24,.11,365], // lion
 [196,.57,[.69,.84,.61,.34,.22,.4],[.63,.92,1.5,1.37,1.06,.97],12,.047,940], // sky dragon
 [748,.42,[1,.32,.22,.14,.08],[.82,1,1.48,1.31,1.53,1.1],14,.043,3300], // phoenix
 [144,.5,[.5,1,.73,.47,.24,.49,.26,.16],[.82,1.37,1.19,.84,1,.66],29,.095,550], // ruby dragon
 [932,.49,[1,.09,.14,.18],[1.4,1.26,.88,1.32,1.12,1.51],9,.028,3900], // frost phoenix
 [369,.42,[1,.41,.31,.08],[.61,1.15,1,1.02,.79],6,.034,1650], // deer
 [220,.73,[1,.5,.22,.11,.04],[1.45,1.38,1,.72,.81,1.1],4,.024,485], // whale
 [494,.36,[.78,.57,.23,.38,.11],[.8,1.44,1.25,1.31,.91],16,.047,1950], // nine-tailed fox
 [330,.55,[.83,.95,.5,.21,.16,.21],[.88,1.54,1.29,1.18,.91,.69],9,.096,1350], // pegasus
 [176,.61,[.7,.62,1,.27,.36,.29],[1.23,1.45,1.07,.82,.69,.92],15,.057,730], // sea dragon
 [587,.4,[.6,.71,.4,.52,.2,.08],[.83,1.43,1.25,.95,.65],18,.055,2600], // griffin
 [285,.43,[1,.51,.43,.22],[.83,1.17,.94,.72],6,.04,1300],
 [1250,.19,[1,.23,.11],[.83,1.36,1.56,1.16],21,.025,3600],
 [241,.42,[1,.42,.22,.07],[.72,1.05,.98,.74],7,.039,730],
 [794,.25,[1,.22,.06],[.74,.95,1.43,1.62],16,.034,2300],
 [684,.38,[.87,.67,.12,.31],[.91,1.16,1.24,.75],11,.056,1600],
 [512,.58,[.76,1,.34,.31],[.79,1.49,1.42,.78],12,.081,3100],
 [370,.46,[1,.14,.025],[1.32,1.13,.89,.95],4,.02,620],
 [183,.64,[1,.35,.21,.15],[.67,1.24,1.38,.97,.72],9,.035,880],
 [624,.45,[1,.36,.15,.21],[.8,1.15,1.41,1.21,1.5],11,.04,1710],
 [285,.56,[.72,1,.36,.31,.08],[.89,1.32,.93,1.41,.67],15,.06,960],
 [437,.41,[1,.67,.28,.09,.12],[.62,1.31,1.12,.77,.62],8,.05,1250]
];

// Recording, base speed. Fantasy companions borrow natural textures.
// Only their calls keep a quiet pitched layer when recordings are available.
const colours=[null,
 ['bunny',1.06],['meow',1],['bunny',.96],['peacock',1.09],
 ['plop',.96],['deer',.78],['fox',1.06],['orca',1.15],
 ['deer',.72],['tiger',1],['lion',1],['lion',.87],
 ['hawk',1],['tiger',.82],['hawk',.89],['deer',1],
 ['whale',1],['fox',.91],['horse',1],['whale',.89],
 ['hawk',.81],['bunny',.79],['swirl',1],['water',.81],
 ['pop',1],['fox',1.12],['peacock',1],['purr',.78],
 ['orca',.92],['horse',.91],['whale',1.16],['meow',.8]
];
const natural=new Set([2,3,7,10,11,16,17,18,19,27,32]);
export function petVoice({call,note,noise,sample=()=>false},id,action,level=1){
 if(!voices[id])return;
 const [pitch,length,harmonics,path,speed,depth,breath]=voices[id];
 const {tier}=talent(id,Math.min(10,level),level>10);
 const base=pitch*2**(-((level-1)*.21+tier*.65)/12);
 const [colour,speedScale]=colours[id];
 const purring=(id===2||id===32)&&action==='pet';
 const wild=[6,9,10,11,12,14,20,21].includes(id);
 const bright=[3,4,8,13,15,23,25,27].includes(id);
 function syllable(at,tune,duration,volume=1){
  // Keep the recording recognizable. Care gestures and growth move pitch
  // only slightly. Longer recordings play once, without overlapping echoes.
  const speedRatio=1+(tune-1)*.28-(level-1)*.004-tier*.021;
  const recorded=sample(purring?'purr':colour,at,(bright?.097:purring?.148:.119)*volume,
   speedScale*speedRatio);
  if(recorded&&natural.has(id))return true;
  if(recorded&&id===14&&tier)sample('rumble',at+.08,.039*volume,.85);
  const hz=Math.min(pitch,bright?635:780)*(base/pitch)*tune,seconds=length*duration;
  const volumeScale=(bright?.026:wild?.05:.038)*volume*(recorded?.38:1);
  // Stage I adds warmth, stage II a fifth, awakening a high answer.
  if(tier)call(at,harmonics,hz*.5,path,seconds,.27*volumeScale,speed,.016);
  if(tier>=2)call(at+.036,harmonics,hz*1.5,path,seconds,.19*volumeScale,speed,.012);
  if(tier===3)note(at+seconds*.65,bright?784:523,.4,.009);
  call(at,harmonics,hz,path,seconds,volumeScale,speed,depth);
  noise(at,breath,seconds*.92,(wild?.076:.027)*volume*(recorded?.35:1),breath*.6,1.4,.031);
  if(wild&&!tier&&!recorded)call(at,harmonics,hz*.502,path,seconds*.94,.036*volume,speed*.66,.09);
  if(id===5||id===8||id===20)note(at+seconds*.67,490,.085,.029,'sine',1110);
  if(id===2&&action==='pet')call(at+.04,harmonics,115,[1,.92,1.02,.84],.55,.041,26,.145);
  if(id===17)call(at+.12,harmonics,hz*1.502,path,seconds,.017,3,.028);
  if(id===19)for(let i=0;i<3;i++)note(at+i*.102,224,.06,.027,'triangle',100);
  return recorded
 }
 function sparkle(start,notes){
  for(const [i,hz] of notes.entries())note(start+i*.09,hz*.66,.29,.016,'sine',hz*.662)
 }
 switch(action){
  case 'talk':syllable(0,1,.67,.56);break;
  case 'bath':sample('splash',0,.14,1.24);noise(0,2400,.26,.06,570);syllable(.17,1.18,.89);break;
  case 'brush':
   for(const t of [0,.165])if(!sample('brush',t,.09,1.47))noise(t,3100,.17,.05,970);
   syllable(.24,.93,.91);break;
  case 'pet':syllable(0,.89,1.09,.88);break;
  case 'play':if(!syllable(0,1.12,.55))syllable(length*.48+.05,1.32,.8,.9);break;
  case 'feed':
   sample('chew',0,.115,1.23);
   for(const at of [0,.094]){noise(at,2700,.091,.083,650);note(at,330,.055,.043,'triangle',175)}
   syllable(.18,.98,.78);break;
  case 'level':
   sparkle(0,[523,659,784,1047]);syllable(.23,1.12,1);break;
  case 'evolve':case 'awaken':case 'mastery':case 'shiny':{
   const crown=action==='awaken',rise=crown?3:Math.max(1,tier);
   sample(crown?'gong':'swirl',0,.11,1.1);
   note(0,131,.75,.044,'sine',262,.07);
   sparkle(.095,[[0],[392,494,587,784],[392,523,659,784,1047],[392,523,784,988,1175,1568]][rise]);
   sample('bell',.28,.053,.79+rise*.06);
   syllable(.36,1.05,1);
   if(crown){sparkle(.78,[1047,1319,1568,2093]);sample('crystal',1,.045,.92)}
   break
  }
  case 'hatch':
   sample('shell',0,.14,1.32);sample('smash',.18,.044,.98);
   for(let i=0;i<3;i++)noise(i*.077,1800+i*640,.084,.104,700);
   note(.19,230,.15,.056,'sine',780);
   syllable(.29,1.19,1.08);break;
  case 'away':syllable(0,.81,.67,.8);noise(.05,1700,.31,.05,300);break;
  case 'trip':sample('swirl',0,.116);syllable(0,1,.59);noise(.12,480,.32,.077,2750,.9,.09);break;
  case 'home':sample('coins',.15,.112);syllable(0,.97,.86);sparkle(.17,[784,1175,988]);break;
  case 'work':sample('clack',0,.107);note(0,340,.071,.04,'triangle',167);syllable(.08,1.04,.61);break;
  case 'helper':syllable(0,1.1,.83);sparkle(.13,[587,880]);break;
  case 'join':syllable(.05,1.03,1);sparkle(0,[494,740,988]);break;
  case 'greet':if(!syllable(0,1,.84)&&(bright||id===1))syllable(length*.75,1.21,.52,.75);break
 }
}
