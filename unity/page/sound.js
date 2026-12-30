// The Web Audio of the app: remembers what is connected with what and tells the app, which works out the sound on the
// thread of the loudspeaker (unity/Assets/Engine/Band.cs). Only what the game uses is here.
import {EventTarget,Event,DOMException} from './node.js';
import {app} from './web.js';

// An order is a number and what belongs to it, all in one list that goes over when the game has had its turn.
const op={make:1,join:2,part:3,turn:4,start:5,stop:6,tape:7,loop:8,kind:9,state:10,free:11},kinds={speaker:0,gain:1,tape:2,tone:3,filter:4,side:5,hall:6,press:7};
let list=[],ids=0;
const say=(...a)=>{for(const n of a)list.push(n);};
/** Hands over what was said since the last time. */
export const flushSound=()=>{if(list.length){const a=new Float64Array(list);list=[];__sound('do',a.buffer);}};
const alive=new Map();
app.heard=(id,words)=>{const f=alive.get(id);if(!f)return;alive.delete(id);f(words);};

class AudioParam{
  constructor(node,k,v,lo=-3.4e38,hi=3.4e38){Object.assign(this,{node,k,defaultValue:v,minValue:lo,maxValue:hi,was:v,marks:[]});}
  get value(){return this.at(__clock());}
  set value(v){v=+v;this.was=v;this.marks=[];this.tell(0,v,0,0);}
  tell(kind,v,t,x,curve=[]){say(op.turn,this.node.id,this.k,kind,v,t,x);for(const n of curve)list.push(n);}
  // What it is at a moment, for a game that asks.
  at(t){let v=this.was,from=0;for(const m of this.marks){if(m.kind===2||m.kind===3){if(t>=m.t){v=m.v;from=m.t;continue;}const k=(t-from)/(m.t-from);return k<=0?v:m.kind===2?v+(m.v-v)*k:v*m.v>0?v*Math.pow(m.v/v,k):v;}if(t<m.t)break;if(m.kind===1)v=m.v;else if(m.kind===4){const next=this.marks[this.marks.indexOf(m)+1],to=next&&next.kind!==2&&next.kind!==3?Math.min(t,next.t):t;v=m.v+(v-m.v)*Math.exp(-(to-m.t)/m.x);}else{const k=Math.min(1,(t-m.t)/m.x)*(m.curve.length-1),i=Math.min(m.curve.length-2,k|0);v=m.curve[i]+(m.curve[i+1]-m.curve[i])*(k-i);}from=m.t;}return v;}
  mark(kind,v,t,x=0,curve){t=Math.max(0,t);const now=__clock();if(this.marks.length>24){const v=this.at(now);this.was=v;this.marks=this.marks.filter(m=>m.t>now||m.kind===4&&m.t+m.x*8>now);}let i=this.marks.length;while(i&&this.marks[i-1].t>t)i--;this.marks.splice(i,0,{kind,v,t,x,curve});this.tell(kind,kind===5?curve.length:v,t,x,curve);return this;}
  setValueAtTime(v,t){return this.mark(1,+v,t);}
  linearRampToValueAtTime(v,t){return this.mark(2,+v,t);}
  exponentialRampToValueAtTime(v,t){if(!(v>0||v<0))throw new RangeError('exponentialRampToValueAtTime');return this.mark(3,+v,t);}
  setTargetAtTime(v,t,x){return this.mark(4,+v,t,+x);}
  setValueCurveAtTime(c,t,x){return this.mark(5,0,t,+x,Float32Array.from(c));}
  cancelScheduledValues(t){this.marks=this.marks.filter(m=>m.t<t);this.tell(6,0,t,0);return this;}
  cancelAndHoldAtTime(t){const v=this.at(t);this.cancelScheduledValues(t);return this.setValueAtTime(v,t);}
}
class AudioNode extends EventTarget{
  constructor(ctx,kind){super();this.context=ctx;this.id=++ids;say(op.make,this.id,kinds[kind]);}
  connect(to){if(to instanceof AudioParam)throw new TypeError('connect');say(op.join,this.id,to.id);return to;}
  disconnect(to){say(op.part,this.id,to?to.id:0);}
}
class GainNode extends AudioNode{constructor(c,o={}){super(c,'gain');this.gain=new AudioParam(this,0,1);if(o.gain!==undefined)this.gain.value=o.gain;}}
class Source extends AudioNode{
  constructor(c,k){super(c,k);this.onended=null;}
  start(when=0,offset=0,length=-1){if(this.begun)throw new DOMException('start','InvalidStateError');this.begun=true;alive.set(this.id,()=>{this.dispatchEvent(new Event('ended'));});say(op.start,this.id,when,offset,length);}
  stop(when=0){if(!this.begun)throw new DOMException('stop','InvalidStateError');say(op.stop,this.id,when);}
}
class AudioBufferSourceNode extends Source{
  #b=null;#l=false;#a=0;#z=0;
  constructor(c,o={}){super(c,'tape');this.playbackRate=new AudioParam(this,0,1);this.detune=new AudioParam(this,1,0);if(o.buffer)this.buffer=o.buffer;}
  get buffer(){return this.#b;}set buffer(b){this.#b=b;if(b)say(op.tape,this.id,b.given());}
  #tell(){say(op.loop,this.id,this.#l?1:0,this.#a,this.#z);}
  get loop(){return this.#l;}set loop(v){this.#l=!!v;this.#tell();}get loopStart(){return this.#a;}set loopStart(v){this.#a=+v;this.#tell();}get loopEnd(){return this.#z;}set loopEnd(v){this.#z=+v;this.#tell();}
}
class OscillatorNode extends Source{#t='sine';constructor(c){super(c,'tone');this.frequency=new AudioParam(this,0,440);this.detune=new AudioParam(this,1,0);}get type(){return this.#t;}set type(v){const i=['sine','square','sawtooth','triangle'].indexOf(v);if(i<0)return;this.#t=v;say(op.kind,this.id,i);}}
class BiquadFilterNode extends AudioNode{#t='lowpass';constructor(c){super(c,'filter');this.frequency=new AudioParam(this,0,350);this.Q=new AudioParam(this,1,1);this.gain=new AudioParam(this,2,0);this.detune=new AudioParam(this,3,0);}get type(){return this.#t;}set type(v){const i=['lowpass','highpass','bandpass'].indexOf(v);if(i<0)return;this.#t=v;say(op.kind,this.id,i);}}
class StereoPannerNode extends AudioNode{constructor(c){super(c,'side');this.pan=new AudioParam(this,0,0,-1,1);}}
class ConvolverNode extends AudioNode{#b=null;constructor(c){super(c,'hall');this.normalize=true;}get buffer(){return this.#b;}set buffer(b){this.#b=b;if(b)say(op.tape,this.id,b.given());}}
class DynamicsCompressorNode extends AudioNode{constructor(c){super(c,'press');this.threshold=new AudioParam(this,0,-24);this.knee=new AudioParam(this,1,30);this.ratio=new AudioParam(this,2,12);this.attack=new AudioParam(this,3,.003);this.release=new AudioParam(this,4,.25);this.reduction=0;}}
// Sounds the app keeps for the game: those nobody holds any more are given back.
const sounds=[];
export const sweepSounds=()=>{for(let i=sounds.length-1;i>=0;i--)if(!sounds[i][0].deref()){__sound('drop|'+sounds[i][1],null);sounds.splice(i,1);}};
class AudioBuffer{
  #own=null;#id=0;
  constructor({length,numberOfChannels=1,sampleRate},id=0){this.length=length|0;this.numberOfChannels=numberOfChannels;this.sampleRate=sampleRate;this.duration=this.length/sampleRate;this.#id=id;if(id)sounds.push([new WeakRef(this),id]);else this.#own=Array.from({length:numberOfChannels},()=>new Float32Array(this.length));}
  getChannelData(c){return this.#own?this.#own[c]:new Float32Array(__samples(this.#id,c));}
  copyToChannel(from,c,at=0){this.#own[c].set(from,at);}copyFromChannel(to,c,at=0){to.set(this.getChannelData(c).subarray(at,at+to.length));}
  given(){if(!this.#id){const n=this.numberOfChannels,a=new Float32Array(this.length*n);for(let c=0;c<n;c++){const d=this.#own[c];for(let i=0;i<d.length;i++)a[i*n+c]=d[i];}this.#id=++ids;sounds.push([new WeakRef(this),this.#id]);flushSound();__sound('put|'+this.#id+'|'+n+'|'+this.sampleRate,a.buffer);}return this.#id;}
}
class AudioContext extends EventTarget{
  #s='running';
  constructor(){super();this.onstatechange=null;this.sampleRate=+__told('rate')||48000;this.baseLatency=+__told('late')||.02;this.outputLatency=this.baseLatency;this.destination=new AudioNode(this,'speaker');this.destination.maxChannelCount=2;this.listener={};this.audioWorklet={addModule:()=>Promise.reject(new DOMException('addModule','NotSupportedError'))};say(op.state,this.destination.id,1);}
  get currentTime(){return __clock();}get state(){return this.#s;}
  #to(s,n){if(this.#s!==s&&this.#s!=='closed'){this.#s=s;say(op.state,this.destination.id,n);Promise.resolve().then(()=>this.dispatchEvent(new Event('statechange')));}return Promise.resolve();}
  resume(){return this.#to('running',1);}suspend(){return this.#to('suspended',0);}close(){return this.#to('closed',2);}
  createGain(){return new GainNode(this);}createBufferSource(){return new AudioBufferSourceNode(this);}createOscillator(){return new OscillatorNode(this);}createBiquadFilter(){return new BiquadFilterNode(this);}createStereoPanner(){return new StereoPannerNode(this);}createConvolver(){return new ConvolverNode(this);}createDynamicsCompressor(){return new DynamicsCompressorNode(this);}
  createBuffer(n,length,rate){return new AudioBuffer({numberOfChannels:n,length,sampleRate:rate});}
  decodeAudioData(data,ok,no){const id=++ids,p=new Promise((done,fail)=>{alive.set(id,words=>{const [k,length,rate,n]=words.split('|');if(k==='decoded')done(new AudioBuffer({length:+length,numberOfChannels:+n,sampleRate:+rate},id));else fail(new DOMException('decodeAudioData '+length,'EncodingError'));});__sound('unpack|'+id,data instanceof ArrayBuffer?data:data.buffer);});if(ok||no)p.then(ok,no);return p;}
}
if(__told('rate'))Object.assign(globalThis,{AudioContext,AudioNode,AudioParam,AudioBuffer,GainNode,OscillatorNode,AudioBufferSourceNode,BiquadFilterNode,StereoPannerNode,ConvolverNode,DynamicsCompressorNode});
