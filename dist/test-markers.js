export function questionMarks(key, ids){
 const available=new Set(ids);
 const marked=new Set();
 try {
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved))saved.filter(id=>available.has(id)).forEach(id=>marked.add(id));
 } catch {}
 return marked;
}

export function questionStar(key, marked, id){
 const button=document.createElement('button');
 button.type='button';
 button.className='st-question-star';
 button.setAttribute('aria-label','Отметить вопрос');
 button.title='Отметить вопрос';
 const update=()=>{
  const active=marked.has(id);
  button.textContent=active?'★':'☆';
  button.setAttribute('aria-pressed',String(active));
 };
 button.onclick=()=>{
  if(marked.has(id))marked.delete(id);else marked.add(id);
  update();
  try {localStorage.setItem(key,JSON.stringify([...marked]));} catch {}
 };
 update();
 return button;
}

export function addMarkedPractice(container, marked, start){
 if(!marked.size)return;
 const button=document.createElement('button');
 button.type='button';
 button.className='st-resume-test st-practice-marked';
 button.textContent='Прорешать отмеченные · '+marked.size;
 button.onclick=start;
 container.append(button);
}
