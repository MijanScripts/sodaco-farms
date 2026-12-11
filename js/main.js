import {initHome} from './home.js?v=sf101';
import {initAbout} from './about.js?v=sf101';
import {initCrops} from './crops.js?v=sf101';
import {initFaq} from './faq.js?v=sf101';
import {initContact} from './contact.js?v=sf101';
import {initLanguage,tr} from './language.js?v=sf11';

const routes=['home','about','crops','faq','contact'];
const mount=document.getElementById('page-root');

async function loadPage(route,signal){
  const url=new URL('pages/'+route+'.html',document.baseURI);
  url.searchParams.set('v',route==='contact'?'sf810':(route==='home'||route==='crops'?'sf11':'sf101'));
  const response=await fetch(url,{signal});
  if(!response.ok)throw new Error('Could not load '+route+' ('+response.status+')');
  const template=document.createElement('template');
  template.innerHTML=await response.text();
  const page=template.content.firstElementChild;
  if(template.content.childElementCount!==1||!page?.matches('section.page#p-'+route)||page.querySelector('script')){
    throw new Error('Invalid page fragment: '+route);
  }
  return page;
}

async function start(){
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),15000);
  try{
    const pages=await Promise.all(routes.map(route=>loadPage(route,controller.signal)));
    mount.replaceChildren(...pages);
    initialize();
    mount.removeAttribute('aria-busy');
  }catch(error){
    controller.abort();
    console.error('Sodaco Farms page initialization failed',error);
    mount.removeAttribute('aria-busy');
    const status=document.createElement('div');
    status.className='sf-loading';
    status.setAttribute('role','alert');
    const message=document.createElement('p');
    message.textContent='The website could not load. Please check your connection and try again.';
    const retry=document.createElement('button');
    retry.type='button';
    retry.className='btn';
    retry.textContent='Try again';
    retry.addEventListener('click',()=>location.reload());
    status.append(message,retry);
    mount.replaceChildren(status);
  }finally{
    clearTimeout(deadline);
  }
}

function initialize(){
const restoreLanguage=initLanguage();
const pages=['home','about','crops','faq','contact'];
const menu=document.querySelector('.sf-menu-toggle'),nav=document.getElementById('nav');
function closeMenu(){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',tr('Open navigation'));menu.textContent='☰';}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',tr(open?'Close navigation':'Open navigation'));menu.textContent=open?'×':'☰';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){closeMenu();menu.focus();}});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('sf-language-change',()=>menu.setAttribute('aria-label',tr(nav.classList.contains('is-open')?'Close navigation':'Open navigation')));
const desktop=matchMedia('(min-width:1281px)');desktop.addEventListener('change',closeMenu);

const motion=matchMedia('(prefers-reduced-motion: reduce)');
const {sync}=initHome(motion);
const revealNodes=[...document.querySelectorAll('.sf-reveal')];
function animateCount(el){const target=Number(el.dataset.count);if(motion.matches||!Number.isFinite(target))return;const begin=performance.now();function step(now){const p=Math.min(1,(now-begin)/1000),n=Math.round(target*(1-Math.pow(1-p,3)));el.textContent=n.toLocaleString('en-US');if(p<1&&!motion.matches)requestAnimationFrame(step);else el.textContent=target.toLocaleString('en-US');}requestAnimationFrame(step);}
if('IntersectionObserver'in window&&!motion.matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('sf-wait');entry.target.querySelectorAll('[data-count]').forEach(animateCount);observer.unobserve(entry.target);}}),{threshold:.12});revealNodes.forEach(el=>{el.classList.add('sf-wait');observer.observe(el);});}

const show=()=>{let h=location.hash.slice(1);if(!pages.includes(h))h='home';for(const p of pages)document.getElementById('p-'+p).classList.toggle('on',p===h);for(const a of nav.querySelectorAll('a')){if(a.getAttribute('href')==='#'+h)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}closeMenu();window.scrollTo(0,0);sync();};
window.addEventListener('hashchange',show);show();
const sfHeader=document.querySelector('.sf-header');
let sfScrollPending=false;
function sfScroll(){if(sfScrollPending)return;sfScrollPending=true;requestAnimationFrame(()=>{sfHeader.classList.toggle('sf-scrolled',window.scrollY>120);sfScrollPending=false;});}
window.addEventListener('scroll',sfScroll,{passive:true});sfScroll();


initAbout();
initCrops();
initFaq();
initContact();
restoreLanguage();
}
start();
