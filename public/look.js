// The shared colours of every bar, button and panel. The owner picks a set or four
// colours of their own in the admin page. Everything else, such as the ink on a
// button or the tint of a chosen card, follows from those four and stays readable.
export const looks={
 // The first set is what every game wears that has not chosen another, so it keeps its id.
 galaxy:{name:'Dải ngân hà',bar:'#33246b',end:'#8f4a97',soft:'#fbe8f3',go:'#fcca68',stars:true},
 jade:{name:'Quần đảo đèn sao',bar:'#11675f',end:'#2b3f72',soft:'#e3f0e6',go:'#ffc968',stars:true,text:'#192841',chosen:'#dcefe2'},
 blush:{name:'Hồng nhẹ',bar:'#a93f74',end:'#c9587f',soft:'#ffe9f1',go:'#ffd275',stars:false},
 lilac:{name:'Tím oải hương',bar:'#5b459f',end:'#7f62c4',soft:'#eee8fd',go:'#ffd275',stars:false},
 dusk:{name:'Hoàng hôn',bar:'#4a2560',end:'#c2514f',soft:'#ffeade',go:'#ffc65c',stars:true},
 sea:{name:'Xanh biển',bar:'#1d476b',end:'#2d657e',soft:'#e6eff4',go:'#fcca68',stars:false}
};
export const parts={bar:'Nền thanh, bắt đầu',end:'Nền thanh, kết thúc',soft:'Nút thường',go:'Nút chính'};
export const defaultLook=()=>({id:'galaxy'});
const colour=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/.test(v);
// Only a known set, or four plain colours, may reach the players.
export function cleanLook(v){
 if(v===undefined)return defaultLook();
 if(!v||typeof v!=='object')return;
 if(v.id==='violet')return defaultLook();
 if(Object.hasOwn(looks,v.id))return {id:v.id};
 if(v.id!=='custom'||typeof v.stars!=='boolean'||!Object.keys(parts).every(k=>colour(v[k])))return;
 return {id:'custom',bar:v.bar,end:v.end,soft:v.soft,go:v.go,stars:v.stars}
}
export const lookOf=look=>{const v=cleanLook(look);return v?.id==='custom'?v:looks[v?.id]||looks.galaxy};
export const lookName=look=>looks[cleanLook(look)?.id]?.name||'Tự chọn';

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const light=h=>{const [r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
export function contrast(a,b){const [x,y]=[light(a),light(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
// The first of these that reads on `ground`. Black or white always does.
const readable=(ground,...inks)=>[...inks,'#000000','#ffffff'].find(c=>contrast(c,ground)>=4.5);
// The same colour, moved only as far as it takes to read it on `ground`: darker on
// a light ground, lighter on a dark one.
function ink(tone,ground,least){
 const end=contrast('#140f24',ground)>=contrast('#fffdf6',ground)?'#140f24':'#fffdf6';
 for(let t=0;t<1;t+=.05){const shade=mix(tone,end,t);if(contrast(shade,ground)>=least)return shade}
 return readable(ground,end)
}
const stars='radial-gradient(1.2px 1.2px at 9% 28%,#fffc,#fff0),radial-gradient(1px 1px at 23% 74%,#fff9,#fff0),radial-gradient(1.5px 1.5px at 41% 18%,#ffe9b8,#fff0),radial-gradient(1px 1px at 58% 62%,#fffb,#fff0),radial-gradient(1.3px 1.3px at 74% 24%,#fffd,#fff0),radial-gradient(1px 1px at 88% 78%,#ffd6f3,#fff0),';
export function lookVars(look){
 const {bar,end,soft,go,stars:lit,text:own,chosen:mint}=lookOf(look),paper='#fffcf3';
 const deep=mix(bar,'#0c0a1c',.22),chosen=mint||mix(mix(bar,end,.5),'#ffffff',.88);
 const bright=Math.min(contrast('#fff8f2',bar),contrast('#fff8f2',end)),dark=Math.min(contrast('#1c1430',deep),contrast('#1c1430',end));
 const on=bright>=dark?'#fff8f2':'#1c1430',text=own||ink(bar,paper,8.5);
 return {
  '--ui-bar':bar,'--ui-bar-soft':mix(bar,end,.45),'--ui-bar-deep':deep,
  '--ui-fill':(lit?stars:'')+'linear-gradient(118deg,'+deep+','+bar+' 42%,'+end+')',
  '--ui-on':on,'--ui-on-soft':mix(on,bar,.22),
  '--ui-soft':soft,'--ui-soft-edge':mix(soft,bar,.2),'--ui-soft-ink':ink(bar,soft,7),
  '--ui-go':go,'--ui-go-ink':readable(go,'#442807','#fffdf6'),
  '--ui-chosen':chosen,'--ui-line':ink(bar,chosen,6),
  '--ui-text':text,'--ui-text-soft':ink(mix(text,'#8a8096',.45),paper,5.2)
 }
}
const memory='anh3.look';
// The last known set is kept on the device, so the lobby never starts in other colours.
export function paintLook(look,root=document.documentElement){
 for(const [name,value] of Object.entries(lookVars(look)))root.style.setProperty(name,value)
}
export function applyLook(look){
 paintLook(look);
 try{localStorage.setItem(memory,JSON.stringify(look||defaultLook()))}catch{}
}
export function recallLook(){
 try{const look=JSON.parse(localStorage.getItem(memory));if(cleanLook(look??undefined))paintLook(look??undefined)}catch{}
}
