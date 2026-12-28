function dpsLocalCount(scope,base=0,increment=true){
const key='dps-github-visits:'+scope;let count=base;
try{count=Math.max(base,Number(localStorage.getItem(key))||base);
if(increment&&!sessionStorage.getItem(key)){count++;localStorage.setItem(key,String(count));sessionStorage.setItem(key,'1');}}catch{}
return count.toLocaleString('en-US');}
const n=document.getElementById('visitor-count'),b=document.getElementById('visitor-counter');if(n&&b){n.textContent=dpsLocalCount("music-roulette",5867);b.title="Device-local visits; starting count 5,867, not a global total.";b.removeAttribute("data-loading");}