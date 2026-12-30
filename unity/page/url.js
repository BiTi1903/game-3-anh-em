// Addresses, for an engine that has no idea of the web.
const enc=s=>encodeURIComponent(s).replace(/%20/g,'+').replace(/[!'()~]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()),dec=s=>{try{return decodeURIComponent(s.replace(/\+/g,' '));}catch{return s;}};
export class URLSearchParams{
  constructor(v=''){this.l=[];if(typeof v==='string')for(const p of v.replace(/^\?/,'').split('&')){if(!p)continue;const i=p.indexOf('=');this.l.push(i<0?[dec(p),'']:[dec(p.slice(0,i)),dec(p.slice(i+1))]);}else if(v&&typeof v[Symbol.iterator]==='function')for(const [a,b] of v)this.l.push([String(a),String(b)]);else for(const k in v)this.l.push([k,String(v[k])]);}
  get size(){return this.l.length;}get(k){return this.l.find(p=>p[0]===k)?.[1]??null;}getAll(k){return this.l.filter(p=>p[0]===k).map(p=>p[1]);}has(k){return this.l.some(p=>p[0]===k);}
  set(k,v){const i=this.l.findIndex(p=>p[0]===k);if(i<0)this.l.push([k,String(v)]);else{this.l[i][1]=String(v);this.l=this.l.filter((p,j)=>j<=i||p[0]!==k);}this.told?.();}append(k,v){this.l.push([k,String(v)]);this.told?.();}delete(k){this.l=this.l.filter(p=>p[0]!==k);this.told?.();}
  forEach(f){for(const [a,b] of this.l)f(b,a,this);}entries(){return this.l[Symbol.iterator]();}keys(){return this.l.map(p=>p[0])[Symbol.iterator]();}values(){return this.l.map(p=>p[1])[Symbol.iterator]();}[Symbol.iterator](){return this.entries();}
  toString(){return this.l.map(([a,b])=>enc(a)+'='+enc(b)).join('&');}
}
const clean=p=>{const out=[];const l=p.split('/');l.forEach((s,i)=>{if(s==='..'){if(out.length>1)out.pop();if(i===l.length-1)out.push('');}else if(s==='.'){if(i===l.length-1)out.push('');}else out.push(s);});return out.join('/')||'/';};
const PORT={'http:':'80','https:':'443','ws:':'80','wss:':'443'};
export class URL{
  constructor(s,base){
    s=String(s).trim();const m=/^([a-z][a-z\d+.-]*):(.*)$/is.exec(s);
    if(m&&(!PORT[m[1].toLowerCase()+':']||/^\/\//.test(m[2]))){
      this.protocol=m[1].toLowerCase()+':';let r=m[2],h=r.indexOf('#');this.hash=h>=0?r.slice(h):'';if(h>=0)r=r.slice(0,h);if(this.hash==='#')this.hash='';
      if(r.startsWith('//')){r=r.slice(2);const e=r.search(/[/?]/);let host=e<0?r:r.slice(0,e);r=e<0?'':r.slice(e);const at=host.lastIndexOf('@');if(at>=0){[this.username,this.password='']=host.slice(0,at).split(':');host=host.slice(at+1);}const p=/^(.*?)(?::(\d*))?$/.exec(host);this.hostname=p[1].toLowerCase();this.port=p[2]&&p[2]!==PORT[this.protocol]?p[2]:'';this.slashes=true;const q=r.indexOf('?');this.query=q>=0?r.slice(q):'';this.pathname=clean((q>=0?r.slice(0,q):r)||'/');}
      else{this.hostname='';this.port='';const q=/^(data|blob|javascript)/.test(this.protocol)?-1:r.indexOf('?');this.query=q>=0?r.slice(q):'';this.pathname=q>=0?r.slice(0,q):r;}
    }else{
      if(base===undefined)throw new TypeError('Invalid URL');const b=base instanceof URL?base:new URL(base);Object.assign(this,{protocol:b.protocol,hostname:b.hostname,port:b.port,slashes:b.slashes});
      if(s.startsWith('//')){const u=new URL(b.protocol+s);Object.assign(this,u);}
      else{let r=s,h=r.indexOf('#');this.hash=h>=0?r.slice(h):'';if(h>=0)r=r.slice(0,h);const q=r.indexOf('?');this.query=q>=0?r.slice(q):'';const p=q>=0?r.slice(0,q):r;if(!p){this.pathname=b.pathname;if(q<0)this.query=b.query;}else this.pathname=clean(p[0]==='/'?p:b.pathname.replace(/[^/]*$/,'')+p);}
    }
    if(this.query==='?')this.query='';this.username??='';this.password??='';
    const sp=this.searchParams=new URLSearchParams(this.query);Object.defineProperty(this,'searchParams',{enumerable:false,value:sp});sp.told=()=>{const t=sp.toString();this.query=t?'?'+t:'';};
  }
  get search(){return this.query;}set search(v){this.query=v&&v!=='?'?(v[0]==='?'?v:'?'+v):'';this.searchParams.l=new URLSearchParams(this.query).l;}
  get host(){return this.hostname+(this.port?':'+this.port:'');}get origin(){return PORT[this.protocol]?this.protocol+'//'+this.host:'null';}
  get href(){return this.protocol+(this.slashes?'//'+(this.username?this.username+(this.password?':'+this.password:'')+'@':'')+this.host:'')+this.pathname+this.query+this.hash;}
  toString(){return this.href;}toJSON(){return this.href;}
  static canParse(s,b){try{new URL(s,b);return true;}catch{return false;}}
}
let blobs=0;export const made=new Map();
URL.createObjectURL=b=>{const u=`blob:app/${++blobs}`;made.set(u,b);return u;};URL.revokeObjectURL=u=>{made.delete(u);};
