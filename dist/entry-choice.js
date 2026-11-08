import {icon} from './icons.js';

// Only the root entry asks for a destination. Shared links keep their destination.
export function installEntryChoice({onEcg=()=>{}}={}){
 if(location.hash && location.hash!=='#/' && location.hash!=='#')return;
 const gate=document.createElement('dialog');
 gate.className='entry-choice';gate.setAttribute('aria-labelledby','entry-choice-title');
 gate.innerHTML=`<div class="entry-choice-content"><h2 id="entry-choice-title" tabindex="-1" autofocus>Что хотите открыть?</h2><div class="entry-choice-options"><button type="button" class="entry-choice-card entry-choice-ecg" data-entry="ecg"><span class="entry-choice-copy"><strong>ЭКГ</strong></span>${icon('activity')}</button><button type="button" class="entry-choice-card entry-choice-tests" data-entry="tests"><span class="entry-choice-copy"><strong>ТЕСТЫ</strong><span>Другие предметы</span></span>${icon('clipboard')}</button></div></div>`;
 document.body.append(gate);document.body.classList.add('entry-choice-open');gate.showModal();
 let leaving=false;
 const finish=()=>{gate.close();gate.remove();document.body.classList.remove('entry-choice-open');if(location.hash===''||location.hash==='#/'||location.hash==='#'){onEcg();document.querySelector('main')?.focus({preventScroll:true});}else document.querySelector('main')?.focus({preventScroll:true});};
 const choose=destination=>{
  if(leaving)return;leaving=true;
  gate.querySelectorAll('button').forEach(button=>button.disabled=true);
  if(destination==='tests')location.hash='/subjects';
  gate.classList.add('entry-choice-leaving');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
  // A timer also completes dismissal when animations are disabled by the browser.
  setTimeout(finish,520);
 };
 gate.querySelectorAll('[data-entry]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.entry)));
 gate.addEventListener('cancel',event=>{event.preventDefault();choose('ecg');});
 // Browser Back/Forward while the choice is visible must not leave a stale overlay.
 window.addEventListener('hashchange',()=>{if(!leaving)choose('route');},{once:true});
}
