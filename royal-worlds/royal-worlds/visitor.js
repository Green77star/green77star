function dpsLocalCount(scope,base=0,increment=true){
const key='dps-github-visits:'+scope;let count=base;
try{count=Math.max(base,Number(localStorage.getItem(key))||base);
if(increment&&!sessionStorage.getItem(key)){count++;localStorage.setItem(key,String(count));sessionStorage.setItem(key,'1');}}catch{}
return count.toLocaleString('en-US');}
const count=dpsLocalCount("royal-worlds",999);document.querySelectorAll('[data-visitor-count]').forEach(n=>{n.textContent=count;n.parentElement.title="Device-local visits; starting count 999, not a global total."});