import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
const root=path.resolve('dist');
const prefix='/sodaco-farms/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    if(!url.pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
    const relative=decodeURIComponent(url.pathname.slice(prefix.length))||'index.html';
    const file=path.resolve(root,relative);
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    const body=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(body);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch();
const errors=[];
async function setup(viewport,reducedMotion='reduce'){
  const page=await browser.newPage({viewport,reducedMotion});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.url().startsWith(origin)&&response.status()>=400)errors.push('HTTP '+response.status()+' '+response.url());});
  await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  return page;
}
async function routeVisible(page,route){
  await page.locator('#p-'+route+'.on').waitFor({state:'visible'});
  assert.equal(await page.locator('main > .page.on').count(),1);
  assert.equal(await page.locator('#nav [aria-current="page"]').getAttribute('href'),'#'+route);
  assert.match(await page.locator('body').evaluate(el=>getComputedStyle(el).fontFamily),/IBM Plex Sans/);
  assert.match(await page.locator('#p-'+route+' h1').first().evaluate(el=>getComputedStyle(el).fontFamily),/IBM Plex Sans/);
}
async function aboutChecks(page){
  const about=page.locator('#p-about');
  assert.equal((await about.locator('h1').innerText()).replace(/\s+/g,' ').trim(),'Rooted in agriculture. Driven by commitment.');
  assert.equal(await about.locator('.ab-capability').count(),4);
  for(const capability of await about.locator('.ab-capability').all()){
    const layout=await capability.evaluate(el=>{
      const style=getComputedStyle(el),photo=el.querySelector('.ab-cap-photo').getBoundingClientRect(),copy=el.querySelector('.ab-cap-copy'),text=copy.getBoundingClientRect(),heading=copy.querySelector('h3');
      const mobile=innerWidth<=900;
      const order=mobile?photo.bottom<=text.top+1:(el.classList.contains('ab-reverse')?text.right<=photo.left+1:photo.right<=text.left+1);
      return {transparent:style.backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(copy).backgroundColor==='rgba(0, 0, 0, 0)',borderless:style.borderTopWidth==='0px',order,fit:photo.left>=-1&&photo.right<=innerWidth+1&&text.left>=-1&&text.right<=innerWidth+1,font:getComputedStyle(heading).fontFamily,weight:getComputedStyle(heading).fontWeight};
    });
    assert.ok(layout.transparent&&layout.borderless&&layout.order&&layout.fit,'About editorial layout: '+JSON.stringify(layout));
    assert.match(layout.font,/IBM Plex Sans/);
    assert.equal(layout.weight,'600');
  }
  assert.equal(await about.locator('.ab-values article').count(),4);
  const options=about.locator('.ab-land-option');
  assert.equal(await options.count(),5);
  assert.deepEqual(await options.locator('strong').allTextContents(),['50–1,000 acres','100–1,000 acres','100–500 acres','100–1,000 acres','Up to 500 acres']);
  for(let i=0;i<5;i++){
    const option=options.nth(i);
    await option.click();
    assert.equal(await option.getAttribute('aria-pressed'),'true');
    assert.equal(await about.locator('.ab-land-option[aria-pressed="true"]').count(),1);
    assert.equal(await about.locator('#ab-land-name').innerText(),await option.getAttribute('data-name'));
    assert.equal(await about.locator('#ab-land-description').innerText(),await option.getAttribute('data-detail'));
  }
  for(const image of await about.locator('img').all()){
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(el=>el.decode());
    assert.ok(await image.evaluate(el=>el.naturalWidth>0),'About image missing');
  }
  assert.ok(await about.evaluate(el=>[...el.querySelectorAll('.ab-land-option,.ab-cta .ab-button,.ab-hero h1')].every(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=window.innerWidth+1;})),'About content exceeds viewport');
  assert.ok(await about.evaluate(el=>{const h=el.querySelector('.ab-hero').getBoundingClientRect(),b=el.querySelector('.ab-hero .ab-button').getBoundingClientRect();return b.bottom<=h.bottom+1;}),'About hero is clipped');
  await about.locator('.ab-cta .ab-button').click();
  await routeVisible(page,'contact');
}
async function cropsChecks(page){
 const crops=page.locator('#p-crops');
 assert.equal(await crops.locator('#cropcards .crop').count(),4);
 assert.equal(await crops.locator('#acres .acre').count(),5);
 assert.deepEqual(await crops.locator('#acres .acre em').allTextContents(),['50–1,000 acres','100–1,000 acres','100–500 acres','100–1,000 acres','Up to 500 acres']);
 assert.equal(await crops.locator('#acres .cr-range-note').innerText(),'Negotiable');
 assert.deepEqual(await crops.locator('.cr-land-label').allTextContents(),['50–1,000 acres','100–1,000 acres','100–500 acres','100–1,000 acres']);
 assert.ok(await crops.locator('#acres').evaluate(el=>[...el.querySelectorAll('.acre,.acre em,.bar')].every(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;})));
 assert.equal(await crops.locator('#tl .row').count(),4);
 assert.ok(await crops.evaluate(el=>{const last=el.querySelector('#cr-onions'),acres=el.querySelector('#acres'),tl=el.querySelector('#tl');return Boolean(last.compareDocumentPosition(acres)&Node.DOCUMENT_POSITION_FOLLOWING)&&Boolean(acres.compareDocumentPosition(tl)&Node.DOCUMENT_POSITION_FOLLOWING);}));
 for(const item of await crops.locator('.cr-product').all()){
   const layout=await item.evaluate(el=>{const style=getComputedStyle(el),img=el.querySelector('.cr-photo').getBoundingClientRect(),copy=el.querySelector('.cr-product-copy').getBoundingClientRect();return {borderless:style.borderTopWidth==='0px'&&style.backgroundColor==='rgba(0, 0, 0, 0)',order:innerWidth<=900?img.bottom<=copy.top+1:el.classList.contains('cr-reverse')?copy.right<=img.left+1:img.right<=copy.left+1,fit:img.left>=-1&&img.right<=innerWidth+1&&copy.left>=-1&&copy.right<=innerWidth+1};});
   assert.ok(layout.borderless&&layout.order&&layout.fit,JSON.stringify(layout));
 }
 for(const image of await crops.locator('img').all()){await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());assert.ok(await image.evaluate(el=>el.naturalWidth>0));}
 await crops.locator('[data-cr-jump="cr-soybean"]').click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'cr-title-soybean');
 const weeks=['21','22','21','29'];
 for(let i=0;i<4;i++){
   const row=crops.locator('[data-cr-schedule="'+i+'"]');await row.click();
   assert.equal(await row.getAttribute('aria-pressed'),'true');
   assert.equal(await crops.locator('[data-cr-schedule][aria-pressed="true"]').count(),1);
   assert.equal(await crops.locator('#cr-weeks').innerText(),weeks[i]);
   assert.ok((await crops.locator('#cr-calendar-detail').innerText()).includes('weeks'));
 }
 const expected=['Chili, dried','Chili, fresh','Maize','Soybean','Onions','Chili, dried','Other crop'];
 for(let i=0;i<expected.length;i++){
   await crops.locator('[data-cr-enquire]').nth(i).click();
   await routeVisible(page,'contact');
   assert.equal(await page.locator('#crop').inputValue(),expected[i]);
   if(i<expected.length-1){await page.locator('.sf-footer a[href="#crops"]').first().click();await routeVisible(page,'crops');}
 }
}
async function faqChecks(page){
 const faq=page.locator('#p-faq'),questions=faq.locator('#faqs details'),visible=faq.locator('#faqs details:visible'),search=faq.locator('#fq-search');
 assert.equal(await questions.count(),11);
 assert.equal(await visible.count(),11);
 assert.equal(await faq.locator('#fq-count').innerText(),'11 questions');
 assert.equal(await faq.locator('[data-fq-category]').count(),6);
 const counts={contracts:2,production:3,pricing:2,quality:2,delivery:2,all:11};
 for(const [id,count] of Object.entries(counts)){
   const filter=faq.locator('[data-fq-category="'+id+'"]');await filter.click();
   assert.equal(await filter.getAttribute('aria-pressed'),'true');
   assert.equal(await faq.locator('[data-fq-category][aria-pressed="true"]').count(),1);
   assert.equal(await visible.count(),count);
   assert.equal(await faq.locator('#fq-count').innerText(),count+' questions');
 }
 await search.fill('  AFLATOXIN  ');
 assert.equal(await visible.count(),1);assert.match(await visible.first().locator('summary').innerText(),/quality/i);
 assert.equal(await faq.locator('#fq-count').innerText(),'1 question');
 await faq.locator('[data-fq-category="pricing"]').click();
 assert.equal(await visible.count(),0);assert.ok(await faq.locator('#fq-empty').isVisible());
 await faq.locator('#fq-reset').click();
 assert.equal(await visible.count(),11);assert.equal(await search.inputValue(),'');
 assert.equal(await faq.locator('[data-fq-category="all"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'fq-search');
 await search.fill('  floor PRICE ');assert.equal(await visible.count(),1);
 await faq.locator('#fq-clear').click();assert.equal(await visible.count(),11);
 await search.fill('zz_no_match_zz');assert.equal(await visible.count(),0);
 await search.press('Escape');assert.equal(await visible.count(),11);
 await questions.nth(0).locator('summary').focus();
 if(await questions.nth(0).getAttribute('open')===null)await page.keyboard.press('Enter');
 assert.notEqual(await questions.nth(0).getAttribute('open'),null);
 await questions.nth(1).locator('summary').click();
 assert.notEqual(await questions.nth(1).getAttribute('open'),null);
 assert.equal(await questions.nth(0).getAttribute('open'),null);
 await questions.nth(1).locator('summary').press('Space');
 assert.equal(await questions.nth(1).getAttribute('open'),null);
 assert.ok(await faq.evaluate(el=>[...el.querySelectorAll('.fq-hero h1,.fq-search-wrap,.fq-category-list button,#faqs summary,.fq-assistance .fq-button')].every(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;})),'FAQ layout exceeds viewport');
 assert.ok(await faq.evaluate(el=>[...el.querySelectorAll('#faqs details')].every(n=>{const s=getComputedStyle(n);return s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.borderTopWidth==='0px';})),'FAQ rows are not borderless');
 await faq.locator('.fq-hero-image img').evaluate(el=>el.decode());
 await faq.locator('.fq-assistance a[href="#crops"]').click();await routeVisible(page,'crops');
 await page.locator('.sf-footer a[href="#faq"]').click();await routeVisible(page,'faq');
 await faq.locator('.fq-assistance a[href="#contact"]').click();await routeVisible(page,'contact');
}
async function contactChecks(page){
 const contact=page.locator('#p-contact'),form=contact.locator('#chat');
 assert.equal(await contact.locator('.ct-region').count(),3);
 for(const phone of [page.locator('.phones .sf-phone-link'),contact.locator('.ct-region .sf-phone-link')]){
   assert.equal(await phone.count(),1);
   assert.equal(await phone.getAttribute('href'),'tel:+17802324672');
   assert.equal(await phone.innerText(),'+1 780 232 4672');
   assert.equal(await phone.getAttribute('dir'),'ltr');
   await phone.evaluate(el=>el.addEventListener('click',e=>{e.preventDefault();window.__dialTarget=el.getAttribute('href');},{once:true}));
   await phone.click();assert.equal(await page.evaluate(()=>window.__dialTarget),'tel:+17802324672');
 }
 assert.match(await page.locator('.phones').innerText(),/\+86 \(number to be added\)/);
 assert.match(await page.locator('.phones').innerText(),/\+231 \(number to be added\)/);
 assert.equal(await contact.locator('.ct-channel').count(),3);
 assert.doesNotMatch(await contact.innerText(),/live chat/i);
 assert.equal(await contact.locator('.ct-qr').count(),1);
 await page.evaluate(()=>{window.__waHandoffs=[];window.open=(...args)=>{window.__waHandoffs.push(args);return null;};});
 const direct=contact.locator('#ct-wa-direct');assert.equal(await direct.getAttribute('href'),'https://wa.me/17802324672');assert.equal(await direct.getAttribute('target'),'_blank');assert.match(await direct.getAttribute('rel'),/noopener noreferrer/);
 await direct.evaluate(el=>el.addEventListener('click',e=>{e.preventDefault();window.__directWa=el.href;},{once:true}));await direct.click();assert.equal(await page.evaluate(()=>window.__directWa),'https://wa.me/17802324672');
 const values={'nm':'Example buyer','ct-company':'Example company','ct-email':'buyer@example.invalid','ct-phone':'+000000000','ct-country':'Example country','vol':'100','ct-schedule':'Monthly','txt':'Grade A & mesh bags + 50%? #1 中文 العربية'};
 for(const [id,value] of Object.entries(values))await contact.locator('#'+id).fill(value);
 await contact.locator('#ct-type').selectOption('International export');
 await contact.locator('#crop').selectOption('Onions');
 await contact.locator('#wa').click();
 assert.match(await contact.locator('#msg').innerText(),/nothing has been sent automatically/i);
 assert.ok(await contact.locator('#ct-prepared').isVisible());
 const preview=contact.locator('#ct-preview');
 for(const value of [...Object.values(values),'International export','Onions'])assert.ok((await preview.inputValue()).includes(value),value);
 const calls=await page.evaluate(()=>window.__waHandoffs);assert.equal(calls.length,1);assert.deepEqual(calls[0].slice(1),['_blank','noopener,noreferrer']);
 const url=new URL(calls[0][0]);assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/17802324672');assert.equal(url.searchParams.get('text'),await preview.inputValue());assert.equal(await contact.locator('#ct-wa-retry').getAttribute('href'),url.href);
 await contact.locator('#txt').fill('中'.repeat(3000));await contact.locator('#wa').click();assert.equal(await page.evaluate(()=>window.__waHandoffs.length),1);assert.match(await contact.locator('#msg').innerText(),/too long/);assert.equal(await contact.locator('#ct-wa-retry').getAttribute('href'),'https://wa.me/17802324672');assert.ok((await preview.inputValue()).includes('中'.repeat(3000)));
 await contact.locator('#ct-email').fill('invalid-email');assert.ok(!(await contact.locator('#ct-wa-retry').isVisible()));await contact.locator('#wa').click();assert.equal(await page.evaluate(()=>window.__waHandoffs.length),1);await contact.locator('#ct-email').fill(values['ct-email']);
 await contact.locator('#txt').fill('Revised packing requirements');
 assert.match(await preview.inputValue(),/Revised packing requirements/);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));
 await contact.locator('#copy').click();
 await page.waitForFunction(()=>document.querySelector('#msg').textContent.includes('Automatic copy is unavailable'));
 assert.equal(await page.evaluate(()=>document.activeElement.id),'ct-preview');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__copiedEnquiry=value;}}}));
 await contact.locator('#copy').click();
 await page.waitForFunction(()=>document.querySelector('#msg').textContent.includes('Enquiry copied'));
 assert.equal(await page.evaluate(()=>window.__copiedEnquiry),await preview.inputValue());
 await contact.locator('[data-ct-visit]').click();
 assert.equal(await contact.locator('#ct-type').inputValue(),'Farm visit');
 assert.equal(await contact.locator('#ct-company').inputValue(),'Example company');
 assert.match(await preview.inputValue(),/Farm visit/);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'ct-enquiry-title');
 assert.equal(await contact.locator('#lang').count(),0);
 for(const img of await contact.locator('img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());assert.ok(await img.evaluate(el=>el.naturalWidth>0));}
 assert.ok(await contact.evaluate(el=>[...el.querySelectorAll('h1,input,select,textarea,.ct-button,.ct-region')].filter(n=>n.getClientRects().length).every(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;})),'Contact layout exceeds viewport');
 await contact.locator('.ct-footer-cta a[href="#crops"]').click();await routeVisible(page,'crops');
 await page.locator('.sf-footer a[href="#contact"]').first().click();await routeVisible(page,'contact');
 assert.equal(await contact.locator('#ct-company').inputValue(),'Example company');
 assert.equal(await contact.locator('#ct-type').inputValue(),'Farm visit');
}
async function languageChecks(page){
 const trigger=page.locator('#sf-language-trigger'),list=page.locator('#sf-language-list');
 async function choose(lang){await trigger.click();assert.ok(await list.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}),'Language dropdown exceeds viewport');await list.locator('[data-language="'+lang+'"]').click();assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr');assert.equal(await trigger.getAttribute('aria-expanded'),'false');}
 const headings={en:"Let's cultivate a lasting partnership.",'zh-CN':'携手培育长久合作。',fr:'Cultivons un partenariat durable.',es:'Cultivemos una colaboración duradera.',ar:'لنبنِ شراكة دائمة.'};
 const placeholders={en:'Your name','zh-CN':'您的姓名',fr:'Votre nom',es:'Su nombre',ar:'اسمك'};
 const original=await page.evaluate(()=>[...document.querySelectorAll('#p-home h1,#p-about h1,#p-crops h1,#p-faq h1,#p-contact h1')].map(el=>el.textContent));
 await page.locator('#ct-company').fill('Example company');await page.locator('#crop').selectOption('Onions');
 await trigger.focus();await trigger.press('ArrowDown');assert.equal(await trigger.getAttribute('aria-expanded'),'true');await page.keyboard.press('End');assert.equal(await page.evaluate(()=>document.activeElement.dataset.language),'ar');await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.id),'sf-language-trigger');
 for(const lang of ['zh-CN','fr','es','ar','en']){
   await choose(lang);assert.equal(await page.locator('#ct-title').innerText(),headings[lang]);
   assert.deepEqual(await page.locator('#p-about .ab-land-option strong').allTextContents(),await page.locator('#p-crops #acres .acre em').allTextContents());
   assert.deepEqual(await page.locator('#p-about .ab-range-note').allTextContents(),await page.locator('#p-crops .cr-range-note').allTextContents());
   for(const phone of await page.locator('.sf-phone-link').all()){assert.equal(await phone.getAttribute('href'),'tel:+17802324672');assert.equal(await phone.innerText(),'+1 780 232 4672');}
   assert.equal(await page.locator('#nm').getAttribute('placeholder'),placeholders[lang]);
   const current=await page.evaluate(()=>[...document.querySelectorAll('#p-home h1,#p-about h1,#p-crops h1,#p-faq h1,#p-contact h1')].map(el=>el.textContent));
   if(lang==='en')assert.deepEqual(current,original);else assert.ok(current.every((value,i)=>value!==original[i]),'A page heading was not translated');
   const before=await page.evaluate(()=>window.__waHandoffs.length);await page.locator('#wa').click();assert.ok((await page.locator('#ct-preview').inputValue()).includes('Example company'));
   const sent=await page.evaluate(()=>window.__waHandoffs.slice(-1)[0][0]);assert.equal(await page.evaluate(()=>window.__waHandoffs.length),before+1);assert.equal(new URL(sent).searchParams.get('text'),await page.locator('#ct-preview').inputValue());
   if(lang==='fr'){assert.match(await page.locator('#ct-preview').inputValue(),/Entreprise: Example company/);assert.match(await page.locator('#msg').innerText(),/rien n'a été envoyé/i);}
   if(lang==='ar')assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).direction),'rtl');
   assert.equal(await page.locator('#ct-company').inputValue(),'Example company');assert.equal(await page.locator('#crop').inputValue(),'Onions');
   assert.ok(await trigger.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));
   await page.locator('.ct-footer-cta a[href="#faq"]').click();await routeVisible(page,'faq');
   assert.equal(await page.locator('#faqs details').count(),11);
   if(lang==='zh-CN'){await page.locator('#fq-search').fill('黄曲霉毒素');assert.equal(await page.locator('#faqs details:visible').count(),1);await page.locator('#fq-clear').click();}
   if(lang==='fr'){await page.locator('#fq-search').fill('aflatoxines');assert.equal(await page.locator('#faqs details:visible').count(),1);await page.locator('#fq-clear').click();}
   await page.locator('.fq-assistance a[href="#crops"]').click();await routeVisible(page,'crops');
   await page.locator('[data-cr-schedule="2"]').click();assert.equal(await page.locator('#cr-weeks').innerText(),'21');
   if(lang==='zh-CN')assert.equal(await page.locator('#cr-selected').innerText(),'大豆');
   await page.locator('[data-cr-enquire="Onions"]').click();await routeVisible(page,'contact');assert.equal(await page.locator('#crop').inputValue(),'Onions');assert.equal(new URL(await page.locator('#ct-wa-retry').getAttribute('href')).searchParams.get('text'),await page.locator('#ct-preview').inputValue());
 }
 await choose('fr');await page.reload();await routeVisible(page,'contact');assert.equal(await page.locator('html').getAttribute('lang'),'fr');assert.equal(await page.locator('#ct-title').innerText(),headings.fr);
 await choose('en');assert.equal(await page.locator('#ct-title').innerText(),headings.en);
}
try{
  const desktop=await setup({width:1440,height:900});
  await desktop.goto(origin+prefix);
  await routeVisible(desktop,'home');
  assert.equal(await desktop.locator('main > .page').count(),5);
  for(let i=0;i<4;i++){
    await desktop.locator('[data-goto="'+i+'"]').click();
    await desktop.waitForFunction(i=>document.querySelector('.sf-slide.is-active')?.dataset.slide===String(i)&&document.querySelector('.sf-slide.is-active img')?.naturalWidth>0,i);
    const layout=await desktop.locator('.sf-slide.is-active').evaluate(el=>{
      const box=el.getBoundingClientRect(),top=el.querySelector('.sf-eyebrow').getBoundingClientRect(),button=el.querySelector('.sf-primary').getBoundingClientRect();
      return top.top>=box.top-1&&button.bottom<=box.bottom+1;
    });
    assert.ok(layout,'Slide content is clipped: '+i);
  }
  for(const route of ['about','crops','faq','contact','home']){
    await desktop.locator('#nav a[href="#'+route+'"]').click();
    await routeVisible(desktop,route);
  }
  await desktop.locator('#nav a[href="#crops"]').click();
  await routeVisible(desktop,'crops');
  await cropsChecks(desktop);
  await desktop.locator('#nav a[href="#faq"]').click();
  await routeVisible(desktop,'faq');
  await faqChecks(desktop);
  await desktop.locator('#nav a[href="#contact"]').click();
  await routeVisible(desktop,'contact');
  await contactChecks(desktop);
  await languageChecks(desktop);
  await desktop.goto(origin+prefix+'#about');
  await routeVisible(desktop,'about');
  await aboutChecks(desktop);
  await desktop.goto(origin+prefix+'#unknown');
  await routeVisible(desktop,'home');
  await desktop.close();
  const mobile=await setup({width:390,height:844});
  await mobile.goto(origin+prefix+'#home');
  await routeVisible(mobile,'home');
  for(let i=0;i<4;i++){
    await mobile.locator('[data-goto="'+i+'"]').click();
    await mobile.waitForFunction(i=>document.querySelector('.sf-slide.is-active')?.dataset.slide===String(i)&&document.querySelector('.sf-slide.is-active img')?.naturalWidth>0,i);
    const layout=await mobile.locator('.sf-slide.is-active').evaluate(el=>{
      const box=el.getBoundingClientRect(),top=el.querySelector('.sf-eyebrow').getBoundingClientRect(),button=el.querySelector('.sf-primary').getBoundingClientRect();
      return top.top>=box.top-1&&button.bottom<=box.bottom+1;
    });
    assert.ok(layout,'Mobile slide content is clipped: '+i);
  }
  await mobile.locator('.sf-menu-toggle').click();
  await mobile.locator('#nav a[href="#about"]').click();
  await routeVisible(mobile,'about');
  assert.equal(await mobile.locator('.sf-menu-toggle').getAttribute('aria-expanded'),'false');
  await aboutChecks(mobile);
  await mobile.locator('.sf-menu-toggle').click();
  await mobile.locator('#nav a[href="#crops"]').click();
  await routeVisible(mobile,'crops');
  await cropsChecks(mobile);
  await mobile.locator('.sf-menu-toggle').click();
  await mobile.locator('#nav a[href="#faq"]').click();
  await routeVisible(mobile,'faq');
  await faqChecks(mobile);
  await contactChecks(mobile);
  await languageChecks(mobile);
  await mobile.close();
  const motion=await setup({width:1440,height:900},'no-preference');
  await motion.goto(origin+prefix);
  await routeVisible(motion,'home');
  await motion.mouse.move(5,5);
  await motion.waitForFunction(()=>document.querySelector('.sf-slide.is-active')?.dataset.slide==='1',{},{timeout:12000});
  await motion.close();
  assert.deepEqual(errors,[]);
  console.log('PASS: project-subpath browser navigation, slide images and sizing, automatic slideshow, crop data, FAQ, contact state, mobile menu, About Us content, acreage controls and direct routes');
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
