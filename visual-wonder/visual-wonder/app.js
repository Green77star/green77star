(() => {
'use strict';
const isSpider=document.body.classList.contains('spider-fish');const bookmarkKey=isSpider?'visual-wonder-spider-page':'visual-wonder-story-page';const chapters=window.STORY, el=id=>document.getElementById(id), allPages=[];const gen=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const url=name=>'./assets/'+name;let current=-1,navScheduled=false;
function chapterLink(ch,i,menu){const a=gen('a',menu?'menu-link':'chapter-card');a.href='#chapter-'+(i+1);a.style.setProperty('--chapter-color',ch.color);const img=gen('img');img.src=url(ch.pages[0].image);img.loading='lazy';img.alt='';const num=gen('span','', 'Chapter '+(i+1));const title=gen(menu?'b':'strong','',ch.title);a.append(img);if(menu){const block=gen('div');block.append(num,title);a.append(block);a.onclick=()=>el('chapters-dialog').close();}else a.append(num,title);return a;}
function photo(p){el('full-photo').src=url(p.image);el('full-photo').alt=p.alt;el('photo-title').textContent=p.title;el('save-photo').href=url(p.image);el('save-photo').download='Visual-Wonder-'+p.image.split('/').pop();el('photo-dialog').showModal();}
chapters.forEach((ch,i)=>{
  el('chapter-grid').append(chapterLink(ch,i,false));el('chapter-menu').append(chapterLink(ch,i,true));
  const sect=gen('section','chapter-section');sect.id='chapter-'+(i+1);sect.style.setProperty('--chapter-color',ch.color);sect.style.setProperty('--chapter-glow',ch.color+'20');
  const heading=gen('header','chapter-heading');const titles=gen('div');titles.append(gen('p','eyebrow','Chapter '+(i+1)+' · '+ch.intro),gen('h2','',ch.title));const facts=gen('div','chapter-facts');const fp=gen('p');fp.append(gen('b','',isSpider?'Creatures: ':'Marine life: '),document.createTextNode(ch.creatures));const op=gen('p');op.append(gen('b','',isSpider?'Setting: ':'Aquarium objects: '),document.createTextNode(ch.object));facts.append(fp,op);heading.append(titles,facts);sect.append(heading);
  ch.pages.forEach((p,j)=>{
    const n=allPages.length;const art=gen('article','spread'+(j===1?' reverse':''));art.id='page-'+(n+1);art.setAttribute('aria-label',p.title);const fig=gen('figure','picture');const b=gen('button');b.type='button';b.setAttribute('aria-label','View full image: '+p.title);b.addEventListener('click',()=>photo(p));const img=gen('img');img.src=url(p.image);img.alt=p.alt;img.loading='lazy';img.decoding='async';img.width=941;img.height=1672;b.append(img,gen('span','view','View full image'));fig.append(b);const txt=gen('div','story-text');txt.append(gen('p','lead',p.lead),gen('h3','',p.title),gen('p','narrative',p.body),gen('div','rule'));art.append(fig,txt);sect.append(art);allPages.push(art);
  });
  el('story').append(sect);
});
function saveProgress(){try{if(current>=0)localStorage.setItem(bookmarkKey,String(current+1));}catch{}}
function update(){navScheduled=false;const doc=document.documentElement;const ratio=Math.max(0,Math.min(1,scrollY/Math.max(1,doc.scrollHeight-innerHeight)));el('read-progress').firstElementChild.style.width=(ratio*100)+'%';el('read-progress').setAttribute('aria-valuenow',Math.round(ratio*100));let idx=-1;const checkpoint=innerHeight*.42;for(let i=0;i<allPages.length;i++){if(allPages[i].getBoundingClientRect().top<=checkpoint)idx=i;else break;}if(idx!==current){current=idx;saveProgress();}const end=document.querySelector('.ending').getBoundingClientRect().top<innerHeight*.52;el('read-nav').hidden=current<0||end;el('page-label').textContent='Page '+(current+1)+' of '+allPages.length;el('prev-page').disabled=current<=0;el('next-page').textContent=current===allPages.length-1?'Finish ›':'Next ›';}
function schedule(){if(!navScheduled){navScheduled=true;requestAnimationFrame(update);}}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('load',schedule);
el('prev-page').onclick=()=>{if(current>0)allPages[current-1].scrollIntoView({block:'start'});};
el('next-page').onclick=()=>{if(current>=0&&current<allPages.length-1)allPages[current+1].scrollIntoView({block:'start'});else document.querySelector('.ending').scrollIntoView({block:'start'});};
el('chapter-open').onclick=()=>el('chapters-dialog').showModal();el('chapter-close').onclick=()=>el('chapters-dialog').close();el('photo-close').onclick=()=>el('photo-dialog').close();
for(const dialog of [el('chapters-dialog'),el('photo-dialog')])dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
try{const bookmarked=Number(localStorage.getItem(bookmarkKey));if(Number.isInteger(bookmarked)&&bookmarked>1&&bookmarked<=allPages.length){el('resume').hidden=false;el('resume').textContent='Continue from page '+bookmarked;el('resume').onclick=()=>allPages[bookmarked-1].scrollIntoView({block:'start'});}}catch{}
update();
})();
