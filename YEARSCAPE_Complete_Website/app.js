(()=>{'use strict';const $=s=>document.getElementById(s),books=window.books;const genres=['Movies','Music','Sports','Technology','Business & Economy','Science & Discovery','Travel & Culture'],years=[2026,2025,2024,2023],colors=['#d6c5b5','#dfcbdc','#b6c6c9','#c0cfda','#c6d8c6','#d0c5dd','#dcc6a4'];let filter={year:'all',category:'all',search:'',saved:false},active=null;let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem('yearscape-saved')||'[]'))}catch{}
const anthem=$('anthem-audio');
let themeEnabled=true;
try{themeEnabled=localStorage.getItem('yearscape-theme-enabled')!=='false'}catch{}
let playbackBlocked=false;
let editionOwnsPlayback=false;
let manuallyPaused=false;
function updateTheme(){
  $('theme-pref').textContent='Opening theme: '+(themeEnabled?'on':'off');
  $('theme-pref').setAttribute('aria-pressed',String(themeEnabled));
  $('theme-toggle').textContent=anthem.paused?'Play theme':'Pause theme';
  $('reader-theme-toggle').textContent=anthem.paused?'Play music':'Pause music';
  $('theme-status').textContent=!themeEnabled?'Automatic playback off':playbackBlocked?'Tap Play theme to listen':anthem.ended?'Theme finished':anthem.paused?'Paused':'Now playing';
}
function startTheme(restart=false){
  if(restart){try{anthem.currentTime=0}catch{}}
  playbackBlocked=false;
  let result;
  try{result=anthem.play()}catch{playbackBlocked=true;updateTheme();return}
  if(result&&typeof result.catch==='function')result.catch(()=>{if(active&&$('detail').open){playbackBlocked=true;updateTheme()}});
  updateTheme();
}
function playOpeningTheme(){
  manuallyPaused=false;
  if(!themeEnabled){updateTheme();return}
  editionOwnsPlayback=true;
  startTheme(true);
}
$('theme-pref').onclick=()=>{
  themeEnabled=!themeEnabled;
  try{localStorage.setItem('yearscape-theme-enabled',String(themeEnabled))}catch{}
  if(!themeEnabled){anthem.pause();editionOwnsPlayback=false}
  updateTheme();
};
$('theme-toggle').onclick=$('reader-theme-toggle').onclick=()=>{
  if(anthem.paused){manuallyPaused=false;editionOwnsPlayback=true;startTheme(anthem.ended)}
  else {manuallyPaused=true;anthem.pause()}
};
// Inline reader preserves the same audio element and page on mobile.
for(const [id,format] of [['mobile','mobile'],['desktop','pc']]){
  $(id).addEventListener('click',e=>{
    if(!active||!window.yearscapeReader)return;
    e.preventDefault();
    if(themeEnabled&&!manuallyPaused&&anthem.paused){
      editionOwnsPlayback=true;
      startTheme(anthem.ended);
    }
    window.yearscapeEngagement?.('reading_format',format);
    window.yearscapeReader.open(active,format);
  });
}
// Play or retry the theme in the user's file-click gesture, without
// restarting a running track or overriding an explicit pause/off choice.
for(const id of ['downloadMobile','downloadDesktop']){
  $(id).addEventListener('click',()=>{
    window.yearscapeEngagement?.('reading_format',id==='downloadMobile'?'download-mobile':'download-pc');
    if(themeEnabled&&!manuallyPaused&&anthem.paused){
      editionOwnsPlayback=true;
      startTheme(anthem.ended);
    }
  });
}
['play','pause','ended','error'].forEach(event=>anthem.addEventListener(event,updateTheme));
updateTheme();
function persist(){try{localStorage.setItem('yearscape-saved',JSON.stringify([...saved]))}catch{}}
function toggle(id){saved.has(id)?saved.delete(id):saved.add(id);persist();render();if(active)$('bookmark').textContent=saved.has(active.id)?'Remove from saved':'Save edition'}
function chip(text,value,key){let b=document.createElement('button');b.className='chip';b.textContent=text;b.setAttribute('aria-pressed',String(filter[key]===value));b.onclick=()=>{filter[key]=value;render()};return b}
function render(){ $('years').replaceChildren(chip('All years','all','year'),...years.map(y=>chip(y,y,'year')));$('categories').replaceChildren(chip('All interests','all','category'),...genres.map(c=>chip(c,c,'category')));let term=filter.search.toLowerCase().trim();let list=books.filter(b=>(filter.year==='all'||b.year===filter.year)&&(filter.category==='all'||b.category===filter.category)&&(!filter.saved||saved.has(b.id))&&(!term||[b.category,b.year,b.description].join(' ').toLowerCase().includes(term)));$('count').textContent=(filter.saved?'Saved · ':'')+list.length+' editions';$('saved').textContent=filter.saved?'Show all editions':'Saved editions'+(saved.size?' ('+saved.size+')':'');$('clear').hidden=filter.year==='all'&&filter.category==='all'&&!term&&!filter.saved;$('shelves').replaceChildren();for(let y of years){let ys=list.filter(b=>b.year===y).sort((a,b)=>genres.indexOf(a.category)-genres.indexOf(b.category));if(!ys.length)continue;let sec=document.createElement('section');sec.className='shelf';sec.innerHTML='<div class="shelf-head"><h3>'+y+'</h3><small>'+ys.length+' editions</small></div><div class="grid"></div>';for(let b of ys){let card=document.createElement('article');card.className='book';card.style.setProperty('--bg',colors[genres.indexOf(b.category)]);card.innerHTML='<button class="image-btn"><img loading="lazy"></button><button class="save" aria-label="Save edition">♡</button><div class="book-info"><div><h4></h4><small></small></div><button class="read">Read</button></div>';let img=card.querySelector('img');img.src=b.cover;img.alt=b.year+' '+b.category+' cover';card.querySelector('.image-btn').ariaLabel='Open '+b.year+' '+b.category;card.querySelector('.image-btn').onclick=()=>open(b);card.querySelector('h4').textContent=b.category;card.querySelector('small').textContent=b.year+' · '+b.pages+' pages';card.querySelector('.read').onclick=()=>open(b);let s=card.querySelector('.save');s.textContent=saved.has(b.id)?'♥':'♡';s.setAttribute('aria-pressed',String(saved.has(b.id)));s.onclick=()=>toggle(b.id);sec.querySelector('.grid').append(card)}$('shelves').append(sec)}if(!list.length)$('shelves').innerHTML='<div class="empty">No editions match. Clear filters to browse the collection.</div>'}
function open(b){window.yearscapeEngagement?.('edition_open',b.id);active=b;$('cover').src=b.cover;$('cover').alt=b.year+' '+b.category+' cover';$('edition').textContent='YEARSCAPE '+b.year+' · COLLECTOR’S EDITION';$('name').textContent=b.category;$('desc').textContent=b.description;$('pages').textContent=b.pages+' pages · Full-colour illustrated yearbook';$('mobile').href=$('downloadMobile').href=b.mobile;$('desktop').href=$('downloadDesktop').href=b.pc;$('bookmark').textContent=saved.has(b.id)?'Remove from saved':'Save edition';$('detail').showModal();playOpeningTheme()}
$('search').oninput=e=>{filter.search=e.target.value;render()};$('saved').onclick=()=>{filter.saved=!filter.saved;filter.year='all';filter.category='all';filter.search='';$('search').value='';render();$('archive').scrollIntoView()};$('clear').onclick=()=>{filter={year:'all',category:'all',search:'',saved:false};$('search').value='';render()};$('close').onclick=()=>$('detail').close();$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};$('detail').onclose=()=>{active=null;if(editionOwnsPlayback){anthem.pause();editionOwnsPlayback=false}updateTheme()};$('bookmark').onclick=()=>active&&toggle(active.id);
const spotlightBooks=books.slice().sort((a,b)=>b.year-a.year||genres.indexOf(a.category)-genres.indexOf(b.category));
if(spotlightBooks.length){
  const day=Math.floor(Date.now()/86400000), book=spotlightBooks[((day%spotlightBooks.length)+spotlightBooks.length)%spotlightBooks.length];
  $('spotlight-title').textContent=book.year+' · '+book.category;
  $('spotlight-desc').textContent=book.description+' Explore the illustrated 24-page collector’s edition.';
  $('spotlight-cover').src=book.cover;
  $('spotlight-cover').alt=book.year+' '+book.category+' cover';
  $('spotlight-open').onclick=()=>open(book);
}
render()})();
