// Only the login shell is public. The renderer and lab are served behind server auth.
export function installDeveloperAccess(getContext){
 let busy=false,dispose=null,restoreFocus=null,currentView='lab';
 const shell=document.createElement('dialog');shell.className='dev-login';shell.setAttribute('aria-label','Панель разработчика');(document.body??document.querySelector('body')).append(shell);
 async function mount(view){
  const close=()=>{dispose=null;restoreFocus?.focus?.();};
  currentView=view;
  if(view==='constructor'){const {mountHeartConstructor}=await import('./dev-heart/constructor.js');return mountHeartConstructor(getContext(),close);}
  const {mountHeartLab}=await import('./dev-heart/lab.js');return mountHeartLab(getContext(),close);
 }
 async function open(view='lab'){
  if(busy)return;if(dispose){const same=view===currentView;dispose();dispose=null;if(same)return;}if(shell.open){shell.close();return;}
  restoreFocus=document.activeElement;
  // Reuse a still-valid server session when the lab is reopened or reloaded.
  // Private assets continue to be protected by the same server-side gate.
  busy=true;
  try{
   const session=await fetch('/api/dev-session',{cache:'no-store'});
   if(session.ok&&(await session.json()).authenticated){dispose=await mount(view);return;}
  }catch{}finally{busy=false;}
  shell.innerHTML='<form><span class="eyebrow">ECG / DEVELOPER</span><h2>Закрытая лаборатория</h2><p>3D-сердце и проводящая система</p><label>Пароль<input name="password" type="password" autocomplete="current-password" required maxlength="256"></label><p class="dev-login-error" role="alert"></p><div><button type="button" data-cancel>Отмена</button><button type="submit">Войти</button></div></form>';
  shell.showModal();shell.querySelector('input').focus();shell.querySelector('[data-cancel]').onclick=()=>shell.close();
  shell.querySelector('form').onsubmit=async event=>{
   event.preventDefault();if(busy)return;busy=true;const button=shell.querySelector('[type="submit"]');button.disabled=true;button.textContent='Проверка…';
   try{
    const response=await fetch('/api/dev-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:shell.querySelector('input').value})});
    if(!response.ok){const result=await response.json();throw Error(result.error??'Не удалось войти.');}
    dispose=await mount(view);shell.close();
   }catch(error){shell.querySelector('.dev-login-error').textContent=error.message;}finally{busy=false;button.disabled=false;button.textContent='Войти';}
  };
 }
 document.addEventListener('click',event=>{if(event.target instanceof Element&&event.target.closest('[data-developer-mode]')){event.preventDefault();const button=event.target.closest('[data-developer-mode]');open(button.dataset.developerView==='constructor'?'constructor':'lab');}});
 document.addEventListener('keydown',event=>{if(event.ctrlKey&&!event.altKey&&!event.shiftKey&&!event.metaKey&&(event.code==='Digit1'||event.code==='Numpad1'||event.key==='1')){event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)open();}},true);
}

