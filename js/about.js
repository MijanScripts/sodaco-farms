import {tr} from './language.js?v=sf101';
/* About Us — interactive estate allocation. */
export function initAbout(){
  const page=document.getElementById('p-about');
  if(!page)return;
  const options=[...page.querySelectorAll('.ab-land-option')];
  const name=page.querySelector('#ab-land-name');
  const description=page.querySelector('#ab-land-description');
  if(!options.length||!name||!description)return;
  function select(option){name.textContent=tr(option.dataset.name);description.textContent=tr(option.dataset.detail);}
  document.addEventListener('sf-language-change',()=>select(options.find(o=>o.getAttribute('aria-pressed')==='true')||options[0]));
  for(const option of options){
    option.addEventListener('click',()=>{
      for(const item of options)item.setAttribute('aria-pressed',String(item===option));
      select(option);
    });
  }
}
