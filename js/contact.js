/* SF.7 — Local enquiry preparation, contact placeholders and existing translation. */
export function initContact(){
  const page=document.getElementById('p-contact');
  const get=id=>page.querySelector('#'+id);
  const lang=get('lang'),languageStatus=get('ct-language-status');
  lang.addEventListener('change',()=>{
    const v=lang.value;if(!v)return;
    const c=document.querySelector('.goog-te-combo');
    if(c){c.value=v;c.dispatchEvent(new Event('change'));languageStatus.textContent='Translation requested.';}
    else languageStatus.textContent='Translation is currently unavailable. Service configuration is pending.';
  });
  window.googleTranslateElementInit=()=>{try{new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:'zh-CN,fr,es,ar'},'google_translate_element')}catch(e){}};
  const gs=document.createElement('script');gs.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';gs.onerror=()=>{};document.body.appendChild(gs);
  const form=get('chat'),msg=get('msg'),prepared=get('ct-prepared'),preview=get('ct-preview');
  const fields=[['Name','nm'],['Company','ct-company'],['Email','ct-email'],['Phone / WhatsApp','ct-phone'],['Country','ct-country'],['Enquiry type','ct-type'],['Crop','crop'],['Estimated volume (tonnes)','vol'],['Preferred delivery schedule','ct-schedule'],['Additional requirements','txt']];
  function text(){
    const lines=fields.map(([label,id])=>[label,get(id).value.trim()]).filter(([,v])=>v).map(([label,v])=>label+': '+v);
    return ['Hello Sodaco Farms.','',...lines].join('\n');
  }
  function prepare(){preview.value=text();prepared.hidden=false;return preview.value;}
  form.addEventListener('submit',e=>{
    e.preventDefault();prepare();msg.textContent='WhatsApp opens once the company WhatsApp number is added. Your enquiry is prepared below; nothing has been sent.';
  });
  get('copy').addEventListener('click',async()=>{
    if(!form.reportValidity())return;
    const value=prepare();
    try{await navigator.clipboard.writeText(value);msg.textContent='Enquiry copied. Paste it into your preferred communication channel. Nothing has been sent.';}
    catch(e){preview.focus();preview.select();msg.textContent='Automatic copy is unavailable. Copy the selected enquiry manually. Nothing has been sent.';}
  });
  // Keep a displayed preview synchronized even if a user edits their draft.
  form.addEventListener('input',()=>{if(!prepared.hidden)preview.value=text();msg.textContent='';});
  for(const button of page.querySelectorAll('[data-ct-jump]')){
    button.addEventListener('click',()=>{
      if(button.hasAttribute('data-ct-visit'))get('ct-type').value='Farm visit';
      if(!prepared.hidden)preview.value=text();
      msg.textContent='';
      get('ct-enquiry-title').focus({preventScroll:true});
      get('ct-enquiry').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }
  // Crop links set the existing select directly before routing to Contact.
  window.addEventListener('hashchange',()=>{if(location.hash==='#contact'&&!prepared.hidden)preview.value=text();});
}
