import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import test from 'node:test';
import {exported,outline,sources,stale,update,uses} from '../scripts/codemap.mjs';

// Pieced together, so that this file does not count as one that loads the farm.
const game='../'+'public/';
const page=(title,about,rows)=>`# ${title}\n\n${about}\n\nĐối chiếu tới commit \`0000000\`.\n\n## Tệp\n\n<!-- tệp -->\n${rows}\n<!-- hết tệp -->\n`;
function project(t){
 const root=mkdtempSync(join(tmpdir(),'codemap-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const put=(file,text)=>{mkdirSync(dirname(join(root,file)),{recursive:true});writeFileSync(join(root,file),text)};
 const read=file=>readFileSync(join(root,file),'utf8');
 const git=(...args)=>execFileSync('git',['-c','user.name=t','-c','user.email=t@example.com','-c','commit.gpgsign=false',...args],{cwd:root,encoding:'utf8'}).trim();
 put('CODEMAP.md','# Bản đồ\n\nLời viết tay.\n\n<!-- bản đồ -->\n<!-- hết bản đồ -->\n');
 put('docs/modules/farm.md',page('Vườn','Trồng cây.','| `public/farm.js` | luật trồng cây |'));
 put('docs/modules/interface.md',page('Giao diện','Màu và chữ.','| `public/theme.css` | màu |'));
 put('public/farm.js','export const grow=1;\n');
 put('public/theme.css','a{}\n');
 put('public/art/big.js','no source\n');
 git('init','-q');git('add','.');git('commit','-qm','start');
 return {root,put,read,git}
}

test('new files join the page of their feature and keep hand-written words',t=>{
 const {root,put,read}=project(t);
 put('public/farm-trees.js','// Trees that bear fruit.\nexport const tree=1;\n');
 put('public/gate.js',"import {grow} from './farm.js';\n");
 put('tests/farm.test.mjs',`import {grow} from '${game}farm.js';\n`);
 const {news,gone}=update(root),farm=read('docs/modules/farm.md');
 assert.deepEqual(news,[['public/farm-trees.js','farm'],['public/gate.js','farm'],['tests/farm.test.mjs','farm']]);
 assert.deepEqual(gone,[]);
 assert.match(farm,/\| `public\/farm\.js` \| luật trồng cây \| `grow` \|/);
 assert.match(farm,/farm-trees\.js` \| \(mới, chưa mô tả\) Trees that bear fruit\./);
 const map=read('CODEMAP.md');
 assert.match(map,/Lời viết tay\./);
 assert.match(map,/### \[Vườn\]\(docs\/modules\/farm\.md\)\nTrồng cây\.\n`farm-trees\.js`, `farm\.js`, `gate\.js`/);
 assert.doesNotMatch(map,/farm\.test|big\.js/);
 update(root);
 assert.equal(read('CODEMAP.md'),map);
 assert.equal(read('docs/modules/farm.md'),farm)
});

test('a renamed file keeps its description, a deleted one leaves the map',t=>{
 const {root,read,git}=project(t);
 git('mv','public/farm.js','public/crops.js');
 git('rm','-q','public/theme.css');
 update(root);
 assert.match(read('docs/modules/farm.md'),/\| `public\/crops\.js` \| luật trồng cây \|/);
 assert.doesNotMatch(read('CODEMAP.md'),/`farm\.js`|theme\.css/)
});

test('names of functions are found in the ways this game writes them',()=>{
 const text="export function tend(user){\n const day=now=>now+1;\n function step(){}\n}\nexport async function load(){}\nexport const rate=2;\nexport function* sips(){}\nexport {gates,old as fresh} from './a.js';\n";
 assert.deepEqual(exported(text),['tend','load','rate','sips','gates','fresh']);
 assert.deepEqual(outline(text),[['tend',1],['day',2],['step',3],['load',5],['sips',7]])
});

test('uses names importers, lazy ones too, and the nearest tests',t=>{
 const {root,put}=project(t);
 put('public/screen.js',"const load=()=>import('./farm.js');\n");
 put('tests/screen.test.mjs',`import '${game}screen.js';\n`);
 assert.deepEqual(uses(root,'public/farm.js'),{page:'farm',loads:[],by:['public/screen.js'],tests:['tests/screen.test.mjs']});
 assert.equal(uses(root,'public/none.js'),null)
});

test('a page is stale once its files change after the commit it names',t=>{
 const {root,put,read,git}=project(t),head=git('rev-parse','--short=7','HEAD');
 for(const name of ['farm','interface'])put(`docs/modules/${name}.md`,read(`docs/modules/${name}.md`).replace('0000000',head));
 assert.deepEqual(stale(root),[]);
 put('public/farm.js','export const grow=2;\n');git('add','.');git('commit','-qm','faster');
 assert.deepEqual(stale(root),[['farm','1 commit sau '+head]])
});

// Missing rows are filled by npm run lint, so they do not fail here.
test('the map lists the pages of every feature and leaves libraries out',()=>{
 const map=readFileSync('CODEMAP.md','utf8'),pages=['farm','pet','fish','nest','guard','fashion','character','account','lobby','chat','multiplayer','minigames','kitchen','photo','sound','admin','performance','interface','release'];
 for(const name of pages)assert.match(map,new RegExp(`docs/modules/${name}\\.md`));
 assert.ok(sources().includes('public/farm.js'));
 assert.ok(!sources().some(f=>/three\.module|\.bundle\./.test(f)))
});
