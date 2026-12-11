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
for(const id of ['chat','nm','ct-company','ct-email','ct-phone','ct-country','ct-type','crop','vol','ct-schedule','txt','wa','copy','ct-preview','ct-wa-direct','ct-wa-retry','ct-wa-number'])assert.ok(contactHtml.includes('id="'+id+'"'),id);
assert.doesNotMatch(combined,/\blive\s+chat\b/i);
assert.doesNotMatch(contactHtml,/href="(?:mailto:|https?:\/\/wa\.me)/i);
assert.doesNotMatch(contactHtml,/id="lang"|google_translate_element/);
assert.match(index,/id="sf-language-trigger"/);
assert.equal((index.match(/data-language="/g)||[]).length,5);
assert.doesNotMatch(fs.readFileSync('js/contact.js','utf8'),/translate\.google\.com/);
const catalogue=Object.create(null);
for(const name of ['common',...routes,'dynamic']){const {default:dict}=await import('../js/i18n/'+name+'.js');for(const [key,row] of Object.entries(dict)){assert.ok(key&&row.length===4&&row.every(x=>typeof x==='string'&&x.trim()),name+': '+key);catalogue[key]=row;const vars=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();for(const value of row)assert.deepEqual(vars(value),vars(key),key);}}
const intentionallyUntranslated=new Set(['Sodaco Farms','Sodaco Biogenetics Inc.','© 2026 Sodaco Biogenetics Inc.','Cornfield in South Africa2.jpg','— Lotus Head;','CC BY-SA 3.0','Chilli pepper harvesting.jpg','— Pascal Kings;','Center pivot-001.jpg','— NJR ZA;','Capsicum annuum-Red Chilli Pepper 01.jpg','— Sabina Bajracharya;','CC BY-SA 4.0','VegCorn.jpg','Soy bean pods.JPG','— PookieFugglestein;','CC0 1.0','OnionsOnField.jpg','— Bobjgalindo;','WhatsApp','WeChat 微信','Fonnor','English','Français','Español','EN']);
const normalize=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
for(const html of [index.replace(/<head>[\s\S]*?<\/head>/,'').replace(/<script[\s\S]*?<\/script>/g,''),...fragments]){
 const keys=[...html.matchAll(/>([^<>]+)</g)].map(m=>normalize(m[1])).concat([...html.matchAll(/(?:alt|aria-label|placeholder|aria-roledescription|data-name|data-detail)="([^"]+)"/g)].map(m=>normalize(m[1])));
 for(const key of keys.filter(x=>/[a-zA-Z]/.test(x)))assert.ok(Object.hasOwn(catalogue,key)||intentionallyUntranslated.has(key),'Missing static translation: '+key);
}
console.log('PASS: complete static catalogue coverage, four translations per key, template variables preserved');
const {WHATSAPP_NUMBER,whatsappUrl}=await import('../js/contact-config.js');
assert.equal(WHATSAPP_NUMBER,'17802324672');
for(const html of [index,contactHtml]){
 const links=[...html.matchAll(/href="(tel:[^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(links,['tel:+'+WHATSAPP_NUMBER]);
 assert.match(html,/\+1 780 232 4672/);
}
assert.doesNotMatch(index,/\+1 \(number to be added\)/);
assert.doesNotMatch(contactHtml,/\+1 · Number to be added/);
assert.match(index,/\+86 \(number to be added\)/);
assert.match(index,/\+231 \(number to be added\)/);
assert.match(contactHtml,/\+86 · Number to be added/);
assert.match(contactHtml,/\+231 · Number to be added/);
assert.equal(whatsappUrl(),'https://wa.me/'+WHATSAPP_NUMBER);
const sample='Hello & 您好 / مرحبًا?\n50 tonnes #1 +';
const handoff=new URL(whatsappUrl(sample));assert.equal(handoff.origin,'https://wa.me');assert.equal(handoff.pathname,'/'+WHATSAPP_NUMBER);assert.equal(handoff.searchParams.get('text'),sample);
assert.doesNotMatch(contactHtml,/WhatsApp number to be added/);
const {LAND_RANGES,LAND_SCALE}=await import('../js/land-allocation.js');
assert.equal(LAND_SCALE,1000);
assert.deepEqual(LAND_RANGES.map(([n,min,max])=>[n,min,max]),[['Chili pepper',50,1000],['Maize',100,1000],['Soya (Soybean)',100,500],['Onions',100,1000],['Others',null,500]]);
const aboutHtml=fragments[routes.indexOf('about')];
for(const [n,min,max,c,r,detail] of LAND_RANGES){
 assert.ok(aboutHtml.includes('data-name="'+n+'" data-detail="'+detail+'" data-min="'+(min??'')+'" data-max="'+max+'"'),n);
 for(const key of [n,r,detail,'Negotiable'])assert.ok(Object.hasOwn(catalogue,key),key);
}
assert.doesNotMatch(combined,/1,750|2,000|ab-percent|shared maize and soybean rotation block/i);
assert.doesNotMatch(fs.readFileSync('js/faq.js','utf8'),/1,750|2,000/);
assert.match(fragments[0],/50–1,000<\/strong><span>Acres for chili/);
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
for(const name of ['main','language','contact-config','land-allocation',...routes]){
  const path='js/'+name+'.js';
  const check=spawnSync(process.execPath,['--check',path],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
}
// The locale is module-scoped; every importer must resolve the same module URL.
const languageImport=source=>source.match(/from ['"](\.\/language\.js(?:\?[^'"]+)?)['"]/)?.[1];
const sharedLanguage=languageImport(main);
assert.ok(sharedLanguage,'Main language import is missing');
for(const name of routes){
  const source=fs.readFileSync('js/'+name+'.js','utf8');
  assert.equal(languageImport(source),sharedLanguage,name+' must share the same language module');
  const moduleImport=main.match(new RegExp("from ['\"]\\./"+name+"\\.js\\?v=([^'\"]+)['\"]"));
  assert.equal(moduleImport?.[1],sharedLanguage.split('?v=')[1],name+' cache version must match the language module');
}
const assets=[...new Set([...combined.matchAll(/(?:src|data-src)="(assets\/images\/[^"]+)"/g)].map(m=>m[1].split('?')[0]))].sort();
assert.deepEqual(assets,['chili','field','harvest','irrigation','maize','onions','soybean'].map(n=>'assets/images/'+n+'.webp'));
assert.equal((combined.match(/src="assets\/images\/onions\.webp\?v=sf11"/g)||[]).length,2);
assert.doesNotMatch(combined,/OnionsOnField\.jpg|Bobjgalindo/);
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
