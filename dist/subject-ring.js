if (typeof customElements !== "undefined" && !customElements.get("subject-ring")) {
class SubjectRing extends HTMLElement {
  connectedCallback() {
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
      const kind=goal===100?3:tier(goal);
      const badge=document.createElement('aside');
      badge.style.cssText='position:absolute;width:18%;aspect-ratio:1;bottom:-2%;border-radius:50%;background:var(--tone);box-shadow:0 0 0 1.6cqw #161d21,0 0 7cqw color-mix(in srgb,var(--tone) 28%,transparent);display:grid;place-items:center';
      const glyphs=[
       ['M5 17A8.3 8.3 0 1 0 4 9','M4 3.8V9H9.2'],
       ['M5 19L19 5','M9 5H19V15'],
       ['M3.8 12.2L9.4 17.8L20.4 6.8'],
       ['M1.5 12.5L6 17L16 7','M10.7 15.1L12.6 17L22.5 7']
      ][kind];
      badge.innerHTML=`<svg style="position:static;width:62%;transform:none" viewBox="0 0 24 24" fill="none" stroke="#122328" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25">${glyphs.map(d=>`<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
      box.append(badge);
      if(reduced)return;
      const [a,b]=badge.querySelectorAll('path'),svg=badge.firstChild;
      const run=(el,frames,duration,delay=0,easing='cubic-bezier(.2,.72,.26,1)')=>el.animate(frames,{duration,delay,easing,fill:'backwards'});
      const ink=(el,duration,delay)=>run(el,[{opacity:0,strokeDasharray:'1',strokeDashoffset:1},{opacity:1,strokeDasharray:'1',strokeDashoffset:.94,offset:.06},{strokeDasharray:'1',strokeDashoffset:0}],duration,delay,'ease-in-out');
      const scale=(el,values,dur,delay=0)=>run(el,values.map(x=>({transform:'scale('+x+')'})),dur,delay,'ease-in-out');
      const wave=(delay,wide)=>{
       const w=document.createElement('i');
       w.style.cssText='position:absolute;inset:0;border-radius:50%;border:1.6px solid var(--tone);pointer-events:none';
       badge.prepend(w);
       run(w,[{opacity:.9,transform:'scale(.96)'},{opacity:0,transform:'scale('+wide+')'}],470,delay).onfinish=()=>w.remove();
      };
      scale(badge,[.04,1.12,.97,1],360);
      scale(root.querySelector('div'),[1,1.045,1],420);
      run(detail,[{opacity:0,transform:'translateY(6px)'},{opacity:.72,transform:'none'}],340,70);
      if(kind===0){
        ink(a,405,105);ink(b,155,435);
        run(svg,[{transform:'rotate(110deg)'},{transform:'rotate(-10deg)',offset:.75},{transform:'rotate(0)'}],590,110);
        run(badge,[{filter:'drop-shadow(0 0 2cqw #ff646b)'},{filter:'none'}],520,180);
      }else if(kind===1){
        ink(a,250,130);
        run(svg,[{transform:'translate(-22%,22%)'},{transform:'translate(8%,-8%)',offset:.61},{transform:'translate(-2%,2%)',offset:.86},{transform:'none'}],640,130);
        run(b,[{opacity:0,transform:'translate(9px,-9px) scale(.1)'},{opacity:1,transform:'none'}],240,255);
        const tail=a.cloneNode();svg.prepend(tail);tail.setAttribute('stroke','#fff8cf');
        run(tail,[{opacity:0,transform:'translate(-8px,8px)'},{opacity:1,offset:.42},{opacity:0,transform:'none'}],370,105).onfinish=()=>tail.remove();
      }else{
        ink(a,kind===3?305:420,100);
        if(kind===2){wave(430,2);scale(badge,[1,1.13,1],325,425)}
        else{
          run(a,[{transform:'translateX(3.2px)'},{transform:'translateX(3.2px)',offset:.68},{transform:'none'}],530,0,'ease-in-out');
          ink(b,300,460);wave(630,2.1);wave(830,1.78);
          for(const path of [a,b]){
            const glint=path.cloneNode();svg.append(glint);glint.setAttribute('stroke','white');
            run(glint,[{strokeDasharray:'.28 1.5',strokeDashoffset:.3,opacity:0},{opacity:1,offset:.35},{strokeDasharray:'.28 1.5',strokeDashoffset:-1,opacity:0}],370,750,'ease-in-out').onfinish=()=>glint.remove();
          }
          for(let i=0;i<12;i++){
            const spark=document.createElement('i');badge.append(spark);
            spark.style.cssText='position:absolute;width:5%;height:13%;border-radius:6px;background:'+(i%2?'#baffde':'#43df9d');
            const pose=(r,k)=>'rotate('+30*i+'deg) translateY(-'+r+'cqw) scale('+k+')';
            run(spark,[{opacity:0,transform:pose(8,0)},{opacity:1,offset:.3},{opacity:0,transform:pose(i%2?18:22,.6)}],480,690+i%3*50).onfinish=()=>spark.remove();
          }
          scale(badge,[1,1.16,.98,1],420,620);
        }
      }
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
      else finish();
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
      <dl>${stats.map(([name,value])=>`<div><dt>${name}</dt><dd class="${value===0?'sr-zero':''}">${value}</dd></div>`).join('')}</dl>
      ${fields?`<p>Верных отдельных ответов: ${correctFields} из ${fields}</p>`:''}
      <div class="st-result-actions">`;
}

export function reviewHeading({correct,total}){
  return `<div class="sr-review"><h2>Разбор ответов</h2>${correct && correct<total?
    `<label><input type="checkbox"> Только ошибки и пропуски · ${total-correct}</label>`:''}</div>`;
}
