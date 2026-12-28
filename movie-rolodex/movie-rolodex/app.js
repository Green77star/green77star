"use strict";
const $=id=>document.getElementById(id), enc=encodeURIComponent, genreCodes="ADCRSTHFNPVM";
let selected=0, matches=films.slice(), savedOnly=false, visibleCount=24, spinning=false, autoTimer=null, artworkTimer=null, lastRequest=0, artCache=new Map(), requestSerial=0;
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem("dps-movie-rolodex-favorites")||"[]"))}catch{}
const filterIds=["genre","decade","actor","director","region"], fmtDecade=m=>Math.floor(m.year/10)*10+"s";
const unique=values=>[...new Set(values)].sort((a,b)=>String(a).localeCompare(String(b)));
function selectOptions(id,values,label){const sel=$(id);sel.replaceChildren(new Option(label,""));for(const v of values)sel.add(new Option(v,v))}
selectOptions("genre",unique(films.map(f=>f.genre)),"All genres");selectOptions("decade",unique(films.map(fmtDecade)),"All decades");selectOptions("actor",unique(films.map(f=>f.actor)),"All featured actors");selectOptions("director",unique(films.map(f=>f.director)),"All directors");selectOptions("region",unique(films.map(f=>f.region)),"All regions");
function mood(el,movie){const i=genreCodes.indexOf(movie.code);el.style.backgroundPosition=(i%4)*100/3+"% "+Math.floor(i/4)*50+"%"}
function current(){return matches[selected]}
function norm(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"").trim()}
function movieSearch(f){return f.title+" "+f.year}
function setLinks(m){const region=$("country").value, watchRegion=region.toLowerCase()==="gb"?"uk":region.toLowerCase(), title=enc(m.title), q=enc(movieSearch(m)), soundtrack=enc(m.title+" original motion picture soundtrack");
 $("justwatch").href="https://www.justwatch.com/"+watchRegion+"/search?q="+title;
 $("prime").href="https://www.primevideo.com/search/ref=atv_nb_sr?phrase="+title;
 $("youtube").href="https://www.youtube.com/results?search_query="+enc(m.title+" "+m.year+" official movie YouTube Movies & TV");
 $("apple").href="https://tv.apple.com/"+region.toLowerCase()+"/search?term="+title;
 $("appleText").textContent="Search catalog";
 $("spotify").href="https://open.spotify.com/search/"+soundtrack;
 $("appleMusic").href="https://music.apple.com/"+region.toLowerCase()+"/search?term="+soundtrack;
 $("ytMusic").href="https://music.youtube.com/search?q="+soundtrack;
}
function resetPoster(m){$("poster").hidden=true;$("poster").removeAttribute("src");$("poster").alt="";$("posterTitle").hidden=false;$("appleArt").hidden=true;$("artLabel").textContent="Original genre illustration";mood($("art"),m)}
function showArtwork(m,result){if(!current()||current().id!==m.id||!result)return;const img=$("poster");const nowRegion=$("country").value;if(result.region!==nowRegion)return;
 img.onload=()=>{if(current()?.id!==m.id||$("country").value!==nowRegion)return;img.hidden=false;$("posterTitle").hidden=true;$("artLabel").textContent="Apple catalog artwork";$("appleArt").href=result.trackViewUrl;$("appleArt").hidden=false};
 img.onerror=()=>{if(current()?.id===m.id)resetPoster(m)};
 img.alt=m.title+" movie artwork";img.src=result.artworkUrl100;$("apple").href=result.trackViewUrl;$("appleText").textContent="View matching catalog listing";
}
function requestArtwork(m){
 clearTimeout(artworkTimer);const country=$("country").value,k=m.id+":"+country;
 if(artCache.has(k)){showArtwork(m,artCache.get(k));return}
 artworkTimer=setTimeout(()=>{
 if(current()?.id!==m.id||$("country").value!==country)return;
 lastRequest=Date.now();const id=++requestSerial, callback="dpsMovieResult"+id, script=document.createElement("script");let timeout;
 const cleanup=()=>{clearTimeout(timeout);script.remove();delete window[callback]};
 window[callback]=data=>{const results=Array.isArray(data?.results)?data.results:[];const found=results.filter(r=>r.kind==="feature-movie"&&norm(r.trackName)===norm(m.title)&&r.artworkUrl100&&r.trackViewUrl&&/^https:\/\//.test(r.artworkUrl100)&&/^https:\/\//.test(r.trackViewUrl)).sort((a,b)=>Math.abs(new Date(a.releaseDate).getFullYear()-m.year)-Math.abs(new Date(b.releaseDate).getFullYear()-m.year))[0];const match=found&&Math.abs(new Date(found.releaseDate).getFullYear()-m.year)<=2?{artworkUrl100:found.artworkUrl100,trackViewUrl:found.trackViewUrl,region:country}:null;artCache.set(k,match);cleanup();showArtwork(m,match)};
 script.onerror=()=>{cleanup()};timeout=setTimeout(cleanup,7000);
 script.src="https://itunes.apple.com/search?term="+enc(m.title)+"&country="+country+"&media=movie&entity=movie&limit=10&callback="+callback;document.head.appendChild(script);
 },Math.max(400,4000-(Date.now()-lastRequest)));
}
function refreshSaved(){const m=current(),on=m&&saved.has(m.id);$("savedCount").textContent=saved.size;$("save").setAttribute("aria-pressed",String(!!on));$("save").textContent=on?"♥ Saved":"♡ Save film";$("savedToggle").setAttribute("aria-pressed",String(savedOnly))}
function renderCard(direction=1,animate=true,art=true){const m=current();if(!m)return;
 const prev=matches[(selected-1+matches.length)%matches.length],next=matches[(selected+1)%matches.length];
 $("position").textContent=(selected+1)+" / "+matches.length;$("titleStrip").textContent=m.title;$("yearStrip").textContent=m.year;$("posterTitle").textContent=m.title;
 $("title").textContent=m.title;$("theme").textContent=m.theme;$("synopsis").textContent=m.summary;restartCredits();$("genreBadge").textContent=m.genre;$("yearBadge").textContent=m.year;$("regionBadge").textContent=m.region;$("dir").textContent=m.director;$("cast").textContent=m.actor;
 resetPoster(m);mood($("prevArt"),prev);mood($("nextArt"),next);$("prevName").textContent=prev.title;$("nextName").textContent=next.title;
 setLinks(m);refreshSaved();if(animate){const el=$("movieCard");el.classList.remove("forward","back");void el.offsetWidth;el.classList.add(direction>0?"forward":"back")}
 if(art)requestArtwork(m);
}
function renderList(){const list=$("list");list.replaceChildren();for(const m of matches.slice(0,visibleCount)){const b=document.createElement("button");b.type="button";const t=document.createElement("span");t.className="listtitle";t.textContent=m.title+(saved.has(m.id)?" ♥":"");const d=document.createElement("span");d.className="listmeta";d.textContent=m.year+" · "+m.genre+" · "+m.director;b.append(t,d);b.onclick=()=>{stopSpin();selected=matches.findIndex(f=>f.id===m.id);renderCard();$("experience").scrollIntoView({behavior:"smooth",block:"start"})};list.append(b)}$("more").hidden=visibleCount>=matches.length;$("listCount").textContent=Math.min(visibleCount,matches.length)+" of "+matches.length}
function filter(){stopSpin();clearTimeout(artworkTimer);const old=current()?.id, q=norm($("search").value);matches=films.filter(m=>(!savedOnly||saved.has(m.id))&&(!$("genre").value||m.genre===$("genre").value)&&(!$("decade").value||fmtDecade(m)===$("decade").value)&&(!$("actor").value||m.actor===$("actor").value)&&(!$("director").value||m.director===$("director").value)&&(!$("region").value||m.region===$("region").value)&&(!q||norm(m.title).includes(q)));
 selected=Math.max(0,matches.findIndex(m=>m.id===old));visibleCount=24;$("count").textContent=matches.length+" of 500 films"+(savedOnly?" · saved":"");$("experience").hidden=!matches.length;$("empty").hidden=!!matches.length;renderCard(1,false);renderList();refreshSaved()}
function reset(){for(const id of filterIds)$(id).value="";$("search").value="";savedOnly=false;filter()}
for(const id of filterIds)$(id).addEventListener("change",filter);$("search").addEventListener("input",filter);$("reset").onclick=reset;$("emptyReset").onclick=reset;$("savedToggle").onclick=()=>{savedOnly=!savedOnly;filter()};
$("country").onchange=()=>{if(current()){resetPoster(current());setLinks(current());requestArtwork(current())}};
$("save").onclick=()=>{const m=current();if(!m)return;if(saved.has(m.id))saved.delete(m.id);else saved.add(m.id);try{localStorage.setItem("dps-movie-rolodex-favorites",JSON.stringify([...saved]))}catch{}if(savedOnly)filter();else{refreshSaved();renderList()}};
$("more").onclick=()=>{visibleCount+=24;renderList()};
let spinTimeout=null;
function step(n,art=true){if(!matches.length)return;selected=(selected+n+matches.length)%matches.length;renderCard(n,art,art)}
function stopSpin(){clearTimeout(spinTimeout);spinning=false;$("spin").disabled=false;clearInterval(autoTimer);autoTimer=null;$("auto").textContent="▶ Auto-spin";$("auto").setAttribute("aria-pressed","false")}
function manual(n){stopSpin();step(n)}
$("prev").onclick=()=>manual(-1);$("next").onclick=()=>manual(1);$("prevCard").onclick=()=>manual(-1);$("nextCard").onclick=()=>manual(1);
function spin(){if(spinning||matches.length<2)return;clearTimeout(artworkTimer);spinning=true;$("spin").disabled=true;const target=(selected+1+Math.floor(Math.random()*(matches.length-1)))%matches.length;let ticks=0;const spinSteps=13;function tick(){if(!spinning)return;ticks++;if(ticks===spinSteps){selected=target;renderCard(1,true,true);spinning=false;$("spin").disabled=false;return}selected=(selected+1+Math.floor(Math.random()*Math.min(4,matches.length)))%matches.length;renderCard(1,ticks%3===0,false);spinTimeout=setTimeout(tick,55+ticks*ticks*1.3)}tick()}
$("spin").onclick=()=>{stopSpin();spin()};
$("auto").onclick=()=>{if(autoTimer){stopSpin();return}stopSpin();$("auto").textContent="Ⅱ Pause";$("auto").setAttribute("aria-pressed","true");autoTimer=setInterval(()=>{if(!spinning)step(1)},26000);step(1)};
let pointerStart=null,swiped=false;
$("wheel").addEventListener("pointerdown",e=>{if(e.target.closest("a")||e.button>0)return;pointerStart={x:e.clientX,y:e.clientY,id:e.pointerId};swiped=false});
$("wheel").addEventListener("pointerup",e=>{if(!pointerStart||e.pointerId!==pointerStart.id)return;let dx=e.clientX-pointerStart.x,dy=e.clientY-pointerStart.y;pointerStart=null;if(Math.max(Math.abs(dx),Math.abs(dy))>38){const d=Math.abs(dx)>Math.abs(dy)?dx:dy;swiped=true;manual(d<0?1:-1)}});
$("wheel").addEventListener("pointercancel",()=>{pointerStart=null});$("wheel").addEventListener("click",e=>{if(swiped){e.stopPropagation();e.preventDefault();swiped=false}},{capture:true});
$("wheel").addEventListener("keydown",e=>{if(["ArrowLeft","ArrowUp","ArrowRight","ArrowDown"].includes(e.key)){e.preventDefault();manual(["ArrowLeft","ArrowUp"].includes(e.key)?-1:1)}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopSpin()});
function restartCredits(){const p=$("synopsis");p.style.animation="none";void p.offsetWidth;p.style.animation=""}
function setCreditsPaused(paused){$("cinemaSummary").classList.toggle("still",paused);$("creditsPause").setAttribute("aria-pressed",String(paused));$("creditsPause").textContent=paused?"▶ Play crawl":"Ⅱ Read still";restartCredits()}
$("creditsDirection").onchange=()=>{$("cinemaSummary").dataset.direction=$("creditsDirection").value;restartCredits()};
$("creditsPause").onclick=()=>setCreditsPaused(!$("cinemaSummary").classList.contains("still"));
if(matchMedia("(prefers-reduced-motion: reduce)").matches)setCreditsPaused(true);
filter();

$("filterToggle").onclick=()=>{const expanded=$("filterFields").classList.toggle("expanded");$("filterToggle").setAttribute("aria-expanded",String(expanded));$("filterToggle").textContent=expanded?"Fewer filters":"More filters"};

function dpsLocalCount(scope,base=0,increment=true){
const key='dps-github-visits:'+scope;let count=base;
try{count=Math.max(base,Number(localStorage.getItem(key))||base);
if(increment&&!sessionStorage.getItem(key)){count++;localStorage.setItem(key,String(count));sessionStorage.setItem(key,'1');}}catch{}
return count.toLocaleString('en-US');}
$("visitCount").textContent=dpsLocalCount("movie-rolodex",99);$("visitsBadge").title="Device-local visits; starting count 99, not a global total.";