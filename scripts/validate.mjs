import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const routes=['home','about','crops','faq','contact'];
const index=fs.readFileSync('index.html','utf8');
assert.match(index,/<!DOCTYPE html>/i);
assert.match(index,/<title>Sodaco Farms<\/title>/);
assert.match(index,/class="logo" href="#home"/);
assert.match(index,/id="page-root"/);
assert.match(index,/<script type="module" src="js\/main\.js(?:\?[^"]+)?"><\/script>/);
const nav=index.match(/<nav id="nav">([\s\S]*?)<\/nav>/)[1];
assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),routes);
assert.doesNotMatch(index,/<section class="page" id="p-/);
const fragments=routes.map(route=>{
  const html=fs.readFileSync('pages/'+route+'.html','utf8');
  assert.ok(html.startsWith('<section class="page" id="p-'+route+'">'),route);
  assert.equal((html.match(/<section class="page" id="p-/g)||[]).length,1);
  assert.doesNotMatch(html,/<script\b/i);
  return html;
});
const combined=fragments.join('\n');
const contactHtml=fragments[routes.indexOf('contact')];
for(const id of ['chat','nm','ct-company','ct-email','ct-phone','ct-country','ct-type','crop','vol','ct-schedule','txt','wa','copy','ct-preview'])assert.ok(contactHtml.includes('id="'+id+'"'),id);
assert.doesNotMatch(combined,/\blive\s+chat\b/i);
assert.doesNotMatch(contactHtml,/href="(?:tel:|mailto:|https?:\/\/wa\.me)/i);
assert.doesNotMatch(contactHtml,/id="lang"|google_translate_element/);
assert.match(index,/id="sf-language-trigger"/);
assert.equal((index.match(/data-language="/g)||[]).length,5);
assert.doesNotMatch(fs.readFileSync('js/contact.js','utf8'),/translate\.google\.com/);
for(const name of ['common',...routes,'dynamic']){const {default:dict}=await import('../js/i18n/'+name+'.js');for(const [key,row] of Object.entries(dict)){assert.ok(key&&row.length===4&&row.every(x=>typeof x==='string'&&x.trim()),name+': '+key);}}
const faqHtml=fragments[routes.indexOf('faq')];
for(const id of ['fq-search','fq-categories','fq-count','faqs','fq-empty','fq-reset'])assert.ok(faqHtml.includes('id="'+id+'"'),id);
assert.match(faqHtml,/href="#contact"/);
assert.match(faqHtml,/href="#crops"/);
const cropHtml=fragments[routes.indexOf('crops')];
const cropIds=['cr-chili','cr-maize','cr-soybean','cr-onions'];
const positions=cropIds.map(id=>cropHtml.indexOf('id="'+id+'"'));
assert.ok(positions.every((pos,i)=>pos>=0&&(i===0||pos>positions[i-1])&&pos<cropHtml.indexOf('id="acres"')));
assert.ok(cropHtml.indexOf('id="acres"')<cropHtml.indexOf('id="tl"'));
assert.equal((cropHtml.match(/data-cr-enquire="/g)||[]).length,7);
assert.equal((combined.match(/class="sf-slide(?: is-active)?"/g)||[]).length,4);
assert.match(combined,/Contract farming · Liberia/);
assert.doesNotMatch(combined,/class="sf-photo-note"/);
assert.match(combined,/Illustrative photography &amp; credits/);
assert.match(index,/family=IBM\+Plex\+Sans/);
for(const name of ['global','home','about','crops','faq','contact','motion'])assert.doesNotMatch(fs.readFileSync('css/'+name+'.css','utf8'),/\bArchivo\b|\bInter\s*,/,name);
const main=fs.readFileSync('js/main.js','utf8');
assert.ok(main.includes("if(!pages.includes(h))h='home';"));
assert.match(main,/Promise\.all\(routes\.map/);
assert.match(fs.readFileSync('js/home.js','utf8'),/const duration=6500;/);
for(const name of ['global','home','about','crops','faq','contact','motion']){
  const path='css/'+name+'.css';
  assert.ok(fs.existsSync(path),path);
  assert.ok([...index.matchAll(/href="([^"\n]+)"/g)].some(m=>m[1].split('?')[0]===path),path);
}
for(const name of ['main','language',...routes]){
  const path='js/'+name+'.js';
  const check=spawnSync(process.execPath,['--check',path],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
}
const assets=[...new Set([...combined.matchAll(/(?:src|data-src)="(assets\/images\/[^"]+)"/g)].map(m=>m[1]))].sort();
assert.deepEqual(assets,['chili','field','harvest','irrigation','maize','onions','soybean'].map(n=>'assets/images/'+n+'.webp'));
assert.doesNotMatch(combined,/(?:src|data-src)="https:\/\/upload\.wikimedia\.org/);
let bytes=0;
for(const path of assets){
  const img=fs.readFileSync(path);
  assert.ok(img.length>1000&&img.length<=450000,path);
  assert.equal(img.toString('ascii',0,4),'RIFF',path);
  assert.equal(img.toString('ascii',8,12),'WEBP',path);
  assert.equal(img.readUInt32LE(4)+8,img.length,path);
  bytes+=img.length;
}
assert.ok(bytes<=2200000);
console.log('PASS: five page fragments, navigation, CSS and JS modules, seven local WebP assets ('+bytes+' bytes)');
