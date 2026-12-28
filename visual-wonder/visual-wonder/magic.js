(()=>{
'use strict';
const $=id=>document.getElementById(id), audio=$('storybook-music'), sound=$('sound-toggle'), soundLabel=$('sound-label'), status=$('music-status'), begin=$('begin-story'), canvas=$('magic-canvas'), starButton=$('stars-toggle');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const getPref=key=>{try{return localStorage.getItem(key)}catch{return null}};
const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
let musicOptOut=getPref('vw-music')==='off',soundPending=false;
audio.volume=.65;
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
 try{await audio.play();musicOptOut=false;setPref('vw-music','on');updateSound('Gentle fantasy music is playing.');}
 catch{updateSound('Tap Music in the top bar when you are ready to listen.');}
 finally{soundPending=false;}
}
function pauseMusic(){audio.pause();musicOptOut=true;setPref('vw-music','off');updateSound('Music paused.');}
sound.addEventListener('click',()=>{if(!audio.paused)pauseMusic();else playMusic();});
begin.addEventListener('click',()=>{if(!musicOptOut)playMusic();});
document.querySelector('#resume').addEventListener('click',()=>{if(!musicOptOut)playMusic();});
audio.addEventListener('play',()=>updateSound('Gentle fantasy music is playing.'));
audio.addEventListener('pause',()=>updateSound('Music paused.'));
audio.addEventListener('error',()=>updateSound('The soundtrack could not load. Tap Music to try again.'));
if(musicOptOut)updateSound('Music is off. You can turn it on whenever you like.');

const ctx=canvas.getContext('2d');let enabled=!reduceMotion.matches&&getPref('vw-stars')!=='off',width=0,height=0,particles=[],frame=0,last=0,lastSpawn=0,lastScroll=scrollY;
const colors=['#ffd87b','#fff3c1','#7af5ef','#e4b3ff','#b6c4ff'];
function resize(){width=innerWidth;height=innerHeight;let scale=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);ctx?.setTransform(scale,0,0,scale,0,0);}
function syncStars(){starButton.setAttribute('aria-pressed',String(enabled));starButton.setAttribute('aria-label',enabled?'Turn magical stars off':'Turn magical stars on');starButton.title=enabled?'Turn magical stars off':'Turn magical stars on';canvas.hidden=!enabled;if(!enabled){particles=[];if(frame)cancelAnimationFrame(frame);frame=0;ctx?.clearRect(0,0,width,height);}}
function spawn(count=3){
 if(!enabled||!ctx)return;
 for(let i=0;i<count;i++){
  if(particles.length>=44)break;
  const dir=Math.random()<.72?1:-1;
  const start=dir===1?-25:width+25;
  const y=height*(.15+Math.random()*.69);
  const end=dir===1?width+25:-25;
  particles.push({x:start,y,from:start,to:end,age:0,life:1.45+Math.random()*1.45,bend:(Math.random()-.5)*90,r:4+Math.random()*6,color:colors[Math.floor(Math.random()*colors.length)],phase:Math.random()*Math.PI*2,tail:32+Math.random()*54});
 }
 if(!frame){last=performance.now();frame=requestAnimationFrame(draw);}
}
function star(x,y,r,col,alpha,phase){
 ctx.save();ctx.translate(x,y);ctx.rotate(phase);ctx.globalAlpha=alpha;ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.15,-r*.15,r*.74,0);ctx.quadraticCurveTo(r*.15,r*.15,0,r);ctx.quadraticCurveTo(-r*.15,r*.15,-r*.74,0);ctx.quadraticCurveTo(-r*.15,-r*.15,0,-r);ctx.fill();ctx.restore();
}
function draw(now){
 frame=0;if(!enabled||!ctx)return;
 const dt=Math.min(.05,(now-last)/1000);last=now;ctx.clearRect(0,0,width,height);
 particles=particles.filter(p=>p.age<p.life);
 for(const p of particles){
  p.age+=dt;const t=Math.min(1,p.age/p.life);const x=p.from+(p.to-p.from)*t;const y=p.y+Math.sin(Math.PI*t)*p.bend;const alpha=Math.min(t*5,(1-t)*4,1)*.78;const d=Math.sign(p.to-p.from);
  const tx=x-d*Math.min(p.tail,Math.abs(x-p.from));const ty=y-5*Math.sin(t*6+p.phase);
  ctx.save();ctx.globalAlpha=alpha*.77;const grad=ctx.createLinearGradient(tx,ty,x,y);grad.addColorStop(0,'transparent');grad.addColorStop(1,p.color);ctx.strokeStyle=grad;ctx.lineWidth=1.8;ctx.lineCap='round';ctx.shadowColor=p.color;ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+x)/2,y+5,x,y);ctx.stroke();ctx.restore();
  star(x,y,p.r,p.color,alpha,p.phase+t*.8);ctx.save();ctx.fillStyle=p.color;for(let k=1;k<=3;k++){ctx.globalAlpha=alpha*(.9-k*.2);ctx.beginPath();ctx.arc(x-d*k*8,y+Math.sin(p.phase+k)*5,Math.max(0.6,p.r*.20-k*.18),0,Math.PI*2);ctx.fill();}ctx.restore();
 }
 if(particles.length)frame=requestAnimationFrame(draw);else ctx.clearRect(0,0,width,height);
}
function onScroll(){const now=performance.now(),distance=Math.abs(scrollY-lastScroll);if(distance>=14&&now-lastSpawn>145){lastScroll=scrollY;lastSpawn=now;spawn(distance>85?4:2);}}
function toggleStars(){enabled=!enabled;setPref('vw-stars',enabled?'on':'off');syncStars();if(enabled)spawn(7);}
starButton.addEventListener('click',toggleStars);window.addEventListener('resize',resize);window.addEventListener('scroll',onScroll,{passive:true});
reduceMotion.addEventListener?.('change',event=>{if(event.matches){enabled=false;syncStars();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){particles=[];if(frame)cancelAnimationFrame(frame);frame=0;ctx?.clearRect(0,0,width,height);}});
resize();syncStars();
begin.addEventListener('click',()=>spawn(8));document.querySelectorAll('.chapter-card').forEach(a=>a.addEventListener('click',()=>spawn(5)));
})();
