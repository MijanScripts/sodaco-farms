/* SF.5 — Production estimates, interactive calendar and crop enquiries. */
export function initCrops(){
 const page=document.getElementById('p-crops');
 const land=[['Chili, fresh and dried (export)',2000,'#c62a1f'],['Maize and soybean rotation',1750,'#d9a329'],['Onions',1000,'#8e3b8f'],['Infrastructure',250,'#7c8a82']];
 const total=5000;
 page.querySelector('#acres').innerHTML=land.map(([n,a,c])=>`<div class="acre"><span>${n}</span><em>${a.toLocaleString('en-US')} ac · ${a/total*100}%</em><div class="bar" aria-hidden="true"><i style="width:${a/total*100}%;background:${c}"></i></div></div>`).join('');
 const st={prep:['Contract and preparation','#9aa59f'],nur:['Nursery','#62a89a'],grow:['Cultivation','#2f7d4f'],post:['Harvest, dry or cure','#b98a57'],pick:['Picking and weekly delivery','#c65a40']};
 const tl=[['Chili',[['prep',3],['nur',6],['grow',12],['pick',24]],21],['Maize',[['prep',4],['grow',16],['post',2]],22],['Soybean',[['prep',4],['grow',15],['post',2]],21],['Onions',[['prep',3],['nur',7],['grow',16],['post',3]],29]];
 const max=46,chart=page.querySelector('#tl');
 chart.innerHTML=tl.map(([n,seg,w],i)=>`<button class="row" type="button" data-cr-schedule="${i}" aria-pressed="${i===0}" aria-controls="cr-calendar-detail" aria-label="${n}, first delivery week ${w}"><strong>${n}</strong><span class="track" aria-hidden="true">${seg.map(([k,d])=>`<i title="${st[k][0]}: ${d} weeks" style="width:${d/max*100}%;background:${st[k][1]}"></i>`).join('')}<span class="cr-marker" style="left:calc(${w/max*100}% - 1px)"></span></span><span class="lab">First delivery: week ${w} · about ${Math.round(w/4.33)} months</span></button>`).join('');
 page.querySelector('#tlkey').innerHTML=Object.values(st).map(([n,c])=>`<span style="--k:${c}">${n}</span>`).join('');
 const buttons=[...chart.querySelectorAll('[data-cr-schedule]')];
 function select(i){
   const [n,seg,w]=tl[i];
   buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
   page.querySelector('#cr-selected').textContent=n;
   page.querySelector('#cr-weeks').textContent=w;
   page.querySelector('#cr-months').textContent=Math.round(w/4.33);
   page.querySelector('#cr-calendar-detail').innerHTML=`<h3>${n} production stages</h3><ul>${seg.map(([k,d])=>`<li>${st[k][0]}: <strong>${d} weeks</strong></li>`).join('')}</ul>`;
 }
 buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
 select(0);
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
