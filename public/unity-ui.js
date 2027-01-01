// The screens that the Unity app puts up itself (unity/Assets/Ui). On the web, and in an app without them, `native`
// is false and every screen stays the one of the page. Otherwise the page goes on keeping the rules: its own buttons
// are there but unseen, a screen of Unity shows what they say, and a press on it presses them.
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
  hide(){if(last!=='')door.say(name,last='')}
 }
}
let sheet;
/** Lays the sheet into a part of the page: what comes after it there lies above it. */
export function laySheet(into){
 if(!sheet){sheet=document.createElement('canvas');sheet.id='unitySheet';sheet.setAttribute('aria-hidden','true');sheet.view=sheetView}
 if(sheet.parentNode!==into)into.append(sheet)
}
let covered=false;
/** Something of the page lies over the sheet: fingers go to the page. */
export function cover(yes){if(native&&covered!==yes){covered=yes;door.say('cover',yes?'1':'0')}}
/** Puts a button of the page where Unity drew its own: for the guide, and for whoever asks what lies at a place. */
export function putAt(el,[x,y,w,h]){
 const s=el.style,px=v=>v+'px';s.position='fixed';s.left=px(x);s.top=px(y);s.width=px(w);s.height=px(h);s.margin='0';s.right=s.bottom='auto';s.minWidth=s.minHeight='0'
}
