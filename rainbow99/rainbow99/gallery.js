(()=>{'use strict';
const $=id=>document.getElementById(id),data=window.RAINBOW_GALLERY||[],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let filter='All',expanded=false,visible=[],selected=0,returnFocus=null;
const grid=$('wonder-grid'),dialog=$('photo-dialog'),more=$('wonder-more');
const group=()=>filter==='All'?data:data.filter(im=>im.category===filter);
function render(){const items=group();grid.classList.toggle("featured",filter==="All"&&!expanded);visible=expanded||filter!=='All'?items:items.slice(0,8);grid.innerHTML=visible.map((im,i)=>'<button class="wonder-card" data-picture="'+i+'" aria-label="View '+esc(im.alt)+'"><img loading="lazy" decoding="async" src="assets/'+esc(im.file)+'" alt="'+esc(im.alt)+'"><span class="wonder-caption"><small>'+esc(im.category)+'</small><strong>'+esc(im.alt)+'</strong></span></button>').join('');$('wonder-count').textContent=visible.length+' of '+items.length+' photographs';more.hidden=filter!=='All'||items.length<=8;more.textContent=expanded?'Show fewer photographs':'View all photographs';}
document.querySelectorAll('[data-gallery-filter]').forEach(btn=>btn.onclick=()=>{filter=btn.dataset.galleryFilter;expanded=false;document.querySelectorAll('[data-gallery-filter]').forEach(b=>{const on=b===btn;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});render()});
more.onclick=()=>{expanded=!expanded;render();if(!expanded)$('wonder-title').scrollIntoView({block:'start'})};
function show(i){selected=Math.max(0,Math.min(visible.length-1,i));const im=visible[selected];if(!im)return;$('photo-category').textContent=im.category;$('photo-dialog-title').textContent=im.alt;$('photo-large').src='assets/'+im.file;$('photo-large').alt=im.alt;$('photo-position').textContent=(selected+1)+' / '+visible.length;$('photo-credit').innerHTML=esc(im.author)+' · '+(im.license_url?'<a href="'+esc(im.license_url)+'" target="_blank" rel="noopener">'+esc(im.license)+'</a>':esc(im.license))+(im.source?' · <a href="'+esc(im.source)+'" target="_blank" rel="noopener">Original photograph</a>':'');$('photo-prev').disabled=selected===0;$('photo-next').disabled=selected===visible.length-1}
grid.onclick=e=>{const card=e.target.closest('[data-picture]');if(!card)return;returnFocus=card;show(Number(card.dataset.picture));dialog.showModal();$('photo-close').focus()};
$('photo-close').onclick=()=>dialog.close();$('photo-prev').onclick=()=>show(selected-1);$('photo-next').onclick=()=>show(selected+1);
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1)});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{if(returnFocus)returnFocus.focus()});
render();
})();
