/* v1.11: visual preferences and layout only. */
(()=>{'use strict';const root=document.documentElement,select=document.getElementById('themeChoice'),media=matchMedia('(prefers-color-scheme: dark)');
function apply(pref,save=false){const resolved=pref==='auto'?(media.matches?'dark':'light'):pref;root.dataset.themePreference=pref;root.dataset.theme=resolved;select.value=pref;if(save)try{localStorage.setItem('f1-records-lab-theme',pref)}catch{}}
apply(root.dataset.themePreference||'auto');select.addEventListener('change',()=>apply(select.value,true));media.addEventListener('change',()=>{if(select.value==='auto')apply('auto')});
// Shared layout: move existing controls, preserving all listeners and values.
const groupTitles=[F1_T("01 / Zakres danych"),F1_T("02 / Sposób porównania"),F1_T("03 / Widok rankingu")];
function groupFilters(grid,groups,wrapper){
 if(!grid||grid.classList.contains('design-filter-grid'))return;
 grid.classList.add('design-filter-grid');
 groups.forEach((ids,i)=>{
  const g=document.createElement('div');g.className='design-filter-group';
  const t=document.createElement('div');t.className='design-group-title';
  const [number,name]=groupTitles[i].split(' / ');
  const marker=document.createElement('span');marker.className='design-group-number';marker.textContent=number;
  const caption=document.createElement('span');caption.textContent=name;t.append(marker,caption);g.append(t);
  for(const id of ids){const wrap=document.getElementById(id)?.closest(wrapper);if(wrap&&grid.contains(wrap))g.append(wrap)}
  grid.append(g);
 });
 // Future controls cannot silently disappear if a new field is added.
 for(const field of Array.from(grid.children).filter(e=>e.matches(wrapper)))grid.lastElementChild.append(field);
}
const grid=document.querySelector('#baseFilters .filters');
groupFilters(grid,[['era','from','to','scope'],['metric','method','ref','min'],['search','sort','limit']],'.field-wrap');
function groupExtra(target){
 groupFilters(target,[['x-era','x-from','x-to','x-country','x-track'],['x-metric','x-method','x-ref','x-participation','x-min','x-minTracks'],['x-view','x-driverA','x-driverB','x-search','x-sort','x-limit']],'.extra-field');
}
// v1.11.3: compact settings, independent from statistical state.
const base=document.getElementById('baseFilters'),extra=document.getElementById('extraPanel');
const prefKey='f1-compact-v1';let compact={};try{compact=JSON.parse(localStorage.getItem(prefKey)||'{}')||{}}catch{};
const val=id=>document.getElementById(id)?.value||'';
const option=id=>{const e=document.getElementById(id);return e?.selectedOptions?.[0]?.textContent||e?.value||''};
const visible=id=>{const e=document.getElementById(id);return e&&!e.closest('[hidden]')};
const extraMode=()=>document.getElementById('champTab').getAttribute('aria-pressed')==='true'?'champ':'track';
function summary(panel){const b=panel===base,pre=b?'':'x-',id=x=>pre+x,parts=[`${val(id('from'))}–${val(id('to'))}`];
 const compare=b&&document.getElementById('compareTab').getAttribute('aria-pressed')==='true';
 if(compare){parts.push(option('driverA')+' / '+option('driverB'))}else{if(!b&&extraMode()==='track'){parts.push(option('x-view'));if(val('x-country')!=='all')parts.push(option('x-country'));parts.push(option('x-track'));if(visible('x-driverA'))parts.push(option('x-driverA'));if(visible('x-driverB'))parts.push(option('x-driverB'))}parts.push(option(id('metric')));if(b)parts.push(option('scope'))}
 const method=option(id('method'));if(method)parts.push(method);
 if(b){if(val('method')==='season')parts.push(`${val('ref')}${F1_T(" GP / sezon")}`);if(val('method')==='equiv')parts.push(document.getElementById('baselineValue').textContent);if(val('method')==='first')parts.push(`${val('firstN')}${F1_T(" startów")}`)}else if(visible('x-ref'))parts.push(`${val('x-ref')} ${extraMode()==='champ'?F1_T("sezonów"):F1_T("startów")}`);
 if(!compare){parts.push(`Min. ${!b&&extraMode()==='champ'?F1_T("sezonów"):F1_T("startów")}: ${val(id('min'))}`);if(!b&&visible('x-participation'))parts.push(option('x-participation'));if(!b&&visible('x-minTracks'))parts.push(`${F1_T("Min. torów: ")}${val('x-minTracks')}`);if(val(id('search')).trim())parts.push(F1_T("Szukaj: ")+val(id('search')).trim());parts.push(option(id('sort')))}
 const line=panel.querySelector('.compact-filter-summary');const text=parts.filter(Boolean).join(' · ');if(line&&line.textContent!==text)line.textContent=text;
}
function mount(panel){const b=panel===base,mode=b?'base':extraMode(),head=panel.querySelector(':scope > .heading');if(!head||head.querySelector('.compact-toggle'))return;
 const target=b?grid:panel.querySelector('.extra-filters');if(!target)return;if(!b)groupExtra(target);const button=document.createElement('button');button.type='button';button.className='compact-toggle';target.id=target.id|| (b?'base-filter-grid':'extra-filter-grid');button.setAttribute('aria-controls',target.id);
 const line=document.createElement('p');line.className='compact-filter-summary';line.setAttribute('aria-live','polite');head.after(line);
 let actions=head.querySelector('.heading-actions');if(!actions){actions=document.createElement('div');actions.className='heading-actions';const help=head.querySelector('button');if(help)actions.append(help);head.append(actions)}actions.prepend(button);
 function apply(){const closed=!!compact[mode];panel.classList.toggle('filters-collapsed',closed);button.setAttribute('aria-expanded',String(!closed));button.textContent=closed?F1_T("Rozwiń filtry ▾"):F1_T("Zwiń filtry ▴");summary(panel)}
 button.addEventListener('click',()=>{compact[mode]=!compact[mode];try{localStorage.setItem(prefKey,JSON.stringify(compact))}catch{}apply()});apply();
}
mount(base);if(!extra.hidden)mount(extra);new MutationObserver(()=>{summary(base)}).observe(document.getElementById('compactHelp'),{childList:true,characterData:true,subtree:true});
// Extra tabs rebuild their filter controls; attach only once per new heading.
new MutationObserver(()=>{if(!extra.hidden)mount(extra)}).observe(extra,{childList:true});
new MutationObserver(()=>{if(!extra.hidden)summary(extra)}).observe(extra,{childList:true,subtree:true,characterData:true});
// Avoid rewriting summaries when unchanged, and refresh after synchronous filter handlers.
for(const type of ['input','change','click'])document.addEventListener(type,()=>{queueMicrotask(()=>{if(!base.hidden)summary(base);if(!extra.hidden){mount(extra);summary(extra)}})});
})();
