import {icon} from './nest-view.js?v=8b7e3f158278';
// Something rare runs or flies past the homes, often behind the player's back. A line
// at the top says so, and one tap takes the camera to it. The way back is one tap too,
// and it comes back by itself when the show is over.
const calls={
 river:{
  night:['Đàn thú ngân hà đang chạy qua','Bấm để tới ngắm','Đàn thú ngân hà chạy dọc dải sao'],
  day:['Đàn thú cầu vồng đang chạy qua','Bấm để tới ngắm','Đàn thú chạy dọc dải mây cầu vồng']
 },
 dragon:{day:['Rồng đang lượn quanh đảo','Bấm để tới ngắm','Rồng bay ngang qua đảo']},
 whale:{night:['Cá voi ngân hà đang bơi qua','Bấm để tới ngắm','Cá voi ngân hà bơi giữa trời sao']},
 dolphins:{
  night:['Đàn cá heo hồng ngân hà đang bơi qua','Bấm để tới ngắm','Đàn cá heo hồng ngân hà nhảy múa giữa trời sao'],
  day:['Đàn cá heo hồng đang bơi qua','Bấm để tới ngắm','Đàn cá heo hồng nhảy múa giữa trời mây']
 }
};
const enough=9; // seconds that must be left to be worth the way
export function wordsOf(kind,dark){const q=calls[kind];return q?.[dark?'night':'day']||q?.day||q?.night||null}

export function nestGaze(app){
 const {ui,box,find,tone}=app;
 let looked=0,shown='';const seen=new Set();
 const calm=()=>ui.mode==='walk'&&ui.scene.hero&&!ui.arriving&&!ui.guide?.on&&!ui.sheetName&&!ui.shooting&&!ui.outing?.on()&&!ui.scene.crossing&&!document.querySelector('.nsFlash.grand');
 // A notice lies where the invitation would. It waits, and if too little of the flight is
 // left by then, there is none.
 const noticed=()=>!!document.querySelector('#toast.show');
 // The first that the player has neither seen nor waved away.
 const next=()=>calm()?ui.scene.rare.find(q=>q.left>enough&&!seen.has(q.id)):null;
 function hide(){if(shown){shown='';find('.nsCall').hidden=true}}
 // After each picture, a few times a second.
 function gazeTick(){
  const now=performance.now();if(now-looked<400)return;looked=now;
  const el=find('.nsCall');if(!el)return;
  const rare=noticed()?null:next();if(!rare){hide();return}
  if(shown===rare.id)return;
  const [head,tip]=wordsOf(rare.kind,rare.dark);
  el.innerHTML='<button data-do="gaze">'+icon('star')+'<span><b>'+head+'</b><small>'+tip+'</small></span></button><button data-do="ungaze" aria-label="Đóng lời mời">'+icon('close')+'</button>';
  el.hidden=false;shown=rare.id
 }
 // Every panel steps aside, as for a photo.
 function gaze(){
  const rare=next();if(!rare){hide();return}
  const {out}=ui.scene.view,back=()=>{if(!ui.alive)return;ui.shooting=false;box.classList.remove('shooting','gazing');find('.nsShoot').hidden=true;ui.scene.set({out});app.layout();app.visitor()};
  if(!ui.scene.gaze(rare.kind,back)){hide();return}
  seen.add(rare.id);hide();tone('homes');ui.shooting=true;box.classList.add('shooting','gazing');ui.scene.set({out:true});
  const el=find('.nsShoot');el.innerHTML='<p>'+wordsOf(rare.kind,rare.dark)[2]+'</p><button class="go" data-do="gazeEnd">'+icon('back')+'Góc cũ</button>';el.hidden=false;app.layout()
 }
 // True when there was something to come back from.
 function gazeEnd(){if(!box.classList.contains('gazing'))return false;ui.scene.gaze('');tone('back');return true}
 function ungaze(){seen.add(shown);hide();tone('tab')}
 return {gazeTick,gaze,gazeEnd,ungaze};
}
