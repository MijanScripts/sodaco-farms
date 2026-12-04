/* Existing translation, enquiry and clipboard interactions. */
export function initContact(){
const lang=document.getElementById('lang');
lang.addEventListener('change',()=>{const v=lang.value;if(!v)return;const c=document.querySelector('.goog-te-combo');if(c){c.value=v;c.dispatchEvent(new Event('change'))}else{document.getElementById('msg').textContent=''}});
window.googleTranslateElementInit=()=>{try{new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:'zh-CN,fr,es,ar'},'google_translate_element')}catch(e){}};
const gs=document.createElement('script');gs.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';gs.onerror=()=>{};document.body.appendChild(gs);

const text=()=>{const g=id=>document.getElementById(id).value.trim();return `Hello Sodaco Farms. ${g('nm')?'This is '+g('nm')+'. ':''}We are interested in ${g('crop')}${g('vol')?', about '+g('vol')+' tonnes':''}. ${g('txt')}`.trim()};
const msg=document.getElementById('msg');
document.getElementById('chat').addEventListener('submit',e=>{e.preventDefault();msg.textContent='WhatsApp opens once the company WhatsApp number is added to the site.';});
document.getElementById('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text());msg.textContent='Message copied. Paste it into WeChat.'}catch(e){msg.textContent='Copy was blocked here. Select your message and copy it by hand.'}});
}
