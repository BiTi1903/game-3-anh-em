import {lands,scenery,cottage,tree,dots,ball,oval,shape,line} from './guard-scene.js?v=477293ade952';
// The land behind the menus of Vườn Hộ Vệ. It fills the whole screen, the
// buttons stand on it. Points run 0 to 1 inside `area`, the part of the screen
// that the buttons leave free. The last point is the place behind the boss.
export const roads={
 wide:[...Array.from({length:10},(_,i)=>[.05+i*.0875,.66+Math.sin(i*1.25+.4)*.18]),[.94,.4]],
 tall:[[.17,.9],[.5,.925],[.82,.89],[.83,.69],[.5,.725],[.18,.69],[.17,.49],[.5,.525],[.82,.485],[.35,.32],[.79,.2]]
};
// A smooth curve through every point, one piece for each step of the road.
function bends(stops){
 return stops.slice(1).map((b,i)=>{
  const a=stops[i],before=stops[i-1]||a,after=stops[i+2]||b;
  return [a,[a[0]+(b[0]-before[0])/6,a[1]+(b[1]-before[1])/6],[b[0]-(after[0]-a[0])/6,b[1]-(after[1]-a[1])/6],b]
 })
}
const along=([a,b,c,d],t)=>[0,1].map(k=>(1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*d[k]);
// Sky and hills down to `ground`, then rolling fields in the colours of the garden.
function fields(c,w,h,world,ground,s,mark,grove=true){
 const k=lands[world],night=world===4||world===6;
 scenery(c,w,h,world,ground,{mark,size:1.1,grove});
 const land=c.createLinearGradient(0,ground,0,h);
 land.addColorStop(0,k.land);land.addColorStop(.3,k.a);land.addColorStop(1,k.b);c.fillStyle=land;
 c.beginPath();c.moveTo(0,h);for(let i=0;i<=16;i++)c.lineTo(w*i/16,ground+Math.sin(i*.8+world)*s*.12);c.lineTo(w,h);c.closePath();c.fill();
 for(let i=0;i<5;i++){
  const y=ground+(h-ground)*(.1+i*.2),d=(i%2?1:-1)*s*.7;
  shape(c,i%2?night?'#0000001a':'#1b5a1f12':'#ffffff1f',`M0 ${y+d}C${w*.3} ${y-d*1.3} ${w*.62} ${y+d*1.5} ${w} ${y-d}V${y+s*2.4}C${w*.6} ${y+s*2.9+d} ${w*.3} ${y+s*1.7-d} 0 ${y+s*2.6}Z`)
 }
}
function stone(c,x,y,z){ball(c,x,y,z*.4,z*.28,'#f2f4f2','#c1c9c4','#89938e');ball(c,x+z*.36,y+z*.1,z*.22,z*.16,'#f2f4f2','#c1c9c4','#89938e')}
function flowers(c,x,y,z,k,roll){
 for(let q=0;q<5;q++){
  const fx=x+(roll()-.5)*z*1.6,fy=y+(roll()-.5)*z*.8,f=k.deco[q%3];
  line(c,k.rim[2]+'aa',z*.05,`M${fx} ${fy}v${z*.2}`);
  for(let p=0;p<5;p++)oval(c,fx+Math.cos(p*1.256)*z*.11,fy+Math.sin(p*1.256)*z*.11,z*.085,z*.085,f);
  oval(c,fx,fy,z*.065,z*.065,'#ffcf4a')
 }
}
// A dug bed with two rows of sprouts, so the land reads as a garden.
function bed(c,x,y,z,k){
 oval(c,x,y+z*.12,z*1.12,z*.42,'#1020301f');
 c.fillStyle=k.dark;c.beginPath();c.roundRect(x-z,y-z*.3,z*2,z*.66,z*.2);c.fill();
 c.fillStyle=k.edge;c.beginPath();c.roundRect(x-z,y-z*.36,z*2,z*.62,z*.2);c.fill();
 for(let r=0;r<2;r++)for(let i=0;i<5;i++){
  const px=x-z*.74+i*z*.37,py=y-z*.12+r*z*.26;
  oval(c,px,py+z*.03,z*.13,z*.05,k.dark);
  shape(c,k.rim[1],`M${px} ${py}q${-z*.17} ${-z*.04} ${-z*.16} ${-z*.2}q${z*.15} ${z*.01} ${z*.16} ${z*.2}q${z*.01} ${-z*.19} ${z*.16} ${-z*.2}q${z*.01} ${z*.16} ${-z*.16} ${z*.2}z`)
 }
}
// The map of one garden. The first `walked` steps of the road are already won.
export function gardenMap(canvas,world,points,area,walked){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),k=lands[world],high=points===roads.tall;
 const s=high?Math.min(area.w/8.2,area.h/9.5):Math.min(area.w/20,area.h/5.6),ground=area.y+area.h*(high?.12:.3),roll=dots(world*911+17);
 fields(c,w,h,world,ground,s,null,!high);
 const stops=points.map(([x,y])=>[area.x+x*area.w,area.y+y*area.h]),path=bends(stops);
 const trace=(list,dy=0)=>{c.beginPath();c.moveTo(list[0][0][0],list[0][0][1]+dy);for(const [,p,q,b] of list)c.bezierCurveTo(p[0],p[1]+dy,q[0],q[1]+dy,b[0],b[1]+dy)};
 const road=(color,width,dy)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';trace(path,dy);c.stroke()};
 road(k.dark+'40',s*1.02,s*.13);road(k.path[1],s*1.02);road(k.path[0],s*.76);
 // Dots lead on from level to level, bright where the player has been.
 c.setLineDash([.01,s*.36]);
 for(const [list,color] of [[path,k.dark+'38'],[path.slice(0,walked),'#ffffff']])if(list.length){c.strokeStyle=color;c.lineWidth=s*.15;trace(list);c.stroke()}
 c.setLineDash([]);
 const trail=path.flatMap(p=>Array.from({length:14},(_,i)=>along(p,i/14)));
 for(const [x,y] of trail){
  if(roll()<.45)continue;
  const side=roll()<.5?-1:1,gx=x+(roll()-.5)*s*.6,gy=y+side*s*.56;
  line(c,k.rim[2]+'99',s*.055,`M${gx-s*.09} ${gy-s*.12}l${s*.05} ${s*.13}M${gx} ${gy-s*.17}v${s*.18}M${gx+s*.1} ${gy-s*.12}l${-s*.05} ${s*.13}`)
 }
 for(const [x,y] of stops.slice(0,-1))oval(c,x,y+s*.62,s*.66,s*.2,'#10203030');
 // Nothing may stand on the road, on a level with its stars or on the place at the end.
 const [gx,gy]=stops.at(-1),taken=[[gx,gy-s*.9,s*1.7,s*1.7]];
 const free=(x,y,rx,ry)=>trail.every(p=>((p[0]-x)/(rx+s*.62))**2+((p[1]-y)/(ry+s*.62))**2>1)&&
  stops.slice(0,-1).every(p=>Math.abs(p[0]-x)>rx+s*.95||y+ry<p[1]-s*.75||y-ry>p[1]+s*1.05)&&
  taken.every(p=>((p[0]-x)/(rx+p[2]))**2+((p[1]-y)/(ry+p[3]))**2>1);
 const things=[],put=(x,y,rx,ry,draw,lift=0)=>{if(!free(x,y-lift,rx,ry+lift))return false;taken.push([x,y-lift,rx,ry+lift]);things.push([y,draw]);return true};
 const near=y=>.72+.4*Math.max(0,Math.min(1,(y-ground)/(h-ground)));
 const hx=area.x+area.w*(high?.15:.5),hy=ground+s*(high?.85:.55);
 put(hx,hy,s*.8,s*.3,()=>cottage(c,hx,hy,s*(high?1.35:1),world),s*.5);
 for(let i=0,n=0;i<90&&n<(high?3:4);i++){const x=area.x+roll()*area.w,y=ground+s+roll()*(area.y+area.h-ground-s),z=s*near(y)*.8;if(put(x,y,z,z*.4,()=>bed(c,x,y,z,k)))n++}
 for(let i=0;i<420&&things.length<52;i++){
  const x=roll()*w,y=ground+s*.25+roll()*(h-ground),kind=roll(),z=s*near(y)*(.72+roll()*.3);
  if(kind<.55)put(x,y,z*.62,z*.3,()=>tree(c,x,y,z*1.15,world,kind/.55),z*.5);
  else if(kind<.68)put(x,y,z*.5,z*.3,()=>stone(c,x,y,z));
  else put(x,y,z*.8,z*.4,()=>flowers(c,x,y,z*.95,k,dots(Math.floor(x+y*7))))
 }
 for(const [,draw] of things.sort((a,b)=>a[0]-b[0]))draw()
}
// The same land without a road, behind the other screens. Foes stand below `ground`.
export function meadow(canvas,world,ground){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),k=lands[world],s=Math.min(w/9,h/12),roll=dots(world*37+3),mark=w>h?.76:.57;
 fields(c,w,h,world,ground,s,mark);
 for(let i=0;i<9;i++){const x=(i+roll()*.6)/8.6;if(Math.abs(x-mark)>.09)tree(c,w*x,ground+s*(.05+roll()*.15),s*(.42+roll()*.2),world,roll())}
 for(let i=0;i<9;i++)flowers(c,roll()*w,ground+s*(.7+roll()*2.2),s*.45,k,roll)
}
