(() => {
'use strict';
const T=Object.fromEntries(window.ROULETTE_TRACKS.map(t=>[t.id,t])), moods=window.ROULETTE_MOODS;
const $=id=>document.getElementById(id);
const palettes={lively:['#e84470','#db8027','#326ea8','#815ac9','#229b88','#bc497e','#c58c23'],romantic:['#ae3d79','#cd7047','#8a65c0','#be3c60','#7065b6','#ad417d','#c98d42'],reflective:['#6659ac','#327b9b','#5361a5','#9872b9','#3b8d89','#6b5792','#3a729b'],exciting:['#c43583','#815deb','#287fce','#a9b42f','#d86430','#5740b4','#27998a'],chill:['#3b9a90','#467eac','#5a8f69','#5d8eb0','#a8804b','#378eac','#7395a0'],soulful:['#b78039','#9a4b57','#a07532','#488976','#ae693f','#8f5a78','#ba8b3d']};
const getPalette=()=>palettes[mood.id];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const canvas=$('wheel'), ctx=canvas.getContext('2d');
const DURATION=10000; let mood=moods[0], rotation=0, busy=false, raf=0, selected=null, recent=[], reduceMotion=reduced.matches, compact=false, pipSpace=false, companion=null, companionMode=null, pipUnavailable=false;
const read=(k,fallback)=>{try{const val=JSON.parse(localStorage.getItem(k));return val??fallback}catch{return fallback}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let saved=read('roulette-history-v1',[]);if(Array.isArray(saved))recent=saved.filter(x=>x&&T[x.id]&&moods.some(m=>m.id===x.mood)).slice(0,8);
const preferred=read('roulette-mood-v1','lively');const artCache={};
for(const m of moods){const im=new Image();im.src='art/'+m.id+'.webp';artCache[m.id]=im}
function text(el,val){el.textContent=val}
function show(el,flag){el.hidden=!flag}
function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function link(t){const a=make('a','track-link','YouTube');a.href=t.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Open '+t.title+' on YouTube');return a}
function draw(){
 const cx=400, cy=400, outer=378, inner=113, count=mood.tracks.length, step=2*Math.PI/count, palette=getPalette();
 ctx.clearRect(0,0,800,800);
 ctx.save();ctx.translate(cx,cy);
 ctx.beginPath();ctx.arc(0,0,397,0,2*Math.PI);ctx.fillStyle='#14101e';ctx.fill();
 const rim=ctx.createLinearGradient(-400,-400,400,400);rim.addColorStop(0,'#fff6bd');rim.addColorStop(.24,mood.accent);rim.addColorStop(.52,mood.accent2);rim.addColorStop(.8,'#312442');rim.addColorStop(1,'#fdf5c5');
 ctx.beginPath();ctx.arc(0,0,391,0,2*Math.PI);ctx.strokeStyle=rim;ctx.lineWidth=10;ctx.stroke();
 // Each slice is centered on the fixed top pointer at a unique rotation.
 for(let i=0;i<count;i++){
  const a=-Math.PI/2+i*step, start=a-step/2,end=a+step/2;
  ctx.beginPath();ctx.arc(0,0,outer,start,end);ctx.arc(0,0,inner,end,start,true);ctx.closePath();
  const grad=ctx.createRadialGradient(0,0,inner,0,0,outer);
  grad.addColorStop(0,'#2a173e');grad.addColorStop(.45,palette[i%palette.length]);grad.addColorStop(1,palette[i%palette.length]);ctx.fillStyle=grad;ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle='#fdf5ebce';ctx.stroke();
  ctx.save();ctx.clip();ctx.globalAlpha=.09;for(let r=inner+20;r<outer;r+=11){ctx.beginPath();ctx.arc(0,0,r,start,end);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()}ctx.globalAlpha=1;ctx.restore();
  const title=T[mood.tracks[i]].title;
  ctx.save();ctx.rotate(a);
  if(Math.cos(a)<-.01){ctx.rotate(Math.PI);ctx.translate(-265,0)}else{ctx.translate(265,0)}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.shadowColor='#110719';ctx.shadowBlur=3;ctx.shadowOffsetY=2;
  const words=title.replace(' (King Version)','').split(' ');let lines=[],line='';
  for(const w of words){if(line && (line+' '+w).length>14){lines.push(line);line=w}else line+=(line?' ':'')+w}if(line)lines.push(line);
  const max=lines.length>2?22:26;ctx.font='800 '+max+'px system-ui,sans-serif';
  lines.forEach((s,j)=>ctx.fillText(s,0,(j-(lines.length-1)/2)*(max+2),192));ctx.restore();
 }
 // Polished record rim and visible precision ticks.
 for(let i=0;i<84;i++){const a=i*Math.PI/42;ctx.beginPath();ctx.moveTo(Math.cos(a)*381,Math.sin(a)*381);ctx.lineTo(Math.cos(a)*388,Math.sin(a)*388);ctx.strokeStyle=i%7===0?'#ffe9af':'#ffffff9a';ctx.lineWidth=i%7===0?2:1;ctx.stroke()}
 ctx.beginPath();ctx.arc(0,0,116,0,2*Math.PI);ctx.fillStyle='#2d173c';ctx.fill();ctx.strokeStyle='#fff5e2';ctx.lineWidth=4;ctx.stroke();
 ctx.restore();canvas.setAttribute('aria-label',mood.label+' song wheel: '+mood.tracks.map(id=>T[id].title).join(', '));
}
function renderMoods(){
 $('moods').replaceChildren();
 moods.forEach(m=>{
  const b=make('button','mood-btn');b.type='button';b.style.setProperty('--chip',m.accent);b.setAttribute('aria-pressed',String(m.id===mood.id));b.dataset.mood=m.id;
  const symbol=make('span','symbol',m.icon);symbol.setAttribute('aria-hidden','true');b.append(symbol,make('span','',m.label));b.addEventListener('click',()=>setMood(m.id));$('moods').append(b);
 });
}
function renderQueue(){
 const palette=getPalette();$('queue').replaceChildren();text($('pool-size'),mood.tracks.length+' tracks');text($('track-count'),mood.tracks.length+' tracks');
 mood.tracks.forEach((id,i)=>{const t=T[id],item=make('li','track-item'+(selected?.id===id?' current':''));const bar=make('span','track-swatch');bar.style.background=palette[i%palette.length];bar.setAttribute('aria-hidden','true');const name=make('div','track-name');name.append(make('b','',t.title),make('small','',t.album+' · '+t.year));item.append(bar,name,link(t));$('queue').append(item)});
}
function renderHistory(){
 const box=$('history');box.replaceChildren();show($('clear-history'),recent.length>0);
 if(!recent.length){box.append(make('p','empty','Your first discovery is one spin away.'));return;}
 recent.slice(0,5).forEach(entry=>{const t=T[entry.id],m=moods.find(m=>m.id===entry.mood);const item=make('div','track-item');const swatch=make('span','track-swatch');swatch.style.background=m.accent;const name=make('div','track-name');name.append(make('b','',t.title),make('small','',m.label+' · '+t.album));item.append(swatch,name,link(t));box.append(item)});
}
function savePiPState(){
 try{sessionStorage.setItem('roulette-pip-resume',JSON.stringify({mood:mood.id,track:selected?.id||'',compact:true}))}catch{}
}
function readPiPState(){
 try{return JSON.parse(sessionStorage.getItem('roulette-pip-resume')||'null')}catch{return null}
}
function clearPiPState(){try{sessionStorage.removeItem('roulette-pip-resume')}catch{}}
function saveSwipeState(){
 if(!selected)return;
 try{sessionStorage.setItem('roulette-swipe-return',JSON.stringify({mood:mood.id,track:selected.id,compact,pipSpace}))}catch{}
}
function takeSwipeState(){
 try{
  const data=JSON.parse(sessionStorage.getItem('roulette-swipe-return')||'null');
  sessionStorage.removeItem('roulette-swipe-return');
  return data;
 }catch{return null}
}
function resetReveal(){
 selected=null; text($('reveal-badge'),'READY');text($('visual-tag'),mood.label.toUpperCase()+' · HINDI HITS');
 $('reveal-time').replaceChildren(document.createTextNode('10'),make('span','','s'));text($('track-title'),'Let fate pick the song.');text($('track-album'),'Select a mood and spin.');text($('track-artist'),"We'll reveal a direct official YouTube link.");show($('youtube'),false);show($('swipe-watch'),false);show($('bottom-window'),false);show($('mini-watch'),false);show($('again'),false);
 text($('watch-note'),'Spin to select a song, then open its official YouTube page. Compact view keeps the wheel easy to see.');text($('wheel-status'),'Tap the center. Discover a song in 10 seconds.');$('progress').style.width='0%';
 $('spin').innerHTML='<span class="spin-icon" aria-hidden="true">▶</span><strong>SPIN</strong><small>THE WHEEL</small>';$('spin').setAttribute('aria-label','Spin the song wheel');
}
function setMood(id){
 takeSwipeState();clearPiPState();
 const next=moods.find(m=>m.id===id)||moods[0];
 if(busy){if(next.id===mood.id)return;cancelAnimationFrame(raf);busy=false;document.body.classList.remove('spinning');$('spin').disabled=false;}mood=next;document.documentElement.dataset.mood=mood.id;
 const style=document.documentElement.style;style.setProperty('--accent',mood.accent);style.setProperty('--accent2',mood.accent2);style.setProperty('--ink',mood.ink);style.setProperty('--bg-image',"url('art/"+mood.id+".webp')");
 text($('mood-title'),mood.title);text($('mood-subtitle'),mood.subtitle);document.querySelector('meta[name=theme-color]').content=mood.ink;
 rotation=0;canvas.style.transform='rotate(0deg)';resetReveal();draw();renderMoods();renderQueue();write('roulette-mood-v1',mood.id);refreshCompanion();
}
function getIndex(){
 const avoid=recent[0]?.id;let possibilities=mood.tracks.map((id,i)=>({id,i})).filter(x=>x.id!==avoid);if(!possibilities.length)possibilities=mood.tracks.map((id,i)=>({id,i}));
 if(window.crypto?.getRandomValues){let n=new Uint32Array(1);crypto.getRandomValues(n);return possibilities[Math.floor(n[0]/4294967296*possibilities.length)].i}
 return possibilities[Math.floor(Math.random()*possibilities.length)].i;
}
function finish(index,end,restoring=false){
 busy=false;rotation=end;canvas.style.transform='rotate('+end+'deg)';selected=T[mood.tracks[index]];document.body.classList.remove('spinning');
 text($('reveal-badge'),'YOUR PICK');text($('visual-tag'),selected.type.toUpperCase()+' · '+selected.year);text($('reveal-time'),'♪');
 text($('track-title'),selected.title);text($('track-album'),selected.album+' · '+selected.year);text($('track-artist'),selected.artist);
 $('youtube').href=selected.url;$('swipe-watch').href=selected.url;$('bottom-window').href=selected.url;show($('youtube'),true);show($('swipe-watch'),true);show($('bottom-window'),true);show($('mini-watch'),true);show($('again'),true);text($('watch-note'),mobileUI()?'In Safari, swipe right from the left edge or tap Back to return to your wheel. If YouTube opens its own app, use the app switcher instead.':'Choose the same-tab link to use your browser’s Back button, or open a small separate window.');text($('wheel-status'),'Selected: '+selected.title+'!');$('progress').style.width='100%';
 $('spin').disabled=false;$('spin').innerHTML='<span class="spin-icon" aria-hidden="true">▶</span><strong>SPIN</strong><small>AGAIN</small>';$('spin').setAttribute('aria-label','Spin again');
 recent=[{id:selected.id,mood:mood.id},...recent.filter(x=>x.id!==selected.id)].slice(0,8);write('roulette-history-v1',recent);renderMoods();renderQueue();renderHistory();refreshCompanion();
 // On phones the result sits below the wheel; reveal it without losing the wheel position.
 if(!restoring&&innerWidth<=850&&!compact){$('youtube').scrollIntoView({behavior:reduceMotion||reduced.matches?'auto':'smooth',block:'nearest'});}
}
function spin(){
 if(busy)return;takeSwipeState();clearPiPState();busy=true;selected=null;refreshCompanion();document.body.classList.add('spinning');$('spin').disabled=true;show($('youtube'),false);show($('swipe-watch'),false);show($('bottom-window'),false);show($('mini-watch'),false);show($('again'),false);text($('track-title'),'Finding your next favorite…');text($('track-album'),mood.label+' mix');text($('track-artist'),'The wheel is in motion.');text($('reveal-badge'),'SPINNING');text($('visual-tag'),'THE NEXT TRACK');
 renderMoods();renderQueue();let index=getIndex();const step=360/mood.tracks.length, target=((360-index*step)%360+360)%360;const start=rotation;const mod=((rotation%360)+360)%360;const end=start+5*360+((target-mod+360)%360);
 const started=performance.now();let lastSec=11;
 function tick(now){
  const p=Math.min(1,(now-started)/DURATION);const current=start+(end-start)*(1-Math.pow(1-p,3.8));const sec=Math.max(0,Math.ceil((1-p)*10));
  if(!reduceMotion&&!reduced.matches)canvas.style.transform='rotate('+current+'deg)';$('progress').style.width=(p*100)+'%';
  if(sec!==lastSec){lastSec=sec;$('spin').innerHTML='<strong>'+sec+'</strong><small>SECONDS</small>';$('reveal-time').replaceChildren(document.createTextNode(String(sec)),make('span','','s'));text($('wheel-status'),'Spinning… '+sec+' seconds until your song.')}
  if(p<1){raf=requestAnimationFrame(tick)}else finish(index,end);
 }
 raf=requestAnimationFrame(tick);
}
$('spin').addEventListener('click',spin);$('again').addEventListener('click',()=>{$('spin').focus({preventScroll:true});if(innerWidth<=850)$('wheel').scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'center'});spin()});
$('clear-history').addEventListener('click',()=>{recent=[];write('roulette-history-v1',recent);renderHistory()});
function motionUI(){document.body.classList.toggle('reduce-motion',reduceMotion);text($('motion-toggle'),reduceMotion?'Motion: off':'Motion: on');$('motion-toggle').setAttribute('aria-pressed',String(reduceMotion))}
$('motion-toggle').addEventListener('click',()=>{reduceMotion=!reduceMotion;motionUI()});motionUI();
function setCompact(on){
 compact=on;document.body.classList.toggle('compact',on);
 $('compact-toggle').setAttribute('aria-pressed',String(on));
 text($('compact-toggle'),on?'Full view':'Compact view');
 if(on){
  if(pipSpace)$('roulette-app').scrollTo({top:0,behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
 }else if(pipSpace)setPiPSpace(false);
}
$('compact-toggle').addEventListener('click',()=>setCompact(!compact));
const mobileUI=()=>matchMedia('(max-width: 850px), (pointer: coarse)').matches;
function lowerWindowLabel(){
 text($('bottom-window-label'),'Open small YouTube window');
 const sameTab=mobileUI();
 $('youtube').target=sameTab?'_self':'_blank';
 $('dock-watch').target=sameTab?'_self':'_blank';
 text($('youtube-label'),sameTab?'Open YouTube in browser':'Watch on YouTube');
}
window.addEventListener('resize',lowerWindowLabel);lowerWindowLabel();
$('bottom-window').addEventListener('click',e=>{
 if(!selected)return;
 setCompact(true);
 if(window.openRouletteYouTubePopup?.(selected.url)){
  e.preventDefault();
  text($('watch-note'),'Requested a smaller YouTube window. Your browser may override its size or position. Use Watch on YouTube if it doesn’t open.');
 }
});
function setPiPSpace(on){
 pipSpace=on;
 document.documentElement.classList.toggle('pip-space-active',on);
 document.body.classList.toggle('pip-space-active',on);
 show($('pip-reserved-space'),on);
 text($('dock-title'),on?'FULL ROULETTE':'FLOAT ROULETTE');
 $('dock-return').setAttribute('aria-label',on?'Return to full Music Roulette app':'Return to the Music Roulette wheel');
 if(on){setCompact(true);savePiPState();updateDock();}
 else {clearPiPState();updateDock();}
}
function returnToWheel(){
 const wasPiPSpace=pipSpace;
 if(compact)setCompact(false);
 clearPiPState();
 if(wasPiPSpace){
  window.scrollTo({top:0,behavior:'instant'});
  $('dock-return').focus({preventScroll:true});
 }else {
  $('spin').focus({preventScroll:true});
  $('wheel').scrollIntoView({behavior:reduceMotion||reduced.matches?'auto':'smooth',block:'center'});
 }
}
$('dock-return').addEventListener('click',returnToWheel);
$('top-return').addEventListener('click',returnToWheel);
$('youtube').addEventListener('click',()=>{if(mobileUI())saveSwipeState()});
$('swipe-watch').addEventListener('click',saveSwipeState);
$('dock-watch').addEventListener('click',e=>{
 if(mobileUI()){saveSwipeState();return;}
 if(selected&&window.openRouletteYouTubePopup?.(selected.url))e.preventDefault();
});
function updatePiPGuide(){
 const t=selected;
 text($('pip-current'),t?'Your song: '+t.title:'Spin the wheel to select a song.');
 if(t)$('pip-launch').href=t.url;
 show($('pip-launch'),!!t);
 text($('pip-spin'),t?'Keep browsing Roulette':'Return to wheel');
}
function showPiPGuide(){
 updatePiPGuide();
 const dialog=$('pip-dialog');
 if(!dialog.open)dialog.showModal();
}
function closePiPGuide(){if($('pip-dialog').open)$('pip-dialog').close()}
$('dock-pip').addEventListener('click',showPiPGuide);
$('pip-close').addEventListener('click',closePiPGuide);
$('pip-spin').addEventListener('click',()=>{closePiPGuide();returnToWheel()});
$('pip-reserve').addEventListener('click',()=>{closePiPGuide();setPiPSpace(true);$('dock-return').focus({preventScroll:true})});
$('pip-launch').addEventListener('click',e=>{
 if(!selected){e.preventDefault();return;}
 setPiPSpace(true);
 closePiPGuide();
 // The external link stays a normal visitor-initiated link. YouTube and the
 // mobile operating system handle picture-in-picture; this site cannot do so.
});
function updateDock(){
 text($('dock-track'),pipSpace?'Tap to restore the full app':selected?selected.title:busy?'Finding your next song…':'Tap to return to the wheel');
 if(selected)$('dock-watch').href=selected.url;
 show($('dock-watch'),!!selected);
 updatePiPGuide();
}

function companionData(){return{mood:mood.id,track:selected?.id||''}}
function miniStatus(msg){text($('mini-status'),msg);show($('mini-status'),true)}
function returnFromCompanion(){try{window.focus();if(companion&&!companion.closed)companion.close()}catch{}companion=null;companionMode=null;setCompact(false);$('spin').focus({preventScroll:true});show($('mini-status'),false)}
function refreshCompanion(){
 updateDock();
 if(pipSpace)savePiPState();
 if(!companion||companion.closed)return;
 const data=companionData();
 try{if(companionMode==='pip')window.renderRouletteCompanion(companion.document,data,returnFromCompanion,true);
 else companion.postMessage({type:'roulette-companion-update',...data},location.origin)}catch{}
}
async function openCompanion(){
 if(mobileUI()){returnToWheel();return;}
 if(companion&&!companion.closed){refreshCompanion();try{companion.focus()}catch{}return;}
 if(!pipUnavailable && 'documentPictureInPicture' in window && typeof window.documentPictureInPicture.requestWindow==='function'){
  try{
   companion=await window.documentPictureInPicture.requestWindow({width:320,height:195});companionMode='pip';
   window.renderRouletteCompanion(companion.document,companionData(),returnFromCompanion,true);
   companion.addEventListener('pagehide',()=>{companion=null;companionMode=null;},{once:true});
   miniStatus('Floating Roulette is open. Drag it to the bottom of your screen; use its banner to return.');return;
  }catch{pipUnavailable=true;miniStatus('Floating mode is unavailable here. Click Float Roulette again to open a separate companion window.');return;}
 }
 openRegularCompanion();
}
function openRegularCompanion(){
 const data=companionData(),url='/green77star/music-roulette/companion.html?'+new URLSearchParams(data);
 const aw=screen.availWidth||screen.width,ah=screen.availHeight||screen.height,x=Number.isFinite(screen.availLeft)?screen.availLeft:0,y=Number.isFinite(screen.availTop)?screen.availTop:0;
 companion=window.open(url,'music-roulette-companion','popup=yes,width=320,height=195,left='+Math.max(x,x+aw-340)+',top='+Math.max(y,y+ah-245));
 if(!companion){miniStatus('Pop-up blocked. Use the Watch on YouTube link and switch back to this tab.');return}
 companionMode='window';miniStatus('Companion window opened. On browsers without floating-window support, keep it separate or switch tabs.');
}
$('float-toggle').addEventListener('click',openCompanion);
$('mini-watch').addEventListener('click',openCompanion);

const swipeResume=takeSwipeState();
const pipResume=readPiPState();
const resume=swipeResume||pipResume;
setMood(resume?.mood||preferred);renderHistory();
if(resume?.track&&mood.tracks.includes(resume.track)){
 const index=mood.tracks.indexOf(resume.track),end=((360-index*360/mood.tracks.length)%360+360)%360;
 finish(index,end,true);
}
if(swipeResume?.pipSpace||(!swipeResume&&pipResume?.compact))setPiPSpace(true);
else if(swipeResume?.compact)setCompact(true);
function scrollBackToWheel(){
 $('wheel').scrollIntoView({behavior:'instant',block:'center'});
}
if(swipeResume)requestAnimationFrame(scrollBackToWheel);
window.addEventListener('pageshow',e=>{
 if(e.persisted&&takeSwipeState())requestAnimationFrame(scrollBackToWheel);
});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'&&takeSwipeState())requestAnimationFrame(scrollBackToWheel);
});
})();
