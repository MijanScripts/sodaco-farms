/* Public, company-supplied WhatsApp destination. International digits, no + or spaces. */
export const WHATSAPP_NUMBER='17802324672';
export function whatsappUrl(message=''){
  if(!/^[1-9]\d{7,14}$/.test(WHATSAPP_NUMBER))throw new Error('Invalid WhatsApp number');
  const url=new URL('https://wa.me/'+WHATSAPP_NUMBER);
  if(message)url.searchParams.set('text',message);
  return url.href;
}
