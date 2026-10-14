/* Restore before the ECG is painted; storage can be unavailable in private sessions. */
(() => {
 const root=document.documentElement,key='ecg-paper-theme-v1';
 let theme='dark';
 try { if(localStorage.getItem(key)==='light')theme='light'; } catch {}
 root.dataset.ecgTheme=theme;
 document.addEventListener('DOMContentLoaded',()=>{
  const button=document.querySelector('.ecg-theme-toggle');
  if(!button)return;
  function sync(){
   const light=root.dataset.ecgTheme==='light';
   button.setAttribute('aria-pressed',String(light));
   button.setAttribute('aria-label',light?'Тёмный лист ЭКГ':'Белый лист ЭКГ');
   button.title=light?'Тёмный лист ЭКГ':'Белый лист ЭКГ';
  }
  button.addEventListener('click',()=>{
   root.dataset.ecgTheme=root.dataset.ecgTheme==='light'?'dark':'light';
   try { localStorage.setItem(key,root.dataset.ecgTheme); } catch {}
   sync();
  });
  sync();
 });
})();
