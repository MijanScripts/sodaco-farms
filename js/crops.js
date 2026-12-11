import {tr} from './language.js?v=sf101';
import {LAND_RANGES,LAND_SCALE} from './land-allocation.js?v=sf101';
/* SF.5 — Production estimates, interactive calendar and crop enquiries. */
export function initCrops(){
 const page=document.getElementById('p-crops');
 const esc=s=>String(s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
 const renderLand=()=>{page.querySelector('#acres').innerHTML=LAND_RANGES.map(([n,min,max,c,r])=>`<div class="acre" data-min="${min??''}" data-max="${max}"><span>${esc(tr(n))}</span><em>${esc(tr(r))}</em><div class="bar" aria-hidden="true"><i style="width:${max/LAND_SCALE*100}%;background:${c}"><b style="width:${(min??0)/max*100}%;background:${c}"></b></i></div>${min===null?'<small class="cr-range-note">'+esc(tr('Negotiable'))+'</small>':''}</div>`).join('');};
 const st={prep:['Contract and preparation','#9aa59f'],nur:['Nursery','#62a89a'],grow:['Cultivation','#2f7d4f'],post:['Harvest, dry or cure','#b98a57'],pick:['Picking and weekly delivery','#c65a40']};
 const tl=[['Chili',[['prep',3],['nur',6],['grow',12],['pick',24]],21],['Maize',[['prep',4],['grow',16],['post',2]],22],['Soybean',[['prep',4],['grow',15],['post',2]],21],['Onions',[['prep',3],['nur',7],['grow',16],['post',3]],29]];
 const max=46,chart=page.querySelector('#tl');
 let selected=0;
 function select(i){
   selected=i;
   const [n,seg,w]=tl[i];
   chart.querySelectorAll('[data-cr-schedule]').forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
   page.querySelector('#cr-selected').textContent=tr(n);
   page.querySelector('#cr-weeks').textContent=w;
   page.querySelector('#cr-months').textContent=Math.round(w/4.33);
   page.querySelector('#cr-calendar-detail').innerHTML=`<h3>${esc(tr('{crop} production stages',{crop:tr(n)}))}</h3><ul>${seg.map(([k,d])=>`<li>${esc(tr(st[k][0]))}: <strong>${esc(tr('{n} weeks',{n:d}))}</strong></li>`).join('')}</ul>`;
 }
 function render(){
   renderLand();
   chart.innerHTML=tl.map(([n,seg,w],i)=>`<button class="row" type="button" data-cr-schedule="${i}" aria-pressed="${i===selected}" aria-controls="cr-calendar-detail" aria-label="${esc(tr('{crop}, first delivery week {week}',{crop:tr(n),week:w}))}"><strong>${esc(tr(n))}</strong><span class="track" aria-hidden="true">${seg.map(([k,d])=>`<i title="${esc(tr('{stage}: {weeks} weeks',{stage:tr(st[k][0]),weeks:d}))}" style="width:${d/max*100}%;background:${st[k][1]}"></i>`).join('')}<span class="cr-marker" style="left:calc(${w/max*100}% - 1px)"></span></span><span class="lab">${esc(tr('First delivery: week {week} · about {months} months',{week:w,months:Math.round(w/4.33)}))}</span></button>`).join('');
   page.querySelector('#tlkey').innerHTML=Object.values(st).map(([n,c])=>`<span style="--k:${c}">${esc(tr(n))}</span>`).join('');
   chart.querySelectorAll('[data-cr-schedule]').forEach((button,i)=>button.addEventListener('click',()=>select(i)));
   select(selected);
 }
 document.addEventListener('sf-language-change',render);
 render();
 for(const button of page.querySelectorAll('[data-cr-jump]')){
   button.addEventListener('click',()=>{
     const target=document.getElementById(button.dataset.crJump);
     if(!target||!page.contains(target))return;
     const heading=target.querySelector('h2[tabindex="-1"]');
     if(heading)heading.focus({preventScroll:true});
     target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   });
 }
 // Preserve all other existing contact form fields.
 for(const link of page.querySelectorAll('[data-cr-enquire]')){
   link.addEventListener('click',event=>{
     if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     const select=document.getElementById('crop'),value=link.dataset.crEnquire;
     if(!select||![...select.options].some(option=>option.value===value))return;
     select.value=value;
   });
 }
}
