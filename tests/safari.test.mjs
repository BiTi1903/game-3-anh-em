import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {withIcons} from '../public/resources.js';

test('The short link finds the game in Safari, which skips <base> for an inline import',()=>{
 const build=readFileSync('scripts/build-github.mjs','utf8'),shell=build.slice(build.indexOf('const shell='));
 assert.match(shell,/import\('\$\{assets\}launch\.js'\)/);
 assert.doesNotMatch(shell,/import\((['"])\.\.?\//)
});
test('No script needs a lookbehind, which stops the game on iOS before 16.4',()=>{
 for(const name of readdirSync('public').filter(f=>f.endsWith('.js')&&!f.startsWith('three.')))
  assert.doesNotMatch(readFileSync('public/'+name,'utf8'),/\(\?<[=!]/,name)
});
test('Amounts in a line still become pictures, and the character in front stays',()=>{
 const seen=html=>withIcons(html).replace(/<span class="resource r-(\w+)"[^>]*><i[^>]*><\/i>([^<]*)<small[^>]*>[^<]*<\/small><\/span>/g,'[$1 $2]');
 assert.equal(seen('Cần 12 sao, (3 ngọc cá)'),'Cần [star 12], ([pearl 3])');
 assert.equal(seen('5 đến 7 phần ăn'),'[food 5–7]');
 assert.equal(seen('A12 sao và 2 giống'),'A12 sao và 2 giống')
});
