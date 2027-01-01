import {escapeHTML as esc} from './subject-test-data.js';
import {fieldCorrect} from './graphic-test-engine.js';

function picture(src,alt){
 return src ? `<img tabindex="0" role="button" src="${esc(src)}" alt="${esc(alt||'Увеличить изображение')}">` : '';
}
function fieldReview(field,value){
 const correct=fieldCorrect(field,value);
 const label=ids=>ids.map(id=>field.options[id]).join('; ');
 const selected=field.type==='text'?value:label(value||[]);
 const expected=field.type==='text'?field.answer:label(field.correct);
 return `<h3>${esc(field.label)}</h3><div class="option ${correct?'good':'bad'}"><div>Ваш ответ · ${esc(selected||'—')}</div></div>
 ${correct?'':`<div class="option good"><div>Верно · ${esc(expected)}</div></div>`}
 ${field.explanation?`<p>${esc(field.explanation)}</p>`:''}`;
}
export function mountReview(host,session,graphicResults){
 const questions=session.deck;
 const all=questions.map((_,i)=>i);
 const state=i=>{
   if(graphicResults){
     const r=graphicResults[i];
     return r.filled<r.total?'skip':r.correct===r.total?'good':'bad';
   }
   const answer=session.answers[i];
   return !answer?'skip':answer.correct?'good':'bad';
 };
 const miss=all.filter(i=>state(i)!=='good');
 const names={good:'Верно',bad:'Ошибка',skip:graphicResults?'Не завершено':'Без ответа'};
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 18% 0%,#203035,transparent 58%),#161b1f;color:#ecf2f4;font:15px/1.45 system-ui;min-height:100vh}main{width:min(900px,92%);margin:auto;padding:28px 0 52px}
header,nav,footer,.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
header{border-bottom:1px solid #ffffff19;padding-bottom:18px;color:#a6bbc2}header b{color:#abdfdc;letter-spacing:.08em}button{font:inherit;color:inherit;cursor:pointer;border:1px solid #ffffff22;background:transparent;border-radius:10px;padding:11px 17px;transition:background .2s,transform .2s}button:hover:enabled{background:#ffffff12;transform:translateY(-2px)}button:disabled{opacity:.35;cursor:default}button:focus-visible{outline:2px solid white;outline-offset:2px}.primary,.primary:hover:enabled{background:#abe2dc;color:#122526;font-weight:600}.link{border:none;padding:8px;color:#acd8d7}
.hero{display:grid;grid-template-columns:42% 1fr;align-items:center;padding:12px 0 20px;border-bottom:1px solid #ffffff19}subject-ring{width:min(260px,34vh)}small{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#9acecd}h1,h2{font-weight:550;letter-spacing:-.03em;line-height:1.2}h1{font-size:clamp(28px,4vw,39px);margin:9px 0 22px}h2{font-size:23px;margin:0}section .row{justify-content:flex-start}.stats{display:flex;gap:24px;margin-bottom:26px}.stats div{display:grid;gap:3px;color:#abbac1;font-size:14px}.stats b{font-size:26px;font-weight:550}.stats div+div{padding-left:24px;border-left:1px solid #ffffff19}
.good{--c:#79e3bc;--bg:#214039}.bad{--c:#ff9999;--bg:#492f34}.skip{--c:#bfccd5;--bg:#2b343a}.stats b,.state{color:var(--c)}nav{margin:26px 0 16px}.tabs{display:flex;gap:3px;padding:4px;background:#11171a;border-radius:12px}.tabs button{border:0;font-size:13px;color:#a9bac1;padding:8px 13px}.tabs [aria-pressed=true]{background:#304047;color:#eff}
.grid{display:grid;grid-template-columns:repeat(10,1fr);gap:8px}.grid button,.option{background:var(--bg);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 22%,transparent)}.grid button{padding:10px 0;font-weight:550;font-variant-numeric:tabular-nums}.grid button:hover:enabled{background:var(--bg);border-color:currentColor}p{color:#9aafb8;font-size:14px}
article{max-width:760px;margin:32px auto}article h1{font-size:clamp(22px,3vw,30px);line-height:1.32;margin:16px 0 24px}.option{display:flex;gap:12px;align-items:center;border-radius:12px;padding:15px;margin:9px 0;color:#e5edf0}.option:not(.good,.bad){border-color:#ffffff19;color:#afbdc4}.letter{min-width:28px;text-align:center;border:1px solid #ffffff30;border-radius:7px;padding:3px;color:var(--c)}em{color:var(--c);margin-left:auto;font-style:normal;font-size:13px;min-width:76px;text-align:right}footer{margin-top:24px;border-top:1px solid #ffffff20;padding-top:20px}
@keyframes rise{from{opacity:0;transform:translateY(9px)}}
@media(prefers-reduced-motion:no-preference){.intro .stats,.intro h1{animation:rise .4s 2.25s backwards}.intro .grid button{animation:rise .32s calc(2.35s + var(--i)*12ms) backwards}article{animation:rise .23s}}
@media(max-width:720px){main{padding-top:14px}.hero{display:block;text-align:center}subject-ring{width:190px;margin:14px auto 22px}.stats,section .row{justify-content:center;gap:10px}.stats div+div{padding-left:12px}.grid{grid-template-columns:repeat(5,1fr)}button{padding:10px 12px;font-size:14px}header{font-size:13px}.option{padding:12px;gap:8px;font-size:14px}em{font-size:12px;min-width:62px}footer{gap:4px}.tabs button{padding:8px 10px}}

html:has(dialog[open]){overflow:hidden}
dialog{background:#1b2227;color:inherit;width:min(820px,96vw);max-width:96vw;padding:0;border:1px solid #ffffff24;border-radius:22px;max-height:92dvh;overflow:hidden;box-shadow:0 32px 100px #0007}
dialog[open]{display:flex;flex-direction:column}
dialog::backdrop{background:#070c10b8;backdrop-filter:blur(7px)}
dialog nav{margin:0;padding:14px 22px;border-bottom:1px solid #ffffff17}
.exit{background:#33454c;border-color:#accdd644;font-weight:600}
#detail{overflow:auto;overscroll-behavior:contain;padding:0 26px}
article{margin:24px auto 0;animation:none}
footer{position:sticky;bottom:0;background:#1b2227;padding:15px 0}
article h1:focus{outline:none}
@media(max-width:680px){dialog nav{padding:10px 12px;gap:8px}dialog .tabs{order:3;width:100%}dialog .tabs button{flex:1 0 auto}#detail{padding:0 14px}article{margin-top:16px}.option{overflow-wrap:anywhere}dialog{border-radius:16px}}
@media(prefers-reduced-motion:no-preference){
 dialog[open]::backdrop{animation:veil .3s both}
 dialog.leaving::backdrop{animation:fade .22s both}
 @keyframes veil{from{opacity:0}}@keyframes fade{to{opacity:0}}
 @keyframes tile{from{opacity:0;transform:translateY(12px) scale(.8)}60%{transform:translateY(-2px) scale(1.04);border-color:var(--c)}}
 .intro .grid button{animation:tile .45s calc(2.35s + var(--wave)*38ms) backwards}
 .intro .stats div{animation:rise .35s 2.3s backwards}
 .intro .stats div:nth-child(2){animation-delay:2.4s}
 .intro .stats div:last-child{animation-delay:2.5s}
}
dialog footer{display:grid;grid-template-columns:auto 1fr auto;align-items:center;text-align:center;padding:12px 0;gap:10px}
.toMap{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:9px;min-height:48px}
.exit{font-size:24px;padding:2px 14px}
#detail{display:flex;flex-direction:column;overflow:hidden}
article{display:flex;flex-direction:column;overflow:hidden;width:100%;margin-top:0}
.answers{overflow:auto;min-height:0;padding:20px 0;overscroll-behavior:contain}
dialog footer{margin:0;flex-shrink:0}
@media(min-width:730px){.toMap{grid-column:2;grid-row:1}dialog footer span{display:none}}
body{background:radial-gradient(ellipse at 24% 14%,#203437 0,transparent 48%),#13191d;font-family:Inter,"Segoe UI",Arial,sans-serif}
.grid{gap:9px;isolation:isolate}
.grid button{position:relative;overflow:hidden;height:48px;border-radius:12px;background:linear-gradient(145deg,color-mix(in srgb,var(--c) 12%,#161d21),color-mix(in srgb,var(--c) 5%,#161d21));font-variant-numeric:tabular-nums;font-weight:500;transition:background .2s,box-shadow .25s,transform .25s}
.grid button:hover:enabled{transform:translateY(-3px);box-shadow:0 6px 20px #0003,inset 0 0 16px #ffffff0c}
.grid .bad:after,.grid .skip:after{position:absolute;right:5px;top:1px;font-size:13px;content:'×'}
.grid .skip:after{content:'–'}
.grid .skip{border-style:dashed}
.grid button.active{border-color:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 18%,transparent)}
.intro .grid button{animation:none}
.grid button:before{content:'';position:absolute;inset:0;transform:translateX(-150%) skewX(-20deg);background:linear-gradient(90deg,transparent,#ffffff38,transparent)}
@media(prefers-reduced-motion:no-preference){
.grid button:hover:before{transition:transform .65s;transform:translateX(150%) skewX(-20deg)}
}
dialog{background:#192126;max-height:94dvh;border-radius:21px;border-color:#accdd62b;width:min(790px,94vw)}
dialog nav{padding:12px 24px;background:#1e282e}
.exit{border-radius:50%;width:36px;height:36px;line-height:1;padding:0;background:transparent;font-size:21px}
dialog .tabs button{padding:8px 14px}
#detail{padding:0 26px}
.answers{padding:22px 4px 16px 0;scrollbar-width:thin;scrollbar-color:#506268 transparent}
.answers small{font-weight:600;letter-spacing:.07em;color:#a8bec6}
.state{display:flex;align-items:center;gap:7px;padding:5px 11px;background:var(--bg);border-radius:24px;font-size:13px;font-weight:500}
.state:before{content:'';width:6px;height:6px;border-radius:50%;background:var(--c)}
article h1{font-size:clamp(20px,2.4vw,25px);line-height:1.32;margin:14px 0 20px;font-weight:600;letter-spacing:-.02em;text-wrap:pretty}
.option{padding:12px 14px;min-height:56px;gap:14px;margin:8px 0;background:#ffffff03;border:1px solid #ffffff0f;border-radius:12px;line-height:1.42}
.option.good,.option.bad{background:color-mix(in srgb,var(--c) 8%,transparent);border-color:color-mix(in srgb,var(--c) 28%,transparent)}
.letter{border-radius:8px;border:0;background:#ffffff0b;font-size:14px;padding:5px;min-width:30px}
:is(.good,.bad) .letter{background:color-mix(in srgb,var(--c) 14%,transparent)}
.option em{font-size:13px;white-space:nowrap;min-width:auto}
.answers p{font-size:13px;margin:16px 0 0}
dialog footer{background:transparent;padding:16px 0;gap:14px}
dialog footer button{font-weight:500;border-radius:12px;min-height:46px}
.toMap{background:#a6e2d9;font-weight:600}
.toMap svg{width:17px}
.track{display:flex;gap:3px;margin-top:12px}
.track i{height:3px;flex:1;background:var(--c);opacity:.28;border-radius:4px}
.track i.here{opacity:1;box-shadow:0 0 6px var(--c);transform:scaleY(1.7)}
@media(max-width:680px){
 #detail{padding:0 15px}dialog nav{padding:10px 15px;gap:6px}dialog footer{padding:10px 0;gap:7px}
 .option{display:grid;grid-template-columns:30px 1fr;gap:2px 10px;padding:10px;font-size:14px}
 .option em:not(:empty){grid-column:2;margin:0;text-align:left;font-size:12px}
 .option em:empty{display:none}.letter{grid-row:1/3;align-self:start}.grid{gap:7px}
 .answers{padding-top:14px}dialog .tabs button{padding:8px 6px}
}
.answers{scrollbar-width:none;padding-right:0}
.answers::-webkit-scrollbar{display:none}
.tight .answers{padding:10px 0}
.tight .option{margin:5px 0;padding:7px 10px;min-height:42px}
.tight h1{margin:10px 0 12px;font-size:clamp(18px,2.2vw,22px)}
.tight .answers p,.tight .track{margin-top:7px}
.tight nav,.tight footer{padding-block:8px}
@media(max-width:680px){
.tight .option{line-height:1.28}
.tight .option em{font-size:11px}
.tight .letter{padding:3px}
.tight nav small{display:none}
.tight nav .tabs{order:0;width:auto;flex:1}
.tight nav{gap:4px;padding-inline:8px}
.tight .tabs button{font-size:12px;padding:8px 3px}
}
.mobile{display:none}
@media(max-width:720px){
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;-webkit-text-size-adjust:100%;background:radial-gradient(ellipse 75% 320px at 50% 140px,#1c3734,transparent),#12191d}
main{width:100%;padding:env(safe-area-inset-top) 18px calc(28px + env(safe-area-inset-bottom))}
button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;min-height:44px}
button:enabled:hover{transform:none}
button:enabled:active,.grid button:enabled:active{transform:scale(.94);transition:transform .1s}
.mobile{display:inline}.wide{display:none}
header{height:64px;display:grid;grid-template-columns:1fr auto;gap:0;padding:0;border:0}
header b{font-size:11px;align-self:end;color:#8bd5c8;letter-spacing:.16em}
header .topic{font-size:14px;align-self:start;margin-top:3px;color:#d4dfe2}
#replay{grid-area:1/2/3/3;border-radius:50%;width:44px;background:#ffffff06;border:1px solid #ffffff14;font-size:23px;padding:0}
.hero{padding:0 0 23px}
.hero subject-ring{width:clamp(150px,23svh,200px);margin:12px auto 21px}
.hero small{display:none}
.hero h1{font-size:clamp(24px,6.8vw,30px);margin:0 0 18px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:0 auto 21px}
.stats div,.stats div+div{padding:0;font-size:13px;gap:3px}
.stats b{font-size:23px;line-height:1.1;font-weight:600}
.hero .row{display:grid;grid-template-columns:1.45fr 1fr;gap:8px}
.hero button{min-height:48px;padding:8px 3px;border-radius:14px;font-size:14px}
#home nav{margin:22px 0 13px;gap:13px}
h2{font-size:21px}
.tabs,dialog nav .tabs,.tight nav .tabs{display:grid;grid-template-columns:1fr 1.8fr;width:100%;border-radius:14px;background:#0d1317;padding:3px;gap:0}
.tabs button,dialog .tabs button,.tight .tabs button{padding:0 3px;font-size:14px;min-height:44px;white-space:nowrap;font-weight:500}
.tabs [aria-pressed=true]{background:#293940;color:#dbf8f2;border-radius:11px}
.grid{gap:8px}
.grid button{height:clamp(46px,12vw,56px);font-size:16px;border-radius:13px}
.grid .bad:after,.grid .skip:after{font-size:12px;right:5px;top:0}
#home p{font-size:13px;line-height:1.55}
#review[open]{margin:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;border:0;border-radius:0;background:#141c21;padding:env(safe-area-inset-top) 0 0}
#review nav{display:flex;flex-wrap:nowrap;gap:9px;padding:10px 16px;background:transparent}
#review nav small{display:none}
#review .tabs{order:0;flex:1}
#review .exit{width:44px;height:44px;border:0;font-size:27px;background:#ffffff08}
#detail{flex:1;padding:0}
#review article{flex:1;max-width:none;min-height:0}
#review .answers{flex:1;padding:20px 18px;touch-action:pan-y pinch-zoom}
.answers .row small{font-size:12px}
#review h1{font-size:clamp(20px,5.5vw,25px);line-height:1.29;margin:20px 0 22px;letter-spacing:-.025em}
#review .option{display:grid;grid-template-columns:30px 1fr;gap:4px 12px;align-items:center;font-size:16px;line-height:1.36;padding:13px 12px;margin:10px 0;border-radius:15px}
#review .option em:not(:empty){grid-column:2;font-size:13px;margin:0;text-align:left}
#review .option em:empty{display:none}
#review .letter{grid-row:1/3;align-self:start;padding:5px;font-weight:600}
#review .option:has(em:empty) .letter{grid-row:1}
#review .track{gap:2px;margin-top:14px}
#review footer{padding:12px 16px calc(12px + env(safe-area-inset-bottom));display:grid;grid-template-columns:50px 1fr 50px;gap:10px;background:#182227}
#review footer button{height:50px;padding:0;border-radius:15px;font-size:16px}
#review footer .toMap{grid-column:2;grid-row:1;gap:8px;font-size:15px}
#review footer>span{display:none}
#review footer button:not(.toMap){font-size:23px}
#review{--gap:1px}
#review nav{padding:14px 16px 12px}
#review .answers{padding:calc(10px + 1.5 * var(--gap)) 16px;overflow-x:hidden}
#review .track{margin-top:calc(8px + var(--gap))}
#review h1{margin:calc(11px + 1.6 * var(--gap)) 0;font-size:clamp(19px,calc(19px + .42 * var(--gap)),24px);line-height:1.26;letter-spacing:-.02em}
#review .option{margin:calc(5px + .85 * var(--gap)) 0;padding:calc(7px + var(--gap)) 12px;gap:3px 11px;font-size:clamp(15px,calc(15px + .22 * var(--gap)),17px);line-height:1.33;min-height:44px}
#review .option em:not(:empty){font-size:13px;font-weight:500}
#review .answers p{margin:calc(9px + 1.4 * var(--gap)) 2px 0;color:#9eb0b9;font-size:14px}
#review .option .letter{align-self:center}
#review .answers .row{gap:4px}
#review .answers .row small{letter-spacing:.06em}
#review .tabs button{font-size:clamp(12px,3.55vw,14px)}
#review .tabs{grid-template-columns:1fr 1.95fr}
#review .tabs button:last-child{padding-inline:1px}
}
@media(max-width:720px) and (max-height:680px){
#review nav{padding:8px 10px}
#review .answers{padding:calc(6px + var(--gap)) 12px}
#review .option{padding:calc(5px + var(--gap)) 8px;grid-template-columns:24px 1fr;gap:1px 7px;font-size:clamp(14px,calc(14px + .3 * var(--gap)),16px);line-height:1.28;min-height:38px;border-radius:11px}
#review .letter{min-width:24px;padding:4px 0;font-size:13px}
#review .option em:not(:empty){font-size:12px}
#review h1{font-size:clamp(17px,calc(17px + .5 * var(--gap)),20px);margin:calc(8px + var(--gap)) 0}
#review footer{padding-block:7px calc(7px + env(safe-area-inset-bottom))}
#review .track{margin-top:5px}
}
@media(max-width:720px){#review footer button:not(.toMap){display:grid;place-items:center;line-height:0}#review .chevron{display:block}}
:host{display:block;color:#ecf2f4;font:15px/1.45 system-ui;min-width:0}
#home nav{margin-top:24px}
#review{color:#ecf2f4}
.answers{overflow-wrap:anywhere}
.track{overflow:hidden}
.track i{min-width:0}
#review .track{gap:min(2px,calc(50% / var(--total)))}
.answers img{display:block;max-width:100%;max-height:28vh;object-fit:contain;cursor:zoom-in;margin:8px auto}
.answers .option img{max-height:16vh}
.answers .option>div{min-width:0;flex:1}
#zoom{padding:0;background:#111a20;color:white;border:0;border-radius:12px;max-width:96vw;max-height:95dvh;overflow:auto}
#zoom img{display:block;max-width:100%;cursor:zoom-in}
#zoom img.large{max-width:none;width:max(150vw,1000px);cursor:zoom-out}
#zoom button{position:sticky;top:0;left:0;background:#26353c}
.answers h3{font-size:16px;margin:18px 0 6px}
.answers p{white-space:pre-line}
#review .option em{flex-shrink:0}
@media(max-width:720px){#home nav{flex-wrap:wrap}#review .option>div{grid-column:2}}
#home{border-top:1px solid #ffffff14}
#home nav{margin:20px 0 15px}
#home h2{font-size:20px;font-weight:550}
#home .tabs{background:transparent;padding:0;gap:4px}
#home .tabs button{padding:9px 13px}
#home .tabs button[aria-pressed=true]{background:#ffffff0b}
.tabs:has(button:only-child){display:none}
#home .grid{display:flex;flex-wrap:wrap;gap:8px}
#home .grid button{width:calc((100% - 72px)/10);height:46px}
#home.short nav{justify-content:center;margin:15px 0 8px}
#home.short .grid{justify-content:center}
#home.short .tabs{display:none}
#home.short h2{font-size:17px}
#home.short .grid button{width:54px}
@media(max-width:720px){
 #home nav{gap:10px;justify-content:center}
 #home .grid button,#home.short .grid button{width:calc((100% - 32px)/5);max-width:62px}
 #home .tabs{display:flex;width:auto}
 #home .tabs:has(button:only-child){display:none}
 #home .tabs button{min-height:40px;font-size:13px}
}
</style><div id="home"><nav><h2>Разбор ответов</h2><div class="tabs"></div></nav><div class="grid"></div></div>
<dialog id="review" aria-label="Разбор вопроса"><nav><small>Разбор</small><div class="tabs"></div><button class="exit" aria-label="Закрыть разбор" data-back>×</button></nav><div id="detail"></div></dialog><dialog id="zoom"><button type="button">Закрыть ×</button><img alt=""></dialog>`;
 const home=root.querySelector('#home'),review=root.querySelector('#review'),detail=root.querySelector('#detail'),zoom=root.querySelector('#zoom');
 home.classList.toggle('short',all.length<=5);
 review.style.setProperty('--total',all.length);
 const photo=zoom.querySelector('img');
 zoom.querySelector('button').onclick=()=>zoom.close();
 photo.onclick=()=>photo.classList.toggle('large');
 detail.addEventListener('click',e=>{
   if(e.target.tagName!=='IMG')return;
   photo.src=e.target.src;photo.alt=e.target.alt;photo.className='';zoom.showModal();
 });
 root.addEventListener('click',event=>{
   const b=event.target.closest('button');
   if(!b)return;
   if(b.hasAttribute('data-back'))backMap();
   if(b.dataset.filter!==undefined)filterSet(b.dataset.filter==='true');
   if(b.dataset.index!==undefined){b.focus({preventScroll:true});show(Number(b.dataset.index))}
   if(b.dataset.step)step(Number(b.dataset.step));
 });
let only=false,current=0;
const list=()=>only?miss:all, grid=root.querySelector('.grid');
function tabs(){root.querySelectorAll('.tabs').forEach(t=>t.innerHTML=['Все · '+all.length,...(miss.length&&miss.length<all.length?['Ошибки и пропуски · '+miss.length]:[])].map((x,i)=>`<button aria-pressed="${only===!!i}" data-filter="${!!i}">${x}</button>`).join(''))}
function filterSet(v){if(v===only)return;only=v;tabs();if(!review.open){home.classList.remove('intro');mapView('filter')}else show(list().includes(current)?current:list()[0])}
function mapView(mode){
 home.classList.toggle('short',all.length<=5&&!only);
 const old=new Map([...grid.children].map(c=>[c.textContent,c.getBoundingClientRect()]));
 grid.innerHTML=list().map(i=>`<button class="${state(i)}" aria-label="Вопрос ${i+1}, ${names[state(i)]}" data-index="${i}">${i+1}</button>`).join('');
 if(!motion()||!mode)return;
 const cols=innerWidth<=720?5:10;
 [...grid.children].forEach((c,k)=>{
   const prev=old.get(c.textContent),now=c.getBoundingClientRect();
   const wave=Math.hypot(k%cols-1,Math.floor(k/cols)*1.3);
   if(prev){
     c.animate([{transform:'translate('+(prev.x-now.x)+'px,'+(prev.y-now.y)+'px)',borderColor:'currentColor'},{transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});
   }else{
     c.animate([{opacity:0,transform:'perspective(260px) translateY(17px) rotateX(-54deg) scale(.8)'},
       {opacity:1,transform:'translateY(-3px) scale(1.035)',boxShadow:'inset 0 0 24px #ffffff22',borderColor:'currentColor',offset:.56},
       {opacity:1,transform:'none'}],{duration:540,delay:(mode==='intro'?Math.min(2200,all.length*20+650):30)+Math.min(wave*54,650),fill:'backwards',easing:'ease-out'});
   }
 })
}
function ripple(cell){
 const a=cell.getBoundingClientRect();
 cell.classList.add('active');
 if(!motion())return;
 for(const el of grid.children){
   const b=el.getBoundingClientRect(),d=Math.hypot(b.x-a.x,b.y-a.y);
   if(d>285)continue;
   el.animate([{transform:'scale(1)'},{transform:d?'scale(1.045)':'scale(1.12)',borderColor:'currentColor',offset:.32},{transform:'scale(1)'}],{duration:500,delay:d*.92,easing:'ease-out'});
 }
}

const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
let closing=false;
function morph(cell,reverse){
 const a=cell.getBoundingClientRect(),b=review.getBoundingClientRect();
 const x=a.x+a.width/2-b.x-b.width/2,y=a.y+a.height/2-b.y-b.height/2;
 const frames=[{transform:'translate('+x+'px,'+y+'px) scale(.18)',opacity:0},{transform:'none',opacity:1}];
 return review.animate(reverse?frames.reverse():frames,{duration:reverse?220:380,easing:reverse?'cubic-bezier(.5,0,.8,.5)':'cubic-bezier(.18,.85,.25,1)'}).finished;
}
async function backMap(){
 if(closing||!review.open)return;
 closing=true;review.classList.add('leaving');
 mapView();
 const cell=grid.children[list().indexOf(current)];
 cell.scrollIntoView({block:'nearest',behavior:'instant'});
 if(motion())await morph(cell,true).catch(()=>{});
 review.close();review.classList.remove('leaving');closing=false;
 cell.focus({preventScroll:true});
 ripple(cell);
}
review.oncancel=e=>{e.preventDefault();backMap()};
review.onclick=e=>{if(e.target!==review)return;const r=review.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)backMap()};
function fitReview(){
 if(!review.open)return;
 const answers=detail.querySelector('.answers');
 review.classList.remove('tight');
 if(innerWidth>720){
   if(answers.scrollHeight>answers.clientHeight)review.classList.add('tight');
   return;
 }
 const set=n=>answers.style.setProperty('--gap',n+'px');
 let low=0,high=16;
 for(let pass=0;pass<6;pass++){
   const mid=(low+high)/2;
   set(mid);
   if(answers.scrollHeight>answers.clientHeight)high=mid;
   else low=mid;
 }
 set(low);
}
const observer=new ResizeObserver(fitReview);
review.onclose=()=>observer.disconnect();
function show(i){
 if(closing||!list().includes(i))return;
 const opening=!review.open,origin=root.activeElement,dir=i>=current?1:-1;
 home.classList.remove('intro');current=i;
 const q=questions[i],s=state(i),k=list().indexOf(i);
 const chosen=session.answers[i]?.selected||[];
 detail.innerHTML=`<article><div class="answers"><div class="row"><small>Вопрос ${i+1} из ${all.length}</small><b class="state ${s}">${names[s]}</b></div><div class="track" aria-hidden="true">${all.map(n=>`<i class="${state(n)} ${n===i?'here':''}"></i>`).join('')}</div><h1 tabindex="-1">${esc(q.text||q.title)}</h1>${picture(q.image,q.imageAlt)}
 ${graphicResults?`<p>${esc(q.prompt)}</p>${q.fields.map(f=>fieldReview(f,session.answers[i][f.id])).join('')}`:
 q.type==='text'?`<div class="option ${s}"><div>Ваш ответ · ${esc(chosen[0]||'—')}</div></div><div class="option good"><div>Верно · ${esc(q.correct[0])}</div></div>`:
 q.options.map((o,j)=>{let ok=q.correct.includes(o.id),mine=chosen.includes(o.id);return `<div class="option ${ok?'good':mine?'bad':''}"><span class="letter">${'АБВГДЕЖЗИКЛМНОП'[j]}</span><div>${picture(o.image,o.alt)}${esc(o.label)}</div><em>${ok?mine?'✓ Ваш ответ':'✓ Верно':mine?'✕ Ваш ответ':''}</em></div>`}).join('')}
 ${q.explanation?'<p>'+esc(q.explanation)+'</p>':''}
 </div><footer><button class="toMap primary" data-back><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${Array.from({length:9},(_,i)=>'<rect x="'+(1+i%3*6.4)+'" y="'+(1+Math.floor(i/3)*6.4)+'" width="5" height="5" rx="1.2"/>').join('')}</svg><span class="wide">Вернуться к карте вопросов</span><span class="mobile">К карте вопросов</span></button><button aria-label="← Назад" data-step="-1" ${k?'':'disabled'}><span class="wide">← Назад</span><svg class="mobile chevron" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4 7 10 13 16"/></svg></button><span>${k+1} / ${list().length}</span><button aria-label="Далее →" data-step="1" ${k===list().length-1?'disabled':''}><span class="wide">Далее →</span><svg class="mobile chevron" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 13 10 7 16"/></svg></button></footer></article>`;
 detail.scrollTop=0;
 if(opening){
   review.showModal();observer.observe(document.documentElement);fitReview();
   if(motion())morph(origin?.closest('button')||grid.querySelector('button'),false);
 }else if(motion())detail.querySelector('article').animate([{opacity:0,transform:'translateX('+dir*26+'px)'},{opacity:1,transform:'none'}],230);
 if(motion())detail.querySelectorAll('.option').forEach((el,j)=>el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:240,delay:(opening?160:40)+j*38,fill:'backwards'}));
 if(!opening)fitReview();
 detail.querySelector('h1').focus({preventScroll:true})
}
let touch;
detail.addEventListener('touchstart',e=>{
 touch=e.touches.length===1 && e.target.closest('.answers')?e.touches[0]:null;
},{passive:true});
detail.addEventListener('touchcancel',()=>touch=null);
detail.addEventListener('touchend',e=>{
 if(!touch||closing||zoom.open)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 touch=null;
 if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))step(dx<0?1:-1);
},{passive:true});
function step(n){let k=list().indexOf(current)+n;show(list()[k])}
review.onkeydown=e=>{if(e.key==="Enter"&&e.target.tagName==="IMG")e.target.click();if(!review.open)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
tabs();
const parent=host.closest('.tm-folding');
if(parent)parent.addEventListener('score-ready',()=>mapView('intro'),{once:true});
else mapView('intro');
}
