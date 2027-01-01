async function fold(dialog,line,slot){
 const box=slot.getBoundingClientRect(),R=box.width*105/240
 const wire=document.createElementNS('http://www.w3.org/2000/svg','svg')
 wire.style.cssText='position:fixed;inset:0;pointer-events:none;width:100%;height:100%;z-index:6;overflow:visible'
 wire.innerHTML='<g fill="none" stroke-linecap="round"><path stroke="#87f3de" style="filter:blur(9px)" opacity=".42"/><path stroke="#a5e8dc"/><path stroke="white" pathLength="100" stroke-dasharray="7 110"/></g><circle fill="#e1fff7"/><circle fill="#e1fff7"/>'
 dialog.append(wire)
 const [glow,arc,trace]=wire.querySelectorAll('path'),tips=wire.querySelectorAll('circle')
 const start=performance.now(),mix=(a,b,t)=>a+(b-a)*t
 const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)}
 await new Promise(resolve=>{
 function frame(now){
  if(!dialog.open){wire.remove();resolve();return}
  const t=Math.min(1,(now-start)/910),u=smooth(t/.89),bend=smooth((t-.085)/.81)
  const half=Math.max(.00001,Math.PI*bend),radius=mix(line.width/2,Math.PI*R,u)/half
  const x=mix(line.left+line.width/2,box.left+box.width/2,u)
  const y=mix(line.top+line.height/2,box.top+box.height/2,u)
  const tilt=.11*Math.sin(Math.PI*u),thick=mix(5,box.width/15,bend)
  let d=''
  for(let n=0;n<=120;n++){
   const a=(n/60-1)*half
   const dx=radius*Math.sin(a),dy=radius*(Math.cos(a)-(1+Math.cos(half))/2)
   const lift=Math.max(0,66+radius*(1-Math.cos(half))/2+Math.abs(radius*Math.sin(half)*Math.sin(tilt))-y);const px=x+dx*Math.cos(tilt)-dy*Math.sin(tilt),py=y+lift+dy*Math.cos(tilt)+dx*Math.sin(tilt)
   d+=(n?'L':'M')+px+' '+py
   if(n===0||n===120){
    const tip=tips[n?1:0];tip.setAttribute('cx',px);tip.setAttribute('cy',py);tip.setAttribute('r',thick*.35*(1-smooth((t-.83)/.17)))
   }
  }
  for(const path of [arc,glow,trace])path.setAttribute('d',d)
  arc.setAttribute('stroke-width',thick);glow.setAttribute('stroke-width',thick*1.6)
  trace.setAttribute('stroke-width',thick*.4);trace.setAttribute('stroke-dashoffset',7-107*u)
  wire.style.opacity=1-.78*smooth((t-.69)/.31)
  if(t<1)requestAnimationFrame(frame);else resolve()
 }
 frame(start)
 })
 wire.animate([{opacity:.23},{opacity:0}],260).onfinish=()=>wire.remove()
}
const animate=(el,frames,duration=250,delay=0)=>{
 if(!el?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 return el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'});
};
const reveal=(el,dx,delay)=>animate(el,[{opacity:0,transform:`translate(${dx}px,8px)`},{opacity:1,transform:'none'}],275,delay);

export function testMotion(dialog){
 const $=q=>dialog.querySelector(q);
 const nav=$('.st-question-nav'),grid=nav.querySelector('.st-question-dots');
 let last=-1,active=0,buttons=[],go,page=0,size=0,busy=false,confirmed=false;
 const popup=document.createElement('dialog');
 popup.className='tm-popup';
 dialog.append(popup);
 const trigger=document.createElement('button');
 trigger.type='button';
 trigger.className='tm-map';
 trigger.setAttribute('aria-label','Карта вопросов');
 trigger.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z"/></svg>';
 $('.st-test-navigation').insertBefore(trigger,$('.st-test-back'));
 const pager=document.createElement('div');
 pager.className='tm-pager';
 nav.insertBefore(pager,grid);
 const mobile=()=>matchMedia('(max-width:760px)').matches;
 const limit=()=>mobile()?5*Math.max(1,Math.min(8,Math.floor((innerHeight-254)/51))):4*Math.max(1,Math.min(9,Math.floor((innerHeight-352)/45)));
 function paint(delta=0){
  if(!buttons.length)return;
  const phone=mobile();
  if(phone&&!popup.querySelector('.tm-grid'))return;
  const strip=phone?popup.querySelector('.tm-grid'):grid;
  const controls=phone?popup.querySelector('.tm-pager'):pager;
  size=limit();
  page=delta?Math.max(0,Math.min(page+delta,Math.ceil(buttons.length/size)-1)):Math.floor(active/size);
  const from=page*size,to=Math.min(buttons.length,from+size);
  controls.hidden=buttons.length<=size;
  controls.innerHTML=`<button type="button" aria-label="Предыдущие номера" ${from?'':'disabled'}>←</button><span aria-live="polite">${from+1} – ${to}</span><button type="button" aria-label="Следующие номера" ${to<buttons.length?'':'disabled'}>→</button>`;
  controls.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>paint(j?1:-1));
  strip.innerHTML=buttons.slice(from,to).join('');
  strip.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
   if(popup.open)popup.close();
   if(active!==from+j)go(from+j);
  });
  if(delta)reveal(strip,delta*14,0);
  else if(last!==active)animate(controls.querySelector('span'),[{opacity:0},{opacity:1}]);
 }
 function resize(){
  if(!dialog.open||!buttons.length||busy||dialog.classList.contains('st-is-result'))return;
  if(!mobile()&&popup.open&&popup.querySelector('.tm-grid'))popup.close();
  if(limit()!==size)paint();air();
 }
 window.addEventListener('resize',resize);
 trigger.onclick=()=>{
  popup.innerHTML='<div class="tm-title">Вопросы<button type="button" aria-label="Закрыть карту">×</button></div><div class="tm-pager"></div><div class="tm-grid"></div>';
  popup.querySelector('button').onclick=()=>popup.close();
  paint();popup.showModal();reveal(popup,0,0);
 };
 popup.addEventListener('cancel',e=>e.stopPropagation());
 function confirmEnd(n,done){
  if(!n||confirmed){confirmed=false;return true}
  popup.innerHTML=`<div class="tm-title">Есть пропуски</div><p>Без ответа осталось ${n}. Эти вопросы попадут в разбор ошибок.</p><div class="tm-title"><button type="button">Назад</button><button type="button">Завершить</button></div>`;
  const [back,finish]=popup.querySelectorAll('button');
  back.onclick=()=>popup.close();
  finish.onclick=()=>{popup.close();confirmed=true;done()};
  popup.showModal();return false;
 }
 function reset(){last=-1;buttons=[];confirmed=false}
 function air(){
   const list=$('.st-test-answers'),layout=$('.st-test-layout');
   if(!list||!dialog.classList.contains('st-focus')||list.classList.contains('st-image-answers')||$('.st-question-image'))return;
   list.style.setProperty('--air','0px');
   const gap=layout.clientHeight-$('.st-test-content').offsetHeight-40;
   list.style.setProperty('--air',Math.max(0,Math.min(11,Math.floor(gap/(2.6*list.querySelectorAll('label').length))))+'px');
 }
 function setup(total){
  const count=$('.st-count-row input'),mode=$('.st-feedback-toggle input');
  if(!count||!mode)return;
  $('.st-count-presets').addEventListener('click',e=>{
   if(e.target.closest('button'))animate(count,[{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}]);
  });
  const range=document.createElement('input');
  range.type='range';range.min='1';range.max=String(total);range.className='tm-range';
  range.setAttribute('aria-label','Количество вопросов');
  range.oninput=()=>{count.value=range.value;count.oninput()};
  $('.st-count-row').after(range);
  const modes=document.createElement('div');
  modes.className='tm-modes';
  modes.innerHTML='<strong>Проверка ответов</strong><button type="button"><span>Сразу<small>Разбор после каждого вопроса</small></span><i></i></button><button type="button"><span>В конце<small>Все результаты после теста</small></span><i></i></button>';
  $('.st-feedback-toggle').after(modes);
  modes.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   mode.checked=!i;mode.onchange();
   animate(b.querySelector('i'),[{transform:'scale(.5)'},{transform:'scale(1.22)'},{transform:'none'}]);
  });
  refresh();
  reveal($('.st-test-setup'),0,30);
 }
 function refresh(){
  const range=$('.tm-range');if(!range)return;
  const count=$('.st-count-row input');
  range.value=count.value;
  range.style.setProperty('--pct',(range.max==1?100:(range.value-1)*100/(range.max-1))+'%');
  $('.tm-modes').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String($('.st-feedback-toggle input').checked===!i)));
 }
 function numbers(index,items,move){
  const before=page;
  buttons=items;active=index;go=move;paint();
  if(last>=0&&page!==before&&!mobile())reveal(grid,Math.sign(page-before)*16,0);
 }
 function question(index,checked,total){
  if(total){
   const head=$('.sg-area .st-test-progress');
   if(head)head.insertAdjacentHTML('afterend',`<div class="st-progress-track"><span style="width:${100*(index+1)/total}%"></span></div>`);
  }
  const direction=index<last?-1:1;
  if(index!==last){
   reveal($('.st-question-area h1,.sg-area h1'),direction*25,0);
   dialog.querySelectorAll('.st-answer-option,.sg-field,.st-drug-input,.st-question-image').forEach((el,i)=>reveal(el,direction*30,Math.min(160,25+i*21)));
   animate(grid.querySelector('[aria-current]'),[{transform:'scale(.76)'},{transform:'scale(1.08)'},{transform:'none'}]);
  }else if(checked){
   reveal($('.st-answer-feedback'),0,0);
   dialog.querySelectorAll('.st-answer-option.st-correct').forEach(el=>animate(el,[{boxShadow:'inset 0 0 30px #70e1b450'},{boxShadow:'none'}],550));
   dialog.querySelectorAll('.st-answer-option.st-incorrect').forEach(el=>animate(el,[0,-4,3,-2,0].map(x=>({transform:'translateX('+x+'px)'})),270));
  }
  if(last===-1){
   reveal($('.st-question-nav'),-12,30);
   reveal($('.st-test-navigation'),0,70);
  }
  air();
  last=index;
 }
 dialog.addEventListener('change',e=>{
  const el=e.target.closest('.st-answer-option,.sg-field');
  if(!el)return;
  animate(el,[{transform:'scale(.988)'},{transform:'scale(1.006)'},{transform:'none'}],230);
  if(e.target.checked&&el.matches('.st-answer-option')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const wave=document.createElement('i');
   wave.className='tm-wave';el.append(wave);
   wave.animate([{transform:'translate(50%,-50%) scale(.02)'},{transform:'translate(50%,-50%) scale(1.45)',opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>wave.remove();
  }
  animate(el.querySelector('.st-answer-check'),[{transform:'scale(.45)'},{transform:'scale(1.2)'},{transform:'none'}]);
  if(e.target.checked)animate(el,[{boxShadow:'inset 0 0 0 #92ddcf00'},{boxShadow:'inset 0 0 34px #92ddcf35'},{boxShadow:'none'}],380);
 });
 let start;
 dialog.addEventListener('touchstart',e=>{
  start=mobile()&&!popup.open&&e.touches.length===1&&e.target.closest('.st-question-area')&&!e.target.closest('input,img,.st-question-image')?e.touches[0]:null;
 },{passive:true});
 dialog.addEventListener('touchcancel',()=>start=null);
 dialog.addEventListener('touchend',e=>{
  if(!start||!buttons.length||busy||dialog.classList.contains('st-is-result'))return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;start=null;
  const target=active+(dx<0?1:-1);
  if(Math.abs(dx)>75&&Math.abs(dx)>2*Math.abs(dy)&&target>=0&&target<buttons.length)go(target);
 },{passive:true});
 async function finish(render){
  if(busy)return;
  const bar=$('.rail div')||$('.st-progress-track span');
  if(!bar||!bar.getBoundingClientRect||matchMedia('(prefers-reduced-motion: reduce)').matches){render();return}
  busy=true;
  const area=$('.st-test-scroll'),line=bar.getBoundingClientRect();
  const rail=$('.rail');if(rail)rail.style.visibility='hidden';
  if(line.top<0||line.top>innerHeight)line.y=75;
  if(line.y<0)line.y=65;
  area.inert=true;
  const fade=animate(area,[{opacity:1},{opacity:0}],165);
  const bridge=document.createElement('div');
  bridge.style.cssText=`position:fixed;pointer-events:none;left:${line.x}px;top:${line.y}px;width:${line.width}px;height:5px;border-radius:4px;background:#a5e8dc`;
  dialog.append(bridge);
  const slot=document.createElement('div');
  try{
   if(fade)await fade.finished;bridge.remove();
   area.style.visibility='hidden';
   slot.className='tm-slot';
   dialog.append(slot);
   if(dialog.open)await fold(dialog,line,slot);
  }catch(error){console.warn('Пропуск анимации',error)}
  finally{
   if(rail)rail.style.visibility='';bridge.remove();slot.remove();area.inert=false;area.style.visibility='';busy=false;
   if(dialog.isConnected!==false){
    render();
    const ring=$('subject-ring');
    if(ring&&slot.isConnected===false){
     const box=ring.getBoundingClientRect();
     const dx=innerWidth/2-box.x-box.width/2,dy=innerHeight/2-box.y-box.height/2;
     animate(ring,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],480);
    }
    reveal($('.sr-info'),0,230);
   }
  }
 }
 return {get busy(){return busy},setup,refresh,reset,numbers,question,finish,confirmEnd,resize,dispose(){window.removeEventListener('resize',resize)}};
}
