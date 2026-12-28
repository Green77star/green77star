const $=id=>document.getElementById(id), ch=window.chapters;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titleOf=x=>x.title.replace(/\.[a-z0-9]+$/i,'').replace(/_/g,' ');
let photoSets=ch.map(()=>[]), pageImages=[], pos=0, sound=false, mode='idle', visual=!matchMedia('(prefers-reduced-motion: reduce)').matches, turnTimer, torchTimer, ambient=$('ambient'), theme=$('theme'), themeVolume=.72, backgroundVolume=.15;
const mobileQuery=matchMedia("(max-width:760px)"), reducedQuery=matchMedia("(prefers-reduced-motion: reduce)");
let journey=mobileQuery.matches, autoScroll=!reducedQuery.matches, speed=20, pauseUntil=0, handDown=false, scrollFrame=0, lastFrame=0, fraction=0, activeCheckPending=false, journeySections=[], lastReprise=-1, ready=false, explicitMode=false;
const startPages=[4,19,34,49,64,79], endPages=[18,33,48,63,78,93], pages=[];
[
['Royal Worlds',null,'cover'],
['A passport through time',null,'intro'],
['Six destinations',null,'destinations'],
['How to explore',null,'guide']
].forEach(([title,year,type])=>pages.push({title,year,type}));
ch.forEach((c,k)=>c.pages.forEach((x,i)=>pages.push({type:'chapter',chapter:k,local:i,year:x[0],title:x[1],body:x[2],detail:x[3],category:x[4]})));
[
['The royal chronology',null,'chronology'],
['The language of power',null,'compare'],
['The arts of celebration',null,'culture'],
['The traveler’s atlas',null,'atlas'],
['Sources & image credits',null,'credits'],
['The journey continues',null,'final']
].forEach(([title,year,type])=>pages.push({title,year,type}));
if(pages.length!==100)throw Error('Expected 100 pages');
const yearLabel=y=>y==null?'Across time':Math.abs(y)+(y<0?' BC':' AD');
const sourceLink=(u,label)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
function imgMarkup(x,klass=''){
 if(!x)return '<div class="imgbtn '+klass+'"><div class="image-fallback">Explore the palace’s licensed images in the source gallery.</div></div>';
 const key=pageImages.push(x)-1;
 return '<button class="imgbtn '+klass+'" data-photo="'+key+'" aria-label="Enlarge '+esc(titleOf(x))+'"><img '+(klass==='heroPhoto'&&!journey?'fetchpriority="high"':'loading="lazy"')+' src="'+esc(x.local||x.url)+'" alt="'+esc(titleOf(x))+'"><span class="photo-note">'+esc(titleOf(x))+'</span></button>';
}
function credit(x){if(!x)return '';return '<div class="photo-credit">'+esc(titleOf(x))+' · '+esc(x.artist)+' · '+(x.licenseUrl?sourceLink(x.licenseUrl,x.license):esc(x.license))+' · '+sourceLink(x.source,'Original record')+' · Resized / cropped to fit</div>'}
function photo(chidx,offset=0){const a=photoSets[chidx]||[];return a.length?a[offset%a.length]:null}
function coverImage(i){const a=photoSets[i]||[];return a.find(x=>x.featured)||a.find(x=>x.category===ch[i].category&&/palace|alhambra|grand palace|forbidden city|topkapi|topkapı/i.test(x.title)&&!(/portrait|drawing|plan|black and white|engraving|museum|painting|floor|stamp/i.test(x.title)))||a[0]}
function simpleImg(x){return x?'<img src="'+esc(x.local||x.url)+'" alt="'+esc(titleOf(x))+'" loading="lazy">':'<div class="image-fallback">Royal collection</div>'}
function coverGrid(){return ch.map((_,i)=>simpleImg(coverImage(i))).join('')}
function cards(){return '<div class="chapter-grid">'+ch.map((c,i)=>'<button class="chapter-card" data-go="'+startPages[i]+'">'+simpleImg(coverImage(i))+'<div><small style="color:'+c.color+'">'+esc(c.country)+' · '+esc(yearLabel(c.pages[0][0]))+'</small><strong>'+esc(c.place)+'</strong><small>'+esc(c.tag)+'</small></div></button>').join('')+'</div>'}
function compareList(){return '<div class="compare">'+ch.map((c,i)=>'<button data-go="'+startPages[i]+'">'+simpleImg(coverImage(i))+'<div><strong>'+esc(c.place)+'</strong><span>'+esc(c.country)+' · '+esc(c.tag)+'</span></div><span>Page '+(startPages[i]+1)+'</span></button>').join('')+'</div>'}
function intro(title,html){return '<section class="intro"><div class="eyebrow">Royal Worlds · Digital Travel Series</div><h1>'+esc(title)+'</h1>'+html+'</section>'}
function albumImages(p){const a=photoSets[p.chapter]||[];if(!a.length)return [];const match=a.filter(x=>x.category===p.category);const pool=match.length?match:a;const preferred=p.local===0?coverImage(p.chapter):p.chapter===0&&p.local===3?match.find(x=>x.title.startsWith('Inside the Chateau')):p.chapter===2&&p.local===3?match.find(x=>x.featured):null;const first=preferred||pool[(p.local*3)%pool.length];let result=[first];for(let j=0;j<a.length&&result.length<3;j++){let x=a[(p.local*3+j+1)%a.length];if(!result.includes(x))result.push(x)}return result}
function renderBody(p,index=pos){
 if(p.type==='chapter'){
 const c=ch[p.chapter], photos=albumImages(p), isEnd=endPages.includes(index);
 return '<section class="spread"><div class="visual">'+imgMarkup(photos[0],'heroPhoto')+credit(photos[0])+'<div class="thumbs">'+photos.slice(1).map(x=>'<div>'+imgMarkup(x)+credit(x)+'</div>').join('')+'</div>'+(photos.length===0?sourceLink('https://commons.wikimedia.org/wiki/Category:'+encodeURIComponent(c.category.replaceAll(' ','_')),'Open Wikimedia Commons photo collection'):'')+'</div><div class="copy"><div class="chapterline"><span class="eyebrow">'+esc(c.country)+' · '+esc(c.place)+'</span></div><span class="date">'+yearLabel(p.year)+'</span><h1>'+esc(p.title)+'</h1><p class="lead-cap">'+esc(p.body)+'</p><div class="detail"><b>Look closer</b><p>'+esc(p.detail)+'</p></div><div class="sources">Historical reading: '+sourceLink(c.source,'Official palace history')+sourceLink(c.extra,'Additional collection / context')+'<br>Gallery photographs are credited individually; related illustrations may show other periods or views of the wider palace collection.</div>'+(isEnd?'<div class="endnote">THE JOURNEY CONTINUES…<br><button data-reprise>♫ Play the chapter-ending theme</button></div>':'')+'</div></section>';
 }
 switch(p.type){
 case'cover':return '<section class="cover"><div class="cover-grid">'+coverGrid()+'</div><div class="cover-text"><div class="eyebrow">Digital Travel Series · Volume 01</div><h1>Royal<br><em>Worlds</em></h1><p>Six palaces. Six civilizations. Eight centuries of splendour.</p><button class="gold-button" data-go="1">Begin the story</button><div class="controls"><button data-theme>♫ Play opening theme</button><label for="volume-' + index + '">Volume</label><input id="volume-' + index + '" data-volume class="volume" type="range" min="0" max="100" value="'+Math.round(themeVolume*100)+'"></div></div></section>';
 case'intro':return intro(p.title,'<p class="lead-cap">Imagine walking through a royal gate. Beyond the threshold are painted ceilings, magnificent gardens, precious objects and traces of people whose choices shaped civilizations. Royal Worlds takes you beyond the facade: from ceremonial halls to private gardens, from a jewel to the workshops that made it, from a dynasty to the communities that shaped its culture.</p><p>Each destination contains fifteen pages. The dates on the lower timeline anchor the story in time; they refer to the event or period discussed, not the date of the photograph. A century may be represented by an approximate reference year, rather than a precise event.</p>'+cards());
 case'destinations':return intro(p.title,'<p>Choose a civilization to travel directly to its first page. You can return to this atlas at any time through Contents.</p>'+cards());
 case'guide':return intro(p.title,'<p>On mobile, scroll vertically through all 100 pages in Royal Journey Mode. Auto-scroll moves at your selected pace; pause at any time. On desktop, use Journey Mode or the page controls. Type a page number or choose a chapter from Contents. Select a photograph to enlarge it and view its source and license. The historical marker moves across a true century-graduated scale from 3000 BC to the present.</p><div class="detail"><b>Sound and motion</b><p>The original opening song, Time Has a Thousand Secrets, and a quiet mysterious instrumental score are optional. The song reprises at the end of each chapter; the golden torch travels gently along the bottom, casting rainbow beams upward. Turn off sound or visual effects at any time. Reduced-motion preferences are respected.</p></div><div class="controls"><button data-theme>Play opening theme</button><button data-ambient>Play mysterious background</button><label for="volume-' + index + '">Volume</label><input class="volume" data-volume id="volume-' + index + '" type="range" min="0" max="100" value="'+Math.round(themeVolume*100)+'"></div><p>The photographs and artworks come from credited open-license or public-domain Wikimedia Commons files. The visual selection may include related scenes rather than the exact object discussed on each page. Historical sources accompany each page and in the references.</p>');
 case'chronology':return intro(p.title,'<p>Six civilizations overlapped in time rather than forming one linear story. Tap any milestone to return to its historical page.</p><div class="compare">'+ch.flatMap((c,i)=>[c.pages[0],c.pages[3],c.pages[14]].map((x,j)=>({c,i,x,k:[0,3,14][j]}))).sort((a,b)=>a.x[0]-b.x[0]).map(o=>'<button data-go="'+(startPages[o.i]+o.k)+'">'+simpleImg(coverImage(o.i))+'<div><strong>'+o.x[0]+' · '+esc(o.x[1])+'</strong><span>'+esc(o.c.place)+'</span></div><span>Explore</span></button>').join('')+'</div>');
 case'compare':return intro(p.title,'<p>Versailles magnified the king through axial vistas and reflected light. Mysore made public ceremonies spectacular through colored architecture and the festival procession. The Forbidden City organized access through gates, courtyards and a central axis. Topkapi refined controlled approach with successive precincts. The Alhambra married poetry, water and geometry. Bangkok fused sacred imagery with royal halls.</p><p>Across all six, artisans created a language of authority through precious materials, visual symbolism, labor and controlled space. Their remarkable differences make the similarities even more revealing.</p>'+compareList());
 case'culture':return intro(p.title,'<p>Dance, dress, music and food belong to living traditions, not timeless stereotypes. French court ballet, South Indian classical performance, Chinese opera, Ottoman makam, Andalusi musical heritage and Thai Khon all have histories of change and exchange. Today performers and craftspeople continue to interpret them in new contexts.</p>'+ch.map((c,i)=>'<div class="detail"><b>'+esc(c.country)+'</b><p>'+esc(c.pages.find(x=>/dance|music|performance|ballet/i.test(x[1]))?.[2]||c.tag)+'</p><button data-go="'+(startPages[i]+c.pages.findIndex(x=>/dance|music|performance|ballet/i.test(x[1])))+'">Read the cultural story</button></div>').join(''));
 case'atlas':return intro(p.title,'<p>Visiting these palaces in person is a journey across three continents. Find the official palace visitor information, and explore each site on a map. Opening times, reservations, dress requirements and accessibility can change; check the official website before travel.</p><div class="sources-list">'+ch.map((c,i)=>'<div class="detail"><b>'+esc(c.country)+'</b><p>'+esc(c.place)+'</p>'+sourceLink(c.source,'Official history / visitor site')+' · '+sourceLink('https://www.openstreetmap.org/?mlat='+c.coords.split(',')[0]+'&mlon='+c.coords.split(',')[1]+'#map=16/'+c.coords.replace(',','/'),'View map')+'</div>').join('')+'</div>');
 case'credits':return intro(p.title,'<p>Historical references from the palace and museum authorities, supplemented by collection context. This book uses original editorial summaries, not verbatim source text. Copyright and provenance are listed for every image. Display cropping does not alter the original source file.</p><div class="sources-list">'+ch.map(c=>'<div><strong>'+esc(c.place)+'</strong><br>'+sourceLink(c.source,'Primary historical source')+' · '+sourceLink(c.extra,'Supplementary source')+'</div>').join('')+'</div><h2>Visual archive · '+photoSets.flat().length+' credited records</h2><p>Select an archive image to enlarge. For further information, follow its original record.</p>'+photoSets.map((a,i)=>'<details><summary style="padding:12px;border-bottom:1px solid #a5894e55;cursor:pointer">'+esc(ch[i].place)+' · '+a.length+' images</summary><div class="gallery-grid">'+a.map(x=>'<div>'+imgMarkup(x)+credit(x)+'</div>').join('')+'</div></details>').join('')+'<h2>Soundtrack</h2><p>Opening theme: Time Has a Thousand Secrets, recording supplied by the publisher. Background score: original instrumental created for this digital edition using Sound. All audio begins only after a reader interaction.</p>');
 case'final':return intro(p.title,'<div class="ornament">✧ ── ✦ ── ✧</div><p class="lead-cap">Across continents and centuries, the palaces preserve the gestures of power and the patient artistry of countless makers. Their history is not complete: their conservation, their interpretation and their cultural traditions continue with each generation.</p><p>Time has a thousand secrets. The world is waiting for the next page.</p><button class="gold-button" data-reprise>♫ Hear the signature theme</button> <button data-go="0">Return to the cover</button>'+cards());
 }
}
function updatePageUI(){
 const p=pages[pos];
 document.documentElement.style.setProperty('--accent',p.chapter!=null?ch[p.chapter].color:'#d7b77a');
 $('pageNumber').value=pos+1;$('prev').disabled=pos===0;$('next').disabled=pos===99;$('progress').style.width=((pos+1)+'%');
 const raw=p.year; $('year').textContent=yearLabel(raw);$('marker').style.display=raw==null?'none':'block';if(raw!=null)$('marker').style.left=((raw+3000)/5100*100)+'%';
 if(!$('toc').hidden)renderToc();
}
function bindRendered(){
 $('page').querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{const parent=img.parentElement;img.style.display='none';const fallback=document.createElement('div');fallback.className='image-fallback';fallback.textContent='Image unavailable · open original record';parent.prepend(fallback)},{once:true}));
 $('page').querySelectorAll('[data-volume]').forEach(vol=>vol.addEventListener('input',e=>setVolume(Number(e.target.value)/100)));
}
function render(animate=true){
 pageImages=[];const page=$('page');page.setAttribute('aria-live',journey?'off':'polite');
 if(journey){
  page.classList.remove('page-turn');
  page.innerHTML=pages.map((p,i)=>'<section class="journey-page'+(startPages.includes(i)?' chapter-start':'')+'" id="journey-page-'+(i+1)+'" data-index="'+i+'" aria-label="Page '+(i+1)+': '+esc(p.title)+'" style="--accent:'+(p.chapter!=null?ch[p.chapter].color:'#d7b77a')+'">'+(i?'<div class="journey-folio"><span>'+esc(p.chapter!=null?ch[p.chapter].place:'Royal Worlds')+'</span><span>Page '+(i+1)+' / 100</span></div>':'')+renderBody(p,i)+'</section>').join('');
  journeySections=Array.from(page.querySelectorAll('.journey-page'));
 }else{
  journeySections=[];page.innerHTML=renderBody(pages[pos],pos);
  if(animate&&visual){page.classList.remove('page-turn');void page.offsetWidth;page.classList.add('page-turn')}
 }
 bindRendered();updatePageUI();
}
function setHash(n){const url='#page-'+(n+1);if(location.hash!==url)history.replaceState(null,'',url)}
function playForPage(n,play=true){
 if(play&&sound&&endPages.includes(n)&&lastReprise!==n){lastReprise=n;reprise()}
 if(!journey&&sound&&mode==='reprise'&&!endPages.includes(n))background();
}
function go(i,{scroll=true,play=true}={}){
 const n=Math.max(0,Math.min(99,Math.round(Number(i)||0)));const changed=n!==pos;pos=n;
 if(journey){
  updatePageUI();setHash(n);
  if(scroll&&journeySections[n]){ignoreScrollUntil=performance.now()+450;pauseUntil=performance.now()+3000;const mast=document.querySelector('.mast');window.scrollTo({top:Math.max(0,journeySections[n].getBoundingClientRect().top+window.scrollY-mast.offsetHeight-10),behavior:'instant'});}

 }else{
  if(changed)render();setHash(n);if(scroll)window.scrollTo({top:0,behavior:'instant'});
 }
 if(changed)playForPage(n,play);closeToc();
}
let ignoreScrollUntil=0;
function activeSection(){
 if(!journey||!journeySections.length||performance.now()<ignoreScrollUntil)return;
 const focus=Math.min(window.innerHeight*.42,Math.max(100,window.innerHeight-document.querySelector('footer').offsetHeight-50));
 let lo=0,hi=journeySections.length-1;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(journeySections[mid].getBoundingClientRect().top<=focus)lo=mid;else hi=mid-1;}
 if(lo!==pos){
  const old=pos;pos=lo;updatePageUI();setHash(pos);
  if(pos>old){const nextEnd=endPages.find(n=>n>old&&n<=pos);if(nextEnd!=null)playForPage(nextEnd);}
 }
}
function queueActive(){if(activeCheckPending)return;activeCheckPending=true;requestAnimationFrame(()=>{activeCheckPending=false;activeSection()})}
function pauseForInteraction(){if(journey)pauseUntil=performance.now()+3000;}
function updateJourneyControls(){
 document.body.classList.toggle('journey-mode',journey);$('journeyToggle').setAttribute('aria-pressed',String(journey));$('journeyToggle').textContent=journey?'Page mode':'Journey mode';
 $('autoToggle').hidden=!journey;$('journeySpeed').hidden=!journey;$('speedLabel').hidden=!journey;
 $('autoToggle').setAttribute('aria-pressed',String(autoScroll));$('autoToggle').setAttribute('aria-label',autoScroll?'Pause automatic scrolling':'Resume automatic scrolling');$('autoToggle').textContent=autoScroll?'Ⅱ Pause':'▷ Resume';
 $('journeySpeed').value=String(speed);
}
function setJourney(v){
 if(v===journey&&ready)return;
 journey=v;updateJourneyControls();if(!ready)return;
 render(false);go(pos,{play:false});pauseUntil=performance.now()+1000;
}
function tickScroll(t){
 const dt=Math.min(80,Math.max(0,t-(lastFrame||t)));lastFrame=t;
 if(ready&&journey&&autoScroll&&!handDown&&!document.hidden&&$('launch').hidden&&$('toc').hidden&&!$('lightbox').open&&t>=pauseUntil){
  fraction+=speed*dt/1000;
  const px=Math.floor(fraction);
  if(px){fraction-=px;const bottom=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;if(!bottom)window.scrollBy({top:px,behavior:'instant'});else{autoScroll=false;updateJourneyControls();}}
 }else fraction=0;
 requestAnimationFrame(tickScroll);
}
requestAnimationFrame(tickScroll);
window.addEventListener('scroll',queueActive,{passive:true});
window.addEventListener('wheel',pauseForInteraction,{passive:true});
window.addEventListener('touchstart',()=>{handDown=true;pauseForInteraction()},{passive:true});
window.addEventListener('touchmove',pauseForInteraction,{passive:true});
window.addEventListener('touchend',()=>{handDown=false;pauseForInteraction()},{passive:true});
window.addEventListener('touchcancel',()=>{handDown=false;pauseForInteraction()},{passive:true});
window.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'){handDown=true;pauseForInteraction()}},{passive:true});
window.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'){handDown=false;pauseForInteraction()}},{passive:true});
window.addEventListener('pointercancel',()=>{handDown=false;pauseForInteraction()},{passive:true});
window.addEventListener('blur',()=>{handDown=false;pauseForInteraction()});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))pauseForInteraction()});
$('journeyToggle').onclick=()=>{explicitMode=true;setJourney(!journey);};
$('autoToggle').onclick=()=>{autoScroll=!autoScroll;pauseUntil=0;updateJourneyControls()};
$('journeySpeed').onchange=e=>{speed=Number(e.target.value);pauseUntil=0};
mobileQuery.addEventListener('change',e=>{if(!explicitMode)setJourney(e.matches)});
reducedQuery.addEventListener('change',e=>{if(e.matches){autoScroll=false;visual=false;updateVisual();updateJourneyControls()}});
updateJourneyControls();
function measureChrome(){document.documentElement.style.setProperty('--footer-height',document.querySelector('footer').offsetHeight+'px');document.documentElement.style.setProperty('--mast-height',document.querySelector('.mast').offsetHeight+'px')}
new ResizeObserver(measureChrome).observe(document.querySelector('footer'));new ResizeObserver(measureChrome).observe(document.querySelector('.mast'));measureChrome();
function renderToc(){let q=$('search').value.toLowerCase().trim();let current='';$('tocList').innerHTML=pages.map((p,i)=>{const cat=p.chapter!=null?ch[p.chapter].place:i<4?'Introduction':'Collection & references';if(q&&!((p.title+' '+cat+' '+(p.year||'')).toLowerCase().includes(q)))return '';let header=cat!==current?'<h3>'+esc(cat)+'</h3>':'';current=cat;return header+'<button class="tocitem '+(i===pos?'active':'')+'" data-go="'+i+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(p.title)+(p.year?' · '+p.year:'')+'</button>'}).join('')}
function closeToc(){$('toc').hidden=true;$('contents').setAttribute('aria-expanded','false')}
function openToc(){$('toc').hidden=false;$('contents').setAttribute('aria-expanded','true');renderToc();$('search').focus()}
function setVolume(v){themeVolume=v;if($('masterVolume'))$('masterVolume').value=Math.round(v*100);backgroundVolume=Math.min(1,v*(.15/.72));theme.volume=v;ambient.volume=backgroundVolume;document.querySelectorAll("[data-volume]").forEach(el=>el.value=Math.round(v*100))}
function setSound(v){sound=v;$('music').setAttribute('aria-pressed',String(v));$('music').innerHTML='♫ <span>Sound '+(v?'on':'off')+'</span>';if(!v){theme.pause();ambient.pause();mode='idle'}}
function background(){if(!sound)return;theme.pause();mode='ambient';ambient.volume=backgroundVolume;ambient.play().catch(()=>{});}
function opening(){setSound(true);ambient.pause();theme.volume=themeVolume;mode='opening';theme.currentTime=0;theme.play().catch(()=>{mode='idle'})}
function reprise(){setSound(true);ambient.pause();mode='reprise';theme.volume=themeVolume;let start=Number.isFinite(theme.duration)?Math.max(0,theme.duration-10):20;theme.currentTime=start;theme.play().catch(()=>{})}
theme.addEventListener('ended',()=>{if(sound)background()});setVolume(themeVolume);$('masterVolume').value=Math.round(themeVolume*100);$('masterVolume').addEventListener('input',e=>setVolume(Number(e.target.value)/100));
$('music').onclick=()=>{if(sound)setSound(false);else{setSound(true);background()}};
function updateVisual(){document.body.classList.toggle('reduce-motion',!visual);$('effects').setAttribute('aria-pressed',String(visual));$('effects').title=visual?'Disable torch and page effects':'Enable torch and page effects';}
$('effects').onclick=()=>{visual=!visual;updateVisual()};updateVisual();
$('enter').onclick=()=>{$('launch').hidden=true;opening();go(1);$('main').focus({preventScroll:true})};$('silent').onclick=()=>{$('launch').hidden=true;go(0);$('main').focus({preventScroll:true})};
$('prev').onclick=()=>go(pos-1);$('next').onclick=()=>go(pos+1);$('home').onclick=()=>go(0);$('contents').onclick=()=>!$('toc').hidden?closeToc():openToc();$('closeToc').onclick=closeToc;$('search').oninput=renderToc;
$('pageNumber').addEventListener('change',e=>go(Number(e.target.value)-1));$('pageNumber').addEventListener('keydown',e=>{if(e.key==='Enter'){go(Number(e.target.value)-1);e.target.blur()}});
$('closeLight').onclick=()=>$('lightbox').close();$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go!==undefined)go(Number(b.dataset.go));if(b.dataset.photo!==undefined){const x=pageImages[Number(b.dataset.photo)];if(!x)return;$('bigImg').src=x.local||x.url;$('bigImg').alt=titleOf(x);$('bigCredit').innerHTML=credit(x);$('lightbox').showModal()}if('theme'in b.dataset)opening();if('ambient'in b.dataset){setSound(true);background()}if('reprise'in b.dataset)reprise();if('credits'in b.dataset){$('launch').hidden=true;go(98)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeToc();return}if(['INPUT','TEXTAREA','BUTTON'].includes(e.target.tagName)||!$('launch').hidden||$('lightbox').open)return;if(!journey&&e.key==='ArrowRight')go(pos+1);if(!journey&&e.key==='ArrowLeft')go(pos-1);});
let touch=null;$('main').addEventListener('touchstart',e=>{touch=[e.changedTouches[0].clientX,e.changedTouches[0].clientY]},{passive:true});$('main').addEventListener('touchend',e=>{if(!touch||journey)return;let dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)go(pos+(dx<0?1:-1))},{passive:true});
for(let y=-3000;y<=2100;y+=100){let t=document.createElement('span');t.className='tick'+(y%1000===0?' major':'');t.style.left=((y+3000)/5100*100)+'%';$('scale').append(t);if(y%1000===0){let l=document.createElement('span');l.className='tick-label';l.style.left=t.style.left;l.textContent=y===0?'BC / AD':Math.abs(y)+(y<0?' BC':' AD');if(y===-3000)l.style.transform='none';$('scale').append(l)}}
window.addEventListener('hashchange',()=>{let m=location.hash.match(/^#page-(\d+)$/);if(m&&Number(m[1])-1!==pos){$('launch').hidden=true;go(Number(m[1])-1,{play:false})}});
async function boot(){try{let r=await fetch('assets/photos.json');photoSets=await r.json()}catch(e){console.warn('Image archive unavailable',e)}$('launchPhotos').innerHTML=coverGrid();let m=location.hash.match(/^#page-(\d+)$/);if(m){pos=Math.max(0,Math.min(99,Number(m[1])-1));$('launch').hidden=true}ready=true;render(false);if(journey&&m)go(pos,{play:false});}
boot();
