(()=>{
'use strict';
const $=id=>document.getElementById(id), audio=$('storybook-music'), sound=$('sound-toggle'), soundLabel=$('sound-label'), status=$('music-status'), begin=$('begin-story');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const getPref=key=>{try{return localStorage.getItem(key)}catch{return null}};
const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const musicKey='vw-'+document.body.dataset.storyId+'-music';
let musicOptOut=getPref(musicKey)==='off',soundPending=false;
audio.volume=.55;
function updateSound(message){
 const active=!audio.paused&&!audio.ended;
 sound.setAttribute('aria-pressed',String(active));
 sound.setAttribute('aria-label',active?'Pause background music':'Play background music');
 sound.title=active?'Pause background music':'Play background music';
 soundLabel.textContent=active?'Music on':'Music';
 if(message!==undefined)status.textContent=message;
}
async function playMusic(){
 if(soundPending||(!audio.paused&&!audio.ended))return;
 soundPending=true;
 try{await audio.play();musicOptOut=false;setPref(musicKey,'on');updateSound('The adventure music is playing.');}
 catch{updateSound('Tap Music in the top bar when you are ready to listen.');}
 finally{soundPending=false;}
}
function pauseMusic(){audio.pause();musicOptOut=true;setPref(musicKey,'off');updateSound('Music paused.');}
sound.addEventListener('click',()=>{if(!audio.paused)pauseMusic();else playMusic();});
begin.addEventListener('click',()=>{if(!musicOptOut)playMusic();});
document.querySelector('#resume').addEventListener('click',()=>{if(!musicOptOut)playMusic();});
audio.addEventListener('play',()=>updateSound('The adventure music is playing.'));
audio.addEventListener('pause',()=>updateSound('Music paused.'));
audio.addEventListener('error',()=>updateSound('The soundtrack could not load. Tap Music to try again.'));
if(musicOptOut)updateSound('Music is off. You can turn it on whenever you like.');

const stage=$('wildlife-stage'), control=$('wildlife-toggle');
const key='vw-'+document.body.dataset.storyId+'-wildlife', flyer=document.body.dataset.flyer, walker=document.body.dataset.walker;
let enabled=!reduceMotion.matches&&getPref(key)!=='off',timer=null,last=0,lastY=scrollY;
function spawn(kind,name){if(!enabled||!name||document.hidden||stage.querySelector('.world-'+kind))return;
 const el=document.createElement('div');el.className='world-'+kind;el.style.setProperty('--flight-y',(18+Math.random()*28)+'vh');
 const img=document.createElement('img');img.src='./assets/world/'+name+'.webp';img.alt='';img.decoding='async';el.append(img);stage.append(el);
 el.addEventListener('animationend',e=>{if(e.target===el)el.remove()});
}
function visit(){if(!enabled||document.hidden||Date.now()-last<3500)return;last=Date.now();spawn('fly',flyer);spawn('walk',walker);}
function stop(){if(timer)clearInterval(timer);timer=null;stage.replaceChildren();}
function sync(){control.setAttribute('aria-pressed',String(enabled));control.title=enabled?'Pause animated wildlife':'Play animated wildlife';control.setAttribute('aria-label',control.title);stage.hidden=!enabled;stop();if(enabled&&!document.hidden){last=0;visit();timer=setInterval(visit,12000);}}
control.addEventListener('click',()=>{enabled=!enabled&&!reduceMotion.matches;setPref(key,enabled?'on':'off');sync()});
window.addEventListener('scroll',()=>{if(Math.abs(scrollY-lastY)>170){lastY=scrollY;visit()}},{passive:true});
begin.addEventListener('click',visit);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(enabled)sync()});
reduceMotion.addEventListener?.('change',e=>{if(e.matches){enabled=false;sync()}});
sync();
})();
