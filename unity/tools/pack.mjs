// Puts together everything the app carries of the game: its rules in one script, the page engine, styles, letters,
// pictures, models and sounds. What it leaves out the app fetches from the released game when it is wanted.
//   node unity/tools/pack.mjs <folder> [--link] [--server http://localhost:8137] [--steps folder]
//     --link: point at the pictures instead of copying them (for a quick try)
//     --server: play on this server instead of the released one   --steps: what a test does in the app, made by look.mjs
// Run `npm run build:github` first: it makes the packed models. Letters need python with fonttools and brotli.
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {cp,mkdir,readFile,readdir,rm,stat,symlink,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pack,rules} from './bundle.mjs';

const root=resolve(import.meta.dirname,'../..'),arg=n=>{const i=process.argv.indexOf(n);return i<0?'':process.argv[i+1]},into=resolve(process.argv[2]||'unity/Assets/StreamingAssets/game'),link=process.argv.includes('--link'),small=!link,made=join(root,'dist/github');
await rm(into,{recursive:true,force:true});await mkdir(into,{recursive:true});
await pack(join(root,'unity/page/app.js'),join(into,'page.js'),{minify:small});
await rules(join(into,'main.js'),{minify:small});
await cp(join(root,'unity/page/ua.css'),join(into,'ua.css'));
for(const f of await readdir(join(root,'public')))if(/\.css$|^index\.html$/.test(f))await cp(join(root,'public',f),join(into,f));
// The islands and the small games are not in the app yet, so their pictures stay at home.
const later=/^(model\/isle-|haven-|coast\.|farm-icons|fruit-|grove-|orchard|planters-|seedlings|terrace\.|lagoon\.|pearls\.|reef-(?:book|decor)|cook\.|pack-)|\.woff2$/;
if(link)for(const f of ['art','app'])await symlink(join(made,f),join(into,f));
else{await cp(join(made,'app'),join(into,'app'),{recursive:true});await cp(join(made,'art'),join(into,'art'),{recursive:true,filter:f=>!later.test(f.slice(join(made,'art').length+1))});}
// The painter of letters reads .ttf.
const letters=join(link?made:into,'art');
execFileSync('python3',['-c',"import sys,glob,os\nfrom fontTools.ttLib import TTFont\nfor f in glob.glob(sys.argv[1]+'/*.woff2'):\n to=sys.argv[2]+'/'+os.path.basename(f)[:-6]+'.ttf'\n if not os.path.exists(to) or os.path.getmtime(to)<os.path.getmtime(f):\n  t=TTFont(f);t.flavor=None;t.save(to)",join(made,'art'),letters],{stdio:'inherit'});
const site=/rel="canonical" href="([^"]+)"/.exec(await readFile(join(root,'public/index.html'),'utf8'))[1],api=JSON.parse(await readFile(join(root,'production.json'),'utf8')).api,server=arg('--server');
await writeFile(join(into,'app.json'),JSON.stringify({site,api:server||api}));
const steps=arg('--steps');if(steps)for(const f of ['steps.js','main.js'])await cp(join(steps,f),join(into,f));
const libs=join(root,'unity/Assets/Plugins/Libs/licenses');
if(!link)await writeFile(join(into,'licenses.txt'),(await Promise.all([join(root,'unity/tools/licenses.txt'),...(await readdir(join(root,'public/art'))).filter(f=>f.endsWith('LICENSE.txt')).map(f=>join(root,'public/art',f)),...existsSync(libs)?(await readdir(libs)).sort().filter(f=>f.endsWith('.txt')).map(f=>join(libs,f)):[]].map(f=>readFile(f,'utf8')))).join('\n\n----------------------------------------\n\n'));
if(!link){let n=0;for(const f of await readdir(into,{recursive:true})){const s=await stat(join(into,f));if(s.isFile())n+=s.size}console.log('The game weighs',(n/1e6).toFixed(1),'MB')}
