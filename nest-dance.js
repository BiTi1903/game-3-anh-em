import {limbs} from './nest-play.js?v=5027aef10d0d';
// The dances of a party. `b` counts beats, see beatNow in nest-fest.js. Each says
// how the joints bend, and how the whole body hops, turns and leans. Other players
// see the same because their page gets the joints, see poseOf in nest-company.js.
const {PI,sin,cos,abs}=Math,both=v=>[v,v];
export const dances=[
 ['Nhún nhảy',b=>{const s=sin(b*PI),k=.3*abs(cos(b*PI));return {hip:both(-k),knee:both(2*k),arm:[-1.5-.8*s,-1.5+.8*s],out:.25,elbow:-.7,look:.2*s,nod:.1*abs(s),low:k*.12,lean:.07*s}}],
 ['Vẫy tay',b=>{const s=sin(b*PI/2),k=.14*abs(cos(b*PI));return {hip:both(-k),knee:both(2*k),arm:both(-2.75),out:.18,elbow:-.15,look:.25*s,low:k*.08,lean:.2*s,turn:.2*s}}],
 ['Lắc hông',b=>{const s=sin(b*PI),k=.2;return {hip:[-k-.16*s,-k+.16*s],knee:[2*k+.2*s,2*k-.2*s],arm:[-1.05+.5*s,-1.05-.5*s],out:.3,elbow:-.9,spine:.06,look:-.35*s,low:.02,turn:.5*s}}],
 ['Bật nhảy',b=>{const up=abs(sin(b*PI)),k=.32*(1-up);return {hip:both(-k-.18*up),knee:both(2*k+.3*up),arm:both(-1.4-1.35*up),out:.35,elbow:-.4*(1-up),nod:-.12*up,low:k*.12-up*.15}}],
 ['Xoay vòng',b=>{const u=(b/4)%1,turn=u<.75?(1-cos(u/.75*PI))*PI:0,s=sin(b*PI),k=.12*abs(s);return {hip:[-k,-.12-k],knee:[2*k,.35+k],arm:[-.35,-2.5],out:.75,elbow:-.2,look:.1*s,low:k*.08,turn}}],
 ['Vỗ theo nhịp',b=>{const s=sin(b*PI),c=abs(cos(b*PI)),k=.16*c;return {hip:[-k-.12*s,-k+.12*s],knee:both(2*k+.06),arm:both(-1.8),out:-.3+.45*abs(s),elbow:-.35,nod:.08*c,look:.25*sin(b*PI/2),low:k*.1,lean:.06*s}}],
 ['Người máy',b=>{const u=b%4,i=Math.floor(u),f=Math.min(1,(u-i)*5),p=[[-1.5,-.1,.5],[-1.5,-2.6,-.5],[-.1,-1.5,.35],[-2.6,-1.5,0]],m=p[(i+3)%4],n=p[i],g=k=>m[k]+(n[k]-m[k])*f;return {hip:both(-.08),knee:both(.16),arm:[g(0),g(1)],out:.06,elbow:-.75*(i%2?f:1-f),look:g(2),turn:g(2)*.6,low:.01}}],
 ['Lướt sóng',b=>{const s=sin(b*PI/2),c=cos(b*PI);return {hip:[-.5+.1*s,-.3-.1*s],knee:[.8+.1*c,.7-.1*c],arm:[-1.4+.35*s,-1.4-.35*s],out:.85,elbow:-.2,spine:.12,look:.4,low:.05+.012*c,lean:.12*s,turn:.9+.2*s}}],
 ['Đá chân',b=>{const i=Math.floor(b)%2,u=sin((b%1)*PI);return {hip:i?[-.1,-1.15*u]:[-1.15*u,-.1],knee:i?[.12,.25*u]:[.25*u,.12],arm:i?[-1.5*u-.4,-.3]:[-.3,-1.5*u-.4],out:.5,elbow:-.3,spine:-.06*u,low:-.05*u,lean:(i?-.08:.08)*u}}],
 ['Bay bổng',b=>{const s=sin(b*PI/2),c=cos(b*PI/2),k=.12*abs(sin(b*PI));return {hip:[-.15-.25*s,-.15+.25*s],knee:both(.25+k),arm:[-1.5+1.1*s,-1.5-1.1*s],out:.6+.2*c,elbow:-.25*abs(c),look:.35*s,nod:-.08,low:k*.1,lean:.16*s,turn:.55*c}}]
];
export function dance(actor,a,i,b){
 const p=dances[i][1](b);limbs(actor,p);
 a.position.y-=p.low||0;a.rotation.set(0,a.rotation.y+(p.turn||0),p.lean||0,'YXZ')
}
