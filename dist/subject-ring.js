if (typeof customElements !== "undefined" && !customElements.get("subject-ring")) {
class SubjectRing extends HTMLElement {
  connectedCallback() {
    const parent=this.closest('.tm-folding');
    if(parent)parent.addEventListener('score-ready',()=>{if(this.isConnected)this.start()},{once:true});
    else this.start();
  }
  start(){
    const correct = Number(this.getAttribute('correct'));
    const total = Number(this.getAttribute('total'));
    const goal = total ? Math.round(100 * correct / total) : 0;
    const root = this.shadowRoot || this.attachShadow({mode:'open'});
    this.setAttribute('role','img');
    this.setAttribute('aria-label',goal+'%, верно '+correct+' из '+total);
    root.innerHTML = `<style>
      :host{display:block;width:min(100%,290px,42vh);margin:24px auto 34px;container-type:inline-size}
      section{position:relative;display:grid;place-items:center;aspect-ratio:1;font-variant-numeric:tabular-nums}
      svg{width:100%;overflow:visible;position:absolute;inset:0;transform:rotate(-90deg)}
      circle{fill:none;stroke-width:16;stroke:#8799aa29}
      .arc{stroke:var(--tone);stroke-linecap:round;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--tone) 24%,transparent))}
      div{text-align:center;line-height:1}
      b{display:inline-block;font-size:26cqw;letter-spacing:-.06em;font-weight:600}
      small{font-size:12cqw;margin-left:1cqw;font-weight:500}
      span{display:block;font-size:6cqw;opacity:.72;margin-top:4cqw}
    </style><section><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="105"/>
    <circle class="arc" cx="120" cy="120" r="105" pathLength="100" stroke-dasharray="100"/></svg>
    <div><b></b><small>%</small><span>${correct} из ${total}</span></div></section>`;
    const box=root.querySelector('section'), arc=root.querySelector('.arc'), label=root.querySelector('b');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colors=['#ff646b','#ffca45','#43df9d'];
    const tier=n=>n>=90?2:n>=60?1:0;
    const detail=root.querySelector('span');
    if(!reduced) detail.style.opacity='0';
    const finish=()=>{
      detail.style.opacity='';
      detail.animate([{opacity:0,transform:'translateY(8px)'},{opacity:.72,transform:'none'}],{duration:420,delay:180,fill:'backwards'});
      const level=tier(goal);
      const perfect=goal===100;
      const color=colors[level];
      const motion=(el,frames,duration,delay=0)=>{
        el.animate(frames,{duration,delay,fill:'both',easing:'ease-out'}).onfinish=()=>el.remove();
      };
      const layer=css=>{
        const el=document.createElement('i');
        el.style.cssText='position:absolute;pointer-events:none;'+css;
        box.append(el);
        return el;
      };
      const pop=(el,scales,ms)=>el.animate(scales.map(s=>({transform:'scale('+s+')'})),{duration:ms,easing:'ease-in-out'});
      pop(box,level?[1,.94,1.055,.99,1]:[1,.925,1.015,1],650);
      pop(root.querySelector('div'),[1,.94,level?1.13:1.04,1],620);
      for(let j=0;j<=level;j++){
        const halo=layer('inset:6%;border-radius:50%;border:1.5px solid '+color+';box-shadow:0 0 5cqw '+color+'66,inset 0 0 6cqw '+color+'44');
        motion(halo,[{opacity:0,transform:level?'scale(.85)':'scale(1.24)'},{opacity:.95,offset:.24},
          {opacity:0,transform:level?'scale(1.28)':'scale(.66)'}],850,100+j*145);
      }
      const count=[24,2,perfect?48:30][level];
      for(let i=0;i<count;i++){
        const angle=i*360/count;
        const tint=[color,'#fff',perfect?'#ffcd56':color][i%3];
        const particle=layer('width:2%;height:2%;border-radius:50%;background:'+tint+';box-shadow:0 0 3cqw '+color);
        const pose=(a,r,s)=>'rotate('+a+'deg) translateY(-'+r+'cqw) scale('+s+')';
        if(!level){
          motion(particle,[{opacity:0,transform:pose(angle-24,56,1)},{opacity:.85,offset:.28},
            {opacity:0,transform:pose(angle,38,.25)}],620,i%6*40);
        }else if(level===1){
          particle.style.cssText+=';width:4%;height:4%;background:white;box-shadow:0 0 3cqw white,0 0 7cqw orange';
          for(let k=0;k<12;k++){
            const dot=k?particle.cloneNode():particle;
            if(k) box.append(dot);
            motion(dot,[{opacity:0,transform:pose(angle,49,1-k/13)},{opacity:1,offset:.2},
              {opacity:.9,offset:.82},{opacity:0,transform:pose(540,45,1-k/13)}],980,k*13);
          }
        }else{
          particle.style.borderRadius=i%3?'25%':'50%';
          particle.style.height=i%3?'4%':'2%';
          motion(particle,[{opacity:0,transform:pose(angle,42,.35)},
            {opacity:1,offset:.22},{opacity:.95,offset:.55},
            {opacity:0,transform:pose(angle+12,54+i*7%10,.45)+' rotate(210deg)'}],780+i%4*95,175+i%5*35);
        }
      }
      const badge=layer('bottom:-2%;width:18%;aspect-ratio:1;border-radius:50%;background:'+color+';box-shadow:0 0 0 1.4cqw #171c20,0 0 8cqw '+color+'77;display:grid;place-items:center');
      const path=perfect?'M3 7l5 4 4-7 4 7 5-4-2 11H5Z M6 21h12':level===2?'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z':level?'M5 12l5 5L20 7':'M4 10a8 8 0 1 1 1 7 M4 4v6h6';
      badge.innerHTML='<svg style="position:static;width:60%;transform:none" viewBox="0 0 24 24" fill="none" stroke="#171c20" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"><path pathLength="1" d="'+path+'"/></svg>';
      const delay=[350,880,280][level];
      badge.animate([{transform:'scale(0) rotate(-35deg)'},{transform:'scale(1.2)',offset:.62},{transform:'scale(1)'}],{duration:460,delay,fill:'backwards'});
      badge.querySelector('path').animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:380,delay:delay+160,fill:'backwards'});
    };
    // Match cruise speed to the initial derivative of the braking curve.
    const cruise=800+goal*3;
    const brake=cruise*4.355/4;
    const start=performance.now(), duration=reduced||!goal?0:cruise+brake;
    const draw=now=>{
      const elapsed=duration?Math.min(duration,Math.max(0,now-start)):cruise+brake;
      const t=duration?elapsed/duration:1;
      const remaining=Math.max(0,1-(elapsed-cruise)/brake);
      const value=elapsed<cruise?goal*.8*elapsed/cruise:
        goal*(1-.2*(.65*remaining**6+.35*remaining**1.3));
      const n=t===1?goal:Math.floor(value);
      if(elapsed>cruise && n!==Number(label.textContent) && !reduced){
        label.animate([{transform:'translateY(4%) scale(.96)'},{transform:'none'}],120);
      }
      label.textContent=n;
      arc.style.visibility=value?'visible':'hidden';
      arc.style.strokeDashoffset=100-value;
      box.style.setProperty('--tone',colors[tier(n)]);
      if(t<1) this.frame=requestAnimationFrame(draw);
      else if(!reduced) finish();
    };
    draw(start);
    if(!reduced) arc.style.transition='stroke 220ms ease';
  }
  disconnectedCallback(){cancelAnimationFrame(this.frame)}
}
customElements.define('subject-ring', SubjectRing);
}

export function scorePanel({correct,total,answered,fields,correctFields}){
  const percent=Math.round(correct*100/total);
  const title=correct===total?'Всё верно!':percent>=90?'Отличный результат!':percent>=60?'Хорошая работа!':'Стоит повторить тему';
  const stats=[['Верно',correct],['Ошибок',answered-correct],[fields?'Не завершено':'Без ответа',total-answered]];
  return `<div class="sr-hero" style="--sr-wait:${percent?Math.round((800+3*percent)*2.08875):0}ms">
    <subject-ring correct="${correct}" total="${total}"></subject-ring>
    <div class="sr-info"><div class="sr-label">Тест завершён</div>
      <h1 id="st-test-title">${title}</h1>
      <dl>${stats.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${fields?`<p>Верных отдельных ответов: ${correctFields} из ${fields}</p>`:''}
      <div class="st-result-actions">`;
}

export function reviewHeading({correct,total}){
  return `<div class="sr-review"><h2>Разбор ответов</h2>${correct && correct<total?
    `<label><input type="checkbox"> Только ошибки и пропуски · ${total-correct}</label>`:''}</div>`;
}
