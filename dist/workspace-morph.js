import {animateElement,motionAllowed} from './ui-motion.js';
// Move/crop the viewport, never scale or fade the ECG paper or signal.
const running=new WeakMap();
const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
const collapsed=(box,target)=>{
 const width=Math.min(target.width,box.width),height=Math.min(target.height,box.height);
 return `inset(${(box.height-height)/2}px ${(box.width-width)/2}px round 12px)`;
};

export function prepareWorkspaceMorph(layout,mode){
 const plot=layout?.querySelector('.plot-region'),panel=layout?.querySelector('.record-panel');
 if(!motionAllowed(panel)||!plot)return ()=>{};
 const desktop=matchMedia('(min-width:761px)').matches;
 // Capture visual positions before cancelling an interrupted transition.
 const before=plot.getBoundingClientRect(),panelBefore=!panel.hidden?panel.getBoundingClientRect():null;
 const oldClip=panelBefore?getComputedStyle(panel).clipPath:'none';
 const current=['conduction','theory','description','test'].find(name=>layout.classList.contains('panel-'+name));
 const trigger=layout.querySelector(`[data-record-action="${mode??current}"]`);
 const origin=trigger&&!trigger.hidden?trigger.getBoundingClientRect():panelBefore;
 running.get(layout)?.cancel();
 const animations=[],shells=[];
 const state={cancel(){animations.forEach(animation=>animation.cancel());shells.forEach(shell=>shell.remove());}};
 running.set(layout,state);
 return ()=>{
  const after=plot.getBoundingClientRect(),duration=mode?.42:.3;
  if(desktop)animations.push(animateElement(plot,{
   transform:[`translate(${before.left-after.left}px,${before.top-after.top}px)`,'translate(0px,0px)'],
   width:[before.width+'px',after.width+'px']
  },{duration}));
  if(mode&&!panel.hidden){
   if(desktop&&origin){
    const box=panel.getBoundingClientRect(),from=center(origin),to=center(box);
    animations.push(animateElement(panel,{
     transform:[`translate(${from.x-to.x}px,${from.y-to.y}px)`,'translate(0px,0px)'],
     clipPath:[panelBefore&&oldClip!=='none'?oldClip:collapsed(box,origin),'inset(0px 0px round 12px)']
    },{duration}));
   }else animations.push(animateElement(panel,{transform:['translateY(18px)','translateY(0px)']},{duration:.28}));
  }else if(panelBefore&&trigger){
   // Empty decorative shell: no copied content, focusable nodes or duplicate IDs.
   const shell=document.createElement('div'),area=desktop?layout.getBoundingClientRect():{left:0,top:0};
   shell.className='record-panel-morph-shell'+(desktop?'':' is-mobile');shell.setAttribute('aria-hidden','true');
   Object.assign(shell.style,{left:panelBefore.left-area.left+'px',top:panelBefore.top-area.top+'px',width:panelBefore.width+'px',height:panelBefore.height+'px'});
   layout.append(shell);shells.push(shell);
   const target=trigger.getBoundingClientRect(),from=center(panelBefore),to=center(target);
   const animation=animateElement(shell,desktop?{
    transform:['translate(0px,0px)',`translate(${to.x-from.x}px,${to.y-from.y}px)`],
    clipPath:[oldClip==='none'?'inset(0px 0px round 12px)':oldClip,collapsed(panelBefore,target)]
   }:{transform:['translateY(0px)','translateY(18px)'],opacity:[1,0]},{duration:desktop?.3:.18});
   animation.finished.then(()=>shell.remove());animations.push(animation);
  }
  Promise.all(animations.map(animation=>animation.finished)).then(()=>{
   if(running.get(layout)===state)running.delete(layout);
  });
 };
}
