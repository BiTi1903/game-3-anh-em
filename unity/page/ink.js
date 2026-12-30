// A growing list of numbers the brush reads (unity/Assets/Engine/Brush.cs says what each means).
const one=new Float32Array(1),same=new Int32Array(one.buffer);
export const bits=v=>{one[0]=v;return same[0];};
export class Ink{
  constructor(n=256){this.i=new Int32Array(n);this.f=new Float32Array(this.i.buffer);this.n=0;}
  need(k){if(this.n+k>this.i.length){const b=new Int32Array(Math.max(this.i.length*2,this.n+k+64));b.set(this.i);this.i=b;this.f=new Float32Array(b.buffer);}}
  op(o,...v){this.need(v.length+1);this.i[this.n++]=o;for(let k=0;k<v.length;k++)this.f[this.n++]=v[k];return this;}
  ints(...v){this.need(v.length);for(let k=0;k<v.length;k++)this.i[this.n++]=v[k];return this;}
  num(...v){this.need(v.length);for(let k=0;k<v.length;k++)this.f[this.n++]=v[k];return this;}
  text(t){const n=t.length;this.need(2+(n>>1));this.i[this.n++]=n;for(let k=0;k<n;k+=2)this.i[this.n++]=t.charCodeAt(k)|(k+1<n?t.charCodeAt(k+1)<<16:0);return this;}
  add(words){this.need(words.length);this.i.set(words,this.n);this.n+=words.length;return this;}
  clear(){this.n=0;return this;}
  cut(){return this.i.slice(0,this.n);}
}
