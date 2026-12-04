/* About Us — interactive estate allocation. */
export function initAbout(){
  const page=document.getElementById('p-about');
  if(!page)return;
  const options=[...page.querySelectorAll('.ab-land-option')];
  const name=page.querySelector('#ab-land-name');
  const description=page.querySelector('#ab-land-description');
  if(!options.length||!name||!description)return;
  for(const option of options){
    option.addEventListener('click',()=>{
      for(const item of options)item.setAttribute('aria-pressed',String(item===option));
      name.textContent=option.dataset.name;
      description.textContent=option.dataset.detail;
    });
  }
}
