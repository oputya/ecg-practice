import {animateElement,motionAllowed} from './ui-motion.js';

function installAura(nav){
 if(!nav.animate||typeof MutationObserver!=='function')return ()=>{};
 const aura=document.createElement('span');aura.className='filter-aura';aura.setAttribute('aria-hidden','true');
 let animation=null,frame=0,ready=false,disposed=false;
 const sync=()=>{
  frame=0;if(disposed)return;
  if(aura.parentElement!==nav)nav.prepend(aura);
  const selected=[...nav.querySelectorAll('button')].find(button=>button.getAttribute('aria-pressed')==='true');
  if(nav.hidden||!selected||!selected.offsetWidth){if(!aura.hidden)aura.hidden=true;ready=false;return;}
  aura.hidden=false;
  const old=ready?getComputedStyle(aura):null;
  const before=old?{transform:old.transform,width:old.width,height:old.height}:null;
  animation?.cancel();
  const target={transform:`translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`,width:selected.offsetWidth+'px',height:selected.offsetHeight+'px'};
  Object.assign(aura.style,target);nav.classList.add('has-filter-aura');
  if(before&&motionAllowed(aura)&&Object.keys(target).some(key=>before[key]!==getComputedStyle(aura)[key])){
   animation=animateElement(aura,{transform:[before.transform,target.transform],width:[before.width,target.width],height:[before.height,target.height]},{duration:.45,ease:[.22,.65,.22,1]});
  }
  ready=true;
 };
 const schedule=()=>{if(!disposed&&!frame)frame=requestAnimationFrame(sync);};
 const mutations=new MutationObserver(schedule);mutations.observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
 const resize=new ResizeObserver(schedule);resize.observe(nav);
 schedule();document.fonts?.ready.then(schedule);
 return ()=>{disposed=true;cancelAnimationFrame(frame);animation?.cancel();mutations.disconnect();resize.disconnect();aura.remove();nav.classList.remove('has-filter-aura');};
}

export function installPathologyAuras(root){
 const dispose=['.pathology-tabs','.pathology-subgroups','.classification-branches'].map(selector=>root.querySelector(selector)).filter(Boolean).map(installAura);
 return ()=>dispose.forEach(cleanup=>cleanup());
}
