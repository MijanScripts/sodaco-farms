import {tr} from './language.js?v=sf101';
import {WHATSAPP_NUMBER,whatsappUrl} from './contact-config.js?v=sf86';
/* SF.8.6 — Local enquiry preparation and user-initiated WhatsApp handoff. */
export function initContact(){
  const page=document.getElementById('p-contact');
  const get=id=>page.querySelector('#'+id);
  const form=get('chat'),msg=get('msg'),prepared=get('ct-prepared'),preview=get('ct-preview');
  const direct=get('ct-wa-direct'),retry=get('ct-wa-retry');
  get('ct-wa-number').textContent='+'+WHATSAPP_NUMBER;
  direct.href=whatsappUrl();direct.hidden=false;
  const fields=[['Name','nm'],['Company','ct-company'],['Email','ct-email'],['Phone / WhatsApp','ct-phone'],['Country','ct-country'],['Enquiry type','ct-type'],['Crop','crop'],['Estimated volume (tonnes)','vol'],['Preferred delivery schedule','ct-schedule'],['Additional requirements','txt']];
  let status='';
  function setStatus(source){status=source;msg.textContent=tr(source);}
  function text(){
    const lines=fields.map(([label,id])=>[tr(label),get(id).tagName==='SELECT'?tr(get(id).value.trim()):get(id).value.trim()]).filter(([,v])=>v).map(([label,v])=>label+': '+v);
    return [tr('Hello Sodaco Farms.'),'',...lines].join('\n');
  }
  function refresh(){preview.value=text();const url=whatsappUrl(preview.value);retry.href=url.length<=8000?url:whatsappUrl();retry.hidden=!form.checkValidity();return url;}
  function prepare(){refresh();prepared.hidden=false;return preview.value;}
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    prepare();const url=whatsappUrl(preview.value);
    // Avoid excessively long navigation URLs; preserve the full text for manual copying.
    if(url.length>8000){setStatus("Your enquiry is too long for a WhatsApp link. Copy the full message below and paste it into the direct WhatsApp chat.");return;}
    setStatus("Your enquiry is ready. If WhatsApp did not open, use the link below. Nothing has been sent automatically.");
    window.open(url,'_blank','noopener,noreferrer');
  });
  get('copy').addEventListener('click',async()=>{
    if(!form.reportValidity())return;
    const value=prepare();
    try{await navigator.clipboard.writeText(value);setStatus('Enquiry copied. Paste it into your preferred communication channel. Nothing has been sent.');}
    catch(e){preview.focus();preview.select();setStatus('Automatic copy is unavailable. Copy the selected enquiry manually. Nothing has been sent.');}
  });
  // Keep a displayed preview synchronized even if a user edits their draft.
  form.addEventListener('input',()=>{if(!prepared.hidden)refresh();setStatus('');});
  for(const button of page.querySelectorAll('[data-ct-jump]')){
    button.addEventListener('click',()=>{
      if(button.hasAttribute('data-ct-visit'))get('ct-type').value='Farm visit';
      if(!prepared.hidden)refresh();
      setStatus('');
      get('ct-enquiry-title').focus({preventScroll:true});
      get('ct-enquiry').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }
  document.addEventListener('sf-language-change',()=>{if(!prepared.hidden)refresh();msg.textContent=tr(status);});
  // Crop links set the existing select directly before routing to Contact.
  window.addEventListener('hashchange',()=>{if(location.hash==='#contact'&&!prepared.hidden){refresh();setStatus('');}});
}
