import {fitPaper,formatMeasurement} from './workspace-layout.js';
import {enhanceControls,syncControls} from './controls.js';
import {icon} from './icons.js';
import {esc} from './ui.js';
import {LEADS,clamp,leadOrder,measure} from './domain.js';
import {traces} from './traces.js';
import {signalGeometry,gridSpacing,sourcePosition,revealPosition} from './signal.js';
import {sampleTraces} from './generator.js';
import {createPlayerDrawer} from './player-drawer-motion.js';
const NS='http://www.w3.org/2000/svg';
let instance=0;
const playbackStorageKey='ecg-playback-v1';
const measurementStorageKey='ecg-measurements-v1';
function playbackPreferences(){
 try{const saved=JSON.parse(globalThis.localStorage?.getItem(playbackStorageKey)??'{}');return {
  window:[3,5,8,10].includes(saved?.window)?saved.window:5,
  speed:[.5,1,2,4].includes(saved?.speed)?saved.speed:1
 };}catch{return {window:5,speed:1};}
}
function savePlaybackPreferences(viewer){
 if(viewer.persistPlaybackPreferences===false)return;
 try{globalThis.localStorage?.setItem(playbackStorageKey,JSON.stringify({window:viewer.preferredWindow??viewer.window,speed:viewer.speed}));}catch{}
}
function node(tag,attributes={}){const el=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attributes))el.setAttribute(k,v);return el;}

export class EcgViewer {
 constructor(host,record,{autoplay=true,showTitle=true,speeds=[.5,1,2,4],repeat=true,fullSignal=false,persistentCursor=false,persistPlaybackPreferences=true}={}){
  this.playbackSpeeds=speeds;this.fullSignal=fullSignal;this.persistentCursor=persistentCursor;this.persistPlaybackPreferences=persistPlaybackPreferences;
  const saved=playbackPreferences();this.host=host;this.record=record;this.showTitle=showTitle;this.mobile=matchMedia('(max-width:760px)').matches;this.preferredWindow=saved.window;this.window=Math.min(this.mobile?saved.window:record.duration??saved.window,record.duration??8);this.start=0;
  this.data=record.generated||record.digital?sampleTraces(record,this.start,this.window):traces[record.id.replace('book-','ecg-')];this.uid=++instance;
  this.referenceData=(record.generated||record.digital)&&this.window!==record.duration?sampleTraces(record,0,record.duration,{includePath:false}):this.data;
  this.abort=new AbortController();this.playbackListeners=new Set();this.zoom=1;this.panOffset={x:0,y:0};this.mode='pan';this.markers=[];this.speed=speeds.includes(saved.speed)?saved.speed:1;this.playing=false;
  this.multi=LEADS.every(lead=>this.data?.[lead]);this.native=!!this.data?.source;
  this.automaticLayout=this.multi;
  this.layout=this.native?'source':this.multi?this.defaultLayout():'strip';
  this.lead=this.multi?(LEADS.includes(record.preferredLead)?record.preferredLead:record.profiles?.V3?'V3':record.profiles?.V5?'V5':record.profiles?.II?'II':record.profiles?.I?'I':'II'):this.native?'source':'strip';
  this.maxWidth=Math.max(...Object.values(this.data).map(s=>s.box[2]));
  this.duration=record.calibration?.pxPerSecond?this.maxWidth/record.calibration.pxPerSecond:6;
  // Replay only the actual finite window. No new beats are manufactured.
  this.autoStartPending=autoplay;this.elapsed=this.duration;this.build();this.draw();
  this.q('.repeat').checked=repeat;this.syncRepeat();
  const speedSelect=this.q('.play-speed');speedSelect.innerHTML=speeds.map(value=>`<option value="${value}">${String(value).replace('.',',')}×</option>`).join('');speedSelect.value=String(this.speed);syncControls(this.host);
  if(autoplay&&!document.hidden){this.autoStartPending=false;this.play();}
 }
 on(el,event,fn,options={}){el.addEventListener(event,fn,{...options,signal:this.abort.signal});}
 q(selector){return this.host.querySelector(selector);}
 build(){
  const digital=this.record.generated||this.record.digital;
  const mobileControls=`<div class="mobile-view-controls"><label class="layout-select">Показ <select class="layout" data-control-label="Вид отображения ЭКГ">${this.native?'<option value="source">По оригиналу</option>':this.multi?'<option value="6x2">6 × 2</option><option value="3x4">3 × 4</option><option value="12x1">12 строк</option><option value="single">Одно отведение</option>':'<option value="strip">Фрагмент</option>'}</select></label><details class="lead-picker"><summary>${icon('activity')}<span>Отведение</span><span class="lead-current"></span>${icon('chevron')}</summary><div class="lead-picker-panel"><p>Выберите отведение</p><div class="lead-picker-grid">${leadOrder('3x4').map(l=>`<button type="button" data-lead-choice="${l}" aria-pressed="false">${l}</button>`).join('')}</div></div></details>${digital?`<div class="window-control"><span>Участок</span><div class="window-presets" role="group" aria-label="Длительность участка">${[3,5,8,10].filter(seconds=>seconds<=this.record.duration).map(seconds=>`<button type="button" data-window="${seconds}" aria-pressed="${seconds===this.window}">${seconds} с</button>`).join('')}</div></div><label class="window-offset">Начало <input class="window-start" type="range" min="0" max="${this.record.duration-this.window}" step="0.1" value="0"><output class="window-readout">0,0 с</output></label>`:''}</div>`;
  const quickControls=`<details class="viewer-settings player-options"><summary hidden>Настройки плеера</summary><div class="settings-panel player-settings" id="player-settings-${this.uid}" role="group" aria-label="Настройки плеера"><label class="playback-speed"><span>Скорость</span><select class="play-speed" aria-label="Скорость воспроизведения"><option value="0.5">0,5×</option><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label><div class="player-settings-actions"><input type="checkbox" class="repeat" checked hidden aria-hidden="true"><button type="button" class="button repeat-toggle" aria-pressed="true">${icon('repeat')}<span>Повтор</span><span class="repeat-state">Вкл.</span></button><button type="button" class="button restart" aria-label="Воспроизвести сначала">${icon('restart')}<span>Сначала</span></button><button type="button" class="button show-all" aria-label="Показать всю ЭКГ сразу">${icon('player-end')}<span>Целиком</span></button></div>${mobileControls}${this.native?'<p class="viewer-note">В оригинале линии перекрываются. Измерения недостоверны.</p>':''}</div></details>`;
  this.host.innerHTML=`<div class="viewer-toolbar ecg-player"><button type="button" class="button screen-toggle" aria-label="ЭКГ во весь экран" aria-pressed="false">${icon('fullscreen')}<span>Во весь экран</span></button><h1 class="viewer-title">${this.showTitle?esc(this.record.id==='ecg-01'?'Нормальная ЭКГ':this.record.label):'Определите признаки на ЭКГ'}</h1><div class="timeline player-timeline"><output class="play-time"></output><input class="play-position" type="range" min="0" max="1000" value="1000" aria-label="Положение воспроизведения"><span class="play-total"></span><button type="button" class="icon-button show-all player-end" aria-label="Показать всю ЭКГ сразу">${icon('player-end')}</button></div><div class="player-actions"><button type="button" class="button ruler" aria-pressed="false" aria-label="Измерить длительность и амплитуду">${icon('ruler')}<span>Измерить</span></button><button type="button" class="button play" aria-label="Воспроизвести ЭКГ">${icon('player-start')}<span>Старт</span></button><button type="button" class="button player-settings-toggle" aria-label="Настройки плеера" aria-expanded="false" aria-controls="player-settings-${this.uid}">${icon('more')}</button></div>${quickControls}</div><div class="viewer-chips"><span class="duration-chip">${this.window} с</span>${digital?'<span>25 мм/с</span><span>10 мм/мВ</span>':'<span>Шкала источника</span>'}<span>${this.record.digital?'Запись пациента · PTB-XL':this.record.generated?'Синтетическая модель':'Иллюстрация из источника'}</span></div><div class="measurement-bar" hidden><output class="measurement-result" aria-live="polite"><span>Длительность <strong class="measured-time">—</strong></span><span>Амплитуда <strong class="measured-amplitude">—</strong></span></output><button type="button" class="button measurement-save" disabled>Сохранить результаты</button><span class="measurement-save-status" role="status" aria-live="polite"></span></div><div class="plot-region"><div class="plot-scroll" tabindex="0" aria-label="ЭКГ. Колесо мыши — масштаб, зажатая ЛКМ — перемещение после приближения, двойной щелчок — сброс к 100%. Клавиши + и − —масштаб, 0 — сброс к 100%, стрелки — перемещение после приближения."><div class="sheet"></div></div></div>`;
  const heading=document.createElement('header');heading.className='viewer-heading';
  heading.append(this.q('.viewer-title'),this.q('.viewer-chips'),this.q('.screen-toggle'));
  this.host.insertBefore(heading,this.q('.viewer-toolbar'));
  const preferences=document.createElement('div');preferences.className='player-preferences';
  this.q('.player-settings').insertBefore(preferences,this.q('.playback-speed'));
  preferences.append(this.q('.playback-speed'),this.q('.layout-select'),this.q('.lead-picker'));
  if(!this.record.generated&&!this.record.digital)this.q('.duration-chip').textContent='Фрагмент';
  this.scroll=this.q('.plot-scroll');this.sheet=this.q('.sheet');this.q('.layout').value=this.layout;
  this.q('.play-speed').value=String(this.speed);
  if(this.record.generated||this.record.digital){
   const refresh=()=>this.setWindow(this.window,+this.q('.window-start').value);
   this.host.querySelectorAll('[data-window]').forEach(button=>this.on(button,'click',()=>{this.window=+button.dataset.window;refresh();}));this.on(this.q('.window-start'),'input',refresh);

  }
  this.on(this.q('.play'),'click',()=>this.playing?this.pause():this.play());
  this.playerDrawer=createPlayerDrawer(this.q('.viewer-settings'),this.q('.player-settings-toggle'),{onLayout:()=>{this.applyZoom();this.drawMarkers();}});
  this.on(this.q('.player-settings-toggle'),'click',()=>this.playerDrawer.set(!this.playerDrawer.open));
  this.on(this.q('.restart'),'click',()=>{this.elapsed=0;this.markers=[];this.drawMarkers();this.play();});
  this.on(this.q('.play-speed'),'change',e=>this.setPlaybackSpeed(+e.target.value));
  this.on(this.q('.repeat-toggle'),'click',()=>{this.q('.repeat').checked=!this.q('.repeat').checked;this.syncRepeat();});
  this.on(this.q('.repeat'),'change',()=>this.syncRepeat());
  this.host.querySelectorAll('.show-all').forEach(button=>this.on(button,'click',()=>this.showAll()));
  this.on(this.q('.play-position'),'input',e=>{this.pause();this.elapsed=+e.target.value/1000*this.duration;this.paint();});
  this.on(this.q('.layout'),'change',e=>{this.setLayout(e.target.value);if(this.layout==='single')this.q('.lead-picker').open=true;});
  this.host.querySelectorAll('[data-lead-choice]').forEach(b=>this.on(b,'click',()=>{this.setLayout('single',b.dataset.leadChoice);this.q('.lead-picker').open=false;this.q('.lead-picker').querySelector('summary').focus?.();}));
  const menus=[this.q('.viewer-settings'),this.q('.lead-picker')];
  menus.forEach(menu=>this.on(menu,'toggle',()=>{(menu===menus[0]?this.q('.player-settings-toggle'):menu.querySelector('summary')).setAttribute('aria-expanded',String(menu===menus[0]?this.playerDrawer.open:menu.open));if(!menu.open){menu.querySelectorAll('.custom-select').forEach(control=>control._close?.());if(menu===menus[0])menus[1].open=false;}}));
  this.on(document,'pointerdown',e=>menus.forEach(menu=>{if(!menu.contains(e.target)&&!(menu===menus[0]&&e.target.closest('.ecg-player'))){if(menu===menus[0])this.playerDrawer.set(false);else menu.open=false;}}));
  this.on(document,'keydown',e=>{if(e.key==='Escape')menus.forEach(menu=>{if(menu.open){if(menu===menus[0])this.playerDrawer.set(false);else menu.open=false;(menu===menus[0]?this.q('.player-settings-toggle'):menu.querySelector('summary')).focus?.();}});});
  this.q('.ruler').disabled=this.native;
  this.on(this.q('.ruler'),'click',()=>{const entering=this.mode==='pan';if(entering)this.resumeAfterMeasure=this.playing;this.pause();this.elapsed=this.duration;this.paint();this.mode=entering?'measure':'pan';this.q('.ruler').setAttribute('aria-pressed',entering);this.q('.measurement-bar').hidden=!entering;this.scroll.classList.toggle('measuring',entering);if(!entering){this.markers=[];this.drawMarkers();}this.applyZoom();if(!entering&&this.resumeAfterMeasure){this.resumeAfterMeasure=false;this.play();}});
  this.on(this.q('.measurement-save'),'click',()=>this.saveMeasurement());
  const toggleScreen=()=>this.setExpanded(!this.host.classList.contains('expanded'));
  this.on(this.q('.screen-toggle'),'click',toggleScreen);
  this.on(document,'keydown',e=>{if(e.key==='Escape'&&this.host.classList.contains('expanded')){this.setExpanded(false);this.q('.screen-toggle').focus?.();}});
  this.on(document,'visibilitychange',()=>{if(document.hidden){this.resumeOnVisible=this.playing||this.autoStartPending;this.pause();}else if((this.resumeOnVisible||this.autoStartPending)&&this.mode!=='measure'){this.resumeOnVisible=false;this.autoStartPending=false;this.play();}});
  this.pointers=new Map();
  this.on(this.scroll,'pointerdown',e=>{
   if(e.button!==0||e.target.closest('button'))return;
   if(this.mode==='pan'){e.preventDefault();if(this.zoom>1)this.scroll.classList.add('is-panning');}
   this.scroll.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   // A translated fitted sheet creates overflow, but remains the same size.
   // Use the stable viewport so repeated drags still pan that sheet.
   const width=this.scroll.offsetWidth??this.scroll.clientWidth,height=this.scroll.offsetHeight??this.scroll.clientHeight??400;
   this.drag={x:e.clientX,y:e.clientY,left:this.scroll.scrollLeft,top:this.scroll.scrollTop,panX:this.panOffset.x,panY:this.panOffset.y,overflowX:Math.max(0,((this.sheet.offsetWidth??parseFloat(this.sheet.style.width))||0)-width),overflowY:Math.max(0,((this.sheet.offsetHeight??parseFloat(this.sheet.style.height))||0)-height),moved:false,svg:e.target.closest('svg'),marker:e.target.dataset.marker};
   if(this.mode==='measure'&&this.drag.marker!==undefined)e.preventDefault();
   if(this.pointers.size===2){const[a,b]=[...this.pointers.values()];this.pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom:this.zoom};this.drag.moved=true;}
  });
  this.on(this.scroll,'pointermove',e=>{
   if(!this.pointers.has(e.pointerId))return;this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(this.pointers.size===2&&this.pinch){const[a,b]=[...this.pointers.values()];this.setZoom(this.pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,this.pinch.distance));return;}
   if(!this.drag)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;
   if(Math.abs(dx)+Math.abs(dy)>5)this.drag.moved=true;
   if(this.mode==='pan'){
    if(this.zoom<=1)return;
    const {overflowX,overflowY}=this.drag;
    if(overflowX>1)this.scroll.scrollLeft=clamp(this.drag.left-dx,0,overflowX);else this.panOffset.x=clamp(this.drag.panX+dx,-this.scroll.clientWidth/2,this.scroll.clientWidth/2);
    if(overflowY>1)this.scroll.scrollTop=clamp(this.drag.top-dy,0,overflowY);else this.panOffset.y=clamp(this.drag.panY+dy,-(this.scroll.clientHeight??400)/2,(this.scroll.clientHeight??400)/2);
    this.applyPan();
   }
   else if(this.drag.marker!==undefined&&this.drag.svg){const p=this.position(e,this.drag.svg,true);if(p)this.markers[+this.drag.marker]=p;this.drawMarkers();}
  });
  this.on(this.scroll,'pointerup',e=>{
   if(this.drag&&!this.drag.moved&&this.drag.marker===undefined&&this.mode==='measure'&&this.drag.svg){const p=this.position(e,this.drag.svg);if(p){if(this.markers.length===2||this.markers[0]?.lead!==p.lead)this.markers=[];this.markers.push(p);this.drawMarkers();}}
   this.pointers.delete(e.pointerId);this.pinch=null;if(!this.pointers.size){this.drag=null;this.scroll.classList.remove('is-panning');}if(this.scroll.hasPointerCapture?.(e.pointerId))this.scroll.releasePointerCapture(e.pointerId);
  });
  const cancelDrag=()=>{this.pointers.clear();this.drag=null;this.pinch=null;this.scroll.classList.remove('is-panning');};
  this.on(this.scroll,'pointercancel',cancelDrag);this.on(this.scroll,'lostpointercapture',cancelDrag);
  // Wheel zoom is scoped to the ECG viewport; the rest of the page scrolls normally.
  this.on(this.scroll,'wheel',e=>{
   if(!Number.isFinite(e.deltaY)||e.deltaY===0)return;
   e.preventDefault();
   const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?this.scroll.clientHeight:1);
   this.setZoom(this.zoom*Math.exp(-clamp(pixels,-240,240)*.002),{x:e.clientX,y:e.clientY,element:e.target.closest?.('svg')??this.sheet});
  },{passive:false});
  this.on(this.scroll,'dblclick',e=>{if(e.target.closest('button'))return;e.preventDefault();this.resetZoom();});
  this.on(this.scroll,'keydown',e=>{
   if(e.key==='0'){e.preventDefault();this.resetZoom();}
   else if(['+','=','-','−'].includes(e.key)){e.preventDefault();this.setZoom(this.zoom*(['-','−'].includes(e.key)?.8:1.25));}
   else{const move={ArrowLeft:[-70,0],ArrowRight:[70,0],ArrowUp:[0,-70],ArrowDown:[0,70]}[e.key];if(move){e.preventDefault();if(this.zoom>1)this.scroll.scrollBy(...move);}}
  });
  this.on(this.scroll,'scroll',()=>this.syncPlotGlow(),{passive:true});
  enhanceControls(this.host);
  this.resize=new ResizeObserver(()=>{
   const mobile=matchMedia('(max-width:760px)').matches,changed=mobile!==this.mobile;this.mobile=mobile;
   if(changed)this.playerDrawer.finish();
   if(changed&&!mobile){this.automaticLayout=this.multi;if(this.multi)this.layout=this.defaultLayout();if(digital&&this.window!==this.record.duration){this.setWindow(this.record.duration,0,{persist:false});return;}}
   const next=this.multi?this.defaultLayout():this.layout;
   if(changed||this.automaticLayout&&next!==this.layout){if(this.automaticLayout)this.layout=next;this.draw();}
   else{this.applyZoom();this.drawMarkers();}
  });this.resize.observe(this.scroll);
 }
 defaultLayout(){return matchMedia('(max-width:600px)').matches&&!matchMedia('(max-height:480px) and (orientation:landscape)').matches?'12x1':'6x2';}
 syncRepeat(){const checked=this.q('.repeat').checked;this.q('.repeat-toggle').setAttribute('aria-pressed',String(checked));this.q('.repeat-state').textContent=checked?'Вкл.':'Выкл.';}
 setLayout(layout,lead=this.lead){this.automaticLayout=false;this.layout=layout;this.lead=lead;this.markers=[];this.draw();}
 draw(){
  this.panOffset={x:0,y:0};this.sheet.style.transform='';
  this.sheet.innerHTML='';this.sheet.className='sheet layout-'+this.layout;this.q('.lead-picker').hidden=!this.multi;this.q('.layout').value=this.layout;this.q('.lead-current').textContent=this.layout==='single'?this.lead:'';this.host.querySelectorAll('[data-lead-choice]').forEach(b=>b.setAttribute('aria-pressed',this.layout==='single'&&b.dataset.leadChoice===this.lead));syncControls(this.host);
  const order=this.native?['source']:this.layout==='strip'?['strip']:this.layout==='single'?[this.lead]:leadOrder(this.layout);
  order.forEach((lead,i)=>{
   const signal=this.data[lead],reference=signalGeometry(this.referenceData,lead,this.layout),g=signalGeometry(this.data,lead,this.layout),cell=document.createElement('div');cell.className='lead-cell';
   if(this.record.generated||this.record.digital){g.height=reference.height;g.baseline=reference.baseline;g.offsetY=reference.baseline-(signal.baseline-signal.box[1]);}
   if(LEADS.includes(lead)){
    const mobile=matchMedia('(max-width:760px)').matches,label=document.createElement(mobile?'button':'span');label.className='lead-label';label.textContent=lead;
    if(mobile){label.setAttribute('aria-label','Открыть отведение '+lead);label.onclick=()=>this.setLayout('single',lead);}cell.append(label);
   }
   const svg=node('svg',{viewBox:`0 0 ${g.width} ${g.height}`,role:'img','aria-label':lead==='source'?'ЭКГ, 12 отведений в расположении источника':lead==='strip'?'Кривая ЭКГ':'ЭКГ, отведение '+lead});
   svg.dataset.lead=lead;svg._geometry=g;svg._referenceGeometry=reference;svg._signal=signal;
   svg.style.aspectRatio=`${g.width} / ${g.height}`;
   const defs=node('defs'),clipId=`reveal-${this.uid}-${i}`,clip=node('clipPath',{id:clipId,clipPathUnits:'userSpaceOnUse'});
   clip.append(node('rect',{class:'reveal',x:0,y:0,width:g.width,height:g.height}));defs.append(clip);svg.append(defs,node('rect',{class:'paper-background',width:g.width,height:g.height,fill:'#fffafb'}));
   const grid=gridSpacing(this.record.calibration);
   if(grid){
    const smallId=`grid-${this.uid}-${i}`,bigId=`grid-big-${this.uid}-${i}`;
    const small=node('pattern',{id:smallId,width:grid.x,height:grid.y,patternUnits:'userSpaceOnUse'});
    small.append(node('path',{d:`M ${grid.x} 0 H 0 V ${grid.y}`,fill:'none',stroke:'#eedce1','stroke-width':'.3'}));
    const big=node('pattern',{id:bigId,width:grid.x*5,height:grid.y*5,patternUnits:'userSpaceOnUse'});
    big.append(node('rect',{width:grid.x*5,height:grid.y*5,fill:`url(#${smallId})`}),node('path',{d:`M ${grid.x*5} 0 H 0 V ${grid.y*5}`,fill:'none',stroke:'#dcbdc7','stroke-width':'.5'}));
    defs.append(small,big);svg.append(node('rect',{class:'paper-grid',width:g.width,height:g.height,fill:`url(#${bigId})`}));
   }
   if(signal.box[2]<g.width-24){svg.append(node('rect',{class:'signal-end',x:g.signalEnd,y:0,width:g.width-g.signalEnd,height:g.height,fill:'#ede8df'}),node('line',{x1:g.signalEnd,x2:g.signalEnd,y1:0,y2:g.height,stroke:'#bfb2a0','stroke-dasharray':'2 3','stroke-width':'.6'}));}
   // Digital paths plot every original/generated sample in physical units.
   // Archived illustrations retain their filled pixel outlines separately.
   const group=node('g',{'clip-path':`url(#${clipId})`});
   group.append(node('path',{class:'ecg-trace',d:signal.line??signal.outline,fill:signal.line?'none':'#342f29',stroke:signal.line?'#243044':'none','stroke-width':signal.line?1.1:0,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round','stroke-linecap':'round','fill-rule':'evenodd',transform:`translate(${g.offsetX} ${g.offsetY})`}));svg.append(group);
   if(lead==='source'){
    signal.labels.forEach(([label,x,y])=>{const text=node('text',{x,y,fill:'#594f43','font-size':7});text.textContent=label;svg.append(text);});
   }
   if(this.record.generated||this.record.digital){const zero=node('text',{x:2,y:g.baseline-2,fill:'#71848a','font-size':5});zero.textContent='0';svg.append(zero);}
   svg.append(node('line',{class:'playhead',y1:0,y2:g.height,stroke:'#25857d','stroke-width':'1','vector-effect':'non-scaling-stroke'}));
   cell.append(svg);if(this.record.generated||this.record.digital){const axis=document.createElement('div');axis.className='time-axis';axis.innerHTML='<span>'+this.start.toFixed(1).replace('.',',')+' с</span><span>'+ (this.start+this.window).toFixed(1).replace('.',',')+' с</span>';cell.append(axis);}this.sheet.append(cell);
  });
  this.applyZoom();this.paint();this.drawMarkers();
 }
 applyZoom(){
  if(!this.sheet)return;
  const svgs=[...this.sheet.querySelectorAll('svg')];if(!svgs.length)return;
  const columns=this.layout==='3x4'?4:this.layout==='6x2'?2:1,rows=Math.ceil(svgs.length/columns),g=svgs[0]._geometry;
  const labelWidth=this.native||this.layout==='strip'?0:32;
  const reference=svgs[0]._referenceGeometry;
  // A mobile single-lead reader uses a fixed three-second ruler. Longer
  // windows extend the paper instead of shrinking the ECG or its grid.
  const reading=this.host.classList.contains('expanded')&&this.layout==='single'&&(this.record.generated||this.record.digital)&&matchMedia('(max-width:760px)').matches;
  this.host.classList.toggle('reading-mode',!!reading);
  const referenceWidth=reading?Math.min(3,this.record.duration)*this.record.calibration.pxPerSecond+reference.width-this.referenceData[this.lead].box[2]:reference.width;
  // Scrollbars can appear briefly while SVGs are rebuilt. They must not change
  // the physical scale; use the fixed outer plot budget, then allow zoom to scroll.
  const budget=this.host.closest('.workspace-layout')?.querySelector('.workspace-fit-budget');
  // Panels crop the viewport without refitting the ECG. This budget always
  // has the unobstructed workspace width, including on an initial quiz route.
  const useBudget=budget&&globalThis.getComputedStyle&&matchMedia('(min-width:761px)').matches&&!this.host.classList.contains('expanded');
  const plotWidth=useBudget?budget.clientWidth:this.scroll.offsetWidth??this.scroll.clientWidth,plotHeight=this.scroll.offsetHeight??this.scroll.clientHeight;
  const fit=fitPaper({width:plotWidth-2,height:Number.isFinite(plotHeight)?plotHeight-2:undefined,columns,rows,geometryWidth:referenceWidth,geometryHeight:reference.height,labelWidth,axisHeight:this.record.generated||this.record.digital?16:0});
  this.sheet.style.width=columns*(labelWidth+g.width*fit.scale*this.zoom)+'px';this.q('.plot-region').style.setProperty?.('--paper-width',this.sheet.style.width);
  const spaced=(this.record.generated||this.record.digital)&&columns>1;
  const rowHeight=spaced?Math.max(g.height*fit.scale*this.zoom,(plotHeight-18)/rows):g.height*fit.scale*this.zoom;
  this.sheet.style.height=spaced?rows*rowHeight+16+'px':'';
  this.sheet.style.gridTemplateRows=spaced?'repeat('+rows+', '+rowHeight+'px)':'';
  const grid=gridSpacing(this.record.calibration);
  if(grid){this.sheet.style.setProperty?.('--paper-grid-x',grid.x*fit.scale*this.zoom+'px');this.sheet.style.setProperty?.('--paper-grid-y',grid.y*fit.scale*this.zoom+'px');this.sheet.style.setProperty?.('--paper-grid-major-x',grid.x*5*fit.scale*this.zoom+'px');this.sheet.style.setProperty?.('--paper-grid-major-y',grid.y*5*fit.scale*this.zoom+'px');this.sheet.style.setProperty?.('--paper-grid-stroke',.3*fit.scale*this.zoom+'px');this.sheet.style.setProperty?.('--paper-grid-major-stroke',.5*fit.scale*this.zoom+'px');}
  this.sheet.classList.toggle('spaced-paper',spaced);
  svgs.forEach(svg=>{svg.style.width=svg._geometry.width*fit.scale*this.zoom+'px';svg.style.height=svg._geometry.height*fit.scale*this.zoom+'px';svg.parentElement.style.gridTemplateRows=svg._geometry.height*fit.scale*this.zoom+'px auto';});
  this.applyPan();
 }

 applyPan(){
  const canPan=this.zoom>1;
  if(!canPan){this.panOffset={x:0,y:0};this.scroll.scrollLeft=0;this.scroll.scrollTop=0;this.scroll.classList.remove('is-panning');}
  this.scroll.classList.toggle('pan-enabled',canPan&&this.mode==='pan');
  this.sheet.style.transform=`translate(${this.panOffset.x}px, ${this.panOffset.y}px)`;
  this.syncPlotGlow();
 }
 syncPlotGlow(){
  const region=this.q('.plot-region'),viewport=this.scroll.getBoundingClientRect(),paper=this.sheet.getBoundingClientRect();
  if(!region?.style.setProperty||!Number.isFinite(paper.left)||!Number.isFinite(viewport.left))return;
  // The halo encloses only paper visible inside the viewport, even after zoom/pan.
  const left=clamp(paper.left-viewport.left,0,viewport.width),top=clamp(paper.top-viewport.top,0,viewport.height);
  const right=clamp(paper.right-viewport.left,left,viewport.width),bottom=clamp(paper.bottom-viewport.top,top,viewport.height);
  for(const [name,value] of Object.entries({left,top,width:right-left,height:bottom-top}))region.style.setProperty('--glow-'+name,value+'px');
 }
 resetZoom(){this.zoom=1;this.panOffset={x:0,y:0};this.scroll.scrollLeft=0;this.scroll.scrollTop=0;this.applyZoom();this.drawMarkers();}
 setZoom(z,point){
  const proposed=clamp(z,1,6),next=Math.abs(proposed-1)<1e-6?1:proposed;if(next===this.zoom)return;
  const viewport=this.scroll.getBoundingClientRect(),element=point?.element??this.sheet,before=element.getBoundingClientRect();
  const x=point?.x??(viewport.left??0)+viewport.width/2,y=point?.y??(viewport.top??0)+viewport.height/2;
  const localX=(x-(before.left??0))/before.width,localY=(y-(before.top??0))/before.height;
  this.panOffset={x:0,y:0};this.zoom=next;this.applyZoom();
  if(next<=1){this.drawMarkers();return;}
  const after=element.getBoundingClientRect(),dx=x-((after.left??0)+localX*after.width),dy=y-((after.top??0)+localY*after.height);
  const overflowX=Math.max(0,this.scroll.scrollWidth-this.scroll.clientWidth),overflowY=Math.max(0,this.scroll.scrollHeight-this.scroll.clientHeight);
  if(overflowX>1)this.scroll.scrollLeft=clamp(this.scroll.scrollLeft-dx,0,overflowX);else this.panOffset.x=clamp(dx,-this.scroll.clientWidth/2,this.scroll.clientWidth/2);
  if(overflowY>1)this.scroll.scrollTop=clamp(this.scroll.scrollTop-dy,0,overflowY);else this.panOffset.y=clamp(dy,-this.scroll.clientHeight/2,this.scroll.clientHeight/2);
  this.applyPan();this.drawMarkers();
 }
 svgFor(lead){return [...this.sheet.querySelectorAll('svg')].find(s=>s.dataset.lead===lead);}
 position(e,svg,dragging=false){
  const matrix=svg.getScreenCTM();if(!matrix)return null;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),g=svg._geometry;
  // Empty tails and margins are not an ECG recording.
  if(!dragging&&(p.x<g.signalStart||p.x>g.signalEnd))return null;
  return{x:clamp(p.x,g.signalStart,g.signalEnd),y:clamp(p.y,0,g.height),lead:svg.dataset.lead};
 }
 drawMarkers(){
  this.sheet.querySelectorAll('.mark').forEach(x=>x.remove());
  this.markers.forEach((p,i)=>{const svg=this.svgFor(p.lead);if(!svg)return;const g=svg._geometry,scale=g.width/(svg.getBoundingClientRect().width||1);
   const vertical=node('line',{class:'mark',x1:p.x,x2:p.x,y1:0,y2:g.height,stroke:'#236e8b','stroke-width':1,'vector-effect':'non-scaling-stroke'});
   const horizontal=node('line',{class:'mark',x1:g.signalStart,x2:g.signalEnd,y1:p.y,y2:p.y,stroke:'#236e8b','stroke-dasharray':'3 3','stroke-width':.7,'vector-effect':'non-scaling-stroke'});
   const handle=node('circle',{class:'mark mark-handle',cx:p.x,cy:p.y,r:8*scale,fill:'#236e8b',stroke:'#fffafb','stroke-width':2,'vector-effect':'non-scaling-stroke'});
   for(const el of [vertical,horizontal,handle])el.dataset.marker=i;
   svg.append(vertical,horizontal,handle);
  });
  const snapshot=this.currentMeasurement(),saved=snapshot&&this.savedMeasurement===JSON.stringify(snapshot);
  this.q('.measurement-save').disabled=!snapshot||!!saved;
  this.q('.measurement-save-status').textContent=saved?'Сохранено в этом браузере':'';
  const time=this.q('.measured-time'),amplitude=this.q('.measured-amplitude');
  if(!snapshot){time.textContent='—';amplitude.textContent='—';return;}
  const {result}=snapshot;
  time.textContent=result.seconds===null?'—':formatMeasurement(result.seconds,3)+' с';
  amplitude.textContent=result.millivolts===null?'—':formatMeasurement(result.millivolts,2)+' мВ'+(result.centimeters===null?'':' ('+formatMeasurement(result.centimeters,2)+' см)');

 }
 currentMeasurement(){
  if(this.markers.length!==2)return null;
  const points=this.markers.map(p=>{const svg=this.svgFor(p.lead);return svg?sourcePosition(p,svg._signal,svg._geometry):null;});
  if(points.some(p=>!p)||points[0].lead!==points[1].lead)return null;
  const {seconds,millivolts,centimeters}=measure(...points,this.record.calibration);
  return {points,result:{seconds,millivolts,centimeters}};
 }
 saveMeasurement(){
  const snapshot=this.currentMeasurement();if(this.mode!=='measure'||!snapshot||this.savedMeasurement===JSON.stringify(snapshot))return;
  try{
   const storage=globalThis.localStorage;if(!storage)throw new Error('Storage unavailable');
   const saved=JSON.parse(storage.getItem(measurementStorageKey)??'{"version":1,"measurements":[]}');
   if(saved.version!==1||!Array.isArray(saved.measurements))throw new Error('Invalid measurement storage');
   saved.measurements.push({id:globalThis.crypto?.randomUUID?.()??`${Date.now()}-${this.uid}-${saved.measurements.length}`,recordId:this.record.id,recordLabel:this.record.label,lead:snapshot.points[0].lead,savedAt:new Date().toISOString(),window:{start:this.start,duration:this.window},calibration:{...this.record.calibration},...snapshot});
   storage.setItem(measurementStorageKey,JSON.stringify(saved));
   this.savedMeasurement=JSON.stringify(snapshot);this.drawMarkers();
  }catch{this.q('.measurement-save-status').textContent='Не удалось сохранить. Попробуйте ещё раз.';}
 }
 setExpanded(expanded){
  this.host.classList.toggle('expanded',expanded);
  this.playerDrawer.set(false,{immediate:true});this.q('.lead-picker').open=false;
  const button=this.q('.screen-toggle');button.setAttribute('aria-pressed',String(expanded));
  this.q(expanded?'.viewer-toolbar':'.viewer-heading').append(button);
  button.setAttribute('aria-label',expanded?'Выйти из полноэкранного просмотра':'ЭКГ во весь экран');
  button.innerHTML=icon(expanded?'close':'fullscreen')+'<span>'+ (expanded?'Выйти':'Во весь экран')+'</span>';
  this.applyZoom();this.drawMarkers();
 }
 setWindow(seconds,start=0,{persist=true,resume=this.playing}={}){
  if(!(this.record.generated||this.record.digital))return;
  this.pause();this.window=clamp(seconds,1,this.record.duration);this.start=clamp(start,0,this.record.duration-this.window);
  this.q('.duration-chip').textContent=this.window+' с';this.q('.window-start').max=this.record.duration-this.window;this.q('.window-start').value=this.start;this.q('.window-readout').textContent=this.start.toFixed(1).replace('.',',')+' с';
  this.data=sampleTraces(this.record,this.start,this.window);this.maxWidth=Math.max(...Object.values(this.data).map(signal=>signal.box[2]));this.duration=this.maxWidth/100;this.elapsed=this.duration;this.markers=[];
  this.host.querySelectorAll('[data-window]').forEach(button=>button.setAttribute('aria-pressed',+button.dataset.window===this.window));if(persist){this.preferredWindow=this.window;savePlaybackPreferences(this);}this.draw();if(resume)this.play();
 }
 beginQuiz(){
  if(this.record.generated||this.record.digital){
   this.quizSnapshot??={window:this.window,start:this.start};
   this.setWindow(this.record.duration,0,{persist:false,resume:false});
   [...this.host.querySelectorAll('[data-window]'),this.q('.window-start')].filter(Boolean).forEach(control=>{control.disabled=true;control.title='В тесте показана вся запись';});
  }
  this.showAll();
 }
 endQuiz(){
  if(!this.quizSnapshot)return;const saved=this.quizSnapshot;delete this.quizSnapshot;
  this.setWindow(saved.window,saved.start,{persist:false,resume:false});[...this.host.querySelectorAll('[data-window]'),this.q('.window-start')].filter(Boolean).forEach(control=>{control.disabled=false;control.title='';});
 }
 showAll(){this.pause();this.elapsed=this.duration;this.paint();}
 play(){
  if(this.mode==='measure'){this.mode='pan';this.markers=[];this.drawMarkers();this.q('.ruler').setAttribute('aria-pressed','false');this.q('.measurement-bar').hidden=true;this.scroll.classList.remove('measuring');this.applyZoom();}
  if(this.elapsed>=this.duration)this.elapsed=0;this.playing=true;this.q('.play').innerHTML=icon('pause')+'<span>Пауза</span>';this.q('.play').setAttribute('aria-label','Приостановить ЭКГ');
  this.lastFrame=performance.now();cancelAnimationFrame(this.frame);
  const tick=now=>{if(!this.playing)return;this.elapsed=Math.min(this.duration,this.elapsed+Math.min(now-this.lastFrame,100)/1000*this.speed);this.lastFrame=now;this.paint();
   if(this.elapsed>=this.duration){if(this.q('.repeat').checked){this.elapsed=0;this.paint();this.frame=requestAnimationFrame(tick);}else{this.pause();this.paint();}}else this.frame=requestAnimationFrame(tick);
  };this.paint();this.frame=requestAnimationFrame(tick);
 }
 playbackState(){return {recordId:this.record.id,time:this.start+this.elapsed,start:this.start,duration:this.duration,speed:this.speed,playing:this.playing};}
 notifyPlayback(){const state=this.playbackState();this.playbackListeners.forEach(listener=>listener(state));}
 subscribePlayback(listener){this.playbackListeners.add(listener);listener(this.playbackState());return ()=>this.playbackListeners.delete(listener);}
 seekPlayback(time){this.pause();this.elapsed=clamp(time-this.start,0,this.duration);this.paint();}
 setPlaybackSpeed(speed){if(!this.playbackSpeeds.includes(speed))return;this.speed=speed;this.q('.play-speed').value=String(speed);syncControls(this.host);savePlaybackPreferences(this);this.notifyPlayback();}
 pause(){this.playing=false;cancelAnimationFrame(this.frame);const b=this.q('.play');if(b){b.innerHTML=icon('player-start')+'<span>Старт</span>';b.setAttribute('aria-label','Воспроизвести ЭКГ');}this.sheet?.querySelectorAll('.playhead').forEach(el=>el.style.display=this.persistentCursor?'':'none');this.notifyPlayback();}
 paint(){
  const progress=this.elapsed/this.duration;
  this.sheet.querySelectorAll('svg').forEach(svg=>{const g=svg._geometry,s=svg._signal,x=revealPosition(progress,s,g,this.record.calibration,this.maxWidth);
   // Reveal all synchronous traces at the same recording time; paper stays static.
   svg.querySelector('.reveal').setAttribute('width',this.fullSignal||this.mode==='measure'||progress>=1?g.width:clamp(x,g.signalStart,g.width));
   const cursor=svg.querySelector('.playhead');cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);cursor.style.display=(!this.playing&&!this.persistentCursor)||x>=g.signalEnd?'none':'';
  });
  this.q('.play-position').value=Math.round(progress*1000);
  this.q('.play-time').textContent=this.record.calibration?.pxPerSecond?((this.record.generated||this.record.digital?this.start:0)+this.elapsed).toFixed(1).replace('.',',')+' с':Math.round(progress*100)+'%';
  this.q('.play-total').textContent=this.record.calibration?.pxPerSecond?'/ '+formatMeasurement((this.record.generated||this.record.digital?this.start:0)+this.duration,1)+' с':'/ 100%';
  this.notifyPlayback();
 }
 destroy(){this.pause();this.playbackListeners.clear();this.resize?.disconnect();this.playerDrawer?.dispose();this.abort.abort();}
}
