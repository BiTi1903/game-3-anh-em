import {limbs} from './nest-play.js?v=eb3d18c27d5d';
// The dances of a party. `b` counts beats, see beatNow in nest-fest.js. Each says
// how the joints bend, and how the whole body hops, turns and leans. Other players
// see the same because their page gets the joints, see poseOf in nest-company.js.
const {PI,sin,cos,abs}=Math,both=v=>[v,v];
export const dances=[
 ['Nhún nhảy',b=>{const s=sin(b*PI),k=.3*abs(cos(b*PI));return {hip:both(-k),knee:both(2*k),arm:[-1.5-.8*s,-1.5+.8*s],out:.25,elbow:-.7,look:.2*s,nod:.1*abs(s),low:k*.12,lean:.07*s}}],
 ['Vẫy tay',b=>{const s=sin(b*PI/2),k=.14*abs(cos(b*PI));return {hip:both(-k),knee:both(2*k),arm:both(-2.75),out:.18,elbow:-.15,look:.25*s,low:k*.08,lean:.2*s,turn:.2*s}}],
 ['Lắc hông',b=>{const s=sin(b*PI),k=.2;return {hip:[-k-.16*s,-k+.16*s],knee:[2*k+.2*s,2*k-.2*s],arm:[-1.05+.5*s,-1.05-.5*s],out:.3,elbow:-.9,spine:.06,look:-.35*s,low:.02,turn:.5*s}}],
 ['Bật nhảy',b=>{const up=abs(sin(b*PI)),k=.32*(1-up);return {hip:both(-k-.18*up),knee:both(2*k+.3*up),arm:both(-1.4-1.35*up),out:.35,elbow:-.4*(1-up),nod:-.12*up,low:k*.12-up*.15}}],
 ['Xoay vòng',b=>{const u=(b/4)%1,turn=u<.75?(1-cos(u/.75*PI))*PI:0,s=sin(b*PI),k=.12*abs(s);return {hip:[-k,-.12-k],knee:[2*k,.35+k],arm:[-.35,-2.5],out:.75,elbow:-.2,look:.1*s,low:k*.08,turn}}]
];
export function dance(actor,a,i,b){
 const p=dances[i][1](b);limbs(actor,p);
 a.position.y-=p.low||0;a.rotation.set(0,a.rotation.y+(p.turn||0),p.lean||0,'YXZ')
}
