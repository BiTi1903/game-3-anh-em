// Keeps the source map in step with the source. Each page of docs/modules/ holds
// a table of its files; what a file does is written by hand and stays. This script
// adds new files, drops deleted ones, follows renames, lists the names a file
// exports and writes CODEMAP.md.
//   npm run docs                       update the tables and CODEMAP.md (npm run lint does it too)
//   npm run docs -- uses public/a.js   who loads a file, which page and tests cover it
//   npm run docs -- outline public/a.js  its functions with their lines
//   npm run docs -- check              pages whose files changed after their commit mark
//   npm run docs -- stamp pet farm     mark pages as checked against the current commit
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {basename,dirname,join,posix} from 'node:path';
import {pathToFileURL} from 'node:url';

const pages='docs/modules',open='<!-- tệp -->',close='<!-- hết tệp -->',begin='<!-- bản đồ -->',end='<!-- hết bản đồ -->';
const roots=['public','worker','admin','functions','scripts','tests','drizzle'];
// Pictures, films, libraries and written-out data are no source to read.
const skip=/^public\/(art|intro|app)\/|three\.module|\.bundle\.js$|^tests\/fixtures\/legacy\//;
const source=/\.(m?js|css|sql|py|html)$/;
// Where a new file goes when neither its name nor its importers tell.
const fallback={public:'interface',worker:'multiplayer',admin:'admin'};
const mark=/(Đối chiếu tới commit `)([0-9a-f]{7,40})(`)/;

const git=(root,...args)=>{
 try{return execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{return null}
};
const read=(root,file)=>readFileSync(join(root,file),'utf8');
const save=(root,file,text)=>{if(!existsSync(join(root,file))||read(root,file)!==text)writeFileSync(join(root,file),text)};

export function sources(root='.'){
 const found=existsSync(join(root,'server.mjs'))?['server.mjs']:[];
 const walk=dir=>{
  for(const item of readdirSync(join(root,dir),{withFileTypes:true})){
   const file=dir+'/'+item.name;
   if(skip.test(file+(item.isDirectory()?'/':'')))continue;
   if(item.isDirectory())walk(file);
   else if(source.test(item.name))found.push(file)
  }
 };
 for(const dir of roots)if(existsSync(join(root,dir)))walk(dir);
 return found.sort()
}
// Static and lazy imports of local files, as file -> the files it loads.
export function imports(root='.',files=sources(root)){
 const known=new Set(files),graph=new Map();
 for(const file of files){
  if(!/\.m?js$/.test(file)){graph.set(file,[]);continue}
  const targets=[...read(root,file).matchAll(/(?:\bfrom|\bimport)\s*\(?\s*(['"`])(\.{1,2}\/[^'"`]+)\1/g)]
   .map(m=>posix.normalize(dirname(file)+'/'+m[2])).filter(f=>known.has(f)&&f!==file);
  graph.set(file,[...new Set(targets)])
 }
 return graph
}
const importers=(graph,file)=>[...graph].filter(([,list])=>list.includes(file)).map(([f])=>f);
const isTest=file=>/^tests\/|^scripts\/check-/.test(file);

// The paragraph under the title says what a page is about.
function parse(root,name){
 const text=read(root,pages+'/'+name+'.md'),at=text.indexOf(open),to=text.indexOf(close,at);
 const rows=new Map();
 if(at>=0&&to>at)for(const [,file,note] of text.slice(at,to).matchAll(/^\| `([^`]+)`[^|]*\| ([^|]*?) *\|/gm))if(!rows.has(file))rows.set(file,note);
 return {name,text,at,to,rows,title:/^# (.+)$/m.exec(text)?.[1]||name,about:/^# .+\n+([^\n#<]+)/m.exec(text)?.[1].trim()||''}
}
const load=root=>readdirSync(join(root,pages)).filter(f=>f.endsWith('.md')).sort().map(f=>parse(root,f.slice(0,-3)));

function renames(root){
 const list=git(root,'diff','HEAD','-M','--name-status','--diff-filter=R','--relative')||'';
 return new Map(list.split('\n').filter(Boolean).map(line=>{const [,from,to]=line.split('\t');return [to,from]}))
}
const words=file=>basename(file).replace(/\.test\.mjs$|\.[a-z]+$/,'').replace(/^(check|measure|pack|build)-/,'').split(/[-_.]/);
function pageFor(file,home,graph){
 const mine=words(file),votes=new Map();
 let best=0;
 for(const [other,page] of home){
  const theirs=words(other);
  let n=0;
  while(n<mine.length&&mine[n]===theirs[n])n++;
  if(!n||n<best)continue;
  if(n>best){best=n;votes.clear()}
  votes.set(page,(votes.get(page)||0)+1)
 }
 if(!votes.size)for(const other of [...importers(graph,file),...graph.get(file)||[]])if(home.has(other))votes.set(home.get(other),(votes.get(home.get(other))||0)+1);
 // A folder inside a folder, such as scripts/sound, belongs to one feature.
 if(!votes.size&&dirname(file).includes('/'))for(const [other,page] of home)if(dirname(other)===dirname(file))votes.set(page,(votes.get(page)||0)+1);
 return [...votes].sort((a,b)=>b[1]-a[1])[0]?.[0]||fallback[file.split('/')[0]]||'release'
}
// A first description, until somebody writes a better one.
function firstWords(root,file){
 const text=read(root,file).slice(0,1500);
 const comment=/^(?:\/\/|#(?!!)|--)\s*(.+)$/m.exec(text)?.[1]||/(?:\/\*|""")\s*([^\n*"]+)/.exec(text)?.[1]||'';
 return ('(mới, chưa mô tả) '+comment.replaceAll('|','/').slice(0,110)).trim()
}
// The names other files can import, in the order of the file.
export function exported(text){
 const names=[...text.matchAll(/^export (?:(?:async )?function\*? *|class |(?:const|let) )([\w$]+)|^export *\{([^}]*)\}/gm)]
  .flatMap(m=>m[1]||m[2].split(',').map(x=>x.trim().split(/\s+as\s+/).pop())).filter(Boolean);
 return [...new Set(names)]
}
// Named functions and where they start, the way to a part of a long file.
export const outline=text=>text.split('\n').flatMap((line,i)=>{
 const name=/^\s*(?:export )?(?:async )?function\*? *([\w$]+)/.exec(line)?.[1]||/^ ?(?:export )?(?:const|let) ([\w$]+)=(?:async *)?(?:\([^()]*\)|[\w$]+)=>/.exec(line)?.[1];
 return name?[[name,i+1]]:[]
});
const shown=(root,file)=>{
 if(!/^(public|worker|admin)\/.*\.m?js$/.test(file))return '';
 const names=exported(read(root,file));
 return names.slice(0,14).map(n=>'`'+n+'`').join(' ')+(names.length>14?' và '+(names.length-14)+' tên khác':'')
};
const lines=(root,file)=>{const n=read(root,file).split('\n').length;return n<300?'':' ~'+Math.round(n/100)*100};

export function update(root='.'){
 const files=sources(root),docs=load(root),home=new Map(),moved=renames(root),news=[],gone=[];
 for(const doc of docs)for(const file of doc.rows.keys())if(!home.has(file))home.set(file,doc.name);
 const notes=new Map(docs.flatMap(d=>[...d.rows]).reverse()),graph=imports(root,files);
 const usable=docs.filter(d=>d.at>=0&&d.to>d.at);
 const has=name=>usable.some(d=>d.name===name);
 for(const file of files){
  if(home.has(file))continue;
  const from=moved.get(file),kept=from&&home.has(from);
  const page=kept?home.get(from):pageFor(file,home,graph);
  home.set(file,has(page)?page:usable[0]?.name);
  notes.set(file,kept?notes.get(from):firstWords(root,file));
  news.push([file,home.get(file)])
 }
 for(const file of home.keys())if(!files.includes(file)){home.delete(file);gone.push(file)}
 const map=[];
 for(const doc of docs){
  const mine=files.filter(f=>home.get(f)===doc.name).sort((a,b)=>isTest(a)-isTest(b)||a.localeCompare(b));
  if(usable.includes(doc)){
   const table=mine.map(f=>'| `'+f+'`'+lines(root,f)+' | '+notes.get(f)+' | '+shown(root,f)+' |').join('\n');
   save(root,pages+'/'+doc.name+'.md',doc.text.slice(0,doc.at)+open+'\n| Tệp | Việc | Xuất ra |\n| --- | --- | --- |\n'+table+'\n'+doc.text.slice(doc.to))
  }
  map.push('### ['+doc.title+']('+pages+'/'+doc.name+'.md)\n'+doc.about+'\n'+
   mine.filter(f=>!isTest(f)).map(f=>'`'+f.replace(/^public\//,'')+'`'+lines(root,f)).join(', '))
 }
 const top=read(root,'CODEMAP.md'),from=top.indexOf(begin),to=top.indexOf(end);
 if(from>=0&&to>from)save(root,'CODEMAP.md',top.slice(0,from)+begin+'\n'+map.join('\n\n')+'\n'+top.slice(to));
 return {news,gone}
}
export function uses(root,file){
 file=file.replace(/^\.\//,'');
 const graph=imports(root);
 if(!graph.has(file))return null;
 const direct=importers(graph,file),seen=new Set([file]);
 // The tests that load the file, or the nearest ones above it.
 let ring=[file],tests=[];
 while(ring.length&&!tests.length){
  ring=[...new Set(ring.flatMap(f=>importers(graph,f)))].filter(f=>!seen.has(f));
  for(const f of ring)seen.add(f);
  tests=ring.filter(isTest)
 }
 return {page:load(root).find(d=>d.rows.has(file))?.name,loads:graph.get(file),by:direct.filter(f=>!isTest(f)),tests}
}
export function stale(root='.'){
 return load(root).flatMap(doc=>{
  const at=mark.exec(doc.text)?.[2];
  if(!at)return [[doc.name,'chưa ghi mã commit']];
  const log=doc.rows.size?git(root,'log','--format=%h',at+'..HEAD','--',...doc.rows.keys()):'';
  return log===null?[[doc.name,'không tìm thấy commit '+at]]:log?[[doc.name,log.split('\n').length+' commit sau '+at]]:[]
 })
}
function stamp(root,names){
 const head=git(root,'rev-parse','--short=7','HEAD');
 for(const name of names){
  const file=existsSync(join(root,name+'.md'))?name+'.md':pages+'/'+name+'.md';
  if(!existsSync(join(root,file))||!mark.test(read(root,file)))throw Error('Không có trang '+name+' hoặc trang chưa có dòng ghi mã commit.');
  save(root,file,read(root,file).replace(mark,'$1'+head+'$3'))
 }
 return head
}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [command,...rest]=process.argv.slice(2),list=(title,items)=>console.log(title+': '+(items.length?items.join(', '):'không có'));
 if(command==='uses'){
  for(const file of rest){
   const found=uses('.',file);
   if(!found){console.log('Không thấy '+file);process.exitCode=1;continue}
   console.log(file+(found.page?' · '+pages+'/'+found.page+'.md':''));
   list(' Nạp',found.loads);list(' Được dùng bởi',found.by);list(' Kiểm thử gần nhất',found.tests)
  }
 }else if(command==='outline'){
  for(const file of rest)console.log(file+'\n'+outline(read('.',file)).map(([name,at])=>at+' '+name).join('\n'))
 }else if(command==='check'){
  const old=stale();
  console.log(old.length?old.map(([name,why])=>pages+'/'+name+'.md: '+why).join('\n'):'Mọi trang khớp với mã commit đã ghi.')
 }else if(command==='stamp')console.log('Đã ghi commit '+stamp('.',rest));
 // Nothing is committed from a release run, so it leaves the pages alone.
 else if(!process.env.GITHUB_ACTIONS){
  const {news,gone}=update();
  for(const [file,page] of news)console.log('Bản đồ: thêm '+file+' vào '+pages+'/'+page+'.md. Hãy viết mô tả.');
  for(const file of gone)console.log('Bản đồ: bỏ '+file)
 }
}
