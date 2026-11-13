// Constructor-only positioning. Keep the shared select component and its
// keyboard/value semantics; fixed menus escape the parameter list's clipping.
export function constructorMenuPlacement(rect,viewport,itemCount=7){
 const margin=12,gap=6,x=viewport.left??0,y=viewport.top??0;
 const width=Math.min(Math.max(rect.width,180),380,Math.max(1,viewport.width-2*margin));
 const left=Math.max(x+margin,Math.min(rect.left,x+viewport.width-margin-width));
 const below=Math.max(0,y+viewport.height-margin-rect.bottom-gap),above=Math.max(0,rect.top-y-margin-gap);
 const desired=Math.min(280,Math.max(52,itemCount*40+12)),up=below<desired&&above>below;
 return {left,width,top:up?'auto':rect.bottom+gap,bottom:up?(viewport.layoutHeight??viewport.height)-rect.top+gap:'auto',maxHeight:Math.max(1,Math.min(280,up?above:below))};
}

export function installConstructorUi(root,{signal}={}){
 const doc=root.ownerDocument,view=doc.defaultView??globalThis;
 const selects=()=>[...root.querySelectorAll('.custom-select')];
 const closeMenus=()=>selects().forEach(wrap=>wrap._close?.());
 const prepare=event=>{
  const wrap=event.target.closest?.('.custom-select');if(!wrap||!root.contains(wrap))return;
  const trigger=wrap.querySelector('.select-trigger'),menu=wrap.querySelector('.select-options');if(!trigger||!menu)return;
  const rect=trigger.getBoundingClientRect(),visible=view.visualViewport;
  const viewport={left:visible?.offsetLeft??0,top:visible?.offsetTop??0,width:visible?.width??view.innerWidth,height:visible?.height??view.innerHeight,layoutHeight:view.innerHeight};
  const placement=constructorMenuPlacement(rect,viewport,wrap.querySelectorAll('option').length);
  menu.classList.add('hc-floating-menu');
  for(const [name,value]of Object.entries(placement))menu.style.setProperty('--hc-menu-'+name.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),value==='auto'?value:value+'px');
 };
 const listen=(target,event,fn,capture=false)=>target?.addEventListener?.(event,fn,{signal,capture});
 // Capture positions the list before the shared control opens/focuses it.
 listen(root,'pointerdown',prepare,true);listen(root,'click',prepare,true);
 listen(root,'keydown',event=>{
  if(event.key==='Escape'){
   const wrap=selects().find(item=>{const menu=item.querySelector('.select-options');return menu&&!menu.hidden;});
   if(wrap){event.preventDefault();event.stopPropagation();wrap._close?.();wrap.querySelector('.select-trigger')?.focus();return;}
   const disclosure=[...root.querySelectorAll('details')].find(item=>item.open);
   if(disclosure){event.preventDefault();event.stopPropagation();disclosure.open=false;disclosure.querySelector('summary')?.focus();return;}
  }
  prepare(event);
 },true);
 // Closing on a container scroll avoids menus remaining detached from inputs.
 // Scrolling inside the open list itself must remain possible.
 listen(root,'scroll',event=>{if(!event.target.closest?.('.select-options'))closeMenus();},true);
 listen(view,'resize',closeMenus);listen(view.visualViewport,'resize',closeMenus);listen(view.visualViewport,'scroll',closeMenus);
 listen(doc,'pointerdown',event=>{
  for(const panel of root.querySelectorAll('details'))if(panel.open&&!panel.contains(event.target))panel.open=false;
 });
}
