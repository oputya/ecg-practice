import {icon} from './icons.js';
import {revealSurface} from './ui-motion.js';
const widgets=new WeakMap(),documents=new WeakSet();let serial=0;

function closeAll(doc,except){doc.querySelectorAll('.custom-select').forEach(w=>{if(w!==except)w._close?.();});}
export function syncControls(root=document){root.querySelectorAll('select').forEach(s=>widgets.get(s)?.sync());}

// Native form values remain internal; the visible controls are our own buttons and lists.
export function enhanceControls(root=document){
 const doc=root.ownerDocument??document;
 if(!documents.has(doc)){
  documents.add(doc);
  doc.addEventListener('pointerdown',e=>doc.querySelectorAll('.custom-select').forEach(w=>{if(!w.contains(e.target))w._close?.();}));
  doc.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll(doc);});
 }
 root.querySelectorAll('select').forEach(select=>{
  if(widgets.has(select))return;
  const wrap=doc.createElement('div');wrap.className='custom-select';
  const trigger=doc.createElement('button');trigger.type='button';trigger.className='select-trigger';
  trigger.innerHTML=`<span class="select-value"></span>${icon('chevron')}`;
  const menu=doc.createElement('div');menu.className='select-options';menu.id='select-options-'+(++serial);menu.hidden=true;menu.setAttribute('role','listbox');
  const label=select.getAttribute('aria-label')??select.dataset.controlLabel??
   [...doc.querySelectorAll('label')].find(l=>l.getAttribute('for')===select.id)?.textContent??
   [...(select.closest('label')?.childNodes??[])].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()??'Выбор';
  trigger.setAttribute('aria-label',label||'Выбор');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-controls',menu.id);trigger.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',label||'Выбор');
  select.parentNode.insertBefore(wrap,select);wrap.append(select,trigger,menu);
  select.hidden=true;select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  let options=[];
  const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');wrap.classList.remove('select-open');};wrap._close=close;
  const sync=()=>{
   trigger.disabled=select.disabled;
   const option=[...select.querySelectorAll('option')].find(o=>o.value===select.value);
   trigger.querySelector('.select-value').textContent=option?.textContent??'';
   wrap.classList.toggle('is-placeholder',select.value==='');
   options.forEach(b=>b.setAttribute('aria-selected',b._value===select.value));
  };
  const open=()=>{
   closeAll(doc,wrap);menu.innerHTML='';options=[];
   [...select.querySelectorAll('option')].forEach(option=>{
    const group=option.parentElement?.tagName.toLowerCase()==='optgroup'?option.parentElement:null;
    if(group&&option===group.querySelector('option')){const title=doc.createElement('div');title.className='select-group';title.textContent=group.getAttribute('label');menu.append(title);}
    const b=doc.createElement('button');b.type='button';b.className='select-option';b.textContent=option.textContent;b._value=option.value;b.disabled=option.disabled;b.setAttribute('role','option');
    b.classList.toggle('is-placeholder',option.value==='');
    b.onclick=()=>{select.value=b._value;sync();close();trigger.focus();select.dispatchEvent(new Event('change',{bubbles:true}));};
    options.push(b);menu.append(b);
   });
   sync();menu.hidden=false;trigger.setAttribute('aria-expanded','true');wrap.classList.add('select-open');
   const rect=trigger.getBoundingClientRect();wrap.classList.toggle('select-up',rect.bottom+Math.min(menu.scrollHeight,280)>(globalThis.innerHeight??Infinity)&&rect.top>280);
   revealSurface(menu);
  };
  trigger.onclick=()=>{if(menu.hidden){open();(options.find(b=>b._value===select.value)??options[0])?.focus();}else close();};
  let typed='',typedAt=0;
  wrap.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!menu.hidden){close();trigger.focus();e.stopPropagation();return;}
   if(e.key==='Tab'){if(!menu.hidden){close();trigger.focus();}return;}
   const enabled=()=>options.filter(b=>!b.disabled);
   if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();if(menu.hidden)open();const list=enabled(),active=list.indexOf(doc.activeElement),index=active<0?list.findIndex(b=>b._value===select.value):active;
    const next=e.key==='Home'?0:e.key==='End'?list.length-1:Math.max(0,Math.min(list.length-1,index+(e.key==='ArrowDown'?1:-1)));
    list[next]?.focus();
   }else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&e.key!==' '){
    e.preventDefault();if(menu.hidden)open();const now=Date.now();typed=now-typedAt<600?typed+e.key:e.key;typedAt=now;
    enabled().find(b=>b.textContent.toLocaleLowerCase('ru').startsWith(typed.toLocaleLowerCase('ru')))?.focus();
   }
  });
  select.addEventListener('change',sync);widgets.set(select,{sync});sync();
 });
}
