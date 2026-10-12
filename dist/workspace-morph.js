// Move the viewport, never scale the ECG paper or its signal.
const running=new WeakMap();
const timing={duration:460,easing:'cubic-bezier(.22,.72,.18,1)'};
const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
const collapsed=(box,target)=>{
 const width=Math.min(target.width,box.width),height=Math.min(target.height,box.height);
 return `inset(${(box.height-height)/2}px ${(box.width-width)/2}px round 12px)`;
};

export function prepareWorkspaceMorph(layout,mode){
 const plot=layout?.querySelector('.plot-region'),panel=layout?.querySelector('.record-panel');
 if(!plot?.animate||!matchMedia('(min-width:761px)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return ()=>{};
 const before=plot.getBoundingClientRect(),panelBefore=panel&&!panel.hidden?panel.getBoundingClientRect():null;
 const trigger=layout.querySelector(`[data-record-action="${mode??(layout.classList.contains('panel-conduction')?'conduction':layout.classList.contains('panel-theory')?'theory':layout.classList.contains('panel-description')?'description':'test')}"]`);
 const origin=trigger&&!trigger.hidden?trigger.getBoundingClientRect():panelBefore;
 const previous=running.get(layout);previous?.forEach(item=>item.cancel());
 const animations=[];
 running.set(layout,animations);
 return ()=>{
  const after=plot.getBoundingClientRect();
  // Width changes crop/reveal the existing sheet; transform only translates it.
  animations.push(plot.animate([
   {transform:`translate(${before.left-after.left}px,${before.top-after.top}px)`,width:before.width+'px'},
   {transform:'translate(0,0)',width:after.width+'px'}
  ],timing));
  if(mode&&panel&&!panel.hidden&&origin){
   const box=panel.getBoundingClientRect(),from=center(origin),to=center(box);
   animations.push(panel.animate([
    {transform:`translate(${from.x-to.x}px,${from.y-to.y}px)`,clipPath:collapsed(box,origin)},
    {transform:'translate(0,0)',clipPath:'inset(0px 0px round 12px)'}
   ],timing));
  }else if(panelBefore&&trigger){
   // A decorative shell closes into the trigger without duplicating content or IDs.
   const shell=document.createElement('div'),area=layout.getBoundingClientRect();
   shell.className='record-panel-morph-shell';shell.setAttribute('aria-hidden','true');
   Object.assign(shell.style,{left:panelBefore.left-area.left+'px',top:panelBefore.top-area.top+'px',width:panelBefore.width+'px',height:panelBefore.height+'px'});
   layout.append(shell);
   const target=trigger.getBoundingClientRect(),from=center(panelBefore),to=center(target);
   const animation=shell.animate([
    {transform:'translate(0,0)',clipPath:'inset(0px 0px round 12px)'},
    {transform:`translate(${to.x-from.x}px,${to.y-from.y}px)`,clipPath:collapsed(panelBefore,target)}
   ],timing);
   animation.finished.then(()=>shell.remove(),()=>shell.remove());animations.push(animation);
  }
  Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
   if(running.get(layout)===animations)running.delete(layout);
  });
 };
}
