// Packs scripts for the engine inside the app. That engine knows no unicode classes, so \p{L} and friends become plain ranges.
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';

const made=new Map();
export function ranges(kind){
  if(made.has(kind))return made.get(kind);
  const is=new RegExp(`^\\p{${kind}}$`,'u'),out=[];let from=-1;
  const hex=c=>c<128&&/[a-z0-9]/i.test(String.fromCodePoint(c))?String.fromCodePoint(c):`\\u{${c.toString(16)}}`;
  for(let c=0;c<=0x32000;c++){const yes=c<0x32000&&!(c>=0xd800&&c<0xe000)&&is.test(String.fromCodePoint(c));if(yes&&from<0)from=c;if(!yes&&from>=0){out.push(from===c-1?hex(from):hex(from)+'-'+hex(c-1));from=-1;}}
  made.set(kind,out.join(''));return made.get(kind);
}
/** Replaces unicode classes in the text of a script, inside [ ] and outside. */
export function plain(code){
  let out='',i=0,room=false;const re=/\\p\{(\w+)\}/g;let m;
  while((m=re.exec(code))){
    // inside a class when the nearest unescaped bracket before it opens
    let k=m.index-1;for(;k>=0&&code[k]!=='\n';k--){if((code[k]==='['||code[k]===']')&&code[k-1]!=='\\')break;}
    room=code[k]==='[';if(room&&code[k-1]==='('&&false)room=false;
    out+=code.slice(i,m.index)+(room?ranges(m[1]):`[${ranges(m[1])}]`);i=re.lastIndex;
  }
  return out+code.slice(i);
}
export const classes={name:'classes',setup(b){b.onLoad({filter:/\.m?js$/},async a=>{const code=await readFile(a.path,'utf8');return code.includes('\\p{')?{contents:plain(code),loader:'js'}:undefined;});}};
export const pack=(entry,out,more={})=>build({entryPoints:[entry],outfile:out,bundle:true,format:'iife',target:'chrome136',plugins:[classes,...more.plugins||[]],logLevel:'warning',...Object.fromEntries(Object.entries(more).filter(([k])=>k!=='plugins'))});
if(process.argv[1]===new URL(import.meta.url).pathname&&process.argv[2])await pack(process.argv[2],process.argv[3]);
