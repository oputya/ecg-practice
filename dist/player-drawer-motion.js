import {animateElement,motionAllowed,revealSurface} from './ui-motion.js';

// Animate the actual grid-row height so the paper is refitted continuously by
// the viewer's ResizeObserver, on the very same clock as the opening drawer.
export function createPlayerDrawer(menu,button,{onLayout=()=>{}}={}){
 let requested=!!menu.open,transition=null,generation=0;
 const updateButton=()=>button.setAttribute('aria-expanded',String(requested));
 const finish=()=>{
  generation++;transition?.cancel();transition=null;menu.open=requested;menu.inert=!requested;updateButton();onLayout();
 };
 const set=(open,{immediate=false}={})=>{
  open=!!open;
  if(!immediate&&open===requested&&(transition||menu.open===open))return;
  const desktop=matchMedia('(min-width:761px)').matches;
  const animated=!immediate&&desktop&&motionAllowed(menu);
  const before=animated&&menu.open?menu.getBoundingClientRect().height:0;
  const beforeMargin=animated&&menu.open?getComputedStyle(menu).marginTop:'0px';
  const beforeOpacity=animated&&menu.open?getComputedStyle(menu).opacity:0;
  requested=open;generation++;const current=generation;
  transition?.cancel();transition=null;updateButton();
  if(!animated){
   menu.open=open;menu.inert=!open;onLayout();
   if(open&&!desktop&&!immediate)transition=revealSurface(menu.querySelector('.player-settings'));
   return;
  }
  // Keep closing content visible but inaccessible until the shared row collapses.
  menu.open=true;menu.inert=!open;
  const naturalHeight=menu.getBoundingClientRect().height;
  const savedOverflow=menu.style.overflow;menu.style.overflow='hidden';
  const animation=animateElement(menu,{
   height:[before+'px',(open?naturalHeight:0)+'px'],
   marginTop:[beforeMargin,open?'10px':'0px'],
   opacity:[beforeOpacity,open?1:0]
  },{duration:.55,ease:[.22,.65,.22,1]});
  transition={cancel(){animation.cancel();menu.style.overflow=savedOverflow;}};
  animation.finished.then(()=>{
   if(current!==generation)return;
   menu.style.overflow=savedOverflow;transition=null;menu.open=requested;menu.inert=!requested;onLayout();
  });
 };
 updateButton();
 return {set,finish,get open(){return requested;},dispose(){requested=false;finish();}};
}
