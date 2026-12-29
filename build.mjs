import { readFileSync, writeFileSync, cpSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const source = path => readFileSync('public/' + path, 'utf8').replaceAll('\r\n', '\n');
const asset = path => readFileSync('public/' + path).toString('base64');
const scripts = ['app.js', 'motion.js'].map(source);
const csp = scripts.map(s => "'sha256-" + createHash('sha256').update(s).digest('base64') + "'").join(' ');
const fallback = JSON.stringify(JSON.parse(source('topics.json'))).replaceAll('<','\\u003c');
const inline = s=>'<script type="module">'+s+'</script>';
const bundle = scripts.map(inline).join('\n');
const html = source('index.html')
 .replaceAll('mark.svg','data:image/svg+xml;base64,'+asset('mark.svg'))
 .replace('<link rel="stylesheet" href="site.css">',()=>'<style>'+source('site.css')+'</style>')
 .replace(/<script (?:type="module"|defer) src="[^"]+"><\/script>\n/g,'')
 .replace('</body>',()=>'<script id="fallback-topics" type="application/json">'+fallback+'</script>\n'+bundle+'\n</body>');
const headers = source('_headers').replace("default-src 'self';","default-src 'self'; script-src 'self' "+csp+";");
assert(!/<script[^>]+ src=/.test(html) && !html.includes('rel="stylesheet"'));
assert(scripts.every(s=>html.includes(inline(s))));
assert(!html.includes('</script></script>'));
mkdirSync('dist',{recursive:true});
for(const name of ['fonts','404.html','site.css','mark.svg','cell.webp','topics.json']) {
 cpSync('public/'+name,'dist/'+name,{recursive:true});
}
writeFileSync('dist/index.html', html);
writeFileSync('dist/_headers', headers);
console.log('Bundled homepage with two verified scripts, styles, logo and topic fallback.');
