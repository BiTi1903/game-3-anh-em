// The screens that the Unity app puts up itself (unity/Assets/Ui). On the web, and in an app without them, `native`
// is false and every screen stays the one of the page. Otherwise the page goes on keeping the rules: its own buttons
// are there but unseen, a screen of Unity shows what they say, and a press on it presses them.
import {symbol} from './symbols.js';
const door=globalThis.anh3Ui;
export const native=!!door;
// The number of the 3D view that stands for the sheet of Unity, see Ui.Sheet.
const sheetView=900001;
const screens=new Map();
if(native)document.documentElement.classList.add('nativeUi');
if(door)door.heard=words=>{const [name,...rest]=words.split('|'),what=rest.join('|'),s=screens.get(name);if(what.startsWith('places|'))s?.placed(what.slice(7));else s?.press(what)};
/** One screen: `press` hears the name of the part that was pressed, `placed` where the parts stand. */
export function screen(name,{press=()=>{},placed=()=>{}}={}){
 screens.set(name,{press,placed});let last;
 return {
  show(state){const words=JSON.stringify(state);if(words!==last){last=words;door.say(name,words)}},
  // Words of its own kind, for a screen that keeps what it was told.
  tell(words){last=null;door.say(name,words)},
  hide(){if(last!=='')door.say(name,last='')}
 }
}
/** What Unity needs to put up a part of the page itself, see unity/page/mirror.js. */
export const rows=(el,hud,place)=>door.rows(el,hud,place),partOf=name=>door.part(name),ageOf=canvas=>door.age(canvas);
let sheet,home=null,lent=null;
/** Lays the sheet into a part of the page: what comes after it there lies above it. Says whether it lay elsewhere. */
export function laySheet(into){
 if(!sheet){sheet=document.createElement('canvas');sheet.id='unitySheet';sheet.setAttribute('aria-hidden','true');sheet.view=sheetView}
 home=into;const to=lent||into;if(sheet.parentNode===to)return false;to.append(sheet);return true
}
/** A window takes the sheet up to itself, with everything on it, and gives it back with null. */
export function lendSheet(window){lent=window;const to=lent||home;if(to)laySheet(home||to);return true}
// A screen over the lobby keeps the sheet to itself until it goes.
const holders=new Set(),waiting=[];
export const held=()=>holders.size>0;
export const whenFree=f=>{waiting.push(f)};
export function holdSheet(name,yes){
 if(yes)holders.add(name);else if(holders.delete(name)&&!holders.size)for(const f of waiting)f();
}
let covered=false;
/** Something of the page lies over the sheet: fingers go to the page. */
export function cover(yes){if(native&&covered!==yes){covered=yes;door.say('cover',yes?'1':'0')}}
/** Puts a button of the page where Unity drew its own: for the guide, and for whoever asks what lies at a place. */
export function putAt(el,[x,y,w,h]){
 const s=el.style,px=v=>v+'px';s.position='fixed';s.left=px(x);s.top=px(y);s.width=px(w);s.height=px(h);s.margin='0';s.right=s.bottom='auto';s.minWidth=s.minHeight='0'
}
/** Shows a drawing of the page in a screen of Unity, there under the name `live:` + key. */
export function snap(key,canvas){requestAnimationFrame(()=>door.picture?.(key,canvas))}
const signs=new Set();
/** A sign of symbols.js for a screen of Unity. */
export function sign(name,colour='#fff6e0'){
 const key='sign/'+name+colour;
 if(!signs.has(key)){
  signs.add(key);
  const c=document.createElement('canvas'),i=new Image();c.width=c.height=96;
  i.onload=()=>{c.getContext('2d').drawImage(i,0,0,96,96);snap(key,c)};
  i.src='data:image/svg+xml,'+encodeURIComponent(symbol(name).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replaceAll('currentColor',colour))
 }
 return 'live:'+key
}
