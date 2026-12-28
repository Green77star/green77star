(function(){
'use strict';
const findTrack=id=>window.ROULETTE_TRACKS?.find(x=>x.id===id);
const findMood=id=>window.ROULETTE_MOODS?.find(x=>x.id===id)||window.ROULETTE_MOODS?.[0];
// Request a small external browser window only when the visitor explicitly clicks.
function smallYouTubeWindow(url, sourceWindow=window){
  try{
    const s=sourceWindow.screen, aw=s.availWidth||s.width, ah=s.availHeight||s.height;
    if(aw<851||sourceWindow.matchMedia('(pointer: coarse)').matches)return false;
    const width=Math.min(480,Math.max(350,Math.floor(aw*.34)));
    const height=Math.min(360,Math.max(270,Math.floor(ah*.43)));
    const x=Number.isFinite(s.availLeft)?s.availLeft:0;
    const y=Number.isFinite(s.availTop)?s.availTop:0;
    sourceWindow.open(url,'_blank','popup=yes,noopener,noreferrer,width='+width+',height='+height+',left='+Math.max(x,x+aw-width-16)+',top='+(y+18));
    return true;
  }catch{return false}
}
window.openRouletteYouTubePopup=smallYouTubeWindow;
function render(doc, data, onReturn, floatMode){
  const m=findMood(data.mood),t=findTrack(data.track);
  doc.title='Music Roulette · Companion';
  doc.documentElement.style.setProperty('--mini-accent',m?.accent||'#ffbd68');
  doc.documentElement.style.setProperty('--mini-accent2',m?.accent2||'#ff467b');
  if(!doc.querySelector('link[data-mini-style]')){
    const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('/green77star/music-roulette/companion.css?v=2',location.origin).href;link.dataset.miniStyle='true';doc.head.append(link);
  }
  const el=(tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
  const card=el('main','mini-card');
  const brand=el('button','mini-brand');brand.type='button';brand.title='Return to full Music Roulette';brand.append(el('i','mini-disc'),el('span','','MUSIC'),el('span','','ROULETTE'));brand.addEventListener('click',onReturn);card.append(brand);
  card.append(el('h1','mini-song',t?.title||'Ready for your next spin?'));
  card.append(el('p','mini-caption',t?m.label+' · '+t.album:m?.title||'Spin your mood'));
  const actions=el('div','mini-actions');
  if(t){
    const a=el('a','mini-watch','▶ Watch on YouTube');a.href=t.url;a.target='_blank';a.rel='noopener noreferrer';a.addEventListener('click',e=>{if(smallYouTubeWindow(t.url,doc.defaultView||window))e.preventDefault()});actions.append(a);
  }
  const back=el('button','mini-return','Return to wheel');back.type='button';back.addEventListener('click',onReturn);actions.append(back);card.append(actions);
  card.append(el('p','mini-note',floatMode?'Drag this shortcut to the bottom':'Return using the Roulette banner'));
  doc.body.replaceChildren(card);
}
window.renderRouletteCompanion=render;
if(document.body?.dataset?.companion==='true'){
 const params=new URLSearchParams(location.search);
 let data={mood:params.get('mood')||'lively',track:params.get('track')||''};
 const back=()=>{try{if(window.opener&&!window.opener.closed&&window.opener.location.origin===location.origin){window.opener.focus();window.close();return}}catch{}location.href='/green77star/music-roulette/roulette.html'};
 const update=()=>render(document,data,back,false);
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==window.opener||e.data?.type!=='roulette-companion-update')return;data={mood:e.data.mood,track:e.data.track};update()});
 update();
}
})();
