import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const index = readFileSync('public/index.html','utf8');
const ids = [...index.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const [,ref] of index.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (ref.startsWith('#')) assert(ids.includes(ref.slice(1)),ref);
  else if(!ref.startsWith('https://biolabs.laoshu.workers.dev/')) assert(existsSync('public/'+ref),ref);
}
const data=JSON.parse(readFileSync('public/topics.json','utf8'));
for(let lane of [0,1])assert(data.some(row=>row[0]===lane));
for(let row of data)assert(row.length===6&&row.slice(1).every(v=>typeof v==='string'&&v.trim()));
const css=readFileSync('public/site.css','utf8');
assert.equal(css.split('{').length,css.split('}').length);
for(const [,ref] of css.matchAll(/url\(([^)]+)\)/g))if(!ref.startsWith('#'))assert(existsSync('public/'+ref),ref);
console.log('Checked anchors, page assets, styles and '+data.length+' topics.');
