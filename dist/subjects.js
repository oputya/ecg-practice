import {icon} from './icons.js';
export const subjects=[['pharmacology','ФАРМАКОЛОГИЯ'],['pathological-anatomy','ПАТОЛОГИЧЕСКАЯ АНАТОМИЯ']];
export function subjectsPage(selected=''){
 return `<section class="subjects-page"><div class="page-heading"><h1>ДРУГИЕ ПРЕДМЕТЫ</h1></div><div class="subject-cards">${subjects.map(([id,title])=>`<article class="subject-card ${selected===id?'is-open':''}" data-subject-card="${id}"><button type="button" class="subject-banner" id="subject-${id}" aria-expanded="${selected===id}" aria-controls="subject-content-${id}"><span class="subject-title">${title}</span><span class="subject-art subject-art-${id}" aria-hidden="true"><img src="./assets/subject-${id}.webp" alt="" loading="eager" decoding="async"></span><span class="subject-indicator" aria-hidden="true">${icon('plus')}</span></button><section id="subject-content-${id}" class="subject-content" data-subject="${id}" aria-labelledby="subject-${id}" ${selected===id?'':'hidden'}><h2>Тесты</h2><p>Тесты скоро появятся.</p></section></article>`).join('')}</div></section>`;
}
export function mountSubjects(host){
 const cards=[...host.querySelectorAll('.subject-card')],animations=new Map();
 function setOpen(card,open){
  const body=card.querySelector('.subject-content'),button=card.querySelector('.subject-banner');
  const before=card.getBoundingClientRect().height;animations.get(card)?.cancel();animations.delete(card);
  card.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));body.hidden=!open;
  if(typeof card.animate!=='function'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const after=card.getBoundingClientRect().height;
  if(!open)body.hidden=false;
  const animation=card.animate([{height:before+'px'},{height:after+'px'}],{duration:750,easing:'cubic-bezier(.22,1,.36,1)'});
  animations.set(card,animation);
  animation.finished.then(()=>{if(animations.get(card)!==animation)return;body.hidden=!open;animations.delete(card);},()=>{});
 }
 cards.forEach(card=>card.querySelector('.subject-banner').onclick=()=>{
  const opening=card.querySelector('.subject-banner').getAttribute('aria-expanded')!=='true';
  cards.forEach(other=>{const open=other===card&&opening;if(other.querySelector('.subject-banner').getAttribute('aria-expanded')!==String(open))setOpen(other,open);});
  window.history?.replaceState(null,'','#/subjects'+(opening?'?subject='+card.dataset.subjectCard:''));
 });
 return ()=>{animations.forEach(animation=>animation.cancel());animations.clear();cards.forEach(card=>card.querySelector('.subject-banner').onclick=null);};
}
