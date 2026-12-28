(() => {
'use strict';
const countries=window.LIFECYCLE_CATALOG;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const region={marriage:'Family',baby:'Family',school:'Growth',sports:'Growth',career:'Growth',home:'Everyday life',finance:'Everyday life',travel:'Everyday life',retirement:'Later life',care:'Later life'};
const audio=$('audio');let current=null,page=1,mode='mobile',musicWanted=false;
audio.src='assets/every-chapter.mp3';audio.volume=.38;
function updateMusic(){const on=!audio.paused;$('musicBtn').classList.toggle('on',on);$('musicLabel').textContent=on?'Music on':'Music off';$('musicBtn').setAttribute('aria-pressed',String(on));}
function playCountry(c,force=false){if(force||musicWanted){musicWanted=true;audio.play().catch(updateMusic);}updateMusic();}
$('musicBtn').addEventListener('click',()=>{if(!audio.paused){musicWanted=false;audio.pause();}else playCountry(null,true);updateMusic();});
['play','pause','ended','error'].forEach(e=>audio.addEventListener(e,updateMusic));
const hero=$('heroVisual');['travel','school','marriage'].forEach(slug=>{const c=countries.find(x=>x.slug===slug);if(c){let img=document.createElement('img');img.src=c.cover.url;img.alt=c.cover.topic;hero.prepend(img);}});
let group='all',query='';
function showCards(){
 const results=countries.filter(c=>(group==='all'||region[c.slug]===group)&&[c.country,c.tagline,c.summary,c.slug,...c.pages.map(p=>p.title)].join(' ').toLowerCase().includes(query));
 $('cards').innerHTML=results.map(c=>'<article class="country" style="--country-accent:'+esc(c.accent)+'"><img class="country-image" src="'+esc(c.cover.url)+'" alt="'+esc(c.cover.topic)+'" loading="lazy"><div class="country-info"><div class="country-region">'+esc(region[c.slug].toUpperCase())+'</div><h3>'+esc(c.country)+'</h3><p>'+esc(c.tagline)+'</p><div class="country-meta"><span>22 pages</span><span>Checklists · Learning links</span></div><div class="read-actions"><button data-country="'+esc(c.slug)+'" data-mode="mobile">▯ Mobile scroll</button><button data-country="'+esc(c.slug)+'" data-mode="pc">▱ PC full page</button></div></div></article>').join('');
 $('emptyMessage').hidden=results.length!==0;
}
$('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-group]');if(!b)return;group=b.dataset.group;for(const btn of $('filters').querySelectorAll('button')){btn.classList.toggle('active',btn===b);btn.setAttribute('aria-pressed',String(btn===b));}showCards();});
$('searchGuides').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();showCards();});
$('cards').addEventListener('click',e=>{const b=e.target.closest('button[data-country]');if(b)open(countries.find(c=>c.slug===b.dataset.country),b.dataset.mode,true);});showCards();
function open(c,format,gesture){if(!c)return;current=c;page=1;mode=format==='pc'?'pc':'mobile';$('home').hidden=true;$('reader').hidden=false;document.body.classList.add('reading');$('readerCountry').textContent=c.country;$('pageSelect').innerHTML=['Cover',...c.pages.map(p=>p.title),'Credits'].map((t,i)=>'<option value="'+(i+1)+'">'+(i+1)+' · '+esc(t)+'</option>').join('');if(gesture)playCountry(c,true);render();history.replaceState({},'', '#'+c.slug+'/'+mode+'/1');window.scrollTo(0,0);}
function home(){window.roamPC?.close();exitFullscreen();document.body.classList.remove('pc-reading');current=null;$('home').hidden=false;$('reader').hidden=true;document.body.classList.remove('reading');history.replaceState({},'','#collection');document.getElementById('collection').scrollIntoView({behavior:'smooth'});}
$('backBtn').onclick=home;$('homeBtn').onclick=()=>{if(current)home();else{history.replaceState({},'',' ');scrollTo({top:0,behavior:'smooth'});}};$('collectionLink').onclick=e=>{if(current){e.preventDefault();home();}};
function setMode(m){if(!current||mode===m)return;if(m==='mobile')exitFullscreen();mode=m;render();go(page);}
$('mobileFormat').onclick=()=>setMode('mobile');$('pcFormat').onclick=()=>setMode('pc');
function photo(a){return a?'<figure class="page-photo"><img loading="lazy" decoding="async" src="'+esc(a.url)+'" alt="'+esc(a.alt)+'"><figcaption>'+esc(a.topic)+' · <a href="'+esc(a.source)+'" target="_blank" rel="noopener">photo credit</a></figcaption></figure>':''}
let scrollFrame=0;
function writeLocation(){if(current)history.replaceState({},'', '#'+current.slug+'/'+mode+'/'+page);}
function updatePageState(){
 $('pageSelect').value=String(page);
 $('prevBtn').disabled=page===1;$('nextBtn').disabled=page===22;
 $('readerCountry').textContent=mode==='mobile'?current.country+' · '+page+'/22':current.country;
}
function renderPage(p,c,n){
 p.className='book-page'+(n===1?' cover':n!==22&&c.pages[n-2].layout==='route'?' route':'');
 p.style.setProperty('--accent',c.accent);
 p.dataset.page=String(n);
 if(n===1){
  p.innerHTML='<div class="cover-title">LIFECYCLE <b>22</b></div><img class="cover-photo" src="'+esc(c.cover.url)+'" alt="'+esc(c.cover.topic)+'"><div class="cover-text"><div class="eyebrow" style="color:#f5bd55">LIFE’S PRACTICAL COMPANION</div><h2>'+esc(c.country)+'</h2><p><strong>'+esc(c.tagline)+'</strong></p><p>'+esc(c.summary)+'</p><p class="sound-credit">♫ '+'Every Chapter — original instrumental'+'</p>'+(mode==='mobile'?'<p class="scroll-hint">Scroll down to explore all 22 pages</p>':'<button class="start">Start exploring</button>')+'</div>';
  const start=p.querySelector('.start');if(start)start.onclick=()=>{if(!musicWanted)playCountry(c,true);go(2)};
  return;
 }
 const kicker='<div class="page-kicker"><span>LIFECYCLE 22 / '+esc(c.country)+'</span><span>'+String(n).padStart(2,'0')+' / 22</span></div>';
 if(n===22){p.innerHTML=kicker+'<h2>The resource desk</h2><p class="subtitle">Photography, reading and learning resources</p><p class="credits-note">The photographs are sourced from Wikimedia Commons and may have been resized or cropped. Select the source or license to learn more. Practical sources and learning links are also on their relevant pages.</p><ul class="credits-list">'+c.credits.map(a=>'<li><b>'+esc(a.topic)+'</b> · '+esc(a.author)+' · <a href="'+esc(a.source)+'" target="_blank" rel="noopener">Original file</a> · '+(a.license_url?'<a href="'+esc(a.license_url)+'" target="_blank" rel="noopener">'+esc(a.license)+'</a>':esc(a.license))+'</li>').join('')+'</ul><h3>Learning and reference resources</h3><div class="page-links">'+c.sources.map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+' ↗</a>').join('')+'</div><p class="credits-note"><b>Soundtrack:</b> '+'Every Chapter — original instrumental composition'+'. Not a commercial recording or traditional performance. <br><b>Research:</b> December 2026. Check current rules and seek qualified advice for your circumstances. General educational information only.</p>';return;}
 const item=c.pages[n-2];let heading='<div class="heading"><div class="page-section">'+esc(item.section)+'</div><h2>'+esc(item.title)+'</h2><p class="subtitle">'+esc(item.subtitle)+'</p>'+photo(item.photo)+'</div>';
 let body='<div class="page-body">'+item.body.map(t=>'<p>'+esc(t)+'</p>').join('')+'<div class="page-tip"><strong>LIFE TIP</strong>'+esc(item.tip)+'</div><div class="page-links">'+item.links.map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+' ↗</a>').join('')+'</div></div>';
 p.innerHTML=kicker+'<div class="article-grid '+(!item.photo?'no-photo':'')+'">'+heading+body+'</div>';
}
function render(){
 const c=current;if(!c)return;const stage=$('readerStage'),mobile=mode==='mobile';
 document.body.classList.toggle('pc-reading',!mobile);$('fullScreenBtn').hidden=mobile||!document.fullscreenEnabled;
 stage.classList.toggle('pc-mode',!mobile);stage.classList.toggle('scroll-mode',mobile);
 $('reader').classList.toggle('scroll-reader',mobile);
 $('mobileFormat').classList.toggle('selected',mobile);$('pcFormat').classList.toggle('selected',!mobile);
 $('mobileFormat').setAttribute('aria-pressed',String(mobile));$('pcFormat').setAttribute('aria-pressed',String(!mobile));
 $('downloadBtn').href=mobile?c.mobile:c.pc;$('downloadBtn').setAttribute('download',(mobile?c.mobile:c.pc).split('/').pop());
 if(!mobile){
  updatePageState();
  window.roamPC.show(c.pc,page,stage,()=>{
   if(current!==c||mode!=='pc')return;
   const part=document.createElement('section');part.id='book-page-'+page;renderPage(part,c,page);
   part.classList.add('pc-fallback');stage.replaceChildren(part);
   const note=document.createElement('p');note.className='pc-error';note.textContent='PDF view unavailable — interactive guide shown instead. Download the landscape PDF for the original layout.';part.prepend(note);
  });
  return;
 }
 window.roamPC.close();
 const frag=document.createDocumentFragment();
 for(let n=mobile?1:page;n<=(mobile?22:page);n++){
  const part=document.createElement('section');part.id='book-page-'+n;
  part.setAttribute('aria-label','Page '+n+' of 22');
  if(!mobile)part.setAttribute('aria-live','polite');
  renderPage(part,c,n);frag.appendChild(part);
 }
 stage.replaceChildren(frag);updatePageState();
}
function go(n){
 if(!current)return;page=Math.max(1,Math.min(22,Number(n)||1));
 if(mode==='mobile'){
  const target=$('book-page-'+page);
  if(target&&page!==1){
   const offset=document.querySelector('.site-header').offsetHeight+document.querySelector('.reader-tools').offsetHeight+8;
   window.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+window.scrollY-offset),behavior:'instant'});
  }else window.scrollTo({top:0,behavior:'instant'});
  updatePageState();
 }else{render();window.scrollTo({top:0,behavior:'instant'});}
 writeLocation();
}
window.addEventListener('scroll',()=>{
 if(!current||mode!=='mobile'||scrollFrame)return;
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0;if(!current||mode!=='mobile')return;
  const books=$('readerStage').querySelectorAll('.book-page');
  const anchor=document.querySelector('.site-header').offsetHeight+document.querySelector('.reader-tools').offsetHeight+24;
  let n=1;for(const b of books){if(b.getBoundingClientRect().top>anchor)break;n=Number(b.dataset.page);}
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-6)n=22;
  if(n!==page){page=n;updatePageState();writeLocation();}
 });
},{passive:true});
$('prevBtn').onclick=()=>go(page-1);$('nextBtn').onclick=()=>go(page+1);$('pageSelect').onchange=e=>go(e.target.value);document.addEventListener('keydown',e=>{if(!current||mode!=='pc'||/SELECT|INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();go(page+1);}if(e.key==='ArrowLeft'){e.preventDefault();go(page-1);}});
let startX=null,startY=null;$('readerStage').addEventListener('touchstart',e=>{if(mode!=='pc')return;startX=e.changedTouches[0].screenX;startY=e.changedTouches[0].screenY},{passive:true});$('readerStage').addEventListener('touchend',e=>{if(mode!=='pc'||startX===null)return;const dx=e.changedTouches[0].screenX-startX,dy=e.changedTouches[0].screenY-startY;if(Math.abs(dx)>80&&Math.abs(dy)<45)go(page+(dx<0?1:-1));startX=null;},{passive:true});
function exitFullscreen(){if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});}
$('fullScreenBtn').onclick=()=>{
 if(document.fullscreenElement){exitFullscreen();return;}
 document.documentElement.requestFullscreen?.().catch(()=>{});
};
document.addEventListener('fullscreenchange',()=>{
 $('fullScreenBtn').textContent=document.fullscreenElement?'Exit full screen':'Full screen';
 $('fullScreenBtn').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Enter full screen');
});
const init=location.hash.slice(1).split('/');const linked=countries.find(c=>c.slug===init[0]);if(linked){open(linked,init[1],false);go(Number(init[2])||1);}updateMusic();
})();
