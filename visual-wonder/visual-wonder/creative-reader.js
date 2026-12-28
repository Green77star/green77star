(() => {
  'use strict';
  const book=document.body.dataset.book;
  const root=document.getElementById('book-pages');
  const $=id=>document.getElementById(id);
  const mob=matchMedia('(max-width:760px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const imgBase='./assets/creative/images/';
  const audioBase='./assets/creative/audio/';
  const library={
    MIM:['Musical Instrument Museum · global collections','https://mim.org/about-mim/'],
    MET:['The Met · Musical Instruments collection','https://www.metmuseum.org/departments/musical-instruments'],
    ORCH:['Philharmonia · instrument guide','https://philharmonia.co.uk/resources/instruments/'],
    ABLE:['Ableton · Learning Music','https://learningmusic.ableton.com/'],
    GAM:['UNESCO · Indonesian Gamelan','https://ich.unesco.org/en/RL/gamelan-01607'],
    DIDG:['AIATSIS · Aboriginal Sound Instruments','https://aiatsis.gov.au/sites/default/files/research_pub/aboriginal-sound-instruments_0.pdf'],
    DANCE:['UNESCO · living cultural heritage lists','https://ich.unesco.org/en/lists'],
    BALLET:['The Met · The Ballet','https://www.metmuseum.org/essays/the-ballet'],
    FLAM:['UNESCO · Flamenco','https://ich.unesco.org/en/RL/flamenco-00363'],
    DAB:['UNESCO · Palestinian Dabkeh','https://ich.unesco.org/en/RL/dabkeh-traditional-dance-in-palestine-01998'],
    INDIA:['India CCRT · cultural arts catalogue','https://ccrtindia.gov.in/publication-and-audio-visual-productions/audio-visual-catalogue/'],
    SAMAN:['UNESCO · Saman dance','https://ich.unesco.org/en/USL/saman-dance-00509'],
    FURYU:['UNESCO · Japanese Furyu-odori','https://ich.unesco.org/en/RL/furyu-odori-ritual-dances-imbued-with-people-s-hopes-and-prayers-01701'],
    KHON:['UNESCO · Thai Khon dance drama','https://ich.unesco.org/en/RL/khon-masked-dance-drama-in-thailand-01385'],
    AFRO:['Smithsonian Folkways · African music & dance','https://folkways-media.si.edu/docs/folkways/African_Immigrant_Music_Lesson.pdf'],
    SAMBA:['UNESCO · Samba de Roda','https://ich.unesco.org/en/RL/samba-de-roda-of-the-reconcavo-of-bahia-00101'],
    BACH:['UNESCO · Dominican Bachata','https://ich.unesco.org/en/RL/music-and-dance-of-dominican-bachata-01514'],
    TANGO:['UNESCO · Tango','https://ich.unesco.org/en/RL/tango-00258'],
    CAP:['UNESCO · Capoeira Circle','https://ich.unesco.org/en/RL/capoeira-circle-00892'],
    HULA:['U.S. National Park Service · Hawaiian music & dance','https://www.nps.gov/locations/hawaii/music-and-dance.htm'],
    HAKA:['Te Papa · Haka: Te Taiao','https://www.tepapa.govt.nz/digital-museum/explore-digital-museum/maori/haka-te-taiao'],
    HIPHOP:['Smithsonian · Hip Hop','https://postalmuseum.si.edu/stamp-stories-hip-hop'],
    BHARAT:['Nritya Sudha · Bharatanatyam accompanying musicians','https://hindutemplerhythms.org/vidyanjali-orchestra/'],
    KATHAK:['University of the Arts Helsinki · Kathak','https://disco.teak.fi/asia/kathak-the-indo-persian-dance-style/'],
    BHANGRA:['Oak National Academy · Bhangra as fusion','https://www.thenational.academy/teachers/programmes/music-secondary-ks4-ocr/units/bhangra/lessons/bhangra-as-fusion'],
    AMAPIANO:['Roland Education · Amapiano instrumentation','https://articles.roland.com/production-hacks-creating-amapiano-tracks/'],
    DANCEHALL:['Jamaica Information Service · Dancehall','https://jis.gov.jm/jamaica/dancehall/'],
    SALSA:['Smithsonian · Latin jazz glossary and clave','https://americanhistory.si.edu/explore/projects/smithsonian-jazz/collections-and-archives/latin-jazz/glossary'],
    KPOP:['PBS/WETA · Korean Cultural Center K-pop Academy','https://www.pbs.org/video/k-pop-pats4r/']
  };
  const musicRefs=['MET','MIM','ORCH','ABLE','GAM','DIDG'];
  const danceRefs=['DANCE','BALLET','FLAM','DAB','INDIA','SAMAN','FURYU','KHON','AFRO','SAMBA','BACH','TANGO','CAP','HULA','HAKA','HIPHOP','KPOP','BHARAT','KATHAK','BHANGRA','AMAPIANO','DANCEHALL','SALSA'];
  const clipNames={
    'music-theme':'Musical Wonder theme','dance-theme':'Dancing Wonder theme',piano:'Piano',violin:'Violin',guitar:'Acoustic guitar',flute:'Concert flute',sax:'Saxophone',oud:'Oud-inspired',sitar:'Sitar-inspired',tabla:'Tabla-inspired',kora:'Kora-inspired',djembe:'Djembe-inspired',gamelan:'Gamelan-inspired',steelpan:'Steelpan-inspired',synth:'Synthesizer','dance-latin':'Latin rhythm study','dance-africa':'West African percussion study','dance-southasia':'South Asian rhythm study','dance-flamenco':'Flamenco-inspired rhythm study','dance-street':'Street dance groove','dance-waltz':'Triple-meter study','dance-samba':'Samba-inspired rhythm study'
  };
  Object.assign(clipNames,{"study-bharatanatyam":"Carnatic-inspired Bharatanatyam accompaniment","study-kathak":"Hindustani Kathak-inspired rhythm","study-odissi":"Odissi-inspired mardala and melody","study-bhangra":"Punjabi dhol and tumbi groove","study-bollywood":"Hindi-film-inspired fusion","study-jazz-swing":"Swing-jazz practice music","study-contemporary":"Contemporary dance study","study-kwaito":"Kwaito-inspired Pantsula groove","study-amapiano":"Amapiano-inspired log-drum groove","study-dancehall":"Jamaican dancehall-inspired riddim","study-house":"House dance groove","study-disco":"Disco-inspired waacking groove","study-kpop":"K-pop-inspired dance-pop","study-salsa":"Salsa-inspired clave groove","study-ballet":"Ballet class piano accompaniment","study-breaking":"Funky breaking practice breakbeat"});
  // External educational video links. These are opened at YouTube, never embedded or autoplayed.
  const videos={"Trumpet & trombone":[["Trumpet demonstration","QcIp7K2UFgE"],["Trombone demonstration","9MNS9LKcDII"]],"Harp":[["Harp demonstration","P2Xdb1ljd3g"]],"Qanun":[["World Music Series: Qanun","Mewl1wuI5mc"]],"Ney":[["Introduction to the ney","CvXH4uhoLw8"]],"Bansuri":[["Bansuri: introduction","M0nC4pIcqzU"]],"Veena":[["Saraswati veena","ep5-cIfUCUM"]],"Erhu":[["Erhu · Wesleyan University VIM","7MThMPSaBs0"]],"Guzheng & koto":[["Asian zithers: guzheng, đàn tranh and koto","BwtuJAjeIeE"],["Traditional Japanese koto","MpQ8bXZdeCQ"]],"Shakuhachi":[["Kojiro Umezaki: Japanese shakuhachi","vfeCv9WNWNE"]],"Taiko":[["Big Drum: Taiko in the United States","EETeF9robP8"]],"Mbira":[["Mbira and sansi · living heritage","jfYqq1RatuY"]],"Talking drum":[["The talking drum","JT3tIJzAkcc"]],"Balafon":[["Balafon: culture, construction and acoustics","vRaWi59i2HI"]],"Charango & panpipes":[["Andean instruments: museum curator tour","jUA6Cp04eXI"],["The charango","si6LrPmHrIU"]],"Accordion & bandoneon":[["Accordion versus bandoneón","9gi-lo-GSVA"]],"Didgeridoo":[["David Hudson: playing a didgeridoo","0XlEkeot7HM"]],"Foley, score & silence":[["Introduction to Foley and sound effects","_Jznye0iqYE"]],"Fusion with respect":[["Music of Central Asia: Borderlands","d3nBXzUvyxI"]],"The listening library":[["Explore the Musical Instrument Museum","5m0IbrN6MhA"]],"Polka & folk dance":[["Polka!","MC3Ztal5gzc"]],"Irish step dance":[["Irish music and dance · TEDxGreensboro","5yD1Np-86e4"]],"Circle dances":[["Greek folk dance: Karaguna","qgbEdTuLnHM"]],"Dabkeh":[["Dabkeh, traditional dance in Palestine","VBQx3BXZ_74"]],"Raqs sharqi":[["Suraya Hilal & Les Musiciens du Nil — Egyptian dance with musicians","mYlCQEViXgs"],["Hossam Ramzy — Egyptian dance percussion: Masmoudi","g-ECV76QH5E"]],"Odissi":[["Odissi dance · Srjan Odissi Academy","mHMaDDA17Ic"]],"Kandyan dance":[["Kandyan dance, Sri Lanka","EM8LJyaEisU"]],"Chinese fan dances":[["Traditional Chinese fan dance","qwXLpxsj8Mc"]],"Bon Odori":[["Bon Odori: Dancing with Ancestors","H0k0Z-gu5L8"]],"Korean fan dance":[["Buchaechum · K-Community Challenge","pG-Ehiala80"]],"Saman":[["Saman dance","E2RZaxW_-A0"]],"Thai classical dance":[["Khon: masked dance drama in Thailand","ZD6Zug4fWQY"]],"Eskista":[["The Ecstasy of Eskista · TED","yJ1uGfCWIt0"]],"Bachata":[["Music and dance of Dominican Bachata","C_UkJ3meWII"]],"Tango":[["El tango","5zSWuMUhKIk"]],"Cumbia":[["Colombian folk dance: Cumbia","WP330C8kOfQ"]],"Capoeira":[["Capoeira circle","Vhgot9H7vZw"]],"Hula":[["Hula: preserving Native Hawaiian language and culture","upK-xODTd50"]],"Haka":[["Te Papa: Haka Ka Mate performed by Ngāti Toa","PI3r1ScJaQc"]],"The world dance library":[["Moutya · Seychelles","LV16igxE0t8"],["Kalela dance · Zambia","R7z_2EE43J0"]],"Bharatanatyam":[["Impana Kulkarni — Sriranjini Varnam, with Carnatic orchestra","N9mlKkP3lWA"],["Vyjayanthimala Bali — Bharatanatyam recital with musicians","8LQTH6ihgjE"]],"Kathak":[["Zakir Hussain & Rajendra Gangani — live tabla and Kathak","aybt_cNNCSA"],["Sangeet Gurugriha Academy — Kathak with live tabla and bols","Aiml6yE98dQ"]],"Bhangra":[["Bhangra with dhol beats · chaal","tmnw6av7MBs"]],"Bollywood film dance":[["BBC Sport · Bollywood dance introduction","3NomZw-KD34"]],"Ballet":[["Royal Ballet company class and piano accompaniment","M8zytT-8uuI"]],"Contemporary dance":[["Movement, sound and play · TEDx","HrgpeuPbp-I"]],"Jazz dance":[["Beginner jazz dance · warm-up and technique","KmVMInvINt4"]],"Tap":[["Tap dancing in America · Jacob’s Pillow","g7yqU8icB-s"]],"Pantsula":[["Pantsula dance · Life in Progress","r408kWSr1qU"]],"Amapiano movement":[["This Is Amapiano · BBC Africa documentary","ou0luMrf1mU"]],"Dancehall":[["Out There Without Fear · Jamaica’s dancehall","fSkx-Us3Rzs"]],"House dance":[["House dance · If Cities Could Dance","aWkIGkPPfGs"]],"Waacking":[["How to Waack · dance context and technique","xsqu1CmDWro"]],"K-pop choreography":[["Korean Cultural Center K-pop Academy · WETA","vlksVz6Ispo"]],"Salsa":[["Salsa! The Dance Sensation","49uk9K-eEOQ"]],"Kpanlogo":[["Kpanlogo drum rhythm · Gansango African Dance Company","0-MVIiaanMk"]],"Waltz":[["Ballroom waltz · basic step demonstration","1abfAoBvDPo"]],"Flamenco":[["Flamenco · living cultural heritage","qEJAQuEgGzQ"]],"Samba":[["Samba de Roda of Recôncavo of Bahia","lIN-EIs4VzE"]],"Drum-led dance":[["Kankouran West African Dance · Museum of African Art","JQQIYXX3vUc"]],"Hip-hop dance":[["The evolution of hip-hop dance","dPUOzoRu5Yg"]],"Breaking":[["The origins of breaking culture · in the Bronx","6bJK8SS0vfI"]]};
  const colors=['#322257','#183d46','#522c4c','#2b365d','#5b352e','#2d3d5d','#3d2761','#264147','#4c2748','#593a3a'];
  const player=$('theme-audio'),themeBtn=$('theme-toggle');
  const themeKey=book+'-theme';
  let pageList=[],current=1,changing=false,scrollTimer=null,unlockTimer=null;
  // Keep a single media element across the whole book. This avoids overlapping sounds
  // and retains a browser's gesture-based permission when changing instruments.
  let soundEnabled=true,needsGesture=false,pagePaused=false,externalPaused=false,soundKey=null,playRequest=0,wasPlaying=false;
  try{soundEnabled=sessionStorage.getItem('creative-wonder-sound')!=='muted';}catch{}
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sourceAnchor=code=>library[code]?'<a href="'+escape(library[code][1])+'" rel="noopener noreferrer" target="_blank">'+escape(library[code][0])+' ↗</a>':'';
  const listSources=()=>'<div class="source-list">'+(book==='music'?musicRefs:danceRefs).map(sourceAnchor).join('')+'</div>';
  function cover(r){
    const [cat,title,eyebrow,lead,body,image,audio]=r;
    const heading=title.split(' ').join('<br>');
    return '<section class="book-page cover active" id="page-1" aria-label="Page 1: '+escape(title)+'"><img class="cover-art" src="'+imgBase+image+'.jpg" alt="Cinematic original cover illustration"><div class="cover-scrim"></div><span class="page-num">01 / 55</span><div class="cover-content"><div class="edition">'+escape(eyebrow)+' · 55 PAGES</div><h1>'+heading+'</h1><p>'+escape(lead)+'<br>'+escape(body)+'</p><div class="cover-buttons"><button class="cover-start" data-begin>Start exploring →</button><button class="sound-btn" data-theme-cover aria-pressed="false">♫ Enable sound</button></div><p class="credit-small">Music follows each page · Teen edition</p></div></section>';
  }
  function page(r,i){
    const [cat,title,deck,body,tip,tech,art,clip,source]=r;
    const pageNum=i+1,credit=source==='CREDITS',sources=source==='SOURCES';
    const indirect=['Harp','Qanun','Ney','Bansuri','Veena','Erhu','Taiko','Mbira','Talking drum','Accordion & bandoneon','Didgeridoo','Polka & folk dance','Circle dances','Dabkeh','Raqs sharqi','Kathak','Odissi','Kandyan dance','Chinese fan dances','Korean fan dance','Saman','Eskista','Cumbia','Capoeira','Hula','Haka','Waacking'].includes(title);
    const layout=credit||sources?' credits':(indirect?' type-page indirect':i%5===0?' type-page':i%4===0?' feature':i%3===0?' flip':'');
    const label1=book==='music'?'Listen / Try this':'Look / Try this',label2=book==='music'?'Director’s note':'Music & choreography';
    const sound=clip?'<div class="audio-row"><button class="listen-btn" data-clip="'+escape(clip)+'" aria-pressed="false"><span aria-hidden="true">▶</span> '+escape(clipNames[clip]||clip)+'</button><span class="audio-note">Original AI sound study</span></div>':'';
    const videoLinks=videos[title]&&(!clip||book==='dance')?'<div class="video-links">'+videos[title].map(([name,id])=>'<a class="watch-btn" data-video-link href="https://www.youtube.com/watch?v='+escape(id)+'" rel="noopener noreferrer" target="_blank"><span aria-hidden="true" class="yt-icon">▶</span><span><strong>'+escape(name)+'</strong><small>Watch on YouTube · External video</small></span></a>').join('')+'</div>':'';
    const referenceNote=book==='dance'&&i>=8&&i<=48?'<p class="style-audio-note">'+(clip?'AI-inspired practice music, not a recording of the traditional performance.':(pageNum>=19&&pageNum<=21?'Listen to the actual dance and its musicians on YouTube. No generated soundtrack on this page.':'No matched practice track: use the performance link below.'))+'</p>':'';
    const refs=credit||sources?listSources():sourceAnchor(source)?'<div class="reference">Explore: '+sourceAnchor(source)+'</div>':'';
    return '<section class="book-page'+layout+'" id="page-'+pageNum+'" aria-label="Page '+pageNum+': '+escape(title)+'" style="--tone:'+colors[(i+Math.floor(i/7))%colors.length]+'"><div class="page-copy"><div class="chapter-tag">'+escape(cat)+'</div><h2>'+escape(title)+'</h2><p class="deck">'+escape(deck)+'</p><p class="bodytext">'+escape(body)+'</p><div class="tip-block"><b>'+label1+'</b>'+escape(tip)+'</div><div class="tip-block second"><b>'+label2+'</b>'+escape(tech)+'</div>'+sound+referenceNote+videoLinks+refs+'</div><div class="page-visual"><img src="'+imgBase+escape(art)+'.jpg" alt="'+(art==='dance-thai-khon'?'AI illustration of two Thai Khon performers in ornate costumes and a traditional demon mask':'AI editorial visual related to the chapter’s theme')+'" loading="lazy" decoding="async"><p class="visual-caption">'+(art==='dance-thai-khon'?'Thai Khon dance-drama · AI editorial illustration':indirect?'Related collection illustration · not a depiction of this tradition':'AI editorial artwork · related imagery, not documentary reference')+'</p></div><span class="page-num">'+String(pageNum).padStart(2,'0')+' / 55</span></section>';
  }
  function setStatus(t){$('sound-status').textContent=t;}
  function updateAudioButtons(){
    const on=soundEnabled&&!needsGesture&&!externalPaused;
    const label=soundEnabled&&externalPaused?'Resume sound':needsGesture&&soundEnabled?'Enable sound':soundEnabled?'Sound on':'Sound off';
    themeBtn.setAttribute('aria-pressed',String(on));
    themeBtn.setAttribute('aria-label',label);
    themeBtn.setAttribute('title',externalPaused?'Resume automatic page audio':needsGesture?'Enable automatic page audio':soundEnabled?'Mute all audio':'Unmute automatic page audio');
    themeBtn.innerHTML=(on?'♫ ':'◖ ')+'<span>'+label+'</span>';
    root.querySelectorAll('[data-theme-cover]').forEach(b=>{b.setAttribute('aria-pressed',String(on));b.textContent='♫ '+label});
    root.querySelectorAll('[data-clip]').forEach(b=>{
      const playing=soundEnabled&&!player.paused&&b.dataset.clip===soundKey&&b.closest('.book-page')===pageList[current-1];
      b.setAttribute('aria-pressed',String(playing));b.innerHTML=(playing?'Ⅱ':'▶')+' '+escape(clipNames[b.dataset.clip]||b.dataset.clip);
    });
  }
  function rememberSound(){try{sessionStorage.setItem('creative-wonder-sound',soundEnabled?'on':'muted');}catch{}}
  function stylePage(){return book==='dance'&&current>=9&&current<=49;}
  function desiredSound(){
    const key=pageList[current-1]?.querySelector('[data-clip]')?.dataset.clip;
    return key||(stylePage()?null:themeKey);
  }
  function pausePlayer(){
    ++playRequest;
    player.pause();
    updateAudioButtons();
  }
  function playSound(key,{restart=false}={}){
    if(!soundEnabled||pagePaused||!pageList.length||document.hidden)return;
    const request=++playRequest;
    const isTheme=key===themeKey;
    if(soundKey!==key){
      player.pause();
      soundKey=key;
      player.src=audioBase+key+'.mp3';
    }else if(restart){player.currentTime=0;}
    player.loop=isTheme||stylePage();
    player.volume=isTheme?.23:.62;
    player.play().then(()=>{
      if(request!==playRequest)return;
      needsGesture=false;
      updateAudioButtons();
      setStatus('Playing '+(clipNames[key]||key));
    }).catch(err=>{
      if(request!==playRequest||err?.name==='AbortError')return;
      needsGesture=true;
      updateAudioButtons();
      setStatus(err?.name==='NotAllowedError'?'Tap Enable sound once to hear automatic page audio.':'Sound not available. Tap Enable sound to try again.');
    });
  }
  function playCurrent(){
    if(!soundEnabled||pagePaused)return;
    const key=desiredSound();
    if(!key){
      pausePlayer();
      soundKey=null;player.removeAttribute('src');player.load();
      needsGesture=false;updateAudioButtons();
      setStatus('No matched practice audio for this dance. Watch the linked performance.');
      return;
    }
    playSound(key);
  }
  function enterPage(n,force=false){
    const changed=n!==current;
    if(changed||force){pagePaused=false;externalPaused=false;}
    display(n);
    if(changed||force){
      if(!soundEnabled){pausePlayer();return;}
      playCurrent();
    }
  }
  function toggleSound(){
    if(soundEnabled&&!needsGesture&&!externalPaused){
      soundEnabled=false;pagePaused=false;pausePlayer();setStatus('Sound muted.');
    }else{
      soundEnabled=true;needsGesture=false;pagePaused=false;externalPaused=false;playCurrent();
    }
    rememberSound();updateAudioButtons();
  }
  function playClip(key){
    if(soundEnabled&&!player.paused&&soundKey===key){
      pagePaused=true;pausePlayer();setStatus('Sound paused for this page.');return;
    }
    soundEnabled=true;needsGesture=false;pagePaused=false;externalPaused=false;rememberSound();
    playSound(key,{restart:true});updateAudioButtons();
  }
  player.addEventListener('ended',()=>{
    // An instrument demonstration is heard once. Return to the quieter book theme.
    if(soundEnabled&&!pagePaused&&soundKey!==themeKey&&!stylePage())playSound(themeKey);
  });
  player.addEventListener('play',updateAudioButtons);
  player.addEventListener('pause',updateAudioButtons);
  themeBtn.addEventListener('click',toggleSound);
  root.addEventListener('click',event=>{
    if(event.target.closest('[data-video-link]')){
      if(soundEnabled){externalPaused=true;pagePaused=true;pausePlayer();setStatus('Book audio paused for YouTube. Tap Resume sound when you return.');}
      return;
    }
    const b=event.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-begin'))go(2);
    else if(b.hasAttribute('data-theme-cover'))toggleSound();
    else if(b.dataset.clip)playClip(b.dataset.clip);
  });
  // Some browsers block the first audible play request. The reader's next
  // intentional tap or page navigation unlocks it, without requiring a tap per page.
  document.addEventListener('click',event=>{
    if(!soundEnabled||!needsGesture||pagePaused||!pageList.length)return;
    if(event.target.closest('#theme-toggle,[data-theme-cover],[data-clip]'))return;
    playCurrent();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){wasPlaying=!player.paused;pausePlayer();}
    else if(wasPlaying&&soundEnabled&&!pagePaused&&soundKey){playSound(soundKey);wasPlaying=false;}
  });
  const drawer=$('contents'),toggle=$('contents-toggle'),search=$('search');
  function closeContents(){drawer.hidden=true;toggle.setAttribute('aria-expanded','false');}
  toggle.addEventListener('click',()=>{if(drawer.hidden){drawer.hidden=false;toggle.setAttribute('aria-expanded','true');search.focus();}else closeContents();});
  $('contents-close').addEventListener('click',()=>{closeContents();toggle.focus()});
  $('contents-list').addEventListener('click',e=>{let a=e.target.closest('[data-page]');if(a){e.preventDefault();go(Number(a.dataset.page));closeContents()}});
  search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();$('contents-list').querySelectorAll('a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q))});
  function display(n){
    current=n;pageList.forEach((el,i)=>el.classList.toggle('active',i+1===n));
    $('jump').value=String(n);$('prev').disabled=n===1;$('next').disabled=n===55;$('progress').style.width=(100*n/55)+'%';
    $('contents-list').querySelectorAll('a').forEach(a=>a.dataset.page===String(n)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    try{sessionStorage.setItem('creative-'+book+'-page',String(n));}catch{}
    if(location.hash!=='#page-'+n)history.replaceState(null,'','#page-'+n);
  }
  function go(n,initial=false){
    n=Math.min(55,Math.max(1,n||1));if(!pageList.length)return;
    enterPage(n,initial);
    if(mob.matches){changing=true;clearTimeout(unlockTimer);pageList[n-1].scrollIntoView({block:'start',behavior:initial||reduced.matches?'instant':'smooth'});unlockTimer=setTimeout(()=>{changing=false},initial?150:650);}
    else window.scrollTo({top:0,behavior:'instant'});
  }
  function checkScroll(){
    if(!mob.matches||changing||!pageList.length)return;
    let chosen=1,nearest=Infinity;
    for(let i=0;i<pageList.length;i++){const r=pageList[i].getBoundingClientRect();
      if(r.top<=120&&r.bottom>120){chosen=i+1;break;}
      const d=Math.abs(r.top-88);if(d<nearest){nearest=d;chosen=i+1;}}
    if(chosen!==current)enterPage(chosen);
  }
  window.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(checkScroll,100)},{passive:true});
  mob.addEventListener('change',()=>go(current,true));
  $('prev').addEventListener('click',()=>go(current-1));$('next').addEventListener('click',()=>go(current+1));
  $('jump').addEventListener('change',e=>go(Number(e.target.value)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeContents();return;}if(!drawer.hidden||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(document.activeElement.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();go(current+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(current-1)}});
  fetch('./'+book+'-book.txt?v=13').then(r=>{if(!r.ok)throw Error('book fetch failed');return r.text()}).then(data=>{
    const rows=data.trim().split(/\r?\n/).map(line=>line.split('|'));
    if(rows.length!==55||rows.some((r,i)=>r.length!==(i?9:8)))throw Error('invalid book data');
    root.innerHTML=rows.map((r,i)=>i===0?cover(r):page(r,i)).join('');
    pageList=[...root.querySelectorAll('.book-page')];
    $('contents-list').innerHTML=rows.map((r,i)=>'<a href="#page-'+(i+1)+'" data-page="'+(i+1)+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+escape(r[1])+'</a>').join('');
    $('jump').innerHTML=rows.map((r,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');
    const hash=location.hash.match(/^#page-(\d+)$/);
    let n=hash?Number(hash[1]):1;
    requestAnimationFrame(()=>go(n,true));
    updateAudioButtons();
  }).catch(err=>{root.innerHTML='<div class="loading">The book could not open. <a href="./creative-wonder.html">Return to the collection and try again.</a></div>';console.error(err)});
})();
