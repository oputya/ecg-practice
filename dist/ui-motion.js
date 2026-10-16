// Motion 14 is served locally; the interface still works if animation is unavailable.
const active=new Map();
const ease=[.16,1,.3,1];
export const panelTransition={duration:.55,ease:[.22,.65,.22,1]};
export const motionAllowed=element=>!!element?.animate&&typeof globalThis.Motion?.animateMini==='function'&&!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;

export function animateElement(element,keyframes,{duration=.24,...options}={}){
 active.get(element)?.cancel();
 if(!motionAllowed(element))return {finished:Promise.resolve(),cancel(){}};
 const saved=Object.fromEntries(Object.keys(keyframes).map(key=>[key,element.style[key]??'']));
 const animation=globalThis.Motion.animateMini(element,keyframes,{duration,ease,...options});
 let settled=false,resolveFinished;
 const finished=new Promise(resolve=>resolveFinished=resolve);
 const cleanup=()=>{if(settled)return;settled=true;animation.cancel();for(const [key,value] of Object.entries(saved))element.style[key]=value;if(active.get(element)===handle)active.delete(element);resolveFinished();};
 Promise.resolve(animation.finished).then(cleanup,cleanup);
 const handle={finished,cancel:cleanup};active.set(element,handle);return handle;
}

export function revealSurface(element){
 return animateElement(element,{opacity:[.65,1],transform:['translateY(8px)','translateY(0px)']});
}

// Capture before replacing a filtered list; rapid changes cancel the old motion.
export function prepareListMotion(element){
 if(!motionAllowed(element))return ()=>{};
 const before=element.getBoundingClientRect().height;
 active.get(element)?.cancel();
 return ()=>{
  const after=element.getBoundingClientRect().height;
  return animateElement(element,{height:[before+'px',after+'px'],opacity:[.35,1],transform:['translateY(8px)','translateY(0px)']},{duration:.36,ease:[.22,.65,.22,1]});
 };
}

// Capture the current visual position before toggling CSS. Rapid reversals start here.
export function prepareSidebarMotion(sidebar){
 if(!motionAllowed(sidebar))return ()=>{};
 const before=getComputedStyle(sidebar).transform;
 active.get(sidebar)?.cancel();
 return ()=>animateElement(sidebar,{transform:[before,getComputedStyle(sidebar).transform]},{duration:.34});
}

export function installMotion(doc=document){
 if(typeof globalThis.Motion?.animateMini!=='function'||!doc.documentElement)return;
 doc.documentElement.classList.add('motion-enabled');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 reduced.addEventListener('change',()=>{if(reduced.matches)for(const animation of [...active.values()])animation.cancel();});
 // Native toggle events also cover keyboard activation and programmatic opening.
 doc.addEventListener('toggle',event=>{
  const target=event.target;
  if(!target.open)return;
  if(target.matches?.('.viewer-settings')&&!target.matches('.player-options'))revealSurface(target.querySelector('.settings-panel'));
  else if(target.matches?.('.lead-picker'))revealSurface(target.querySelector('.lead-picker-panel'));
 },true);
}
