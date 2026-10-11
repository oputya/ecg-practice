import {enhanceControls} from './controls.js';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function openDialog(title,body){const dialog=document.querySelector('#dialog');dialog.innerHTML=`<div class="dialog-head"><h2>${esc(title)}</h2><button class="icon-button" data-close aria-label="Закрыть">×</button></div>${body}`;if(!dialog.open)dialog.showModal();enhanceControls(dialog);dialog.querySelector('[data-close]').onclick=()=>dialog.close();}
