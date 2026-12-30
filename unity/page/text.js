// Words: which font, how wide, where a line may break.
import {world,measureZero} from './style.js';
const fonts=new Map(),blank=new Map();
class Font{
  constructor(family,weight,slant,figures){this.id=__font(family,weight,slant,figures);const m=new Float64Array(4);__fontSize(this.id,m);this.up=m[0];this.down=m[1];this.gap=m[2];this.x=m[3];this.widths=new Map();this.space=this.wide(' ');}
  // width of a word at one pixel tall letters
  wide(t){let w=this.widths.get(t);if(w===undefined){if(this.widths.size>20000)this.widths.clear();w=__wide(this.id,t);this.widths.set(t,w);}return w;}
}
const fontFor=(family,weight,slant,figures)=>{const k=`${family}|${weight}|${slant}|${figures}`;let f=fonts.get(k);if(!f)fonts.set(k,f=new Font(family,weight,slant==='normal'?0:1,/tabular/.test(figures)?1:0));return f;};
export const newFonts=()=>{fonts.clear();};
// The font of a style and its measures in pixels, kept on the style.
export function face(s){
  let f=s.face;if(f&&f.age===fonts)return f;const font=fontFor(s.fontFamily,s.fontWeight,s.fontStyle,s.numeric),r=world.ratio,z=s.fontSize;
  const up=Math.round(font.up*z*r)/r,down=Math.round(font.down*z*r)/r,gap=font.gap*z,lh=s.lineHeight,line=lh==='normal'?up+down+gap:lh.m!==undefined?lh.m*z:lh;
  const k=typeof s.letterSpacing==='number'?s.letterSpacing:0;
  return s.face={font,size:z,up,down,line,apart:k,space:font.space*z+k,age:fonts};
}
measureZero(s=>{const f=face(s);s.face=undefined;return f.font.wide('0')*f.size;});
export const wide=(f,t)=>{if(!t)return 0;let w=f.font.wide(t)*f.size;if(f.apart)w+=f.apart*count(t);return w;};
const count=t=>{let n=0;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);if(c>=0xdc00&&c<0xe000||c>=0x300&&c<0x370||c===0xfe0f||c===0x200d)continue;n++;}return n;};
export const letters=t=>{const out=[];for(const c of t){const n=c.codePointAt(0);if(out.length&&(n>=0x300&&n<0x370||n===0xfe0f||n===0x200d||n>=0x1f3fb&&n<=0x1f3ff||out.at(-1).endsWith('\u200d')))out[out.length-1]+=c;else out.push(c);}return out;};
const wideLetter=n=>n>=0x1f000||n>=0x2e80&&n<=0xd7ff||n>=0xf900&&n<=0xfaff||n>=0xff01&&n<=0xff60,shuts=/^[)\]}.,!?:;%"'”’»…\u00a0]/;
// Cuts words where a line may end inside them.
const cuts=new Map();
export function pieces(w){
  let l=cuts.get(w);if(l)return l;l=[];let from=0;
  if(/[-–—\u200b\u00ad?]|[^\u0000-\u2e7f]/.test(w))for(let i=0;i<w.length;){
    const n=w.codePointAt(i),k=n>0xffff?2:1,next=w.codePointAt(i+k);
    if(next!==undefined){
      const after=n===0x200b||(n===0x2d&&i>from-1&&i>0&&!(next>=48&&next<58)&&next!==0x2d)||n===0x2013||n===0x2014||wideLetter(n)&&next!==0xfe0f&&next!==0x200d&&!(next>=0x1f3fb&&next<=0x1f3ff)&&!shuts.test(String.fromCodePoint(next))||n===0xfe0f&&next!==0x200d&&!shuts.test(String.fromCodePoint(next))||next>=0x1f000&&!(next>=0x1f3fb&&next<=0x1f3ff)&&n!==0x200d&&n!==0xa0&&!/[([{“‘"']/.test(String.fromCodePoint(n));
      if(after){l.push(w.slice(from,i+k));from=i+k;}
    }
    i+=k;
  }
  l.push(w.slice(from));if(cuts.size>20000)cuts.clear();cuts.set(w,l);return l;
}
const lower=/(^|[\s(\["“])(\p{L})/gu;
export const cased=(t,how)=>how==='uppercase'?t.toUpperCase():how==='lowercase'?t.toLowerCase():how==='capitalize'?t.replace(lower,(m,a,b)=>a+b.toUpperCase()):t;
