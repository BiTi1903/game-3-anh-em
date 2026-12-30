// Puts together everything the app carries of the game: its rules in one script, the page engine, styles, pictures and models.
//   node unity/tools/pack.mjs <folder> [--link]     --link: point at the pictures instead of copying them (for a quick try)
// Run `npm run build:github` first: it makes the packed models.
import {cp,mkdir,readFile,readdir,rm,symlink,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pack} from './bundle.mjs';

const root=resolve(import.meta.dirname,'../..'),into=resolve(process.argv[2]||'unity/build/game'),link=process.argv.includes('--link'),small=!link;
// The entry waits for some of its parts, which only a module may do at the top.
const entry={name:'entry',setup(b){b.onLoad({filter:/public[\\/]main\.js$/},async a=>({contents:'(async()=>{'+(await readFile(a.path,'utf8')).replace(/^import .*?;$/gms,'')+'\n})();',loader:'js'}));}};
await rm(into,{recursive:true,force:true});await mkdir(into,{recursive:true});
await pack(join(root,'unity/page/app.js'),join(into,'page.js'),{minify:small});
const main=await readFile(join(root,'public/main.js'),'utf8'),heads=[...main.matchAll(/^import\s[^;]*?;$/gms)].map(m=>m[0]).join('\n');
await writeFile(join(root,'public/.app-entry.js'),heads+'\n(async()=>{'+main.replace(/^import\s[^;]*?;$/gms,'')+'\n})();\n');
try{await pack(join(root,'public/.app-entry.js'),join(into,'main.js'),{minify:small});}finally{await rm(join(root,'public/.app-entry.js'));}
await cp(join(root,'unity/page/ua.css'),join(into,'ua.css'));
for(const f of await readdir(join(root,'public')))if(/\.css$|^index\.html$/.test(f))await cp(join(root,'public',f),join(into,f));
for(const f of ['art','app'])link?await symlink(join(root,'dist/github',f),join(into,f)):await cp(join(root,'dist/github',f),join(into,f),{recursive:true});
