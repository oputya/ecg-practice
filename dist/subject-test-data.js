export const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]+$/.test(value);
const text=value=>typeof value==='string'&&value.trim().length>0;
const image=value=>value===undefined||(typeof value==='string'&&/^\.\/assets\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|svg)$/i.test(value)&&!value.includes('..'));
export function validateTest(test){
 const fail=message=>{throw new Error('Некорректный файл теста: '+message);};
 if(!test||test.schemaVersion!==1||!id(test.id)||!text(test.title)||!['pharmacology','pathological-anatomy'].includes(test.subject)||!Array.isArray(test.questions)||!test.questions.length)fail('заголовок или список вопросов');
 const seen=new Set();
 for(const q of test.questions){
  if(!q||!id(q.id)||seen.has(q.id)||!text(q.text)||!['single','multiple','pictures','image'].includes(q.type)||!Array.isArray(q.options)||q.options.length<2||!Array.isArray(q.correct)||!q.correct.length)fail('структура вопроса');
  seen.add(q.id);
  if(typeof q.multiple!=='boolean'||(q.type==='multiple'&&!q.multiple)||(!q.multiple&&q.correct.length!==1)||new Set(q.correct).size!==q.correct.length)fail('режим ответа');
  if(!image(q.image)||(q.image&&!text(q.imageAlt))||(q.type==='image'&&!q.image)||(q.explanation!==undefined&&typeof q.explanation!=='string'))fail('изображение или пояснение');
  const options=new Set();
  for(const o of q.options){if(!o||!id(o.id)||options.has(o.id)||!text(o.label)||!image(o.image)||(o.image&&!text(o.alt))||(q.type==='pictures'&&!o.image))fail('вариант ответа');options.add(o.id);}
  if(q.correct.some(answer=>!options.has(answer)))fail('ключ правильных ответов');
 }
 return test;
}
