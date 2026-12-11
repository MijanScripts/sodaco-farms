/* SF.8 — Local translations, immutable English sources and accessible header control. */
import common from './i18n/common.js?v=sf8';
import home from './i18n/home.js?v=sf8';
import about from './i18n/about.js?v=sf101';
import crops from './i18n/crops.js?v=sf101';
import faq from './i18n/faq.js?v=sf101';
import contact from './i18n/contact.js?v=sf86';
import dynamic from './i18n/dynamic.js?v=sf101';
export const languages=['en','zh-CN','fr','es','ar'];
const catalogue=Object.assign(Object.create(null),common,home,about,crops,faq,contact,dynamic);
const storageKey='sodaco-language';
let locale='en';
export const language=()=>locale;
const normalize=s=>s.replace(/\s+/g,' ').trim();
export function tr(source,vars={}){
  const key=normalize(source),index=languages.indexOf(locale)-1;
  const translated=index<0?source:(catalogue[key]?.[index]??source);
  return translated.replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(vars,k)?String(vars[k]):m);
}
export function initLanguage(){
  const root=document.documentElement,selector=document.getElementById('sf-language'),trigger=document.getElementById('sf-language-trigger'),list=document.getElementById('sf-language-list'),options=[...list.querySelectorAll('[data-language]')],label=document.getElementById('sf-language-code');
  const bindings=[];
  const skip='[data-no-translate],script,style,#ab-land-detail,#acres,#tl,#tlkey,#cr-selected,#cr-calendar-detail,#faqs,#fq-categories,#fq-active-topic,#fq-count,#msg';
  // Capture static source text exactly once before dynamic modules render; do not replace DOM or user-entered values.
  document.querySelectorAll('option').forEach(option=>{if(!option.hasAttribute('value'))option.value=option.value;});
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode,source=node.nodeValue;
    if(node.parentElement?.closest(skip+',textarea,input')||!Object.hasOwn(catalogue,normalize(source)))continue;
    bindings.push(()=>{node.nodeValue=locale==='en'?source:source.replace(/\S[\s\S]*\S|\S/,()=>tr(source.trim()));});
  }
  for(const el of document.querySelectorAll('[alt],[aria-label],[placeholder],[aria-roledescription],[title]')){
    if(el.closest('[data-no-translate]')||el.matches('.sf-menu-toggle,#sf-pause'))continue;
    for(const attr of ['alt','aria-label','placeholder','aria-roledescription','title']){
      const source=el.getAttribute(attr);
      if(source&&Object.hasOwn(catalogue,normalize(source)))bindings.push(()=>el.setAttribute(attr,tr(source)));
    }
  }
  function close(focus=false){list.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();}
  function open(){list.hidden=false;trigger.setAttribute('aria-expanded','true');options.find(o=>o.dataset.language===locale)?.focus();}
  function apply(next){
    if(!languages.includes(next))next='en';
    locale=next;root.lang=locale;root.dir=locale==='ar'?'rtl':'ltr';
    for(const render of bindings)render();
    options.forEach(o=>o.setAttribute('aria-pressed',String(o.dataset.language===locale)));
    label.textContent=({en:'EN','zh-CN':'中文',fr:'FR',es:'ES',ar:'AR'})[locale];
    trigger.setAttribute('aria-label',tr('Select language'));
    list.setAttribute('aria-label',tr('Select language'));
    try{localStorage.setItem(storageKey,locale);}catch{}
    document.dispatchEvent(new Event('sf-language-change'));
  }
  trigger.addEventListener('click',()=>list.hidden?open():close(true));
  trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}});
  options.forEach(o=>o.addEventListener('click',()=>{apply(o.dataset.language);close(true);}));
  selector.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close(true);return;}
    if(list.hidden||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();let i=options.indexOf(document.activeElement);i=e.key==='Home'?0:e.key==='End'?options.length-1:(i+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;options[i].focus();
  });
  selector.addEventListener('focusout',e=>{if(!selector.contains(e.relatedTarget))close();});
  document.addEventListener('click',e=>{if(!selector.contains(e.target))close();});
  window.addEventListener('hashchange',()=>close());
  let saved='en';try{saved=localStorage.getItem(storageKey)||'en';}catch{}
  // Caller applies preference only after existing page modules have registered their listeners.
  return ()=>apply(saved);
}
