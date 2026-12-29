import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {formDefs, sheetText, textFile, bindDownload} from './public/app.js';
import {resolveObjectURL} from 'node:buffer';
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
for(const id of ['courses','about','core','electives'])assert(ids.includes(id));
for(const id of ['courses','about'])assert(index.includes('href="#'+id+'"'));
assert.equal(formDefs.length,3);
for (const [idx,def] of formDefs.entries()) {
 const name=['學員準備單','企業出題單','業師合作單'][idx];
 const values=def.slice(2).map(([,v],i)=>Array.isArray(v)?v[0]:'測試'+i+'　生技青年\n第二行 ✓ 🔬');
 values[2]='   ';
 const sheet=sheetText(def,values);
 for(const [i,v] of values.entries())assert(sheet.includes(def[i+2][0]+'\n'+(v.trim()||'〔待補〕')+'\n'));
 assert(sheet.includes(name+'（個人草稿，未送出）'));
 const file=textFile(def[1],sheet);
 assert.equal(file.name,'Bio-Labs-'+name+'.txt');
 assert.equal(file.type,'text/plain');
 const bytes=Buffer.from(await file.arrayBuffer());
 assert.equal(bytes.subarray(0,3).toString('hex'),'efbbbf');
 assert.equal(bytes.subarray(3).toString('utf8'),sheet.replaceAll('\n','\r\n'));
 const link=Object.assign(new EventTarget(),{
  setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}
 });
 const status={};
 const exporter=bindDownload(link,name,()=>sheetText(def,values),status);
 const before=link.href;
 assert.equal(link.download,file.name);
 assert.deepEqual(Buffer.from(await resolveObjectURL(before).arrayBuffer()),bytes);
 values[1]='修改後的中文內容 < & >';
 exporter.update();
 assert.notEqual(link.href,before);
 assert.equal(resolveObjectURL(before),undefined);
 const contents=await resolveObjectURL(link.href).text();
 assert(contents.includes(values[1]));
 assert(!contents.includes('測試1'));
 exporter.release();
 assert(!link.href&&!link.download);
}
console.log('Verified all three preparation files, filenames, editable values, UTF-8 BOM, CRLF and URL cleanup.');
