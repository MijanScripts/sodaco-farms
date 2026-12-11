import {tr} from './language.js?v=sf101';
/* Homepage slideshow. Initialize once, after the page fragments are mounted. */
export function initHome(motion){
const carousel=document.getElementById('sf-carousel'),slides=[...carousel.querySelectorAll('.sf-slide')],dots=[...carousel.querySelectorAll('[data-goto]')],pause=carousel.querySelector('#sf-pause'),bar=carousel.querySelector('.sf-progress span'),number=carousel.querySelector('.sf-slide-number');
const duration=6500;let active=0,paused=motion.matches,hover=false,focused=false,visible=false,elapsed=0,lastTime=0,frame=0,touchStart=null;
function loadSlide(i){const img=slides[i].querySelector('img');if(img.dataset.src){img.src=img.dataset.src;delete img.dataset.src;}}
function goSlide(i){active=(i+slides.length)%slides.length;loadSlide(active);slides.forEach((slide,n)=>{const on=n===active;slide.classList.toggle('is-active',on);slide.setAttribute('aria-hidden',String(!on));slide.inert=!on;});dots.forEach((dot,n)=>dot.setAttribute('aria-pressed',String(n===active)));number.textContent=String(active+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');elapsed=0;bar.style.width='0%';}
function updatePause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',tr(paused?'Play slideshow':'Pause slideshow'));pause.setAttribute('aria-pressed',String(paused));}
function running(){return !paused&&!hover&&!focused&&visible&&!document.hidden&&document.getElementById('p-home').classList.contains('on');}
function tick(t){if(!running()){frame=0;lastTime=0;return;}if(lastTime)elapsed+=Math.min(t-lastTime,250);lastTime=t;if(elapsed>=duration)goSlide(active+1);bar.style.width=Math.min(100,elapsed/duration*100)+'%';frame=requestAnimationFrame(tick);}
function sync(){if(running()){if(!frame){lastTime=0;frame=requestAnimationFrame(tick);}}else if(frame){cancelAnimationFrame(frame);frame=0;lastTime=0;}}
dots.forEach(dot=>dot.addEventListener('click',()=>goSlide(Number(dot.dataset.goto))));
carousel.querySelectorAll('[data-dir]').forEach(btn=>btn.addEventListener('click',()=>goSlide(active+Number(btn.dataset.dir))));
pause.addEventListener('click',()=>{paused=!paused;updatePause();sync();});
carousel.addEventListener('mouseenter',()=>{hover=true;sync();});carousel.addEventListener('mouseleave',()=>{hover=false;sync();});
carousel.addEventListener('focusin',()=>{focused=true;sync();});carousel.addEventListener('focusout',e=>{focused=carousel.contains(e.relatedTarget);sync();});
carousel.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();goSlide(active+(e.key==='ArrowRight'?1:-1));}});
carousel.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart=t?[t.clientX,t.clientY]:null;},{passive:true});
carousel.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(t&&touchStart){const dx=t.clientX-touchStart[0],dy=t.clientY-touchStart[1];if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)goSlide(active+(dx<0?1:-1));}touchStart=null;},{passive:true});
carousel.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
document.addEventListener('visibilitychange',sync);
motion.addEventListener('change',e=>{if(e.matches){paused=true;updatePause();document.querySelectorAll('.sf-wait').forEach(el=>el.classList.remove('sf-wait'));}sync();});
if('IntersectionObserver'in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.15}).observe(carousel);}else visible=true;
document.addEventListener('sf-language-change',updatePause);
updatePause();goSlide(0);
return {sync};
}
