import {animateElement,motionAllowed,panelTransition} from './ui-motion.js';

// Real grid tracks make room on the same clock as the lower player drawer.
// The ECG scale stays stable; only the viewport is cropped on desktop.
const running=new WeakMap();
export function prepareWorkspaceMorph(layout,mode){
 const panel=layout?.querySelector('.record-panel');
 if(!motionAllowed(panel))return ()=>{};
 const desktop=matchMedia('(min-width:761px)').matches;
 const columns=getComputedStyle(layout).gridTemplateColumns;
 const before=panel.hidden?null:panel.getBoundingClientRect();
 const column=getComputedStyle(panel).gridColumn;
 // Capture the visible geometry before cancelling an interrupted transition.
 running.get(layout)?.cancel();
 return ()=>{
  const targetColumns=getComputedStyle(layout).gridTemplateColumns,closing=!mode;
  if(closing&&!before)return;
  const box=closing?before:panel.getBoundingClientRect(),saved={},children=[];
  const own=(name,value)=>{saved[name]=panel.style[name]??'';panel.style[name]=value;};
  if(closing){
   panel.hidden=false;panel.inert=true;
   if(desktop)own('gridColumn',column);
   else for(const [name,value] of Object.entries({position:'fixed',left:box.left+'px',top:box.top+'px',right:'auto',bottom:'auto',width:box.width+'px',height:box.height+'px',margin:'0px'}))own(name,value);
  }
  const style=getComputedStyle(panel);
  const innerWidth=Math.max(0,box.width-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-parseFloat(style.borderLeftWidth)-parseFloat(style.borderRightWidth));
  // Keep text at its destination width rather than rewrapping every frame.
  for(const child of panel.children){children.push([child,child.style.width??'']);child.style.width=innerWidth+'px';}
  own('overflow','hidden');
  const animations=[];let finished=false;
  const cleanup=()=>{
   if(finished)return;finished=true;
   for(const [name,value] of Object.entries(saved))panel.style[name]=value;
   for(const [child,width] of children)child.style.width=width;
   panel.hidden=closing;panel.inert=false;
   if(running.get(layout)===state)running.delete(layout);
  };
  const state={cancel(){animations.forEach(animation=>animation.cancel());cleanup();}};
  running.set(layout,state);
  if(desktop)animations.push(animateElement(layout,{gridTemplateColumns:[columns,targetColumns]},panelTransition));
  animations.push(animateElement(panel,desktop?{opacity:closing?[1,0]:[.45,1]}:{
   clipPath:closing?['inset(0px 0px 0% 0px round 12px)','inset(0px 0px 100% 0px round 12px)']:['inset(0px 0px 100% 0px round 12px)','inset(0px 0px 0% 0px round 12px)'],
   opacity:closing?[1,0]:[.45,1]
  },panelTransition));
  if(closing)layout.querySelectorAll('[data-record-action]').forEach(button=>animations.push(animateElement(button,{opacity:[0,1]},panelTransition)));
  Promise.all(animations.map(animation=>animation.finished)).then(cleanup);
 };
}
