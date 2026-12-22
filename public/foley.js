// Short close-up sounds. A bed can sit under a melodic reward or an impact.
// Standalone gestures replace the oscillator effect once the bank is ready.
const gestures=new Map();
function bind(clip,keys,volume=.14,tune=1,layer=false){
 for(const key of keys.split(' '))gestures.set(key,{clip,volume,tune,layer})
}
// A control's role determines its sound, independent of item index or
// previous taps. Use the same grouping while the MP3 is loading.
const controls=new Map();
function buttons(clip,hz,keys){
 for(const key of keys.split(' '))controls.set(key,{clip,hz})
}
buttons('tap',295,'touch finger aim ok');
buttons('tick',370,'adjust');
buttons('soft',248,'slot tryFace filter pin');
buttons('toggle',278,'soundOn musicOn musicOff fullscreen switch toggleGun showFps compactLobby largeTouch leftHand mazeGuide colorAssist thirdKitchen mazeMusic');
buttons('tab',330,'category tab nursery profileTab seed region filterToggle shelf zoom graphics');
buttons('select',392,'ready choose map sort color');
buttons('back',225,'prev undo cancel back return skip dismiss');
buttons('close',241,'close leave exit home quit bloomBack confirmLeave chatClose');
buttons('open',350,'next more chatOpen previewHero preview cameraMenu modes settings profile characters poses invite');
export function buttonCue(key){return controls.get(key)}
bind('error','error',.13,.92);
bind('paper','cardPick guide help tutorial lesson library rank',.14);
bind('page','cards guideBook journey quests ranks',.12,1.3);
bind('brush','shuffle',.13,1.15);
bind('wood','cardDrop stone rack pan:layout work',.17,1.22);
bind('glass','ball',.23);
bind('clack','rail cue',.2,1.55);
bind('drop','pocket',.15,.83,true);
bind('latch','shutter',.16,1.12,true);
bind('cloth','dress tryClothes',.15,1.16);
bind('silk','tryHair idea',.12,1.42);
bind('zip','handSave style',.12,1.28);
bind('step','tryShoe',.16);
bind('step','footstep',.072,.98);
bind('crystal','tryJewel gems',.12,1.02,true);
bind('silk','setPreview outfits',.14,1.08,true);
bind('coins','buy sold exchange claim wallet store',.14,1.24,true);
bind('okay','apply unlock gardenUnlock fishEvolve',.11,1.02,true);
bind('bell','reward cardWin caroWin arenaWin bloomWin mazeClear',.065,.94,true);
bind('plop','sow fishFeed bomb',.17,.96,true);
bind('pop','harvest collect fishSelect pets inspect chatSend message',.16,1.14,true);
bind('shell','seeds plantAll expand',.12,1.26,true);
bind('splash','fish fishArrive dive',.1,1.25,true);
bind('water','water sprinkle pan:pour',.14,1.15);
bind('rain','rain',.12,1.14,true);
bind('fizz','wipe pan:add pan:apply',.11,1.34);
bind('swirl','lift farm enter maze vanish',.087,1.3,true);
bind('door','kitchen barn homes',.09,1.42,true);
bind('pot','pan:mix cook mill',.12,1.1,true);
bind('dish','pan:create pan:serve pan:place',.13,1.12);
bind('chop','pan:cut',.14,1.25,true);
bind('slice','pan:take',.095,1.5);
bind('metal','pan:lid pan:bake guns gunMod reload',.11,1.18);
bind('scroll','pan:trash pan:discard spray',.15,.82);
bind('hit','hurt punch',.18,.91,true);
bind('boom','blast bloomBurst',.19,.85,true);
bind('shot','fire',.145,1.22,true);
bind('pluck','pickup boost heal',.14,1.13,true);

export function gesture(sample,key,value){
 const g=gestures.get(key);
 if(!g)return false;
 const impact=key==='rail'||key==='ball'||key==='cue';
 const velocity=impact?.25+.75*(value??1):1;
 const tune=key==='fire'?1-.42*value:1;
 if(!sample(g.clip,0,g.volume*velocity,g.tune*tune))return false;
 if(key==='tryShoe')sample('step',.114,.115,1.13);
 if(key==='setPreview'||key==='outfits')sample('crystal',.119,.069,.97);
 if(key==='pan:bake')sample('bell',.32,.071,1.16);
 return !g.layer
}
