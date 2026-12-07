import {tr,language} from './language.js?v=sf86';
/* SF.6 — Buyer information centre: local filtering and native accordions. */
export function initFaq(){
  const page=document.getElementById('p-faq');
  const groups=[
    ['contracts','Contracts & partnerships',[
      ['How does your offtake model work?','You tell us the crop, volume, grade and delivery schedule you need. We send a proposal, you can arrange a farm visit, and the parties agree an offtake contract. We then plan cultivation against your volume, report progress during the season and deliver to the agreed grade.'],
      ['Can we visit the farm?','Contact us to arrange a visit to Fonnor, Grand Cape Mount County, Liberia.']
    ]],
    ['production','Production & supply',[
      ['How long from signing to first delivery?','Indicative lead times are about 5 months for maize, soybean and chili, and about 7 months for onions. Onion production is planned around the November to January transplanting window. Later contracts may be supplied from available stored onions or scheduled for the next dry-season planting, subject to agreement.'],
      ['Which crops do you grow?','Chili (fresh and dried) on 2,000 acres, maize and soybean in rotation on a shared 1,750-acre block, and onions on 1,000 acres. Other crops can be considered on a case-by-case basis.'],
      ['Can you supply all year round?','Irrigation supports dry-season cultivation, staggered chili planting and storage of grain and onions help align delivery with buyer schedules rather than only the harvest. Supply depends on crop availability, seasonal conditions and contract terms.']
    ]],
    ['pricing','Pricing & finance',[
      ['How is price agreed?','Commercial options include a fixed price per season, a floor price plus a share of any market rise, or cost-plus with an agreed margin. Prices are agreed with each buyer before planting.'],
      ['Can we pre-finance a crop?','A buyer advance at signing, repaid in produce, may qualify for better pricing or priority volume under agreed commercial terms.']
    ]],
    ['quality','Quality & exports',[
      ['How do you ensure quality?','Lots are graded and tested against contract specifications, including aflatoxin testing for maize, with lot codes linking produce to its field. Field and storage inspections and testing on delivery can be arranged under the contract.'],
      ['Do you export chili to China?','Dried chili is our main planned export crop. China-bound shipments depend on applicable market access, facility registration with China Customs (GACC) where required, and phytosanitary and origin documentation as applicable. Fresh chili exports require confirmation of plant-quarantine access. Applicable tariffs and requirements must be confirmed before contracting.']
    ]],
    ['delivery','Delivery & logistics',[
      ['Where do you deliver?','Delivery arrangements may include the farm gate in Fonnor, Monrovia, the Freeport of Monrovia for export, or the Sierra Leone border, according to the contract.'],
      ['What if a harvest falls short?','We notify buyers early and work through the agreed contract provisions, which may include delivery from stock, later delivery or refunding an advance on missing volume.']
    ]]
  ];
  const total=groups.reduce((n,g)=>n+g[2].length,0);
  const categoryList=page.querySelector('#fq-categories'),results=page.querySelector('#faqs'),search=page.querySelector('#fq-search'),clear=page.querySelector('#fq-clear');
  const make=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};
  const categories=[['all','All questions',total],...groups.map(([id,label,items])=>[id,label,items.length])];
  let active='all';
  const controls=categories.map(([id,label,count])=>{
    const button=make('button');button.type='button';button.dataset.fqCategory=id;button.setAttribute('aria-pressed',String(id==='all'));button.setAttribute('aria-controls','faqs');button.append(make('span',label),make('small',String(count)));categoryList.append(button);return button;
  });
  const records=[];
  const sections=groups.map(([id,label,items])=>{
    const section=make('section',undefined,'fq-group');section.dataset.fqGroup=id;const heading=make('h3',label,'fq-group-heading');heading.id='fq-heading-'+id;section.setAttribute('aria-labelledby',heading.id);section.append(heading);
    items.forEach(([q,a])=>{
      const details=make('details');details.setAttribute('name','sf-faq-accordion');const summary=make('summary');const icon=make('span',undefined,'fq-indicator');icon.setAttribute('aria-hidden','true');summary.append(make('span',q),icon);const answer=make('p',a,'fq-answer');details.append(summary,answer);section.append(details);records.push({id,details,label,q,a,summary:summary.firstElementChild,answer});
    });
    results.append(section);return {id,section,label,heading};
  });
  records[0].details.open=true;
  function update(){
    const tokens=search.value.trim().toLocaleLowerCase(language()).split(/\s+/).filter(Boolean);
    const counts=new Map();let count=0;
    for(const record of records){
      const visible=(active==='all'||active===record.id)&&tokens.every(term=>(tr(record.label)+' '+tr(record.q)+' '+tr(record.a)+' '+record.label+' '+record.q+' '+record.a).toLocaleLowerCase(language()).includes(term));
      record.details.hidden=!visible;
      if(!visible)record.details.open=false;
      else{count++;counts.set(record.id,(counts.get(record.id)||0)+1);}
    }
    sections.forEach(({id,section})=>{section.hidden=!counts.get(id);});
    controls.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.fqCategory===active)));
    page.querySelector('#fq-active-topic').textContent=tr(categories.find(c=>c[0]===active)[1]);
    page.querySelector('#fq-count').textContent=count===1?tr('1 question'):tr('{n} questions',{n:count});
    page.querySelector('#fq-empty').hidden=count!==0;
    clear.hidden=search.value.length===0;
  }
  controls.forEach(button=>button.addEventListener('click',()=>{active=button.dataset.fqCategory;update();}));
  search.addEventListener('input',update);
  search.addEventListener('keydown',event=>{if(event.key==='Escape'&&search.value){event.preventDefault();search.value='';update();}});
  clear.addEventListener('click',()=>{search.value='';update();search.focus();});
  page.querySelector('#fq-reset').addEventListener('click',()=>{active='all';search.value='';update();search.focus();});
  document.addEventListener('sf-language-change',()=>{
    controls.forEach((button,i)=>button.firstElementChild.textContent=tr(categories[i][1]));
    sections.forEach(({heading,label})=>heading.textContent=tr(label));
    records.forEach(record=>{record.summary.textContent=tr(record.q);record.answer.textContent=tr(record.a);});
    update();
  });
  update();
}
