(()=>{
'use strict';
const $=id=>document.getElementById(id);
const dlg=$('reader'),view=$('reader-viewport'),stack=$('reader-pages'),msg=$('reader-message'),num=$('reader-number');
const base=new URL('./pdfjs/',document.baseURI).href;
let libPromise,loadingTask,pdf,slots=[],pageNo=1,zoom=1,token=0,layoutId=0,resizeTimer,frame=0,activeRenders=0,origWidth=0,origHeight=0,slotH=0,slotW=0,viewportKey='';
const GAP=12, MAX_RENDER=2;
function loadLib(){
 if(!libPromise)libPromise=import('./pdfjs/pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';return m}).catch(e=>{libPromise=null;throw e});
 return libPromise;
}
function busy(text){msg.textContent=text;msg.hidden=false;stack.hidden=true}
function controls(){
 if(document.activeElement!==num)num.value=pageNo;
 num.max=pdf?.numPages||1;
 $('reader-total').textContent='/ '+(pdf?.numPages||'–');
 $('reader-prev').disabled=!pdf||pageNo<=1;$('reader-next').disabled=!pdf||pageNo>=(pdf?.numPages||0);
 $('reader-zoom').textContent=zoom===1?'Zoom':'Fit';$('reader-zoom').setAttribute('aria-label',zoom===1?'Zoom in':'Fit page');$('reader-zoom').disabled=!pdf;
}
function linkAnnotation(a,v,layer,doc){
 if(a.subtype!=='Link'||!a.rect||(!a.url&&!a.dest))return;
 const [x1,y1,x2,y2]=v.convertToViewportRectangle(a.rect);
 const el=document.createElement('a');
 el.style.cssText='left:'+Math.min(x1,x2)+'px;top:'+Math.min(y1,y2)+'px;width:'+Math.abs(x2-x1)+'px;height:'+Math.abs(y2-y1)+'px';
 if(a.url){
  let u;try{u=new URL(a.url,document.baseURI)}catch{return}
  if(!['https:','http:','mailto:'].includes(u.protocol))return;
  el.href=u.href;el.target='_blank';el.rel='noopener noreferrer';el.setAttribute('aria-label',a.title||'Open source: '+u.hostname);el.title=a.title||u.href;
 }else{
  el.href='#';el.setAttribute('aria-label','Go to linked page');
  el.addEventListener('click',async e=>{e.preventDefault();try{
   const d=typeof a.dest==='string'?await doc.getDestination(a.dest):a.dest;
   if(!d||doc!==pdf)return;
   const idx=typeof d[0]==='number'?d[0]:await doc.getPageIndex(d[0]);go(idx+1);
  }catch{}});
 }
 layer.append(el);
}
function clearSlot(slot){
 ++slot.gen;if(slot.task){slot.task.cancel();slot.task=null}
 if(slot.canvas){slot.canvas.width=1;slot.canvas.height=1;slot.canvas.remove();slot.canvas=null}
 slot.links.replaceChildren();slot.text.textContent='';
 slot.placeholder.hidden=false;slot.placeholder.textContent='Page '+slot.n;slot.state='idle';
}
function clearLayout(){
 ++layoutId;
 for(const slot of slots)clearSlot(slot);
 slots=[];stack.replaceChildren();
}
function makeSlot(n){
 const el=document.createElement('section');el.className='reader-sheet';el.setAttribute('aria-label','Page '+n);
 el.style.width=slotW+'px';el.style.height=slotH+'px';
 const placeholder=document.createElement('div');placeholder.className='reader-placeholder';placeholder.textContent='Page '+n;
 const layer=document.createElement('div');layer.className='reader-link-layer';
 const text=document.createElement('div');text.className='sr-only';
 el.append(placeholder,layer,text);stack.append(el);
 return {n,el,placeholder,links:layer,text,canvas:null,task:null,gen:0,state:'idle'};
}
function scrollPosition(n){return Math.max(0,(n-1)*(slotH+GAP));}
function currentPage(){
 if(!slots.length)return 1;
 const point=view.scrollTop+Math.min(view.clientHeight*.30,slotH*.45);
 return Math.max(1,Math.min(slots.length,Math.floor(point/(slotH+GAP))+1));
}
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;pump()})}
function pump(){
 if(!pdf||!dlg.open||!slots.length)return;
 pageNo=currentPage();controls();
 const top=Math.max(1,Math.floor(view.scrollTop/(slotH+GAP))+1);
 const bottom=Math.min(slots.length,Math.floor((view.scrollTop+view.clientHeight)/(slotH+GAP))+1);
 const nearStart=Math.max(1,top-1),nearEnd=Math.min(slots.length,bottom+2);
 for(const s of slots){
  if((s.n<nearStart-2||s.n>nearEnd+2)&&(s.state==='ready'||s.state==='loading'))clearSlot(s);
 }
 const order=[];
 for(let n=top;n<=bottom;n++)order.push(n);
 for(let n=bottom+1;n<=nearEnd;n++)order.push(n);
 for(let n=top-1;n>=nearStart;n--)order.push(n);
 for(const n of order){
  if(activeRenders>=MAX_RENDER)break;
  const s=slots[n-1];if(s?.state==='idle')renderSlot(s);
 }
}
async function renderSlot(s){
 const doc=pdf,id=layoutId,g=++s.gen;
 s.state='loading';s.placeholder.textContent='Loading page '+s.n+'…';activeRenders++;
 const valid=()=>dlg.open&&doc===pdf&&id===layoutId&&g===s.gen;
 try{
  const p=await doc.getPage(s.n);if(!valid())return;
  const v=p.getViewport({scale:slotW/origWidth});
  const ratio=Math.min(window.devicePixelRatio||1,2.3,Math.sqrt(3500000/(v.width*v.height)));
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(v.width*ratio);canvas.height=Math.ceil(v.height*ratio);
  canvas.style.width=v.width+'px';canvas.style.height=v.height+'px';canvas.setAttribute('aria-hidden','true');
  s.canvas=canvas;s.el.insertBefore(canvas,s.links);
  s.task=p.render({canvas,viewport:v,transform:[ratio,0,0,ratio,0,0]});
  await s.task.promise;
  if(!valid())return;
  s.task=null;s.placeholder.hidden=true;s.state='ready';
  const [annotations,text]=await Promise.all([p.getAnnotations({intent:'display'}),p.getTextContent()]);
  if(!valid())return;
  annotations.forEach(a=>linkAnnotation(a,v,s.links,doc));
  s.text.textContent='Page '+s.n+' of '+doc.numPages+'. '+text.items.map(i=>i.str||'').join(' ');
 }catch(e){
  if(valid()&&e?.name!=='RenderingCancelledException'){
   s.state='error';s.placeholder.hidden=false;s.placeholder.textContent='Could not display page '+s.n+' (download the PDF if needed).';console.error('YEARSCAPE PDF render:',e);
  }
 }finally{activeRenders=Math.max(0,activeRenders-1);schedule()}
}
function layout(at=pageNo){
 if(!pdf||!dlg.open)return;
 clearLayout();
 const w=Math.max(100,view.clientWidth-16),h=Math.max(100,view.clientHeight-16);
 // On phones use the full available width; on desktop fit a single page to the screen.
 const fit=view.clientWidth<=680?w/origWidth:Math.min(w/origWidth,h/origHeight);
 slotW=Math.floor(origWidth*fit*zoom);slotH=origHeight*slotW/origWidth;
 stack.style.width=slotW<=w?'100%':slotW+'px';
 for(let n=1;n<=pdf.numPages;n++)slots.push(makeSlot(n));
 msg.hidden=true;stack.hidden=false;
 viewportKey=view.clientWidth+':'+view.clientHeight;
 view.scrollTop=scrollPosition(at);view.scrollLeft=Math.max(0,(slotW-w)/2);
 pageNo=at;controls();schedule();
}
function go(p){
 if(!pdf||!slots.length)return;
 const n=Math.max(1,Math.min(pdf.numPages,Math.trunc(Number(p))||1));
 num.value=n;pageNo=n;view.scrollTop=scrollPosition(n);controls();schedule();
}
async function open(book,format){
 if(dlg.open)return;
 const local=++token;clearLayout();pageNo=1;zoom=1;pdf=null;num.value=1;
 const url=format==='mobile'?book.mobile:book.pc;
 $('reader-title').textContent=book.year+' · '+book.category;$('reader-format').textContent=format==='mobile'?'Mobile edition':'PC edition';$('reader-download').href=url;
 busy('Loading edition…');controls();dlg.showModal();
 try{
  const lib=await loadLib();if(local!==token||!dlg.open)return;
  const task=lib.getDocument({url,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/',iccUrl:base+'iccs/',isEvalSupported:false});
  loadingTask=task;const current=await task.promise;
  if(local!==token||!dlg.open){current.destroy();return}
  const first=await current.getPage(1);if(local!==token||!dlg.open)return;
  const v=first.getViewport({scale:1});origWidth=v.width;origHeight=v.height;pdf=current;layout(1);
 }catch(e){if(local!==token||!dlg.open)return;console.error('YEARSCAPE PDF open:',e);busy('Could not load the edition in the reader. Tap PDF to download it.')}
}
$('reader-close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{
 ++token;clearTimeout(resizeTimer);clearLayout();if(loadingTask){loadingTask.destroy().catch(()=>{});loadingTask=null}pdf=null;
});
$('reader-prev').onclick=()=>go(pageNo-1);$('reader-next').onclick=()=>go(pageNo+1);
$('reader-zoom').onclick=()=>{if(pdf){const at=pageNo;zoom=zoom===1?1.65:1;layout(at)}};
num.addEventListener('change',()=>go(num.value));num.addEventListener('keydown',e=>{if(e.key==='Enter'){go(num.value);num.blur()}});
view.addEventListener('scroll',schedule,{passive:true});
dlg.addEventListener('keydown',e=>{
 if(e.target===num||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft'){e.preventDefault();go(pageNo-1)}
 if(e.key==='ArrowRight'){e.preventDefault();go(pageNo+1)}
});
new ResizeObserver(()=>{if(!dlg.open||!pdf||viewportKey===view.clientWidth+':'+view.clientHeight)return;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>layout(pageNo),150)}).observe(view);
window.yearscapeReader={open};
})();
