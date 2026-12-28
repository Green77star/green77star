(()=>{
'use strict';
const $=id=>document.getElementById(id), audio=$('storybook-music'), sound=$('sound-toggle'), soundLabel=$('sound-label'), status=$('music-status'), begin=$('begin-story');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const getPref=key=>{try{return localStorage.getItem(key)}catch{return null}};
const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
let musicOptOut=getPref('vw-spider-music')==='off',soundPending=false;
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
 try{await audio.play();musicOptOut=false;setPref('vw-spider-music','on');updateSound('The Alpine adventure soundtrack is playing.');}
 catch{updateSound('Tap Music in the top bar when you are ready to listen.');}
 finally{soundPending=false;}
}
function pauseMusic(){audio.pause();musicOptOut=true;setPref('vw-spider-music','off');updateSound('Music paused.');}
sound.addEventListener('click',()=>{if(!audio.paused)pauseMusic();else playMusic();});
begin.addEventListener('click',()=>{if(!musicOptOut)playMusic();});
document.querySelector('#resume').addEventListener('click',()=>{if(!musicOptOut)playMusic();});
audio.addEventListener('play',()=>updateSound('The Alpine adventure soundtrack is playing.'));
audio.addEventListener('pause',()=>updateSound('Music paused.'));
audio.addEventListener('error',()=>updateSound('The soundtrack could not load. Tap Music to try again.'));
if(musicOptOut)updateSound('Music is off. You can turn it on whenever you like.');

const stage=$('wildlife-stage'), wildlife=$('wildlife-toggle');
const pref='vw-spider-wildlife';
let enabled=!reduceMotion.matches&&getPref(pref)!=='off',flightTimer=0,rabbitTimer=0,zebraTimer=0,lastFlight=0,lastScroll=scrollY;
const sprite=name=>'./assets/spider-fish/'+name+'.webp';
function addImg(parent,name,cls){const img=document.createElement('img');img.src=sprite(name);img.alt='';img.decoding='async';img.className=cls||'';parent.append(img);return img;}
function retire(node){node.addEventListener('animationend',e=>{if(e.target===node)node.remove();},{once:false});}
function bird(delay=0, reverse=false, i=0){
 if(!enabled||document.hidden||stage.querySelectorAll('.flyer').length>6)return;
 const el=document.createElement('div');el.className='flyer '+(reverse?'reverse-flight ':'')+(i%2?'violet':'rose');
 const small=innerWidth<560;el.style.setProperty('--bird-size',(small?36+Math.random()*12:45+Math.random()*19)+'px');
 el.style.setProperty('--flight-y',(16+Math.random()*34)+'vh');
 el.style.setProperty('--flight-time',(6.7+Math.random()*2.9)+'s');
 el.style.animationDelay=delay+'s';const flap=document.createElement('div');flap.className='bird-flap';addImg(flap,'bird-up','flap-up');addImg(flap,'bird-down','flap-down');el.append(flap);stage.append(el);retire(el);
}
function flock(){if(!enabled||document.hidden||Date.now()-lastFlight<3500)return;lastFlight=Date.now();bird(0,false,0);bird(.55,false,1);if(innerWidth>700)bird(1.25,Math.random()<.3,2);}
function rabbit(){if(!enabled||document.hidden||stage.querySelector('.rabbit'))return;const el=document.createElement('div');el.className='critter rabbit';const shape=document.createElement('div');shape.className='rabbit-shape';addImg(shape,'rabbit','rabbit-body');addImg(shape,'rabbit','rabbit-head');el.append(shape);stage.append(el);retire(el);}
function zebra(){if(!enabled||document.hidden||stage.querySelector('.zebra'))return;const el=document.createElement('div');el.className='critter zebra';addImg(el,'zebra');stage.append(el);retire(el);}
function suspend(){clearInterval(flightTimer);clearInterval(rabbitTimer);clearInterval(zebraTimer);flightTimer=rabbitTimer=zebraTimer=0;stage.replaceChildren();}
function start(){suspend();if(!enabled||document.hidden)return;flock();rabbit();flightTimer=setInterval(flock,7800);rabbitTimer=setInterval(rabbit,26000);zebraTimer=setInterval(zebra,36000);}
function sync(){wildlife.setAttribute('aria-pressed',String(enabled));wildlife.title=enabled?'Pause animated wildlife':'Play animated wildlife';wildlife.setAttribute('aria-label',wildlife.title);stage.hidden=!enabled;if(enabled)start();else suspend();}
wildlife.addEventListener('click',()=>{enabled=!enabled&&!reduceMotion.matches;setPref(pref,enabled?'on':'off');sync();});
reduceMotion.addEventListener?.('change',event=>{if(event.matches){enabled=false;sync();}});
window.addEventListener('scroll',()=>{if(Math.abs(scrollY-lastScroll)>150){lastScroll=scrollY;flock();}},{passive:true});
begin.addEventListener('click',()=>{flock();rabbit();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(enabled)start();});
sync();
})();
