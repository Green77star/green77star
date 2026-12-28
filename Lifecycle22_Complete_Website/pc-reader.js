(()=>{
'use strict';
const base=new URL('./pdfjs/',document.baseURI).href;
let library,docPromise,loadTask,docUrl,active,task,sequence=0,observer,resizeTimer;
function getLibrary(){
 if(!library)library=import('./pdfjs/pdf.min.mjs').then(lib=>{lib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';return lib;}).catch(e=>{library=null;throw e});
 return library;
}
function cancel(){sequence++;if(task){task.cancel();task=null;}clearTimeout(resizeTimer);}
function close(){
 cancel();active=null;observer?.disconnect();observer=null;
 if(loadTask){loadTask.destroy().catch(()=>{});loadTask=null;}
 docPromise=null;docUrl=null;
}
function getDoc(url){
 if(docUrl===url&&docPromise)return docPromise;
 if(loadTask){loadTask.destroy().catch(()=>{});loadTask=null;}
 docUrl=url;
 const promise=getLibrary().then(lib=>{
  if(docUrl!==url||docPromise!==promise)throw new Error('Edition changed');
  loadTask=lib.getDocument({url,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/',iccUrl:base+'iccs/',isEvalSupported:false});
  return loadTask.promise;
 });
 docPromise=promise;return promise;
}
function linkAnnotation(a,v,layer){
 if(a.subtype!=='Link'||!a.rect||!a.url)return;
 let u;try{u=new URL(a.url,document.baseURI)}catch{return}
 if(!['https:','http:','mailto:'].includes(u.protocol))return;
 const [x1,y1,x2,y2]=v.convertToViewportRectangle(a.rect);
 const link=document.createElement('a');
 link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';
 link.title=a.title||u.href;link.setAttribute('aria-label',a.title||'Open travel source: '+u.hostname);
 link.style.cssText='left:'+Math.min(x1,x2)+'px;top:'+Math.min(y1,y2)+'px;width:'+Math.abs(x2-x1)+'px;height:'+Math.abs(y2-y1)+'px';
 layer.append(link);
}
async function render(ctx){
 cancel();const id=sequence, valid=()=>active===ctx&&sequence===id;
 const {stage,n,url,fallback}=ctx;
 const msg=document.createElement('p');msg.className='pc-loading';msg.setAttribute('role','status');msg.textContent='Loading landscape page '+n+'…';
 stage.replaceChildren(msg);
 try{
  const doc=await getDoc(url);if(!valid())return;
  const pdfPage=await doc.getPage(n);if(!valid())return;
  const original=pdfPage.getViewport({scale:1});
  const w=Math.max(1,stage.clientWidth-12),h=Math.max(1,stage.clientHeight-12);
  const fit=Math.min(w/original.width,h/original.height);
  const v=pdfPage.getViewport({scale:fit});
  const ratio=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(6500000/(v.width*v.height)));
  const sheet=document.createElement('section');sheet.className='pc-sheet';sheet.id='book-page-'+n;sheet.dataset.page=String(n);sheet.setAttribute('aria-label','Landscape page '+n+' of '+doc.numPages);
  sheet.style.width=v.width+'px';sheet.style.height=v.height+'px';
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width*ratio);canvas.height=Math.ceil(v.height*ratio);canvas.style.width=v.width+'px';canvas.style.height=v.height+'px';canvas.setAttribute('aria-hidden','true');
  const layer=document.createElement('div');layer.className='pc-link-layer';
  const text=document.createElement('div');text.className='visually-hidden';
  sheet.append(canvas,layer,text);
  task=pdfPage.render({canvas,viewport:v,transform:[ratio,0,0,ratio,0,0]});await task.promise;
  if(!valid())return;task=null;
  const [annotations,content]=await Promise.all([pdfPage.getAnnotations({intent:'display'}),pdfPage.getTextContent()]);if(!valid())return;
  annotations.forEach(a=>linkAnnotation(a,v,layer));
  text.textContent=content.items.map(i=>i.str||'').join(' ');
  stage.replaceChildren(sheet);
  ctx.size=stage.clientWidth+':'+stage.clientHeight;
 }catch(e){
  if(valid()&&e?.name!=='RenderingCancelledException'){console.error('Landscape PDF view:',e);fallback();}
 }
}
function show(url,n,stage,fallback){
 const ctx={url,n,stage,fallback,size:stage.clientWidth+':'+stage.clientHeight};
 active=ctx;
 observer?.disconnect();observer=new ResizeObserver(()=>{
  if(active!==ctx||ctx.size===stage.clientWidth+':'+stage.clientHeight)return;
  ctx.size=stage.clientWidth+':'+stage.clientHeight;
  clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(active===ctx)render(ctx);},130);
 });observer.observe(stage);
 render(ctx);
}
window.roamPC={show,close};
})();
