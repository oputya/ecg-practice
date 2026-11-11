// Offline DOM fixture: this is not a browser or CSS/layout validation.
import assert from 'node:assert/strict';
import {EcgViewer} from '../dist/ecg-viewer.js';
export class Element {
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attributes={};this.style={};this.dataset={};this.events={};this.clientWidth=1100;this.scrollLeft=0;this.scrollTop=0;this.value='';this.checked=false;}
 setAttribute(name,value){this.attributes[name]=String(value);if(name==='class')this.className=String(value);if(name.startsWith('data-'))this.dataset[name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);}
 getAttribute(name){return this.attributes[name]??null;}
 removeAttribute(name){delete this.attributes[name];}
 get parentNode(){return this.parent;}get parentElement(){return this.parent;}get ownerDocument(){return globalThis.document;}
 get id(){return this.getAttribute('id')??'';}set id(value){this.setAttribute('id',value);}
 get childNodes(){return this.children;}
 get textContent(){return (this._text??'')+this.children.map(c=>c.textContent??'').join('');}set textContent(value){this._text=String(value??'');this.children=[];this.html='';}
 contains(target){for(let el=target;el;el=el.parent)if(el===this)return true;return false;}
 focus(){document.activeElement=this;}
 dispatchEvent(event){this.fire(event.type);return true;}
 insertBefore(el,before){el.parent=this;this.children.splice(this.children.indexOf(before),0,el);}
 showModal(){this.open=true;}close(){this.open=false;}
 append(...els){for(const el of els){if(el.parent)el.remove();el.parent=this;this.children.push(el);}}
 remove(){this.parent.children=this.parent.children.filter(el=>el!==this);}
 get className(){return this.attributes.class??'';}set className(v){this.attributes.class=v;}
 get classList(){return {add:(...names)=>{this.className=[...new Set([...this.className.split(' ').filter(Boolean),...names])].join(' ');},toggle:(name,force)=>{const classes=new Set(this.className.split(' ').filter(Boolean));const enabled=force??!classes.has(name);if(enabled)classes.add(name);else classes.delete(name);this.className=[...classes].join(' ');return enabled;},contains:name=>this.className.split(' ').includes(name),remove:(...names)=>this.className=this.className.split(' ').filter(s=>!names.includes(s)).join(' ')};}
 matches(selector){const parts=selector.trim().split(/\s+/);if(parts.length>1){if(!this.matches(parts.at(-1)))return false;let parent=this.parent;for(let i=parts.length-2;i>=0;i--){while(parent&&!parent.matches(parts[i]))parent=parent.parent;if(!parent)return false;parent=parent.parent;}return true;}if(selector.startsWith('#'))return this.getAttribute('id')===selector.slice(1);if(selector.startsWith('.'))return this.className.split(' ').includes(selector.slice(1));if(selector.startsWith('['))return this.getAttribute(selector.slice(1,-1))!==null;return this.tagName===selector;}
 closest(selector){for(let el=this;el;el=el.parent)if(el.matches(selector))return el;return null;}
 querySelectorAll(selector){return this.children.flatMap(el=>[...(el.matches(selector)?[el]:[]),...el.querySelectorAll(selector)]);}
 querySelector(selector){return this.querySelectorAll(selector)[0]??null;}
 get innerHTML(){return this.html??'';}
 set innerHTML(html){
  this.html=html;this._text='';this.children=[];const stack=[this],voids=new Set(['input','br']);let last=0;
  for(const match of html.matchAll(/<\/?([a-z][\w-]*)\b([^>]*)>/gi)){
   const text=html.slice(last,match.index);last=match.index+match[0].length;if(text.trim())stack.at(-1)._text=(stack.at(-1)._text??'')+text.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
   if(match[0].startsWith('</')){stack.pop();continue;}
   const el=new Element(match[1]);
   for(const attr of match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)){el.setAttribute(attr[1],attr[2]??'');if(attr[1]==='value')el.value=attr[2];if(attr[1]==='checked')el.checked=true;}
   stack.at(-1).append(el);if(!voids.has(el.tagName)&&!match[0].endsWith('/>'))stack.push(el);
  }
  this.querySelectorAll('select').forEach(el=>{el.value=(el.querySelectorAll('option').find(o=>o.getAttribute('selected')!==null)??el.querySelector('option'))?.value??'';});
 }
 addEventListener(type,fn,options={}){(this.events[type]??=[]).push({fn,signal:options.signal});}
 fire(type,extra={}){const e={target:this,button:0,pointerId:1,clientX:40,clientY:40,preventDefault(){},stopPropagation(){},...extra};for(const {fn,signal}of this.events[type]??[])if(!signal?.aborted)fn(e);this['on'+type]?.(e);}
 getBoundingClientRect(){return {width:500,height:200};}
 getScreenCTM(){return {inverse:()=>({})};}
 setPointerCapture(){this.captured=true;}
 scrollBy(x,y){this.scrollLeft+=x;this.scrollTop+=y;}
}
export let frames,frameId,clock;
export function setup(record,mobile=false,options={autoplay:false}){
 frames=new Map();frameId=0;clock=0;
 globalThis.document=new Element('document');
 Object.defineProperty(document,'body',{get(){return this.querySelector('body')??this;}});
 globalThis.Element=Element;
 document.createElement=tag=>new Element(tag);document.createElementNS=(_,tag)=>new Element(tag);
 globalThis.matchMedia=query=>({matches:mobile&&query.includes('max-width')});
 globalThis.ResizeObserver=class{constructor(callback){this.callback=callback;}observe(){}disconnect(){}};
 globalThis.requestAnimationFrame=fn=>{frames.set(++frameId,fn);return frameId;};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 globalThis.DOMPoint=class{constructor(x,y){this.x=x;this.y=y;}matrixTransform(){return this;}};
 const host=new Element();return new EcgViewer(host,record,options);
}
// play/seek can reset lastFrame to performance.now(). Start the next synthetic
// frame at that current base, rather than reusing a stale pre-pause test clock.
export function advance(viewer,ms=100){const fn=frames.get(viewer.frame);assert.ok(fn);frames.delete(viewer.frame);clock=viewer.lastFrame+ms;fn(clock);}

