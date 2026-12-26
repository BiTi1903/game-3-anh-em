import {emblem} from './nest-emblem.js?v=477293ade952';
// The little moving pictures of the lessons. Each shows the one thing a step
// asks for, so that it can be done without reading. The classes that start with
// p- move; their rules are in nest.css.
const ink='#4b3a86',gold='#ffc94a',pink='#ff8fb6',mint='#6fd0b4',wood='#d9a56b',brown='#a06d43',grass='#8fd672',sky='#8fd0f7',lilac='#cbbcf5',white='#fff';
const at=(x,y,inner,c='',s=1)=>'<g transform="translate('+x+' '+y+')'+(s===1?'':' scale('+s+')')+'">'+(c?'<g class="'+c+'">'+inner+'</g>':inner)+'</g>';
const path=(d,fill,o='')=>'<path d="'+d+'" fill="'+fill+'" '+o+'/>',line=(d,c=ink,w=3,o='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+o+'/>';
const box=(x,y,w,h,r,fill,o='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+o+'/>',dot=(x,y,r,fill,o='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+o+'/>';
const hand=(x,y,c='p-tap')=>at(x,y,'<circle class="p-ring" r="9" fill="'+gold+'"/><path d="M-3.200 0a3.200 3.200 0 0 1 6.400 0v11l8.600 2a5 5 0 0 1 3.800 5.600l-1 7a5 5 0 0 1-5 4.300H1.500a6 6 0 0 1-4.600-2.200l-6.200-7.600a2.900 2.900 0 0 1 4.300-3.900l1.800 1.700z" fill="#fff" stroke="'+ink+'" stroke-width="2.200" stroke-linejoin="round"/>',c);
const floor=(c=wood)=>path('M48 30 90 54 48 78 6 54Z',c)+path('M6 54 48 78v7L6 61ZM90 54 48 78v7l42-24Z',brown),lawn=()=>path('M48 28 92 53 48 78 4 53Z',grass)+path('M4 53 48 78v8L4 61ZM92 53 48 78v8l44-25Z','#5fae55');
const kid=(c='')=>at(0,0,path('M-8 0Q0-20 8 0Z',pink)+dot(0,-20,9.500,'#ffd9bf')+path('M-10-20a10 10 0 0 1 20 0q-4-5-10-5t-10 5Z','#7a4632')+dot(-9,-27,4,'#7a4632')+dot(9,-27,4,'#7a4632')+dot(-3.400,-18,1.300,ink)+dot(3.400,-18,1.300,ink),c);
const sofa=(c=mint)=>box(-22,-16,44,18,7,c)+box(-26,-6,10,18,5,c)+box(16,-6,10,18,5,c)+box(-18,0,36,11,4,white,'opacity=".55"')+box(-20,11,4,5,1,brown)+box(16,11,4,5,1,brown);
const chair=(c=gold)=>box(-9,-22,18,20,4,c)+box(-11,-3,22,6,3,c)+box(-10,3,3.500,12,1,brown)+box(6.500,3,3.500,12,1,brown);
const table=()=>'<ellipse cx="0" cy="-8" rx="17" ry="8" fill="#e8b980"/><ellipse cx="0" cy="-10" rx="17" ry="8" fill="'+wood+'"/>'+box(-2.500,-6,5,14,2,brown)+'<ellipse cx="0" cy="9" rx="9" ry="4" fill="'+brown+'"/>';
const lamp=()=>'<circle class="p-glow" cx="0" cy="-20" r="17" fill="#ffe89a"/>'+path('M-9-14-5-27H5L9-14Z',gold)+box(-1.500,-14,3,26,1,ink)+box(-7,11,14,3.500,1.700,ink);
const star=(x,y,r,c=gold,cls='')=>{const p=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,k=i%2?r*.46:r;return (Math.sin(a)*k).toFixed(1)+' '+(-Math.cos(a)*k).toFixed(1)}).join('L');return at(x,y,path('M'+p+'Z',c,'stroke="'+c+'" stroke-width="2" stroke-linejoin="round"'),cls)};
const heart=(x,y,s,cls='')=>at(x,y,path('M0 8C-10 1-11-9-4.500-9-1.500-9 0-6 0-6S1.500-9 4.500-9C11-9 10 1 0 8Z','#ff7d92'),cls,s);
const card=(x,inner,c='')=>at(x,52,box(-14,-20,28,40,6,white,'stroke="'+lilac+'" stroke-width="2"')+at(0,-1,inner,'',.5)+box(-8,12,16,4,2,gold),c);
const house=(x,y,s=1,c='')=>at(x,y,path('M-20 0V-18H20V0Z','#fff3df')+path('M-26-16 0-36 26-16Z','#ef7a6a')+box(-5,-13,10,13,2,brown)+box(-16,-13,7,7,1.500,sky)+box(9,-13,7,7,1.500,sky),c,s);
const tick=(x,y,c)=>at(x,y,dot(0,0,6,'#37b27c')+line('M-2.800.2-.7 2.500 3-2',white,2),c),confetti=()=>[[14,20,pink],[82,24,mint],[24,40,gold],[74,12,lilac],[60,30,'#ff8a5c'],[34,10,sky]].map(([x,y,c],i)=>at(x,y,box(-2.500,-4,5,8,1.500,c),'p-fall p-'+(i%3+1))).join('');
const pictures={
 hello:()=>lawn()+house(48,60,1.1,'p-bob')+heart(78,24,.9,'p-beat')+heart(18,30,.6,'p-beat p-2'),
 walk:()=>floor()+line('M24 56 44 66 70 56',white,3,'stroke-dasharray="1 7"')+at(24,56,kid(),'p-go')+hand(72,54),
 look:()=>floor()+house(48,64,.9,'p-sway')+line('M16 74Q48 96 80 74',ink,3.200)+line('M22 81l-7-7.500 10-1M74 81l7-7.500-10-1',ink,3.200)+hand(48,80,'p-slide'),
 cam:()=>floor()+at(48,58,kid())+'<g class="p-orbit">'+at(48,20,box(-11,-7,16,14,4,ink)+path('M6-3 13-7V7L6 3Z',ink)+dot(-3,0,3.500,gold))+'</g>'+line('M48 72v10M43 78l5 5 5-5',white,3),
 use:()=>floor()+at(30,54,chair(mint),'p-hop')+at(66,50,lamp())+hand(34,66),
 deco:()=>floor()+at(48,54,sofa(),'p-pop')+at(80,44,box(-5,0,10,9,2,'#ef7a6a')+path('M0 0Q-12-6-8-16 0-14 0 0 0-16 8-18 12-6 0 0Z','#58b368'),'p-pop p-2')+at(18,46,lamp(),'p-pop p-3'),
 pick:()=>card(18,chair(pink))+card(78,lamp())+card(48,table(),'p-lift')+hand(50,60),
 drag:()=>floor()+at(34,56,path('M0-12 21 0 0 12-21 0Z','#58d68d','opacity=".75"')+at(0,0,table())+hand(6,0,''),'p-carry')+line('M66 36h14M75 31l6 5-6 5',ink,3),
 buy:()=>floor()+at(42,56,chair(),'p-hue')+line('M22 34A24 24 0 0 1 62 34',ink,3)+line('M63 24v11H52',ink,3)+at(76,64,dot(0,0,12,'#e89b2f')+dot(0,-1.500,11,gold)+star(0,-1.500,5,white),'p-beat'),
 move:()=>floor()+at(48,46,chair(pink),'p-float')+'<ellipse cx="48" cy="64" rx="14" ry="6" fill="#0002"/>'+at(80,74,box(-12,-9,24,17,3,'#c98f58')+path('M-12-9-16-15H-3L0-9ZM12-9 16-15H3L0-9Z','#e0b07c')),
 build:()=>lawn()+[0,1,2].map(r=>[0,1,2].map(c=>box(22+c*18+(r%2?-6:0),62-r*10,17,9,2,r===2&&c===2?'#ffb199':'#ef8a74')).join('')).join('')+at(70,34,'<g transform="rotate(-18)">'+box(-3,-2,6,30,2,brown)+box(-12,-12,24,12,3,ink)+'</g>','p-hit'),
 draw:()=>lawn()+path('M48 38 74 53 48 68 22 53Z',wood,'class="p-fade"')+line('M48 38 74 53 48 68 22 53Z',white,4,'class="p-draw" pathLength="100"')+hand(48,66,'p-slide'),
 paint:()=>box(14,16,68,60,6,'#fff3df')+box(14,16,68,60,6,pink,'class="p-wipe"')+at(48,30,box(-24,-7,48,14,6,'#ff6f9f')+line('M24 0h8v14H0v10',ink,3.500)+box(-3.500,22,7,18,3,brown),'p-roll')+box(12,76,72,6,2,wood),
 colour:()=>[0,1,2,3].map(i=>box(10+i*19.500,20,18,44,3,i%2?'#ffe3ec':'#fff3df')).join('')+box(10,20,18,44,3,mint,'class="p-one"')+box(10,20,76.500,44,3,mint,'class="p-all"')+path('M10 68h76.500l6 14H4Z',wood)+hand(26,48),
 jobs:()=>dot(48,50,38,'#fff0f5')+at(48,52,box(-28,-19,56,38,6,white,'stroke="'+ink+'" stroke-width="3"')+line('M-27-16 0 5 27-16',ink,3)+heart(0,6,1),'p-bob')+at(76,30,dot(0,0,9,'#ff5a5f')+'<text y="4.500" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">1</text>','p-beat'),
 work:()=>box(14,14,44,68,7,white,'stroke="'+lilac+'" stroke-width="3"')+[26,46,66].map((y,i)=>box(31,y-2.500,20,5,2.500,lilac)+tick(23,y,'p-show p-'+(i+1))).join('')+star(76,30,9,gold,'p-show p-1')+star(80,52,9,gold,'p-show p-2')+star(74,73,9,gold,'p-show p-3'),
 grow:()=>at(48,56,'<g transform="translate(-48 -53)">'+lawn()+'</g>'+house(0,4,.8),'p-grow')+heart(48,16,1.300,'p-beat'),
 yard:()=>['xuan','ha','thu','dong'].map((k,i)=>'<g class="p-beat p-'+(i%3+1)+'">'+emblem(k).replace('<svg class="nsEmblem"','<svg x="'+(i%2?50:8)+'" y="'+(i>1?50:8)+'" width="38" height="38"')+'</g>').join(''),
 ride:()=>lawn()+at(48,58,box(-28,-14,56,17,7,'#ff7d92')+path('M-17-14-10-27H9L18-14Z','#ffb3c1')+path('M-12-15-7.500-24H-1V-15ZM2-15V-24H7.500L13-15Z','#dff3ff')+box(22,-9,7,5,2,gold)+dot(-15,4,7,ink)+dot(15,4,7,ink)+dot(-15,4,2.800,white)+dot(15,4,2.800,white),'p-drive')+line('M10 36h10M6 44h9',white,3,'class="p-show p-1"'),
 talk:()=>at(38,36,path('M-26-20H20a8 8 0 0 1 8 8V4a8 8 0 0 1-8 8H-12l-10 9V12h-4a8 8 0 0 1-8-8V-12a8 8 0 0 1 8-8Z',lilac)+[-14,-3,8].map(x=>dot(x,-4,3,ink)).join(''),'p-pop')+at(60,66,path('M-20-14H20a7 7 0 0 1 7 7V5a7 7 0 0 1-7 7h2v8L12 12H-20a7 7 0 0 1-7-7V-7a7 7 0 0 1 7-7Z',gold)+heart(0,0,.8),'p-pop p-2'),
 end:()=>lawn()+house(48,62,1.2,'p-bob')+confetti(),
 read:()=>box(18,12,60,70,7,white,'stroke="'+lilac+'" stroke-width="3"')+dot(34,29,9,'#ffd9bf')+box(48,25,22,5,2.500,lilac)+[46,56,66].map((y,i)=>box(27,y,[42,34,38][i],5,2.500,i?lilac:pink,'class="p-show p-'+(i+1)+'"')).join(''),
 need:()=>[[24,chair(pink)],[48,table()],[72,lamp()]].map(([x,q],i)=>at(x,46,dot(0,0,15,white,'stroke="'+lilac+'" stroke-width="2.500"')+at(0,1,q,'',.5)+tick(9,11,i<2?'p-show p-'+(i+1):'p-off'))).join(''),
 lack:()=>at(42,52,sofa(),'p-off2')+at(44,46,dot(0,0,22,'#8fd0f755','stroke="'+ink+'" stroke-width="4.500"')+line('M16 16 30 30',ink,7),'p-seek'),
 place:()=>floor()+path('M6 54 48 30 90 54V34L48 10 6 34Z','#ffe3ec')+at(44,60,at(0,0,table())+hand(6,0,''),'p-carry'),
 hand:()=>at(48,60,box(-20,-14,40,30,4,pink)+box(-24,-22,48,11,3,'#ff6f9f')+box(-4,-22,8,38,1,gold)+path('M0-22C-10-22-16-28-13-33S-2-33 0-22C2-33 10-38 13-33S10-22 0-22Z',gold),'p-bob')+star(20,20,8,gold,'p-show p-1')+star(48,12,10,gold,'p-show p-2')+star(76,20,8,gold,'p-show p-3')
};
export const picture=id=>pictures[id]?'<svg class="nsPic" viewBox="0 0 96 96" aria-hidden="true">'+pictures[id]()+'</svg>':'';
export const pictured=Object.keys(pictures);
